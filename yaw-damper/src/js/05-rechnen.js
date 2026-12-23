// Rechnungen (auch mit node prüfbar).
// 1. Yaw damper: Seitenbewegung einer Boeing 747 mit den Ableitungen aus NASA CR-2144 (Heffley und Jewell 1972, Tafeln IX-3 und IX-8, 747-100)
//    und dem Gierdämpfer aus Bild IX-4: Gierrate, Glättung, Washout, Verstärkung. Dazu Eigenformen, Böe, Kurve, Störungen, Pilot am Pedal.
// 2. Mach trim: Längsbewegung einer Boeing 737-200 mit wanderndem Druckpunkt (Mach tuck) und dem Stellmotor, der das Höhenruder nachstellt.
//    Modell wie in trimmung/, Beiwerte sind gerundete Lehrwerte, keine Herstellerdaten.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225, P0 = 101325;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, sgn_ = v => v < 0 ? -1 : 1, ss_ = (x, a, b) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const tempAt = h => h < 11000 ? 288.15 - 0.0065 * Math.max(0, h) : 216.65, pAt = h => h < 11000 ? P0 * Math.pow(tempAt(h) / 288.15, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6);
const rhoAt = h => pAt(h) / (287.053 * tempAt(h)), sndAt = h => Math.sqrt(1.4 * 287.053 * tempAt(h));
const casOf = (V, h) => { const M = V / sndAt(h), qc = pAt(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)) / KT; };

