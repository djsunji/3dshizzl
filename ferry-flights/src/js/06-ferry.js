// Rechenkern (auch mit node prüfbar, siehe ../pruefen.js): Start der 747-8 mit drei Triebwerken, Start des A321neo mit Fahrwerk unten,
// Reiseflug mit Verbrauch, Höhe nach einem Ausfall, Strecken über echtem Relief und die Staaten darunter.
// Alle Massen, Schübe und Beiwerte sind Lehrwerte. Seite rechts = +z, Triebwerk 1 aussen links, 4 aussen rechts.
const FY = (() => {
  const G = 9.81, KT = 0.514444, FT = 0.3048, NM = 1852, D = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const rho0 = 1.225, sig = m => m < 11000 ? Math.pow(1 - m / 44330.8, 4.2559) : 0.2971 * Math.exp(-(m - 11000) / 6341.6), aS = m => 340.294 * Math.sqrt(m < 11000 ? 1 - 2.25577e-5 * m : 0.75187);

  /* ---------- 747-8, Start mit drei Triebwerken ---------- */
  // z: Abstand der Triebwerke von der Mitte (m), K: Wirkung des Seitenruders bei vollem Ausschlag (Moment je Staudruck), T: Startschub je Triebwerk (N)
  const B = { z: [-21.18, -11.93, 11.93, 21.18], T: 275e3, S: 554, K: 2660, xn: 27.2, xm: -2.5, Iz: 5.6e7, half: 22.5, track: 6.6, L: 2800, OEW: 220 };
  const thrB = v => B.T * (1 - 0.0021 * v), dragDead = (v, off) => 0.5 * rho0 * v * v * (off ? 3.2 : 6.6);
  const v2B = m => Math.max(Math.sqrt(2 * m * 1e3 * G / (rho0 * B.S * 1.62)) / KT, 124), vrB = m => v2B(m) - 7;
  const V1B = m => Math.max(112, vrB(m) - 9);
  // Moment, das die Triebwerke machen (positiv: Nase zum toten Triebwerk), und was das Seitenruder allein halten kann
  const need = (v, T, dead, off) => -T.reduce((s, t, i) => s - (dead.includes(i + 1) ? -dragDead(v, off) : t) * B.z[i], 0);
  const rud = v => 0.5 * rho0 * v * v * B.K;
  // Kleinste Fahrt am Boden (kt), ab der das Seitenruder allein vollen Schub aller übrigen Triebwerke hält
  const vmcg = (dead, off) => { for (let k = 40; k < 260; k += 0.5) { const v = k * KT, t = thrB(v); if (Math.abs(need(v, [t, t, t, t], dead, off)) <= rud(v)) return k; } return 260; };
  // Schub des Aussentriebwerks: Anteil je nach Fahrt. book: so viel, wie Bugrad und Ruder mit Reserve halten; fast: sofort alles; slow: spät
  const holdN = (v, m) => rud(v) * 0.86 + 0.40 * noseMax(v, m), noseMax = (v, m) => 0.45 * m * 1e3 * G * 0.075 * (1 - 0.75 * sm(v, 20, 62)) * B.xn;
  function odd(tech, v, m, t, off) {
    if (tech === 'fast') return cl(0.06 + (t - 3) / 12, 0, 1); if (tech === 'slow') return cl((v / KT - 60) / 78, 0.06, 1);
    return cl((holdN(v, m) - dragDead(v, off) * 21.18) / (thrB(v) * 21.18), 0.08, 1);
  }
  const DEF747 = { m: 260, tech: 'book', dead: 1, off: 0, wind: 0, f2: 0 };
  function new747(c) { c = Object.assign({}, DEF747, c); return { c, t: 0, x: 60, z: 0, u: 0, v: 0, r: 0, psi: 0, th: 0, h: 0, w: 0, n4: 0, n: 0, dr: 0, st: 0, ph: 'roll', ev: [], vr: vrB(c.m) * KT, v2: v2B(c.m) * KT, gear: 1, zx: 0, grad: 0, hand: null }; }
  const ev7 = (s, k, o) => { if (!s.ev.some(e => e.k === k)) s.ev.push(Object.assign({ k, t: s.t, x: s.x, kt: s.u / KT }, o)); };
  function step747(s, dt) {
    const c = s.c, m = c.m * 1e3, V = Math.max(0, s.u), q = 0.5 * rho0 * V * V, T1 = thrB(V), side = c.dead === 4 ? -1 : 1, lead = c.dead === 4 ? 0 : 3, brk = s.ph === 'stop' || s.ph === 'grass';
    s.n += cl((brk ? 0 : 1) - s.n, -dt / 1.4, dt / 4); const o = s.t < 0.5 || brk ? 0 : s.hand === null ? odd(c.tech, V, c.m, s.t, c.off) : s.hand; s.n4 += cl(o - s.n4, -dt / 1.2, dt / 2.6);
    const n = [s.n, s.n, s.n, s.n]; n[lead] = s.n4; n[c.dead - 1] = 0; if (s.f2t && s.t > s.f2t) { s.nf = (s.nf === undefined ? 1 : Math.max(0, s.nf - dt / 1.5)); n[c.f2 - 1] *= s.nf; }
    s.N = n; const T = n.map(k => k * T1), dd = dragDead(V, c.off) * (s.f2t && s.t > s.f2t ? 2 : 1), sum = T.reduce((a, b) => a + b, 0), air = s.ph === 'air';
    // Gieren: Triebwerke, Ruder, Seitenwind (Windfahne), Bugrad
    const Nt = -T.reduce((a, t, i) => a + t * B.z[i], 0) + dragDead(V, c.off) * B.z[c.dead - 1], wz = c.wind * KT * side, be = V > 5 ? Math.atan2(s.v - wz * Math.cos(s.psi), V) : 0;
    s.need = -Nt; s.can = rud(V); const zerr = s.z, zd = V * Math.sin(s.psi) + s.v * Math.cos(s.psi), want = brk && s.ph === 'grass' ? 0 : cl(-0.010 * zerr - 0.022 * zd, -0.09, 0.09), ff = V > 12 ? cl(s.need * 0.98 / Math.max(rud(V), 1e4), -1.3, 1.3) : 0;
    const cmd = cl(ff + 9 * (want - s.psi) - 5.5 * s.r, -1, 1); s.dr += cl(cmd - s.dr, -1.5 * dt, 1.5 * dt);
    let Fy, N;
    if (air) { s.psi += (0 - s.psi) * dt * 0.5; s.r = 0; s.v += (0 - s.v) * dt * 0.6; s.dr += (cl(ff, -1, 1) - s.dr) * dt * 2; Fy = 0; N = 0; }
    else {
      const lf = cl(1 - q * B.S * 0.55 / (m * G), 0.02, 1), vm = s.v + s.r * B.xm, vn = s.v + s.r * B.xn, W = m * G * lf, steer = cl(ff * 0.12 + 6 * (want - s.psi) - 3.5 * s.r, -0.122, 0.122); s.st += cl(steer - s.st, -0.5 * dt, 0.5 * dt); const g = Math.max(V, 1.5), mu = s.ph === 'grass' ? 0.35 : 0.6;
      const Fm = -cl(vm / g * 9, -1, 1) * mu * W * 0.925, fnM = noseMax(V, c.m) / B.xn, Fn = -cl((vn / g - s.st) * 9, -1, 1) * fnM * (s.ph === 'grass' ? 0.5 : 1); s.fn = Fn * B.xn;
      Fy = Fm + Fn - q * B.S * 0.9 * be - s.dr * q * B.K / 31; N = Nt + s.dr * rud(V) + Fn * B.xn + Fm * B.xm - q * B.S * 68 * 0.11 * -be - s.r * q * B.S * 68 * 9 / Math.max(V, 8);
      s.r += N / B.Iz * dt; s.v += (Fy / m - s.r * V) * dt; s.psi += s.r * dt; if (V < 0.4) { s.r = 0; s.v = 0; }
    }
    const CD = air ? 0.075 + 0.02 * s.gear : 0.072, L = air ? m * G : 0, k2 = air ? 0.046 * (m * G / Math.max(q * B.S, 1)) ** 2 : 0, dRud = Math.abs(s.dr) * q * 11, Dr = q * B.S * (CD * (air ? 0.52 : 1) + k2) + dd + dRud, roll = air ? 0 : (brk ? (s.ph === 'grass' ? 0.42 : 0.34) : 0.014) * m * G * cl(1 - q * B.S * 0.5 / (m * G), 0.05, 1);
    if (!air) { s.u = Math.max(0, s.u + ((sum - Dr) - (s.u > 0.05 || sum > roll ? roll : sum)) / m * dt); }
    else { const vt = s.v2 + 10 * KT, g0 = (sum - Dr) / (m * G); s.grad = g0; const ga = cl(s.u < vt && s.t - s.tl < 60 ? 0.72 : 1 + (s.u - vt) * 0.05, 0, 1.4) * g0; s.gam = (s.gam || 0) + cl(ga - (s.gam || 0), -0.05 * dt, 0.035 * dt); s.u += G * (g0 - s.gam) * dt; s.w = s.u * s.gam; s.h = Math.max(0, s.h + s.w * dt); s.th += cl((s.gam + 0.095 - s.th), -0.05 * dt, 0.045 * dt); s.gear = s.h > 30 ? Math.max(0, s.gear - dt / 11) : s.gear; }
    s.x += (s.u * Math.cos(s.psi) - s.v * Math.sin(s.psi)) * dt; s.z += (s.u * Math.sin(s.psi) + s.v * Math.cos(s.psi)) * dt; s.t += dt; if (!air) s.zx = Math.max(s.zx, Math.abs(s.z));
    if (s.ph === 'roll') {
      if (s.n4 > 0.97) ev7(s, 'full'); if (s.u > V1B(c.m) * KT) ev7(s, 'v1');
      if (Math.abs(s.z) > 7 && s.u < V1B(c.m) * KT) { s.ph = 'stop'; ev7(s, 'abort'); }
      if (s.u >= s.vr) { s.th = Math.min(0.16, s.th + 0.045 * dt); ev7(s, 'vr'); if (s.th > 0.115) { s.ph = 'air'; s.tl = s.t; ev7(s, 'lo'); if (c.f2) s.f2t = s.t + 9; } }
    }
    if (s.f2t && s.t > s.f2t) ev7(s, 'f2'); if (air && s.h > 35 * FT) ev7(s, 'h35');
    if (!air && Math.abs(s.z) + B.track > B.half + 0.5 && s.ph !== 'grass') { s.ph = 'grass'; ev7(s, 'off'); } if (!air && s.x > B.L) ev7(s, 'end');
    if (brk && s.u < 0.3) { s.u = 0; ev7(s, 'halt'); s.done = true; }
    return s;
  }
  const KEY7 = ['t', 'x', 'z', 'h', 'u', 'psi', 'th', 'dr', 'st', 'n4', 'n', 'need', 'can', 'gear', 'grad', 'w'], snap7 = s => { const o = {}; for (const k of KEY7) o[k] = s[k] || 0; o.N = s.N ? s.N.slice() : [0, 0, 0, 0]; o.ph = s.ph; return o; };
  function fly747(c) { const s = new747(c), tr = [snap7(s)]; let k = 0, end = 1e9; while (s.t < 95 && !s.done && s.t < end) { step747(s, 0.01); if (++k % 10 === 0) tr.push(snap7(s)); if (s.ph === 'air') end = s.tl + (s.c.f2 ? 40 : 26); } return { tr, ev: s.ev, T: s.t, c: s.c, zx: s.zx, e: q => s.ev.find(x => x.k === q) }; }
  const at = (tr, t) => { let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]); while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; } const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t), o = {}; for (const k in p) o[k] = typeof p[k] === 'number' ? mix(p[k], q[k], u) : Array.isArray(p[k]) ? p[k].map((v, i) => mix(v, q[k][i], u)) : p[k]; return o; };
  // Endsteigflug mit zwei Triebwerken (sauber, Dauerschub), Steigung in %, und die Masse, bei der 1,2 % bleiben
  const grad2 = (m, oat) => 100 * (2 * 218e3 * (1 - 0.0065 * Math.max(0, (oat === undefined ? 15 : oat) - 15)) / (m * 1e3 * G) - 0.098), mass2 = oat => { let a = 150, b = 700; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (grad2(c, oat) > 1.2) a = c; else b = c; } return Math.min(447, a); };
  // Startstrecke mit drei Triebwerken bis 35 ft, mal 1,15
  const FLD = {}, field = m => FLD[m] || (FLD[m] = (() => { const R = fly747({ m }), e = R.e('h35'); return e ? (e.x - 60) * 1.15 : 9e3; })());
  // Mit Vollschub auf vier Triebwerken: zum Vergleich
  const field4 = m => { let v = 0, x = 0; const vr = vrB(m) * KT; while (v < vr) { const q = 0.5 * rho0 * v * v, a = (4 * thrB(v) - q * B.S * 0.072 - 0.014 * m * 1e3 * G) / (m * 1e3); v += a * 0.05; x += v * 0.05; } return (x + 5.2 * vr) * 1.15; };

  /* ---------- A321neo, Start mit Fahrwerk unten ---------- */
  const A = { S: 126, OEW: 50.5, cap: 18.6, T: 132e3, L: 2800 };
  const v2A = m => Math.sqrt(2 * m * 1e3 * G / (rho0 * A.S * 1.52)) / KT, thrA = v => A.T * (1 - 0.0020 * v), DCD = 0.022;
  const cdA = (CL, gear) => 0.040 + 0.040 * CL * CL + DCD * gear;                                   // Startklappen
  const gradA = (m, gear, eng, v) => { const V = v || v2A(m) * KT, q = 0.5 * rho0 * V * V, CL = m * 1e3 * G / (q * A.S); return (thrA(V) * eng - q * A.S * cdA(CL, gear) - (eng < 2 ? q * 1.9 : 0)) / (m * 1e3 * G); };
  // Masse, bei der im zweiten Abschnitt noch 2,4 % bleiben (zwei Triebwerke, eines ausgefallen)
  const massA = gear => { let a = 45, b = 140; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (gradA(c, gear, 1) > 0.024) a = c; else b = c; } return a; };
  function flyA(c) {
    c = Object.assign({ m: 72, down: 1, fail: 1 }, c); const m = c.m * 1e3, V2 = v2A(c.m) * KT, VR = V2 - 5 * KT, V1 = VR - 3 * KT, s = { t: 0, x: 60, u: 0, h: 0, th: 0, gear: 1, e2: 1, gam: 0 }, tr = [], ev = []; let air = false, k = 0, tl = 0; const add = (n, o) => { if (!ev.some(e => e.k === n)) ev.push(Object.assign({ k: n, t: s.t, x: s.x, kt: s.u / KT }, o)); };
    while (s.t < 110 && s.x < 9200) {
      const n = cl(s.t / 4, 0, 1), q = 0.5 * rho0 * s.u * s.u; if (c.fail && s.u > V1) { add('fail'); s.e2 = Math.max(0, s.e2 - 0.02 / 1.5); } const T = thrA(s.u) * n * (1 + s.e2);
      if (!air) { const Dg = q * A.S * (0.062 + DCD) + (1 - s.e2) * q * 1.9; s.u += (T - Dg - 0.015 * m * G * cl(1 - q * A.S * 0.5 / (m * G), 0, 1)) / m * 0.02; if (s.u > VR) { add('vr'); s.th += 0.052 * 0.02; if (s.th > 0.13) { air = true; tl = s.t; add('lo'); } } }
      else { const CL = m * G / (q * A.S), g0 = (T - q * A.S * cdA(CL, s.gear) - (1 - s.e2) * q * 1.9) / (m * G), vt = V2 + (c.fail ? 0 : 10 * KT); s.g0 = g0; const ga = s.u < vt - 0.3 ? g0 * 0.7 : g0 + (s.u - vt) * 0.012; s.gam += cl(ga - s.gam, -0.0010, 0.0010); s.u += G * (g0 - s.gam) * 0.02; s.h += s.u * s.gam * 0.02; s.th += cl(s.gam + 0.12 - s.th, -0.001, 0.001); if (!c.down && s.t > tl + 4) { s.gear = Math.max(0, s.gear - 0.02 / 9); if (!s.gear) add('up'); } if (s.h > 35 * FT) add('h35'); if (s.h > 400 * FT) add('h400'); }
      s.x += s.u * 0.02; s.t += 0.02; if (k++ % 5 === 0) tr.push({ t: s.t, x: s.x, z: 0, h: s.h, u: s.u, th: s.th, psi: 0, gear: c.down ? 1 : s.gear, e2: s.e2, n: n, grad: s.g0 || 0, w: s.u * s.gam, ph: air ? 'air' : 'roll' });
    }
    return { tr, ev, T: s.t, c, e: q => ev.find(x => x.k === q) };
  }
  const hAtX = (R, x) => { const i = R.tr.findIndex(o => o.x >= x); return i < 0 ? R.tr[R.tr.length - 1].h : R.tr[i].h; };

  /* ---------- Reiseflug: Verbrauch je NM, beste Höhe, Höhe nach einem Ausfall ---------- */
  // Zustände: up A321neo normal, down A321neo Fahrwerk unten, b4 747-8 normal, b3 747-8 mit drei Triebwerken
  const AC = {
    up: { n: 'A321neo, gear up', S: 126, cd0: 0.0235, k: 0.037, M: 0.78, cas: 300, max: 390, c: [8.3, 8], T: 132e3, e: 2, OEW: A.OEW, cap: A.cap, wm: 0.0030, tn: 0.64 },
    down: { n: 'A321neo, gear down', S: 126, cd0: 0.0235 + DCD, k: 0.037, M: 0.60, cas: 235, max: 250, c: [8.3, 8], T: 132e3, e: 2, OEW: A.OEW, cap: A.cap, wm: 0.0030, tn: 0.64 },
    b4: { n: '747-8, four engines', S: 554, cd0: 0.0172, k: 0.044, M: 0.85, cas: 320, max: 410, c: [7.4, 8], T: 262e3, e: 4, OEW: B.OEW, cap: 190, wm: 0.0014, tn: 0.86 },
    b3: { n: '747-8, three engines', S: 554, cd0: 0.0172 + 0.0026, k: 0.044, M: 0.80, cas: 310, max: 310, c: [7.4, 8], T: 262e3, e: 3, OEW: B.OEW, cap: 190, wm: 0.0014, tn: 0.86 },
  };
  const casTas = (kt, m) => { const p = Math.pow(1 - 2.25577e-5 * Math.min(m, 11000), 5.2559) * (m > 11000 ? Math.exp(-(m - 11000) / 6341.6) : 1), qc = Math.pow(1 + 0.2 * (kt * KT / 340.294) ** 2, 3.5) - 1, M = Math.sqrt(5 * (Math.pow(qc / p + 1, 2 / 7) - 1)); return M; };
  function cruise(k, m, fl) {
    const a = AC[k], h = fl * 100 * FT, M = Math.min(a.M, casTas(a.cas, h)), v = M * aS(h), q = 0.5 * rho0 * sig(h) * v * v, W = m * 1e3 * G, CL = W / (q * a.S), wave = Math.max(0, M - 0.72) * 0.03, D = q * a.S * (a.cd0 + a.k * CL * CL + wave), Tm = a.e * a.T * Math.pow(sig(h), 0.9) * (1 - 0.42 * M) * 1.08;
    const kgh = D / 1000 * (a.c[0] + a.c[1] * M) * 3.6; return { fl, M, tas: v / KT, cas: Math.min(a.cas, a.cas), D, ok: D < Tm, kgh, nm: kgh / (v / KT) };
  }
  const best = (k, m) => { let b = null; for (let fl = 100; fl <= AC[k].max; fl += 10) { const c = cruise(k, m, fl); if (c.ok && (!b || c.nm < b.nm)) b = c; } return b; };
  // Nettohöhe nach dem Ausfall eines weiteren Triebwerks: bei der Fahrt des kleinsten Widerstands, mit Abzug 1,1 % (zwei) oder 0,5 % (vier Triebwerke)
  function netCeil(k, m) { const a = AC[k], W = m * 1e3 * G, cd0 = a.cd0 + a.wm; let lo = 0, hi = 45000; for (let i = 0; i < 40; i++) { const h = (lo + hi) / 2, z = h * FT, CL = Math.sqrt(cd0 / a.k) * 0.9, v = Math.sqrt(2 * W / (rho0 * sig(z) * a.S * CL)), M = v / aS(z), Dr = W * (cd0 + a.k * CL * CL) / CL + W * (a.e === 2 ? 0.011 : 0.005), T = (a.e - 1) * a.T * a.tn * Math.pow(sig(z), 0.9) * (1 - 0.5 * Math.min(M, 0.85)); if (T > Dr) lo = h; else hi = h; } return Math.round(lo / 100) * 100; }

  /* ---------- Karte: Projektion und Staaten wie in free-route-airspace/ ---------- */
  const RE = 6371, XW = 2400, NW = 1900, P0 = 48 * D, L0 = 12 * D;
  const proj = (lon, lat) => { const f = lat * D, l = lon * D - L0, k = 2 * RE / (1 + Math.sin(P0) * Math.sin(f) + Math.cos(P0) * Math.cos(f) * Math.cos(l)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(P0) * Math.sin(f) - Math.sin(P0) * Math.cos(f) * Math.cos(l))]; };
  const gcNM = (a, b) => { const u = Math.sin((b[1] - a[1]) * D / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(u)) / 1.852; };
  const gcPt = (a, b, u) => { const v = p => [Math.cos(p[1] * D) * Math.cos(p[0] * D), Math.cos(p[1] * D) * Math.sin(p[0] * D), Math.sin(p[1] * D)], p = v(a), q = v(b), w = Math.acos(cl(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1)); if (w < 1e-6) return a.slice(); const s = Math.sin((1 - u) * w) / Math.sin(w), t = Math.sin(u * w) / Math.sin(w), r = p.map((x, i) => x * s + q[i] * t); return [Math.atan2(r[1], r[0]) / D, Math.asin(r[2]) / D]; };
  const ring = (a, nm, n) => [...Array(n || 90)].map((_, i) => { const b = i / (n || 90) * 2 * Math.PI, d = nm * 1.852 / RE, la = Math.asin(Math.sin(a[1] * D) * Math.cos(d) + Math.cos(a[1] * D) * Math.sin(d) * Math.cos(b)); return [a[0] + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(a[1] * D), Math.cos(d) - Math.sin(a[1] * D) * Math.sin(la)) / D, la / D]; });
  const HB = (() => { const s = typeof FERRY_H !== 'undefined' ? FERRY_H : require('./03-hoehen.js'), b = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; })(), HX = 192, HY = 152;
  const cell = (x, n) => { const i = Math.floor((x + XW) / (2 * XW) * HX), j = Math.floor((NW - n) / (2 * NW) * HY); return i < 0 || j < 0 || i >= HX || j >= HY ? 0 : HB[j * HX + i]; }, top = (x, n) => { let v = 0; for (const [a, b] of [[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18]]) v = Math.max(v, cell(x + a, n + b)); return Math.max(0, v - 1) * 25 / FT; }, sea = (x, n) => cell(x, n) === 0;
  const ST = typeof STAAT_A !== 'undefined' ? { STAAT_A, STAAT_R } : require('../../../free-route-airspace/src/js/02-staaten.js');
  const ARC = ST.STAAT_A.map(a => { const p = []; for (let i = 2; i < a.length; i += 2) p.push([a[i], a[i + 1]]); return p; }), RING = {};
  for (const k in ST.STAAT_R) RING[k] = ST.STAAT_R[k].map(r => { const p = []; r.forEach(i => { const a = i < 0 ? ARC[~i].slice().reverse() : ARC[i]; p.push(...a.slice(0, -1)); }); return p; });
  const NAME = { PT: 'Portugal', ES: 'Spain', FR: 'France', GB: 'United Kingdom', IE: 'Ireland', BE: 'Belgium', NL: 'Netherlands', DE: 'Germany', DK: 'Denmark', NO: 'Norway', SE: 'Sweden', FI: 'Finland', EE: 'Estonia', LV: 'Latvia', LT: 'Lithuania', PL: 'Poland', CZ: 'Czechia', SK: 'Slovakia', HU: 'Hungary', RO: 'Romania', BG: 'Bulgaria', MD: 'Moldova', AT: 'Austria', SI: 'Slovenia', HR: 'Croatia', BA: 'Bosnia', RS: 'Serbia', AL: 'Albania', MK: 'North Macedonia', CH: 'Switzerland', IT: 'Italy', GR: 'Greece', CY: 'Cyprus', MT: 'Malta', TR: 'Türkiye', UA: 'Ukraine', MA: 'Morocco' };
  const OUT = ['GB', 'TR', 'UA', 'MD', 'BA', 'RS', 'AL', 'MK', 'MA'], EASA = k => !OUT.includes(k);          // Staaten ausserhalb des EASA-Systems
  const inP = (P, x, n) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > n) !== (b[1] > n) && x < (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const KEYS = Object.keys(RING), BOX = {}; for (const k of KEYS) { const p = RING[k][0]; BOX[k] = [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]; }
  const state = (x, n) => { for (const k of KEYS) { const b = BOX[k]; if (x >= b[0] && x <= b[2] && n >= b[1] && n <= b[3] && inP(RING[k][0], x, n)) return k; } return ''; };

  /* ---------- Plätze und Strecken nach Hause ---------- */
  const AP = {}; `ZRH Zurich 8.55 47.46|CHQ Chania 24.15 35.53|IST Istanbul 28.73 41.26|LIS Lisbon -9.13 38.77|HEL Helsinki 24.96 60.32|FCO Rome 12.25 41.80|VIE Vienna 16.57 48.11|HAJ Hannover 9.69 52.46|ZAG Zagreb 16.07 45.74|LYS Lyon 5.08 45.73|BUD Budapest 19.26 47.44`.split('|').forEach(s => { const q = s.split(' '); AP[q[0]] = { id: q[0], n: q[1], g: [+q[2], +q[3]] }; });
  const RT = {
    CHQ: { n: 'Chania', d: { n: 'Direct', p: ['CHQ', 'ZRH'] }, a: { n: 'Around the Alps', p: ['CHQ', [21.0, 36.3], [18.9, 39.6], [17.6, 41.2], [15.3, 41.4], [14.0, 41.1], [9.6, 43.3], [6.6, 42.9], [4.7, 43.5], 'LYS', [6.2, 47.0], 'ZRH'] } },
    IST: { n: 'Istanbul', d: { n: 'Direct', p: ['IST', 'ZRH'] }, a: { n: 'Along the Danube', p: ['IST', [27.6, 43.5], [25.8, 44.2], [23.4, 44.3], [22.2, 45.2], [21.2, 46.2], 'BUD', 'VIE', [13.0, 48.5], 'ZRH'] } },
    FCO: { n: 'Rome', d: { n: 'Direct', p: ['FCO', 'ZRH'] }, a: { n: 'Around the Alps', p: ['FCO', [9.2, 43.3], [4.7, 43.5], 'LYS', [6.2, 47.0], 'ZRH'] } },
    LIS: { n: 'Lisbon', d: { n: 'Direct', p: ['LIS', 'ZRH'] }, a: { n: 'North of the Pyrenees', p: ['LIS', [-8.9, 42.3], [-8.6, 44.0], [-1.6, 44.4], [1.0, 46.6], 'ZRH'] } },
    HEL: { n: 'Helsinki', d: { n: 'Direct', p: ['HEL', 'ZRH'] }, a: { n: 'Close to land', p: ['HEL', [24.0, 57.5], [20.9, 54.9], [14.5, 53.5], 'ZRH'] } },
  };
  const RCH = {};
  function route(from, k) {
    const id = from + k; if (RCH[id]) return RCH[id]; const G0 = RT[from][k].p.map(p => typeof p === 'string' ? AP[p].g : p), P = []; let d0 = 0;
    for (let i = 1; i < G0.length; i++) { const L = gcNM(G0[i - 1], G0[i]), n = Math.max(2, Math.round(L / 8)); for (let j = i > 1 ? 1 : 0; j <= n; j++) { const g = gcPt(G0[i - 1], G0[i], j / n), q = proj(g[0], g[1]); P.push({ d: d0 + L * j / n, g, q, top: top(q[0], q[1]), sea: sea(q[0], q[1]), k: state(q[0], q[1]) }); } d0 += L; }
    // nächstes Land: Abstand in NM (nur über Wasser), dazu die durchflogenen Staaten in der Reihenfolge
    for (const p of P) { p.off = 0; if (!p.sea) continue; let b = 1e9; for (let r = 25; r <= 500 && b > 1e8; r += 25) for (let a = 0; a < 24; a++) { const w = a / 24 * 2 * Math.PI; if (!sea(p.q[0] + r * Math.cos(w), p.q[1] + r * Math.sin(w))) { b = r / 1.852; break; } } p.off = Math.min(b, 270); }
    const L = []; for (const p of P) if (p.k && !L.includes(p.k) && P.filter(o => o.k === p.k).length > 1) L.push(p.k);
    let sw = 0, sm_ = 0; for (let i = 1; i < P.length; i++) { if (P[i].sea) { sw += P[i].d - P[i - 1].d; sm_ = Math.max(sm_, sw); } else sw = 0; }
    return RCH[id] = { P, nm: d0, states: L, high: Math.max(...P.map(p => p.top)), sea: sm_, off: Math.max(...P.map(p => p.off)), g: G0, from, k };
  }
  const ptAt = (R, d) => { const P = R.P; d = cl(d, 0, R.nm); let i = 1; while (i < P.length - 1 && P[i].d < d) i++; const a = P[i - 1], b = P[i], u = (d - a.d) / Math.max(1e-6, b.d - a.d); return { d, q: [mix(a.q[0], b.q[0], u), mix(a.q[1], b.q[1], u)], dir: Math.atan2(b.q[1] - a.q[1], b.q[0] - a.q[0]), top: Math.max(a.top, b.top), sea: a.sea, off: a.off, k: a.k }; };
  // Flug: Masse so, dass der Treibstoff samt Reserve reicht; Rückgabe je NM, Höhe und Nettohöhe entlang der Strecke
  const CLIMB = 75, DESC = 85, HOME = 1400;
  function trip(k, R, load) {
    const a = AC[k], alt = 120, SCH = (m, fuelT) => { const c = best(k, m); return c; }; let f = a.OEW * 0.15, c, res;
    for (let i = 0; i < 8; i++) { const m = a.OEW + (load || 0) + f * 0.6; c = best(k, m); const t = c.nm * R.nm * 1.04 / 1000; res = c.nm * alt * 0.95 / 1000 + c.kgh * 0.5 / 1000; f = t * 1.05 + res + (a.S > 300 ? 1.0 : 0.2); }
    const m0 = a.OEW + (load || 0) + f, h = R.nm / c.tas + 0.18, bad = [], P = R.P.map(p => { const m = m0 - c.nm * 1.04 * p.d / 1000, net = netCeil(k, m), clr = p.top + (p.top > 5000 ? 2000 : 1000), fl = lvl(R, c.fl, p.d), low = p.d > 30 && p.d < R.nm - 30 && net < clr; if (low) bad.push(p); return { d: p.d, m, net, clr, fl, low }; });
    return { k, fuel: f, trip: c.nm * R.nm * 1.04 / 1000, res, m0, c, h, P, bad: bad.length, over: f > a.cap, badNM: bad.length * R.nm / R.P.length };
  }
  const lvl = (R, fl, d) => { const up = Math.min(CLIMB, R.nm * 0.3), dn = Math.min(DESC, R.nm * 0.3); return Math.min(fl, fl * d / up, 10 + (fl - 10) * (R.nm - d) / dn); };
  // Höhe nach dem Ausfall an der Stelle x0: sinkt über etwa 130 NM auf die Nettohöhe
  const drift = (Tp, R, x0, d) => { const l = lvl(R, Tp.c.fl, d); if (d < x0) return l; const i = Tp.P.findIndex(p => p.d >= d), net = (Tp.P[i < 0 ? Tp.P.length - 1 : i].net) / 100, l0 = lvl(R, Tp.c.fl, x0); return Math.min(l, net >= l0 ? l0 : net + (l0 - net) * Math.exp(-(d - x0) / 45)); };
  // Die Geschichte von Kreta (A310, Juli 2000): geplant nach Hannover, mit Fahrwerk unten nach Wien; 12 NM davor sind die Tanks leer
  RT.X = { n: 'Chania', d: { n: 'Crete to Hannover', p: ['CHQ', 'HAJ'] }, a: { n: 'Crete to Vienna', p: ['CHQ', [17.4, 43.0], 'ZAG', 'VIE'] } };
  const story = () => { const R = route('X', 'd'), V = route('X', 'a'); return { R, V, dry: V.nm - 12, fuel: d => cl(1 - d / (V.nm - 12), 0, 1) }; };
  return { G, KT, FT, NM, cl, mix, sm, B, A, AC, thrB, v2B, vrB, V1B, rud, need, vmcg, odd, new747, step747, snap7, fly747, at, grad2, mass2, field, field4, v2A, gradA, massA, flyA, hAtX, cruise, best, netCeil, XW, NW, proj, gcNM, ring, top, sea, state, RING, NAME, OUT, EASA, AP, RT, route, ptAt, trip, lvl, drift, story, DEF747, dragDead };
})();
if (typeof module !== 'undefined') module.exports = FY;
