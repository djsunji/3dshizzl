// Baut wasser/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo mit Kabine (../../a321neo/src/a321-auszug.js),
// dem CRJ900 (../../gemeinsam/flugzeug-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node wasser/src/build.js. Nach Änderungen an a321neo/ oder crj900/ neu bauen.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), crj = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'crj900', 'makeCRJ900');
new Function(a321); new Function(crj);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*CRJ900*/', () => crj).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('wasser/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
