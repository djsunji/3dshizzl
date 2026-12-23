// Baut relative-motion/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), der A321neo
// (../../a321neo/src/a321-auszug.js), der 777-9 und der F/A-18C (../../gemeinsam), der Cessna 172 (../../instrumente/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Gelände und Satellitenbild lädt die Seite aus ../mindesthoehen/. Aufruf: node relative-motion/src/build.js   (window.RELMO für Tests)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.RELMO = { S, act, load, syncUi, uiTick, go, flight, advance, render, tick, lessonItems, LB, CASES, KEYS, openLab, LV, get FL() { return FL; }, get NOW() { return NOW; }, get LES() { return LES; }, newQuestion, answer, QZ, EYE, AC: () => AC, camera, controls, renderer, scene, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } } };';
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
const flug = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo) + '\n' + require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b777-9', 'makeB7779') + '\n' + require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C');
new Function(js); new Function(flug);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
