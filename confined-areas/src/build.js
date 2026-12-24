// Baut confined-areas/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), R44 und H125 (../../gemeinsam/heli-auszug.js),
// dem Glasmenschen, den gemeinsamen Wolken und den Skripten in js/. Bühne und Wolken kommen aus helikopter-leistung/src/js, der Baukasten aus
// offshore-hoist/src/js, Bäume, Gras, Steine und das Gerüst der Diagramme aus external-loads/src/js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node confined-areas/src/build.js   (window.CONF steht für Tests bereit, window.CONF_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = { '20-szene.js': HL, '24-bau.js': path.join(repo, 'offshore-hoist', 'src', 'js'), '35-wolken.js': HL };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Stück aus einer Datei: von … bis (ohne)
const stueck = (o, f, a, b) => { const t = rd(path.join(repo, o, 'src', 'js', f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in ' + o + '/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- ' + o + '/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const VOR = {
  '25-gelaende.js': () => stueck('external-loads', '25-gelaende.js', 'const RAUSCH', 'const BODEN_GLSL'),
  '27-natur.js': () => { const E = 'external-loads', F = '27-natur.js'; return stueck(E, F, 'const paintG', 'const _m4') + stueck(E, F, '// Körnung im Shader', 'const GRASG = [') + stueck(E, F, 'const MATS = {', '/* ---------- Lasten'); },
  '50-diagramme.js': () => stueck('external-loads', '50-diagramme.js', 'function chartBase(', 'const zug = '),
};
// Anpassungen der übernommenen Bühne: Tag bleibt Tag, auch im dunklen Design (SH färbt die Welt, TH die Diagramme); Wolken über dem Gipfel
const NEU = {
  '20-szene.js': [["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = false; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME.light;"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'],
    ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(SH.bot);'], ['scene.fog.color.set(TH.fog);', "scene.fog.color.set('#a9c5e4');"], ['const scene = new T.Scene();', "// Dunst: gleichmässig zunehmend statt erst in grosser Ferne, damit Täler und Berge Tiefe bekommen\nT.ShaderChunk.fog_fragment = T.ShaderChunk.fog_fragment.replace('- fogDensity * fogDensity * vFogDepth * vFogDepth', '- fogDensity * max(0.0, vFogDepth - 250.0)');\nconst scene = new T.Scene();"], ['new T.FogExp2(TH.fog, 0.00006)', 'new T.FogExp2(TH.fog, 0.000062)'], ['V(-0.42, 0.62, 0.55)', 'V(-0.55, 0.68, 0.48)']],
  '35-wolken.js': [['BASE = 1650', 'BASE = 2300']],
};
const teil = f => { let t = rd(path.join(LEIH[f] || path.join(here, 'js'), f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return ohne((VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + t); };
const dbg = '\nwindow.CONF = { S, act, syncUi, go, startAt, advance, render, ui, resize, setKind, re, LESSONS, lessonItems, setupLesson, CHARTS, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, DQ, RULES, CALC, newQuestion, answer, askNow, handOn, handOff, HIN, get handQ() { return handQ; }, get handEnd() { return handEnd; }, camera, controls, renderer, scene, HP0, HELIS, toW, flight, settle() { tw = null; S.frei = false; heliUpdate(); placeHeli(0); worldStep(); setCam(camPose(S.view)); } };';
const gem = f => '/* ---- gemeinsam/' + f + ' ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', f)));
const js = '(function () {\n"use strict";\n' + ['puffwolken.js', 'volumenwolken.js', 'glasmensch.js'].map(gem).join('\n') + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const aus = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'));
let h125 = aus(repo, 'h125', 'makeH125'); if (!h125.includes('E.b1 = 0;')) throw new Error('Rotorneigung des H125 nicht gefunden'); h125 = h125.replace('E.b1 = 0;', 'E.b1 = (z.lat || 0) / D2R;');
let r44 = aus(repo, 'r44', 'makeR44'); if (!r44.includes('vec3(0.17, 0.18, 0.2)')) throw new Error('Innenverkleidung des R44 nicht gefunden'); r44 = r44.replace('vec3(0.17, 0.18, 0.2)', 'vec3(0.07, 0.075, 0.084)');   // dunklere Verkleidung, damit in der Pilotensicht die Landschaft zählt
const helis = r44 + '\n' + h125; new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
