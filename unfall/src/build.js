// Baut unfall/index.html aus page.html, base.css, dem gemeinsamen Rahmen und dem 3D-Rauschen der Volumenwolken (../../gemeinsam),
// Karte und Höhen Westeuropas aus ../../flugplan/src,
// dem A321neo mit Kabine (aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node unfall/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const glas = ['glasmensch.js', 'glas-besatzung.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', f), 'utf8')).join('\n');
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const hoehen = fs.readFileSync(path.join(repo, 'flugplan', 'src', 'js', '06-hoehen.js'), 'utf8');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + glas + '\n/* ---- flugplan/src/js/06-hoehen.js ---- */\n' + hoehen + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true });
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const karte = 'data:image/webp;base64,' + fs.readFileSync(path.join(repo, 'flugplan', 'src', 'karte.webp')).toString('base64');
if (!out.includes('/*KARTE*/')) throw new Error('Marke KARTE fehlt');
fs.writeFileSync(path.join(here, '..', 'index.html'), out.replace('/*KARTE*/', () => karte));
console.log('unfall/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
