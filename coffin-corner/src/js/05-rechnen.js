// Rechnungen (auch mit node prüfbar): Normatmosphäre, Fahrtmasse, Buffet-Grenzen der A321neo und der U-2A, Gipfelhöhen, der Flug als
// Massenpunkt mit Höhenhaltung, Schub, Böen und Strömungsabriss (SIM), die vorgeführten Abläufe (RUN), die Aufgaben im Reiter Fly (TASK)
// und das Ablesen der Buffet-Tafel. Lehrmodell: Beiwerte, Schub und Gipfelhöhen sind plausible Lehrwerte, keine Herstellerdaten.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, P0 = 101325, A0 = 340.294;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v;
const mix_ = (a, b, u) => a + (b - a) * u;
const tab_ = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1]; };

/* ---------- Atmosphäre: h = Druckhöhe in Metern, dI = Abweichung von ISA in Grad ---------- */
const tAt = (h, dI) => (h < 11000 ? 288.15 - 0.0065 * h : h < 20000 ? 216.65 : 216.65 + 0.001 * (h - 20000)) + (dI || 0);
const pAt = h => h < 11000 ? P0 * Math.pow(1 - 0.0065 * h / 288.15, 5.25588) : h < 20000 ? 22632.1 * Math.exp(-(h - 11000) / 6341.62) : 5474.89 * Math.pow(1 + (h - 20000) / 216650, -34.1632);
const hOfP = p => p > 22632.1 ? (1 - Math.pow(p / P0, 1 / 5.25588)) * 288.15 / 0.0065 : p > 5474.89 ? 11000 + 6341.62 * Math.log(22632.1 / p) : 20000 + 216650 * (Math.pow(p / 5474.89, -1 / 34.1632) - 1);
const sndAt = (h, dI) => Math.sqrt(1.4 * 287.053 * tAt(h, dI));
// angezeigte Fahrt (CAS) in Knoten aus Machzahl und Druckhöhe, und zurück. Die Temperatur spielt keine Rolle.
const casOf = (M, h) => { const qc = pAt(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return A0 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)) / KT; };
const machOf = (kt, h) => { const qc = P0 * (Math.pow(1 + 0.2 * (kt * KT / A0) ** 2, 3.5) - 1); return Math.sqrt(5 * (Math.pow(qc / pAt(h) + 1, 2 / 7) - 1)); };

