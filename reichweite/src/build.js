// Baut reichweite/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen des
// A321neo (../../a321neo/src/a321-auszug.js) und der Dash 8-400 (../../dash8-400/src/dash8-auszug.js) und den Skripten in js/.
// Aufruf: node reichweite/src/build.js   (mit DEBUG=1 entsteht debug.html mit window.RW für Tests; gehört nicht ins Repository)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = process.env.DEBUG ? '\nwindow.RW = { S, act, go, setMode, setTime, refresh, get SC() { return SC; }, LESSONS, openLesson: k => LES.open(k, 0), camera, controls, renderer, scene, PLANES, chartRange };' : '';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const dash8 = require(path.join(repo, 'dash8-400', 'src', 'dash8-auszug.js'))(repo);
new Function(dash8);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*DASH8*/', () => dash8).replace('/*JS*/', () => js);
const file = path.join(here, '..', process.env.DEBUG ? 'debug.html' : 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
