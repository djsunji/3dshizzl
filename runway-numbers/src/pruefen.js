// Prüft den Rechenkern: node runway-numbers/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm'), d = path.join(__dirname, 'js');
const box = { module: { exports: {} }, console }; vm.runInNewContext(fs.readFileSync(path.join(d, '04-feld.js'), 'utf8') + '\n' + fs.readFileSync(path.join(d, '05-rechnen.js'), 'utf8'), box); const R = box.module.exports;
let n = 0; const ok = (c, t) => { n++; if (!c) { console.error('FEHLER:', t); process.exitCode = 1; } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Regel
for (const [m, k] of [[273, 27], [93, 9], [134, 13], [152, 15], [4, 36], [356, 36], [5.1, 1], [184, 18], [360, 36], [54, 5]]) ok(R.numOf(m) === k, 'Nummer ' + m + ': ' + R.numOf(m));
for (let k = 1; k <= 36; k++) { ok(R.opp(R.opp(k)) === k && R.opp(k) >= 1 && R.opp(k) <= 36, 'Gegenrichtung ' + k); ok(R.pairT(k) === R.pairT(R.opp(k)), 'Paar ' + k); }
// Zürich nach der BAZL-Verfügung (missweisend 93°, 134°, 152°; neue Nummern 09, 13, 15)
R.RWS.forEach((r, i) => { near(R.magOf(r, 2026), [93, 134, 152][i], 1.2, 'missweisend ' + r.id); ok(R.numOf(R.magOf(r, 2027)) === r.neu, 'neue Nummer ' + r.id); });
// Pol: BGS/NOAA, rund 35 km im Jahr; Feld dort senkrecht
const p = R.dipPole(2025), q = R.dipPole(2026); near(R.distKm(p, q), 36, 6, 'Weg des Pols'); ok(R.field(p, 2025).h < 1, 'Pol'); near(p[0], 85.8, 0.4, 'Breite des Pols 2025');
// Aufgaben
let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 4000; i++) { const x = R.makeQuestion(rnd, R.QTYPES[i % R.QTYPES.length]); ok(x.a.length === 4 && new Set(x.a).size === 4 && x.c >= 0 && !/NaN|undefined/.test(x.q + x.a + x.why), JSON.stringify(x)); }
console.log(n + ' Prüfungen', process.exitCode ? 'mit Fehlern' : 'gut');
if (process.argv[2]) for (const y of [1900, 1950, 1976, 1990, 2000, 2010, 2020, 2027]) if (y >= R.Y0 && y <= R.Y1) console.log(y, 'VAR', R.varAt(R.ZRH, y).toFixed(2), R.RWS.map(r => r.id + ':' + R.magOf(r, y).toFixed(1)).join(' '), 'Pol', R.dipPole(y).map(v => v.toFixed(1)).join());