/* ==================== 1. Yaw damper: Boeing 747 ==================== */
// Tafel IX-8 (Körperachsen, je Sekunde und rad): Yv, L'β, N'β, L'p, N'p, L'r, N'r, L'δa, N'δa, Y*δr, L'δr, N'δr; zd und wd = Taumelschwingung nach Tafel IX-9 (Prüfwert)
const FC = {
  app: { n: 'Approach', s: 'sea level, 165 kt', h: 600, M: 0.249, V: 278 * FT, al: 5.7, flaps: true, Yv: -0.0997, Lb: -1.63, Nb: 0.247, Lp: -1.10, Np: -0.125, Lr: 0.198, Nr: -0.229, La: 0.318, Na: 0.0300, Yr: 0.0182, Ld: 0.110, Nd: -0.233, zd: 0.107, wd: 0.746 },
  mid: { n: '20,000 ft', s: 'M 0.65, 300 kt', h: 20000 * FT, M: 0.65, V: 674 * FT, al: 2.5, Yv: -0.104, Lb: -2.96, Nb: 0.923, Lp: -0.804, Np: -0.0531, Lr: 0.317, Nr: -0.193, La: 0.210, Na: 0.0199, Yr: 0.0142, Ld: 0.211, Nd: -0.616, zd: 0.0823, wd: 1.07 },
  cr: { n: '40,000 ft', s: 'M 0.80, 243 kt', h: 40000 * FT, M: 0.80, V: 774 * FT, al: 4.6, Yv: -0.0558, Lb: -3.05, Nb: 0.598, Lp: -0.465, Np: -0.0318, Lr: 0.388, Nr: -0.115, La: 0.143, Na: 0.00775, Yr: 0.00729, Ld: 0.153, Nd: -0.475, zd: 0.0349, wd: 0.947 },
};
// Gierdämpfer nach Bild IX-4: 5.05 s / ((s + 0.368)(s + 3.68)); Klappen draussen doppelt und mit Rollsignal (koordinierte Kurve)
const YD = { K: 5.05 / 3.68, W: 0.368, L: 3.68, AUT: 4 * RD, ACT: 0.08 };
// Bauform: dih = Rollmoment durch Schieben (Pfeilung, V-Stellung), 1 = wie die 747
const shape = (fc, dih) => { const f = FC[fc]; return dih === undefined || dih === 1 ? f : Object.assign({}, f, { Lb: f.Lb * dih }); };
function newYaw(o) {
  o = o || {}; const f = shape(o.fc || 'cr', o.dih);
  return { k: 'yd', fc: o.fc || 'cr', f, dih: o.dih || 1, b: 0, p: 0, r: 0, ph: (o.ph || 0) * RD, ps: 0, th: f.al * RD, V: f.V, pos: [0, f.h, 0], t: 0, up: o.up !== false, lo: o.lo !== false, wash: o.wash !== false,
    x1: 0, wo: 0, f1: 0, fw: 0, z1: 0, z2: 0, cU: 0, cL: 0, dU: 0, dL: 0, da: 0, ped: 0, cmd: 0, gust: 0, gT: -1, gD: 1, gA: o.gA || 4.5, bank: o.bank || 0, bankOn: !!o.bankOn, fault: o.fault || '', ay: 0, ayT: 0, rd: 0, dead: false, x: { hp: 0, hist: [] } };
}
const gust = (s, dir) => { s.gT = s.t; s.gD = dir || 1; };
// Böe von der Seite: 1-cos, 2.2 s lang, gA Grad Schiebewinkel
const gustAt = s => { const u = (s.t - s.gT) / 2.2; return s.gT < 0 || u < 0 || u > 1 ? 0 : s.gD * s.gA * RD * 0.5 * (1 - Math.cos(2 * Math.PI * u)); };
// u: { ped (Pedale −1 … 1, rechts +), whl (Steuerrad −1 … 1, rechts +) }
function stepYaw(s, u, dt) {
  const f = s.f, a0 = f.al * RD, ca = Math.cos(a0), sa = Math.sin(a0); s.t += dt; s.gust = gustAt(s);
  /* Dämpfer: gemessene Gierrate → glätten → Washout → Verstärkung → Grenze */
  s.x1 += YD.L * (s.r - s.x1) * dt; s.wo += YD.W * (s.x1 - s.wo) * dt; let c = YD.K * (s.wash ? s.x1 - s.wo : s.x1);
  if (f.flaps) { s.f1 += YD.L * (s.ph - s.f1) * dt; s.fw += YD.W * (s.f1 - s.fw) * dt; const z1d = 10 * (s.ph - s.z1), y = s.ph - s.z1; s.z1 += z1d * dt; s.z2 += (y - 10 * s.z2) * dt; c = 2 * (c - 0.688 / 3.68 * (s.f1 - s.fw) - 34.5 * s.z2); }
  s.cmd = c;
  // Störung «hunt»: der Dämpfer antwortet zu spät und in die falsche Richtung; «hard»: der obere läuft an seinen Anschlag
  let cu = c, cl = c; if (s.fault === 'hunt') { const n = 0.55 * RD * Math.sin(s.t * 2 * Math.PI / 6.6) * Math.exp(-s.t / 25); cu = cl = -0.36 * c + n; } if (s.fault === 'hard') cu = -YD.AUT;
  s.cU = s.up ? lim_(cu, -YD.AUT, YD.AUT) : 0; s.cL = s.lo ? lim_(cl, -YD.AUT, YD.AUT) : 0;
  /* Pedale des Piloten bewegen beide Ruder, der Dämpfer kommt dazu (die Pedale bleiben dabei still). Rechtes Pedal: Hinterkante rechts, δr negativ */
  s.ped += lim_((u.ped || 0) - s.ped, -3 * dt, 3 * dt); const pd = -s.ped * 10 * RD, g = Math.min(1, dt / YD.ACT);
  s.dU += (lim_(pd + s.cU, -25 * RD, 25 * RD) - s.dU) * g; s.dL += (lim_(pd + s.cL, -25 * RD, 25 * RD) - s.dL) * g; const dr = (s.dU + s.dL) / 2;
  /* Querruder: Steuerrad oder Querlage halten */
  let da = (u.whl || 0) * 20 * RD; if (s.bankOn && !u.whl) { const e = s.bank * RD - s.ph, k = lim_(0.143 / f.La, 0.4, 1.6); s.bi = lim_((s.bi || 0) + (Math.abs(e) < 8 * RD ? e * 0.12 * dt : 0), -0.3, 0.3); da = lim_((e * 1.3 - s.p * 2.4) * k + s.bi, -45 * RD, 45 * RD); } s.da += lim_(da - s.da, -40 * RD * dt, 40 * RD * dt);
  /* Bewegung */
  const be = s.b + s.gust, Y = f.Yv * be + f.Yr * dr, pd_ = f.Lb * be + f.Lp * s.p + f.Lr * s.r + f.La * s.da + f.Ld * dr, rd_ = f.Nb * be + f.Np * s.p + f.Nr * s.r + f.Na * s.da + f.Nd * dr;
  const psd = s.r / Math.cos(s.ph) / ca; s.p += pd_ * dt; s.r += rd_ * dt; s.b += (Y + s.p * sa - s.r * ca + G0 / f.V * ca * Math.sin(s.ph)) * dt; s.ph += (s.p + psd * sa) * dt; s.ps += psd * dt; s.rd = rd_;
  s.ay = f.V * Y / G0; s.ayT = s.ay - 30 * rd_ / G0;                                             // Querbeschleunigung im Schwerpunkt und in der letzten Reihe (g), + nach rechts
  const tr = s.ps + s.b; s.pos[0] += f.V * Math.cos(tr) * dt; s.pos[2] += f.V * Math.sin(tr) * dt; if (Math.abs(s.ph) > 58 * RD || Math.abs(s.b) > 16 * RD) s.dead = true; return s;
}
// Pilot: 'none' Hände weg, 'chase' tritt mit Verspätung gegen das Gieren, 'ail' kleine Querruderausschläge gegen das Rollen
function pilotYaw(s, tech, dt) {
  const H = s.x.hist; H.push([s.t, s.r, s.p, s.ph]); while (H.length > 2 && s.t - H[0][0] > 1.35) H.shift(); const at = d => { for (let i = H.length - 1; i >= 0; i--) if (s.t - H[i][0] >= d) return H[i]; return H[0]; };
  if (tech === 'chase') { const q = at(1.25); return { ped: lim_(-q[1] / (4.5 * RD), -0.8, 0.8) * ss_(Math.abs(q[1]) / RD, 0.15, 0.6), whl: 0 }; }
  if (tech === 'ail') { const q = at(0.3); return { ped: 0, whl: lim_(-q[2] * 3.6, -0.6, 0.6) }; }
  return { ped: 0, whl: 0 };
}
/* ---------- Eigenformen aus der Matrix ---------- */
function yawMatrix(o) {
  const f = shape(o.fc || 'cr', o.dih), a = f.al * RD, ca = Math.cos(a), sa = Math.sin(a), g = G0 / f.V, n = ((o.up !== false ? 1 : 0) + (o.lo !== false ? 1 : 0)) / 2 * YD.K;
  // Zustand: β, p, r, φ, x1 (geglättete Gierrate), wo (Washout); Klappen draussen nur mit doppelter Verstärkung
  const k = n * (f.flaps ? 2 : 1), w = o.wash === false ? 0 : 1, D = (A, B) => [0, 0, 0, 0, A * k, -A * k * w], T = Math.tan(a);
  const M = [[f.Yv, sa, -ca, g * ca, 0, 0], [f.Lb, f.Lp, f.Lr, 0, 0, 0], [f.Nb, f.Np, f.Nr, 0, 0, 0], [0, 1, T, 0, 0, 0], [0, 0, YD.L, 0, -YD.L, 0], [0, 0, 0, 0, YD.W, -YD.W]];
  [f.Yr, f.Ld, f.Nd].forEach((c, i) => D(c).forEach((v, j) => { M[i][j] += v; })); return M;
}
function charPoly(A) {
  const n = A.length, mul = (X, Y) => X.map((r, i) => r.map((_, j) => r.reduce((s, _q, k) => s + X[i][k] * Y[k][j], 0))); let M = A.map(r => r.map(() => 0)); const c = [1];
  for (let k = 1; k <= n; k++) { M = mul(A, M).map((r, i) => r.map((v, j) => v + (i === j ? c[k - 1] : 0))); c.push(-mul(A, M).reduce((s, r, i) => s + r[i], 0) / k); } return c;
}
function roots(c) {
  const n = c.length - 1, cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-30; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }; let z = [...Array(n)].map((_, k) => [Math.cos(0.4 + k * 2 * Math.PI / n) * 0.9, Math.sin(0.4 + k * 2 * Math.PI / n) * 0.9]);
  const ev = x => { let r = [1, 0]; for (let k = 1; k <= n; k++) { r = cm(r, x); r[0] += c[k]; } return r; };
  for (let it = 0; it < 900; it++) { let mx = 0; z = z.map((q, i) => { let d = [1, 0]; z.forEach((w, j) => { if (j !== i) d = cm(d, [q[0] - w[0], q[1] - w[1]]); }); const e = cd(ev(q), d); mx = Math.max(mx, Math.hypot(e[0], e[1])); return [q[0] - e[0], q[1] - e[1]]; }); if (mx < 1e-13) break; } return z.map(r => [r[0], Math.abs(r[1]) < 1e-7 ? 0 : r[1]]);
}
// Taumelschwingung (Periode, Dämpfungsgrad, Halbwertszeit) und Spiralbewegung
function dutch(o) {
  const z = roots(charPoly(yawMatrix(o))), osc = z.filter(r => r[1] > 0.3).sort((a, b) => b[0] - a[0])[0], sp = z.filter(r => r[1] === 0).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).filter(r => Math.abs(r[0]) > 1e-9)[0];
  const w = osc ? Math.hypot(osc[0], osc[1]) : 0; return { zeta: osc ? -osc[0] / w : 1, wn: w, T: osc ? 2 * Math.PI / osc[1] : 0, half: osc ? Math.LN2 / -osc[0] : 0, spiral: sp ? sp[0] : 0, z };
}
const rms = (s, o) => { s.x.am = (s.x.am || 0) * Math.exp(-o / 3) + Math.hypot(s.r / RD, s.p / RD * 0.4) * (1 - Math.exp(-o / 3)); return s.x.am; };

