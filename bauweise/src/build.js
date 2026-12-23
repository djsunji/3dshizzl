// Baut bauweise/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo (../../a321neo/src/a321-auszug.js),
// der Cessna 172 (../../instrumente/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node bauweise/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const page = rd(path.join(here, 'page.html')), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + c172 + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();'; new Function(js);
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('bauweise/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
