// Baut traegheitsnavigation/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der
// A321neo (aus ../../a321neo/src, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node traegheitsnavigation/src/build.js   (window.INAV steht für Tests bereit)
// Die Erde kommt als Bild aus ../navigationsglobus/earth.webp.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const dbg = '\nwindow.INAV = { S, U, AL, act, go, setPlace, syncUi, LESSONS, openLesson: (k, s) => LES.open(k, s || 0), get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, A321: () => A321, MINI, ACG, PLAT, acW };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => a321 + '\n' + js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
