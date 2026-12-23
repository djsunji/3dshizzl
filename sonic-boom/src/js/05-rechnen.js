// Rechenkern, auch mit node prüfbar: Normatmosphäre, Schallstrahlen vom Flugzeug zum Boden, Knallteppich, Überdruck nach Carlson,
// Verschmelzen der Stösse, Querschnittsflächen nach NACA RM SL54J25, Wellenwiderstand. Längen in Metern, x nach vorn, y zur Seite, z nach oben.
const BM = (() => {
  const G = 1.4, RR = 287.053, A0 = 340.294, P0 = 101325, D = Math.PI / 180;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const temp = h => h < 11000 ? 288.15 - 0.0065 * h : h < 20000 ? 216.65 : 216.65 + 0.001 * (h - 20000);
  const a = h => Math.sqrt(G * RR * temp(h));
  const pres = h => h < 11000 ? P0 * Math.pow(temp(h) / 288.15, 5.25588) : h < 20000 ? 22632 * Math.exp(-(h - 11000) / 6341.6) : 5474.9 * Math.pow(216.65 / temp(h), 34.1632);
  const FT = 0.3048, PSF = 47.88;
  const mu = M => Math.asin(Math.min(1, 1 / M)) / D;
  // kleinste Machzahl, bei der der Knall den Boden erreicht: Fluggeschwindigkeit = Schallgeschwindigkeit am Boden
  const cutoff = h => A0 / a(h);

  // Schallstrahl: verlässt das Flugzeug senkrecht zum Machkegel. ph = 0 gerade nach unten, ±90° zur Seite, 180° nach oben.
  // Die waagrechten Anteile der Langsamkeit (px = 1/V, py) bleiben erhalten; der Rest folgt aus der Schallgeschwindigkeit der Schicht.
  function ray(M, h, ph, o) {
    o = o || {}; const V = M * a(h), px = 1 / V, cm = Math.sqrt(1 - 1 / (M * M)), py = cm * Math.sin(ph * D) / a(h); let up = Math.cos(ph * D) < 0, z = h, x = 0, y = 0, t = 0; const P = [[0, 0, h, 0]], top = o.top || h + 9000, dz = o.dz || 50; let hit = false, turned = false;
    for (let i = 0; i < 4000; i++) {
      const s = up ? 1 : -1, zm = z + s * dz / 2; if (!up && z <= 0) { hit = true; break; } if (up && z >= top) break;
      const am = a(Math.max(0, zm)), q = 1 / (am * am) - px * px - py * py;
      if (q <= 1e-13) { if (turned) break; up = !up; turned = true; continue; }                            // Umkehr: ab hier wieder weg
      const st = Math.min(dz, up ? top - z : z) || dz, pz = Math.sqrt(q); z += s * st; x += px / pz * st; y += py / pz * st; t += st / (am * am * pz); P.push([x, y, z, t]);
      if (Math.abs(y) > (o.ymax || 130000) || x > 260000) break;
    }
    return { P, hit, turned, x, y, t, z };
  }
  // Randwinkel des Knallteppichs (streifender Strahl) und Lage am Boden; Integral mit z = u², weil der Strahl am Boden waagrecht wird
  function edge(M, h) {
    const V = M * a(h), q = 1 / (A0 * A0) - 1 / (V * V); if (q <= 0) return null; const cm2 = 1 - 1 / (M * M), s = Math.sqrt(q) * a(h) / Math.sqrt(cm2); const ph = Math.asin(Math.min(1, s)) / D, py = Math.sqrt(q), px = 1 / V; let y = 0, x = 0, t = 0; const n = 1500, U = Math.sqrt(h);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * U, zz = u * u, am = a(zz), w = 1 / (am * am) - 1 / (A0 * A0), pz = Math.sqrt(Math.max(1e-16, w)), d = 2 * u * U / n; y += py / pz * d; x += px / pz * d; t += d / (am * am * pz); }
    return { ph, y, x, t };
  }
  // Strahl, der den Boden im seitlichen Abstand y trifft
  function toY(M, h, y) { const e = edge(M, h); if (!e || y > e.y) return null; let lo = 0, hi = e.ph; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, r = ray(M, h, m); if (r.hit && r.y < y) lo = m; else hi = m; } const r = ray(M, h, lo); return { ph: lo, x: r.x, t: r.t, y }; }
  // wirksame Machzahl zur Seite (Carlson, NASA TP-1122)
  const Me = (M, ph) => M / Math.sqrt(1 + (M * M - 1) * Math.sin(ph * D) ** 2);

  /* ---------- Flugzeuge: Länge und Formbeiwert. Concorde so geeicht, dass 1.94 psf bei Mach 2 in 52 000 ft herauskommt (NASA FS-016) ---------- */
  const AC = {
    conc: { n: 'Concorde', len: 61.66, ks: 0.0698, M: 2.0, ft: 52000, k: 1 },
    fa18: { n: 'F/A-18C', len: 17.07, ks: 0.080, M: 1.4, ft: 36000, k: 1 },
    x59: { n: 'X-59', len: 30.4, ks: 0, M: 1.4, ft: 55000, k: 1 },
  };
  const Kp = m => 1.08 + 0.36 * Math.exp(-(m - 1.15) / 0.35);                                            // geeicht an den Beispielen 1 und 2 im Bericht: 1.10 bei 1.99, 1.42 bei 1.182
  // Überdruck der Bugwelle in Pa und Dauer in s, KR = 2 (harter Boden)
  function boom(ac, M, h, y) {
    const c = typeof ac === 'string' ? AC[ac] : ac; if (M < cutoff(h)) return null; const r = y ? toY(M, h, Math.abs(y)) : { ph: 0 }; if (!r) return null; const m = Me(M, r.ph), he = Math.hypot(h, 0.85 * (y || 0)), b = M * M - 1, l = Math.pow(c.len, 0.75), av = a(h);
    return { dp: Kp(m) * 2 * Math.sqrt(pres(h) * P0) * Math.pow(b, 1 / 8) * Math.pow(he, -0.75) * l * c.ks, dt: 0.85 * 3.42 / av * M / Math.pow(b, 3 / 8) * Math.pow(he, 0.25) * l * c.ks, he, Me: m };
  }

  /* ---------- Flüge: Machzahl über der Zeit ---------- */
  // steady: konstant. acc: beschleunigt durch die Grenzmachzahl. dec: bremst vor der Küste auf Unterschall. X(t) in m, X(0) = x0
  function flight(kind, M, h) {
    const c = a(h), T = kind === 'steady' ? 230000 / Math.max(0.8 * c, M * c) : kind === 'acc' ? 520 : 460, n = 230, dt = T / n, Mc = cutoff(h), L = [];
    const f = t => kind === 'steady' ? M : kind === 'acc' ? mix(1.0, Math.max(M, 1.35), 1 - Math.exp(-t / 170)) : mix(M, 0.93, cl((t - 60) / 190, 0, 1));
    let X = 0; for (let i = 0; i <= n; i++) { const t = i * dt, m = f(t); L.push({ t, M: m, X, V: m * c }); X += f(t + dt / 2) * c * dt; }
    const last = L[n].X, x0 = kind === 'steady' ? -115000 : kind === 'acc' ? -last * 0.42 : -last * 0.56; for (const p of L) p.X += x0; return { kind, M, h, L, T, dt, Mc, x0, at(t) { const u = cl(t / dt, 0, n), i = Math.min(n - 1, Math.floor(u)), k = u - i, p = L[i], q = L[i + 1]; return { t, M: mix(p.M, q.M, k), X: mix(p.X, q.X, k) }; } };
  }
  // Knall gerade unter der Bahn für jeden Sendezeitpunkt: Auftreffort und Zeit
  function under(fl) { return fl.L.map(p => { if (p.M <= fl.Mc * 1.0005) return null; const r = ray(p.M, fl.h, 0); return r.hit ? { x: p.X + r.x, t: p.t + r.t, M: p.M } : null; }); }
  // Brennlinie: kleinster Auftreffort beim Beschleunigen, dort laufen die Strahlen zusammen
  function focus(fl) { if (fl.kind !== 'acc') return null; let b = null; for (const g of under(fl)) if (g && (!b || g.x < b.x)) b = g; return b; }

  /* ---------- Druckwelle vom Flugzeug zum Boden ---------- */
  // Verlauf dicht am Flugzeug: Stösse [Ort ab Nase in Längen, Sprung, Name], dazwischen fällt der Druck. Lehrwerte, keine Messung.
  const NEAR = {
    conc: { s: [[0, 0.42, 'Nose'], [0.20, 0.55, 'Wing'], [0.74, 0.36, 'Engine intakes'], [0.95, 0.62, 'Tail']], end: 1.06 },
    fa18: { s: [[0, 0.55, 'Nose'], [0.17, 0.36, 'Canopy'], [0.34, 0.66, 'Intakes and wing'], [0.80, 0.40, 'Tailplane'], [0.99, 0.62, 'Tail']], end: 1.08 },
    x59: { s: [[0, 0.085, 'Nose'], [0.13, 0.085, ''], [0.26, 0.085, ''], [0.39, 0.085, 'Canard'], [0.52, 0.085, 'Wing'], [0.70, 0.085, ''], [0.83, 0.085, 'Tailplane'], [0.95, 0.085, 'Tail']], end: 1.04, low: 1 },
  };
  const NX = 460, X0 = -0.75, X1 = 2.0, near = {};
  function nearP(id) {
    if (near[id]) return near[id]; const c = NEAR[id], u = new Float64Array(NX), S = c.s, dx = (X1 - X0) / (NX - 1), up = x => { let p = 0; for (const s of S) p += s[1] * (cl((x - s[0]) / 0.012 + 0.5, 0, 1)); return p; }, tot = S.reduce((q, s) => q + s[1], 0);
    // gleichmässiger Abfall zwischen den Stössen, Summe am Ende null; dazu Mittelwert über die Länge null (kein Rest hinter dem Flugzeug)
    const e = S[S.length - 1][0]; for (let i = 0; i < NX; i++) { const x = X0 + i * dx; u[i] = x < -0.01 ? 0 : up(x) - tot * cl(x / e, 0, 1); }
    let I = 0; for (let i = 0; i < NX; i++) I += u[i] * dx; for (let i = 0; i < NX; i++) { const x = X0 + i * dx; if (x > 0 && x < e) u[i] -= I * 6 * (x / e) * (1 - x / e) / e; }
    return near[id] = u;
  }
  // Steiler werden und verschmelzen: hoher Druck läuft schneller (nach vorn, also zu kleinerem x). Lösung der reibungsfreien Burgers-Gleichung
  // nach Hopf und Lax; tau = 0 am Flugzeug, 1 am Boden (gewachsen mit der Wurzel des Abstands)
  const AGE = 3.2;
  function aged(id, d) {
    const u0 = nearP(id), tau = AGE * d; if (tau < 1e-4) return Float64Array.from(u0); const dx = (X1 - X0) / (NX - 1), I = new Float64Array(NX), out = new Float64Array(NX); for (let i = 1; i < NX; i++) I[i] = I[i - 1] + (u0[i] + u0[i - 1]) / 2 * dx;
    for (let i = 0; i < NX; i++) { const x = i * dx; const F = j => I[j] - (x - j * dx) ** 2 / (2 * tau); let b = -1e9, k = i; for (let j = Math.max(0, i - 230); j < Math.min(NX, i + 230); j++) { const f = F(j); if (f > b) { b = f; k = j; } } let e = 0; if (k > 0 && k < NX - 1) { const p = F(k - 1), q = F(k + 1), c = p - 2 * b + q; if (c < -1e-12) e = cl((p - q) / (2 * c), -0.5, 0.5); } out[i] = ((k + e) * dx - x) / tau; }
    return out;
  }
  // Zahl der getrennten Stösse (Drucksprünge nach oben)
  function shocks(u, lim) { const L = []; let i = 1; while (i < NX) { let j = i, s = 0, m = 0; while (j < NX && u[j] - u[j - 1] > 0.002) { const e = u[j] - u[j - 1]; s += e; m += e * (j - 0.5); j++; } if (s > (lim || 0.05)) L.push({ x: X0 + m / s * (X1 - X0) / (NX - 1), s }); i = Math.max(j, i) + 1; } return L; }

  /* ---------- Querschnittsfläche: YF-102 und F-102A, abgelesen aus NACA RM SL54J25, Bild 2 (A/L², x/L) ---------- */
  const lin = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return mix(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
  // glatte Kurve durch die Stützstellen (monotone kubische Stücke)
  const cub = T => { const n = T.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); return x => { if (x <= T[0][0]) return T[0][1]; if (x >= T[n - 1][0]) return T[n - 1][1]; let i = 1; while (T[i][0] < x) i++; const h = T[i][0] - T[i - 1][0], u = (x - T[i - 1][0]) / h, a1 = T[i - 1][1], b = T[i][1]; return a1 + (b - a1) * u * u * (3 - 2 * u) + h * (m[i - 1] * u * (1 - u) ** 2 - m[i] * u * u * (1 - u)); }; };
  const N102 = {
    yf: { L: 125.2 * 5 * 0.0254, nose: 1.8 / 125.2, duct: 0.0017,
      fus: cub([[0, 0], [0.0144, 0], [0.05, 0.0009], [0.10, 0.0027], [0.15, 0.0042], [0.20, 0.0051], [0.22, 0.0058], [0.25, 0.0083], [0.30, 0.0101], [0.35, 0.0106], [0.40, 0.0107], [0.50, 0.0108], [0.60, 0.0108], [0.70, 0.0106], [0.75, 0.0104], [0.80, 0.0100], [0.85, 0.0091], [0.90, 0.0078], [0.95, 0.0061], [1, 0.0041]]),
      wing: cub([[0.38, 0], [0.42, 0.0002], [0.50, 0.0018], [0.60, 0.0038], [0.70, 0.0055], [0.75, 0.0060], [0.78, 0.0061], [0.82, 0.0057], [0.86, 0.0044], [0.90, 0.0018], [0.92, 0.0006], [0.95, 0]]), tail: cub([[0.66, 0], [0.75, 0.0004], [0.80, 0.0008], [0.87, 0.0010], [0.92, 0.0006], [0.95, 0.0001], [0.96, 0]]) },
    fa: { L: 139.7 * 5 * 0.0254, nose: 1.8 / 139.7, duct: 0.0014,
      fus: cub([[0, 0], [0.0129, 0], [0.05, 0.0008], [0.10, 0.0022], [0.15, 0.0034], [0.19, 0.0041], [0.21, 0.0056], [0.24, 0.0071], [0.28, 0.0080], [0.33, 0.0084], [0.40, 0.0084], [0.45, 0.0084], [0.50, 0.0083], [0.55, 0.0079], [0.60, 0.0073], [0.65, 0.0066], [0.70, 0.0060], [0.75, 0.0056], [0.80, 0.0053], [0.85, 0.0050], [0.90, 0.0044], [0.95, 0.0030], [1, 0.0013]]),
      wing: cub([[0.40, 0], [0.45, 0.0004], [0.50, 0.0013], [0.60, 0.0031], [0.70, 0.0049], [0.73, 0.0053], [0.76, 0.0053], [0.80, 0.0047], [0.84, 0.0030], [0.87, 0.0010], [0.89, 0]]), tail: cub([[0.69, 0], [0.80, 0.0005], [0.87, 0.0007], [0.92, 0.0005], [0.96, 0]]) },
  };
  const ductAt = x => cl((x - 0.205) / 0.055, 0, 1);
  // Flächen in m² bei x/L, w = 0 YF-102 … 1 F-102A; ganz: mit Einlaufkanal (so wie von aussen gemessen)
  function area(w, x) { const q = [N102.yf, N102.fa].map(c => { const k = c.L * c.L; return [c.fus(x) * k, ductAt(x) * c.duct * k, c.wing(x) * k, c.tail(x) * k]; }), r = q[0].map((v, i) => mix(v, q[1][i], w)); return { body: r[0] + r[1], wing: r[2], tail: r[3], all: r[0] + r[1] + r[2] + r[3] }; }
  const len102 = w => mix(N102.yf.L, N102.fa.L, w);
  // Druckwiderstand der Rumpf-Flügel-Form über der Machzahl, NACA RM SL54J25, Bild 15 (Raketenmodelle 1:5), Reibung etwa 0.0095
  const CDP = { yf: cub([[0.6, 0], [0.88, 0], [0.90, 0.0008], [0.92, 0.0028], [0.94, 0.0065], [0.96, 0.0135], [0.98, 0.0172], [1.0, 0.0185], [1.05, 0.0184], [1.1, 0.0183], [1.2, 0.0181], [1.3, 0.0177], [1.35, 0.0175], [1.5, 0.0171]]), fa: cub([[0.6, 0], [0.90, 0], [0.92, 0.0008], [0.94, 0.0022], [0.96, 0.0055], [0.975, 0.0105], [1.0, 0.0138], [1.03, 0.0151], [1.05, 0.0154], [1.1, 0.0159], [1.2, 0.0165], [1.3, 0.0163], [1.4, 0.0159], [1.5, 0.0155]]) }, CDF = 0.0095;
  const cdp = (w, M) => mix(CDP.yf(M), CDP.fa(M), w);
  // Wellenwiderstand D/q eines schlanken Körpers aus der Fläche (von Kármán) über eine Fourierreihe von S'(x); S: Funktion auf 0…1, l Länge
  function karman(S, l, N) { N = N || 40; const n = 720; let s = 0; for (let k = 1; k <= N; k++) { let b = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * Math.PI, x = (1 - Math.cos(t)) / 2, e = 1e-4, ds = (S(Math.min(1, x + e)) - S(Math.max(0, x - e))) / (Math.min(1, x + e) - Math.max(0, x - e)) / l; b += ds * Math.sin(k * t) * Math.PI / n; } b *= 2 / Math.PI; s += k * b * b; } return Math.PI / 4 * s; }
  const sears = (Am, x) => Am * Math.pow(Math.max(0, 4 * x * (1 - x)), 1.5);

  /* ---------- Deltaflügel der F-102 als Geometrie: für den Schnitt und die geneigten Ebenen (Mass in Metern ab Bezugspunkt) ---------- */
  const IN = 5 * 0.0254, WG = w => ({ x0: mix(32.6 + 1.8, 40.5 + 1.8, w) * IN, cr: 83.3 * IN, h: 45.0 * IN, le: Math.tan(60 * D), te: Math.tan(5 * D) });
  const chord = (g, s) => { const l = g.x0 + s * g.le, t = g.x0 + g.cr - s * g.te; return t > l ? [l, t - l] : null; };
  const thick = u => u <= 0 || u >= 1 ? 0 : 0.04 * (u < 0.5 ? Math.sqrt(u) * 1.414 * (1.12 - 0.24 * u) : 1 - Math.pow((u - 0.5) * 2, 2.1));     // Dicke / Tiefe, NACA 0004-65 angenähert
  // sichtbare Flügelfläche im Schnitt; beta = √(M²−1): Ebenen im Machwinkel, über den Umfang gemittelt (Area Rule über Mach 1)
  function wingCut(w, x, beta, half) { const g = WG(w), hb = half || 0.9, n = 60, m = beta ? 12 : 1; let A = 0; for (let j = 0; j < m; j++) { const c = beta ? Math.cos((j + 0.5) / m * Math.PI) : 0; for (let i = 0; i < n; i++) { const s = mix(hb, g.h, (i + 0.5) / n), k = chord(g, s); if (!k) continue; for (const sd of [1, -1]) A += thick((x + sd * s * beta * c - k[0]) / k[1]) * k[1] * (g.h - hb) / n; } } return A / m; }

  return { atm: h => ({ T: temp(h), a: a(h), p: pres(h) }), a, FT, PSF, mu, cutoff, ray, edge, toY, Me, AC, Kp, boom, flight, under, focus, NEAR, nearP, aged, shocks, NX, X0, X1, N102, area, len102, cdp, CDF, karman, sears, WG, chord, thick, wingCut, IN, mix, cl, lin, cub };
})();
if (typeof module !== 'undefined') module.exports = BM;
