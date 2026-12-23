// Baut heckrotor/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Aussenmodellen von R44, H145 und H125
// (../../gemeinsam/heli-auszug.js), den gemeinsamen Wolken und den Skripten in js/. Bühne, Gelände, Flugplatz, Bäume und Wolken kommen aus
// helikopter-leistung/src/js und circling/src/js/24-natur.js, die Luftteilchen (Klasse Strom) und das Gerüst der Diagramme aus rotorgrenzen/src/js:
// nach Änderungen dort auch dieses Modell neu bauen.
// Aufruf: node heckrotor/src/build.js   (window.HR steht für Tests bereit, window.HECK_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), RG = path.join(repo, 'rotorgrenzen', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
// Stücke aus rotorgrenzen/: von … bis (ohne)
const stueck = (f, a, b) => { const t = rd(path.join(RG, f)), i = t.indexOf(a), j = b ? t.indexOf(b, i) : t.length; if (i < 0 || j < 0) throw new Error('Stelle in rotorgrenzen/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return t.slice(i, j); };
const VOR = {
  '40-luft.js': () => stueck('40-stroemung.js', '', 'const LUFT = new Strom'),
  '50-diagramme.js': () => stueck('50-diagramme.js', 'function chartBase', 'const CB =') + stueck('50-diagramme.js', 'const jetzt =', 'const tMax ='),
};
const NACH = { '50-diagramme.js': () => stueck('50-diagramme.js', 'let chT = 0;') };
const teil = f => LEIH.includes(f) ? rd(path.join(HL, f)) : (VOR[f] ? VOR[f]() + '\n' : '') + rd(path.join(here, 'js', f)) + (NACH[f] ? '\n' + NACH[f]() : '');
const dbg = '\nwindow.HR = { S, SZ, TYP, act, syncUi, go, advance, render, ui, resize, setze, LESSONS, lessonItems, setupLesson, get LES() { return LES; }, QZ, newQuestion, answer, camera, controls, renderer, scene, HELIS, HDAT, labels: LB, settle() { tw = null; placeHeli(0); setCam(camPose(S.view)); lastA = heliC(); lastPsi = S.st.psi; } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const datei = f => (f === '25-gelaende.js' ? '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' : '') + '/* ---- ' + f + ' ---- */\n' + teil(f);
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(datei).join('\n') + dbg + '\n})();';
new Function(js);
const auszug = require(path.join(repo, 'gemeinsam', 'heli-auszug.js')), helis = auszug(repo, 'r44', 'makeR44') + auszug(repo, 'h145', 'makeH145') + auszug(repo, 'h125', 'makeH125');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