/* ---------- Flugzeuge ---------- */
// buf: Auftriebsbeiwert, bei dem das Schütteln beginnt, über der Machzahl. Links bremst der grosse Anstellwinkel, rechts der Verdichtungsstoss.
// A321neo: dieselbe Kurve wie in hochgeschwindigkeit/. U-2A: Kurve aus u-2a/.
const AC = {
  a321: { n: 'A321neo', S: 122.6, A: 10.45, e: 0.8, cd0: 0.0205, m0: 55, m1: 97, md: 78, mst: 1, vmo: 350, mmo: 0.82, flMax: 391, M: 0.78, ft: 35000, f0: 15000, f1: 49000, x0: 0.4, x1: 0.92, cg: 1, dd: 0.795,
    T0: 227000, Texp: 0.78, buf: [[0.2, 1.45], [0.3, 1.42], [0.4, 1.33], [0.5, 1.25], [0.6, 1.13], [0.7, 1.0], [0.74, 0.91], [0.78, 0.80], [0.8, 0.72], [0.82, 0.62], [0.84, 0.51], [0.86, 0.40], [0.88, 0.29], [0.92, 0.13]] },
  u2: { n: 'U-2A', S: 55.74, A: 10.67, e: 0.8, cd0: 0.0107, m0: 5.8, m1: 9.4, md: 6.4, mst: 0.1, vmo: 220, mmo: null, flMax: null, M: 0.69, ft: 70000, f0: 45000, f1: 79000, x0: 0.4, x1: 0.84, cg: 0, dd: 0.72,
    T0: 48900, Texp: 0.84, buf: [[0.2, 1.245], [0.3, 1.24], [0.45, 1.16], [0.55, 1.05], [0.62, 0.935], [0.66, 0.875], [0.7, 0.80], [0.73, 0.70], [0.76, 0.56], [0.8, 0.36], [0.85, 0.16], [0.95, 0.05]] },
};
// Zwischen den Stützwerten glatt (monotone kubische Kurve), einmal in feinen Schritten gerechnet
for (const k in AC) {
  const p = AC[k].buf, n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), t = p.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])), f = [];
  for (let i = 0; i < n - 1; i++) { const h = p[i + 1][0] - p[i][0]; for (let j = 0; j < 20; j++) { const u = j / 20, v = 1 - u; f.push([p[i][0] + u * h, v * v * (1 + 2 * u) * p[i][1] + u * v * v * h * t[i] + u * u * (3 - 2 * u) * p[i + 1][1] - u * u * v * h * t[i + 1]]); } }
  f.push(p[n - 1]); AC[k].fine = f;
}
const clB = (a, M) => tab_(a.fine, M);
// Schwerpunkt: vorn braucht das Höhenleitwerk mehr Abtrieb, der Flügel trägt also mehr (Lehrwert 4 % je 10 % MAC)
const cgF = (a, cg) => a.cg ? 1 + 0.004 * (25 - (cg === undefined ? 25 : cg)) : 1;
// nötiger Auftriebsbeiwert für n g bei Masse m (t)
const clNeed = (a, h, m, n, M, cg) => m * 1000 * G0 * n * cgF(a, cg) / (0.7 * pAt(h) * M * M * a.S);
// Machzahl, bei der die Kurve M²·CL am höchsten ist: dort treffen sich die beiden Grenzen
const TOP = {};
for (const k in AC) { let b = 0, bm = 0; for (let M = 0.3; M < 0.92; M += 0.0005) { const v = M * M * clB(AC[k], M); if (v > b) { b = v; bm = M; } } TOP[k] = AC[k].top = { v: b, M: bm }; }
// tiefste und höchste Machzahl ohne Schütteln, null über der Gipfelhöhe
function window_(a, h, m, n, cg) {
  const need = m * 1000 * G0 * n * cgF(a, cg) / (0.7 * pAt(h) * a.S), f = M => M * M * clB(a, M); if (need > a.top.v) return null;
  let x = 0.05, y = a.top.M; for (let i = 0; i < 40; i++) { const c = (x + y) / 2; if (f(c) < need) x = c; else y = c; } const lo = y; x = a.top.M; y = 0.95; for (let i = 0; i < 40; i++) { const c = (x + y) / 2; if (f(c) >= need) x = c; else y = c; }
  return { lo, hi: x, klo: casOf(lo, h), khi: casOf(x, h) };
}
// grösstes Lastvielfaches ohne Schütteln
const nMax = (a, h, m, M, cg) => clB(a, M) / clNeed(a, h, m, 1, M, cg);
// Höhe (m), bis zu der bei Mach M und n g nichts schüttelt; Gipfelhöhe über alle Machzahlen
const altAt = (a, m, n, M, cg) => hOfP(m * 1000 * G0 * n * cgF(a, cg) / (0.7 * M * M * a.S * clB(a, M)));
const ceilOf = (a, m, n, cg) => hOfP(m * 1000 * G0 * n * cgF(a, cg) / (0.7 * a.S * a.top.v));

/* ---------- Widerstand, Schub, Dienstgipfelhöhe ---------- */
const cdOf = (a, M, cl) => { const w = Math.max(0, M - (a.dd - 0.1 * (cl - 0.5))), b = Math.max(0, cl / clB(a, M) - 1); return a.cd0 + cl * cl / (Math.PI * a.A * a.e) + 9 * w * w + 0.12 * b; };
const thrMax = (a, h, M, dI) => a.T0 * Math.pow(pAt(h) / P0, a.Texp) * (1 - 0.25 * Math.min(M, 0.85)) * (1 - 0.013 * Math.max(0, (dI || 0) - 5));
const dragOf = (a, h, m, n, M, cg) => 0.7 * pAt(h) * M * M * a.S * cdOf(a, M, clNeed(a, h, m, n, M, cg));
// Steigrate (ft/min) mit grösstem Schub bei Mach M
const rocOf = (a, h, m, M, dI, cg) => (thrMax(a, h, M, dI) - dragOf(a, h, m, 1, M, cg)) / (m * 1000 * G0) * M * sndAt(h, dI) / FT * 60;
// Höhe, in der bei Mach M noch roc ft/min übrig sind (Strahlflugzeug: Dienstgipfelhöhe 500 ft/min, absolute 0)
function thrCeil(a, m, roc, dI, M) { let x = 3000, y = 24000; for (let i = 0; i < 40; i++) { const c = (x + y) / 2; if (rocOf(a, c, m, M || a.M, dI) > roc) x = c; else y = c; } return x; }
// Fahrt des besten Gleitens (green dot): kleinster Widerstand bei 1 g, gesucht zwischen den Grenzen
function greenDot(a, h, m) { let b = 1e12, bm = a.M; for (let M = 0.3; M < a.dd; M += 0.002) { const d = dragOf(a, h, m, 1, M); if (d < b) { b = d; bm = M; } } return bm; }
// empfohlene grösste Höhe: die tiefste der drei Gipfelhöhen (in Metern), mit Namen
function recMax(a, m, dI, cg) { const L = [['aero', ceilOf(a, m, 1.3, cg)], ['thrust', thrCeil(a, m, 500, dI)], ['cert', a.flMax ? a.flMax * 100 * FT : 1e9]]; L.sort((p, q) => p[1] - q[1]); return { by: L[0][0], h: L[0][1], all: Object.fromEntries(L) }; }
const bankOf = n => n <= 1 ? 0 : Math.acos(1 / n) / RD, nOf = b => 1 / Math.cos(b * RD);

