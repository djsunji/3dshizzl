// Baut polar-grid/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/.
// Flugzeuge beim Bauen ausgeschnitten (../../gemeinsam/flugzeug-auszug.js): Airbus A350-900, Boeing 787-9, Boeing 737-200.
// Bilder zur Laufzeit: ../navigationsglobus/earth.webp, ../gnss/earth-water.webp, ../gnss/earth-night.webp.
// Aufruf: node polar-grid/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const auszug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'));
const ac = [['a350-900', 'makeA359'], ['b787-9', 'makeB7879'], ['b737-200', 'makeB732']].map(([o, f]) => auszug(repo, o, f)).join('\n');
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8')).join('\n') + '\n})();';
new Function(js); new Function(ac);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('polar-grid/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
