// Rechenkern (auch mit node prüfbar): Flügel als Reihe von Hufeisenwirbeln (ein Wirbel je Streifen, Kontrollpunkt bei 3/4 der Tiefe).
// Daraus Auftriebsverteilung, Abwind, induzierter Widerstand, Biegemoment an der Wurzel; Winglets, Fences, Klappen und Boden (gespiegelte Wirbel) inbegriffen.
// Dazu das Aufrollen der Wirbelschicht hinter dem Flügel und der Gesamtwiderstand echter Flugzeuge.
// Achsen: x nach hinten, s nach rechts (Spannweite), z nach oben. Alles in Metern; Zirkulation geteilt durch die Fluggeschwindigkeit.
const R = (() => {
  const PI = Math.PI, D = PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;

  /* ---------- Prüfflügel im Windkanal ---------- */
  const AREA = 2.0;                                                    // Flügelfläche in m², bei jeder Streckung gleich
  const SHAPES = { ell: 'Elliptical', rect: 'Rectangular', tap: 'Tapered', point: 'Pointed', swept: 'Swept' };
  // o: { shape, ar, tw (Schränkung an der Spitze in Grad, negativ = Washout), flap, dev, dh (Höhe des Winglets, Anteil der halben Spannweite) }
  // → Ketten von Stationen { s, z, le, c, tw }; Kette 0 ist der Flügel, weitere Ketten sind die Teile an der Spitze
  function planform(shape, t) {                                         // t 0 … 1: Tiefe (Mittel 1) und Lage der c/4-Linie in halben Spannweiten
    if (shape === 'ell') return [4 / PI * Math.sqrt(Math.max(0.004, 1 - t * t)), 0];
    if (shape === 'rect') return [1, 0];
    const l = shape === 'tap' ? 0.42 : shape === 'point' ? 0.08 : 0.35; return [2 / (1 + l) * (1 - (1 - l) * t), shape === 'swept' ? Math.tan(32 * D) * t : 0];
  }
  const FLAP = [0.12, 0.6];                                            // Klappen: Anteil der halben Spannweite
  function testWing(o) {
    const b = Math.sqrt(o.ar * AREA), h = b / 2, cm = AREA / b, n = 34, main = [];
    for (let i = 0; i <= n; i++) { const t = Math.sin(i / n * PI / 2), [k, q] = planform(o.shape, t), c = k * cm; main.push({ s: t * h, z: 0, c, le: q * h - c / 4, tw: (o.tw || 0) * t }); }
    const chains = [main], e = main[n], H = (o.dh || 0.14) * h, ct = Math.max(e.c, cm * 0.3), le0 = e.le + e.c - ct, dev = o.dev || 'none';
    if (dev === 'winglet') {                                           // weicher Bogen, dann fast senkrecht (10° nach aussen geneigt)
      const c = [e], m = 14; let s = e.s, z = 0; const dl = H / m * 1.08; for (let i = 1; i <= m; i++) { const u = i / m, a = 80 * D * clamp((u - 0.5 / m) / 0.32, 0, 1); s += Math.cos(a) * dl; z += Math.sin(a) * dl; const cc = ct * (1 - 0.55 * u); c.push({ s, z, c: cc, le: le0 + ct * 0.16 * u + (0.75 * H) * u * u + 0.02 * ct, tw: 0 }); } chains.push(c);
    } else if (dev === 'long' || dev === 'raked') {                      // Spannweite verlängert: gerade oder nach hinten gezogen
      const c = [e], m = 10; for (let i = 1; i <= m; i++) { const u = i / m, cc = ct * (dev === 'raked' ? 1 - 0.85 * u : 1 - 0.35 * u); c.push({ s: e.s + H * u, z: 0, c: cc, le: dev === 'raked' ? le0 + H * 0.95 * Math.pow(u, 1.25) : le0 + ct * 0.25 * 0.35 * u, tw: 0 }); } chains.push(c);
    } else if (dev === 'fence') {
      for (const d of [1, -1]) { const c = [e], m = 8; for (let i = 1; i <= m; i++) { const u = i / m; c.push({ s: e.s, z: d * H / 2 * u, c: ct * (1 - 0.55 * u), le: le0 + H * 0.55 * u, tw: 0 }); } chains.push(c); }
    }
    return { chains, S: AREA, b, h, cm, flap: !!o.flap, dev, area: o.dev && o.dev !== 'none' ? chains.slice(1).reduce((a, c) => a + c.slice(1).reduce((q, p, i) => q + Math.hypot(p.s - c[i].s, p.z - c[i].z) * (p.c + c[i].c) / 2, 0), 0) * 2 : 0 };
  }

  /* ---------- Hufeisenwirbel ---------- */
  function seg(P, A, B, out) {                                           // endlicher Wirbelfaden A → B, Stärke 1
    const ax = P[0] - A[0], ay = P[1] - A[1], az = P[2] - A[2], bx = P[0] - B[0], by = P[1] - B[1], bz = P[2] - B[2], cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, c2 = cx * cx + cy * cy + cz * cz; if (c2 < 1e-12) return;
    const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz), dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], k = (dx * (ax / la - bx / lb) + dy * (ay / la - by / lb) + dz * (az / la - bz / lb)) / (4 * PI * c2); out[0] += k * cx; out[1] += k * cy; out[2] += k * cz;
  }
  function ray(P, A, g, out) {                                           // halbunendlicher Faden von A nach hinten (+x), Stärke g
    const rx = P[0] - A[0], ry = P[1] - A[1], rz = P[2] - A[2], r = Math.hypot(rx, ry, rz), d = r * (r - rx); if (d < 1e-10) return; const k = g / (4 * PI * d); out[1] -= k * rz; out[2] += k * ry;
  }
  function shoe(P, p, g, m, hg) {                                       // m: gespiegelt (links), hg: Höhe über Boden (Spiegelbild) oder null
    const out = [0, 0, 0], one = (A, B, k) => { const o = [0, 0, 0]; seg(P, A, B, o); ray(P, B, 1, o); ray(P, A, -1, o); out[0] += k * o[0]; out[1] += k * o[1]; out[2] += k * o[2]; }, im = q => [q[0], q[1], -2 * hg - q[2]], mi = q => [q[0], -q[1], q[2]];
    one(p.A, p.B, g); if (m) one(mi(p.B), mi(p.A), g); if (hg != null) { one(im(p.A), im(p.B), -g); if (m) one(im(mi(p.B)), im(mi(p.A)), -g); } return out;
  }
  // 2D: Geschwindigkeit in der Ebene weit hinter dem Flügel (Trefftz-Ebene) durch die Fäden aller Streifen
  function trefftz(panels, G, s, z, hg) {
    let us = 0, uz = 0; const v = (a, b, g) => { const ds = s - a, dz = z - b, r2 = ds * ds + dz * dz; if (r2 < 1e-12) return; const k = g / (2 * PI * r2); us -= k * dz; uz += k * ds; };
    for (let i = 0; i < panels.length; i++) { const p = panels[i], g = G[i]; for (const [q, k] of [[p.B, g], [p.A, -g]]) { v(q[1], q[2], k); v(-q[1], q[2], -k); if (hg != null) { v(q[1], -2 * hg - q[2], -k); v(-q[1], -2 * hg - q[2], k); } } }
    return [us, uz];
  }
  function gauss(A, B) {                                                // A x = B für mehrere rechte Seiten
    const n = A.length, m = B[0].length; for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]];
      for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; if (!f) continue; for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; for (let j = 0; j < m; j++) B[k][j] -= f * B[i][j]; } }
    const X = B.map(r => r.slice()); for (let i = n - 1; i >= 0; i--) for (let j = 0; j < m; j++) { let v = B[i][j]; for (let k = i + 1; k < n; k++) v -= A[i][k] * X[k][j]; X[i][j] = v / A[i][i]; } return X;
  }
  const KAL = 1.018;                                                    // die grobe Teilung rechnet den elliptischen Flügel 1.8 % zu gut: hier auf 1 geeicht
  // Löst den Flügel; hg: Höhe der Flügelwurzel über dem Boden (null = freie Luft). Ergebnis gilt für jeden Auftriebsbeiwert: at(CL)
  function solve(w, hg) {
    const P = []; w.chains.forEach((c, ci) => { for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], ds = b.s - a.s, dz = b.z - a.z, l = Math.hypot(ds, dz), cm = (a.c + b.c) / 2, le = (a.le + b.le) / 2, s = (a.s + b.s) / 2, z = (a.z + b.z) / 2, dn = ci === 2 ? -1 : 1, t = s / w.h;   // Kette 2 (untere Fence) läuft nach unten: Normale umdrehen
      P.push({ A: [a.le + a.c / 4, a.s, a.z], B: [b.le + b.c / 4, b.s, b.z], C: [le + 0.75 * cm, s, z], n: [-dz / l, ds / l], l, c: cm, s, z, le, ci, i, tw: ((a.tw || 0) + (b.tw || 0)) / 2 + (w.flap && ci === 0 && t > FLAP[0] && t < FLAP[1] ? 9 : 0), dn }); } });
    const n = P.length, A = [], B = []; for (let i = 0; i < n; i++) { const r = []; for (let j = 0; j < n; j++) { const v = shoe(P[i].C, P[j], 1, true, hg); r.push(v[1] * P[i].n[0] + v[2] * P[i].n[1]); } A.push(r); B.push([-P[i].n[1] * D, -P[i].tw * D]); }
    const X = gauss(A, B), Ga = X.map(r => r[0]), Gt = X.map(r => r[1]), cl = G => 4 / w.S * G.reduce((a, g, i) => a + g * P[i].l * P[i].n[1], 0), cla = cl(Ga), cl0 = cl(Gt);   // CL = 2 ΣΓ/V ds / S, beide Seiten
    const at = CL => {
      const al = (CL - cl0) / cla, G = Ga.map((g, i) => g * al + Gt[i]); let cdi = 0, m = 0; const wn = P.map((p, i) => { const v = trefftz(P, G, p.s, p.z, hg); const q = v[0] * p.n[0] + v[1] * p.n[1]; cdi -= 2 / w.S * G[i] * q * p.l; m += 2 / w.S * G[i] * p.l * (p.n[1] * p.s - p.n[0] * p.z); return q; });
      cdi *= KAL; const b = 2 * Math.max(...w.chains.flat().map(q => q.s));
      return { CL, al, G, w: wn, cdi, e: cdi ? CL * CL / (PI * (w.b * w.b / w.S) * cdi) : 1, mr: m, b, ar: b * b / w.S, eps: CL ? cdi / CL : 0 };   // eps: mittlerer Winkel, um den der Auftrieb nach hinten kippt (rad)
    };
    return { w, P, hg, cla, cl0, at };
  }
  // Abwindwinkel an einem Ort (rad, nach unten positiv)
  const downAt = (sol, r, p) => { let v = 0; for (let j = 0; j < sol.P.length; j++) v += shoe(p, sol.P[j], r.G[j], true, sol.hg)[2]; return -v; };

  /* ---------- Wirbelschicht: rollt sich hinter dem Flügel auf ---------- */
  // o: { X Länge, n Schritte, k Verstärkung für das Bild, tr: [[s, z], …] mitgeführte Punkte } → Lagen je Schritt
  function wake(sol, r, o) {
    const node = [], ix = new Map(), key = q => q[1].toFixed(5) + '|' + q[2].toFixed(5), get = (q, x) => { const k = key(q); if (!ix.has(k)) { ix.set(k, node.length); node.push({ s: q[1], z: q[2], g: 0, x }); } return node[ix.get(k)]; };
    sol.P.forEach((p, i) => { const c = sol.w.chains[p.ci], a = c[p.i - 1], b = c[p.i]; get(p.A, a.le + a.c).g -= r.G[i]; get(p.B, b.le + b.c).g += r.G[i]; });
    const lines = sol.w.chains.map(c => c.map(q => ix.get(key([0, q.s, q.z])))), nv = node.length, tr = o.tr || [], N = nv + tr.length, s = new Float64Array(N), z = new Float64Array(N); node.forEach((q, i) => { s[i] = q.s; z[i] = q.z; }); tr.forEach((q, i) => { s[nv + i] = q[0]; z[nv + i] = q[1]; });
    const g = node.map(q => q.g), d2 = (0.016 * sol.w.b) ** 2, hg = sol.hg, ds = new Float64Array(N), dz = new Float64Array(N), xs = [], S = [], Z = [];
    const vel = (S0, Z0) => { for (let i = 0; i < N; i++) { let u = 0, w = 0; const a = S0[i], b = Z0[i]; for (let j = 0; j < nv; j++) { const h = Z0[j] - b, l = a - S0[j], m = a + S0[j], q = g[j], k1 = q / (l * l + h * h + d2), k2 = q / (m * m + h * h + d2); u += h * (k1 - k2); w += l * k1 - m * k2; if (hg != null) { const y = b + 2 * hg + Z0[j], k3 = q / (l * l + y * y + d2), k4 = q / (m * m + y * y + d2); u += y * (k3 - k4); w -= l * k3 - m * k4; } } ds[i] = u / (2 * PI); dz[i] = w / (2 * PI); } };
    const n = o.n || 80, s2 = new Float64Array(N), z2 = new Float64Array(N); let x0 = 0;
    for (let t = 0; t <= n; t++) {
      const x = o.X * Math.pow(t / n, 1.35), h = (x - x0) * (o.k || 1); x0 = x; if (t) { vel(s, z); for (let i = 0; i < N; i++) { s2[i] = s[i] + ds[i] * h / 2; z2[i] = z[i] + dz[i] * h / 2; } vel(s2, z2); for (let i = 0; i < N; i++) { s[i] += ds[i] * h; z[i] += dz[i] * h; if (hg != null) z[i] = Math.max(z[i], -hg + 0.004 * sol.w.b); } }
      xs.push(x); S.push(Float32Array.from(s)); Z.push(Float32Array.from(z));
    }
    return { xs, S, Z, lines, node, nv, nt: tr.length };
  }

  /* ---------- Echte Flugzeuge ---------- */
  // st: rechte Flügelhälfte [s, Vorderkante hinter dem Bezugspunkt, Tiefe, Höhe]; tip: weitere Stationen (Sharklet, Fence). cd0: Beiwert des übrigen Widerstands.
  const AC = {
    a321: { n: 'Airbus A321neo', s: 'A321neo', S: 122.4, b: 35.8, m: 75000, mMin: 50000, mMax: 97000, cd0: 0.0185, kt: [140, 340], v: 220, kf: 0.9 },
    c172: { n: 'Cessna 172', s: 'C172', S: 16.2, b: 11.0, m: 1050, mMin: 800, mMax: 1111, cd0: 0.034, kt: [50, 130], v: 75, kf: 0.86 },
    ask21: { n: 'Schleicher ASK 21', s: 'ASK 21', S: 17.95, b: 17.0, m: 570, mMin: 450, mMax: 600, cd0: 0.0102, kt: [38, 120], v: 50, kf: 0.95 },
    fa18: { n: 'F/A-18C Hornet', s: 'F/A-18C', S: 37.2, b: 11.43, m: 15000, mMin: 12000, mMax: 20000, cd0: 0.022, kt: [140, 400], v: 250, kf: 0.88 },
    b732: { n: 'Boeing 737-200', s: '737-200', S: 91, b: 28.35, m: 45000, mMin: 30000, mMax: 52000, cd0: 0.021, kt: [130, 330], v: 210, kf: 0.9 },
    crj9: { n: 'Bombardier CRJ900', s: 'CRJ900', S: 71.1, b: 24.85, m: 33000, mMin: 23000, mMax: 38000, cd0: 0.021, kt: [130, 330], v: 200, kf: 0.9 },
    a388: { n: 'Airbus A380', s: 'A380', S: 845, b: 79.75, m: 480000, mMin: 300000, mMax: 575000, cd0: 0.0165, kt: [140, 340], v: 240, kf: 0.9 },
    b789: { n: 'Boeing 787-9', s: '787-9', S: 377, b: 60.12, m: 210000, mMin: 140000, mMax: 254000, cd0: 0.0165, kt: [140, 340], v: 230, kf: 0.9 },
  };
  // Stationen aus den Flugzeugmodellen des Repos: x ab der Nase (Vorderkante, Tiefe), z ab der Rumpfmitte; ref: Bezugspunkt [x, z] = Mitte des Bildes
  const TAB = (t, s) => { if (s <= t[0][0]) return t[0].slice(1); for (let i = 1; i < t.length; i++) if (s <= t[i][0]) { const a = t[i - 1], b = t[i], u = (s - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => lerp(v, b[k + 1], u)); } return t[t.length - 1].slice(1); };
  const ST = {                                                         // [s, Vorderkante, Tiefe, Höhe]
    a321: { ref: [20.5, 0], w: [[0, 17.1, 6.07, -1.3], [1.98, 17.1, 6.07, -1.12], [6.3, 19.3, 3.96, -0.737], [16.6, 24.55, 1.714, 0.182]], tip: () => { const o = [], N = 16, c0 = 80 * D; let s = 0, z = 0, q = []; for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, k = clamp(u / 0.46, 0, 1), a = c0 * k * k * (3 - 2 * k); s += Math.cos(a) / N; z += Math.sin(a) / N; q.push([s, z, i / N]); } const f = 2.43 / z; for (const [a, b, u] of q) o.push([16.6 + a * f, 24.55 + 2.6 * Math.pow(u, 1.2), lerp(1.714, 0.58, Math.pow(u, 0.8)), 0.182 + b * f]); return [o]; } },
    crj9: { ref: [18.6, 0], w: [[0, 14.78, 5.92, -1.235], [4.72, 17.5, 3.38, -1.046], [11.62, 21.485, 1.326, -0.77]], tip: () => { const o = [], N = 12; let s = 11.62, z = -0.77; for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, k = clamp(u / 0.42, 0, 1), a = lerp(2.3, 66, k * k * (3 - 2 * k)) * D, v = i / N; s += Math.cos(a) * 1.44 / N; z += Math.sin(a) * 1.44 / N; o.push([s, 21.485 + 0.12 * v + 1.22 * Math.pow(v, 1.35), lerp(1.326, 0.42, Math.pow(v, 0.8)), z]); } return [o]; } },
    b732: { ref: [14.2, 0], w: [[0, 11.3, 5.25, -1.55], [1.88, 11.3, 5.25, -1.353], [4.9, 12.87, 3.73, -1.036], [14.17, 17.69, 1.4, -0.062]] },
    a388: { ref: [32, 0], w: [[0, 18.5, 18.42, -2.8], [3.57, 18.5, 18.42, -2.75], [8, 22.92, 15.2, -1.985], [12, 26.22, 13.04, -1.205], [20, 32.36, 10.11, -0.2], [30, 39.72, 6.93, 0.56], [39.875, 47.1, 4.1, 1.3]], tip: () => { const o = [[], []]; for (let i = 1; i <= 6; i++) { const u = i / 6; o[0].push([39.875, 47.1 + 3.6 * u, lerp(4.1, 1.0, u), 1.3 + 1.2 * u]); o[1].push([39.875, 47.4 + 3.3 * u, lerp(4.0, 0.6, u), 1.3 - 1.1 * u]); } return o; } },
    b789: { ref: [26.5, 0], w: [[0, 19.944, 13.86, -1.1], [2.88, 21.2, 12.6, -0.95], [10.5, 27.23, 7.05, -0.2], [16.39, 31.32, 5.09, 0.57], [20.52, 34.18, 3.97, 1.13], [25.7, 37.79, 2.64, 1.76], [27.74, 39.48, 1.9, 2.03], [28.77, 40.74, 1.36, 2.2], [29.81, 42.55, 0.65, 2.37], [30.06, 43.25, 0.25, 2.42]] },
    c172: { ref: [0, 0], w: [[0, 0, 1.63, 0], [2.6, 0, 1.63, 0.08], [5.5, 0.14, 1.12, 0.17]] },
    ask21: { ref: [3.3, 0], w: [[0, 2.72, 1.3, 0.29], [4, 2.8, 1.13, 0.55], [7, 2.98, 0.8, 0.76], [8.3, 3.1, 0.52, 0.86], [8.48, 3.2, 0.36, 0.88]] },
    fa18: { ref: [10.4, 0], w: [[0, 8.14, 4.6, 0.2], [1.41, 8.8, 3.92, 0.155], [5.55, 10.735, 1.915, -0.137], [5.7, 10.81, 1.85, -0.147]] },
  };
  for (const k in ST) { const q = ST[k], n = 32, h = q.w[q.w.length - 1][0], main = [], mk = (s, le, c, z) => ({ s, z: z - q.ref[1], le: le - q.ref[0], c, tw: 0 }); for (let i = 0; i <= n; i++) { const s = h * Math.sin(i / n * PI / 2), t = TAB(q.w, s); main.push(mk(s, t[0], t[1], t[2])); }
    AC[k].id = k; AC[k].ref = q.ref; AC[k].chains = [main]; if (q.tip) for (const c of q.tip()) AC[k].chains.push([main[n]].concat(c.map(p => mk(...p)))); }
  const wingOf = a => { const c = a.chains, main = c[0], h = main[main.length - 1].s; return { chains: c, S: a.S, b: 2 * h, h, cm: a.S / (2 * h), flap: false, dev: 'real' }; };
  const KT = 0.514444, Q0 = 0.5 * 1.225;
  // Widerstand in N bei angezeigter Geschwindigkeit kt, Masse m, Lastvielfachem n; ei: Güte aus solve (Spannweite inbegriffen), g: Anteil des induzierten Widerstands am Boden
  function drag(a, kt, m, n, ei, g) { const q = Q0 * (kt * KT) ** 2, L = m * 9.81 * n, CL = L / (q * a.S), di = CL * CL / (PI * a.b * a.b / a.S * ei * a.kf) * (g == null ? 1 : g) * q * a.S, dp = a.cd0 * q * a.S; return { q, L, CL, di, dp, d: di + dp, share: di / (di + dp), ld: L / (di + dp) }; }
  const vmd = (a, m, n, ei) => { const L = m * 9.81 * n; return Math.sqrt(L / (Q0 * a.S) / Math.sqrt(a.cd0 * PI * a.b * a.b / a.S * ei * a.kf)) / KT; };
  // Bodeneffekt: Lehrformel (McCormick) zum Vergleich
  const mccormick = hb => { const k = (16 * hb) ** 2; return k / (1 + k); };
  // Nutzen eines Teils an der Spitze: gesparter induzierter gegen zusätzlichen Reibungswiderstand, in Prozent des Widerstands ohne
  const CDW = 0.0105, CD0T = 0.016;
  function gain(w0, r0k, w1, r1k, CL) { const d0 = CD0T + r0k * CL * CL, d1 = CD0T + r1k * CL * CL + CDW * w1.area / w1.S; return (d0 - d1) / d0 * 100; }
  return { AREA, SHAPES, FLAP, planform, testWing, solve, downAt, wake, AC, wingOf, drag, vmd, mccormick, gain, CDW, CD0T, KT };
})();
if (typeof module !== 'undefined') module.exports = R;