/* ---------- Der Flug: Massenpunkt mit Höhenhaltung ---------- */
// o: { ac, ft, M, m, bank, cg, isa }. Ziele: tFt (Höhe), tM (Machzahl), tB (Querlage); auto: Schub hält tM; lever: 0 … 1 (Schub zwischen Leerlauf und grösstem Dauerschub)
function newSim(o) {
  const a = AC[o.ac || 'a321'], h = (o.ft || a.ft) * FT, s = { ac: o.ac || 'a321', a, h, M: o.M || a.M, m: o.m || a.md, cg: o.cg === undefined ? 25 : o.cg, isa: o.isa || 0, bank: o.bank || 0, gam: 0, t: 0, n: nOf(o.bank || 0), nT: 0, w: 0, wT: 0, wx: 0, stall: false, stT: 0, buf: 0, side: '',
    tFt: o.ft || a.ft, tM: o.M || a.M, tB: o.bank || 0, auto: true, lever: 0.6, vs: 0, thr: 0, vsMax: o.vsMax || (o.ac === 'u2' ? 500 : 1500), hMin: 1e9, bufT: 0, maxed: false, x: 0, relax: 0, dn: 0.12, boost: false, isaT: o.isa || 0 };
  s.V = s.M * sndAt(s.h, s.isa); s.thr = dragOf(a, s.h, s.m, s.n, s.M, s.cg); refresh(s); return s;
}
function refresh(s) {
  const a = s.a; s.kt = casOf(s.M, s.h); s.win = window_(a, s.h, s.m, Math.max(0.2, s.n), s.cg); s.win1 = window_(a, s.h, s.m, 1, s.cg); s.cl = clNeed(a, s.h, s.m, s.n, s.M, s.cg); s.clb = clB(a, s.M); s.nb = s.clb / clNeed(a, s.h, s.m, 1, s.M, s.cg);
  s.side = s.cl > s.clb ? s.M < a.top.M ? 'lo' : 'hi' : ''; s.buf = lim_((s.cl / s.clb - 0.985) / 0.1, 0, 1); s.aoa = s.cl / (0.092 / Math.sqrt(1 - Math.min(0.8, s.M) ** 2)) - 2 + (s.stall ? 4 : 0); s.ft = s.h / FT; return s;
}
const STALL_K = 1.1;                                                   // so weit über dem Beginn des Schüttelns bricht der Auftrieb zusammen (Lehrwert)
function simStep(s, dt) {
  const a = s.a, W = s.m * 1000 * G0, snd = sndAt(s.h, s.isa), qS = 0.7 * pAt(s.h) * s.M * s.M * a.S, ga = s.V / G0; s.t += dt;
  s.bank += lim_(s.tB - s.bank, -5 * dt, 5 * dt); s.w += (s.wT - s.w) * (1 - Math.exp(-dt / 0.35)); const cph = Math.cos(s.bank * RD);
  // Höhenhaltung: gewünschte Steigrate, daraus das Lastvielfache
  const top = clB(a, s.M) * STALL_K, dh = s.tFt * FT - s.h, vsC = s.relax ? -s.relax * FT / 60 : lim_(dh * 0.12, -s.vsMax * 1.4 * FT / 60, s.vsMax * FT / 60), gC = Math.asin(lim_(vsC / s.V, -0.2, 0.2));
  let nC = (Math.cos(s.gam) + lim_((gC - s.gam) * ga * 0.55, s.relax ? -0.5 : -0.25, s.dn)) / Math.max(0.35, cph);
  const clC = clNeed(a, s.h, s.m, nC, s.M, s.cg), dcl = 5.7 / Math.sqrt(1 - Math.min(0.8, s.M) ** 2) * s.w / s.V * 0.7, clT = clC + dcl;    // Böe: der Anstellwinkel ändert sich um w/V, abgemindert
  // Abriss: was über der Grenze verlangt wird, bringt keinen Auftrieb mehr. Erst wenn die Forderung klein genug ist, liegt die Strömung wieder an.
  if (clT > top) s.stT += dt; else s.stT = Math.max(0, s.stT - dt); if (!s.stall && s.stT > 0.6) s.stall = true; if (s.stall && clC < clB(a, s.M) * 0.9) { s.stall = false; s.stT = 0; }
  const cl = s.stall ? Math.min(clT, top * 0.8) : Math.min(clT, top), n = cl / clNeed(a, s.h, s.m, 1, s.M, s.cg); s.n = Math.max(0.05, (s.stall ? Math.max(n, 0) : n));
  // Schub
  const Tm = thrMax(a, s.h, s.M, s.isa), Ti = Tm * 0.06, D = qS * cdOf(a, s.M, Math.max(cl, 0)) + (s.stall ? qS * 0.05 : 0);
  let Tc = s.auto ? lim_(D + W * Math.sin(s.gam) + (s.tM - s.M) * s.m * 1000 * 40, Ti, Tm) : Ti + (Tm - Ti) * s.lever; s.maxed = Tc >= Tm * 0.995; s.thr += lim_(Tc - s.thr, -Tm * 0.25 * dt, Tm * 0.2 * dt); s.thr = Math.min(s.thr, Tm); s.pow = (s.thr - Ti) / (Tm - Ti);
  // boost: Vorführungen, in denen nur die Aerodynamik zählt, halten die Machzahl ohne Schubgrenze
  const acc = s.boost ? lim_((s.tM * snd - s.V) * 0.5, -3, 3) : (s.thr - D) / (s.m * 1000) - G0 * Math.sin(s.gam); if (s.boost) { s.maxed = false; s.pow = lim_((D + W * Math.sin(s.gam)) / Tm, 0.1, 0.96); } s.V += acc * dt + s.wx * dt; s.gam += (s.n * cph - Math.cos(s.gam)) / ga * dt; s.gam = lim_(s.gam, -0.4, 0.3);
  s.h += s.V * Math.sin(s.gam) * dt; s.x += s.V * dt; s.M = lim_(s.V / sndAt(s.h, s.isa), 0.25, 0.9); s.V = s.M * sndAt(s.h, s.isa); s.vs = s.V * Math.sin(s.gam) / FT * 60; s.acc = acc + s.wx;
  s.hMin = Math.min(s.hMin, s.h); refresh(s); if (s.stall) { s.buf = 1; s.side = s.M < a.top.M ? 'lo' : 'hi'; } if (s.side) s.bufT += dt; return s;
}

