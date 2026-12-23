// Baut antennen/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne und Bausteine kommen aus ../../elektrik/src/js, die Menschen aus ../../unfall/src/js, A321neo und Cessna 172 aus ihren Ordnern.
// Fehlt eine Marke in den Quellen, bricht der Bau ab. Aufruf: node antennen/src/build.js   (window.ANT3D steht immer für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8').replace(/\n$/, '');
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const teile = rd('elektrik', 'src', 'js', '28-teile.js'), mensch = rd('unfall', 'src', 'js', '30-flugzeug.js'), szene = rd('unfall', 'src', 'js', '20-szene.js');
const EXTRA = { '10-basis.js': [
  ['elektrik 20-szene.js', rd('elektrik', 'src', 'js', '20-szene.js')],
  ['elektrik 28-teile.js (ohne Spulen und Oszilloskop)', cut(teile, '// Bausteine', '/* ---------- Spulen und Blechpakete') + cut(teile, '/* ---------- Geräte', '// Oszilloskop') + cut(teile, '/* Boden')],
  ['unfall 20-szene.js (Geometrien verschmelzen)', cut(szene, 'function merge(', '\n}') + '\n}'],
  ['unfall 30-flugzeug.js (Menschen)', cut(mensch, '/* ---------- Menschen', '/* ---------- Spritzwasser')]] };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd('antennen', 'src', 'js', f) + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), c172 = '(function () {\n' + require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js')) + '\nwindow.makeC172 = makeC172;\n})();';
for (const s of [js, a321, c172]) new Function(s);
const put = { '/*RAHMEN*/': rd('gemeinsam', 'rahmen.css'), '/*BASECSS*/': rd('antennen', 'src', 'base.css'), '/*RAHMENJS*/': rd('gemeinsam', 'rahmen.js'), '/*A321*/': a321, '/*C172*/': c172, '/*JS*/': js };
let out = rd('antennen', 'src', 'page.html') + '\n'; for (const k in put) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => put[k]); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('antennen/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
