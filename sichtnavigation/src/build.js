// Baut sichtnavigation/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Cessna 172
// (../../instrumente/src/c172-auszug.js), den gemeinsamen Wolken und den Skripten in js/ (der Reihe nach). Daneben liegen
// route-data.js, route-*.webp und route-see.png (aus werkzeug/gelaende.py).
// Aufruf: node sichtnavigation/src/build.js   (window.VFRNAV steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.VFRNAV = { S, act, syncUi, go, startAt, flight, advance, render, tick, acUpdate, LESSONS, lessonItems, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, hAt, gFt, terrU, IMG, KARTE, MAN, WH, navStart, navAdvice, dSteer, newPlace, setWipe(v) { wipeX = v; }, settle() { if (tw) tw.s = -1e9; } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
