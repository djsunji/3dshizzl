// Baut dme/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell des A321neo
// (../../a321neo/src/a321-auszug.js), den gemeinsamen Wolken, den Karten der Region (karte/, aus satellitenbild/) und den Skripten in js/.
// Aufruf: node dme/src/build.js   (window.DME steht für Tests bereit, window.DME_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), lies = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const page = lies(here, 'page.html'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.DME = { S, act, syncUi, go, startAt, advance, render, acUpdate, receive, RX, get TK() { return TK; }, lessonItems, setupLesson, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, hAt, hudHtml, lesAfter, tick, OWN, VIEWS, viewOk, TOOL, STN, MIR, HID, losFree, sight, pos, SP, Y, V, LITE, slantNm, echoNm, settle() { if (tw) { followCam(); camera.position.copy(tw.p1); controls.target.copy(tw.t1); camera.lookAt(tw.t1); tw = null; } } };';
const wolken = lies(repo, 'gemeinsam', 'puffwolken.js') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + lies(repo, 'gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + lies(here, 'js', f)).join('\n') + dbg + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
const rd = (...p) => lies(...p).replace(/\n$/, ''), bild = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(here, 'karte', f)).toString('base64');
const out = page.replace('/*RAHMEN*/', () => rd(repo, 'gemeinsam', 'rahmen.css')).replace('/*BASECSS*/', () => rd(here, 'base.css')).replace('/*REGCOL*/', () => bild('region.webp')).replace('/*REGH*/', () => bild('region-hoehe.webp'))
  .replace('/*RAHMENJS*/', () => rd(repo, 'gemeinsam', 'rahmen.js')).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
