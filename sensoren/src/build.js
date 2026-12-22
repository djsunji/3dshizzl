// Baut sensoren/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo (../../a321neo/src/a321-auszug.js),
// dem Triebwerk JT8D (jt8d-auszug.js, aus ../../jt8d/src/js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node sensoren/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), jt8d = require('./jt8d-auszug.js')(repo); new Function(a321); new Function(jt8d);
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f)).replace(/^if \(typeof module.*$/m, '')).join('\n') + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JT8D*/', jt8d], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('sensoren/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