/* ---------- Abläufe: ini und Ereignisse [Zeit, Werte] ---------- */
const RUN = {
  level: { ini: { ft: 35000 }, ev: [], end: 60 },
  slow: { ini: { ft: 35000, m: 78, M: 0.7 }, warp: 4, ev: [[4, { tM: 0.5, auto: false, lever: 0.02 }]], until: s => s.side === 'lo', hold: 14, then: { auto: true, tM: 0.76, tFt: 31000 }, end: 260 },
  fast: { ini: { ft: 37000, m: 78, M: 0.79 }, warp: 2, ev: [[4, { auto: false, lever: 1, tFt: 26000, vsMax: 3700, dn: 0.03 }]], until: s => s.side === 'hi', hold: 2.5, then: { auto: true, tM: 0.76, tFt: 29000, vsMax: 1500 }, end: 110 },
  climb: { ini: { ft: 29000, m: 78, M: 0.77, vsMax: 9000 }, boost: 1, ev: [[2, { tFt: 40600, tM: 0.745, dn: 0.09 }]], end: 110 },
  corner: { ini: { ft: 40000, m: 78, M: 0.742, vsMax: 2000 }, boost: 1, ev: [[2, { tFt: 40950, dn: 0.02 }], [46, { wT: 1.6 }], [48, { wT: 0 }], [54, { tFt: 39000 }]], end: 75 },
  turn: { ini: { ft: 37000, m: 78, M: 0.765 }, boost: 1, ev: [[2, { tB: 25 }], [13, { tB: 40 }], [26, { tB: 0, relax: 1500 }], [36, { relax: 0, tFt: 36000 }]], end: 50 },
  gust: { ini: { ft: 37000, m: 78, M: 0.77 }, boost: 1, ev: [[3, { wT: 6 }], [5, { wT: 0 }], [11, { wT: 11 }], [13, { wT: -3 }], [15, { wT: 0 }]], end: 24 },
  gustlow: { ini: { ft: 33000, m: 78, M: 0.77 }, boost: 1, ev: [[3, { wT: 6 }], [5, { wT: 0 }], [11, { wT: 11 }], [13, { wT: -3 }], [15, { wT: 0 }]], end: 24 },
  warm: { ini: { ft: 37000, m: 82, M: 0.78 }, warp: 4, ev: [[4, { isaT: 20 }]], end: 360 },
  warmfix: { ini: { ft: 37000, m: 82, M: 0.78 }, warp: 4, ev: [[4, { isaT: 20 }], [70, { tFt: 32000 }]], end: 330 },
  shear: { ini: { ft: 36000, m: 78, M: 0.79 }, ev: [[4, { wx: 1.6 }], [15, { wx: 0 }]], end: 45 },
  stall: { ini: { ft: 38000, m: 80, M: 0.67 }, ev: [[1.5, { auto: false, lever: 0.02 }]], warp: 2, rec: 1, end: 150 },
  u2: { ini: { ac: 'u2', ft: 70000, m: 6.4, M: 0.69 }, boost: 1, ev: [], end: 60 },
  u2edge: { ini: { ac: 'u2', ft: 70500, m: 6.4, M: 0.69 }, boost: 1, ev: [[4, { tM: 0.62 }], [18, { tM: 0.742 }], [38, { tM: 0.69 }]], end: 55 },
};
// führt einen Ablauf: setzt die Ereignisse, das Abfangen und die Wärme
function runStep(s, r, dt) {
  const q = s.q || (s.q = { i: 0, st: 0, t0: 0 }); while (q.i < r.ev.length && s.t >= r.ev[q.i][0]) Object.assign(s, r.ev[q.i++][1]);
  if (r.until && !q.st && s.t > 4 && r.until(s)) { q.st = 1; q.t0 = s.t; } if (q.st === 1 && r.hold && s.t > q.t0 + r.hold) { q.st = 2; Object.assign(s, r.then); }
  if (r.rec) {                                                         // Abriss und Abfangen: loslassen, Fahrt holen, sanft ausleiten
    if (!q.st && s.stall) { q.st = 1; q.t0 = s.t; q.h0 = s.h; } if (q.st === 1 && s.t > q.t0 + 3.5) { q.st = 2; s.relax = 9000; } if (q.st === 2) { s.lever = Math.min(1, s.lever + dt * 0.12); if (s.M > 0.755) { q.st = 3; s.relax = 0; s.auto = true; s.tM = 0.77; s.tFt = Math.floor((s.h / FT - 3000) / 1000) * 1000; s.vsMax = 3500; } } if (q.st === 3 && Math.abs(s.vs) < 400) q.st = 4; }
  if (s.isaT !== undefined) s.isa += lim_(s.isaT - s.isa, -dt * 0.8, dt * 0.8);
  s.boost = !!r.boost;
  return simStep(s, dt);
}

