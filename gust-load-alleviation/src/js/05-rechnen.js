// Rechnungen ohne Bild, auch mit node prüfbar (pruefen.js): eine Airbus A350-900 fliegt durch eine Böe, mit und ohne Böenabminderung.
// Das Flugzeug steigt, nickt und biegt seine Flügel (erste Biegeform). Der Flügel hat 24 Streifen je Seite; die Böe erreicht jeden Streifen zu seiner Zeit.
// Alles sind Änderungen gegenüber dem ruhigen Flug mit 1 g. Vorzeichen: nach oben +, Nase hoch +, Querruder und Spoiler nach oben + (nehmen Auftrieb weg), Höhenruder Hinterkante nach unten +.
// Böenform und Stärke nach CS/14 CFR 25.341. Massen, Steifigkeiten, Beiwerte, Stellzeiten und Regler sind Lehrwerte, keine Daten von Airbus.
const R = (() => {
  const PI = Math.PI, RAD = PI / 180, KT = 0.514444, FT = 0.3048, G = 9.81, N = 24, DT = 0.002;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = L => L.reduce((s, v) => s + v, 0);
  /* ---------- Flügel der A350-900 (Grundriss wie im 3D-Modell, y ab Rumpfmitte) ---------- */
  const Y0 = 2.98, B = 32.4, KINK = 11, XPROBE = 5, ENG = { y: 10.5, kg: 10500 };
  const le = s => s <= 29.5 ? 30.58 + 0.6986 * (s - 14) : 41.79 + 0.8 * (s - 29.5), te = s => s <= KINK ? 35.75 + 0.025 * Math.max(0, s - 2.7) + 0.55 * Math.pow(clamp((s - 8.5) / 2.5, 0, 1), 2) : s <= 29.5 ? 36.36 + 0.406 * (s - KINK) : 43.87 + 0.45 * (s - 29.5), ch = s => te(s) - le(s);
  const AIL = [22.5, 29.3], SPO = [15.8, 22.2], SW = 32 * RAD;
  const LT = { S: 82, x: 62.2, a: 3.6, e: 0.45 };                      // Höhenleitwerk: Fläche, Lage, Auftriebsanstieg, Wirkung des Höhenruders
  const ALT = 15000, SIG = Math.pow(1 - 2.25577e-5 * ALT * FT, 4.25588), tas = kt => kt * KT / Math.sqrt(SIG);
  /* Böe nach 25.341: Bezugsstärke in 15 000 ft 44 ft/s EAS, Fg für dieses Flugzeug, H Länge des Anstiegs in ft */
  const FG0 = 0.5 * ((1 - 43100 / 250000) + Math.sqrt(195.7 / 280 * Math.tan(PI / 4 * 207 / 280))), FG = FG0 + (1 - FG0) * ALT / 43100;
  const uds = H => 44 * FT * FG * Math.pow(H / 350, 1 / 6);            // m/s EAS
  const shape = (s, H) => { const h = H * FT; return s <= 0 || s >= 2 * h ? 0 : 0.5 * (1 - Math.cos(PI * s / h)); };

  /* ---------- Flugzeug mit Masse t und Streckung ext (0,1: Flügel 10 % länger, nur aussen) ---------- */
  /* Ruder: Auftriebsbeiwert je Radiant. Querruder aus der Theorie dünner Profile, vermindert um Reibung und Verdrehung des Flügels */
  const E = 0.24, tE = Math.acos(2 * E - 1), CLA = (2 * (PI - tE) + 2 * Math.sin(tE)) * 0.47, CLS = 0.7, AMAX = 20, SMAX = 25, AG = 10, SG = 10;     // grösste Ausschläge in Grad: beim Abfangen (MAX), bei Böen (G)
  const cache = {}, memo = (k, f) => k in cache ? cache[k] : (cache[k] = f());
  const plane = (t, ext) => memo('p' + t + '_' + ext, () => {
    const b = B * (1 + ext), dy = (b - Y0) / N, w = { b, dy, y: [], c: [], x: [], a: [], ph: [], dp: [], m: [], ail: [], spo: [] };
    const over = (r, y) => clamp((Math.min(y + dy / 2, r[1]) - Math.max(y - dy / 2, r[0])) / dy, 0, 1), k = 1 + ext * b / (b - KINK), stretch = r => r.map(v => v <= KINK ? v : KINK + (v - KINK) * (b - KINK) / (B - KINK)); void k;
    for (let j = 0; j < N; j++) {
      const y = Y0 + (j + 0.5) * dy, s = y <= KINK ? y : KINK + (y - KINK) * (B - KINK) / (b - KINK), u = (y - Y0) / (b - Y0);      // aussen gestreckt, Tiefe bleibt
      w.y.push(y); w.c.push(ch(s)); w.x.push(le(s) + 0.25 * ch(s) + (y - s) * 0.6); w.a.push(5.5 * (1 - 0.45 * Math.pow(y / b, 8))); w.ph.push(u * u * (3 - u) / 2); w.dp.push((3 * u - 1.5 * u * u) / (b - Y0)); w.ail.push(over(stretch(AIL), y)); w.spo.push(over(stretch(SPO), y));
    }
    const M = t * 1000, st = 17500 * (1 + 0.9 * ext), fuel = Math.max(0, (M - 150000) * 0.33), c2 = sum(w.c.map(c => c * c)), fy = w.y.map((y, j) => y < 0.85 * b ? w.c[j] ** 2 : 0), f2 = sum(fy);
    w.m = w.c.map((c, j) => st * c * c / c2 + fuel * fy[j] / f2); { const i = clamp(Math.floor((ENG.y - Y0) / dy), 0, N - 1); w.m[i] += ENG.kg; }
    const S0 = 2 * Y0 * ch(Y0) * 0.9, x0 = le(Y0) + 0.25 * ch(Y0);                                    // Auftrieb des Mittelstücks, zählt nicht zum Wurzelmoment
    const La = 2 * sum(w.c.map((c, j) => c * w.a[j] * dy)) + S0 * 4.5, Xa = (2 * sum(w.c.map((c, j) => c * w.a[j] * dy * w.x[j])) + S0 * 4.5 * x0) / La, Lt = LT.S * LT.a * 0.62;
    const xn = (La * Xa + Lt * LT.x) / (La + Lt), xcg = xn - 1.7;                                    // Schwerpunkt vor dem Neutralpunkt
    const me = 2 * sum(w.m.map((m, j) => m * w.ph[j] ** 2)), ke = 2.4e5 / Math.pow(1 + ext, 2.2);      // Lehrwert: rund 1,4 m Biegung je g
    // Vorsteuerung des Höhenruders: gleicht das Nickmoment von Querrudern und Spoilern aus (Grad je Grad), mit dem Abwind, der am Leitwerk fehlt
    const tl = LT.S * LT.a * (LT.x - xcg), nick = (r, cl, cm) => { const l = r.map((v, j) => 2 * v * w.c[j] * dy * cl); return (sum(l.map((v, j) => v * (w.x[j] - xcg) + v / cl * cm * w.c[j])) - 0.38 * sum(l) / La * tl) / (tl * LT.e); }, ka = nick(w.ail, CLA, CLA * 0.18), ks = nick(w.spo, CLS, 0);
    return Object.assign(w, { ka, ks, M, I: M * 13.2 ** 2, S0, x0, xcg, xn, xw: sum(w.x.map((x, j) => x * w.c[j])) / sum(w.c), me, ke, La, f1: Math.sqrt(ke / me) / (2 * PI), mw: 2 * sum(w.m) });
  });

  /* ---------- 1 g und Lastvielfaches (ruhig): Verteilung, Biegung, Wurzelmoment einer Seite ---------- */
  // ruhiger Flug: Auftrieb zwischen Tiefenverteilung und Ellipse
  function base(P) { const W = P.M * G, el = P.y.map(y => Math.sqrt(1 - (y / P.b) ** 2)), s1 = sum(P.c) * P.dy + P.S0 / 2, s2 = PI / 4 * P.b, L = P.c.map((c, j) => W / 2 * P.dy * 0.5 * (c / s1 + el[j] / s2)), Mb = sum(L.map((l, j) => (l - P.m[j] * G) * (P.y[j] - Y0))); return { L, F: L.map((l, j) => l - P.m[j] * G), M: Mb, e: 2 * sum(L.map((l, j) => (l - P.m[j] * G) * P.ph[j])) / P.ke }; }
  // dn mal das Gewicht zusätzlich, Querruder ail und Spoiler spo (Grad): Anstellwinkel und Biegung im Gleichgewicht
  function steady(P, kt, dn, ail, spo, flex) {
    const Q = 0.5 * 1.225 * (kt * KT) ** 2, fx = flex === false ? 0 : 1, qs = P.c.map(c => Q * c * P.dy), W = P.M * G, d = P.c.map((c, j) => -qs[j] * (CLA * P.ail[j] * ail * RAD + CLS * P.spo[j] * spo * RAD)), A = P.a.map((a, j) => qs[j] * a), T = A.map((a, j) => -a * P.dp[j] * Math.sin(SW) * fx), cen = Q * P.S0 * 4.5;
    // Unbekannte: al, e. Kräfte: 2ΣL + Mitte = dn W; Biegung: 2Σ(L − m dn g)φ = k e
    const a11 = 2 * sum(A) + cen, a12 = 2 * sum(T), b1 = dn * W - 2 * sum(d), a21 = 2 * sum(A.map((v, j) => v * P.ph[j])), a22 = 2 * sum(T.map((v, j) => v * P.ph[j])) - P.ke, b2 = 2 * sum(P.m.map((m, j) => (m * dn * G - d[j]) * P.ph[j])), D = a11 * a22 - a12 * a21, al = (b1 * a22 - a12 * b2) / D, e = (a11 * b2 - a21 * b1) / D;
    const L = A.map((a, j) => a * al + T[j] * e + d[j]); return { al: al / RAD, e, L, F: L.map((l, j) => l - P.m[j] * dn * G), M: sum(L.map((l, j) => (l - P.m[j] * dn * G) * (P.y[j] - Y0))) };
  }

  // Biegemoment an jedem Streifen, geteilt durch das Moment dort beim Abfangen mit 2,5 g ohne Entlastung (1 = dafür ist der Flügel gebaut)
  const local = (P, F) => { const o = new Array(N); let q = 0, m = 0; for (let i = N - 1; i >= 0; i--) { o[i] = m + F[i] * P.dy * 0.25; q += F[i]; m += q * P.dy; } return o; };
  const strain = (P, F) => { const ref = memo('ref', () => { const p = plane(210, 0), a = base(p), b = steady(p, 280, 1.5, 0, 0, true); return local(p, a.F.map((v, j) => v + b.F[j])); }); return local(P, F).map((v, i) => v / (ref[i] + ref[0] * 0.02)); };

  /* ---------- Flug durch die Böe ---------- */
  // o: { t Masse in t, kt EAS, H ft, k Stärke (1 = Bemessungsböe, − = Abwind), flex, ext, on, ail, spo, ele, sen: acc | nose | lidar, look m, act °/s, gust: 'one' | 'rough' }
  const LAG = 0.04, FILT = 0.03, DEAD = 0.05, NOSET = 0.22, LIDT = 0.45;                          // Rechenzeit, Filter des Beschleunigungsmessers, Schwelle in g, Zeit zum Prüfen des Signals von der Nase und vom Laser
  const waves = memo('w', () => { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, W = []; const L0 = 762 / 2; for (let i = 0; i < 70; i++) { const om = 0.004 * Math.pow(60, i / 69), dw = om * Math.log(60) / 69, z = (1.339 * L0 * om) ** 2, ph = L0 / PI * (1 + 8 / 3 * z) / Math.pow(1 + z, 11 / 6); W.push([om, Math.sqrt(2 * ph * dw), r() * 2 * PI]); } return W; });   // von Kármán, Streuung 1
  function gustAt(o) {                                                 // w (m/s EAS) am Ort s hinter dem Anfang der Böe
    if (o.gust === 'rough') { const T = memo('rg', () => { const a = new Float64Array(9001); for (let i = 0; i <= 9000; i++) { const s = i; let v = 0; for (const [om, am, p] of waves) v += am * Math.cos(om * s + p); a[i] = v; } return a; }), sg = 4.4 * o.k; return s => { if (s <= 0) return 0; const i = Math.min(8999, s), n = Math.floor(i), f = i - n; return sg * (T[n] + (T[n + 1] - T[n]) * f) * clamp(s / 150, 0, 1); }; }
    const U = uds(o.H) * o.k; return s => U * shape(s, o.H);
  }
  const TEND = { one: 5, rough: 30 }, PRE = 0.6;
  const KEYS = ['t', 'kt', 'H', 'k', 'flex', 'ext', 'on', 'ail', 'spo', 'ele', 'sen', 'look', 'act', 'gust'], DEF = { t: 210, kt: 280, H: 200, k: 1, flex: true, ext: 0, on: true, ail: true, spo: true, ele: true, sen: 'nose', look: 120, act: 60, gust: 'one' };
  function simulate(o0) {
    const o = Object.assign({}, DEF, o0), key = 's' + KEYS.map(k => o[k]).join(); if (cache[key]) return cache[key]; if (++simulate.n > 90) { for (const k in cache) if (k[0] === 's') delete cache[k]; simulate.n = 0; }
    const P = plane(o.t, o.ext), V = tas(o.kt), Ve = o.kt * KT, Q = 0.5 * 1.225 * Ve * Ve, w = gustAt(o), T = TEND[o.gust], n = Math.round((T + PRE) / DT), fx = o.flex ? 1 : 0, B0 = base(P), sr = Math.sqrt(SIG);
    // Regler: gewünschter Ausschlag (Anteil 0 … 1) je m/s Böe; die Bemessungsböe bei 350 ft bringt vollen Ausschlag
    const KW = 1 / (uds(250) * 0.95), KN = 1.3, rate = o.act, tau = 0.03;
    let h1 = 0, th = 0, q = 0, e = 0, e1 = 0, a = 0, s = 0, el = 0, nz = 0, nf = 0, hd = 0, ed = 0, qd = 0, h = 0; const lg = new Float64Array(N), lagC = { c: 0, t: 0 }, cmdL = [], eps = [], nd = Math.round(LAG / DT), st = 5;
    const H = { t: [], n: [], M: [], e: [], a: [], s: [], el: [], w: [], th: [], h: [], nc: [], L: [], cmd: [], S: [] }; const ax = P.x, qs = P.c.map(c => Q * c * P.dy), up = P.y.map((_, j) => -P.dp[j] * Math.sin(SW) * fx), dtail = (LT.x - P.xcg) / V, ndT = Math.round(dtail / DT);
    for (let i = 0; i <= n; i++) {
      const t = i * DT - PRE, at = x => w(V * t - x) / Ve;             // t = 0: die Nase erreicht die Böe
      // Fühler und Befehl
      let c = 0; if (o.on) { if (o.sen === 'acc') { const v = Math.abs(nf) < DEAD ? 0 : nf - Math.sign(nf) * DEAD; c = KN * v; } else { 
          // Ziel: Die Ruder wirken 0,05 s nach der Böe am Flügel, dann trifft es die Biegung am besten. Früher geht nur, was der Fühler gesehen und der Rechner geprüft hat
          const best = V * (t + tau + LAG - 0.05) - P.xw, see = V * (t - (o.sen === 'lidar' ? LIDT : NOSET)) + (o.sen === 'lidar' ? o.look : -XPROBE), x = Math.min(best, see); if (o.sen === 'lidar') { const d = o.look * 0.12; c = KW * (w(x - d) + w(x - d / 2) + w(x) + w(x + d / 2) + w(x + d)) / 5; } else c = KW * w(x); } }
      cmdL.push(clamp(c, -1, 1)); const cd = cmdL[Math.max(0, i - nd)], mv = (x, to) => { const d = clamp((to - x) / 0.03, -rate, rate) * DT; return x + d; };
      a = mv(a, o.ail ? cd * AG : 0); s = mv(s, o.spo ? Math.max(0, cd) * SG : 0);
      const ff = o.ele && o.on ? 1 : 0; el = mv(el, clamp(ff * (P.ka * a + P.ks * s) + 55 * q, -15, 15));
      // Luftkräfte
      const L = new Float64Array(N), Fj = new Float64Array(N), kf = V / 1.9; let F = 0, Fe = 0, Mp = 0, M0 = 0; const hv = -h1 / V;
      for (let j = 0; j < N; j++) { const al = at(ax[j]) + th + hv + q * (ax[j] - P.xcg) / V - P.ph[j] * e1 / V + up[j] * e; lg[j] += (al - lg[j]) * Math.min(1, DT * kf / P.c[j]); const l = qs[j] * (P.a[j] * lg[j] - CLA * P.ail[j] * a * RAD - CLS * P.spo[j] * s * RAD); L[j] = l; F += 2 * l; Fe += 2 * l * P.ph[j]; Mp -= 2 * l * (ax[j] - P.xcg) - 2 * qs[j] * CLA * 0.18 * P.ail[j] * a * RAD * P.c[j]; }
      const ac = at(P.x0) + th + hv; lagC.c += (ac - lagC.c) * DT * kf / ch(Y0); const Lc = Q * P.S0 * 4.5 * lagC.c; F += Lc; Mp -= Lc * (P.x0 - P.xcg);
      eps.push(0.38 * F / (Q * P.La)); const at2 = at(LT.x) + th + hv + q * (LT.x - P.xcg) / V - eps[Math.max(0, i - ndT)]; lagC.t += (at2 - lagC.t) * DT * kf / 4; const Lt = Q * LT.S * LT.a * (lagC.t + LT.e * el * RAD); F += Lt; Mp -= Lt * (LT.x - P.xcg);
      // Bewegung: Steigen, Nicken, Biegen. Die Masse der Flügel koppelt Steigen und Biegen
      const mc = 2 * sum(P.m.map((m, j) => m * P.ph[j])); if (fx) { const g1 = F, g2 = Fe - P.ke * e - 2 * 0.03 * Math.sqrt(P.ke * P.me) * e1, D = P.M * P.me - mc * mc; hd = (g1 * P.me - mc * g2) / D; ed = (P.M * g2 - mc * g1) / D; } else { hd = F / P.M; ed = 0; }
      qd = Mp / P.I; h1 += hd * DT; h += h1 * DT; q += qd * DT; th += q * DT; e1 += ed * DT; e += e1 * DT; nz = hd / G; nf += (nz - nf) * DT / FILT;
      if (i % st === 0) { for (let j = 0; j < N; j++) { Fj[j] = L[j] - P.m[j] * (hd - qd * (ax[j] - P.xcg) + P.ph[j] * ed) + B0.F[j]; M0 += (Fj[j] - B0.F[j]) * (P.y[j] - Y0); } H.S.push(strain(P, Fj)); H.t.push(t); H.n.push(1 + nz); H.M.push(M0); H.e.push(e); H.a.push(a); H.s.push(s); H.el.push(el); H.w.push(w(V * t - P.xcg) / sr); H.th.push(th / RAD); H.h.push(h); H.nc.push((hd + qd * (P.xcg - 8)) / G); H.L.push(Array.from(L)); H.cmd.push(cd); }
    }
    const ab = L => L.reduce((m, v) => Math.max(m, Math.abs(v)), 0), rms = L => Math.sqrt(sum(L.map(v => v * v)) / L.length), sg = o.k < 0 ? -1 : 1, pk = L => L.reduce((m, v) => Math.max(m, v * sg), 0);
    return (cache[key] = Object.assign(H, { o, P, V, B0, dt: DT * st, T, pre: PRE, dM: pk(H.M), dn: pk(H.n.map(v => v - 1)), de: pk(H.e), aM: ab(H.M), dth: ab(H.th), rM: rms(H.M), rn: rms(H.n.map(v => v - 1)), rel: pk(H.M) / B0.M, U: uds(o.H) * o.k / sr, tup: ax[N - 2] / V }));
  }
  simulate.n = 0;
  const off = o => Object.assign({}, o, { on: false }), saved = o => { const a = simulate(o), b = simulate(off(o)); return 1 - a.dM / b.dM; };
  // Ermüdung: Schwingbreiten zwischen den Umkehrpunkten, Schaden ~ Breite hoch 5 (Lehrwert); Rückgabe: Verhältnis zweier Flüge
  const damage = r => { const L = r.M, E2 = []; for (let i = 1; i < L.length - 1; i++) if ((L[i] - L[i - 1]) * (L[i + 1] - L[i]) <= 0) E2.push(L[i]); let d = 0; for (let i = 1; i < E2.length; i++) d += Math.abs(E2[i] - E2[i - 1]) ** 5; return d; };
  // Abfangen mit n g: Querruder und Spoiler nehmen aussen Last weg
  const mla = (o, n, on) => { const P = plane(o.t, o.ext), k = on ? clamp((n - 1.3) / 0.9, 0, 1) : 0, a = o.ail === false ? 0 : k * AMAX, s = o.spo === false ? 0 : k * SMAX * 0.6, B0 = base(P), r = steady(P, o.kt, n - 1, a, s, o.flex); return { a, s, n, M: B0.M + r.M, rel: (B0.M + r.M) / B0.M, e: B0.e + r.e, F: r.F.map((v, j) => v + B0.F[j]), L: r.L.map((v, j) => v + B0.L[j]), B0, P, al: r.al, xb: 0 }; };
  // Abfangen als Zeitverlauf: in 1,2 s auf n, halten, zurück. Gleiche Felder wie simulate, damit Bild und Kurven beides zeigen können
  const PT = 5, prof = t => clamp(Math.min((t - 0.3) / 1.2, (PT - 0.7 - t) / 1.2), 0, 1), sm = u => u * u * (3 - 2 * u);
  const pull = o0 => { const o = Object.assign({}, DEF, { n: 2.5 }, o0), key = 'q' + ['t', 'kt', 'flex', 'ext', 'on', 'ail', 'spo', 'n'].map(k => o[k]).join(); return memo(key, () => {
    const P = plane(o.t, o.ext), B0 = base(P), H = { t: [], n: [], M: [], e: [], a: [], s: [], el: [], w: [], th: [], h: [], L: [], S: [] }, V = tas(o.kt); let th = 0;
    for (let i = 0; i <= PT * 100; i++) { const t = i / 100, n = 1 + (o.n - 1) * sm(prof(t)), r = mla(o, n, o.on); th += (n - 1) * G / V / 100 / RAD; H.t.push(t); H.n.push(n); H.M.push(r.M - B0.M); H.e.push(r.e - B0.e); H.a.push(r.a); H.s.push(r.s); H.el.push(-(n - 1) * 3 + 0.4 * (P.ka * r.a + P.ks * r.s)); H.w.push(0); H.th.push(th + r.al); H.h.push(0); H.L.push(r.L.map((v, j) => v - B0.L[j])); H.S.push(strain(P, r.F)); }
    const pk = L => L.reduce((m, v) => Math.max(m, v), 0); return Object.assign(H, { o, P, V, B0, dt: 0.01, T: PT, pre: 0, dM: pk(H.M), dn: o.n - 1, de: pk(H.e), rel: pk(H.M) / B0.M, U: 0, aM: pk(H.M), dth: pk(H.th) }); }); };
  const flight = o => o.gust === 'pull' ? pull(o) : simulate(o);
  // Entwurf: grösstes Wurzelmoment aus Bemessungsböen (Aufwind) und dem Abfangen mit 2,5 g
  const HS = [30, 100, 200, 350], design = o => memo('d' + ['t', 'kt', 'ext', 'on', 'ail', 'spo', 'ele', 'sen', 'look', 'act', 'flex'].map(k => o[k]).join(), () => { const g = Math.max(...HS.map(H => { const r = simulate(Object.assign({}, o, { H, k: 1, gust: 'one' })); return r.B0.M + r.dM; })), m = mla(o, 2.5, o.on).M; return { g, m, max: Math.max(g, m) }; });
  const LIMIT = memo('lim', () => design(Object.assign({}, DEF, { on: false })).max), drag = ext => 0.4 * (1 - 1 / (1 + ext) ** 2) - 0.22 * ext;   // Anteil des Widerstands im Reiseflug, abgestimmt auf L-1011: 5,8 % Spannweite, 3 %
  return { RAD, KT, FT, G, N, DT, Y0, B, le, te, ch, AIL, SPO, AMAX, SMAX, AG, SG, XPROBE, ALT, SIG, FG, tas, uds, shape, plane, base, steady, simulate, off, saved, damage, mla, pull, flight, design, LIMIT, drag, DEF, KEYS, LAG, DEAD, NOSET, LIDT, HS, clamp, gustAt };
})();
if (typeof module !== 'undefined') module.exports = R;
