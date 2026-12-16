// Baut staffelung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), den Skripten in js/ (der Reihe nach),
// den Küstenlinien des Navigationsglobus (../../navigationsglobus/land.js, für die Karte des Nordatlantiks) und zwei Flugzeugen:
//  - Dejans A321neo als eigenes Flugzeug (Aussenhaut aus ../../a321neo/src/js, siehe ../../a321neo/src/a321-auszug.js),
//  - die Boeing 777-9 als Verkehr: die 777-300ER aus ../../edto/src/js/30-flugzeug.js, beim Bauen zur 777-9 umgebaut
//    (../../edto/src/b777-auszug.js, wie in rvsm/ und wirbelschleppen/), als Funktion makeB777.
// Fehlt eine Stelle, die hier angepasst wird, bricht der Bau mit einer Meldung ab.
// Aufruf: node staffelung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
const own = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => ({ f, src: fs.readFileSync(path.join(here, 'js', f), 'utf8') }));
const b777 = require(path.join(repo, 'edto', 'src', 'b777-auszug.js'))(repo, { neun: true });
const parts = own.concat([{ f: '29-b777.js', src: b777, from: 'edto' }]).sort((a, b) => a.f < b.f ? -1 : 1);
// weiche Quellwolken aus dem gemeinsamen Ordner, vor den eigenen Skripten
parts.unshift({ f: 'gemeinsam/puffwolken.js', src: fs.readFileSync(path.join(repo, 'gemeinsam', 'puffwolken.js'), 'utf8') });
const js = '(function () {\n"use strict";\n' + parts.map(p => '/* ---- ' + (p.from ? p.from + '/' : '') + p.f + ' ---- */\n' + p.src).join('\n') + '\n})();';
new Function(js);
// 05-rechnen.js endet mit einem module.exports für node: im Browser ohne Wirkung (typeof module).
const a321 = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo);
new Function(a321);
const land = fs.readFileSync(path.join(repo, 'navigationsglobus', 'land.js'), 'utf8').trim();
if (!/^window\.LAND="[A-Za-z0-9_-]+";$/.test(land)) throw new Error('navigationsglobus/land.js hat nicht die erwartete Form');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const out = page.replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*A321*/', () => a321).replace('/*LAND*/', () => land).replace('/*JS*/', () => js);
for (const k of ['/*RAHMEN*/', '/*BASECSS*/', '/*RAHMENJS*/', '/*A321*/', '/*LAND*/', '/*JS*/']) if (out.includes(k)) throw new Error('Platzhalter ' + k + ' blieb stehen');
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('staffelung/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => (p.from ? p.from + '/' : '') + p.f).join(', ') + ')');
