// Luftweg vor dem Vergaser: Filter, Luftkasten mit Klappe, Heizmantel um das Auspuffrohr, Schlauch. Dazu das Rohr zu den Zylindern.
const AIR = new T.Group(); scene.add(AIR); const AB = {}; const SHEET = new T.MeshStandardMaterial({ color: lin('#c9d0d7'), metalness: 0.8, roughness: 0.36, side: T.DoubleSide });
(function () {
  const g = AIR, y0 = -13.6, y1 = -7.1, d = 3.3, w = (x0, ya, x1, yb, z0, z1, mat) => rbox(g, x1 - x0, yb - ya, (z1 === undefined ? 0 : z1) - z0, mat || SHEET, [(x0 + x1) / 2, (ya + yb) / 2, (z0 + (z1 === undefined ? 0 : z1)) / 2], null, 0.03, 0.02);
  // Kasten: Boden, Deckel, Rückwand, Rahmen links und rechts
  w(-5.4, y0 - 0.16, 5.4, y0, -d); w(-5.4, y1, -2.35, y1 + 0.16, -d); w(2.35, y1, 5.4, y1 + 0.16, -d); w(-2.4, y1, 2.4, y1 + 0.16, -d, -2.3); w(-5.4, y0, 5.4, y1, -d - 0.12, -d);
  for (const s of [-1, 1]) { const a = s < 0 ? -5.4 : 5.24; w(a, y0, a + 0.16, -12.2, -d); w(a, -8.3, a + 0.16, y1, -d); }
  halfRev(g, [[2.27, 0], [2.42, 0], [2.42, 0.9], [2.27, 0.9]], SHEET, [0, -7.1], 90); halfRev(g, [[2.27, 0], [3.3, 0], [3.3, 0.14], [2.27, 0.14]], MATS.rubber, [0, -6.36], 90);
  // Filter: gefaltetes Papier im Rahmen
  const zz = new T.Shape(), n = 13, H = 4.0, ya = -12.25; zz.moveTo(-7.5, ya); for (let i = 0; i <= n * 2; i++) zz.lineTo(i % 2 ? -5.8 : -7.5, ya + H * i / (n * 2)); for (let i = n * 2; i >= 0; i--) zz.lineTo((i % 2 ? -5.8 : -7.5) + 0.1, ya + H * i / (n * 2)); const fg = new T.ExtrudeGeometry(zz, { depth: 2.9, bevelEnabled: false }); fg.translate(0, 0, -2.95); const fm = new T.Mesh(fg, new T.MeshStandardMaterial({ color: lin('#e2a64c'), roughness: 0.9, metalness: 0, side: T.DoubleSide })); shadow(fm); g.add(fm);
  w(-7.8, ya - 0.35, -5.4, ya - 0.05, -d + 0.1, 0, MATS.rubber); w(-7.8, ya + H + 0.05, -5.4, ya + H + 0.35, -d + 0.1, 0, MATS.rubber); w(-7.8, ya - 0.3, -5.4, ya + H + 0.3, -d, -d + 0.2, MATS.rubber);
  // Schlageis auf dem Filter
  const im = ICE.mat, nx = 26, ny = 40, P = [], ind = [], B = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const z = -2.95 * i / nx, y = lerp(ya, ya + H, j / ny), e = Math.min(1, (j / ny) * 9, (1 - j / ny) * 9); B.push([y, z, e * (0.35 + 0.8 * NZ(3, y * 1.6 + 7, z * 1.6 + 9) + 0.3 * NZ(5, y * 5 + 3, z * 5 + 11))]); P.push(-7.5, y, z); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ind.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } const ig = new T.BufferGeometry(); ig.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ig.setIndex(ind); const ice = new T.Mesh(ig, im); ice.frustumCulled = false; g.add(ice); const cp = new T.BufferGeometry(), cpP = new Float32Array((ny + 1) * 6), ci = []; for (let j = 0; j < ny; j++) ci.push(j * 2, j * 2 + 1, j * 2 + 3, j * 2, j * 2 + 3, j * 2 + 2); cp.setAttribute('position', new T.BufferAttribute(cpP, 3)); cp.setIndex(ci); const cap = new T.Mesh(cp, im); cap.frustumCulled = false; g.add(cap); let li = -1;
  AB.filterIce = a => { ice.visible = cap.visible = a > 0.02; if (!ice.visible || Math.abs(a - li) < 0.01) return; li = a; const q = ig.attributes.position; for (let i = 0; i < B.length; i++) q.setX(i, -7.52 - B[i][2] * a * 1.5); for (let j = 0; j <= ny; j++) { const b = B[j * (nx + 1)]; cpP.set([-7.52, b[0], 0, -7.52 - b[2] * a * 1.5, b[0], 0], j * 6); } q.needsUpdate = cp.attributes.position.needsUpdate = true; ig.computeVertexNormals(); cp.computeVertexNormals(); };
  // Klappe für die Vergaservorwärmung
  AB.flap = group(g, [0, -13.4, 0]); rbox(AB.flap, 0.16, 6.35, 3.1, KNOBK, [0, 3.2, -1.6], null, 0.05, 0.03); rbox(AB.flap, 0.3, 6.1, 0.12, MATS.rubber, [0, 3.2, -0.04], null, 0.05, 0.02); rod(AB.flap, [0, 0, -3.2], [0, 0, 0.12], 0.22, MATS.shaft, 20);
  // Auspuffrohr mit Heizmantel
  AB.hot = new T.MeshStandardMaterial({ color: lin('#8a7466'), metalness: 0.8, roughness: 0.4, emissive: lin('#ff4a12'), emissiveIntensity: 0.3, side: T.DoubleSide }); const X = 14.2, half = (p, m, y) => halfRev(g, p, m, [X, y], 90, { cut: AB.hot === m ? new T.MeshStandardMaterial({ color: lin('#b98a6a'), metalness: 0.6, roughness: 0.45, side: T.DoubleSide }) : undefined });
  half([[1.15, 0], [1.32, 0], [1.32, 15.8], [1.15, 15.8]], AB.hot, -9.2); for (let i = 0; i < 6; i++) half([[1.32, 0], [1.75, 0.04], [1.75, 0.12], [1.32, 0.16]], AB.hot, -3.2 + i * 1.25);
  half([[2.45, 0], [2.6, 0], [2.6, 8.7], [2.45, 8.7]], SHEET, -4.6); half([[1.32, 0], [2.6, 0], [2.6, 0.15], [1.32, 0.15]], SHEET, -4.75); half([[1.95, 0], [2.6, 0], [2.6, 0.15], [1.95, 0.15]], SHEET, 4.1);
  AB.hose = way([[X - 1.9, -3.4, -0.5], [X - 4.2, -3.6, -0.5], [X - 4.6, -7.4, -0.5], [X - 5.6, -10.2, -0.3], [5.3, -10.25, -0.3]], 1.5); duct(g, AB.hose, 1.0, '#ff9a5c', { solid: mStd('#c2542c', { roughness: 0.75, metalness: 0 }), bands: [0.02, 0.985] });
  { const c = AB.hose, L = c.getLength(), k = Math.round(L / 0.42), gm = new T.TorusGeometry(1.0, 0.05, 8, 36), ih = new T.InstancedMesh(gm, mStd('#d2703f', { roughness: 0.7, metalness: 0.1 }), k), o = new T.Object3D(); for (let i = 0; i < k; i++) { const u = (i + 0.5) / k; o.position.copy(c.getPointAt(u)); o.quaternion.setFromUnitVectors(V(0, 0, 1), c.getTangentAt(u)); o.updateMatrix(); ih.setMatrixAt(i, o.matrix); } g.add(ih); }
  // Rohr zu den Zylindern
  duct(g, way([[0, 6.3, 0], [0, 10.4, 0]], 0.2), 2.02, '#dfeefc', { solid: MATS.cast, bands: [0.03] }); half([[1.15, 0], [1.75, 0], [1.75, 0.3], [1.15, 0.3]], MATS.bolt, 6.6);
  // Strömung
  const ln = (a, sp, k) => { const L = []; for (let i = 0; i < k; i++) { const q = (i / (k - 1) - 0.5) * 2; L.push(way(a.map(p => [p[0] + (p[3] || 0) * q * sp, p[1] + (p[4] === undefined ? 1 : p[4]) * q * sp, (p[2] === undefined ? -0.5 : p[2])]), 1.4)); } return L; };
  AB.cold = flow(g, ln([[-13.2, -10.2, 0], [-7.6, -10.2, 0], [-5, -10.2, 0], [-1.6, -9.6, 0, 0.9, 0.5], [0, -7.0, 0, 1, 0]], 1.55, 5), { n: 90, size: 0.34, v: 7, rad: 0.25, seed: 5 });
  AB.warm = flow(g, ln([[5.2, -10.25, -0.2], [2.4, -9.8, -0.1, 0.4, 0.8], [0, -7.0, 0, -1, 0]], 1.1, 4), { n: 36, size: 0.34, v: 7, rad: 0.2, seed: 6 });
  AB.hoseF = flow(g, AB.hose, { n: 46, size: 0.32, v: 6.5, rad: 0.62, seed: 7 });
  AB.muffF = flow(g, [[-1, -0.2], [1, -0.2], [0, -1.6]].map(([s, z]) => way([[X + s * 1.65, 6.6, z], [X + s * 2.05, 3.6, z], [X + s * 2.05, -2.0, z], s < 0 || !s ? [X - 1.9, -3.4, -0.5] : [X + 1.4, -3.9, -1.2], [X - 2.0, -3.5, -0.6]], 0.8)), { n: 48, size: 0.3, v: 5, rad: 0.16, seed: 8 });
  AB.exF = flow(g, way([[X, 6.6, -0.1], [X, -9.0, -0.1]], 0.2), { n: 40, size: 0.42, v: 12, rad: 0.6, col: '#ff6a2a', seed: 9 });
})();
let flapG = null;
function setAir(e, s, dt) {
  const a = e.a, q = clamp(a.mdot / 0.11, 0, 1), h = s.heat, ex = e.lit ? 1 : 0; flapG = flapG === null || !dt ? h : flapG + (h - flapG) * (1 - Math.exp(-dt / 0.25)); AB.flap.rotation.z = lerp(-23.5, 23.5, flapG) * DEG;
  const v = q > 0.003 ? 0.25 + q : 0; AB.cold.v = h > 0.97 ? 0 : v; AB.cold.dens = 1 - h; AB.cold.set([[0, hx(s.T)]]); AB.warm.v = h < 0.03 ? 0 : v; AB.warm.dens = h; AB.hoseF.v = AB.muffF.v = h < 0.03 ? 0.0 : v * h; const tw = s.T + e.muff; AB.warm.set([[0, hx(tw)]]); AB.hoseF.set([[0, hx(tw)]]); AB.muffF.set([[0, hx(s.T)], [0.3, hx(s.T)], [0.85, hx(tw)], [1, hx(tw)]]); AB.exF.v = ex * (0.3 + q * 0.8); AB.exF.dens = clamp(0.3 + q, 0, 1); AB.hot.emissiveIntensity = 0.04 + 0.42 * clamp(e.muff / 62, 0, 1);
  AB.filterIce(e.imp);
}
