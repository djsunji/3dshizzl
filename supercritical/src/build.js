// Baut supercritical/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Windkanalhalle aus steuerung/src/js (20-szene, 25-welt),
// Strömungsfarben und Düse aus winglets/src/js (30-stroemung, 35-pruefling), den Stromfäden aus delta-wings/src/js/33-wirbel.js, den flatternden Bändern und dem Werkzeug für
// Flugzeuge aus fluegelformen/src/js (35-kanal, 30-typen), den Volumenwolken, dem A321neo des Repos, der Tafel tafel.json (aus tafel.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node supercritical/src/build.js   (window.SCW steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('supercritical/build.js: ' + w + ' nicht gefunden'); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); need(i >= 0 && j > i, a); return s.slice(i, j); }, js1 = (d, f) => rd(path.join(repo, d, 'src', 'js', f));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['20-szene.js', '25-welt.js']) parts.push(['steuerung/' + f, js1('steuerung', f)]);
{ const s = js1('winglets', '30-stroemung.js'), i = s.indexOf('const CC ='), j = s.indexOf('function makeSheet('); need(i >= 0 && j > i, 'const CC'); parts.push(['winglets/28-stroemung.js', s.slice(i, j).replace(/\n\/[/*][^\n]*\s*$/, '')]); }
const fill = (f, k, t) => { const p = parts.find(q => q[0] === f); need(p && p[1].includes(k), k); p[1] = p[1].replace(k, () => t); };
{ const s = js1('delta-wings', '33-wirbel.js'); fill('33-stroemung.js', '/*LINES*/', cut(s, 'function makeLines(', 'const LINE = {')); }
fill('33-stroemung.js', '/*WAKE*/', cut(js1('fluegelformen', '35-kanal.js'), 'function makeWake(', '/* Wirbel über einer'));
fill('36-kanal.js', '/*TAFEL*/null', rd(path.join(here, 'tafel.json')));
fill('40-flotte.js', '/*TYPEN-WERKZEUG*/', cut(js1('fluegelformen', '30-typen.js'), 'const TY = (', '/* ================= Supermarine Spitfire V') + '  return { paint, flat, grid, body, wing, both, stat, box, tube, disc, fin, GLASS, BLK, STEEL };\n})();');
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
const flug = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(flug);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const mensch = rd(path.join(repo, 'gemeinsam', 'glasmensch.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.SCW = { S, SW, A1, B1, UF, UB, FLEET, AR, VIEWS, act, go, setPlace, syncUi, changed, settle, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), camera, controls, renderer, scene, LB, lesVal, TASKS, taskNow, startTask, checkTask, frame };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + mensch + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
