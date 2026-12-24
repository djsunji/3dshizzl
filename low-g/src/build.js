// Baut low-g/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), R44 und H145 (../../gemeinsam/heli-auszug.js), dem gläsernen Piloten,
// den gemeinsamen Wolken und den Skripten in js/. Bühne, Boden, Flugplatz, Bäume und Wolken kommen aus helikopter-leistung/src/js und circling/src/js/24-natur.js,
// das Gerüst der Diagramme aus rotorgrenzen/src/js: nach Änderungen dort neu bauen.
// Aufruf: node low-g/src/build.js   (window.LOWG steht für Tests bereit, window.LOWG_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
// Stück aus einer Datei: von … bis (ohne)
const stueck = (o, f, a, b) => { const t = rd(path.join(repo, o, 'src', 'js', f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in ' + o + '/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- ' + o + '/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const ohneModul = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const VOR = {
  '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n',
  '30-heli.js': () => '/* ---- gemeinsam/glasmensch.js ---- */\n' + ohneModul(rd(path.join(repo, 'gemeinsam', 'glasmensch.js')) + '\n') + '\n',
  // Hier zählt R.N die Bilder (R.n ist das Lastvielfache), das Diagramm endet mit dem Ablauf, und die Achsen zeigen auch halbe Werte
  '50-diagramme.js': () => [['R.n /', 'R.N /'], ['i < R.n;', 'i < R.N;'], ['R.T[R.n - 1] || 10 : R.tEnd', 'R.T[R.N - 1] || 10 : R.o.T'], ['fmt(v)).width / 2', 'zahl(v, X[2])).width / 2'], ['g.fillText(fmt(v), e', 'g.fillText(zahl(v, X[2]), e'], ['Math.max(10, S.hand', 'Math.max(S.hand ? 10 : 9, S.hand']].reduce((t, [a, b]) => { if (!t.includes(a)) throw new Error('Stelle in rotorgrenzen/50-diagramme.js nicht gefunden: ' + a); return t.replace(a, b); }, stueck('rotorgrenzen', '50-diagramme.js', 'function chartBase(', 'const CHARTS = ')),
};
// Anpassungen: nur der Flugplatz bleibt (Wald und Stadt fallen weg), der Windsack zeigt schwachen Gegenwind.
// [von, neu] ersetzt eine Stelle, [von, neu, bis] einen Abschnitt (bis bleibt stehen)
const NEU = {
  '26-plaetze.js': [['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const bl = 0.35, dir = 0;'], ['/* ---------- Landeplatz im Wald ---------- */', 'const VERKEHR = [];\n', 'function ortSync()'], ['schild(G, 9, 9, 256, 256, (g, W, H) => hMal', 'schild(G, 6.4, 6.4, 256, 256, (g, W, H) => hMal']],
  '27-baeume.js': [['/* Wald: dicht', '', '  return {};']],
};
const teil = f => {
  let t = rd(LEIH.includes(f) ? path.join(HL, f) : path.join(here, 'js', f));
  for (const [a, b, bis] of NEU[f] || []) { const i = t.indexOf(a), j = bis ? t.indexOf(bis, i) : i + a.length; if (i < 0 || j < i) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.slice(0, i) + b + t.slice(j); }
  return (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + ohneModul(t + '\n');
};
const dbg = '\nwindow.LOWG = { S, act, syncUi, go, startAt, advance, render, ui, resize, heliUpdate, setLage, re, moment, LESSONS, lessonItems, setupLesson, lesActive, lesVal, CHARTS, RULES, CALC, DQ, camPose, stateAt, flight, KF, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handOff, HIN, get handS() { return handS; }, get handOver() { return handOver; }, HELIS, camera, controls, renderer, scene, HP0, settle() { tw = null; placeHeli(0); setCam(camPose(S.view)); lastAnchor = anker(); ruck = false; } };';
const wolken = '/* ---- gemeinsam/puffwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohneModul(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n');
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const aus = require(path.join(repo, 'gemeinsam', 'heli-auszug.js')), heli = aus(repo, 'r44', 'makeR44') + '\n' + aus(repo, 'h145', 'makeH145'); new Function(heli);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', heli], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
