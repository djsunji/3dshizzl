// Baut ndb/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell des A321neo
// (../../a321neo/src/a321-auszug.js), der Karte der Region (karte/, aus ../werkzeug/karte.py), den gemeinsamen Wolken und den Skripten in js/.
// Aufruf: node ndb/src/build.js   (window.NDB steht für Tests bereit, window.NDB_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.NDB = { S, act, syncUi, go, restart, acUpdate, receive, render, tick, LESSONS, lessonItems, setupLesson, get LES() { return LES; }, get RX() { return RX; }, ND, newQuestion, answer, findStart, findDone, findShow, FD, openCase, openReceiver, camera, controls, renderer, scene, hAt, OWN, LB, errOf, set last(v) { last = v; }, settle() { tw = null; go(S.view, true); } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const bild = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(here, 'karte', f)).toString('base64');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*REGCOL*/', () => bild('region.webp')).replace('/*REGH*/', () => bild('region-hoehe.webp')).replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
