// Rechenkern: Atmosphäre, Leistung einer A321neo im Sinkflug (vereinfachte Polare), Sollprofil rückwärts von der Piste aus (wie im FMS),
// Flug Schritt für Schritt, Faustregeln und Fragen. Ohne Browser prüfbar: node sinkflug/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft über Meer, Wege in NM.
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, KT = 0.514444, G0 = 9.80665;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const up100 = f => Math.ceil(f / 100 - 1e-6) * 100;
const F0 = n => Math.round(n).toLocaleString('en-US');

/* ---------- Gelände ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN, s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
function hM(x, z) {   // Meter über Meer
  const u = _cl((x - HG.x0) / HG.d, 0, HG.nx - 1.001), v = _cl((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b;
}
const gFt = (x, z) => hM(x, z) / FTM;

/* ---------- Strecken: Punkte (Namen erfunden), Kurven ausgerundet, alle 0.25 NM ein Punkt ---------- */
const THR = { ...ll(47.4493, 8.5542), ft: 1388 }, RWH = 335, ELEV = 1388;      // Landerichtung 335° rechtweisend
const ahead = (p, h, d) => ({ x: p.x + Math.sin(h * _D) * d * NMK, z: p.z - Math.cos(h * _D) * d * NMK });
const P = { NOVAR: ll(44.80, 8.95), MORTA: ll(45.75, 8.80), WOLHU: ll(46.97, 8.02), SULZO: ahead(THR, RWH + 180, 12), THR: { ...THR }, END: ahead(THR, RWH, 9) };
{ const a = P.MORTA, b = P.WOLHU, u = 40 * NMK / Math.hypot(b.x - a.x, b.z - a.z); P.RIVEK = { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u }; }     // hier beginnt die Abkürzung
for (const k in P) P[k].id = k;
const DR = 0.25;                                                              // NM zwischen den Punkten einer Strecke
function makeRoute(id, fx) {
  const V = fx.map(k => P[k]), Q = [], add = (x, z) => { const l = Q[Q.length - 1]; if (!l || Math.hypot(l.x - x, l.z - z) > 1e-4) Q.push({ x, z }); };
  add(V[0].x, V[0].z);
  for (let i = 1; i < V.length - 1; i++) {                                    // Kurve als Bogen, Radius 5 NM (im Endteil 2.2 NM)
    const a = V[i - 1], b = V[i], c = V[i + 1], l1 = Math.hypot(a.x - b.x, a.z - b.z), l2 = Math.hypot(c.x - b.x, c.z - b.z), u = { x: (a.x - b.x) / l1, z: (a.z - b.z) / l1 }, w = { x: (c.x - b.x) / l2, z: (c.z - b.z) / l2 };
    const ang = Math.acos(_cl(u.x * w.x + u.z * w.z, -1, 1)), turn = Math.PI - ang; if (turn < 0.01) { add(b.x, b.z); continue; }
    const r = (b.id === 'SULZO' ? 2.2 : 5) * NMK, t = r * Math.tan(turn / 2), n = Math.max(3, Math.ceil(r * turn / 0.3)), p0 = { x: b.x + u.x * t, z: b.z + u.z * t }, m = { x: u.x + w.x, z: u.z + w.z }, ml = Math.hypot(m.x, m.z), k = r / Math.sin(ang / 2), o = { x: b.x + m.x / ml * k, z: b.z + m.z / ml * k };
    const a0 = Math.atan2(p0.z - o.z, p0.x - o.x), sg = Math.sign(u.x * -w.z + u.z * w.x) || 1, dir = (() => { const e = { x: b.x + w.x * t, z: b.z + w.z * t }, da = w180((Math.atan2(e.z - o.z, e.x - o.x) - a0) / _D); return da * _D; })();
    for (let q = 0; q <= n; q++) { const s = a0 + dir * q / n; add(o.x + Math.cos(s) * r, o.z + Math.sin(s) * r); }
  }
  add(V[V.length - 1].x, V[V.length - 1].z);
  const cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i].x - Q[i - 1].x, Q[i].z - Q[i - 1].z) / NMK);
  const tot = cum[cum.length - 1], N = Math.floor(tot / DR), X = new Float64Array(N + 1), Z = new Float64Array(N + 1); let j = 0;
  for (let i = 0; i <= N; i++) { const s = i * DR; while (j < Q.length - 2 && cum[j + 1] < s) j++; const f = (s - cum[j]) / (cum[j + 1] - cum[j]); X[i] = Q[j].x + (Q[j + 1].x - Q[j].x) * f; Z[i] = Q[j].z + (Q[j + 1].z - Q[j].z) * f; }
  // Schwelle: Punkt mit kleinstem Abstand; L = Weg vom Anfang bis zur Schwelle
  const near = p => { let b = 0, m = 1e9; for (let i = 0; i <= N; i++) { const d = Math.hypot(X[i] - p.x, Z[i] - p.z); if (d < m) { m = d; b = i; } } return b * DR; };
  const hdg = i => { const a = Math.max(0, i - 1), b = Math.min(N, i + 1); return w360(Math.atan2(X[b] - X[a], Z[a] - Z[b]) / _D); };
  const R = { id, fx, X, Z, N, L: near(P.THR), len: N * DR, fs: {} };
  R.at = s => { const f = _cl(s / DR, 0, N - 1e-6), i = Math.floor(f), u = f - i, h = hdg(i), h2 = hdg(i + 1); return { x: X[i] + (X[i + 1] - X[i]) * u, z: Z[i] + (Z[i + 1] - Z[i]) * u, hdg: w360(h + w180(h2 - h) * u), turn: w180(hdg(i + 4 > N ? N : i + 4) - hdg(Math.max(0, i - 4))) / 2 }; };
  for (const k of fx) R.fs[k] = near(P[k]);
  // Mindesthöhe je 10 NM: höchster Punkt bis 5 NM neben der Strecke, + 1,000 ft, über 5,000 ft Gelände + 2,000 ft, auf 100 ft aufgerundet; Endteil frei
  R.min = []; for (let d0 = 0; d0 < R.L; d0 += 10) { let m = 0; for (let s = d0; s <= Math.min(R.L, d0 + 10); s += 0.5) { const p = R.at(s), h = (p.hdg + 90) * _D; for (let q = -5; q <= 5; q += 0.2) m = Math.max(m, gFt(p.x + Math.sin(h) * q * NMK, p.z - Math.cos(h) * q * NMK)); } R.min.push({ a: d0, b: Math.min(R.L, d0 + 10), top: m, alt: up100(m + (m > 5000 ? 2000 : 1000)) }); }
  R.minAt = s => { if (s > R.L - 16) return 0; const c = R.min[_cl(Math.floor(s / 10), 0, R.min.length - 1)]; return c.alt; };
  return R;
}
const RT = { std: makeRoute('std', ['NOVAR', 'MORTA', 'RIVEK', 'WOLHU', 'SULZO', 'THR', 'END']), dir: makeRoute('dir', ['NOVAR', 'MORTA', 'RIVEK', 'SULZO', 'THR', 'END']) };
const CUT = RT.dir.fs.RIVEK, SAVED = Math.round(RT.std.L - RT.dir.L);         // die Abkürzung beginnt bei RIVEK

