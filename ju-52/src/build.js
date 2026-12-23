// Baut die Seite index.html aus page.html (Seite, Layout und Stil), dem gemeinsamen Rahmen (../../gemeinsam) und den Teilen in js/, in der Reihenfolge ihrer Nummern:
//   00-rechnen       Rechenkern ohne Bild: Sternmotor, Lader, fester Propeller, Flug mit drei und zwei Motoren, Schwerpunkt, Start und Landung (geprüft von pruefen.js)
//   05-grundlagen    Renderer, Szene, Kamera, Geometrie-Helfer, Materialien (auch das Wellblech), Teileverzeichnis, Leitungen und Strömung
//   07-flugplatz     Himmel, Platz, Piste, Landschaft im Flug (die Wolken rechnet ../../gemeinsam/volumenwolken.js)
//   10-zelle         Rumpf, Führerraumverglasung, Türen, Tragflügel mit Rohrholmen, Hilfsflügel, Leitwerk, Gondeln
//   12-fahrwerk      festes Fahrwerk, Spornrad, Druckluftbremsen
//   15-kabine        Kabine, Führerraum, Handrad für Klappen und Höhenflosse, Instrumentenbrett
//   20-motor         Propeller und Motor BMW 132 von aussen (die Flügelmotoren sind Kopien des mittleren)
//   25-motor-innen   Kurbelwelle, Haupt- und Nebenpleuel, Kolben, Nockentrommel, Ventiltrieb, Laderrad, Kerzen, Gas im Zylinder
//   30-systeme       Kraftstoff, Öl, Steuerung, Staudruck, Antennen, Lichter
//   35-kraefte       Pfeile für Schub und Ruderkraft, Schwerpunkt, Propellerstrahl, Luft durch den Spalt
//   40-texte         Namen, Erklärungen und Kenndaten der Bauteile
//   45-lektionen     Lektionen für 021, 022, 031, 032 und 081
//   50-lauf          Reiter Run: Bedienung, Anzeigen, Diagramme
//   60-bedienung     Teileliste, Ansichten, Schnitt, Beschriftungen, Antippen, Kamera, Schleife
//   70-start         Start
// Alles läuft in einem gemeinsamen Funktionsblock.
// Aufruf: node ju-52/src/build.js [Zielordner]   ohne Angabe landet index.html eine Ebene höher, neben src/.
// Mit DEBUG=1 kommt test.js an die Stelle /*TEST*/ in 70-start.js, und die Datei heisst debug.html.
// debug.html hat Zugänge für automatische Tests (window.__ju52) und gehört nicht ins Repository.
const fs = require('fs'), path = require('path');
const here = __dirname, outDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(here, '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const files = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-[\w-]+\.js$/.test(f)).sort();
const wolken = fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/^if \(typeof module.*\n?/m, '');
let js = files.map(f => (f.startsWith('07') ? wolken : '') + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('');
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
