// Prüft Rechenkern und Lektionen: node haboob/src/pruefen.js
const fs = require('fs'), path = require('path'), H = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);
const SEV = ['weak', 'typ', 'big'];

// Staubwand: Zugweg, Ankunft, Dichte
near(H.spd('typ') * 900 / 1852, 7, 0.01, '28 kt sind 7 NM in 15 Minuten');
for (const k of SEV) {
  near(H.behind(0, 0, H.tPass(k), k), 0, 0.01, k + ' Front am Platz zur Ankunftszeit'); eq(H.visAt(-10, k), 20000, k + ' vor der Front klar');
  let m = 1e9, r = -1; for (let t = 0; t <= H.tEnd(k); t += 20) { const w = H.wx(t, k), q = H.R(t, k); ok(q >= r, k + ' Front läuft nur vorwärts ' + t); r = q; m = Math.min(m, w.vis); ok(w.gust >= w.mean, k + ' Böen über dem Mittelwind ' + t); ok(w.T >= w.Td, k + ' Temperatur über dem Taupunkt ' + t); ok(w.T <= 41.01 && w.q >= 1004.9, k + ' kälter und höherer Druck ' + t); }
  near(m, H.sev(k).vis, H.sev(k).vis * 0.06, k + ' kleinste Sicht');
  const a = H.wx(H.tPass(k) - 400, k), b = H.wx(H.tPass(k) + 500, k); eq(a.dir, 250, k + ' Wind vorher'); eq(b.dir, 80, k + ' Wind nachher'); ok(b.T < a.T - 3 && b.q > a.q + 0.5, k + ' Temperatursturz und Druckanstieg');
}
{ const t0 = H.tPass('typ'); let t = t0; while (H.wx(t, 'typ').vis > 200) t += 5; ok(t - t0 < 120, 'unter 200 m in weniger als 2 Minuten: ' + (t - t0)); while (H.wx(t, 'typ').vis < 5000) t += 5; ok(t - t0 > 3300 && t - t0 < 4500, 'über 5 km nach rund einer Stunde: ' + (t - t0)); }

// Meldungen
for (const v of [40, 349, 799, 1234, 4999, 5400, 9990, 12000]) ok(H.visG(v) <= v, 'Sicht wird abgerundet ' + v); eq(H.visG(12000), 9999, '10 km und mehr'); eq(H.visG(1234), 1200, 'Stufe 100 m'); eq(H.visG(779), 750, 'Stufe 50 m');
eq(H.wxCode(150), '+DS', 'schwer'); eq(H.wxCode(700), 'DS', 'Staubsturm'); eq(H.wxCode(2000), 'BLDU', 'wehender Staub'); eq(H.wxCode(9999), '', 'keine Gruppe');
for (const k of SEV) {
  const R = H.reports(k); for (const r of R) { ok(/^(METAR|SPECI) HXXX 15\d{4}Z \d{5}(G\d\d)?KT \d{4}( R09\/P?\d{4})?( (\+DS|DS|BLDU))? (VV\/\/\/|FEW100CB) \d\d\/\d\d Q\d{4}$/.test(r.txt), 'Aufbau: ' + r.txt); if (r.kind === 'METAR') ok(/(00|30)Z/.test(r.txt), 'METAR zur halben Stunde: ' + r.txt); }
  ok(R.some(r => r.kind === 'SPECI' && Math.abs(r.t - H.tPass(k)) < 180), k + ' SPECI mit der Front'); R.forEach((r, i) => ok(!i || r.t > R[i - 1].t, k + ' Reihenfolge'));
}
{ const R = H.reports('typ').map(r => r.txt); ok(R.some(x => /151530Z 25008KT 9999/.test(x)), '1530 wie in der Lektion'); ok(R.some(x => /SPECI HXXX 151556Z 080\d\dG47KT/.test(x)), '1556 wie in der Lektion'); ok(R.some(x => /151600Z .* 0100 .*\+DS VV\/\/\//.test(x)), '1600 wie in der Lektion'); }
eq(H.sigmet('weak'), null, 'schwach: kein SIGMET'); ok(H.sigmet('typ').some(x => x[0] === 'HVY DS') && H.sigmet('big'), 'schwer: SIGMET');

// Sandkörner
let p = 0; for (let d = 2; d <= 2000; d *= 1.15) { ok(H.fall(d) > p, 'grösser fällt schneller ' + d); p = H.fall(d); }
near(H.fallTime(250, 1524) / 60, 15, 3, '0,25 mm aus 5000 ft'); near(H.fallTime(20, 1524) / 3600, 14, 3, '20 µm aus 5000 ft'); ok(H.fallTime(10, 1524) > 2 * 86400, '10 µm mehr als 2 Tage');
near(H.THR0('dry'), 12, 1, 'trockener Sand ab 12 kt'); ok(H.THR0('wet') > H.THR0('crust') && H.THR0('crust') > H.THR0('dry'), 'Kruste und Nässe halten den Boden');
{ let b = 0, m = 1e9; for (let d = 10; d <= 1000; d += 5) if (H.thr(d) < m) { m = H.thr(d); b = d; } ok(b >= 70 && b <= 130, 'am leichtesten bewegt: rund 0,1 mm, ' + b); }
eq(H.kind(20), 'suspension', '20 µm'); eq(H.kind(250), 'saltation', '0,25 mm'); eq(H.kind(1000), 'creep', '1 mm');

// Anflug
for (const k of SEV) for (const g of [12000, 4000, 1000, -2000]) {
  const f = H.flight(g, k, null), id = k + ' ' + g; near(-H.behind(H.TH, 0, f.ts, k), g, 1, id + ' Abstand zu Beginn'); ok(f.P.every(q => q.y >= 0 && isFinite(q.ias) && isFinite(q.x)), id + ' Zahlen'); ok(f.iasMax < 200 && f.iasMin > 110, `${id} Fahrt ${f.iasMin} bis ${f.iasMax}`);
  for (const t of [0, 40, 90]) { const d = H.flight(g, k, { t, k: 'div' }); ok(isFinite(d.iasMax) && !d.landed, id + ' abgedreht ab ' + t); ok(d.last.y > 400, id + ' steigt ab ' + t); if (t < 60 && g > 0) ok(!d.into, id + ' bleibt in klarer Luft ab ' + t); }
}
ok(H.flight(12000, 'typ', null).landed, '12 km: landet'); ok(!H.flight(1000, 'typ', null).landed && H.flight(1000, 'typ', null).into, '1 km: im Staub, Durchstart'); ok(H.flight(1000, 'typ', { t: 60, k: 'ga' }).into, 'geradeaus durchstarten führt in den Staub');
{ const f = H.flight(1000, 'typ', null); near(f.iasMax - H.VT, 30, 8, 'Fahrtsprung'); }

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t);
eq(L.length, 22, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s && l.set && l.acts.length && l.labels, id + ' vollständig');
  for (const [a, t] of l.acts) ok(t && /^(view|t|tab|sev|wind|soil|um|ty|day|reg|gap|dec|nose|cov):/.test(a), id + ' Knopf ' + a); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
