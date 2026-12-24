// Baut propfan/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den echten Triebwerken und Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Aufruf: node propfan/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// LEAP-1A einzeln zum Vergleich, dazu der A380 als Versuchsträger
const kits = [rd(path.join(repo, 'a321neo', 'leap1a-geo.js')), require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'a380', 'makeA380')];
kits.forEach(k => new Function(k));
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();'; new Function(js);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*KITS*/', kits.join('\n')], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('propfan/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
