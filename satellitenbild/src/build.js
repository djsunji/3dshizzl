// Baut satellitenbild/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/
// (der Reihe nach). Daneben liegen europa*.webp und albis*.webp (aus werkzeug/karten.py); der Globus lädt
// ../navigationsglobus/earth.webp und ../gnss/earth-night.webp.
// Aufruf: node satellitenbild/src/build.js   (window.SAT steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.SAT = { S, act, go, refresh, setMode, frame, syncUi, LESSONS, get LES() { return LES; }, settle, newQuestion, answer, QZ, FRAGEN, camera, controls, renderer, scene, WX, columns, sense, spot, gate, terr, EL, get ready() { return !!HG && !!AH && TEX.col.image; } };';
// 05 und 06 enden mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v);
}
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
