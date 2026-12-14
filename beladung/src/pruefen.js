// Prüft den Rechenkern ohne Browser: MAC, Massen, Momente, Grenzen, Index, Wägung und die Zahlen in den Fragen der Lektionen.
// Aufruf: node beladung/src/pruefen.js
const R = require('./js/05-rechnen.js');
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } };
const near = (a, b, e, t) => ok(Math.abs(a - b) <= e, t + ': ' + a + ' statt ' + b);

near(R.LEMAC, 16.98, 0.01, 'LEMAC');
near(R.pct(17.90), 25.1, 0.1, '% MAC von 17.90 m');
near(R.armOf(R.pct(18.3)), 18.3, 1e-9, '% MAC hin und zurück');
near(R.DOM.m, 36000, 0, 'DOM');
near(R.pct(R.DOM.x), 16.0, 0.2, 'DOM in % MAC');
near(R.DOI, 52.5, 0.2, 'DOI');
// Treibstoff: füllt von der Wurzel, Hebelarm wandert nach hinten, voll bis zur Spitze des Tanks
ok(R.fuelAt(1000).s < R.fuelAt(8000).s && R.fuelAt(13690).s > 15, 'Tank füllt nach aussen');
ok(R.fuelAt(1000).x < R.fuelAt(13000).x, 'Treibstoff-Hebelarm wandert nach hinten');
// Typische Beladung: alles in den Grenzen, Schwerpunkt wandert beim Verbrennen nach hinten
const typ = { pax: [26, 30, 30, 26], pm: 84, h1: 700, h2: 900, tof: 6500, trip: 4200 }, o = R.solve(typ, 0);
ok(o.zfm.st === 'ok' && o.tom.st === 'ok' && o.lm.st === 'ok', 'typische Beladung in den Grenzen');
ok(o.tom.p < o.lm.p && o.lm.p < o.zfm.p, 'Verbrennen schiebt den Schwerpunkt nach hinten');
near(o.tom.m, R.DOM.m + 112 * 84 + 1600 + 6500, 0, 'TOM');
near(o.now.x, o.tom.x, 1e-9, 'im Flug bei 0 kg verbrannt = TOM');
// Lektion «allowed take-off mass»: 61,500 kg, MLM begrenzt
const heavy = R.solve({ pax: [32, 32, 32, 32], pm: 84, h1: 2375, h2: 2555, tof: 10000, trip: 7500 });
near(heavy.allowed, 61500, 0, 'zulässige TOM'); ok(heavy.by === 'MLM', 'MLM begrenzt'); ok(heavy.under < 0 && heavy.tom.st === 'mass', 'zu schwer');
// Bugschwer und hecklastig
ok(R.solve({ pax: [32, 30, 20, 10], pm: 84, h1: 1400, h2: 300, tof: 6000, trip: 3500 }).tom.st === 'fwd', 'bugschwer');
const tail = R.solve({ pax: [12, 26, 32, 30], pm: 84, h1: 500, h2: 1500, tof: 6000, trip: 3500 });
ok(tail.zfm.st === 'aft' && tail.tom.st === 'ok' && tail.lm.st === 'aft', 'hecklastig: ZFM und LM hinten draussen, TOM drin');
// Fragen der Lektionen
near((40000 * 18 + 2000 * 28) / 42000, 18.48, 0.005, 'Moment und Arm');
near((50000 * 18 + 1000 * 28) / 51000, 18.20, 0.005, 'Zuladen');
near(60000 * 0.30 / 18.65, 965, 0.5, 'Umladen');
near(R.HOLDS[1].x - R.HOLDS[0].x, 18.65, 1e-9, 'Abstand der Frachträume');
near((6000 * 4.5 + 29000 * 20) / 35000, 17.34, 0.005, 'Wägung (Frage)');
near(120 * 84 + 120 * 13, 11640, 0, 'Standardmassen');
near((27.5 - 17.5) * 2000 / 1000, 20, 1e-9, 'Index');
// Wägung des Modells ergibt die Leermasse und ihren Schwerpunkt
const w = R.weigh(R.BEM.m, R.BEM.x);
near(w.nose + 2 * w.main, R.BEM.m, 1e-6, 'Waagen: Summe');
near((w.nose * R.ARM.nose + 2 * w.main * R.ARM.main) / R.BEM.m, R.BEM.x, 1e-9, 'Waagen: Schwerpunkt');
// Index und % MAC passen zusammen
near(R.idxToPct(R.pctToIdx(23.4, 51234), 51234), 23.4, 1e-9, 'Index ↔ % MAC');
// Trimmung: vorderer Schwerpunkt braucht mehr Trimmung nach oben
ok(R.trim(10) > R.trim(30), 'Trimmung');
console.log(n - bad, 'von', n, 'Prüfungen bestanden');
process.exit(bad ? 1 : 0);
