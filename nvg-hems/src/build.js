// Baut nvg-hems/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der H145 (gemeinsam/heli-auszug.js),
// den gemeinsamen Volumenwolken und den Skripten in js/. Bühne, Gelände, Spital mit Stadt, Bäume und Wolken kommen aus helikopter-leistung/src/js,
// die Naturfarben aus circling/src/js/24-natur.js, die Menschen aus offshore-hoist/src/js/24-bau.js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node nvg-hems/src/build.js   (window.NVG steht für Tests bereit, window.NVG_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = { '20-szene.js': HL, '24-bau.js': path.join(repo, 'offshore-hoist', 'src', 'js'), '25-gelaende.js': HL, '26-plaetze.js': HL, '27-baeume.js': HL, '35-wolken.js': HL };
const cut = (t, a, b, neu) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle nicht gefunden: ' + a); return t.slice(0, i) + (neu || '') + t.slice(j); };
// Anpassungen der übernommenen Teile
const NEU = {
  // Tag und Nacht hängen nur an der Lektion, nicht am dunklen Design der Seite: SH färbt die Welt, TH die Diagramme
  '20-szene.js': [["const d = isDark() || S.night; TH = THEME[d ? 'dark' : 'light'];", "const d = S.night; TH = THEME[isDark() ? 'dark' : 'light']; SH = THEME[d ? 'dark' : 'light'];"], ['function applyTheme()', 'let SH = null;\nfunction applyTheme()'], ['skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot);', 'skyU.uTop.value.set(SH.top); skyU.uHor.value.set(SH.hor); skyU.uBot.value.set(d ? "#17251c" : "#54733c");'], ['scene.fog.color.set(TH.fog);', 'scene.fog.color.set(SH.fog);'], ["['#hud', '#camSeg',", "['#hud', '#camSeg', '#lookSeg', '#pads',"]],
  // Boden: Tal mit Landstrasse, Strassenlicht als eigenes Leuchten (nicht als Farbe), Helligkeit im nahen Infrarot
  '25-gelaende.js': [['uSchnitt: { value: 1e9 } }', 'uSchnitt: { value: 1e9 }, uNir: { value: 0 }, uGl: { value: 1 } }'], ['if (uSite < 0.5) c = flugplatz(c, p, px); else if (uSite < 1.5) c = waldplatz(c, p, px); else c = stadt(c, p, px);', 'c = tal(stadt(c, p, px), p, px);'], ['b += uNacht * vec3(1.5, 0.95, 0.42)', 'gEm += w * uNacht * vec3(1.5, 0.95, 0.42)'], ['return c * wolkenschatten(p * 0.001);', 'return infrarot(c) * mix(wolkenschatten(p * 0.001), 1.0, uNacht);'], ["* uHell;');", "* uHell;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\\n totalEmissiveRadiance += gEm * uGl;');"], ['uniform float uHell;', 'uniform float uHell; uniform float uGl;']],
  '24-bau.js': [],
  // Lampen gehen an 36-lampen.js; das Deck steht auf 32 m über der Ebene
  '26-plaetze.js': [['deck: group(scene, [0, -32, 0])', 'deck: group(scene)'], ['vec3(1.0, 0.66, 0.3) * 0.75', 'vec3(1.0, 0.66, 0.3) * 2.6']],
  '27-baeume.js': [['  return {};\n})();', '  return { setz };\n})();'], ['if (rand(x, z) < 40 || Math.abs(z) < 60) continue;', 'if (rand(x, z) < 40 || Math.abs(z) < 60 || (x > 1200 && Math.abs(z + 650) < 48)) continue;']],
  '35-wolken.js': [['let n = 0; return { step()', 'let n = 0; return { G, step()']],
};
const teil = f => {
  let t = rd(path.join(LEIH[f] || path.join(here, 'js'), f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); }
  if (f === '25-gelaende.js') t = rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' + cut(t, 'vec3 flugplatz(', 'vec3 waldboden(', rd(path.join(here, 'js', '22-tal.glsl')) + '\n');
  if (f === '26-plaetze.js') { t = cut(t, '/* ---------- Flugplatz ---------- */', '/* ---------- Spital mit Dachlandeplatz'); t = cut(t, 'function lichter(', 'themeHooks.push', 'function lichter(parent, L, farbe, s) { for (const p of L) LAMPQ.push([...p, farbe, s || 1.6]); }\n'); }
  if (f === '27-baeume.js') t = cut(t, '  /* Flugplatz: Waldst', '  /* Stadt: Alleen');
  return ohne(t);
};
const parts = [...new Set(fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)))].sort();
const dbg = '\nwindow.NVG = { S, act, syncUi, go, startAt, advance, render, ui, resize, LESSONS, lessonItems, setupLesson, setTo, get LES() { return LES; }, get FL() { return FL; }, get EV() { return EV; }, get NIGHT() { return NIGHT; }, QZ, DQ, RULES, CALC, newQuestion, answer, handOn, handOff, HIN, camera, controls, renderer, scene, LAMPS, LB };';
const wolken = ['puffwolken.js', 'volumenwolken.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', f)))).join('\n');
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + teil(f)).join('\n') + dbg + '\n})();';
new Function(js);
const helis = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'h145', 'makeH145');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
