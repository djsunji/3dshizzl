// Baut medical-diversion/index.html aus page.html, base.css, dem gemeinsamen Rahmen, dem durchsichtigen Menschen, dem Patienten mit Innenleben (patient.js) und dem 3D-Rauschen der Volumenwolken (../../gemeinsam),
// dem A321neo mit Kabine (aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js) Kartenbild und Höhen aus ../../flugplan/src und den Skripten in js/ (der Reihe nach).
// Aufruf: node medical-diversion/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const FP = path.join(repo, 'flugplan', 'src'), HOE = '06-hoehen.js';
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(HOE).sort();
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const glas = fs.readFileSync(path.join(repo, 'gemeinsam', 'glasmensch.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const pat = fs.readFileSync(path.join(here, 'patient.js'), 'utf8');   // Patient mit Innenleben
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + glas + '\n/* ---- patient.js ---- */\n' + pat + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(f === HOE ? FP : here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const MARK = 'return { g: cg, meshes, DU, du:', roh = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true }); if (roh.split(MARK).length !== 2) throw new Error('Marke im A321-Auszug fehlt: ' + MARK);
const a321 = roh.replace(MARK, () => 'return { drawPFD, drawND, drawEWD, drawSD, g: cg, meshes, DU, du:');   // Bildschirme im Cockpit zeichnen
new Function(a321);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js)
  .replace('/*KARTE*/', () => 'data:image/webp;base64,' + fs.readFileSync(path.join(FP, 'karte.webp')).toString('base64'));
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('medical-diversion/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
