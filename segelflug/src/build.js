// Baut segelflug/index.html aus page.html, base.css, dem gemeinsamen Rahmen, dem durchsichtigen Menschen und den Wolken (../../gemeinsam),
// der Bühne von ../../notlandung/src/js/20-szene.js, den Rumpf- und Flügelhelfern von ../../vorflug/src/js/30-flieger.js und den Skripten in
// js/ (der Reihe nach). Daneben liegen jura-daten.js und jura-*.webp (aus werkzeug/gelaende.py).
// Aufruf: node segelflug/src/build.js   (window.GLIDE steht für Tests bereit, window.GLIDE_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), own = f => rd(path.join(here, 'js', f)), gem = f => (rd(path.join(repo, 'gemeinsam', f)) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const must = (s, m) => { if (!s.includes(m)) throw new Error('Marke fehlt: ' + m); return s; };
const vf = rd(path.join(repo, 'vorflug', 'src', 'js', '30-flieger.js')), a = 'const mP = ', b = '/* ---------- Schleicher ASK 21'; must(vf, a); must(vf, b);
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => [f, own(f)]);
parts.splice(parts.findIndex(p => p[0] === '10-basis.js') + 1, 0, ['notlandung/20-szene.js', rd(path.join(repo, 'notlandung', 'src', 'js', '20-szene.js'))]);
parts.splice(parts.findIndex(p => p[0] === '30-ask21.js'), 0, ['vorflug/30-flieger.js (Helfer)', vf.slice(vf.indexOf(a), vf.indexOf(b))]);
const dbg = '\nwindow.GLIDE = { S, act, go, setup, restart, advance, render, tick, syncUi, LESSONS, lessonItems, get FL() { return FL; }, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, AC, OWN, GHOSTS, MAN, manStart, CTRL, TH1, VALS, LB, CU, hudHtml, settle() { tw = null; const v = S.view; go(v, true); } };';
const js = '(function () {\n"use strict";\n' + ['puffwolken.js', 'volumenwolken.js', 'glasmensch.js'].map(f => '/* ---- gemeinsam/' + f + ' ---- */\n' + gem(f)).join('\n') + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('segelflug/index.html', Buffer.byteLength(out), 'Bytes');
