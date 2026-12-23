// Baut survival/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem PC-12 (pc12-auszug.js schneidet ihn aus pc-12/), den gemeinsamen
// Volumenwolken und den Skripten in js/. Der Baukasten für Balken, Kisten und Seile kommt aus offshore-hoist/src/js/24-bau.js: nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node survival/src/build.js   (window.SURVIVAL steht für Tests bereit, window.SURVIVAL_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), ohne = t => t.replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const bau = () => { let t = rd(path.join(repo, 'offshore-hoist', 'src', 'js', '24-bau.js')); const j = t.indexOf('/* ---------- Menschen, 1.8 m'), i = t.indexOf(' themeHooks.push(', t.indexOf('function lampen(')), k = t.indexOf(' return m;', i); if (j < 0 || i < 0 || k < 0) throw new Error('Baukasten: Stelle nicht gefunden'); return t.slice(0, i) + t.slice(k, j); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat('21-bau.js').sort();
const dbg = '\nwindow.SURVIVAL = { S, act, syncUi, go, render, ui, resize, LESSONS, lessonItems, setupLesson, setTo, runPlan, planStep, PL, get LES() { return LES; }, CASES, RULES, CALC, QZ, newQuestion, answer, camera, controls, renderer, scene, LB, PC, settle() { go(S.view, true); leuteSync(S.t, 0, true); } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohne(rd(path.join(repo, 'gemeinsam', 'volumenwolken.js'))) + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + (f === '21-bau.js' ? bau() : ohne(rd(path.join(here, 'js', f))))).join('\n') + dbg + '\n})();';
new Function(js);
const pc12 = require('./pc12-auszug.js')(repo); new Function(pc12);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*PC12*/', pc12], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
