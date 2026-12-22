// Rechenkern (auch mit node prüfbar): Dosisleistung der kosmischen Strahlung nach Höhe, magnetischer Abschirmung und Sonnenaktivität,
// Magnetfeld der Erde und Bahnen geladener Teilchen, Strecken, Sonnensturm, Jahresdosis.
//
// Dosisleistung (µSv/h): Stützwerte für FL 310, 350 und 390 aus den ICRU-Referenzwerten, wie sie Mertens et al. 2013 (NAIRAS,
// PMC4508919) in den Tabellen 2 bis 4 gegenüberstellen: Januar 1998 (Sonnenminimum) und Januar 2002 (Sonnenmaximum), nach der
// vertikalen Grenzsteifigkeit Rc. Darüber und darunter Lehrwerte (rund 13 µSv/h auf 49 000 ft, Maximum um 60 000 ft, 0,05 am Boden).
const RAD = Math.PI / 180, NM_R = 3440.065;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function tab(T, x) { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; }

/* ---------- Dosisleistung ---------- */
// Pol (Rc = 0), Sonnenminimum: ft → µSv/h (dazwischen logarithmisch)
const POLE = [[0, 0.05], [5000, 0.12], [10000, 0.33], [15000, 0.8], [20000, 1.55], [25000, 2.7], [31000, 4.3], [35000, 5.9], [39000, 7.6], [43000, 9.8], [49000, 13], [55000, 14.6], [60000, 15], [65000, 14.8], [70000, 14.2]].map(([a, b]) => [a, Math.log(b)]);
// Verhältnis Äquator (Rc = 17 GV) zu Pol: am Boden klein, oben gross
const EQR = [[0, 0.8], [10000, 0.6], [20000, 0.45], [31000, 0.35], [35000, 0.32], [39000, 0.29], [49000, 0.22], [60000, 0.18], [70000, 0.17]];
// Verlauf dazwischen: 1 am Pol, 0 am Äquator
const SHAPE = [[0, 1], [1, 0.98], [2, 0.91], [3, 0.83], [4, 0.73], [5, 0.62], [6, 0.53], [7, 0.45], [8, 0.37], [9, 0.29], [10, 0.21], [11, 0.155], [12, 0.115], [13, 0.08], [14, 0.055], [15, 0.03], [17, 0]];
// sun: 0 = Sonnenminimum, 1 = Sonnenmaximum
function gcr(ft, rc, sun) {
  const p = Math.exp(tab(POLE, ft)), q = tab(EQR, ft), g = tab(SHAPE, rc);
  return p * (q + (1 - q) * g) * (1 - (sun || 0) * (0.06 + 0.16 * g));
}
// Sonnensturm: zusätzliche Dosisleistung. h = Stunden nach dem Flare. Angelehnt an GLE 77 vom 11.11.2025: rund 60 bis 80 µSv/h auf
// 40 000 bis 43 000 ft bei 1 GV (Dyer, ICAO-Webinar 2026); weicheres Spektrum, darum fällt es mit Tiefe und Rc viel schneller.
const STORM = { on: 10 / 60, peak: 30 / 60, tau: 0.85, amp: 70, adv: 25 / 60 };
const stormT = h => h <= STORM.on ? 0 : h < STORM.peak ? sm(h, STORM.on, STORM.peak) : Math.exp(-(h - STORM.peak) / STORM.tau);
const sep = (ft, rc, h) => STORM.amp * Math.exp((Math.min(ft, 62000) - 41000) / 10000) * Math.exp(-Math.max(0, rc - 1) / 1.9) * stormT(h);
// Forbush-Abfall: Anteil der galaktischen Strahlung an Tag d nach dem Flare (die Plasmawolke kommt nach 2 Tagen an)
const FB = { day: 2, dep: 0.15 };
const forbush = d => d < FB.day ? 1 : 1 - FB.dep * (d < FB.day + 0.5 ? sm(d, FB.day, FB.day + 0.5) : Math.exp(-(d - FB.day - 0.5) / 2.2));
const advis = d => d >= 80 ? 'SEV' : d >= 30 ? 'MOD' : '';

