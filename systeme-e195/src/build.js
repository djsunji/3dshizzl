// Baut systeme-e195/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Dejans E195-E2 mit Kabine und allen Systemen
// (aus ../../e195-e2/index.html, siehe e195-systeme-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node systeme-e195/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const e195 = require('./e195-systeme-auszug.js')(path.join(repo, 'e195-e2', 'index.html'));
new Function(e195);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*E195*/', () => e195).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('systeme-e195/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
