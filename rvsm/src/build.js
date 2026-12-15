// Baut rvsm/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Skripten in js/ (der Reihe nach)
// und zwei Flugzeugen anderer Modelle:
//  - Dejans A321neo als eigenes Flugzeug (Aussenhaut aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js),
//  - die Boeing 777-300ER aus ../../edto/src/js/30-flugzeug.js (dort sofort gebaut als TWIN, hier als Funktion makeB777,
//    damit mehrere Flugzeuge im Verkehr fliegen können).
// Fehlt eine Stelle, die hier angepasst wird, bricht der Bau mit einer Meldung ab.
// Aufruf: node rvsm/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const need = (cond, what) => { if (!cond) throw new Error('rvsm: ' + what + ' nicht gefunden'); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => ({ f, src: fs.readFileSync(path.join(here, 'js', f), 'utf8') }));
let b777 = fs.readFileSync(path.join(repo, 'edto', 'src', 'js', '30-flugzeug.js'), 'utf8');
need(b777.includes('const TWIN = (() => {'), 'const TWIN = (() => {');
b777 = b777.replace('const TWIN = (() => {', 'function makeB777() {');
need(/\}\)\(\);\s*$/.test(b777), 'Ende von TWIN'); b777 = b777.replace(/\}\)\(\);\s*$/, '}\n');
const parts = own.concat([{ f: '29-b777.js', src: b777, from: 'edto' }]).sort((a, b) => a.f < b.f ? -1 : 1);
const js = '(function () {\n"use strict";\n' + parts.map(p => '/* ---- ' + (p.from ? p.from + '/' : '') + p.f + ' ---- */\n' + p.src).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('rvsm/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => (p.from ? p.from + '/' : '') + p.f).join(', ') + ')');
