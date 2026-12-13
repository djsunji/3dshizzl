// Baut hochgeschwindigkeit/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell
// der E195-E2 (aus ../../e195-e2/index.html, siehe ../../flugprofil/src/e195-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node hochgeschwindigkeit/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
let e195 = require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(path.join(repo, 'e195-e2', 'index.html'));
// Hier braucht es auch die Flügel (W) und das Höhenleitwerk (H): Umriss für die Farben auf der Oberseite und den Druckpunkt
const ret = 'return { ROOT, G, st, surfs,';
if (!e195.includes(ret)) throw new Error('E195-Auszug: return nicht gefunden');
e195 = e195.replace(ret, 'return { W, H, WY0, WDH, ZE, YE, XL, ROOT, G, st, surfs,');
new Function(e195);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*E195*/', () => e195).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('hochgeschwindigkeit/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
