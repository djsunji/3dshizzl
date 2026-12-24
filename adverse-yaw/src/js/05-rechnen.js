// Rechenkern: Auftrieb und induzierter Widerstand längs der Spannweite (Traglinie mit 48 Streifen), Rollen, Gieren und Schieben,
// Bauarten der Querruder, Spoiler, Seitenruder, dazu ein Profil mit Ruder für den Schnitt. Ohne Browser prüfbar: node adverse-yaw/src/pruefen.js
// Vorzeichen: y nach rechts, Querlage ph und Rollrate p rechts positiv, Gierrate r Nase nach rechts positiv, Schiebewinkel be positiv, wenn der
// Wind von rechts kommt (Nase links der Flugbahn). Steuer a: −1 links … +1 rechts, Seitenruder d: +1 rechts. Ruder: Hinterkante nach unten positiv.
const R = (() => {
  const RAD = Math.PI / 180, KT = 0.514444, G = 9.81, RHO = 1.225, N = 48;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const u = cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
  const interp = (L, y) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < y) i++; const a = L[i], b = L[i + 1]; return lerp(a[1], b[1], cl((y - a[0]) / (b[0] - a[0]), 0, 1)); };

  /* ---------- Flugzeuge ----------
     Masse, Fläche, Spannweite: Datenblätter. Trägheit, Beiwerte und Wirkung der Ruder: Lehrwerte in üblicher Grösse. w: Tiefe über der Halbspannweite,
     tw: Schränkung (Grad), ail: Querruder von … bis, eff: Drehung der Nullauftriebsrichtung je Grad Ruder, defl: Ausschlag [hoch, runter] je Bauart. */
  const AC = {
    ask: { n: 'ASK 21', m: 570, b: 17, w: [[0, 1.4], [4.7, 1.12], [8.3, 0.5], [8.5, 0.2]], tw: [[0, 0], [8.5, -2]], ail: [4.92, 8.03], eff: 0.36, cla: 6.0, cd0: 0.0095, vs: 36, vmin: 40, vmax: 95, def: 50,
      Ix: 2300, Iz: 3000, cnb: 0.040, cnr: -0.036, cnd: 0.030, clb: -0.085, cyb: -0.30, dmax: 28, defl: { equal: [20, 20], diff: [24, 11], frise: [20, 20] }, frise: 0.05, slow: 1, rate: 4 },
    c172: { n: 'Cessna 172', m: 1000, b: 11, w: [[0, 1.63], [2.6, 1.63], [5.35, 1.12], [5.5, 0.9]], tw: [[0, 0], [2.6, 0], [5.5, -3]], ail: [2.6, 4.95], eff: 0.34, cla: 5.7, cd0: 0.012, vs: 47, vmin: 52, vmax: 125, def: 65,
      Ix: 1500, Iz: 2700, cnb: 0.062, cnr: -0.095, cnd: 0.055, clb: -0.075, cyb: -0.35, dmax: 17, defl: { equal: [17.5, 17.5], diff: [20, 15], frise: [20, 15] }, frise: 0.045, slow: 1, rate: 6 },
    b779: { n: 'Boeing 777-9', m: 250000, b: 71.75, w: [[0, 14.5], [3.1, 13.4], [11, 8.2], [30, 3.2], [35.875, 1.2]], tw: [[0, 0], [35.875, -4]], ail: [25.2, 31.2], inn: [9.8, 13], spo: [13.5, 24.5], eff: 0.30, cla: 5.2, cd0: 0.010, vs: 118, vmin: 140, vmax: 330, def: 150,
      Ix: 2.6e7, Iz: 5.2e7, cnb: 0.13, cnr: -0.20, cnd: 0.075, clb: -0.13, cyb: -0.8, dmax: 25, defl: { equal: [25, 25], diff: [25, 15], frise: [25, 25] }, frise: 0, slow: 1, rate: 1.5 },
  };
  const LOCK = 240;                                                    // darüber stehen die äusseren Querruder der 777-9 still (Lehrwert)
  function inv(A) { const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => i === j ? 1 : 0)]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; for (let j = 0; j < 2 * n; j++) M[i][j] /= d; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i]; if (f) for (let j = 0; j < 2 * n; j++) M[k][j] -= f * M[i][j]; } } return M.map(r => r.slice(n)); }
  // Traglinie: g = Zirkulation / Fahrt je Streifen. Alles ist linear, also reicht je Einfluss eine Lösung.
  for (const k in AC) {
    const a = AC[k], h = a.b / 2, dy = a.b / N, y = [...Array(N)].map((_, i) => -h + (i + 0.5) * dy), c = y.map(v => interp(a.w, Math.abs(v))), S = c.reduce((s, v) => s + v * dy, 0);
    const D = y.map(yi => y.map(yj => (1 / (yi - yj + dy / 2) - 1 / (yi - yj - dy / 2)) / (4 * Math.PI)));      // Abwind am Streifen i durch den Wirbel j
    const I = inv(D.map((r, i) => r.map((v, j) => v + (i === j ? 2 / (a.cla * c[i]) : 0)))), mul = (A, v) => A.map(r => { let s = 0; for (let j = 0; j < N; j++) s += r[j] * v[j]; return s; });
    const cov = (s, lo, hi) => y.map(v => { const u = v * s; return cl((u + dy / 2 - lo) / dy, 0, 1) * cl((hi - u + dy / 2) / dy, 0, 1); }), z = {};
    const set = (n, v) => { const g = mul(I, v); z[n] = { a: v, g, w: mul(D, g) }; };
    set('al', y.map(() => 1)); set('tw', y.map(v => interp(a.tw, Math.abs(v)) * RAD)); set('p', y.map(v => v)); set('aR', cov(1, ...a.ail)); set('aL', cov(-1, ...a.ail));
    if (a.inn) { set('iR', cov(1, ...a.inn)); set('iL', cov(-1, ...a.inn)); set('sR', cov(1, ...a.spo)); set('sL', cov(-1, ...a.spo)); set('fl', y.map(v => Math.abs(v) > 3 && Math.abs(v) < 24.5 ? 1 : 0)); }
    a.S = S; a.lam = a.b * a.b / S; a.y = y; a.c = c; a.dy = dy; a.z = z; a.CLa = 2 * z.al.g.reduce((s, v) => s + v * dy, 0) / S; a.CL0 = 2 * z.tw.g.reduce((s, v) => s + v * dy, 0) / S;
  }
  const q = kt => 0.5 * RHO * (kt * KT) ** 2, cl1 = (a, kt, n) => (n || 1) * a.m * G / (q(kt) * a.S);
  /* ---------- Stellung der Ruder aus dem Steuerbefehl ---------- */
  // o: { ac, kt, type, out, inn, sp, brk }  out/inn/sp: äussere Querruder, Flaperons, Spoiler der 777-9; brk: Luftbremsen 0 … 1
  const flap = (ac, kt) => ac === 'b779' ? 1 - sm(195, 235, kt) : 0;             // Landeklappen der 777-9 im Langsamflug
  const locked = o => o.ac === 'b779' && o.kt > LOCK;
  function deflect(o, a) {
    const A = AC[o.ac], [up, dn] = A.defl[o.type] || A.defl.equal, r = { aR: a > 0 ? -up * a : -dn * a, aL: a > 0 ? dn * a : up * a, iR: 0, iL: 0, sR: 0, sL: 0 };
    if (o.ac !== 'b779') { r.sR = r.sL = 0; return r; }
    if (locked(o) || o.out === false) r.aR = r.aL = 0; if (o.inn !== false) { r.iR = -16 * a; r.iL = 16 * a; }
    const b = (o.brk || 0) * 30, m = o.sp === false ? 0 : 30 * Math.abs(a), R1 = a > 0 ? m : -m, L1 = -R1; r.sR = cl(b + (b ? R1 : Math.max(0, R1)), 0, 45); r.sL = cl(b + (b ? L1 : Math.max(0, L1)), 0, 45);
    return r;                                                           // mit Luftbremsen: auf der sinkenden Seite mehr, auf der steigenden weniger
  }

  /* ---------- Kräfte am Flügel ----------
     st: { kt, n (Lastvielfaches), p (rad/s) }. fx: Kraft nach vorn je Streifen, L: Auftrieb je Streifen (beide als Beiwert mal Tiefe, je Meter). */
  function wing(o, d, st, full) {
    const a = AC[o.ac], z = a.z, V = st.kt * KT, CL = st.CL === undefined ? cl1(a, st.kt, st.n) : st.CL, e = a.eff * RAD, ph = st.p / V, soft = v => v * (1 - 0.006 * Math.abs(v));
    const K = [['tw', 1], ['p', ph], ['aR', e * soft(d.aR)], ['aL', e * soft(d.aL)]]; if (z.iR) K.push(['iR', e * d.iR], ['iL', e * d.iL], ['sR', -0.0040 * d.sR], ['sL', -0.0040 * d.sL], ['fl', flap(o.ac, st.kt) * 10 * RAD]);
    let c0 = 0; for (const [k, v] of K) { if (v) { const g = z[k].g; let s = 0; for (let i = 0; i < N; i++) s += g[i]; c0 += v * s * 2 * a.dy / a.S; } } const al = (CL - c0) / a.CLa; K.push(['al', al]);
    const L = new Array(N), fx = new Array(N), wi = new Array(N), sep = new Array(N), ae = new Array(N); let l = 0, nI = 0, nR = 0, nP = 0, sum = 0, dr = 0, smax = 0;
    for (let i = 0; i < N; i++) {
      let g = 0, w = 0; for (const [k, v] of K) if (v) { g += v * z[k].g[i]; w += v * z[k].w[i]; }
      const y = a.y[i], c = a.c[i], inA = z.aR.a[i] || z.aL.a[i], dl = z.aR.a[i] * d.aR + z.aL.a[i] * d.aL, tilt = y * ph, sec = al + z.tw.a[i] + tilt - w; ae[i] = sec / RAD;
      const s = sm(15.5, 20, ae[i] + 0.33 * dl), k = 1 - 0.5 * s; sep[i] = s; if (Math.abs(y) > a.b * 0.05) smax = Math.max(smax, s);
      let cd = a.cd0 + 0.007 * (2 * g / c) ** 2 + 0.22 * s + inA * 0.00006 * dl * dl; if (o.type === 'frise' && dl < 0) cd += inA * a.frise * Math.pow(-dl / a.defl.frise[0], 1.2); if (z.iR) cd += (z.iR.a[i] * d.iR * d.iR + z.iL.a[i] * d.iL * d.iL) * 0.00005 + (z.sR.a[i] * d.sR + z.sL.a[i] * d.sL) * 0.0028;
      const Li = 2 * g * k, fi = -Li * w, ft = Li * tilt, fp = -cd * c; L[i] = Li; wi[i] = w; fx[i] = fi + ft + fp; sum += Li; dr -= fi + ft + fp; l -= Li * y; nI -= fi * y; nR -= ft * y; nP -= fp * y;
    }
    const m = a.dy / (a.S * a.b); return { Cl: l * m, Cn: (nI + nR + nP) * m, nI: nI * m, nR: nR * m, nP: nP * m, L, fx, w: wi, sep, ae, al, CL, smax, cd: dr * a.dy / a.S, tilt: ph };
  }
  // Steuer, das das Wendemoment genau aufhebt (Anteil des Seitenruders)
  const feet = (o, cn, be) => { const a = AC[o.ac]; return cl(-(cn - (be || 0) * 0.06) / (a.cnd * a.dmax / 25), -1, 1); };

  /* ---------- Bewegung ---------- */
  const fresh = () => ({ ph: 0, p: 0, r: 0, be: 0, chi: 0, psi: 0, t: 0, a: 0, d: 0 });
  // s: Zustand (rad), u: { a, d, co }  a: Steuer, d: Seitenruder, co: Füsse helfen von selbst mit
  function step(o, s, u, dt) {
    const a = AC[o.ac], V = o.kt * KT, Q = q(o.kt) * a.S * a.b, rt = a.rate * dt; s.a += cl(u.a - s.a, -rt, rt); const n = 1 / Math.max(0.5, Math.cos(s.ph)), de = deflect(o, s.a), W = wing(o, de, { kt: o.kt, n: Math.min(n, o.nmax || 1.6), p: s.p, CL: o.CL });
    const dw = u.co ? feet(o, W.Cn, s.be) : u.d || 0; s.d += cl(dw - s.d, -rt * 1.3, rt * 1.3); const rh = a.b / (2 * V), cr = W.CL / 4, cnd = a.cnd * a.dmax / 25;
    const pd = Q / a.Ix * (W.Cl + a.clb * s.be + cr * (s.r - G * Math.sin(s.ph) / V * 0.8) * rh), rd = Q / a.Iz * (W.Cn + a.cnb * s.be + a.cnr * (s.r - G * Math.sin(s.ph) / V) * rh + cnd * s.d);
    s.p += pd * dt; s.r += rd * dt; const Y = q(o.kt) * a.S * a.cyb * s.be / (a.m * V), gt = G * Math.sin(s.ph) / V; s.be = cl(s.be + (gt + Y - s.r) * dt, -0.6, 0.6); s.ph += s.p * dt;
    s.chi += (gt + Y) / Math.max(0.35, Math.cos(s.ph)) * dt; s.psi = s.chi - s.be; s.t += dt; s.W = W; s.de = de; return s;
  }
  // Steuer für eine gewünschte Querlage (rad)
  const bankTo = (s, b, lim) => cl((b - s.ph) * 4.2 - s.p * 1.3, -(lim || 1), lim || 1);
  // Eine Rolle aus dem Geradeausflug: Verlauf für das Diagramm. co: mit Seitenruder. until: Querlage in Grad
  function run(o, co, until, T) { const s = fresh(), L = [], dt = 0.02; let mb = 0, tb = 0, sw = 0, hold = false; for (let i = 0; i * dt <= T; i++) { if (i % 5 === 0) L.push([i * dt, s.be / RAD, s.ph / RAD, s.psi / RAD, s.p / RAD, s.d]); if (Math.abs(s.ph) > until * RAD * 0.86) hold = true; step(o, s, { a: hold ? bankTo(s, until * RAD) : 1, co, d: 0 }, dt); if (Math.abs(s.be) > Math.abs(mb)) mb = s.be; sw = Math.min(sw, s.psi); if (!tb && s.ph >= until * RAD * 0.9) tb = s.t; } return { L, be: mb / RAD, t: tb || T, swing: sw / RAD }; }
  // Endgültige Rollrate ohne Schieben (rad/s): Rollmoment null
  function rate(o, a) { const d = deflect(o, a), c0 = wing(o, d, { kt: o.kt, n: 1, p: 0, CL: o.CL }).Cl, c1 = wing(o, d, { kt: o.kt, n: 1, p: 0.1, CL: o.CL }).Cl; return -c0 / ((c1 - c0) / 0.1); }

  /* ---------- Schnitt: Profil mit Querruder in ebener Strömung (Wirbel auf der Skelettlinie, Quellen für die Dicke) ---------- */
  const NP = 40, XH = 0.75, th = 0.13, yt = x => 5 * th * (0.2969 * Math.sqrt(Math.max(0, x)) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4), yc = (x, d) => (x < XH ? 0.022 * 4 * x * (1 - x) : 0.022 * 4 * x * (1 - x) - (x - XH) * Math.tan(d * RAD));
  let PA = null; function foil(alf, d) {                                // alf, d in Grad; liefert v(x, y) in Vielfachen der Fahrt
    if (!PA) PA = inv([...Array(NP)].map((_, i) => [...Array(NP)].map((_, j) => 1 / (2 * Math.PI * ((i + 0.75) / NP - (j + 0.25) / NP))))); const de = d * 0.62;
    const rh = [...Array(NP)].map((_, i) => { const x = (i + 0.75) / NP; return alf * RAD - (yc(x + 1e-3, de) - yc(x - 1e-3, de)) / 2e-3; }), g = PA.map(r => r.reduce((s, v, j) => s + v * rh[j], 0)), P = g.map((v, j) => { const x = (j + 0.25) / NP; return [x, yc(x, d), v, 2 * (yt((j + 1) / NP) - yt(j / NP))]; });
    const ca = Math.cos(alf * RAD), sa = Math.sin(alf * RAD), cl2 = 2 * g.reduce((s, v) => s + v, 0);
    return { cl: cl2, v(x, y) { let u = ca, w = sa; for (const [px, py, gm, sr] of P) { const dx = x - px, dy = y - py, r2 = dx * dx + dy * dy + 2e-4, k = 1 / (2 * Math.PI * r2); u += gm * dy * k + sr * dx * k; w += -gm * dx * k + sr * dy * k; } return [u, w]; } };
  }
  return { RAD, KT, G, N, AC, LOCK, clamp: cl, sm, q, cl1, locked, deflect, wing, feet, fresh, step, bankTo, run, rate, foil, yt, yc, XH, interp, flap };
})();
if (typeof module !== 'undefined') module.exports = R;