/* ---------- Atmosphäre und Geschwindigkeiten (ISA, kompressibel) ---------- */
const isa = ft => { const h = ft * FTM, T = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? 101325 * Math.pow(T / 288.15, 5.25588) : 22632.06 * Math.exp(-G0 * (h - 11000) / (287.053 * 216.65)); return { T, p, rho: p / (287.053 * T), a: Math.sqrt(1.4 * 287.053 * T) }; };
const casM = (cas, ft) => { const qc = 101325 * (Math.pow(1 + 0.2 * Math.pow(cas * KT / 340.294, 2), 3.5) - 1), p = isa(ft).p; return Math.sqrt(5 * (Math.pow(qc / p + 1, 1 / 3.5) - 1)); };
const mCas = (m, ft) => { const p = isa(ft).p, qc = p * (Math.pow(1 + 0.2 * m * m, 3.5) - 1); return 340.294 / KT * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 1 / 3.5) - 1)); };
const casTas = (cas, ft) => casM(cas, ft) * isa(ft).a / KT, tasCas = (tas, ft) => mCas(tas * KT / isa(ft).a, ft);
function crossover(cas, m) { let a = 5000, b = 45000; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (casM(cas, c) < m) a = c; else b = c; } return a; }

/* ---------- Flugzeug: Lehrwerte, auf die Grössenordnung einer A321neo abgestimmt ---------- */
const AC = { S: 122.4, cd0: 0.0225, k: 0.043, m: 70, mach: 0.78, sb: 0.016, gear: 0.018, idle: 5.5, idleAI: 9.5 };
const CONFS = [{ d: 0, v: 210 }, { d: 0.010, v: 190 }, { d: 0.022, v: 170 }, { d: 0.034, v: 155 }, { d: 0, v: 0 }, { d: 0.05, v: 0 }];   // Stufen 0, 1, 2, 3, –, FULL
const vapp = m => Math.round(138 * Math.sqrt(m / 70));
const windAt = (w, ft) => w * (0.2 + 0.8 * _cl(ft / 35000, 0, 1.1));          // Wind nimmt mit der Höhe zu; w = Rückenwind in FL350
function dragN(tas, ft, o) { const A = isa(ft), q = 0.5 * A.rho * Math.pow(tas * KT, 2), L = o.m * 1000 * G0, cl = L / (q * AC.S); return q * AC.S * (AC.cd0 + AC.k * cl * cl + CONFS[o.conf || 0].d + (o.gear ? AC.gear : 0) + (o.sb || 0) * AC.sb); }
const idleN = (ft, ai) => (ai ? AC.idleAI : AC.idle) * 1000 * (1 - 0.35 * _cl(ft / 40000, 0, 1));
// Winkel des Gleitens im Leerlauf bei gehaltener CAS oder Mach (Beschleunigung durch die Höhe eingerechnet), in Grad durch die Luft
function idleAng(cas, ft, o) {
  const xo = o.mach ? crossover(cas, o.mach) : 1e9, tas = f => f > xo ? o.mach * isa(f).a / KT : casTas(cas, f), v = tas(ft) * KT, dv = (tas(ft + 200) - tas(ft - 200)) * KT / (400 * FTM);
  return Math.asin(_cl((dragN(tas(ft), ft, o) - idleN(ft, o.ai)) / (o.m * 1000 * G0) / (1 + v / G0 * dv), 0, 0.2)) / _D;
}

