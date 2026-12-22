// Druck: drei Messarten nebeneinander (Aneroid, Balg, Differenzdose), Bourdonrohr, Siliziumsensor mit Brücke.
const PRS = group(scene), BOU = group(scene), SOL = group(scene), draw = {};
const RED = mStd('#c8402c', { roughness: 0.45 }), BLU = mStd('#2f6fc0', { roughness: 0.4, metalness: 0.2 }), OILM = mStd('#d98a1c', { roughness: 0.3, metalness: 0.15 }), BRZ = mStd('#c9974e', { metalness: 0.88, roughness: 0.3, side: T.DoubleSide });
/* Wellblechdose: Drehprofil, Höhe 1 (wird gestreckt) */
function capsule(r) { const p = [[0, 0.5]]; for (let i = 0; i <= 44; i++) { const u = i / 44; p.push([0.1 + (r - 0.1) * u, 0.5 - 0.1 * Math.pow(u, 6) * 3 + 0.05 * Math.sin(u * TAU * 4) * (1 - Math.pow(u, 5))]); } const q = p.slice(1).reverse().map(([x, y]) => [x, -y]); return rev(p.concat([[r + 0.03, 0]], q, [[0, -0.5]]), BRZ, { seg: 64, crease: 60 }); }
function bellows(r, n) { const p = []; for (let i = 0; i <= n * 8; i++) { const u = i / (n * 8); p.push([r - 0.13 + 0.13 * Math.sin(u * TAU * n - Math.PI / 2), u - 0.5]); } return rev([[0, -0.5], ...p, [0, 0.5]], BRZ, { seg: 56, crease: 60 }); }
const PR = {}; {
  const base = rbox(PRS, 11.4, 0.22, 2.7, MATS.table, [0, -2.55, 0], null, 0.15, 0.05); void base;
  const cell = (x, tint, o) => {
    const g = group(PRS, [x, 0, 0]), top = 0.62, bot = -1.75, gl = cy(g, 1.12, top - bot, glassM(), [0, (top + bot) / 2, 0]); gl.renderOrder = 6; gl.material.color.copy(lin(tint)); if (o) gl.material.opacity = 0.05;
    add(g, rev([[0, 0], [1.22, 0], [1.22, 0.16], [0, 0.16]], MATS.alu), [0, bot - 0.16, 0]); add(g, rev([[0, 0], [1.22, 0], [1.22, 0.16], [0, 0.16]], MATS.alu), [0, top, 0]); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78; rod(g, [1.15 * Math.cos(a), bot, 1.15 * Math.sin(a)], [1.15 * Math.cos(a), top, 1.15 * Math.sin(a)], 0.035, MATS.bolt); }
    cy(g, 0.3, 0.7, MATS.cast, [0, -2.2, 0]); const l = rod(g, [0, 0, 0], [0, 1, 0], 0.035, MATS.bolt); return { g, l, bot, top };
  };
  const link = (c, y) => { c.l.scale.y = Math.max(0.01, 1.05 - y); c.l.position.y = (1.05 + y) / 2; };
  // absolut: leere Dose in der Kammer mit Ladedruck
  const A = PR.a = cell(-3.8, '#cfe6ff'); A.cap = [0, 1, 2].map(i => { const c = capsule(0.72); A.g.add(c); return c; }); A.gas = gas(A.g, 230, 0.8, 1.05, 2.1, '#2f8de0'); A.gas.im.position.y = -0.57; A.gas2 = gas(A.g, 60, 0, 1.0, 0.6, '#2f8de0'); A.gas2.im.position.y = 0.2; hose(A.g, [[0, -2.25, 0], [-1.5, -2.25, 0], [-1.75, -1.6, 0]], 0.13, BLU, 0.25); A.d = dial(PRS, [-3.8, 2.25, 0.2], 1.12, { title: 'MANIFOLD', unit: 'inHg', min: 10, max: 35, step: 5, arcs: [[15, 29.5, 'g']], fs: 40 });
  A.link = y => link(A, y);
  // Überdruck: Balg, innen Öl, aussen Umgebung (Kammer offen)
  const B = PR.b = cell(0, '#ffffff', true); B.bel = bellows(0.62, 6); B.g.add(B.bel); B.gas = gas(B.g, 150, 0.76, 1.05, 2.1, '#8fa9c4'); B.gas.im.position.y = -0.57; hose(B.g, [[0, -2.25, 0], [1.2, -2.25, 0], [1.55, -1.7, 0]], 0.13, OILM, 0.25); B.oil = cy(B.g, 0.46, 1, new T.MeshStandardMaterial({ color: lin('#e09a1c'), roughness: 0.2, transparent: true, opacity: 0.0 }), [0, 0, 0]); B.oil.visible = false; B.d = dial(PRS, [0, 2.25, 0.2], 1.12, { title: 'OIL PRESS', unit: 'psi', min: 0, max: 100, step: 20, arcs: [[50, 90, 'g']], lines: [[25, 'r'], [97, 'r']], sub: 4 }); B.link = y => link(B, y);
  for (const a of [0.4, 1.2, 1.94, 2.74]) { const h = mesh(new T.CircleGeometry(0.1, 20), new T.MeshBasicMaterial({ color: 0x05080d }), B.g, [0, 0, 0]); h.position.set(1.225 * Math.cos(a), 0.7, 1.225 * Math.sin(a)); h.rotation.y = Math.PI / 2 - a; }
  // Differenz: Dose innen Druck vor dem Filter, aussen danach
  const D = PR.c = cell(3.8, '#ffe2bd'); D.cap = [0, 1].map(() => { const c = capsule(0.72); D.g.add(c); return c; }); D.gas = gas(D.g, 200, 0.8, 1.05, 2.1, '#f0a52a'); D.gas.im.position.y = -0.57; D.gas2 = gas(D.g, 60, 0, 1.0, 0.6, '#f0a52a'); D.gas2.im.position.y = 0.2; D.d = dial(PRS, [3.8, 2.25, 0.2], 1.12, { title: 'FILTER ΔP', unit: 'psi', min: 0, max: 20, step: 5, arcs: [[0, 8, 'g'], [8, 12, 'a']], lines: [[12, 'r']] }); D.link = y => link(D, y);
  hose(D.g, [[0, -2.25, 0], [-1.1, -2.25, 0.2], [-1.6, -2.1, 0.5], [-1.6, -1.2, 0.75]], 0.1, RED, 0.25); hose(D.g, [[1.1, -1.2, 0], [1.7, -1.2, 0.2], [1.75, -1.2, 0.75]], 0.1, OILM, 0.25);
  // Filter unten vorn: Leitung mit Siebscheibe
  const F = group(D.g, [0.05, -1.2, 1.55]); PR.fil = F; const fg = cy(F, 0.3, 3.7, glassM(), null, 'x'); fg.renderOrder = 6; F.position.y = -2.05; F.position.z = 1.75; cy(F, 0.36, 0.1, MATS.alu, [-1.85, 0, 0], 'x'); cy(F, 0.36, 0.1, MATS.alu, [1.85, 0, 0], 'x'); cy(F, 0.29, 0.22, MATS.brass, null, 'x'); PR.dirt = cy(F, 0.28, 0.24, mStd('#3a2c1c', { roughness: 0.9 }), [-0.22, 0, 0], 'x'); rod(F, [-1.2, 0.25, -0.1], [-1.65, 0.85, -1.0], 0.07, RED); rod(F, [1.2, 0.25, -0.1], [1.7, 0.85, -1.0], 0.07, OILM); PR.fl = cur(F, [line3([-1.8, 0, 0], [-0.4, 0, 0]), line3([0.25, 0, 0], [1.8, 0, 0])], { col: '#ffb020', size: 0.13 });
}
draw.prs = function (dt, r) {
  const A = PR.a, B = PR.b, D = PR.c, sm1 = (o, k, v) => { o[k] = o[k] === undefined || !dt ? v : o[k] + (v - o[k]) * (1 - Math.exp(-dt / 0.25)); return o[k]; };
  const pa = sm1(A, 'p', r.map), h = 0.5 - 0.0085 * (pa - 20); let y = -1.72; A.cap.forEach(c => { c.scale.y = h; c.position.y = y + h / 2; y += h + 0.02; }); A.link(y); A.gas.set(pa / 32, dt); A.gas2.set(pa / 32, dt); A.d.set(pa);
  const pb = sm1(B, 'p', r.oil), hb = 0.95 + 0.0085 * pb; B.bel.scale.y = hb; B.bel.position.y = -1.73 + hb / 2; B.link(-1.73 + hb); B.gas.set(r.amb / 34, dt); B.d.set(pb);
  const pc0 = sm1(D, 'p', r.dp), hd = 0.5 + 0.024 * pc0; y = -1.72; D.cap.forEach(c => { c.scale.y = hd; c.position.y = y + hd / 2; y += hd + 0.02; }); D.link(y); D.gas.set(S.run ? 0.72 - pc0 * 0.022 : 0.2, dt); D.gas2.set(S.run ? 0.72 - pc0 * 0.022 : 0.2, dt); D.d.set(pc0); PR.dirt.visible = !!S.clog; PR.fl.i = S.run ? [S.clog ? 0.45 : 1, S.clog ? 0.45 : 1] : 0;
};

