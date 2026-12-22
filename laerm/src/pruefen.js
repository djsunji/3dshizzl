// Prüft die Rechnungen und die Aussagen der Lektionen ohne Browser. Aufruf: node laerm/src/pruefen.js
const N = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } };
const near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a.toFixed(2)} statt ${b} ± ${d}`);
const pk = (r, k) => N.peakAt(r.tr, N.VIL[k].x, N.VIL[k].z).L, ft = m => m / N.FT, ev = (r, k) => N.evOf(r, k);
const D1 = N.departure({ kind: '1' }), D2 = N.departure({ kind: '2' }), X = (r, x) => r.tr.find(o => o.s >= x);
// Lärm: Distanz, seitliche Dämpfung, Summe
near(N.spread(610) - N.spread(305), 6.6 + 0.6, 0.3, 'doppelte Distanz etwa 6 dB und etwas Luft'); near(N.add(70, 70), 73, 0.05, 'zwei gleiche Quellen +3 dB');
near(N.lateral(2000, 0), 10.86, 0.01, 'seitlich am Boden'); near(N.lateral(500, 60), 0, 0.01, 'steil keine Dämpfung');
// NADP 1 und 2
for (const [r, t] of [[D1, 'NADP 1'], [D2, 'NADP 2']]) {
  ok(ft(ev(r, 'cut').h) >= 800, t + ': Schub nicht unter 800 ft zurück'); ok(ft(ev(r, 'acc').h) >= 800, t + ': nicht unter 800 ft beschleunigen');
  near(ft(ev(r, 'end').h), 3000, 60, t + ': endet in 3000 ft'); ok(r.tr.every((o, i) => !i || o.h >= r.tr[i - 1].h - 1e-6), t + ': steigt immer');
  const c = r.tr.filter(o => o.t > ev(r, 'lof').t + 5 && o.h < 800 * N.FT); ok(c.every(o => o.v >= r.v2 + 9.5 && o.v <= r.v2 + 20), t + ': V2 + 10 bis 20 kt bis 800 ft');
}
ok(D1.tr.filter(o => o.h > 250 && ft(o.h) < 2990).every(o => o.conf > 2.9 && o.v <= D1.v2 + 20), 'NADP 1: Klappen und V2 + 10 bis 20 kt bis 3000 ft');
ok(ev(D2, 'cut').t > ev(D2, 'acc').t && N.at(D2.tr, ev(D2, 'cut').t).conf > 2.5, 'NADP 2: Schub zurück mit dem ersten Einfahren');
ok(ft(ev(D2, 'clean').h) < 3000, 'NADP 2: eingefahren vor 3000 ft'); { const o = N.at(D2.tr, ev(D2, 'end').t - 2).v; ok(o >= N.AC.vzf + 10 && o <= N.AC.vzf + 20, 'NADP 2: VZF + 10 bis 20 kt'); }
ok(X(D1, 8000).h > X(D2, 8000).h && X(D1, 18000).h < X(D2, 18000).h, 'NADP 1 nah höher, NADP 2 fern höher');
{ let x = 0; for (const o of D1.tr) if (o.s > 6000 && o.h < X(D2, Math.min(25900, o.s)).h) { x = o.s; break; } near(x, 17000, 700, 'Kreuzung bei etwa 17 km'); }
near(pk(D2, 'birch') - pk(D1, 'birch'), 2, 0.6, 'Birchwil: NADP 1 etwa 2 dB leiser'); near(pk(D1, 'moos') - pk(D2, 'moos'), 2, 0.6, 'Moosegg: NADP 2 etwa 2 dB leiser');
// Schub und Route
{ const F = N.departure({ kind: '1', thr: 'toga' }); ok(pk(F, 'hof') > pk(D1, 'hof') + 2, 'voller Schub: neben der Piste lauter'); ok(pk(F, 'birch') < pk(D1, 'birch') - 1, 'voller Schub: Birchwil leiser'); }
{ const R = N.departure({ kind: '2', route: 'npr' }); ok(pk(R, 'moos') < pk(D2, 'moos') - 10, 'Route: weit mehr als jedes Profil'); const o = R.tr.find(q => q.bank > 0.1); ok(ft(o.h) > 500, 'keine Kurve unter 500 ft'); ok(Math.max(...R.tr.map(q => q.bank)) <= 15.001, 'höchstens 15°'); ok(o.t > ev(R, 'cut').t + 6, 'Kurve nicht mit der Schubreduktion'); near(X(R, 12000).v * N.KT * X(R, 12000).v * N.KT / (N.G * N.NPR.R), Math.tan(15 * N.DEG), 0.1, 'Radius passt zu 15°'); }
ok(!N.verdict(600, 2000).ok && N.verdict(800, 3000).b === 'NADP 1 type' && N.verdict(1000, 1500).b === 'NADP 2 type', 'Urteil über eigene Höhen');
// Anflug
const A = N.approach({ prof: 'cdo' }), B = N.approach({ prof: 'step' }), E = N.approach({ prof: 'cdo', cfg: 'early' });
{ const d = pk(B, 'hoch') - pk(A, 'hoch'); ok(d >= 1 && d <= 5, 'CDO 1 bis 5 dB leiser in Hochfeld: ' + d.toFixed(1)); near(pk(B, 'erl'), pk(A, 'erl'), 0.1, 'im Endteil gleich'); }
{ const L = B.tr.filter(o => o.gam === 0 && o.x < -1000 && Math.abs(ft(o.h) - 4000) < 1), len = (L[L.length - 1].x - L[0].x) / N.NM; near(len, 5.6, 0.15, 'Horizontalstück'); const m = B.tr.find(o => o.x > -15 * N.NM), a = A.tr.find(o => o.x > -15 * N.NM); ok(m.T > 2.5 * a.T, 'Horizontalflug braucht mehr Schub'); }
ok(pk(E, 'riet') > pk(A, 'riet') + 5, 'früh ausgefahren lauter in Rietdorf'); near(ft(ev(A, 'gear').h), 2000, 60, 'Fahrwerk bei etwa 2000 ft');
ok(A.tr.filter(o => o.x > -4.89 * N.NM).every(o => o.conf > 4.98 && o.gear > 0.99), 'Landekonfiguration ab 5 NM'); near(A.tr.find(o => o.x >= -2000).h, 120, 2, 'Bezugspunkt Anflug 120 m');
ok(A.tr.every((o, i) => !i || o.h <= A.tr[i - 1].h + 1e-6), 'CDO steigt nie');
console.log(`${n - bad} von ${n} Prüfungen gut`); process.exit(bad ? 1 : 0);
