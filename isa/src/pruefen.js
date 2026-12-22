// Prüft den Rechenkern (05-rechnen.js) gegen Normatmosphäre, Handbuchwerte der Cessna 172S und einfache Regeln sowie Lektionen und Fragen.
// Aufruf: node isa/src/pruefen.js
const fs = require('fs'), path = require('path');
globalThis.window = globalThis; require('../samedan-data.js');
const M = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Normatmosphäre (ICAO Doc 7488): Höhe ft, °C, hPa, kg/m³
for (const [h, t, p, r] of [[0, 15, 1013.25, 1.225], [5000, 5.1, 843.1, 1.0555], [10000, -4.8, 696.8, 0.9046], [18000, -20.7, 506, 0.6981], [30000, -44.4, 300.9, 0.4583], [36089, -56.5, 226.3, 0.3639], [40000, -56.5, 187.5, 0.3016], [65617, -56.5, 54.75, 0.088]]) { const a = M.ISA.at(h); near(a.t, t, 0.1, 'T ' + h); near(a.p, p, p * 0.002, 'p ' + h); near(a.r, r, r * 0.003, 'ρ ' + h); near(M.ISA.hOf(a.p), h, 2, 'Höhe aus p ' + h); }
ok(M.ISA.at(75000).t > -56.5, 'oben wärmer'); near(M.ftPerHpa(0), 27.3, 0.3, 'ft je hPa'); near(M.ftPerHpa(18000), 48, 1, 'ft je hPa 18,000');
// Druckhöhe, Dichtehöhe; Beispiel aus dem Briefing des Flughafens: QNH 1030, 22 °C → 5,141 und 7,215 ft
near(M.paOf(5600, 1030), 5141, 15, 'Druckhöhe Briefing'); near(M.daRule(5141, 22), 7215, 5, 'Dichtehöhe Briefing'); near(M.paOf(5600, 1013.25), 5600, 1, 'Druckhöhe 1013');
for (let pa = 0; pa <= 10000; pa += 1000) { near(M.daOf(pa, M.isaT(pa), 0), pa, 2, 'DA bei ISA ' + pa); for (const d of [-20, -10, 10, 20, 30]) { near(M.daOf(pa, M.isaT(pa) + d, 0), pa + 120 * d, Math.abs(d) * 14 + 10, 'Regel ' + pa + ' ' + d); ok(M.daOf(pa, M.isaT(pa) + d, 100) > M.daOf(pa, M.isaT(pa) + d, 0), 'feucht'); } }
// Handbuch
M.TO_R.forEach((R, i) => R.forEach((v, j) => { near(M.rollAt(i * 1000, j * 10), v, 0.01, 'Rollen'); near(M.over50(i * 1000, j * 10), M.TO_50[i][j], 0.01, '50 ft'); }));
near(M.rollAt(0, 15), 960, 5, 'Rollen Meereshöhe'); near(M.over50(0, 15), 1630, 10, '50 ft Meereshöhe'); near(M.rocAt(0, 15), 730, 5, 'Steigen Meereshöhe'); near(M.ceilOf(100, 0), 14000, 60, 'Dienstgipfelhöhe');
[[1000, 695], [2000, 655], [4000, 600], [6000, 505], [8000, 410], [10000, 315], [12000, 220]].forEach(([h, v]) => near(M.rocAt(h, M.isaT(h)), v, 20, 'Steigen ' + h));
for (const h of [0, 4000, 8000, 12000]) { const s = M.ISA.at(h).r / 1.225, v = 74 / Math.sqrt(s); near((M.PWR.have(v, s) - M.PWR.need(v, s)) * 1000 / 11343 * 196.85, M.rocAt(h, M.isaT(h)), 65, 'Leistung ' + h); }
// Flüge
for (const dir of ['21', '03']) for (const t of [-20, 4, 25, 35]) for (const qnh of [983, 1013.25, 1043]) for (const lb of [1900, 2550]) for (const hw of [0, 20]) {
  const pa0 = M.paOf(5600, qnh), F = M.takeoff({ pa0, t, rh: 50, lb, hw, dir }), i = F.lift, w = [dir, t, qnh, lb, hw].join();
  ok(F.hit < 0, 'Gelände ' + w); near(F.S[i] / M.FTK, F.roll, F.roll * 0.05 + 25, 'Abheben ' + w); near(F.S[F.i50] / M.FTK, F.d50, F.d50 * 0.05 + 50, '50 ft ' + w); near(F.FT[F.i50] - F.G[0], 50, 14, 'Höhe bei 50 ft ' + w);
  ok(F.X.concat(F.Z, F.FT, F.VS, F.BANK, F.HDG).every(isFinite), 'Zahlen ' + w); ok(F.vs0 > 150 && F.vs0 < 1300, 'Steigen ' + w); ok(Math.max(...F.BANK.map(Math.abs)) < 25, 'Querlage ' + w); if (dir === '21') ok(F.lakeH > 200, 'See ' + w);
}
const c = M.takeoff({ pa0: 5600, t: 4, dir: '21' }), h = M.takeoff({ pa0: 5600, t: 30, dir: '21' }); ok(h.roll > c.roll && h.vs0 < c.vs0 && h.grad < c.grad, 'heiss ist schlechter');
// Fragen: richtige Antwort, vier verschiedene
const R = M.rng(77); for (let i = 0; i < 1500; i++) { const q = M.makeQuestion(R, [null, 'isa', 'pres', 'da', 'c172'][i % 5]); ok(q && q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined/.test(q.q + q.a + q.why), 'Frage ' + (q && q.q)); }
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), vals = src.slice(src.indexOf('const VALS'), src.indexOf('const exKw'));
ok(L.length === 22, 'Anzahl Lektionen'); L.forEach(l => { ok(l.t && l.s && l.b && l.x && l.acts.length > 1, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(new RegExp('\\b' + m[1] + ': \\(').test(vals), 'Wert ' + m[1]); });
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
