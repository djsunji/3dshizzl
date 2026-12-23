// Baut power-curve/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit (../../a321neo), der
// Cessna 172 (../../instrumente/src/c172-auszug.js), den Volumenwolken, Bühne und Welt aus warnsysteme/, dem Knüppel aus fly-by-wire/ und den
// Skripten in js/ (der Reihe nach). Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Aufruf: node power-curve/src/build.js   (window.PWR steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// A321neo: dazu nach aussen die Zeichner der Cockpitbildschirme
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#pfd', '#timebar', '#camSeg', '#call', '#stick', '#lev', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt; Wolkenschatten nicht über Flugzeug und Tal zeichnen
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
own['35-knueppel.js'] = rd(path.join(repo, 'fly-by-wire', 'src', 'js', '35-knueppel.js'));
const parts = Object.keys(own).sort();
const dbg = '\nwindow.PWR = { fly, S, ST, BAL, BS, PR, QB, act, go, demo, hand, balShow, frame, lessonItems, SCN, AC, std, vmd, vmp, vStall, leverLevel, get s() { return SIM; }, get pilot() { return PIL; }, get res() { return res; }, get U() { return U; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), camera, controls, renderer, scene, TP, TIP, flap, coach, sim: T_ => { for (let t = 0; t < T_; t += 0.05) advance(0.05); } };';
const js = '(function () {\n"use strict";\n' + c172 + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
