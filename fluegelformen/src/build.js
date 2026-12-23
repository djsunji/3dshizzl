// Baut fluegelformen/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Windkanalhalle aus steuerung/src/js (20-szene, 25-welt),
// der Wirbelrechnung und den Strömungsbändern aus winglets/src/js (05-rechnen, 30-stroemung, Teile aus 35-pruefling), den Volumenwolken,
// den Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Aufruf: node fluegelformen/src/build.js   (window.WPC steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('fluegelformen/build.js: ' + w + ' nicht gefunden'); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); need(i >= 0 && j > i, a); return s.slice(i, j); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['20-szene.js', '25-welt.js']) parts.push(['steuerung/' + f, rd(path.join(repo, 'steuerung', 'src', 'js', f))]);
const wl = f => rd(path.join(repo, 'winglets', 'src', 'js', f)); parts.push(['winglets/04-wirbel.js', wl('05-rechnen.js')], ['winglets/28-stroemung.js', wl('30-stroemung.js')]);
{ // Flügel aus Schnitten, Düse, Fänger und Waage aus dem Windkanal der Winglets
  const w = wl('35-pruefling.js'), t = cut(w, 'const TH0 = 0.12;', 'Object.values(TM)') + cut(w, 'const cutC = ', '\n') + '\n' + cut(w, '/* Düse, Fänger, Waage', '/* Kräftebild am Schnitt */'), k = parts.find(p => p[0] === '35-kanal.js'); need(k[1].includes('/*WINGLETS-TEILE*/'), 'Platz für die Teile'); k[1] = k[1].replace('/*WINGLETS-TEILE*/', () => t);
}
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
// Concorde: zusätzlich die Elevons bewegen
let conc = require(path.join(repo, 'gemeinsam', 'concorde-auszug.js'))(repo, 'makeConcorde'); { const a = 'return { ROOT, root, byId, MAT, poseGear(k)'; need(conc.includes(a), 'Rückgabe der Concorde'); conc = conc.replace(a, 'return { surf(E) { setSurfaces(E); }, ROOT, root, byId, MAT, poseGear(k)'); }
const flug = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'crj900', 'makeCRJ9'), require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C'), conc].join('\n');
new Function(flug);
const c172 = require(path.join(repo, 'propeller', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')), wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, '');
const dbg = '\nwindow.WPC = { TVX, TW, AR, SVX, S, PL, TB, SKYP, FLEET, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + c172 + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
fs.writeFileSync('/tmp/wpc.js', js); new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
