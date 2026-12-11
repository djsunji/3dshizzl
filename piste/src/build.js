// Baut die Seite index.html aus page.html (Seite, Layout und Stil) und den Teilen in js/, in der Reihenfolge ihrer Nummern:
//   10-grundlagen  Massstab, Farben, Kategorien NPA bis CAT III, alle Anflugbefeuerungen, Weg der Lead-in-Feuer
//   20-szene       Ebenenliste, Renderer, Texturen, Materialien, Shader der Leuchtpunkte, Himmel, Tag und Nacht
//   30-bauteile    Geometrie am Boden, Leuchtenkörper, Beschriftungen
//   40-landschaft  Felder, Wälder, Hecken, Bäume, Weiler, Fluss und Hügel (fester Startwert)
//   50-piste       Aufbau von Piste, Markierungen und Befeuerung für Kategorie und Bauart
//   60-bedienung   Ebenen-Panel, Antippen, Ansichten, Auswahl im Kopf, Start
// 10-grundlagen.js öffnet einen Block mit try, 60-bedienung.js schliesst ihn.
// Aufruf: node piste/src/build.js [Zielordner]   ohne Angabe landet index.html eine Ebene höher, neben src/.
// Mit DEBUG=1 kommt test.js an die Stelle /*TEST*/ in 60-bedienung.js, und die Datei heisst debug.html.
// debug.html hat Zugänge für automatische Tests (window.__cam, window.__G) und gehört nicht ins Repository.
const fs = require('fs'), path = require('path');
const here = __dirname, outDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(here, '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const files = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-[\w-]+\.js$/.test(f)).sort();
let js = files.map(f => fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('');
const mark = /^\/\*TEST\*\/\n/m;
if (!mark.test(js)) throw new Error('Platzhalter /*TEST*/ fehlt in js/');
js = js.replace(mark, () => process.env.DEBUG ? fs.readFileSync(path.join(here, 'test.js'), 'utf8') : '');
if (!page.includes('/*JS*/')) throw new Error('Platzhalter /*JS*/ fehlt in page.html');
new Function(js);   // nur prüfen, ob sich das Skript übersetzen lässt; ausgeführt wird es hier nicht
const rahmen = d => fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', d), 'utf8').replace(/\n$/, '');
for (const m of ['/*RAHMEN*/', '/*RAHMENJS*/']) if (!page.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html');
const out = page.replace('/*RAHMEN*/', () => rahmen('rahmen.css')).replace('/*RAHMENJS*/', () => rahmen('rahmen.js')).replace('/*JS*/', () => js.replace(/\n$/, ''));
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, process.env.DEBUG ? 'debug.html' : 'index.html');
fs.writeFileSync(file, out);
console.log(file, Buffer.byteLength(out), 'Bytes aus', files.length, 'Teilen');
