// Baut wiring-faults/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo (../../a321neo/src/a321-auszug.js)
// und den Skripten in js/ (der Reihe nach). Aufruf: node wiring-faults/src/build.js. Nach Änderungen an a321neo/ neu bauen.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();';
new Function(a321); new Function(js);
const out = fs.readFileSync(path.join(here, 'page.html'), 'utf8').replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('wiring-faults/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