/* ---------- Sollprofil rückwärts von der Schwelle: Gleitweg 3°, waagrecht bremsen, 250 kt, bremsen in 10,000 ft, CAS, Mach ---------- */
const GP = 3, TCH = 50, GPI = 4000, SLOW = 10000;
const gpFt = d => ELEV + TCH + d * NMK * 1000 / FTM * Math.tan(GP * _D);       // Höhe des Gleitwegs d NM vor der Schwelle
const DGP = (GPI - ELEV - TCH) / (NMK * 1000 / FTM * Math.tan(GP * _D));       // hier trifft der Gleitweg 4,000 ft
const VGP = 190;
function levelDecel(v0, v1, ft, o, w) {                                        // NM, um waagrecht im Leerlauf von v0 auf v1 (CAS) zu bremsen
  let d = 0; for (let v = v0; v > v1; v -= 1) { const conf = v < 212 ? 1 : 0, t = casTas(v, ft), a = (dragN(t, ft, { ...o, conf }) - idleN(ft, o.ai)) / (o.m * 1000), dt = (casTas(v, ft) - casTas(v - 1, ft)) * KT / a; d += (t + windAt(w, ft)) * dt / 3600; } return d;
}
const profMemo = {};
function profile(o) {   // o: { fl, cas, m, w (geplanter Rückenwind), ai } → Höhe und CAS über dem Weg bis zur Schwelle
  const key = [o.fl, o.cas, o.m, o.w, o.ai ? 1 : 0].join(); if (profMemo[key]) return profMemo[key];
  const D = [0], H = [gpFt(0)], C = [vapp(o.m)], W = o.w || 0, a = { m: o.m, ai: o.ai, mach: AC.mach }, put = (d, h, c) => { D.push(d); H.push(h); C.push(c); }; let d, h;
  for (d = 0.25; d < DGP; d += 0.25) put(d, gpFt(d), d < 4 ? vapp(o.m) : d < 5.5 ? 160 : d < 7 ? 175 : VGP); put(DGP, GPI, VGP); d = DGP; h = GPI;
  const v2 = Math.min(250, o.cas), L1 = levelDecel(v2, VGP, GPI, a, W) + 1; for (let i = 1; i <= 10; i++) put(d + L1 * i / 10, GPI, VGP + (v2 - VGP) * i / 10); d += L1; const dLow = d;
  const idle = (cas, h1) => { while (h < h1 - 0.01) { const hs = Math.min(100, h1 - h), hm = h + hs / 2, xo = crossover(cas, AC.mach), t = hm > xo ? AC.mach * isa(hm).a / KT : casTas(cas, hm), g = idleAng(cas, hm, a) * _D; d += hs * FTM / Math.tan(g) / 1000 / NMK * (t * Math.cos(g) + windAt(W, hm)) / (t * Math.cos(g)); h += hs; put(d, h, h > xo ? mCas(AC.mach, h) : cas); } };
  const top = o.fl * 100; let dS = 0, L2 = 0; idle(v2, Math.min(top, SLOW));
  if (top > SLOW) { dS = d; if (o.cas > 250) { L2 = levelDecel(o.cas, 250, SLOW, a, W); for (let i = 1; i <= 8; i++) put(d + L2 * i / 8, SLOW, 250 + (o.cas - 250) * i / 8); d += L2; } idle(o.cas, top); }
  const R = { D, H, C, tod: d, top, dLow, L1, L2, dS, xo: crossover(o.cas, AC.mach), o };
  const find = q => { let a0 = 0, b = D.length - 1; if (q >= D[b]) return [b, 0]; while (b - a0 > 1) { const c = (a0 + b) >> 1; if (D[c] <= q) a0 = c; else b = c; } return [a0, (q - D[a0]) / (D[a0 + 1] - D[a0] || 1)]; };
  R.h = q => { if (q <= 0) return ELEV; const [i, u] = find(q); return u ? H[i] + (H[i + 1] - H[i]) * u : H[i]; };
  R.c = q => { const [i, u] = find(Math.max(0, q)); return u ? C[i] + (C[i + 1] - C[i]) * u : C[i]; };
  return profMemo[key] = R;
}

/* ---------- Flug Schritt für Schritt ----------
   st: Zustand; c: Befehle { m: 'lvl' | 'idle' | 'vs' | 'path', vs, cas, sb, gear }. Unter GPI fliegt das Flugzeug den Gleitweg selbst an. */
