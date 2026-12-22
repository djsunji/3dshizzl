// Baut hoehenwind/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Aussenmodell der A321neo
// (../../a321neo/src/a321-auszug.js), den Küstenlinien (../../navigationsglobus/land.js) und den
// Skripten in js/ (der Reihe nach). Aufruf: node hoehenwind/src/build.js   (window.HW steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const dbg = '\nwindow.HW = { S, SURF, act, go, refresh, setMode, frame, syncUi, LESSONS, openLesson: (k, s) => LES.open(k, s || 0), get LES() { return LES; }, get tw() { return tw; }, newQuestion, answer, camera, controls, renderer, scene, WX, get F() { return F; } };';
// 05 und 06 enden mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + dbg + '\n})();';
new Function(js);
const land = rd(path.join(repo, 'navigationsglobus', 'land.js')).trim();
if (!/^window\.LAND="[A-Za-z0-9_-]+";$/.test(land)) throw new Error('navigationsglobus/land.js hat nicht die erwartete Form');
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*LAND*/', land], ['/*A321*/', a321], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('page.html: ' + k + ' fehlt'); out = out.replace(k, () => v);
}
const file = path.join(here, '..', 'index.html'); fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
