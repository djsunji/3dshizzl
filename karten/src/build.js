// Baut karten/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Küstenlinien des
// Navigationsglobus (../../navigationsglobus/land.js), dem Aussenmodell der E195-E2 (aus ../../e195-e2/index.html, siehe
// ../../flugprofil/src/e195-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node karten/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
const e195 = require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(path.join(repo, 'e195-e2', 'index.html'));
new Function(e195);
const land = fs.readFileSync(path.join(repo, 'navigationsglobus', 'land.js'), 'utf8').trim();
if (!/^window\.LAND="[A-Za-z0-9_-]+";$/.test(land)) throw new Error('navigationsglobus/land.js hat nicht die erwartete Form');
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
let out = page;
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*LAND*/', land], ['/*E195*/', e195], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Platzhalter ' + k + ' fehlt');
  out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('karten/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
