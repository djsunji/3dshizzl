// Baut suche-rettung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Dejans Cessna 172
// (../../instrumente/src/c172-auszug.js) und Dash 8-400 (../../dash8-400/src/dash8-auszug.js), den Volumenwolken
// (../../gemeinsam/volumenwolken.js) und den Skripten in js/ (der Reihe nach). window.SAR steht für Tests bereit.
// Aufruf: node suche-rettung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const dash8 = require(path.join(repo, 'dash8-400', 'src', 'dash8-auszug.js'))(repo);
new Function(dash8);
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const dbg = '\nwindow.SAR = { S, SR, SV, act, go, tick, frameStep, newQuestion, answer, LESSONS: lessonItems, openLesson: (k, s) => LES.open(k, s || 0), get LES() { return LES; }, camera, controls, renderer, scene };';
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*DASH8*/', () => dash8).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
