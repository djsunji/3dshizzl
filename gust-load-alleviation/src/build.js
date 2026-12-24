// Baut gust-load-alleviation/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne und Himmel aus steuerung/src/js (20-szene, 25-welt),
// der Airbus A350-900 des Repos, den Volumenwolken und den Skripten in js/ (der Reihe nach).
// Aufruf: node gust-load-alleviation/src/build.js   (window.GLA steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('gust-load-alleviation/build.js: ' + w + ' nicht gefunden'); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
parts.push(['steuerung/20-szene.js', rd(path.join(repo, 'steuerung', 'src', 'js', '20-szene.js'))]);
{ // Himmel und Wolken, ohne die Halle des Windkanals
  const w = rd(path.join(repo, 'steuerung', 'src', 'js', '25-welt.js')), i = w.indexOf('/* ---------- Halle des Windkanals'); need(i > 0, 'Halle'); parts.push(['steuerung/25-welt.js', w.slice(0, i)]);
}
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
const flug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a350-900', 'makeA350'); new Function(flug);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.GLA = { S, R, NOW, act, go, syncUi, changed, frame, restart, runs, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal, TASKS, startTask, taskState, RUNS: () => [RUN, REF] };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
