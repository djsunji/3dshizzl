// Baut tropopause/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Skripten in js/. Dazu die vier Gewitterprofile (../daten/gewitter.js).
// Die Bühne (20-szene.js) kommt unverändert aus ../../contrails/src/js/, die A321neo aus ../../a321neo.
// Zur Laufzeit: daten/jahr.js, daten/tage.js, daten/strecken.js und ../navigationsglobus/earth.webp.
// Aufruf: node tropopause/src/build.js   (window.TROP steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
const parts = own.concat(['20-szene.js'].map(f => [f, path.join(repo, 'contrails', 'src', 'js', f)])).sort((a, b) => a[0] < b[0] ? -1 : 1);
const jets = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const storms = rd(path.join(here, '..', 'daten', 'gewitter.js'));
const dbg = '\nwindow.TROP = { S, TP, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, LB, newQuestion, answer, get ST() { return ST; }, get RN() { return RN; }, get LES() { return LES; }, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } lastUi = lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n/* ---- daten/gewitter.js ---- */\n' + storms + '\n' + parts.map(([f, p]) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(p, 'utf8')).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('tropopause/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
