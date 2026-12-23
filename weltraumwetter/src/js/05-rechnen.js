// Rechenkern (auch mit node prüfbar): Sonnenstand, Dämpfung in der D-Schicht (Röntgenlicht, Protonen, Polarlicht), F-Schicht und MUF,
// HF-Verbindung über mehrere Sprünge, Elektroneninhalt (TEC), Szintillation, GPS-Satelliten und Positionsfehler, Verlauf des Sonnensturms,
// Stufen MOD und SEV der ICAO.
//
// Dämpfung nach dem D-RAP-Modell der NOAA: höchste betroffene Frequenz 10·log10(Fluss) + 65 MHz unter der Sonne, mit (cos χ)^0,75 zum Rand
// hin, 1 dB senkrecht; dB fallen mit f^-1,5. Protonen: 0,115·√J (Tag) und 0,020·√J (Nacht) dB bei 30 MHz.
const RAD = Math.PI / 180, RKM = 6371;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function tab(T, x) { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; }

/* ---------- Kugel (x zu 0° N 0° O, y zum Nordpol, z zu 90° W) ---------- */
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => { const r = Math.hypot(v[0], v[1], v[2]); return [Math.asin(cl(v[1] / r, -1, 1)) / RAD, Math.atan2(-v[2], v[0]) / RAD]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const distKm = (a, b) => Math.acos(cl(dot(vOf(a), vOf(b)), -1, 1)) * RKM;
function slerpLL(a, b, u) { const A = vOf(a), B = vOf(b), w = Math.acos(cl(dot(A, B), -1, 1)); if (w < 1e-9) return a.slice(); const s = Math.sin(w), k = Math.sin((1 - u) * w) / s, m = Math.sin(u * w) / s; return llOf([A[0] * k + B[0] * m, A[1] * k + B[1] * m, A[2] * k + B[2] * m]); }
function courseOf(a, b) { const p = a[0] * RAD, q = b[0] * RAD, d = (b[1] - a[1]) * RAD; return (Math.atan2(Math.sin(d) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(d)) / RAD + 360) % 360; }

/* ---------- Sonne und Magnetfeld ---------- */
const DECL = 18;                                 // Mai: der Nordpol liegt in der Sonne
const wrap = l => ((l + 180) % 360 + 360) % 360 - 180;
const sunLL = utc => [DECL, wrap((12 - utc) * 15)];
const cosZ = (ll, utc) => dot(vOf(ll), vOf(sunLL(utc)));
const ltOf = (lon, utc) => ((utc + lon / 15) % 24 + 24) % 24;   // Ortszeit
const GMP = [80.7, -72.7], AXIS = vOf(GMP);      // geomagnetischer Nordpol
const mlat = ll => Math.asin(cl(dot(vOf(ll), AXIS), -1, 1)) / RAD;
// Rand des Polarlichts um Mitternacht (NOAA: Kp 0 → 66,5°, Kp 9 → 48,1° magnetische Breite); am Mittag 8° näher am Pol
const ovalEdge = kp => 66.5 - 2.04 * kp, ovalWide = kp => 3 + 0.9 * kp;
const noonK = (ll, utc) => { const s = vOf(sunLL(utc)), v = vOf(ll), a = dot(s, AXIS), b = dot(v, AXIS), S = s.map((x, i) => x - a * AXIS[i]), P = v.map((x, i) => x - b * AXIS[i]), n = Math.hypot(...S) * Math.hypot(...P); return n < 1e-6 ? 0 : dot(S, P) / n; };

/* ---------- Zustand des Weltraumwetters ---------- */
// xf: Röntgenfluss 0,1–0,8 nm (W/m²); J: Protonen über 10 MeV (pfu); kp; dep: Einbruch der MUF; ts: Schub im TEC; sc: Szintillation am Äquator; rad: µSv/h auf FL 370 am Pol
const QUIET = { utc: 13, xf: 1e-6, J: 0.02, kp: 2, dep: 0, ts: 0, sc: 0.1, rad: 5 };
const CLS = 'ABCMX';
function xClass(xf) { const e = Math.floor(Math.log10(xf) + 1e-9), i = cl(e + 8, 0, 4), n = xf / Math.pow(10, i - 8); return CLS[i] + (n >= 9.95 ? Math.round(n) : (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '')); }
const rScale = xf => xf >= 2e-3 ? 5 : xf >= 1e-3 ? 4 : xf >= 1e-4 ? 3 : xf >= 5e-5 ? 2 : xf >= 1e-5 ? 1 : 0;
const sScale = J => J >= 1e5 ? 5 : J >= 1e4 ? 4 : J >= 1e3 ? 3 : J >= 1e2 ? 2 : J >= 10 ? 1 : 0;
const gScale = kp => cl(Math.floor(kp + 0.34) - 4, 0, 5);

/* ---------- D-Schicht: dB für einen senkrechten Durchgang ---------- */
const hafSun = xf => Math.max(0, 10 * Math.log10(xf) + 65);     // MHz unter der Sonne
function absX(f, ll, e) { const c = cosZ(ll, e.utc); return c <= 0 ? 0 : Math.pow(hafSun(e.xf) * Math.pow(c, 0.75) / f, 1.5); }
const capEdge = kp => 66 - 0.9 * kp;
// J über 5,2 und 2,2 MeV aus J über 10 MeV geschätzt (Faktoren 3 und 8)
const pcaDay = J => 0.115 * Math.sqrt(3 * J), pcaNight = J => 0.02 * Math.sqrt(8 * J);
function absP30(ll, e) { const m = Math.abs(mlat(ll)), w = sm(m, capEdge(e.kp) - 4, capEdge(e.kp) + 3); if (!w) return 0; const el = Math.asin(cl(cosZ(ll, e.utc), -1, 1)) / RAD, d = cl((el + 10) / 20, 0, 1); return w * (pcaDay(e.J) * d + pcaNight(e.J) * (1 - d)); }
function absA30(ll, e) { const m = Math.abs(mlat(ll)), k = noonK(ll, e.utc), c = ovalEdge(e.kp) + 4 * (1 + k) + ovalWide(e.kp) / 2, w = ovalWide(e.kp) / 2 + 2; return 0.012 * Math.pow(e.kp, 2.4) * Math.exp(-(((m - c) / w) ** 2)) * (0.75 - 0.25 * k); }
const absV = (f, ll, e) => absX(f, ll, e) + (absP30(ll, e) + absA30(ll, e)) * Math.pow(30 / f, 1.5);

/* ---------- F-Schicht ---------- */
const HF2 = 300, HD = 75;
// kritische Frequenz (MHz): am Tag 10, nachts um 5; am magnetischen Äquator höher; nach dem Sturm in mittleren und hohen Breiten tiefer
const depAt = (ll, e) => e.dep * sm(Math.abs(mlat(ll)), 22, 48);
function foF2(ll, e) { const c = cosZ(ll, e.utc - 1.2), m = Math.abs(mlat(ll)); return (4.8 + 5.4 * Math.pow(Math.max(0, c), 0.5) + 2 * Math.exp(-((m / 22) ** 2))) * (1 - depAt(ll, e)); }
// Einfallswinkel in der Höhe h für einen Sprung über d km: Strahl unten (Bogen d/2 bis zur Spiegelhöhe)
function hopAng(d) { const a = d / 2 / RKM, r = RKM + HF2, x = r * Math.sin(a), y = r * Math.cos(a) - RKM, el = Math.atan2(y, x); return { el, inc: h => Math.asin(cl(RKM * Math.cos(el) / (RKM + h), -1, 1)) }; }
const secF = d => 1 / Math.cos(hopAng(d).inc(HF2)), secD = d => 1 / Math.cos(hopAng(d).inc(HD));
const HOPMAX = 3300, WEAK = 12, LOST = 30;       // dB
// Verbindung Flugzeug → Station: Sprünge, je zwei Durchgänge durch die D-Schicht, kleinste MUF
function hfLink(a, b, f, e) {
  const D = distKm(a, b), n = Math.max(1, Math.ceil(D / HOPMAX)), d = D / n, sF = secF(d), sD = secD(d), H = []; let loss = 3 * (n - 1), muf = Infinity, esc = -1;
  const qd = Math.min(0.45, HD * Math.tan(hopAng(d).inc(HD)) / d);
  for (let i = 0; i < n; i++) { const u = x => (i + x) / n, mid = slerpLL(a, b, u(0.5)), m = foF2(mid, e) * sF, p1 = slerpLL(a, b, u(qd)), p2 = slerpLL(a, b, u(1 - qd)), a1 = absV(f, p1, e) * sD, a2 = absV(f, p2, e) * sD; muf = Math.min(muf, m); if (f > m && esc < 0) esc = i; loss += a1 + a2; H.push({ mid, p1, p2, a1, a2, muf: m }); }
  return { D, n, d, H, loss, muf, esc, how: esc >= 0 ? 'escape' : loss >= LOST ? 'lost' : loss >= WEAK ? 'weak' : 'good' };
}
const FREQS = [3.4, 5.6, 8.9, 11.3, 13.3, 17.9];
const best = (a, b, e) => FREQS.map(f => [f, hfLink(a, b, f, e)]).filter(x => x[1].how === 'good' || x[1].how === 'weak').sort((x, y) => x[1].loss - y[1].loss)[0] || null;
const WAYS = {
  nat: { n: 'North Atlantic', st: 'Shanwick Radio', ac: [55, -30], ll: [52.8, -8.9], u: 13 },
  pol: { n: 'Near the North Pole', st: 'Iceland Radio', ac: [85, -30], ll: [64.1, -21.8], u: 15 },
  eq: { n: 'Equatorial Atlantic', st: 'Dakar Radio', ac: [2, -29], ll: [14.7, -17.5], u: 14 },
  pac: { n: 'North Pacific', st: 'San Francisco Radio', ac: [38, -148], ll: [38.4, -121.8], u: 13 },
};

/* ---------- Satellitenfunk ---------- */
// Erhebung (°) eines geostationären Satelliten über dem Ort: über rund 81° Breite unter dem Horizont
const GEOK = 6.61, geoEl = (ll, lon) => { const c = Math.cos(ll[0] * RAD) * Math.cos((ll[1] - lon) * RAD); return Math.atan2(c - 1 / GEOK, Math.sqrt(1 - c * c)) / RAD; };

/* ---------- Ionosphäre für GPS ---------- */
// TEC senkrecht (TECU): Tagesgang mit Maximum um 14 Uhr Ortszeit, zwei Kämme bei ±15° magnetischer Breite, Schub im Sturm
function vtec(ll, e) {
  const m = Math.abs(mlat(ll)), lt = ltOf(ll[1], e.utc); let d = Math.abs(lt - 14); if (d > 12) d = 24 - d; const day = Math.exp(-((d / 4.6) ** 2));
  const crest = Math.exp(-(((m - 15) / 9) ** 2)) + 0.45 * Math.exp(-((m / 9) ** 2)), mid = 0.36 * Math.exp(-((m / 62) ** 2)), q = 7 + 66 * day * Math.max(crest * 0.92 + mid * 0.25, mid);
  return q * (1 + 1.75 * e.ts * day * (0.85 + 0.5 * Math.exp(-(((m - 38) / 16) ** 2)))) * (1 - 0.55 * depAt(ll, e));
}
const L1M = 0.1624;                              // m Verzögerung je TECU auf L1 (1575,42 MHz)
// Szintillation: S4 nach Sonnenuntergang am magnetischen Äquator, σφ im Polarlicht und über dem Pol
function s4(ll, e) { const m = Math.abs(mlat(ll)), lt = ltOf(ll[1], e.utc); let d = lt - 21.3; if (d > 12) d -= 24; if (d < -12) d += 24; const t = d < 0 ? Math.exp(-((d / 1.5) ** 2)) : Math.exp(-((d / 2.9) ** 2)), b = Math.max(Math.exp(-(((m - 14) / 7) ** 2)), 0.72 * Math.exp(-((m / 10) ** 2))); return (0.12 + 0.86 * e.sc) * t * b; }
function sphi(ll, e) { const m = Math.abs(mlat(ll)), k = noonK(ll, e.utc), c = ovalEdge(e.kp) + 4 * (1 + k); return 0.088 * e.kp * sm(m, c - 3, c + 3) * (1 - 0.35 * sm(m, c + ovalWide(e.kp) + 1, c + ovalWide(e.kp) + 9)); }
// Bei SEV reisst nicht jedes Signal ab: tiefe Satelliten immer, hohe etwa zur Hälfte (Lehrmodell).
// gemeinsames Mass: 1 = MOD, 2 = SEV
const lvl = (x, m, s) => x <= m ? x / m : 1 + (x - m) / (s - m);
const scint = (ll, e) => Math.max(lvl(s4(ll, e), 0.5, 0.8), lvl(sphi(ll, e), 0.4, 0.7));

/* ---------- GPS ---------- */
const GPSR = 26560 / RKM, HI = 350;
const NSAT = 30;
function satV(i, utc) { const pl = i % 6, k = Math.floor(i / 6), u = (k * 72 + pl * 26 + (k % 2) * 9) * RAD + utc / 11.967 * 2 * Math.PI, O = (pl * 60 + 17) * RAD - utc / 23.934 * 2 * Math.PI, c = 55 * RAD, X = Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(c), Y = Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(c), Z = Math.sin(u) * Math.sin(c); return [X * GPSR, Z * GPSR, -Y * GPSR]; }
const PLACES = { ZRH: { n: 'Zürich', ll: [47.46, 8.55], sbas: 'EGNOS' }, ANC: { n: 'Anchorage', ll: [61.17, -149.99], sbas: 'WAAS' }, GRU: { n: 'São Paulo', ll: [-23.44, -46.47], sbas: '' }, KEF: { n: 'Keflavík', ll: [63.98, -22.61], sbas: 'EGNOS' } };
function inv4(M) { const A = M.map((r, i) => r.concat([0, 1, 2, 3].map(j => +(i === j)))); for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-9) return null; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; A[c] = A[c].map(x => x / d); for (let r = 0; r < 4; r++) if (r !== c) { const k = A[r][c]; A[r] = A[r].map((x, j) => x - k * A[c][j]); } } return A.map(r => r.slice(4)); }
const SBK = { l1: 0.5, sbas: 0.06, dual: 0 };    // Anteil des Fehlers der Ionosphäre, der bleibt
const VAL = 50;                                  // m, Alarmgrenze senkrecht für LPV
// rx: 'l1' (nur L1, Modell aus der Nachricht), 'sbas', 'dual' (L1 und L5)
function gps(ll, e, rx) {
  const o = vOf(ll), up = o, E = [-Math.sin(ll[1] * RAD), 0, -Math.cos(ll[1] * RAD)], N = [-Math.sin(ll[0] * RAD) * Math.cos(ll[1] * RAD), Math.cos(ll[0] * RAD), Math.sin(ll[0] * RAD) * Math.sin(ll[1] * RAD)], L = [];
  for (let i = 0; i < NSAT; i++) {
    const s = satV(i, e.utc), d = [s[0] - o[0], s[1] - o[1], s[2] - o[2]], r = Math.hypot(...d), u = d.map(x => x / r), el = Math.asin(cl(dot(u, up), -1, 1)); if (el < 7 * RAD) continue;
    const k = 1 + HI / RKM, b = dot(o, u), t = -b + Math.sqrt(b * b + k * k - 1), pp = llOf([0, 1, 2].map(j => o[j] + u[j] * t)), ob = 1 / Math.sqrt(1 - (Math.cos(el) / k) ** 2), tec = vtec(pp, e), q = scint(pp, e);
    L.push({ i, s, el: el / RAD, az: (Math.atan2(dot(u, E), dot(u, N)) / RAD + 360) % 360, pp, tec, del: L1M * tec * ob, q, ok: q < 2 || el > 25 * RAD && (i * 7) % 10 > 2, noisy: q >= 1, g: [dot(u, E), dot(u, N), dot(u, up), 1] });
  }
  const U = L.filter(s => s.ok), n = U.length, out = { L, view: L.length, used: n, fix: false, h: Infinity, v: Infinity, vpl: Infinity, max: L.reduce((a, s) => Math.max(a, s.del), 0) };
  if (n >= 4) {
    const M = [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => U.reduce((t, s) => t + s.g[a] * s.g[b], 0))), Q = inv4(M);
    if (Q) { const y = U.map(s => SBK[rx] * s.del + (s.noisy ? 3 : 0)), g = [0, 1, 2, 3].map(a => U.reduce((t, s, j) => t + s.g[a] * y[j], 0)), x = Q.map(r => dot4(r, g)), md = U.reduce((t, s) => t + s.del, 0) / n;
      // Lehrmodell: die Unsicherheit wächst mit der Verzögerung und mit dem Sturm (Gradienten zwischen den Bodenstationen)
      const sig = rx === 'dual' ? 1.6 : 1.1 + 0.035 * md * (1 + 3 * Math.max(0, e.kp - 5)); Object.assign(out, { fix: true, vdop: Math.sqrt(Q[2][2]), h: Math.hypot(x[0], x[1]) + 1, v: Math.abs(x[2]) + 1.5, vpl: 5.33 * sig * Math.sqrt(Q[2][2]) }); }
  }
  out.lpv = rx === 'sbas' && out.vpl <= VAL; return out;
}
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

