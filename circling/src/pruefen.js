// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Kategorien und Radien nach Doc 8168, Umriss des Schutzbereichs, OCA und
// Minima, alle Flüge (Circling mit vielen Winden, Durchstarten, Visual Approach, Platzrunde) auf Lage, Höhe und Sprünge, Fragen.
// Aufruf: node circling/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d;
// Kategorien: gerechneter Radius = Tabellenwert
for (const k of R.CATK) check('Radius ' + k, near(R.catR(k), R.CAT_R[k], 0.03), R.catR(k));
check('TAS + Wind', [131, 168, 215, 242].every((v, i) => near(R.catTas(R.CATK[i]), v, 1)));
check('Geschwindigkeiten', R.CATK.map(k => R.CATS[k].ias).join() === '100,135,180,205');
check('MOC', R.CATK.map(k => R.CATS[k].moc).join() === '295,295,394,394');
check('EASA-Tabelle', R.CATK.map(k => R.CATS[k].mdh + '/' + R.CATS[k].visE).join() === '400/1500,500/1600,600/2400,700/3600');
for (const k of R.CATK) for (const h of [true, false]) for (const p of R.areaOutline(k, h)) { check('Umriss ' + k, near(R.areaMargin(p.x, p.z, k), 0, 1e-9)); if (h) check('nur Norden', p.z <= 1e-9); }
// Hindernisse und Minima
R.OBST.forEach((o, i) => { const k = R.CATK[i]; check(o.id + ' im Ring', R.areaMargin(o.x, o.z, k) > 0 && (i === 0 || R.areaMargin(o.x, o.z, R.CATK[i - 1]) < 0)); check(o.id + ' massgebend', R.topObst(k) === o); });
check('OCA', R.CATK.map(k => R.oca(k, true)).join() === '1860,1990,2280,2510', R.CATK.map(k => R.oca(k, true)));
for (const k of R.CATK) { check('MOC eingehalten ' + k, R.mda(k, true) - R.topObst(k).ft >= R.CATS[k].moc); check('Süden hebt die MDA ' + k, R.mda(k, false) > R.mda(k, true)); check('MDH ≥ Tabelle ' + k, R.mdh(k, true) >= R.CATS[k].mdh); }
check('VPT', R.VPT_MDA === 2090);
// stetig: keine Sprünge in Lage, Höhe, Kurs
function smooth(n, F) {
  let j = 0, h = 0, t = 0; for (let i = 1; i < F.X.length; i++) { j = Math.max(j, Math.hypot(F.X[i] - F.X[i - 1], F.Z[i] - F.Z[i - 1])); h = Math.max(h, Math.abs(F.FT[i] - F.FT[i - 1])); t = Math.max(t, Math.abs(R.w180(F.HDG[i] - F.HDG[i - 1]))); }
  check(n + ' Lage stetig', j < 0.04, j); check(n + ' Höhe stetig', h < 25, h); check(n + ' Kurs stetig', t < 4, t); check(n + ' nicht unter der Piste', Math.min(...F.FT) >= R.THR_FT - 0.01);
}
const L = R.mda('C', true);
for (let wd = 0; wd < 360; wd += 30) for (const ws of [0, 10, 20, 25]) {
  const F = R.flyCircling({ wd, ws }), n = 'Circling ' + wd + '/' + ws; smooth(n, F);
  check(n + ' landet', !F.isGa && F.PH[F.PH.length - 1] === 'land', F.PH[F.PH.length - 1]); check(n + ' kein Überschiessen', F.overshoot < 0.45, F.overshoot);
  F.PH.forEach((p, i) => { if (['break', 'dw', 'time'].includes(p) && F.FT[i] < L - 0.5) check(n + ' unter der MDA', false, p); if (p === 'break' || p === 'dw' || p === 'time' || p === 'base') { if (R.areaMargin(F.X[i], F.Z[i], 'C') < 0) check(n + ' verlässt den Bereich', false, p); if (F.IAS[i] > 180) check(n + ' zu schnell', false, F.IAS[i]); } });
}
{ const F = R.flyCircling({ wd: 20, ws: 25, corr: false }); smooth('ohne Korrektur', F); check('ohne Korrektur: überschiesst und startet durch', F.auto && F.isGa); }
{ const F = R.flyCircling({ fast: true, ias: 195, bank: 18, brk: 30, tAb: 32 }); smooth('zu schnell', F); let m = 9; F.X.forEach((x, i) => { if (F.PH[i] === 'base') m = Math.min(m, R.areaMargin(x, F.Z[i], 'C')); }); check('zu schnell: verlässt Bereich C', m < 0, m); }
for (const ga of ['dw', 'base']) for (const [wd, ws] of [[90, 15], [0, 0], [180, 20], [360, 20]]) {
  const F = R.flyCircling({ wd, ws, ga }), n = 'Durchstarten ' + ga + ' ' + wd + '/' + ws, i0 = F.T.findIndex(t => t >= F.gaT); smooth(n, F);
  check(n + ' endet bei NORMA', R.dist({ x: F.X[F.X.length - 1], z: F.Z[F.Z.length - 1] }, R.NORMA) < 1); let sink = 0, near0 = 9, out = 9;
  for (let i = i0 + 1; i < F.X.length; i++) { sink = Math.max(sink, F.FT[i - 1] - F.FT[i]); near0 = Math.min(near0, R.rwyDist(F.X[i], F.Z[i])); if (F.PH[i] === 'ga') out = Math.min(out, R.areaMargin(F.X[i], F.Z[i], 'C')); }
  check(n + ' sinkt nie', sink < 1e-6, sink); check(n + ' über den Platz', near0 < 0.6, near0); check(n + ' bleibt im Bereich C', out > 0, out);
  const d = F.HDG.slice(i0, i0 + 60).reduce((s, h, i, a) => s + (i ? R.w180(h - a[i - 1]) : 0), 0); check(n + ' dreht links zur Piste', d < -10, d);
}
{ const F = R.flyCircling({ ga: { t: 40 } }); smooth('Durchstarten im Anflug', F); }
for (const v of [2.4, 3.7, 5]) smooth('Sicht ' + v, R.flyCircling({ vis: v }));
smooth('VPT', R.flyCircling({ ws: 0, level: R.VPT_MDA }));
for (const hot of [false, true]) for (const [wd, ws] of [[270, 8], [180, 25], [0, 25], [90, 10]]) { const F = R.flyVisual({ hot, wd, ws }); smooth('Visual ' + hot + wd, F); check('Visual Ende', hot ? F.isGa : F.PH[F.PH.length - 1] === 'land'); }
for (const [wd, ws] of [[90, 8], [180, 15], [0, 15], [270, 10], [90, 25]]) { const F = R.flyCircuit({ wd, ws }), n = 'Platzrunde ' + wd + '/' + ws; smooth(n, F); check(n + ' 1,000 ft', near(Math.max(...F.FT), R.CIRC_FT, 1)); check(n + ' landet', F.PH[F.PH.length - 1] === 'land' && Math.abs(F.Z[F.Z.length - 1]) < 0.03, F.Z[F.Z.length - 1]); check(n + ' Linkskurven', F.X.every((x, i) => F.Z[i] < 0.35)); }
check('Zeit querab', near(R.abeamTime(800, 0), 24, 1e-9) && R.abeamTime(800, 10) < 24);
check('Visual kürzer als ILS', R.flyVisual({}).DTG[0] / R.NMK + 8 < R.ilsRoute().nm);
// Fragen
const seen = new Set(); for (const q of R.QBANK) { check('vier Antworten', q[2].length === 4 && new Set(q[2]).size === 4, q[1]); check('Frage einmalig', !seen.has(q[1]), q[1]); seen.add(q[1]); check('Begründung', q[3].length > 10); }
{ const rn = R.rng(5); for (let i = 0; i < 300; i++) { const q = R.makeQuestion(rn), s = R.QBANK.find(x => x[1] === q.q); check('richtige Antwort', q.a[q.c] === s[2][0]); } }
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
