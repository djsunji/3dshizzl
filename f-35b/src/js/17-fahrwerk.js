/* F-35B, Teil 17: Fahrwerk mit je einem Rad. Alle drei Beine klappen nach vorn; die Haupträder drehen sich dabei und liegen flach über den Waffenschächten.
   Die Federbeine sind lang und kräftig, weil die F-35B senkrecht aufsetzt. Drehpunkte, Radstand und Klappenbewegung sind angenähert. setGear(k): 1 = ausgefahren, 0 = eingefahren */
const P_NG = part('nose-gear', 'gear'), P_MG = part('main-gear', 'gear'), P_GD = part('gear-doors', 'gear');
const GEAR = { main: [], doors: [] }; let LAMP = null;
const GP = { n: [3.92, 1.42], m: [9.38, 1.56, 1.38], rn: 0.23, rm: 0.41, zm: 2.03 };                            // Drehpunkte, Radien, halbe Spur
(function () {
  const wheel = (r, w) => { const g = new T.Group(); g.add(mesh(revolve([[r * 0.56, -w * 0.48], [r * 0.74, -w / 2], [r * 0.93, -w * 0.44], [r * 0.985, -w * 0.3], [r, -w * 0.1], [r, w * 0.1], [r * 0.985, w * 0.3], [r * 0.93, w * 0.44], [r * 0.74, w / 2], [r * 0.56, w * 0.48]], { axis: 'z', seg: 48 }), MAT.rubber)); g.add(mesh(revolve([[0, -w * 0.3], [r * 0.2, -w * 0.38], [r * 0.3, -w * 0.25], [r * 0.5, -w * 0.3], [r * 0.57, -w * 0.45], [r * 0.57, w * 0.45], [r * 0.5, w * 0.3], [r * 0.3, w * 0.25], [r * 0.2, w * 0.38], [0, w * 0.3]], { axis: 'z', seg: 40 }), MAT.white)); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.add(mesh(new T.CylinderGeometry(r * 0.05, r * 0.05, w * 0.6, 10).rotateX(PI / 2), MAT.dark, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, 0)); } return g; };
  /* Bug: gerades Bein mit Gabel, Strebe nach vorn, Lenkung und Scheinwerfer */
  const n = new T.Group(), wy = GP.rn - GP.n[1]; n.position.set(X(GP.n[0]), GP.n[1], 0); P_NG.g.add(n); GEAR.nose = n;
  n.add(rod(V(0, 0.05, 0), V(0.02, -0.58, 0), 0.065, MAT.white, 24)); n.add(rod(V(0.02, -0.52, 0), V(0.03, -0.84, 0), 0.046, MAT.chrome, 22)); n.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.46, 18).rotateX(PI / 2), MAT.white, 0, 0.02, 0)); n.add(mesh(new T.CylinderGeometry(0.085, 0.085, 0.1, 24), MAT.white, 0.02, -0.54, 0)); n.add(box(0.12, 0.08, 0.27, MAT.white, 0.035, -0.86, 0));
  [1, -1].forEach(s => { n.add(rod(V(0.035, -0.85, s * 0.12), V(0.05, wy, s * 0.12), 0.028, MAT.white, 14)); n.add(rod(V(0.02, -0.50, s * 0.1), V(0.13, -0.50, s * 0.1), 0.026, MAT.steel, 12)); }); { const w = wheel(GP.rn, 0.17); w.position.set(0.05, wy, 0); n.add(w); n.add(rod(V(0.05, wy, -0.135), V(0.05, wy, 0.135), 0.028, MAT.steel, 14)); }
  n.add(rod(V(-0.05, -0.54, 0), V(-0.14, -0.69, 0), 0.015, MAT.white, 8)); n.add(rod(V(-0.14, -0.69, 0), V(-0.02, -0.85, 0), 0.015, MAT.white, 8));
  [0.085, -0.085].forEach((q, k) => { n.add(mesh(new T.CylinderGeometry(0.072, 0.052, 0.07, 22).rotateZ(PI / 2), MAT.alu, 0.10, -0.34, q)); const l = mesh(new T.CircleGeometry(0.063, 24).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0xdfe6ea) }), 0.138, -0.34, q); l.userData.keep = true; n.add(l); if (k) l.material = LAMP.material; else LAMP = l; });
  GEAR.f = V(X(4.75), 1.30, 0); GEAR.brace = rod(V(0, 0, 0), V(0, 1, 0), 0.036, MAT.white, 18); GEAR.brace.userData.keep = true; P_NG.g.add(GEAR.brace);
  /* Haupt: Zapfen, kräftiges Federbein nach aussen geneigt, Rad aussen daran, Strebe, Bremse und Leitung */
  [1, -1].forEach(s => {
    const h = new T.Group(); h.position.set(X(GP.m[0]), GP.m[1], s * GP.m[2]); h.rotation.order = 'ZXY'; P_MG.g.add(h); const L = GP.m[1] - GP.rm, wz = GP.zm - GP.m[2], ax = V(0, -L, s * (wz - 0.14)), A = ax.clone().multiplyScalar(0.62), K = ax.clone().multiplyScalar(0.95);
    h.add(mesh(new T.CylinderGeometry(0.08, 0.08, 0.40, 22).rotateX(PI / 2), MAT.white, 0, 0, 0)); h.add(rod(V(0, 0, 0), A, 0.092, MAT.white, 26)); h.add(rod(A.clone().multiplyScalar(0.96), K, 0.062, MAT.chrome, 22)); h.add(mesh(new T.CylinderGeometry(0.108, 0.108, 0.07, 26), MAT.white, A.x, A.y, A.z)); h.add(rod(V(0, 0, s * -0.17), A.clone().multiplyScalar(0.8), 0.035, MAT.white, 14));
    h.add(rod(V(-0.08, A.y, A.z), V(-0.19, lerp(A.y, K.y, 0.5), lerp(A.z, K.z, 0.5)), 0.018, MAT.white, 10)); h.add(rod(V(-0.19, lerp(A.y, K.y, 0.5), lerp(A.z, K.z, 0.5)), V(-0.04, K.y, K.z), 0.018, MAT.white, 10));
    const tw = new T.Group(); tw.position.copy(ax); h.add(tw); tw.add(rod(V(0, 0.07, -s * 0.02), V(0, 0, 0), 0.07, MAT.white, 18)); const w = wheel(GP.rm, 0.25); w.position.z = s * 0.15; tw.add(w); tw.add(rod(V(0, 0, -s * 0.06), V(0, 0, s * 0.17), 0.05, MAT.steel, 16)); tw.add(mesh(new T.CylinderGeometry(0.18, 0.18, 0.09, 30).rotateX(PI / 2), MAT.dark, 0, 0, s * 0.045));
    h.add(new T.Mesh(sweep(rline([V(-0.09, -0.05, 0.02 * s), V(-0.11, A.y, A.z), V(-0.15, A.y - 0.2, A.z + s * 0.08), V(-0.06, K.y, K.z)], 0.06), 0.010, 6), MAT.rubber));
    GEAR.main.push({ g: h, w: tw, s: s });
  });
  /* Klappen: am Bug zwei lange Hälften, hinten je eine grosse an der Kante zwischen Flanke und Bauch */
  const door = (f, d0, d1, t0, t1, out, k, n) => { const h = hinge(f(d0, t0, 0.006), f(d1, t0, 0.006), out); [[0.007, MAT.body, 1], [-0.03, MAT.white, -1]].forEach(q => { const P = (u, v) => f(lerp(d0, d1, u), lerp(t0, t1, v), q[0]); h.add(new T.Mesh(surf(P, 18, 8, { out: out.clone().multiplyScalar(q[2]), uv: (u, v) => planUV(P(u, v)) }), q[1])); }); [0, 1].forEach(e => { h.add(new T.Mesh(surf((a, b) => f(lerp(d0, d1, a), lerp(t0, t1, e), lerp(0.004, -0.03, b)), 18, 1), MAT.g2)); h.add(new T.Mesh(surf((a, b) => f(lerp(d0, d1, e), lerp(t0, t1, a), lerp(0.004, -0.03, b)), 8, 1), MAT.g2)); }); for (let k = 1; k < 5; k++) h.add(new T.Mesh(sweep([0, 0.25, 0.5, 0.75, 1].map(v => f(lerp(d0, d1, k / 5), lerp(t0, t1, 0.06 + 0.88 * v), -0.04)), 0.014, 5), MAT.white)); P_GD.g.add(h.g); GEAR.doors.push({ p: h.pivot, k: k * D2R, n: n }); };
  P_GD.bay = new T.Group(); P_GD.g.add(P_GD.bay); const patch = (f, d0, d1, t0, t1, out) => P_GD.bay.add(new T.Mesh(surf((u, v) => f(lerp(d0, d1, u), lerp(t0, t1, v), 0.004), 18, 8, { out: out }), MAT.bay));
  const under = (d, z) => { const h = halfOf(bodyC, d), a = h[NT + NSD]; return lerp(bodyC(d)[2], a[0], Math.pow(clamp(z / a[1], 0, 1), 3)); };
  [1, -1].forEach(s => {
    const nf = (d, t, o) => V(X(d), under(d, t) - o, s * t), mf = (d, t, o) => V(X(d), t - o * 0.5, s * (sideAt(wideC, d, t) + o)); door(nf, 2.55, 4.12, 0.30, 0.0, V(0, -1, 0), s * 92, 0); patch(nf, 2.56, 4.10, 0.0, 0.30, V(0, -1, 0)); door(mf, 7.95, 9.62, 1.78, 1.05, V(0, -0.3, s), s * 88, 1); patch(mf, 7.97, 9.6, 1.77, 1.07, V(0, -0.3, s));
  });
})();
function setGear(k) {
  const d = sstep(0, 0.3, k), l = sstep(0.18, 1, k), a = 1 - l;                                   // zuerst die Klappen, dann die Beine
  GEAR.nose.rotation.z = a * 91 * D2R; GEAR.brace.visible = l > 0.02; const w = a * 91 * D2R, e = V(X(GP.n[0]) + 0.5 * Math.sin(w), GP.n[1] - 0.5 * Math.cos(w), 0), D = e.sub(GEAR.f), L = D.length(); GEAR.brace.position.copy(GEAR.f).addScaledVector(D, 0.5); GEAR.brace.scale.y = L; GEAR.brace.quaternion.setFromUnitVectors(_Y, D.normalize());
  GEAR.main.forEach(m => { m.g.rotation.z = a * 86 * D2R; m.g.rotation.x = m.s * a * 0.34; m.w.rotation.y = a * 90 * D2R; });
  GEAR.doors.forEach(q => { q.p.rotation.z = q.k * d; }); P_GD.bay.visible = k > 0.01; GEAR.nose.visible = k > 0.01; GEAR.main.forEach(m => { m.g.visible = k > 0.01; });
}
