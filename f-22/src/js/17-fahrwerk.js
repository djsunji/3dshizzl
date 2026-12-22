/* F-22A, Teil 17: Fahrwerk mit je einem Rad. Das Bugfahrwerk klappt nach vorn unter das Cockpit, die Hauptbeine schwenken nach aussen in die Rumpfseiten.
   Radstand 6,04 m, Spur 3,23 m. Drehpunkte, Schwenkwinkel und Klappenbewegung sind angenähert. setGear(k): 1 = ausgefahren, 0 = eingefahren */
const P_NG = part('nose-gear', 'gear'), P_MG = part('main-gear', 'gear'), P_GD = part('gear-doors', 'gear');
const GEAR = { main: [], doors: [] }; let LAMP = null;
(function () {
  const wheel = (r, w) => { const g = new T.Group(); g.add(mesh(revolve([[r * 0.56, -w * 0.48], [r * 0.74, -w / 2], [r * 0.93, -w * 0.44], [r * 0.985, -w * 0.3], [r, -w * 0.1], [r, w * 0.1], [r * 0.985, w * 0.3], [r * 0.93, w * 0.44], [r * 0.74, w / 2], [r * 0.56, w * 0.48]], { axis: 'z', seg: 48 }), MAT.rubber)); g.add(mesh(revolve([[0, -w * 0.3], [r * 0.2, -w * 0.38], [r * 0.3, -w * 0.25], [r * 0.5, -w * 0.3], [r * 0.57, -w * 0.45], [r * 0.57, w * 0.45], [r * 0.5, w * 0.3], [r * 0.3, w * 0.25], [r * 0.2, w * 0.38], [0, w * 0.3]], { axis: 'z', seg: 40 }), MAT.white)); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.add(mesh(new T.CylinderGeometry(r * 0.05, r * 0.05, w * 0.6, 10).rotateX(PI / 2), MAT.dark, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, 0)); } return g; };
  /* Bug: gerades Bein mit Gabel, Strebe nach hinten, Lenkung und Scheinwerfer */
  const n = new T.Group(), wy = 0.29 - 1.60; n.position.set(X(5.90), 1.60, 0); P_NG.g.add(n); GEAR.nose = n;
  n.add(rod(V(0, 0.05, 0), V(0.02, -0.66, 0), 0.07, MAT.white, 24)); n.add(rod(V(0.02, -0.6, 0), V(0.03, -0.92, 0), 0.05, MAT.chrome, 22)); n.add(mesh(new T.CylinderGeometry(0.055, 0.055, 0.5, 18).rotateX(PI / 2), MAT.white, 0, 0.02, 0)); n.add(mesh(new T.CylinderGeometry(0.09, 0.09, 0.1, 24), MAT.white, 0.02, -0.6, 0)); n.add(box(0.13, 0.08, 0.30, MAT.white, 0.035, -0.94, 0));
  [1, -1].forEach(s => { n.add(rod(V(0.035, -0.93, s * 0.135), V(0.05, wy, s * 0.135), 0.032, MAT.white, 14)); n.add(rod(V(0.02, -0.55, s * 0.1), V(0.14, -0.55, s * 0.1), 0.03, MAT.steel, 12)); }); { const w = wheel(0.29, 0.19); w.position.set(0.05, wy, 0); n.add(w); n.add(rod(V(0.05, wy, -0.15), V(0.05, wy, 0.15), 0.032, MAT.steel, 14)); }
  n.add(rod(V(-0.05, -0.6, 0), V(-0.15, -0.76, 0), 0.016, MAT.white, 8)); n.add(rod(V(-0.15, -0.76, 0), V(-0.02, -0.93, 0), 0.016, MAT.white, 8));
  [[-0.40, 0.085], [-0.40, -0.085]].forEach((q, k) => { n.add(mesh(new T.CylinderGeometry(0.075, 0.055, 0.07, 22).rotateZ(PI / 2), MAT.alu, 0.10, q[0], q[1])); const l = mesh(new T.CircleGeometry(0.066, 24).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0xdfe6ea) }), 0.138, q[0], q[1]); l.userData.keep = true; n.add(l); if (k) l.material = LAMP.material; else LAMP = l; });
  GEAR.brace = rod(V(X(6.85), 1.55, 0), V(X(5.93), 1.02, 0), 0.045, MAT.white, 18, 0.038); GEAR.brace.userData.keep = true; P_NG.g.add(GEAR.brace);
  /* Haupt: kräftiges Federbein, Rad aussen daran, Strebe nach innen, Bremsleitung */
  [1, -1].forEach(s => {
    const h = new T.Group(); h.position.set(X(11.95), 1.62, s * 1.20); P_MG.g.add(h); const A = V(0.02, -0.98, s * 0.20), ax = V(0.06, 0.47 - 1.62, s * 0.235);
    h.add(mesh(new T.CylinderGeometry(0.085, 0.085, 0.62, 22).rotateZ(PI / 2), MAT.white, 0, 0, 0)); h.add(rod(V(0, 0, 0), V(0.013, -0.62, s * 0.126), 0.098, MAT.white, 26)); h.add(rod(V(0.012, -0.58, s * 0.118), A, 0.066, MAT.chrome, 22)); h.add(rod(A, ax, 0.075, MAT.white, 20)); h.add(rod(V(-0.28, 0, 0), V(0, -0.5, s * 0.1), 0.04, MAT.white, 14)); h.add(rod(V(0.28, 0, 0), V(0.01, -0.5, s * 0.1), 0.04, MAT.white, 14));
    h.add(rod(V(-0.08, -0.55, s * 0.11), V(-0.2, -0.78, s * 0.15), 0.02, MAT.white, 10)); h.add(rod(V(-0.2, -0.78, s * 0.15), V(-0.04, -1.0, s * 0.2), 0.02, MAT.white, 10));
    const w = wheel(0.47, 0.29), tw = new T.Group(); tw.position.copy(ax); h.add(tw); w.position.z = s * 0.18; tw.add(w); tw.add(rod(V(0, 0, -s * 0.06), V(0, 0, s * 0.2), 0.055, MAT.steel, 16)); tw.add(mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 30).rotateX(PI / 2), MAT.dark, 0, 0, s * 0.05));
    h.add(new T.Mesh(sweep(rline([V(-0.09, -0.05, s * 0.05), V(-0.11, -0.6, s * 0.13), V(-0.16, -0.9, s * 0.2), V(-0.06, -1.1, s * 0.24)], 0.06), 0.010, 6), MAT.rubber));
    GEAR.main.push({ g: h, w: tw, s: s });
  });
  /* Klappen: am Bug zwei lange Hälften, hinten je eine grosse Klappe in der Seite, oben angeschlagen */
  const door = (f, d0, d1, t0, t1, out, k, n) => { const h = hinge(f(d0, t0, 0.006), f(d1, t0, 0.006), out); [[0.007, MAT.body, 1], [-0.012, MAT.white, -1]].forEach(q => { const P = (u, v) => f(lerp(d0, d1, u), lerp(t0, t1, v), q[0]); h.add(new T.Mesh(surf(P, 18, 8, { out: out.clone().multiplyScalar(q[2]), uv: (u, v) => planUV(P(u, v)) }), q[1])); }); P_GD.g.add(h.g); GEAR.doors.push({ p: h.pivot, k: k * D2R, n: n }); };
  P_GD.bay = new T.Group(); P_GD.g.add(P_GD.bay); const patch = (f, d0, d1, t0, t1, out) => P_GD.bay.add(new T.Mesh(surf((u, v) => f(lerp(d0, d1, u), lerp(t0, t1, v), 0.004), 18, 8, { out: out }), MAT.bay));
  [1, -1].forEach(s => {
    const nf = (d, t, o) => V(X(d), bodyC(d)[2] - o, s * t), mf = (d, t, o) => V(X(d), t - o * 0.5, s * (sideAt(wideC, d, t) + o)); door(nf, 4.35, 6.12, 0.40, 0.0, V(0, -1, 0), s * 92, 0); patch(nf, 4.36, 6.10, 0.0, 0.40, V(0, -1, 0)); door(mf, 11.48, 12.98, 2.06, 1.22, V(0, -0.3, s), s * 78, 1); patch(mf, 11.5, 12.96, 2.05, 1.23, V(0, -0.3, s));
  });
})();
function setGear(k) {
  const d = sstep(0, 0.3, k), l = sstep(0.18, 1, k), a = 1 - l;                                   // zuerst die Klappen, dann die Beine
  GEAR.nose.rotation.z = a * 98 * D2R; GEAR.brace.visible = l > 0.02; const w = a * 98 * D2R, e = V(X(5.90) + 0.58 * Math.sin(w), 1.60 - 0.58 * Math.cos(w), 0), f = V(X(6.85), 1.55, 0), D = e.sub(f), L = D.length(); GEAR.brace.position.copy(f).addScaledVector(D, 0.5); GEAR.brace.scale.y = L / 1.0618; GEAR.brace.quaternion.setFromUnitVectors(_Y, D.normalize());
  GEAR.main.forEach(m => { m.g.rotation.x = -m.s * a * 104 * D2R; });
  GEAR.doors.forEach(q => { q.p.rotation.z = q.k * d; }); P_GD.bay.visible = k > 0.01; GEAR.nose.visible = k > 0.01; GEAR.main.forEach(m => { m.g.visible = k > 0.01; });
}
