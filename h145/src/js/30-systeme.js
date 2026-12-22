/* H145, Teil 30: Steuerung, Hydraulik, Kraftstoff, Elektrik, Brandschutz, Lichter und Antennen. Lage der Leitungen angenähert. */
const P_CYC = part('cyclic', 'ctl'), P_COL = part('collective', 'ctl'), P_PED = part('pedals', 'ctl'), P_ROD = part('control-rods', 'ctl'), P_TRIM = part('afcs-actuators', 'ctl');
const P_HY1 = part('hydraulic-1', 'hyd'), P_HY2 = part('hydraulic-2', 'hyd'), P_MACT = part('main-actuators', 'hyd'), P_YACT = part('yaw-actuator', 'hyd');
const P_MT = part('main-tank', 'fuel'), P_ST = part('supply-tank', 'fuel'), P_XP = part('transfer-pumps', 'fuel'), P_PP = part('prime-pumps', 'fuel'), P_FL = part('fuel-lines', 'fuel'), P_FV = part('shut-off-valves', 'fuel');
const P_GEN = part('starter-generators', 'elec'), P_BAT = part('battery', 'elec'), P_BUS = part('master-boxes', 'elec'), P_WIRE = part('wiring', 'elec'), P_EPU = part('external-power', 'elec');
const P_FDET = part('fire-detectors', 'fire'), P_BOT = part('fire-bottle', 'fire');
const P_NAV = part('nav-lights', 'light'), P_STR = part('anti-collision', 'light'), P_LAND = part('landing-lights', 'light'), P_ANT = part('antennas', 'light'), P_PIT = part('pitot-static', 'light');
const CT = { cyc: [], col: [], ped: [], act: [] };
(function () {
  /* Steuerknüppel, Pitch, Pedale: beide Sitze, der Kommandant sitzt rechts */
  [0.4, -0.4].forEach(z => {
    const c = new T.Group(); c.position.set(2.2, FL + 0.02, z); c.add(new T.Mesh(sweep(rline([V(0, 0, 0), V(0.05, 0.22, 0), V(-0.05, 0.40, 0), V(-0.03, 0.52, 0)], 0.1), 0.013, 10), MAT.dark)); c.add(rod(V(-0.035, 0.49, 0), V(-0.015, 0.62, 0), 0.02, MAT.rubber, 12, 0.024)); c.add(ball(0.007, MAT.redS, -0.035, 0.605, 0.008, 8)); P_CYC.g.add(c); CT.cyc.push(c);
    P_CYC.g.add(mesh(new T.ConeGeometry(0.06, 0.07, 18), MAT.rubber, 2.2, FL + 0.035, z));
    const l = new T.Group(); l.position.set(1.72, FL + 0.08, z - 0.27); l.add(rod(V(0, 0, 0), V(0.40, 0.08, 0), 0.014, MAT.dark, 10)); l.add(rod(V(0.27, 0.054, 0), V(0.42, 0.084, 0), 0.02, MAT.rubber, 12)); l.add(box(0.07, 0.055, 0.075, MAT.panel2, 0.45, 0.10, 0)); P_COL.g.add(l); CT.col.push(l);
    [1, -1].forEach(s => { const p = new T.Group(); p.position.set(2.72, FL + 0.03, z + s * 0.095); p.add(rod(V(0, 0, 0), V(-0.01, 0.13, 0), 0.01, MAT.alu, 8)); const b = box(0.018, 0.14, 0.08, MAT.alu, -0.015, 0.17, 0); b.rotation.z = 0.3; p.add(b); P_PED.g.add(p); CT.ped.push([p, s]); });
  });
  const SR = MAT.s_ctl; [0, 1, 2].forEach(i => { const z = -0.07 + i * 0.07; P_ROD.g.add(new T.Mesh(sweep(rline([V(2.15, FL - 0.06, z), V(1.70, FL - 0.06, z), V(1.68, 1.2, z * 1.6 - 0.0), V(1.68, 2.36, z * 1.6), V(0.62, 2.41, z * 1.6), V([0.21, -0.02, -0.02][i] + 0.12, 2.44, [0, -0.3, 0.3][i])], 0.05, 5), 0.0085, 7), SR)); });
  P_ROD.g.add(new T.Mesh(sweep(rline([V(2.68, FL - 0.03, 0.14), V(1.66, FL - 0.05, 0.14), V(1.66, 2.37, 0.18), V(-0.5, 2.42, 0.09), V(-2.4, 2.54, 0.06), V(-6.0, 2.5, 0.05), V(-6.72, 2.41, -0.05)], 0.08, 5), 0.0075, 7), SR));
  [[1.9, -0.07], [1.9, 0], [1.9, 0.07]].forEach(q => { P_TRIM.g.add(box(0.12, 0.05, 0.05, MAT.panel2, q[0], FL - 0.11, q[1])); }); [0.9, 1.05].forEach(x => P_TRIM.g.add(rod(V(x, 2.41, -0.1), V(x - 0.12, 2.41, -0.1), 0.018, MAT.dark, 12)));
  /* drei Hauptsteller (längs, quer, quer) unter der Taumelscheibe, jeder mit zwei Kolben auf einer Achse */
  [0, 2.09, 4.19].forEach((a, k) => { const g = new T.Group(), r = 0.21, f = V(r * Math.cos(a), 0, r * Math.sin(a)); [[2.60, P_MACT, MAT.s_hyd1, 0.035], [2.71, P_MACT, MAT.s_hyd2, 0.035]].forEach(q => { const R = r + 0.06; P_MACT.g.add(mesh(new T.CylinderGeometry(q[3], q[3], 0.095, 18), q[2], R * Math.cos(a), q[0] + 0.05, R * Math.sin(a))); }); const pr = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 10), MAT.chrome); pr.userData.keep = true; P_MACT.g.add(pr); CT.act.push({ m: pr, a: a, R: r + 0.06 }); P_MACT.g.add(box(0.06, 0.04, 0.06, MAT.dark, (r + 0.06) * Math.cos(a), 2.57, (r + 0.06) * Math.sin(a))); });
  P_YACT.g.add(rod(V(-5.86, 2.40, -0.05), V(-6.10, 2.40, -0.05), 0.024, MAT.s_hyd1, 14)); P_YACT.g.add(rod(V(-5.86, 2.34, -0.05), V(-6.10, 2.34, -0.05), 0.024, MAT.s_hyd2, 14)); P_YACT.g.add(rod(V(-6.10, 2.37, -0.05), V(-6.86, 2.39, -0.075), 0.009, MAT.chrome, 8));
  /* zwei getrennte Hydrauliksysteme vor dem Hauptgetriebe: Behälter, Pumpe am Getriebe, Ventilblock, Leitungen */
  [[P_HY1, -1, MAT.s_hyd1, SYS.hyd1, 0], [P_HY2, 1, MAT.s_hyd2, SYS.hyd2, 1]].forEach(q => {
    const P = q[0], s = q[1], on = () => E.hyd[q[4]] > 40, rt = () => 0.5 + E.nr / 200;
    P.g.add(box(0.17, 0.11, 0.13, MAT.alu, 0.62, 2.53, s * 0.13)); P.g.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.12, 20), q[2], 0.62, 2.64, s * 0.13)); P.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.02, 12), MAT.dark, 0.62, 2.71, s * 0.13));
    P.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.10, 18).rotateZ(PI / 2), q[2], 0.33, 2.47, s * 0.10));
    const fl = v => ({ rad: 0.04, flow: { col: q[3], on: on, rate: rt, v: v || 0.35, gap: 0.07, size: 0.007 } });
    pipe(P, [[0.54, 2.50, s * 0.11], [0.45, 2.47, s * 0.10], [0.38, 2.47, s * 0.10]], 0.008, q[2], fl()); pipe(P, [[0.28, 2.49, s * 0.12], [0.30, 2.58, s * 0.16], [0.30, 2.62 + q[4] * 0.1, s * 0.07]], 0.006, q[2], fl());
    [2.09, 4.19].forEach((a, k) => pipe(P, [[0.30, 2.62 + q[4] * 0.1, s * 0.07], [0.27 * Math.cos(a / 2), 2.66 + q[4] * 0.1, (k ? -1 : 1) * 0.29], [0.27 * Math.cos(a), 2.65 + q[4] * 0.1, 0.27 * Math.sin(a) * 1.1]], 0.006, q[2], fl()));
    pipe(P, [[0.28, 2.47, s * 0.13], [-0.1, 2.43, s * 0.35], [-0.55, 2.42, s * 0.12], [-2.4, 2.47, s * 0.08], [-5.9, 2.42, s * 0.07], [-6.42, q[4] ? 2.30 : 2.36, -0.03]], 0.006, q[2], fl(0.6));
  });
  /* Tanks unter dem Kabinenboden */
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const g = new T.Mesh(surf((u, v) => { const a = v * TAU, z = (z0 + z1) / 2 + (z1 - z0) / 2 * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.3), y = (y0 + y1) / 2 + (y1 - y0) / 2 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.3); return V(lerp(x0, x1, u), y, z); }, 4, 44, { out: p => V(0, p.y - (y0 + y1) / 2, p.z - (z0 + z1) / 2) }), m); g.renderOrder = 2; return g; };
  P_MT.g.add(bx(0.44, 1.42, 0.60, 0.90, -0.60, 0.60, MAT.tank)); P_MT.g.add(bx(-0.98, -0.16, 0.66, 0.90, -0.54, 0.54, MAT.tank)); P_MT.g.add(bx(-0.16, 0.44, 0.58, 0.64, -0.25, 0.25, MAT.tank));
  [0, 1].forEach(i => { const s = i ? 1 : -1; P_ST.g.add(bx(-0.12, 0.40, 0.64, 0.90, s > 0 ? 0.02 : -0.60, s > 0 ? 0.60 : -0.02, MAT.tank2)); });
  P_MT.liq = [[0.46, 1.40, 0.61, 0.89, 0.57], [-0.96, -0.18, 0.67, 0.89, 0.51]].map(q => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), MAT.liq); m.position.set((q[0] + q[1]) / 2, 0, 0); m.scale.set(q[1] - q[0], 0.1, q[4] * 2); m.userData.q = q; m.userData.keep = true; P_MT.g.add(m); return m; });
  P_ST.liq = [-1, 1].map(s => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), MAT.liq); m.position.set(0.14, 0, s * 0.31); m.scale.set(0.5, 0.1, 0.55); m.userData.q = [0, 0, 0.65, 0.89]; m.userData.keep = true; P_ST.g.add(m); return m; });
  P_MT.g.add(new T.Mesh(sweep(rline([V(-0.75, 0.80, -0.50), V(-0.88, 1.02, -0.80), V(-0.90, 1.06, -0.855)], 0.05), 0.035, 12), MAT.dark)); P_MT.g.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.015, 20).rotateX(PI / 2), MAT.white, -0.90, 1.06, -0.858));
  [[0.62, 0], [-0.32, 1]].forEach(q => { P_XP.g.add(mesh(new T.CylinderGeometry(0.045, 0.05, 0.09, 18), MAT.s_fuel, q[0], 0.62, 0)); pipe(P_XP, [[q[0], 0.67, 0], [q[0], 0.85, 0], [q[1] ? -0.02 : 0.30, 0.85, q[1] ? 0.3 : -0.3], [q[1] ? -0.02 : 0.30, 0.76, q[1] ? 0.3 : -0.3]], 0.010, MAT.s_fuel, { rad: 0.04, flow: { col: SYS.fuel, v: 0.3, gap: 0.05, on: () => E.xfer && E.volts > 18 && E.main > 1 } }); });
  [0, 1].forEach(i => { const s = i ? 1 : -1; P_PP.g.add(mesh(new T.CylinderGeometry(0.035, 0.04, 0.08, 18), MAT.s_fuel, 0.10, 0.69, s * 0.34));
    pipe(P_FL, [[0.10, 0.73, s * 0.34], [0.10, 0.87, s * 0.34], [-0.05, 0.915, s * 0.70], [-0.72, 1.0, s * 0.80], [-0.78, 1.6, s * 0.79], [-0.78, 2.2, s * 0.69], [-0.79, 2.44, s * 0.56], [-0.76, 2.50, s * 0.34]], 0.011, MAT.s_fuel, { rad: 0.07, flow: { col: SYS.fuel, v: 0.45, gap: 0.08, on: () => E.e[i].ff > 1, rate: () => 0.5 + E.e[i].ff / 200 } });
    P_FV.g.add(box(0.07, 0.07, 0.07, MAT.redS, -0.782, 2.2, s * 0.68)); P_FV.g.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.05, 12).rotateX(PI / 2), MAT.dark, -0.782, 2.2, s * 0.63)); });
  /* Elektrik: Starter-Generatoren am Geräteträger der Triebwerke, Batterie in der Nase, Verteiler hinten in der Kabinenwand */
  [0, 1].forEach(i => { const s = i ? 1 : -1; P_GEN.g.add(mesh(new T.CylinderGeometry(0.068, 0.068, 0.20, 24).rotateZ(PI / 2), MAT.dark, EX0 + 0.12, ENG.y - 0.045, s * (ENG.z + 0.035))); P_GEN.g.add(mesh(new T.CylinderGeometry(0.071, 0.071, 0.03, 24).rotateZ(PI / 2), MAT.s_elec, EX0 + 0.10, ENG.y - 0.045, s * (ENG.z + 0.035))); P_BUS.g.add(box(0.2, 0.30, 0.09, MAT.panel2, -1.42, 1.60, s * 0.42)); P_BUS.g.add(box(0.21, 0.02, 0.095, MAT.s_elec, -1.42, 1.72, s * 0.42));
    pipe(P_WIRE, [[EX0 + 0.10, ENG.y - 0.11, s * (ENG.z + 0.04)], [-0.60, 2.42, s * 0.60], [-1.35, 2.42, s * 0.55], [-1.42, 1.76, s * 0.44]], 0.009, MAT.s_elec, { rad: 0.06, flow: { col: SYS.elec, v: 0.8, gap: 0.1, on: () => E.e[i].run && E.gen[i] } });
    pipe(P_WIRE, [[-1.36, 1.46, s * 0.42], [-1.30, 0.97, s * 0.62], [1.6, 0.90, s * 0.72], [2.42, 0.91, s * 0.30], [2.50, 0.95, s * 0.09], [2.60, 1.36, s * 0.06]], 0.007, MAT.s_elec, { rad: 0.07, flow: { col: SYS.elec, v: 0.8, gap: 0.14, on: () => E.volts > 18 } }); });
  P_BAT.g.add(box(0.24, 0.2, 0.26, MAT.redS, 2.93, 1.0, 0)); P_BAT.g.add(box(0.25, 0.03, 0.27, MAT.dark, 2.93, 1.105, 0)); [1, -1].forEach(s => P_BAT.g.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.03, 10), MAT.s_elec, 2.93, 1.13, s * 0.07)));
  pipe(P_WIRE, [[2.93, 1.15, 0.07], [2.88, 1.0, 0.16], [2.6, 0.89, 0.33], [1.6, 0.89, 0.74], [-1.28, 0.98, 0.66], [-1.40, 1.45, 0.46]], 0.010, MAT.s_elec, { rad: 0.06, flow: { col: '#ffdf7a', v: 0.7, gap: 0.12, on: () => E.bat && E.amps < -1 } });
  P_EPU.g.add(box(0.10, 0.09, 0.015, MAT.dark, -1.04, 1.21, 0.835)); [0, 1, 2].forEach(k => P_EPU.g.add(mesh(new T.CylinderGeometry(0.01, 0.01, 0.02, 10).rotateX(PI / 2), MAT.alu, -1.07 + k * 0.03, 1.21, 0.845)));
  /* Brandschutz: Fühler um jedes Triebwerk, eine Flasche mit zwei Auslässen hinter den Triebwerken */
  [0, 1].forEach(i => { const s = i ? 1 : -1; [[-0.72, 0.19], [-1.12, 0.25], [-1.45, 0.215]].forEach(q => { P_FDET.g.add(mesh(new T.TorusGeometry(q[1], 0.0045, 6, 36, PI).rotateY(PI / 2), MAT.s_fire, q[0], ENG.y, s * ENG.z)); P_FDET.g.add(ball(0.014, MAT.s_fire, q[0], ENG.y + q[1], s * ENG.z, 10)); });
    pipe(P_BOT, [[-1.72, 2.66, s * 0.08], [-1.55, 2.72, s * 0.16], [-1.25, 2.70, s * 0.20], [-0.95, 2.68, s * 0.21]], 0.009, MAT.s_fire, { rad: 0.06, flow: { col: '#e8f4ff', v: 1.4, gap: 0.06, size: 0.014, on: () => E.e[i].spray > 0 } }); });
  P_BOT.g.add(ball(0.095, MAT.redS, -1.78, 2.62, 0, 24)); P_BOT.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.05, 12), MAT.steel, -1.78, 2.72, 0));
})();
/* ---------- Lichter, Antennen, Sonden ---------- */
const LT = { nav: [], str: [], bcn: [], land: [] };
(function () {
  const em = c => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.15, roughness: 0.2 }), lamp = (P, c, x, y, z, r, key, sz) => { const m = ball(r, em(c), x, y, z, 14); m.userData.keep = true; P.g.add(m); const g = glow(c, sz || 0.5); g.position.set(x, y, z); g.visible = false; P.g.add(g); LT[key].push([m, g]); };
  lamp(P_NAV, 0xff2222, -5.35, 2.24, -1.365, 0.026, 'nav'); lamp(P_NAV, 0x22ff66, -5.35, 2.24, 1.365, 0.026, 'nav'); lamp(P_NAV, 0xffffff, -8.0, 2.44, 0, 0.026, 'nav');
  lamp(P_STR, 0xffffff, -7.62, 3.935, 0, 0.032, 'str', 1.3); P_STR.g.add(mesh(new T.CylinderGeometry(0.03, 0.04, 0.05, 16), MAT.dark, -7.62, 3.91, 0)); lamp(P_STR, 0xff3322, 0.72, 0.435, 0.0, 0.036, 'bcn', 0.9);
  [0.13, -0.13].forEach(z => { P_LAND.g.add(mesh(new T.CylinderGeometry(0.075, 0.06, 0.07, 22).rotateZ(-PI / 2 - 0.35), MAT.dark, 2.28, 0.55, z)); lamp(P_LAND, 0xfff4d8, 2.318, 0.537, z, 0.045, 'land', 1.5); });
  const fin = (pts, th, m) => P_FUS.blade3(pts, th, m || MAT.white);
  P_ANT.g.add(fin([[1.02, 2.84], [0.86, 2.86], [0.86, 3.02], [0.92, 3.02]], 0.012)); { const g = fin([[1.3, 0.46], [1.12, 0.46], [1.10, 0.27], [1.16, 0.27]], 0.012); P_ANT.g.add(g); }
  P_ANT.g.add(rod(V(-3.95, 2.62, 0.1), V(-4.22, 3.15, 0.13), 0.005, MAT.dark, 6)); P_ANT.g.add(fin([[-3.7, 2.15], [-3.92, 2.15], [-3.95, 1.94], [-3.85, 1.94]], 0.012)); P_ANT.g.add(mesh(new T.CylinderGeometry(0.05, 0.055, 0.02, 20), MAT.white, 1.5, 2.705, 0));
  [1, -1].forEach(s => P_ANT.g.add(new T.Mesh(sweep(rline([V(-3.2, 2.36, s * 0.19), V(-3.2, 2.36, s * 0.34), V(-3.5, 2.36, s * 0.34), V(-3.5, 2.36, s * 0.19)], 0.03), 0.007, 6), MAT.white)));
  [1, -1].forEach(s => { const y = 1.16, x = 3.05, z = bodyHalf(x, y); P_PIT.g.add(new T.Mesh(sweep(rline([V(x, y, s * (z - 0.01)), V(x + 0.02, y - 0.05, s * (z + 0.10)), V(x + 0.2, y - 0.05, s * (z + 0.10))], 0.03), 0.011, 8), MAT.steel)); P_PIT.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.006, 16).rotateX(PI / 2), MAT.steel, -2.1, 1.9, s * bodyHalf(-2.1, 1.9))); });
})();
function setLights(t) {
  const p = E.volts > 18, set = (a, on, k) => a.forEach(q => { q[0].material.emissiveIntensity = on ? k : 0.12; q[1].visible = on; }); set(LT.nav, p && E.sw.nav, 2.5); set(LT.land, p && E.sw.land, 4);
  const f = mod(t, 1.1), s = p && E.sw.strobe && (f < 0.06 || (f > 0.14 && f < 0.2)), b = p && E.sw.beacon && mod(t + 0.5, 1.2) < 0.14; const ch = s !== setLights.s || b !== setLights.b; setLights.s = s; setLights.b = b; set(LT.str, s, 5); set(LT.bcn, b, 4); return ch;
}
/* Bewegliche Teile der Steuerung und Füllstände nach dem Zustand E */
function setControls(E) {
  CT.cyc.forEach(c => { c.rotation.z = -E.cycX * 0.2; c.rotation.x = E.cycY * 0.2; }); CT.col.forEach(c => { c.rotation.z = 0.02 + E.coll * 0.42; }); CT.ped.forEach(q => { q[0].rotation.z = -q[1] * E.ped * 0.24; });
  CT.act.forEach(q => { const y0 = 2.8, up = SW.y - 0.02 + 0.05 * E.coll - (Math.cos(q.a) * Math.sin(E.cycX * 9 * D2R) + Math.sin(q.a) * Math.sin(E.cycY * 9 * D2R)) * 0.21; const a = V(q.R * Math.cos(q.a), y0, q.R * Math.sin(q.a)), b = V(0.205 * Math.cos(q.a), up, 0.205 * Math.sin(q.a)), d = b.clone().sub(a); q.m.position.copy(a).addScaledVector(d, 0.5); q.m.scale.y = d.length(); q.m.quaternion.setFromUnitVectors(_Y, d.normalize()); });
  FA.bl.forEach(f => { f.rotation.x = E.fan * 40 * D2R; });
  const lvl = (m, f) => { const q = m.userData.q, h = Math.max(0.002, (q[3] - q[2]) * clamp(f, 0, 1)); m.scale.y = h; m.position.y = q[2] + h / 2; }; P_MT.liq.forEach(m => lvl(m, E.main / TANK.main)); P_ST.liq.forEach((m, i) => lvl(m, E.sup[i] / TANK.sup));
  GT.cal[0].position.x = E.rbrake ? -0.378 : -0.366; GT.cal[1].position.x = E.rbrake ? -0.422 : -0.434;
  FLAME.forEach((m, i) => { const g = E.e[i], on = g.run || (g.starter && g.n1 > 14); m.material.opacity = on ? 0.35 + 0.35 * g.p / PW.eOei + 0.06 * Math.sin(E.t * 31 + i) : 0; });
  setDoors(E.doorC, E.doorS, E.doorR);
}

