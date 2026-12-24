// Baut runway-numbers/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Skripten in js/. Dazu kommen beim Bauen:
// Linien, Sterne, Lichthof und Beschriftungen aus ../../polar-grid, die Volumenwolken aus ../../gemeinsam, der A321neo aus ../../a321neo.
// Zur Laufzeit: ../luftraum/ (Gelände, Luftbild), ../navigationsglobus/earth.webp, ../gnss/earth-water.webp und earth-night.webp.
// Aufruf: node runway-numbers/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...p) => fs.readFileSync(path.join(...p), 'utf8').replace(/\n$/, '');
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const pg = rd(repo, 'polar-grid', 'src', 'js', '20-szene.js');
const geliehen = cut(pg, 'const halo = new T.Mesh', '/* ---------- Polarlicht') + cut(pg, '/* ---------- Linien mit fester Breite');
const wolken = (rd(repo, 'gemeinsam', 'volumenwolken.js') + '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const list = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(here, 'js', f).replace(/\nif \(typeof module[^\n]*$/, '')]);
list.push(['21-geliehen (polar-grid)', geliehen], ['25-volumenwolken (gemeinsam)', wolken]); list.sort((a, b) => a[0] < b[0] ? -1 : 1);
const js = '(function () {\n"use strict";\n' + list.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + '\n})();', a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(js); new Function(a321);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const feldT = rd(here, 'js', '04-feld.js').split('\n')[0].replace(/^\/\/ /, '');
for (const [k, v] of [['/*FELDTEXT*/', feldT], ['/*RAHMEN*/', rd(repo, 'gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rd(here, 'base.css')], ['/*RAHMENJS*/', rd(repo, 'gemeinsam', 'rahmen.js')], ['/*A321*/', a321], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('runway-numbers/index.html', Buffer.byteLength(out), 'Bytes', '(' + list.map(l => l[0]).join(', ') + ')');
