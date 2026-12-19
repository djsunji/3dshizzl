// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Wegpunkte, Bahnen beider Verfahren, Fly-by und Fly-over, RF-Bögen,
// Kurvenradius und Querneigung, Höhenprofil, RNP je Leg, Kälte und Baro-VNAV, Minima, Navigationsspezifikationen und Fragen.
// Aufruf: node pbn/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d, nearA = (a, b, d) => Math.abs(R.w180(a - b)) <= d;
const F = R.FIX;

// Wegpunkte: Endanflug 060 von der Schwelle hinaus, FAF auf dem 3°-Pfad bei 3,200 ft, IF 10 NM, T-Anordnung 5 NM seitlich
check('FAF auf 060', nearA(R.brgT(R.THR, F.ENZIA), 60, 1e-9));
check('FAF auf dem Pfad', near(R.glideFt(R.dist(R.THR, F.ENZIA)), 3200, 1e-6));
check('IF 10 NM', near(R.dist(R.THR, F.OBRAL) / R.NMK, 10, 1e-9));
check('IAF KUNDO 5 NM, 90° zum Endanflug', near(R.dist(F.OBRAL, F.KUNDO) / R.NMK, 5, 1e-9) && nearA(R.brgT(F.KUNDO, F.OBRAL), 150, 1e-9));
check('IAF LIRAS gegenüber', nearA(R.brgT(F.LIRAS, F.OBRAL), 330, 1e-9));
check('MIKAL 4 NM hinter der Schwelle auf 240', near(R.dist(R.THR, F.MIKAL) / R.NMK, 4, 1e-9) && nearA(R.brgT(R.THR, F.MIKAL), 240, 1e-9));
// RNP Y: RF-Bögen tangential, Radien, JORIN 1.5 NM auf dem Endanflug
check('JORIN 1.5 NM', near(R.dist(R.THR, F.JORIN) / R.NMK, 1.5, 1e-9) && nearA(R.brgT(R.THR, F.JORIN), 60, 1e-9));
check('RF2 Radius an beiden Enden', near(R.dist(F.ARC2, F.TAVEL), R.AR.R2, 1e-9) && near(R.dist(F.ARC2, F.JORIN), R.AR.R2, 1e-9));
check('RF1 Radius an beiden Enden', near(R.dist(F.ARC1, F.SOLMA), R.AR.R1, 1e-9) && near(R.dist(F.ARC1, F.KIRBO), R.AR.R1, 1e-9));
check('RF2 Mitte rechts der Bahn bei JORIN', nearA(R.brgT(F.JORIN, F.ARC2), 330, 1e-6));
check('TF KIRBO→TAVEL auf 120', nearA(R.brgT(F.KIRBO, F.TAVEL), 120, 1e-6));
check('WILDA 8 km nördlich SOLMA', near(F.SOLMA.z - F.WILDA.z, 8, 1e-9) && near(F.SOLMA.x, F.WILDA.x, 1e-9));