/* Triebwerksbrand (Lektion «Engine fire»): Flammen und Rauch an Triebwerk 1, danach der Nebel des Löschmittels. Flächen, die zur Kamera schauen, mit Rauschen im Shader */
const FIREFX = (function () {
  const g = new T.Group(), mats = [];
  const vs = 'uniform float s; varying vec2 u; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vec3 rt = normalize(cross(up, normalize(-p.xyz))); p.xyz += rt * position.x * s + up * position.y * s; gl_Position = projectionMatrix * p; }';
  const fs = 'uniform float t, a, k; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); } float fb(vec2 p){ return 0.5 * n(p) + 0.3 * n(p * 2.1 + 3.7) + 0.2 * n(p * 4.3 + 9.1); }' +
    'void main(){ float q = fb(vec2(u.x * 4.0 + k, u.y * 3.0 - t * (a > 1.5 ? 0.7 : 1.9) + k)), w = abs(u.x - 0.5) * 2.0;' +
    'if (a > 1.5) { float d = smoothstep(0.35, 0.75, q + (1.0 - w * 1.2) * 0.45 - abs(u.y - 0.4) * 0.9); d *= smoothstep(0.0, 0.15, u.y) * smoothstep(1.0, 0.6, u.y) * smoothstep(1.0, 0.6, w); gl_FragColor = vec4(a > 2.5 ? vec3(0.93, 0.96, 1.0) : vec3(0.06, 0.055, 0.05), d * 0.6); return; }' +
    'float f = q * 1.25 + 0.42 - u.y * 1.05 - w * (0.35 + u.y * 0.9); f *= smoothstep(0.0, 0.08, u.y); float d = smoothstep(0.12, 0.42, f); vec3 c = mix(vec3(0.85, 0.12, 0.01), vec3(1.0, 0.50, 0.05), smoothstep(0.2, 0.5, f)); c = mix(c, vec3(1.0, 0.90, 0.50), smoothstep(0.5, 0.8, f)); gl_FragColor = vec4(c, d); }';
  const add = (kind, x, y, z, s, k) => { const m = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, a: { value: kind }, k: { value: k }, s: { value: s } }, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }); mats.push(m);
    const q = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.45, 0), m); q.position.set(x, y, z); q.frustumCulled = false; q.renderOrder = kind > 1 ? 7 : 8; q.raycast = () => {}; q.userData.kind = kind; g.add(q); };
  [[-0.95, 0.42, 1.3], [-1.15, 0.55, 4.7], [-1.35, 0.46, 8.1]].forEach(a => add(1, a[0], 2.62, -0.42, a[1], a[2])); add(2, -1.3, 2.95, -0.40, 1.1, 2.2); add(3, -1.0, 2.50, -0.44, 0.75, 5.5); add(3, -1.35, 2.50, -0.44, 0.75, 7.5);
  root.add(g); g.visible = false; g.userData.mats = mats; return g;
})();
let fireK = 0;
function updateFire(dt) {
  const e = E.e[0], wet = e.spray > 0, to = e.fire ? (wet ? 0.25 : 1) : 0; fireK += clamp(to - fireK, -dt * 0.6, dt * 1.2); const on = fireK > 0.01 || wet, was = FIREFX.visible; FIREFX.visible = on;
  if (on) FIREFX.children.forEach(q => { const u = q.material.uniforms; u.t.value += dt; q.visible = q.userData.kind === 3 ? wet : fireK > 0.02; if (q.userData.s == null) q.userData.s = u.s.value; u.s.value = q.userData.s * (q.userData.kind === 3 ? 1 : Math.max(fireK, 0.05)); });
  return on || was;
}
