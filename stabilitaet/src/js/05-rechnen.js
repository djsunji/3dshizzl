// Rechnungen (auch mit node prüfbar): Normatmosphäre, Flugzustand der A321neo, Stabilitätsbeiwerte aus der Auslegung
// (Schwerpunkt, Höhenleitwerk, Seitenleitwerk, V-Stellung, Pfeilung, Lage des Flügels), Bewegungsgleichungen mit kleinen
// Störungen (lineare Aerodynamik, Schwerkraft und Lagewinkel nichtlinear), Runge-Kutta, Eigenformen (Pendelbewegung, Anstellwinkel-
// schwingung, Rollbewegung, Spiralbewegung, Taumelschwingung) aus den Nullstellen des charakteristischen Polynoms, und die
// statischen Vorführungen (Flugzeug drehbar im Schwerpunkt gelagert).
// Lehrmodell: Massenträgheiten und Beiwerte sind plausible Lehrwerte für ein Flugzeug dieser Grösse, keine Herstellerdaten.
const G0 = 9.80665, KTMS = 0.514444, FTM = 0.3048, P0 = 101325, A0 = 340.294, RAIR = 287.053, GAM = 1.4;
const RAD = Math.PI / 180;

/* ---------- Normatmosphäre (ISA) ---------- */
function isa(ft) {
  const h = ft * FTM; let T, p;
  if (h < 11000) { T = 288.15 - 0.0065 * h; p = P0 * Math.pow(T / 288.15, 5.25588); }
  else { T = 216.65; p = 22632.06 * Math.exp(-(h - 11000) / 6341.62); }
  return { T, p, rho: p / (RAIR * T), a: Math.sqrt(GAM * RAIR * T) };
}
// Mach aus CAS (m/s) und Druck, und CAS aus Mach (kompressibel, Unterschall)
const machOfCas = (Vc, p) => { const qc = P0 * (Math.pow(1 + 0.2 * (Vc / A0) ** 2, 3.5) - 1); return Math.sqrt(5 * (Math.pow(qc / p + 1, 2 / 7) - 1)); };
const casOf = (M, p) => { const qc = p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return A0 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)); };

/* ---------- Die A321neo (Lehrwerte) ---------- */
// S, b, MAC nach den öffentlichen Angaben von Airbus zum A321neo (bis 14.12.2026 stand hier die E195-E2); Masse eine typische Reiseflugmasse; Trägheitsmomente geschätzt
// (Trägheitsradien wie bei Flugzeugen dieser Grösse). Neutralpunkt aus Flügel mit Rumpf (18 % MAC) und Höhenleitwerk.
const AC = {
  S: 122.6, b: 35.8, c: 4.19, m: 75000, Ix: 1.94e6, Iy: 5.65e6, Iz: 7.46e6,
  CLa: 6.0, CD0: 0.020, e: 0.8,
  hWB: 0.18, kTail: 0.28,          // Neutralpunkt = 18 % MAC + 28 % MAC × Grösse des Höhenleitwerks
  CG_FWD: 10, CG_AFT: 37,          // Schwerpunktgrenzen in % MAC (Lehrwerte)
  DIH: 5, SWEEP: 25,               // V-Stellung und Pfeilung (25-%-Linie) wie in Dejans Modell, gerundet
};
AC.A = AC.b * AC.b / AC.S;
// Flugzustände: Reiseflug FL 350 mit M 0.78, oder FL 100 mit 250 kt. Der Staudruck ist fast gleich, die Luftdichte nicht.
const FC = {
  cruise: { n: 'FL 350 · M 0.78', ft: 35000, M: 0.78 },
  low: { n: 'FL 100 · 250 kt', ft: 10000, kcas: 250 },
};
function flight(k) {
  const f = FC[k] || FC.cruise, at = isa(f.ft);
  const M = f.M || machOfCas(f.kcas * KTMS, at.p), V = M * at.a, q = 0.5 * at.rho * V * V;
  const CL = AC.m * G0 / (q * AC.S), CD = AC.CD0 + CL * CL / (Math.PI * AC.A * AC.e);
  return { k, n: f.n, ft: f.ft, M, V, rho: at.rho, q, CL, CD, tas: V / KTMS, cas: casOf(M, at.p) / KTMS };
}

