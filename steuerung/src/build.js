// Baut steuerung/index.html aus page.html, base.css, dem gemeinsamen Rahmen, der Cessna 172 (propeller/src/c172-auszug.js), der Boeing 747-8
// (gemeinsam/flugzeug-auszug.js), den Volumenwolken (gemeinsam/volumenwolken.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node steuerung/src/build.js   (window.STEU steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const page = rd(path.join(here, 'page.html'));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
// Der Auszug gibt die Gelenke der Ruder nicht heraus: hier dazu nehmen, ohne die gemeinsame Datei zu ändern
let jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b747-8', 'makeB7478');
const MARK = 'ROOT, root, comps, byId, ENG:'; if (jet.split(MARK).length !== 2) throw new Error('Rückgabe von flugzeug-auszug.js geändert');
jet = jet.replace(MARK, 'ROOT, root, ANIM, setPivot, W, foilPt, comps, byId, ENG:'); new Function(jet);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.STEU = { S, R, CS, JS, BS, act, go, setPlace, goPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), VIEWS, camera, controls, renderer, scene, LB };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + c172 + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js);
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JET*/', () => jet).replace('/*JS*/', () => js);
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n');
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
