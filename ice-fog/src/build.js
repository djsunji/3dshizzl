// Baut ice-fog/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/. A321neo aus ../../a321neo,
// Bühne und Licht der Eiskristalle (20-szene, 35-licht, Strahlenrechnung, Eistabelle) aus ../../halos. Zur Laufzeit: fairbanks-data.js und drei Bilder.
// Aufruf: node ice-fog/src/build.js   (window.ICEFOG steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const halo = f => rd(path.join(repo, 'halos', 'src', 'js', f)), muss = (s, a, b) => { if (!s.includes(a)) throw new Error('halos hat sich geändert: ' + a.slice(0, 50)); return s.replace(a, () => b); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort(), jets = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
// Aus halos: nur das Eis, die Mie-Tabelle der Tropfen (0,2 MB) bleibt weg
const LEIH = {
  '05': halo('05-rechnen.js'), '06': halo('06-tabellen.js').replace(/drop: '[^']*'/, "drop: ''"), // Himmel dazu: Farben der tiefen Sonne am Horizont (rand, siehe 10-basis.js) und Polarlicht in der Nacht
  '20': [["'#legend'", "'#hudC'"], ["const skyU = { ", "const skyU = { uWarm: { value: 0 }, uAur: { value: 0 }, uT: { value: 0 }, "], ['fragmentShader: `uniform vec3 uTop;', 'fragmentShader: `uniform float uAur, uT; uniform vec3 uTop;'], ['varying vec3 vD;\nfloat hash', 'varying vec3 vD;\n${RANDL}\n${POLARL}\nfloat hash'], ['  float s = max(dot(d, uSun)', '  if (uWarm > 0.0) { vec3 r = rand(d, uHazeC); c = mix(c, r, h > 0.0 ? exp(-h * 7.5) : 1.0); }\n  if (uAur > 0.0 && h > 0.0) c += uAur * polar(d);\n  float s = max(dot(d, uSun)']].reduce((s, [a, b]) => muss(s, a, b), halo('20-szene.js')),
  '35': (s => s.slice(0, s.indexOf('/* ---------- Tropfen: Zeile')) + s.slice(s.indexOf('/* ---------- Eis ausgerichtet')))(halo('35-licht.js')),
};
if (LEIH['06'].length > 2e4) throw new Error('Tropfentabelle nicht entfernt');
const dbg = '\nwindow.ICEFOG = { S, W, IF, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, NU, TOFF, QZ, PLN, LAB, crystalAll, sizeVol, hAt, get LES() { return LES; }, settle(n) { crystalAll(n || 4e5); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } camera.fov = go.f; lastUi = 0; } };';
const teile = [...parts.map(f => [f, fs.readFileSync(path.join(here, 'js', f), 'utf8')]), ['05-halos-rechnen.js', LEIH['05']], ['06-halos-eis.js', LEIH['06']], ['20-halos-szene.js', LEIH['20']], ['35-halos-licht.js', LEIH['35']]].sort((a, b) => a[0] < b[0] ? -1 : 1);
const js = '(function () {\n"use strict";\n' + teile.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('ice-fog/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
