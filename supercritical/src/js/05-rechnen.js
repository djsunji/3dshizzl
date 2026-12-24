// Rechnungen ohne Bild (auch mit node prüfbar): Profile, transsonische Strömung um ein Profil, Stoss, Wellenwiderstand, Pfeilung, Tragflügel.
// Strömung: volle Potentialgleichung in konformen Koordinaten um das Profil, erhaltend, mit rückwärts gemischter Dichte im Überschall (künstliche Dichte),
// gelöst mit Linienrelaxation. Längen in Flügeltiefen, Geschwindigkeiten durch die Anströmung. Der Auftrieb ist vorgegeben, der Anstellwinkel stellt sich ein.
const SW = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
  const tab = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1]; };
  /* ---------- Profile: Messpunkte in Prozent der Tiefe ---------- */
  // NACA 64₁A212: NACA Report 903, Tafel VI [Ort oben, Höhe oben, Ort unten, Höhe unten]
  const N64 = [[0, 0, 0, 0], [.409, 1.013, .591, -.901], [.648, 1.233, .852, -1.075], [1.135, 1.580, 1.365, -1.338], [2.365, 2.225, 2.635, -1.803], [4.849, 3.145, 5.151, -2.423], [7.343, 3.846, 7.657, -2.874], [9.842, 4.432, 10.158, -3.240], [14.849, 5.358, 15.151, -3.796], [19.862, 6.060, 20.138, -4.200], [24.880, 6.584, 25.120, -4.482], [29.900, 6.956, 30.100, -4.660], [34.922, 7.189, 35.078, -4.741], [39.946, 7.272, 40.054, -4.714], [44.970, 7.177, 45.030, -4.549], [49.993, 6.935, 50.007, -4.275], [55.015, 6.570, 54.985, -3.918], [60.034, 6.103, 59.966, -3.499], [65.050, 5.544, 64.950, -3.034], [70.064, 4.903, 69.936, -2.537], [75.075, 4.197, 74.925, -2.037], [80.090, 3.433, 79.910, -1.563], [85.088, 2.601, 84.912, -1.159], [90.062, 1.751, 89.938, -.771], [95.032, .888, 94.968, -.398], [100, .025, 100, -.025]];
  // NASA SC(2)-0712: NASA TP-2969, Tafel XVIII [Ort, Höhe oben, Höhe unten]
  const S12 = [[0, 0, 0], [.2, .92, -.92], [.5, 1.41, -1.41], [1, 1.90, -1.90], [2, 2.52, -2.52], [3, 2.94, -2.94], [4, 3.27, -3.27], [5, 3.54, -3.53], [6, 3.77, -3.76], [8, 4.15, -4.14], [10, 4.46, -4.45], [12, 4.71, -4.72], [14, 4.94, -4.95], [17, 5.22, -5.23], [20, 5.44, -5.46], [24, 5.67, -5.69], [28, 5.84, -5.85], [32, 5.94, -5.95], [36, 6.00, -5.98], [40, 6.01, -5.96], [44, 5.98, -5.86], [48, 5.90, -5.67], [52, 5.77, -5.37], [56, 5.59, -4.96], [60, 5.37, -4.43], [64, 5.08, -3.82], [68, 4.72, -3.15], [72, 4.28, -2.44], [76, 3.76, -1.74], [80, 3.16, -1.10], [84, 2.48, -.59], [87, 1.92, -.38], [90, 1.31, -.34], [93, .65, -.49], [96, -.07, -.87], [98, -.60, -1.26], [100, -1.17, -1.77]];
  // glatte Kurve über √x (runde Nase), kubisch ohne Überschwingen
  function spline(P) { const X = P.map(p => Math.sqrt(p[0] / 100)), Y = P.map(p => p[1] / 100), n = X.length, h = [], d = [], m = []; for (let i = 0; i < n - 1; i++) { h[i] = X[i + 1] - X[i]; d[i] = (Y[i + 1] - Y[i]) / h[i]; } m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = (h[i] * d[i - 1] + h[i - 1] * d[i]) / (h[i] + h[i - 1]); return x => { const s = Math.sqrt(clamp(x, 0, 1)); let a = 0, b = n - 1; while (b - a > 1) { const c = (a + b) >> 1; if (X[c] > s) b = c; else a = c; } const u = (s - X[a]) / h[a], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * Y[a] + (u3 - 2 * u2 + u) * h[a] * m[a] + (3 * u2 - 2 * u3) * Y[a + 1] + (u3 - u2) * h[a] * m[a + 1]; }; }
  const nU = spline(N64.map(p => [p[0], p[1]])), nL = spline(N64.map(p => [p[2], p[3]])), sU = spline(S12.map(p => [p[0], p[1]])), sL = spline(S12.map(p => [p[0], p[2]]));
  // halbe Dicke und Wölbung beider Profile. Das überkritische ist an der Hinterkante nach unten gezogen: für die Wölbung zählt die Linie Nase bis Hinterkante.
  const nT = x => (nU(x) - nL(x)) / 2, nC = x => (nU(x) + nL(x)) / 2, sT = x => (sU(x) - sL(x)) / 2, sC = x => (sU(x) + sL(x)) / 2;
  // Eigenes Profil: t Dicke (0.12 = 12 %), a flacher Rücken und runde Nase (0 klassisch … 1 überkritisch), b Wölbung hinten (0 … 1.4)
  function foil(p) { const t = p.t / 0.12, a = p.a, b = p.b, T = x => lerp(nT(x), sT(x), a) * t, C = x => nC(x) * (1 - b) + sC(x) * b; return { p, T, C, up: x => C(x) + T(x), lo: x => C(x) - T(x) }; }
  const NACA = foil({ t: 0.12, a: 0, b: 0 }), SC = foil({ t: 0.12, a: 1, b: 1 });
  const noseR = f => { const x = 0.002, h = f.T(x); return h * h / (2 * x); };          // Radius der Nase aus der Dicke dicht dahinter

  /* ---------- Machzahlen ---------- */
  const G = 1.4, isen = (Ml, M) => (Math.pow((1 + 0.2 * M * M) / (1 + 0.2 * Ml * Ml), 3.5) - 1) / (0.7 * M * M);
  const machCp = (cp, M) => { const r = Math.max(0.03, 1 + 0.7 * M * M * cp); return Math.sqrt(Math.max(0, 5 * ((1 + 0.2 * M * M) * Math.pow(r, -2 / 7) - 1))); }, cpStar = M => isen(1, M);
  const shock = m1 => { if (m1 <= 1) return { m2: m1, p0: 1, p: 1 }; const q = m1 * m1, p = (2.8 * q - 0.4) / 2.4, r = 2.4 * q / (0.4 * q + 2); return { m2: Math.sqrt((1 + 0.2 * q) / (1.4 * q - 0.2)), p, p0: Math.pow(r, 3.5) * Math.pow(p, -2.5) }; };
  const M1SEP = 1.3;                                                                       // ab hier löst sich die Grenzschicht hinter dem Stoss ab

  /* ---------- Netz: konforme Abbildung des Profils auf einen Kreis (Kármán-Trefftz für die Hinterkante, dann Theodorsen) ----------
     ω läuft von der Hinterkante über die Oberseite zur Nase und unten zurück, s = ln r nach aussen. In diesen Koordinaten heisst die Strömung
     (ρ Φ_ω)_ω + (ρ Φ_s)_s = 0 mit der Geschwindigkeit |∇Φ| / H. Keine Näherung für kleine Störungen. */
  const N = 224, K = 34, DW = 2 * Math.PI / N, SG = (() => { const s = [0]; let d = DW * 0.9; for (let k = 1; k < K; k++) { s.push(s[k - 1] + d); d *= 1.058; } return Float64Array.from(s); })();
  const AFT = 0.80;                                                                        // die Grenzschicht nimmt hinten einen Teil der Wölbung weg (Lehrwert)
  function grid(f) {
    if (f._g) return f._g; const n = 260, P = [], tT = f.T(1), T = x => Math.max(0, f.T(x) - tT * x), cT = f.C(1), C = x => { const c = f.C(x) - cT * x; return x < 0.55 ? c : c * lerp(1, AFT, sm(x, 0.55, 1)); };
    for (let i = 0; i <= n; i++) { const x = (1 + Math.cos(Math.PI * i / n)) / 2; P.push([x, C(x) + T(x)]); } for (let i = n - 1; i >= 0; i--) { const x = (1 + Math.cos(Math.PI * i / n)) / 2; P.push([x, C(x) - T(x)]); }
    const m = P.length, e = Math.atan2(P[2][1] - P[0][1], P[0][0] - P[2][0]) + Math.atan2(P[0][1] - P[m - 3][1], P[0][0] - P[m - 3][0]) * 1, tau = clamp(e, 0.01, 0.6), kt = 2 - tau / Math.PI, r0 = noseR(f) / 2, ce = (1 + r0) / 2, h2 = (1 - r0) / 2 / kt;    // z = ce + h2·Z, Singularitäten bei Z = ±kt
    // Winkel von der Nase aus stetig verfolgen (der Schnitt liegt im Profil)
    const AN = P.map(p => Math.atan2(p[1] / h2, (p[0] - ce) / h2 - kt) - Math.atan2(p[1] / h2, (p[0] - ce) / h2 + kt)), fix = (a, r) => { while (a - r > Math.PI) a -= 2 * Math.PI; while (a - r < -Math.PI) a += 2 * Math.PI; return a; }; AN[n] = 0; for (let i = n - 1; i > 0; i--) AN[i] = fix(AN[i], AN[i + 1]); for (let i = n + 1; i < m - 1; i++) AN[i] = fix(AN[i], AN[i - 1]);
    const Q = P.map((p, i) => { if (i === 0 || i === m - 1) return [1, 0]; const X = (p[0] - ce) / h2, Y = p[1] / h2, q = Math.exp(Math.log(Math.hypot(X - kt, Y) / Math.hypot(X + kt, Y)) / kt), wx = q * Math.cos(AN[i] / kt), wy = q * Math.sin(AN[i] / kt), dx = 1 - wx, dy = -wy, dd = dx * dx + dy * dy; return [((1 + wx) * dx + wy * dy) / dd, (wy * dx - (1 + wx) * dy) / dd]; });
    let cx = 0, cy = 0, ar = 0; for (let i = 0; i < m - 1; i++) { const a = Q[i], b = Q[i + 1], w = a[0] * b[1] - b[0] * a[1]; ar += w; cx += (a[0] + b[0]) * w; cy += (a[1] + b[1]) * w; } cx /= 3 * ar; cy /= 3 * ar;
    const th = [], lr = []; for (let i = 0; i < m; i++) { let t = Math.atan2(Q[i][1] - cy, Q[i][0] - cx); if (i) { while (t < th[i - 1] - 0.5) t += 2 * Math.PI; } th.push(t); lr.push(Math.log(Math.hypot(Q[i][0] - cx, Q[i][1] - cy))); }
    const per = t => { while (t < th[0]) t += 2 * Math.PI; while (t >= th[m - 1]) t -= 2 * Math.PI; let a = 0, b = m - 1; while (b - a > 1) { const c = (a + b) >> 1; if (th[c] > t) b = c; else a = c; } return lerp(lr[a], lr[b], (t - th[a]) / Math.max(1e-9, th[b] - th[a])); };
    const MF = N / 2 - 1, A = new Float64Array(MF + 1), B = new Float64Array(MF + 1), CS = new Float64Array(N), SN = new Float64Array(N); for (let i = 0; i < N; i++) { CS[i] = Math.cos(i * DW); SN[i] = Math.sin(i * DW); } let ep = new Float64Array(N).fill(th[0]), dl = th[0];
    for (let q = 0; q < 60; q++) { const ps = Array.from({ length: N }, (_, i) => per(i * DW + ep[i])); for (let k = 0; k <= MF; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const j = i * k % N; a += ps[i] * CS[j]; b += ps[i] * SN[j]; } A[k] = a / N * (k ? 2 : 1); B[k] = b / N * (k ? 2 : 1); } const c = new Float64Array(N); for (let i = 0; i < N; i++) { let v = 0; for (let k = 1; k <= MF; k++) { const j = i * k % N; v += B[k] * CS[j] - A[k] * SN[j]; } c[i] = v; } dl = th[0] - c[0]; let er = 0; for (let i = 0; i < N; i++) { const v = c[i] + dl; er = Math.max(er, Math.abs(v - ep[i])); ep[i] += 0.6 * (v - ep[i]); } if (er < 1e-7) break; }
    // Netzpunkte und Massstab H = |dz/d(s + iω)|
    const X = new Float64Array(N * K), Y = new Float64Array(N * K), H = new Float64Array(N * K);
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { let u = SG[k] + A[0], v = i * DW + dl, du = 1, dv = 0; const g = Math.exp(-SG[k]); let gn = 1; for (let q = 1; q <= MF; q++) { gn *= g; if (gn < 1e-9) break; const j = i * q % N, c = CS[j], s = SN[j], re = A[q] * c + B[q] * s, im = B[q] * c - A[q] * s; u += gn * re; v += gn * im; du -= q * gn * re; dv -= q * gn * im; }
      const r = Math.exp(u), wx = r * Math.cos(v), wy = r * Math.sin(v), zx = cx + wx, zy = cy + wy; // ζ; w = (ζ−1)/(ζ+1)
      const n1 = Math.hypot(zx - 1, zy), n2 = Math.hypot(zx + 1, zy); let an = Math.atan2(zy, zx - 1) - Math.atan2(zy, zx + 1); an = fix(an, 0); const l = kt * Math.log(Math.max(1e-12, n1) / n2), a = kt * an, q = Math.exp(l), gx = q * Math.cos(a), gy = q * Math.sin(a), dx = 1 - gx, dy = -gy, dd = dx * dx + dy * dy, Zx = kt * ((1 + gx) * dx + gy * dy) / dd, Zy = kt * (gy * dx - (1 + gx) * dy) / dd, o = i * K + k; X[o] = ce + h2 * Zx; Y[o] = h2 * Zy;
      H[o] = h2 * Math.hypot(Zx * Zx - Zy * Zy - kt * kt, 2 * Zx * Zy) / Math.max(1e-12, Math.hypot(zx * zx - zy * zy - 1, 2 * zx * zy)) * r * Math.hypot(du, dv); }
    { const o = 0; X[o] = ce + h2 * kt; Y[o] = 0; H[o] = H[K] * 0.5; }
    const R = Math.exp(A[0]) * h2; let ile = 0; for (let i = 0; i < N; i++) if (X[i * K] < X[ile * K]) ile = i;
    // Auftrieb im Bild: Sehnenlinie dreht um den kleinen Betrag, den die Hinterkante tiefer liegt
    return f._g = { X, Y, H, R, dl, ile, cT, tT, tau };
  }
  function make() { return { ph: new Float64Array(N * K), rh: new Float64Array(N * K), al: 0, M: 0, CL: 0, it: 0, res: 1 }; }
  const tb = new Float64Array(K), tc = new Float64Array(K), td = new Float64Array(K);
  // n Durchgänge. S Zustand, f Profil, M Machzahl, CL Auftriebsbeiwert
  const pw = x => { const y = x < 0.08 ? 0.08 : x; return y * y * Math.sqrt(y); }, CW = new Float64Array(N), SWN = new Float64Array(N), EE = Float64Array.from(SG, s => Math.exp(s) + Math.exp(-s)), HM = Float64Array.from(SG, (s, k) => k && k < K - 1 ? 1 / (2 * (SG[k + 1] - SG[k - 1])) : 0), dS = Float64Array.from(SG, (s, k) => k < K - 1 ? SG[k + 1] - s : 1); for (let i = 0; i < N; i++) { CW[i] = Math.cos(i * DW); SWN[i] = Math.sin(i * DW); }
  const PH = new Float64Array((N + 2) * K);
  function relax(S, f, M, CL, n) {
    const g = grid(f), { X, Y, H, R, dl, ile } = g, rh = S.rh, Gm = CL / 2, m2 = M * M, B = Math.sqrt(1 - m2), c5 = 0.2 * m2, NK = N * K, mu = S.mu || (S.mu = new Float64Array(NK)), h2 = g.i2 || (g.i2 = Float64Array.from({ length: NK }, (_, o) => { const p = (o + K) % NK, h = (H[o] + H[p]) / 2; return 1 / (h * h); }));
    // Kreisströmung: Φ = R (r + 1/r) cos(ω + δ − α) − Γ/2π·ω  (Γ > 0: Auftrieb nach oben)
    if (!S.init) { S.init = 1; S.al = CL * 0.06; for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) S.ph[i * K + k] = R * EE[k] * Math.cos(i * DW + dl - S.al) - Gm / (2 * Math.PI) * i * DW; S.Gm = Gm; }
    if (S.Gm !== Gm) { for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) S.ph[i * K + k] -= (Gm - S.Gm) / (2 * Math.PI) * i * DW; S.Gm = Gm; } S.M = M; S.CL = CL;
    const w2 = 1 / (DW * DW), om = 1.7, ph = PH, dp = S.dp || (S.dp = new Float64Array(K)); ph.set(S.ph, K);       // Spalte 0 und N + 1: Fortsetzung über die Hinterkante
    const ghost = () => { for (let k = 0; k < K; k++) { ph[k] = ph[NK + k] + Gm; ph[NK + K + k] = ph[K + k] - Gm; } };
    for (let q = 0; q < n; q++) {
      // Fernfeld: Anströmung und Wirbel, mit Mach gestaucht
      { const ca = Math.cos(S.al), sa = Math.sin(S.al); for (let i = 0; i < N; i++) { const o = i * K + K - 1, x = X[o] - 0.4, y = Y[o], xx = x * ca + y * sa, yy = -x * sa + y * ca; let t = Math.atan2(B * yy, xx); if (i > N / 4 && t < 0) t += 2 * Math.PI; if (i > 3 * N / 4 && t < Math.PI) t += 2 * Math.PI; ph[o + K] = (X[o] - 0.5) * ca + Y[o] * sa - Gm / (2 * Math.PI) * t; } }
      ghost();
      // Dichte und Umschalter in der Mitte der Zellkanten in ω-Richtung (i + ½, k)
      for (let o = 0; o < NK; ) for (let k = 0; k < K; k++, o++) { const e = o + 2 * K, p = o + K, fw = (ph[e] - ph[p]) / DW, fs = k > 0 && k < K - 1 ? (ph[p + 1] - ph[p - 1] + ph[e + 1] - ph[e - 1]) * HM[k] : 0, q2 = (fw * fw + fs * fs) * h2[o], c2 = 1 + c5 - c5 * q2, mq = m2 * q2; rh[o] = pw(c2); mu[o] = mq > c2 ? 1 - c2 / mq : 0; }
      let res = 0;
      // Linien mit der Strömung: von der Nase oben zur Hinterkante, dann unten
      for (let z = 0; z < N; z++) {
        const top = z < ile, i = top ? ile - 1 - z : z, up = top ? -K : K, o = i * K, ow = i ? o - K : NK - K; if (z === 0 || z === ile) dp.fill(0);
        for (let k = 0; k < K - 1; k++) {
          const a0 = o + k, b0 = ow + k, pc = a0 + K, p = ph[pc]; let ue = a0 - up, uw = b0 - up; if (ue < 0) ue += NK; else if (ue >= NK) ue -= NK; if (uw < 0) uw += NK; else if (uw >= NK) uw -= NK;
          let re = rh[a0], rw = rh[b0]; const ve = Math.max(mu[a0], mu[ue]), vw = Math.max(mu[b0], mu[uw]); if (ve > 0) re -= Math.min(1, 1.55 * ve) * (re - rh[ue]); if (vw > 0) rw -= Math.min(1, 1.55 * vw) * (rw - rh[uw]);
          let r = (re * (ph[pc + K] - p) - rw * (p - ph[pc - K])) * w2, a = -(re + rw) * w2 / om, lo = 0, hi = 0; const r0 = (rh[a0] + rh[b0]) / 2, r1 = (rh[a0 + 1] + rh[b0 + 1]) / 2;
          if (k === 0) { hi = (r0 + r1) / (dS[0] * dS[0]); r += hi * (ph[pc + 1] - p); } else { const d = (dS[k] + dS[k - 1]) / 2; hi = (r0 + r1) / 2 / dS[k] / d; lo = (r0 + (rh[a0 - 1] + rh[b0 - 1]) / 2) / 2 / dS[k - 1] / d; r += hi * (ph[pc + 1] - p) - lo * (p - ph[pc - 1]); }
          const e = Math.abs(r); if (e > res && i) res = e; let d = -r; const mm = Math.max(mu[a0], mu[b0]); if (mm > 0) { const m = mm * 2.6 * w2; a -= m; d -= m * dp[k]; }
          let b = a - lo - hi; if (k) { const m = lo / tb[k - 1]; b -= m * tc[k - 1]; d -= m * td[k - 1]; } tb[k] = b; tc[k] = hi; td[k] = d;
        }
        let d = 0; for (let k = K - 2; k >= 0; k--) { d = (td[k] - tc[k] * d) / tb[k]; d = d > 0.1 ? 0.1 : d < -0.1 ? -0.1 : d; ph[o + K + k] += d; dp[k] = d; }
        if (i === 0) for (let k = 0; k < K; k++) ph[NK + K + k] = ph[K + k] - Gm; else if (i === N - 1) for (let k = 0; k < K; k++) ph[k] = ph[NK + k] + Gm;
      }
      // glatter Abfluss an der Hinterkante: Φ_ω = 0 bei ω = 0. Der Anstellwinkel folgt, die Strömung dreht mit
      const kf = (ph[2 * K] - ph[0]) / (2 * DW), da = clamp(-kf / (2 * R) * 0.25, -0.01, 0.01), a1 = dl - S.al; { const c1 = Math.cos(a1 - da) - Math.cos(a1), s1 = Math.sin(a1 - da) - Math.sin(a1); for (let i = 0; i < N; i++) { const v = R * (CW[i] * c1 - SWN[i] * s1), o = i * K + K; for (let k = 0; k < K; k++) ph[o + k] += v * EE[k]; } S.al += da; }
      S.dg = kf; S.res = res / w2; S.it++;
    }
    S.ph.set(ph.subarray(K, NK + K)); return S;
  }
  /* ---------- Auswertung ---------- */
  function look(S, f) {
    const g = grid(f), { X, Y, H, ile } = g, ph = S.ph, M = S.M, Gm = S.CL / 2, P = (i, k) => i < 0 ? ph[(i + N) * K + k] + Gm : i >= N ? ph[(i - N) * K + k] - Gm : ph[i * K + k], ml = S.ml || (S.ml = new Float32Array(N * K)), ps = S.ps || (S.ps = new Float32Array(N * K));
    const m2 = M * M, mq = q2 => Math.sqrt(m2 * q2 / Math.max(0.05, 1 + 0.2 * m2 * (1 - q2)));
    // örtliche Machzahl an den Netzpunkten und Stromfunktion (0 auf dem Profil)
    for (let i = 0; i < N; i++) { let s = 0, pv = 0; for (let k = 0; k < K; k++) { const o = i * K + k, fw = (P(i + 1, k) - P(i - 1, k)) / (2 * DW), fs = k === 0 ? 0 : k === K - 1 ? (ph[o] - ph[o - 1]) / (SG[k] - SG[k - 1]) : (ph[o + 1] - ph[o - 1]) / (SG[k + 1] - SG[k - 1]), h = Math.max(1e-5, H[o]), q2 = i === 0 && k === 0 ? 0.6 : (fw * fw + fs * fs) / (h * h); ml[o] = Math.min(2.4, mq(q2)); const v = Math.pow(Math.max(0.08, 1 + 0.2 * m2 * (1 - q2)), 2.5) * fw; if (k) s -= (v + pv) / 2 * (SG[k] - SG[k - 1]); ps[o] = s; pv = v; } } ml[0] = (ml[K] + ml[(N - 1) * K]) / 2;
    const row = up => { const r = []; for (let q = 0; q <= (up ? ile : N - ile); q++) { const i = up ? ile - q : (ile + q) % N, m = ml[i * K]; r.push([X[i * K], isen(m, M), m, i]); } return r; };
    const side = up => {
      const Q = row(up); let m1 = 0, xs = null, xa = null, is = -1, mx = 0; for (const q of Q) if (q[0] > 0.005) mx = Math.max(mx, q[2]); for (let i = 2; i < Q.length - 1; i++) if (Q[i][2] < 1 && Q[i - 1][2] >= 1) { let mm = 0; for (let q = Math.max(0, i - 5); q < i; q++) mm = Math.max(mm, Q[q][2]); if (mm > 1.03 && Q[i][0] > 0.02) { m1 = mm; xs = lerp(Q[i - 1][0], Q[i][0], (Q[i - 1][2] - 1) / (Q[i - 1][2] - Q[i][2])); is = i; } } { const e = Q[Q.length - 6]; if (e[2] >= 1 && (xs === null || xs < 0.9)) { xs = 0.985; m1 = Math.max(...Q.slice(-30).map(q => q[2])); is = Q.length - 4; } }                                       // Stoss an der Hinterkante
      if (xs !== null) for (const q of Q) if (q[2] >= 1) { xa = q[0]; break; }
      const line = [], d = up ? -1 : 1; let cd = 0, h = 0; if (xs !== null) { let i0 = Q[is][3]; for (let k = 0; k < K - 2; k++) { let hit = null; for (let q = 6; q >= -14; q--) { const i = i0 + d * q, a = (i + N) % N, b = (i - d + N) % N; if (ml[a * K + k] < 1 && ml[b * K + k] >= 1) { hit = i; break; } } if (hit === null) break; let mm = 0; for (let q = 1; q <= 5; q++) mm = Math.max(mm, ml[((hit - d * q + N) % N) * K + k]); const a = ((hit - d + N) % N) * K + k, b = ((hit + N) % N) * K + k, u = (ml[a] - 1) / Math.max(1e-6, ml[a] - ml[b]), x = lerp(X[a], X[b], u), y = lerp(Y[a], Y[b], u); line.push([x, y, mm]); if (k) { const l = line[k - 1]; cd += (1 - shock((mm + l[2]) / 2).p0) * Math.abs(y - l[1]); h = Math.abs(y - line[0][1]); } i0 = hit; } }
      return { P: Q, xs, xa, m1, mx, h, line, cd: cd * Math.pow(1 + 0.2 * m2, 3.5) / (0.7 * m2) }; };
    const U = side(true), L = side(false); let cl = 0, cm = 0, aft = 0; for (const [Q, s] of [[U.P, -1], [L.P, 1]]) for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], d = b[0] - a[0], x = (a[0] + b[0]) / 2, q = s * (a[1] + b[1]) / 2 * d; cl += q; cm += q * x; if (x > 0.6) aft += q; }
    const cdw = U.cd + L.cd, mm = Math.max(U.m1, L.m1), sep = sm(mm, M1SEP - 0.01, M1SEP + 0.14), cdv = 0.0085 + 0.02 * sep; return { M, CL: S.CL, al: S.al * 180 / Math.PI, U, L, cp: cm / cl, cm: -(cm - 0.25 * cl), aft: aft / cl, cl, cdw, cd: cdv + cdw, sep, buffet: mm >= M1SEP };
  }
  function solve(f, M, CL, o) { const S = (o && o.S) || make(), n = (o && o.n) || 1600, i0 = S.it; while (S.it - i0 < n) { relax(S, f, M, CL, 20); if (S.res < (o && o.eps || 1.5e-5) && Math.abs(S.dg) < 4e-4) break; } S.n = S.it - i0; return S; }
  return { clamp, sm, lerp, tab, NACA, SC, foil, noseR, machCp, cpStar, isen, shock, M1SEP, N, K, SG, DW, grid, make, relax, look, solve };
})();
if (typeof module !== 'undefined') module.exports = SW;
