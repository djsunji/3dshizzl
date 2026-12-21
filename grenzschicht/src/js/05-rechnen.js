// Rechenkern ohne Browser prüfbar (node grenzschicht/src/pruefen.js): Profile, Strömung um das Profil mit dem Panelverfahren (Quellen und
// ein Wirbel, Kutta-Bedingung), Grenzschicht nach Thwaites (laminar), Michel (Umschlag) und Head (turbulent), Ablösepunkt und Beiwerte nach
// Kirchhoff, Traglinie nach Prandtl für vier Flügelgrundrisse, Nickmoment mit Leitwerk im Nachlauf (Deep Stall).
const BL = (() => {
  const DEG = Math.PI / 180, PI = Math.PI, NU = 1.46e-5;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Profile (Anteil der Sehne), x von 0 bis 1 ---------- */
  const yt4 = (x, t) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const yc4 = (x, m, p) => x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x);
  // Laminarprofil: grösste Dicke weit hinten (NACA 16-artige Verteilung, hinten schlank auslaufend)
  const ytL = (x, t) => { const xm = 0.46, f = x < xm ? Math.sqrt(clamp(1 - Math.pow((xm - x) / xm, 2.12), 0, 1)) : 1 - 1.42 * ((x - xm) / (1 - xm)) ** 2 + 0.42 * ((x - xm) / (1 - xm)) ** 3; return t / 2 * f; };
  const FOILS = {
    round: { n: 'Rounded nose', s: '15 % thick', yt: x => yt4(x, 0.15), yc: x => yc4(x, 0.02, 0.4), a0: -2.1, a1: 15.2, s1: 2.6, s2: 4.2, tc: 0.15 },
    thin: { n: 'Thin, sharp nose', s: '6 % thick', yt: x => yt4(x, 0.06) * (0.55 + 0.45 * smooth(x, 0, 0.2)), yc: () => 0, a0: 0, a1: 9.9, s1: 0.45, s2: 0.7, tc: 0.06 },
    lam: { n: 'Laminar flow', s: 'thickest at 46 %', yt: x => ytL(x, 0.14), yc: x => 0.022 * (1 - (2 * x - 1) ** 2), a0: -2.4, a1: 13.4, s1: 1.7, s2: 2.8, tc: 0.14 },
  };
  // Klappe (Drehpunkt 72 %) und Vorflügel (vorderste 14 %): Biegen des Umrisses
  const FLAP = { x: 0.72, d: 24 }, SLAT = { x: 0.15, d: 22, ext: 0.05 };
  function bend(x, y, o, F) {
    if (o.flap && x > FLAP.x) { const hx = FLAP.x, hy = F.yc(hx) - F.yt(hx) * 0.6, a = -FLAP.d * DEG, dx = x - hx, dy = y - hy, q = smooth(x, hx, hx + 0.06), ax = a * q; return [hx + dx * Math.cos(ax) - dy * Math.sin(ax) + 0.05 * q, hy + dx * Math.sin(ax) + dy * Math.cos(ax) - 0.004 * q]; }
    if (o.slat && x < SLAT.x) { const hx = SLAT.x, hy = F.yc(hx) - F.yt(hx) * 0.2, q = smooth(hx - x, 0, 0.05), a = SLAT.d * DEG * q, dx = x - hx, dy = y - hy; return [hx + dx * Math.cos(a) - dy * Math.sin(a) - SLAT.ext * q, hy + dx * Math.sin(a) + dy * Math.cos(a) - 0.012 * q]; }
    return [x, y];
  }
  // Punkt auf der Oberfläche: Anteil Sehne x, oben (up = 1) oder unten
  function surf(foil, x, up, o) { const F = FOILS[foil], y = F.yc(x) + (up ? 1 : -1) * F.yt(x); return o && (o.flap || o.slat) ? bend(x, y, o, F) : [x, y]; }
  const NS = 72, XS = [...Array(NS + 1)].map((_, i) => 0.5 - 0.5 * Math.cos(i / NS * PI));

  /* ---------- Ablösung und Beiwerte (Kirchhoff: f = Anteil der Sehne mit anliegender Strömung oben) ---------- */
  // o: { foil, aoa, V, rough, vg, slat, flap }
  function crit(o) {
    const F = FOILS[o.foil], Re = (o.V || 50) / NU;
    let a1 = F.a1 + 1.6 * Math.log10(Re / 3.4e6), a0 = F.a0, s1 = F.s1, s2 = F.s2;
    if (o.rough) a1 -= o.foil === 'thin' ? 1.2 : o.foil === 'lam' ? 3.6 : 3.2;
    if (o.vg) { a1 += o.foil === 'thin' ? 0.8 : 3.2; s1 *= 0.7; }
    if (o.slat) { a1 += 8.5; s1 *= 0.8; }
    if (o.flap) { a0 -= 13; a1 -= 3.5; }
    return { a0, a1, s1, s2 };
  }
  function sepF(aoa, c) { const d = aoa - c.a1, f = d <= 0 ? 1 - 0.3 * Math.exp(d / c.s1) : 0.04 + 0.66 * Math.exp(-d / c.s2); return f > 0.985 ? 1 : f; }
  const kirch = f => ((1 + Math.sqrt(f)) / 2) ** 2;
  const CLA = 6.0;
  function coeffs(o, cf) {
    const c = crit(o), f = sepF(o.aoa, c), a = (o.aoa - c.a0) * DEG, cl = CLA * kirch(f) * Math.sin(a);
    const fr = cf === undefined ? 0.0065 : cf, cdp = 0.0012 + 0.0035 * cl * cl * 0.4 + 2.1 * Math.sin(Math.max(0, o.aoa - c.a0 * 0.3) * DEG) ** 2 * Math.pow(1 - f, 1.35) + (o.flap ? 0.035 : 0);
    const cm = o.flap ? -0.16 : FOILS[o.foil].a0 * 0.024, xcp = clamp(0.25 - cm / Math.max(0.12, cl) + 0.19 * (1 - Math.sqrt(f)), 0.2, 0.9);
    return { f, cl, cdf: fr, cdp, cd: fr + cdp, xcp, c };
  }
  const memoP = {};
  function polar(o) { // Auftriebskurve, höchster Beiwert
    const k = [o.foil, o.V, o.rough, o.vg, o.slat, o.flap].join(); if (memoP[k]) return memoP[k];
    const pts = []; let mx = [0, -9]; for (let a = -4; a <= 30.001; a += 0.25) { const q = coeffs(Object.assign({}, o, { aoa: a })); pts.push([a, q.cl, q.cd]); if (q.cl > mx[1] && a < 28) mx = [a, q.cl]; }
    // höchster Punkt vor dem Abfall (nach dem Überziehen kann die Kurve wieder leicht steigen)
    let pk = null; for (let i = 1; i < pts.length - 1; i++) if (pts[i][1] > pts[i - 1][1] && pts[i][1] >= pts[i + 1][1]) { pk = [pts[i][0], pts[i][1]]; break; }
    return memoP[k] = { pts, amax: (pk || mx)[0], clmax: (pk || mx)[1] };
  }

  /* ---------- Panelverfahren (Hess und Smith) ---------- */
  function solveLin(A, b) { // Gauss mit Spaltentausch
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      if (p !== i) { const t = A[i]; A[i] = A[p]; A[p] = t; const s = b[i]; b[i] = b[p]; b[p] = s; }
      const Ai = A[i], d = Ai[i];
      for (let r = i + 1; r < n; r++) { const Ar = A[r], m = Ar[i] / d; if (m === 0) continue; for (let c = i; c < n; c++) Ar[c] -= m * Ai[c]; b[r] -= m * b[i]; }
    }
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; const Ai = A[i]; for (let c = i + 1; c < n; c++) s -= Ai[c] * b[c]; b[i] = s / Ai[i]; }
    return b;
  }
  // P: geschlossener Umriss im Uhrzeigersinn ab der Hinterkante über die Unterseite zur Nase und oben zurück; Anströmung 1 in +x
  function panels(P, circ) {
    const n = P.length - 1, X = new Float64Array(n + 1), Y = new Float64Array(n + 1), S = new Float64Array(n), ct = new Float64Array(n), st = new Float64Array(n), xm = new Float64Array(n), ym = new Float64Array(n);
    for (let i = 0; i <= n; i++) { X[i] = P[i][0]; Y[i] = P[i][1]; }
    for (let i = 0; i < n; i++) { const dx = X[i + 1] - X[i], dy = Y[i + 1] - Y[i]; S[i] = Math.hypot(dx, dy); ct[i] = dx / S[i]; st[i] = dy / S[i]; xm[i] = (X[i] + X[i + 1]) / 2; ym[i] = (Y[i] + Y[i + 1]) / 2; }
    const A = [], b = [], Bt = [], At = [];
    for (let i = 0; i < n; i++) {
      const r = new Float64Array(n + 1), at = new Float64Array(n); let bt = 0, sg = 0;
      for (let j = 0; j < n; j++) {
        const sij = st[i] * ct[j] - ct[i] * st[j], cij = ct[i] * ct[j] + st[i] * st[j];
        let lg, be;
        if (i === j) { lg = 0; be = PI; } else {
          const x1 = xm[i] - X[j], y1 = ym[i] - Y[j], x2 = xm[i] - X[j + 1], y2 = ym[i] - Y[j + 1];
          lg = 0.5 * Math.log((x2 * x2 + y2 * y2) / (x1 * x1 + y1 * y1)); be = Math.atan2(y2 * x1 - x2 * y1, x2 * x1 + y2 * y1);
        }
        r[j] = (sij * lg + cij * be) / (2 * PI); sg += (cij * lg - sij * be) / (2 * PI);
        at[j] = (sij * be - cij * lg) / (2 * PI); bt += (sij * lg + cij * be) / (2 * PI);
      }
      r[n] = sg; A.push(r); b.push(st[i]); At.push(at); Bt.push(bt);
    }
    let sol;
    if (circ === 0) { sol = solveLin(A.map(r => r.slice(0, n)), b.slice()); sol = Array.from(sol); sol.push(0); }
    else { const k = new Float64Array(n + 1); for (let j = 0; j < n; j++) k[j] = At[0][j] + At[n - 1][j]; k[n] = Bt[0] + Bt[n - 1]; A.push(k); b.push(-(ct[0] + ct[n - 1])); sol = solveLin(A, b); }
    const g = sol[n], ut = new Float64Array(n);
    for (let i = 0; i < n; i++) { let v = ct[i] + g * Bt[i]; const a = At[i]; for (let j = 0; j < n; j++) v += a[j] * sol[j]; ut[i] = v; }
    let per = 0; for (let i = 0; i < n; i++) per += S[i];
    const q = sol, i2 = 1 / (2 * PI);
    function vel(x, y, out) {
      let u = 1, v = 0;
      for (let j = 0; j < n; j++) {
        const dx = x - X[j], dy = y - Y[j], c = ct[j], s = st[j], xl = dx * c + dy * s, yl = -dx * s + dy * c, L = S[j];
        const r1 = xl * xl + yl * yl, r2 = (xl - L) * (xl - L) + yl * yl, lg = 0.5 * Math.log((r1 + 1e-12) / (r2 + 1e-12)), th = Math.atan2(yl * L, r1 - xl * L);
        const ul = i2 * (q[j] * lg + g * th), vl = i2 * (q[j] * th - g * lg);
        u += ul * c - vl * s; v += ul * s + vl * c;
      }
      out[0] = u; out[1] = v; return out;
    }
    return { P, n, xm, ym, ut, S, g, cl: 2 * g * per, vel };
  }

  /* ---------- Grenzschicht oben, ab dem Staupunkt ---------- */
  // s, U: Weg ab dem Staupunkt (in Sehnen = m bei 1 m Sehne) und Geschwindigkeit am Rand (m/s); rough: Umschlag erzwungen; xEnd: Ende
  function layer(s, U, x, o) {
    const n = s.length, out = []; let I = 0, th = 0, tr = -1, H = 2.6, sepL = -1;
    for (let i = 0; i < n; i++) {
      const ds = i ? s[i] - s[i - 1] : 0, Ue = Math.max(U[i], 0.3), dU = i && i < n - 1 ? (U[i + 1] - U[i - 1]) / (s[i + 1] - s[i - 1] || 1e-9) : 0;
      if (tr < 0) {
        I += i ? 0.5 * ds * (Ue ** 5 + Math.max(U[i - 1], 0.3) ** 5) : Ue ** 5 * s[0] / 6;
        const t2 = 0.45 * NU / Ue ** 6 * I; th = Math.sqrt(Math.max(t2, 1e-14));
        const lam = clamp(t2 / NU * dU, -0.1, 0.12); H = lam >= 0 ? 2.61 - 3.75 * lam + 5.24 * lam * lam : 2.088 + 0.0731 / (0.14 + lam);
        const Rx = Ue * s[i] / NU, Rt = Ue * th / NU, l = lam >= 0 ? 0.22 + 1.57 * lam - 1.8 * lam * lam : 0.22 + 1.402 * lam + 0.018 * lam / (0.107 + lam);
        out.push({ s: s[i], x: x[i], th, H, d: 7.6 * th, cf: 2 * Math.max(0, l) / Math.max(Rt, 1), turb: 0, U: Ue });
        const mich = Rx > 1000 && Rt > 1.174 * (1 + 22400 / Rx) * Rx ** 0.46, forced = o.rough && x[i] > 0.04;
        if (i > 2 && (forced || mich || lam <= -0.09)) { tr = i; if (lam <= -0.09 && !mich && !forced) sepL = i; H = 1.45; if (Rt < 320) th = Math.max(th, 320 * NU / Ue); }
      } else {
        const Rt = Math.max(Ue * th / NU, 100), cf = 0.246 * 10 ** (-0.678 * H) * Rt ** -0.268;
        const H1 = H <= 1.6 ? 3.3 + 0.8234 * Math.pow(Math.max(H - 1.1, 0.02), -1.287) : 3.3 + 1.5501 * Math.pow(H - 0.6778, -3.064);
        const Uth = Ue * th * H1, F = 0.0306 * Math.pow(Math.max(H1 - 3, 0.01), -0.6169);
        th = Math.max(1e-6, th + ds * (cf / 2 - (H + 2) * th / Ue * dU)); const H1n = clamp((Uth + ds * Ue * F) / (Ue * th), 3.32, 12);
        H = H1n > 5.3 ? 1.1 + Math.pow((H1n - 3.3) / 0.8234, -1 / 1.287) : 0.6778 + Math.pow((H1n - 3.3) / 1.5501, -1 / 3.064); H = clamp(H, 1.2, 2.8);
        out.push({ s: s[i], x: x[i], th, H, d: th * (H1n + H), cf: Math.max(0, cf), turb: 1, U: Ue });
      }
    }
    // dv: gezeichnete Dicke (nahe der Ablösung wächst die gerechnete ohne Grenze)
    for (const q of out) q.dv = q.turb ? Math.min(q.d, 0.37 * q.s * Math.pow(Math.max(1000, o.V * q.s / NU), -0.2) * (1 + 0.15 * q.x) + 0.0006) : Math.min(q.d, 0.004);
    return { p: out, xt: tr >= 0 ? x[tr] : 1, bubble: sepL >= 0 };
  }

  /* ---------- Profil im Windkanal: alles für eine Lage ---------- */
  // Kanalachsen: Drehpunkt (0.3, 0) der Sehne, Anströmung +x; X, Y in Sehnen ab der Nase bei 0°
  const PIV = 0.3;
  const toT = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - PIV; return [PIV + x * c + p[1] * s, -x * s + p[1] * c]; };
  const cache = new Map();
  function flow(o) {
    const key = [o.foil, o.aoa.toFixed(2), o.V, +!!o.rough, +!!o.vg, +!!o.slat, +!!o.flap].join('|'); if (cache.has(key)) return cache.get(key);
    const a = o.aoa * DEG, X2 = XS, up = X2.map(x => surf(o.foil, x, 1, o)), lo = X2.map(x => surf(o.foil, x, 0, o));
    const U = up.map(p => toT(p, a)), L = lo.map(p => toT(p, a)), te = [(U[NS][0] + L[NS][0]) / 2, (U[NS][1] + L[NS][1]) / 2]; U[NS] = te; L[NS] = te;
    const body = [...L].reverse().concat(U.slice(1)), att = panels(body);
    // Staupunkt und Weg über die Oberseite
    let is = 0; for (let i = 0; i < att.n; i++) if (att.ut[i] > 0) { is = i; break; }
    const s = [], Ue = [], xx = [], ys = []; let acc = att.S[is] * 0.5;
    for (let i = is; i < att.n; i++) { s.push(acc); Ue.push(att.ut[i] * o.V); const ix = i - NS; xx.push(ix < 0 ? 0 : (X2[ix] + X2[ix + 1]) / 2); ys.push([att.xm[i], att.ym[i]]); acc += (att.S[i] + (att.S[i + 1] || 0)) / 2; }
    const bl = layer(s, Ue, xx, o);
    const sl = [], Ul = [], xl = [], yl = []; acc = att.S[is] * 0.5; for (let i = is - 1; i >= 0; i--) { sl.push(acc); Ul.push(-att.ut[i] * o.V); xl.push((X2[NS - i] + X2[NS - i - 1]) / 2); yl.push([att.xm[i], att.ym[i]]); acc += (att.S[i] + (att.S[i - 1] || 0)) / 2; }
    const bll = layer(sl, Ul, xl, o);
    let cf = 0; for (const B of [bl, bll]) for (let i = 1; i < B.p.length; i++) cf += B.p[i].cf * (B.p[i].U / o.V) ** 2 * (B.p[i].s - B.p[i - 1].s);
    const c = coeffs(o, cf);
    // Ablöselinie: verlässt die Oberfläche beim Anteil f, läuft in die Anströmrichtung und schliesst hinter der Hinterkante
    let sep = null, sol = att;
    if (c.f < 0.93) {   // eine schmale Ablösung ganz hinten ändert die äussere Strömung kaum
      const p0 = toT(surf(o.foil, c.f, 1, o), a), p1 = toT(surf(o.foil, Math.max(0, c.f - 0.02), 1, o), a), tx = p0[0] - p1[0], ty = p0[1] - p1[1], tl = Math.hypot(tx, ty) || 1;
      const h = Math.max(0.004, p0[1] - te[1]), Lw = 0.35 + 1.9 * (1 - c.f) * smooth(h, 0, 0.18), dir = [lerp(1, tx / tl, 0.8), lerp(0, ty / tl, 0.8)], front = U.filter((_, i) => X2[i] < c.f - 0.012);
      const build = ey => {
        const e = [te[0] + Lw, ey], D = e[0] - p0[0], b1 = [p0[0] + dir[0] * D * 0.36, p0[1] + dir[1] * D * 0.36 * (dir[1] > 0 ? 0.55 : 0.5)], b2 = [e[0] - D * 0.4, e[1] + 0.14 * h + 0.25 * Math.max(0, te[1] - ey)];
        const N = 46, top = []; for (let k = 0; k <= N; k++) { const u = 0.5 - 0.5 * Math.cos(k / N * PI), v = 1 - u; top.push([v ** 3 * p0[0] + 3 * v * v * u * b1[0] + 3 * v * u * u * b2[0] + u ** 3 * e[0], v ** 3 * p0[1] + 3 * v * v * u * b1[1] + 3 * v * u * u * b2[1] + u ** 3 * e[1]]); }
        for (const q of top) if (q[0] < te[0]) { const yy = yAt(U, q[0]); if (yy !== null) q[1] = Math.max(q[1], yy + 0.002); }   // nie unter die Oberfläche
        const NB = 16, bot = []; for (let k = 1; k <= NB; k++) { const u = k / NB; bot.push([te[0] + Lw * u, te[1] + (e[1] - te[1]) * u - 0.05 * h * Math.sin(PI * u)]); }
        bot[NB - 1] = e; top[N] = e;
        return { sol: panels([...bot].reverse().concat([...L].reverse(), front.slice(1), top)), sep: { top, bot: [te, ...bot], p: p0, e } };
      };
      // Der Nachlauf trägt nicht: sein Ende so tief legen, dass der Auftrieb zum Beiwert passt (Sekantenverfahren)
      let y0 = te[1] + 0.2 * h, B0 = build(y0), y1 = y0 - 0.12 * Lw, B1 = build(y1);
      for (let k = 0; k < 3; k++) { const g0 = B0.sol.cl - c.cl, g1 = B1.sol.cl - c.cl; if (Math.abs(g1) < 0.03 || Math.abs(g1 - g0) < 1e-6) break; const y2 = clamp(y1 - g1 * (y1 - y0) / (g1 - g0), te[1] - 0.5 * Lw, te[1] + h); y0 = y1; B0 = B1; y1 = y2; B1 = build(y1); }
      sol = B1.sol; sep = B1.sep;
    }
    const r = Object.assign({ o, U, L, body, te, sol, att, sep, bl, bll, ys, yl, xx }, c);
    if (cache.size > 90) cache.delete(cache.keys().next().value); cache.set(key, r); return r;
  }
  function yAt(U, x) { let y = null; for (let i = 1; i < U.length; i++) { const a = U[i - 1], b = U[i]; if ((x >= a[0] && x <= b[0]) || (x <= a[0] && x >= b[0])) { const v = a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0] || 1e-9)); y = y === null ? v : Math.max(y, v); } } return y; }
  // liegt der Punkt im umströmten Körper (mit Ablösegebiet)?
  function inside(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
  // Stromlinie ab (x0, y0) bis x1
  function stream(sol, x0, y0, x1, ds) {
    const p = [[x0, y0]], v = [0, 0], w = [0, 0]; let x = x0, y = y0;
    for (let k = 0; k < 700 && x < x1; k++) {
      sol.vel(x, y, v); let q = Math.hypot(v[0], v[1]) || 1e-6; const h = ds * (Math.abs(y) < 0.3 && x > -0.25 && x < 0.3 ? 0.35 : 1);
      sol.vel(x + v[0] / q * h / 2, y + v[1] / q * h / 2, w); q = Math.hypot(w[0], w[1]) || 1e-6; x += w[0] / q * h; y += w[1] / q * h; p.push([x, y]);
    }
    return p;
  }
  // Geschwindigkeitsprofil: Höhe e = y/δ (0–1) → u/U. sep: Rückströmung an der Wand
  function prof(e, turb, sep) { e = clamp(e, 0, 1); if (sep) return e < 0.45 ? -0.22 * Math.sin(PI * e / 0.45) : smooth(e, 0.45, 1); return turb ? Math.pow(e, 1 / 7) : clamp(2 * e - 2 * e ** 3 + e ** 4, 0, 1); }

  /* ---------- Kugel: Golfball ---------- */
  // Laminare Grenzschicht löst schon vor der dicksten Stelle ab (etwa 82°), turbulente erst dahinter (etwa 120°)
  function ball(dimpled, V) {
    const D = 0.043, Re = V * D / NU, turb = dimpled ? Re > 4e4 : Re > 3.2e5, th = turb ? 118 : 82, cd = turb ? (dimpled ? 0.25 : 0.12) : 0.5;
    const R = 0.22, cx = 0.35, N = 60, P = [], sg = [], a = th * DEG, px = cx - R * Math.cos(a), py = R * Math.sin(a), L = turb ? 0.55 : 1.15, ex = px + L;
    for (let k = 0; k <= N; k++) { const b = a * k / N; sg.push([cx - R * Math.cos(b), R * Math.sin(b)]); }
    const tail = []; for (let k = 1; k <= 26; k++) { const u = k / 26, v = 1 - u, d = [Math.sin(a), Math.cos(a)], b1 = [px + d[0] * L * 0.3, py + d[1] * L * 0.3 * (d[1] > 0 ? 0.8 : 1)], b2 = [ex - L * 0.42, 0.045]; tail.push([v ** 3 * px + 3 * v * v * u * b1[0] + 3 * v * u * u * b2[0] + u ** 3 * ex, v ** 3 * py + 3 * v * v * u * b1[1] + 3 * v * u * u * b2[1]]); }
    const top = sg.concat(tail), bot = top.map(p => [p[0], -p[1]]).reverse(); P.push(...bot, ...top.slice(1)); P[P.length - 1] = P[0].slice();
    return { Re, turb, th, cd, R, cx, D, sol: panels(P, 0), top, tail: [[px, py], ...tail], sg };
  }

  /* ---------- Traglinie: Grundrisse ---------- */
  // b = Spannweite 12, alle mit Fläche 24 (Streckung 6); c(e), xle(e) mit e = 0 Wurzel … 1 Spitze
  const HB = 6, AREA = 24;
  const trap = (l, sw) => { const c0 = AREA / HB / (1 + l), c = e => c0 * (1 - (1 - l) * e), t = Math.tan(sw * DEG); return { c, xle: e => 0.25 * c0 + e * HB * t - 0.25 * c(e), sw, l }; };
  const PLAN = {
    rect: Object.assign(trap(1, 0), { n: 'Rectangular', s: 'Same chord everywhere' }),
    ell: { n: 'Elliptical', s: 'Least induced drag', c: e => 8 / PI * Math.sqrt(Math.max(0.004, 1 - e * e)), xle: e => 0.25 * 8 / PI - 0.25 * 8 / PI * Math.sqrt(Math.max(0.004, 1 - e * e)), sw: 0, l: 0 },
    taper: Object.assign(trap(0.22, 0), { n: 'Strongly tapered', s: 'Tip chord 22 % of the root' }),
    swept: Object.assign(trap(0.3, 32), { n: 'Swept back', s: '32° at the quarter chord' }),
  };
  const memoL = {};
  // Zirkulation für Einstellung 1 rad (gleichmässig) und für 1 rad Schränkung (linear): cl(e) = A·α + B·Schränkung
  function lift(pk) {
    if (memoL[pk]) return memoL[pk]; const pl = PLAN[pk], N = 24, a0 = CLA * Math.cos(pl.sw * DEG);
    const run = w => { const A = [], b = []; for (let i = 1; i <= N; i++) { const t = i * PI / (2 * N), e = Math.cos(t), mu = pl.c(e) * a0 / (8 * HB), r = new Float64Array(N); for (let k = 0; k < N; k++) { const n = 2 * k + 1; r[k] = Math.sin(n * t) * (n * mu + Math.sin(t)); } A.push(r); b.push(mu * w(e) * Math.sin(t)); } return solveLin(A, b); };
    const A = run(() => 1), B = run(e => -e), cl = (C, e) => { const t = Math.acos(clamp(e, 0, 0.9995)); let g = 0; for (let k = 0; k < N; k++) g += C[k] * Math.sin((2 * k + 1) * t); return 8 * HB * g / pl.c(e); };
    // Pfeilung: mehr Last aussen (Versetzung der Schnitte), weniger an der Wurzel
    const kS = e => 1 + 0.42 * Math.sin(pl.sw * DEG) * (e - 0.45) * (e < 0.95 ? 1 : 1 - (e - 0.95) * 6);
    return memoL[pk] = { a0, A: e => cl(A, e) * kS(e), B: e => cl(B, e) };
  }
  // o: { plan, aoa, wash (° Schränkung Spitze gegen Wurzel), strip, fence, slatO (Vorflügel aussen) } → je Schnitt örtlicher Beiwert und Ablösung
  const NE = 40;
  function wing(o) {
    const pl = PLAN[o.plan], LF = lift(o.plan), F = FOILS.round, st = []; let CL = 0, Mx = 0, Ma = 0, SA = 0, ail = 0, ailN = 0, CLa = 0;
    const xref = (() => { let m = 0, c = 0; for (let i = 0; i < NE; i++) { const e = (i + 0.5) / NE, ch = pl.c(e); m += ch * (pl.xle(e) + 0.25 * ch); c += ch; } return m / c; })();
    for (let i = 0; i < NE; i++) {
      const e = (i + 0.5) / NE, ch = pl.c(e), cl = LF.A(e) * (o.aoa - F.a0) * DEG + LF.B(e) * (o.wash || 0) * DEG, ae = cl / LF.a0 / DEG + F.a0;
      let ac = 14.6, s1 = 1.4, s2 = 2.4;
      if (pl.sw) { let dr = 2.6 * smooth(e, 0.15, 0.95); if (o.fence) dr = 2.6 * (e < 0.55 ? smooth(e, 0.15, 1.1) : 0.45 * smooth(e, 0.55, 0.95)); ac -= dr; } // Grenzschicht wandert nach aussen und wird dort dick
      if (o.strip && e < 0.32) ac -= 3.4 * (1 - smooth(e, 0.24, 0.32));
      if (o.slatO && e > 0.5) ac += 6 * smooth(e, 0.5, 0.56);
      const f = sepF(ae, { a1: ac, s1, s2 }), k = kirch(f), l = cl * k;
      st.push({ e, ch, xle: pl.xle(e), cl, l, f, ae, ac, clm: LF.a0 * (ac - F.a0) * DEG * kirch(0.7) });
      CL += l * ch; CLa += cl * ch; Mx += l * ch * (pl.xle(e) + (0.25 + 0.19 * (1 - Math.sqrt(f))) * ch - xref); Ma += cl * ch * (pl.xle(e) + 0.25 * ch - xref); SA += ch * (1 - f) * (f < 0.8 ? 1 : 0);
      if (e > 0.62 && e < 0.94) { ail += f < 0.75 ? 1 : 0; ailN++; }
    }
    const den = st.reduce((s, q) => s + q.ch, 0), first = st.reduce((m, q) => (q.ac - q.ae < m.ac - m.ae ? q : m), st[0]);
    // gleichmässig: innerhalb von 1,5° erreichen alle Schnitte (ohne die äusserste Spitze) ihre Grenze
    const mg = st.filter(q => q.e < 0.85).map(q => q.ac - q.ae), wide = Math.max(...mg) - Math.min(...mg) < 1.5;
    return { st, wide, CL: CL / den, CLatt: CLa / den, Cm: -Mx / den / (den / NE), dCm: -(Mx - Ma) / den / (den / NE), area: SA / den, ail: ail / ailN, first: first.e, margin: first.ac - first.ae, xref };
  }
  // Anstellwinkel, bei dem der Flügel zuerst abreisst (örtliche Ablösung bis 70 % Sehne), und wo
  function wingStall(o) { for (let a = 4; a < 32; a += 0.1) { const w = wing(Object.assign({}, o, { aoa: a })); if (w.margin <= 0) return { aoa: a, e: w.first }; } return { aoa: 32, e: 0 }; }

  /* ---------- Leitwerk im Nachlauf, Deep Stall: Modell frei drehbar um die Querachse ---------- */
  // Leitwerk ab Flügelhinterkante: xt nach hinten, yt nach oben (Modell-Einheiten der Szene)
  const TAILS = { T: { n: 'T-tail', xt: 5.6, yt: 2.75, vh: 1 }, low: { n: 'Low tail', xt: 5.0, yt: 0.12, vh: 1 } };
  const ASW = 15, wakeTop = a => a < ASW ? 0.25 : 0.25 + 1.5 * smooth(a, ASW, 24) + 0.05 * (a - ASW);
  // Höhe des Leitwerks über der Hinterkante, quer zur Anströmung; Nachlauf: Mitte und halbe Breite bei der Lauflänge x
  function tailPos(cfg, a) { const t = TAILS[cfg], r = a * DEG; return { x: t.xt * Math.cos(r) + t.yt * Math.sin(r), y: -t.xt * Math.sin(r) + t.yt * Math.cos(r) }; }
  function wake(a, x) { const h = 0.18 + 1.75 * smooth(a, ASW - 2, 27), up = 2.6 * Math.sin(Math.max(0, a) * DEG) * smooth(a, ASW - 3, 22); return { c: up * 0.55 - 0.05 * x, h: h * (1 + 0.05 * x) }; }
  function tailWake(cfg, a) { const p = tailPos(cfg, a), w = wake(a, p.x), d = Math.abs(p.y - w.c) / w.h, dep = (0.12 + 0.75 * smooth(a, ASW - 2, 24)); return dep * (1 - smooth(d, 0.55, 1.35)); }
  function cmOf(cfg, a, de) { // Nickmoment um den Schwerpunkt; de: Höhenruder in ° (+ = Nase nach unten)
    const wb = 0.02 + 0.0062 * a + 0.27 * smooth(a, ASW, 27) - 0.024 * Math.max(0, a - 29);
    const eps = a < ASW ? 0.38 * a : 0.38 * ASW * (1 - smooth(a, ASW, 30)) + 0.12 * a * smooth(a, ASW, 30), at = a - eps - 1.2;
    const lift1 = 0.86 * Math.tanh(at / 17), el = 0.30 * Math.tanh(de / 14), eta = 1 - tailWake(cfg, a);
    return wb - (lift1 * 0.62 + el) * eta;
  }
  function trimDe(cfg, a) { let lo = -25, hi = 25; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (cmOf(cfg, a, m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
  // Bereich, in dem voll gedrücktes Höhenruder nicht mehr reicht: [von, bis] in ganzen Grad oder null
  function locked(cfg) { let a = null, b = null; for (let x = 10; x <= 48; x += 0.25) if (cmOf(cfg, x, 20) > 0) { if (a === null) a = x; b = x; } return a === null ? null : [Math.round(a), Math.round(b)]; }
  // Versuche: Verlauf der Höhenruder-Stellung, Stick Pusher bei 14°; Rückgabe Zeitreihe
  const PUSH = 14.2, SHAKE = 12.2, DT = 0.02;
  function run(kind) {
    const cfg = kind === 'low' ? 'low' : 'T', T = 22, a0 = 6, out = []; let a = a0, q = 0, de = trimDe(cfg, a0), push = false, tp = -1; const d0 = de;
    for (let t = 0; t <= T + 1e-9; t += DT) {
      let cmd = t < 2 ? d0 : d0 - 11 * smooth(t, 2, 6.5);
      if (kind === 'pusher' && a > PUSH && tp < 0) tp = t;
      if (tp >= 0) cmd = t < tp + 3 ? 12 : lerp(12, d0, smooth(t, tp + 3, tp + 6));
      else if (a > (kind === 'low' ? 17.5 : 19) || t > 9.5) push = true;                    // ohne Pusher: Pilot drückt erst jetzt voll nach vorne
      if (tp < 0 && push) cmd = kind === 'low' && a < 7 ? d0 : 20;
      if (kind === 'low' && out.rel) cmd = d0; if (kind === 'low' && push && a < 7.5) out.rel = true;
      de += clamp(cmd - de, -DT * 26, DT * 26);
      const cm = cmOf(cfg, a, de); q += (cm * 42 - q * 1.7) * DT; a = clamp(a + q * DT, -4, 48); out.push([t, a, de, cm, tailWake(cfg, a), tp >= 0 && t < tp + 3 ? 1 : 0]);
    }
    return { p: out, T, cfg, at: t => out[clamp(Math.round(t / DT), 0, out.length - 1)] };
  }
  return { DEG, NU, FOILS, FLAP, SLAT, XS, NS, PIV, surf, bend, crit, sepF, coeffs, polar, panels, flow, stream, inside, prof, ball, toT, yAt, PLAN, HB, lift, wing, wingStall, TAILS, ASW, tailPos, wake, tailWake, cmOf, trimDe, locked, run, PUSH, SHAKE, clamp, lerp, smooth, layer };
})();
if (typeof module !== 'undefined') module.exports = BL;
