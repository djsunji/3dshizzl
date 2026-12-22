/* F/A-18C, Teil 17: Fahrwerk. Bugfahrwerk mit Doppelrad klappt nach vorn in den Bug, das Hauptfahrwerk mit gezogener Schwinge nach hinten in die Gondel, das Rad legt sich dabei flach.
   Radstand 5,42 m, Spur 3,11 m. Drehpunkte und Klappenbewegung sind angenähert. setGear(k): 1 = ausgefahren, 0 = eingefahren */
const P_NG = part('nose-gear', 'gear'), P_MG = part('main-gear', 'gear'), P_GD = part('gear-doors', 'gear');
const GEAR = { main: [], doors: [] }; let LAMP = null;
(function () {
  const wheel = (r, w) => { const g = new T.Group(); g.add(mesh(revolve([[r * 0.56, -w * 0.48], [r * 0.74, -w / 2], [r * 0.93, -w * 0.44], [r * 0.985, -w * 0.3], [r, -w * 0.1], [r, w * 0.1], [r * 0.985, w * 0.3], [r * 0.93, w * 0.44], [r * 0.74, w / 2], [r * 0.56, w * 0.48]], { axis: 'z', seg: 48 }), MAT.rubber)); g.add(mesh(revolve([[0, -w * 0.3], [r * 0.2, -w * 0.38], [r * 0.3, -w * 0.25], [r * 0.5, -w * 0.3], [r * 0.57, -w * 0.45], [r * 0.57, w * 0.45], [r * 0.5, w * 0.3], [r * 0.3, w * 0.25], [r * 0.2, w * 0.38], [0, w * 0.3]], { axis: 'z', seg: 40 }), MAT.white)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; [1, -1].forEach(q => g.add(mesh(new T.CylinderGeometry(r * 0.05, r * 0.05, w * 0.6, 10).rotateX(PI / 2), MAT.dark, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, 0))); } return g; };
  /* Bug: Drehpunkt oben, Zugstrebe nach hinten oben, Schleppstange vorn (für das Katapult, bei der Schweizer Version ohne Aufgabe) */
  const n = new T.Group(); n.position.set(X(5.42), 1.52, 0); P_NG.g.add(n); GEAR.nose = n; const wx = X(5.56) - X(5.42), wy = 0.28 - 1.52;
  n.add(rod(V(0, 0.05, 0), V(0.0, -0.66, 0), 0.062, MAT.white, 22)); n.add(rod(V(0, -0.62, 0), V(wx * 0.25, -1.08, 0), 0.042, MAT.chrome, 20)); n.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.12, 22), MAT.white, 0, -0.62, 0)); n.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.42, 18).rotateX(PI / 2), MAT.white, 0, 0.02, 0));
  n.add(rod(V(wx * 0.25, -1.08, 0), V(wx, wy, 0), 0.045, MAT.white, 16)); n.add(rod(V(wx, wy, -0.27), V(wx, wy, 0.27), 0.03, MAT.steel, 14)); n.add(rod(V(0.05, -0.62, 0), V(0.12, -0.9, 0), 0.016, MAT.white, 8)); n.add(rod(V(0.12, -0.9, 0), V(0.02, -1.1, 0), 0.016, MAT.white, 8));          // Schere
  [1, -1].forEach(s => { const w = wheel(0.28, 0.165); w.position.set(wx, wy, s * 0.215); n.add(w); n.add(rod(V(0.05, -0.98, s * 0.05), V(0.62, -0.72, s * 0.03), 0.018, MAT.white, 8)); });
  n.add(mesh(new T.CylinderGeometry(0.075, 0.06, 0.06, 22).rotateZ(PI / 2), MAT.alu, 0.09, -0.34, -0.02)); LAMP = mesh(new T.CircleGeometry(0.066, 24).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0xdfe6ea) }), 0.122, -0.34, -0.02); LAMP.userData.keep = true; n.add(LAMP);
  const st = new T.Group(); GEAR.brace = rod(V(X(6.72), 1.52, 0), V(X(5.44), 0.86, 0), 0.05, MAT.white, 18, 0.042); st.add(GEAR.brace); GEAR.brace.userData.keep = true; P_NG.g.add(st); GEAR.bracePivot = st;
  /* Haupt: Schwenkarm nach aussen unten, daran die gezogene Schwinge mit dem Rad, Dämpfer dazwischen */
  [1, -1].forEach(s => {
    const h = new T.Group(); h.position.set(X(10.35), 1.42, s * 0.80); P_MG.g.add(h); const A = V(-0.18, -0.62, s * 0.50), WH = V(X(11.0) - X(10.35), 0.38 - 1.42, s * 0.60);
    h.add(mesh(new T.CylinderGeometry(0.07, 0.07, 0.34, 20).rotateX(PI / 2), MAT.white, 0, 0, 0)); h.add(rod(V(0, 0, 0), A, 0.075, MAT.white, 20, 0.062)); h.add(rod(V(-0.42, 0.02, -s * 0.02), V(-0.17, -0.52, s * 0.42), 0.034, MAT.white, 14)); h.add(mesh(new T.CylinderGeometry(0.07, 0.07, 0.2, 20).rotateX(PI / 2), MAT.white, A.x, A.y, A.z));
    h.add(rod(A, WH, 0.055, MAT.white, 18, 0.048)); h.add(rod(V(-0.62, -0.18, s * 0.26), V(-0.60, -0.62, s * 0.49), 0.046, MAT.white, 16)); h.add(rod(V(-0.60, -0.60, s * 0.48), V(-0.60, -0.92, s * 0.58), 0.028, MAT.chrome, 14)); h.add(rod(V(-0.62, -0.18, s * 0.26), V(-0.05, -0.12, s * 0.1), 0.04, MAT.white, 14));
    const tw = new T.Group(); tw.position.copy(WH); h.add(tw); const w = wheel(0.38, 0.29); w.position.z = s * 0.16; tw.add(w); tw.add(rod(V(0, 0, -s * 0.02), V(0, 0, s * 0.18), 0.045, MAT.steel, 14)); tw.add(mesh(new T.CylinderGeometry(0.17, 0.17, 0.09, 28).rotateX(PI / 2), MAT.dark, 0, 0, s * 0.02));
    h.add(new T.Mesh(sweep(rline([V(0.0, -0.05, s * 0.05), V(-0.12, -0.5, s * 0.46), V(-0.4, -0.86, s * 0.54), V(-0.62, -1.0, s * 0.58)], 0.06), 0.009, 6), MAT.rubber));
    GEAR.main.push({ g: h, w: tw, s: s });
  });
  /* Klappen: Bug zwei lange Hälften, Haupt je eine grosse und eine schmale. Flächen folgen dem Rumpf */
  const skin = (C, d0, d1, a0, a1, sd, o) => surf((u, v) => { const d = lerp(d0, d1, u), c = C(d), a = lerp(a0, a1, v), q = Math.sin(a), e = 2 / c[5]; return V(X(d), c[3] + spow(q, e) * (c[3] - c[1] + o), sd * (c[6] + spow(Math.cos(a), e) * (c[2] + o))); }, 18, 12, { out: V(0, -1, 0), uv: (u, v) => { const d = lerp(d0, d1, u), c = C(d); return [d / PS.d, (c[3] + spow(Math.sin(lerp(a0, a1, v)), 2 / c[5]) * (c[3] - c[1]) - PS.y0) / PS.h]; } });
  const door = (C, d0, d1, a0, a1, sd, k, n) => { const e = a => { const f = d => { const c = C(d); return V(X(d), c[3] + spow(Math.sin(a), 2 / c[5]) * (c[3] - c[1]), sd * (c[6] + spow(Math.cos(a), 2 / c[5]) * c[2])); }; return hinge(f(d0), f(d1), V(0, 0, sd)); }, h = e(a1); h.add(new T.Mesh(skin(C, d0, d1, a0, a1, sd, 0.006), MAT.body)); h.add(new T.Mesh(skin(C, d0, d1, a0, a1, sd, -0.012), MAT.white)); P_GD.g.add(h.g); GEAR.doors.push({ p: h.pivot, k: k * sd * D2R, n: n }); };
  [1, -1].forEach(s => { door(coreC, 3.55, 5.72, -PI / 2, -1.0, s, 88, 0); door(nacC, 10.2, 12.35, -PI / 2 + 0.05, -0.62, s, 96, 1); });
  /* offene Schächte: dunkle Flächen dicht unter der Haut */
  P_GD.bay = new T.Group(); P_GD.g.add(P_GD.bay); [1, -1].forEach(s => { P_GD.bay.add(new T.Mesh(skin(coreC, 3.56, 5.71, -PI / 2, -1.0, s, 0.003), MAT.bay)); P_GD.bay.add(new T.Mesh(skin(nacC, 10.22, 12.33, -PI / 2 + 0.05, -0.62, s, 0.003), MAT.bay)); });
})();
const _gz = new T.Matrix4();
function setGear(k) {
  const d = sstep(0, 0.3, k), l = sstep(0.18, 1, k), a = 1 - l;                                   // zuerst die Klappen, dann die Beine
  GEAR.nose.rotation.z = a * 100 * D2R; GEAR.bracePivot.visible = l > 0.02; const e = V(X(5.42) + 0.0, 1.52, 0).add(V(0.66 * Math.sin(a * 100 * D2R), -0.66 * Math.cos(a * 100 * D2R), 0)), f = V(X(6.72), 1.52, 0), D = e.sub(f), L = D.length(); GEAR.brace.position.copy(f).addScaledVector(D, 0.5); GEAR.brace.scale.y = L / 1.4402; GEAR.brace.quaternion.setFromUnitVectors(_Y, D.normalize());
  GEAR.main.forEach(m => { m.g.rotation.order = 'ZXY'; m.g.rotation.z = -a * 84 * D2R; m.g.rotation.x = m.s * a * 24 * D2R; m.w.rotation.x = m.s * a * 78 * D2R; });
  GEAR.doors.forEach(q => { q.p.rotation.z = q.k * d; }); P_GD.bay.visible = k > 0.01; P_NG.legs = k > 0.01; GEAR.nose.visible = k > 0.01; GEAR.main.forEach(m => { m.g.visible = k > 0.01; });
}
