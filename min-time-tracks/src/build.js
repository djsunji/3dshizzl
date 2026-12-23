// Baut min-time-tracks/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der Boeing 787-9
// (../../b787-9/src) und den Skripten in js/ (der Reihe nach). Aufruf: node min-time-tracks/src/build.js   (window.MTT steht für Prüfungen bereit)
// Bühne, Linien und Beschriftungen (20-szene.js) kommen aus zirkulation/src/js/. Die Erdbilder kommen beim Öffnen aus ../navigationsglobus/ und ../gnss/.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.MTT = { S, MT, act, go, refresh, setMode, frame, settle, syncUi, LESSONS, newQuestion, answer, QZ, camera, controls, renderer, scene, LB, HAN, camPose, val, get TR() { return TR; }, get LES() { return LES; }, get booted() { return booted; }, get loaded() { return toLoad <= 0; } };';
const src = { '20-szene.js': rd(path.join(repo, 'zirkulation', 'src', 'js', '20-szene.js')) };
const js = '(function () {\n"use strict";\n' + [...parts, '20-szene.js'].sort().map(f => '/* ---- ' + f + ' ---- */\n' + (src[f] || fs.readFileSync(path.join(here, 'js', f), 'utf8'))).join('\n') + dbg + '\n})();';
new Function(js);
const jet = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b787-9', 'makeB789'); new Function(jet);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*JET*/', jet], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v); }
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
