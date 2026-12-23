// Prüft den Rechenkern (05-rechnen.js) gegen die Stockwerke der WMO und einfache Regeln sowie Lektionen, Knöpfe und Beschriftungen.
// Aufruf: node wolkenatlas/src/pruefen.js
const fs = require('fs'), path = require('path'), C = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Gattungen und Stockwerke
ok(C.ORDER.length === 10 && new Set(C.ORDER).size === 10 && C.ORDER.every(g => C.G[g]), 'zehn Gattungen');
const LVL = { ci: 'high', cc: 'high', cs: 'high', ac: 'mid', as: 'mid', ns: 'mid', sc: 'low', st: 'low', cu: 'low', cb: 'low' }, WMO = { polar: [[0, 2], [2, 4], [3, 8]], temp: [[0, 2], [2, 7], [5, 13]], trop: [[0, 2], [2, 8], [6, 18]] };
for (const l in WMO) ['low', 'mid', 'high'].forEach((k, i) => ok(C.LAT[l][k].join() === WMO[l][i].join(), 'Stockwerk ' + l + k));
for (const g of C.ORDER) {
  const a = C.G[g]; ok(a.lvl === LVL[g], 'Stockwerk ' + g); for (const k of ['n', 'ab', 'look', 'made', 'rain', 'ice', 'turb', 'vis']) ok(a[k], k + ' ' + g); ok(a.tb >= 0 && a.tb <= 1 && a.ic >= 0 && a.ic <= 3 && a.sp.length > 1, 'Werte ' + g); ok(C.FLY[g], 'Flug ' + g);
  for (const l in C.LAT) for (const [sp] of a.sp) { const [b, t] = C.levels(g, sp, l), L = C.LAT[l][a.lvl], w = [g, sp, l].join(); ok(t > b && b > C.GND, 'Höhe ' + w); if (g !== 'ns') ok(b >= L[0] * 1000 - 1 && b <= L[1] * 1000 + 1, 'Untergrenze im Stockwerk ' + w + ' ' + b); if (!/cb|ns|cu|as/.test(g)) ok(t <= L[1] * 1000 + 1, 'Obergrenze ' + w + ' ' + t); ok(t < C.LAT[l].trop * 1000 + 600, 'Tropopause ' + w); }
}
ok(C.levels('cb', 'cap', 'trop')[1] > C.levels('cb', 'cap', 'temp')[1] && C.levels('cb', 'cap', 'temp')[1] > C.levels('cb', 'cap', 'polar')[1], 'Cb folgt der Tropopause'); ok(C.levels('cb', 'cal')[1] < C.levels('cb', 'cap')[1] && C.levels('cu', 'hum')[1] < C.levels('cu', 'med')[1] && C.levels('cu', 'med')[1] < C.levels('cu', 'con')[1], 'Höhe der Arten');
// Atmosphäre, Vereisung, Turbulenz
near(C.isaT(0), 15, 0, 'ISA 0'); near(C.isaT(11000), -56.5, 0.01, 'ISA 11 km'); near(C.isaT(1000, -15), -6.5, 0.01, 'Winter');
for (const g of C.ORDER) for (let m = 0; m <= 13000; m += 100) for (const d of [0, -15]) { const t = C.isaT(m, d), i = C.icing(g, m, d, true), w = [g, m, d].join(); ok(i >= 0 && i <= 3, 'Stufe ' + w); if (t > 0 || t < -40) ok(i === 0, 'kein Eis ' + w); ok(C.icing(g, m, d, false) === 0, 'ausserhalb ' + w); if (/ci|cc|cs/.test(g)) ok(i === 0, 'Eiswolke ' + w); if (t < 0 && t > -20 && C.G[g].ic) ok(i === C.G[g].ic, 'stärkste Stufe ' + w); }
ok(C.TURB(0) === 'none' && C.TURB(0.2) === 'light' && C.TURB(0.5) === 'moderate' && C.TURB(1) === 'severe', 'Turbulenz'); ok(C.TURB(C.G.cb.tb) === 'severe' && C.TURB(C.G.ns.tb) === 'moderate' && C.TURB(C.G.as.tb) === 'light', 'Turbulenz je Gattung');
// Scheinbare Breite: 1° und 5°
ok(C.byWidth(0.5) === 'cc' && C.byWidth(3) === 'ac' && C.byWidth(8) === 'sc', 'Grenzen'); near(C.width(100, 1000, 90), 5.72, 0.02, 'Winkel'); ok(C.metar('cb', 'cap') === 'CB' && C.metar('cu', 'con') === 'TCU' && !C.metar('cu', 'hum') && !C.metar('ns', 'pra'), 'METAR');
// Flugwege: stetig, über dem Boden, durch die Wolke
for (const k in C.FLY) { let y = C.flyAt(k, 0), in_ = 0; for (let u = 0.01; u <= 1.0001; u += 0.01) { const q = C.flyAt(k, u); ok(q.x > y.x && q.y >= y.y - 1e-6 && q.y > C.GND + 50, 'Weg ' + k + u); ok((q.y - y.y) / (q.x - y.x) < 0.3, 'steil ' + k + u); y = q; if (k !== 'tour') { const [b, t] = C.levels(k, C.G[k].sp[k === 'cu' ? 1 : k === 'cb' ? 1 : 0][0]); if (q.y > b && q.y < t) in_++; } } if (k !== 'tour') { ok(in_ > 12, 'in der Wolke ' + k + ' ' + in_); const [, t] = C.levels(k, 'x'); if (!/ci|cu|cb/.test(k)) ok(y.y > t, 'am Ende darüber ' + k); } }
// Lektionen: vollständig, vier verschiedene Antworten, Arten, Ansichten, Knöpfe und Beschriftungen bekannt
const J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = J('60-lektionen.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), start = J('70-start.js');
const VIEW = { atlas: 'ground side above inside under', levels: 'front lowv highv', fly: 'chase cockpit wide', identify: 'ground' }, KEYS = ['view', 'go', 'fly', 'tour', 'sp', 't', 'lat', 'ring', 'cold', 'low', 'tab'], art = (g, s) => C.G[g] && (!s || C.G[g].sp.some(x => x[0] === s)), NAMES = [...C.ORDER.map(g => C.G[g].n), 'Low', 'Middle', 'High'];
ok(L.length === 24, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('24 lessons'), 'Zahl in der Beschreibung');
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length > 1 && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t); if (l.set.g) ok(art(l.set.g, l.set.sp), 'Art ' + l.t);
  for (const [a] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(KEYS.includes(k), 'Knopf ' + a); if (k === 'go' || k === 'fly') ok(art(...v.split('.')), 'Knopf ' + a); if (k === 'sp') ok(art(l.set.g, v), 'Knopf ' + a); if (k === 'view') ok(Object.values(VIEW).join(' ').split(' ').includes(v), 'Knopf ' + a); if (k === 'lat') ok(C.LAT[v], 'Knopf ' + a); if (k === 'tab') ok(VIEW[v], 'Knopf ' + a); if (k === 't') ok(+v >= 0 && +v <= 100, 'Knopf ' + a); }
  for (const b of l.labels) ok(NAMES.includes(b) || start.includes(`label('${b}'`), 'Beschriftung ' + b);
}
for (const g of C.ORDER) ok(src.includes(`${C.G[g].n} (${C.G[g].ab})`), 'Lektion erklärt ' + g);
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
