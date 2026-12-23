// Baut wettermessung/index.html aus page.html, base.css, dem gemeinsamen Rahmen und dem 3D-Rauschen der Volumenwolken (../../gemeinsam),
// dem Aussenmodell des A321neo (../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Zur Laufzeit: ../mindesthoehen/alpen-data.js und alpen-bild.webp. Aufruf: node wettermessung/src/build.js   (window.WXOBS steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
const jet = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(js); new Function(jet);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JET*/', jet], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('wettermessung/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
