// Baut tail-strike/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), dem Aussenmodell
// der A321neo und der Dash 8-400 und den Skripten in js/ (der Reihe nach). Szene, Wolken, Spuren, Flughafen und
// Sidestick kommen aus seitenwind/, die Landschaft aus vogelschlag/ (dort liegen auch die drei Luftbilder). Aufruf: node tail-strike/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, path.join(here, 'js', f)]);
for (const f of ['20-szene.js', '25-wolken.js', '30-objekte.js', '35-flughafen.js', '45-knueppel.js']) parts.push([f, path.join(repo, 'seitenwind', 'src', 'js', f)]);
parts.push(['15-landschaft.js', path.join(repo, 'vogelschlag', 'src', 'js', '15-landschaft.js')]); parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, p]) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(p, 'utf8')).join('\n') + '\n})();';
new Function(js);
const flug = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'));
const ac = [require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), flug(repo, 'dash8-400', 'makeDash8')].join('\n');
new Function(ac);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('tail-strike/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
