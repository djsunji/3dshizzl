// Baut flugsicherung/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem A321neo
// (../../a321neo), der Dash 8-400 (../../dash8-400, vom Flugplatz gebraucht), der Cessna 172 (../../instrumente), dem Flugplatz aus
// ../../rollen/src/js (in einem eigenen Geltungsbereich, Funktion makeADR) und den Skripten in js/ und platz/. Gelände und
// Satellitenbild kommen aus ../mindesthoehen/. Aufruf: node flugsicherung/src/build.js   (window.ATS steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), rollen = f => rd(path.join(repo, 'rollen', 'src', 'js', f));
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const wolken = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
// Flugplatz: Bühne ohne eigenen Renderer, ohne eigene Kamera und ohne Dunkelmodus; der Rest unverändert
const cut = (s, a, b) => { if (!s.includes(a)) throw new Error('Stelle fehlt: ' + a); return s.replace(a, () => b); };
let buehne = rollen('20-szene.js');
{ const a = buehne.indexOf('let renderer;'), b = buehne.indexOf('const scene = new T.Scene();'), c = buehne.indexOf('const camera ='), d = buehne.indexOf('const SUN ='); if (a < 0 || b < a || c < b || d < c) throw new Error('rollen/20-szene.js hat sich geändert'); buehne = buehne.slice(0, a) + buehne.slice(b, c) + buehne.slice(d); }
const basis = cut(rollen('10-basis.js'), "tod: isDark0() ? 'night' : 'day'", "tod: 'day'");
const platz = 'function makeADR() {\n' + [['10-basis.js', basis], ['20-szene.js', buehne], ...['30-objekte.js', '32-flugplatz.js', '35-flughafen.js', '38-verkehr.js'].map(f => [f, rollen(f)]), ['platz/40-platz.js', rd(path.join(here, 'platz', '40-platz.js'))]].map(([f, s]) => '/* ---- rollen: ' + f + ' ---- */\n' + s).join('\n') + '\n}\n';
const dbg = '\nwindow.ATS = { S, act, syncUi, go, startAt, apply, jump, advance, render, tick, acUpdate, lessonItems, LB, UNITS, get FL() { return FL; }, get LES() { return LES; }, get ADR() { return ADR; }, newQuestion, answer, QZ, camera, controls, renderer, scene, settle() { if (tw) tw.s = -1e9; } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + c172 + '\n/* ---- rollen/05-rechnen.js ---- */\n' + rollen('05-rechnen.js') + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n').replace('/* ---- 70-start.js ---- */', () => platz + '/* ---- 70-start.js ---- */') + dbg + '\n})();';
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), dash = require(path.join(repo, 'dash8-400', 'src', 'dash8-auszug.js'))(repo);
new Function(js); new Function(a321); new Function(dash);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*DASH*/', dash], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
