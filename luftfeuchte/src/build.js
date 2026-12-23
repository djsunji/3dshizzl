// Baut luftfeuchte/index.html aus page.html, base.css, dem gemeinsamen Rahmen und dem 3D-Rauschen der Volumenwolken (../../gemeinsam),
// der Cessna 172 (../../cessna-172, über ../../instrumente/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Zur Laufzeit: ../mindesthoehen/alpen-data.js und alpen-bild.webp. Aufruf: node luftfeuchte/src/build.js   (window.HUMID steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
new Function(js); new Function(c172);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*C172*/', c172], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('luftfeuchte/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
