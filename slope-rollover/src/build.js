// Baut slope-rollover/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), R44 und H125 (../../gemeinsam/heli-auszug.js),
// den gemeinsamen Wolken und den Skripten in js/. Bühne, Boden, Baukasten, Bäume und Wolken kommen aus helikopter-leistung/src/js und
// circling/src/js/24-natur.js, das Gerüst der Diagramme aus rotorgrenzen/src/js, die Menschen aus offshore-hoist/src/js: nach Änderungen dort neu bauen.
// Aufruf: node slope-rollover/src/build.js   (window.SLOPE steht für Tests bereit, window.SLOPE_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
// Stück aus einer Datei: von … bis (ohne)
const stueck = (o, f, a, b) => { const t = rd(path.join(repo, o, 'src', 'js', f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in ' + o + '/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- ' + o + '/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const VOR = {
  '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n',
  '28-hang.js': () => stueck('offshore-hoist', '24-bau.js', '/* ---------- Menschen', 'const HALT = ') + "const HALT = { steh: {}, stopp: { l: [80, 8, 95], r: [80, 8, 95] } };\n",
  '50-diagramme.js': () => stueck('rotorgrenzen', '50-diagramme.js', 'function chartBase(', 'const CHARTS = '),
};
// Anpassungen: eigener Schauplatz «hang» (Bergwiese), Flugplatz, Wald und Stadt fallen weg, der Windsack folgt dem Seitenwind, der H125 neigt die Scheibe auch seitlich.
// [von, neu] ersetzt eine Stelle, [von, neu, bis] einen Abschnitt (bis bleibt stehen)
const NEU = {
  '25-gelaende.js': [['({ field: 0, pad: 1, deck: 2 })', '({ field: 0, pad: 1, deck: 2, hang: 3 })'], ['else c = stadt(c, p, px);', 'else if (uSite < 2.5) c = stadt(c, p, px); else c = wiese(p, px);'],
    ['vec3 flugplatz(vec3 col, vec2 p, float px){', `vec3 wiese(vec2 p, float px){ float f = 1.0 - smoothstep(0.01, 0.12, px), a = vn(p * 0.35 + 3.0), b = vn(p * 1.7); vec3 g = gras(p, px); g = mix(g, vec3(0.52, 0.53, 0.27), 0.42 * smoothstep(0.45, 0.8, a)); g *= 0.9 + 0.2 * b + 0.22 * (vn(p * 26.0) - 0.5) * f; float e = smoothstep(0.7, 0.82, vn(p * 0.6 + 40.0) * 0.7 + 0.3 * vn(p * 4.0)); return mix(g, vec3(0.43, 0.37, 0.26), 0.35 * e); }
vec3 flugplatz(vec3 col, vec2 p, float px){`]],
  '26-plaetze.js': [['deck: group(scene, [0, -32, 0]) };', 'deck: group(scene, [0, -32, 0]), hang: group(scene) };'], ['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = Math.abs(S.wind), bl = clamp(q / 15, 0.06, 1), dir = S.wind >= 0 ? PI / 2 : -PI / 2;'], ['/* ---------- Flugplatz ---------- */', 'const VERKEHR = [];\n', 'function ortSync()']],
  '27-baeume.js': [['const R = rnd(2024)', 'return { mk, setz };\n', '  return {};'], ['  return {};', '']],
};
const teil = f => {
  let t = rd(LEIH.includes(f) ? path.join(HL, f) : path.join(here, 'js', f));
  for (const [a, b, bis] of NEU[f] || []) { const i = t.indexOf(a), j = bis ? t.indexOf(bis, i) : i + a.length; if (i < 0 || j < i) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.slice(0, i) + b + t.slice(j); }
  return (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + t;
};
const dbg = '\nwindow.SLOPE = { S, act, syncUi, go, startAt, advance, render, ui, resize, heliUpdate, setKind, re, LESSONS, lessonItems, setupLesson, lesActive, lesVal, CHARTS, RULES, CALC, DQ, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handOff, HIN, get handS() { return handS; }, get handO() { return handO; }, get handOver() { return handOver; }, HELIS, camera, controls, renderer, scene, HP0, settle() { tw = null; placeHeli(0); setCam(camPose(S.view)); lastAnchor = heliC(); } };';
const wolken = '/* ---- gemeinsam/puffwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const aus = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'));
let h125 = aus(repo, 'h125', 'makeH125'); if (!h125.includes('E.b1 = 0;')) throw new Error('Rotorneigung des H125 nicht gefunden'); h125 = h125.replace('E.b1 = 0;', 'E.b1 = (z.lat || 0) / D2R;');
const heli = aus(repo, 'r44', 'makeR44') + '\n' + h125; new Function(heli);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', heli], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
