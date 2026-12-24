// Baut cold-temperature/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der E195-E2
// (../../flugprofil/src/e195-auszug.js) und den Skripten in js/ (der Reihe nach). Daneben liegen
// bardufoss-data.js und bardufoss-*.webp (aus werkzeug/gelaende.py).
// Aufruf: node cold-temperature/src/build.js   (window.COLD steht für Tests bereit, window.COLD_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.COLD = { S, act, syncUi, go, startAt, applySet, render, tick, acUpdate, advance, LESSONS, lessonItems, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, hAt, settle() { S.tv = S.oat; acUpdate(); zeigen(); placeOwn(); tw = null; const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } };';
const e195 = require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(path.join(repo, 'e195-e2', 'index.html')); new Function(e195);
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*E195*/', e195], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('cold-temperature/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
