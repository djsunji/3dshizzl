// Baut beladung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), Dejans E195-E2 mit Kabine,
// Frachträumen und Tanks (aus ../../e195-e2/index.html, mit dem Auszug-Skript der Druckkabine) und den Skripten in js/ (der Reihe nach).
// Aufruf: node beladung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const e195Html = path.join(repo, 'e195-e2', 'index.html');
let e195 = require(path.join(repo, 'druckkabine', 'src', 'e195-kabine-auszug.js'))(e195Html);
// zusätzlich die Flügel (für Tanks und MAC) und die Standlage am Boden zurückgeben
if (!e195.includes('return { ROOT,')) throw new Error('E195-Auszug: Rückgabe nicht gefunden');
e195 = e195.replace('return { ROOT,', 'return { W, H, PITCH, SINK, PIVX, ROOT,');
new Function(e195);
// Die Flügeltabelle im Rechenkern muss die der E195-E2 sein, sonst stimmen MAC und Tanks nicht
const s = fs.readFileSync(e195Html, 'utf8'), m = s.match(/const WT=(\[\[.*?\]\]);/);
if (!m) throw new Error('Flügeltabelle WT in e195-e2/index.html nicht gefunden');
const R = require(path.join(here, 'js', '05-rechnen.js'));
if (JSON.stringify(JSON.parse(m[1])) !== JSON.stringify(R.WT)) throw new Error('Flügeltabelle WT weicht von e195-e2 ab: ' + m[1]);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*E195*/', () => e195).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('beladung/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
