// Baut step-climb/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Beim Bauen übernommen: Bühne, Wolkenschicht und Zeichenhilfen für Grafiken aus contrails/, Boeing 787-9 und A350-900 aus ihren Ordnern.
// Zur Laufzeit: ../navigationsglobus/earth.webp. Fehlt eine Marke, bricht der Bau ab.
// Aufruf: node step-climb/src/build.js   (window.STEP3D steht für Prüfungen bereit, window.STEP_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f)), other = (d, f) => rd(path.join(repo, d, 'src', 'js', f));
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Marke fehlt: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b).slice(0, 60)); return s.slice(i, j); };
const auszug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js')), jets = [auszug(repo, 'b787-9', 'makeB7879'), auszug(repo, 'a350-900', 'makeA359')].join('\n');
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const szene = swap(other('contrails', '20-szene.js'), 'new T.PerspectiveCamera(38, 1, 1, 600000)', 'new T.PerspectiveCamera(38, 1, 4, 5000)');
let vol = other('contrails', '40-volumen.js'); vol = swap(vol, cut(vol, 'const TR_FS', '// Schichtwolke als Volumen'), ''); vol = vol.slice(0, vol.indexOf('function draw(sc, over)')).replace(', overScene = new T.Scene()', '');
const ct = other('contrails', '55-tafeln.js'), tafeln = cut(ct, 'const css =', 'const KC') + cut(ct, 'function bars(', 'const drawErf');
const parts = [['05', own('05-rechnen.js').replace(/\nif \(typeof module[^\n]*$/, '')], ['10', own('10-basis.js')], ['20 contrails', szene], ['40 contrails', vol], ['35', own('35-meer.js')], ['30', own('30-flugzeug.js')], ['36', own('36-stufen.js')], ['45', own('45-strecke.js')], ['50', own('50-grat.js')], ['55', swap(own('55-tafeln.js'), '/*AXES*/', tafeln)], ['65', own('65-flug.js')], ['60', own('60-lektionen.js')], ['70', own('70-start.js')]];
const dbg = '\nwindow.STEP3D = { S, FY, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, SC, calc, flyCmd, runOf, get LES() { return LES; }, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } uiDirty = true; lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([n, s]) => '/* ---- ' + n + ' ---- */\n' + s).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('step-climb/index.html', Buffer.byteLength(out), 'Bytes');
