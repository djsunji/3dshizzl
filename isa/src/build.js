// Baut isa/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Cessna 172
// (../../instrumente/src/c172-auszug.js), dem A321neo (../../a321neo/src/a321-auszug.js), Concorde und U-2 (jet-klein.js), den
// gemeinsamen Wolken und den Skripten in js/ (der Reihe nach). Daneben liegen samedan-data.js und samedan-*.webp (aus werkzeug/gelaende.py).
// Aufruf: node isa/src/build.js   (window.ISA3D steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.ISA3D = { S, act, syncUi, go, flight, advance, render, tick, acUpdate, openLesson, LESSONS, lessonItems, get OW() { return OW; }, get RE() { return RE; }, get LES() { return LES; }, AC, FLEET, newQuestion, answer, camera, controls, renderer, scene, hAt, LB, VIEWS, settle() { tw = null; go(S.view, true); } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), klein = require('./jet-klein.js');
const jets = [a321, klein(repo, 'concorde', 'makeConcorde'), klein(repo, 'u-2a', 'makeU2A')].join('\n'); new Function(jets);
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JETS*/', () => jets).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
