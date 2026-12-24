// Baut runway-strength/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen der Flugzeuge
// (Cessna 172, 737-200, A321neo, 787-9, A350-900, 777-9, 747-8, A380) und den Skripten in js/ (der Reihe nach). Aufruf: node runway-strength/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'));
const planes = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo)].concat([['b737-200', 'makeB732'], ['b787-9', 'makeB7879'], ['a350-900', 'makeA359'], ['b777-9', 'makeB7779'], ['b747-8', 'makeB7478'], ['a380', 'makeA380']].map(([o, f]) => jet(repo, o, f))).join('\n'); new Function(planes);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + c172 + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();'; new Function(js);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*PLANES*/', planes], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('runway-strength/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
