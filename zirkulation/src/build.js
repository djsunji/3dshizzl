// Baut zirkulation/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A350-900
// (../../a350-900/src) und den Skripten in js/ (der Reihe nach). Aufruf: node zirkulation/src/build.js   (window.GCM steht für Tests bereit)
// Die Erdbilder kommen beim Öffnen aus ../navigationsglobus/ und ../gnss/.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.GCM = { S, GC, act, go, refresh, setMode, frame, syncUi, LESSONS, openLesson: (k, s) => LES.open(k, s || 0), get LES() { return LES; }, get tw() { return tw; }, set tw(v) { tw = v; }, newQuestion, answer, camera, controls, renderer, scene, LB, CL };';
// 02, 05 und 06 enden mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
const a350 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA359'); new Function(a350);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A350*/', a350], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v);
}
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
