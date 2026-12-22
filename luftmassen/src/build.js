// Baut luftmassen/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Beim Bauen ausgeschnitten: Cessna 172 (../../cessna-172), Höhen und Wasser des Seelands (../../vogelschlag/src/js/15-landschaft.js).
// Daneben liegen karte.webp und karte-hoehe.webp (werkzeug/karte.py); die Luftbilder kommen zur Laufzeit aus ../vogelschlag/.
// Aufruf: node luftmassen/src/build.js   (window.AIRM steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const land = new Function(rd(path.join(repo, 'vogelschlag', 'src', 'js', '15-landschaft.js')) + '\nreturn LAND;')();
const LAND = {}; for (const k of ['mid', 'far', 'water', 'waterFar']) { if (!land[k]) throw new Error('15-landschaft.js: ' + k + ' fehlt'); LAND[k] = land[k]; }
const dbg = '\nwindow.AIRM = { S, act, go, refresh, setMode, frame, syncUi, settle, openLesson, newQuestion, answer, QZ, FRAGEN, LESSONS, get LES() { return LES; }, camera, controls, renderer, scene, eye, AM, clock, get ready() { return !!HG && photoLeft <= 0; } };';
const js = '(function () {\n"use strict";\nconst LAND = ' + JSON.stringify(LAND) + ';\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js); new Function(c172);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*C172*/', c172], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
