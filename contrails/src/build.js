// Baut contrails/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Flugzeuge beim Bauen ausgeschnitten: A321neo (../../a321neo), Boeing 737-200 und 747-8 (../../gemeinsam/flugzeug-auszug.js).
// Zur Laufzeit: ../mindesthoehen/alpen-data.js und alpen-bild.webp, ../luftmassen/karte.webp und karte-hoehe.webp.
// Aufruf: node contrails/src/build.js   (window.CTR steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), auszug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'));
const jets = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), auszug(repo, 'b737-200', 'makeB732'), auszug(repo, 'b747-8', 'makeB7478')].join('\n');
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const dbg = '\nwindow.CTR = { S, overScene, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, PL, plane, CT, best, get LES() { return LES; }, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } camera.fov = go.f; lastUi = lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('contrails/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