/* ---------- Verlauf eines starken Sonnensturms (erfunden) ---------- */
// t: Stunden, seit der Flare auf der Erde zu sehen ist. Flare X12 um 14 UTC, Protonen nach 30 min, Plasmawolke nach 40 h
const TA = 40, TL1 = 0.5, FL_UTC = 14;
const KPT = [[0, 2], [39.9, 2.3], [40.3, 5.3], [42, 7], [45, 8.3], [48, 9], [54, 8.8], [58, 7.7], [64, 6.3], [72, 5], [80, 3.7], [96, 2.7]];
const DEPT = [[43, 0], [50, 0.25], [56, 0.55], [68, 0.5], [80, 0.3], [96, 0.1]], TST = [[40, 0], [43, 0.7], [47, 1], [52, 0.8], [58, 0]];
function storm(t) {
  const x = t < 0 ? 0 : t < 0.15 ? sm(t, 0, 0.15) : Math.exp(-(t - 0.15) / 0.55), xf = 2e-6 + 1.2e-3 * x, u = t - 0.5;
  const J = 0.02 + (u <= 0 ? 0 : 1800 * sm(u, 0, 5) * Math.exp(-Math.max(0, u - 6) / 14)) + (t > TA - 6 ? 500 * Math.exp(-(((t - TA) / 3) ** 2)) : 0);
  const rad = 5 + (t < 0.2 ? 0 : 45 * sm(t, 0.5, 1) * Math.exp(-Math.max(0, t - 1) / 0.9));
  return { utc: ((FL_UTC + t) % 24 + 24) % 24, xf, J, kp: tab(KPT, t), dep: tab(DEPT, t), ts: tab(TST, t), sc: 0.3, rad };
}

