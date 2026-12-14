// Prüft die Rechnungen in js/05-rechnen.js mit node: node edto/src/test.js
const R = require('./js/05-rechnen.js');
let bad = 0;
const ok = (c, msg) => { if (!c) { bad++; console.log('FEHLER', msg); } else console.log('ok  ', msg); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const all = new Set(R.APS.map(a => a.id));

// Strecke und Grosskreis
ok(near(R.ROUTE.D, 3407, 2), 'Zürich – New York ' + R.ROUTE.D.toFixed(0) + ' NM');
ok(near(R.courseOf(R.AP.LSZH.ll, R.AP.KJFK.ll), 296, 1), 'Anfangskurs ' + R.courseOf(R.AP.LSZH.ll, R.AP.KJFK.ll).toFixed(1) + '°');
// Wind: Gegenwind 60 kt genau von vorn
ok(near(R.gsOf(270, 480, 270, 60).gs, 420, 0.01), 'Grundgeschwindigkeit mit Gegenwind');
ok(near(R.gsOf(270, 480, 0, 60).gs, Math.sqrt(480 * 480 - 3600), 0.01), 'Grundgeschwindigkeit mit Seitenwind');

// EDTO-Bereich
const c120 = R.coverage(all, 120), c60 = R.coverage(all, 60);
ok(c60.thr === 410 && c120.rule === 820, 'Schwelle 410 NM, 120 min = 820 NM');
ok(c120.ok && !c60.ok, '120 min reicht, 60 min nicht');
ok(near(c120.max.d, 794, 3) && c120.max.id === 'BIKF', 'weitester Punkt ' + c120.max.d.toFixed(0) + ' NM von Keflavík');
ok(near(c120.sEntry, 1141, 5) && near(c120.sExit, 2043, 5), 'Einstieg ' + c120.sEntry.toFixed(0) + ', Ausstieg ' + c120.sExit.toFixed(0));
const noK = new Set(all); noK.delete('BIKF');
ok(!R.coverage(noK, 120).ok && R.coverage(noK, 138).ok, 'ohne Keflavík: 120 min zu wenig, 138 min genug');
const noKG = new Set(noK); noKG.delete('CYQX');
ok(!R.coverage(noKG, 138).ok && R.coverage(noKG, 180).ok, 'ohne Keflavík und Gander: 180 min');

// ETP: Windstille halb, Wind ins Gesicht, Formel D × H ÷ (O + H)
const e0 = R.etp('LSZH', 'KJFK', 'normal', 270, 0);
ok(near(e0.s, R.ROUTE.D / 2, 1), 'ETP in Windstille auf halber Strecke');
const e1 = R.etp('LSZH', 'KJFK', 'normal', 270, 60);
ok(e1.s > e0.s, 'Westwind: ETP wandert nach Westen (in den Wind)');
ok(near(R.etpFormula(e1.dA + e1.dB, e1.gsB, e1.gsA), e1.s, 1), 'Formel mit mittleren Grundgeschwindigkeiten gibt dasselbe ETP');
ok(near(e1.tA, e1.tB, 0.001), 'gleiche Zeit zu beiden Seiten');
const e2 = R.etp('LSZH', 'KJFK', 'normal', 90, 60);
ok(e2.s < e0.s, 'Ostwind: ETP wandert nach Osten');
ok(R.etp('LSZH', 'KJFK', 'dep', 270, 60).s > e1.s, 'langsamer nach dem Ereignis: ETP weiter in den Wind');
ok(near(R.etpFormula(1200, 350, 450), 675, 0.01), 'Lehrbuchbeispiel ETP 675 NM');

// PNR
const p0 = R.pnr(58, 5.6, 270, 0), pW = R.pnr(58, 5.6, 270, 60), pE = R.pnr(58, 5.6, 90, 60);
ok(near(p0.tOut, p0.E / 2, 0.01), 'PNR in Windstille bei der halben sicheren Flugzeit');
ok(pW.s < p0.s && pE.s < p0.s, 'jeder Wind bringt den PNR näher');
ok(near(pW.s, pE.s, 3), 'Westwind und Ostwind gleich viel');
ok(near(R.pnrFormula(pW.E, pW.O, pW.H).d, pW.s, 1), 'Formel E × O × H ÷ (O + H)');
ok(near(R.pnrFormula(6, 350, 250).d, 875, 0.01), 'Lehrbuchbeispiel PNR 875 NM');
ok(R.pnr(68, 5.6, 270, 60).s > pW.s, 'mehr Treibstoff: PNR weiter weg');

// Critical fuel
const f = R.edtoFuel(c120, 270, 60, {});
ok(f.pairs.length === 2 && f.extra === 0, 'zwei ETP-Paare, normaler Plan reicht');
ok(f.pairs.every(p => p.worst.f.sc === 'dep'), 'Druckverlust ist der kritische Fall');
const fh = R.edtoFuel(R.coverage(noKG, 180), 270, 60, { ice: 1, apu: 1 });
ok(fh.extra > 0.3, 'ohne Keflavík und Gander, mit Vereisung und APU: Zusatztreibstoff ' + fh.extra.toFixed(1) + ' t');

console.log(bad ? bad + ' Fehler' : 'alles gut');
process.exit(bad ? 1 : 0);
