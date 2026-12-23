// Baut notstrom/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem A321neo mit Cockpit, Kabine und
// Systemen (../../a321neo/src/a321-auszug.js), der Cessna 172 (../../instrumente/src/c172-auszug.js) und den Skripten in js/ (der Reihe nach).
// Aufruf: node notstrom/src/build.js. Nach Änderungen an a321neo/ oder cessna-172/ neu bauen.
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
// Dazu nach aussen: die Zeichner der Bildschirme und die Lage der Überkopftafel. Einige Tasten bekommen eigene Lampen.
let a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo, { kabine: true });
a321 = swap(a321, 'return { g: cg, meshes, DU, du:', 'return { drawPFD, drawND, drawEWD, drawSD, duEnd, tx, OVH, g: cg, meshes, DU, du:');
a321 = swap(a321, "t: 'RAT & EMER GEN', tc: LR,", "t: 'RAT & EMER GEN', tc: LR, tk: 'ratF',");
a321 = swap(a321, "b: 'ON', bc: LB, lab: 'MAN ON', ls: 2.4", "b: 'ON', bc: LB, bk: 'manOn', lab: 'MAN ON', ls: 2.4");
a321 = swap(a321, "t: 'FAULT', b: 'ALTN', lab: 'AC ESS FEED'", "t: 'FAULT', tk: 'essF', b: 'ALTN', bk: 'essA', lab: 'AC ESS FEED'");
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = a321 + '\n(function () {\n"use strict";\n' + c172 + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js);
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('notstrom/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