/* ==================== 2. Mach trim: Boeing 737-200 ==================== */
// VE = Leitwerksvolumen × Wirkungsgrad, at = Auftriebssteigung des Leitwerks, ed und e0 = Abwind, tau = Wirkung des Ruders
const AC7 = { m: 46000, S: 91, c: 3.41, A: 8.83, e: 0.8, Iy: 1.5e6, CLa: 5.5, xac: 0.16, VE: 1.178, SE: 0.303, lt: 13.5, at: 3.9, ed: 0.55, e0: 3.0, tau: 0.5, cg: 0.22, CL0: 0.20, CD0: 0.021, Cm: -0.13, UP: 20, DN: 15, T0: 124000, zT: 1.1, VMO: 350, MMO: 0.84, st: 14 };
const MT = { ON: 0.715, GAIN: 1.2, MAX: 6, TAU: 0.5 };                                         // Mach trim der 737-200: wirkt über M 0.715
const tuck = M => M > 0.72 ? -2.6 * (M - 0.72) ** 1.5 : 0, cdM = M => M > 0.78 ? 14 * (M - 0.78) ** 2 : 0;
const kF = q => 5 + 3.2 * q / 1000;                                                                 // Kraft am Horn je Grad Ruder (N/°)
const mtWant = M => lim_(-tuck(M) * MT.GAIN / (AC7.VE * AC7.at * AC7.tau * RD) + 5 * Math.max(0, M - MT.ON), 0, MT.MAX);     // Grad Höhenruder, Nase hoch
function coef(a, qr, V, tu, de, M) {
  const A = AC7, st = A.st * RD, w = 3 * RD; let cl = A.CL0 + A.CLa * a; if (a > st - w) { const u = a - (st - w), pk = A.CL0 + A.CLa * (st - w); cl = a < st ? pk + A.CLa * (u - u * u / (2 * w)) : Math.max(0.62 * (pk + A.CLa * w / 2), pk + A.CLa * w / 2 - (a - st) * 2.4); }
  const at = a * (1 - A.ed) - (A.e0 + tu + A.tau * de) * RD + qr * A.lt / V, clt = A.at * lim_(at, -0.3, 0.3); return { cl, clt, CL: cl + A.SE * clt, cm: A.Cm + cl * (A.cg - A.xac) - A.VE * clt + tuck(M) - Math.max(0, a - st) * 1.1 - qr * A.c / V * 4 };
}
const thrMax = (h, M) => AC7.T0 * Math.pow(rhoAt(h) / RHO0, 0.85) * (1 - 0.5 * M + 0.2 * M * M);
const dragOf = (q, CL, M) => q * AC7.S * (AC7.CD0 + CL * CL / (Math.PI * AC7.A * AC7.e) + cdM(M));
// Waagrechter Flug mit Machzahl M: gesucht Trimmung tu (de = 0) oder bei fester Trimmung das Ruder und die Kraft am Horn. mt = Ruderbeitrag des Mach trim
function level(M, h, o) {
  o = o || {}; const A = AC7, V = M * sndAt(h), q = 0.5 * rhoAt(h) * V * V, W = A.m * G0, mt = o.mt || 0; let tu = o.tu || 0, de = 0, a = 0.05; const CLn = W / (q * A.S), Tm = dragOf(q, CLn, M) * A.zT / (q * A.S * A.c);
  for (let i = 0; i < 60; i++) { const f = coef(a, 0, V, tu, de + mt, M); a = lim_(a + (CLn - f.CL) / A.CLa * 0.8, -0.2, A.st * RD); const d = (coef(a, 0, V, tu, de + mt, M).cm + Tm) / (A.VE * A.at * RD); if (o.tu === undefined) tu -= d; else de -= d / A.tau; }
  return { tu, de, a, V, q, F: de * kF(q), CL: CLn };
}
function newMach(o) {
  o = o || {}; const h = (o.ft || 33000) * FT, M = o.M || 0.74, on = o.mach !== false, mt = on ? mtWant(M) : 0, r = level(M, h, { mt }), T = dragOf(r.q, r.CL, M) , Tm = thrMax(h, M);
  return { k: 'mt', t: 0, mach: on, mt, tu: r.tu, M0: M, V: r.V, a: r.a, gam: 0, qr: 0, th: r.a, q: r.q, M, kt: casOf(r.V, h), pos: [0, h, 0], de: 0, F: 0, n: 1, thr: T, lever: lim_((T - 0.04 * Tm) / (0.96 * Tm), 0, 1), h0: h, ps: 0, ph: 0, cp: 0.25, nudge: -1, x: { hist: [], i: 0 }, dead: false, over: 0, vv: 0 };
}
const nudge = s => { s.nudge = s.t; };
// u: { y: Säule −1 … 1 (ziehen +), lever }
function stepMach(s, u, dt) {
  const A = AC7, h = s.pos[1], rho = rhoAt(h), V = Math.max(60, s.V), q = 0.5 * rho * V * V, M = V / sndAt(h), W = A.m * G0; s.t += dt; s.q = q; s.M = M; s.kt = casOf(V, h);
  let y = lim_(u.y || 0, -1, 1); const e = s.t - s.nudge; if (s.nudge >= 0 && e < 2.5) y -= 0.052 * Math.sin(Math.PI * e / 2.5) * 12000 / q; const fx = 600 / kF(q), dc = lim_(y * (y > 0 ? A.UP : A.DN), -Math.min(A.DN, fx), Math.min(A.UP, fx));
  s.de += lim_((dc - s.de) * Math.min(1, dt / 0.09), -38 * dt, 38 * dt); s.F = s.de * kF(q); const w = s.mach ? mtWant(M) : 0; s.mt += (w - s.mt) * Math.min(1, dt / MT.TAU);
  if (u.lever !== undefined && u.lever !== null) s.lever += lim_(u.lever - s.lever, -0.6 * dt, 0.6 * dt); const Tm = thrMax(h, M), Tc = 0.04 * Tm + 0.96 * Tm * s.lever; s.thr += lim_(Tc - s.thr, -Tm * 0.25 * dt, Tm * 0.16 * dt);
  const a = s.a, f = coef(a, s.qr, V, s.tu, s.de + s.mt, M), qS = q * A.S, L = qS * f.CL, D = dragOf(q, f.CL, M) + qS * Math.max(0, a - (A.st - 1.5) * RD) * 2 + (u.sb ? qS * 0.02 : 0);
  s.n = (L + s.thr * Math.sin(a)) / W; s.qr += (qS * A.c * f.cm + s.thr * A.zT) / A.Iy * dt; s.V = Math.max(60, s.V + ((s.thr * Math.cos(a) - D) / A.m - G0 * Math.sin(s.gam)) * dt); s.gam += (L + s.thr * Math.sin(a) - W * Math.cos(s.gam)) / (A.m * V) * dt; s.th += s.qr * dt; s.a = lim_(s.th - s.gam, -0.3, 0.5); s.th = s.gam + s.a;
  s.cp = cpOf(M, f.cl); s.vv = s.V * Math.sin(s.gam); s.pos[0] += s.V * Math.cos(s.gam) * dt; s.pos[1] += s.vv * dt; s.over = Math.max(s.over, M - A.MMO); if (s.pos[1] < 9000 * FT || M > 0.93 || s.kt > A.VMO + 45) s.dead = true; return s;
}
// Druckpunkt (Anteil der Tiefe) und Ort des Verdichtungsstosses auf der Oberseite (0 = noch keiner)
const cpOf = (M, cl) => lim_(0.25 - tuck(M) / Math.max(0.3, cl), 0.25, 0.48), shockAt = M => M < 0.70 ? 0 : lerp_(0.34, 0.80, lim_((M - 0.70) / 0.18, 0, 1)), lerp_ = (a, b, u) => a + (b - a) * u;
const vmoM = s => Math.min(AC7.VMO, casOf(AC7.MMO * sndAt(s.pos[1]), s.pos[1]));
// Säule für eine gewünschte Bahnneigung (rad)
function column(s, gT, dt, up) { const nd = Math.cos(s.gam) + lim_((gT - s.gam) * 6, -0.4, up || 0.5), k = 10000 / s.q; s.x.i = lim_(s.x.i + (nd - s.n) * dt * 5 * k, -12, 16); const d = s.x.i + (nd - s.n) * 1.6 * k - (s.qr - G0 / s.V * (nd - Math.cos(s.gam))) * 70 * k; return lim_(d / (d > 0 ? AC7.UP : AC7.DN), -1, 1); }
// Pilot: 'none', 'early' (Leerlauf und sanft ziehen, sobald die Fahrt läuft), 'late' (erst ab MMO)
function pilotMach(s, tech, dt) {
  const x = s.x; if (tech === 'early' || tech === 'late') { if (!x.go && s.M > (tech === 'early' ? s.M0 + 0.03 : AC7.MMO)) x.go = s.t; if (x.go) { if (s.M < 0.75 && s.gam > -0.02) x.end = true; return { y: column(s, x.end ? 0 : 0.035, dt, 0.45), lever: x.end ? 0.62 : 0 }; } }
  return { y: 0 };
}

