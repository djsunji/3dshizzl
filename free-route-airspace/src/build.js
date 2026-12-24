// Baut free-route-airspace/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Die Bühne (20-szene.js) kommt aus ../../sigwx, der A321neo aus ../../a321neo. Die Musterlösungen der Aufgaben rechnet der Bau
// und legt sie als FR_SOL ab. Daneben liegen karte.webp und karte-hoehe.webp (aus werkzeug/karte.py).
// Aufruf: node free-route-airspace/src/build.js   (window.FRA steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const FR = require('./js/05-rechnen.js'), jet = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), SOL = {};
for (const k in FR.TASK) { const s = FR.solve(k); if (!s || !s.c.ok) throw new Error('keine Lösung für ' + k); SOL[k] = { fl: s.fl, p: s.pts.map(q => q.n) }; }
// Route für die Lektion «Keep away from the edge»: ein Punkt der Lösung von t1 rückt so an den Rand, dass nur die Regel mit 5 NM verletzt ist
{ const L = SOL.t1.p.map(n => FR.byN[n]), I = FR.PT.filter(q => q.t === 'I' && FR.SEE.includes(q.k)); let b = null; for (let i = 1; i < L.length - 1; i++) for (const q of I) { const R = L.slice(); R[i] = q; const c = FR.check(R, 350, [], 't1'); if (c.E.length === 1 && c.E[0].k === 'edge') { let d = 0; for (let j = 1; j < R.length; j++) d += FR.segKm(R[j - 1].p, R[j].p); if (!b || d < b.d) b = { d, R }; } } if (!b) throw new Error('keine Route am Rand'); SOL.edge = b.R.map(q => q.n); }
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)), parts = [...own, '20-szene.js'].sort(), src = f => f === '20-szene.js' ? path.join(repo, 'sigwx', 'src', 'js', f) : path.join(here, 'js', f);
const dbg = '\nwindow.FRA = { S, DEF, FR, FR_SOL, act, go, refresh, setMode, frame, syncUi, openLesson, LESSONS, settle, newQuestion, answer, QZ, FRAGEN, camera, controls, renderer, scene, pickAt, togglePt, camPose, get LES() { return LES; }, get CHK() { return CHK; }, get JET() { return JET; }, get ready() { return !!TEX.col.image && !!TEX.h.image; } };';
const js = '(function () {\n"use strict";\nconst FR_SOL = ' + JSON.stringify(SOL) + ';\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(src(f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js); new Function(jet);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JET*/', jet], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')', JSON.stringify(SOL));
