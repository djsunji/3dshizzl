// Baut stress-entscheidung/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe
// nach). Aus anderen Modellen kommen beim Bauen dazu: Bühne, Cockpit, Landschaft und Anzeigen aus informationsverarbeitung/, der gläserne
// Pilot aus koerper/, das Gelände am Gotthard aus gebirgsflug/, die Kacheln der Alpenkarte aus adsb/, die Cessna 172 und die A321neo.
// Geländedaten und Bilder bleiben in ../gebirgsflug und ../mindesthoehen und werden erst beim ersten Gebrauch geladen.
// Aufruf: node stress-entscheidung/src/build.js   (window.STRESS steht für Tests bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const of = (m, f) => rd(path.join(repo, m, 'src', 'js', f)).replace(/\nif \(typeof module[^\n]*/g, '\n');
const need = (s, a) => { const i = s.indexOf(a); if (i < 0) throw new Error('Marke fehlt: ' + a); return i; };
const cut = (s, a, b) => { const i = need(s, a); return s.slice(i, b ? i + need(s.slice(i), b) : undefined); };
const own = f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f)).replace(/\nif \(typeof module[^\n]*/g, '');
const swap = (s, a, b) => { need(s, a); return s.split(a).join(b); };
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*\n?/, '\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const iv = f => '/* ---- informationsverarbeitung/' + f + ' ---- */\n' + of('informationsverarbeitung', f);
const linien = cut(of('gebirgsflug', '20-szene.js'), '/* ---------- Linien mit fester Breite', '/* ---------- Beschriftungen');
// Körper: eigener Rechenkern (KR), damit sich die Namen nicht stören
const koerper = `/* ---- koerper/ ---- */\nconst { PILOT, SEAT, BU, KHU, KR, lungs, setPilot } = (function () {\n${of('koerper', '05-rechnen.js')}\nconst rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };\n${of('koerper', '30-herz.js')}\n${of('koerper', '35-koerper.js')}\nreturn { PILOT, SEAT, BU, KHU: HU, KR: R, lungs, setPilot };\n})();`;
// Gelände am Gotthard und Alpen: laufen erst beim ersten Gebrauch, in einer eigenen Funktion
const gott = of('gebirgsflug', '05-rechnen.js') + '\n' + swap(of('gebirgsflug', '25-gelaende.js'), "'gotthard-", "'../gebirgsflug/gotthard-") + '\n' + of('gebirgsflug', '27-baeume.js');
const alpen = cut(of('adsb', '05-rechnen.js'), 'const HG = (() => {', '\n})();') + '\n})();\n' + of('adsb', '25-gelaende.js');
const glas = '/* ---- gemeinsam/glasmensch.js ---- */\n' + rd(path.join(repo, 'gemeinsam', 'glasmensch.js'));   // die Besatzung in informationsverarbeitung/40-cockpit.js
const js = ['(function () {\n"use strict";', c172, wolken, glas, own('05-rechnen.js'), own('10-basis.js'), iv('20-szene.js'), linien, iv('25-formen.js'), koerper, own('30-stress.js'), iv('40-cockpit.js'), iv('45-welt.js'),
  cut(iv('50-anzeigen.js'), '/* ---- inf', '/* ---------- Dinge im Cockpit'), own('43-himmel.js'), own('45-pass.js').replace('/*GOTTHARD*/', () => gott), own('48-karte.js').replace('/*ALPEN*/', () => alpen), own('50-cockpit.js'), own('55-versuche.js'), own('60-lektionen.js'), own('70-start.js'), '})();'].join('\n');
new Function(js);
const a321 = require('../../a321neo/src/a321-auszug.js')(repo, { kabine: true }); new Function(a321);
// Die Stile der Seite sind die von informationsverarbeitung/, dazu extra.css
const st = cut(rd(path.join(repo, 'informationsverarbeitung', 'src', 'page.html')), '/*BASECSS*/', '</style>').slice('/*BASECSS*/'.length);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css')) + '\n' + st + rd(path.join(here, 'extra.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*A321*/', a321], ['/*JS*/', js]]) { need(out, k); out = out.replace(k, () => v); }
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('stress-entscheidung/index.html', Buffer.byteLength(out), 'Bytes');
