// Baut coffin-corner/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo
// (../../a321neo/src/a321-auszug.js), der U-2A (../../u-2a/src/u2a-auszug.js), den Volumenwolken (../../gemeinsam/volumenwolken.js), Bühne und Welt aus
// warnsysteme/ und den Skripten in js/ (der Reihe nach).
// Aufruf: node coffin-corner/src/build.js   (window.COFFIN steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), u2a = require(path.join(repo, 'u-2a', 'src', 'u2a-auszug.js'))(repo);
new Function(a321); new Function(u2a);
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#inst', '#timebar', '#camSeg', '#call', '#ctl', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt (wie in parallelpisten/)
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
// Dunst reicht weiter, je höher die Kamera steht (sonst verschwindet der Boden unter der U-2A)
own['25-welt.js'] = swap(own['25-welt.js'], 'pow(d / 30000.0, 1.35)', 'pow(d / (16000.0 + 1.7 * (cameraPosition.y - vW.y)), 1.35)');
// Wolkenschatten nicht über das Flugzeug zeichnen
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
const parts = Object.keys(own).sort();
const dbg = '\nwindow.COFFIN = { S, PR, QB, CH, act, go, cmd, frame, setPose, startRun, startTask, showBoard, lessonItems, RUN, TASK, WIN, ENV, SEC, camera, controls, renderer, scene, get SIM() { return SIM; }, get res() { return res; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), sim: t => { for (let i = 0; i < t; i += 0.05) advance(0.05); } };';
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321 + '\n' + u2a).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
