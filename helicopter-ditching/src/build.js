// Baut helicopter-ditching/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der H145
// (../../gemeinsam/heli-auszug.js), dem Glasmenschen, den gemeinsamen Wolken und den Skripten in js/. Bühne und Wolken kommen aus
// helikopter-leistung/src/js, der Baukasten aus offshore-hoist/src/js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node helicopter-ditching/src/build.js   (window.DITCH steht für Tests bereit, window.DITCH_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), OFF = path.join(repo, 'offshore-hoist', 'src', 'js'), LEIH = { '20-szene.js': HL, '24-bau.js': OFF, '35-wolken.js': HL }, ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Anpassungen der übernommenen Teile: Meer unter dem Horizont, im Dunst ausgeblendet, Wolken über der See
const NEU = { '20-szene.js': [["bot: '#a9bfd6'", "bot: '#5f8fae'"], ['smoothstep(0.02, 0.4, h)', 'smoothstep(0.02, 0.4 + 1.6 * uHaze, h)'], ['uB: { value: 0.3 }', 'uB: { value: 0.55 }'],
  // Der Tag bleibt Tag, auch im dunklen Design der Seite: SH färbt die Welt, TH die Diagramme
  ["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = false; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME[d ? 'dark' : 'light'];"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'], ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(SH.bot);'], ['scene.fog.color.set(TH.fog);', 'scene.fog.color.set(SH.fog);']], '35-wolken.js': [['BASE = 1650', 'BASE = 1500'], ['let n = 0; return { step()', 'let n = 0; return { G, step()']] };
const teil = f => { let t = rd(path.join(LEIH[f] || path.join(here, 'js'), f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return ohne(t); };
const dbg = '\nwindow.DITCH = { S, act, syncUi, go, startAt, advance, render, ui, resize, heliUpdate, setKind, re, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, DQ, RULES, CALC, newQuestion, answer, askNow, handOn, handOff, handAct, camera, controls, renderer, scene, HM, HP0, LEUTE, ZELLE, KR, seaU, flight, VOK, settle() { tw = null; heliUpdate(); welten(performance.now()); setCam(camPose(S.view)); lastAnchor = anchorP(); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js'))) + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', 'glasmensch.js')));
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + teil(f)).join('\n') + dbg + '\n})();';
new Function(js);
const helis = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'h145', 'makeH145');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
