// Zwei Wurfwagen auf Schienen: gleiche Kraft, einmal mit wenigen schnellen, einmal mit vielen langsamen Kugeln. Die Glasröhren zeigen die verbrauchte Energie.
function makePush(parent) {
  const g = group(parent), U = { g, X0: 1.4 }, K = 0.6, LOOP = 8, XM = 13;                                       // K: Bildeinheiten je Meter
  const wagon = (z, col, txt) => {
    const q = group(g, [0, 0, z]), c = group(q), o = { q, c }, paint = mStd(col, { roughness: 0.35, metalness: 0.25 });
    rbox(q, 22, 0.16, 2.3, mStd('#7b8798', { metalness: 0.5, roughness: 0.42 }), [2.4, -0.1, 0], null, 0.06, 0.03); for (const s of [-1, 1]) rbox(q, 22, 0.16, 0.12, M.steel, [2.4, 0.06, s * 0.92], null, 0.02, 0.01);
    rbox(c, 2.7, 0.34, 1.9, paint, [0, 0.78, 0], null, 0.1, 0.05); for (const x of [-0.95, 0.95]) for (const s of [-1, 1]) { const w = turn(c, [[0, -0.1], [0.3, -0.1], [0.3, 0.02], [0.36, 0.05], [0.36, 0.1], [0, 0.1]], M.steel, { seg: 30 }); w.position.set(x, 0.5, s * 0.92); w.rotation.set(0, s < 0 ? Math.PI / 2 : -Math.PI / 2, -Math.PI / 2); (o.w = o.w || []).push(w); }
    // Lauf dicht über dem Tisch, Trichter mit Kugeln
    turn(c, [[0.24, -1.1], [0.34, -1.1], [0.34, 1.55], [0.38, 1.6], [0.38, 1.75], [0.24, 1.75]], MATS.iron, { seg: 40 }).position.set(0, 0.36, 0); rbox(c, 1.5, 0.7, 1.2, MATS.cast, [-0.2, 1.28, 0], null, 0.12, 0.05); const h = rev([[0.3, 0], [0.36, 0], [0.86, 0.85], [0.82, 0.88], [0.3, 0.06]], M.glass, { seg: 40, open: true }); h.position.set(-0.2, 1.62, 0); h.children[0].renderOrder = 4; c.add(h);
    const hb = new T.InstancedMesh(new T.SphereGeometry(0.17, 18, 12), M.chrome, 26), m4 = new T.Matrix4(), rr = rng(5 + z * 3 | 0); for (let i = 0; i < 26; i++) { const y = 0.25 + (i / 26) * 0.6, r = (0.3 + 0.55 * (y / 0.85)) * 0.72 * Math.sqrt(rr()), a = rr() * TAU; hb.setMatrixAt(i, m4.makeTranslation(-0.2 + r * Math.cos(a), 1.66 + y, r * Math.sin(a))); } c.add(hb);
    const p = plate(c, txt, [-0.2, 1.28, 0.63], 0.42, { bg: '#ffffff', ink: '#16202c' }); p.position.z = 0.62;
    // Prellbock mit Feder und Kraftmesser
    const post = o.post = group(q); rbox(post, 0.5, 2.0, 1.7, MATS.iron, [-3.9, 0.95, 0], null, 0.1, 0.05); o.sp = spring(post, 0.3, 0.05, 8, 0, M.steel); o.sp.set([-3.65, 0.8], 2.3); o.d = dial(post, [-3.9, 2.75, 0.2], 0.72, { max: 40, big: 10, small: 5, unit: 'newton', name: 'force', fs: 34 });
    o.balls = new T.InstancedMesh(new T.SphereGeometry(0.2, 24, 16), M.chrome, 90); o.balls.castShadow = true; o.balls.frustumCulled = false; q.add(o.balls); rbox(q, 0.35, 1.5, 2.1, mStd('#3a4350', { roughness: 0.9 }), [XM + 0.35, 0.6, 0], null, 0.1, 0.04);
    // Energieröhre
    const t = o.t = group(q, [6.2, 0.05, -1.55]); mesh(new T.CylinderGeometry(0.5, 0.5, 4.2, 36, 1, true), M.glass, t, [0, 2.2, 0]).renderOrder = 6; fullRev(t, [[0, 0], [0.62, 0], [0.62, 0.14], [0, 0.14]], MATS.iron, [0, 0], 90); fullRev(t, [[0.5, 0], [0.58, 0], [0.58, 0.1], [0.5, 0.1]], MATS.iron, [0, 4.25], 90); o.fill = mesh(new T.CylinderGeometry(0.44, 0.44, 1, 36), mStd('#ff7a1c', { roughness: 0.4, emissive: '#ff5a00', emissiveIntensity: 0.55 }), t); return o;
  };
  const A = U.a = wagon(-3.1, '#c23b2e', 'fast'), F = U.f = wagon(3.1, '#1d6fd0', 'many'); let t = 0, tr = 0; const m = new T.Matrix4();
  const wag = (o, n, dt) => {
    const c = R.cart(n), v = c.v * K, x = o.c.position.x; let k = 0; const N = Math.min(90, Math.ceil((XM + 6) / v * n) + 1), k0 = Math.floor(t * n);
    for (let i = 0; i < N; i++) { const j = k0 - i; if (j < 0) break; const tb = j / n, xs = U.X0 + (tr > 0 ? -0.5 * Math.pow(Math.max(0, tr - (t - tb)), 2) * K : 0), px = xs + (t - tb) * v; if (px > XM - 0.1 || px < x + 1.0) continue; o.balls.setMatrixAt(k++, m.makeTranslation(px, 0.2, 0)); } o.balls.count = k; o.balls.instanceMatrix.needsUpdate = true;
    const e = c.P * Math.min(t, LOOP) / (200 * LOOP); o.fill.scale.y = Math.max(0.01, 4.05 * e); o.fill.position.y = 0.16 + 4.05 * e / 2; o.d.set(tr > 0 ? 0 : c.F, dt); return c;
  };
  U.reset = () => { t = tr = 0; };
  U.upd = dt => {
    t += dt; if (S.rel) tr += dt; else tr = 0; if (t > LOOP + 1.2 || tr > 4.3) { t = 0; if (tr > 4.3) { S.rel = false; tr = 0; changed(); syncUi(); } } const x = -0.5 * tr * tr * K;
    for (const o of [A, F]) { o.post.visible = tr === 0; o.c.position.x = x; o.w.forEach(w => { w.children[0].rotation.y = -x / 0.36; }); } wag(A, 1, dt); wag(F, S.n, dt); U.x = x;
  };
  return U;
}