/* ---------- Auslegung → Beiwerte ---------- */
// cfg: { cg (% MAC), tail (% Grösse Höhenleitwerk), fin (% Grösse Seitenleitwerk), dih (° V-Stellung), sweep (°), wing ('low'|'mid'|'high'), yd (Yaw damper), fc }
const CFG0 = { cg: 25, tail: 100, fin: 100, dih: AC.DIH, sweep: AC.SWEEP, wing: 'low', yd: false, fc: 'cruise' };
const neutralPt = tail => 100 * (AC.hWB + AC.kTail * tail / 100);   // % MAC
// Beiträge zur Querstabilität (dihedral effect, Clβ je rad, negativ = stabil) und zur Richtungsstabilität (Cnβ, positiv = stabil)
function clbParts(cfg, CL) {
  return [
    ['Dihedral', -0.008 * cfg.dih],
    ['Sweepback', -0.22 * CL * Math.tan(cfg.sweep * RAD)],
    ['Wing position', cfg.wing === 'high' ? -0.015 : cfg.wing === 'low' ? 0.012 : 0],
    ['Fin', -0.02 * cfg.fin / 100],
  ];
}
function cnbParts(cfg) {
  return [['Fuselage', -0.07], ['Fin', 0.21 * cfg.fin / 100], ['Sweepback', 0.012 * Math.tan(cfg.sweep * RAD) / Math.tan(23 * RAD)]];
}
const sum = a => a.reduce((s, x) => s + x[1], 0);
function coeffs(cfg, fl) {
  fl = fl || flight(cfg.fc);
  const t = cfg.tail / 100, f = cfg.fin / 100, CL = fl.CL;
  const hn = neutralPt(cfg.tail) / 100, sm = hn - cfg.cg / 100;
  return {
    hn, sm,
    // längs
    CLa: AC.CLa, Cma: -AC.CLa * sm, Cmq: -(4 + 22 * t), Cmad: -8 * t, Cmde: -1.3 * Math.max(0.2, t),
    // quer und seitlich
    Clb: sum(clbParts(cfg, CL)), Cnb: sum(cnbParts(cfg)), Cyb: -0.3 - 0.5 * f,
    Clp: -0.45, Clr: CL / 4 + 0.06 * f, Cnp: -CL / 12, Cnr: -0.05 - 0.2 * f,
    Clda: 0.12, Cnda: -0.01, Cldr: 0.012 * f, Cndr: -0.10 * f,
  };
}
// Dimensionale Ableitungen (je Masse oder Trägheitsmoment), Stabilitätsachsen
function derivs(cfg) {
  const fl = flight(cfg.fc), c = coeffs(cfg, fl), V = fl.V, qS = fl.q * AC.S;
  const kx = qS * AC.b / AC.Ix, kz = qS * AC.b / AC.Iz, ky = qS * AC.c / AC.Iy, bv = AC.b / (2 * V), cv = AC.c / (2 * V);
  const CDa = 2 * fl.CL * AC.CLa / (Math.PI * AC.A * AC.e);
  return {
    fl, c, V,
    Xu: -2 * qS * fl.CD / (AC.m * V), Xa: qS * (fl.CL - CDa) / AC.m,
    Zu: -2 * G0 / V, Za: -qS * (AC.CLa + fl.CD) / AC.m,
    Ma: ky * c.Cma, Mq: ky * AC.c * cv * c.Cmq, Mad: ky * AC.c * cv * c.Cmad, Mde: ky * c.Cmde,
    Yb: qS * c.Cyb / AC.m,
    Lb: kx * c.Clb, Lp: kx * bv * c.Clp, Lr: kx * bv * c.Clr, Lda: kx * c.Clda, Ldr: kx * c.Cldr,
    Nb: kz * c.Cnb, Np: kz * bv * c.Cnp, Nr: kz * bv * c.Cnr, Nda: kz * c.Cnda, Ndr: kz * c.Cndr,
    YD_K: 1.1, YD_TAU: 4,          // Yaw damper: Seitenruder = 1.1 × Gierrate (rad je rad/s) gegen das Gieren, Washout 4 s
  };
}

