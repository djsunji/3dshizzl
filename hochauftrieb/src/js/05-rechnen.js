// Rechenkern ohne Browser prüfbar (node hochauftrieb/src/pruefen.js).
// Schnitt: Grundprofil (13 % dick) mit sechs Hinterkanten- und fünf Vorderkantenformen; Umrisse der Teile, Strömung um alle Teile zugleich
// mit dem Panelverfahren (Quellen je Panel, ein Wirbel je Teil, Kutta-Bedingung an jeder Hinterkante), Beiwerte als Lehrwerte.
// Flugzeuge: A321neo, Cessna 172 und Boeing 747-8 mit Klappenstufen, Überziehgeschwindigkeit, Gleitwinkel und den Vorführungen.
const HL = (() => {
  const DEG = Math.PI / 180, PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Grundprofil, Anteile der Sehne ---------- */
  const yt = x => 5 * 0.13 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4) + 0.0006 * x;
  const yc = x => x < 0.4 ? 0.02 / 0.16 * (0.8 * x - x * x) : 0.02 / 0.36 * (0.2 + 0.8 * x - x * x);
  const yU = x => yc(x) + yt(x), yL = x => yc(x) - yt(x);
  // Stützstellen, dicht an beiden Enden
  const cosp = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, 0.5 - 0.5 * Math.cos(i / n * PI)));
  const rot = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c + y * s, o[1] - x * s + y * c]; };   // a > 0: Hinterkante nach unten
  const shift = (P, dx, dy) => P.map(p => [p[0] + dx, p[1] + dy]);
  function minDist(p, P) { let m = 9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-12, u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L, 0, 1), d = Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); if (d < m) m = d; } return m; }
  function inside(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }

  /* ---------- Bauarten ---------- */
  // xf: Beginn der Klappe unten, lip: Ende der Deckhaut oben, ov/gap: Überdeckung und Spalt ganz ausgefahren, split: zweite Klappe
  const TE = {
    none: { n: 'No flap', s: 'Clean trailing edge' },
    plain: { n: 'Plain flap', s: 'Hinged rear part', dmax: 40 },
    split: { n: 'Split flap', s: 'Lower skin only', dmax: 40 },
    slotted: { n: 'Slotted flap', s: 'Opens one slot', dmax: 40, xf: 0.74, lip: 0.81, ov: 0.012, gap: 0.016 },
    fowler: { n: 'Fowler flap', s: 'Back, then down', dmax: 40, xf: 0.69, lip: 0.93, ov: 0.004, gap: 0.017 },
    double: { n: 'Double-slotted', s: 'Fowler with two slots', dmax: 40, xf: 0.66, lip: 0.90, ov: 0.004, gap: 0.017, aft: { xf: 0.875, lip: 0.935, ov: 0.006, gap: 0.012 } },
  };
  const LE = {
    none: { n: 'No device', s: 'Fixed leading edge' },
    droop: { n: 'Droop nose', s: 'Bends down, no slot', amax: 22 },
    krueger: { n: 'Krueger flap', s: 'Folds out from below', amax: 100 },
    slat: { n: 'Slat', s: 'Opens a slot', amax: 27 },
  };
  const xsU = cosp(0, 1, 46), XS0 = 0.032, XS1 = 0.165, KH = [0.014, -0.0205];

  // Nase eines Teils: Ober- und Unterseite laufen ab x0 rund zusammen. up/lo: Funktionen, uU/uL: Länge der Rundung oben und unten
  function noseBlock(x0, x1, up, lo, uU, uL, n) {
    const e = (x, L) => { const u = clamp((x - x0) / L, 0, 1); return Math.sqrt(1 - (1 - u) ** 2); }, c = x => lerp(lo(x), up(x), 0.42);
    const X = Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * (1 - Math.cos(i / n * PI / 2)));
    return { U: X.map(x => [x, c(x) + (up(x) - c(x)) * e(x, uU)]), L: x2 => Array.from({ length: Math.round(n * 0.7) + 1 }, (_, i) => 1 - Math.cos(i / Math.round(n * 0.7) * PI / 2)).map(u => { const x = x0 + (x2 - x0) * u; return [x, c(x) + (lo(x) - c(x)) * e(x, uL)]; }) };
  }
  // Abstand der eingefahrenen Klappe unter der Deckhaut: vorn mehr, hinter der Lippe weich auf null
  const skin = (Tf, x) => { const s = 0.05, a = 0.0035 + s * Math.max(0, Tf.lip - x); return Math.min(0.0155, x < Tf.lip ? a : 0.0035 * (1 - clamp((x - Tf.lip) / 0.06, 0, 1)) ** 1.2); };
  // Umrisse aller Teile für eine Stellung: { el: [{ id, U: Oberseite von der Nase zur Hinterkante, L: Unterseite von der Nase nach hinten, cove, sep }] }
  // U und L beginnen beide an der Nase. cove: nur zum Zeichnen (Hohlraum), die Strömung läuft über die geglättete Linie.
  function geometry(o) {
    const te = o.te || 'none', d = te === 'none' ? 0 : clamp(o.d || 0, 0, 40), le = o.le || 'none', k = le === 'none' ? 0 : clamp(o.k === undefined ? 1 : o.k, 0, 1), T = TE[te], el = [], slots = [];
    const flapOut = (o.draw || d > 1.5) && !!T.xf, slatOut = le === 'slat' && (o.draw || k > 0.03);   // draw: fürs Bild auch eingefahren als eigene Teile
    let U = xsU.map(x => [x, yU(x)]), L = xsU.map(x => [x, yL(x)]);
    const bendTE = p => { if (te !== 'plain' || p[0] < 0.7) return p; const q = smooth(p[0], 0.7, 0.8), o1 = [0.75, yc(0.75)]; return rot(p, o1, d * DEG * q); };
    const bendLE = p => { if (le !== 'droop' || p[0] > 0.2) return p; const q = smooth(0.2 - p[0], 0, 0.13), o1 = [0.165, yL(0.165) + 0.02]; return rot(p, o1, -LE.droop.amax * k * DEG * q); };
    // Hauptteil
    if (slatOut) {
      const nb = noseBlock(XS0, XS1 + 0.02, x => yU(x) - 0.004 * (1 - smooth(x, XS1 - 0.09, XS1 + 0.02)), yL, XS1 - XS0 + 0.01, 0.06, 18), xe = XS1 + 0.02;
      U = nb.U.concat(xsU.filter(x => x > xe + 0.004).map(x => [x, yU(x)])); L = nb.L(0.16).concat(xsU.filter(x => x > 0.165).map(x => [x, yL(x)]));
    }
    let cove = null, base = null;
    if (flapOut) {
      const lip = [T.lip, yU(T.lip)], lo = [T.xf - 0.012, yL(T.xf - 0.012)];
      U = U.filter(p => p[0] < T.lip - 0.004).concat([lip]); L = L.filter(p => p[0] < T.xf - 0.018).concat([lo]);
      // geglättete Trennlinie im Hohlraum: von der Unterkante sanft zur Lippe
      const lm = [lip[0], lip[1] - 0.0035], b1 = [lo[0] + (lm[0] - lo[0]) * 0.42, lo[1] + 0.012], b2 = [lm[0] - (lm[0] - lo[0]) * 0.36, lm[1] - 0.010];
      for (let i = 1; i < 14; i++) { const u = 1 - (1 - i / 14) ** 1.35, v = 1 - u; L.push([v ** 3 * lo[0] + 3 * v * v * u * b1[0] + 3 * v * u * u * b2[0] + u ** 3 * lm[0], v ** 3 * lo[1] + 3 * v * v * u * b1[1] + 3 * v * u * u * b2[1] + u ** 3 * lm[1]]); }
      const th = skin(T, T.xf) - 0.003; cove = [lo, [T.xf - 0.010, yL(T.xf) + 0.014], [T.xf - 0.002, yU(T.xf) - th - 0.008], ...cosp(T.xf + 0.012, T.lip, 8).map(x => [x, yU(x) - Math.max(0.002, skin(T, x) - 0.003)])];
    }
    if (te === 'split' && (o.draw || d > 1.5)) {
      const h = [0.78, yL(0.78)], tip = rot([1, yL(1)], h, d * DEG), un = x => yU(x) - Math.min(0.55 * (yU(x) - yL(x)), 0.02);
      base = { tip, hinge: h, plate: [h, tip], under: cosp(0.785, 1, 10).map(x => [x, un(x)]) };
      L = L.filter(p => p[0] < 0.775).concat(cosp(0, 1, 10).map(u => { const p = rot([lerp(0.78, 1, u), yL(lerp(0.78, 1, u))], h, d * DEG); return p; }));
    }
    U = U.map(p => bendLE(bendTE(p))); L = L.map(p => bendLE(bendTE(p)));
    const main = { id: 'main', U, L, cove, base }; let krug = null;
    if (le === 'krueger' && k > 0) krug = kruegerPlate(k);
    if (krug && k > 0.97) {                                             // ausgeklappt: Platte und Nase bilden zusammen einen Umriss
      const P = krug.P, tipI = krug.tip, up = krug.top, join = U.findIndex(p => p[0] > 0.022 && p[1] > up[up.length - 1][1] + 0.004);
      main.aU = up.concat(U.slice(join)); const back = L.findIndex(p => p[0] > 0.15); main.aL = krug.bot.concat([0.3, 0.62].map(u => [lerp(krug.bot[krug.bot.length - 1][0], L[back][0], u), lerp(krug.bot[krug.bot.length - 1][1], L[back][1], u) - 0.004]), L.slice(back)); void P; void tipI;
    }
    if (slatOut) {
      const a = LE.slat.amax * k * DEG, xT = XS1, S0 = xsU.filter(x => x < xT - 0.004).map(x => [x, yU(x)]).concat([[xT, yU(xT)]]);
      const nb = noseBlock(XS0, XS1 + 0.02, x => yU(x) - 0.004, yL, XS1 - XS0 + 0.01, 0.06, 16);
      // Unterseite: Nase, untere Lippe, Innenseite nach dem Umriss der festen Nase bis zur Hinterkante
      const inn = nb.U.filter(p => p[0] < xT - 0.012).map(p => [p[0] - 0.0045, p[1] + 0.001]), S1 = xsU.filter(x => x < 0.03).map(x => [x, yL(x)]).concat([[0.034, yL(0.034)]], inn.slice(1), [[xT, yU(xT) - 0.0016]]);
      const o1 = [xT, yU(xT)], R = P => P.map(p => rot(p, o1, -a)), kx = smooth(k, 0, 0.75), tx = lerp(xT, XS0 + 0.016, kx), gap = lerp(0.002, 0.0185, smooth(k, 0.05, 0.8));
      // Hinterkante über die feste Nase legen: Abstand = Spalt
      let y0 = 0, y1 = 0.16; const pt = y => [tx, (nb.U.find(p => p[0] >= tx) || nb.U[0])[1] + y]; for (let i = 0; i < 24; i++) { const m = (y0 + y1) / 2; if (minDist(pt(m), U) < gap) y0 = m; else y1 = m; }
      const q = pt(y1), dx = q[0] - xT, dy = q[1] - yU(xT);
      el.push({ id: 'slat', U: shift(R(S0), dx, dy), L: shift(R(S1), dx, dy) }); slots.push({ a: q, b: near(U, q), id: 'slat' });
    }
    el.push(main);
    if (flapOut) {
      const place = (Tf, dd, U0, ref, upTo, nextLip, id) => {              // Klappe in der eingefahrenen Lage bauen, drehen, unter die Lippe setzen
        const lipP = ref[ref.length - 1], up = x => yU(x) - skin(Tf, x), L0 = 1 - Tf.xf, nb = noseBlock(Tf.xf, upTo, up, yL, 0.34 * L0, 0.13 * L0, 26), Lw = nb.L(nextLip ? nextLip.xf - 0.008 : 1); let UU = nb.U, LL = Lw;
        if (nextLip) { UU = UU.filter(p => p[0] < nextLip.lip - 0.004).concat([[nextLip.lip, yU(nextLip.lip)]]); const lo = LL[LL.length - 1], lm = [nextLip.lip, yU(nextLip.lip) - 0.003]; for (let i = 1; i < 9; i++) { const u = i / 9; LL.push([lerp(lo[0], lm[0], u), lerp(lo[1], lm[1], u * u * (1.6 - 0.6 * u))]); } }
        const t = clamp(dd / 40, 0, 1), aft = id === 'flap' && Tf.lip > 0.85 ? 1 - (1 - t) ** 3.4 : 1 - (1 - t) ** 3, ov = lerp(Tf.lip - Tf.xf, Tf.ov, aft), gp = lerp(0.004, Tf.gap, smooth(t, 0, 0.45)), o1 = [Tf.xf, yL(Tf.xf)];
        const R = P => P.map(p => rot(p, o1, dd * DEG)); let a = R(UU), b = R(LL); const mx = Math.min(...a.map(p => p[0]), ...b.map(p => p[0])), dx = lipP[0] - ov - mx; a = shift(a, dx, 0); b = shift(b, dx, 0);
        let y0 = -0.25, y1 = 0.12; for (let i = 0; i < 26; i++) { const m = (y0 + y1) / 2, A = shift(a, 0, m); const dis = Math.min(minDist(lipP, A), minDist(lipP, shift(b, 0, m))), over = inside(A.concat(shift(b, 0, m).reverse()), lipP[0], lipP[1]) || A[0][1] > lipP[1] - 0.002 || yOn(A, lipP[0]) > lipP[1]; if (over || dis < gp) y1 = m; else y0 = m; }
        return { U: shift(a, 0, y0), L: shift(b, 0, y0), dx, dy: y0, o1, dd };
      };
      if (!T.aft) { const f = place(T, d, null, main.U, 1, null, 'flap'); el.push({ id: 'flap', U: f.U, L: f.L }); slots.push({ a: main.U[main.U.length - 1], b: near(f.U, main.U[main.U.length - 1]), id: 'flap' }); }
      else {
        const f = place(T, d * 0.72, null, main.U, T.aft.lip, T.aft, 'flap'); el.push({ id: 'flap', U: f.U, L: f.L }); slots.push({ a: main.U[main.U.length - 1], b: near(f.U, main.U[main.U.length - 1]), id: 'flap' });
        const g = place(T.aft, d * 1.12, null, f.U, 1, null, 'aft'); el.push({ id: 'aft', U: g.U, L: g.L }); slots.push({ a: f.U[f.U.length - 1], b: near(g.U, f.U[f.U.length - 1]), id: 'aft' });
      }
    }
    if (flapOut) {                                                      // liegt die Klappe noch im Hohlraum, bilden Hauptteil und Klappe für die Strömung einen Umriss
      const f = el.find(e => e.id === 'flap'), body = main.U.concat(main.L.slice().reverse()), lip = main.U[main.U.length - 1];
      if (f.U.concat(f.L).some(p => inside(body, p[0], p[1]))) {
        const mL = main.aL || main.L, k0 = mL.findIndex(p => p[0] >= T.xf - 0.0125), i1 = f.U.findIndex(p => p[0] > lip[0] + 0.012), j1 = Math.max(1, f.L.findIndex(p => p[0] > mL[k0][0] + 0.03));
        main.aU = (main.aU || main.U).concat(f.U.slice(i1)); main.aL = mL.slice(0, k0 + 1).concat(f.L.slice(j1)); f.merged = true; const s = slots.find(q => q.id === 'flap'); s.shut = true;
      }
    }
    return { el, slots, krug, te, d, le, k };
  }
  function near(P, p) { let m = 9, q = P[0]; for (const a of P) { const d = Math.hypot(a[0] - p[0], a[1] - p[1]); if (d < m) { m = d; q = a; } } return q; }
  function yOn(P, x) { let y = -9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if ((x >= a[0] && x <= b[0]) || (x <= a[0] && x >= b[0])) y = Math.max(y, a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0] || 1e-9))); } return y; }
  // Krueger-Klappe: Platte mit runder Spitze, eingefahren flach in der Unterseite, dreht um die Nase nach vorn
  function kruegerPlate(k) {
    const n = 14, len = 0.125, th = 0.0075, c = u => 0.012 * Math.sin(PI * u), P = [], a = lerp(0, 2.46, k);  // Drehung im Bild: von hinten über unten nach vorn
    const up = [], dn = []; for (let i = 0; i <= n; i++) { const u = i / n, r = u > 0.78 ? 1 + 0.9 * Math.sin((u - 0.78) / 0.22 * PI / 2) : 1; up.push([u * len, c(u) + th * r]); dn.push([u * len, c(u) - th * r * 0.6]); }
    const tip = []; for (let i = 1; i < 7; i++) { const q = PI / 2 - i / 7 * PI; tip.push([len + Math.cos(q) * th * 1.4, c(1) + th * 0.38 + Math.sin(q) * th * 1.52]); }
    const tr = p => { const x = p[0], y = p[1] * (k > 0.5 ? 1 : 1), s = -a - 0.18 * (1 - k); return [KH[0] + x * Math.cos(s) - y * Math.sin(s), KH[1] + x * Math.sin(s) + y * Math.cos(s)]; };
    const A = up.map(tr), B = dn.map(tr), Q = tip.map(tr), loop = A.concat(Q, B.slice().reverse()); void P;
    // ausgeklappt liegt die ursprüngliche Unterseite (dn) aussen vorn oben, up hinten unten
    const m = Q[3]; const nose = [m, Q[4], Q[5]].concat(B.slice().reverse()).slice(0, -1), bot = [m, Q[2], Q[1], Q[0]].concat(A.slice().reverse().slice(0, -3));
    return { P: loop, tip: m, top: nose, bot };
  }

  /* ---------- Beiwerte (Lehrwerte): c_l bezogen auf die Sehne ohne ausgefahrene Teile ---------- */
  // dcl: Zuwachs des Höchstauftriebs bei 40°, das: Änderung des kritischen Anstellwinkels, cd: Widerstand bei 40°, cm: Nickmoment, ext: Zuwachs der Tiefe
  const TP = { none: { dcl: 0, das: 0, cd: 0, cm: 0, ext: 0 }, plain: { dcl: 0.8, das: -3.4, cd: 0.075, cm: -0.16, ext: 0 }, split: { dcl: 0.9, das: -1.8, cd: 0.135, cm: -0.17, ext: 0 }, slotted: { dcl: 1.2, das: -2.6, cd: 0.05, cm: -0.22, ext: 0.05 }, fowler: { dcl: 1.6, das: -2.2, cd: 0.06, cm: -0.36, ext: 0.22 }, double: { dcl: 1.9, das: -2.8, cd: 0.078, cm: -0.44, ext: 0.27 } };
  const LP = { none: { dcl: 0, das: 0, cd: 0, ext: 0 }, droop: { dcl: 0.3, das: 3.0, cd: 0.004, ext: 0 }, krueger: { dcl: 0.37, das: 3.7, cd: 0.012, ext: 0.07 }, slat: { dcl: 0.56, das: 5.6, cd: 0.008, ext: 0.07 } };
  const G = { plain: d => (1 - Math.exp(-d / 17)) / (1 - Math.exp(-40 / 17)), x: d => (1 - Math.exp(-d / 26)) / (1 - Math.exp(-40 / 26)) };
  const extOf = o => { const t = clamp((o.d || 0) / 40, 0, 1), T = TP[o.te || 'none']; return T.ext * (1 - (1 - t) ** 2.4) + LP[o.le || 'none'].ext * (o.le === 'none' ? 0 : o.k === undefined ? 1 : o.k); };
  const CLA = 6.0, kirch = f => ((1 + Math.sqrt(f)) / 2) ** 2;
  const memoC = {};
  function crit(o) {
    const te = o.te || 'none', le = o.le || 'none', d = te === 'none' ? 0 : o.d || 0, k = le === 'none' ? 0 : o.k === undefined ? 1 : o.k, key = [te, le, d, k].join(); if (memoC[key]) return memoC[key];
    const T = TP[te], L = LP[le], g = te === 'plain' || te === 'split' ? G.plain(d) : G.x(d), ext = extOf({ te, le, d, k }), clm = 1.5 + T.dcl * g + L.dcl * k * (te === 'none' ? 1 : 1.05), am = 15 + T.das * g + L.das * k, s1 = 2.2, s2 = te === 'none' ? 4 : 3.4, sl = CLA * (1 + ext);
    // Ablösung so, dass der höchste Beiwert genau bei am und clm liegt: a1 und a0 aus der Kirchhoff-Form
    let c = { a0: 0, a1: am, s1, s2, sl, am, clm, ext };
    for (let i = 0; i < 40; i++) { const pk = peak(c); c.a1 += (am - pk[0]) * 0.8; c.a0 += (pk[1] - clm) / (sl * DEG * 0.8) * 0.8; if (Math.abs(am - pk[0]) < 0.02 && Math.abs(pk[1] - clm) < 0.003) break; }
    return memoC[key] = c;
  }
  const sepF = (a, c) => { const d = a - c.a1, f = d <= 0 ? 1 - 0.3 * Math.exp(d / c.s1) : 0.06 + 0.64 * Math.exp(-d / c.s2); return f > 0.985 ? 1 : f; };
  const clOf = (a, c) => c.sl * kirch(sepF(a, c)) * Math.sin((a - c.a0) * DEG);
  function peak(c) { let b = [0, -9]; for (let a = c.a1 - 5; a < c.a1 + 6; a += 0.05) { const v = clOf(a, c); if (v > b[1]) b = [a, v]; else if (a > c.a1 + 0.2) break; } return b; }
  function coeffs(o) {
    const c = crit(o), te = o.te || 'none', le = o.le || 'none', d = te === 'none' ? 0 : o.d || 0, k = le === 'none' ? 0 : o.k === undefined ? 1 : o.k, T = TP[te], f = sepF(o.aoa, c), cl = clOf(o.aoa, c), t = d / 40;
    const cdF = T.cd * (te === 'split' ? t ** 1.15 : te === 'plain' ? 0.15 * t + 0.85 * t * t : t ** 1.8), cd = 0.0085 + 0.0045 * cl * cl * 0.5 + cdF + LP[le].cd * k + 2.0 * Math.sin(Math.max(0, o.aoa + 3) * DEG) ** 2 * (1 - f) ** 1.3 + (le === 'slat' || le === 'krueger' ? 0.012 * k * smooth(4 - o.aoa, 0, 8) : 0);
    const g = te === 'plain' || te === 'split' ? G.plain(d) : G.x(d), cm = -0.045 + T.cm * g, xcp = clamp(0.25 - cm / Math.max(0.25, cl) + 0.17 * (1 - Math.sqrt(f)), 0.2, 0.75);
    // Ablösung auf der ungespaltenen Klappe: am Knick
    const fp = te === 'plain' ? lerp(1, 0.775, smooth(d, 11, 30)) : 1;
    return { cl, cd, f, fp, fx: Math.min(f, fp), cm, xcp, c, stalled: o.aoa > c.am + 0.35, ext: c.ext };
  }
  function polar(o) { const c = crit(o), P = []; for (let a = -4; a <= 28.01; a += 0.5) P.push([a, clOf(a, c)]); return { P, am: c.am, clm: c.clm }; }

  /* ---------- Panelverfahren für mehrere Teile ---------- */
  function solveLin(A, B) { // Gauss mit Spaltentausch, mehrere rechte Seiten als Spalten hinter der Matrix
    const n = A.length, w = n + B;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; if (p !== i) { const t = A[i]; A[i] = A[p]; A[p] = t; }
      const Ai = A[i], d = Ai[i]; for (let r = i + 1; r < n; r++) { const Ar = A[r], m = Ar[i] / d; if (m === 0) continue; for (let c = i; c < w; c++) Ar[c] -= m * Ai[c]; }
    }
    const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; const Ai = A[i]; for (let c = i + 1; c < n; c++) s -= Ai[c] * x[c]; x[i] = s / Ai[i]; } return x;
  }
  // bodies: Umrisse im Uhrzeigersinn ab der Hinterkante über unten zur Nase und oben zurück; Anströmung 1 in +x
  function panels(bodies) {
    let n = 0; const st0 = bodies.map(P => { const s = n; n += P.length - 1; return s; }), m = bodies.length, X = new Float64Array(n), Y = new Float64Array(n), S = new Float64Array(n), ct = new Float64Array(n), st = new Float64Array(n), xm = new Float64Array(n), ym = new Float64Array(n), bd = new Int32Array(n);
    bodies.forEach((P, b) => { for (let i = 0; i < P.length - 1; i++) { const j = st0[b] + i, dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1]; X[j] = P[i][0]; Y[j] = P[i][1]; S[j] = Math.hypot(dx, dy) || 1e-9; ct[j] = dx / S[j]; st[j] = dy / S[j]; xm[j] = P[i][0] + dx / 2; ym[j] = P[i][1] + dy / 2; bd[j] = b; } });
    const N = n + m, A = [], At = [], Bt = [];
    for (let i = 0; i < n; i++) {
      const r = new Float64Array(N + 1), at = new Float64Array(n), bt = new Float64Array(m);
      for (let j = 0; j < n; j++) {
        const sij = st[i] * ct[j] - ct[i] * st[j], cij = ct[i] * ct[j] + st[i] * st[j]; let lg, be;
        if (i === j) { lg = 0; be = PI; } else { const xe = X[j] + S[j] * ct[j], ye = Y[j] + S[j] * st[j], x1 = xm[i] - X[j], y1 = ym[i] - Y[j], x2 = xm[i] - xe, y2 = ym[i] - ye; lg = 0.5 * Math.log((x2 * x2 + y2 * y2) / (x1 * x1 + y1 * y1)); be = Math.atan2(y2 * x1 - x2 * y1, x2 * x1 + y2 * y1); }
        r[j] = (sij * lg + cij * be) / (2 * PI); r[n + bd[j]] += (cij * lg - sij * be) / (2 * PI); at[j] = (sij * be - cij * lg) / (2 * PI); bt[bd[j]] += (sij * lg + cij * be) / (2 * PI);
      }
      r[N] = st[i]; A.push(r); At.push(at); Bt.push(bt);
    }
    for (let b = 0; b < m; b++) { const i0 = st0[b], i1 = (b + 1 < m ? st0[b + 1] : n) - 1, k = new Float64Array(N + 1); for (let j = 0; j < n; j++) k[j] = At[i0][j] + At[i1][j]; for (let c = 0; c < m; c++) k[n + c] = Bt[i0][c] + Bt[i1][c]; k[N] = -(ct[i0] + ct[i1]); A.push(k); }
    const q = solveLin(A, 1), ut = new Float64Array(n); let cl = 0;
    for (let i = 0; i < n; i++) { let v = ct[i]; const a = At[i]; for (let j = 0; j < n; j++) v += a[j] * q[j]; for (let c = 0; c < m; c++) v += Bt[i][c] * q[n + c]; ut[i] = v; cl += 2 * q[n + bd[i]] * S[i]; }
    const i2 = 1 / (2 * PI);
    function vel(x, y, out) {
      let u = 1, v = 0;
      for (let j = 0; j < n; j++) { const dx = x - X[j], dy = y - Y[j], c = ct[j], s = st[j], xl = dx * c + dy * s, yl = -dx * s + dy * c, L = S[j], r1 = xl * xl + yl * yl, r2 = (xl - L) * (xl - L) + yl * yl, lg = 0.5 * Math.log((r1 + 1e-12) / (r2 + 1e-12)), th = Math.atan2(yl * L, r1 - xl * L), g = q[n + bd[j]], ul = i2 * (q[j] * lg + g * th), vl = i2 * (q[j] * th - g * lg); u += ul * c - vl * s; v += ul * s + vl * c; }
      out[0] = u; out[1] = v; return out;
    }
    return { bodies, st0, n, xm, ym, ut, cl, vel };
  }

  /* ---------- Alles für eine Lage ---------- */
  // Kanalachsen: Drehpunkt (0.4, 0), Anströmung +x
  const PIV = 0.4;
  const toT = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - PIV; return [PIV + x * c + p[1] * s, -x * s + p[1] * c]; };
  function dedupe(P) { const Q = [P[0]]; for (const p of P) { const q = Q[Q.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.0007) Q.push(p); } return Q; }
  function loopOf(U, L) { const nose = L[0]; void nose; const te = [(U[U.length - 1][0] + L[L.length - 1][0]) / 2, (U[U.length - 1][1] + L[L.length - 1][1]) / 2]; const l = L.slice(1, -1).reverse(), u = U.slice(0, -1); return dedupe([te, ...l, ...u]).concat([te]); }
  const cache = new Map();
  function flow(o) {
    const key = [o.te, o.d, o.le, o.k, o.aoa].join('|'); if (cache.has(key)) return cache.get(key);
    const g = geometry(o), a = o.aoa * DEG, q = coeffs(o), tr = P => P.map(p => toT(p, a)), E = g.el.map(e => ({ id: e.id, U: tr(e.aU || e.U), L: tr(e.aL || e.L), merged: e.merged })), mi = g.el.findIndex(e => e.id === 'main'), mEl = g.el[mi], Mn = E[mi], sepOn = q.fx < 0.93, base = mEl.base; let sol, sep = null;
    const others = E.filter((e, i) => i !== mi && !e.merged).map(e => loopOf(e.U, e.L));
    if (!sepOn && !base) sol = panels([loopOf(Mn.U, Mn.L), ...others]);
    else {
      const lipX = mEl.U[mEl.U.length - 1][0], xs = sepOn ? q.fx * lipX : 9, ui = sepOn ? Math.max(2, mEl.U.findIndex(p => p[0] >= xs)) : mEl.U.length - 1, off = Mn.U.length - mEl.U.length, i0 = ui + off, p0 = Mn.U[i0], p1 = Mn.U[i0 - 1], front = Mn.U.slice(0, i0), te = Mn.L[Mn.L.length - 1], teU = Mn.U[Mn.U.length - 1];
      const tl = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) || 1, tx = (p0[0] - p1[0]) / tl, ty = (p0[1] - p1[1]) / tl;
      // Unterrand des Nachlaufs: über die Klappen hinweg nach hinten
      const fl = E.filter(e => e.id === 'flap' || e.id === 'aft'), xEnd = Math.max(te[0], teU[0], ...fl.map(e => e.U[e.U.length - 1][0])), low = Math.min(te[1], teU[1], ...fl.map(e => e.U[e.U.length - 1][1]));
      const h = Math.max(0.01, p0[1] - low), stall = smooth(1 - q.f, 0.15, 0.7), Lw = 0.28 + (base ? 0.32 * Math.sin(g.d * DEG) + 0.15 : 0) + 1.6 * stall * smooth(h, 0, 0.25) + (q.fp < 0.95 ? 0.25 : 0);
      const clear = x => { let y = -9; for (const e of fl) y = Math.max(y, yOn(e.U, x)); return y > -8 ? y + 0.02 : null; };
      const build = ey => {
        const e = [xEnd + Lw, ey], D = e[0] - p0[0], dy1 = lerp(-0.05, ty / Math.max(0.2, Math.abs(tx)), sepOn ? 0.75 : 0.9), b1 = [p0[0] + D * 0.33, p0[1] + clamp(dy1, -0.6, 0.6) * D * 0.33 * 0.6], b2 = [e[0] - D * 0.4, e[1] + 0.12 * h], N = 40, top = [];
        for (let k = 0; k <= N; k++) { const u = 0.5 - 0.5 * Math.cos(k / N * PI), v = 1 - u; top.push([v ** 3 * p0[0] + 3 * v * v * u * b1[0] + 3 * v * u * u * b2[0] + u ** 3 * e[0], v ** 3 * p0[1] + 3 * v * v * u * b1[1] + 3 * v * u * u * b2[1] + u ** 3 * e[1]]); }
        const bot = [], NB = 22; for (let k = 1; k < NB; k++) { const u = k / NB, x = lerp(te[0], e[0], u); let y = lerp(te[1], e[1], u * u * (3 - 2 * u)) - 0.015 * Math.sin(PI * u); const c = clear(x); if (c !== null) y = Math.max(y, c); bot.push([x, y]); }
        // Rand glätten und oben über Fläche und Unterrand halten
        for (let r = 0; r < 3; r++) for (let k = 1; k < bot.length - 1; k++) bot[k][1] = Math.max(bot[k][1], (bot[k - 1][1] + bot[k + 1][1]) / 2);
        for (const t of top) { const s = yOn(Mn.U, t[0]); if (s > -8) t[1] = Math.max(t[1], s + 0.002); const b = yOn([te, ...bot, e], t[0]); if (b > -8 && t !== top[N]) t[1] = Math.max(t[1], b + 0.004 * smooth(e[0] - t[0], 0, 0.1)); }
        const body = dedupe([e, ...bot.slice().reverse(), ...Mn.L.slice(1).reverse(), ...front, ...top.slice(0, -1)]).concat([e]);
        return { sol: panels([body, ...others]), sep: { top, bot: [te, ...bot, e], p: p0, e, teU } };
      };
      let y0 = low + 0.15 * h, B0 = build(y0);
      const tgt = lerp(B0.sol.cl, q.cl, smooth(stall, 0, 0.6)); if (stall > 0.05) { let y1 = y0 - 0.12 * Lw, B1 = build(y1); for (let i = 0; i < 3; i++) { const g0 = B0.sol.cl - tgt, g1 = B1.sol.cl - tgt; if (Math.abs(g1) < 0.08 || Math.abs(g1 - g0) < 1e-6) break; const y2 = clamp(y1 - g1 * (y1 - y0) / (g1 - g0), low - 0.35 * Lw, low + h * 0.9); y0 = y1; B0 = B1; y1 = y2; B1 = build(y1); } B0 = B1; }
      sol = B0.sol; sep = B0.sep;
    }
    // Druck je Teil: c_p über der Profillage (x im Profilsystem)
    const order = [mi, ...E.map((_, i) => i).filter(i => i !== mi && !E[i].merged)], cp = {}, c = Math.cos(a), s = Math.sin(a);
    order.forEach((ei, b) => { const i0 = sol.st0[b], i1 = b + 1 < order.length ? sol.st0[b + 1] : sol.n, A = []; for (let i = i0; i < i1; i++) { const x = sol.xm[i] - PIV, y = sol.ym[i]; A.push([PIV + x * c - y * s, Math.max(-14, 1 - sol.ut[i] ** 2), sol.ut[i] > 0 ? 1 : 0]); } cp[g.el[ei].id] = A; });
    const r = Object.assign({ o, g, E, sol, sep, cp }, q); if (cache.size > 60) cache.delete(cache.keys().next().value); cache.set(key, r); return r;
  }
  // Stromlinie ab (x0, y0); dir −1: gegen die Strömung
  function stream(sol, x0, y0, xEnd, ds, dir) {
    dir = dir || 1; const p = [[x0, y0]], v = [0, 0], w = [0, 0]; let x = x0, y = y0;
    for (let k = 0; k < 900 && (dir > 0 ? x < xEnd : x > xEnd); k++) {
      const inn = x > -0.35 && x < 1.45 && y > -0.55 && y < 0.35, h = ds * (inn ? 0.4 : 1) * dir; sol.vel(x, y, v); let q = Math.hypot(v[0], v[1]) || 1e-6;
      sol.vel(x + v[0] / q * h / 2, y + v[1] / q * h / 2, w); q = Math.hypot(w[0], w[1]) || 1e-6; x += w[0] / q * h; y += w[1] / q * h; p.push([x, y]); if (Math.abs(y) > 1.6) break;
    }
    return p;
  }

  /* ---------- Flugzeuge ---------- */
  const RHO = 1.225, GR = 9.81, KT = 0.514444;
  // [Name am Hebel, Vorflügel °, Klappen °, CLmax, CL bei 0° Rumpfanstellwinkel, CD0, VFE]
  const AC = {
    a321: { n: 'Airbus A321neo', S: 122.4, m: 75, kd: 0.039, a: 0.097, gear: 0.018, st: [['0', 0, 0, 1.45, 0.20, 0.021, 350], ['1', 18, 0, 2.05, 0.14, 0.030, 235], ['1+F', 18, 10, 2.35, 0.50, 0.042, 225], ['2', 22, 14, 2.55, 0.66, 0.053, 215], ['3', 22, 21, 2.75, 0.98, 0.072, 195], ['FULL', 27, 25, 2.90, 1.22, 0.098, 190]] },
    b748: { n: 'Boeing 747-8', S: 554, m: 330, kd: 0.042, a: 0.092, gear: 0.014, st: [['UP', 0, 0, 1.40, 0.22, 0.020, 365], ['1', 1, 1, 1.85, 0.24, 0.028, 285], ['5', 1, 5, 2.00, 0.38, 0.034, 265], ['10', 1, 10, 2.15, 0.58, 0.042, 245], ['20', 1, 20, 2.35, 0.86, 0.058, 235], ['25', 1, 25, 2.45, 1.00, 0.078, 210], ['30', 1, 30, 2.55, 1.12, 0.098, 195]] },
    c172: { n: 'Cessna 172', S: 16.2, m: 1.111, kd: 0.056, a: 0.088, gear: 0, st: [['UP', 0, 0, 1.48, 0.33, 0.034, 163], ['10°', 0, 10, 1.62, 0.50, 0.043, 110], ['20°', 0, 20, 1.73, 0.68, 0.062, 85], ['30°', 0, 30, 1.82, 0.80, 0.088, 85]] },
  };
  const at = (k, c) => { const A = AC[k].st, i = clamp(Math.floor(c), 0, A.length - 1), j = Math.min(A.length - 1, i + 1), u = clamp(c - i, 0, 1), f = n => lerp(A[i][n], A[j][n], u); return { le: f(1), te: f(2), clm: f(3), cl0: f(4), cd0: f(5), vfe: A[Math.round(clamp(c, 0, A.length - 1))][6] }; };
  const vsKt = (k, c, m) => Math.sqrt(2 * (m || AC[k].m) * 1000 * GR / (RHO * AC[k].S * at(k, c).clm)) / KT;
  // unbeschleunigter Flug: Beiwerte, Anstellwinkel des Rumpfes, Lage für einen Bahnwinkel, Gleitwinkel ohne Schub
  function trim(k, c, kt, m, gear, gam) {
    const A = AC[k], s = at(k, c), v = Math.max(20, kt) * KT, need = 2 * (m || A.m) * 1000 * GR / (RHO * A.S * v * v), st = need > s.clm, cl = Math.min(need, s.clm), aS = (s.clm * 1.0 - s.cl0) / A.a, aoa = st ? aS + 3 : (cl - s.cl0) / A.a + 1.6 * smooth(cl / s.clm, 0.85, 1), cd = s.cd0 + A.kd * cl * cl + A.gear * (gear || 0) + (st ? 0.12 : 0);
    return { need, cl, cd, ld: cl / cd, aoa, pitch: aoa + (gam || 0), stalled: st, glide: -Math.atan(cd / cl) / DEG, vs: vsKt(k, c, m), q: s };
  }

  /* ---------- Start mit A321neo: Rollstrecke und Steiggradient mit einem Triebwerk ---------- */
  function takeoff(c, m) {
    m = m || 85; const s = at('a321', c), W = m * 1000 * GR, vs = vsKt('a321', c, m), v2 = Math.max(1.13 * vs * 1.06, 100), v = v2 * KT * 0.98, T0 = 2 * 128e3, qav = 0.5 * RHO * (v * 0.7) ** 2 * 122.4, acc = (T0 * 0.9 - 0.02 * W - qav * (s.cd0 + 0.018 + 0.02)) / (m * 1000), run = v * v / (2 * acc) / 0.985;
    const cl = W / (0.5 * RHO * (v2 * KT) ** 2 * 122.4), cd = s.cd0 + 0.039 * cl * cl + 0.006; return { v2, run, grad: (128e3 * 0.84 / W - cd / cl) * 100, cl };
  }

  /* ---------- Vorführungen als Zeitreihen ---------- */
  const RUNS = {
    app: { n: 'Approach: configure in steps', T: 44, ac: 'a321' }, late: { n: 'Clean up after take-off', T: 40, ac: 'a321' }, early: { n: 'Flaps up too early', T: 20, ac: 'a321' }, asym: { n: 'Flap asymmetry, no protection', T: 16, ac: 'a321' }, wtb: { n: 'Wing tip brakes', T: 16, ac: 'a321' },
  };
  const toward = (v, t, r) => v + clamp(t - v, -r, r);
  const memoR = {};
  function run(kind, m) {
    m = m || 75; const key = kind + m; if (memoR[key]) return memoR[key]; const R = RUNS[kind], dt = 0.05, out = [], ev = []; let kt = 160, c = 0, cmd = 0, gear = 0, th = 0, gam = 0, h = 0, ph = 0, al = 0, ar = 0; const V = c0 => vsKt('a321', c0, m);
    if (kind === 'app') {
      kt = 235; const seq = [[3, 1, 'Flaps 1: slats only'], [10, 3, 'Flaps 2'], [18, -1, 'Gear down'], [22, 4, 'Flaps 3'], [27, 5, 'Flaps FULL']], vapp = 1.23 * V(5) + 5; let g = 0;
      for (let t = 0; t <= R.T + 1e-9; t += dt) { for (const s of seq) if (Math.abs(t - s[0]) < dt / 2) { if (s[1] < 0) g = 1; else cmd = s[1]; ev.push([t, s[2]]); } c = toward(c, cmd, dt * 0.55); gear = toward(gear, g, dt / 4);
        const tgt = Math.max(vapp, lerp(235, vapp, smooth(t, 1, 34))); kt = toward(kt, tgt, dt * 6); const q = trim('a321', c, kt, m, gear, -3); out.push({ t, kt, c, gear, aoa: q.aoa, th: q.pitch, gam: -3, h: 3000 - t * 45, ph: 0, dl: 0, vs: q.vs, stalled: q.stalled }); }
    } else if (kind === 'late' || kind === 'early') {
      c = 2; cmd = 2; kt = kind === 'late' ? 1.13 * V(2) * 1.1 : 1.13 * V(2) * 1.05; gam = kind === 'late' ? 8 : 6; const q0 = trim('a321', 2, kt, m, 0, gam); th = q0.pitch; h = 1500; let vs1 = V(1), vs0 = V(0), done = 0;
      for (let t = 0; t <= R.T + 1e-9; t += dt) {
        if (kind === 'late') { kt += dt * (t < 3 ? 0 : 2.3); gam = lerp(8, 4.5, smooth(t, 2, 8)); if (cmd === 2 && kt > 1.22 * vs1 + 12) { cmd = 1; ev.push([t, 'Flaps up, slats stay']); } if (cmd === 1 && c < 1.01 && kt > 1.22 * vs0 + 4) { cmd = 0; ev.push([t, 'Slats up']); } c = toward(c, cmd, dt * 0.3); const q = trim('a321', c, kt, m, 0, gam); th = q.pitch; h += kt * KT * Math.sin(gam * DEG) * dt / 0.3048; out.push({ t, kt, c, gear: Math.max(0, 1 - t / 5), aoa: q.aoa, th, gam, h, ph: 0, dl: 0, vs: q.vs, stalled: q.stalled }); }
        else { // alles auf einmal eingefahren, der Pilot zieht, um den Steigflug zu halten; Bahnwinkel aus der Kraftbilanz
          if (t >= 3 && !done) { done = 1; cmd = 0; ev.push([t, 'Slats and flaps up together']); } c = toward(c, cmd, dt * 0.38); 
          const s = at('a321', c), v = kt * KT, aoa = th - gam, aS = (s.clm - s.cl0) / 0.097, cl = aoa < aS ? s.cl0 + 0.097 * aoa : s.clm * (1 - 0.35 * smooth(aoa - aS, 0, 6)), W = m * 1000 * GR, Lf = 0.5 * RHO * v * v * 122.4 * cl, cd = s.cd0 + 0.039 * cl * cl + (aoa > aS ? 0.03 * (aoa - aS) : 0), D = 0.5 * RHO * v * v * 122.4 * cd;
          if (done === 1 && aoa > aS + 3) { done = 2; ev.push([t, 'Stall: nose down']); } if (done === 2 && aoa < aS - 5) { done = 3; ev.push([t, 'Recovery: flow attached']); }
          if (done === 1) th = Math.min(17, th + clamp((6 - gam) * 0.55, -0.5, 1.5) * dt); else if (done === 2) th -= 7 * dt; else if (done === 3) th += clamp((-gam) * 0.5, -1, 1.6) * dt * (aoa < aS - 3 ? 1 : 0);
          gam += (Lf - W * Math.cos(gam * DEG)) / (m * 1000 * v) / DEG * dt; kt += (W * (done > 1 ? 0.28 : 0.165) - D - W * Math.sin(gam * DEG)) / (m * 1000) / KT * dt; h += v * Math.sin(gam * DEG) * dt / 0.3048; out.push({ t, kt, c, gear: 0, aoa, th, gam, h, ph: 0, dl: 0, vs: vsKt('a321', c, m), stalled: aoa > aS - 0.2, lw: Lf / W }); }
      }
    } else {
      c = 2; al = ar = 10; let p = 0, lock = 0; ev.push([2, 'Flaps from 10° to 25°']); kt = 165;
      for (let t = 0; t <= R.T + 1e-9; t += dt) { if (t >= 2) { if (!lock) al = toward(al, 25, dt * 2.6); if (!lock && t < 3.2) ar = toward(ar, 25, dt * 2.6); if (Math.abs(ar - al) > 0.05 && !ev[1]) ev.push([t, 'Right flap jams']); if (kind === 'wtb' && al - ar > 1.5 && !lock) { lock = 1; ev.push([t, 'Wing tip brakes lock both']); } }
        // linke Klappe weiter aus: mehr Auftrieb links, rollt nach rechts; der Pilot hält mit Querruder dagegen, bis der Ausschlag voll ist
        const dl = al - ar, ail = clamp(dl / 5 + ph / 25, 0, 1), roll = kind === 'wtb' || t < 2 ? dl - ail * 5.2 : dl - ail * 5.2, pt = roll * 1.1; p += (pt - p) * dt / 0.9; ph = clamp(ph + p * dt, 0, 62); if (kind === 'wtb') ph = Math.max(0, ph - dt * 1.5 * (dl < 5 ? 1 : 0)); const q = trim('a321', 3.4, kt, m, 0, 0); out.push({ t, kt, c: 2 + (al - 10) / 5, gear: 0, aoa: q.aoa, th: q.pitch * Math.cos(ph * DEG), gam: 0, h: 4000, ph, dl, al, ar, ail, lock, vs: q.vs, stalled: false }); }
    }
    return memoR[key] = { p: out, ev, T: R.T, at: t => out[clamp(Math.round(t / dt), 0, out.length - 1)] };
  }
  return { DEG, KT, clamp, lerp, smooth, yU, yL, yc, TE, LE, geometry, coeffs, crit, polar, flow, stream, inside, yOn, toT, PIV, extOf, panels, AC, at, vsKt, trim, takeoff, RUNS, run, NP: xsU.filter(x => x >= 0.775).length, ND: xsU.filter(x => x < 0.16).length };
})();
if (typeof module !== 'undefined') module.exports = HL;
