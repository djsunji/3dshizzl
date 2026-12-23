// Baut stabilised-approach/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js), den gemeinsamen Wolken und den Skripten in js/.
// Aufruf: node stabilised-approach/src/build.js   (window.STAB steht für Tests bereit, window.STAB_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// Dazu nach aussen: die Zeichner der Cockpitbildschirme
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawSD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.STAB = { S, TR, act, syncUi, go, startAt, flight, advance, render, acUpdate, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get FG() { return FG; }, get LES() { return LES; }, newQuestion, answer, newCase, decide, newDrill, drillCmd, drillRun, camera, controls, renderer, scene, cabScene, hudHtml, lesAfter, tick, OWN, SCN, settle() { tw = null; } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + (rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
