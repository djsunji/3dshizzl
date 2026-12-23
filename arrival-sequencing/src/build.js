// Baut arrival-sequencing/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), Dejans A321neo,
// 777-9, A380, Dash 8-400 und DA42 aus ihren Seiten und den Skripten in js/ (der Reihe nach). Gelände und Satellitenbild liegen in ../mindesthoehen.
// Aufruf: node arrival-sequencing/src/build.js   (window.ARR steht für Tests bereit, window.ARR_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.ARR = { S, act, syncUi, go, setFoc, advance, render, tick, slowUi, lessonItems, LB, SCH, GM, get FL() { return FL; }, get GP() { return GP; }, get G() { return G; }, get LES() { return LES; }, getPlan, gStep, newQuestion, answer, camera, controls, renderer, scene, build, settle() { tw = null; if (FULL2D(S.view)) return; const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
const jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js')), flug = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), jet(repo, 'b777-9', 'makeB7779'), jet(repo, 'a380', 'makeA380'), jet(repo, 'dash8-400', 'makeDash8'), require(path.join(repo, 'da42', 'src', 'da42-auszug.js'))(repo)].join('\n');
new Function(js); new Function(flug);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
