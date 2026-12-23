// Baut vmca/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit (../../a321neo), der DA42
// (../../da42/src/da42-auszug.js), den Volumenwolken (../../gemeinsam/volumenwolken.js), Bühne und Welt aus warnsysteme/, dem Knüppel
// aus fly-by-wire/ und den Skripten in js/ (der Reihe nach). Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Aufruf: node vmca/src/build.js   (window.VMC steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// A321neo: dazu nach aussen die Zeichner der Cockpitbildschirme
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
// DA42: jeder Propeller dreht für sich, die Blätter lassen sich in Segelstellung drehen
let da42 = require(path.join(repo, 'da42', 'src', 'da42-auszug.js'))(repo);
da42 = swap(da42, 'P_PROP.g.add(pr); pr.add(spin); SPINS.push(spin);', 'P_PROP.g.add(pr); pr.add(spin); SPINS.push(spin); spin.userData.piv = []; spin.userData.pr = pr;');
da42 = swap(da42, 'arm.add(piv); piv.add(', 'arm.add(piv); spin.userData.piv.push(piv); piv.add(');
da42 = swap(da42, 'return { ROOT: root, root, byId, MAT, setGear, setSurfaces,', 'return { SPINS, HUB, PRP, ROOT: root, root, byId, MAT, setGear, setSurfaces,');
new Function(da42);
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#pfd', '#timebar', '#camSeg', '#call', '#stick', '#lev', '#pedals', '#ask', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt; Wolkenschatten nicht über Flugzeug und Cockpit zeichnen
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
own['35-knueppel.js'] = rd(path.join(repo, 'fly-by-wire', 'src', 'js', '35-knueppel.js'));
const parts = Object.keys(own).sort();
const dbg = '\nwindow.VMC = { S, ST, BAL, PR, QB, act, go, demo, hand, balShow, answer, frame, lessonItems, SCN, AC, std, vmc, vmcNow, get s() { return SIM; }, get pilot() { return PIL; }, get res() { return res; }, get LES() { return LES; }, need: () => balance(cfgOf(SIM, clamp(liveBank(SIM), -6, 8)), Math.max(40, SIM.kt)).use, openLesson: (k, s) => LES.open(k, s || 0), camera, controls, renderer, scene, sim: T_ => { for (let t = 0; t < T_; t += 0.05) advance(0.05); } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*DA42*/', () => da42).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
