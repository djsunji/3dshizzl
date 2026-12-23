// Baut gravity-waves/index.html aus page.html, base.css, dem gemeinsamen Rahmen, dem durchsichtigen Menschen und dem 3D-Rauschen der
// Volumenwolken (../../gemeinsam), der Cessna 172 und der DA42 (über ihre Auszüge), den Rumpf- und Flügelhelfern aus ../../vorflug für
// die ASK 21 und den Skripten in js/ (der Reihe nach). Daneben liegen gelaende-data.js und fünf *.webp (aus werkzeug/gelaende.py).
// Aufruf: node gravity-waves/src/build.js   (window.GWAVE steht für Tests bereit, window.GWAVE_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => [f, fs.readFileSync(path.join(here, 'js', f), 'utf8')]);
const gem = f => rd(path.join(repo, 'gemeinsam', f)).replace(/\nif \(typeof module[^\n]*$/, '');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')), da42 = require(path.join(repo, 'da42', 'src', 'da42-auszug.js'))(repo);
const vf = rd(path.join(repo, 'vorflug', 'src', 'js', '30-flieger.js')), a = vf.indexOf('const mP = '), b = vf.indexOf('/* ---------- Schleicher ASK 21'); if (a < 0 || b < a) throw new Error('Helfer in vorflug/src/js/30-flieger.js nicht gefunden');
parts.splice(parts.findIndex(p => p[0] === '28-ask21.js'), 0, ['vorflug/30-flieger.js (Helfer)', vf.slice(a, b) + '\n']);
const js = '(function () {\n"use strict";\n' + ['volumenwolken.js', 'glasmensch.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + gem(f)).join('\n') + '\n' + c172 + '\nwindow.makeDA42 = (function () {\n' + da42 + '\nreturn makeDA42;\n})();\n' + parts.map(([f, t]) => '/* ---- ' + f + ' ---- */\n' + t).join('\n') + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('gravity-waves/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
