// Baut gbas-mls/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen der A321neo
// (../../a321neo/src/a321-auszug.js) und der 747-8 (../../gemeinsam/flugzeug-auszug.js), den gemeinsamen Wolken, dem Rechenkern von
// ils/ (für den Vergleich, als ILSR) und den Skripten in js/.
// Aufruf: node gbas-mls/src/build.js   (window.GM steht für Tests bereit, window.GM_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), lies = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const page = lies(here, 'page.html'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.GM = { S, act, syncUi, go, startAt, flight, advance, render, acUpdate, receive, RX, ND: () => ND, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, hAt, hudHtml, lesAfter, tick, OWN, VIEWS, viewOk, TOOL, settle() { tw = null; } };';
const wolken = lies(repo, 'gemeinsam', 'puffwolken.js') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + lies(repo, 'gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const ilsr = 'const ILSR = (function () { const module = { exports: {} };\n' + lies(repo, 'ils', 'src', 'js', '05-rechnen.js') + '\nreturn module.exports; })();\n';
const js = '(function () {\n"use strict";\n/* ---- ils/src/js/05-rechnen.js ---- */\n' + ilsr + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + lies(here, 'js', f)).join('\n') + dbg + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), b747 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b747-8', 'makeB7478');
for (const s of [a321, b747]) new Function(s);
const rd = (...p) => lies(...p).replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(repo, 'gemeinsam', 'rahmen.css')).replace('/*BASECSS*/', () => rd(here, 'base.css'))
  .replace('/*RAHMENJS*/', () => rd(repo, 'gemeinsam', 'rahmen.js')).replace('/*A321*/', () => a321).replace('/*B747*/', () => b747).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
