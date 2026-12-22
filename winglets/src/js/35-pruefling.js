// Prüfflügel im Windkanal: immer 2 m² Fläche, Grundriss, Streckung, Schränkung, Klappen und Teile an der Spitze wählbar.
// Dazu Düse, Fänger, Waage und das Kräftebild an einem Schnitt (Winkel vergrössert gezeichnet).
const TUN = group(scene, [0, 2.9, 0]); TUN.visible = false;
const TW = group(TUN), TB = { key: '', wkey: '', sol: null, r: null, w: null, base: null };          // TW: Flügel, dreht um die Achse durch c/4
const TM = { skin: mStd('#cfd8e2', { metalness: 0.25, roughness: 0.34 }), flap: mStd('#e8a13a', { metalness: 0.1, roughness: 0.42 }), dev: mStd('#d6246e', { metalness: 0.1, roughness: 0.36 }), post: mStd('#3a4653', { metalness: 0.7, roughness: 0.35 }), ring: mStd('#1f4f8f', { metalness: 0.25, roughness: 0.45, side: T.DoubleSide }), in: mStd('#c8d1db', { roughness: 0.6, side: T.DoubleSide }) };
const TH0 = 0.12;                                                       // Profildicke
const prof = (() => { const N = 22, r = []; for (let i = N; i >= 0; i--) r.push([(1 - Math.cos(i / N * Math.PI)) / 2, 1]); for (let i = 1; i <= N; i++) r.push([(1 - Math.cos(i / N * Math.PI)) / 2, -1]); return r; })();
const hT = x => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), hC = x => 0.12 * x * (1 - x);
// Körper über Stationen; fl: Klappenwinkel in rad (Teil hinter 72 % der Tiefe), sd: Seite, zuf: Bereich der Tiefe [a, b]
function loftWing(C, sd, a, b, fl, mat, parent, th) {
  const n = prof.length, P = [], I = [], pr = prof.map(p => [lerp(a, b, p[0]), p[1]]); const piv = 0.72, cf = Math.cos(fl || 0), sf = Math.sin(fl || 0);
  C.forEach((q, i) => { const i0 = C[Math.max(0, i - 1)], i1 = C[Math.min(C.length - 1, i + 1)], ds = i1.s - i0.s, dz = i1.z - i0.z, l = Math.hypot(ds, dz) || 1, ns = -dz / l, nz = ds / l, tw = -(q.tw || 0) * DEG; for (const p of pr) { let x = p[0], y = hC(x) * (q.dv ? 0.4 : 1) + p[1] * hT(x) * (th || TH0); if (fl) { const u = x - piv, w = y - hC(piv); x = piv + 0.05 + u * cf + w * sf; y = hC(piv) - 0.015 - u * sf + w * cf; } const u = x - 0.25; x = 0.25 + u * Math.cos(tw) - y * Math.sin(tw) * -1; y = y * Math.cos(tw) + u * -Math.sin(tw) * -1; P.push(-(q.le + x * q.c), q.z + nz * y * q.c, sd * (q.s + ns * y * q.c)); } });
  const m = C.length; for (let i = 0; i < m - 1; i++) for (let k = 0; k < n - 1; k++) { const o = i * n + k; sd > 0 ? I.push(o, o + 1, o + n, o + 1, o + n + 1, o + n) : I.push(o, o + n, o + 1, o + 1, o + n, o + n + 1); }
  for (let i = 0; i < m - 1; i++) { const o = i * n, e = o + n - 1; sd > 0 ? I.push(e, o, e + n, o, o + n, e + n) : I.push(e, e + n, o, o, e + n, o + n); }
  // Deckel mit eigenen Punkten, damit die Kante scharf bleibt
  for (const [i, f] of [[0, -1], [m - 1, 1]]) { const o = P.length / 3; for (let k = 0; k < n; k++) P.push(P[(i * n + k) * 3], P[(i * n + k) * 3 + 1], P[(i * n + k) * 3 + 2]); for (let k = 1; k < n - 1; k++) f * sd > 0 ? I.push(o, o + k, o + k + 1) : I.push(o, o + k + 1, o + k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const me = mesh(g, mat, parent); me.castShadow = me.receiveShadow = true; return me;
}
Object.values(TM).forEach(m => { m.side = T.DoubleSide; });
const cutC = (C, t0, t1, h) => { const q = t => { const s = t * h; let i = 1; while (i < C.length - 1 && C[i].s < s) i++; const a = C[i - 1], b = C[i], u = (s - a.s) / (b.s - a.s); return { s, z: lerp(a.z, b.z, u), le: lerp(a.le, b.le, u), c: lerp(a.c, b.c, u), tw: lerp(a.tw, b.tw, u) }; }; return [q(t0)].concat(C.filter(c => c.s > t0 * h + 1e-4 && c.s < t1 * h - 1e-4), [q(t1)]); };
function buildTest(w) {
  for (const c of TW.children.slice()) { if (c.name === 'cap') continue; TW.remove(c); if (c.geometry) c.geometry.dispose(); } const M = w.chains[0], h = w.h, [f0, f1] = R.FLAP;
  for (const sd of [1, -1]) {
    if (w.flap) { loftWing(cutC(M, 0, f0, h), sd, 0, 1, 0, TM.skin, TW); loftWing(cutC(M, f0, f1, h), sd, 0, 0.73, 0, TM.skin, TW); loftWing(cutC(M, f0 + 0.002, f1 - 0.002, h), sd, 0.735, 1, 24 * DEG, TM.flap, TW); loftWing(cutC(M, f1, 1, h), sd, 0, 1, 0, TM.skin, TW); }
    else loftWing(M, sd, 0, 1, 0, TM.skin, TW);
    w.chains.slice(1).forEach(c => loftWing(c.map((q, i) => Object.assign({}, q, { dv: i > 0 })), sd, 0, 1, 0, TM.dev, TW, 0.1));
  }
}
/* Düse, Fänger, Waage, Rauchrechen */
{
  const sect = (w, h, n) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.32; p.push([Math.sign(c) * Math.pow(Math.abs(c), e) * w / 2, Math.sign(s) * Math.pow(Math.abs(s), e) * h / 2]); } return p; };
  const duct = (S, m) => { const n = 72, P = [], I = []; S.forEach(([x, w, h], i) => { for (const q of sect(w, h, n)) P.push(x, q[1], q[0]); if (i) for (let k = 0; k < n; k++) { const o = (i - 1) * n, j = (k + 1) % n; I.push(o + k, o + n + k, o + j, o + j, o + n + k, o + n + j); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const me = mesh(g, m, TUN); me.receiveShadow = true; return me; };
  const bell = [[0, 7.6, 3.5], [0.5, 7.62, 3.52], [1.4, 7.9, 3.9], [2.4, 8.7, 4.6], [3.2, 9.4, 5.2], [4.6, 9.6, 5.4]]; duct(bell.map(q => [q[0] + 4.6, q[1], q[2]]), TM.in); duct(bell.map(q => [q[0] + 4.62, q[1] + 0.12, q[2] + 0.12]), TM.ring);
  duct([[-9.4, 9.6, 5.4], [-9.9, 9.0, 4.8], [-11, 8.7, 4.6], [-15, 8.7, 4.6]], TM.in); duct([[-9.38, 9.75, 5.55], [-9.9, 9.15, 4.95], [-11, 8.85, 4.75], [-15, 8.85, 4.75]], TM.ring);
  for (const x of [6.6, 9.0, -11.3, -14.5]) for (const s of [1, -1]) { const p = mesh(new T.BoxGeometry(0.22, 0.7, 0.22), TM.post, TUN, [x, -2.6, s * 3.4]); p.castShadow = true; }
  const st = [mesh(new T.CylinderGeometry(0.045, 0.075, 2.7, 20), TM.post, TUN, [0, -1.42, 0]), mesh(new T.CylinderGeometry(0.42, 0.5, 0.16, 32), TM.post, TUN, [0, -2.82, 0]), mesh(new T.BoxGeometry(0.5, 0.3, 0.34), mStd('#1d6fe0', { roughness: 0.45 }), TUN, [0, -2.62, 0])]; st[0].scale.z = 0.5; st.forEach(o => { o.castShadow = true; }); st[0].receiveShadow = false;
}
/* Kräftebild am Schnitt */
const FOR = group(TUN), FK = 4.5, FA = { free: arrow(CC.free, 0.013), down: arrow(CC.down, 0.014), eff: arrow(CC.eff, 0.016), lift: arrow(CC.lift, 0.02), vert: arrow('#dfe6ee', 0.011), drag: arrow(CC.drag, 0.024) }; Object.values(FA).forEach(a => { a.traverse(o => { if (o.isMesh) { o.material.depthTest = true; } }); FOR.add(a); });
const FP = { o: V(0, 0, 0), a0: V(0, 0, 0), a1: V(0, 0, 0), tip: V(0, 0, 0), dr: V(0, 0, 0) };
const TSH = makeSheet(TUN), TST = makeStrands(TUN, 0.009), TDN = makeDown(TUN, 80, 0.011), THL = makeHill(TUN, 0.012); const tfk = { s: 0.5 };
const TDK = 14, THK = 1.35;                                              // Länge der Abwindpfeile (m je rad) und Höhe des Auftriebsbergs (m je m²/m Zirkulation)
const tunKey = () => [S.shape, S.ar, S.tw, S.flap, S.dev, S.dh].join('|');
const cacheT = new Map(); const solT = o => { const k = [o.shape, o.ar, o.tw, o.flap, o.dev, o.dh].join('|'); if (!cacheT.has(k)) { if (cacheT.size > 60) cacheT.clear(); const w = R.testWing(o); cacheT.set(k, { w, sol: R.solve(w) }); } return cacheT.get(k); };
const plainT = () => solT({ shape: S.shape, ar: S.ar, tw: S.tw, flap: S.flap, dev: 'none', dh: 0.14 });
const ellG = (w, CL) => s => 2 * CL * w.S / (Math.PI * w.b) * Math.sqrt(Math.max(0, 1 - (s / w.h) ** 2));
function buildTun() {
  const k = tunKey(), wk = k + '|' + S.cl; if (wk === TB.wkey) return; const q = solT(S), w = q.w, sol = q.sol, r = sol.at(S.cl); if (k !== TB.key) { TB.key = k; buildTest(w); } TB.wkey = wk; TB.sol = sol; TB.r = r; TB.w = w; const b0 = plainT(); TB.r0 = b0.sol.at(S.cl); TB.w0 = b0.w;
  const al = r.al * DEG; TW.rotation.z = al - 3 * DEG; const f = flowOf(sol, r, { X: 8.2, k: 1.5, up: LOW ? 9 : 13, tip: LOW ? 9 : 14, th: TH0, lead: 2.6, gap: 0.03, rt: 0.02 });
  TB.f = f; TB.sa = f.sa; TB.core = coreOf(sol, r, f.k, 46); TSH.set(f.k, f.zoff, f.gm, w.b); TST.set(f.L, 1.5, 0.9);
  const M = w.chains[0], sa = f.sa, ch = s => { let i = 1; while (i < M.length - 1 && M[i].s < s) i++; const a = M[i - 1], b = M[i], u = clamp((s - a.s) / (b.s - a.s), 0, 1); return { le: lerp(a.le, b.le, u), c: lerp(a.c, b.c, u) }; }; TB.ch = ch;
  const D0 = downSpan(sol, r, w.h * 1.22, 41); TB.down = D0; const teM = Math.max(...M.map(q => q.le + q.c)); TDN.set(D0.map(([s, v]) => { const c = ch(Math.min(Math.abs(s), w.h)); return [-(c.le + c.c + 0.28), -sa * (c.le + c.c) - 0.02 + (v < 0 ? 0.04 : 0), s, v * TDK]; }));
  const P0 = sol.P.filter(p => p.ci === 0), gs = s => { if (s <= P0[0].s) return r.G[0]; for (let i = 1; i < P0.length; i++) if (s <= P0[i].s) return lerp(r.G[i - 1], r.G[i], (s - P0[i - 1].s) / (P0[i].s - P0[i - 1].s)); return Math.max(0, lerp(r.G[P0.length - 1], S.dev === 'none' ? 0 : r.G[P0.length - 1], (s - P0[P0.length - 1].s) / (w.h - P0[P0.length - 1].s))); }; TB.gs = gs;
  // Spitze in Flügelebene verlängert: der Auftriebsberg reicht bis zum neuen Ende
  const fl = S.dev === 'long' || S.dev === 'raked', F = fl ? M.concat(w.chains[1].slice(1)) : M, he = F[F.length - 1].s, PF = sol.P.map((p, i) => [p.s, r.G[i], p.ci]).filter(p => fl || p[2] === 0), gF = s => { if (s <= PF[0][0]) return PF[0][1]; for (let i = 1; i < PF.length; i++) if (s <= PF[i][0]) return lerp(PF[i - 1][1], PF[i][1], (s - PF[i - 1][0]) / (PF[i][0] - PF[i - 1][0])); return S.dev === 'none' || fl ? PF[PF.length - 1][1] * Math.sqrt(clamp((he - s) / (he - PF[PF.length - 1][0]), 0, 1)) : PF[PF.length - 1][1]; }, cF = s => { let i = 1; while (i < F.length - 1 && F[i].s < s) i++; const a = F[i - 1], b = F[i], u = clamp((s - a.s) / (b.s - a.s), 0, 1); return { le: lerp(a.le, b.le, u), c: lerp(a.c, b.c, u) }; };
  THL.set(he, s => { const c = cF(s); return V(-(c.le + c.c * 0.25), -sa * (c.le + c.c * 0.25) + c.c * 0.11 + 0.03, 0); }, s => gF(s) * THK, s => 2 * S.cl * w.S / (Math.PI * 2 * he) * Math.sqrt(Math.max(0, 1 - (s / he) ** 2)) * THK, w.b / 22);
  // Kräftebild: Schnitt bei 45 % der rechten Hälfte
  const s0 = w.h * 0.45, c0 = ch(s0), eps = r.eps * FK, L = 0.3 + 0.8 * S.cl, o = FP.o.set(-(c0.le + c0.c * 0.25), -sa * (c0.le + 0.25 * c0.c) + 0.09 * c0.c, s0), U = 1.45, ce = Math.cos(eps), se = Math.sin(eps); TB.eps = r.eps;
  const o2 = o.clone().add(V(0.06, 0.02, 0)); FP.a1.copy(o2).add(V(0, se * U, 0)); FP.a0.copy(FP.a1).add(V(ce * U, 0, 0)); FA.free.set(FP.a0, V(-1, 0, 0), ce * U); FA.down.set(FP.a1, V(0, -1, 0), se * U); FA.eff.set(FP.a0, o2.clone().sub(FP.a0), U);
  FA.lift.set(o, V(-se, ce, 0), L); FA.vert.set(o, V(0, 1, 0), L * ce); FP.tip.copy(o).add(V(-se * L, ce * L, 0)); FP.dr.copy(o).add(V(0, ce * L, 0)); FA.drag.set(FP.dr, V(-1, 0, 0), Math.max(0.03, se * L));
  shadows();
}
// Seitenansicht: der Flügel ist beim Schnitt aufgeschnitten, damit man sein Profil sieht
const CUT = new T.Plane(V(0, 0, -1), 0), CAP = group(TW); CAP.name = 'cap'; CAP.visible = false; const capM = [new T.MeshBasicMaterial({ color: lin('#f4f8fc'), side: T.DoubleSide }), new T.MeshBasicMaterial({ color: lin('#17355f'), side: T.DoubleSide })];
function buildCap() {
  while (CAP.children.length) { const c = CAP.children[0]; CAP.remove(c); c.geometry.dispose(); } const s0 = TB.w.h * 0.45, q = cutC(TB.w.chains[0], 0.45, 0.46, TB.w.h)[0]; CUT.constant = s0;
  const tw = -(q.tw || 0) * DEG, pt = (p, k) => { const x = 0.5 + (p[0] - 0.5) * (1 + k * 0.012), y = hC(p[0]) + p[1] * (hT(p[0]) * TH0 + k * 0.006), u = x - 0.25; return new T.Vector2(-(q.le + (0.25 + u * Math.cos(tw) + y * Math.sin(tw)) * q.c), q.z + (y * Math.cos(tw) - u * Math.sin(tw)) * q.c); };
  for (const [k, m, z] of [[0, 1, 0.002], [-1, 0, 0.004]]) { const g = new T.ShapeGeometry(new T.Shape(prof.map(p => pt(p, k)))); g.translate(0, 0, s0 + z); const me = mesh(g, capM[m], CAP); me.castShadow = me.receiveShadow = false; }
}
function placeTun() {
  buildTun(); HM.lamp.visible = S.view !== 'top'; const cu = S.view === 'sec';   // von oben sind die Hallenlampen im Weg
  if (cu !== CAP.visible) { CAP.visible = cu; renderer.localClippingEnabled = true; for (const m of [TM.skin, TM.flap, TM.dev]) { m.clippingPlanes = cu ? [CUT] : null; m.needsUpdate = true; } TB.cap = ''; } if (cu && TB.cap !== TB.wkey) { TB.cap = TB.wkey; buildCap(); }
  TSH.visible = S.sheet; TST.visible = S.strands; TDN.visible = S.down; THL.visible = S.lift; FOR.visible = S.force;
}
