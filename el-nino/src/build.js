// Baut el-nino/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A350-900
// (../../a350-900/src) und den Skripten in js/ (der Reihe nach). Aufruf: node el-nino/src/build.js   (window.ENSO steht für Tests bereit)
// Bühne, Linien und Beschriftungen (20-szene.js) kommen aus zirkulation/src/js/.
// Die Erdbilder kommen beim Öffnen aus ../navigationsglobus/ und ../gnss/.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.ENSO = { S, NK, act, go, refresh, setMode, frame, settle, syncUi, LESSONS, newQuestion, answer, camera, controls, renderer, scene, LB, camPose, get LES() { return LES; }, get booted() { return booted; }, get loaded() { return toLoad <= 0; } };';
// 02, 05 und 06 enden mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const szene = rd(path.join(repo, 'zirkulation', 'src', 'js', '20-szene.js')), FR = 'function front(p) { '; if (!szene.includes(FR)) throw new Error('20-szene.js: front fehlt');
// Beim Block verdeckt keine Erdkugel die Schilder
const src = { '20-szene.js': szene.replace(FR, FR + 'if (inBox()) return true; ') };
const js = '(function () {\n"use strict";\n' + [...parts, '20-szene.js'].sort().map(f => '/* ---- ' + f + ' ---- */\n' + (src[f] || fs.readFileSync(path.join(here, 'js', f), 'utf8'))).join('\n') + dbg + '\n})();';
new Function(js);
const a350 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA359'); new Function(a350);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A350*/', a350], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v);
}
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