function newState(o) { const h = o.fl * 100, cas = Math.min(o.cas, mCas(AC.mach, h)); return { t: 0, s: o.s0 || 0, h, cas, tas: casTas(cas, h), gs: 0, vs: 0, conf: 0, gear: 0, sb: 0, thr: 0, ph: 'crz', ang: 0, go: 0, gate: null, low: 0, drag: 0 }; }
function step(st, c, o, pr, dt) {
  const rt = RT[o.rt], d = rt.L - st.s, w = windAt(o.tw || 0, st.h), m = o.m * 1000, A = isa(st.h), ap = d < DGP + 3.5 && st.h < GPI + 1500 || st.ph === 'gp';
  let cas = c.cas, mode = c.m;
  if (st.h > pr.xo && cas > 250) cas = Math.min(cas, mCas(AC.mach, st.h)); if (st.h <= SLOW + 60) cas = Math.min(cas, 250);
  // zu schnell für unter 10,000 ft: zuerst waagrecht bremsen
  if (st.ph !== 'gp' && mode !== 'lvl' && st.h < SLOW + 40 && st.h > SLOW - 400 && st.cas > 256) { mode = 'lvl'; st.brk = 1; } else st.brk = 0;
  if (ap || d < pr.dLow + 0.2 && st.h < GPI + 4000) { cas = Math.min(cas, d < 4.2 ? vapp(o.m) : d < 5.6 ? 160 : d < 7.2 ? 175 : d < DGP + 0.6 ? VGP : Math.max(VGP, Math.min(250, pr.c(d)))); }
  const conf = st.cas < 165 && d < 5 ? 5 : st.cas < 185 && d < 7 ? 3 : st.cas < 200 && d < 9.5 ? 2 : st.cas < 222 && d < 16 ? 1 : 0; st.conf = Math.max(st.go ? 1 : st.conf, conf);
  st.gear = c.gear || d < 7 && st.h < GPI + 500 && !st.go ? 1 : 0; if (st.go) st.gear = 0;
  const ph = st.ph; let vs = 0, thrMin = idleN(st.h, o.ai), D = dragN(st.tas, st.h, { m: o.m, conf: st.conf, gear: st.gear, sb: c.sb ? 1 : 0 }); st.sb = c.sb ? 1 : 0;
  const v = st.tas * KT, gp = gpFt(d);
  // Gleitweg erfassen: von unten (waagrecht) oder von oben
  if (!st.go && ph !== 'gp' && d < DGP + 3 && d > 0.5 && st.h <= gp + 60 && (st.h >= gp - 40 || d < DGP - 0.5)) st.ph = 'gp';
  if (st.go) { st.ph = 'ga'; vs = st.h < GPI ? 2000 : 0; cas = 180; }
  else if (st.ph === 'gp') { const g = (st.gs || st.tas) * 101.27 * Math.tan(GP * _D); vs = d > 0 ? -g + _cl((gp - st.h) * 6, -500, Math.min(500, g)) : 0; }
  else if (d < DGP && st.h > gp + 60) { vs = -_cl(500 + (st.h - gp) * 3, 1000, 2300); st.ph = 'above'; }       // über dem Gleitweg: hinterher
  else if (mode === 'lvl' || st.h <= GPI + 1 && d > DGP - 0.5) { vs = st.h < GPI ? (GPI - st.h) * 4 : 0; st.ph = st.h > pr.top - 60 ? 'crz' : 'lvl'; }
  else if (mode === 'vs') { vs = -c.vs; st.ph = 'vs'; }
  else {
    // Leerlauf: der Nickwinkel hält das Tempo; mode 'path' folgt dem Soll und lässt das Tempo bis 20 kt darüber treiben
    const vt = casTas(cas, st.h + _cl(st.vs, -4000, 0) / 60 * 4), sinI = (a => _cl((D - thrMin) / (m * G0) + a / G0, 0, 0.13))(_cl((st.tas - vt) * KT * -0.06 * -1, -0.35, 0.35) * -1);
    const vI = -v * sinI / FTM * 60; st.ph = 'idle'; vs = vI;
    if (mode === 'path') {
      const ht = pr.h(d), gsm = (st.tas + w) * KT, slope = (pr.h(d) - pr.h(d - 0.3)) * FTM / (0.3 * NMK * 1000), want = d > pr.tod ? 0 : -(slope * gsm) / FTM * 60 + _cl((ht - st.h) * 4, -900, 900);
      if (d > pr.tod) { st.ph = 'crz'; vs = 0; } else { const fast = st.cas > cas + 19 && st.h > SLOW + 100 || st.h < SLOW && st.cas > 254; vs = fast ? Math.max(want, vI) : want; vs = _cl(vs, -4500, 0); st.ph = 'path'; }
    }
    if (st.h + vs / 60 * dt < GPI) vs = (GPI - st.h) / dt * 60;
  }
  const lag = _cl(dt / 3, 0, 1); st.vs += (vs - st.vs) * (Math.abs(vs) < 1 && Math.abs(st.h - GPI) < 40 || st.ph === 'gp' ? Math.min(1, dt) : lag);
  const sin = st.vs * FTM / 60 / v, vt = casTas(cas, st.h), need = D + m * G0 * sin + m * _cl((vt - st.tas) * KT * 0.12, -1, 0.35), T = _cl(need, thrMin, 190000 * Math.pow(A.rho / 1.225, 0.7));
  st.thr = T > thrMin * 1.02 + 1500 ? T : thrMin; st.idle = st.thr === thrMin; st.drag = D;
  st.tas = Math.max(100, st.tas + (T - D - m * G0 * sin) / m * dt / KT); st.h += st.vs / 60 * dt; st.gs = Math.max(60, Math.sqrt(Math.max(0, st.tas * st.tas - Math.pow(st.vs / 101.27, 2))) + w); st.s += st.gs * dt / 3600; st.t += dt;
  st.cas = tasCas(st.tas, st.h); st.ang = Math.atan2(st.vs, st.gs * 101.27) / _D;
  // Tor in 1,000 ft über der Piste: stabil?
  const d2 = rt.L - st.s; if (!st.gate && !st.go && (st.h < ELEV + 1000 && d2 < 6 || d2 < 1.9)) { const dh = st.h - gpFt(d2), dv = st.cas - vapp(o.m); st.gate = { dh, dv, cas: st.cas, conf: st.conf, d: d2, ok: Math.abs(dh) < 130 && dv < 13 && dv > -8 && st.conf === 5 }; if (!st.gate.ok) st.go = 1; }
  if (st.h <= ELEV + 8 && d2 < 0.4) { st.ph = 'ldg'; st.done = 1; } if (st.go && d2 < -6) st.done = 1; if (d2 < -0.6 && !st.go) st.done = 1;
  return st;
}
// Strategie der vorbereiteten Flüge: Befehle aus Lage und Wahl
function policy(st, o, pr) {
  const rt = RT[o.rt], cut = o.cut && st.s < CUT, d = (cut ? RT.std.L : rt.L) - st.s, dh = st.h - pr.h(d), c = { m: 'lvl', vs: 1000, cas: o.cas, sb: 0, gear: 0 };
  if (d > o.tod || st.ph === 'gp') { if ((o.high === 'sb' || o.high === 'both') && d < DGP + 3 && d > 4 && st.cas > pr.c(d) + 12) c.sb = 1; return c; }
  c.m = 'path'; const hi = dh > 350 || st.hi && dh > 60, lo = dh < -250 || st.lo && dh < -40 || d > pr.tod + 0.3; st.hi = hi; st.lo = lo;
  if (lo) { c.m = o.low === 'idle' ? 'idle' : 'vs'; c.vs = o.vs || 1000; if (o.low === 'lvl') c.m = 'idle'; }
  if (hi) { c.m = 'idle'; if (o.high === 'sb') c.sb = 1; if (o.high === 'fast') c.cas = 335; if (o.high === 'gear' && st.cas < 280 && st.h < 20000) { c.gear = 1; } if (o.high === 'both') { c.sb = 1; c.cas = 335; } }
  if (o.free) { c.m = 'idle'; c.sb = 0; }
  return c;
}
const KEEP = ['t', 's', 'h', 'cas', 'tas', 'gs', 'vs', 'thr', 'sb', 'gear', 'conf', 'ang'];
function newSeries(o, pr) { return { o, pr, n: 0, A: Object.fromEntries(KEEP.map(k => [k, []])), PH: [], IDLE: [], D: [], DH: [], gate: null, go: false }; }
function push(R, st, o, pr) { for (const k of KEEP) R.A[k].push(st[k]); const cut = o.cut && st.s < CUT, d = (cut ? RT.std.L : RT[o.rt].L) - st.s; R.PH.push(st.brk ? 'brk' : st.ph); R.IDLE.push(st.idle ? 1 : 0); R.D.push(d); R.DH.push(st.h - (d > pr.tod ? pr.top : pr.h(d))); R.n++; R.gate = st.gate; R.go = !!st.go; }
// o: { kind:'idle', fl, cas, m, w (geplant), tw (tatsächlich), tod: 'auto' | NM, high: 'none'|'sb'|'fast', low: 'vs'|'lvl', ai, rt, cut }
const flMemo = {}, FLK = ['fl', 'cas', 'm', 'w', 'tw', 'tod', 'high', 'low', 'vs', 'ai', 'rt', 'cut', 'free', 's0'];
function fly(o) {
  o = { fl: 350, cas: 300, m: 70, w: 0, tw: 0, tod: 'auto', high: 'none', low: 'vs', vs: 1000, ai: 0, rt: 'std', cut: 0, free: 0, s0: 0, ...o }; const key = FLK.map(k => o[k]).join('|'); if (flMemo[key]) return flMemo[key];
  if (o.cut) o.rt = 'dir'; const pr = profile(o); o.tod = o.tod === 'auto' ? pr.tod : o.tod; const st = newState(o), R = newSeries(o, pr); st.gs = st.tas + windAt(o.tw, st.h); push(R, st, o, pr);
  while (!st.done && R.n < 5000) { step(st, policy(st, o, pr), o, pr, 1); push(R, st, o, pr); }
  return flMemo[key] = R;
}
// Einfache Flüge für die Faustregeln. kind 'geo': fester Winkel bis zu einem Punkt; kind 'vs': feste Sinkrate ab TOD, danach waagrecht
function flyGeo(o) {
  o = { rt: 'std', fl: 350, alt: 3000, at: 8, ang: 3, gs: 420, ...o }; const top = o.fl * 100, tod = o.at + (top - o.alt) * FTM / Math.tan(o.ang * _D) / 1000 / NMK, vs = o.gs * 101.27 * Math.tan(o.ang * _D), pr = { tod, top, h: d => d >= tod ? top : d <= o.at ? o.alt : o.alt + (d - o.at) * NMK * 1000 / FTM * Math.tan(o.ang * _D) };
  return kinFly(o, pr, tod, pr.h, vs);
}
function flyVs(o) {   // tod: Beginn (NM bis zur Schwelle), at: Punkt, alt: verlangte Höhe dort, end: Höhe, in der abgefangen wird
  o = { rt: 'std', fl: 270, alt: 10000, at: 40, tod: 80, vs: 2000, gs: 300, ...o }; const top = o.fl * 100, k = o.vs * 60 / o.gs, end = o.end === undefined ? o.alt : o.end, pr = { tod: o.at + (top - o.alt) / k, top }; pr.h = d => d >= pr.tod ? top : d <= o.at ? o.alt : o.alt + (d - o.at) * k;
  return kinFly(o, pr, o.tod, d => d >= o.tod ? top : Math.max(end, top - (o.tod - d) * k), o.vs);
}
function kinFly(o, pr, tod, hf, vs) {
  const R = newSeries(o, pr), L = RT[o.rt].L, stop = Math.max(1, o.at - (o.past === undefined ? 0 : o.past)); let s = 0, t = 0; R.vs = vs; R.o.tod = tod;
  while (R.n < 6000) { const d = L - s, h = hf(d), dn = h < o.fl * 100 - 1 && h > hf(d - 0.05) + 1e-6; push(R, { t, s, h, cas: tasCas(o.gs, h), tas: o.gs, gs: o.gs, vs: dn ? -vs : 0, thr: 0, sb: 0, gear: 0, conf: 0, ang: dn ? -Math.atan2(vs, o.gs * 101.27) / _D : 0, ph: dn ? 'idle' : d > tod ? 'crz' : 'lvl', idle: 1 }, { rt: o.rt }, pr); if (d <= stop) break; s += o.gs / 3600; t += 1; }
  return R;
}
// Kennzahlen eines Flugs
function report(R) { const A = R.A; let lvl = 0, sb = 0, i0 = 0, fuel = 0, mx = 0, mn = 0; while (i0 < R.n - 1 && R.D[i0] > R.o.tod) i0++; for (let i = 0; i < R.n; i++) fuel += R.IDLE[i] ? 0.17 : Math.max(0.17, A.thr[i] / 1000 * 0.0165);
  for (let i = i0; i < R.n; i++) { if (R.D[i] > DGP + 1 && !R.IDLE[i]) lvl++; if (A.sb[i]) sb++; if (R.D[i] > DGP) { mx = Math.max(mx, R.DH[i]); mn = Math.min(mn, R.DH[i]); } } return { fuel, thr: lvl, sb, mx, mn, time: A.t[R.n - 1] - A.t[i0], low: lowAt(R) >= 0, ok: !R.go }; }
