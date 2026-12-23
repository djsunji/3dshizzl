// Baut jetstream/index.html aus page.html, base.css, dem gemeinsamen Rahmen, dem Wolkenrauschen (../../gemeinsam) und den Skripten in js/.
// Bühne (20-szene.js) und Alpen (25-gelaende.js) kommen unverändert aus ../../contrails/src/js/, die A321neo aus ../../a321neo.
// Zur Laufzeit: ../mindesthoehen/alpen-data.js und alpen-bild.webp, ../navigationsglobus/earth.webp.
// Aufruf: node jetstream/src/build.js   (window.JET steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
const parts = own.concat(['20-szene.js', '25-gelaende.js'].map(f => [f, path.join(repo, 'contrails', 'src', 'js', f)])).sort((a, b) => a[0] < b[0] ? -1 : 1);
const jets = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const dbg = '\nwindow.JET = { S, JS, act, go, setMode, syncUi, openLesson, LESSONS, frame, camera, controls, renderer, scene, PL, plane, newQuestion, answer, get LES() { return LES; }, settle() { while (khWork(1e9)); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } camera.fov = go.f; lastUi = lastPanel = 0; } };';
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, p]) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(p, 'utf8')).join('\n') + dbg + '\n})();';
new Function(js); new Function(jets);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JETS*/', jets], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('jetstream/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
