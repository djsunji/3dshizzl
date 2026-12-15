// Baut geschaeftsmodelle/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Küstenlinien des
// Navigationsglobus (../../navigationsglobus/land.js), dem Aussenmodell der A321neo (aus ../../a321neo/src/js, siehe
// ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node geschaeftsmodelle/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const land = fs.readFileSync(path.join(repo, 'navigationsglobus', 'land.js'), 'utf8').trim();
if (!/^window\.LAND="[A-Za-z0-9_-]+";$/.test(land)) throw new Error('navigationsglobus/land.js hat nicht die erwartete Form');
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
let out = page;
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*LAND*/', land], ['/*A321*/', a321], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('geschaeftsmodelle/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
