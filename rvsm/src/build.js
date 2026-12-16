// Baut rvsm/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Skripten in js/ (der Reihe nach)
// und den Flugzeugen der anderen Modelle (Verkehr):
//  - Dejans A321neo als eigenes Flugzeug (Aussenhaut aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js),
//  - Boeing 777-9, 747-8, 787-9, 737-200, Airbus A350-900, A380 und Dash 8-400 aus ihren Ordnern, je als Funktion makeXXX
//    (siehe ../../gemeinsam/flugzeug-auszug.js). Die Seite baut jedes Modell erst, wenn es gebraucht wird.
// Fehlt eine Stelle, die hier angepasst wird, bricht der Bau mit einer Meldung ab.
// Aufruf: node rvsm/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => ({ f, src: fs.readFileSync(path.join(here, 'js', f), 'utf8') }));
const parts = own.sort((a, b) => a.f < b.f ? -1 : 1);
// weiche Quellwolken aus dem gemeinsamen Ordner, vor den eigenen Skripten
parts.unshift({ f: 'gemeinsam/puffwolken.js', src: fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') });
const js = '(function () {\n"use strict";\n' + parts.map(p => '/* ---- ' + p.f + ' ---- */\n' + p.src).join('\n') + '\n})();';
new Function(js);
// Verkehr: Ordner und Name der Baufunktion (in 30-objekte.js steht dazu die Tabelle TYPES)
const FLOTTE = [['b777-9', 'makeB7779'], ['b747-8', 'makeB7478'], ['b787-9', 'makeB7879'], ['a350-900', 'makeA359'], ['a380', 'makeA380'], ['b737-200', 'makeB732'], ['dash8-400', 'makeDH8D']];
const auszug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'));
const flotte = FLOTTE.map(([o, f]) => auszug(repo, o, f)).join('\n');
new Function(flotte);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321 + '\n' + flotte).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('rvsm/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p.f).join(', ') + '; Flotte: ' + FLOTTE.map(x => x[0]).join(', ') + ')');
