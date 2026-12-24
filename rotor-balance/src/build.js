// Baut rotor-balance/index.html aus page.html, base.css, dem gemeinsamen Rahmen, vier Hubschraubern mit beweglichem Rotorkopf und den Skripten in js/.
// Geliehen: Rechenkern, Kopf-Auszug und Stellung der Köpfe aus rotorkoepfe/src, Bühne, Gelände, Flugplatz, Bäume und Wolken aus helikopter-leistung/src/js und
// circling/src/js/24-natur.js, Diagrammgerüst aus rotorkoepfe/src/js/50-diagramme.js, gläserne Menschen und Wolken aus gemeinsam/: nach Änderungen dort neu bauen.
// Aufruf: node rotor-balance/src/build.js   (window.BAL steht für Tests bereit, window.BAL_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), gem = f => rd(path.join(repo, 'gemeinsam', f)), ohneMod = t => t.replace(/\nif \(typeof module[^\n]*/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), RKJ = path.join(repo, 'rotorkoepfe', 'src', 'js'), LEIH = { '05-rechnen.js': RKJ, '20-szene.js': HL, '25-gelaende.js': HL, '26-plaetze.js': HL, '27-baeume.js': HL, '30-koepfe.js': RKJ, '35-wolken.js': HL };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
const NEU = { '26-plaetze.js': [['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = S.wind, bl = clamp(q / 15, 0.06, 1), dir = -S.wdir * DEG;']] };
const stueck = (f, a, b) => { const t = rd(path.join(RKJ, f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in rotorkoepfe/' + f + ' nicht gefunden: ' + a); return '/* ---- rotorkoepfe/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const VOR = { '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n', '50-diagramme.js': () => stueck('50-diagramme.js', 'function chartBase(', 'const HF = ') };
const teil = f => { let t = ohneMod(rd(path.join(LEIH[f] || path.join(here, 'js'), f))); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + t; };
const dbg = '\nwindow.BAL = { S, act, syncUi, go, setzen, advance, render, ui, resize, LESSONS, lessonItems, setupLesson, get LES() { return LES; }, QZ, newQuestion, answer, KOPFE, makeKopf, camera, controls, renderer, scene, HC, LB, JOB, jobNeu, jobRun, werte, HD, BX, rat, settle() { tw = null; placeAll(); setCam(camPose(S.view)); lastAnchor = HC.clone(); } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js, volumenwolken.js, glasmensch.js ---- */\n' + [gem('puffwolken.js'), gem('volumenwolken.js'), gem('glasmensch.js')].map(ohneMod).join('\n') + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const helis = ['r44', 'h125', 'uh-60', 'h145'].map(k => require(path.join(repo, 'rotorkoepfe', 'src', 'kopf-auszug.js'))(repo, k)).join('\n'); new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', gem('rahmen.css')], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', gem('rahmen.js')], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