/* ---------- Bewegungsgleichungen ---------- */
// Zustand (Abweichungen vom getrimmten Geradeausflug): u (m/s), a = α, q, th = θ, b = β, p, r, ph = φ, ps = ψ (rad, rad/s),
// wo (Washout des Yaw dampers), x (Vorlauf gegenüber dem getrimmten Flug, m), y (seitlich, m), h (Höhe, m)
const IX = { u: 0, a: 1, q: 2, th: 3, b: 4, p: 5, r: 6, ph: 7, ps: 8, wo: 9, x: 10, y: 11, h: 12 };
const NX = 13;
// ctl(t) → { de, da, dr } (rad): Ruder der Vorführung; yd: Yaw damper an
function deriv(D, X, t, ctl, yd, out) {
  const u = X[0], a = X[1], q = X[2], th = X[3], b = X[4], p = X[5], r = X[6], ph = X[7], ps = X[8], wo = X[9];
  const V = D.V, k = ctl ? ctl(t) : null, de = k ? k.de || 0 : 0, da = k ? k.da || 0 : 0;
  let dr = k ? k.dr || 0 : 0;
  const rhp = r - wo; if (yd) dr += D.YD_K * rhp; // δr positiv = Hinterkante links = Nase links: dämpft das Gieren nach rechts
  const cth = Math.cos(th), sth = Math.sin(th), cph = Math.cos(ph), sph = Math.sin(ph);
  const ad = (D.Zu * u + D.Za * a) / V + q + G0 / V * (cth * cph - 1);
  out[0] = D.Xu * u + D.Xa * a - G0 * sth;
  out[1] = ad;
  out[2] = D.Ma * a + D.Mq * q + D.Mad * ad + D.Mde * de;
  out[3] = q * cph - r * sph;
  out[4] = D.Yb * b / V - r + G0 / V * cth * sph;
  out[5] = D.Lb * b + D.Lp * p + D.Lr * r + D.Lda * da + D.Ldr * dr;
  out[6] = D.Nb * b + D.Np * p + D.Nr * r + D.Nda * da + D.Ndr * dr;
  out[7] = p + Math.tan(th) * (q * sph + r * cph);
  out[8] = (q * sph + r * cph) / cth;
  out[9] = rhp / D.YD_TAU;
  // Bahn: Geschwindigkeit in Körperachsen in die Erde drehen (x nach vorn, y rechts, z unten)
  const Vt = V + u, vb = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)].map(s => s * Vt);
  const cps = Math.cos(ps), sps = Math.sin(ps);
  const R = [
    [cth * cps, sph * sth * cps - cph * sps, cph * sth * cps + sph * sps],
    [cth * sps, sph * sth * sps + cph * cps, cph * sth * sps - sph * cps],
    [-sth, sph * cth, cph * cth]];
  const n = R[0][0] * vb[0] + R[0][1] * vb[1] + R[0][2] * vb[2], e = R[1][0] * vb[0] + R[1][1] * vb[1] + R[1][2] * vb[2], d = R[2][0] * vb[0] + R[2][1] * vb[1] + R[2][2] * vb[2];
  out[10] = n - V; out[11] = e; out[12] = -d;
  return out;
}
const _k = [1, 2, 3, 4].map(() => new Float64Array(NX)), _tmp = new Float64Array(NX);
function rk4(D, X, t, h, ctl, yd) {
  deriv(D, X, t, ctl, yd, _k[0]);
  for (let i = 0; i < NX; i++) _tmp[i] = X[i] + h / 2 * _k[0][i]; deriv(D, _tmp, t + h / 2, ctl, yd, _k[1]);
  for (let i = 0; i < NX; i++) _tmp[i] = X[i] + h / 2 * _k[1][i]; deriv(D, _tmp, t + h / 2, ctl, yd, _k[2]);
  for (let i = 0; i < NX; i++) _tmp[i] = X[i] + h * _k[2][i]; deriv(D, _tmp, t + h, ctl, yd, _k[3]);
  for (let i = 0; i < NX; i++) X[i] += h / 6 * (_k[0][i] + 2 * _k[1][i] + 2 * _k[2][i] + _k[3][i]);
  return X;
}
// Normallastvielfaches (g) aus der Änderung der Flugbahn: n = 1 + V·γ̇/g (genähert über α̇ und q)
const loadN = (D, X, dX) => 1 + D.V * (X[2] - dX[1]) / G0;

