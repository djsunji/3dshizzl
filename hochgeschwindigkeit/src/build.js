// Baut hochgeschwindigkeit/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell
// der A321neo (aus ../../a321neo/src, siehe ../../a321neo/src/a321-auszug.js), dem Aussenmodell der Dash 8-400 (aus ../../dash8-400/src,
// siehe ../../dash8-400/src/dash8-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node hochgeschwindigkeit/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const dash8 = require(path.join(repo, 'dash8-400', 'src', 'dash8-auszug.js'))(repo);
new Function(dash8);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*DASH8*/', () => dash8).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('hochgeschwindigkeit/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
