// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Gelände, Gleitpolare, Kurven, Wind, alle Flüge auf Sprünge und auf das
// Ergebnis, das die Lektionen versprechen, eine Landung von Hand und die Fragen.
// Aufruf: node notlandung/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'orbe-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, W = (wd, ws) => ({ wd, ws });
// Gelände
check('Platzhöhe Yverdon', near(R.gFt(0.445, -2.8), 1421, 25), R.gFt(0.445, -2.8)); check('Piste 04/22', near(R.RWY.hdg, 47, 2) && near(R.RWY.len, 0.872, 0.02), [R.RWY.hdg, R.RWY.len]); check('See', near(R.gFt(R.DITCH.x, R.DITCH.z), 1407, 1) && R.surfAt(R.DITCH.x, R.DITCH.z) === 'water');
for (let i = 0; i < 200; i++) { const t = i / 200 * 17.9 - 8.95; for (const s of [-9, 9]) check('Rand innen = aussen', near(R.hAt(t, s * 0.9999), R.hAt(t, s * 1.0001), 0.012), [t, s]); }
for (const k in R.FIELDS) { const F = R.FIELDS[k]; let a = 1e9, b = -1e9; for (let t = F.t0 + 0.02; t < F.t1 - 0.02; t += 0.01) { const x = F.x + Math.sin(F.dir * Math.PI / 180) * t, z = F.z - Math.cos(F.dir * Math.PI / 180) * t, g = (R.hAt(x + 0.01, z) - R.hAt(x - 0.01, z)) / 0.02; a = Math.min(a, g); b = Math.max(b, g); } check('Feld eben: ' + k, b - a < 0.03, [a, b]); }
check('Weide steigt', near(R.FIELDS.slope.up, 3.8, 0.6), R.FIELDS.slope.up);
// Gleiten
check('beste Fahrt', near(R.vBest(2550), 68, 1e-9) && near(R.vBest(2000), 60.2, 0.1)); check('Gleitzahl 9.1', near(1 / R.dragW(68, {}), 9.1, 1e-6)); check('Gleitzahl leicht gleich', near(1 / R.dragW(R.vBest(2000), { m: 2000 }), 9.1, 1e-6));
for (let v = 50; v < 100; v++) check('68 kt am besten', R.dragW(v, {}) >= R.dragW(68, {}) - 1e-12, v);
check('1.5 NM je 1,000 ft', near(R.reach(4000, 3000, 0, null, 68) / 1.852, 1.5, 0.03), R.reach(4000, 3000, 0, null, 68) / 1.852); check('geringstes Sinken langsamer', R.vMinSink(2550) < 60 && R.sinkOf(R.vMinSink(2550), 3000, {}) < R.sinkOf(68, 3000, {}));
{ let b = 0, g = 0; for (let v = 55; v < 95; v++) { const q = R.glideOver(v, 3000, 20, {}); if (q > g) { g = q; b = v; } } check('Gegenwind: schneller', b > 71 && b < 82, b); b = g = 0; for (let v = 50; v < 95; v++) { const q = R.glideOver(v, 3000, -20, {}); if (q > g) { g = q; b = v; } } check('Rückenwind: langsamer', b < 67, b); }
check('Kreis kostet Höhe', R.orbitLoss(68, 3500, 15) > R.orbitLoss(68, 3500, 30) && R.orbitLoss(68, 3500, 30) > R.orbitLoss(68, 3500, 45)); check('Überziehen 45°', near(R.stallV(0, 45), 57, 0.2), R.stallV(0, 45)); check('Klappen: steiler', 1 / R.dragW(65, { flap: 30 }) < 5.6, 1 / R.dragW(65, { flap: 30 }));
// Flüge
function smooth(n, F) { let j = 0, h = 0, t = 0, p = 0; for (let i = 1; i < F.x.length; i++) { j = Math.max(j, Math.hypot(F.x[i] - F.x[i - 1], F.z[i] - F.z[i - 1])); h = Math.max(h, Math.abs(F.ft[i] - F.ft[i - 1])); t = Math.max(t, Math.abs(R.w180(F.hdg[i] - F.hdg[i - 1]))); p = Math.max(p, Math.abs(F.pitch[i] - F.pitch[i - 1])); } check(n + ' Lage', j < 0.02, j); check(n + ' Höhe', h < 12, h); check(n + ' Kurs', t < 8, t); check(n + ' Nicklage', p < 8, p); check(n + ' endlich', F.x.every(isFinite) && F.ft.every(isFinite) && !!F.res && !!F.s.end, F.s.end); }
const f = o => R.flyField({ field: 'meadow', dir: 'auto', ft: 4000, W: W(200, 10), aim: 1 / 3, wires: true, ...o });
for (const ft of [2800, 3200, 3600, 4000, 4400, 5000, 5600, 6000]) for (const w of [W(200, 10), W(20, 10), W(0, 0), W(230, 16)]) { const F = f({ ft, W: w }), n = `Wiese ${ft} ${w.wd}/${w.ws}`; smooth(n, F); check(n + ' ok', F.res.k === 'ok', F.res.k); check(n + ' Rolltempo', F.res.td.ias < 56, F.res.td.ias); }
{ const F = f({ ft: 4000 }); check('landet nach Süden', near(F.E.A.dir, 183, 1)); check('Wind gedreht: nach Norden', near(f({ W: W(20, 10) }).E.A.dir, 3, 1)); { const i = F.ft.findIndex((v, k) => k > F.fail && v < 3950); check('hält die Höhe rund 13 s', near((i - F.fail) * R.DT, 13, 4), (i - F.fail) * R.DT); } check('Low Key vorhanden', F.ph.includes('low') && F.ph.includes('high')); }
check('Vollkreis bei 5,000 ft', f({ ft: 5000 }).ph.includes('orbit')); for (const bank of [15, 30, 45]) smooth('Kreis ' + bank, f({ ft: 5000, bank }));
const is = (n, F, ...k) => { smooth(n, F); check(n, k.includes(F.res.k), F.res.k); };
is('Stoppel', f({ surf: 'stubble' }), 'ok'); is('Acker', f({ surf: 'plough' }), 'nose'); is('Mais', f({ surf: 'crop' }), 'nose'); is('kurzer Streifen', f({ field: 'strip' }), 'over'); is('Stoppelfeld', f({ field: 'wide' }), 'over');
const S0 = { start: { x: -3.4, z: 5.6, hdg: 20 } }; is('bergauf', f({ field: 'slope', dir: 'main', ft: 4200, W: W(200, 0), ...S0 }), 'ok'); is('bergab', f({ field: 'slope', dir: 'rev', ft: 4200, W: W(200, 0), ...S0 }), 'over');
is('in den Draht', f({ field: 'strip', err: 'low', fix: 'glide' }), 'wires'); is('über den Draht', f({ field: 'strip', aim: 0.1 }), 'ok');
is('Ziel am Zaun', f({ aim: 0 }), 'short'); is('Ziel zwei Drittel', f({ aim: 0.62 }), 'over'); is('zu hoch, Klappen früh', f({ err: 'high', fix: 'none' }), 'over'); is('zu hoch, Klappen', f({ err: 'high', fix: 'flap' }), 'over'); is('zu hoch, Seitengleitflug', f({ err: 'high', fix: 'slip' }), 'ok');
{ const a = f({ err: 'low', fix: 'stretch' }), b = f({ err: 'low', fix: 'glide' }); is('strecken', a, 'short'); is('halten', b, 'short'); check('strecken bringt weniger', a.res.tdT === null || b.res.tdT === null || a.res.tdT < b.res.tdT); is('früher eindrehen', f({ err: 'low', fix: 'cut' }), 'ok'); }
is('mit dem Wind', f({ dir: 'rev' }), 'over'); check('Rückenwind schneller am Boden', f({ dir: 'rev' }).res.td.gs > f({}).res.td.gs + 9);
{ const g = (ias, w, m) => R.flyGlide({ ias, W: w, m: m || 2550 }), d = v => g(v, W(32, 0)).dist; for (const v of [55, 68, 90]) smooth('gleiten ' + v, g(v, W(32, 0))); check('68 am weitesten', d(68) > d(55) && d(68) > d(90) && d(68) > g(68, W(32, 0)).home, [d(55), d(68), d(90)]); check('Gegenwind 76 weiter als 68', g(76, W(32, 20)).dist > g(68, W(32, 20)).dist, [g(76, W(32, 20)).dist, g(68, W(32, 20)).dist]); check('Masse egal', near(g(R.vBest(2000), W(32, 0), 2000).dist, d(68), 0.35)); }
for (const agl of [500, 700, 1000]) for (const w of [W(225, 8), W(225, 20)]) { const a = R.flyEfato({ agl, choice: 'ahead', W: w }), b = R.flyEfato({ agl, choice: 'back', W: w }); smooth('Start vor ' + agl, a); smooth('Start zurück ' + agl, b); check('geradeaus geht ' + agl + '/' + w.ws, w.ws > 10 || ['ok', 'long'].includes(a.res.k), a.res.k); check('zurück bei schwachem Wind reicht nicht', w.ws > 10 || b.res.k !== 'ok', b.res.k); }
check('500 ft geradeaus: im Feld', R.flyEfato({ agl: 500, choice: 'ahead', W: W(225, 8) }).res.k === 'ok'); check('700 ft, 20 kt: Rückkehr mit viel Rückenwind', (F => F.res.k === 'ok' && F.res.td.gs > 65)(R.flyEfato({ agl: 700, choice: 'back', W: W(225, 20) })));
is('Wasserung', R.flyLake({ W: W(225, 6) }), 'water');
// Von Hand: nur die Knöpfe des Bedienfelds (Querlage in 15°-Schritten, Fahrt in 5-kt-Schritten, Klappen in Stufen), einmal je Sekunde
{ const P = f({ ft: 4000 }), E = P.E, i0 = P.fail, s = R.start({ x: P.x[i0], z: P.z[i0], ft: 4000, hdg: P.hdg[i0], trk: P.trk[i0], ias: 68, pow: 0 }), c = { bank: 0, ias: 70, flap: 0, slip: false }; let j = i0;
  for (let k = 0; k < 3000 && !s.end; k++) { if (k % 4 === 0) { let m = 9; for (let q = j; q < Math.min(P.x.length, j + 60); q++) { const d = Math.hypot(P.x[q] - s.x, P.z[q] - s.z); if (d < m) { m = d; j = q; } } const t = Math.min(P.x.length - 1, j + 26), h = Math.atan2(P.x[t] - s.x, -(P.z[t] - s.z)) * 180 / Math.PI; c.bank = Math.max(-45, Math.min(45, Math.round(R.w180(h - s.trk) * 1.4 / 15) * 15)); if (s.ft - s.g < 90) c.bank = Math.max(-15, Math.min(15, c.bank)); const e = s.ft - P.ft[j]; c.flap = e < -25 ? 0 : Math.round(P.flap[j] / 10) * 10; c.slip = e > 60 && P.ph[j] === 'final'; c.ias = c.flap ? 65 : 70; } R.step(s, c, E, R.DT); }
  const r = R.result(s, E); check('Landung von Hand', r.k === 'ok' || r.k === 'over' && r.inF, [r.k, r.tdT, r.left]); check('von Hand im Feld aufgesetzt', r.inF, r.tdT); }
// Fragen
const seen = new Set(); for (const q of R.QBANK) { check('vier Antworten', q[2].length === 4 && new Set(q[2]).size === 4, q[1]); check('Frage einmalig', !seen.has(q[1]), q[1]); seen.add(q[1]); check('Begründung', q[3].length > 10); }
{ const rn = R.rng(5); for (let i = 0; i < 300; i++) { const q = R.makeQuestion(rn), s = R.QBANK.find(x => x[1] === q.q); check('richtige Antwort', q.a[q.c] === s[2][0]); } }
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
