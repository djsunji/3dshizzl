// Baut helikopter-leistung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen der H145 und
// des H125 (../../gemeinsam/heli-auszug.js), den gemeinsamen Wolken, der Landschaft aus circling/src/js/24-natur.js und den Skripten in js/ (der Reihe nach).
// Aufruf: node helikopter-leistung/src/build.js   (window.HPERF steht für Tests bereit, window.HPERF_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.HPERF = { S, act, syncUi, go, startAt, advance, render, ui, resize, heliUpdate, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get FN() { return FN; }, get FR() { return FR; }, get FG() { return FG; }, get CP() { return CP; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, camera, controls, renderer, scene, failNow, endT, lesAfter, settle() { tw = null; const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const datei = f => (f === '25-gelaende.js' ? '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' : '') + '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f));
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(datei).join('\n') + dbg + '\n})();';
new Function(js);
const auszug = require(path.join(repo, 'gemeinsam', 'heli-auszug.js')), helis = auszug(repo, 'h145', 'makeH145') + auszug(repo, 'h125', 'makeH125');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
