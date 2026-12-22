// Baut warnsysteme/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Kabine und Cockpit
// (../../a321neo/src/a321-auszug.js), den Volumenwolken (../../gemeinsam/volumenwolken.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node warnsysteme/src/build.js   (window.WARN steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true });
// Zusätzlich nach aussen: die Zeichner der Bildschirme und die Lage von Punkten auf Mittelsockel und Instrumentenbrett (mm wie gezeichnet)
const swap = (a, b) => { if (a321.split(a).length !== 2) throw new Error('Marke im A321-Auszug fehlt: ' + a); a321 = a321.replace(a, () => b); };
swap('return { g: cg, meshes, DU, du:', `const onPanel = PN => (x, y, h) => { const X = x / 1000, Y = PN.H - y / 1000; ROOT.updateMatrixWorld(true); return new T.Matrix4().copy(ROOT.matrixWorld).invert().multiply(cg.matrixWorld).multiply(PN.frameAt(X, Y)).multiply(new T.Matrix4().makeTranslation(X, Y, h || 0)); };
  const pedHit = pt => { const q = cg.worldToLocal(pt.clone()).applyMatrix4(PED.frameAt(PED.W / 2, PED.H / 2).invert()); return q.x > 0 && q.x < PED.W && q.y > 0 && q.y < PED.H && q.z > -0.02 && q.z < 0.2 ? { x: q.x * 1000, y: (PED.H - q.y) * 1000 } : null; };
  return { pedMatrix: onPanel(PED), mipMatrix: onPanel(MIP), pedHit, drawPFD, drawND, drawEWD, drawSD, duBegin, duEnd, tx, seg, tri, g: cg, meshes, DU, du:`);
new Function(a321);
const dbg = '\nwindow.WARN = { S, act, go, setMode, lessonItems, frame, scene, camera, controls, renderer, get st() { return st; }, get FW() { return FW; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), step: (T, dt) => { for (let t = 0; t < T; t += dt || 0.05) advance(dt || 0.05); } };';
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
