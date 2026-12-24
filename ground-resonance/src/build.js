// Baut ground-resonance/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den vier Hubschraubern (rotorkoepfe/src/kopf-auszug.js
// schneidet sie mit beweglichem Rotorkopf aus schweizer-300c, uh-60, h125 und r44), dem durchsichtigen Menschen, den Wolken und den Skripten in js/.
// Bühne, Boden, Flugplatz, Bäume und Wolken kommen aus helikopter-leistung/src/js und circling/src/js/24-natur.js, die beweglichen Köpfe aus
// rotorkoepfe/src/js/30-koepfe.js, das Gerüst der Diagramme aus rotorgrenzen/src/js: nach Änderungen dort neu bauen.
// Aufruf: node ground-resonance/src/build.js   (window.GRES steht für Tests bereit, window.GRES_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = 'helikopter-leistung', LEIH = { '20-szene.js': HL, '25-gelaende.js': HL, '26-plaetze.js': HL, '27-baeume.js': HL, '30-koepfe.js': 'rotorkoepfe', '35-wolken.js': HL };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Stück aus einer Datei: von … bis (ohne)
const stueck = (o, f, a, b) => { const t = rd(path.join(repo, o, 'src', 'js', f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in ' + o + '/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- ' + o + '/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const ohneModul = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const VOR = {
  '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n',
  '31-heli.js': () => '/* ---- gemeinsam/glasmensch.js ---- */\n' + ohneModul(rd(path.join(repo, 'gemeinsam', 'glasmensch.js')) + '\n') + '\n',
  '50-diagramme.js': () => stueck('rotorgrenzen', '50-diagramme.js', 'function chartBase(', 'const CHARTS = '),
};
// Anpassungen: nur der Flugplatz bleibt, Wald und Stadt fallen weg. [von, neu] ersetzt eine Stelle, [von, neu, bis] einen Abschnitt (bis bleibt stehen)
const NEU = {
  '26-plaetze.js': [['/* ---------- Landeplatz im Wald ---------- */', 'const VERKEHR = [];\n', 'function ortSync()'], ['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = 5, bl = clamp(q / 15, 0.06, 1), dir = 0.5;']],
  '27-baeume.js': [['  /* Wald: dicht', '', '  return {};']],
};
const teil = f => {
  let t = rd(LEIH[f] ? path.join(repo, LEIH[f], 'src', 'js', f) : path.join(here, 'js', f));
  for (const [a, b, bis] of NEU[f] || []) { const i = t.indexOf(a), j = bis ? t.indexOf(bis, i) : i + a.length; if (i < 0 || j < i) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.slice(0, i) + b + t.slice(j); }
  return (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + t;
};
const dbg = '\nwindow.GRES = { S, act, syncUi, go, startAt, advance, render, ui, resize, flUpdate, setKind, re, LESSONS, lessonItems, setupLesson, lesActive, lesVal, CHARTS, RULES, CALC, DQ, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handAct, handOff, get HAND() { return HAND; }, KOPFE, HX: HELIX, camera, controls, renderer, scene, LB, settle() { tw = null; placeAll(); setCam(camPose(S.view)); lastAnchor = ankerP(); } };';
const wolken = '/* ---- gemeinsam/puffwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohneModul(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n');
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const heli = ['schweizer-300c', 'uh-60', 'h125', 'r44'].map(k => require('../../rotorkoepfe/src/kopf-auszug.js')(repo, k)).join('\n'); new Function(heli);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', heli], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
