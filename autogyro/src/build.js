// Baut autogyro/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem R44 (../../gemeinsam/heli-auszug.js), dem
// durchsichtigen Menschen, den gemeinsamen Wolken und den Skripten in js/. Bühne, Gelände, Flugplatz, Bäume und Wolken kommen aus
// helikopter-leistung/src/js und circling/src/js/24-natur.js, die Formhelfer aus rotor-configurations/src/js/28-formen.js, die Luftteilchen (Klasse
// Strom) und das Gerüst der Diagramme aus rotorgrenzen/src/js: nach Änderungen dort neu bauen.
// Aufruf: node autogyro/src/build.js   (window.GYRO steht für Tests bereit, window.GYRO_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), gem = f => rd(path.join(repo, 'gemeinsam', f)).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), RG = path.join(repo, 'rotorgrenzen', 'src', 'js'), LEIH = { '20-szene.js': HL, '25-gelaende.js': HL, '26-plaetze.js': HL, '27-baeume.js': HL, '35-wolken.js': HL, '28-formen.js': path.join(repo, 'rotor-configurations', 'src', 'js') };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(LEIH)).sort();
// Stücke aus rotorgrenzen/: von … bis (ohne)
const stueck = (f, a, b) => { const t = rd(path.join(RG, f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in rotorgrenzen/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- rotorgrenzen/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const VOR = { '41-luft.js': () => stueck('40-stroemung.js', '// Luftströmung um einen Rotor.', 'const _yy = '), '50-diagramme.js': () => stueck('50-diagramme.js', 'function chartBase(', 'const CHARTS = '), '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' };
// Anpassungen: Piste statt Hubschrauberstreifen (660 m, Gras rundum), kein Kran und keine Baumreihe im Abflug, Windsack nach dem Wind dieses Modells
const PISTE = `for (const [x, t, r] of [[-6, '09', 0], [606, '27', 1]]) { const k = schild(G, 6.4, 5, 256, 200, (g, W, H) => { g.fillStyle = '#fff'; g.font = '800 180px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2 + 8); }, x, 0.03, 0); if (r) k.rotation.z = PI / 2; }
  for (const x of [-21, 621]) for (let i = -4; i <= 4; i++) if (i) schild(G, 1.05, 11, 8, 8, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }, x, 0.03, i * 1.95 - Math.sign(i) * 0.5);
  for (let x = 22; x < 590; x += 30) schild(G, 0.4, 15, 8, 8, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }, x, 0.03, 0);
`;
const NEU = {
  '20-szene.js': [["['#hud', '#camSeg'", "['#hud', '#pads', '#camSeg'"]],
  '25-gelaende.js': [['vec2(195.0, 0.0), vec2(470.0 + n, 165.0 + n)', 'vec2(300.0, 0.0), vec2(700.0 + n, 168.0 + n)'], ['vec2 f = p - vec2(180.0, 0.0); float a = kasten(p, vec2(180.0, 0.0), vec2(200.0, 13.0), px);', 'vec2 f = p - vec2(300.0, 0.0); float a = kasten(p, vec2(300.0, 0.0), vec2(330.0, 10.0), px);'], ['linie(abs(f.y) - 12.2, 0.22, px) * step(abs(f.x), 199.4), linie(abs(f.x) - 199.2, 0.22, px) * step(abs(f.y), 12.4)', 'linie(abs(f.y) - 9.3, 0.18, px) * step(abs(f.x), 329.4), 0.0'], ['vec2(0.0, -44.0), vec2(6.0, 30.0)', 'vec2(0.0, -42.0), vec2(6.0, 33.0)']],
  '26-plaetze.js': [['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = S.wind, bl = clamp(q / 15, 0.06, 1), dir = -S.wdir * DEG;'], ['for (let x = -20; x <= 380; x += 25) for (const z of [-14, 14])', 'for (let x = -30; x <= 630; x += 30) for (const z of [-11.5, 11.5])'], ["k.fertig(G, MMET); lichter(G, [[kx, 46.4, 0], [kx, 41.6, 42]], '#ff3b30', 9);", ''], ['windsack(G, -26, -24);', 'windsack(G, 60, -26);']],
  '27-baeume.js': [['(x > -300 && x < 700 && Math.abs(z) < 190)', '(x > -430 && x < 1030 && Math.abs(z) < 196)'], ['for (let z = -150; z <= 150; z += 7) for (const dx of [0, 9])', 'for (let z = 1; z < 0; z += 7) for (const dx of [0, 9])']],
};
const NATUR = require('./natur.js'); for (const f in NATUR.NEU) NEU[f] = (NEU[f] || []).concat(NATUR.NEU[f]);
const teil = f => {
  let t = rd(LEIH[f] ? path.join(LEIH[f], f) : path.join(here, 'js', f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); }
  for (const [g, a, b, neu] of NATUR.STUECKE) if (g === f) { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stück in ' + f + ' nicht gefunden: ' + a); t = t.slice(0, i) + neu + t.slice(j); }
  if (f === '26-plaetze.js') { const i = t.indexOf('schild(G, 9, 9, 256, 256'), j = t.indexOf('const b = bau();', i); if (i < 0 || j < 0) throw new Error('Pistenmarken in 26-plaetze.js nicht gefunden'); t = t.slice(0, i) + PISTE + '  ' + t.slice(j); }
  return (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + t;
};
const dbg = '\nwindow.GYRO = { S, act, syncUi, go, startAt, advance, render, ui, resize, heliUpdate, setKind, re, LESSONS, lessonItems, setupLesson, lesVal, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handOff, HIN, get handS() { return handS; }, get tw() { return tw; }, LUFT, LB, camera, controls, renderer, scene, HP0, GM, settle() { tw = null; placeHeli(0); setCam(camPose(S.view)); lastAnchor = heliC(); } };';
const kopf = ['puffwolken.js', 'volumenwolken.js', 'glasmensch.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + gem(f)).join('\n');
const js = '(function () {\n"use strict";\n' + kopf + '\n' + parts.map(teil).join('\n').replace(/\nif \(typeof module[^\n]*\n/, '\n') + (process.env.NUR3D ? '' : dbg) + '\n})();';
new Function(js);
const heli = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'r44', 'makeR44'); new Function(heli);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', heli], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = process.env.ZIEL || path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
