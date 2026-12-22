// Baut bordrechner/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo mit seinen Rechnern
// (../../a321neo/src/a321-auszug.js), dem A350-900 (../../gemeinsam/flugzeug-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node bordrechner/src/build.js   (window.BUS3D steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();';
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), a350 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA359');
for (const s of [js, a321, a350]) new Function(s);
const put = { '/*RAHMEN*/': rd(path.join(repo, 'gemeinsam', 'rahmen.css')), '/*BASECSS*/': rd(path.join(here, 'base.css')), '/*RAHMENJS*/': rd(path.join(repo, 'gemeinsam', 'rahmen.js')), '/*A321*/': a321, '/*A350*/': a350, '/*JS*/': js };
let out = rd(path.join(here, 'page.html')) + '\n'; for (const k in put) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => put[k]); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('bordrechner/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