/* ---------- Bourdonrohr ---------- */
const BO = {}; {
  add(BOU, rev([[0, -0.75], [2.62, -0.75], [2.7, -0.68], [2.7, 0.1], [2.62, 0.16], [2.52, 0.16], [2.52, -0.6], [0, -0.6]], MATS.cast, { seg: 80 }), null, [Math.PI / 2, 0, 0]);
  // Skala als Ring, darunter bleibt das Werk sichtbar
  const c = canvasTex(1024, 1024), x = c.g, an = v => (225 - 270 * v / 100) * DEG; x.clearRect(0, 0, 1024, 1024); x.fillStyle = FACE; x.beginPath(); x.arc(512, 512, 510, 0, TAU); x.arc(512, 512, 372, 0, TAU, true); x.fill(); x.strokeStyle = AR.g; x.lineWidth = 18; x.beginPath(); x.arc(512, 512, 494, -an(50), -an(90)); x.stroke(); x.strokeStyle = x.fillStyle = '#f2f5f9'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let v = 0; v <= 100; v += 5) { const a = an(v), big = v % 20 === 0; x.lineWidth = big ? 9 : 4; x.beginPath(); x.moveTo(512 + 482 * Math.cos(a), 512 - 482 * Math.sin(a)); x.lineTo(512 + (big ? 450 : 464) * Math.cos(a), 512 - (big ? 450 : 464) * Math.sin(a)); x.stroke(); if (big) { x.font = `800 48px ${FONT}`; x.fillText(v, 512 + 414 * Math.cos(a), 512 - 414 * Math.sin(a)); } } x.font = `800 44px ${FONT}`; x.fillText('psi', 512, 944); c.t.needsUpdate = true;
  mesh(new T.RingGeometry(1.84, 2.52, 96, 1), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), BOU, [0, 0, 0.12]);
  { const g = BOU.children[BOU.children.length - 1].geometry, p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 5.04 + 0.5, p.getY(i) / 5.04 + 0.5); }
  // Rohr: Querschnitt flach (Ellipse), wird mit dem Druck runder; Bogen öffnet sich, Länge bleibt gleich
  BO.R = 1.42; BO.a0 = -100 * DEG; BO.span = 262 * DEG; BO.NU = 90; BO.NV = 18; const n = (BO.NU + 1) * (BO.NV + 1), ix = []; for (let i = 0; i < BO.NU; i++) for (let j = 0; j < BO.NV; j++) { const a = i * (BO.NV + 1) + j, b = a + BO.NV + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(ix); BO.g = g; const m = new T.Mesh(g, mStd('#d9a94e', { metalness: 0.85, roughness: 0.28, side: T.DoubleSide })); m.castShadow = true; m.frustumCulled = false; BOU.add(m); BO.z = -0.3;
  BO.oil = cur(BOU, [way([[1.0, -4.4, -0.3], [1.0, -3.2, -0.3], [-0.25, -2.9, -0.3], [-0.25, -1.6, -0.3]], 0.3)], { col: '#ffb020', size: 0.12, sp: 0.5 }); BO.oil.on = false;
  rbox(BOU, 0.62, 0.62, 0.5, MATS.brass, [-0.25, -1.42, BO.z - 0.02], null, 0.06, 0.03); cy(BOU, 0.2, 1.6, MATS.brass, [-0.25, -2.5, BO.z]); add(BOU, rev([[0.2, 0], [0.42, 0], [0.42, 0.34], [0.2, 0.34]], MATS.brass, { seg: 6, crease: 10 }), [-0.25, -3.1, BO.z]); hose(BOU, [[-0.25, -3.3, BO.z], [-0.25, -4.0, BO.z], [1.6, -4.0, BO.z], [3.4, -4.0, BO.z]], 0.17, OILM, 0.5);
  // Hebel mit Zahnsegment, Ritzel, Zeiger, Spiralfeder
  BO.P = V(0, -0.98, -0.12); BO.L1 = 0.62; BO.L2 = 0.98; const s = BO.seg = group(BOU, [BO.P.x, BO.P.y, BO.P.z]); BO.sec = gear(s, gearShape(0.84, 17, 0.1, 0.07, 58 * DEG, 64 * DEG), 0.08, MATS.brass); rod(s, [0, 0, 0], [-BO.L1, 0, 0], 0.045, MATS.brass); cy(s, 0.075, 0.2, MATS.shaft, [0, 0, 0], 'z', undefined, 20); cy(s, 0.06, 0.16, MATS.shaft, [-BO.L1, 0, 0], 'z', undefined, 16); BO.link = rod(BOU, [0, 0, 0], [0, 1, 0], 0.036, MATS.bolt); BO.tip = cy(BOU, 0.075, 0.42, MATS.shaft, [0, 0, 0], 'z', undefined, 16);
  BO.pin = group(BOU, [0, 0, -0.12]); gear(BO.pin, gearShape(0.14, 10, 0.07, 0.03), 0.16, MATS.shaft); { const p = []; for (let i = 0; i <= 160; i++) { const u = i / 160; p.push(V((0.17 + 0.32 * u) * Math.cos(u * TAU * 4), (0.17 + 0.32 * u) * Math.sin(u * TAU * 4), -0.22)); } BOU.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 220, 0.011, 5), MATS.shaft)); }
  BO.nd = group(BOU, [0, 0, 0.2]); const sh = new T.Shape(); [[-0.42, -0.06], [1.3, -0.045], [1.85, 0], [1.3, 0.045], [-0.42, 0.06]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p)); const nm = mesh(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), mStd('#e0364b', { roughness: 0.4 }), BO.nd); nm.castShadow = true; cy(BO.nd, 0.12, 0.1, HUB, [0, 0, 0.02], 'z', undefined, 24); BO.ang0 = null;
}
function bourdon(p) {                                                            // p in psi
  const k = 0.095 * p / 100, sp = BO.span * (1 - k), Rk = BO.R / (1 - k), c0 = V(BO.R * Math.cos(BO.a0), BO.R * Math.sin(BO.a0), 0), cx = c0.x - Rk * Math.cos(BO.a0), cyy = c0.y - Rk * Math.sin(BO.a0), P = BO.g.attributes.position; let q = 0; const ea = 0.075 + 0.075 * p / 100, eb = 0.27 - 0.05 * p / 100;
  for (let i = 0; i <= BO.NU; i++) { const a = BO.a0 + sp * i / BO.NU, f = i > BO.NU - 3 ? Math.sqrt(Math.max(0, (BO.NU - i) / 3)) : 1; for (let j = 0; j <= BO.NV; j++) { const b = j / BO.NV * TAU, r = Rk + ea * f * Math.cos(b); P.setXYZ(q++, cx + r * Math.cos(a), cyy + r * Math.sin(a), BO.z + eb * f * Math.sin(b)); } } P.needsUpdate = true; BO.g.computeVertexNormals();
  const a = BO.a0 + sp, tip = V(cx + Rk * Math.cos(a), cyy + Rk * Math.sin(a), 0); BO.tip.position.set(tip.x, tip.y, BO.z + 0.14); BO.tp = tip;
  const dx = tip.x - BO.P.x, dy = tip.y - BO.P.y, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx) + Math.acos(clamp((BO.L1 * BO.L1 + d * d - BO.L2 * BO.L2) / (2 * BO.L1 * d), -1, 1)); const e = V(BO.P.x + BO.L1 * Math.cos(th), BO.P.y + BO.L1 * Math.sin(th), 0);
  const v = V(e.x - tip.x, e.y - tip.y, 0), L = v.length(); BO.link.position.set((e.x + tip.x) / 2, (e.y + tip.y) / 2, -0.05); BO.link.scale.y = L; BO.link.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); return th;
}
{ const a = bourdon(0), b = bourdon(100); BO.th0 = a; BO.th1 = b; BO.sec.rotation.z = Math.PI - (a + b) / 2; }   // in Skalenmitte zeigt das Segment auf das Ritzel
draw.bou = function (dt) { BO.p = BO.p === undefined || !dt ? S.psi : BO.p + (S.psi - BO.p) * (1 - Math.exp(-dt / 0.22)); const th = bourdon(BO.p), u = (th - BO.th0) / (BO.th1 - BO.th0); BO.seg.rotation.z = th - Math.PI; BO.nd.rotation.z = (225 - 270 * u) * DEG; BO.pin.rotation.z = BO.nd.rotation.z; };

