// Rechenkern (auch mit node prüfbar): Strömung um Körper in der Ebene (Lattice-Boltzmann, live), Beiwerte von Körpern und Platten, Interferenz, Flugzeuge.
// Achsen: x mit der Strömung (nach hinten), y nach oben. Meter, Sekunden, Newton.
const R = (() => {
  const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const RHO = 1.225, NU = 1.46e-5, KT = 0.514444, qOf = v => 0.5 * RHO * v * v;

  /* ---------- Körper in der Messstrecke: Dicke D quer zur Strömung, Länge der Stäbe W ---------- */
  const D = 0.1, W = 0.5;
  const BODIES = { plate: 'Flat plate', cyl: 'Round bar', strut: 'Streamlined strut', cut: 'Tail cut off', wire: 'Thin wire', flat: 'Plate edge-on', pair: 'Strut and wire' };
  const thick = x => (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4) / 0.10003;   // Tropfenprofil, grösste Dicke auf 1 gebracht, bei 30 %
  // Halbe Dicke bei u (0 vorn … 1 hinten) für das Verhältnis Länge zu Dicke fr: 1 = Kreis, ab 2.5 ganz Tropfen
  const half = (u, fr) => { u = clamp(u, 0, 1); const e = 2 * Math.sqrt(u * (1 - u)), k = smooth(fr, 1, 2.5); return lerp(e, thick(u), k) / 2; };
  // Umriss als Liste [x, y], x = 0 bei der dicksten Stelle; o: { body, fr, wd (Drahtdicke in m) }
  function outline(o) {
    const P = [], n = 60, b = o.body; if (b === 'plate' || b === 'flat') { const a = b === 'plate' ? 0.006 : 0.185, h = b === 'plate' ? D / 2 : 0.002; if (b === 'plate') return [[-a, h], [a, h], [a, -h], [-a, -h]]; const p = []; for (let i = 0; i <= 10; i++) { const w = PI / 2 + PI * i / 10; p.push([-a + h * 2 * Math.cos(w), h * Math.sin(w)]); } return [[a, h * 0.2]].concat(p, [[a, -h * 0.2]]); }
    const d = b === 'wire' ? o.wd : D, fr = b === 'strut' || b === 'cut' ? o.fr : 1, L = d * fr, x0 = lerp(0.5, 0.3, smooth(fr, 1, 2.5)) * L, end = b === 'cut' ? 0.3 : 1;
    for (let i = n; i >= 0; i--) { const u = end * (1 - Math.cos(i / n * PI)) / 2; P.push([u * L - x0, half(u, fr) * d]); } for (let i = 1; i <= n; i++) { const u = end * (1 - Math.cos(i / n * PI)) / 2; P.push([u * L - x0, -half(u, fr) * d]); } return P;
  }
  // Gleiten der Haut an schlanken Körpern (siehe flow.set)
  function slide(o) { const b = o.body; if (b === 'flat') return Object.assign(() => [0.85, 0], { ruhig: true }); if (b !== 'strut' && b !== 'cut') return null; const k = 0.95 * smooth(o.fr, 1.2, 2.6), L = D * o.fr, x0 = lerp(0.5, 0.3, smooth(o.fr, 1, 2.5)) * L; return Object.assign(x => { const u = clamp((x + x0) / L, 0.02, 0.98); return [k * smooth(u, 0.02, 0.14), clamp((half(u + 0.01, o.fr) - half(u - 0.01, o.fr)) * D / (0.02 * L), -1.2, 1.2)]; }, { ruhig: b === 'strut' }); }
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

  /* ---------- Reibung: glatte Platte laminar (Blasius), turbulent (Prandtl-Schlichting), rauh (Schlichting) ---------- */
  const cfLam = Re => 1.328 / Math.sqrt(Re), cfTur = Re => 0.455 / Math.pow(Math.log10(Re), 2.58), cfRough = (L, k) => k > 0 ? Math.pow(1.89 + 1.62 * Math.log10(L / k), -2.5) : 0;
  // Mittlerer Reibungsbeiwert einer Seite; tr: Reynoldszahl des Umschlags, k: Rauhigkeit in m
  function cf(L, v, tr, k) { const Re = v * L / NU; if (Re <= tr) return cfLam(Re); const t = Math.max(cfTur(Re), cfRough(L, k)); if (!tr) return t; const xr = tr * NU / v; return t - (cfTur(tr) - cfLam(tr)) * xr / L; }

  /* ---------- Widerstand der Körper: { cd (Stirnfläche), form, fric } ---------- */
  // Tropfen nach Hoerner: cd(Tiefe) = 2 Cf (1 + 2 t/c + 60 (t/c)⁴); der letzte Teil ist Formwiderstand. Zwischen Kreis (1.2) und fr = 2 überblendet.
  function body(o, v) {
    const b = o.body, d = b === 'wire' ? o.wd : b === 'flat' ? 0.004 : D; let form, fric;
    if (b === 'plate') { form = 2.0; fric = 0; } else if (b === 'cyl' || b === 'wire') { form = 1.17; fric = 0.03; } else if (b === 'flat') { const L = 0.37, c = 2 * cf(L, v, 5e5, 0) * L / d; form = 0.02; fric = c; }
    else if (b === 'cut') { fric = 0.03; form = 0.6 - fric; }
    else { const h = fr => { const t = 1 / fr, f = cf(D * fr, v, 0, 0); return [2 * f * 60 * t ** 4 / t, 2 * f * (1 + 2 * t) / t]; }; if (o.fr >= 2) [form, fric] = h(o.fr); else { const k = smooth(o.fr, 1, 2), q = h(2), e = Math.pow(1.17, 1 - k) * Math.pow(q[0], k); form = e; fric = lerp(0.03, q[1], k); } }
    const A = d * W, q = qOf(v); return { cd: form + fric, form: form * q * A, fric: fric * q * A, d: (form + fric) * q * A, A, q };
  }
  // Dicke eines runden Drahtes mit gleichem Widerstand
  const wireEq = (o, v) => body(o, v).d / (1.2 * qOf(v) * W);

  /* ---------- Strömung: D2Q9, regularisiert, mit Wirbelzähigkeit nach Smagorinsky; Körper als teilweise feste Zellen ---------- */
  const ZK = 0.04;
  function flow(NX, NY, xs, U) {                                        // xs: Zellen je Meter; Nullpunkt des Körpers bei OX, OY
    const N = NX * NY, w = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36], cx = [0, 1, 0, -1, 0, 1, -1, -1, 1], cy = [0, 0, 1, 0, -1, 1, 1, -1, -1], op = [0, 3, 4, 1, 2, 7, 8, 5, 6];
    let F = Array.from({ length: 9 }, () => new Float32Array(N)), G = Array.from({ length: 9 }, () => new Float32Array(N)); const e = new Float32Array(N), wx = new Float32Array(N), wy = new Float32Array(N), ux = new Float32Array(N), uy = new Float32Array(N), rho = new Float32Array(N), pm = new Float32Array(N), sp = new Float32Array(NX), zz = new Float32Array(N), OX = Math.round(NX * 0.33), OY = (NY - 1) / 2;
    const eq = (i, r, x, y) => { const c = cx[i] * x + cy[i] * y; return w[i] * r * (1 + 3 * c + 4.5 * c * c - 1.5 * (x * x + y * y)); };
    const f0 = cx.map((_, i) => eq(i, 1, U, 0)); for (let i = 0; i < 9; i++) { F[i].fill(f0[i]); G[i].fill(f0[i]); } ux.fill(U); rho.fill(1); for (let x = 0; x < NX; x++) sp[x] = 0.5 + 0.012 + 0.15 * (1 - smooth(x, 0, NX * 0.15)) + 0.35 * smooth(x, NX * 0.86, NX);   // Zähigkeit: weniger als 0.012 macht schon die freie Strömung unruhig; an Ein- und Auslauf gedämpft
    const o = { NX, NY, xs, U, OX, OY, e, ux, uy, rho, pm, n: 0, stops: 0, fx: 0, fm: 0,
      // L: [[Umriss, dx, dy, gleiten(x) → [Anteil, Steigung]], …]. Gleiten: die Haut läuft mit, das ersetzt die viel dünnere, turbulente Grenzschicht der Wirklichkeit und hält die Strömung an schlanken Körpern an
      set(L) { const s = 4; e.fill(0); wx.fill(0); wy.fill(0); zz.fill(0); for (const [P, dx, dy, sl] of L) {
        if (sl && sl.ruhig) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const Y = Math.abs((y - OY) / xs - dy), a = ZK * (1 - smooth(Y, 0.1, 0.17)) * smooth((x - OX) / xs - dx, -0.05, 0.05); if (a > 0) zz[y * NX + x] = a; }   // zähere Luft hinter schlanken Körpern: ihr dünner Nachlauf mischt sich wirklich fein aus und schaukelt nicht auf
         let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const k = y * NX + x, X = (x - OX) / xs - dx, Y = (y - OY) / xs - dy; if (X < x0 - 0.02 || X > x1 + 0.02 || Y < y0 - 0.02 || Y > y1 + 0.02) continue; let c = 0; for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) if (inside(P, X + ((a + 0.5) / s - 0.5) / xs, Y + ((b + 0.5) / s - 0.5) / xs)) c++; if (c) { e[k] = Math.max(e[k], c / s / s); if (sl) { const [a, m] = sl(X); wx[k] = a * U; wy[k] = a * U * m * Math.sign(Y); } } }
        if (!sl || !sl.ruhig) for (let y = Math.round(OY + (dy - 0.05) * xs), y1 = Math.round(OY + (dy + 0.08) * xs); y < y1; y++) for (let x = Math.round(OX + 0.05 * xs), x1 = OX + 0.3 * xs; x < x1; x++) for (let i = 0; i < 9; i++) F[i][y * NX + x] += 3 * w[i] * cy[i] * 0.045;   // kleiner Stoss: sonst dauert es lange, bis die Wirbel abwechselnd abgehen
      } },
      step() {
        const vi = U * (0.006 * Math.sin(o.n * 0.0071) + 0.004 * Math.sin(o.n * 0.0193 + 1)); for (let i = 1; i < 9; i++) if (cy[i] && cx[i] > 0) { const h = eq(i, 1, U, vi), g = F[i]; for (let y = 0; y < NY; y++) g[y * NX] = h; }   // leicht unruhige Anströmung: sonst bleibt der Nachlauf künstlich symmetrisch
        const [a0, a1, a2, a3, a4, a5, a6, a7, a8] = F, [b0, b1, b2, b3, b4, b5, b6, b7, b8] = G; let fx = 0;
        for (let y = 1; y < NY - 1; y++) for (let x = 1, k = y * NX + 1; x < NX - 1; x++, k++) {
          const g0 = a0[k], g1 = a1[k - 1], g2 = a2[k - NX], g3 = a3[k + 1], g4 = a4[k + NX], g5 = a5[k - 1 - NX], g6 = a6[k + 1 - NX], g7 = a7[k + 1 + NX], g8 = a8[k - 1 + NX];
          const r = g0 + g1 + g2 + g3 + g4 + g5 + g6 + g7 + g8, z = e[k]; let u = (g1 - g3 + g5 - g6 - g7 + g8) / r, v = (g2 - g4 + g5 + g6 - g7 - g8) / r; const gl = z > 0 && z < 1 && wx[k] !== 0; if (gl) { u += (wx[k] - u) * z; v += (wy[k] - v) * z; } const s2 = u * u + v * v; if (s2 > 0.1) { const q = Math.sqrt(0.1 / s2); u *= q; v *= q; } rho[k] = r; ux[k] = u; uy[k] = v;   // Deckel: über 2.6-facher Anströmung wird die Rechnung unstabil
          const xx = g1 + g3 + g5 + g6 + g7 + g8 - r / 3 - r * u * u, yy = g2 + g4 + g5 + g6 + g7 + g8 - r / 3 - r * v * v, xy = g5 - g6 + g7 - g8 - r * u * v, S = Math.sqrt(xx * xx + yy * yy + 2 * xy * xy);   // Spannungen
          const t0 = sp[x] + zz[k], ta = 0.5 * (t0 + Math.sqrt(t0 * t0 + 18 * 1.414 * 0.012 * S / r)), m = 1 - 1 / ta;
          const q = 1 - 1.5 * (u * u + v * v), A = 4.5 * m, u3 = 3 * u, v3 = 3 * v, r9 = r / 9, r36 = r / 36, X1 = A * (xx * 2 / 3 - yy / 3) / 9, Y1 = A * (yy * 2 / 3 - xx / 3) / 9, Z = -A * (xx + yy) / 3 * 4 / 9, dg = A * (xx + yy) * 2 / 3 / 36, dx = A * 2 * xy / 36, p = u3 + v3, s = u3 - v3;
          let h0 = 4 * r9 * q + Z, h1 = r9 * (q + u3 + 0.5 * u3 * u3) + X1, h3 = r9 * (q - u3 + 0.5 * u3 * u3) + X1, h2 = r9 * (q + v3 + 0.5 * v3 * v3) + Y1, h4 = r9 * (q - v3 + 0.5 * v3 * v3) + Y1, h5 = r36 * (q + p + 0.5 * p * p) + dg + dx, h7 = r36 * (q - p + 0.5 * p * p) + dg + dx, h8 = r36 * (q + s + 0.5 * s * s) + dg - dx, h6 = r36 * (q - s + 0.5 * s * s) + dg - dx;
          if (z > 0 && !gl) { fx += 2 * z * r * u; const y1 = 1 - z; h0 = y1 * h0 + z * g0; h1 = y1 * h1 + z * g3; h3 = y1 * h3 + z * g1; h2 = y1 * h2 + z * g4; h4 = y1 * h4 + z * g2; h5 = y1 * h5 + z * g7; h7 = y1 * h7 + z * g5; h6 = y1 * h6 + z * g8; h8 = y1 * h8 + z * g6; ux[k] *= y1; uy[k] *= y1; }
          b0[k] = h0; b1[k] = h1; b2[k] = h2; b3[k] = h3; b4[k] = h4; b5[k] = h5; b6[k] = h6; b7[k] = h7; b8[k] = h8;
        }
        for (let i = 0; i < 9; i++) { const g = G[i]; for (let y = 0; y < NY; y++) { g[y * NX] = f0[i]; g[y * NX + NX - 1] = g[y * NX + NX - 2]; } for (let x = 0; x < NX; x++) { g[x] = f0[i]; g[(NY - 1) * NX + x] = f0[i]; } }
        const t = F; F = G; G = t; o.n++; o.fx = fx; o.fm += (fx - o.fm) * 0.002; if (!(o.n % 4)) for (let k = 0; k < N; k++) pm[k] += ((rho[k] - 1) - pm[k]) * 0.012;
        if (!(fx > -1e3 && fx < 1e3)) { o.clear(); o.stops++; }   // Notbremse, falls die Rechnung ausreisst
      },
      clear() { for (let i = 0; i < 9; i++) { F[i].fill(f0[i]); G[i].fill(f0[i]); } o.fx = o.fm = 0; pm.fill(0); ux.fill(U); uy.fill(0); rho.fill(1); },   // zurück zu ruhiger, gleichmässiger Strömung
      cp(x, y) { const i = clamp(Math.round(OX + x * xs), 1, NX - 2), j = clamp(Math.round(OY + y * xs), 1, NY - 2); return pm[j * NX + i] / 3 / (0.5 * U * U); },
      vel(x, y, out) { let i = x | 0, j = y | 0; i = i < 0 ? 0 : i > NX - 2 ? NX - 2 : i; j = j < 0 ? 0 : j > NY - 2 ? NY - 2 : j; const u = x - i, v = y - j, k = j * NX + i, a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v; out[0] = ux[k] * a + ux[k + 1] * b + ux[k + NX] * c + ux[k + NX + 1] * d; out[1] = uy[k] * a + uy[k + 1] * b + uy[k + NX] * c + uy[k + NX + 1] * d; } };
    return o;
  }

  /* ---------- Platte längs: Grenzschicht und örtliche Reibung ---------- */
  const PW = 0.5, SURF = { polished: ['Polished', 3e6, 0], normal: ['Normal', 5e5, 0], rough: ['Rough', 0, 0.0005] };
  function plate(o) { const [, tr, k] = SURF[o.surf], xt = tr * NU / o.v, c = cf(o.len, o.v, tr, k), A = 2 * o.len * PW; return { xt, cf: c, A, d: c * qOf(o.v) * A, re: o.v * o.len / NU }; }
  const dLam = (x, v) => 5 * x / Math.sqrt(Math.max(1, v * x / NU)), dTur = (x, v) => 0.37 * x / Math.pow(Math.max(1, v * x / NU), 0.2);
  // Dicke der Grenzschicht und örtlicher Reibungsbeiwert bei x
  function layer(x, o) { const [, tr, k] = SURF[o.surf], xt = tr * NU / o.v, Re = Math.max(100, o.v * x / NU); if (x < xt) return { t: 0, d: dLam(x, o.v), c: 0.664 / Math.sqrt(Re) }; const w = smooth(x, xt, xt * 1.25 + 0.02), dl = dLam(xt, o.v), xv = x - xt + Math.pow(dl / 0.37 * Math.pow(o.v / NU, 0.2), 1.25), rk = k ? 1.35 : 1; return { t: w, d: rk * dTur(xv, o.v), c: lerp(0.664 / Math.sqrt(Re), Math.max(0.0592 / Math.pow(Re, 0.2), k ? Math.pow(2.87 + 1.58 * Math.log10(Math.max(2, x / k)), -2.5) : 0), w) }; }
  const prof = (e, t) => { e = clamp(e, 0, 1); return lerp(2 * e - 2 * e ** 3 + e ** 4, Math.pow(e, 1 / 7), t); };       // Geschwindigkeit in der Grenzschicht, Anteil der Fahrt

  /* ---------- Interferenz: Flügel und Rumpf im Windkanal (Lehrwerte) ---------- */
  const JN = { r: 0.42, len: 4.4, c: 1.0, s: 2.0, pos: { low: [-0.27, 1], mid: [0, 0.45], high: [0.27, 0.28] } };
  function joint(o) { const q = qOf(o.v), on = o.cfg, w = on !== 'body' ? 0.0088 * 2 * (JN.s - JN.r) * JN.c * q : 0, b = on !== 'wing' ? 0.0036 * 1.12 * 9.6 * q : 0, both = on === 'both'; const k = both ? JN.pos[o.pos][1] * lerp(1, 0.18, smooth(o.fil, 0, 0.75)) * (1 + 0.55 * smooth(o.fil, 0.75, 1) * 0.6) : 0; const s0 = (0.0088 * 2 * (JN.s - JN.r) + 0.0036 * 1.12 * 9.6) * q; return { wing: w, body: b, inter: 0.26 * k * s0, sep: k, d: w + b + 0.26 * k * s0 }; }

  /* ---------- Flugzeuge: Widerstandsflächen f = D/q in m² je Teil (gerundete Lehrwerte) ---------- */
  const AC = {
    c172: { n: 'Cessna 172', S: 16.2, b: 11.0, m: 1050, e: 0.78, kt: [50, 130], v: 105, f: { wing: 0.175, fus: 0.13, tail: 0.055, gear: 0.075, strut: 0.03, cool: 0.045, inter: 0.041 }, spats: 0.03 },
    da42: { n: 'Diamond DA42', S: 16.3, b: 13.55, m: 1900, e: 0.8, kt: [75, 190], v: 140, f: { wing: 0.165, fus: 0.085, nac: 0.085, tail: 0.05, cool: 0.04, inter: 0.031 }, gear: 0.26 },
    a321: { n: 'Airbus A321neo', S: 122.4, b: 35.8, m: 75000, e: 0.83, kt: [140, 340], v: 250, f: { wing: 0.80, fus: 0.83, nac: 0.19, tail: 0.26, inter: 0.184 }, gear: 2.1, sb: 2.4 },
  };
  const PART = { wing: 'Wing', fus: 'Fuselage', nac: 'Engines', tail: 'Tail', gear: 'Landing gear', strut: 'Struts', cool: 'Cooling', inter: 'Interference', sb: 'Speed brakes', dirt: 'Dirt' };
  function parts(id, o) { const a = AC[id], p = Object.assign({}, a.f); if (id === 'c172') { if (!o.spats) p.gear += a.spats; } else if (o.gear) p.gear = a.gear; if (o.sb && a.sb) p.sb = a.sb; if (o.dirt) p.dirt = 0.12 * (p.wing + p.fus + p.tail); return p; }
  const sum = p => Object.values(p).reduce((a, b) => a + b, 0);
  function drag(id, kt, o) { const a = AC[id], p = parts(id, o), f = sum(p), q = qOf(kt * KT), CL = a.m * 9.81 / (q * a.S), di = CL * CL / (PI * a.b * a.b / a.S * a.e) * q * a.S, dp = f * q; return { q, f, p, CL, cd0: f / a.S, di, dp, d: di + dp }; }
  const vmd = (id, o) => { const a = AC[id], f = sum(parts(id, o)); return Math.pow(Math.pow(a.m * 9.81, 2) / (PI * a.b * a.b * a.e * f), 0.25) / Math.sqrt(0.5 * RHO) / KT; };
  return { D, W, PW, RHO, NU, KT, BODIES, half, outline, slide, inside, cf, cfLam, cfTur, body, wireEq, flow, SURF, plate, layer, prof, JN, joint, AC, PART, parts, sum, drag, vmd, qOf };
})();
if (typeof module !== 'undefined') module.exports = R;
