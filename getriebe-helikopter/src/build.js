// Baut getriebe-helikopter/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Hubschraubern (antrieb-auszug.js schneidet sie aus uh-60 und r44)
// und den Skripten in js/. Bühne, Grundformen und Oberflächen kommen aus hydraulik/src/js: nach Änderungen dort oder an den Hubschraubern auch dieses Modell neu bauen.
// Aufruf: node getriebe-helikopter/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), HY = path.join(repo, 'hydraulik', 'src', 'js'), LEIH = ['20-szene.js', '28-bauteile.js', '29-optik.js'], rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).concat(LEIH).sort();
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + (LEIH.includes(f) ? 'hydraulik/src/js/' : '') + f + ' ---- */\n' + rd(path.join(LEIH.includes(f) ? HY : path.join(here, 'js'), f))).join('\n') + '\n})();';
new Function(js);
const helis = [['uh-60', 'uh60'], ['r44', 'r44']].map(([o, n]) => require('./antrieb-auszug.js')(repo, o, n)).join('\n'); new Function(helis);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [m, t] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*HELIS*/', helis], ['/*JS*/', js]]) { if (!out.includes(m)) throw new Error('Platzhalter ' + m + ' fehlt in page.html'); out = out.replace(m, () => t); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('getriebe-helikopter/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
