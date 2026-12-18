// Prüft die Rechnungen in js/05-rechnen.js mit node: node traegheitsnavigation/src/pruefen.js
const R = require('./js/05-rechnen.js');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER:', m); } };
const near = (a, b, t, m) => ok(Math.abs(a - b) <= t, m + ` (${a} statt ${b})`);
near(R.schulerMin(), 84.4, 0.05, 'Schuler-Periode 84,4 min');
near(R.earthRate(0).n, 15.041, 1e-9, 'Erddrehung am Äquator ganz waagrecht');
near(R.earthRate(90).up, 15.041, 1e-9, 'Erddrehung am Pol ganz senkrecht');
for (const lat of [1, 20, 47.46, 60, 75]) { const e = R.earthRate(lat); near(R.latFromRate(e.n, e.up), lat, 1e-9, 'Breite aus der Erddrehung ' + lat); near(Math.hypot(e.n, e.up), 15.041, 1e-9, 'Betrag ' + lat); }
near(R.alignMin(0), 5, 1e-9, 'Ausrichtung am Äquator 5 min');
near(R.alignMin(R.ALIGN_MAX_LAT), 17, 1e-9, 'Ausrichtung an der Grenze 17 min');
near(R.alignMin(47.46), 10, 0.3, 'Ausrichtung in Zürich rund 10 min');
ok(R.alignMin(80) === null && R.alignMin(-85) === null, 'über 78,25° keine Ausrichtung');
for (let l = 0; l < 78; l += 3) ok(R.alignMin(l + 3) > R.alignMin(l), 'Ausrichtzeit wächst mit der Breite ' + l);
{ const s0 = R.alignState(0, 47.46, 7, 64), s1 = R.alignState(10 * 60, 47.46, 7, 64), sm = R.alignState(3 * 60, 47.46, 7, 64);
  ok(s0.ph === 'test' && !s0.done, 'Anfang: Selbsttest'); ok(sm.ph === 'gyro' && sm.tilt < 0.1 && sm.az > 5, 'nach 3 min: waagrecht, Nord noch falsch');
  ok(s1.done && Math.abs(s1.az) < 1e-6 && Math.abs(s1.tilt) < 1e-3 && Math.abs(s1.lat - 47.46) < 1e-6, 'nach 10 min: fertig, Nord und Breite stimmen'); }
ok(R.alignState(200, 85, 7, 64).fail && R.alignState(200, 85, 7, 64).T === null, 'Pol: Fehler');
ok(R.posCheck(47.4, 47.46) && !R.posCheck(53.46, 47.46), 'Positionsprüfung');
near(R.rlgArcsec(), 2.26, 0.01, 'Ringlaserkreisel: 2,26″ je Impuls');
ok(R.rlgOut(0.01, false) === 0 && R.rlgOut(0.01, true) === 0.01 && R.rlgOut(1, false) === 1, 'Mitnahme und Rütteln');
near(R.tiltAccel(0.1) * 600 * 600 / 2, 3081, 1, 'Neigung 0,1° über 10 min: rund 3 km');
near(R.transportRate(460), 7.66, 0.02, 'Transportrate 460 kt');
// Schuler: nur Beschleunigungsfehler → nach jeder Periode zurück auf 0, beschränkt
const P = R.schulerMin() / 60;
for (let k = 1; k <= 5; k++) near(R.irsErr(0, k * P, { g: 0, b: 1 }).r, 0, 1e-9, 'Schuler: Fehler nach ' + k + ' Perioden 0');
{ let mx = 0; for (let t = 0; t < 8; t += 0.01) mx = Math.max(mx, R.irsErr(0, t, { g: 0, b: 1 }).r); ok(mx < 0.5, 'Schuler-Schwingung beschränkt'); }
// Kreiseldrift → wächst; Driftraten der drei IRS zwischen 0,4 und 1,2 NM/h
for (let i = 0; i < 3; i++) { const e = R.irsErr(i, R.ROUTE.hours); const r = e.r / R.ROUTE.hours; ok(r > 0.4 && r < 1.2, 'Driftrate IRS ' + (i + 1) + ' ' + r.toFixed(2)); ok(R.irsErr(i, 6, { g: 1, b: 0 }).r > R.irsErr(i, 3, { g: 1, b: 0 }).r, 'Kreiseldrift wächst ' + i); }
ok(R.mixErr(R.ROUTE.hours).r < Math.min(...[0, 1, 2].map(i => R.irsErr(i, R.ROUTE.hours).r)), 'MIX besser als jedes einzelne IRS');
ok(R.hybErr(4, 1, null).r < 0.02, 'Hybrid mit GNSS: Meter');
ok(R.hybErr(4.9, 1, R.OUTAGE).r < 0.3 * R.mixErr(4.9).r && R.hybErr(4.9, 1, R.OUTAGE).r > 0.02, 'Hybrid im Ausfall: wächst, aber viel weniger');
ok(R.hybErr(6, 1, R.OUTAGE).r < 0.02, 'Hybrid nach dem Ausfall: wieder gut');
// Strecke
near(R.ROUTE.dist, 3407, 5, 'Zürich – JFK rund 3400 NM');
near(R.ROUTE.hours, 7.4, 0.05, 'Flugzeit 7,4 h');
{ const a = R.flightPos(0), b = R.flightPos(R.ROUTE.hours); near(a.lat, 47.4647, 1e-6, 'Start Zürich'); near(b.lon, -73.7781, 1e-6, 'Ende JFK'); }
near(R.gcTrack(R.ROUTE.A, R.ROUTE.B), 296, 1, 'Anfangskurs rund 296°');
{ const p = R.offsetLL({ lat: 45, lon: 0 }, 60, 60); near(p.lat, 46, 1e-9, 'offset Nord'); near(p.lon, 1 / Math.cos(45 * Math.PI / 180), 1e-9, 'offset Ost'); }
// Übung: 1000 Aufgaben, Antworten eindeutig, richtige Antwort vorhanden
const rnd = R.rng(42);
for (let i = 0; i < 1000; i++) {
  const q = R.makeQuestion(rnd);
  ok(q.a.length === 4 && new Set(q.a).size === 4, 'Antworten eindeutig: ' + q.q + ' ' + q.a.join(' | '));
  ok(q.c >= 0 && q.c < 4 && q.why && q.q, 'Aufgabe vollständig');
}
console.log(n - bad + ' von ' + n + ' Prüfungen bestanden');
process.exit(bad ? 1 : 0);