/* ---------- Kugel (x zu 0° N 0° O, y zum Nordpol, z zu 90° W) ---------- */
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => { const r = Math.hypot(v[0], v[1], v[2]); return [Math.asin(cl(v[1] / r, -1, 1)) / RAD, Math.atan2(-v[2], v[0]) / RAD]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angOf = (a, b) => Math.acos(cl(dot(a, b), -1, 1));
const distNM = (a, b) => angOf(vOf(a), vOf(b)) * NM_R;
function slerpLL(a, b, u) { const A = vOf(a), B = vOf(b), w = angOf(A, B); if (w < 1e-9) return a.slice(); const s = Math.sin(w), k = Math.sin((1 - u) * w) / s, m = Math.sin(u * w) / s; return llOf([A[0] * k + B[0] * m, A[1] * k + B[1] * m, A[2] * k + B[2] * m]); }
function courseOf(a, b) { const p = a[0] * RAD, q = b[0] * RAD, d = (b[1] - a[1]) * RAD; return (Math.atan2(Math.sin(d) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(d)) / RAD + 360) % 360; }

/* ---------- Magnetfeld: Dipol, um 577 km versetzt (IGRF, gerundet) ---------- */
const GMP = [80.7, -72.7];                       // geomagnetischer Nordpol
const AXIS = vOf(GMP), OFF = vOf([22.5, 138]).map(x => x * 577 / 6371);
// geomagnetische Breite (°) und Abstand vom Zentrum des Dipols (Erdradien)
function mag(ll) { const v = vOf(ll), d = [v[0] - OFF[0], v[1] - OFF[1], v[2] - OFF[2]], r = Math.hypot(d[0], d[1], d[2]); return { lat: Math.asin(cl(dot(d, AXIS) / r, -1, 1)) / RAD, r }; }
// Vertikale Grenzsteifigkeit nach Störmer (GV): 14,9 cos⁴λ / r². Das wirkliche Feld weicht vom Dipol ab: über Europa schirmt es
// besser ab, über Nordamerika schlechter. Zwei weiche Korrekturen bringen Zürich auf rund 4,6 GV und New York auf rund 2 GV.
const FIX = [[10, 45, 0.33], [-74, 40, -0.38]];
function fixK(lat, lon) { const n = sm(lat, 10, 32); let k = 1; for (const [l0, w, a] of FIX) { let d = Math.abs(lon - l0) % 360; if (d > 180) d = 360 - d; k += a * n * Math.exp(-d * d / (w * w)); } return k; }
function rcOf(ll) { const m = mag(ll); return 14.9 * Math.pow(Math.cos(m.lat * RAD), 4) / (m.r * m.r) * fixK(ll[0], ll[1]); }
// wirksame magnetische Breite (°), die zu dieser Grenzsteifigkeit gehört
const latOf = rc => Math.acos(Math.pow(cl(rc / 14.9, 0, 1), 0.25)) / RAD;
// Bahn eines positiven Teilchens der Steifigkeit R (GV) im Dipol; p in Erdradien, d Einheitsrichtung, sg = −1 rechnet rückwärts.
// Ergebnis: Punkte, hit (trifft die Erde), out (fliegt weg)
function trace(R, p, d, o) {
  o = o || {}; const K = 59.6 / R * (o.sg || 1), P = [p.slice()], rm = o.rmax || 14; let x = p.slice(), v = d.slice(), len = 0, lastP = p.slice();
  const B = q => { const r2 = dot(q, q), r = Math.sqrt(r2), r3 = r2 * r, n = [q[0] / r, q[1] / r, q[2] / r], m = -dot(AXIS, n); return [(3 * m * n[0] + AXIS[0]) / r3, (3 * m * n[1] + AXIS[1]) / r3, (3 * m * n[2] + AXIS[2]) / r3]; };
  for (let i = 0; i < (o.max || 6000); i++) {
    const r0 = Math.hypot(x[0], x[1], x[2]), b0 = B(x), bm = Math.hypot(b0[0], b0[1], b0[2]) * Math.abs(K);
    const h = Math.min(0.06 * r0, 0.16 / Math.max(bm, 1e-6));
    const y = [x[0] + v[0] * h / 2, x[1] + v[1] * h / 2, x[2] + v[2] * h / 2], b = B(y);
    // Drehung um das Feld in der Mitte des Schritts (Boris): der Betrag der Richtung bleibt 1
    const t = b.map(c => c * K * h / 2), t2 = dot(t, t), s = t.map(c => 2 * c / (1 + t2));
    const cr = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
    const w = cr(v, t), v1 = [v[0] + w[0], v[1] + w[1], v[2] + w[2]], z = cr(v1, s); v = [v[0] + z[0], v[1] + z[1], v[2] + z[2]];
    x = [y[0] + v[0] * h / 2, y[1] + v[1] * h / 2, y[2] + v[2] * h / 2]; len += h;
    const r = Math.hypot(x[0], x[1], x[2]);
    if (Math.hypot(x[0] - lastP[0], x[1] - lastP[1], x[2] - lastP[2]) > (o.step || 0.07) * Math.max(1, r * 0.5)) { P.push(x.slice()); lastP = x.slice(); }
    if (r < 1) { P.push(x.slice()); return { P, hit: true, out: false, end: x, len }; }
    if (r > rm && dot(x, v) > 0) { P.push(x.slice()); return { P, hit: false, out: true, end: x, len }; }
    if (len > (o.lmax || 60)) break;
  }
  return { P, hit: false, out: false, end: x, len };
}

/* ---------- Strecken ab Zürich ---------- */
const ZRH = [47.4647, 8.5492];
const ROUTES = {
  JFK: { n: 'New York', c: 'JFK', ll: [40.6398, -73.7789] }, LAX: { n: 'Los Angeles', c: 'LAX', ll: [33.9425, -118.4081] },
  SIN: { n: 'Singapore', c: 'SIN', ll: [1.3592, 103.9894] }, JNB: { n: 'Johannesburg', c: 'JNB', ll: [-26.1392, 28.246] },
  GRU: { n: 'São Paulo', c: 'GRU', ll: [-23.4356, -46.4731] },
};
const TAS = 482, CLB = 160, DES = 130;           // kt, NM
for (const k in ROUTES) { const r = ROUTES[k]; r.D = distNM(ZRH, r.ll); r.T = r.D / TAS + 0.35; }
// Höhe entlang der Strecke (ft); s in NM
const altAt = (r, s, fl) => fl * 100 * Math.min(sm(s, 0, CLB), 1 - sm(s, r.D - DES, r.D));
// Zeit (h) ↔ Strecke (NM): im Steig- und Sinkflug langsamer
const TM = {}; function timeMap(r) { if (r.tm) return r.tm; const n = 400, t = [0]; for (let i = 1; i <= n; i++) { const s = (i - 0.5) / n * r.D, k = Math.min(sm(s, -40, CLB), 1 - sm(s, r.D - DES, r.D + 40)); t.push(t[i - 1] + r.D / n / (TAS * (0.5 + 0.5 * k))); } r.T = t[n]; return (r.tm = t); }
function sAt(r, h) { const t = timeMap(r), n = t.length - 1; if (h <= 0) return 0; if (h >= t[n]) return r.D; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (t[m] <= h) a = m; else b = m; } return (a + (h - t[a]) / (t[b] - t[a])) / n * r.D; }
for (const k in ROUTES) timeMap(ROUTES[k]);
// Lage im Flug zur Zeit h. o: { fl, sun, storm (h0 des Flares) , resp: 'stay' | 'down' | 'south' }
const RESP = { low: 290, dev: 11, start: STORM.adv + 5 / 60, desc: 10 / 60, back: 3.2 };
function stateAt(k, h, o) {
  const r = ROUTES[k], s = sAt(r, h), u = s / r.D; let ll = slerpLL(ZRH, r.ll, u), ft = altAt(r, s, o.fl), dev = 0;
  if (o.storm !== undefined && o.resp && o.resp !== 'stay') {
    const q = h - o.storm;
    if (o.resp === 'down') { const w = sm(q, RESP.start, RESP.start + RESP.desc) * (1 - sm(q, RESP.back, RESP.back + 0.3)); ft = Math.min(ft, o.fl * 100 + (RESP.low - o.fl) * 100 * w); }
    else { dev = RESP.dev * sm(q, RESP.start, RESP.start + 1.1) * (1 - sm(h, r.T - 3.2, r.T - 0.5)); ll = [ll[0] - dev, ll[1]]; }
  }
  const rc = rcOf(ll), base = gcr(ft, rc, o.sun), extra = o.storm !== undefined ? sep(ft, rc, h - o.storm) : 0;
  return { h, s, u, ll, ft, rc, gcr: base, sep: extra, d: base + extra };
}
// ganzer Flug: Verlauf und Summe (µSv)
function flight(k, o, n) { const r = ROUTES[k], N = n || 360, L = []; let sum = 0, g = 0, prev = null; for (let i = 0; i <= N; i++) { const st = stateAt(k, i / N * r.T, o); if (prev) { const dt = r.T / N; sum += (st.d + prev.d) / 2 * dt; g += (st.gcr + prev.gcr) / 2 * dt; } st.sum = sum; L.push(st); prev = st; } return { L, sum, gcr: g, T: r.T, mean: sum / r.T, max: L.reduce((a, b) => b.d > a.d ? b : a) }; }
// Jahresdosis (mSv) bei hours Flugstunden mit der mittleren Dosisleistung (µSv/h)
const yearly = (mean, hours) => mean * hours / 1000;
const category = m => m > 20 ? 'over' : m > 6 ? 'high' : m > 1 ? 'crew' : 'low';

if (typeof module !== 'undefined') module.exports = { gcr, sep, stormT, STORM, forbush, FB, advis, rcOf, latOf, mag, trace, vOf, llOf, distNM, ROUTES, ZRH, stateAt, flight, yearly, category, RESP, sAt, courseOf, AXIS };