function lowAt(R) { const rt = RT[R.o.rt]; for (let i = 0; i < R.n; i++) { const m = rt.minAt(R.A.s[i]); if (m && R.A.h[i] < m - 1) return i; } return -1; }

/* ---------- Faustregeln ---------- */
const FTNM3 = NMK * 1000 / FTM * Math.tan(3 * _D);                              // 318 ft je NM
const rule3 = ft => ft / 1000 * 3, ruleRod = gs => gs * 5, ftNm = a => NMK * 1000 / FTM * Math.tan(a * _D), rodOf = (gs, a) => gs * 101.27 * Math.tan(a * _D);
// Plan nach Faustregel: 3 × Höhe, 1 NM je 10 kt abbauen, 10 % je 40 kt Wind
function plan(o) { const lose = Math.max(0, o.fl * 100 - o.alt), a = rule3(lose), b = Math.max(0, o.dv || 0) / 10, w = a * (o.w || 0) / 400; return { lose, a, b, w, sum: a + b + w }; }
// Punkt kreuzen: nötige Sinkrate, Gradient und Winkel
function cross(o) { const lose = o.from - o.to, t = o.dist / o.gs * 60, vs = lose / t, g = lose / o.dist; return { lose, t, vs, g, ang: Math.atan(g / (NMK * 1000 / FTM)) / _D, pct: g / (NMK * 1000 / FTM) * 100 }; }

