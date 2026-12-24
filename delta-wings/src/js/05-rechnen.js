// Rechenkern (auch mit node prüfbar): Vorderkantenwirbel an schlanken Flügeln.
// Auftrieb nach Polhamus (Anteil der Umströmung und Anteil der Wirbel), Platzen der Wirbel nach den Messungen von Wentz und Kohlman (NASA CR-98737),
// Querströmung um eine flache Platte mit zwei Wirbeln (Joukowski-Abbildung, glatter Abfluss an beiden Kanten), Saugdruck, Schiebeflug, Rollschwingung,
// Langsamflug der Concorde, Bodeneffekt, Strake-Wirbel der F/A-18.
// Achsen: x ab Flügelspitze vorn nach hinten, y nach rechts, z nach oben; Fluggeschwindigkeit 1.
const DL = (() => {
  const PI = Math.PI, D = PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };

  /* ---------- Platzen: Anstellwinkel, bei dem der Platzpunkt an der Hinterkante, bei 50 %, bei 25 % der Tiefe und ganz vorn liegt (abgelesen aus CR-98737, Bilder 6 und 7) ---------- */
  const BD = { 1: [[45, 9], [55, 11], [60, 13.5], [65, 19.5], [70, 29], [75, 36], [80, 38], [85, 38]], 0.5: [[45, 12], [52, 14], [60, 19.5], [65, 24.5], [70, 31.5], [75, 38], [80, 39.8]], 0.25: [[45, 14.5], [52, 17], [60, 24.5], [65, 30], [70, 36], [75, 46], [80, 50.5]], 0: [[45, 21], [55, 28], [60, 34], [65, 39], [70, 47.5], [75, 54], [80, 62]] };
  // Platzpunkt als Anteil der Tiefe ab der Spitze: > 1 liegt hinter dem Flügel
  const fromT = (T, al) => { if (al <= T[0][0]) return 1 + (T[0][0] - al) * 0.12; for (let i = 1; i < T.length; i++) if (al <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (al - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return 0; };
  const burst = (sw, al) => fromT([1, 0.5, 0.25, 0].map(k => [tab(BD[k], sw), k]), al), alTE = sw => tab(BD[1], sw);
  const OGEE = [[18, 1], [25, 0.6], [31, 0.4], [38, 0.2], [51, 0]], burstOgee = al => fromT(OGEE, al);   // geschwungener Flügel, Bild 4.7

  /* ---------- Auftrieb ---------- */
  const KV = 3.2, kp = sw => { const A = 4 / Math.tan(sw * D); return 2 * PI * A / (2 + Math.sqrt(A * A * (1 + (Math.tan(sw * D) / 2) ** 2) + 4)); };
  const loss = xb => xb >= 1 ? 0 : 0.72 * Math.pow(1 - xb, 2.6);          // verlorener Anteil des Wirbelauftriebs, angepasst an die gemessenen Höchstwerte
  // Runde Vorderkante: der Wirbel beginnt weiter hinten und wandert mit dem Anstellwinkel nach vorn
  const onset = (al, round) => round ? clamp(1.05 - (al - 7) / 15, 0, 1.05) : 0;
  function parts(Kp, Kv, al, xb, xo, over) { const a = al * D, p = Kp * Math.sin(a) * Math.cos(a) ** 2, v0 = Kv * Math.cos(a) * Math.sin(a) ** 2, v = v0 * (1 - loss(xb)) * (1 - xo * xo) * (1 - 0.75 * sm(over, 0, 14)); return { p, v, v0, CL: p + v }; }
  function delta(sw, al, round) { const xb = burst(sw, al), xo = onset(al, round), q = parts(kp(sw), KV, al, xb, xo, al - tab(BD[0], sw)); q.xb = xb; q.xo = xo; q.CD = 0.012 + q.CL * Math.tan(al * D) * (round ? lerp(0.55, 1, 1 - xo) : 1); q.cp = 0.60 - 0.10 * loss(xb) / 0.72 * q.v / Math.max(0.05, q.CL); return q; }
  const straight = al => { const c = 0.082 * (al + 0), k = sm(al, 13, 21); return lerp(c, 0.72 + 0.004 * al, k); };   // gerader Flügel zum Vergleich
  const best = sw => { let m = 0, a = 0; for (let x = 5; x < 60; x += 0.25) { const c = delta(sw, x).CL; if (c > m) { m = c; a = x; } } return { al: a, CL: m }; };

  /* ---------- Schiebeflug: jede Seite mit ihrer eigenen wirksamen Pfeilung; beta > 0: Wind von rechts ---------- */
  function slip(sw, al, beta, round) {
    const s = sd => { const e = clamp(sw - sd * beta, 45, 85), xb = burst(e, al), xo = onset(al, round), q = parts(kp(sw), KV * (1 + 0.011 * sd * beta), al, 1, xo, 0), v = q.v * (1 - 0.72 * Math.pow(clamp(1 - xb, 0, 1), 1.3)); return { sw: e, xb, xo, L: q.p + v, v }; }, r = s(1), l = s(-1);
    return { r, l, roll: (l.L - r.L) / (l.L + r.L) };                      // > 0: rollt nach rechts, in den Wind
  }

  /* ---------- Rollschwingung (Wing Rock): Grenzzyklus für sehr schlanke Flügel ---------- */
  const rockAmp = (sw, al) => 41 * sm(sw, 72, 79) * sm(al, 20, 29) * (1 - 0.8 * sm(al, 40, 52));   // Ausschlag in Grad; 41° bei 80° Pfeilung und 30° gemessen (Arena)
  function rockStep(z, dt, sw, al) { const A = rockAmp(sw, al) * D, w = 2 * PI / 2.6, mu = A > 0.02 ? 1.1 : -1.6, n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let i = 0; i < n; i++) { const e = A > 0.02 ? (z.p * z.p + z.q * z.q / (w * w)) / (A * A) : 0; z.q += (-w * w * z.p + mu * (1 - e) * z.q) * h; z.p += z.q * h; } return z; }

  /* ---------- Querströmung ---------- */
  const c = { m: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], i: a => { const d = a[0] * a[0] + a[1] * a[1] || 1e-12; return [a[0] / d, -a[1] / d]; }, q: a => { const r = Math.hypot(a[0], a[1]), x = Math.sqrt(Math.max(0, (r + a[0]) / 2)), y = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [x, a[1] < 0 ? -y : y]; } };
  const om = (y, z, s) => { const r = c.m(c.q([y - s, z]), c.q([y + s, z])); return [(y + r[0]) / s, (z + r[1]) / s]; };
  const hk = (o, k) => { const n2 = k[0] * k[0] + k[1] * k[1], a = c.i([o[0] - k[0], o[1] - k[1]]), b = c.i([o[0] - k[0] / n2, o[1] - k[1] / n2]), d = c.i(o); return [a[0] - b[0] + d[0], a[1] - b[1] + d[1]]; };
  // Zirkulation beider Wirbel aus dem glatten Abfluss an beiden Kanten
  function gammas(s, V, r, l) { const R = om(r[0], r[1], s), L = om(l[0], l[1], s), a = hk([1, 0], R)[0], b = hk([1, 0], L)[0], e = hk([-1, 0], R)[0], f = hk([-1, 0], L)[0], q = -2 * PI * V * s, d = a * f - b * e; return Math.abs(d) < 1e-9 ? [0, 0] : [q * (f - b) / d, q * (a - e) / d]; }
  // Geschwindigkeit [v, w] quer zum Flügel; W = [y, z, Γ, Kernradius] je Wirbel, pl: Anteil der Platte (0 hinter dem Flügel)
  function cross(y, z, s, V, W, pl) {
    let v = 0, w = 0; if (pl > 0) {
      const o = om(y, z, s), o2 = c.i(c.m(o, o)), t = [0, 0]; t[1] = -V * s / 2 * (1 + o2[0]); t[0] = V * s / 2 * o2[1];
      for (const k of W) { const h = hk(o, om(k[0], k[1], s)), g = k[2] / (2 * PI); t[0] += g * h[1]; t[1] -= g * h[0]; }
      const dn = [s / 2 * (1 - o2[0]), -s / 2 * o2[1]], m = Math.hypot(dn[0], dn[1]), lim = 0.10 * s; if (m < lim) { const f = lim / Math.max(m, 1e-9); dn[0] *= f; dn[1] *= f; } const u = c.m(t, c.i(dn)); v += pl * u[0]; w -= pl * u[1];
      for (const k of W) { const dy = y - k[0], dz = z - k[1], r2 = dy * dy + dz * dz + 1e-9, e = Math.exp(-r2 / (k[3] * k[3])), g = k[2] / (2 * PI) * e / r2 * pl; v += g * dz; w -= g * dy; }
    }
    if (pl < 1) { w += (1 - pl) * V; for (const k of W) { const dy = y - k[0], dz = z - k[1], r2 = dy * dy + dz * dz + 1e-9, g = (1 - pl) * k[2] / (2 * PI) * (1 - Math.exp(-r2 / (k[3] * k[3]))) / r2; v -= g * dz; w += g * dy; } }
    return [v, w];
  }
  // Strömungsfeld eines Flügels. o: { s(x) halbe Spannweite, len Tiefe, al, beta, xb: [links, rechts] Platzpunkt (Anteil), xo, tail, core(x, Seite) (sonst aus der Pfeilung), xk: Ende der Kante, die den Wirbel speist }
  function field(o) {
    const N = 90, M = 60, a = o.al * D, b = (o.beta || 0) * D, U = Math.cos(a) * Math.cos(b), V = Math.sin(a) * Math.cos(b), Vy = -Math.sin(b), L = o.len, X1 = L + o.tail, st = [], xk = o.xk || L;
    let G = [0, 0]; const pos = (x, sd) => { if (o.core) return o.core(x, sd); const s = o.s(x), e = Math.atan(s / Math.max(x, 1e-6)), k = Math.tan(a) / Math.tan(clamp(e + sd * b, 0.05, 1.2)); return [sd * s * lerp(0.84, 0.66, sm(k, 0, 2)), s * (0.07 + 0.17 * Math.min(k, 2.2))]; };
    const grow = (x, i) => sm(x / L, o.xb[i] - 0.02, o.xb[i] + 0.30);
    for (let i = 0; i <= N; i++) { const x = L * Math.max(0.004, i / N), s = Math.max(o.s(x), 1e-4), r = pos(x, 1), l = pos(x, -1); if (x <= xk) { G = gammas(s, V, r, l); const f = o.xo ? sm(x / L, o.xo - 0.06, o.xo + 0.10) : 1; G = [G[0] * f, G[1] * f]; } const rc = k => (o.rc || 0.15) * (o.core ? o.s(Math.min(x, xk)) : s) * (1 + 2.2 * grow(x, k)); st.push({ x, s, pl: 1, W: [[r[0], r[1], G[0], rc(1)], [l[0], l[1], G[1], rc(0)]], bu: [grow(x, 0), grow(x, 1)] }); }
    // hinter dem Flügel: freies Wirbelpaar, das sich selbst mitnimmt
    const e = st[N], h = o.tail / M; let W = e.W.map(k => k.slice()); for (let i = 1; i <= M; i++) { const x = L + i * h, v = W.map((k, j) => { const q = W[1 - j], dy = k[0] - q[0], dz = k[1] - q[1], r2 = dy * dy + dz * dz, g = q[2] / (2 * PI) / r2; return [Vy - g * dz, V + g * dy]; }); W = W.map((k, j) => [k[0] + v[j][0] / U * h, k[1] + v[j][1] / U * h, k[2], (o.rc || 0.15) * (o.core ? o.s(xk) : e.s) * (1 + 2.2 * grow(x, 1 - j))]); st.push({ x, s: e.s, pl: 1 - sm(i * h / L, 0, 0.22), W, bu: [grow(x, 0), grow(x, 1)] }); }
    const T = { s: 0, pl: 0, W: [[0, 0, 0, 0], [0, 0, 0, 0]], bu: [0, 0] };
    const at = x => { let i, u; if (x <= L) { const q = clamp(x / L * N, 0, N - 1e-6); i = Math.floor(q); u = q - i; } else { const q = clamp((x - L) / h, 0, M - 1e-6); i = Math.floor(q); u = q - i; i += N; } const p = st[i], n = st[i + 1]; T.s = lerp(p.s, n.s, u); T.pl = lerp(p.pl, n.pl, u); for (let k = 0; k < 2; k++) { for (let j = 0; j < 4; j++) T.W[k][j] = lerp(p.W[k][j], n.W[k][j], u); T.bu[k] = lerp(p.bu[k], n.bu[k], u); } return T; };
    const vel = (x, y, z) => { if (x <= 0) return [Vy / U, V / U]; const q = at(x), w = cross(y, z, q.s, V, q.W, q.pl); return [(w[0] + Vy) / U, w[1] / U]; };
    return { at, vel, U, V, Vy, L, X1, st, pos, grow };
  }
  // Stromfaden durch (x0, y0, z0): nach vorn bis -lead, nach hinten bis zum Ende; out füllt n Punkte [x, y, z, Platzgrad]
  function line(F, x0, y0, z0, lead, n, out, o0, z1, kk) {
    const back = 34, K = kk || 3, A = []; let x = x0, y = y0, z = z0; const hb = x0 / 26; for (let i = 0; i < 26; i++) { const v = F.vel(x, y, z), xm = x - hb / 2, w = F.vel(Math.max(xm, 1e-4), y - v[0] * hb / 2, z - v[1] * hb / 2); x -= hb; y -= clamp(w[0], -3, 3) * hb; z -= clamp(w[1], -3, 3) * hb; A.push([x, y, z]); }
    for (let i = 1; i <= back - 26; i++) { const d = lead * i / (back - 26); A.push([x - d, y - F.Vy / F.U * d, z - F.V / F.U * d]); } A.reverse(); let k = o0; const put = (a, b, c, d) => { out[k++] = a; out[k++] = b; out[k++] = c; out[k++] = d; }; for (const p of A) put(p[0], p[1], p[2], 0); put(x0, y0, z0, 0);
    x = x0; y = y0; z = z0; const m = n - back - 1; for (let i = 0; i < m; i++) { const h = (F.X1 - x0) / m / K; for (let j = 0; j < K; j++) { const up = z > 0, v = F.vel(x, y, z), w = F.vel(x + h / 2, y + v[0] * h / 2, z + v[1] * h / 2); y += w[0] * h; z += w[1] * h; x += h; if (x < F.L && Math.abs(y) < F.at(x).s * 0.98) { const g = z1 || 0.004 * F.L; if (up && z < g) z = g; if (!up && z > -g) z = -g; } } const q = F.at(x), i1 = y < 0 ? 1 : 0, W = q.W[i1], r = Math.hypot(y - W[0], z - W[1]); put(x, y, z, q.bu[1 - i1] * (1 - sm(r, 0.55 * q.s, 1.1 * q.s))); }
  }

  /* ---------- Saugdruck auf der Oberseite: −cp bei x/Tiefe und η = y / örtliche halbe Spannweite. Fläche unter der Kurve = Auftrieb aus parts ---------- */
  function suction(q, sd, u, eta) { const e = Math.abs(eta), te = 1 - sm(u, 0.72, 1) * 0.72, k = q.k0 / Math.sqrt(1 - Math.min(e, 0.995) ** 2 + 0.06), after = sm(u, q.xb[sd] - 0.03, q.xb[sd] + 0.18), on = q.xo ? sm(u, q.xo - 0.06, q.xo + 0.1) : 1, sg = lerp(0.105, 0.26, after), g = Math.exp(-(((e - q.y0) / sg) ** 2)), e2 = 0.28 * Math.exp(-(((e - 0.93) / 0.045) ** 2)) * (1 - after); return te * (k + on * q.v[sd] * (g + e2) / (sg * 1.77) * (1 - 0.62 * after)); }
  const suc = (r, y0) => ({ k0: 0.55 * r.p / 1.45, v: [r.vl === undefined ? r.v0 * 1.15 : r.vl, r.vr === undefined ? r.v0 * 1.15 : r.vr], xb: r.xbs, xo: r.xo || 0, y0 });

  /* ---------- Concorde im Langsamflug ---------- */
  const CO = { S: 358.25, b: 25.6, kp: 2.0, kv: 3.4, cd0: 0.008, gear: 0.020, k: 0.85, shaker: 16.5, onset: 6.5, tilt: 3 }, KT = 0.514444, RHO = 1.225, G0 = 9.80665;
  const coCL = al => parts(CO.kp, CO.kv, al, burstOgee(al), 0, al - 51);
  const coAl = CL => { let a = 0, b = 31; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (coCL(m).CL < CL) a = m; else b = m; } return (a + b) / 2; };
  function slow(kt, t, gear) { const V = kt * KT, q = 0.5 * RHO * V * V, CL = t * 1000 * G0 / (q * CO.S), al = coAl(CL), r = coCL(al), CD = CO.cd0 + (gear ? CO.gear : 0) + CO.k * CL * Math.tan(al * D); return { CL, al, v: r.v / r.CL, CD, LD: CL / CD, Dn: q * CO.S * CD, W: t * 1000 * G0, ok: CL < coCL(31).CL }; }
  const slowV = (al, t) => Math.sqrt(t * 1000 * G0 / (0.5 * RHO * CO.S * coCL(al).CL)) / KT;
  // Bodeneffekt: h = Höhe der Haupträder (m); Mehrauftrieb und Moment (Lehrwerte)
  const ground = h => { const k = Math.exp(-h / 8.5); return { L: 1 + 0.22 * k, D: 1 - 0.25 * k, m: k }; };

  /* ---------- F/A-18C: Strake-Wirbel. Masse ab Bugspitze, halbe Breite der Strakes und des Flügels ---------- */
  const FX = { x0: 3.45, xk: 8.55, len: 9.2, s: [[3.45, 0.5], [3.8, 0.745], [4.2, 0.85], [5.44, 0.945], [6.9, 1.15], [7.6, 1.275], [8.55, 1.405], [8.9, 1.9], [11.1, 5.7], [30, 5.7]], fin: 14.2, bd: [[12, 18.5], [18, 16], [22, 14.2], [26, 12.6], [30, 11.2], [35, 9.6], [40, 8.2], [50, 5]] };
  const fxBurst = al => tab(FX.bd, al), fxCL = (al, lex) => { const f = clamp(al, 0, 60), a = 0.078 * f, k = sm(f, lex ? 17 : 13, lex ? 45 : 27), b = lex ? 1.95 * Math.sin(Math.min(1.35, f * D * 2)) * 0.93 : 1.3; return lerp(a, b, k); };
  const buffet = al => sm(al, 15, 22) * (1 - 0.45 * sm(al, 32, 42));
  return { D, clamp, lerp, sm, tab, BD, burst, alTE, OGEE, burstOgee, KV, kp, loss, onset, parts, delta, straight, best, slip, rockAmp, rockStep, om, gammas, cross, field, line, suction, suc, CO, KT, coCL, coAl, slow, slowV, ground, FX, fxBurst, fxCL, buffet };
})();
if (typeof module !== 'undefined') module.exports = DL;
