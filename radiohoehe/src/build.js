// Baut radiohoehe/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A321neo
// (../../a321neo/src/a321-auszug.js), den gemeinsamen Wolken und den Skripten in js/.
// Aufruf: node radiohoehe/src/build.js   (window.RALT steht für Tests bereit, window.RA_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.RALT = { S, act, go, startAt, flight, render, advance, acUpdate, placeAc, syncUi, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, US, userReady, userStep, flarePull, camera, controls, renderer, scene, hAt, hudHtml, lesAfter, tick, OWN, W, settle() { tw = null; } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f)).replace(/^if \(typeof module.*$/m, '')).join('\n') + dbg + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('radiohoehe/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