// Bahnen bauen
const pz = R.buildPath('z', {}), py = R.buildPath('y', {});
for (const [n, p] of [['z', pz], ['y', py]]) {
  check(n + ': Länge', p.len > 30 && p.len < 50, p.len);
  check(n + ': Schwelle getroffen', near(p.X[p.iThr], 0, 0.03) && near(p.Z[p.iThr], 0, 0.03), [p.X[p.iThr], p.Z[p.iThr]]);
  let jump = 0, turn = 0; for (let i = 1; i < p.X.length; i++) { jump = Math.max(jump, Math.hypot(p.X[i] - p.X[i - 1], p.Z[i] - p.Z[i - 1])); }
  for (let i = 2; i < p.X.length; i++) turn = Math.max(turn, Math.abs(R.w180(p.TRK[i] - p.TRK[i - 1])));
  check(n + ': keine Sprünge', jump < 0.08, jump);
  check(n + ': keine Kursknicke', turn < 8, turn);
  check(n + ': s wächst', p.S.every((s, i) => !i || s >= p.S[i - 1]));
  // Höhe: auf dem 3°-Pfad ab dem FAF, nie unter der Schwelle, nicht steigend im Anflug
  let up = 0; for (let s = 0; s < p.sThr; s += 0.2) up = Math.max(up, R.altAt(p, s + 0.2) - R.altAt(p, s));
  check(n + ': Anflug steigt nie', up <= 1e-6, up);
  check(n + ': 3° ab FAF', near(R.altAt(p, p.sThr - 3), R.glideFt(3), 1), R.altAt(p, p.sThr - 3));
  check(n + ': Schwelle 1,550 ft', near(R.altAt(p, p.sThr), 1550, 1));
  check(n + ': Fehlanflug steigt', R.altAt(p, p.len) > 5000 && R.altAt(p, p.len) <= R.MA_FT && R.altAt(p, p.sThr + 3) > 2000, R.altAt(p, p.len));
  // RNP: Endanflug 0.3, Fehlanflug 1
  check(n + ': RNP Endanflug 0.3', near(R.rnpAt(p, p.sThr - 1, 0.3), 0.3, 1e-9));
  check(n + ': RNP Fehlanflug 1', near(R.rnpAt(p, p.sThr + 5, 0.3), 1, 1e-9));
  check(n + ': RNP Anfang 1', near(R.rnpAt(p, 0.5, 0.3), 1, 1e-9));
}
check('RNP Z: FAF = ENZIA', pz.fafId === 'ENZIA' && near(pz.sThr - pz.sFaf, R.dist(R.THR, F.ENZIA), 0.03));
check('RNP Y: FAP = SOLMA', py.fafId === 'SOLMA');
check('RNP Y: FAP-Höhe auf dem Pfad', near(R.altAt(py, py.sFaf), R.glideFt(py.sThr - py.sFaf), 1));
check('RNP Y: Endanflug kürzer als RNP Z ab IAF', py.sThr < pz.sThr);
// RF-Bögen: Krümmung = 1/R, Seite stimmt (RF1 links, RF2 rechts)
{ const k1 = py.K.filter((k, i) => py.KIND[i] === 'RF' && k < 0), k2 = py.K.filter((k, i) => py.KIND[i] === 'RF' && k > 0);
  check('RF1 links mit 1/R1', k1.length > 10 && k1.every(k => near(k, -1 / R.AR.R1, 1e-9)), k1[0]);
  check('RF2 rechts mit 1/R2', k2.length > 10 && k2.every(k => near(k, 1 / R.AR.R2, 1e-9)), k2[0]);
  let d = 0; py.X.forEach((x, i) => { if (py.KIND[i] === 'RF' && py.K[i] > 0) d = Math.max(d, Math.abs(Math.hypot(x - F.ARC2.x, py.Z[i] - F.ARC2.z) - R.AR.R2)); });
  check('RF2 Punkte auf dem Kreis', d < 1e-6, d); }
// Fly-by bei OBRAL: Bahn schneidet innen, geht nicht über den Wegpunkt; Fly-over geht darüber und schiesst über
{ const off = p => { let m = 1e9; p.X.forEach((x, i) => { m = Math.min(m, Math.hypot(x - F.OBRAL.x, p.Z[i] - F.OBRAL.z)); }); return m; };
  const fo = R.buildPath('z', { flyover: { OBRAL: true } });
  const r = R.turnR(180), Y = R.turnAnticip(r, 90);
  check('Fly-by: Abstand zum Punkt = R(√2 − 1)', near(off(pz), r * (Math.SQRT2 - 1), 0.05), [off(pz), r * (Math.SQRT2 - 1)]);
  check('Fly-by: Kurvenbeginn Y = R tan 45°', near(Y, r, 1e-9));
  check('Fly-over: über den Punkt', off(fo) < 0.02, off(fo));
  check('Fly-over: Bahn länger', fo.len > pz.len + 0.3, [fo.len, pz.len]);
  let maxR = -1e9; fo.X.forEach((x, i) => { if (fo.S[i] > fo.fixS.OBRAL.s && fo.S[i] < fo.sThr) { const n = R.dirT(330); maxR = Math.max(maxR, (x - F.OBRAL.x) * -n.x + (fo.Z[i] - F.OBRAL.z) * -n.z); } });
  check('Fly-over: schiesst über den Endanflug hinaus', maxR > 0.3, maxR);
  let fin = true; for (let s = fo.sThr - 8; s < fo.sThr; s += 0.2) { const q = R.sampleAt(fo, s); if (Math.abs(q.x * 0.5 + q.z * 0.866) > 0.02) fin = false; }
  check('Fly-over: danach auf dem Endanflug', fin); }
// RF als Fly-by: bei 140 kt innen, bei 230 kt weit aussen; RF dazwischen fest
{ const off2 = p => { let m = 0; for (let s = p.fixS.TAVEL.s - 1; s < p.sThr; s += 0.05) { const q = R.sampleAt(p, s), d = R.AR.R2 - Math.hypot(q.x - F.ARC2.x, q.z - F.ARC2.z); m = Math.max(m, Math.abs(d)); } return m; };
  const slow = R.buildPath('y', { rfAsFlyBy: true, gs: 140 }), fast = R.buildPath('y', { rfAsFlyBy: true, gs: 230 });
  check('Fly-by langsam weicht ab', off2(slow) > 0.2, off2(slow));
  check('Fly-by schnell weicht stärker ab', off2(fast) > off2(slow) + 0.5, [off2(fast), off2(slow)]);
  check('Fly-by schnell: Schwelle trotzdem gefunden', fast.sThr > 10); }
