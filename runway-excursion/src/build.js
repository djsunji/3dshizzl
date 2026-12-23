// Baut runway-excursion/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), der A321neo
// aus a321neo/ und den Skripten in js/ (der Reihe nach). Rechenkern der Landung, Szene, Wolken, Spuren und Flughafen kommen aus seitenwind/,
// die Landschaft aus vogelschlag/ (dort liegen auch die drei Luftbilder), Gischt und Staub aus triebwerksstart/. Aufruf: node runway-excursion/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), js_ = (m, f) => path.join(repo, m, 'src', 'js', f);
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('Stelle nicht genau einmal da: ' + a); return s.replace(a, () => b); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['05-rechnen.js', '20-szene.js', '25-wolken.js', '30-objekte.js', '35-flughafen.js']) parts.push([f, rd(js_('seitenwind', f))]);
parts.push(['15-landschaft.js', rd(js_('vogelschlag', '15-landschaft.js'))]);
// Vorderseiten statt Rückseiten: die Kästen von Gischt und Staub reichen in den Boden
// und der Ölnebel wird zu Erde
parts.push(['31-gischt.js', swap(swap(cut(rd(js_('triebwerksstart', '35-flammen.js')), 'const VOLS = [];', 'const VF = {'), 'T.BackSide', 'T.FrontSide'), 'vec3(0.86, 0.68, 0.38)', 'mix(vec3(0.27, 0.20, 0.13), vec3(0.47, 0.39, 0.29), p.y + 0.5)')]);
parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + '\n})();';
new Function(js);
const ac = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo); new Function(ac);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('runway-excursion/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
