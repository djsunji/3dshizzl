// Baut delta-wings/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Windkanalhalle aus steuerung/src/js (20-szene, 25-welt),
// Piste und Strömungsfarben aus winglets/src/js (26-boden, 30-stroemung, Düse und Waage aus 35-pruefling), den flatternden Bändern aus fluegelformen/src/js/35-kanal.js,
// den Volumenwolken, den Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Aufruf: node delta-wings/src/build.js   (window.DWV steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('delta-wings/build.js: ' + w + ' nicht gefunden'); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); need(i >= 0 && j > i, a); return s.slice(i, j); }, js1 = (d, f) => rd(path.join(repo, d, 'src', 'js', f));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['20-szene.js', '25-welt.js']) parts.push(['steuerung/' + f, js1('steuerung', f)]);
parts.push(['winglets/26-boden.js', js1('winglets', '26-boden.js')], ['winglets/28-stroemung.js', js1('winglets', '30-stroemung.js')]);
const fill = (f, k, t) => { const p = parts.find(q => q[0] === f); need(p && p[1].includes(k), k); p[1] = p[1].replace(k, () => t); };
fill('33-wirbel.js', '/*WAKE*/', cut(js1('fluegelformen', '35-kanal.js'), 'function makeWake(', '/* Wirbel über einer'));
fill('36-kanal.js', '/*WINGLETS-TEILE*/', cut(js1('winglets', '35-pruefling.js'), '/* Düse, Fänger, Waage', '/* Kräftebild am Schnitt */'));
{ const s = js1('steuerung', '28-verformen.js'), i = s.indexOf('function turnArrow('); need(i >= 0, 'turnArrow'); fill('36-kanal.js', '/*DREHPFEIL*/', s.slice(i, s.indexOf('\n}', i) + 2)); }
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
// Concorde: zusätzlich die Elevons bewegen
let conc = require(path.join(repo, 'gemeinsam', 'concorde-auszug.js'))(repo, 'makeConcorde'); { const a = 'return { ROOT, root, byId, MAT, poseGear(k)'; need(conc.includes(a), 'Rückgabe der Concorde'); conc = conc.replace(a, 'return { surf(E) { setSurfaces(E); }, ROOT, root, byId, MAT, poseGear(k)'); }
const flug = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C'), conc].join('\n');
new Function(flug);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.DWV = { S, DL, TB, SK, RW, AR, FLEET, VX, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal, TASKS, taskNow };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
