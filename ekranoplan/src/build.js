// Baut ekranoplan/index.html aus page.html, base.css, dem gemeinsamen Rahmen, den gemeinsamen Wolken (../../gemeinsam) und den Skripten in js/.
// Bühne und Wolken kommen aus helikopter-leistung/src/js, der Baukasten und die Zeichenhilfen der Diagramme aus offshore-hoist/src/js:
// nach Änderungen dort auch dieses Modell neu bauen. Die Beiwerte aus 05-rechnen.js werden hier einmal gerechnet und eingesetzt.
// Aufruf: node ekranoplan/src/build.js   (window.EKR steht für Tests bereit, window.EKR_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), OH = path.join(repo, 'offshore-hoist', 'src', 'js');
const bis = (t, m) => { const i = t.indexOf(m); if (i < 0) throw new Error('Stelle nicht gefunden: ' + m); return t.slice(0, i); };
const LEIH = { '20-szene.js': [HL], '35-wolken.js': [HL], '24-bau.js': [OH, '/* ---------- Menschen'], '45-achsen.js': [OH, 'const EDGC', '50-diagramme.js'] };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Anpassungen der übernommenen Teile: Meer unter dem Horizont; Tag und Nacht hängen nur an der Fahrt (SH), das Design der Seite färbt die Diagramme (TH)
const NEU = { '20-szene.js': [['V(-0.42, 0.62, 0.55)', 'V(0.52, 0.46, 0.62)'], ["top: '#3f86d6', hor: '#cfe2f4'", "top: '#2f78c6', hor: '#d6e3ea'"], ["fog: '#c6d6e6'", "fog: '#dbe4e8'"],
  ["keyL.intensity = d ? 0.3 : 1.5; keyL.color.set(d ? '#a9c0ff' : '#fff0d8')", "keyL.intensity = d ? 0.42 : 1.5; keyL.color.set(d ? '#a9c0ff' : '#ffe3bc')"], ["hemiL.intensity = d ? 0.16 : 0.5", "hemiL.intensity = d ? 0.16 : 0.3"], ["d ? '#1a2233' : '#7d8468'", "d ? '#1a2233' : '#3f6470'"],
  // ferne Küste im Dunst: flache Vorberge und dahinter ein hoher, blasser Kamm
  ['  c = mix(c, uHazeC, uHaze', '  if (h > -0.02 && h < 0.06) { float az = atan(d.x, -d.z), mk = 1.0 - smoothstep(0.75, 1.75, abs(az + 0.15)), r1 = 0.0, r2 = 0.0, am = 0.5, fr = 5.0; for (int k = 0; k < 5; k++) { r1 += am * ns(vec2(az * fr * 2.3 + 11.0, float(k))); r2 += am * ns(vec2(az * fr + 31.0, float(k) + 9.0)); am *= 0.5; fr *= 2.1; } float b2 = (0.006 + 0.036 * r2 * r2) * mk, b1 = 0.013 * r1 * mk; vec3 fern = mix(vec3(0.63, 0.72, 0.81), vec3(0.075, 0.105, 0.17), uDark), nahe = mix(vec3(0.50, 0.61, 0.70), vec3(0.05, 0.075, 0.125), uDark); c = mix(c, mix(uHor, fern, 0.75), smoothstep(0.0012, 0.0, h - b2)); c = mix(c, mix(uHor, nahe, 0.72), smoothstep(0.0009, 0.0, h - b1)); }\n  c = mix(c, uHazeC, uHaze'],
  ["bot: '#a9bfd6'", "bot: '#5f8fae'"], ['uB: { value: 0.3 }', 'uB: { value: 0.5 }'],
  ["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = S.night; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME[d ? 'dark' : 'light'];"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'], ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(SH.bot);'], ['scene.fog.color.set(TH.fog);', 'scene.fog.color.set(SH.fog);']],
  '35-wolken.js': [['BASE = 1650', 'BASE = 1300'], ['let n = 0; return { step()', 'let n = 0; return { G, step()']], '45-achsen.js': [[/const CH_H = \{[^\n]*\n/, '']] };
const teil = f => { const L = LEIH[f]; let t = L ? rd(path.join(L[0], L[2] || f)) : rd(path.join(here, 'js', f)); if (L && L[1]) t = bis(t, L[1]); for (const [a, b] of NEU[f] || []) { if (!(a instanceof RegExp ? a.test(t) : t.includes(a))) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + String(a).slice(0, 50)); t = t.replace(a, () => b); } t = ohne(t); if (f === '05-rechnen.js') t += '\nR.setTab(' + JSON.stringify(require('./js/05-rechnen.js').mkTab()) + ');'; return t; };
const dbg = '\nwindow.EKR = { S, act, syncUi, go, startAt, advance, render, ui, resize, update, setKind, setCam, re, LESSONS, lessonItems, setupLesson, LB, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handOff, HIN, camera, controls, renderer, scene, SHIP, settle() { tw = null; update(0); worldStep(0, performance.now() / 1000); setCam(camPose(S.view)); lastA = null; } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')));
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + teil(f)).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
