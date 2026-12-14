// Prüft die Rechnungen in js/05-rechnen.js: node karten/src/test.js
const R = require('./js/05-rechnen.js'), assert = require('assert');
const near = (a, b, tol, what) => { if (Math.abs(a - b) > tol) throw new Error(what + ': ' + a + ' statt ' + b); };
const ZRH = [47.4647, 8.5492], JFK = [40.6413, -73.7781], NRT = [35.772, 140.393], ANC = [61.174, -149.996], LIS = [38.774, -9.134];
// Grosskreis Zürich–New York ≈ 3 400 NM, Startkurs etwa 296°
const g = R.greatCircle(ZRH, JFK); near(g.nm, 3400, 40, 'GC ZRH-JFK NM'); near(g.t0, 296, 3, 'GC ZRH-JFK Startkurs');
const r = R.rhumbLine(ZRH, JFK); assert(r.nm > g.nm, 'Loxodrome länger als Grosskreis'); near(r.t, 263, 2, 'RL ZRH-JFK Kurs');
// Äquator nach Osten: beide gleich, Kurs 090°
const e = R.greatCircle([0, 0], [0, 60]), er = R.rhumbLine([0, 0], [0, 60]); near(e.nm, er.nm, 0.5, 'Äquator'); near(e.t0, 90, 1e-6, 'Kurs Äquator');
// Konvergenz: Δλ 40°, mittlere Breite 30° → 20°, Konversionswinkel 10°
const c = R.convergency([20, 0], [40, 40]); near(c.earth, 20, 1e-9, 'Erdkonvergenz'); near(c.ca, 10, 1e-9, 'Konversionswinkel');
// Konversionswinkel ≈ Unterschied Grosskreis- und Loxodromkurs am Start
const cz = R.convergency(ZRH, LIS), gl = R.greatCircle(ZRH, LIS), rl = R.rhumbLine(ZRH, LIS); near(Math.abs(rl.t - gl.t0), cz.ca, 0.5, 'Konversionswinkel ZRH-LIS (Näherung)');
// Mercator: k = sec φ, bei 60° doppelt
const M = R.makeProj('merc'); near(M.k(60), 2, 1e-12, 'Mercator 60°'); near(M.inv(...M.xy(47, 8))[0], 47, 1e-9, 'Mercator zurück');
// Lambert 30/60: auf den Standardparallelen k = 1, dazwischen < 1, aussen > 1; n = sin φ0
const L = R.makeProj('lamb', 30, 60); near(L.k(30), 1, 1e-9, 'Lambert k(30)'); near(L.k(60), 1, 1e-9, 'Lambert k(60)'); assert(L.k(45) < 1 && L.k(20) > 1 && L.k(70) > 1, 'Lambert Massstab');
near(L.n, 0.716, 0.002, 'Lambert n'); const li = L.inv(...L.xy(52, -20)); near(li[0], 52, 1e-9, 'Lambert zurück'); near(li[1], -20, 1e-9, 'Lambert zurück λ');
// Polarstereografisch: k = 1 am Pol, 1.072 bei 60°, 2 am Äquator; Lichtstrahl vom Südpol trifft die Ebene am selben Radius
const P = R.makeProj('polar'); near(P.k(90), 1, 1e-12, 'Polar k(90)'); near(P.k(60), 1.0718, 1e-4, 'Polar k(60)'); near(P.k(0), 2, 1e-12, 'Polar k(0)');
{ const lat = 50, v = R.llVec(lat, 30), t = 2 / (v[1] + 1), rr = Math.hypot(v[0] * t, v[2] * t), xy = P.xy(lat, 30); near(rr, Math.hypot(...xy), 1e-12, 'Polar Perspektive'); }
const pi = P.inv(...P.xy(70, 100)); near(pi[0], 70, 1e-9, 'Polar zurück'); near(pi[1], 100, 1e-9, 'Polar zurück λ');
// Sechstel-Regel: Band 40–70° → 45° und 65°
assert.deepStrictEqual(R.sixthRule(40, 70), [45, 65]);
console.log('karten: alle Rechnungen stimmen.', 'ZRH-JFK GC', Math.round(g.nm), 'NM', Math.round(g.t0) + '°/' + Math.round(g.t1) + '°', 'RL', Math.round(r.nm), 'NM', Math.round(r.t) + '°');
