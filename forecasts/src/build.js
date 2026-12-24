// Baut forecasts/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Zur Laufzeit kommen dazu: laeufe/<lage>.js (ECMWF), alpen.webp, alpen-hoehe.webp, aus ../blocking/ die Karte (karte.webp, karte-hoehe.webp) und aus ../navigationsglobus/ die Küsten (land.js).
// Aufruf: node forecasts/src/build.js   (window.FCT steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.FCT = { S, DEF, FC, LD, act, go, refresh, setMode, frame, syncUi, openLesson, LESSONS, settle, newQuestion, answer, tap, QZ, FRAGEN, camera, controls, renderer, scene, LB, cam: camPose, tilePos, lesNums, get LES() { return LES; }, get ready() { return !!HG.eu && !!TEX.col.image && (S.mode === \'grid\' ? !!HG.al && !!TEX.ac.image : !needRun() || RDY()); } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
