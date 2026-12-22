// Baut flugplatz/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A321neo
// (../../a321neo/src/a321-auszug.js) und der Cessna 172 (../../instrumente/src/c172-auszug.js), Dash 8-400, 777-9 und A380 (../../gemeinsam/flugzeug-auszug.js), den gemeinsamen Wolken und den Skripten in js/ (der Reihe nach).
// Aufruf: node flugplatz/src/build.js   (window.ADR steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.ADR = { S, act, syncUi, go, startFl, flight, advance, acUpdate, placeOwn, render, LESSONS, lessonItems, EX, exSet, FOC, camera, controls, renderer, scene, hAt, gM, olsAt, cfg, obst, setOb, setS, hudHtml, lesAfter, newQuestion, get A() { return A; }, get FL() { return FL; }, get LES() { return LES; }, FLEET, settle() { tw = null; } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const flotte = [['dash8-400', 'makeDH8D'], ['b777-9', 'makeB7779'], ['a380', 'makeA380']].map(([o, f]) => require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, o, f)).join('\n');
new Function(flotte);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*FLOTTE*/', () => flotte).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
