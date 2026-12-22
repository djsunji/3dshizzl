// Baut niederschlag/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// A321neo beim Bauen aus ../../a321neo ausgeschnitten, Höhen des Seelands aus ../../vogelschlag/src/js/15-landschaft.js. Bild zur Laufzeit: ../vogelschlag/fern.webp.
// Aufruf: node niederschlag/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const land = rd(path.join(repo, 'vogelschlag', 'src', 'js', '15-landschaft.js')).match(/far: (\{ x: [^']+h: '[^']+' \})/);
if (!land) throw new Error('Höhen «far» in vogelschlag/src/js/15-landschaft.js nicht gefunden');
const js = '(function () {\n"use strict";\n' + wolken + '\nconst LANDFAR = ' + land[1] + ';\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();';
new Function(js); new Function(a321);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('niederschlag/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
