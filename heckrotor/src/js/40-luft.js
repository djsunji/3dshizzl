// Luft am Heck. Offener Heckrotor: Teilchen und Randwirbel aus rotorgrenzen/ (Klasse Strom). Fenestron und NOTAR: Teilchen auf gerechneten Bahnen (Klasse Bahn).
// Fenestron: Zuströmung zu einer Kreisöffnung (Hyperbeln der Potentialströmung), am Rand am schnellsten: dort entsteht der Sog an der Lippe.
// NOTAR: Abwind um den Ausleger als Potentialströmung um einen Zylinder mit Zirkulation, die Luft aus den Schlitzen legt sich an. Lehrbilder, keine CFD.
const HECK = new Strom(COARSE ? 200 : 320, 0.737, { w: 2.4, tube: 0.012, box: [2.4, 2.4, -4.2], nr: 16, tau: 1.6, life: 4.5 });
themeHooks.push(d => HECK.farben(d));
const FARB = { blau: [0.12, 0.44, 1], hell: [0.93, 0.97, 1], druck: [1, 0.66, 0.08], sog: [1, 0.24, 0.34] };
class Bahn {
  constructor(n, parent, w) {
    this.n = n; this.K = 11; const N = n * (this.K - 1), geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (k, c) => { const b = new T.InstancedBufferAttribute(new Float32Array(N * c), c); b.setUsage(T.DynamicDrawUsage); geo.setAttribute(k, b); return b; }; this.A = at('iA', 3); this.B = at('iB', 3); this.C = at('iC', 4); this.W = at('iW', 2); geo.instanceCount = N;
    this.w0 = w || 2.6; this.mat = new T.ShaderMaterial({ uniforms: { uRes: { value: new T.Vector2(1, 1) }, uW: { value: w || 2.6 } }, vertexShader: SEG_VS, fragmentShader: SEG_FS, transparent: true, depthWrite: false, side: T.DoubleSide }); airMats.push(this.mat);
    this.m = new T.Mesh(geo, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.raycast = () => {}; parent.add(this.m); this.R = rnd(977 + n); this.pool = []; this.p = new Array(n); this.age = new Float32Array(n); this.key = ''; this.td = 0.02;
  }
  // Vorrat an Bahnen: { P: [x, y, z, …], t: [Zeit …], c: [Farbwert 0 … 1 …], f: [Farbe a, Farbe b] }
  vorrat(key, L, td) { if (this.key === key) return; this.key = key; this.pool = L; this.td = td; for (let i = 0; i < this.n; i++) { const q = this.p[i] = L[(this.R() * L.length) | 0]; this.age[i] = this.R() * (q.t[q.t.length - 1] + td * this.K); } }
  ort(q, t, o) { const T_ = q.t, n = T_.length; if (t <= 0) { o[0] = q.P[0]; o[1] = q.P[1]; o[2] = q.P[2]; o[3] = q.c[0]; return 0; } if (t >= T_[n - 1]) { const j = (n - 1) * 3; o[0] = q.P[j]; o[1] = q.P[j + 1]; o[2] = q.P[j + 2]; o[3] = q.c[n - 1]; return 2; } let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T_[m] <= t) a = m; else b = m; } const f = (t - T_[a]) / (T_[b] - T_[a] || 1), i = a * 3, j = b * 3, P = q.P; o[0] = P[i] + (P[j] - P[i]) * f; o[1] = P[i + 1] + (P[j + 1] - P[i + 1]) * f; o[2] = P[i + 2] + (P[j + 2] - P[i + 2]) * f; o[3] = q.c[a] + (q.c[b] - q.c[a]) * f; return 1; }
  step(dt, tempo, deck) {
    const K = this.K, A = this.A.array, B = this.B.array, C = this.C.array, W = this.W.array, o = _o1, u = _o2; let k = 0; if (!this.pool.length) return;
    for (let i = 0; i < this.n; i++) {
      let q = this.p[i]; this.age[i] += dt * tempo; const te = q.t[q.t.length - 1]; if (this.age[i] > te + this.td * K) { q = this.p[i] = this.pool[(this.R() * this.pool.length) | 0]; this.age[i] = 0; }
      const t0 = this.age[i], ein = Math.min(1, t0 / (this.td * 5)), D = q.d === undefined ? 1 : q.d; this.ort(q, t0, o); const f = q.f, vis = (t0 > te ? Math.max(0, 1 - (t0 - te) / (this.td * K)) : 1) * ein * D * (deck === undefined ? 1 : deck);
      for (let s = 0; s < K - 1; s++, k++) { this.ort(q, t0 - (s + 1) * this.td, u); const a = k * 3, b = k * 4, h = o[3]; A[a] = o[0]; A[a + 1] = o[1]; A[a + 2] = o[2]; B[a] = u[0]; B[a + 1] = u[1]; B[a + 2] = u[2]; for (let e = 0; e < 3; e++) C[b + e] = f[0][e] + (f[1][e] - f[0][e]) * h; C[b + 3] = vis; W[k * 2] = 1 - s / (K - 1); W[k * 2 + 1] = 1 - (s + 1) / (K - 1); o[0] = u[0]; o[1] = u[1]; o[2] = u[2]; o[3] = u[3]; }
    }
    this.A.needsUpdate = this.B.needsUpdate = this.C.needsUpdate = this.W.needsUpdate = true;
  }
}
const _o1 = [0, 0, 0, 0], _o2 = [0, 0, 0, 0];
/* ---------- Bahnen am Fenestron: Luft kommt von rechts (z > 0) und geht nach links hinaus. Zeiten für 10 m/s im Kanal ---------- */
function fenBahnen(o) {
  const R = rnd(4711), L = [], a = FENC.r - 0.012, z0 = 0.165, w = 10, n = o.schnitt ? 150 : 260;
  for (let i = 0; i < n; i++) {
    const q = lerp(0.115, 0.985, Math.pow(R(), o.schnitt ? 0.8 : 0.9)), eta = Math.sqrt(1 - q), an = o.schnitt ? (R() < 0.5 ? 0 : PI) + (R() - 0.5) * 0.12 : R() * TAU, P = [], t = [], c = [], mu0 = Math.acosh((1.25 + 0.9 * R()) / a); let tt = 0, ph = an, px, py, pz, sw = 0;
    const setz = (r, z, v) => { const x = FENC.x + Math.cos(ph) * r, y = FENC.y + Math.sin(ph) * r; if (P.length) tt += Math.hypot(x - px, y - py, z - pz) / Math.max(0.4, v); px = x; py = y; pz = z; P.push(x, y, z); t.push(tt); c.push(sstep(0.9, 1.9, v / w)); };
    for (let k = 0; k <= 26; k++) { const mu = mu0 * Math.pow(1 - k / 26, 1.35), sh = Math.sinh(mu), e2 = Math.max(eta, 0.16), v = w * clamp(1 / (Math.cosh(mu) * Math.sqrt(sh * sh + e2 * e2)), 0.05, 2.3); setz(a * Math.cosh(mu) * Math.sqrt(1 - eta * eta), z0 + a * sh * Math.max(eta, 0.13), v); }
    const r = a * Math.sqrt(1 - eta * eta); for (let k = 1; k <= 46; k++) { const z = z0 - Math.pow(k / 46, 1.25) * 2.6; if (z < 0.045 && z > -0.075) sw = -5.5; else if (z <= -0.075) sw = o.stat ? 0 : -5.5; ph += sw * (2.6 * 1.25 * Math.pow(k / 46, 0.25) / 46); const ab = Math.max(0, -0.2 - z); setz(r * (1 + (o.stat ? 0.04 : 0.17) * ab) , z, w * (1 - 0.13 * ab)); }
    L.push({ P, t, c, f: [FARB.blau, FARB.sog] });
  }
  return L;
}
/* ---------- NOTAR ---------- */
// Abwind um den Ausleger in der Ebene x: blow 0 … 1, V Fahrt (m/s), U Abwind (m/s)
let sch2 = false;
function abwindBahn(R, x, blow, U, V_, breit) {
  const a = mdBr(x), y0 = MDG.boom.y, P = [], t = [], c = [], g = zylinder(blow, U, a).gam / TAU; let z = (R() * 2 - 1) * breit - 0.10 * blow, y = 0.95 + 0.12 * R(), X = x + V_ * 0.9 / U, tt = 0, weg = 0, ph = R() * 9; const dt = 0.025 / U;
  for (let i = 0; i < 190; i++) {
    if (i % 3 === 0) { P.push(X, y0 + y, z); t.push(tt); } let r2 = z * z + y * y, r = Math.sqrt(r2); if (r < a * 1.015) { z *= a * 1.015 / r; y *= a * 1.015 / r; r = a * 1.015; r2 = r * r; } const nz = z / r, ny = y / r, k = a * a / r2, un = -U * ny; let vz = k * (-2 * un * nz), vy = -U + k * (-U - 2 * un * ny); vz += g / r * ny; vy += -g / r * nz;
    const sep = blow > 0.05 ? (ny < -Math.cos(0.42 * blow) * 0.93 && z < 0.02 - a * 0.35 * blow && r < 1.25 * a) : (ny < 0.03 && r < 1.30 * a); if (sep) weg = 1;
    if (weg) { weg += 1; vz = (blow > 0.05 ? -0.42 * U * blow : Math.sign(z) * 0.08 * U) + 0.28 * U * Math.sin(tt * U * 7 + ph) * Math.min(1, weg / 20); vy = -0.72 * U; }
    const v = Math.hypot(vz, vy); if (i % 3 === 0) c.push(sstep(1.1, 2.3, v / U)); z += vz * dt; y += vy * dt; X -= V_ * dt; tt += dt; if (y < -2.3 || Math.abs(z) > 2.6) break;
  }
  while (c.length < t.length) c.push(0); return { P, t, c, f: [sch2 ? [0.2, 0.56, 1] : FARB.blau, FARB.hell] };
}
// Druckluft: Einlauf → Gebläse → Ausleger → Schlitz oder Düse. Zeiten für 10 m/s
function druckBahn(R, wohin, seite, blow) {
  const Q = [], y0 = MDG.boom.y, F = MDG.fan, xi = lerp(-0.95, -1.28, R()), zi = (R() - 0.5) * 0.3, an = R() * TAU, r = 0.12 + 0.13 * R(), sp = (x, w, rr) => [x, y0 + Math.cos(w) * rr, Math.sin(w) * rr]; if (wohin !== 'nah') { Q.push([xi + (R() - 0.5) * 0.5, 2.95 + 0.3 * R(), zi * 2.6], [xi, 2.35, zi * 1.3], [xi - 0.02, 2.06, zi]); Q.push(sp(F.x + 0.16, an, r * 0.9), sp(F.x, an + 0.25, r), sp(F.x - 0.12, an + 0.6, r), sp(-1.85, an + 0.7, r * 0.95)); }
  if (wohin !== 'can') {
    const w0 = MDG.slots[R() < 0.5 ? 0 : 1] * DEG, xe = wohin === 'nah' ? SX + (R() - 0.5) * 0.04 : lerp(MDG.sx0 - 0.05, MDG.sx1 + 0.05, R()), rb = mdBr(xe), w1 = PI + 0.42 * blow + 0.10 * R(); if (wohin === 'nah') { for (let i = 0; i <= 5; i++) Q.push(sp(xe, w0 - 1.7 + 1.5 * i / 5, 0.07 + 0.155 * Math.pow(i / 5, 0.7))); } else { for (let x = -2.1; x > xe + 0.25; x -= 0.35) Q.push(sp(x, an + 0.7 + (x + 2.1) * -0.25, r * 0.9)); Q.push(sp(xe + 0.12, w0 - 0.45, rb * 0.72)); }
    Q.push(sp(xe, w0 - 0.10, rb - 0.03), sp(xe, w0 + 0.05, rb + 0.004)); for (let w = w0 + 0.18; w < w1; w += 0.16) Q.push(sp(xe, w, rb + 0.008 + 0.012 * (w - w0) * R())); const e = Q[Q.length - 1], dz = Math.cos(w1), dy = -Math.sin(w1); let vz = dz, vy = dy, z = e[2], y = e[1]; for (let i = 0; i < 9; i++) { vz = lerp(vz, -0.35, 0.16); vy = lerp(vy, -0.95, 0.16); z += vz * 0.17; y += vy * 0.17; Q.push([xe, y, z + 0.02 * Math.sin(i * 2 + an)]); }
  } else { for (let x = -2.2; x > -4.7; x -= 0.4) Q.push(sp(x, an + 0.7 + (x + 2.1) * -0.2, r * 0.85)); const xc = lerp(-4.86, -5.28, R()), h = (R() - 0.5) * 0.30; Q.push([xc + 0.14, y0 + h * 0.7, seite * 0.03], [xc + 0.02, y0 + h * 0.9, seite * 0.14], [xc - 0.02, y0 + h, seite * 0.28]); for (let i = 1; i < 9; i++) Q.push([xc - 0.02 - 0.03 * i, y0 + h * (1 + 0.12 * i) - 0.012 * i * i, seite * (0.28 + 0.24 * i)]); }
  const K = new T.CatmullRomCurve3(Q.map(p => V(...p)), false, 'centripetal').getPoints(Q.length * 4), P = [], t = [], c = []; let tt = 0; K.forEach((p, i) => { if (i) tt += p.distanceTo(K[i - 1]) / 10; P.push(p.x, p.y, p.z); t.push(tt); c.push(0); }); return { P, t, c, f: [FARB.druck, FARB.druck] };
}
let FENL = null, NOT1 = null, NOT2 = null;
function luftRes() { HECK.fresh = true; }
const _l1 = V(0, 0, 0), _l2 = V(0, 0, 0);
function luftStep(dt) {
  const s = S.st, an = S.air && !S.fleet, sl = S.view === 'inside' ? 0.5 : 1, H = H_();
  // offener Heckrotor
  const off = an && H.kind === 'open'; if (off || HECK.g.visible) { const sg = Math.sign(s.dev) || 1, d = H.dir * sg; HECK.a = H.Rt; bodyDir(0, 0, d, HECK.ax); const c = Math.cos(s.psi), q = Math.sin(s.psi), wy = -H.lt * s.r; HECK.free.set(-s.V + q * wy, -s.vs, -s.w - c * wy); HECK.vi = clamp(Math.sqrt(Math.abs(s.dev) / (2 * rhoNow() * PI * H.Rt * H.Rt)), 2, 22); HECK.I = 0; HECK.slice = false; if (HECK.lk !== S.k) { HECK.lk = S.k; HECK.fresh = true; } HECK.step(dt * 0.55, bodyPt(HDAT[S.k].tr, _l1), off && s.drv > 0.3, off && s.drv > 0.3 && S.view !== 'top'); }
  if (HELIS.h145) { if (!FENL) FENL = new Bahn(COARSE ? 190 : 330, HELIS.h145.M.ROOT, 2.5); const on = an && S.k === 'h145' && s.drv > 0.3; FENL.m.visible = on; if (on) { const sch = S.view === 'inside'; FENL.vorrat('f' + sch + S.stat, fenBahnen({ schnitt: sch, stat: S.stat }), 0.0085); FENL.m.scale.z = s.dev < 0 ? -1 : 1; FENL.step(dt, 0.42 * sl * Math.sqrt(clamp(Math.abs(s.dev) / 2300, 0.02, 2)), clamp(Math.abs(s.dev) / 250, 0.15, 1)); } }
  if (HELIS.md520) {
    if (!NOT1) { NOT1 = new Bahn(COARSE ? 260 : 460, HELIS.md520.M.ROOT, 2.4); NOT2 = new Bahn(COARSE ? 220 : 380, HELIS.md520.M.ROOT, 2.8); } const on = an && S.k === 'md520'; NOT1.m.visible = on; NOT2.m.visible = on && s.drv > 0.3; if (on) {
      const sch = S.view === 'slice', blow = S.slots && s.drv > 0.5 ? 1 : 0, U = 10, Vr = Math.round(clamp(s.V, 0, 40) / 4) * 4, k1 = 'a' + sch + blow + Vr, k2 = 'd' + sch + blow + (s.dev < 0 ? 'r' : 'l') + S.view;
      if (NOT1.key !== k1) { sch2 = sch; const R = rnd(33), L = []; for (let i = 0; i < (sch ? 200 : 260); i++) L.push(abwindBahn(R, sch ? SX + (R() - 0.5) * 0.05 : lerp(-1.9, -4.0, R()), blow, U, sch ? 0 : Vr, sch ? 1.25 : 0.95)); NOT1.vorrat(k1, L, 0.0065); }
      if (NOT2.key !== k2) { const R = rnd(57), L = [], n = 170; for (let i = 0; i < n; i++) { const w = sch ? 'nah' : blow && R() < 0.62 ? 'slot' : 'can'; if (sch && !blow) { L.push({ P: [SX, 1.6, 0, SX, 1.6, 0], t: [0, 1], c: [0, 0], f: [FARB.druck, FARB.druck], d: 0 }); continue; } L.push(druckBahn(R, w, s.dev < 0 ? 1 : -1, blow)); } NOT2.vorrat(k2, L, 0.0075); }
      NOT1.mat.uniforms.uW.value = sch ? 3.4 : 2.4; NOT2.mat.uniforms.uW.value = sch ? 2.2 : 2.8; NOT1.step(dt, 0.17 * sl, S.view === 'inside' ? 0.35 : 1 - sstep(8, 26, s.V)); NOT2.step(dt, 0.26 * sl, 1);
    }
  }
}
