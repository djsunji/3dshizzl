// Baut airframe-parachute/index.html aus page.html, base.css, dem gemeinsamen Rahmen, den Volumenwolken und dem Glasmenschen
// (../../gemeinsam), Wolkenverteilung aus ../../kurvenflug/src/js, der Landschaft der Orbe-Ebene aus ../../notlandung/src/js und den
// Skripten in js/ (der Reihe nach). Die Seite lädt Luftbilder und Höhen aus ../notlandung/ (orbe-*).
// Aufruf: node airframe-parachute/src/build.js   (window.CAPS steht für Tests bereit, window.CAPS_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = f => rd(path.join(here, 'js', f)), nl = f => rd(path.join(repo, 'notlandung', 'src', 'js', f)), kf = f => rd(path.join(repo, 'kurvenflug', 'src', 'js', f)), gm = f => rd(path.join(repo, 'gemeinsam', f)).replace(/\nif \(typeof module[^\n]*(\n|$)/, '\n');
const must = (s, m) => { if (!s.includes(m)) throw new Error('Marke fehlt: ' + m); return s; };
// Landschaft: Höhen in eigener Hülle, damit sich die Namen der beiden Rechenkerne nicht stören
const hoehen = 'const { hAt, gFt, HI, HO } = (function () {\n' + must(nl('05-rechnen.js'), 'const HI = unpack(GEO.in), HO = unpack(GEO.out);') + '\nreturn { hAt, gFt, HI, HO };\n})();';
const gel = must(must(nl('25-gelaende.js'), "'orbe-weit.webp'"), 'function reachSet()').split("'orbe-").join("'../notlandung/orbe-").replace(/\nfunction reachSet\(\)[\s\S]*$/, '\n');
const bau = must(nl('28-bauten.js'), '/* ---------- Stromleitung'), bauten = bau.slice(0, bau.indexOf('/* ---------- Stromleitung'));
const wolken = must(kf('35-wolken.js'), 'const y = camera.position.y, on =').replace(/const y = camera\.position\.y, on = [^;]*;[^\n]*/, 'const on = true;');
// Bäume: zwischen Kamera und Flugzeug bleibt ein Streifen frei (uA, uK), sonst steht die Kamera nach der Landung im Baum
let baum = nl('27-baeume.js'); for (const [a, b] of [['uR: { value: 0 } }', 'uR: { value: 0 }, uA: { value: new T.Vector2(99, 99) }, uK: { value: new T.Vector2(99, 99) } }'], ['uniform vec3 uC; uniform float uR;', 'uniform vec3 uC; uniform float uR; uniform vec2 uA, uK;'],
  ['transformed *= 1.0 - smoothstep(uR * 0.86, uR * 0.98, d);', 'transformed *= 1.0 - smoothstep(uR * 0.86, uR * 0.98, d); vec2 w = instanceMatrix[3].xz - uA, e = uK - uA; float q = clamp(dot(w, e) / max(dot(e, e), 1e-9), 0.0, 1.25); transformed *= smoothstep(0.022, 0.03, length(w - e * q));'], ['on: () => !!mask', 'U, on: () => !!mask']]) baum = must(baum, a).replace(a, () => b);
const parts = [['gemeinsam/puffwolken.js', gm('puffwolken.js')], ['gemeinsam/volumenwolken.js', gm('volumenwolken.js')], ['gemeinsam/glasmensch.js', gm('glasmensch.js')], ['05-rechnen.js', own('05-rechnen.js')], ['notlandung/05-rechnen.js (Höhen)', hoehen], ['10-basis.js', own('10-basis.js')], ['notlandung/20-szene.js', nl('20-szene.js')], ['notlandung/25-gelaende.js', gel],
  ['notlandung/27-baeume.js', baum], ['notlandung/28-bauten.js', bauten], ['kurvenflug/35-wolken.js', wolken], ...['30-flieger.js', '40-schirm.js', '45-anzeigen.js', '60-lektionen.js', '65-uebung.js', '70-start.js'].map(f => [f, own(f)])];
const dbg = '\nwindow.CAPS = { S, F, act, go, syncUi, setup, rebuild, advance, render, tick, lab, placeAll, moveParts, LESSONS, lessonItems, POOL, get FL() { return FL; }, get MAN() { return MAN; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, LB, manStart, CTRL, hudHtml, jump, settle() { tw = null; } };';
const js = '(function () {\n"use strict";\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('airframe-parachute/index.html', Buffer.byteLength(out), 'Bytes');
