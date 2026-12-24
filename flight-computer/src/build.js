// Baut flight-computer/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Cessna 172
// (../../instrumente/src/c172-auszug.js), der Karte (karte.webp, eingebettet) und den Skripten in js/ (der Reihe nach).
// Aufruf: node flight-computer/src/build.js   (window.FLCO für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.FLCO = { S, HANDS, HT, QZ, CK, NOW, GOAL, LB, act, go, load, show, setStep, lessonItems, SHOW, get LES() { return LES; }, get STEP() { return STEP; }, TASK, openTask, newQuestion, answer, newHand, checkHand, camera, controls, renderer, scene, jump() { goals(); approach(0, 1); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); camera.lookAt(tw.t1); tw = null; } dirty = true; render(performance.now()); } };';
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\nwindow.FC_KARTE = "data:image/webp;base64,' + fs.readFileSync(path.join(here, 'karte.webp')).toString('base64') + '";\n' + c172 + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
