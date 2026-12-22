/* H125, Teil 15: Kabine und Cockpit. Der Pilot sitzt rechts. Instrumentenbrett nach dem Cockpitbild von Airbus: links Reserveinstrument, in der Mitte VEMD, rechts PFD/ND, oben Drehzahlmesser und Warntafel. */
const P_FLOOR = part('floor', 'cabin'), P_SEATS = part('seats', 'cabin'), P_BENCH = part('rear-bench', 'cabin'), P_PANEL = part('panel', 'cabin'), P_CONS = part('console', 'cabin');
const P_CYC = part('cyclic', 'ctl'), P_COL = part('collective', 'ctl'), P_PED = part('pedals', 'ctl');
let PANEL = null;
(function () {
  /* Boden und Rückwand */
  const F = P_FLOOR.g, pos = [], idx = [], n = 30; for (let i = 0; i <= n; i++) { const x = lerp(3.12, 0.44, i / n), y = 0.945 + 0.05 * sstep(2.5, 3.1, x), w = Math.max(0.02, fusHalf(x, y) - 0.035); pos.push(x, y, -w, x, y, w); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); F.add(mesh(g, MAT.floor)); }
  { const s = new T.Shape(); for (let k = 0; k <= 48; k++) { const p = fusPt(0.44, k / 48 * TAU), z = p.z * 0.955, y = Math.max(0.945, 1.4 + (p.y - 1.4) * 0.955); k ? s.lineTo(-z, y) : s.moveTo(-z, y); } const g = new T.ShapeGeometry(s); g.rotateY(PI / 2); F.add(mesh(g, MAT.inner, 0.44, 0, 0)); }
  [1, -1].forEach(s => [0.30, 0.54].forEach(z => F.add(box(0.62, 0.016, 0.022, MAT.alu, 1.72, 0.953, s * z))));
  /* Sitze mit hoher Lehne */
  const cushion = (g, w, pts, mat) => { const r = pts.map(([x, y, t, a, k]) => { const o = [], c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < 24; j++) { const q0 = j / 24 * TAU, u = Math.sign(Math.cos(q0)) * Math.pow(Math.abs(Math.cos(q0)), 0.45) * t / 2, z = Math.sign(Math.sin(q0)) * Math.pow(Math.abs(Math.sin(q0)), 0.45) * w * k / 2; o.push(V(x - s * u, y + c * u, z)); } return o; }); g.add(mesh(loft(r, { solid: true, capA: true, capB: true }), mat)); };
  const seat = (x, z, w, host, hi, mat) => { const g = new T.Group(); g.position.set(x, 0, z); host.add(g);
    cushion(g, w, [[0.24, 1.265, 0.06, 0.1, 0.9], [0.21, 1.27, 0.12, 0.06, 1], [0.0, 1.26, 0.13, 0, 1], [-0.20, 1.25, 0.13, -0.05, 1], [-0.24, 1.25, 0.10, -0.1, 0.96]], mat);
    cushion(g, w, [[-0.21, 1.22, 0.10, 1.75, 0.96], [-0.235, 1.35, 0.13, 1.72, 1], [-0.275, 1.62, 0.12, 1.72, 1], [-0.31, 1.84, 0.10, 1.72, 0.92], ...(hi ? [[-0.325, 1.90, 0.08, 1.72, 0.62], [-0.345, 2.02, 0.09, 1.72, 0.58], [-0.36, 2.12, 0.06, 1.72, 0.5]] : [[-0.32, 1.90, 0.06, 1.72, 0.8]])], mat);
    if (hi) { [1, -1].forEach(s => { g.add(rod(V(0.12, 0.96, s * 0.16), V(-0.10, 1.20, s * 0.17), 0.013, MAT.alu, 8)); g.add(rod(V(-0.18, 0.96, s * 0.16), V(-0.18, 1.20, s * 0.17), 0.013, MAT.alu, 8)); g.add(mesh(sweep([V(-0.21, 1.83, s * 0.07), V(-0.18, 1.70, s * 0.08), V(-0.14, 1.45, s * 0.05), V(-0.06, 1.345, s * 0.02)], t => 0.011, 5), MAT.black)); }); g.add(box(0.05, 0.02, 0.05, MAT.alu, -0.05, 1.345, 0)); } else [1, -1].forEach(s => g.add(mesh(sweep([V(-0.20, 1.83, s * 0.10), V(-0.16, 1.60, s * 0.09), V(-0.10, 1.345, s * 0.05)], 0.010, 5), MAT.black)));
  };
  [0.42, -0.42].forEach(z => seat(1.66, z, 0.47, P_SEATS.g, true, MAT.seat)); [0.61, 0.205, -0.205, -0.61].forEach(z => seat(0.80, z, 0.39, P_BENCH.g, false, MAT.seat)); [1, -1].forEach(s => P_BENCH.g.add(box(0.44, 0.22, 0.74, MAT.floor, 0.78, 1.06, s * 0.41)));

  /* Instrumentenbrett: Haube und Tafel, nach hinten zum Piloten geneigt */
  const B = P_PANEL.g, G = new T.Group(); G.position.set(2.50, 1.16, 0.06); G.rotation.z = -0.13; B.add(G);
  const W = 0.98, HH = 0.52, arch = (z, k) => { const u = Math.abs(z) / (W / 2 * k); return HH * k * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 1 / 2.4); }, outline = (k, x) => { const r = []; for (let i = 0; i <= 40; i++) { const a = PI * i / 40, z = W / 2 * k * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.5); r.push(V(x, arch(z, k) + (k - 1) * -0.0, z)); } return r; };
  B.userData.G = G; G.add(mesh(loft([outline(1.10, -0.15), outline(1.115, -0.12), outline(1.09, 0.02), outline(1.0, 0.20), outline(0.72, 0.34)], { open: true }), MAT.panel)); G.children[0].material = MAT.trimd;
  G.add(mesh(loft([outline(1.10, -0.15), outline(1.06, -0.149), outline(1.03, 0.0)], { open: true }), MAT.trimd));
  { const s = new T.Shape(); outline(1.05, 0).forEach((p, i) => i ? s.lineTo(-p.z, p.y) : s.moveTo(-p.z, p.y)); s.closePath(); const g = new T.ShapeGeometry(s); g.rotateY(-PI / 2); g.scale(1, 1, -1); const m = mesh(g, MAT.trimd, 0, 0, 0); m.material = MAT.trimd; G.add(m); }
  const cn = document.createElement('canvas'); cn.width = 1568; cn.height = 832; const tx = new T.CanvasTexture(cn); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; PANEL = { cn, tx, g: cn.getContext('2d') };
  { const s = new T.Shape(); outline(0.985, 0).forEach((p, i) => i ? s.lineTo(p.z, p.y) : s.moveTo(p.z, p.y)); s.closePath(); const g = new T.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / HH); g.rotateY(-PI / 2); const m = mesh(g, new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6, side: T.DoubleSide }), -0.004, 0, 0); m.userData.keep = true; G.add(m); }
  /* Knöpfe und Rahmen, räumlich */
  const pz = u => (u - 0.5) * W, py = v => (1 - v) * HH; [[0.385, 0.75], [0.56, 0.96], [0.56, 0.99]].forEach(() => {}); [[0.905, 0.915], [0.585, 0.92], [0.415, 0.19], [0.455, 0.19]].forEach(([u, v]) => G.add(rod(V(-0.004, py(v), pz(u)), V(-0.024, py(v), pz(u)), 0.011, MAT.black, 14)));
  /* Mittelkonsole mit Schaltern; Fuss unter dem Brett */
  const C = P_CONS.g; C.add(mesh(loft([[2.56, 0.95, 1.18, 0.17], [2.40, 0.95, 1.20, 0.17], [2.18, 0.95, 1.13, 0.15], [1.78, 0.95, 1.08, 0.12], [1.72, 0.95, 1.05, 0.11]].map(([x, a, b, w]) => [V(x, a, -w), V(x, b, -w * 0.95), V(x, b, w * 0.95), V(x, a, w)]), { solid: true, capA: true, capB: true }), MAT.panel));
  const ct = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#25292e'; g.fillRect(0, 0, w, h); for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { g.fillStyle = '#0f1114'; g.fillRect(14 + c * 60, 16 + r * 54, 48, 40); g.fillStyle = ['#7fd36b', '#e3eaf0', '#e3eaf0', '#f4c838'][(r * 3 + c) % 4]; g.font = '700 13px Arial'; g.textAlign = 'center'; g.fillText(['BATT', 'GENE', 'PITOT', 'HYD', 'LAND', 'NAV', 'STROBE', 'HORN', 'FUEL P', 'AVION', 'INST', 'CAB'][(r * 4 + c) % 12], 38 + c * 60, 40 + r * 54); } });
  { const g = new T.PlaneGeometry(0.21, 0.40); g.rotateX(-PI / 2); g.rotateY(PI / 2 + PI); const m = mesh(g, new T.MeshStandardMaterial({ map: ct, roughness: 0.7 }), 1.985, 1.1105, 0); m.rotation.z = 0.127; C.add(m); }
  C.add(rod(V(2.30, 1.17, -0.05), V(2.29, 1.195, -0.05), 0.022, MAT.black, 16));

  /* Steuerknüppel (Knüppel, Blattverstellhebel, Pedale), doppelt, mechanisch verbunden */
  MOV.cyc = []; MOV.col = []; MOV.ped = [];
  [0.42, -0.42].forEach((z, i) => {
    const c = new T.Group(); c.position.set(2.16, 0.97, z); P_CYC.g.add(c); MOV.cyc.push(c); c.add(mesh(sweep(rline([[0, 0, 0], [0.09, 0.16, 0], [0.05, 0.32, 0], [-0.09, 0.42, 0], [-0.105, 0.47, 0]], 0.10, 8), 0.015, 10), MAT.black)); c.add(rod(V(-0.105, 0.45, 0), V(-0.120, 0.585, 0), 0.020, MAT.rubber, 14, 0.024)); c.add(box(0.05, 0.035, 0.055, MAT.black, -0.118, 0.60, 0)); c.add(ball(0.008, MAT.redm, -0.144, 0.605, 0.015)); c.add(ball(0.008, MAT.knob, -0.144, 0.605, -0.015)); c.add(rod(V(0, -0.02, 0), V(0, 0.05, 0), 0.036, MAT.rubber, 16, 0.02));
    const l = new T.Group(); l.position.set(1.42, 1.06, z - 0.265); P_COL.g.add(l); MOV.col.push(l); l.add(rod(V(0, 0, 0), V(0.42, 0.10, 0), 0.015, MAT.black, 12)); l.add(rod(V(0.37, 0.088, 0), V(0.52, 0.124, 0), 0.022, MAT.rubber, 16)); l.add(rod(V(0.52, 0.124, 0), V(0.56, 0.134, 0), 0.027, MAT.black, 16)); l.add(box(0.05, 0.03, 0.05, MAT.black, 0.575, 0.150, 0));
    [0.105, -0.105].forEach((dz, k) => { const p = new T.Group(); p.position.set(2.72, 0.99, z + dz); P_PED.g.add(p); MOV.ped.push([p, k ? -1 : 1]); p.add(rod(V(0, 0, 0), V(0, 0.17, 0), 0.011, MAT.alu, 10)); p.add(box(0.016, 0.085, 0.085, MAT.grip, -0.014, 0.17, 0)); p.add(box(0.03, 0.012, 0.10, MAT.alu, -0.018, 0.125, 0)); });
    P_PED.g.add(rod(V(2.72, 0.99, z - 0.15), V(2.72, 0.99, z + 0.15), 0.014, MAT.steel, 10));
  });
  /* Überkopf: Rotorbremse und Kraftstoffhahn an der Decke */
  C.add(box(0.44, 0.03, 0.20, MAT.panel, 1.50, 2.425, 0)); [[0.05, MAT.redm], [-0.05, MAT.yel]].forEach(([z, m]) => { C.add(rod(V(1.60, 2.40, z), V(1.72, 2.36, z), 0.007, MAT.steel, 8)); C.add(ball(0.016, m, 1.73, 2.355, z)); });
})();
function setControls(E) {
  MOV.cyc.forEach(g => g.rotation.set(E.lat * 0.20, 0, -E.lon * 0.20)); MOV.col.forEach(g => { g.rotation.z = 0.42 * E.coll; }); MOV.ped.forEach(([g, s]) => { g.position.x = 2.72 + s * E.pedShow * 0.07; });
}
