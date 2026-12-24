// Baut halos/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/. A321neo aus ../../a321neo.
// Zur Laufzeit: ../mindesthoehen/alpen-data.js und alpen-bild.webp.
// Aufruf: node halos/src/build.js   (window.HALO steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), jets = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const dbg = '\nwindow.HALO = { S, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, SKY, HA, QZ, AIR, PL, LAB, OPT, crystalAll, eye, get PX3() { return PX3; }, get LES() { return LES; }, settle(n) { crystalAll(n || 6e5); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } camera.fov = go.f; lastUi = 0; } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('halos/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
