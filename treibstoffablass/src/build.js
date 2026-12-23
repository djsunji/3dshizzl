// Baut treibstoffablass/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), den
// Aussenmodellen der Boeing 777-9 und der A321neo, der Landschaft aus vogelschlag/ (Höhen und Wald des Seelands), der Bühne und dem
// Flugplatz aus seitenwind/ (Piste hier 3.600 m lang) und den Skripten in js/ (der Reihe nach). Die drei Luftbilder lädt die Seite aus
// ../vogelschlag/. Aufruf: node treibstoffablass/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const sw = (s, a, b) => { if (!s.includes(a)) throw new Error('Stelle fehlt: ' + a); return s.replace(a, () => b); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
parts.push(['15-landschaft.js (vogelschlag)', rd(path.join(repo, 'vogelschlag', 'src', 'js', '15-landschaft.js'))]);
// Bühne: Flugplatzgelände für die längere Piste, Schatten für das grössere Flugzeug
let szene = rd(path.join(repo, 'seitenwind', 'src', 'js', '20-szene.js'));
szene = sw(szene, 'x1: 3260,', 'x1: 4080,'); szene = sw(szene, 'c.left = -40; c.right = 40; c.top = 40; c.bottom = -40;', 'c.left = -62; c.right = 62; c.top = 62; c.bottom = -62;');
parts.push(['20-szene.js (seitenwind)', szene], ['35-flughafen.js (seitenwind)', rd(path.join(repo, 'seitenwind', 'src', 'js', '35-flughafen.js'))]);
parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + '\n})();';
new Function(js);
const flotte = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b777-9', 'makeB7779')].join('\n');
new Function(flotte);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLOTTE*/', flotte], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('treibstoffablass/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
