// Baut die Seite index.html aus page.html (Seite, Layout und Stil), boot.js und den Teilen in js/, in der Reihenfolge ihrer Nummern:
//   boot.js           Sprache wählen (#en/#de in der Adresse, gespeicherte Wahl, Browser) und die festen Texte übersetzen, bevor three.js lädt
//   10-grundlagen     Hilfsfunktionen, Sprache, Massstab K, Gelände (Küste, Alpen)
//   20-themen         Erklärungen zu den Themen, deutsch
//   21-themen-en      dieselben Erklärungen auf Englisch
//   25-lektionen      Lektionen für die ATPL-Ausbildung (Fach 050 Meteorologie), deutsch, mit Szenen und Quiz
//   26-lektionen-en   dieselben Lektionen auf Englisch
//   30-ansichten      Ansichten, Ebenen, Beschriftungen auf Englisch
//   40-szene          Renderer, Wetterfelder, Bauteile (Druck, Fronten, Cb, Föhn, Jet, Tropopause, Nullgradgrenze), Querschnitt, Kamera
//   50-wolken         Volumenwolken: Dichtegitter, Licht, Ray-Marching
//   60-bedienung      Menü, Lektionen, Themen, Ebenen, Vollbild, Antippen, Schleife, Start
// 10-grundlagen.js öffnet einen Block, 60-bedienung.js schliesst ihn.
// Aufruf: node wettersystem/src/build.js [Zielordner]   ohne Angabe landet index.html eine Ebene höher, neben src/.
// Mit DEBUG=1 kommt test.js an die Stelle /*TEST*/ in 60-bedienung.js, und die Datei heisst debug.html.
// debug.html hat Zugänge für automatische Tests (window.__wx) und gehört nicht ins Repository.
const fs = require('fs'), path = require('path');
const here = __dirname, outDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(here, '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const boot = fs.readFileSync(path.join(here, 'boot.js'), 'utf8');
const files = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-[\w-]+\.js$/.test(f)).sort();
let js = files.map(f => fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('');
const mark = /^\/\*TEST\*\/\n/m;
if (!mark.test(js)) throw new Error('Platzhalter /*TEST*/ fehlt in js/');
js = js.replace(mark, () => process.env.DEBUG ? fs.readFileSync(path.join(here, 'test.js'), 'utf8') : '');
for (const p of ['/*BOOT*/', '/*JS*/']) if (!page.includes(p)) throw new Error('Platzhalter ' + p + ' fehlt in page.html');
new Function(boot); new Function(js);
const rahmen = fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', 'rahmen.css'), 'utf8');
if (!page.includes('/*RAHMEN*/')) throw new Error('Platzhalter /*RAHMEN*/ fehlt in page.html');
const out = page.replace('/*RAHMEN*/', () => rahmen.replace(/\n$/, '')).replace('/*BOOT*/', () => boot.replace(/\n$/, '')).replace('/*JS*/', () => js.replace(/\n$/, ''));
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, process.env.DEBUG ? 'debug.html' : 'index.html');
fs.writeFileSync(file, out);
console.log(file, Buffer.byteLength(out), 'Bytes aus', files.length, 'Teilen');
