// Baut rollen/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Volumenwolken
// (../../gemeinsam/volumenwolken.js), den Aussenmodellen der A321neo
// (../../a321neo/src/a321-auszug.js) und der Dash 8-400 (../../dash8-400/src/dash8-auszug.js) und den Skripten in js/.
// Aufruf: node rollen/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const dbg = '\nwindow.TAXI = { S, G, X, act, go, choose, doRadio, readback, radio, backToHold, gameReset, applySet, LESSONS, openLesson: (k, s) => LES.open(k, s || 0), get LES() { return LES; }, newQuestion, answer, frame, camera, controls, renderer, scene, syncUi, junction, nextHold, get HLD() { return HLD; }, get cur() { return cur; }, get trP() { return trP; }, get PATH() { return PATH; }, get NODES() { return NODES; }, set loop(v) { RUNLOOP = v; } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const dash = require(path.join(repo, 'dash8-400', 'src', 'dash8-auszug.js'))(repo);
new Function(dash);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*DASH*/', () => dash).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('rollen/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
