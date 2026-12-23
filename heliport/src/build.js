// Baut heliport/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Hubschraubern (gemeinsam/heli-auszug.js),
// den gemeinsamen Volumenwolken und den Skripten in js/. Bühne, Gelände, Spital mit Stadt, Bäume und Wolken kommen aus helikopter-leistung/src/js,
// die Naturfarben aus circling/src/js/24-natur.js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node heliport/src/build.js   (window.HELIPORT steht für Tests bereit, window.HELIPORT_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const cut = (t, a, b, neu) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle nicht gefunden: ' + a); return t.slice(0, i) + (neu || '') + t.slice(j); };
// Anpassungen der übernommenen Teile
const NEU = {
  // Tag und Nacht hängen nur an der Lektion, nicht am dunklen Design der Seite: SH färbt die Welt, TH die Diagramme
  '20-szene.js': [["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = S.night; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME[d ? 'dark' : 'light'];"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'], ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(d ? "#17251c" : "#54733c");'], ['scene.fog.color.set(TH.fog);', 'scene.fog.color.set(SH.fog);']],
  '25-gelaende.js': [['uSchnitt: { value: 1e9 } }', 'uSchnitt: { value: 1e9 }, uRwy: { value: 0 } }'], ['uniform float uSchnitt;', 'uniform float uSchnitt; uniform float uRwy;']],
  '26-plaetze.js': [], '27-baeume.js': [['  return {};\n})();', '  return { setz };\n})();']], '35-wolken.js': [],
};
const teil = f => {
  let t = rd(LEIH.includes(f) ? path.join(HL, f) : path.join(here, 'js', f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); }
  if (f === '25-gelaende.js') t = rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' + cut(t, 'vec3 flugplatz(', 'vec3 waldboden(', rd(path.join(here, 'js', '22-boden.glsl')) + '\n');
  if (f === '26-plaetze.js') { t = cut(t, '/* ---------- Flugplatz ---------- */', '/* ---------- Spital mit Dachlandeplatz'); t = cut(t, '  // Deck: weisses Kreuz', '  // Aufschrift und Kreuz'); }   // Marken, Lichter und Windsack baut dieses Modell selbst
  if (f === '27-baeume.js') t = cut(t, '  /* Flugplatz: Waldst', '  /* Stadt: Alleen');
  return ohne(t);
};
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
const dbg = '\nwindow.HELIPORT = { S, EYE, act, syncUi, go, startAt, advance, render, ui, resize, LESSONS, lessonItems, setupLesson, setTo, urteil, get LES() { return LES; }, get FL() { return FL; }, get DI() { return DI; }, FAULTS, RULES, CALC, QZ, newQuestion, answer, camera, controls, renderer, scene, LB, settle() { go(S.view, true); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')));
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + teil(f)).join('\n') + dbg + '\n})();';
new Function(js);
const auszug = require(path.join(repo, 'gemeinsam', 'heli-auszug.js')), helis = [['r44', 'makeR44'], ['h125', 'makeH125'], ['h145', 'makeH145'], ['uh-60', 'makeUH60']].map(([o, n]) => auszug(repo, o, n)).join('');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
