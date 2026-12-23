// Die Hilfsturbine, längs aufgeschnitten (Dezimeter). Von vorn (−x) nach hinten: Generator und Anlasser, Getriebe, Lastverdichter mit
// Leitschaufeln, Einlasskammer, Verdichter, Gegenstrombrennkammer um die zweistufige Turbine herum, Abgasrohr bis zur Heckspitze.
const APUG = group(scene), HALF = { a0: Math.PI / 2, len: Math.PI };
const ax = o => { o.rotation.z = -Math.PI / 2; return o; };                   // Drehkörper: eigene y-Achse wird zu x
const M_ACT = mStd('#2a56b8', { roughness: 0.45, metalness: 0.1 }), steelCut = MATS.iron.clone(), copCut = M.copper.clone(); steelCut.side = copCut.side = T.DoubleSide;
const AP = { spin: group(APUG) };
/* Radialrad: hub und shr als [r, x]; Achse x, x wächst nach hinten */
function impeller(hub, shr, n, wrap, mat, back, o) {
  o = o || {}; const g = new T.Group(), M0 = 16, K = 5, th = o.th || 0.028, at = (L, u) => { const x = u * (L.length - 1), i = Math.min(L.length - 2, x | 0), w = x - i, P = k => L[clamp(i + k, 0, L.length - 1)], c = q => 0.5 * (2 * P(0)[q] + (P(1)[q] - P(-1)[q]) * w + (2 * P(-1)[q] - 5 * P(0)[q] + 4 * P(1)[q] - P(2)[q]) * w * w + (3 * P(0)[q] - P(-1)[q] - 3 * P(1)[q] + P(2)[q]) * w * w * w); return [c(0), c(1)]; };
  const pos = [], idx = []; const blade = (a0, u0) => { const b0 = pos.length / 3; for (const s of [-1, 1]) for (let i = 0; i <= M0; i++) for (let k = 0; k <= K; k++) { const u = lerp(u0, 1, i / M0), h = at(hub, u), q = at(shr, u), v = k / K, r = lerp(h[0], q[0], v), a = a0 + wrap(u) + s * th * (1 - 0.5 * v) / Math.max(0.4, r); pos.push(lerp(h[1], q[1], v), r * Math.cos(a), r * Math.sin(a)); }
    const W = K + 1, b = b0 + (M0 + 1) * W; for (let i = 0; i < M0; i++) for (let k = 0; k < K; k++) { const p = b0 + i * W + k, q = b + i * W + k; idx.push(p, p + 1, p + W, p + 1, p + W + 1, p + W, q, q + W, q + 1, q + 1, q + W, q + W + 1); }
    for (let i = 0; i < M0; i++) { const p = b0 + i * W + K, q = b + i * W + K; idx.push(p, q, p + W, q, q + W, p + W); } for (const i of [0, M0]) for (let k = 0; k < K; k++) { const p = b0 + i * W + k, q = b + i * W + k; idx.push(p, q, p + 1, q, q + 1, p + 1); } };
  for (let i = 0; i < n; i++) { blade(i / n * TAU, 0); if (o.split) blade((i + 0.5) / n * TAU, 0.36); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const m = new T.Mesh(G, mat); m.castShadow = true; g.add(m);
  const pr = []; for (let i = 0; i <= 20; i++) pr.push(at(hub, i / 20)); pr.push([hub[hub.length - 1][0], back], [0.2, back], [0.2, hub[0][1]]); add(g, ax(rev(pr, mat, { seg: 56, crease: 40 }))); return g;
}
/* Schaufelkranz um die x-Achse: n Blätter zwischen r0 und r1, Sehne c, Anstellung st */
function vanes(parent, x, r0, r1, n, c, st, mat, o) {
  o = o || {}; const s = new T.Shape(); s.moveTo(-c / 2, 0); s.quadraticCurveTo(-c * 0.15, c * 0.24, c / 2, 0.01); s.quadraticCurveTo(-c * 0.05, c * 0.1, -c / 2, 0); const g = new T.ExtrudeGeometry(s, { depth: r1 - r0, bevelEnabled: false, curveSegments: 6 }), im = new T.InstancedMesh(g, mat, n), O = new T.Object3D(), Q = new T.Quaternion(); let k = 0;
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; if (o.half && Math.sin(a) > 0.02) { continue; } O.position.set(x, r0 * Math.cos(a), r0 * Math.sin(a)); O.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(1, 0, 0), V(0, Math.sin(a), -Math.cos(a)), V(0, Math.cos(a), Math.sin(a)))); Q.setFromAxisAngle(V(0, 0, 1), st); O.quaternion.multiply(Q); O.updateMatrix(); im.setMatrixAt(k++, O.matrix); }
  im.count = k; im.castShadow = true; parent.add(im); return im;
}
const MX = {
  comp: new T.MeshStandardMaterial({ color: lin('#cdd6de'), metalness: 0.88, roughness: 0.27, side: T.DoubleSide }), load: new T.MeshStandardMaterial({ color: lin('#8fc0e6'), metalness: 0.75, roughness: 0.3, side: T.DoubleSide }),
  hot: new T.MeshStandardMaterial({ color: lin('#8a7565'), metalness: 0.85, roughness: 0.38, side: T.DoubleSide, emissive: lin('#ff4a12'), emissiveIntensity: 0 }), liner: new T.MeshStandardMaterial({ color: lin('#a98f78'), metalness: 0.7, roughness: 0.45, side: T.DoubleSide, emissive: lin('#ff5a18'), emissiveIntensity: 0 }),
  igv: mStd('#f0b428', { metalness: 0.35, roughness: 0.35, side: T.DoubleSide }), duct: mStd('#8d99a6', { metalness: 0.5, roughness: 0.5, side: T.DoubleSide }), gbox: mStd('#b9c0a6', { metalness: 0.45, roughness: 0.5 }), gen: mStd('#3f6f9e', { metalness: 0.4, roughness: 0.42 }), exh: mStd('#7d7269', { metalness: 0.85, roughness: 0.4, side: T.DoubleSide }),
};
(function () {
  const g = APUG, sp = AP.spin, H = (p, m, o) => add(g, ax(rev(p, m, Object.assign({}, HALF, o)))), F = (p, m, o) => add(sp, ax(rev(p, m, Object.assign({ seg: 48 }, o))));
  /* Welle und Räder */
  F([[0, -5.7], [0.2, -5.7], [0.2, 5.0], [0.12, 5.1], [0, 5.1]], MATS.shaft);
  sp.add(impeller([[0.42, -1.75], [0.46, -2.15], [0.62, -2.6], [0.95, -2.95], [1.6, -3.1]], [[1.02, -1.8], [1.04, -2.12], [1.12, -2.42], [1.28, -2.64], [1.6, -2.76]], 12, u => 1.0 * u, MX.load, -3.24, { split: 1 }));
  sp.add(impeller([[0.4, -0.35], [0.44, 0.1], [0.6, 0.62], [0.95, 1.02], [1.55, 1.18]], [[0.98, -0.3], [1.0, 0.08], [1.07, 0.42], [1.24, 0.72], [1.55, 0.9]], 13, u => -1.05 * u, MX.comp, 1.34, { split: 1 }));
  /* Lastverdichter: Mantel, Trennwand, Ringraum zur Schnecke */
  H([[1.66, -2.72], [1.33, -2.6], [1.17, -2.4], [1.09, -2.12], [1.08, -1.95], [1.2, -1.84], [2.55, -1.84], [2.55, -1.98], [1.4, -2.02], [1.36, -2.3], [1.52, -2.46], [1.95, -2.56], [1.95, -2.72]], MATS.comp);
  H([[0.28, -3.36], [1.66, -3.3], [1.9, -3.18], [1.9, -3.42], [1.55, -3.6], [0.28, -3.6]], MATS.comp);
  /* Einlasskammer: Trennwand mit Nasen zu beiden Rädern, Rückwand vor dem Triebwerk */
  H([[0.3, -1.42], [0.62, -1.3], [1.0, -1.12], [2.6, -1.1], [2.6, -0.98], [1.0, -0.96], [0.62, -0.8], [0.3, -0.72]], MATS.head);
  H([[1.05, -0.32], [1.05, 0.06], [1.12, 0.38], [1.29, 0.66], [1.6, 0.84], [2.42, 0.84], [2.42, 0.7], [1.72, 0.66], [1.42, 0.5], [1.26, 0.24], [1.22, -0.12], [2.6, -0.14], [3.05, -0.1], [3.05, -0.24], [2.6, -0.28], [1.18, -0.34]], MATS.comp);
  /* Gitter um die Einlasskammer gegen Fremdkörper */
  { const n = 34, bar = new T.CylinderGeometry(0.022, 0.022, 1.7, 6), im = new T.InstancedMesh(bar, MATS.bolt, n), O = new T.Object3D(); for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) / n * Math.PI; O.position.set(-1.05, 2.62 * Math.cos(a + Math.PI / 2 - Math.PI), 2.62 * -Math.abs(Math.sin(a + Math.PI / 2 - Math.PI))); const b = i / (n - 1) * Math.PI; O.position.set(-1.05, 2.62 * Math.cos(b), -2.62 * Math.sin(b)); O.rotation.set(0, 0, Math.PI / 2); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } g.add(im); }
  /* Leitschaufeln: 18 Stück, jede dreht um ihre Achse parallel zur Welle */
  AP.igv = []; for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU, h = group(g, [-1.48, 1.78 * Math.cos(a), 1.78 * Math.sin(a)]); h.rotation.x = a; const p = group(h), s = new T.Shape(); s.moveTo(-0.32, 0); s.quadraticCurveTo(-0.1, 0.075, 0.32, 0); s.quadraticCurveTo(-0.1, -0.075, -0.32, 0); const b = new T.ExtrudeGeometry(s, { depth: 0.66, bevelEnabled: false, curveSegments: 8 }); b.translate(0, 0, -0.33); b.rotateY(Math.PI / 2); shadow(mesh(b, MX.igv, p)); rod(p, [-0.55, 0, 0], [0.4, 0, 0], 0.045, MATS.bolt, 10); AP.igv.push(p); }
  add(g, ax(rev([[1.7, -2.0], [1.86, -2.0], [1.86, -1.93], [1.7, -1.93]], M.brass, HALF)));
  AP.igvRod = rod(g, [-3.0, 3.35, -0.55], [-1.95, 1.95, -0.3], 0.06, MATS.shaft, 12); rbox(g, 1.0, 0.42, 0.42, M_ACT, [-3.0, 3.42, -0.75], null, 0.08);
  /* Schnecke um den Lastverdichter: Querschnitt wächst bis zum Austritt oben */
  { const N = 64, K = 26, mk = (rad, side) => { const pos = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N, b = Math.PI * (1 - u), q = lerp(0.42, 0.72, u), Rc = 1.72 + q; for (let k = 0; k <= K; k++) { const a = k / K * TAU, r = Rc + (q + rad) * Math.cos(a), x = -3.05 + (q + rad) * Math.sin(a) * 0.95; pos.push(x, r * Math.cos(b), -r * Math.sin(b)); } } for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const p = i * (K + 1) + k, e = p + K + 1; idx.push(p, p + 1, e, p + 1, e + 1, e); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const m = new T.Mesh(G, side); shadow(m); g.add(m); }; const vm = MATS.comp.clone(); vm.side = T.DoubleSide; mk(0, vm); mk(0.09, vm);
    for (const [u, y] of [[0, -1], [1, 1]]) { const q = lerp(0.42, 0.72, u), r = new T.Mesh(new T.RingGeometry(q, q + 0.09, 40), CUT2); r.position.set(-3.05, y * (1.72 + q), 0.004); g.add(r); } }
  /* Verdichter: Diffusor, Druckgehäuse, Wand hinter dem Rad */
  vanes(g, 1.02, 1.68, 2.32, 26, 0.24, 1.15, MATS.comp, { half: 1 });
  H([[0.28, 1.4], [1.62, 1.36], [2.36, 1.26], [2.36, 1.36], [1.66, 1.5], [1.0, 1.72], [0.92, 2.2], [0.8, 2.2], [0.8, 1.66], [0.28, 1.56]], MATS.head);
  H([[2.42, 0.84], [2.86, 0.92], [3.06, 1.2], [3.06, 5.9], [2.86, 6.2], [1.78, 6.42], [1.78, 6.3], [2.8, 6.08], [2.94, 5.84], [2.94, 1.26], [2.8, 1.04], [2.42, 0.96]], MATS.cast);
  bolts(g, Array.from({ length: 11 }, (_, i) => { const b = (i + 0.5) / 11 * Math.PI; return [0.86, 2.98 * Math.cos(b), -2.98 * Math.sin(b)]; }), [1, 0, 0], 0.06, 0.3);
  /* Brennkammer: Ring aussen, Ring innen, Kopf hinten; vorn biegt der Strom um 180° zur Turbine */
  H([[2.64, 5.5], [2.64, 2.4], [2.5, 1.98], [2.15, 1.74], [1.7, 1.74], [1.42, 1.9], [1.36, 2.3], [1.43, 2.3], [1.49, 1.96], [1.73, 1.81], [2.12, 1.81], [2.44, 2.03], [2.57, 2.43], [2.57, 5.5]], MX.liner);
  H([[1.86, 5.5], [1.86, 2.75], [1.76, 2.55], [1.62, 2.5], [1.62, 2.57], [1.72, 2.62], [1.79, 2.78], [1.79, 5.5]], MX.liner); H([[1.79, 5.48], [2.0, 5.72], [2.44, 5.72], [2.64, 5.48], [2.57, 5.48], [2.4, 5.64], [2.04, 5.64], [1.86, 5.48]], MX.liner);
  { const P = []; for (let i = 0; i < 12; i++) { const b = (i + 0.5) / 12 * Math.PI; for (const [x, r] of [[2.9, 2.645], [3.7, 2.645], [4.5, 2.645]]) P.push([x + (i % 2) * 0.3, r * Math.cos(b), -r * Math.sin(b), b]); } const im = new T.InstancedMesh(new T.CircleGeometry(0.1, 16), new T.MeshBasicMaterial({ color: lin('#17110d'), side: T.DoubleSide }), P.length * 2), O = new T.Object3D(); P.forEach((p, i) => { for (const [k, r] of [[0, 2.56], [1, 2.646]]) { O.position.set(p[0], r * Math.cos(p[3]), -r * Math.sin(p[3])); O.lookAt(V(p[0], 9 * Math.cos(p[3]), -9 * Math.sin(p[3]))); O.updateMatrix(); im.setMatrixAt(i * 2 + k, O.matrix); } }); g.add(im); }
  /* Treibstoffdüsen am hinteren Kopf und Ringleitung */
  AP.nozz = []; for (let i = 0; i < 7; i++) { const b = i / 6 * Math.PI, y = 2.22 * Math.cos(b), z = -2.22 * Math.sin(b); rod(g, [6.5, y * 1.05, z * 1.05], [5.55, y, z], 0.09, MATS.rail, 12); mesh(new T.ConeGeometry(0.13, 0.24, 14), M.brass, g, [5.5, y, z], [0, 0, -Math.PI / 2]); }
  hose(g, new T.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const b = i / 24 * Math.PI; return V(6.55, 2.33 * Math.cos(b), -2.33 * Math.sin(b)); })), 0.07, MATS.fuel);
  rod(g, [2.75, 3.75, -0.5], [2.75, 2.5, -0.35], 0.09, M.white, 14); rod(g, [2.75, 4.0, -0.52], [2.75, 3.6, -0.48], 0.16, MATS.nickel, 6);   // Zündkerze
  /* Turbine: zwei Leitkränze, zwei Räder */
  vanes(g, 2.62, 0.98, 1.38, 22, 0.32, 0.75, MX.hot, { half: 1 }); vanes(g, 3.62, 0.96, 1.5, 24, 0.32, 0.75, MX.hot, { half: 1 });
  AP.r1 = vanes(sp, 3.1, 0.96, 1.42, 38, 0.34, -0.6, MX.hot); AP.r2 = vanes(sp, 4.16, 0.94, 1.56, 36, 0.36, -0.55, MX.hot);
  F([[0.2, 2.72], [0.5, 2.86], [0.96, 2.9], [0.96, 3.32], [0.5, 3.36], [0.42, 3.5], [0.5, 3.86], [0.94, 3.94], [0.94, 4.4], [0.5, 4.44], [0.36, 4.7], [0.2, 4.8]], MX.hot);
  H([[1.44, 2.32], [1.46, 3.3], [1.55, 3.6], [1.6, 4.4], [1.68, 5.2], [1.74, 6.42], [1.66, 6.42], [1.6, 5.2], [1.53, 4.42], [1.48, 3.62], [1.39, 3.3], [1.37, 2.32]].map(p => [p[0] + 0.04, p[1]]), MX.hot);
  H([[0, 6.9], [0.3, 6.6], [0.62, 5.8], [0.84, 4.7], [0.78, 4.7], [0.55, 5.8], [0.22, 6.5], [0, 6.75]], MX.hot);
  /* Lager */
  for (const x of [-4.1, 2.3]) { H([[0.21, x - 0.17], [0.3, x - 0.17], [0.3, x + 0.17], [0.21, x + 0.17]], M.bronze); H([[0.46, x - 0.2], [0.62, x - 0.2], [0.62, x + 0.2], [0.46, x + 0.2]], M.bronze); const b = new T.InstancedMesh(new T.SphereGeometry(0.085, 14, 10), M.chrome, 12), O = new T.Object3D(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; O.position.set(x, 0.38 * Math.cos(a), 0.38 * Math.sin(a)); O.updateMatrix(); b.setMatrixAt(i, O.matrix); } sp.add(b); }
  /* Abgasrohr bis zur Heckspitze: Mischrohr saugt Kühlluft an */
  H([[1.78, 6.42], [1.74, 7.4], [1.8, 9.0], [1.66, 14], [1.55, 29.0], [1.47, 29.0], [1.58, 14], [1.72, 9.0], [1.66, 7.4], [1.7, 6.42]], MX.exh, { seg: 40 });
  /* Getriebe: Gehäuse aufgeschnitten, Ritzel der Welle, Räder für Generator, Anlasser, Pumpen */
  const f = (x, y, z) => { const o = smin(sBox(x, y, z, [-5.05, 0.35, 0], [0.78, 2.15, 1.35], 0.5), sBox(x, y, z, [-5.05, -2.3, 0], [0.86, 1.1, 1.1], 0.45), 0.4), i = smin(sBox(x, y, z, [-5.05, 0.35, 0], [0.6, 1.97, 1.17], 0.4), sBox(x, y, z, [-5.05, -2.3, 0], [0.68, 0.92, 0.92], 0.35), 0.4), bore = Math.min(Math.hypot(y, z) - 0.3 - (x > -4.5 ? 0.02 : 0), 9), b2 = Math.max(Math.hypot(y - 1.24, z) - 0.24, x + 5), b3 = Math.max(Math.hypot(y + 2.2, z) - 0.2, x + 5); return Math.max(o, -i, -Math.max(bore, -x - 5), -b2, -b3); };
  g.add(cast(f, [-6.1, -3.6, -1.6], [-4.0, 2.7, 0.2], 0.075, MX.gbox, 2, 0, -1, MATS.cut));
  const gr = (y, r, n, w, mt) => { const h = group(g, [-5.05, y, 0]), q = gear(r, n, w, mt); q.rotation.y = Math.PI / 2; h.add(q); return h; };
  AP.g1 = gr(0, 0.4, 14, 0.5, MATS.shaft); AP.g2 = gr(1.24, 0.82, 29, 0.42, M.brass); AP.g3 = gr(-1.2, 0.78, 27, 0.42, MATS.nickel); AP.g4 = gr(-2.32, 0.34, 12, 0.42, MATS.shaft);
  AP.sump = mesh(new T.BoxGeometry(1.3, 0.42, 0.9), MATS.oilG, g, [-5.05, -3.0, -0.47]); rod(g, [-6.0, 1.24, 0], [-5.05, 1.24, 0], 0.16, MATS.shaft); rod(g, [-6.0, -2.32, 0], [-5.05, -2.32, 0], 0.13, MATS.shaft);
  /* Verbindung Getriebe und Lastverdichter */
  H([[0.8, -4.3], [1.0, -4.3], [1.2, -3.6], [1.5, -3.5], [1.5, -3.4], [1.1, -3.46], [0.88, -4.18], [0.8, -4.2]], MATS.cast);
  /* Generator: Gehäuse aufgeschnitten, Rotor mit zwei Polen, Wicklung */
  const G = AP.genG = group(g, [0, 1.24, 0]), GH = (p, m, o) => add(G, ax(rev(p, m, Object.assign({}, HALF, o)))); GH([[0.3, -5.95], [1.2, -5.95], [1.2, -6.15], [1.1, -6.2], [1.1, -8.9], [0.9, -9.15], [0.3, -9.15], [0.3, -9.02], [0.85, -9.02], [0.98, -8.85], [0.98, -6.2], [0.3, -6.08]], MX.gen, { cut: MATS.cutB });
  GH([[0.68, -6.7], [0.96, -6.7], [0.96, -8.5], [0.68, -8.5]], MATS.iron, { cut: steelCut }); for (const x of [-6.62, -8.58]) GH([[0.7, x - 0.16], [0.9, x - 0.16], [0.9, x + 0.16], [0.7, x + 0.16]], M.copper, { cut: copCut });
  AP.rot = group(G); add(AP.rot, ax(rev([[0, -9.0], [0.17, -9.0], [0.17, -6.0], [0, -6.0]], MATS.shaft))); for (const s of [1, -1]) { rbox(AP.rot, 1.7, 0.5, 0.62, s > 0 ? M.red : M.blue, [-7.6, 0.36 * s, 0], null, 0.12, 0.05); mesh(new T.TorusGeometry(0.36, 0.09, 10, 28), M.copper, AP.rot, [-7.6, 0.22 * s, 0], [Math.PI / 2, 0, 0], ).scale.set(2.0, 0.95, 1); }
  for (const z of [-0.25, 0, 0.25]) hose(g, [[-8.5, 2.3, z - 0.3], [-8.5, 3.1, z - 0.3], [-10.4, 3.3, z - 0.5]], 0.075, MATS.lead, 0.3); AP.wire = pipe([[-8.5, 2.3, 0], [-8.5, 3.1, 0], [-10.4, 3.3, -0.1]], 0.1, new T.MeshStandardMaterial({ color: lin('#8a7a2a'), emissive: lin('#ffd21a'), emissiveIntensity: 0, roughness: 0.5 }), g);
  /* Anlasser: Gleichstrommotor */
  add(g, ax(rev([[0, -5.95], [0.72, -5.95], [0.72, -6.1], [0.62, -6.15], [0.62, -8.0], [0.5, -8.15], [0, -8.15]], mStd('#2c3238', { metalness: 0.5, roughness: 0.45 }), { seg: 40 })), [0, -2.32, 0]); AP.stLamp = new T.MeshStandardMaterial({ color: lin('#5b6672'), emissive: lin('#38a0ff'), emissiveIntensity: 0, roughness: 0.4 }); for (const x of [-6.5, -7.7]) add(g, ax(rev([[0.62, x - 0.08], [0.66, x - 0.08], [0.66, x + 0.08], [0.62, x + 0.08]], AP.stLamp, { seg: 40 })), [0, -2.32, 0]); hose(g, [[-7.9, -2.9, 0.1], [-8.6, -3.3, 0], [-10.4, -3.0, -0.3]], 0.1, M.red, 0.4);
  /* Treibstoffregler unten am Getriebe, Leitung zu den Düsen */
  rbox(g, 1.1, 0.85, 0.9, mStd('#b08a3c', { metalness: 0.6, roughness: 0.4 }), [-5.2, -3.9, -0.55], null, 0.12, 0.05); AP.fl = hose(g, [[-4.6, -4.0, -0.5], [-3.2, -4.0, -0.9], [2.0, -3.75, -0.9], [6.4, -3.4, -0.7], [6.55, -2.33, 0]], 0.09, new T.MeshStandardMaterial({ color: lin('#b99b1e'), emissive: lin('#ffd21a'), emissiveIntensity: 0, roughness: 0.35 }), 0.5); hose(g, [[-10.3, -4.3, -0.9], [-7.5, -4.2, -0.8], [-5.7, -4.0, -0.6]], 0.11, MATS.fuel, 0.5);
  /* Einlasskanal vom Rumpf herauf */
  const pw = (pts, z0, z1, m) => { const pos = [], idx = []; pts.forEach(p => pos.push(p[0], p[1], z0, p[0], p[1], z1)); for (let i = 0; i < pts.length - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); const e = new T.Mesh(q, m); shadow(e); g.add(e); return e; };
  const c1 = new T.CatmullRomCurve3([V(-5.0, -8.0, 0), V(-4.0, -6.2, 0), V(-2.5, -4.6, 0), V(-1.98, -3.2, 0), V(-1.94, -2.5, 0)]).getPoints(26).map(p => [p.x, p.y]), c2 = new T.CatmullRomCurve3([V(0.4, -7.3, 0), V(0.25, -5.8, 0), V(-0.1, -4.2, 0), V(-0.18, -3.0, 0)]).getPoints(26).map(p => [p.x, p.y]); pw(c1, -1.7, 0, MX.duct); pw(c2, -1.7, 0, MX.duct);
  { const s = new T.Shape(); c1.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); c2.slice().reverse().forEach(p => s.lineTo(p[0], p[1])); const m = new T.Mesh(new T.ShapeGeometry(s), MX.duct); m.position.z = -1.7; m.receiveShadow = true; g.add(m); for (const c of [c1, c2]) { const q = pipe(c.map(p => [p[0], p[1], 0]), 0.055, MATS.cut, g); void q; } }
  H([[2.62, -1.94], [2.95, -1.94], [2.95, -0.16], [2.86, -0.16], [2.86, -1.84], [2.62, -1.84]], MX.duct, { a0: Math.PI / 2 + 0.72, len: Math.PI - 0.72 });
  /* Klappe in der Rumpfhaut: Gelenk vorn, öffnet nach aussen */
  const fl = AP.flap = group(g, [-5.2, -8.2, 0]); rbox(fl, 5.3, 0.14, 3.3, mStd('#e9ecef', { metalness: 0.3, roughness: 0.4 }), [2.65, 0, 0], null, 0.12, 0.04).rotation.set(0, 0, 0); rod(g, [-5.2, -8.2, -1.8], [-5.2, -8.2, 1.7], 0.11, MATS.shaft); AP.act = rod(g, [-3.6, -5.4, -1.95], [-2.6, -8.0, -1.95], 0.12, MATS.shaft); rbox(g, 0.6, 1.5, 0.6, M_ACT, [-3.75, -4.9, -2.05], [0, 0, 0.35], 0.12);
  /* Zapfluft: vom Austritt der Schnecke nach oben; nach vorn das Zapfluftventil, nach hinten das Pumpgrenzventil in das Abgas */
  AP.L = {}; AP.L.up = line(g, [[-3.05, 2.9, 0], [-3.05, 5.0, 0]], 0.6, { v: 4, bands: [0.03] }); AP.L.bl = line(g, [[-3.05, 5.0, 0], [-10.6, 5.0, 0]], 0.55, { v: 5, bands: [0.98] }); AP.L.sc = line(g, [[-3.05, 5.0, 0], [8.4, 5.0, 0], [8.4, 1.7, 0]], 0.44, { v: 5, rad: 1.1, bands: [0.98] });
  add(g, ax(rev([[0.56, -3.75], [0.72, -3.75], [0.72, -2.35], [0.56, -2.35]], glassP('#dbe7f2', 0.3), { seg: 32 })), [0, 5.0, 0]); AP.vB = valve(g, [-6.6, 5.0, 0], [-1, 0, 0], 0.58); AP.vS = valve(g, [1.6, 5.0, 0], [1, 0, 0], 0.46); AP.chk = checkValve(g, [-8.6, 5.0, 0], [-1, 0, 0], 0.55);
  /* Ölkühler am Getriebe */
  const oc = group(g, [-7.6, 3.6, -1.6]); rbox(oc, 1.5, 1.0, 0.5, MATS.iron, [0, 0, 0], null, 0.08); for (let i = 0; i < 11; i++) rbox(oc, 0.04, 0.9, 0.56, MATS.bolt, [-0.6 + i * 0.12, 0, 0.02], null, 0.01, 0.005); hose(g, [[-7.0, 3.3, -1.5], [-6.0, 2.9, -1.4], [-5.2, 2.4, -1.0]], 0.09, MATS.oilG, 0.3);
  /* Strömung: Einlass, Verdichter, Gegenstrom, Turbine */
  const q = (...p) => new T.CatmullRomCurve3(p.map(a => V(...a)), false, 'centripetal'), up = (p, b) => p.map(([x, r]) => [x, r * Math.cos(b), -r * Math.sin(b) + 0.06]), B = [0.02, 0.55, 1.1, 1.6, 2.1, 2.6, 3.12], z = 0.05, A = AP.F = {};
  A.in = flow(g, [[-3.4, -1.35], [-2.2, -0.9], [-1.1, -0.5], [-0.3, -0.1]].map(([a, b], i) => q([a - 1.4, -11.2, z], [a, -8.0, z - (i % 2) * 0.6], [lerp(a, -1.0, 0.6), -5.2, z - (i % 2) * 0.6], [-1.05 + (i - 1.5) * 0.25, -3.0, z])), { n: 70, size: 0.24, rad: 0.2, v: 5, col: '#2f86f0' });
  A.la = flow(g, B.map(b => q(...up([[-1.35, 2.75], [-1.48, 2.2], [-1.48, 1.5], [-1.6, 0.95], [-2.1, 0.8], [-2.6, 1.05], [-2.93, 1.55], [-3.05, 2.0]], b))), { n: 84, size: 0.17, rad: 0.05, v: 3, stops: [[0, '#2f86f0'], [0.55, '#4cc3f2'], [1, '#ff9a2e']] });
  A.vo = flow(g, q(...Array.from({ length: 15 }, (_, i) => { const u = i / 14, b = Math.PI * (1 - u), r = 2.2 + 0.25 * u; return [-3.05, r * Math.cos(b), -r * Math.sin(b) + 0.05]; })), { n: 40, size: 0.2, rad: 0.25, v: 3.4, col: '#ff8a2e' });
  A.co = flow(g, B.map(b => q(...up([[-0.6, 2.75], [-0.62, 1.9], [-0.55, 0.95], [-0.2, 0.72], [0.35, 0.8], [0.82, 1.15], [1.03, 1.7], [1.08, 2.4], [1.45, 2.78], [3.4, 2.8], [5.4, 2.79]], b))), { n: 112, size: 0.17, rad: 0.05, v: 3.2, stops: [[0, '#2f86f0'], [0.35, '#4cc3f2'], [0.5, '#ff9a2e'], [1, '#ffb347']] });
  A.ho = flow(g, B.map(b => q(...up([[5.35, 2.2], [4.0, 2.2], [2.6, 2.2], [2.05, 2.0], [1.98, 1.6], [2.3, 1.22], [3.1, 1.2], [4.2, 1.26], [5.4, 1.25], [7.2, 1.0], [10, 0.9]], b))), { n: 126, size: 0.19, rad: 0.1, v: 3.6, stops: [[0, '#fff1a8'], [0.35, '#ff8a1e'], [0.62, '#ff4a1a'], [1, '#c9503a']] });
  A.ex = flow(g, [0.1, 1.2, 2.2, 3.0].map(b => q([10, 0.9 * Math.cos(b), -0.9 * Math.sin(b)], [20, 0.9 * Math.cos(b), -0.8 * Math.sin(b)], [36, 0.8 * Math.cos(b), -0.7 * Math.sin(b)])), { n: 60, size: 0.34, rad: 0.3, v: 8, col: '#d9603c' });
  /* Flammen im Brennraum */
  AP.fv = [0.0, Math.PI].map((b, i) => volume(g, [5.6, 2.2 * Math.cos(b), -2.2 * Math.sin(b) + (i < 2 ? 0.05 : 0.1)], [0, Math.PI, 0], 3.3, 1.0, 0, { r0: 0.36, sp: 1.6 })); AP.fv.forEach(v => { v.m.depthTest = false; });
  AP.fire = volume(g, [-3.6, -4.2, 0.9], [0, 0, Math.PI / 2 + 0.1], 7.5, 5.0, 0, { r0: 0.24, sp: 0.9 }); AP.smoke = volume(g, [-3.2, -1.0, 0.8], [0, 0, Math.PI / 2 - 0.15], 9.5, 6.0, 1, { r0: 0.2, sp: 0.5 }); AP.agent = volume(g, [-9.4, 0.4, 1.0], [0, 0, -0.12], 9, 7, 2, { r0: 0.1, sp: 1.6 }); for (const v of [AP.fire, AP.smoke, AP.agent]) v.m.depthTest = false; AP.jet = volume(g, [6.8, 0, 0.1], null, 5.5, 3.0, 0, { r0: 0.34, sp: 1.8 }); AP.jet.m.depthTest = false;
  /* Brandschott mit Löschflasche davor (nur im Heck) */
  const b = AP.bottle = group(scene, [-13.2, -1.8, -1.2]); shadow(mesh(new T.SphereGeometry(1.05, 40, 28), M.red, b)); rod(b, [0, -1.0, 0], [0, -1.45, 0], 0.2, M.brass); hose(b, [[0, -1.4, 0], [1.2, -1.6, 0.2], [2.8, -0.6, 0.6], [3.9, 0.6, 0.9]], 0.12, M.metal, 0.4);
})();
let wA = 0;
function placeApu(s, dt, wall) {
  const w = s.n / 100 * 9; wA += dt * w; AP.spin.rotation.x = -wA; AP.g1.rotation.x = -wA; AP.g2.rotation.x = wA * 0.49; AP.g3.rotation.x = wA * 0.51; AP.g4.rotation.x = -wA * 1.18; AP.rot.rotation.x = wA * 0.49;
  for (const p of AP.igv) p.rotation.x = (1 - (s.igv - 15) / 75) * 78 * DEG; const u = smooth(s.flap, 0, 1); AP.flap.rotation.z = -0.62 * u;
  const on = s.n / 100, v = on < 0.03 ? 0 : 0.15 + 0.85 * on, F = AP.F; F.in.v = v * (s.flap > 0.2 ? 1 : 0); F.la.v = v * lerp(0.35, 1.15, (s.igv - 22) / 68); F.la.dens = lerp(0.3, 1, (s.igv - 22) / 68); F.vo.v = F.la.v; F.vo.dens = F.la.dens; F.co.v = v; F.ho.v = s.lit ? v : on > 0.03 ? v * 0.5 : 0; F.ex.v = F.ho.v;
  F.ho.set(s.lit ? [[0, '#fff1a8'], [0.35, '#ff8a1e'], [0.62, '#ff4a1a'], [1, '#c9503a']] : [[0, '#8fc6ea'], [1, '#8fc6ea']]); F.ex.set([[0, s.lit ? '#d9603c' : '#8fc6ea']]);
  const L = AP.L, tb = lerp(25, s.bt || 190, on), rv = s.rev ? -1 : 1; L.up.upd(tb, v * (s.bl || s.scv > 0.02 ? 1 : 0.05), s.bl ? 1 : 0.4); L.bl.upd(tb, s.bl ? v * lerp(0.5, 1, (s.igv - 22) / 68) : 0, 1); L.sc.upd(tb, s.scv > 0.04 ? v * lerp(0.4, 1, s.scv) : 0, 0.35 + 0.65 * s.scv);
  AP.vB.set(s.bl ? 1 : 0); AP.vB.bad = !!s.rev; AP.vS.set(s.scv > 0.04 ? 0.25 + 0.75 * s.scv : 0); AP.chk.set(s.bl && !s.rev ? 1 : s.rev ? 0.5 : 0); if (AP.rv === undefined) { AP.rv = flow(APUG, curve([[-10.6, 5.0, 0.1], [-3.05, 5.0, 0.1], [-3.05, 2.9, 0.1]]), { n: 34, size: 0.24, rad: 0.3, v: 6, col: '#e0364b' }); } AP.rv.v = s.rev ? 1 : 0; void rv; if (s.rev) { L.bl.f.on = false; L.up.f.on = false; }
  const hot = clamp((s.egt - 250) / 800, 0, 1); MX.hot.emissiveIntensity = s.lit ? 0.02 + 0.8 * hot * hot : 0.4 * hot * hot; MX.liner.emissiveIntensity = s.lit ? 0.1 + 0.4 * hot : 0.2 * hot * hot; const fl = s.lit ? 0.5 + 0.35 * clamp(s.ff / 150, 0, 1) : 0; AP.fv.forEach(q => q.set(fl)); AP.jet.set(s.lit && s.egt > 950 ? clamp((s.egt - 950) / 140, 0, 1) * 0.8 : 0);
  AP.wire.material.emissiveIntensity = s.kva > 0 ? 0.35 + 0.8 * s.kva / 90 : 0; AP.fl.material.emissiveIntensity = s.fuel ? 0.55 : 0; AP.stLamp.emissiveIntensity = s.st ? 1.3 : 0;
  AP.fire.set((s.fire || 0) * 0.9); AP.smoke.set((s.fire || 0) * 0.6); AP.agent.set(s.ag ? smooth(s.agT, 0, 0.5) * (1 - smooth(s.agT, 4, 8)) * 0.85 : 0); for (const q of VALVES) q.upd(dt || 1);
}
