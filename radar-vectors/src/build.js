// Baut radar-vectors/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A321neo
// (../../a321neo/src/a321-auszug.js), den gemeinsamen Wolken und den Skripten in js/.
// Aufruf: node radar-vectors/src/build.js   (window.RVP steht für Tests bereit, window.RVP_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), lies = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const page = lies(here, 'page.html'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.RVP = { S, act, syncUi, go, startAt, flight, advance, render, acUpdate, placeAc, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, hAt, hudHtml, lesAfter, tick, OWN, VIEWS, viewOk, TOOL, SECT, vecCmd, tkCmd, corrFor, pathFt, gameUi, resize, settle() { tw = null; } };';
const wolken = lies(repo, 'gemeinsam', 'puffwolken.js') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + lies(repo, 'gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + lies(here, 'js', f)).join('\n') + dbg + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = (...p) => lies(...p).replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(repo, 'gemeinsam', 'rahmen.css')).replace('/*BASECSS*/', () => rd(here, 'base.css'))
  .replace('/*RAHMENJS*/', () => rd(repo, 'gemeinsam', 'rahmen.js')).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
