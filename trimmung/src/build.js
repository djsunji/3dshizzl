// Baut trimmung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Boeing 737-200 mit Cockpit
// (../../gemeinsam/flugzeug-auszug.js, dazu b737-200/src/js/05b-cockpit.js), der A321neo (../../a321neo/src/a321-auszug.js), den
// Volumenwolken (../../gemeinsam/volumenwolken.js), Bühne und Welt aus warnsysteme/ und den Skripten in js/ (der Reihe nach).
// Aufruf: node trimmung/src/build.js   (window.TRIM steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// Der gemeinsame Auszug lässt das Cockpit weg: hier kommt es vor dem Einfahren des Fahrwerks dazu, mit seinen Hebeln, Rädern und Rundinstrumenten
const cockpit = rd(path.join(repo, 'b737-200', 'src', 'js', '05b-cockpit.js')).split('.convertSRGBToLinear()').join('[SRGB_FN]()').split('T.sRGBEncoding').join('TEXENC');
let b732 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b737-200', 'makeB732');
b732 = swap(b732, "if (typeof poseGear === 'function') poseGear(0);", cockpit + "\nif (typeof poseGear === 'function') poseGear(0);");
b732 = swap(b732, 'ROOT, root, comps, byId,', 'ROOT, root, comps, byId, COCKPIT, drawMIP, CKM, KRUG_ANG,');
new Function(b732);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#pfd', '#cmp', '#timebar', '#camSeg', '#call', '#stick', '#lev', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt (wie in parallelpisten/)
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
// Wolkenschatten nicht über Flugzeug und Cockpit zeichnen
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
const parts = Object.keys(own).sort();
const dbg = '\nwindow.TRIM = { S, ST, PR, QB, BAL, act, go, demo, hand, compare, balance, runScr, frame, lessonItems, SCN, RUNS, CMP, camera, controls, renderer, scene, GHOST, PATH, JACK, ACP, get SIMS() { return SIMS; }, get LOGS() { return LOGS; }, get res() { return res; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), sim: T_ => { for (let t = 0; t < T_; t += 0.05) advance(0.05); } };';
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*B732*/', () => b732).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
