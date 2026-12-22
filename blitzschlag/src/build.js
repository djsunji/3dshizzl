// Baut blitzschlag/index.html aus page.html, base.css, dem gemeinsamen Rahmen, dem A321neo (a321neo/src/a321-auszug.js), den
// Volumenwolken (gemeinsam/volumenwolken.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node blitzschlag/src/build.js   (window.ZAP steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const page = rd(path.join(here, 'page.html'));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo).replace('return API;', 'API.skin = { fpt, fnorm, foilPt, SD, VT, HT, W };\nreturn API;');
if (!a321.includes('API.skin')) throw new Error('A321: Schnittstelle nicht gefunden'); new Function(a321);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.ZAP = { S, R, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), VIEWS, camera, controls, renderer, scene, A321, LB, FINDS, find };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js);
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n');
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
