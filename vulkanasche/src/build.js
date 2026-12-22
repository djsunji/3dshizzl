// Baut vulkanasche/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), den
// Küstenlinien des Navigationsglobus (../../navigationsglobus/land.js), dem Aussenmodell der A321neo
// (../../a321neo/src/a321-auszug.js), dem Triebwerk LEAP-1A (../../a321neo/leap1a-geo.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node vulkanasche/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
const land = fs.readFileSync(path.join(repo, 'navigationsglobus', 'land.js'), 'utf8').trim();
if (!/^window\.LAND="[A-Za-z0-9_-]+";$/.test(land)) throw new Error('navigationsglobus/land.js hat nicht die erwartete Form');
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const leap = rd(path.join(repo, 'a321neo', 'leap1a-geo.js'));
new Function(leap);
let out = page;
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*LAND*/', land], ['/*A321*/', a321], ['/*LEAP*/', leap], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('vulkanasche/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
