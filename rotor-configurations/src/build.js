// Baut rotor-configurations/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), UH-60L und CH-47F (gemeinsam/heli-auszug.js) und den Skripten in js/.
// Bühne, Gelände, Flugplatz, Bäume und Wolken kommen aus helikopter-leistung/src/js und circling/src/js/24-natur.js, die Luftteilchen (Klasse Strom)
// und das Gerüst der Diagramme aus rotorgrenzen/src/js, die Person am Boden aus offshore-hoist/src/js/24-bau.js: nach Änderungen dort neu bauen.
// Aufruf: node rotor-configurations/src/build.js   (window.ROCO steht für Tests bereit, window.ROCO_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const HL = path.join(repo, 'helikopter-leistung', 'src', 'js'), RG = path.join(repo, 'rotorgrenzen', 'src', 'js'), LEIH = ['20-szene.js', '25-gelaende.js', '26-plaetze.js', '27-baeume.js', '35-wolken.js'];
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
// Stücke aus rotorgrenzen/: von … bis (ohne)
const stueck = (f, a, b) => { const t = rd(path.join(RG, f)), i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Stelle in rotorgrenzen/' + f + ' nicht gefunden: ' + (i < 0 ? a : b)); return '/* ---- rotorgrenzen/src/js/' + f + ' ---- */\n' + t.slice(i, j).trim() + '\n'; };
// Person am Boden aus offshore-hoist/
const mensch = (() => { const t = rd(path.join(repo, 'offshore-hoist', 'src', 'js', '24-bau.js')), i = t.indexOf("const HAUT = mStd("), j = t.indexOf('const HALT = {', i); if (i < 0 || j < 0) throw new Error('Person in offshore-hoist/24-bau.js nicht gefunden'); return '/* ---- offshore-hoist/src/js/24-bau.js ---- */\n' + t.slice(i, j).trim() + '\n'; })();
const VOR = { '31-stellen.js': () => mensch, '41-luft.js': () => stueck('40-stroemung.js', '// Luftströmung um einen Rotor.', 'const _yy = '), '50-diagramme.js': () => stueck('50-diagramme.js', 'function chartBase(', 'const CHARTS = '), '25-gelaende.js': () => '/* ---- circling/src/js/24-natur.js ---- */\n' + rd(path.join(repo, 'circling', 'src', 'js', '24-natur.js')) + '\n' };
const teil = f => (VOR[f] ? VOR[f]() : '') + '/* ---- ' + f + ' ---- */\n' + rd(LEIH.includes(f) ? path.join(HL, f) : path.join(here, 'js', f));
const dbg = '\nwindow.ROCO = { S, STK, act, syncUi, go, setzen, advance, render, ui, resize, LESSONS, lessonItems, setupLesson, lesVal, flz, placeAll, get CN() { return CN; }, get LES() { return LES; }, QZ, newQuestion, answer, LUFT, camera, controls, renderer, scene, HC, LB, HD, PS, settle() { tw = null; placeAll(); setCam(camPose(S.view)); lastAnchor = HC.clone(); } };';
const wolken = rd(path.join(repo, 'gemeinsam', 'puffwolken.js')) + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n' + parts.map(teil).join('\n') + dbg + '\n})();';
new Function(js);
const auszug = require(path.join(repo, 'gemeinsam', 'heli-auszug.js')), helis = auszug(repo, 'uh-60', 'makeUH60') + '\n' + auszug(repo, 'ch-47', 'makeCH47'); new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
