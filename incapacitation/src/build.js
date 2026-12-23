// Baut incapacitation/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js), den gemeinsamen Wolken, dem durchsichtigen Menschen, der Landschaft aus stabilised-approach/src/js und den Skripten in js/.
// Aufruf: node incapacitation/src/build.js   (window.INCAP steht für Tests bereit, window.INCAP_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// Dazu nach aussen: die Zeichner der Cockpitbildschirme
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawSD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
// Bühne, Landschaft, Flugplatz, Bäume und Wolken stehen in stabilised-approach/src/js und werden von dort geholt
const SCENE = ['20-szene.js', '24-natur.js', '25-gelaende.js', '26-flugplatz.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]).concat(SCENE.map(f => [f, path.join(repo, 'stabilised-approach', 'src', 'js', f)])).sort((a, b) => (a[0] < b[0] ? -1 : 1));
const dbg = '\nwindow.INCAP = { S, H, CA, CS, act, syncUi, go, startAt, flight, advance, render, acUpdate, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, newCatch, caTake, newHandle, doTask, camera, cabCam, controls, renderer, scene, cabScene, hudHtml, lesAfter, tick, OWN, DOOR, FRONTCUT, AK, CO, CABV, PPL, CAP, FOP, parts, rootBox, P0, FLOORY, settle() { tw = null; } };';
const glas = '/* ---- gemeinsam/glasmensch.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'glasmensch.js')) + '\n';
const wolken = glas + '/* ---- gemeinsam/puffwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + (rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([f, p]) => '/* ---- ' + f + ' ---- */\n' + rd(p)).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
