// Baut nebel/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A321neo
// (aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Gelände und Luftbild kommen zur Laufzeit aus ../luftraum/ (zh-data.js, zh-aerial.webp, zh-airport.webp).
// Aufruf: node nebel/src/build.js   (mit DEBUG=1 entsteht debug.html mit window.NEBEL für Tests; gehört nicht ins Repository)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = process.env.DEBUG ? '\nwindow.NEBEL = { S, U, VIS, FOG, get FS() { return FS; }, get DEC() { return DEC; }, get SEGV() { return SEGV; }, LAYERS: () => LAYERS, setH, setMode, setTime, go, decide, flightAt, cloudDensity, camera, controls, renderer, scene, get LES() { return LES; } };' : '';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const file = path.join(here, '..', process.env.DEBUG ? 'debug.html' : 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