/* ---------- Siliziumsensor ---------- */
const SO = {}; {
  const W = 4.4, die = mStd('#59667a', { metalness: 0.55, roughness: 0.28 }); rbox(SOL, 6.4, 0.3, 5.0, MATS.plastic, [-1.7, -1.75, 0], null, 0.2, 0.06);
  // Rahmen aus Silizium, vorn aufgeschnitten: dünne Membran über der Bohrung
  const wall = (w, h, d, x, y, z) => box(SOL, w, h, d, die, [x, y, z]); wall(0.95, 1.4, 4, -3.45 - 0.0, -0.85, 0); wall(0.95, 1.4, 4, 0.05, -0.85, 0); wall(2.6, 1.4, 0.8, -1.7, -0.85, -1.6);
  const n = 26, g = new T.PlaneGeometry(2.62, 3.2, n, n); g.rotateX(-Math.PI / 2); SO.g = g; SO.base = g.attributes.position.array.slice(); const m = new T.Mesh(g, mStd('#8ea2bd', { metalness: 0.6, roughness: 0.22, side: T.DoubleSide })); m.position.set(-1.7, -0.14, 0.4); m.castShadow = m.receiveShadow = true; SOL.add(m); SO.m = m;
  // vier Widerstände als Mäander: zwei am Rand (gedehnt), zwei in der Mitte (gestaucht)
  SO.res = [[-1.12, 0], [1.12, 0], [-0.22, 1], [0.22, 1]].map(([x, k]) => { const p = []; for (let i = 0; i < 7; i++) { const z = -0.42 + i * 0.14; p.push(i % 2 ? [x + 0.11, 0, z] : [x - 0.11, 0, z], i % 2 ? [x - 0.11, 0, z] : [x + 0.11, 0, z]); } const mat = mStd('#ffd23d', { emissive: '#ffd23d', emissiveIntensity: 0.15, roughness: 0.4 }), geo = new T.TubeGeometry(way(p, 0.03), 150, 0.026, 6), q = new T.Mesh(geo, mat); q.position.copy(m.position); q.position.y += 0.04; SOL.add(q); return { q, mat, k, x, base: geo.attributes.position.array.slice() }; });
  for (const [x, z] of [[-3.5, -1.2], [-3.5, 1.2], [0.1, -1.2], [0.1, 1.2]]) { rbox(SOL, 0.4, 0.05, 0.4, MATS.brass, [x, -0.13, z], null, 0.04, 0.01); hose(SOL, [[x, -0.1, z], [x + (x < -1 ? -0.4 : 0.4), 0.55, z], [x + (x < -1 ? -1.0 : 0.95), -0.2, z], [x + (x < -1 ? -1.05 : 1.0), -1.6, z]], 0.028, MATS.brass, 0.4); }
  SO.gas = gas(SOL, 190, 0, 1.15, 1.25, '#f0a52a', 0.036); SO.gas.im.position.set(-1.7, -0.92, 0.2); cy(SOL, 0.5, 1.5, MATS.cast, [-1.7, -2.6, 0]); SO.fl = cur(SOL, [line3([-1.7, -4.2, 0.9], [-1.7, -1.95, 0.9])], { col: '#ffb020', size: 0.17 });
  SO.bd = board(SOL, [3.75, 0.2, 0], 3.9, 3.9);
}
/* Brücke zeichnen. r: Namen, Werte und Farbe der vier Arme, u: Spannung der Diagonale */
function bridge(x, W, H, o) {
  const c = [W / 2, 1.55], a = 1.08, A = [c[0], c[1] - a], B = [c[0] + a, c[1]], C0 = [c[0], c[1] + a], D = [c[0] - a, c[1]], arm = (p, q, k) => { const u = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...u), n = [-u[1] / L, u[0] / L], P = [p]; for (let i = 0; i <= 8; i++) { const t = 0.3 + 0.4 * i / 8, s = i === 0 || i === 8 ? 0 : i % 2 ? 0.1 : -0.1; P.push([p[0] + u[0] * t + n[0] * s, p[1] + u[1] * t + n[1] * s]); } P.push(q); ln(x, P, o.r[k][2], 0.05); };
  ln(x, [A, [A[0], 0.28], [0.3, 0.28], [0.3, C0[1] + 0.16], [C0[0], C0[1] + 0.16], C0], '#8fa0b8', 0.03); arm(D, A, 0); arm(A, B, 1); arm(D, C0, 2); arm(C0, B, 3); x.fillStyle = '#0d1420'; x.fillRect(0.05, 1.3, 0.5, 0.5); tx(x, o.ub, 0.3, 1.55, 0.2, '#8fa0b8');
  ln(x, [D, B], '#4be08a', 0.03); x.fillStyle = '#0d1420'; x.beginPath(); x.arc(c[0], c[1], 0.33, 0, TAU); x.fill(); x.strokeStyle = '#4be08a'; x.lineWidth = 0.035; x.stroke(); tx(x, 'V', c[0], c[1], 0.3, '#4be08a'); const Q = [[-0.85, -0.8, 'right'], [0.85, -0.8, 'left'], [-0.85, 0.85, 'right'], [0.85, 0.85, 'left']]; o.r.forEach((r, k) => { tx(x, r[0], c[0] + Q[k][0] * 0.95, c[1] + Q[k][1] - 0.08, 0.17, r[2], Q[k][2]); tx(x, r[1], c[0] + Q[k][0] * 0.95, c[1] + Q[k][1] + 0.13, 0.17, '#eaf1fb', Q[k][2], 600); });
  tx(x, o.big, W / 2, H - 0.62, 0.4, o.col || '#4be08a', 'center', 800); tx(x, o.small, W / 2, H - 0.24, 0.19, '#aeb9c8', 'center', 600);
}
draw.sol = function (dt) {
  SO.p = SO.p === undefined || !dt ? S.sp : SO.p + (S.sp - SO.p) * (1 - Math.exp(-dt / 0.2)); const k = SO.p / 100, r = R.cell(SO.p), P = SO.g.attributes.position, w = (x, z) => 0.5 * k * Math.pow(Math.max(0, 1 - (x / 1.31) * (x / 1.31)), 2) * Math.pow(Math.max(0, 1 - Math.pow((z - 0.0) / 2.4, 2)), 1);
  for (let i = 0; i < P.count; i++) P.setY(i, w(SO.base[i * 3], SO.base[i * 3 + 2])); P.needsUpdate = true; SO.g.computeVertexNormals(); for (const e of SO.res) { const p = e.q.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, e.base[i * 3 + 1] + w(e.base[i * 3], e.base[i * 3 + 2])); p.needsUpdate = true; e.mat.color.copy(lin(e.k ? '#58b7ff' : '#ff8a5a')); e.mat.emissive.copy(lin(e.k ? '#1f7fe0' : '#ff5a2a')); e.mat.emissiveIntensity = 0.15 + 0.9 * k; }
  SO.gas.set(0.12 + 0.88 * k, dt); SO.fl.i = 0.15 + k; const key = Math.round(r.mv * 5); SO.bd.draw(key, (x, W, H) => bridge(x, W, H, { ub: '5 V', big: f1(r.mv) + ' mV', small: 'digital value ' + fmt(r.code) + ' of 4,095', r: [['Middle', fmt(r.r1) + ' Ω', '#58b7ff'], ['Edge', fmt(r.r2) + ' Ω', '#ff8a5a'], ['Edge', fmt(r.r2) + ' Ω', '#ff8a5a'], ['Middle', fmt(r.r1) + ' Ω', '#58b7ff']] }));
};
