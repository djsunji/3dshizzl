// Baut polar-operations/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Beim Bauen übernommen: Bühne, Wolkenschicht und Zeichenhilfen für Grafiken aus contrails/, Menschen aus survival/, Airbus A350-900 aus seinem Ordner.
// Zur Laufzeit: ../navigationsglobus/earth.webp. Fehlt eine Marke, bricht der Bau ab.
// Aufruf: node polar-operations/src/build.js   (window.POLAR3D steht für Prüfungen bereit, window.POLAR_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f)), other = (d, f) => rd(path.join(repo, d, 'src', 'js', f));
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Marke fehlt: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b).slice(0, 60)); return s.slice(i, j); };
const jets = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA359');
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const szene = swap(other('contrails', '20-szene.js'), 'new T.PerspectiveCamera(38, 1, 1, 600000)', 'new T.PerspectiveCamera(38, 1, 1, 6000)');
let vol = other('contrails', '40-volumen.js'); vol = swap(vol, cut(vol, 'const TR_FS', '// Schichtwolke als Volumen'), ''); vol = vol.slice(0, vol.indexOf('function draw(sc, over)')).replace(', overScene = new T.Scene()', '');
const ct = other('contrails', '55-tafeln.js'), tafeln = cut(ct, 'const css =', 'const KC') + cut(ct, 'function bars(', 'const drawErf');
// Menschen: 44 statt 8, Haut und Haare der Reihe nach
let men = other('survival', '28-menschen.js'); men = swap(men, 'const NMEN = PAX;', 'const NMEN = 44, lin = c => new T.Color(c);\nfunction mergeGeos(L) { const G = L.map(g => g.index ? g.toNonIndexed() : g), n = G.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of G) { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; } const q = new T.BufferGeometry(); q.setAttribute(\'position\', new T.BufferAttribute(P, 3)); q.setAttribute(\'normal\', new T.BufferAttribute(N, 3)); return q; }');
men = swap(men, 'grp = group(scene)', 'grp = group(null)'); men = swap(men, "c('head', SK[i])", "c('head', SK[i % 8])"); men = swap(men, ": SK[i]); c('hair', HA[i])", ": SK[i % 8]); c('hair', HA[i % 8])"); men = swap(men, "(o.c || SK)[i])", "(o.c || SK)[i % 8])");
const parts = [['05', own('05-rechnen.js').replace(/\nif \(typeof module[^\n]*$/, '')], ['10', own('10-basis.js')], ['20 contrails', szene], ['40 contrails', vol], ['28 survival', men], ['24', own('24-gelaende-daten.js')], ['30', own('30-flugzeug.js')], ['35', own('35-eismeer.js')], ['40', own('40-globus.js')], ['45', own('45-platz.js')], ['50', own('50-reiseflug.js')], ['55', swap(own('55-tafeln.js'), '/*AXES*/', tafeln)], ['57', own('57-faelle.js')], ['60', own('60-lektionen.js')], ['70', own('70-start.js')]];
const dbg = '\nwindow.POLAR3D = { S, PO, act, go, setMode, setH, syncUi, openLesson, LESSONS, CASES, CSN, frame, camera, controls, renderer, own: () => own, get LES() { return LES; }, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } uiDirty = true; lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n' + wolken + '\n' + parts.map(([n, s]) => '/* ---- ' + n + ' ---- */\n' + s).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('polar-operations/index.html', Buffer.byteLength(out), 'Bytes');
