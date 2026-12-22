// Baut strahlung/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam) und den Skripten in js/.
// Flugzeuge beim Bauen ausgeschnitten: Boeing 777-9 (../../b777-9, auf dem Globus gesetzt mit ../../edto/src/js/31-b777.js),
// A321neo (../../a321neo) und Cessna 172 (../../cessna-172). Höhen des Seelands aus ../../vogelschlag/src/js/15-landschaft.js.
// Bilder zur Laufzeit: ../navigationsglobus/earth.webp, ../gnss/earth-water.webp, ../gnss/earth-night.webp, ../vogelschlag/fern.webp.
// Aufruf: node strahlung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const b777 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b777-9', 'makeB7779');
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const twin = rd(path.join(repo, 'edto', 'src', 'js', '31-b777.js'));
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const land = rd(path.join(repo, 'vogelschlag', 'src', 'js', '15-landschaft.js')).match(/far: (\{ x: [^']+h: '[^']+' \})/);
if (!land) throw new Error('Höhen «far» in vogelschlag/src/js/15-landschaft.js nicht gefunden');
const src = { '31-b777.js': twin };
const all = [...parts, '31-b777.js'].sort();
const js = '(function () {\n"use strict";\n' + b777 + c172 + wolken + '\nconst LANDFAR = ' + land[1] + ';\n' +
  all.map(f => '/* ---- ' + f + ' ---- */\n' + (src[f] || fs.readFileSync(path.join(here, 'js', f), 'utf8'))).join('\n') + '\n})();';
new Function(js); new Function(a321);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('strahlung/index.html', Buffer.byteLength(out), 'Bytes', '(' + all.join(', ') + ')');
