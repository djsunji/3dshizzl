// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Druckhöhe, QFE/QNH, Übergangsfläche, Fehler über den Alpen.
// Aufruf: node hoehenmesser/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;

// Druckhöhe nach ISA
check('1013.25 hPa = 0 ft', near(R.paOf(1013.25), 0, 1e-6));
check('500 hPa ≈ 18,289 ft', near(R.paOf(500), 18289, 15), R.paOf(500));
check('1 hPa ≈ 27 ft am Boden', near(R.ftPerHpa(1013), 27.3, 0.3), R.ftPerHpa(1013));
check('pOf kehrt paOf um', near(R.pOf(R.paOf(980)), 980, 1e-6));
// QFE, QNH, Standard
check('QFE Zürich bei QNH 1013 ≈ 962', near(R.qfeOf(1013, 1416), 962, 1.5), R.qfeOf(1013, 1416));
check('QFE liest 0 am Platz', near(R.indOf(R.paOf(1013) + 1416, R.qfeOf(1013, 1416)), 0, 1e-6));
check('QNH liest die Platzhöhe', near(R.indOf(R.paOf(1013) + 1416, 1013), 1416, 1e-6));
check('QNH 1030, 8,000 ft → FL075', near(R.indOf(8000 + R.paOf(1030), 1013.25), 7540, 15), R.indOf(8000 + R.paOf(1030), 1013.25));
check('höhere Einstellung zeigt mehr', R.indOf(5000, 1023) > R.indOf(5000, 1013));
// Übergang
check('Zürich QNH 1013 → FL80', R.transLevel(1013, 7000) === 80);
check('tiefes QNH hebt die Übergangsfläche', R.transLevel(965, 7000) > R.transLevel(1013, 7000));
check('Schicht nie dünner als 950 ft', [960, 980, 1000, 1013, 1030, 1050].every(q => R.altOfFL(R.transLevel(q, 7000), q) - 7000 >= 950));
check('FL80 sinkt mit dem QNH', R.altOfFL(80, 990) < R.altOfFL(80, 1013));
// Temperatur: 4 % je 10 °C
check('10,000 ft bei ISA −10 → 9,600 ft', near(R.trueOf(10000, -10, 0), 9600, 1e-6));
check('Kältekorrektur 12,000 ft, Platz 1,000 ft, ISA −20 → 880 ft', near(R.coldCorr(12000, -20, 1000), 880, 1e-6));
check('keine Korrektur bei Wärme', R.coldCorr(12000, 10, 0) === 0);
// Flug über die Alpen
const isa = R.errFlight({ qN: 1013, qS: 1013, dev: 0, lvl: 15000, set: 'std' });
check('Standardtag: wahr = angezeigt', isa.pts.every(a => near(a.tru, 15000, 15)));
check('Standardtag: frei über dem Gelände', isa.hit == null && isa.minClr > 1000, isa.minClr);
const low = R.errFlight({ qN: 1030, qS: 990, dev: 0, lvl: 15000, set: 'qzh' }), e = low.pts[low.pts.length - 1];
check('Hoch nach Tief: ~1,100 ft tiefer', near(15000 - e.tru, 40 * 27.5, 120), 15000 - e.tru);
const loc = R.errFlight({ qN: 1030, qS: 990, dev: 0, lvl: 15000, set: 'loc' });
check('lokales QNH: kein Druckfehler', loc.pts.every(a => near(a.tru, 15000, 1)));
const cold = R.errFlight({ qN: 1030, qS: 990, dev: -20, lvl: 15000, set: 'std' });
check('tief und kalt: ins Gelände', cold.hit != null, cold.minClr);
const warm = R.errFlight({ qN: 1000, qS: 1030, dev: 15, lvl: 15000, set: 'qzh' });
check('warm und hoch: höher als angezeigt', warm.pts[warm.pts.length - 1].tru > 15000);
console.log(ok + ' in Ordnung, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
