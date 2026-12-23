// Baut alternates/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Aussenmodell der
// A321neo (../../a321neo/src/a321-auszug.js), Kartenbild, Höhen und Ackerland aus ../../flugplan/src und den Skripten in js/ (der Reihe nach).
// Aufruf: node alternates/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), FP = path.join(repo, 'flugplan', 'src');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const AUS = ['06-hoehen.js', '43-acker.js'], NAME = f => f === '43-acker.js' ? '22-acker.js' : f;        // Ackerland vor der Anflugszene
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
const parts = own.concat(AUS.map(f => [NAME(f), path.join(FP, 'js', f)])).sort((a, b) => a[0] < b[0] ? -1 : 1);
const vol = fs.readFileSync(path.join(repo, 'gemeinsam', 'volumenwolken.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(([n, f]) => '/* ---- ' + n + ' ---- */\n' + fs.readFileSync(f, 'utf8')).join('\n') + '\n})();';
new Function(js);
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js], ['/*KARTE*/', 'data:image/webp;base64,' + fs.readFileSync(path.join(FP, 'karte.webp')).toString('base64')]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('alternates/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
