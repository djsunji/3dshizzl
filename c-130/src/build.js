// Baut die Seite index.html aus page.html (Seite, Layout und Stil), dem gemeinsamen Rahmen (../../gemeinsam) und den Teilen in js/, in der Reihenfolge ihrer Nummern:
//   00-rechnen       Rechenkern ohne Bild: Atmosphäre, T56 mit fester Welle, Propeller mit konstanter Drehzahl, Auftrieb im Propellerstrahl, Gieren, Schwerpunkt, Tanks, Abläufe (geprüft von pruefen.js)
//   05-grundlagen    Renderer, Szene, Kamera, Geometrie-Helfer, Materialien, Teileverzeichnis, Leitungen und Strömung
//   07-flugplatz     Abstellplatz, Betonpiste und Naturpiste, Himmel und Volumenwolken (gemeinsam/volumenwolken.js wird davor eingefügt), Landschaft im Flug
//   10-zelle         Rumpf, Flügel, Leitwerk, Fenster, Fahrwerksgondeln, Rampe, Ladetor, Tür, Struktur, Lackierung
//   12-steuerung     Querruder, Fowlerklappen, Höhenruder, Seitenruder, Trimmklappen
//   (davor)          gemeinsam/glasmensch.js: durchsichtige Menschen
//   15-cockpit       Flugdeck mit Instrumenten, Dachtafel, Navigatorplatz und Besatzung
//   16-laderaum      Boden, Wände, Paletten, Sitze mit Fallschirmspringern, Lastenschirm
//   17-fahrwerk      Einziehfahrwerk mit Klappen und Bremsen
//   20-propeller     Propeller 54H60 mit verstellbaren Blättern, Nabe, Haube, Gondeln
//   25-triebwerk     vier T56 mit Getriebe, Triebwerk 1 aufschneidbar
//   30-systeme       Kraftstoff, Hydraulik, Elektrik, Zapfluft, Klimaanlage, Geräte, Lichter
//   40-texte         Namen, Erklärungen und Kenndaten der Bauteile
//   45-lektionen     Lektionen für 021, 031, 081, 032 und 022
//   50-lauf          Reiter Fly: Triebwerke, Flugzustand, Anzeigen, Diagramme, Instrumente
//   55-pfeile        Propellerstrahl, Schub und Gieren, Schwerpunkt, Biegung, Kräfte
//   60-bedienung     Teileliste, Ansichten, Beschriftungen, Antippen, Kamera, Schleife
//   70-start         Start
// Alles läuft in einem gemeinsamen Funktionsblock.
// Aufruf: node c-130/src/build.js [Zielordner]   ohne Angabe landet index.html eine Ebene höher, neben src/.
// Mit DEBUG=1 kommt test.js an die Stelle /*TEST*/ in 70-start.js, und die Datei heisst debug.html.
// debug.html hat Zugänge für automatische Tests (window.__c130) und gehört nicht ins Repository.
const fs = require('fs'), path = require('path');
const here = __dirname, outDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(here, '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const files = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-[\w-]+\.js$/.test(f)).sort();
const wolken = fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/^if \(typeof module.*$/m, ''), glas = fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', 'glasmensch.js'), 'utf8');
let js = files.map(f => (f.startsWith('07') ? wolken : f.startsWith('15') ? glas : '') + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('');
const mark = /^\/\*TEST\*\/\n/m;
if (!mark.test(js)) throw new Error('Platzhalter /*TEST*/ fehlt in js/');
js = js.replace(mark, () => process.env.DEBUG ? fs.readFileSync(path.join(here, 'test.js'), 'utf8') : '');
js = '(function () {\n"use strict";\n' + js.replace(/\n$/, '') + '\n})();';
new Function(js);   // nur prüfen, ob sich das Skript übersetzen lässt; ausgeführt wird es hier nicht
const rahmen = d => fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', d), 'utf8').replace(/\n$/, '');
for (const m of ['/*RAHMEN*/', '/*RAHMENJS*/', '/*JS*/']) if (!page.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html');
const out = page.replace('/*RAHMEN*/', () => rahmen('rahmen.css')).replace('/*RAHMENJS*/', () => rahmen('rahmen.js')).replace('/*JS*/', () => js);
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, process.env.DEBUG ? 'debug.html' : 'index.html');
fs.writeFileSync(file, out);
console.log(file, Buffer.byteLength(out), 'Bytes aus', files.length, 'Teilen');
