// Baut vmc-minima/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/. Aus dem Repo kommen
// Bühne und Volumenwolken (wolkenatlas/), C172 (cessna-172/), H145 (h145/), E195-E2 (e195-e2/) und der gläserne Pilot (gemeinsam/).
// Zur Laufzeit: ../anflugkarte/bern-data.js und bern-*.webp. Aufruf: node vmc-minima/src/build.js
// Für Prüfungen: window.VMC, window.VMC_STOP = true hält die Bildschleife an.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), W = path.join(repo, 'wolkenatlas', 'src', 'js');
const patch = (s, L, n) => { for (const [a, b] of L) { if (!s.includes(a)) throw new Error(n + ': Stelle fehlt: ' + a.slice(0, 60)); s = s.split(a).join(b); } return s; };
const szene = rd(path.join(W, '20-szene.js'));
let vol = rd(path.join(W, '40-volumen.js')); { const i = vol.indexOf('/* ---------- Dichte am Flugzeug'); if (i < 0) throw new Error('40-volumen: Schnittstelle fehlt'); vol = vol.slice(0, i); }
vol = patch(vol, [['425.0', '520.0'], ['window.CLA_N', 'window.VMC_N'], ['1.0 - exp(-pow(t / uHz, 1.5)); C = mix(', '1.0 - exp(-3.912 * t / uHz); C *= uNt; C = mix('], ['mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t))', 'smoothstep(uNr, uNr * 1.04, t)'], ['max(max(t0.x, max(t0.y, t0.z)), 0.0)', 'max(max(t0.x, max(t0.y, t0.z)), uNr)'], ['uniform int uSteps;', 'uniform vec3 uNt; uniform int uSteps;'], ['uHz: { value: 95000 } }', 'uHz: { value: 95000 }, uNt: { value: new T.Color(1, 1, 1) } }']], '40-volumen');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)), all = [...own.map(f => [f, rd(path.join(here, 'js', f))]), ['20-szene.js (wolkenatlas)', szene], ['40-volumen.js (wolkenatlas)', vol]].sort((a, b) => a[0] < b[0] ? -1 : 1);
const dbg = '\nwindow.VMC = { S, VM, act, go, setMode, syncUi, LESSONS, frame, camera, controls, renderer, scene, AC, PR, get FL() { return FL; }, get LES() { return LES; }, settle() { tw = null; const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.t); } };';
const js = '(function () {\n"use strict";\n' + all.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + dbg + '\n})();';
const jets = [require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')), require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'h145', 'makeH145'), require(path.join(repo, 'flugprofil', 'src', 'e195-auszug.js'))(path.join(repo, 'e195-e2', 'index.html')), rd(path.join(repo, 'gemeinsam', 'glasmensch.js'))].join('\n');
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(repo, 'wolkenatlas', 'src', 'base.css')) + '\n' + rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('vmc-minima/index.html', Buffer.byteLength(out), 'Bytes', '(' + all.map(a => a[0]).join(', ') + ')');
