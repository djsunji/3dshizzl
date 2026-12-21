// Prüft den Rechenkern (js/05-rechnen.js). Aufruf: node suche-rettung/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, v) { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : JSON.stringify(v)); } }
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
// Alarmstufen: 30 Minuten nach ETA INCERFA, 5 Minuten nach der erwarteten Landung ALERFA
check('ETA 10:25', R.hhmm(R.T_ETA) === '10:25' && near(R.ROUTE.min, 25, 0.5), R.ROUTE.min);
check('29 min nach ETA noch nichts', R.phaseAt('overdue', 54) === 'none');
check('30 min nach ETA INCERFA', R.phaseAt('overdue', 55) === 'inc');
check('dann ALERFA, dann DETRESFA', R.phaseAt('overdue', 80) === 'ale' && R.phaseAt('overdue', 110) === 'det');
check('5 min nach Landezeit ALERFA', R.phaseAt('landing', 29) === 'none' && R.phaseAt('landing', 30) === 'ale');
check('MAYDAY sofort DETRESFA', R.phaseAt('mayday', 10) === 'det');
check('rauer Motor ALERFA, nach Landung aufgehoben', R.phaseAt('rough', 12) === 'ale' && R.phaseAt('rough', 25) === 'none');
check('7500 ALERFA', R.phaseAt('hijack', 12) === 'ale');
check('Treibstoff aus DETRESFA', R.phaseAt('fuel', 69) === 'inc' && R.phaseAt('fuel', 70) === 'det');
for (const k in R.CASES) { const e = R.CASES[k].ev; check('Zeiten aufsteigend ' + k, e.every((x, i) => !i || x[0] > e[i - 1][0])); check('Stufen bekannt ' + k, e.every(x => R.PHASES[x[1]])); }
// Letzter Kontakt liegt am letzten bekannten Ort des Suchmodells
{ const p = R.planePos('overdue', 60); check('letzter Kontakt = LKP', Math.hypot(p.x - R.LKP.x, p.z - R.LKP.z) < 1.2, [p, R.LKP]); }
// Abdrift
{ const d = R.datumAt(3); check('Datum nach 3 h im Ursprung', near(d.x, 0) && near(d.z, 0), d); check('Abdrift 1.7 bis 1.8 kt nach 079', R.DRIFT_KT > 1.7 && R.DRIFT_KT < 1.8 && near(R.DRIFT_TO, 79, 1), [R.DRIFT_KT, R.DRIFT_TO]); check('Suchradius wächst', R.radiusAt(6) > R.radiusAt(3) && R.radiusAt(3) > R.radiusAt(0)); }
// Expanding Square: 1S 1S 2S 2S 3S 3S, 90° rechts, erster Schlag gegen den Wind
for (const S of [1, 2, 3]) {
  const P = R.patternPts('expand', S), L = R.legLens(P); L.forEach((l, i) => check('Expanding Schlag ' + (i + 1), near(l, (Math.floor(i / 2) + 1) * S, 1e-9), L));
  check('erster Schlag gegen den Wind', near(R.brgT(P[0], P[1]), R.DRIFT.wind.from, 1e-6));
  for (let i = 1; i < P.length - 1; i++) check('90° rechts', near(R.w180(R.brgT(P[i], P[i + 1]) - R.brgT(P[i - 1], P[i])), 90, 1e-6));
}
// Sektorsuche: neun gleiche Schläge, 120° rechts, dreimal zurück zum Datum
{
  const P = R.patternPts('sector', 2), L = R.legLens(P); check('9 Schläge zu 5 NM', L.length === 9 && L.every(l => near(l, 5, 1e-9)), L);
  for (const i of [3, 6, 9]) check('zurück am Datum', Math.hypot(P[i].x, P[i].z) < 1e-9, P[i]);
  for (let i = 1; i < 9; i++) { const t = R.w180(R.brgT(P[i], P[i + 1]) - R.brgT(P[i - 1], P[i])); check('Kurven 120° oder geradeaus durchs Datum', near(t, i % 3 ? 120 : 0, 1e-6), [i, t]); }
}
// Parallel und Creeping: ½ S innerhalb der Ecke, Schläge entlang der langen oder kurzen Seite
for (const S of [1, 2, 3, 4]) for (const t of ['parallel', 'creep']) {
  const P = R.patternPts(t, S), hw = R.BOX.w / 2 * R.NMK, hh = R.BOX.h / 2 * R.NMK; check(t + ' im Rechteck', P.every(p => Math.abs(p.x) <= hw + 1e-9 && Math.abs(p.z) <= hh + 1e-9));
  check(t + ' Beginn ½ S innen', near(hw - Math.abs(P[0].x), S / 2 * R.NMK, 1e-6) && near(hh - Math.abs(P[0].z), S / 2 * R.NMK, 1e-6), P[0]);
  check(t + ' Richtung', t === 'parallel' ? near(P[0].z, P[1].z) : near(P[0].x, P[1].x));
}
// Abdeckung und Sichtung
for (const S of [1, 2, 3, 4]) { const t = R.makeTrack(R.patternPts('parallel', S), 0.9), c = R.coverAt(R.coverTable(t, 2, R.BOX), 1e9); if (S <= 2) check('W ≥ S: fast alles abgedeckt', c > 0.97, [S, c]); else check('W < S: Lücken', c < 0.8, [S, c]); }
for (const k of ['expand', 'sector', 'parallel', 'creep', 'track', 'home']) { const t = R.makeTrack(R.patternPts(k, 2), 0.9); check('Bahn ' + k, t.X.every(isFinite) && t.H.every(isFinite) && t.D.every((d, i) => !i || d >= t.D[i - 1]) && Math.abs(t.len - R.ptsLen(R.patternPts(k, 2))) / t.len < 0.2, t.len); const p = R.trackAt(t, t.len / 3); check('trackAt', Math.abs(p.bank) <= 28 && isFinite(p.x)); }
// Deckungsfaktor: C = 1 gibt 79 % (ideal) und 63 % (normal); zweimal suchen hilft
check('POD ideal', near(R.podIdeal(1), 0.79, 0.005), R.podIdeal(1)); check('POD normal', near(R.podNormal(1), 0.632, 0.001)); check('POD wächst', R.podIdeal(2) > 0.98 && R.podIdeal(0.5) < 0.5); check('zweimal', near(R.podTwice(0.5, 2), 0.75)); check('Suchzeit', near(R.searchHours(240, 2, 120), 1));
// Satelliten
check('Umlaufzeit LEO ~102 min', near(R.periodMin(850), 102, 1), R.periodMin(850)); check('Galileo ~14 h', near(R.periodMin(23222) / 60, 14.08, 0.05)); check('GEO 24 h', near(R.periodMin(35786) / 60, 23.93, 0.05));
check('Anzahl', R.SATS.filter(s => s.sys === 'leo').length === 3 && R.SATS.filter(s => s.sys === 'geo').length === 11 && R.SATS.filter(s => s.sys === 'meo').length === 48);
for (let m = 0; m < 840; m += 20) check('immer ≥ 4 MEO sichtbar', R.SATS.filter(s => s.sys === 'meo' && R.elev(R.BEACON, R.satPos(s, m)) > 5).length >= 4);
check('GEO sichtbar', R.SATS.some(s => s.sys === 'geo' && R.elev(R.BEACON, R.satPos(s, 0)) > 5));
{ let vis = 0; for (let m = 0; m < 1440; m++) if (R.SATS.some(s => s.sys === 'leo' && R.elev(R.BEACON, R.satPos(s, m)) > 5)) vis++; check('LEO nur zeitweise', vis > 60 && vis < 900, vis); }
check('Fussabdruck LEO ~28°', near(R.footprintDeg(850), 28, 0.5), R.footprintDeg(850)); check('VHF 1,000 ft ~39 NM', near(R.losNm(1000), 38.9, 0.1));
// Zeichen und Fragen
check('5 Zeichen Überlebende, 7 Rettung', Object.values(R.SIGNALS).filter(s => s.g === 'sur').length === 5 && Object.values(R.SIGNALS).filter(s => s.g === 'res').length === 7);
{ const r = R.rng(4711); for (const t of R.QTYPES) for (let i = 0; i < 200; i++) { const q = R.makeQuestion(r, t); check('Frage ' + t, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined/.test(q.q + q.a.join() + q.why), q); } }
console.log(ok, 'Prüfungen bestanden', bad ? bad + ' FEHLER' : ''); process.exit(bad ? 1 : 0);
