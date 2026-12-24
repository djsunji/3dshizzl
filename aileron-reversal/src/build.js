// Baut aileron-reversal/index.html aus page.html, base.css, dem gemeinsamen Rahmen, Bühne, Himmel und Windkanalhalle aus steuerung/src/js (20-szene, 25-welt),
// der Düse aus winglets/src/js/35-pruefling.js, der Spitfire aus fluegelformen/src/js/30-typen.js, der Boeing 777-9 und der F/A-18C des Repos,
// dem gläsernen Piloten, den Volumenwolken und den Skripten in js/ (der Reihe nach).
// Aufruf: node aileron-reversal/src/build.js   (window.ARV steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), need = (c, w) => { if (!c) throw new Error('aileron-reversal/build.js: ' + w + ' nicht gefunden'); };
const swap = (s, a, b) => { need(s.split(a).length === 2, a.slice(0, 60)); return s.replace(a, () => b); }, cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); need(i >= 0 && j > i, a); return s.slice(i, j); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['20-szene.js', '25-welt.js']) parts.push(['steuerung/' + f, rd(path.join(repo, 'steuerung', 'src', 'js', f))]);
{ // Düse, Fänger und Böcke aus dem Windkanal der Winglets, ohne die Waage in der Mitte
  let w = cut(rd(path.join(repo, 'winglets', 'src', 'js', '35-pruefling.js')), '/* Düse, Fänger, Waage', '/* Kräftebild am Schnitt */'); const i = w.indexOf('  const st = [mesh('); need(i > 0, 'Waage'); w = w.slice(0, i) + '}'; parts.push(['winglets/36-duese.js', w]);
}
{ // Spitfire V: nur dieser Typ; Schnitte an den Enden der Querruder, gläserner Pilot
  let t = rd(path.join(repo, 'fluegelformen', 'src', 'js', '30-typen.js')); const i = t.indexOf('  /* ================= Rutan Long-EZ'); need(i > 0, 'Ende der Spitfire'); t = t.slice(0, i) + '  return { spit: spitfire };\n})();';
  t = swap(t, 'wing(stat(W, s, t => lerp(0.13, 0.07, t), 30, 0.2), skin', 'wing(ailCuts(stat(W, s, t => lerp(0.13, 0.07, t), 30, 0.2)), skin');
  const p = cut(t, '    mesh(new T.SphereGeometry(0.105, 20, 14)', '    tube([[4.95, 0.48, 0]'); t = swap(t, p, '    g.add(spitPilot());\n'); parts.push(['fluegelformen/29-spitfire.js', t]);
}
const nr = n => n.replace(/^.*\//, ''); parts.sort((a, b) => nr(a[0]) < nr(b[0]) ? -1 : 1);
let jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b777-9', 'makeB7779'); jet = swap(jet, 'ROOT, root, comps, byId, ENG:', 'ROOT, root, foilPt, comps, byId, ENG:');
let f18 = require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C'); f18 = swap(f18, 'return { ROOT, root, byId, MAT, lamps,', 'return { HINGE, ROOT, root, byId, MAT, lamps,');
// Die F/A-18C bringt ihre eigene Kopie der gläsernen Menschen mit: durch die Figur aus gemeinsam/ ersetzen, damit alle Piloten gleich aussehen
{ const m = f18.match(/^function makeGlasmensch\(T, opts\) \{\n[\s\S]*?^\}$/m), n = rd(path.join(repo, 'gemeinsam', 'glasmensch.js')).match(/^function makeGlasmensch\(T, opts\) \{\n[\s\S]*?^\}$/m); need(m && n, 'makeGlasmensch'); f18 = f18.replace(m[0], () => n[0]); }
const flug = jet + '\n' + f18; new Function(flug);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/^if \(typeof module.*$/m, ''), mensch = rd(path.join(repo, 'gemeinsam', 'glasmensch.js'));
const dbg = '\nwindow.ARV = { S, R, TN, SK, CR, act, go, setPlace, syncUi, changed, frame, LESSONS, lessonItems, openLesson: (k, s) => LES.open(k, s || 0), settle() { if (tw) tw.s = -1e9; }, VIEWS, camera, controls, renderer, scene, LB, lesVal, TASKS, startTask, taskState };\nrequestAnimationFrame(tick);';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + mensch + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
let out = rd(path.join(here, 'page.html')); for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) { need(out.includes(k), k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out + '\n'); console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
