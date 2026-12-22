// Baut rotorkoepfe/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den fünf Hubschraubern (kopf-auszug.js schneidet sie
// aus schweizer-300c, r44, h125, h145 und uh-60) und den Skripten in js/. Bühne, Gelände, Flugplatz, Bäume und Wolken kommen aus
// helikopter-leistung/src/js und circling/src/js/24-natur.js: nach Änderungen dort oder an den Hubschraubern auch dieses Modell neu bauen.
// Aufruf: node rotorkoepfe/src/build.js   (window.RK steht für Tests bereit, window.KOPF_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
const NEU = { '26-plaetze.js': [['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = S.wind, bl = clamp(q / 15, 0.06, 1), dir = -S.wdir * DEG;']] };
const teil = f => { let t = rd(LEIH.includes(f) ? path.join(HL, f) : path.join(here, 'js', f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return t; };
const dbg = '\nwindow.RK = { S, act, syncUi, go, setzen, advance, render, ui, resize, control, LESSONS, lessonItems, setupLesson, get LES() { return LES; }, QZ, newQuestion, answer, KOPFE, makeKopf, camera, controls, renderer, scene, HC, LB, get ROTO() { return ROTO; }, get RESO() { return RESO; }, get W0() { return W0; }, settle() { tw = null; placeAll(); setCam(camPose(S.view)); lastAnchor = HC.clone(); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const datei = f => (f === '25-gelaende.js' ? '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' : '') + '/* ---- ' + f + ' ---- */\n' + teil(f);
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(datei).join('\n') + dbg + '\n})();';
new Function(js);
const helis = ['schweizer-300c', 'r44', 'h125', 'h145', 'uh-60'].map(k => require('./kopf-auszug.js')(repo, k)).join('\n');
new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
