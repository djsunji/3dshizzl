// Baut fuel-tankering/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Aussenmodell der
// A321neo (../../a321neo/src/a321-auszug.js) und den Skripten in js/. Bühne, Vorfeld, Umgebung, Flügeltanks und Tankwagen kommen beim Bauen aus
// ../../treibstoff/src/js, Kartenbild und Höhen aus ../../flugplan/src: nach Änderungen dort neu bauen.
// Aufruf: node fuel-tankering/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const own = f => rd(path.join(here, 'js', f)), tr = f => rd(path.join(repo, 'treibstoff', 'src', 'js', f));
const cut = (s, a, b) => { const i = a ? s.indexOf(a) : 0, j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Marke fehlt in treibstoff/: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const vol = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const parts = [
  ['gemeinsam/volumenwolken.js', vol], ['05-rechnen.js', own('05-rechnen.js').replace(/^if \(typeof module.*$/m, '')], ['flugplan/06-hoehen.js', rd(path.join(repo, 'flugplan', 'src', 'js', '06-hoehen.js'))], ['10-basis.js', own('10-basis.js')],
  ['treibstoff/20-szene.js', tr('20-szene.js')], ['treibstoff/30-labor.js (Helfer)', cut(tr('30-labor.js'), '', 'const deep = ')], ['treibstoff/40-vorfeld.js', tr('40-vorfeld.js')], ['treibstoff/43-acker.js', tr('43-acker.js')], ['treibstoff/45-umgebung.js', tr('45-umgebung.js')], ['treibstoff/47-betanken.js (Tanks, Tankwagen)', cut(tr('47-betanken.js'), '', '/* ---------- Zonen am Boden')],
].concat(fs.readdirSync(path.join(here, 'js')).filter(f => /^[2-9]\d-.*\.js$/.test(f)).sort().map(f => [f, own(f)]));
const js = '(function () {\n"use strict";\n' + parts.map(p => '/* ---- ' + p[0] + ' ---- */\n' + p[1]).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(a321);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js], ['/*KARTE*/', 'data:image/webp;base64,' + fs.readFileSync(path.join(repo, 'flugplan', 'src', 'karte.webp')).toString('base64')]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('fuel-tankering/index.html', Buffer.byteLength(out), 'Bytes');
