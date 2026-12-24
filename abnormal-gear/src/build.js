// Baut abnormal-gear/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), der A321neo aus
// a321neo/ und den Skripten in js/ (der Reihe nach). Grundrechnung, Szene, Wolken, Spuren und Flughafen kommen aus seitenwind/, die Landschaft
// aus vogelschlag/ (dort liegen auch die drei Luftbilder), Flammen und Rauch aus triebwerksstart/, das Löschfahrzeug aus feuerwehr/.
// Aufruf: node abnormal-gear/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), js_ = (m, f) => path.join(repo, m, 'src', 'js', f);
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('Stelle nicht genau einmal da: ' + a); return s.replace(a, () => b); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f))]);
for (const f of ['05-rechnen.js', '20-szene.js', '25-wolken.js', '30-objekte.js', '35-flughafen.js']) parts.push([f, rd(js_('seitenwind', f))]);
parts.push(['15-landschaft.js', rd(js_('vogelschlag', '15-landschaft.js'))]);
// Vorderseiten statt Rückseiten: die Kästen von Flammen und Rauch reichen in den Boden
parts.push(['31-flammen.js', swap(cut(rd(js_('triebwerksstart', '35-flammen.js')), 'const VOLS = [];', 'const VF = {'), 'T.BackSide', 'T.FrontSide')]);
// Löschfahrzeug: braucht Helfer aus feuerwehr/, die hier in einer eigenen Hülle stehen
const sz = rd(js_('feuerwehr', '20-szene.js')), help = cut(sz, 'const mStd = ', '// Breiter Pfeil auf dem Boden'), truck = swap(cut(rd(js_('feuerwehr', '26-fahrzeug.js')) + '\n/*ENDE*/', 'const TM = {', '/*ENDE*/'), 'const TRUCKS = [0, 1, 2].map(mkTruck);', '');
const glow = rd(js_('feuerwehr', '25-welt.js')).split('\n').find(l => l.startsWith('const glowT = ')); if (!glow) throw new Error('glowT fehlt');
parts.push(['32-loeschfahrzeug.js', 'const FIRE = (LAND => {\n' + help + '\n' + glow + '\n' + truck + '\nreturn { mkTruck, blink };\n})(scene);']);
parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
// Schwelle der Türen 1 und 4 über dem Boden: Kabinenboden und Türunterkante aus dem Rumpf der A321neo
const FL = +(/\bFLOOR = (-?[\d.]+)/.exec(rd(path.join(repo, 'a321neo', 'src', 'js', '02-fuselage.js')) + rd(path.join(repo, 'a321neo', 'src', 'js', '01-core.js'))) || [])[1]; if (!isFinite(FL)) throw new Error('FLOOR fehlt');
const js = '(function () {\n"use strict";\nconst SILL = ' + (3.82 + FL + 0.05).toFixed(3) + ';\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + '\n})();';
new Function(js);
// Der A321neo gibt zusätzlich seine Fahrwerksteile heraus, damit jedes Bein und jede Klappe einzeln stehen kann
const ac = swap(require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), 'return API;', 'API.legs = fn => { GEARSEP = fn; }; API.kit = { GEAR, setPivot, aim, knee, sstep, D2R }; return API;'); new Function(ac);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('abnormal-gear/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
