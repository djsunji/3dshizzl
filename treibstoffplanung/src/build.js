// Baut treibstoffplanung/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Aussenmodell
// der A321neo (aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js) und den Skripten in js/ (der Reihe nach).
// Dazu die 787-9 (gemeinsam/flugzeug-auszug.js), Kartenbild und Höhen aus ../../flugplan/src und die Küsten aus ../../navigationsglobus/land.js.
// Aufruf: node treibstoffplanung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const HOEHEN = '06-hoehen.js', parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(HOEHEN).sort();
const src = f => fs.readFileSync(f === HOEHEN ? path.join(repo, 'flugplan', 'src', 'js', f) : path.join(here, 'js', f), 'utf8');
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + src(f)).join('\n') + '\n})();';
new Function(js);
const b787 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b787-9', 'makeB7879');
new Function(b787);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
let out = page;
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*B787*/', b787], ['/*LAND*/', rd(path.join(repo, 'navigationsglobus', 'land.js'))], ['/*JS*/', js], ['/*KARTE*/', 'data:image/webp;base64,' + fs.readFileSync(path.join(repo, 'flugplan', 'src', 'karte.webp')).toString('base64')]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('treibstoffplanung/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
