// Baut fms/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Dejans A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach). Das Erdbild liegt in ../navigationsglobus.
// Aufruf: node fms/src/build.js   (window.FMS steht für Tests bereit, window.FMS_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true });
// Zusätzlich nach aussen: die Zeichner der Bildschirme im Cockpit
const mark = 'return { g: cg, meshes, DU, du:'; if (a321.split(mark).length !== 2) throw new Error('Marke im A321-Auszug fehlt: ' + mark); a321 = a321.replace(mark, () => 'return { drawPFD, drawEWD, drawSD, duBegin, duEnd, tx, seg, g: cg, meshes, DU, du:');
const dbg = '\nwindow.FMS = { S, act, go, advance, render, tick, uiTick, setupLesson, lessonItems, LB, TASK, ERR, SC, AK, AN, scene, ckS, glS, camera, controls, renderer, REF, OFP, compare, taskOk, taskS, runS, userKey, typeS, settleType, newFind, ansFind, newQuestion, answer, mcHit, tap, changed, syncUi, drawMcs, startFly, stopFly, seek, get fl() { return fl; }, get LES() { return LES; }, settle() { settleType(); tw = null; const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f)).replace(/^if \(typeof module.*$/mg, '')).join('\n') + dbg + '\n})();';
new Function(js); new Function(a321);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', a321], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
