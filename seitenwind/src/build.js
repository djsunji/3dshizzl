// Baut seitenwind/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Aussenmodell
// der A321neo (../../a321neo/src/a321-auszug.js), der Landschaft aus vogelschlag/ (Höhen und Wald des Seelands) und den Skripten in
// js/ (der Reihe nach). Die drei Luftbilder lädt die Seite aus ../vogelschlag/. Aufruf: node seitenwind/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
parts.push(['15-landschaft.js', path.join(repo, 'vogelschlag', 'src', 'js', '15-landschaft.js')]); parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, p]) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(p, 'utf8')).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
let out = page;
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('seitenwind/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
