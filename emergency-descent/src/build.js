// Baut emergency-descent/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der A321neo mit Cockpit
// (../../a321neo/src/a321-auszug.js), den Volumenwolken, den durchsichtigen Menschen und den Skripten in js/. Gelände und Satellitenbild lädt die Seite aus
// ../mindesthoehen/ (alpen-data.js, alpen-bild.webp).
// Aufruf: node emergency-descent/src/build.js   (window.EMDES steht für Tests bereit, window.EMDES_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// Dazu nach aussen: die Zeichner der Cockpitbildschirme
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawSD, drawISIS, duBegin, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.EMDES = { S, act, syncUi, go, startAt, flight, advance, render, tick, acUpdate, lessonItems, LB, SCEN, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, GAME, startGame, gameCmd, camera, controls, renderer, scene, cabScene, OWN, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } } };';
const wolken = (rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const glas = rd(path.join(repo, 'gemeinsam', 'glasmensch.js')) + '\n';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + glas + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