/* ---------- Vorführungen der Eigenformen ---------- */
// x0: Störung am Anfang; ctl: Ruder; T: Dauer (s); rate: Zeitraffer (Simulationssekunden je Sekunde); keep: Spur in s
const RUNS = {
  phugoid: { n: 'Phugoid', s: 'Speed 15 kt low, hands off', x0: { u: -15 * KTMS }, T: 240, rate: 8, keep: 240 },
  short: { n: 'Short period', s: 'Gust: nose up 3°, hands off', x0: { a: 3 * RAD, th: 3 * RAD }, T: 12, rate: 0.5, keep: 12 },
  roll: { n: 'Roll', s: 'Aileron 3° for 3 s, then neutral', x0: {}, ctl: t => ({ da: t > 0.5 && t < 3.5 ? 3 * RAD : 0 }), T: 14, rate: 0.7, keep: 14 },
  spiral: { n: 'Spiral', s: 'Bank 10°, hands off', x0: { ph: 10 * RAD }, T: 120, rate: 4, keep: 120 },
  dutch: { n: 'Dutch roll', s: 'Rudder doublet, then hands off', x0: {}, ctl: t => ({ dr: t > 0.3 && t < 1.3 ? 4 * RAD : t >= 1.3 && t < 2.3 ? -4 * RAD : 0 }), T: 36, rate: 1, keep: 36 },
};
// Ganze Vorführung im Voraus rechnen (feste Schrittweite), Rückgabe Zeitreihe mit allen Zuständen
function simulate(cfg, run, dt) {
  const D = derivs(cfg), R = RUNS[run], h = dt || (R.T > 60 ? 0.05 : 0.01), n = Math.round(R.T / h);
  const X = new Float64Array(NX); for (const k in R.x0) X[IX[k]] = R.x0[k];
  const out = { D, h, t: new Float64Array(n + 1), X: [], n: new Float64Array(n + 1), stop: null };
  const dX = new Float64Array(NX);
  for (let i = 0; i <= n; i++) {
    const t = i * h; out.t[i] = t; out.X.push(Float64Array.from(X));
    deriv(D, X, t, R.ctl, cfg.yd, dX); out.n[i] = loadN(D, X, dX);
    // Grenzen des Modells: kleine Störungen. Darüber hält die Vorführung an (wie wenn der Pilot eingreift).
    if (!out.stop && (Math.abs(X[7]) > 60 * RAD || Math.abs(X[3]) > 25 * RAD || Math.abs(X[1]) > 14 * RAD || Math.abs(X[4]) > 20 * RAD)) out.stop = t;
    if (out.stop) { out.t = out.t.slice(0, i + 1); out.n = out.n.slice(0, i + 1); break; }
    if (i < n) rk4(D, X, t, h, R.ctl, cfg.yd);
  }
  return out;
}
// Zustand zur Zeit t aus der Zeitreihe (linear dazwischen)
function sample(sim, t, into) {
  const n = sim.t.length - 1, f = Math.max(0, Math.min(n, t / sim.h)), i = Math.min(n - 1, Math.floor(f)), u = n ? f - i : 0;
  into = into || new Float64Array(NX);
  if (n <= 0) { into.set(sim.X[0]); return into; }
  const A = sim.X[i], B = sim.X[i + 1]; for (let k = 0; k < NX; k++) into[k] = A[k] + (B[k] - A[k]) * u;
  return into;
}

