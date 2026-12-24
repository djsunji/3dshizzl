// Baut engine-intakes/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), dem Triebwerk LEAP-1A, vier Flugzeugen des Repos und den Skripten in js/ (der Reihe nach).
// Aufruf: node engine-intakes/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const kits = [rd(path.join(repo, 'a321neo', 'leap1a-geo.js')), require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), require(path.join(repo, 'dash8-400', 'src', 'dash8-auszug.js'))(repo), require(path.join(repo, 'gemeinsam', 'jet-auszug.js'))(repo, 'fa-18c', 'makeFA18C'), require(path.join(repo, 'gemeinsam', 'concorde-auszug.js'))(repo, 'makeConcorde')];
kits.forEach(k => new Function(k));
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + '\n})();'; new Function(js);
let out = rd(path.join(here, 'page.html'));
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*KITS*/', kits.join('\n')], ['/*JS*/', js]]) { if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out + '\n');
console.log('engine-intakes/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
