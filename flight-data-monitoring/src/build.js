// Baut flight-data-monitoring/index.html: Bühne, Gelände, Flugplatz, Wolken, A321neo und Cockpitanzeigen kommen aus stabilised-approach/,
// die Flüge des Jahres rechnet flotte.js, Rahmen, Wolken und Menschen liegen in gemeinsam/.
// Aufruf: node flight-data-monitoring/src/build.js   (window.FDM steht für Tests bereit, window.FDM_STOP = true hält die Bildschleife an)
const fs = require('fs'), path = require('path');
const { repo, swap, flug } = require('./kern.js');
const here = __dirname, rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), gem = f => rd(path.join(repo, 'gemeinsam', f));
const a321 = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true }), 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawSD, drawISIS, duEnd, tx, g: cg, meshes, DU, du:');
new Function(a321);
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)), stab = ['20-szene.js', '24-natur.js', '25-gelaende.js', '26-flugplatz.js', '27-baeume.js', '30-flugzeug.js', '35-wolken.js', '40-anzeige.js'];
const src = f => {
  let t = rd(path.join(own.includes(f) ? path.join(here, 'js') : path.join(repo, 'stabilised-approach', 'src', 'js'), f));
  if (f === '40-anzeige.js') t = swap(t, "S.inst && !S.quiz && S.view !== 'gate'", "S.inst && S.sc === 'flight' && !S.quiz").replace(/\/\/ Anflug: Fahrt, Sinkrate und Schub[\s\S]*$/, '');
  return t;
};
const parts = [...own, ...stab].sort();
const wolken = gem('puffwolken.js') + '\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + (gem('volumenwolken.js') + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const glas = (gem('glasmensch.js') + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const dbg = '\nwindow.FDM = { S, act, syncUi, go, startAt, flight, advance, render, acUpdate, LESSONS, lessonItems, setupLesson, CASE, FD, EVT, EI, levOf, monStat, newCase, judge, AN, newQuestion, answer, camera, controls, renderer, tick, hudHtml, get FL() { return FL; }, get RUNS() { return RUNS; }, get LES() { return LES; }, settle() { tw = null; const c = camPose(S.view); if (!inCab(S.view)) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/puffwolken.js ---- */\n' + wolken + '\n/* ---- gemeinsam/glasmensch.js ---- */\n' + glas + '\n/* ---- Flugmodell aus stabilised-approach/ ---- */\n' + flug() + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + src(f)).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => gem('rahmen.css')).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css'))).replace('/*RAHMENJS*/', () => gem('rahmen.js')).replace('/*A321*/', () => a321).replace('/*DATEN*/', () => 'window.FDMD = ' + JSON.stringify(require('./flotte.js')()) + ';').replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
