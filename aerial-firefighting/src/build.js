// Baut aerial-firefighting/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der H125
// (../../gemeinsam/heli-auszug.js), dem Glasmenschen, den gemeinsamen Wolken und den Skripten in js/. Bühne und Wolken kommen aus
// helikopter-leistung/src/js, der Baukasten aus offshore-hoist/src/js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node aerial-firefighting/src/build.js   (window.FIRE steht für Tests bereit, window.FIRE_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = { '20-szene.js': HL, '24-bau.js': path.join(repo, 'offshore-hoist', 'src', 'js'), '35-wolken.js': HL };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Anpassungen der übernommenen Teile: Tag bleibt Tag, auch im dunklen Design (SH färbt die Welt, TH die Diagramme); Wolken über den Bergen
const NEU = {
  '20-szene.js': [["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = false; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME.light;"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'],
    ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(SH.bot);'], ['scene.fog.color.set(TH.fog);', 'scene.fog.color.set(SH.fog);'], ['V(-0.42, 0.62, 0.55)', 'V(-0.5, 0.66, 0.56)']],
  '35-wolken.js': [['BASE = 1650', 'BASE = 2300']],
};
const teil = f => { let t = rd(path.join(LEIH[f] || path.join(here, 'js'), f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return ohne(t); };
const dbg = '\nwindow.FIRE = { S, act, syncUi, go, startAt, advance, render, ui, resize, setKind, re, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, DQ, newQuestion, answer, askNow, handOn, handOff, HIN, attOn, attOff, attAim, attHilf, attStep, get ATQ() { return ATQ; }, FEUER, RAUCH, tubes, get handQ() { return handQ; }, get handEnd() { return handEnd; }, camera, controls, renderer, scene, HP0, HM, toW, flight, runZ, hAt, TGT, settle() { tw = null; S.uCh = null; heliUpdate(); placeHeli(0); worldStep(true); setCam(camPose(S.view)); lastAnchor = anchorP(); } };';
const gem = f => '/* ---- gemeinsam/' + f + ' ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', f)));
const js = '(function () {\n"use strict";\n' + ['puffwolken.js', 'volumenwolken.js', 'glasmensch.js'].map(gem).join('\n') + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + teil(f)).join('\n') + dbg + '\n})();';
new Function(js);
const helis = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'h125', 'makeH125');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
