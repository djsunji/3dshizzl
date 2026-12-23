// Baut cockpit-design/index.html aus page.html, base.css, dem gemeinsamen Rahmen und dem durchsichtigen Menschen (../../gemeinsam), dem A321neo mit Kabine, Cockpit
// und Systemen (aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node cockpit-design/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const glas = '/* ---- gemeinsam/glasmensch.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'glasmensch.js'), 'utf8') + '\n';
const js = '(function () {\n"use strict";\n' + glas + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true });
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('cockpit-design/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
