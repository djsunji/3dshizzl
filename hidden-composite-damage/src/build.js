// Baut hidden-composite-damage/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A350-900 (../../a350-900, über
// ../../gemeinsam/flugzeug-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node hidden-composite-damage/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const rd0 = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a350 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA359'); new Function(a350);
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A350*/', () => a350).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('hidden-composite-damage/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
