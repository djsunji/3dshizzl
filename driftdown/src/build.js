// Baut driftdown/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der
// A321neo (aus ../../a321neo/src, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node driftdown/src/build.js   (mit DEBUG=1 entsteht debug.html mit window.DRIFT für Tests; gehört nicht ins Repository)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.DRIFT = { S, act, go, setMode, setTime, refresh, sampleAt, tAt, get DD() { return DD; }, get DM() { return DM; }, get DP() { return DP; }, get CR() { return CR; }, LESSONS, openLesson: k => LES.open(k, 0), camera, controls, renderer, scene };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
