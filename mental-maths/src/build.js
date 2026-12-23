// Baut mental-maths/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), der A321neo
// (../../a321neo/src/a321-auszug.js), der Cessna 172 (../../instrumente/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Gelände und Satellitenbild lädt die Seite aus ../mindesthoehen/. Aufruf: node mental-maths/src/build.js   (window.MENTAL für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.MENTAL = { S, act, syncUi, go, flight, advance, render, tick, lessonItems, LB, RULES, RULE, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, QZ, newTask, flyNumber, openRule, GAME, AC: () => AC, POOL, camera, controls, renderer, scene, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(js); new Function(a321);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
