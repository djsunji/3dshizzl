// Baut widerstand/index.html aus page.html, base.css, dem gemeinsamen Rahmen, der Bühne und der Halle aus steuerung/src/js (20-szene, 25-welt),
// Rauchbändern und Diagrammhilfen aus winglets/src/js, den Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Aufruf: node widerstand/src/build.js   (window.PDR steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('widerstand/build.js: ' + w + ' nicht gefunden'); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i) : s.length; need(i >= 0 && j > i, a); return s.slice(i, j); }, js0 = (m, f) => rd(path.join(repo, m, 'src', 'js', f));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
parts.push(['steuerung/20-szene.js', js0('steuerung', '20-szene.js')], ['steuerung/25-halle.js', cut(js0('steuerung', '25-welt.js'), '/* ---------- Halle des Windkanals', '// Schrift auf einer Tafel')]);
parts.push(['winglets/27-rauch.js', cut(js0('winglets', '30-stroemung.js'), '/* ---------- Rauchfäden', '// Rechnet Schicht')], ['winglets/64-diagramm.js', cut(js0('winglets', '65-tafeln.js'), 'function chartBase', 'function drawSpan')]);
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
const flug = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo) + '\n' + require(path.join(repo, 'da42', 'src', 'da42-auszug.js'))(repo) + '\n' + require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
new Function(flug);
const dbg = '\nwindow.PDR = { S, R, FW, FLEET, act, go, setPlace, syncUi, changed, frame, warm, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();'; new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
