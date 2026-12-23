// Baut autorotation/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem R44 (../../gemeinsam/heli-auszug.js),
// den gemeinsamen Wolken und den Skripten in js/. Bühne, Gelände, Flugplatz, Bäume und Wolken kommen aus helikopter-leistung/src/js und
// circling/src/js/24-natur.js, die Luftteilchen (Klasse Strom) und das Gerüst der Diagramme aus rotorgrenzen/src/js: nach Änderungen dort neu bauen.
// Aufruf: node autorotation/src/build.js   (window.AUTO steht für Tests bereit, window.AUTO_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), RG = path.join(repo, 'rotorgrenzen', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
// Stücke aus rotorgrenzen/: von … bis (ohne)
const stueck = (f, a, b) => { const t = rd(path.join(RG, f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in rotorgrenzen/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- rotorgrenzen/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
const VOR = { '41-luft.js': () => stueck('40-stroemung.js', '// Luftströmung um einen Rotor.', 'const _yy = '), '50-diagramme.js': () => stueck('50-diagramme.js', 'function chartBase(', 'const CHARTS = '), '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' };
// Anpassung: der Windsack folgt der Windrichtung dieses Modells
const NEU = { '26-plaetze.js': [['const q = Math.abs(S.hw), bl = clamp(q / 15, 0.06, 1), dir = S.hw >= 0 ? 0 : PI;', 'const q = S.wind, bl = clamp(q / 15, 0.06, 1), dir = -S.wdir * DEG;']] };
const teil = f => { let t = rd(LEIH.includes(f) ? path.join(HL, f) : path.join(here, 'js', f)); for (const [a, b] of NEU[f] || []) { if (!t.includes(a)) throw new Error('Stelle in ' + f + ' nicht gefunden: ' + a.slice(0, 50)); t = t.replace(a, () => b); } return (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + t; };
const dbg = '\nwindow.AUTO = { S, act, syncUi, go, startAt, advance, render, ui, resize, heliUpdate, setKind, re, LESSONS, lessonItems, setupLesson, get FL() { return FL; }, get LES() { return LES; }, get EV() { return EV; }, QZ, newQuestion, answer, askNow, handOn, handOff, failNow, HIN, get handS() { return handS; }, get handO() { return handO; }, get handP() { return handP; }, HK, get tw() { return tw; }, LUFT, camera, controls, renderer, scene, hvStart, HP0, settle() { tw = null; placeHeli(0); setCam(camPose(S.view)); lastAnchor = heliC(); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const heli = require(path.join(repo, 'gemeinsam', 'heli-auszug.js'))(repo, 'r44', 'makeR44'); new Function(heli);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', heli], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
