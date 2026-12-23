// Baut datalink/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Dejans A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach). Die Erdbilder liegen in ../navigationsglobus und ../gnss,
// die Küsten für den Bildschirm des Lotsen in ../navigationsglobus/land.js.
// Aufruf: node datalink/src/build.js   (window.DLK steht für Tests bereit, window.DLK_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true });
// Zusätzlich nach aussen: die Zeichner der Bildschirme und die Lage von Punkten auf dem Instrumentenbrett (mm wie gezeichnet)
const swap = (a, b) => { if (a321.split(a).length !== 2) throw new Error('Marke im A321-Auszug fehlt: ' + a); a321 = a321.replace(a, () => b); };
swap('return { g: cg, meshes, DU, du:', `const mipMatrix = (x, y, h) => { const X = x / 1000, Y = MIP.H - y / 1000; ROOT.updateMatrixWorld(true); return new T.Matrix4().copy(ROOT.matrixWorld).invert().multiply(cg.matrixWorld).multiply(MIP.frameAt(X, Y)).multiply(new T.Matrix4().makeTranslation(X, Y, h || 0)); };
  return { mipMatrix, XC, drawPFD, drawEWD, drawSD, duBegin, duEnd, tx, seg, g: cg, meshes, DU, du:`);
const dbg = '\nwindow.DLK = { S, act, syncUi, go, advance, render, tick, one, restart, setupLesson, lessonItems, LB, SCH, SITE, AK, AN, DCD, E, ckS, scene, camera, controls, renderer, tap, hitAt, answerM, newQuestion, answer, curM, get CFG() { return CFG; }, get se() { return se; }, get LES() { return LES; }, settle() { tw = null; if (S.view === "atc") return; const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js); new Function(a321);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', a321], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
