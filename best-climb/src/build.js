// Baut best-climb/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Cessna 172
// (../../instrumente/src/c172-auszug.js), dem A321neo (../../a321neo/src/a321-auszug.js), der Bühne mit Flugplatz und Volumenwolken aus
// ../../klasse-b/src/js (20-szene, 25-platz, 35-wolken, Teile von 30-objekte) und den Skripten in js/ (der Reihe nach).
// Aufruf: node best-climb/src/build.js   (window.CLIMB steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = f => rd(path.join(here, 'js', f)), kb = f => rd(path.join(repo, 'klasse-b', 'src', 'js', f));
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('klasse-b: Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const obj = kb('30-objekte.js'), teile = cut(obj, 'const canvasTex', "let surfK = ''") + cut(obj, '/* ---------- Instrumente im Brett', '/* ---------- Zeichen im Bild');
const parts = [['05-rechnen.js', own('05-rechnen.js')], ['10-basis.js', own('10-basis.js')], ['klasse-b/20-szene.js', kb('20-szene.js')], ['klasse-b/25-platz.js', kb('25-platz.js')], ['klasse-b/30-objekte.js (Auszug)', teile], ['klasse-b/35-wolken.js', kb('35-wolken.js')],
  ...fs.readdirSync(path.join(here, 'js')).filter(f => /^[3-9]\d-.*\.js$/.test(f)).sort().map(f => [f, own(f)])];
const dbg = '\nwindow.CLIMB = { S, P, act, go, setTime, advance, render, draw, syncUi, recompute, LESSONS, lessonItems, camera, controls, renderer, scene, craft, LANES, FLY, startFly, get RUN() { return RUN; }, get LES() { return LES; }, newQuestion, answer, settle() { if (tw_) { tw_.u = 1; advance(0.001); } } };';
const ohne = f => (rd(path.join(repo, 'gemeinsam', f)) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')), a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + ohne('puffwolken.js') + '/* ---- gemeinsam/volumenwolken.js ---- */\n' + ohne('volumenwolken.js') + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
new Function(js); new Function(a321);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('best-climb/index.html', Buffer.byteLength(out), 'Bytes');
