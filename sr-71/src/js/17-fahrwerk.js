/* SR-71A, Teil 17: Fahrwerk. Bugfahrwerk mit zwei Rädern klappt nach vorn, die Hauptbeine mit je drei Rädern klappen nach innen in den Rumpf, wo der Kraftstoff ringsum die Reifen kühlt.
   Radstand 11,53 m, Spur 5,08 m. Reifen mit Aluminiumpulver gegen die Wärme. Drehpunkte angenähert. setGear(k): 1 = ausgefahren, 0 = eingefahren */
const P_NG = part('nose-gear', 'gear'), P_MG = part('main-gear', 'gear'), P_GD = part('gear-doors', 'gear');
const GEAR = { main: [], doors: [], nd: 10.6, md: 22.13, mz: 2.54 }; let LAMP = null;
/* Beine und Felgen blankes, mattes Metall, Klappen innen dunkles Titan (nach Fotos der Museumsflugzeuge); nichts am Fahrwerk ist weiss */
const LEG = M(0x9aa0a6, { roughness: 0.46, metalness: 0.72 }), DIN = M(0x4a4d52, { roughness: 0.6, metalness: 0.55, side: T.DoubleSide });
(function () {
  const tyre = M(0x8d9296, { roughness: 0.72, metalness: 0.35 }), wheel = (r, w, mat) => { const g = new T.Group(); g.add(mesh(revolve([[r * 0.58, -w * 0.48], [r * 0.76, -w / 2], [r * 0.93, -w * 0.44], [r * 0.985, -w * 0.3], [r, -w * 0.1], [r, w * 0.1], [r * 0.985, w * 0.3], [r * 0.93, w * 0.44], [r * 0.76, w / 2], [r * 0.58, w * 0.48]], { axis: 'z', seg: 48 }), mat)); g.add(mesh(revolve([[0, -w * 0.32], [r * 0.2, -w * 0.4], [r * 0.3, -w * 0.25], [r * 0.52, -w * 0.3], [r * 0.59, -w * 0.45], [r * 0.59, w * 0.45], [r * 0.52, w * 0.3], [r * 0.3, w * 0.25], [r * 0.2, w * 0.4], [0, w * 0.32]], { axis: 'z', seg: 40 }), LEG)); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.add(mesh(new T.CylinderGeometry(r * 0.05, r * 0.05, w * 0.62, 10).rotateX(PI / 2), MAT.dark, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0)); } return g; };
  /* Bug */
  const n = new T.Group(), ny = 1.98; n.position.set(X(GEAR.nd), ny, 0); P_NG.g.add(n); GEAR.nose = n; const wy = 0.32 - ny;
  n.add(rod(V(0, 0.05, 0), V(0, -0.98, 0), 0.075, LEG, 24)); n.add(rod(V(0, -0.95, 0), V(0, wy + 0.02, 0), 0.05, MAT.chrome, 20)); n.add(mesh(new T.CylinderGeometry(0.09, 0.09, 0.14, 24), LEG, 0, -0.95, 0)); n.add(mesh(new T.CylinderGeometry(0.055, 0.055, 0.56, 18).rotateX(PI / 2), LEG, 0, 0.02, 0)); n.add(rod(V(0, wy, -0.26), V(0, wy, 0.26), 0.04, MAT.steel, 14));
  n.add(rod(V(-0.07, -0.95, 0), V(-0.22, -1.20, 0), 0.02, LEG, 8)); n.add(rod(V(-0.22, -1.20, 0), V(-0.05, wy + 0.10, 0), 0.02, LEG, 8)); [1, -1].forEach(s => { const w = wheel(0.32, 0.18, MAT.rubber); w.position.set(0, wy, s * 0.17); n.add(w); }); [1, -1].forEach(s => n.add(mesh(new T.CylinderGeometry(0.085, 0.07, 0.07, 22).rotateZ(PI / 2), MAT.alu, 0.10, -0.62, s * 0.11)));
  LAMP = new T.Group(); [1, -1].forEach(s => { const m = mesh(new T.CircleGeometry(0.075, 24).rotateY(PI / 2), MAT.lampM = MAT.lampM || new T.MeshBasicMaterial({ color: lin(0xdfe6ea) }), 0.137, -0.62, s * 0.11); m.userData.keep = true; n.add(m); });
  GEAR.brace = rod(V(0, 0, 0), V(0, 1, 0), 0.05, LEG, 18, 0.042); GEAR.brace.userData.keep = true; P_NG.g.add(GEAR.brace);
  /* Haupt: drei Räder auf einer Achse */
  [1, -1].forEach(s => {
    const h = new T.Group(), hy = 2.18; h.position.set(X(GEAR.md), hy, s * GEAR.mz); P_MG.g.add(h); const ay = 0.36 - hy;
    h.add(mesh(new T.CylinderGeometry(0.10, 0.10, 0.62, 24).rotateZ(PI / 2), LEG, 0, 0, 0)); h.add(rod(V(0, 0, 0), V(0, -1.05, 0), 0.105, LEG, 26, 0.095)); h.add(rod(V(0, -1.0, 0), V(0, ay, 0), 0.068, MAT.chrome, 22)); h.add(mesh(new T.CylinderGeometry(0.12, 0.12, 0.12, 26), LEG, 0, -1.02, 0)); h.add(rod(V(0, ay, -0.42), V(0, ay, 0.42), 0.055, MAT.steel, 18));
    h.add(rod(V(0.10, -1.0, 0), V(0.34, -1.30, 0), 0.03, LEG, 10)); h.add(rod(V(0.34, -1.30, 0), V(0.07, ay + 0.12, 0), 0.03, LEG, 10)); h.add(rod(V(0.62, 0.02, 0), V(0.06, -0.80, 0), 0.045, LEG, 14)); [-0.28, 0, 0.28].forEach(z => { const w = wheel(0.355, 0.23, tyre); w.position.set(0, ay, z); h.add(w); });
    h.add(new T.Mesh(sweep(rline([V(-0.12, -0.05, 0), V(-0.13, -0.9, 0), V(-0.24, -1.3, 0), V(-0.08, ay + 0.1, 0.12)], 0.08), 0.011, 6), MAT.rubber)); GEAR.main.push({ g: h, s: s });
  });
  /* Klappen aus der Unterseite geschnitten: Bug zwei Hälften, Haupt je eine grosse innen und eine schmale am Bein */
  const skin = (d0, d1, z0, z1, s, o) => surf((u, v) => { const d = lerp(d0, d1, u), z = lerp(z0, z1, v), w = z > fusC(d)[1] * 0.97; return V(X(d), (w ? WG.y(z) - wingT(z, (d - WG.le(z)) / (WG.te(z) - WG.le(z))) : Math.min(botAt(d, z), WG.y(z) - (d > 17 ? wingT(z, (d - WG.le(z)) / (WG.te(z) - WG.le(z))) : -9))) - o, s * z); }, 14, 12, { out: V(0, -1, 0), uv: (u, v) => planUV(V(X(lerp(d0, d1, u)), 0, lerp(z0, z1, v))) });
  const door = (d0, d1, z0, z1, hz, s, k) => { const g = skin(d0, d1, z0, z1, s, 0.006), yh = d => Math.min(botAt(d, hz), 2.3) - 0.0, h = hinge(V(X(d0), yh(d0), s * hz), V(X(d1), yh(d1), s * hz), V(0, 0, s)); h.add(new T.Mesh(g, MAT.low)); h.add(new T.Mesh(skin(d0, d1, z0, z1, s, -0.014), DIN)); P_GD.g.add(h.g); GEAR.doors.push([h.pivot, k * s * D2R]); };
  P_GD.bay = new T.Group(); P_GD.g.add(P_GD.bay); [1, -1].forEach(s => { door(8.75, 10.95, 0.005, 0.36, 0.36, s, 92); door(21.35, 22.9, 0.12, 1.30, 0.12, s, -84); [[8.78, 10.92, 0.0, 0.35], [21.38, 22.87, 0.13, 2.85]].forEach(q => P_GD.bay.add(new T.Mesh(skin(q[0], q[1], q[2], q[3], s, 0.003), MAT.bay))); });
})();
const _g1 = V(0, 0, 0);
function setGear(k) {
  const d = sstep(0, 0.3, k), l = sstep(0.18, 1, k), a = 1 - l, vis = k > 0.01;            // zuerst die Klappen, dann die Beine
  GEAR.nose.rotation.z = a * 97 * D2R; GEAR.nose.visible = vis; GEAR.brace.visible = l > 0.02; const t = a * 97 * D2R, e = V(X(GEAR.nd) + 0.80 * Math.sin(t), 1.98 - 0.80 * Math.cos(t), 0), f = V(X(GEAR.nd + 1.05), 1.95, 0); _g1.copy(e).sub(f); GEAR.brace.position.copy(f).addScaledVector(_g1, 0.5); GEAR.brace.scale.y = _g1.length(); GEAR.brace.quaternion.setFromUnitVectors(_Y, _g1.normalize());
  GEAR.main.forEach(m => { m.g.rotation.x = m.s * a * 88 * D2R; m.g.visible = vis; }); GEAR.doors.forEach(q => { q[0].rotation.z = q[1] * d; }); P_GD.bay.visible = vis;
}
