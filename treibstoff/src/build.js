// Baut treibstoff/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A321neo
// (../../a321neo/src/a321-auszug.js), der Cessna 172 (../../propeller/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node treibstoff/src/build.js   (window.FUEL3D steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
const js = '(function () {\n"use strict";\n' + ['glasmensch.js', 'glas-besatzung.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + rd(path.join(repo, 'gemeinsam', f))).join('\n') + '\n' + c172 + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f)).replace(/^if \(typeof module.*$/m, '')).join('\n') + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('treibstoff/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
