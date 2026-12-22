// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Regeln und Grenzwerte, alle Betriebsarten auf stetige Wege, Staffelung bis beide
// ausgerichtet sind, Abstand über Eck bei jedem Pistenabstand, Break-out (Winkel, Höhe, kein Eindringen), Starts, Übungsfragen.
// Aufruf: node parallelpisten/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
check('Mindestabstände', [R.SP.ind, R.SP.dep, R.SP.to, R.SP.seg].join() === '1035,915,760,760'); check('NTZ', R.NTZ_W === 610 && R.innerNoz(1310) === 350);
check('Über Eck', [914, 915, 1097, 1098, 2529, 2530].map(R.diagMin).join() === ',1,1,1.5,1.5,2');
check('Versatz', [0, 150, 300, 600, -300, -450, 3000].map(R.segNeed).join() === '760,730,700,640,820,850,300', [0, 150, 300, 600, -300, -450, 3000].map(R.segNeed));
check('Überwachung', R.surv(1034) === null && R.surv(1035).acc === 0.06 && R.surv(1309).upd === 2.5 && R.surv(1310).upd === 5);
const J = (o) => JSON.stringify(o);
function smooth(n, F) {
  for (const a of F.AC) for (let i = 1; i < a.S.length; i++) { const p = a.S[i - 1], q = a.S[i]; check(n + ' Zahl', q.slice(0, 7).every(Number.isFinite), a.id + i); check(n + ' Lage', Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.055, a.id + ' ' + i); check(n + ' Höhe', Math.abs(p[2] - q[2]) < 25, a.id + ' ' + i + ' ' + (q[2] - p[2])); check(n + ' Kurs', Math.abs(R.w180(p[3] - q[3])) < 4.2, a.id + ' ' + i + ' ' + (q[3] - p[3])); check(n + ' Querlage', Math.abs(q[4]) <= 27.5); check(n + ' über Boden', q[2] >= R.THR_FT - 0.01); }
}
const Z = a => a.S.map(s => s[1] - a.thr.z);
for (const sp of [1035, 1200, 1310, 1525, 2000]) {
  for (const o of [{}, { over: true }, { gaBoth: true }]) {
    const F = R.fly('ind', { sp, ...o }), n = 'ind ' + sp + J(o); smooth(n, F); const [A, B] = F.AC;
    A.S.forEach((p, i) => { const q = B.S[i], h = Math.hypot(p[0] - q[0], p[1] - q[1]) / R.NMK, v = Math.abs(p[2] - q[2]); if (!(p[9] && q[9])) check(n + ' 1,000 ft oder 3 NM', v >= 990 || h >= 3, i * R.DT + ' ' + v + ' ' + h); });
    check(n + ' ausgerichtet vor Verlust der Höhe', F.P.est < F.P.gs, J(F.P)); if (!o.over) check(n + ' 2 NM waagrecht', R.at(B, F.P.est).nm - R.at(B, F.P.gs).nm >= 2 && R.at(A, F.P.est).nm - R.at(A, F.P.gsA).nm >= 2);
    if (!o.over && !o.gaBoth) for (const a of F.AC) check(n + ' nie in der NTZ', a.S.every(s => s[0] > a.thr.x + 14 * R.NMK || Math.abs(s[1] - a.thr.z) < R.innerNoz(sp) / 1000), a.id);
    if (!o.over && !o.gaBoth) check(n + ' beide gelandet', F.AC.every(a => a.S.some(s => s[7] === 'land')));
  }
  for (const dev of [10, 20, 30]) { let last = 1e9; for (const react of [4, 8, 16]) for (const devNm of [3.4, 5, 7, 8.4]) {
    const F = R.fly('ind', { sp, dev, react, devNm }), n = 'dev ' + J([sp, dev, react, devNm]); smooth(n, F); const A = F.AC[0], b = R.at(A, F.P.brk);
    check(n + ' Ablauf', F.P.adv < F.P.ntz && Math.abs(F.P.brk - F.P.ntz - react) <= 0.5, J(F.P)); check(n + ' keine Kurve unter 400 ft', A.S.every((s, i) => i * R.DT < F.P.brk || s[2] >= R.THR_FT + 399 || 270 - s[3] < 1), b.ft); check(n + ' ≤ 45°', A.S.every((s, i) => i * R.DT < F.P.brk || 270 - s[3] < 47)); check(n + ' Abstand', F.cpa.d > 150, F.cpa.d);
    if (devNm === 7) { check(n + ' später ist näher', F.cpa.d < last); last = F.cpa.d; } } }
  const W = R.fly('ind', { sp, wob: true }); smooth('wob', W); check('Schwanken bleibt in der NOZ ' + sp, Math.max(...Z(W.AC[1]).slice(200)) < R.innerNoz(sp) / 1000, Math.max(...Z(W.AC[1]).slice(200)));
}
for (let sp = 915; sp <= 2700; sp += 85) for (const stg of [-600, -300, 0, 300, 600]) {
  const F = R.fly('dep', { sp, stg }), n = 'dep ' + sp + ' ' + stg; smooth(n, F); check(n + ' über Eck', F.minDiag >= R.diagMin(sp), F.minDiag); if (!stg) check(n + ' nicht viel zu weit', F.minDiag < R.diagMin(sp) + 0.45, F.minDiag);
  F.AC[0].S.forEach((p, i) => { for (const [a, b] of [[0, 2], [1, 3]]) { const u = R.at(F.AC[a], i * R.DT), v = R.at(F.AC[b], i * R.DT); if (R.inAir(u) && R.inAir(v)) check(n + ' 3 NM', R.sepOf(u, v).h >= 2.995, R.sepOf(u, v).h); } });
  if (!stg) check(n + ' zu eng wird erkannt', R.fly('dep', { sp, gap: 0.7 }).minDiag < R.diagMin(sp));
}
for (const sp of [760, 1000, 1500]) {
  for (const div of [0, 10, 15, 30]) { const F = R.fly('to', { sp, div }); smooth('to', F); const e = F.AC.map(a => a.S[a.S.length - 1]); check('Winkel ' + div, Math.abs(R.w180(e[1][3] - e[0][3]) - div) < 0.6, e[1][3] - e[0][3]); check('beide in der Luft', e.every(s => s[2] > R.THR_FT + 1000)); }
  for (const ga of [false, true]) { const F = R.fly('seg', { sp, ga }); smooth('seg', F); check('30° beim Start', Math.abs(F.AC[0].S === undefined ? 0 : 1) === 1 && Math.abs(R.at(F.AC[1], F.end).trk - 240) < 0.6); check('Landung oder Durchstarten', F.AC[0].S.some(s => s[7] === (ga ? 'ga' : 'land'))); }
  for (const mixed of [false, true]) { const F = R.fly('mix', { sp, mixed }); smooth('mix', F);
    // je Piste: beim Start keine Landung auf derselben Piste und der nächste Anflug noch vor der Schwelle
    for (const a of F.AC.filter(q => q.S.some(s => s[7] === 'roll'))) a.S.forEach((s, i) => { if (s[7] !== 'roll') return; for (const b of F.AC) if (b !== a && b.rwy === a.rwy) { const u = R.at(b, i * R.DT); check('mix Piste frei', !u.on || u.nm > 0.5 || u.ph === 'climb', a.id + b.id + ' ' + u.nm + u.ph); } }); }
}
check('Fragen', R.QBANK.length >= 28 && R.QBANK.every(q => q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4));
{ const r = R.rng(5); let l = null; for (let i = 0; i < 400; i++) { const q = R.makeQuestion(r, null, l), b = R.QBANK.find(x => x[1] === q.q); check('richtige Antwort', q.a[q.c] === b[2][0]); check('keine Wiederholung', q.q !== l); l = q.q; } }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
