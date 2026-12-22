/* Piper Arrow, Teil 35: Fahrwerkshydraulik. Elektrisch angetriebene, umkehrbare Pumpe mit eigenem Behälter hinter dem Gepäckraum, eine Leitung zum Einfahren, eine zum Ausfahren,
   drei Zylinder, Druckschalter, Freifallventil, Endschalter und Bodenschalter (squat switch). Lage der Geräte ungefähr, Schaltung nach der Systembeschreibung. */
const P_HPUMP = part('hyd-pump', 'hyd'), P_HLINE = part('hyd-lines', 'hyd'), P_ACT = part('gear-actuators', 'hyd'), P_PSW = part('pressure-switch', 'hyd'), P_FFV = part('free-fall-valve', 'hyd'), P_SQUAT = part('squat-switch', 'hyd'), P_LIMIT = part('gear-switches', 'hyd'), P_EXT = part('gear-extender', 'hyd');
MAT.hUp = M(0xe8558c, { roughness: 0.45, metalness: 0.1, envMapIntensity: 0.5 }); MAT.hDn = M(0x9a7bff, { roughness: 0.45, metalness: 0.1, envMapIntensity: 0.5 });
const HP0 = V(-3.30, -0.34, -0.12), ACTS = [];
(function () {
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.7, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide });
  P_HPUMP.g.add(rod(HP0.clone().add(V(0.10, 0, 0)), HP0.clone().add(V(0.0, 0, 0)), 0.045, MAT.black, 20), rod(HP0, HP0.clone().add(V(-0.05, 0, 0)), 0.05, MAT.alu, 20), rod(HP0.clone().add(V(-0.05, 0, 0)), HP0.clone().add(V(-0.17, 0, 0)), 0.055, see, 24), rod(HP0.clone().add(V(-0.12, 0.05, 0)), HP0.clone().add(V(-0.12, 0.075, 0)), 0.014, MAT.red, 10));
  P_HPUMP.g.add(mesh(new T.CylinderGeometry(0.048, 0.048, 0.11, 20, 1, false).rotateZ(PI / 2), MAT.oil2, HP0.x - 0.11, HP0.y, HP0.z));
  /* Zylinder: a fest, b am Bein (lokal). up = Seite, die beim Einfahren Druck bekommt */
  const mk = (leg, a, b, axis, z0) => {
    const g = new T.Group(); P_ACT.g.add(g); g.position.copy(a); const len = axis === 'n' ? 0.40 : 0.56, r = 0.021;
    g.add(mesh(revolve([[0, 0], [r, 0], [r, len], [0, len]], { seg: 18 }), see), rod(V(0, -0.01, 0), V(0, 0.012, 0), r * 1.15, MAT.steel, 16), rod(V(0, len - 0.012, 0), V(0, len + 0.008, 0), r * 1.15, MAT.steel, 16));
    const rodG = new T.Group(); g.add(rodG); const L = V(0, 0, 0); rodG.add(rod(V(0, 0, 0), V(0, -1, 0), 0.0085, MAT.chrome, 10)); const pis = rod(V(0, 0.006, 0), V(0, -0.006, 0), r * 0.92, MAT.steel, 16); g.add(pis);
    const ch = [MAT.hDn, MAT.hUp].map(m => { const q = m.clone(); q.transparent = true; q.opacity = 0.7; q.depthWrite = false; const c = mesh(new T.CylinderGeometry(r * 0.88, r * 0.88, 1, 16), q); c.userData.keep = true; g.add(c); return c; });
    rodG.children[0].userData.keep = true; pis.userData.keep = true;
    ACTS.push({ g: g, a: a, b: b, leg: leg, ax: axis, len: len, rod: rodG, pis: pis, ch: ch }); return g;
  };
  [1, -1].forEach(s => {
    const leg = GEAR.legs[s]; leg.fix.add(box(0.012, 0.12, 0.03, MAT.steel, -0.115, -0.05, 0));
    mk(leg, V(-2.045, -0.455, s * 0.90), V(-0.122, -0.10, 0), s);
  });
  mk(GEAR.nose, V(0.12, -0.42, 0.125), V(-0.01, -0.13, 0.075), 'n'); GEAR.nose.fix.add(rod(V(-0.01, -0.13, 0.02), V(-0.01, -0.13, 0.085), 0.008, MAT.steel, 8));
  /* Leitungen: rosa = Einfahren, violett = Ausfahren; unter dem Kabinenboden */
  const F = up => ({ col: up ? '#ff86b3' : '#b9a2ff', size: 0.0085, gap: 0.12, v: 0.55, on: () => !!E.hpump || (E.emer && E.gearMove), rate: () => (E.hpump === 'up' ? 1 : -1) * (up ? 1 : -1) });
  const ln = (up, pts) => pipe(P_HLINE, pts, 0.0055, up ? MAT.hUp : MAT.hDn, { rad: 0.04, flow: F(up) });
  [true, false].forEach(up => {
    const d = up ? 0 : 0.03, x0 = HP0.x - 0.025, tz = -0.06 - d;
    ln(up, [V(x0 + (up ? 0.012 : -0.012), HP0.y - 0.05, HP0.z + (up ? 0.01 : -0.01)), V(-3.2, -0.49, tz), V(-2.12, -0.515, tz)]);
    ln(up, [V(-2.12, -0.515, tz), V(-1.2, -0.515, tz), V(-0.16, -0.50, tz), V(-0.10, -0.28, tz + 0.19), V(0.03, -0.275, 0.135 + d), up ? V(0.42, -0.50, 0.128) : V(0.12, -0.39, 0.128)]);
    [1, -1].forEach(s => ln(up, [V(-2.12, -0.515, tz), V(-2.12 - d, -0.53, s * 0.42), V(-2.10 - d, -0.50, s * 0.70), up ? V(-1.965, -0.50, s * 1.40) : V(-2.045, -0.455, s * 0.90)]));
  });
  P_PSW.g.add(rod(HP0.clone().add(V(-0.02, 0.05, 0.02)), HP0.clone().add(V(-0.02, 0.10, 0.02)), 0.017, MAT.brass, 14), rod(HP0.clone().add(V(-0.02, 0.10, 0.02)), HP0.clone().add(V(-0.02, 0.118, 0.02)), 0.011, MAT.s_elec, 10));
  P_FFV.g.add(box(0.05, 0.035, 0.075, MAT.brass, -1.15, -0.515, -0.075), rod(V(-1.15, -0.50, -0.055), V(-1.15, -0.42, -0.055), 0.005, MAT.red, 8));
  /* Bodenschalter am linken Federbein, Endschalter an jeder Knickstrebe */
  const sq = onLeg(P_SQUAT, GEAR.legs[-1]); sq.add(box(0.03, 0.035, 0.022, MAT.s_elec, 0.045, -0.235, 0), rod(V(0.045, -0.25, 0), V(0.045, -0.30, 0), 0.004, MAT.chrome, 6));
  [1, -1].forEach(s => { const a = GEAR.brace[s].a; P_LIMIT.g.add(box(0.03, 0.02, 0.03, MAT.s_elec, a.x, a.y + 0.012, a.z), box(0.03, 0.02, 0.03, MAT.s_elec, a.x + 0.02, a.y + 0.01, s * 1.0)); }); P_LIMIT.g.add(box(0.03, 0.02, 0.04, MAT.s_elec, 0.45, -0.425, 0));
  /* automatische Ausfahrhilfe: Fühlermast links aussen am Rumpf, Membrangerät unter der Rücksitzbank */
  const hm = V(-0.92, -0.18, -1).setZ(-fusHalf(-0.92, -0.18)); P_EXT.g.add(box(0.03, 0.05, 0.07, MAT.alu, hm.x, hm.y, hm.z - 0.03), rod(V(hm.x + 0.05, hm.y, hm.z - 0.055), V(hm.x, hm.y, hm.z - 0.055), 0.008, MAT.chrome, 10));
  pipe(P_EXT, [hm, V(-1.0, -0.40, -0.48), V(-1.5, -0.42, -0.40), V(-1.78, -0.42, -0.28)], 0.004, MAT.s_pitot, { rad: 0.05 }); P_EXT.g.add(rod(V(-1.78, -0.415, -0.24), V(-1.86, -0.415, -0.24), 0.06, MAT.dark, 22), rod(V(-1.86, -0.415, -0.24), V(-1.88, -0.415, -0.24), 0.045, MAT.alu, 22));
  pipe(P_EXT, [V(-1.78, -0.43, -0.2), V(-1.5, -0.50, -0.14), V(-1.18, -0.51, -0.10)], 0.004, MAT.steel, { rad: 0.04 });
})();
/* Zylinder zwischen festem Punkt und Bein ausrichten */
function setActuators() {
  ACTS.forEach(q => {
    const b = q.b.clone(); if (q.ax === 'n') b.applyAxisAngle(V(0, 0, 1), q.leg.g.rotation.z); else b.applyAxisAngle(V(1, 0, 0), q.leg.g.rotation.x); b.add(q.leg.g.position);
    const d = b.sub(q.a), l = d.length(); q.g.quaternion.setFromUnitVectors(_Y, d.normalize());
    const y = clamp(l - (q.ax === 'n' ? 0.19 : 0.21), 0.02, q.len - 0.02);
    q.pis.position.y = y; q.rod.position.y = l; q.rod.scale.y = l - y; q.ch[0].scale.y = Math.max(y - 0.01, 0.001); q.ch[0].position.y = y / 2; q.ch[1].scale.y = Math.max(q.len - y - 0.01, 0.001); q.ch[1].position.y = (q.len + y) / 2;
  });
}
setActuators();
