// Baut minimum-fuel/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Beim Bauen übernommen: Bühne, Alpengelände und die leichte Fassung der Flugzeuge aus arrival-sequencing/, der A321neo aus a321neo/. Fehlt eine Marke,
// bricht der Bau ab. Aufruf: node minimum-fuel/src/build.js   (window.MINF steht für Prüfungen bereit, window.MINF_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f)).replace(/\nif \(typeof module[^\n]*$/, ''), arr = f => rd(path.join(repo, 'arrival-sequencing', 'src', 'js', f));
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Marke fehlt: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b).slice(0, 60)); return s.slice(i, j); };
const hoehen = 'const KX = 76.63, KZ = 111.2, _cl = (v, a, b) => Math.max(a, Math.min(b, v));\n' + cut(arr('05-rechnen.js'), 'const HG = ', '/* ---------- Piste und');
let gel = arr('25-gelaende.js'); gel = swap(gel, 'const terrU = {', 'const terrU = { uR: reachU.uR,'); gel = swap(gel, 'uniform vec3 uSun, uFog;', 'uniform vec3 uSun, uFog; uniform vec4 uR;'); gel = swap(gel, '  vec2 e = min(vP.xz', '  ${REACH}\n  vec2 e = min(vP.xz'); gel = gel.replace("texOK.forEach(f => f(t.image));", '');
const buehne = swap(arr('20-szene.js'), 'new T.PerspectiveCamera(40, 1, 0.5, 2600)', 'new T.PerspectiveCamera(40, 1, 0.5, 4500)'), fl = arr('28-flieger.js');
const flieger = swap(own('28-flieger.js'), '/*BAKE*/', cut(fl, 'const calm', 'const unlin') + cut(fl, 'function bake', 'const lowM'));
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const parts = [['05', own('05-rechnen.js')], ['06', own('06-fragen.js')], ['10', own('10-basis.js')], ['Höhen', hoehen], ['20', buehne], ['22', own('22-reichweite.js')], ['25', gel], ['28', flieger], ['30', own('30-marken.js')], ['35', own('35-ostkueste.js')], ['40', own('40-wetter.js')], ['45', own('45-tafel.js')], ['60', own('60-lektionen.js')], ['65', own('65-uebung.js')], ['70', own('70-start.js')]];
const dbg = '\nwindow.MINF = { S, act, go, syncUi, render, slowUi, advance, startAt, lessonItems, LB, EV, camera, controls, renderer, scene, gameOn, newQuestion, answer, get X() { return X; }, get GAME() { return GAME; }, get LES() { return LES; }, best: () => best(GAME.g), settle() { tw = null; step(); const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } };';
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([n, s]) => '/* ---- ' + n + ' ---- */\n' + s).join('\n') + dbg + '\n})();', jet = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(js); new Function(jet);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', jet], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('minimum-fuel/index.html', Buffer.byteLength(out), 'Bytes');
