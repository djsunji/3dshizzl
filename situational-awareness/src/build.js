// Baut situational-awareness/index.html aus page.html, base.css, dem gemeinsamen Rahmen, den Wolken und dem durchsichtigen Menschen
// (../../gemeinsam), der A321neo mit Cockpit (../../a321neo/src/a321-auszug.js), der Boeing 787-9 (nur aussen), der Bühne aus
// stabilised-approach/src/js/20-szene.js und den Skripten in js/.
// Aufruf: node situational-awareness/src/build.js   (window.SITA steht für Tests bereit, window.SITA_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// Dazu nach aussen: die Zeichner der Cockpitbildschirme
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawSD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
const b789 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b787-9', 'makeB7879');
new Function(a321); new Function(b789);
// Tag oder Nacht gehört hier zum Schauplatz, nicht zum hellen oder dunklen Menü
const szene = swap(rd(path.join(repo, 'stabilised-approach', 'src', 'js', '20-szene.js')), 'const d = isDark() || S.night;', 'const d = S.night;');
const js_ = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]).concat([['20-szene.js', szene]]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
const dbg = '\nwindow.SITA = { S, act, seek, go, syncUi, render, advance, acUpdate, openCase, openCrew, openFreeze, openHome, LESSONS, lessonItems, setupLesson, get LES() { return LES; }, get F() { return F; }, get PANES() { return PANES; }, TAGS, E, AK, ACF, CREW, BULB, LOOK, camera, cabCam, CO, cur, renderer, scene, cabScene, WORLD, LN, crewUi, caseUi, freezeUi, fzAns, FT_, fzOf, newQuestion, answer, lastCall, tick, setInside, rootBox, parts, CLU };';
const ohne = t => (t + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n'), gem = f => '/* ---- gemeinsam/' + f + ' ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', f)));
const js = '(function () {\n"use strict";\n' + ['puffwolken.js', 'volumenwolken.js', 'glasmensch.js'].map(gem).join('\n') + '\n' + js_.map(([f, t]) => '/* ---- ' + f + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*FLUGZEUGE*/', () => a321 + '\n' + b789).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + js_.map(p => p[0]).join(', ') + ')');
