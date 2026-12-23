// Baut blocking/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Zur Laufzeit kommen dazu: karte.webp, karte-hoehe.webp, wetter/<lage>.js (ERA5) und aus ../navigationsglobus/ die Küsten (land.js) und die Erde (earth.webp).
// Der A321neo wird beim Bauen aus ../../a321neo ausgeschnitten.
// Aufruf: node blocking/src/build.js   (window.BLK steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), jet = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const dbg = '\nwindow.BLK = { S, DEF, BK, LD, act, go, refresh, setMode, frame, syncUi, openLesson, LESSONS, settle, stepFlow, newQuestion, answer, QZ, FRAGEN, camera, controls, renderer, scene, LB, get LES() { return LES; }, get ready() { return !!HG && !!TEX.col.image && !!earthT.image && WXR(); } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js); new Function(jet);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JET*/', jet], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
