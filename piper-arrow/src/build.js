// Baut die Seite index.html aus page.html (Seite, Layout und Stil), dem gemeinsamen Rahmen (../../gemeinsam) und den Teilen in js/, in der Reihenfolge ihrer Nummern:
//   00-rechnen       Rechenkern ohne Bild: Motor, Ladedruck, Propeller mit Regler, Fahrwerkshydraulik, Fahrt, Elektrik (geprüft von pruefen.js)
//   05-grundlagen    Renderer, Szene, Kamera, Geometrie-Helfer, Materialien, Teileverzeichnis, Leitungen und Strömung
//   07-flugplatz     Himmel, Platz, Schatten, Flug über dem Boden (die Wolken rechnet ../../gemeinsam/volumenwolken.js)
//   10-zelle         Rumpf, Flügel, Klappen, Querruder, Pendelleitwerk, Seitenleitwerk, Cockpit
//   12-fahrwerk      Einziehfahrwerk mit Federbeinen, Knickstreben, Klappen und Bremsen
//   15-propeller     Verstellpropeller: Blätter, Nabe, Kolben, Feder, Spinner
//   20-motor         Motor von aussen (aus der Cessna 172)
//   25-motor-innen   Kurbelwelle, Pleuel, Kolben, Nockenwelle, Ventiltrieb, Zahnräder, Kerzen, Gas im Zylinder
//   27-regler        Propellerregler mit Fliehgewichten, Ölweg zur Nabe
//   30-systeme       Kraftstoff, Luft, Öl, Elektrik, Lichter, Steuerung, Bremsleitungen, Pitot-Statik, Unterdruck
//   35-hydraulik     Fahrwerkshydraulik: Pumpe, Leitungen, Zylinder, Schalter, Freifallventil
//   40-texte         Namen, Erklärungen und Kenndaten der Bauteile
//   45-lektionen     Lektionen für 021, 022 und 081
//   50-lauf          Reiter Run: Bedienung, Meldungen, Anzeigen, Diagramme, Instrumentenbrett
//   60-bedienung     Teileliste, Ansichten, Schnitt, Beschriftungen, Antippen, Kamera, Schleife
//   70-start         Start
// Alles läuft in einem gemeinsamen Funktionsblock.
// Aufruf: node piper-arrow/src/build.js [Zielordner]   ohne Angabe landet index.html eine Ebene höher, neben src/.
// Mit DEBUG=1 kommt test.js an die Stelle /*TEST*/ in 70-start.js, und die Datei heisst debug.html.
// debug.html hat Zugänge für automatische Tests (window.__pa28) und gehört nicht ins Repository.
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
