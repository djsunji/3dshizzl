// Baut flugbereich/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Dejans Cessna 172
// (aus ../../cessna-172/src/js, siehe ../../instrumente/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node flugbereich/src/build.js   (window.FLUG steht immer zur Verfügung, für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const dbg = '\nwindow.FLUG = { S, act, go, setMode, setTime, refresh, cur, get F() { return F; }, LESSONS, openLesson: k => LES.open(k, 0), camera, controls, renderer, scene, R: { gust, va, vs, turn, zone } };';
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + c172 + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
