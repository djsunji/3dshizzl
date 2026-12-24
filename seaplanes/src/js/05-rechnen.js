// Rechnung ohne Browser (node seaplanes/src/pruefen.js): Schwimmer als Körper aus Spanten, Auftrieb im Wasser, Gleitdruck nach Savitsky,
// Wasserwiderstand, Startlauf, Trimmwinkel mit Porpoising, Landung, Schwimmlage mit gefluteten Kammern. SI-Einheiten, Winkel in Grad, x zur Nase.
const R = (() => {
  const G = 9.81, RHO = 1.225, RW = 1000, KT = 0.514444, D = Math.PI / 180, FT = 0.3048;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, ss = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const itp = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
  /* ---------- Der Schwimmer: Ursprung am Kiel vor der Stufe, x nach vorn ---------- */
  const F = { fore: 3.35, aft: 2.75, b: 0.70, step: 0.065, afl: 7.5, beta: 22, zc: 1.12 };
  const keel = x => x >= 0 ? 0.40 * Math.pow(Math.max(0, x - 1.75) / 1.6, 2.2) : F.step + Math.tan(F.afl * D) * -x;
  const deck = x => 0.515 + (x > 0 ? 0.035 * (x / F.fore) ** 2 : -0.02 * (x / F.aft) ** 2);
  const half = x => { const u = x >= 0 ? x / F.fore : -x / F.aft; return F.b / 2 * (x >= 0 ? Math.sqrt(Math.max(0, 1 - Math.pow(cl((u - 0.42) / 0.585, 0, 1), 2.4))) : 1 - 0.68 * Math.pow(u, 1.7)); };
  const dead = x => x > 1.6 ? lerp(F.beta, 48, ss(x, 1.6, F.fore)) : F.beta;
  const area = (x, h) => { if (h <= 0) return 0; const b = half(x), tb = Math.tan(dead(x) * D), hc = b * tb; h = Math.min(h, deck(x) - keel(x)); return h < hc ? h * h / tb : b * hc + 2 * b * (h - hc); };
  const NS = 36, ST = Array.from({ length: NS }, (_, i) => -F.aft + (i + 0.5) * (F.fore + F.aft) / NS), DX = (F.fore + F.aft) / NS;
  const VOL = ST.reduce((s, x) => s + area(x, 9) * DX, 0);
  // Kammern: sieben je Schwimmer, von vorn nach hinten, etwa gleich gross
  const NC = 7, CELL = [3.36]; { let v = 0, k = 1; for (let i = 0; i < 6100; i++) { const x = F.fore - (i + 0.5) / 1000; v += area(x, 9) / 1000; if (k < NC && v >= VOL * k / NC) { CELL.push(x); k++; } } CELL.push(-2.76); } const cellOf = x => { for (let i = 0; i < NC; i++) if (x > CELL[i + 1]) return i; return NC - 1; };
  /* ---------- Schwimmen im Stand: Tiefgang, Trimm und Querlage im Gleichgewicht ---------- */
  // CG über dem Kiel, vor der Stufe; flood: Liste von Kammern des rechten Schwimmers; side: Seitenkraft (N) im Schwerpunkt durch Wind
  const CGX = 0.32, CGH = 1.58;
  function rest(m, o) {
    o = o || {}; const W = m * G, fl = o.flood || [], side = o.wind || 0; let t = 4, p = 0, r;
    const calc = (t, p) => {
      const tt = Math.tan(t * D), tp = Math.tan(p * D); let lo = -0.6, hi = 1.8, q; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; q = { d, B: [0, 0], X: 0 }; for (const s of [-1, 1]) for (const x of ST) { if (s > 0 && fl.includes(cellOf(x))) continue; const f = area(x, d + s * F.zc * tp - keel(x) - (x - CGX) * tt) * DX * RW * G; q.B[s > 0 ? 1 : 0] += f; q.X += f * (x - CGX); } if (q.B[0] + q.B[1] < W) lo = d; else hi = d; }
      q.X += W * CGH * Math.sin(t * D); q.Z = (q.B[1] - q.B[0]) * F.zc - (W * Math.sin(p * D) + side) * CGH; return q; };
    // Newton mit begrenzten Schritten; F(t, p) = 0 heisst Gleichgewicht
    for (let i = 0; i < 60; i++) { r = calc(t, p); if (Math.abs(r.X) < 4 && Math.abs(r.Z) < 4) break; const h = 0.2, u = calc(t + h, p), v = calc(t, p + h), a = (u.X - r.X) / h, b = (v.X - r.X) / h, c = (u.Z - r.Z) / h, e = (v.Z - r.Z) / h, det = a * e - b * c || 1; const dt = cl(-(e * r.X - b * r.Z) / det, -2, 2), dp = cl(-(a * r.Z - c * r.X) / det, -2, 2), n0 = Math.hypot(r.X / 3, r.Z); let k = 1; for (; k > 0.02; k /= 2) { const y = calc(t + k * dt, p + k * dp); if (Math.hypot(y.X / 3, y.Z) < n0) break; } t += k * dt; p += k * dp; }
    return { d: r.d, t, p, B: r.B, F: r.B[0] + r.B[1], sunk: Math.abs(r.X) > 400 || Math.abs(r.Z) > 200 };
  }
  // Aufrichtendes Moment (Nm) bei einer Querlage p, Schwimmabstand zc
  function righting(m, p, zc) { const W = m * G; let lo = -0.6, hi = 1.6, M = 0, B; for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; let S = 0; M = 0; B = [0, 0]; for (const s of [-1, 1]) for (const x of ST) { const f = area(x, d + s * zc * Math.tan(p * D) - keel(x) - (x - CGX) * 0.035) * DX * RW * G; S += f; M += f * s * zc; B[s > 0 ? 1 : 0] += f; } if (S < W) lo = d; else hi = d; } return { M: M * Math.cos(p * D) - W * CGH * Math.sin(p * D), B }; }
  /* ---------- Fahrt durchs Wasser ---------- */
  const S = 16.2, VH = 8.6;                                            // Flügelfläche; Fahrt am Buckel (m/s)
  const plan = V => ss(V, 6.5, 13.5);                                  // 0 verdrängt, 1 gleitet
  // Kräfte zweier (n) Schwimmer bei Tiefgang d (Kiel an der Stufe), Trimm t
  function at(V, t, d, o) {
    const n = o.n || 2, w = plan(V), step = o.step !== false, q = 0.5 * RW * V * V, tt = Math.tan(t * D), hol = step ? 0.13 * w - 0.055 * ss(V, 13, 19) : 0; let B = 0, wetA = 0;
    for (const x of ST) { const h = d - keel(x) - x * tt - (x < 0 ? hol : 0); if (h <= 0) continue; const k = x < 0 ? 1 - 0.55 * w : 1 - 0.35 * w; B += area(x, h) * DX * RW * G * k; if (x < 0) wetA += Math.min(1.2 * h / 0.15, 1) * 2 * half(x) * 1.12 * DX; else wetA += (1 - w) * 2 * half(x) * 1.15 * DX * Math.min(1, h / 0.15); }
    const st = Math.max(0.6, t), ts = Math.tan(st * D), tb = Math.tan(F.beta * D), Lk = cl(d / ts, 0, 2.35), L1 = F.b * tb / (Math.PI * ts), lam = Lk > L1 ? (Lk - L1 / 2) / F.b : Lk * Lk / (2 * L1 * F.b), c0 = 0.012 * Math.sqrt(lam) * Math.pow(st, 1.1), CLb = c0 * Math.max(0.35, 1 - 0.0065 * F.beta * Math.pow(Math.max(c0, 1e-5), -0.4));
    const Ld = q * F.b * F.b * CLb * ss(V, 0.5, 6);
    return { B: B * n, L: Ld * n, F: (B + Ld) * n, lam, Lk, wetA: wetA * n, wetF: lam * F.b * F.b * 1.08 * w * n, w, q };
  }
  function water(V, t, load, o) {
    o = o || {}; if (load <= 1) return { d: 0, B: 0, L: 0, R: 0, lam: 0, Lk: 0, w: plan(V), wave: 0, fric: 0, press: 0, wet: 0, tail: 0 };
    let a = -0.05, b = 0.72; for (let i = 0; i < 26; i++) { const d = (a + b) / 2; if (at(V, t, d, o).F < load) a = d; else b = d; } const d = (a + b) / 2, r = at(V, t, d, o), n = o.n || 2, x = V / VH;
    const cf = 0.0031 * (o.glassy ? 1.12 : 1), suck = o.step === false ? 0.9 * r.w * n : (o.glassy ? 0.2 * r.w * n : 0);     // Wasser, das hinter der Stufe haftet
    const wet = r.wetA + r.wetF + suck, wave = 0.11 * r.B * x * x * Math.exp(1 - x * x) + 0.05 * r.B * r.w, press = r.L * Math.tan(Math.max(0.6, t) * D), fric = r.q * cf * wet, bow = t < 3 ? r.q * 0.0022 * (3 - t) * r.w * n * F.b * F.b * 0.9 : 0;
    return { d, B: r.B, L: r.L, lam: r.lam, Lk: r.Lk, w: r.w, wave, press: press + bow, fric, R: wave + press + fric + bow, wet, tail: r.wetA };
  }
  /* ---------- Luft ---------- */
  const T0 = 2950, thrust = (Va, sg) => Math.max(0, (T0 - 27 * Va - 0.16 * Va * Va) * Math.pow(sg == null ? 1 : sg, 0.9)), A0 = 9;       // A0: Einstellwinkel und Klappen 20° zusammen
  const cL = a => { const v = 0.098 * (a + A0); return v < 1.55 ? v : 1.55 + 0.35 * (1 - Math.exp(-(v - 1.55) / 0.35)); }, CLX = 2.05;
  const aero = (Va, a, sg) => { const q = 0.5 * RHO * (sg == null ? 1 : sg) * Va * Va, c = cL(a); return { L: q * S * c, D: q * S * (0.052 + 0.055 * c * c * 0.62), c }; }, vs = (m, sg) => Math.sqrt(2 * m * G / (RHO * (sg || 1) * S * CLX)) / KT, vlo = (m, sg) => 1.08 * vs(m, sg);
  /* ---------- Trimmwinkel: Gleichgewicht nach Fahrt und Höhenruder (e: −1 drücken … 1 ziehen), Grenzen des Porpoisings ---------- */
  const TF = [[0, 3.4], [4, 3.8], [8, 5.6], [12, 7.2], [16, 7.6], [19, 7.2], [23, 6.0], [28, 5.2], [36, 4.6], [46, 4.3], [60, 4.2]], KE = [[0, 0.4], [8, 1.2], [16, 2.0], [22, 2.6], [30, 3.6], [40, 4.8], [52, 6]];
  const trimEq = (kt, e) => cl(itp(TF, kt) + e * itp(KE, kt), -2, 14);
  const lims = (kt, m) => { const k = (m / 1157 - 1) * 6; return { on: ss(kt, 20, 25), lo: itp([[20, 5.4], [25, 4.5], [32, 3.4], [40, 2.5], [50, 1.8], [60, 1.5]], kt) + k * 0.5, hi: itp([[20, 13], [25, 11], [32, 9.4], [40, 8.3], [50, 7.6], [60, 7.3]], kt) + k * 0.4 }; };
  const E0 = 0.12;                                                     // Höhenruder für den besten Trimmwinkel beim Gleiten
  const fresh = o => Object.assign({ t: 0, x: 0, V: 0, tr: 3.8, q: 0, u: 0, hv: 0, z: 0, vz: 0, amp: 0, tm: 3.8, air: false, thr: 0, e: 0, ph: 0, done: '', xl: 0, tl: 0, peak: 0, osc: 0 }, o);
  // Ein Schritt. o: { m, sg, wind (kt Gegenwind), glassy, step, n, hold (Fahrt festhalten, kt) }; u: { thr 0…1, e −1…1 }
  function step(s, u, o, h) {
    const m = o.m || 1157, W = m * G, Va = Math.max(0, s.V + (o.wind || 0) * KT), kt = s.V / KT, sg = o.sg || 1; s.t += h; s.thr += cl(u.thr - s.thr, -h * 0.9, h * 0.7); s.e += cl(u.e - s.e, -h * 3, h * 3);
    if (!s.air) {
      // Nicken: im stabilen Band gedämpft, ausserhalb wächst die Schwingung
      const te = trimEq(lerp(kt, Va / KT, 0.35), s.e), L = lims(kt, m), w0 = lerp(2.2, 5.4, ss(kt, 6, 26)), out = L.on * (te < L.lo ? cl((L.lo - te) / 0.8, 0, 1) : te > L.hi ? cl((te - L.hi) / 0.8, 0, 1) : 0);
      s.tm += (te - s.tm) * Math.min(1, h * w0 * 0.55);                 // ruhiger Teil: folgt dem Gleichgewicht
      const wo = 4.6, zeta = lerp(0.2, -0.085, out); s.q += h * (-wo * wo * s.u - 2 * zeta * wo * s.q); s.u += h * s.q; if (out > 0.3 && Math.hypot(s.u, s.q / wo) < 0.5) s.u += (te < L.lo ? -1 : 1) * 0.9 * h;
      s.tr = s.tm + s.u; s.out = out; s.te = te; s.amp = Math.hypot(s.u, s.q / wo); s.hv = -s.q / wo * 0.03;
      const A = aero(Va, s.tr, sg), load = Math.max(0, W - A.L - thrust(Va, sg) * s.thr * Math.sin(s.tr * D)), H = water(s.V, cl(s.tr, 0.6, 14), load, o), T = thrust(Va, sg) * s.thr; s.A = A; s.H = H; s.T = T; s.load = load;
      const dig = 1 + 0.35 * cl(s.amp / 5, 0, 1.4); if (o.hold == null) s.V = Math.max(0, s.V + h * (T - A.D * (Va > 0 ? 1 : 0) - H.R * dig - (s.V > 0.05 ? 8 : 0)) / m); else s.V += ((o.hold * KT) - s.V) * Math.min(1, h * 1.2); s.x += s.V * h; s.peak = Math.max(s.peak, s.amp);
      if (s.amp > 6.8) s.done = te < L.lo ? 'dig' : 'thrown';
      if (load <= 1 && !o.hold && s.V > 12 && !s.done) { s.air = true; s.xl = s.x; s.tl = s.t; s.vz = 0.25; s.z = 0; s.vlo = Va / KT; }
    } else {
      const te = 7.2 - 1.2 * ss(s.z, 0, 12) + (o.hand ? (s.e - E0) * 5 : 0); s.q += h * (-9 * (s.tr - te) - 5 * s.q); s.tr += h * s.q; s.tm = s.tr; s.u = 0; s.hv = 0; const ga = Math.atan2(s.vz, Math.max(5, Va)) / D, A = aero(Va, s.tr - ga, sg), T = thrust(Va, sg) * s.thr; s.A = A; s.T = T; s.H = water(s.V, 4, 0); s.load = 0;
      s.V += h * (T - A.D - W * Math.sin(ga * D)) / m; s.vz += h * (A.L - W) / m; s.vz = Math.min(s.vz, 3.2); s.z += s.vz * h; s.x += s.V * h; s.amp *= 1 - h; if (s.z <= 0 && s.vz < 0) { s.air = false; s.z = 0; s.vz = 0; s.q = 0; }
    }
    return s;
  }
  // Höhenruder des geübten Piloten: ganz ziehen bis über den Buckel, dann nachlassen, zum Abheben wieder etwas ziehen
  const pilot = (s, o) => { const kt = s.V / KT, v = vlo(o.m || 1157, o.sg) - (o.wind || 0); return { thr: 1, e: kt < 17 ? 1 : lerp(lerp(1, E0, ss(kt, 17, 22)), 0.5, ss(kt, v - 7, v - 1)) }; };
  function run(o, T) { const s = fresh(), L = []; let k = 0; const h = 0.05; while (s.t < (T || 90) && !s.done) { step(s, pilot(s, o), o, h); if (k++ % 4 === 0) L.push([s.t, s.x, s.V / KT, s.tr, s.H.R, s.T, s.z, s.A.L, s.H.B, s.H.L, s.A.D]); if (s.air && s.z > 15) break; } return { s, L, ok: s.air, x: s.xl, t: s.tl, x50: s.air ? s.x : 0 }; }
  // Kurve des Widerstands bei bestem Verhalten: [kt, Wasser, Luft, Schub, Auftrieb der Tragfläche, Wasserdruck, Verdrängung, Trimm]
  function curve(o, trim) { const L = [], m = o.m || 1157, W = m * G; for (let kt = 0; kt <= 62; kt += 1) { const V = kt * KT, Va = V + (o.wind || 0) * KT, t = trim != null && kt > 20 ? trim : trimEq(kt, pilot({ V }, o).e), A = aero(Va, t, o.sg), T = thrust(Va, o.sg), load = Math.max(0, W - A.L), H = water(V, t, load, o); L.push({ kt, w: H.R, a: A.D, T, wing: Math.min(1, A.L / W), dyn: H.L / W, buo: H.B / W, t, H }); } return L; }
  const sigma = da => Math.pow(1 - 6.8756e-6 * da, 4.2559);
  return { G, RHO, RW, KT, D, FT, F, S, VH, cl, lerp, ss, itp, keel, deck, half, dead, area, ST, DX, VOL, NC, CELL, cellOf, CGX, CGH, rest, righting, plan, at, water, thrust, aero, vs, vlo, trimEq, lims, E0, fresh, step, pilot, run, curve, sigma };
})();
if (typeof module !== 'undefined') module.exports = R;
