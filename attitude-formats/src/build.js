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
// Tiefere Sonne, warmer Schein am Horizont, mehr Sterne
own['20-szene.js'] = swap(own['20-szene.js'], 'V(-0.45, 0.62, 0.64)', 'V(-0.5, 0.46, 0.66)');
own['20-szene.js'] = swap(own['20-szene.js'], 'uHigh: { value: 0.6 } };', 'uHigh: { value: 0.6 }, uGlow: { value: new T.Color(0, 0, 0) } };');
own['20-szene.js'] = swap(own['20-szene.js'], 'uniform float uHigh;\nvarying vec3 vD;', 'uniform float uHigh; uniform vec3 uGlow;\nvarying vec3 vD;');
own['20-szene.js'] = swap(own['20-szene.js'], '  gl_FragColor = vec4(c, 1.0);\n}`,\n}));\nsky.', '  c += uGlow * pow(max(dot(normalize(vec3(d.x, 0.0001, d.z)), vec3(0.94, 0.0, -0.34)), 0.0), 2.0) * exp(-abs(h) * 11.0);\n  gl_FragColor = vec4(c, 1.0);\n}`,\n}));\nsky.');
// Weichere, feinere Wolken; ihre Farben sind von aussen einstellbar
own['25-welt.js'] = swap(own['25-welt.js'], 'steps: phoneC ? 40 : 64, res: 48, density: 0.05', 'steps: phoneC ? 40 : 64, res: 72, density: 0.022');
own['25-welt.js'] = swap(own['25-welt.js'], 'uSun: { value: SUN.clone() } }', "uSun: { value: SUN.clone() }, uTint: { value: new T.Color('#ffffff') } }");
own['25-welt.js'] = swap(own['25-welt.js'], 'return { list, on: true, show', 'return { U, sh, list, on: true, show');
// Nacht: Lampen in den Dörfern und an der Hauptstrasse als einzelne Punkte, aus der Ferne als Schein
own['25-welt.js'] = swap(own['25-welt.js'], 'c += vec3(1.0, 0.72, 0.4) * gVil * uDark * (0.2 + 0.6 * step(0.62, vn(m / 14.0)) * (1.0 - smoothstep(4.0, 20.0, px * 1852.0))) * (1.0 - ap);',
  'if (uDark > 0.5) { float pm = px * 1852.0; vec2 lg = m / 42.0, li = floor(lg), lo = fract(lg) - 0.5 - (vec2(h21(li + 1.7), h21(li + 8.2)) - 0.5) * 0.5; float lr = max(3.2, pm * 1.1) / 42.0, on = step(0.3, h21(li + 3.9)), dt = exp(-dot(lo, lo) / (lr * lr)) * on, far = smoothstep(9.0, 26.0, pm); vec3 lc = mix(vec3(1.0, 0.62, 0.26), vec3(1.0, 0.9, 0.72), step(0.6, h21(li + 5.5))); c += lc * gVil * (1.0 - ap) * (mix(dt * 1.7, 0.75 * pow(vn(m / 75.0), 2.5), far) + 0.045); float zs2 = (-1.25 + 0.06 * sin(p.x * 0.7 + 2.0)) * 1852.0; vec2 sl = vec2((fract(m.x / 60.0) - 0.5) * 60.0, m.y - zs2); c += vec3(1.0, 0.66, 0.3) * exp(-dot(sl, sl) / pow(max(3.0, pm * 1.1), 2.0)) * (1.0 - far); }');
own['25-welt.js'] = swap(own['25-welt.js'], "depthWrite: false, depthTest: false, color: '#000000'", "depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, color: '#0a1420'");
const parts = Object.keys(own).sort();
const dbg = '\nwindow.ATTI = { S, SIMf: () => SIM, TS, PR, act, go, lesActive, newQ, lessonItems, frame, advance, camera, controls, renderer, scene, SAAB, INST, testKey, get MY() { return MY; }, set MY(v) { MY = v; }, get LES() { return LES; }, openLesson: (k, s) => LES.open(k, s || 0), sim: t => { for (let i = 0; i < t; i += 0.05) { advance(0.05); placeAll(0.05); } } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'glasmensch.js')) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + own[f]).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*DA42*/', () => da42 + '\nwindow.makeDA42 = makeDA42;').replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
