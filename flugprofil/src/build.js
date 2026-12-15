// Baut flugprofil/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der
// A321neo (aus ../../a321neo/src, siehe ../../a321neo/src/a321-auszug.js) und main.js.
// Aufruf: node flugprofil/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const js = '(function () {\n"use strict";\n' + fs.readFileSync(path.join(here, 'main.js'), 'utf8') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('flugprofil/index.html', Buffer.byteLength(out), 'Bytes');