/* ---------- Eigenformen: Matrizen, charakteristisches Polynom, Nullstellen ---------- */
function longMatrix(D) {
  const V = D.V, f = D.Mad;
  return [
    [D.Xu, D.Xa, 0, -G0],
    [D.Zu / V, D.Za / V, 1, 0],
    [f * D.Zu / V, D.Ma + f * D.Za / V, D.Mq + f, 0],
    [0, 0, 1, 0]];
}
function latMatrix(D, yd) {
  const V = D.V, g = G0 / V;
  if (!yd) return [
    [D.Yb / V, 0, -1, g],
    [D.Lb, D.Lp, D.Lr, 0],
    [D.Nb, D.Np, D.Nr, 0],
    [0, 1, 0, 0]];
  const K = D.YD_K, w = 1 / D.YD_TAU;
  // fünfter Zustand: Washout wo (δr = K·(r − wo))
  return [
    [D.Yb / V, 0, -1, g, 0],
    [D.Lb, D.Lp, D.Lr + D.Ldr * K, 0, -D.Ldr * K],
    [D.Nb, D.Np, D.Nr + D.Ndr * K, 0, -D.Ndr * K],
    [0, 1, 0, 0, 0],
    [0, 0, w, 0, -w]];
}
// Faddeev-LeVerrier: Koeffizienten von det(sI − A) = s^n + c1 s^(n−1) + … + cn
function charPoly(A) {
  const n = A.length, mul = (X, Y) => X.map((r, i) => r.map((_, j) => r.reduce((s, _, k) => s + X[i][k] * Y[k][j], 0)));
  let M = A.map(r => r.map(() => 0)); const c = [1];
  for (let k = 1; k <= n; k++) {
    M = mul(A, M).map((r, i) => r.map((v, j) => v + (i === j ? c[k - 1] : 0)));
    const AM = mul(A, M); c.push(-AM.reduce((s, r, i) => s + r[i], 0) / k);
  }
  return c;
}
// Nullstellen (Durand-Kerner), komplex als [re, im]
function roots(c) {
  const n = c.length - 1; let z = [...Array(n)].map((_, k) => [Math.cos(0.4 + k * 2 * Math.PI / n) * 0.9, Math.sin(0.4 + k * 2 * Math.PI / n) * 0.9]);
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-30; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const ev = x => { let r = [1, 0]; for (let k = 1; k <= n; k++) { r = cm(r, x); r[0] += c[k]; } return r; };
  for (let it = 0; it < 800; it++) {
    let mx = 0;
    z = z.map((zi, i) => { let den = [1, 0]; z.forEach((zj, j) => { if (j !== i) den = cm(den, [zi[0] - zj[0], zi[1] - zj[1]]); }); const d = cd(ev(zi), den); mx = Math.max(mx, Math.hypot(d[0], d[1])); return [zi[0] - d[0], zi[1] - d[1]]; });
    if (mx < 1e-13) break;
  }
  return z.map(r => [r[0], Math.abs(r[1]) < 1e-7 ? 0 : r[1]]);
}
// Kennwerte einer Eigenform: Schwingung (Periode, Dämpfungsgrad) oder Kriechbewegung (Zeitkonstante)
function modeOf(r) {
  const [s, w] = r, wn = Math.hypot(s, w);
  const o = { re: s, im: Math.abs(w), osc: Math.abs(w) > 1e-6, stable: s < 0 };
  if (o.osc) { o.period = 2 * Math.PI / Math.abs(w); o.zeta = -s / wn; o.wn = wn; }
  else o.tau = s !== 0 ? -1 / s : Infinity;
  // Zeit bis zur halben (stabil) oder doppelten (instabil) Ausschlag
  o.t2 = Math.abs(s) > 1e-9 ? Math.LN2 / Math.abs(s) : Infinity;
  return o;
}
function modes(cfg) {
  const D = derivs(cfg), lr = roots(charPoly(longMatrix(D))), xr = roots(charPoly(latMatrix(D, cfg.yd)));
  const out = {};
  // längs: Schwingung mit kleiner Eigenfrequenz = Phygoide, mit grosser = Anstellwinkelschwingung. Zerfällt eine in zwei reelle
  // Wurzeln (z. B. Schwerpunkt hinter dem Neutralpunkt), gilt die am wenigsten stabile.
  const lc = lr.filter(r => r[1] > 0), lreal = lr.filter(r => r[1] === 0).sort((a, b) => b[0] - a[0]);
  for (const r of lc) { if (Math.hypot(...r) < 0.35 && !out.phugoid) out.phugoid = modeOf(r); else if (!out.short) out.short = modeOf(r); else out.phugoid = modeOf(r); }
  if (!out.short && lreal.length) { const r = lreal.find(q => q[0] > 1e-9) || lreal.reduce((m, q) => Math.abs(q[0]) > Math.abs(m[0]) ? q : m, lreal[0]); out.short = modeOf(r); out.short.split = true; lreal.splice(lreal.indexOf(r), 1); }
  if (!out.phugoid && lreal.length) { out.phugoid = modeOf(lreal[0]); out.phugoid.split = true; }
  // quer: Taumelschwingung (Paar), Rollbewegung (schnellste reelle), Spiralbewegung (langsamste reelle), Washout übrig
  const xc = xr.filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]), xreal = xr.filter(r => r[1] === 0).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
  out.dutch = xc.length ? modeOf(xc[0]) : modeOf(xreal[1] || [0, 0]);
  out.spiral = modeOf(xreal[0] || [0, 0]);
  out.roll = modeOf(xreal[xreal.length - 1] || [0, 0]);
  out.D = D;
  return out;
}

