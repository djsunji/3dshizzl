// Baut treibstoffleck/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Beim Bauen übernommen: Bühne und Wolkenschicht aus contrails/, Raymarching der Fahne aus treibstoffablass/, A321neo mit Systemen aus a321neo/,
// Küsten des Nordatlantiks aus navigationsglobus/land.js. Fehlt eine Marke, bricht der Bau ab.
// Aufruf: node treibstoffleck/src/build.js   (window.LEAK3D steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f)), other = (d, f) => rd(path.join(repo, d, 'src', 'js', f));
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Marke fehlt: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b).slice(0, 60)); return s.slice(i, j); };
const jet = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true });
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
let szene = swap(other('contrails', '20-szene.js'), 'new T.PerspectiveCamera(38, 1, 1, 600000)', 'new T.PerspectiveCamera(38, 1, 0.5, 4000)');
let vol = other('contrails', '40-volumen.js'); vol = swap(vol, cut(vol, 'const TR_FS', '// Schichtwolke als Volumen'), ''); vol = vol.slice(0, vol.indexOf('function draw(sc, over)')).replace(', overScene = new T.Scene()', '');
const tf = other('treibstoffablass', '32-treibstoff.js'), march = cut(tf, 'const MARCH', '/* ---------- Strahl'), tafeln = cut(other('contrails', '55-tafeln.js'), 'const css =', 'const KC');
const { LAND } = (() => { const window = {}; new Function('window', rd(path.join(repo, 'navigationsglobus', 'land.js')))(window); return window; })(), insel = other('treibstoffplanung', '35-insel.js');
// Eurasien liegt in den Daten um 360 Grad versetzt
const rings = new Function(cut(insel, 'function decodeLand', 'const ilon') + 'return decodeLand;')()(LAND).flatMap(r => [r, r.map(p => [Math.round(p[0] * 50 + 18000) / 50, p[1]])]).map(r => r.filter(p => p[0] > -48 && p[0] < 2 && p[1] > 28 && p[1] < 55)).filter(r => r.length > 2);
const parts = [['05', own('05-rechnen.js').replace(/\nif \(typeof module[^\n]*$/, '')], ['Küsten', 'const LANDA = ' + JSON.stringify(rings) + ';'], ['10', own('10-basis.js')], ['20 contrails', szene], ['40 contrails', vol], ['35', own('35-meer.js')], ['30', own('30-flugzeug.js')], ['42', swap(own('42-fahne.js'), '/*MARCH*/', march)], ['45', own('45-gewichte.js')], ['50', own('50-atlantik.js')], ['55', swap(own('55-tafeln.js'), '/*AXES*/', tafeln)], ['60', own('60-lektionen.js')], ['70', own('70-start.js')]];
const dbg = '\nwindow.LEAK3D = { S, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, FL, doAct, seek, newFlight, E, LB, get F() { return F; }, get LOG() { return LOG; }, get TEND() { return TEND; }, get LES() { return LES; }, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } camera.fov = go.f; uiDirty = true; lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([n, s]) => '/* ---- ' + n + ' ---- */\n' + s).join('\n') + dbg + '\n})();';
new Function(js); new Function(jet);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jet], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('treibstoffleck/index.html', Buffer.byteLength(out), 'Bytes');
