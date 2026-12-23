// Baut unreliable-airspeed/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js), den Volumenwolken, Bühne und Welt aus warnsysteme/, dem Sidestick aus fly-by-wire/, der Flugrechnung
// und den Abzügen der Zelle aus upset-recovery/ und den Skripten in js/ (der Reihe nach).
// Aufruf: node unreliable-airspeed/src/build.js   (window.UNRSPD steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), from = (m, f) => rd(path.join(repo, m, 'src', 'js', f));
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
own['05-flug.js'] = require('./flug-auszug.js')(repo);
own['20-szene.js'] = swap(from('warnsysteme', '20-szene.js'), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#pfd', '#cmp', '#timebar', '#camSeg', '#call', '#stick', '#lev', '#rollBox', '#ask', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt; Wolkenschatten nicht über Flugzeug und Cockpit (wie upset-recovery/)
own['25-welt.js'] = swap(swap(from('warnsysteme', '25-welt.js'), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };"),
  "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
// Flugzeug: Zelle, Abzüge und Geisterbild; das Cockpit mit drei Quellen steht in 31-sonde.js. Fahrwerk und Klappen folgen der Rechnung.
{ const t = from('upset-recovery', '30-flugzeug.js'), k = t.indexOf('/* ---------- Cockpit: PFD'); if (k < 0) throw new Error('Marke fehlt: Cockpit'); own['30-flugzeug.js'] = swap(swap(t.slice(0, k), 'speedbrake: r2(s.sb) }', 'speedbrake: r2(s.sb), gear: r2(s.gearPos || 0), conf: r2(s.confPos || 0) }'), 'E.pose({ gear: 0, conf: 0,', 'E.pose({ gear: 0, conf: 0,'); }
own['35-knueppel.js'] = from('fly-by-wire', '35-knueppel.js');
const parts = Object.keys(own).sort();
const dbg = '\nwindow.UNRSPD = { S, ST, PR, QB, act, run, go, demo, hand, compare, bench, pp, answer, rollBtn, apBtn, frame, lessonItems, SCN, get SIMS() { return SIMS; }, get PIL() { return PIL; }, get LOGS() { return LOGS; }, get res() { return res; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), camera, controls, renderer, scene, BIG, NET, PATH, E, sim: T_ => { for (let t = 0; t < T_; t += 0.05) advance(0.05 / S.slow); } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