/* ---------- Statische Vorführung: im Schwerpunkt drehbar gelagert ---------- */
// pitch: nur Nicken (Anströmung fest, α = θ); yaw: nur Gieren (β = −ψ); roll: nur Rollen, Kurs gehalten: das Flugzeug schiebt zur
// tiefen Seite (der Schiebewinkel stellt sich mit 0.2 s Verzögerung so ein, dass die Seitenkraft das Gewicht quer ausgleicht),
// die Querstabilität (dihedral effect) rollt es zurück.
const STATIC = {
  pitch: { n: 'Pitch', d0: 5 * RAD, T: 14, rate: 0.8 },
  yaw: { n: 'Yaw', d0: 8 * RAD, T: 24, rate: 1 },
  roll: { n: 'Roll', d0: 15 * RAD, T: 20, rate: 1 },
};
function staticSim(cfg, axis) {
  const D = derivs(cfg), R = STATIC[axis], h = 0.01, n = Math.round(R.T / h);
  // Zustand: [Winkel, Rate, β (nur roll)]
  let x = [R.d0, 0, 0]; const t = [], ang = [], mom = [], slip = []; let stop = null;
  const f = s => {
    if (axis === 'pitch') { const m = D.Ma * s[0] + (D.Mq + D.Mad) * s[1]; return [s[1], m, 0, D.Ma * s[0]]; }
    if (axis === 'yaw') { const m = -D.Nb * s[0] + D.Nr * s[1]; return [s[1], m, 0, -D.Nb * s[0]]; }
    const bss = G0 * Math.sin(s[0]) / -D.Yb, bd = (bss - s[2]) / 0.2, m = D.Lb * s[2] + D.Lp * s[1]; return [s[1], m, bd, D.Lb * s[2]];
  };
  for (let i = 0; i <= n; i++) {
    const d = f(x); t.push(i * h); ang.push(x[0]); mom.push(d[3]); slip.push(x[2]);
    if (Math.abs(x[0]) > (axis === 'roll' ? 70 : 30) * RAD) { stop = i * h; break; }
    const k1 = f(x), x2 = x.map((v, j) => v + h / 2 * k1[j]), k2 = f(x2), x3 = x.map((v, j) => v + h / 2 * k2[j]), k3 = f(x3), x4 = x.map((v, j) => v + h * k3[j]), k4 = f(x4);
    x = x.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
  }
  // statische Stabilität: Vorzeichen des Moments gleich nach der Störung (gegen die Störung = stabil)
  const m0 = axis === 'pitch' ? D.Ma : axis === 'yaw' ? -D.Nb : D.Lb;
  const cls = Math.abs(m0) < 1e-3 ? 'neutral' : m0 < 0 ? 'stable' : 'unstable';
  return { t, ang, mom, slip, h, stop, cls, D };
}
const sampleArr = (o, arr, t) => { const n = arr.length - 1, f = Math.max(0, Math.min(n, t / o.h)), i = Math.min(Math.max(0, n - 1), Math.floor(f)), u = n ? f - i : 0; return n ? arr[i] + (arr[i + 1] - arr[i]) * u : arr[0]; };

if (typeof module !== 'undefined') module.exports = { isa, machOfCas, casOf, AC, FC, flight, CFG0, neutralPt, clbParts, cnbParts, coeffs, derivs, IX, NX, deriv, rk4, RUNS, simulate, sample, longMatrix, latMatrix, charPoly, roots, modeOf, modes, STATIC, staticSim, sampleArr, RAD, KTMS, G0 };
