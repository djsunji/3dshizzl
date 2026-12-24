// Baut ferry-flights/index.html aus page.html, base.css, dem gemeinsamen Rahmen und den Volumenwolken (../../gemeinsam), der A321neo
// (a321neo/), der Boeing 747-8 (b747-8/, über gemeinsam/flugzeug-auszug.js) und den Skripten in js/ (der Reihe nach). Szene, Wolken,
// Windpfeile und Flughafen kommen aus seitenwind/, die Landschaft aus vogelschlag/ (dort liegen die drei Luftbilder), Staatsgrenzen und
// Höhenkarte aus free-route-airspace/ (dort liegt karte-hoehe.webp); relief.webp kommt aus ../werkzeug/relief.py.
// Aufruf: node ferry-flights/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, ''), js_ = (m, f) => path.join(repo, m, 'src', 'js', f);
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + (i < 0 ? a : b)); return s.slice(i, j); };
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('Stelle nicht genau einmal da: ' + a); return s.replace(a, () => b); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => [f, rd(path.join(here, 'js', f)).replace(/\nif \(typeof module[^\n]*$/, '')]);
for (const f of ['05-rechnen.js', '20-szene.js', '25-wolken.js', '35-flughafen.js']) parts.push([f, rd(js_('seitenwind', f))]);
parts.push(['15-landschaft.js', rd(js_('vogelschlag', '15-landschaft.js'))], ['02-staaten.js', rd(js_('free-route-airspace', '02-staaten.js')).replace(/\nif \(typeof module[^\n]*$/, '')]);
// Vom Crosswind-Modell nur das Flugzeug, die Windpfeile und den Windsack
const ob = rd(js_('seitenwind', '30-objekte.js'));
parts.push(['30-objekte.js', cut(ob, '// Dejans A321neo', '/* ---------- Kurs und Spur') + "const flatM = (c, a) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, toneMapped: false });\n" + cut(ob, '/* ---------- Pfeile auf dem Boden', '/* ---------- Reifenspuren')]);
parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const wolken = rd(path.join(repo, 'gemeinsam', 'volumenwolken.js')).replace(/\nif \(typeof module[^\n]*$/, '');
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + wolken + '\n' + parts.map(([f, s]) => '/* ---- ' + f + ' ---- */\n' + s).join('\n') + '\n})();';
new Function(js);
const ac = require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo) + '\n' + require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b747-8', 'makeB7478'); new Function(ac);
let out = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) out = swap(out, k, v);
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('ferry-flights/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.map(p => p[0]).join(', ') + ')');
