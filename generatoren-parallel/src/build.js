// Baut generatoren-parallel/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Boeing 747-8
// (../../gemeinsam/flugzeug-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node generatoren-parallel/src/build.js. Nach Änderungen an b747-8/ neu bauen.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const b747 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b747-8', 'makeB7478');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();';
new Function(b747); new Function(js);
const out = fs.readFileSync(path.join(here, 'page.html'), 'utf8').replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*B747*/', () => b747).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('generatoren-parallel/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
