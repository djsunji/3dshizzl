// Baut edto/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Das Flugzeug ist Dejans Boeing 777-9 aus ../../b777-9 (beim Bauen ausgeschnitten mit ../../gemeinsam/flugzeug-auszug.js, wie in rvsm/).
// js/30-flugzeug.js (die frühere 777-300ER) wird nicht eingebaut: wirbelschleppen/ übernimmt die Datei beim Bauen.
// Das Erdbild kommt zur Laufzeit aus ../navigationsglobus/earth.webp, die Wassermaske aus ../gnss/earth-water.webp.
// Aufruf: node edto/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f) && f !== '30-flugzeug.js').sort();
const b777 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b777-9', 'makeB7779');
const js = '(function () {\n"use strict";\n' + b777 + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('edto/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
