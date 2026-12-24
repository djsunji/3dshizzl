// Baut thrust-line/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo (../../a321neo/src/a321-auszug.js),
// der Pilatus PC-24 (../../gemeinsam/flugzeug-auszug.js), der Cessna 172 (../../instrumente/src/c172-auszug.js), den Volumenwolken, Bühne und
// Welt aus warnsysteme/, den Bauhilfen für die Lake aus tailplane-stall/ und den Skripten in js/ (der Reihe nach). Fehlt eine Marke in den
// Quellen, bricht der Bau ab. Aufruf: node thrust-line/src/build.js   (window.TLP steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const cut = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + a); return t.slice(i, j); };
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), pc24 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'pc-24', 'makePC24');
new Function(a321); new Function(pc24);
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Lake: Spanten, Profile, Stäbe wie bei der Twin Otter
const ott = rd(path.join(repo, 'tailplane-stall', 'src', 'js', '30-flugzeug.js')), merge = ott.split('\n').find(l => l.startsWith('function mergeG(')); if (!merge) throw new Error('Marke fehlt: mergeG');
own['28-lake.js'] = swap(own['28-lake.js'], '/*BAUHILFEN*/', cut(ott, '/* ---------- Bauhilfen', '/* ---------- Rumpf: Querschnitte') + merge);
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#hudT', '#cmp', '#timebar', '#camSeg', '#call', '#stick', '#lev', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt (wie in parallelpisten/); Wolkenschatten nicht über das Flugzeug zeichnen
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
const parts = Object.keys(own).sort();
const dbg = '\nwindow.TLP = { S, ST, PR, QB, LAB, act, go, demo, hand, compare, lab, runScr, frame, lessonItems, AC, SCN, RUNS, CMP, camera, controls, renderer, scene, plane, PATH, get SIMS() { return SIMS; }, get LOGS() { return LOGS; }, get res() { return res; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), sim: T_ => { for (let t = 0; t < T_; t += 0.05) advance(0.05); } };';
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + c172 + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*PC24*/', () => pc24).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
