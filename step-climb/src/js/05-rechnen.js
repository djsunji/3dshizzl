// Rechnungen (auch mit node prüfbar, siehe ../pruefen.js): Reiseflug einer Boeing 787-9 mit gerundeten Lehrwerten, keine Herstellerdaten.
// Widerstand (parasitär, induziert, Welle), Verbrauch, NM je Tonne, optimale Höhe, höchste Höhe (Schub 300 ft/min, 1,3 g bis zum Buffet, Zulassung),
// Wind und Temperatur entlang der Strecke Zürich – São Paulo, Flug mit Höhenplan und der beste Plan mit erlaubten Flugflächen (Vorwärtssuche).
// Geeicht an: Tabelle «Off-Optimum» in CAP 697 (2'000 ft daneben ≈ 1 bis 2 %, 4'000 ft tiefer ≈ 4 %, 8'000 ft ≈ 10 %) und NASA (2011): Stufen ≈ 0,5 % mehr als Cruise climb.
// Einheiten: t, FL (Druckhöhe in 100 ft), kt, NM, kg.
const SC = (() => {
  const G0 = 9.80665, KT = 0.514444, cl = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, sm = (v, a, b) => { const u = cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const AC = { n: 'Boeing 787-9', S: 377, CD0: 0.0145, k: 0.0403, kw: 20, Mcr: 0.776, mcl: 0.31, tsfc: 0.0520, T0: 476000, lapse: 0.86, flat: 10, CLb: 0.82, cert: 431, M: 0.85 };
  const M0 = 245, M1 = 185, FLS = [300, 320, 340, 360, 380, 400, 430], FLE = [290, 310, 330, 350, 370, 390, 410], FLO = [310, 350, 390, 430];   // Westflug, Ostflug (RVSM), Westflug vor RVSM

  function atm(fl, dT) { const h = fl * 30.48, Ti = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? 101325 * Math.pow(Ti / 288.15, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.62), Tk = Ti + (dT || 0); return { p, T: Tk, a: Math.sqrt(1.4 * 287.05 * Tk) }; }
  // Zustand im Reiseflug: Masse t, Flugfläche, o = { M, dT, w (Wind in Flugrichtung, + von hinten) }
  function st(m, fl, o) {
    o = o || {}; const M = o.M || AC.M, Q = atm(fl, o.dT), W = m * 1000 * G0, q = 0.7 * Q.p * M * M, CL = W / (q * AC.S), mc = AC.Mcr - AC.mcl * (CL - 0.5), cw = M > mc ? AC.kw * Math.pow(M - mc, 4) : 0;
    const Dp = q * AC.S * AC.CD0, Di = q * AC.S * AC.k * CL * CL, Dw = q * AC.S * cw, D = Dp + Di + Dw, tas = M * Q.a / KT, Tm = thrust(fl, o.dT), sfc = AC.tsfc * Math.sqrt(Q.T / 216.65) * (1 + 0.25 * Math.pow(Math.max(0, 0.86 - D / Tm), 2));
    const ff = sfc * D, gs = tas + (o.w || 0); return { m, fl, M, CL, D, Dp, Di, Dw, W, ld: W / D, tas, ff, sr: tas / ff * 1000, gs, srg: gs / ff * 1000, Tm, roc: (Tm - D) * tas * KT / W * 196.85, g: AC.CLb / CL };
  }
  function thrust(fl, dT) { const d = atm(fl).p / 101325, x = Math.max(0, (dT || 0) - AC.flat); return AC.T0 * Math.pow(d, AC.lapse) * (1 - 0.011 * x); }
  // beste Höhe: windstill (OPT) oder mit einem Windprofil wf(fl)
  function opt(m, o, wf) { let b = null; const f = fl => { const s = st(m, fl, wf ? Object.assign({}, o, { w: wf(fl) }) : o); return s.srg; }; for (let fl = 280; fl <= AC.cert; fl += 4) { const v = f(fl); if (!b || v > b.v) b = { fl, v }; } for (let fl = Math.max(280, b.fl - 4), e = Math.min(AC.cert, b.fl + 4); fl <= e; fl += 0.5) { const v = f(fl); if (v > b.v) b = { fl, v }; } return b; }
  // höchste Höhe und was sie begrenzt
  function max(m, o) { let lo = 250, hi = AC.cert; const ok = fl => { const s = st(m, fl, o); return s.roc >= 300 && s.g >= 1.3; }; if (ok(hi)) return { fl: hi, by: 'cert' }; while (hi - lo > 0.4) { const x = (lo + hi) / 2; if (ok(x)) lo = x; else hi = x; } return { fl: lo, by: st(m, hi, o).roc < 300 ? 'thrust' : 'buffet' }; }
  const pen = (m, fl, o) => { const b = opt(m, o); return (1 - st(m, fl, o).sr / b.v) * 100; };
  // Wind, der auf fl2 nötig ist, damit sich der Wechsel gerade noch lohnt (w1 = Wind auf fl1)
  function breakEven(m, fl1, w1, fl2, o) { const a = st(m, fl1, Object.assign({}, o, { w: w1 })), b = st(m, fl2, o); return a.srg * b.ff / 1000 - b.tas; }
  // Treibstoff für den Stieg (Hubarbeit) und was im längeren Sinkflug davon zurückkommt, kg
  const lift = (m, dfl) => Math.max(0, dfl) * 30.48 * m * 1000 * G0 / (250) / 3600 * AC.tsfc, BACK = 0.28;

  /* ---------- Strecke: Grosskreis Zürich – São Paulo ---------- */
  const D = Math.PI / 180, ll = (la, lo) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)], A = ll(47.46, 8.55), B = ll(-23.43, -46.47), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], om = Math.acos(dot(A, B)), L = om / D * 60;
  const xyz = u => { const s = Math.sin(om), a = Math.sin((1 - u) * om) / s, b = Math.sin(u * om) / s; return [0, 1, 2].map(i => A[i] * a + B[i] * b); }, nrm = (() => { const c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...c); return c.map(v => v / l); })();
  const pos = x => { const p = xyz(x / L); return { la: Math.asin(p[2]) / D, lo: Math.atan2(p[1], p[0]) / D }; };
  const R = { L, a: 130, b: L - 130, om, A, B, nrm };                                                        // a: Steigflug fertig, b: Sinkflug beginnt
  const itcz = (() => { let x = 0; while (pos(x).la > 5) x += 5; return x; })(); R.itcz = itcz;
  // Tageslage: on = { wind, warm, tfc }. Wind in Flugrichtung (kt, − = Gegenwind)
  const JET = [[1250, 640, 392, 42, -78], [4600, 520, 400, 46, -34]];
  function wind(x, fl, on) { if (!on || !on.wind) return 0; let w = 6 * Math.exp(-Math.pow((x - itcz) / 700, 2)); for (const j of JET) w += j[4] * Math.exp(-Math.pow((x - j[0]) / j[1], 2)) * Math.exp(-Math.pow((fl - j[2]) / j[3], 2)); return w; }
  const devT = (x, on) => on && on.warm ? 16 * Math.exp(-Math.pow((x - itcz) / 560, 2)) : 0;
  const TFC = { fl: 380, a: 2100, b: 3500 };                                                                // langsamerer Verkehr auf FL 380
  const blocked = (x, fl, on) => !!(on && on.tfc && Math.abs(fl - TFC.fl) < 8 && x > TFC.a && x < TFC.b);
  const DX = 10;
  // Flug mit Plan: P = Liste [x, FL] (ab x auf diese Fläche) oder 'cc' (Cruise climb, immer auf der besten Höhe). Bis xEnd.
  function run(P, on, o) {
    o = o || {}; const pts = [], cc = P === 'cc', M = o.M || AC.M, end = Math.min(o.end || R.b, R.b); let m = o.m || M0, fuel = 0, t = 0, fl = cc ? opt(m, { M }).fl : P[0][1], up = 0, late = 0;
    for (let x = R.a; ; x += DX) {
      const dT = devT(x, on), ta = cc ? Math.min(opt(m, { M, dT }, on && on.wind ? f => wind(x, f, on) : null).fl, max(m, { M, dT }).fl) : P.reduce((a, p) => p[0] <= x + 0.01 ? p[1] : a, P[0][1]);
      const w = wind(x, fl, on), s = st(m, fl, { M, dT, w }); pts.push({ x, fl, m, fuel, t, ff: s.ff, gs: s.gs, w, dT }); if (x >= end - 0.01) break;
      const d = Math.min(DX, end - x), rate = cc ? 40 : 7.5, nf = fl + cl(ta - fl, -rate, rate), c = lift(m, nf - fl); up += c; const b = s.ff * d / s.gs + c; fuel += b; m -= b / 1000; t += d / s.gs; fl = nf;
    }
    const e = pts[pts.length - 1], back = (e.fl - 340) * 10 * BACK; return { pts, fuel, t, m, up, back, net: fuel - back, end: e };
  }
  function at(run, x) { const P = run.pts, u = cl((x - R.a) / DX, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), a = P[Math.max(0, i)], b = P[Math.max(0, i) + 1] || a, f = P.length < 2 ? 0 : u - i, r = {}; for (const k in a) r[k] = mix(a[k], b[k], f); return r; }
  // Bester Plan mit erlaubten Flächen: je Fläche die grösste Masse, die dort noch möglich ist (Vorwärtssuche in Schritten von 40 NM)
  function best(on, F, M) {
    F = F || FLS; M = M || AC.M; const H = 40, n = Math.round((R.b - R.a) / H), h = (R.b - R.a) / n; let Z = F.map(f => f <= max(M0, { M, dT: devT(R.a, on) }).fl ? { m: M0, p: [[R.a, f]] } : null);
    for (let i = 0; i < n; i++) { const x = R.a + i * h, dT = devT(x, on);
      Z = F.map((f, j) => { let b = null; for (let k = Math.max(0, j - 1); k <= Math.min(F.length - 1, j + 1); k++) { const q = Z[k]; if (!q) continue; let m = q.m - lift(q.m, f - F[k]) / 1000 - (k === j ? 0 : 0.004); if (!b || m > b.m) b = { m, p: k === j ? q.p : q.p.concat([[x, f]]) }; } if (!b || blocked(x, f, on) || f > max(b.m, { M, dT }).fl) return null; const s = st(b.m, f, { M, dT, w: wind(x + h / 2, f, on) }); return { m: b.m - s.ff * h / s.gs / 1000, p: b.p }; }); }
    let b = null; Z.forEach((z, j) => { if (z && (!b || z.m + F[j] * 0.01 * BACK > b.v)) b = { v: z.m + F[j] * 0.01 * BACK, p: z.p }; }); return b.p;
  }
  return { cl, mix, sm, KT, AC, M0, M1, FLS, FLE, FLO, atm, st, thrust, opt, max, pen, breakEven, lift, BACK, R, pos, xyz, wind, devT, TFC, blocked, DX, run, at, best };
})();
if (typeof module !== 'undefined') module.exports = SC;
