// Baut die Wetter-Apps aus dem gemeinsamen Wetter-Kern (dieser Ordner) und den Teilen jeder App (<app>/src):
//   gemeinsam/wetter/page.html     Seite mit Platzhaltern ({{TITLE}}, {{LEGEND}} …), Layout und Stil
//   gemeinsam/wetter/boot.js       Sprache wählen (#de in der Adresse, sonst Englisch) und die festen deutschen Texte übersetzen
//   gemeinsam/wetter/js/NN-*.js    Kern: 10 Grundlagen, 40 Renderer und Kamera, 50 Volumenwolken, 52 Szenen und Zeitleiste, 60 Bedienung
//   <app>/src/app.json             Titel, Untertitel, Fach, Suchtext, Name und Kurzbeschreibung für die Links zwischen den Apps, Geräuschkulisse (ton)
//   <app>/src/legende.html         Legende im Reiter Info (deutsch), legende-en.json die englischen Texte dazu
//   <app>/src/js/NN-*.js           Themen (20–24), Lektionen (25–29), je deutsch und englisch, und die Szenen der App (53–59)
//   gemeinsam/wetter/extra/NN-*.js Bausteine, die nur einige Apps brauchen (in app.json unter "teile", z.B. 55-lokal für die Lokalwinde)
// Alle js-Teile werden nach ihren Nummern sortiert zusammengefügt: 10 öffnet einen Block, 40 beginnt function init(){, 60 schliesst beides.
// Die erste Szene, die eine App mit regScene() anmeldet, ist ihre Startszene.
// Aufruf: node gemeinsam/wetter/build.js [app …]   ohne Angabe alle Wetter-Apps; jede App kann auch mit node <app>/src/build.js gebaut werden.
// Mit DEBUG=1 kommt test.js an die Stelle /*TEST*/, und die Datei heisst debug.html (Zugänge für automatische Tests, nicht ins Repository).
// Mit OUT=<Ordner> landen die Seiten in <Ordner>/<app>/ statt im Repository.
const fs = require('fs'), path = require('path');
const kern = __dirname, root = path.join(kern, '..', '..');
/* Reihenfolge der Links zwischen den Apps: Grundlagen, europäische Lokalwinde, grosse Wettersysteme */
const ORDER = ['wettersystem', 'foehn', 'bise', 'mistral', 'bora', 'scirocco', 'hurrikan', 'monsun', 'superzelle', 'polartief'];
const APPS = ORDER.filter(a => fs.existsSync(path.join(root, a, 'src', 'app.json')));
const cfg = id => JSON.parse(fs.readFileSync(path.join(root, id, 'src', 'app.json'), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const parts = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => /^\d\d-[\w-]+\.js$/.test(f)).map(f => path.join(d, f)) : [];

function build(id) {
  const A = cfg(id), dir = path.join(root, id, 'src');
  const extra = (A.teile || []).map(t => { const f = path.join(kern, 'extra', t + '.js'); if (!fs.existsSync(f)) throw new Error(id + ': Baustein ' + t + ' fehlt'); return f; });
  const files = parts(path.join(kern, 'js')).concat(extra, parts(path.join(dir, 'js')));
  const names = files.map(f => path.basename(f));
  names.forEach((n, i) => { if (names.indexOf(n) !== i) throw new Error(id + ': Teil ' + n + ' gibt es im Kern und in der App'); });
  files.sort((a, b) => path.basename(a) < path.basename(b) ? -1 : 1);
  const all = APPS.map(cfg);
  const APP = { id: A.id, store: A.store || 'wetter3d-' + A.id, apps: all.map(a => ({ id: a.id, n: a.name, d: a.line, c: a.color })), moved: A.moved || {} };
  let js = files.map(f => fs.readFileSync(f, 'utf8')).join('');
  if (!js.includes('/*APP*/')) throw new Error('Platzhalter /*APP*/ fehlt im Kern');
  js = js.replace('/*APP*/', () => 'const APP=' + JSON.stringify(APP) + ';');
  const mark = /^\/\*TEST\*\/\n/m;
  if (!mark.test(js)) throw new Error('Platzhalter /*TEST*/ fehlt im Kern');
  js = js.replace(mark, () => process.env.DEBUG ? fs.readFileSync(path.join(kern, 'test.js'), 'utf8') : '');
  const enFile = path.join(dir, 'legende-en.json');
  const T = Object.assign({}, fs.existsSync(enFile) ? JSON.parse(fs.readFileSync(enFile, 'utf8')) : {}, { [A.anim[0]]: A.anim[1] });
  const boot = fs.readFileSync(path.join(kern, 'boot.js'), 'utf8').replace('/*TEXTE*/', () => JSON.stringify(T));
  new Function(boot); new Function(js);
  const legFile = path.join(dir, 'legende.html');
  const legend = fs.existsSync(legFile) ? fs.readFileSync(legFile, 'utf8').replace(/\n$/, '') : '';
  const rahmen = fs.readFileSync(path.join(root, 'gemeinsam', 'rahmen.css'), 'utf8').replace(/\n$/, '');
  const rjs = fs.readFileSync(path.join(root, 'gemeinsam', 'rahmen.js'), 'utf8'), ab = rjs.indexOf('// ==== Ton und Vorlesen');/* Ton und Vorlesen: der letzte Teil von rahmen.js */
  if (ab < 0) throw new Error('Teil «Ton und Vorlesen» in gemeinsam/rahmen.js nicht gefunden');
  let out = fs.readFileSync(path.join(kern, 'page.html'), 'utf8');
  const put = (k, v) => { if (!out.includes(k)) throw new Error('Platzhalter ' + k + ' fehlt in page.html'); out = out.split(k).join(v); };
  put('{{TITLE}}', esc(A.title)); put('{{SEARCH}}', esc(A.search)); put('{{H1}}', A.h1 || esc(A.title)); put('{{SUB}}', esc(A.sub));
  put('{{CHIP}}', esc(A.chip)); put('{{CANVAS}}', esc(A.canvas)); put('{{ANIM}}', esc(A.anim[0])); put('{{LEGEND}}', legend); put('{{SRC}}', A.src || ''); put('{{TON}}', esc(A.ton || 'wind'));
  for (const p of ['/*RAHMEN*/', '/*BOOT*/', '/*JS*/', '/*TON*/']) if (!out.includes(p)) throw new Error('Platzhalter ' + p + ' fehlt in page.html');
  out = out.replace('/*RAHMEN*/', () => rahmen).replace('/*BOOT*/', () => boot.replace(/\n$/, '')).replace('/*JS*/', () => js.replace(/\n$/, '')).replace('/*TON*/', () => rjs.slice(ab).replace(/\n$/, ''));
  const outDir = process.env.OUT ? path.join(path.resolve(process.env.OUT), id) : path.join(root, id);
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, process.env.DEBUG ? 'debug.html' : 'index.html');
  fs.writeFileSync(file, out);
  console.log(path.relative(process.cwd(), file) || file, Buffer.byteLength(out), 'Bytes aus', files.length, 'Teilen');
}
module.exports = { build, APPS };
if (require.main === module) {
  const want = process.argv.slice(2);
  for (const a of want) if (!APPS.includes(a)) throw new Error('Unbekannte Wetter-App: ' + a + ' (bekannt: ' + APPS.join(', ') + ')');
  for (const a of want.length ? want : APPS) build(a);
}
