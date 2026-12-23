// Baut whiteout/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen von H125 und UH-60L
// (../../gemeinsam/heli-auszug.js), dem Rauschen der gemeinsamen Volumenwolken und den Skripten in js/. Die Bühne kommt aus
// helikopter-leistung/src/js, der Baukasten für Hütte und Menschen aus offshore-hoist/src/js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node whiteout/src/build.js   (window.WHITE steht für Tests bereit, window.WHITE_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const LEIH = { '20-szene.js': path.join(repo, 'helikopter-leistung', 'src', 'js'), '24-bau.js': path.join(repo, 'offshore-hoist', 'src', 'js') };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Die Sonne steht tief und seitlich, damit Schneefeld und Wolke Schatten haben. Tag und Nacht hängen nur am Flug, nicht am dunklen Design der Seite: SH färbt die Welt, TH die Diagramme. uHaze 2: ganzer Himmel in der Farbe des Nebels
const NEU = { '20-szene.js': [['V(-0.42, 0.62, 0.55)', 'V(0.62, 0.5, 0.52)'], ["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = S.night; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME[d ? 'dark' : 'light'];"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'], ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(SH.bot);'], ['scene.fog.color.set(TH.fog);', 'scene.fog.color.set(SH.fog);'], ['uHaze * (1.0 - smoothstep(0.02, 0.4, h))', 'uHaze > 1.5 ? 1.0 : uHaze * (1.0 - smoothstep(0.02, 0.4, h))']] };
const teil = f => { let t = rd(path.join(LEIH[f] || path.join(here, 'js'), f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return ohne(t); };
const dbg = '\nwindow.WHITE = { S, act, syncUi, go, startAt, advance, render, ui, resize, setKind, re, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handOff, HIN, get handQ() { return handQ; }, camera, controls, renderer, scene, HP0, CL, CLU, HELIS, LUFT, settle() { tw = null; uCh = null; stateSync(); worldStep(0); placeHeli(0); setCam(camPose(S.view)); lastAnchor = anchorP(); } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js'))) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + teil(f)).join('\n') + dbg + '\n})();';
new Function(js);
const auszug = require(path.join(repo, 'gemeinsam', 'heli-auszug.js')), ROT = 'setRotor(phi, E, 1);';
// UH-60: Heckrotor dreht mit, Stabilator nach z.stab (39° im Schwebeflug, um 0° im Reiseflug)
let uh = auszug(repo, 'uh-60', 'makeUH60'); if (!uh.includes(ROT)) throw new Error('Rotor der UH-60 in heli-auszug.js nicht gefunden');
uh = uh.replace(ROT, () => ROT + ' if (FA.rot) FA.rot.rotation.z = phi * 4.6; STB.rotation.z = (z.stab === undefined ? 39 : z.stab) * D2R;');
const helis = [auszug(repo, 'h125', 'makeH125'), uh].join('\n');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
