// Baut sonic-boom/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Halle aus steuerung/src/js (20-szene, 25-welt),
// den Volumenwolken, den Flugzeugen des Repos (Concorde, F/A-18C, 747-8) und den Skripten in js/ (der Reihe nach).
// Aufruf: node sonic-boom/src/build.js   (window.BOOM steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('sonic-boom/build.js: ' + w + ' nicht gefunden'); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['20-szene.js', '25-welt.js']) parts.push(['steuerung/' + f, rd(path.join(repo, 'steuerung', 'src', 'js', f))]);
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
const aus = f => require(path.join(repo, 'gemeinsam', f)), flug = [aus('concorde-auszug.js')(repo, 'makeConcorde'), aus('jet-auszug.js')(repo, 'fa-18c', 'makeFA18C'), aus('flugzeug-auszug.js')(repo, 'b747-8', 'makeB7478')].join('\n');
new Function(flug);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.BOOM = { S, BM, FL, PIN, TASK, TASKS, A0, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, craft, HANGAR, lesVal };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