/* ---------- Aufgaben zum Selberfliegen ---------- */
const TASK = {
  warm: { n: 'Warm air at FL370', s: 'The thrust is no longer enough', ini: { ft: 37000, m: 82, M: 0.78 }, warp: 3, ev: [[4, { isaT: 20 }]], len: 240, tip: 'Thrust is at maximum. Only height can give you speed: descend.', goal: 'Keep the speed above green dot.' },
  turb: { n: 'Turbulence at FL380', s: 'Too high for this mass', ini: { ft: 38000, m: 78, M: 0.77, vsMax: 2800 }, gusts: 1, len: 110, tip: 'Less than 0.3 g to the buffet. Descend 4,000 ft and stay near M .76.', goal: 'Get a margin of 0.3 g or more.' },
  shear: { n: 'Wind change', s: 'The speed runs up to MMO', ini: { ft: 35000, m: 74, M: 0.79 }, shear: 1, len: 70, tip: 'Select a lower speed early. Do not go below green dot.', goal: 'Stay between green dot and MMO.' },
  turn: { n: 'Turn at FL370', s: 'Heading change of 60°', ini: { ft: 37000, m: 81, M: 0.77 }, len: 150, hdg: 60, tip: 'Bank 15° costs little margin. Or descend first, then turn.', goal: 'Turn 60° without buffet.' },
  u2: { n: 'U-2A at 70,500 ft', s: 'A window of a few knots', ini: { ac: 'u2', ft: 70500, m: 6.4, M: 0.69 }, bumps: 1, len: 80, tip: 'Descend 2,000 ft for a wider window and take M .680.', goal: 'Stay between both limits.' },
};
function newTask(id) { const T_ = TASK[id], s = newSim(T_.ini); s.task = { id, hdg: 0, lo: 0, hi: 0, gd: 0, mmo: 0, nm: 9, done: false, good: 0 }; s.boost = id === 'turb' || id === 'turn' || id === 'u2'; return s; }
const gustSeq = t => 5.2 * Math.sin(t * 1.15) * Math.sin(t * 0.37 + 0.6) + 2.2 * Math.sin(t * 2.7 + 1);
function taskStep(s, dt) {
  const k = s.task, T_ = TASK[k.id], a = s.a; if (T_.ev) { const q = s.q || (s.q = { i: 0 }); while (q.i < T_.ev.length && s.t >= T_.ev[q.i][0]) Object.assign(s, T_.ev[q.i++][1]); }
  if (s.isaT !== undefined) s.isa += lim_(s.isaT - s.isa, -dt * 0.8, dt * 0.8); if (T_.gusts && s.t > 4) s.wT = gustSeq(s.t) * lim_((s.t - 4) / 8, 0, 1); if (T_.shear) s.wx = s.t > 6 && s.t < 14 ? 1.75 : s.t > 34 && s.t < 42 ? -1.75 : 0; if (T_.bumps) { s.wx = 4.6 * Math.sin(s.t * 0.21); s.wT = 0.5 * Math.sin(s.t * 1.3); }
  if (T_.hdg) k.hdg += G0 * Math.tan(s.bank * RD) / s.V / RD * dt;
  simStep(s, dt); if (s.t > 2) { if (s.side === 'lo') k.lo += dt; if (s.side === 'hi') { k.hi += dt; k.mx = Math.max(k.mx || 0, s.M); } if (a.mmo && s.M > a.mmo) k.mmo += dt; if (s.gd === undefined || Math.abs(s.gdH - s.h) > 60) { s.gdH = s.h; s.gd = greenDot(a, s.h, s.m); } if (a.mmo && s.M < s.gd - 0.004) k.gd += dt; k.nm = Math.min(k.nm, s.nb); if (s.nb >= 1.3) k.good += dt; }
  if (!k.done && (s.t >= T_.len || T_.hdg && k.hdg >= T_.hdg || s.stall && k.lo + k.hi > 12)) k.done = true; return s;
}
function judge(s) {
  const k = s.task, L = [], buf = k.lo + k.hi, u2 = s.ac === 'u2'; L.push([buf < (u2 ? 1.5 : 1), buf < 0.05 ? 'No buffet' : `${buf.toFixed(0) < 1 ? 'Short' : Math.round(buf) + ' s of'} buffet, ${k.lo > k.hi ? 'too slow' : k.mx > (u2 ? 0.725 : 0.8) ? 'too fast' : 'too much load'}`]);
  if (k.id === 'warm') { L.push([k.gd < 60, k.gd < 60 ? 'Speed loss stopped early' : `${Math.round(k.gd)} s below green dot: the unstable side`]); L.push([s.ft < 36200, s.ft < 36200 ? 'Descended in time' : 'Stayed high without enough thrust']); }
  if (k.id === 'turb') L.push([s.nb >= 1.3, s.nb >= 1.3 ? `Margin now ${(s.nb - 1).toFixed(2)} g` : `Margin only ${(s.nb - 1).toFixed(2)} g: descend further`]);
  if (k.id === 'shear') { L.push([k.mmo < 1, k.mmo < 1 ? 'MMO not exceeded' : `${Math.round(k.mmo)} s above MMO`]); L.push([k.gd < 3, k.gd < 3 ? 'Speed stayed above green dot' : 'Too much speed taken off: below green dot']); }
  if (k.id === 'turn') L.push([k.hdg >= 60, k.hdg >= 60 ? 'Turn completed' : `Only ${Math.round(k.hdg)}° of 60° turned`]);
  if (k.id === 'u2') L.push([!s.stall, s.stall ? 'Stalled' : 'Still flying']);
  return { ok: L.every(x => x[0]), list: L };
}

