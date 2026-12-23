// Baut yaw-damper/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Boeing 747-8 und der Boeing 737-200
// (../../gemeinsam/flugzeug-auszug.js), den Volumenwolken (../../gemeinsam/volumenwolken.js), Bühne und Welt aus warnsysteme/ und den
// Skripten in js/ (der Reihe nach). Aufruf: node yaw-damper/src/build.js   (window.YAW steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const extract = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js')), finArt = require(path.join(here, 'leitwerk.js'));
// Leitwerk beider Flugzeuge mit eigenem Zeichen (leitwerk.js) statt Ring; es zeigt auf beiden Seiten nach vorn, darum fällt die Spiegelung der Textur weg
const cut = (t, a, b, n) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + a); return t.slice(0, i) + n + t.slice(j); };
const fin = (t, L) => swap(cut(t, 'const VTL = {', 'const vtUV =', finArt + `
const VTL = { ${L} }, VTEX = (function () { const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; finArt(cvs.getContext('2d'), N, VT, VTL, LIV.tail); const t = new T.CanvasTexture(cvs); t.encoding = TEXENC; t.anisotropy = MAXANI; return t; })();
`), '[0.5 + side * (x - VTL.xc) / VTL.span', '[0.5 + (x - VTL.xc) / VTL.span');
const b747 = fin(extract(repo, 'b747-8', 'makeB7478'), 'xc: 68, yc: VT.base + 5.2, span: 18.5'), b732 = fin(extract(repo, 'b737-200', 'makeB732'), 'xc: 27.2, yc: VT.base + 3.7, span: 8.6');
new Function(b747); new Function(b732);
const own = Object.fromEntries(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]));
// Bühne: andere Tafeln, denen die Schilder ausweichen
own['20-szene.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '20-szene.js')), "['#alert', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk']", "['#pfd', '#cmp', '#timebar', '#camSeg', '#call', '#sw', '#padY', '#padM', '.ar-fk']");
// Welt: Wolken bleiben sichtbar, wenn die Kamera in ihrem Kasten steckt (wie in parallelpisten/)
own['25-welt.js'] = swap(rd(path.join(repo, 'warnsysteme', 'src', 'js', '25-welt.js')), 'm.onBeforeRender = () => {};',
  "m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(5), iv = new T.Matrix4(), cp = V(0, 0, 0); m.onBeforeRender = (r, sc_, cam) => { iv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(iv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; };");
// Boden weiter hinaus ziehen: aus 40,000 ft läge sein Rand sonst sichtbar unter dem Horizont
own['25-welt.js'] = swap(own['25-welt.js'], 'while (x < 95000)', 'while (x < 420000)');
// Wolkenschatten nicht über das Flugzeug zeichnen
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#000000'");
const parts = Object.keys(own).sort();
const dbg = '\nwindow.YAW = { S, HAND, PR, QB, CMP, RM, act, go, hand, frame, lessonItems, camera, controls, renderer, scene, AP, TW, GY, WS, PATH, poke, setLive, get SIMS() { return SIMS; }, get res() { return res; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), sim: T_ => { for (let t = 0; t < T_; t += 0.05) advance(0.05); } };';
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*B732*/', () => b732).replace('/*B747*/', () => b747).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