/* ---------- Eine Vorführung ganz rechnen (Prüfung, Vergleich) ---------- */
function runYaw(o, T) { const s = newYaw(o), dt = 1 / 120, P = []; let k = 0; for (let t = 0; t < T; t += dt) { if (o.gustAt !== undefined && s.gT < 0 && s.t >= o.gustAt) gust(s, 1); if (o.offAt && s.t > o.offAt) s.up = s.lo = false; if (o.bankT !== undefined && s.t >= o.bankT) { s.bankOn = true; s.bank = o.bankTo; } stepYaw(s, pilotYaw(s, o.tech, dt), dt); if (k++ % 12 === 0) P.push([s.t, s.ph / RD, s.b / RD, s.r / RD, s.dU / RD, s.dL / RD, s.ayT, s.ps / RD, s.da / RD, s.ped]); if (s.dead) break; } return { s, P }; }
function runMach(o, T) { const s = newMach(o), dt = 1 / 60, P = []; let k = 0; for (let t = 0; t < T; t += dt) { if (o.nudgeAt !== undefined && s.nudge < 0 && s.t >= o.nudgeAt) nudge(s); stepMach(s, pilotMach(s, o.tech, dt), dt); if (k++ % 30 === 0) P.push([s.t, s.M, s.pos[1] / FT, s.gam / RD, s.mt, s.de, s.F, s.n, s.kt, s.cp]); if (s.dead) break; } return { s, P }; }
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, FC, YD, newYaw, gust, stepYaw, pilotYaw, dutch, yawMatrix, roots, charPoly, AC7, MT, tuck, mtWant, level, newMach, nudge, stepMach, pilotMach, cpOf, shockAt, vmoM, kF, runYaw, runMach, casOf, rms };
