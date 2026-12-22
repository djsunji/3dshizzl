// Rechenkern ohne Browser prüfbar (node auftrieb/src/pruefen.js): Venturirohr (Kontinuität, Bernoulli), Profile der vierstelligen NACA-Reihe,
// Strömung um das Profil mit dem Panelverfahren, zerlegt in Parallelströmung und Zirkulation, Druckverteilung, Druckpunkt, Neutralpunkt,
// drehender Zylinder, Schleppversuch mit Anfahrwirbel (Wirbelverfahren, instationär) und die Cessna 172 im Horizontalflug.
const AU = (() => {
  const DEG = Math.PI / 180, PI = Math.PI, RHO0 = 1.225, G = 9.80665, RHOW = 1000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Venturirohr: saugt Raumluft an, Gesamtdruck = Luftdruck im Raum ---------- */
  // L Länge in m, D1 Durchmesser am Eintritt; k = engster Querschnitt / Eintritt
  const TUBE = { L: 2.6, D1: 0.5, A1: PI * 0.0625, taps: [0.3, 0.8, 1.2, 1.72, 2.4], throat: 1.2 };
  const area = (x, k) => 1 - (1 - k) * smooth(x, 0.55, 1.08) * (1 - smooth(x, 1.32, 2.2));            // Anteil des Eintritts
  const tubeR = (x, k) => TUBE.D1 / 2 * Math.sqrt(area(x, k));
  const qOf = (v, rho) => 0.5 * (rho || RHO0) * v * v;
  function tube(k, V1) { const Q = TUBE.A1 * V1; return { k, V1, Q, m: Q * RHO0, at(x) { const v = V1 / area(x, k), q = qOf(v); return { a: area(x, k), v, q, h: q / (RHOW * G) }; } }; }
  // Volumen bis x (in m³) als Tabelle und zurück: so wandert ein Luftpaket gleichen Volumens
  function volTable(k) { const n = 520, V = new Float64Array(n + 1), dx = TUBE.L / n; for (let i = 1; i <= n; i++) V[i] = V[i - 1] + TUBE.A1 * dx * (area((i - 0.5) * dx, k)); return { n, V, dx, tot: V[n], x(vol) { if (vol <= 0) return vol / TUBE.A1; if (vol >= V[n]) return TUBE.L + (vol - V[n]) / TUBE.A1; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (V[m] <= vol) lo = m; else hi = m; } return (lo + (vol - V[lo]) / (V[hi] - V[lo])) * dx; } }; }

  /* ---------- Profile ---------- */
  const yt4 = (x, t) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const yc4 = (x, m, p) => m === 0 ? 0 : x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x);
  const FOILS = {
    c2: { n: 'Cessna 172', s: 'NACA 2412', m: 0.02 }, s0: { n: 'Symmetrical', s: 'NACA 0012', m: 0 },
    c4: { n: 'More camber', s: 'NACA 4412', m: 0.04 }, inv: { n: 'Upside down', s: 'NACA 2412', m: -0.02 },
  };
  const T12 = 0.12, camber = (f, x) => yc4(x, FOILS[f].m, 0.4), surf = (f, x, up) => [x, camber(f, x) + (up ? 1 : -1) * yt4(x, T12)];
  const NS = 72, XS = [...Array(NS + 1)].map((_, i) => 0.5 - 0.5 * Math.cos(i / NS * PI)), PIV = 0.3, XAC = 0.263;      // XAC: Neutralpunkt der 12 % dicken Profile in reibungsfreier Strömung
  const toT = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - PIV; return [PIV + x * c + p[1] * s, -x * s + p[1] * c]; };

  /* ---------- Panelverfahren (Hess und Smith), zwei Lösungen: ohne Zirkulation und mit Kutta-Bedingung ---------- */
  function solveLin(A, B) { // Gauss mit Spaltentausch, mehrere rechte Seiten
    const n = A.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      if (p !== i) { const t = A[i]; A[i] = A[p]; A[p] = t; for (const b of B) { const s = b[i]; b[i] = b[p]; b[p] = s; } }
      const Ai = A[i], d = Ai[i];
      for (let r = i + 1; r < n; r++) { const Ar = A[r], m = Ar[i] / d; if (m === 0) continue; for (let c = i; c < n; c++) Ar[c] -= m * Ai[c]; for (const b of B) b[r] -= m * b[i]; }
    }
    for (const b of B) for (let i = n - 1; i >= 0; i--) { let s = b[i]; const Ai = A[i]; for (let c = i + 1; c < n; c++) s -= Ai[c] * b[c]; b[i] = s / Ai[i]; }
    return B;
  }
  // P: Umriss im Uhrzeigersinn ab der Hinterkante über die Unterseite zur Nase und oben zurück; Anströmung 1 in +x
  function panels(P) {
    const n = P.length - 1, X = new Float64Array(n + 1), Y = new Float64Array(n + 1), S = new Float64Array(n), ct = new Float64Array(n), st = new Float64Array(n), xm = new Float64Array(n), ym = new Float64Array(n);
    for (let i = 0; i <= n; i++) { X[i] = P[i][0]; Y[i] = P[i][1]; }
    for (let i = 0; i < n; i++) { const dx = X[i + 1] - X[i], dy = Y[i + 1] - Y[i]; S[i] = Math.hypot(dx, dy); ct[i] = dx / S[i]; st[i] = dy / S[i]; xm[i] = (X[i] + X[i + 1]) / 2; ym[i] = (Y[i] + Y[i + 1]) / 2; }
    const A = [], b0 = new Float64Array(n), b1 = new Float64Array(n), At = [], Bt = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const r = new Float64Array(n), at = new Float64Array(n); let bt = 0, sg = 0;
      for (let j = 0; j < n; j++) {
        const sij = st[i] * ct[j] - ct[i] * st[j], cij = ct[i] * ct[j] + st[i] * st[j]; let lg, be;
        if (i === j) { lg = 0; be = PI; } else { const x1 = xm[i] - X[j], y1 = ym[i] - Y[j], x2 = xm[i] - X[j + 1], y2 = ym[i] - Y[j + 1]; lg = 0.5 * Math.log((x2 * x2 + y2 * y2) / (x1 * x1 + y1 * y1)); be = Math.atan2(y2 * x1 - x2 * y1, x2 * x1 + y2 * y1); }
        r[j] = (sij * lg + cij * be) / (2 * PI); sg += (cij * lg - sij * be) / (2 * PI); at[j] = (sij * be - cij * lg) / (2 * PI); bt += (sij * lg + cij * be) / (2 * PI);
      }
      A.push(r); b0[i] = st[i]; b1[i] = -sg; At.push(at); Bt[i] = bt;
    }
    // q0: Quellen für die Parallelströmung allein; q1: Quellen, die zu einer Zirkulation der Stärke 1 je Länge gehören
    solveLin(A, [b0, b1]);
    const u0 = new Float64Array(n), u1 = new Float64Array(n); for (let i = 0; i < n; i++) { let a = ct[i], c = Bt[i]; const t = At[i]; for (let j = 0; j < n; j++) { a += t[j] * b0[j]; c += t[j] * b1[j]; } u0[i] = a; u1[i] = c; }
    const g = -(u0[0] + u0[n - 1]) / (u1[0] + u1[n - 1]);                                                // Kutta: glattes Abfliessen an der Hinterkante
    let per = 0; for (let i = 0; i < n; i++) per += S[i];
    const i2 = 1 / (2 * PI);
    // Mischung: a = Anteil der Parallelströmung, k = Anteil der Zirkulation nach Kutta
    function mix(a, k) {
      const gk = g * k, q = new Float64Array(n), ut = new Float64Array(n); for (let j = 0; j < n; j++) { q[j] = a * b0[j] + gk * b1[j]; ut[j] = a * u0[j] + gk * u1[j]; }
      return { P, n, xm, ym, ct, st, S, ut, g: gk, gam: gk * per, cl: 2 * gk * per, vel(x, y, out) {
        let u = a, v = 0;
        for (let j = 0; j < n; j++) {
          const dx = x - X[j], dy = y - Y[j], c = ct[j], s = st[j], xl = dx * c + dy * s, yl = -dx * s + dy * c, L = S[j], r1 = xl * xl + yl * yl, r2 = (xl - L) * (xl - L) + yl * yl;
          const lg = 0.5 * Math.log((r1 + 1e-12) / (r2 + 1e-12)), th = Math.atan2(yl * L, r1 - xl * L), ul = i2 * (q[j] * lg + gk * th), vl = i2 * (q[j] * th - gk * lg);
          u += ul * c - vl * s; v += ul * s + vl * c;
        }
        out[0] = u; out[1] = v; return out;
      } };
    }
    return { mix, g, per };
  }
  const cacheP = new Map();
  function foilPanels(f, aoa) {
    const key = f + aoa.toFixed(2); if (cacheP.has(key)) return cacheP.get(key);
    const a = aoa * DEG, U = XS.map(x => toT(surf(f, x, 1), a)), L = XS.map(x => toT(surf(f, x, 0), a)), te = [(U[NS][0] + L[NS][0]) / 2, (U[NS][1] + L[NS][1]) / 2]; U[NS] = te; L[NS] = te;
    const body = [...L].reverse().concat(U.slice(1)), r = { U, L, te, body, pan: panels(body) };
    if (cacheP.size > 80) cacheP.delete(cacheP.keys().next().value); cacheP.set(key, r); return r;
  }
  // Alles zu einer Lage: o { foil, aoa, a, k }
  function flow(o) {
    const F = foilPanels(o.foil, o.aoa), a = o.a === undefined ? 1 : o.a, k = o.k === undefined ? 1 : o.k, sol = F.pan.mix(a, k), n = sol.n, cp = new Float64Array(n), al = o.aoa * DEG;
    let fy = 0, fyU = 0, fyL = 0, m4 = 0; const q = toT([0.25, 0], al);
    for (let i = 0; i < n; i++) {
      cp[i] = a * a - sol.ut[i] ** 2; const nx = -sol.st[i], ny = sol.ct[i], up = i >= NS, py = -cp[i] * ny * sol.S[i] , px = -cp[i] * nx * sol.S[i];       // Normale nach aussen: links der Laufrichtung
      fy += py; if (up) fyU += py; else fyL += py; m4 += -((sol.xm[i] - q[0]) * py - (sol.ym[i] - q[1]) * px);
    }
    // Staupunkte: Vorzeichenwechsel der Geschwindigkeit an der Oberfläche (vorne der erste ab der Unterseite)
    const stag = []; for (let i = 1; i < n; i++) if (sol.ut[i - 1] * sol.ut[i] < 0) { const w = Math.abs(sol.ut[i - 1]) / (Math.abs(sol.ut[i - 1]) + Math.abs(sol.ut[i])); stag.push({ i, p: [lerp(sol.xm[i - 1], sol.xm[i], w), lerp(sol.ym[i - 1], sol.ym[i], w)], up: i > NS, xc: XS[Math.min(NS, Math.abs(i - NS))] }); }
    stag.sort((u, v) => u.p[0] - v.p[0]);
    let im = 0; for (let i = 0; i < n; i++) if (cp[i] < cp[im]) im = i;
    const cl = sol.cl, cn = fy * Math.cos(al), xcp = Math.abs(cl) > 0.02 ? 0.25 - m4 / cn : NaN;
    // Druck oben und unten über die Sehne
    const up = [], lo = []; for (let i = NS; i < n; i++) up.push([(XS[i - NS] + XS[i - NS + 1]) / 2, cp[i]]); for (let i = NS - 1; i >= 0; i--) lo.push([(XS[NS - i] + XS[NS - i - 1]) / 2, cp[i]]);
    return { o, F, sol, cp, cl, clP: fy, clU: fyU, clL: fyL, cm: m4 + (XAC - 0.25) * cn, xcp, stag, cpMin: cp[im], xMin: XS[Math.max(0, Math.min(NS, Math.abs(im - NS)))], up, lo, body: F.body, U: F.U, L: F.L, te: F.te };
  }
  const memoA = {};
  function liftLine(f) { if (memoA[f]) return memoA[f]; const c0 = flow({ foil: f, aoa: 0 }).cl, c4 = flow({ foil: f, aoa: 4 }).cl, s = (c4 - c0) / 4; return memoA[f] = { s, a0: -c0 / s }; }
  function inside(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
  // Bahn eines Luftteilchens: Punkte in gleichen Zeitschritten dt (Zeit in Sehnen / Anströmgeschwindigkeit)
  function path(sol, x0, y0, x1, dt, nmax, sub) {
    const p = [[x0, y0]], v = [0, 0], w = [0, 0]; let x = x0, y = y0;
    for (let k = 0; k < (nmax || 900) && x < x1; k++) {
      const near = Math.abs(y) < 0.35 && x > -0.3 && x < 1.3, m = near ? sub || 5 : 1, h = dt / m;
      for (let q = 0; q < m; q++) { sol.vel(x, y, v); sol.vel(x + v[0] * h / 2, y + v[1] * h / 2, w); x += w[0] * h; y += w[1] * h; }
      p.push([x, y]);
    }
    return p;
  }
  // Höhe weit vorne, aus der die Staupunktlinie kommt (darüber fliesst die Luft oben vorbei)
  function divide(sol, P, x0) { let lo = -0.8, hi = 0.8; const cx = 0.35; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2, q = path(sol, x0, m, cx, 0.03, 400), e = q[q.length - 1]; let top = -9, bot = 9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if ((a[0] - cx) * (b[0] - cx) <= 0) { const y = a[1] + (b[1] - a[1]) * ((cx - a[0]) / ((b[0] - a[0]) || 1e-9)); top = Math.max(top, y); bot = Math.min(bot, y); } } if (e[1] > (top + bot) / 2) hi = m; else lo = m; } return (lo + hi) / 2; }

  /* ---------- Drehender Zylinder (ideale Strömung): s = Umfangsgeschwindigkeit / Anströmung ---------- */
  const CYL = { x: 0.35, R: 0.19 };
  function cylinder(s) {
    const { x: cx, R } = CYL, gam = 2 * PI * R * s, P = [], N = 144, xm = [], ym = [], cp = [], S = 2 * PI * R / N, ut = [];
    for (let i = 0; i <= N; i++) { const t = -i / N * 2 * PI; P.push([cx + R * Math.cos(t), R * Math.sin(t)]); }
    for (let i = 0; i < N; i++) { const t = -(i + 0.5) / N * 2 * PI, vt = 2 * Math.sin(t) + s; xm.push(cx + R * Math.cos(t)); ym.push(R * Math.sin(t)); ut.push(vt); cp.push(1 - vt * vt); }
    const vel = (x, y, out) => { const dx = x - cx, dy = y, r2 = Math.max(dx * dx + dy * dy, R * R * 0.98), R2 = R * R; out[0] = 1 - R2 * (dx * dx - dy * dy) / (r2 * r2) + gam / (2 * PI) * dy / r2; out[1] = -2 * R2 * dx * dy / (r2 * r2) - gam / (2 * PI) * dx / r2; return out; };
    // Staupunkte vorne und hinten, bei s > 2 unter dem Zylinder in der freien Strömung
    const q = s / 2, stag = q <= 1 ? [[cx - R * Math.sqrt(1 - q * q), -R * q], [cx + R * Math.sqrt(1 - q * q), -R * q]] : [[cx, -R * (q + Math.sqrt(q * q - 1))]];
    let fy = 0; for (let i = 0; i < N; i++) fy += -cp[i] * ym[i] / R * S;
    return { s, gam, cl: 2 * gam / (2 * R), force: 2 * gam, clP: fy, stag, cp, body: P, sol: { P, n: N, xm, ym, S, ut, vel } };
  }

  /* ---------- Schleppversuch: ebene Platte mit Wirbeln, Nachlauf frei (Zeit in Sehnen / Geschwindigkeit) ---------- */
  const TANK = { dist: 2.4, T: 12, acc: 0.35, x0: 1.35, alpha: 12 };
  const tankV = t => { const t1 = TANK.acc, t2 = TANK.dist, up = smooth(t, 0, t1), dn = 1 - smooth(t, t2, t2 + t1); return up * dn; };
  function tank(flakes) { // flakes: [[x, y], …] in Sehnen, ruhend
    const N = 20, dt = 0.05, steps = Math.round(TANK.T / dt), a = TANK.alpha * DEG, ca = Math.cos(a), sa = Math.sin(a), i2 = 1 / (2 * PI), core = 0.0016;
    const vb = [], cb = []; for (let j = 0; j < N; j++) { vb.push((j + 0.25) / N); cb.push((j + 0.75) / N); }          // entlang der Sehne ab der Nase
    const at = (X, s) => [X + s * ca, -s * sa], nx = sa, ny = ca;                                                     // Platte: Nase oben links, Normale nach oben
    // Wirbel im Uhrzeigersinn positiv: u = Γ dy / 2πr², v = −Γ dx / 2πr²
    const ind = (x, y, vx, vy, g, o) => { const dx = x - vx, dy = y - vy, r2 = dx * dx + dy * dy + core, k = g * i2 / r2; o[0] += k * dy; o[1] -= k * dx; };
    const wx = [], wy = [], wg = [], out = [], F = Float32Array.from(flakes.flat()), nf = flakes.length, fr = [F.slice()]; let X = TANK.x0, G0 = 0, tot = 0; const o = [0, 0];
    out.push({ t: 0, X, gam: 0, v: 0, w: [] });
    for (let k = 1; k <= steps; k++) {
      const t = k * dt, v = tankV(t - dt / 2), shed = true; X -= v * dt;
      const te = at(X, 1), nw = [te[0] + Math.max(0.3 * v * dt, 0.012) * ca, te[1] - Math.max(0.3 * v * dt, 0.012) * sa];
      const A = [], b = new Float64Array(N + 1);
      for (let i = 0; i < N; i++) {
        const p = at(X, cb[i]), r = new Float64Array(N + 1);
        for (let j = 0; j < N; j++) { const q = at(X, vb[j]); o[0] = o[1] = 0; const dx = p[0] - q[0], dy = p[1] - q[1], r2 = dx * dx + dy * dy; r[j] = (dy * nx - dx * ny) * i2 / r2; }
        if (shed) { o[0] = o[1] = 0; ind(p[0], p[1], nw[0], nw[1], 1, o); r[N] = o[0] * nx + o[1] * ny; }
        o[0] = o[1] = 0; for (let m = 0; m < wx.length; m++) ind(p[0], p[1], wx[m], wy[m], wg[m], o);
        b[i] = -((o[0] + v) * nx + o[1] * ny); A.push(r);                                                             // Luft kommt der Platte mit v entgegen
      }
      const r = new Float64Array(N + 1).fill(1); if (!shed) { r.fill(0); r[N] = 1; b[N] = 0; } else b[N] = -tot; A.push(r);
      solveLin(A, [b]); let gb = 0; for (let j = 0; j < N; j++) gb += b[j]; if (shed) { wx.push(nw[0]); wy.push(nw[1]); wg.push(b[N]); tot += b[N]; }
      const bx = vb.map(s => at(X, s)), all = (x, y) => { o[0] = o[1] = 0; for (let j = 0; j < N; j++) ind(x, y, bx[j][0], bx[j][1], b[j], o); for (let m = 0; m < wx.length; m++) ind(x, y, wx[m], wy[m], wg[m], o); };
      const du = wx.map((_, m) => { all(wx[m], wy[m]); return [o[0], o[1]]; }); du.forEach((d, m) => { wx[m] += d[0] * dt; wy[m] += d[1] * dt; });
      const f = fr[fr.length - 1].slice(); for (let i = 0; i < nf; i++) { all(f[i * 2], f[i * 2 + 1]); const s = Math.hypot(o[0], o[1]), c = s > 1.6 ? 1.6 / s : 1; f[i * 2] += o[0] * c * dt; f[i * 2 + 1] += o[1] * c * dt; } fr.push(f);
      // Mitten der beiden Wirbel im Nachlauf (der aufgerollte Kern, g = ganze Stärke): linksdrehend (Anfahrwirbel) und rechtsdrehend (Bremswirbel)
      const cen = (sg, m0, m1) => { let g = 0, x = 0, y = 0, gt = 0; for (let m = 0; m < wx.length; m++) if (wg[m] * sg > 0) { gt += wg[m]; if (m >= m0 && m < m1) { g += wg[m]; x += wx[m] * wg[m]; y += wy[m] * wg[m]; } } return g ? { g: gt, x: x / g, y: y / g } : null; }, n1 = Math.round(0.6 / dt), n2 = Math.round((TANK.dist + TANK.acc + 0.5) / dt);
      out.push({ t, X, gam: gb, v, st: cen(-1, 0, n1), sp: cen(1, 0, n2), tot }); G0 = gb;
    }
    return { dt, steps, out, fr, at: t => { const u = clamp(t / dt, 0, steps), i = Math.min(steps - 1, Math.floor(u)); return { i, u: u - i, a: out[i], b: out[i + 1] }; } };
  }

  /* ---------- Cessna 172 im Horizontalflug ---------- */
  const C172 = { S: 16.2, b: 11, c: 1.47, slope: 4.6, a0: -2.1, clmax: 1.53, m0: 750, m1: 1157 };
  const rhoAt = ft => RHO0 * Math.pow(1 - 6.8756e-6 * ft, 4.2559), KT = 0.514444;
  function level(o) { // { kt: IAS, ft, kg }
    const rho = rhoAt(o.ft), sg = rho / RHO0, W = o.kg * G, v0 = o.kt * KT, V = v0 / Math.sqrt(sg), q = qOf(v0), cl = W / (q * C172.S), aoa = cl / C172.slope / DEG + C172.a0;
    const mdot = rho * V * PI * C172.b ** 2 / 4, w = W / mdot;                                                     // Luft im Kreis mit der Spannweite als Durchmesser, weit hinten abwärts
    return { rho, sg, W, V, ktas: V / KT, q, cl, aoa, stalled: cl > C172.clmax, mdot, w, eps: w / V, vs: Math.sqrt(W / (0.5 * RHO0 * C172.S * C172.clmax)) / KT };
  }
  const liftN = (V, rho, S, cl) => 0.5 * rho * V * V * S * cl;
  return { DEG, RHO0, RHOW, G, clamp, lerp, smooth, TUBE, area, tubeR, tube, volTable, qOf, FOILS, T12, camber, surf, NS, XS, PIV, XAC, toT, panels, flow, liftLine, inside, path, divide, CYL, cylinder, TANK, tankV, tank, C172, rhoAt, KT, level, liftN };
})();
if (typeof module !== 'undefined') module.exports = AU;