/* ---------- Stufen der ICAO (Doc 10100) ---------- */
const THR = { xf: [1e-4, 1e-3], pca: [2, 5], kp: [8, 9], dep: [0.3, 0.5], tec: [125, 175], s4: [0.5, 0.8], sphi: [0.4, 0.7], rad: [30, 80] };
const lev = (x, k) => x >= THR[k][1] ? 2 : x >= THR[k][0] ? 1 : 0;
const maxTec = e => { let m = 0; const l0 = (14 - e.utc) * 15; for (let a = -40; a <= 60; a += 4) for (let b = -40; b <= 40; b += 8) m = Math.max(m, vtec([a, l0 + b], e)); return m; };
function status(e) { const why = []; let hf = 0; for (const [k, v, n] of [['xf', e.xf, 'flare'], ['pca', pcaDay(e.J), 'polar cap'], ['kp', e.kp + 0.05, 'aurora'], ['dep', e.dep, 'low MUF']]) { const l = lev(v, k); if (l) why.push(n); hf = Math.max(hf, l); } return { hf, gnss: Math.max(lev(maxTec(e), 'tec'), lev(0.12 + 0.86 * e.sc, 's4'), lev(0.088 * e.kp, 'sphi')), rad: lev(e.rad, 'rad'), why }; }

if (typeof module !== 'undefined') module.exports = { vOf, llOf, distKm, sunLL, cosZ, ltOf, mlat, ovalEdge, QUIET, xClass, rScale, sScale, gScale, hafSun, absX, absP30, absA30, absV, foF2, hfLink, best, FREQS, WAYS, geoEl, vtec, s4, sphi, scint, gps, PLACES, storm, status, TA, THR, maxTec, pcaDay, VAL, slerpLL };
