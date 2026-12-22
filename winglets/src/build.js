// Baut winglets/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Windkanalhalle aus steuerung/src/js (20-szene, 25-welt),
// den Volumenwolken (gemeinsam/volumenwolken.js), den Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Aufruf: node winglets/src/build.js   (window.WGL steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('winglets/build.js: ' + w + ' nicht gefunden'); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); need(i >= 0 && j > i, a); return s.slice(i, j); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['20-szene.js', '25-welt.js']) parts.push(['steuerung/' + f, rd(path.join(repo, 'steuerung', 'src', 'js', f))]);
// Segelflugzeug ASK 21 aus vorflug/: Farben hier für sRGB-Ausgabe
const vf = rd(path.join(repo, 'vorflug', 'src', 'js', '30-flieger.js')); let ask = cut(vf, 'const mP = ', '/* ---------- Zeppelin NT'); need(ask.includes('color: new T.Color(c)'), 'Farbe in mP'); ask = ask.replace('color: new T.Color(c)', 'color: lin(c)'); parts.push(['32-ask21.js', ask]);
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
const jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js')), flug = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), jet(repo, 'b737-200', 'makeB732'), jet(repo, 'crj900', 'makeCRJ9'), jet(repo, 'a380', 'makeA380'), jet(repo, 'b787-9', 'makeB789'), require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C')].join('\n');
new Function(flug);
const c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')), wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.WGL = { S, R, TB, GND, SKYP, FLEET, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + c172 + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
