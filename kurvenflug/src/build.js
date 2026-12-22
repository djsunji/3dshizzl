// Baut kurvenflug/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der Cessna 172
// (../../instrumente/src/c172-auszug.js), der A321neo (../../a321neo/src/a321-auszug.js), der F/A-18C (../../gemeinsam/jet-auszug.js),
// der Landschaft der Orbe-Ebene aus ../../notlandung/src/js und den Skripten in js/ (der Reihe nach). Die Seite lädt die Luftbilder und
// Höhen aus ../notlandung/ (orbe-*).   Aufruf: node kurvenflug/src/build.js   (window.TURN steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = f => rd(path.join(here, 'js', f)), nl = f => rd(path.join(repo, 'notlandung', 'src', 'js', f));
const must = (s, m) => { if (!s.includes(m)) throw new Error('notlandung: Marke fehlt: ' + m); return s; };
// Landschaft: Höhen in eigener Hülle, damit sich die Namen der beiden Rechenkerne nicht stören
const hoehen = 'const { hAt, gFt, HI, HO } = (function () {\n' + must(nl('05-rechnen.js'), 'const HI = unpack(GEO.in), HO = unpack(GEO.out);') + '\nreturn { hAt, gFt, HI, HO };\n})();';
const gel = must(must(nl('25-gelaende.js'), "'orbe-weit.webp'"), 'function reachSet()').split("'orbe-").join("'../notlandung/orbe-").replace(/\nfunction reachSet\(\)[\s\S]*$/, '\n');
const bau = must(nl('28-bauten.js'), '/* ---------- Stromleitung'); const bauten = bau.slice(0, bau.indexOf('/* ---------- Stromleitung'));
const parts = [['05-rechnen.js', own('05-rechnen.js')], ['notlandung/05-rechnen.js (Höhen)', hoehen], ['10-basis.js', own('10-basis.js')], ['notlandung/20-szene.js', nl('20-szene.js')], ['notlandung/25-gelaende.js', gel],
  ['notlandung/27-baeume.js', nl('27-baeume.js')], ['notlandung/28-bauten.js', bauten], ...['30-flieger.js', '35-wolken.js', '40-kraefte.js', '45-anzeigen.js', '60-lektionen.js', '65-uebung.js', '70-start.js'].map(f => [f, own(f)])];
const dbg = '\nwindow.TURN = { S, F, act, go, syncUi, setup, rebuild, advance, render, tick, LESSONS, lessonItems, get LES() { return LES; }, newQuestion, answer, camera, controls, renderer, scene, hAt, LB, manStart, CTRL, hudHtml, settle() { tw = null; } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + (rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')) + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(([n, t]) => '/* ---- ' + n + ' ---- */\n' + t).join('\n') + dbg + '\n})();';
const flug = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo) + '\n' + require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C');
new Function(js); new Function(flug);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*FLUGZEUGE*/', () => flug).replace('/*JS*/', () => js) + '\n';
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('kurvenflug/index.html', Buffer.byteLength(out), 'Bytes');
