// Baut ice-crystals/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit (../../a321neo/src/a321-auszug.js),
// ihrem Triebwerk (../../a321neo/leap1a-geo.js) und den Skripten in js/. Nach Änderungen dort neu bauen.
// Aufruf: node ice-crystals/src/build.js   (window.ICX steht für Prüfungen bereit, window.ICX_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawEWD, drawSD, duEnd, g: cg, meshes, DU, du:');
const leap = rd(path.join(repo, 'a321neo', 'leap1a-geo.js')), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.ICX = { S, IC, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, cabCam, controls, renderer, scene, PLN, EN, VN, SN, PX3, get LES() { return LES; }, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } camera.fov = go.f; lastUi = 0; } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
for (const t of [js, a321, leap]) new Function(t);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*LEAP*/', leap], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('ice-crystals/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
