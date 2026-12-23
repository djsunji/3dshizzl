// Baut ils/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen der A321neo
// (../../a321neo/src/a321-auszug.js), der 747-8 (../../gemeinsam/flugzeug-auszug.js) und der Cessna 172
// (../../instrumente/src/c172-auszug.js), den gemeinsamen Wolken und den Skripten in js/.
// Aufruf: node ils/src/build.js   (window.ILS steht für Tests bereit, window.ILS_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.ILS = { S, act, syncUi, go, startAt, flight, advance, render, acUpdate, receive, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, get RX() { return RX; }, newQuestion, answer, US, userStart, userStep, pad, camera, controls, renderer, scene, hAt, hudHtml, lesAfter, tick, OB, OWN, TYPES, settle() { tw = null; } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const b747 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b747-8', 'makeB7478');
for (const s of [a321, b747]) new Function(s);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*B747*/', () => b747).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
