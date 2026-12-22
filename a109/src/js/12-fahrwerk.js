/* A109S, Teil 12: einziehbares Dreibeinfahrwerk. Bugrad nach vorn in den Bug, Haupträder nach innen oben in den Rumpfboden. Radstand 3,74 m, Spur 2,45 m, Reifen 360 x 135-6.
   Die Drehpunkte und die Bewegung der Klappen sind angenähert. setGear(k): 1 = ausgefahren, 0 = eingefahren */
const P_NG = part('nose-gear', 'gear'), P_MG = part('main-gear', 'gear'), P_GD = part('gear-doors', 'gear'), P_GA = part('gear-actuators', 'gear');
const GEAR = { xn: 2.93, xm: -0.81, zt: 1.225, r: 0.18, main: [], doors: [], act: [] };
(function () {
  const wheel = w => { const g = new T.Group(), r = GEAR.r; g.add(mesh(revolve([[0.097, -w * 0.49], [0.13, -w / 2], [0.162, -w * 0.46], [0.176, -w * 0.3], [r, -w * 0.12], [r, w * 0.12], [0.176, w * 0.3], [0.162, w * 0.46], [0.13, w / 2], [0.097, w * 0.49]], { seg: 40, axis: 'z', crease: 60 }), MAT.rubber)); g.add(mesh(revolve([[0.02, -w * 0.3], [0.05, -w * 0.32], [0.08, -w * 0.52], [0.098, -w * 0.52], [0.098, w * 0.52], [0.08, w * 0.52], [0.05, w * 0.32], [0.02, w * 0.3]], { seg: 32, axis: 'z' }), MAT.white)); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.add(mesh(new T.CylinderGeometry(0.008, 0.008, w * 0.72, 8).rotateX(PI / 2), MAT.steel, 0.052 * Math.cos(a), 0.052 * Math.sin(a), 0)); } g.add(mesh(new T.CylinderGeometry(0.022, 0.022, w * 0.9, 16).rotateX(PI / 2), MAT.steel)); return g; };
  /* Bugfahrwerk: Drehpunkt oben, das Rad läuft hinter der Schwenkachse nach (Nachlauf) */
  const n = new T.Group(); n.position.set(3.05, 0.66, 0); P_NG.g.add(n); GEAR.nose = n;
  n.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.26, 18).rotateX(PI / 2), MAT.dark)); n.add(rod(V(0, 0, 0), V(0, -0.22, 0), 0.042, MAT.alu, 20)); n.add(rod(V(0, -0.20, 0), V(0, -0.335, 0), 0.028, MAT.chrome, 18));
  [1, -1].forEach(s => { n.add(rod(V(0.005, -0.31, s * 0.055), V(-0.115, -0.478, s * 0.075), 0.014, MAT.alu, 10)); }); n.add(rod(V(0.005, -0.31, -0.065), V(0.005, -0.31, 0.065), 0.026, MAT.alu, 14)); n.add(rod(V(0.035, -0.1, 0), V(0.075, -0.20, 0), 0.009, MAT.steel, 8)); n.add(rod(V(0.075, -0.20, 0), V(0.03, -0.31, 0), 0.009, MAT.steel, 8));
  const nw = wheel(0.12); nw.position.set(-0.12, -0.48, 0); n.add(nw); n.add(rod(V(-0.12, -0.48, -0.085), V(-0.12, -0.48, 0.085), 0.014, MAT.steel, 10));
  /* Hauptfahrwerk: Federbein im Schwenkarm, Blech an der Aussenseite */
  [1, -1].forEach(s => {
    const h = new T.Group(); h.position.set(GEAR.xm, 0.70, s * 0.70); P_MG.g.add(h); const wz = s * (GEAR.zt - 0.70), wy = GEAR.r - 0.70;
    h.add(mesh(new T.CylinderGeometry(0.04, 0.04, 0.52, 20).rotateZ(PI / 2), MAT.dark, 0.02, 0, 0));
    h.add(rod(V(0.13, 0, 0), V(0.10, -0.30, s * 0.34), 0.036, MAT.alu, 16)); h.add(rod(V(-0.13, 0, 0), V(0.05, -0.28, s * 0.33), 0.024, MAT.alu, 12)); h.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.08, 18).rotateX(PI / 2), MAT.alu, 0.10, -0.30, s * 0.35));
    h.add(rod(V(0.10, -0.30, s * 0.36), V(0, wy, wz - s * 0.095), 0.030, MAT.alu, 14)); h.add(rod(V(-0.02, -0.06, s * 0.10), V(-0.01, -0.26, s * 0.28), 0.030, MAT.dark, 16)); h.add(rod(V(-0.01, -0.26, s * 0.28), V(-0.005, wy + 0.05, wz - s * 0.11), 0.018, MAT.chrome, 14));
    const w = wheel(0.13); w.position.set(0, wy, wz); h.add(w); h.add(rod(V(0, wy, wz - s * 0.12), V(0, wy, wz), 0.02, MAT.steel, 12)); h.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.035, 24).rotateX(PI / 2), MAT.dark, 0, wy, wz - s * 0.075));                       // Bremse innen
    const pl = bladeP([[0.235, 0.03], [0.225, -0.30], [0.19, -0.325], [0.13, -0.30], [-0.12, -0.30], [-0.19, -0.33], [-0.235, -0.30], [-0.235, 0.03]], 0.008, MAT.white); pl.position.set(0, 0, s * 0.40); P_MG.pl = pl; h.add(pl); h.add(rod(V(0, -0.12, s * 0.2), V(0, -0.12, s * 0.40), 0.012, MAT.alu, 8));
    GEAR.main.push({ g: h, s: s });
    /* Einziehzylinder: dehnt und verkürzt sich zwischen Rumpf und Schwenkarm */
    const cy = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 14), MAT.s_hyd1), pr = new T.Mesh(new T.CylinderGeometry(0.010, 0.010, 1, 10), MAT.chrome); [cy, pr].forEach(m => { m.userData.keep = true; P_GA.g.add(m); }); GEAR.act.push({ cy: cy, pr: pr, a: V(GEAR.xm + 0.02, 0.98, s * 0.30), h: h, b: V(0.05, -0.02, s * 0.12), L: 0.24 });
  });
  const cy = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 14), MAT.s_hyd1), pr = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 1, 10), MAT.chrome); [cy, pr].forEach(m => { m.userData.keep = true; P_GA.g.add(m); }); GEAR.act.push({ cy: cy, pr: pr, a: V(3.52, 0.74, 0), h: n, b: V(0.02, -0.12, 0), L: 0.26 });
  /* Klappen: Bug zwei Hälften vor dem Rad, Hauptfahrwerk je eine im Rumpfboden */
  const belly = (x0, x1, z0, z1) => surf((u, v) => { const x = lerp(x0, x1, u), z = lerp(z0, z1, v); return V(x, bodyP(sOfX(x), tOfZ(x, Math.abs(z), true), 1).y - 0.004, z); }, 16, 8, { out: V(0, -1, 0) });
  [1, -1].forEach(s => { const d = hinge(V(4.02, 0.545, s * 0.17), V(3.0, 0.415, s * 0.17), V(0, 0, -s)), m = new T.Mesh(belly(4.05, 2.76, s * 0.004, s * 0.17), MAT.white); d.add(m); P_GD.g.add(d.g); GEAR.doors.push({ d: d, k: s * 88 * D2R, n: 1 });
    const e = hinge(V(-0.50, 0.40, s * 0.05), V(-1.12, 0.41, s * 0.05), V(0, 0, s)), q = new T.Mesh(belly(-0.52, -1.10, s * 0.05, s * 0.64), MAT.white); e.add(q); P_GD.g.add(e.g); GEAR.doors.push({ d: e, k: -s * 62 * D2R, n: 0 }); });
})();
const _g1 = V(0, 0, 0), _g2 = V(0, 0, 0);
function setGear(k) {
  const d = sstep(0, 0.35, k), l = sstep(0.18, 1, k);                                         // zuerst die Klappen, dann die Beine
  GEAR.nose.rotation.z = (1 - l) * 98 * D2R; GEAR.main.forEach(m => { m.g.rotation.x = m.s * (1 - l) * 140 * D2R; });
  GEAR.doors.forEach(q => { q.d.pivot.rotation.z = q.k * (q.n ? d : d * (1 - 0.999 * sstep(0.8, 1, k))); });
  GEAR.act.forEach(q => { q.h.updateMatrix(); _g2.copy(q.b).applyMatrix4(q.h.matrix); _g1.copy(_g2).sub(q.a); const L = _g1.length(); _g1.normalize(); const Q = q.cy.quaternion.setFromUnitVectors(_Y, _g1); q.pr.quaternion.copy(Q); q.cy.scale.y = Math.min(q.L, L); q.cy.position.copy(q.a).addScaledVector(_g1, q.cy.scale.y / 2); q.pr.scale.y = L; q.pr.position.copy(q.a).addScaledVector(_g1, L / 2); });
}
