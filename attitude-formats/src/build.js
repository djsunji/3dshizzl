// Baut attitude-formats/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der DA42 (../../da42/src/da42-auszug.js), den
// Volumenwolken und dem Glasmenschen (../../gemeinsam), Bühne und Welt aus warnsysteme/ und den Skripten in js/ (der Reihe nach).
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node attitude-formats/src/build.js   (window.ATTI steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const da42 = require(path.join(repo, 'da42', 'src', 'da42-auszug.js'))(repo); new Function(da42);
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#pfd', '#timebar', '#camSeg', '#call', '#stick', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt; Wolkenschatten nicht über das Flugzeug zeichnen
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
const parts = Object.keys(own).sort();
const dbg = '\nwindow.ATTI = { S, SIMf: () => SIM, TS, PR, act, go, lesActive, newQ, lessonItems, frame, advance, camera, controls, renderer, scene, SAAB, INST, testKey, get MY() { return MY; }, set MY(v) { MY = v; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), sim: t => { for (let i = 0; i < t; i += 0.05) { advance(0.05); placeAll(0.05); } } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'glasmensch.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*DA42*/', () => da42 + '\nwindow.makeDA42 = makeDA42;').replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
