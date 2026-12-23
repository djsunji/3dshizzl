// Baut helicopter-balance/index.html aus page.html, base.css, dem gemeinsamen Rahmen, der R44 und der H145 (../../gemeinsam/heli-auszug.js), den gläsernen
// Menschen (glasmensch.js), den gemeinsamen Wolken und den Skripten in js/. Bühne, Gelände, Flugplatz, Bäume und Wolken kommen aus helikopter-leistung/src/js
// und circling/src/js/24-natur.js, das Gerüst der Diagramme aus rotorgrenzen/src/js: nach Änderungen dort neu bauen.
// Aufruf: node helicopter-balance/src/build.js   (window.HBAL steht für Tests bereit, window.HBAL_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), gem = f => rd(path.join(repo, 'gemeinsam', f));
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
const tausch = (t, L, wo) => { for (const [a, b] of L) { if (!t.includes(a)) throw new Error('Stelle in ' + wo + ' nicht gefunden: ' + a.slice(0, 60)); t = t.replace(a, () => b); } return t; };
const stueck = (f, a, b) => { const t = rd(path.join(repo, 'rotorgrenzen', 'src', 'js', f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in rotorgrenzen/' + f + ' nicht gefunden'); return '/* ---- rotorgrenzen/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const VOR = { '50-diagramme.js': () => stueck('50-diagramme.js', 'function chartBase(', 'const CHARTS = '), '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' };
// Der Windsack folgt der Windrichtung dieses Modells
const NEU = { '26-plaetze.js': [['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = S.wind, bl = clamp(q / 15, 0.06, 1), dir = -S.wdir * DEG;']] };
const teil = f => (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + tausch(rd(path.join(LEIH.includes(f) ? HL : path.join(here, 'js'), f)), NEU[f] || [], f);
const wolken = gem('puffwolken.js') + '\n' + gem('volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?/, '\n'), mensch = gem('glasmensch.js').replace(/\nif \(typeof module[^\n]*/, '');
const dbg = '\nwindow.HBAL = { S, act, syncUi, go, advance, render, ui, resize, LESSONS, lessonItems, setupLesson, get LES() { return LES; }, get CG() { return CG; }, get SIM() { return SIM; }, QZ, newQuestion, answer, handOn, handOff, HIN, get GAME() { return GAME; }, camera, controls, renderer, scene, LB, setLoad, settle() { tw = null; placeHeli(0); setCam(camPose(S.view)); lastAnchor = heliC(); } };';
const js = '(function () {\n"use strict";\n' + wolken + '\n' + mensch + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
// Hubschrauber mit Tanks: beim Auszug bleiben sie stehen, dazu Türen, Tankinhalt und Steuerknüppel zum Bewegen
const auszug = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'));
const heli = tausch(auszug(repo, 'r44', 'makeR44'), [['"antennas"]', '"antennas","main-tank","aux-tank"]'], ['return { ROOT, root, byId, MAT,', 'return { ROOT, root, byId, MAT, setFuel, setDoors, cycStick, tank: MAT.tank,']], 'R44') + '\n' + tausch(auszug(repo, 'h145', 'makeH145'), [['BLEIB = [', 'BLEIB = ["main-tank",']], 'H145'); new Function(heli);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', gem('rahmen.css')], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', gem('rahmen.js')], ['/*HELIS*/', heli], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
