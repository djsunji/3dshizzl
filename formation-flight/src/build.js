// Baut formation-flight/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Beim Bauen übernommen: Bühne, Wolkenschicht, Kondensstreifen und Diagrammhelfer aus contrails/, Meer aus step-climb/, Gänse aus vogelschlag/,
// A350-900 und A321neo aus ihren Ordnern. Zur Laufzeit: ../navigationsglobus/earth.webp. Fehlt eine Marke, bricht der Bau ab.
// Aufruf: node formation-flight/src/build.js   (window.FORM steht für Prüfungen bereit, window.FORM_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f)), other = (d, f) => rd(path.join(repo, d, 'src', 'js', f));
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Marke fehlt: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b).slice(0, 60)); return s.slice(i, j); };
const jets = [require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA359'), require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo)].join('\n');
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
// Kondensstreifen: der A350 ist schwerer als das Flugzeug dort, seine Wirbel sinken anfangs mit 1,36 m/s
let vol = swap(other('contrails', '40-volumen.js'), 'float sinkA(float a){ return 340.0 * tanh(a / 170.0); }', 'float sinkA(float a){ return 231.0 * tanh(a / 170.0); }');
vol = swap(vol, 'vec2 s = q.xz * uStr / uSz;', 'vec2 s = mat2(0.829, 0.559, -0.559, 0.829) * q.xz * uStr / uSz;');   // Muster drehen: sonst liegen die Lücken als gerade Gasse in Flugrichtung
const ct = other('contrails', '55-tafeln.js'), tafeln = cut(ct, 'const css =', 'const KC') + cut(ct, 'function bars(', 'const drawErf');
const meer = cut(other('step-climb', '35-meer.js'), 'const sea = new T.Mesh', 'sea.frustumCulled');
const vb = other('vogelschlag', '05-rechnen.js').match(/goose: \{[^}]*\}/); if (!vb) throw new Error('Marke fehlt: goose');
let voegel = cut(other('vogelschlag', '28-voegel.js'), 'const BIRDU', '// Grösse am Bildschirm').split('.convertSRGBToLinear()').join('');
const gans = 'const BIRDU = { uT: { value: 0 } }, Flock = (() => {\nconst BS = { BIRDS: { ' + vb[0] + ' } };\n' + cut(other('vogelschlag', '10-basis.js'), 'const mulberry', '\n') + '\nfunction cnvT(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return new T.CanvasTexture(c); }\n' + swap(voegel, 'const BIRDU = { uT: { value: 0 } };', '') + '\nreturn Flock; })();';
const parts = [['05', own('05-rechnen.js').replace(/\nif \(typeof module[^\n]*$/, '')], ['10', own('10-basis.js')], ['20 contrails', other('contrails', '20-szene.js')], ['40 contrails', vol], ['28 vogelschlag', gans], ['30', own('30-flugzeuge.js')], ['35', swap(own('35-himmel.js'), '/*SEA*/', meer)], ['40', own('40-wirbel.js')], ['42', own('42-kraefte.js')], ['45', own('45-gaense.js')], ['50', own('50-karte.js')], ['55', swap(own('55-tafeln.js'), '/*AXES*/', tafeln)], ['65', own('65-flug.js')], ['60', own('60-lektionen.js')], ['70', own('70-start.js')]];
const dbg = '\nwindow.FORM = { S, CUR, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, FF, newFly, get FLY() { return FLY; }, get RES() { return RES; }, get K() { return K; }, get LES() { return LES; }, settle() { ease(0); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } uiDirty = true; lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([n, s]) => '/* ---- ' + n + ' ---- */\n' + s).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('formation-flight/index.html', Buffer.byteLength(out), 'Bytes');