// Fehlanflug: CF 240 bis MIKAL, DF SEPAS mit Linkskurve, Ende bei SEPAS
for (const [n, p] of [['z', pz], ['y', py]]) {
  const e = R.sampleAt(p, p.len); check(n + ': endet bei SEPAS', near(e.x, F.SEPAS.x, 0.02) && near(e.z, F.SEPAS.z, 0.02), e);
  const q = R.sampleAt(p, p.sThr + 3); check(n + ': CF 240 nach der Schwelle', nearA(q.trk, 240, 0.5) && p.legs[q.leg].t === 'CF', q);
  let left = 0; for (let i = 0; i < p.X.length; i++) if (p.KIND[i] === 'DF' && p.K[i] < -0.05) left++;
  check(n + ': DF dreht links', left > 10, left);
}
// Kurvenradius und Querneigung: tan φ = V² / (g R)
check('R bei 180 kt, 25°', near(R.turnR(180, 25), Math.pow(180 * 0.514444, 2) / (9.80665 * Math.tan(25 * Math.PI / 180)) / 1000, 1e-12));
check('Querneigung zurück', near(R.bankFor(180, R.turnR(180, 25)), 25, 1e-9));
check('RF2 bei 150 kt etwa 15°', near(R.bankFor(150, R.AR.R2), 15.3, 0.5), R.bankFor(150, R.AR.R2));
check('Rückenwind: mehr Querneigung', R.bankFor(190, 2.2) > R.bankFor(150, 2.2) + 7);
// Winddreieck wie im Winddreieck-Modell
{ const w = R.forTrack(240, 150, 240, 20); check('Gegenwind 20 kt', near(w.gs, 130, 1e-9) && nearA(w.hdg, 240, 1e-9)); }
{ const w = R.forTrack(0, 150, 90, 30); check('Wind von rechts: Vorhalt rechts', w.wca > 0 && nearA(w.hdg, Math.asin(0.2) * 180 / Math.PI, 1e-9)); }
// Kälte: Baro-Pfad flacher und tiefer, Wärme steiler; ISA unverändert
check('ISA: Pfad 3°', near(R.truePath(0), 3, 1e-12));
check('ISA −30: flacher', R.truePath(-30) < 2.75 && R.truePath(-30) > 2.6, R.truePath(-30));
check('ISA +25: steiler', R.truePath(25) > 3.2, R.truePath(25));
check('ISA −30 am FAF ~ 200 ft tief', near(R.trueAlt(3200, -30) - 3200, -170, 40), R.trueAlt(3200, -30) - 3200);
check('Schwelle bleibt Schwelle', near(R.trueAlt(R.THR_FT, -40), R.THR_FT, 1e-9));
check('Temperatur am Platz ISA', near(R.isaC(1500), 12.03, 0.01));
// Minima: LPV tiefer als LNAV/VNAV tiefer als LNAV; RNP AR: kleineres RNP → tieferes DA
const M = R.MINIMA;
check('LPV < LNAV/VNAV < LNAV', M.lpv.ft < M.lnavvnav.ft && M.lnavvnav.ft < M.lnav.ft);
check('LPV 200 ft', M.lpv.ft - R.THR_FT === 200);
check('AR: 0.10 < 0.15 < 0.30', M.ar10.ft < M.ar15.ft && M.ar15.ft < M.ar30.ft);
check('AR-Schlüssel', R.arMinKey(0.1) === 'ar10' && R.arMinKey(0.15) === 'ar15' && R.arMinKey(0.3) === 'ar30');
check('LNAV ist MDA, die anderen DA', M.lnav.k === 'MDA' && M.lpv.k === 'DA' && M.lnavvnav.k === 'DA');
// Navigationsspezifikationen: RNAV ohne, RNP mit Überwachung
check('RNAV ohne OBPMA', R.SPECS.filter(s => s.n.startsWith('RNAV')).every(s => !s.mon));
check('RNP mit OBPMA', R.SPECS.filter(s => !s.n.startsWith('RNAV')).every(s => s.mon));
check('TSE als Wurzelsumme', near(R.tseRss(0.03, 0.04, 0), 0.05, 1e-12));
// Fragen: vier verschiedene Antworten, richtige Antwort nach dem Mischen an der gemeldeten Stelle
const rnd = R.rng(5);
for (const q of R.QBANK) check('Frage hat vier Antworten: ' + q[1].slice(0, 30), q[2].length === 4 && new Set(q[2]).size === 4);
for (let i = 0; i < 400; i++) { const q = R.makeQuestion(rnd, null), src = R.QBANK.find(b => b[1] === q.q); check('Mischen ' + i, src && q.a[q.c] === src[2][0]); }
for (const t of ['spec', 'err', 'leg', 'min', 'ar']) check('Thema ' + t, R.QBANK.filter(q => q[0] === t).length >= 4);

console.log(ok + ' in Ordnung, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