/* ---------- Buffet-Tafel ---------- */
// Links: für jede Flugfläche das grösste n · Masse ohne Schütteln über der Machzahl. Rechts: n · Masse über dem Lastvielfachen, eine Linie je Masse.
const effMax = (a, h, M) => 0.7 * pAt(h) * M * M * a.S * clB(a, M) / (1000 * G0);
const CH = { fl: [270, 290, 310, 330, 350, 370, 390], ms: [60, 65, 70, 75, 80, 85, 90, 95], x0: 0.5, x1: 0.88, y0: 50, y1: 160, n0: 1, n1: 1.8 };
const chWin = (fl, m, n) => window_(AC.a321, fl * 100 * FT, m, n, 25);
function chTask(R, kind) {
  for (let i = 0; i < 400; i++) {
    const fl = CH.fl[Math.floor(R() * 5) + 2], m = CH.ms[Math.floor(R() * 6) + 1], b = [0, 20, 30, 40][Math.floor(R() * 4)], n = nOf(b), a = AC.a321, k = kind || ['lo', 'hi', 'bank', 'alt'][Math.floor(R() * 4)];
    if (k === 'lo' || k === 'hi') { const w = chWin(fl, m, n); if (!w || w.lo < 0.52 || w.hi - w.lo < 0.05 || m * n > 125) continue; const v = k === 'lo' ? w.lo : w.hi, r = Math.round(v * 100) / 100; return { k, fl, m, b, n, M: v, v: r, opt: opts(R, r, k === 'lo' ? 0.04 : 0.025, x => x.toFixed(2)), q: `FL${fl}, ${m} t, ${b ? 'bank ' + b + '°' : 'wings level'}. What is the ${k === 'lo' ? 'lowest' : 'highest'} Mach number without buffet?` }; }
    if (k === 'bank') { const M = 0.78, nb = nMax(a, fl * 100 * FT, m, M, 25); if (nb < 1.08 || nb > 1.75) continue; const v = Math.round(bankOf(nb)); return { k, fl, m, b: v, n: nb, M, v, opt: opts(R, v, 9, x => Math.round(x) + '°'), q: `FL${fl}, ${m} t, M .78. At which bank angle does buffet start?` }; }
    const F = CH.fl.filter(f => { const x = chWin(f, m, 1.3); return x && x.lo <= 0.78 && x.hi >= 0.78; }); if (!F.length || F.length === CH.fl.length) continue; const v = F[F.length - 1]; if (v < 290) continue; return { k: 'alt', fl: v, m, b: 40, n: 1.3, M: 0.78, v, opt: opts(R, v, 20, x => 'FL' + Math.round(x)), q: `${m} t, M .78. Which is the highest level on the chart that still gives 1.3 g?` };
  }
}
function opts(R, v, d, f) { const j = Math.min(Math.floor(R() * 4), Math.max(0, Math.ceil(v / d) - 1)); return [0, 1, 2, 3].map(i => ({ v: v + (i - j) * d, ok: i === j })).map(o => ({ t: f(o.v), ok: o.ok })); }

if (typeof module !== 'undefined') module.exports = { G0, KT, FT, AC, pAt, hOfP, sndAt, casOf, machOf, clB, clNeed, window_, nMax, altAt, ceilOf, thrMax, dragOf, rocOf, thrCeil, greenDot, recMax, bankOf, nOf, newSim, simStep, runStep, RUN, TASK, newTask, taskStep, judge, chWin, chTask, CH, effMax };