/* ---------- Fragen (richtige Antwort immer an erster Stelle, wird gemischt) ---------- */
const QBANK = [
  ['tod', 'What is the top of descent?', ['The point where the aircraft leaves cruise level', 'The point where the glide path is intercepted', 'The highest level the aircraft can reach', 'The point where the speed falls below 250 kt'], 'At the top of descent (TOD) the cruise ends and the descent begins.'],
  ['tod', 'A 3° path loses about how much height per nautical mile?', ['About 300 ft', 'About 100 ft', 'About 500 ft', 'About 1,000 ft'], '6,076 ft × tan 3° = 318 ft. For mental arithmetic 300 ft is close enough.'],
  ['tod', 'In which direction does a flight management system work out the descent profile?', ['Backwards, from the runway up to cruise level', 'Forwards, from cruise level down', 'From the middle in both directions', 'It uses the climb profile mirrored'], 'It starts where the end is known, stabilised at 1,000 ft, and works back up to cruise level. Where the line meets the level lies the TOD.'],
  ['tod', 'You must slow from 300 kt to 250 kt in level flight at idle. About how far does it take?', ['5 NM', '1 NM', '15 NM', '25 NM'], 'Rule of thumb: 1 NM for each 10 kt.'],
  ['tod', 'Why does the calculated TOD lie a little further out than 3 × the height?', ['Distance is needed to slow down', 'The altimeter lags', 'The Earth is curved', 'The cabin must climb first'], 'Below 10,000 ft and before the approach you fly nearly level to lose speed. That costs miles without losing height.'],
  ['rod', 'The groundspeed on a 3° path falls from 300 kt to 200 kt. What happens to the rate of descent?', ['It falls from about 1,500 to 1,000 ft/min', 'It stays the same', 'It rises from about 1,000 to 1,500 ft/min', 'It falls from about 3,000 to 2,000 ft/min'], 'Rate = 5 × groundspeed. Slower over the ground means a smaller rate for the same angle.'],
  ['rod', 'Two aircraft fly the same 3° glide path. One has a tailwind, the other a headwind, both at the same TAS. Who needs the higher rate of descent?', ['The one with the tailwind', 'The one with the headwind', 'Both need the same', 'Only the heavier one'], 'With a tailwind the groundspeed is higher, so the same miles pass in less time.'],
  ['rod', 'A gradient of 5.2 % corresponds to an angle of about…', ['3°', '5.2°', '1.5°', '6°'], 'tan 3° = 0.052. A gradient in per cent is not the angle in degrees.'],
  ['wind', 'An idle descent, planned in still air. You find a tailwind. Where should the descent begin?', ['Earlier, further from the runway', 'Later, closer to the runway', 'At the same place', 'At the same time as planned, but slower'], 'The tailwind carries you further while you lose the same height, so the path over the ground is flatter.'],
  ['wind', 'The same rate of descent and the same TAS, but now a headwind. The path over the ground is…', ['steeper', 'flatter', 'unchanged', 'curved upwards'], 'You cover fewer miles over the ground for each thousand feet.'],
  ['wind', 'You planned with a tailwind of 40 kt, but there is none. During an idle descent you will be…', ['below the planned path', 'above the planned path', 'exactly on the path', 'too fast on the path'], 'Without the push you cover less ground, so at each point you are lower than planned. You need some thrust.'],
  ['idle', 'An aircraft descends at constant Mach. What happens to the CAS?', ['It increases', 'It decreases', 'It stays constant', 'It increases and then decreases'], 'The pressure rises on the way down, so the same Mach gives more and more CAS. At the crossover altitude the crew changes to constant CAS.'],
  ['idle', 'An aircraft descends at constant CAS below the crossover altitude. What happens to TAS and Mach?', ['Both decrease', 'Both increase', 'TAS increases, Mach decreases', 'TAS decreases, Mach increases'], 'The air gets denser: the same CAS means less TAS, and the Mach number falls as well.'],
  ['idle', 'Two identical aircraft descend at idle with the same Mach and CAS. The heavier one needs…', ['more distance for the descent', 'less distance for the descent', 'the same distance', 'a higher rate of descent'], 'At these speeds the heavier aircraft flies nearer to its best lift-to-drag ratio, so it glides flatter. The lightest aircraft has the shortest descent.'],
  ['idle', 'A lower descent speed (nearer to the best glide speed) makes the idle descent…', ['longer and flatter', 'shorter and steeper', 'unchanged', 'impossible without thrust'], 'Less drag at the lower speed: a better lift-to-drag ratio, a flatter path and an earlier TOD.'],
  ['idle', 'Engine anti-ice is switched on during an idle descent. The usual effect is…', ['a higher idle thrust and a flatter path', 'a lower idle thrust and a steeper path', 'no effect on the path', 'a higher rate of descent'], 'The engines need a higher idle to supply the bleed air. More thrust, flatter path.'],
  ['path', 'You are high on the profile. Which action increases the drag without a change in speed?', ['Extending the speedbrakes', 'Selecting a lower Mach number', 'Switching on engine anti-ice', 'Reducing the rate of descent'], 'Speedbrakes add drag at the same speed and steepen the path.'],
  ['path', 'ATC lets you descend 30 NM before your TOD. What is a good technique?', ['A gentle descent, about 1,000 ft/min, until you meet the profile', 'An idle descent at high speed', 'Speedbrakes and gear', 'Descend at idle and fly level at 4,000 ft'], 'Stay high as long as possible. Flying level low down costs a lot of fuel.'],
  ['path', 'ATC gives you a short cut of 20 NM in the middle of the descent. You are now…', ['too high for the remaining distance', 'too low for the remaining distance', 'still on the profile', 'too slow'], 'Your height stays the same, but the miles to go become fewer. 20 NM are worth about 6,000 ft.'],
  ['path', '«Cross KEMBO at or below FL150.» Which crossing satisfies the clearance?', ['FL140', 'FL160', 'FL155', 'Only exactly FL150'], 'At or below: FL150 or anything lower.'],
  ['path', 'Why is the glide path normally intercepted from below?', ['To avoid a false glide path, which lies above the true one', 'Because the localizer works only there', 'To save time', 'Because the marker is higher'], 'False glide paths lie above the real one, at steeper angles. If you come from below, you meet the real one first.'],
  ['path', 'In cloud the aircraft is not stabilised at 1,000 ft above the aerodrome. What is usual?', ['Go around', 'Extend the speedbrakes to the ground', 'Continue and decide at 100 ft', 'Dive to the glide path'], 'Common operator limits are 1,000 ft in IMC and 500 ft in VMC. Not stable means a go-around.'],
];
const QT0 = ['tod', 'rod', 'wind', 'idle', 'path', 'calc'];
function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function calcQ(R) {   // gerechnete Fragen; sc = Werte für das Bild
  const k = Math.floor(R() * 7), pick = a => a[Math.floor(R() * a.length)], mk = (q, ok, alt, u, why, sc) => { const a = [ok]; for (const x of alt) { const y = Math.round(x); if (y > 0 && !a.some(z => Math.abs(z - y) < Math.max(1, ok * 0.06)) && a.length < 4) a.push(y); } for (let i = 2; a.length < 4; i++) { const y = Math.round(ok * (1 + i * 0.35)); if (!a.includes(y)) a.push(y); } return { q, a: a.map(x => F0(x) + u), why, sc }; };
  if (k === 0) { const fl = pick([250, 270, 290, 310, 330, 350, 370, 390]), al = pick([1000, 2000, 3000, 4000]), n = Math.round((fl * 100 - al) / 1000 * 3); return mk(`You cruise at FL${fl} and must be at ${F0(al)} ft. With 3 NM per 1,000 ft, how far before that point do you start down (ISA, no wind)?`, n, [n / 3, n * 2 / 3, n * 1.33], ' NM', `${F0(fl * 100 - al)} ft to lose ÷ 1,000 × 3 = ${n} NM.`, { mode: 'geo', fl, alt: al, at: 10, ang: 3.14, gs: 420 }); }
  if (k === 1) { const gs = pick([120, 140, 160, 180, 220, 260, 300, 360, 420]), n = gs * 5; return mk(`Groundspeed ${gs} kt on a 3° path. Which rate of descent do you need (rule of thumb)?`, n, [gs * 3, gs * 10, gs * 7], ' ft/min', `5 × ${gs} = ${F0(n)} ft/min. Exact: ${F0(rodOf(gs, 3))} ft/min.`, { mode: 'geo', fl: 350, alt: 3000, at: 10, ang: 3, gs }); }
  if (k === 2) { const vs = pick([1000, 1500, 2000, 2500]), gs = pick([240, 300, 360, 420]), dh = pick([10, 12, 15, 18, 20]) * 1000, to = 10000, n = Math.round(dh / vs * gs / 60); return mk(`You descend from FL${(to + dh) / 100} to FL100 at ${F0(vs)} ft/min with a groundspeed of ${gs} kt. How much distance do you need?`, n, [n / 2, n * 1.5, dh / 1000 * 3 === n ? n * 2 : dh / 1000 * 3], ' NM', `${F0(dh)} ÷ ${F0(vs)} = ${+(dh / vs).toFixed(1)} min. At ${gs / 60} NM per minute this is ${n} NM.`, { mode: 'vs', fl: (to + dh) / 100, alt: to, vs, gs, at: 30, tod: 30 + dh / vs * gs / 60 }); }
  if (k === 3) { const d = pick([20, 24, 30, 36, 40]), gs = pick([240, 300, 360, 420]), vs = pick([1500, 1800, 2000, 2400, 2500]), dh = Math.round(vs * d / gs * 60 / 100) * 100, n = Math.round(dh / (d / gs * 60)); return mk(`You have to lose ${F0(dh)} ft within ${d} NM. Groundspeed ${gs} kt. Which rate of descent do you need?`, n, [n / 2, n * 1.5, n * 0.7], ' ft/min', `${d} NM at ${gs} kt take ${+(d / gs * 60).toFixed(1)} min. ${F0(dh)} ÷ ${+(d / gs * 60).toFixed(1)} = ${F0(n)} ft/min.`, { mode: 'vs', fl: 100 + dh / 100, alt: 10000, vs: n, gs, at: 30, tod: 30 + d }); }
  if (k === 4) { const a = pick([2, 2.5, 3, 3.5, 4]), d = pick([4, 5, 8, 10, 12]), n = Math.round(a * 100 * d / 50) * 50; return mk(`How much height does a ${a}° path lose in ${d} NM (1 in 60 rule, 1° = 100 ft per NM)?`, n, [n / 2, n * 2, n * 1.5], ' ft', `${a} × 100 × ${d} = ${F0(n)} ft.`, { mode: 'geo', fl: 350, alt: 3000, at: 10, ang: a, gs: 300 }); }
  if (k === 5) { const d = pick([4, 5, 6, 8, 10]), e = pick([0, 500, 1000, 1400]), n = d * 300 + e; return mk(`The runway elevation is ${F0(e)} ft. Which altitude do you expect on a 3° glide path ${d} NM before touchdown (300 ft per NM)?`, n, [d * 100 + e, d * 300 + e + 1000, d * 200 + e, d * 400 + e + 500], ' ft', `${d} × 300 = ${F0(d * 300)} ft${e ? `, plus ${F0(e)} ft elevation` : ''}.`, { mode: 'idle', from: 14, view: 'final' }); }
  const g = pick([200, 250, 300, 400]), gs = pick([180, 240, 300, 360]), n = g * gs / 60; return mk(`A descent path loses ${g} ft per NM. Your groundspeed is ${gs} kt. Which rate of descent does it need?`, n, [n / 2, n * 2, n * 1.5], ' ft/min', `${gs} kt = ${gs / 60} NM per minute. ${g} × ${gs / 60} = ${F0(n)} ft/min.`, { mode: 'geo', fl: 350, alt: 3000, at: 10, ang: Math.atan(g / 6076) / _D, gs });
}
function makeQuestion(R, type, last) {
  if (type === 'calc' || (!type && R() < 0.4)) { let c = calcQ(R); if (c.q === last) c = calcQ(R); const ok = c.a[0], a = shuffle(R, c.a.slice()); return { type: 'calc', q: c.q, a, c: a.indexOf(ok), why: c.why, sc: c.sc }; }
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = shuffle(R, q[2].slice()); return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { P, RT, CUT, SAVED, THR, ELEV, AC, isa, casM, mCas, casTas, tasCas, crossover, profile, fly, flyGeo, flyVs, report, lowAt, newState, step, newSeries, push, policy, plan, cross, rodOf, ftNm, gpFt, DGP, GPI, QBANK, makeQuestion, rng, hM, gFt, idleAng, windAt, vapp };
