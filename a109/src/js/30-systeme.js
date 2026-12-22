/* A109S, Teil 30: Steuerung, Hydraulik, Kraftstoff, Elektrik, Brandschutz, Lichter und Antennen. Lage der Leitungen und Geräte angenähert. */
const P_CYC = part('cyclic', 'ctl'), P_COL = part('collective', 'ctl'), P_PED = part('pedals', 'ctl'), P_ROD = part('control-rods', 'ctl'), P_TRIM = part('afcs-actuators', 'ctl');
const P_HY1 = part('hydraulic-1', 'hyd'), P_HY2 = part('hydraulic-2', 'hyd'), P_MACT = part('main-actuators', 'hyd'), P_YACT = part('yaw-actuator', 'hyd'), P_UT = part('utility-circuit', 'hyd');
const P_MT = part('rear-cell', 'fuel'), P_ST = part('feed-cells', 'fuel'), P_PP = part('boost-pumps', 'fuel'), P_XF = part('crossfeed', 'fuel'), P_FL = part('fuel-lines', 'fuel'), P_FV = part('shut-off-valves', 'fuel');
const P_GEN = part('starter-generators', 'elec'), P_BAT = part('battery', 'elec'), P_BUS = part('distribution-boxes', 'elec'), P_WIRE = part('wiring', 'elec'), P_EPU = part('external-power', 'elec');
const P_FDET = part('fire-detectors', 'fire'), P_BOT = part('fire-bottle', 'fire');
const P_NAV = part('nav-lights', 'light'), P_STR = part('anti-collision', 'light'), P_LAND = part('landing-lights', 'light'), P_ANT = part('antennas', 'light'), P_PIT = part('pitot-static', 'light');
const CT = { cyc: [], col: [], ped: [], act: [] };
(function () {
  /* Steuerknüppel, Pitch, Pedale: beide Sitze, der Kommandant sitzt rechts */
  [0.36, -0.36].forEach(z => {
    const c = new T.Group(); c.position.set(2.47, FL + 0.02, z); c.add(new T.Mesh(sweep(rline([V(0, 0, 0), V(0.05, 0.20, 0), V(-0.05, 0.36, 0), V(-0.03, 0.47, 0)], 0.1), 0.013, 10), MAT.dark)); c.add(rod(V(-0.035, 0.44, 0), V(-0.015, 0.57, 0), 0.02, MAT.rubber, 12, 0.024)); c.add(ball(0.007, MAT.redS, -0.035, 0.555, 0.008, 8)); P_CYC.g.add(c); CT.cyc.push(c);
    P_CYC.g.add(mesh(new T.ConeGeometry(0.06, 0.07, 18), MAT.rubber, 2.47, FL + 0.035, z));
    const l = new T.Group(); l.position.set(1.95, FL + 0.08, z - 0.235); l.add(rod(V(0, 0, 0), V(0.40, 0.08, 0), 0.014, MAT.dark, 10)); l.add(rod(V(0.27, 0.054, 0), V(0.42, 0.084, 0), 0.02, MAT.rubber, 12)); l.add(box(0.07, 0.055, 0.075, MAT.panel2, 0.45, 0.10, 0)); P_COL.g.add(l); CT.col.push(l);
    [1, -1].forEach(s => { const p = new T.Group(); p.position.set(3.10, FL + 0.03, z + s * 0.095); p.add(rod(V(0, 0, 0), V(-0.01, 0.13, 0), 0.01, MAT.alu, 8)); const b = box(0.018, 0.14, 0.08, MAT.alu, -0.015, 0.17, 0); b.rotation.z = 0.3; p.add(b); P_PED.g.add(p); CT.ped.push([p, s]); });
  });
  const SR = MAT.s_ctl; [0, 1, 2].forEach(i => { const z = -0.07 + i * 0.07; P_ROD.g.add(new T.Mesh(sweep(rline([V(2.42, FL - 0.07, z), V(0.02, FL - 0.07, z), V(-0.03, 0.75, z * 1.4), V(-0.03, 1.95, z * 1.6), V([0.24, -0.10, -0.10][i], 2.13, [0, -0.24, 0.24][i]), V([0.27, -0.135, -0.135][i], 2.27, [0, -0.234, 0.234][i])], 0.05, 5), 0.0085, 7), SR)); });
  P_ROD.g.add(new T.Mesh(sweep(rline([V(3.06, FL - 0.03, 0.14), V(0.0, FL - 0.07, 0.14), V(-0.04, 0.8, 0.18), V(-0.04, 1.44, 0.18), V(-1.4, 1.42, 0.12), V(-2.6, 1.58, 0.08), V(-5.7, 1.84, 0.04), V(-5.98, 1.86, 0.02)], 0.08, 5), 0.0075, 7), SR));
  [[2.15, -0.07], [2.15, 0], [2.15, 0.07]].forEach(q => { P_TRIM.g.add(box(0.12, 0.05, 0.05, MAT.panel2, q[0], FL - 0.12, q[1])); }); [0.9, 1.05].forEach(x => P_TRIM.g.add(rod(V(x, FL - 0.07, -0.07), V(x - 0.12, FL - 0.07, -0.07), 0.018, MAT.dark, 12)));
  /* drei Hauptsteller unter der Taumelscheibe, jeder mit zwei Kolben auf einer Achse */
  [0, 2.09, 4.19].forEach((a, k) => { const R = 0.27; [[2.31, MAT.s_hyd1], [2.42, MAT.s_hyd2]].forEach(q => P_MACT.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.095, 18), q[1], R * Math.cos(a), q[0] + 0.05, R * Math.sin(a)))); const pr = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 10), MAT.chrome); pr.userData.keep = true; P_MACT.g.add(pr); CT.act.push({ m: pr, a: a, R: R }); P_MACT.g.add(box(0.06, 0.04, 0.06, MAT.dark, R * Math.cos(a), 2.285, R * Math.sin(a))); });
  P_YACT.g.add(rod(V(-5.98, 1.89, 0.0), V(-6.22, 1.90, 0.0), 0.024, MAT.s_hyd1, 14)); P_YACT.g.add(rod(V(-5.98, 1.84, 0.0), V(-6.22, 1.85, 0.0), 0.024, MAT.s_hyd2, 14)); P_YACT.g.add(new T.Mesh(sweep(rline([V(-6.22, 1.875, 0), V(-6.40, 1.90, 0.05), V(-6.55, 2.02, 0.11), V(FAN.x, FAN.y, 0.10), V(FAN.x, FAN.y, 0.04)], 0.05), 0.009, 8), MAT.chrome));
  /* zwei getrennte Hydrauliksysteme vor dem Hauptgetriebe: Behälter, Pumpe am Getriebe, Ventilblock, Leitungen */
  [[P_HY1, -1, MAT.s_hyd1, SYS.hyd1, 0], [P_HY2, 1, MAT.s_hyd2, SYS.hyd2, 1]].forEach(q => {
    const P = q[0], s = q[1], on = () => E.hyd[q[4]] > 40, rt = () => 0.5 + E.nr / 200, up = q[4] * 0.11;
    P.g.add(box(0.17, 0.10, 0.13, MAT.alu, 0.62, 2.28, s * 0.13)); P.g.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.12, 20), q[2], 0.62, 2.39, s * 0.13)); P.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.02, 12), MAT.dark, 0.62, 2.46, s * 0.13));
    P.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.10, 18).rotateZ(PI / 2), q[2], 0.36, 2.27, s * 0.15));
    const fl = v => ({ rad: 0.04, flow: { col: q[3], on: on, rate: rt, v: v || 0.35, gap: 0.07, size: 0.007 } });
    pipe(P, [[0.54, 2.26, s * 0.11], [0.47, 2.25, s * 0.14], [0.41, 2.26, s * 0.15]], 0.008, q[2], fl()); pipe(P, [[0.36, 2.30, s * 0.16], [0.35, 2.34, s * 0.10], [0.31, 2.36 + up, s * 0.02]], 0.006, q[2], fl());
    [2.09, 4.19].forEach((a, k) => pipe(P, [[0.31, 2.36 + up, s * 0.02], [0.22, 2.40 + up, (k ? -1 : 1) * 0.27], [0.02, 2.40 + up, (k ? -1 : 1) * 0.31], [0.29 * Math.cos(a), 2.36 + up, 0.29 * Math.sin(a) * 1.08]], 0.006, q[2], fl()));
    pipe(P, [[0.33, 2.26, s * 0.18], [0.06, 2.24, s * 0.34], [-0.06, 1.95, s * 0.30], [-0.08, 1.44, s * 0.22], [-1.4, 1.43, s * 0.16], [-2.6, 1.56, s * 0.11], [-5.6, 1.82, s * 0.07], [-6.0, q[4] ? 1.84 : 1.89, s * 0.03]], 0.006, q[2], fl(0.6));
  });
  /* Nebenkreis: Fahrwerk, Radbremsen, Bugradverriegelung; eigener Druckspeicher für den Notfall */
  const mv = () => Math.abs(E.gearTo - E.gear) > 0.002 && Math.max(E.hyd[0], E.hyd[1]) > 40, uf = { rad: 0.05, flow: { col: SYS.hyd1, on: mv, v: 0.8, gap: 0.08, size: 0.008 } };
  P_UT.g.add(rod(V(-0.22, 0.98, -0.12), V(-0.22, 0.98, 0.10), 0.045, MAT.s_hyd1, 20)); [-0.12, 0.10].forEach(z => P_UT.g.add(ball(0.045, MAT.s_hyd1, -0.22, 0.98, z, 16))); P_UT.g.add(box(0.10, 0.06, 0.12, MAT.alu, -0.36, 0.94, 0));
  pipe(P_UT, [[0.33, 2.25, -0.12], [-0.02, 2.0, -0.12], [-0.04, 1.2, -0.12], [-0.08, 0.99, -0.05], [-0.30, 0.94, 0]], 0.006, MAT.s_hyd1, uf); [1, -1].forEach(s => pipe(P_UT, [[-0.40, 0.94, s * 0.04], [-0.72, 0.96, s * 0.12], [GEAR.xm + 0.02, 0.97, s * 0.28]], 0.006, MAT.s_hyd1, uf)); pipe(P_UT, [[-0.32, 0.92, 0], [-0.02, 0.49, 0.05], [3.3, 0.50, 0.12], [3.46, 0.72, 0.03]], 0.006, MAT.s_hyd1, uf);
  /* drei Zellen hinter der Kabinenrückwand: zwei Entnahmezellen, dahinter die dritte Zelle, die durch Schwerkraft nachläuft */
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const g = new T.Mesh(surf((u, v) => { const a = v * TAU, z = (z0 + z1) / 2 + (z1 - z0) / 2 * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.3), y = (y0 + y1) / 2 + (y1 - y0) / 2 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.3); return V(lerp(x0, x1, u), y, z); }, 4, 44, { out: p => V(0, p.y - (y0 + y1) / 2, p.z - (z0 + z1) / 2) }), m); g.renderOrder = 2; return g; };
  P_MT.g.add(bx(-1.36, -0.92, 1.0, 1.43, -0.62, 0.62, MAT.tank)); [0, 1].forEach(i => { const s = i ? 1 : -1; P_ST.g.add(bx(-0.88, -0.10, 1.0, 1.43, s > 0 ? 0.02 : -0.68, s > 0 ? 0.68 : -0.02, MAT.tank2)); });
  P_MT.liq = [[-1.34, -0.94, 1.01, 1.42, 0.59]].map(q => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), MAT.liq); m.position.set((q[0] + q[1]) / 2, 0, 0); m.scale.set(q[1] - q[0], 0.1, q[4] * 2); m.userData.q = q; m.userData.keep = true; P_MT.g.add(m); return m; });
  P_ST.liq = [-1, 1].map(s => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), MAT.liq); m.position.set(-0.49, 0, s * 0.35); m.scale.set(0.74, 0.1, 0.62); m.userData.q = [0, 0, 1.01, 1.42]; m.userData.keep = true; P_ST.g.add(m); return m; });
  [1, -1].forEach(s => { P_MT.g.add(rod(V(-0.95, 1.04, s * 0.34), V(-0.84, 1.04, s * 0.34), 0.028, MAT.s_fuel, 16)); flow([V(-1.1, 1.05, s * 0.34), V(-0.7, 1.04, s * 0.34)], { part: P_MT, col: SYS.fuel, v: 0.12, gap: 0.05, size: 0.010, on: () => E.main > 0.5 && E.e[s > 0 ? 1 : 0].ff > 1 }); });
  P_MT.g.add(rod(V(-1.15, 1.38, 0.55), V(-1.15, 1.40, bodyHalf(-1.15, 1.40) + 0.004), 0.035, MAT.dark, 16)); P_MT.g.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.012, 24).rotateX(PI / 2), MAT.alu, -1.15, 1.40, bodyHalf(-1.15, 1.40) + 0.004));
  [0, 1].forEach(i => { const s = i ? 1 : -1, src = () => E.src ? E.src[i] : i; P_PP.g.add(mesh(new T.CylinderGeometry(0.042, 0.05, 0.10, 18), MAT.s_fuel, -0.55, 1.05, s * 0.36)); P_PP.g.add(mesh(new T.CylinderGeometry(0.022, 0.022, 0.03, 14), MAT.dark, -0.55, 1.11, s * 0.36));
    pipe(P_FL, [[-0.55, 1.12, s * 0.36], [-0.55, 1.455, s * 0.36]], 0.011, MAT.s_fuel, { flow: { col: SYS.fuel, v: 0.45, gap: 0.07, on: () => [0, 1].some(k => E.src && E.src[k] === i && E.e[k].ff > 1) } });
    pipe(P_FL, [[-0.55, 1.455, s * 0.36], [-0.56, 1.50, s * 0.55], [-0.62, 1.62, s * 0.62], [-0.66, 1.76, s * 0.60], [-0.76, 1.79, s * 0.53]], 0.011, MAT.s_fuel, { rad: 0.05, flow: { col: SYS.fuel, v: 0.45, gap: 0.07, on: () => E.e[i].ff > 1, rate: () => 0.5 + E.e[i].ff / 200 } });
    P_FV.g.add(box(0.065, 0.07, 0.07, MAT.redS, -0.60, 1.575, s * 0.60)); P_FV.g.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.05, 12).rotateX(PI / 2), MAT.dark, -0.60, 1.575, s * 0.655)); });
  P_XF.g.add(rod(V(-0.55, 1.455, -0.36), V(-0.55, 1.455, 0.36), 0.010, MAT.s_fuel, 10)); P_XF.g.add(box(0.07, 0.06, 0.09, MAT.s_elec, -0.55, 1.46, 0)); { const h = box(0.10, 0.012, 0.02, MAT.redS, -0.55, 1.497, 0); h.userData.keep = true; P_XF.g.add(h); CT.xf = h; }
  [1, -1].forEach(d => flow([V(-0.55, 1.455, -0.36 * d), V(-0.55, 1.455, 0.36 * d)], { part: P_XF, col: SYS.fuel, v: 0.4, gap: 0.06, size: 0.015, on: () => E.xfeed && E.src && (d > 0 ? E.src[1] === 0 && E.e[1].ff > 1 : E.src[0] === 1 && E.e[0].ff > 1) }));
  /* Elektrik: Starter-Generatoren vorn am Getriebe der Triebwerke, Batterie im Bug, Verteiler am hinteren Schott */
  [0, 1].forEach(i => { const s = i ? 1 : -1, zg = s * (ENG.z + 0.03), yg = ENG.y - 0.085; P_GEN.g.add(mesh(new T.CylinderGeometry(0.066, 0.066, 0.20, 24).rotateZ(PI / 2), MAT.dark, EX0 + 0.08, yg, zg)); P_GEN.g.add(mesh(new T.CylinderGeometry(0.069, 0.069, 0.03, 24).rotateZ(PI / 2), MAT.s_elec, EX0 + 0.12, yg, zg)); P_BUS.g.add(box(0.09, 0.26, 0.24, MAT.panel2, -1.50, 1.18, s * 0.36)); P_BUS.g.add(box(0.095, 0.02, 0.245, MAT.s_elec, -1.50, 1.28, s * 0.36));
    pipe(P_WIRE, [[EX0 + 0.12, yg - 0.06, zg], [-0.52, 1.60, s * 0.50], [-0.95, 1.50, s * 0.30], [-1.45, 1.50, s * 0.32], [-1.50, 1.31, s * 0.36]], 0.009, MAT.s_elec, { rad: 0.06, flow: { col: SYS.elec, v: 0.8, gap: 0.1, on: () => E.e[i].run && E.gen[i] } });
    pipe(P_WIRE, [[-1.46, 1.05, s * 0.40], [-1.40, 0.86, s * 0.62], [0.0, 0.56, s * 0.64], [2.5, 0.54, s * 0.52], [2.98, 0.58, s * 0.26], [3.06, 0.72, s * 0.08], [2.98, 1.04, s * 0.06]], 0.007, MAT.s_elec, { rad: 0.07, flow: { col: SYS.elec, v: 0.8, gap: 0.14, on: () => E.volts > 18 } }); });
  P_BAT.g.add(box(0.20, 0.17, 0.24, MAT.redS, 3.66, 0.90, 0)); P_BAT.g.add(box(0.21, 0.03, 0.25, MAT.dark, 3.66, 0.995, 0)); [1, -1].forEach(s => P_BAT.g.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.03, 10), MAT.s_elec, 3.66, 1.02, s * 0.07)));
  pipe(P_WIRE, [[3.62, 1.03, 0.07], [3.42, 0.95, 0.30], [3.0, 0.52, 0.38], [0.0, 0.50, 0.56], [-1.34, 0.84, 0.58], [-1.50, 1.04, 0.42]], 0.010, MAT.s_elec, { rad: 0.06, flow: { col: '#ffdf7a', v: 0.7, gap: 0.12, on: () => E.bat && E.amps < -1 } });
  { const x = 3.46, y = 0.80, z = bodyHalf(x, y); P_EPU.g.add(box(0.10, 0.09, 0.015, MAT.dark, x, y, z)); [0, 1, 2].forEach(k => P_EPU.g.add(mesh(new T.CylinderGeometry(0.01, 0.01, 0.02, 10).rotateX(PI / 2), MAT.alu, x - 0.03 + k * 0.03, y, z + 0.01))); }
  /* Brandschutz: Fühler um jedes Triebwerk, Flasche mit zwei Auslässen hinter den Triebwerken */
  [0, 1].forEach(i => { const s = i ? 1 : -1; [[-0.80, 0.215], [-1.20, 0.250], [-1.42, 0.250]].forEach(q => { P_FDET.g.add(mesh(new T.TorusGeometry(q[1], 0.0045, 6, 36, PI).rotateY(PI / 2), MAT.s_fire, q[0], ENG.y, s * ENG.z)); P_FDET.g.add(ball(0.014, MAT.s_fire, q[0], ENG.y + q[1], s * ENG.z, 10)); });
    pipe(P_BOT, [[-1.80, 1.68, s * 0.08], [-1.62, 1.72, s * 0.15], [-1.25, 1.76, s * 0.17], [-0.95, 1.80, s * 0.20]], 0.009, MAT.s_fire, { rad: 0.06, flow: { col: '#e8f4ff', v: 1.4, gap: 0.06, size: 0.014, on: () => E.e[i].spray > 0 } }); });
  P_BOT.g.add(ball(0.095, MAT.redS, -1.86, 1.64, 0, 24)); P_BOT.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.05, 12), MAT.steel, -1.86, 1.74, 0));
})();
/* ---------- Lichter, Antennen, Sonden ---------- */
const LT = { nav: [], str: [], bcn: [], land: [] };
(function () {
  const em = c => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.15, roughness: 0.2 }), lamp = (P, c, x, y, z, r, key, sz) => { const m = ball(r, em(c), x, y, z, 14); m.userData.keep = true; P.g.add(m); const g = glow(c, sz || 0.5); g.position.set(x, y, z); g.visible = false; P.g.add(g); LT[key].push([m, g]); };
  lamp(P_NAV, 0xff2222, -5.13, 1.625, -1.60, 0.022, 'nav'); lamp(P_NAV, 0x22ff66, -5.13, 1.625, 1.60, 0.022, 'nav'); lamp(P_NAV, 0xffffff, -7.07, 1.915, 0, 0.022, 'nav');
  lamp(P_STR, 0xff3322, -6.82, 3.39, 0, 0.026, 'bcn', 1.2); lamp(P_STR, 0xffffff, 0.72, 0.385, 0.0, 0.034, 'str', 0.9);
  [0.13, -0.13].forEach(z => { P_LAND.g.add(mesh(new T.CylinderGeometry(0.07, 0.055, 0.06, 22).rotateZ(-PI / 2 - 0.45), MAT.dark, 2.42, 0.375, z)); lamp(P_LAND, 0xfff4d8, 2.45, 0.362, z, 0.042, 'land', 1.5); });
  const fin = (pts, th, m) => bladeP(pts, th, m || MAT.white);
  P_ANT.g.add(fin([[1.52, 2.18], [1.36, 2.19], [1.34, 2.33], [1.40, 2.33]], 0.012)); P_ANT.g.add(fin([[1.9, 0.40], [1.72, 0.40], [1.70, 0.25], [1.76, 0.25]], 0.012, MAT.black)); P_ANT.g.add(fin([[-3.1, 0.86], [-3.28, 0.90], [-3.34, 0.72], [-3.27, 0.72]], 0.012));
  P_ANT.g.add(rod(V(-3.55, 1.95, 0.06), V(-3.80, 2.35, 0.08), 0.005, MAT.dark, 6)); P_ANT.g.add(mesh(new T.CylinderGeometry(0.045, 0.05, 0.02, 20), MAT.white, -4.6, 1.985, 0));
  [1, -1].forEach(s => { const x = -4.35, z = bodyHalf(x, 1.6); P_ANT.g.add(new T.Mesh(sweep(rline([V(x, 1.6, s * (z - 0.01)), V(x, 1.6, s * (z + 0.13)), V(x - 0.3, 1.6, s * (z + 0.13)), V(x - 0.3, 1.6, s * (z - 0.04))], 0.03), 0.007, 6), MAT.white)); });
  [1, -1].forEach(s => { const x = 3.92, y = 0.66, z = bodyHalf(x, y); P_PIT.g.add(new T.Mesh(sweep(rline([V(x, y, s * (z - 0.01)), V(x + 0.02, y - 0.05, s * (z + 0.09)), V(x + 0.24, y - 0.05, s * (z + 0.09))], 0.03), 0.011, 8), MAT.steel)); P_PIT.g.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.006, 16).rotateX(PI / 2), MAT.steel, -2.55, 1.45, s * bodyHalf(-2.55, 1.45))); });
})();
function setLights(t) {
  const p = E.volts > 18, set = (a, on, k) => a.forEach(q => { q[0].material.emissiveIntensity = on ? k : 0.12; q[1].visible = on; }); set(LT.nav, p && E.sw.nav, 2.5); set(LT.land, p && E.sw.land, 4);
  const f = mod(t, 1.1), s = p && E.sw.strobe && (f < 0.06 || (f > 0.14 && f < 0.2)), b = p && E.sw.beacon && mod(t + 0.5, 1.2) < 0.14; const ch = s !== setLights.s || b !== setLights.b; setLights.s = s; setLights.b = b; set(LT.str, s, 5); set(LT.bcn, b, 4); return ch;
}
/* Bewegliche Teile der Steuerung und Füllstände nach dem Zustand E */
function setControls(E) {
  CT.cyc.forEach(c => { c.rotation.z = -E.cycX * 0.2; c.rotation.x = E.cycY * 0.2; }); CT.col.forEach(c => { c.rotation.z = 0.02 + E.coll * 0.42; }); CT.ped.forEach(q => { q[0].rotation.z = -q[1] * E.ped * 0.24; });
  CT.act.forEach(q => { const y0 = 2.52, up = SW.y - 0.02 + 0.05 * E.coll - (Math.cos(q.a) * Math.sin(E.cycX * 9 * D2R) + Math.sin(q.a) * Math.sin(E.cycY * 9 * D2R)) * 0.21; const a = V(q.R * Math.cos(q.a), y0, q.R * Math.sin(q.a)), b = V(0.205 * Math.cos(q.a), up, 0.205 * Math.sin(q.a)), d = b.clone().sub(a); q.m.position.copy(a).addScaledVector(d, 0.5); q.m.scale.y = d.length(); q.m.quaternion.setFromUnitVectors(_Y, d.normalize()); });
  FA.bl.forEach(f => { f.rotation.x = lerp(-7, 24, clamp((E.fan + 0.3) / 1.3, 0, 1)) * D2R; }); FA.sl.position.z = -0.025 * E.fan; CT.xf.rotation.y = E.xfeed ? PI / 2 : 0;
  const lvl = (m, f) => { const q = m.userData.q, h = Math.max(0.002, (q[3] - q[2]) * clamp(f, 0, 1)); m.scale.y = h; m.position.y = q[2] + h / 2; }; P_MT.liq.forEach(m => lvl(m, E.main / TANK.main)); P_ST.liq.forEach((m, i) => lvl(m, E.sup[i] / TANK.sup));
  GT.cal[0].position.x = E.rbrake ? -0.378 : -0.366; GT.cal[1].position.x = E.rbrake ? -0.422 : -0.434;
  FLAME.forEach((m, i) => { const g = E.e[i], on = g.run || (g.starter && g.n1 > 14); m.material.opacity = on ? 0.35 + 0.35 * g.p / PW.eOei + 0.06 * Math.sin(E.t * 31 + i) : 0; });
  setDoors(E.doorC, E.doorS, E.doorR); setGear(E.gear);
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
  [[-0.95, 0.42, 1.3], [-1.15, 0.55, 4.7], [-1.35, 0.46, 8.1]].forEach(a => add(1, a[0], 2.02, -0.52, a[1], a[2])); add(2, -1.3, 2.35, -0.52, 1.1, 2.2); add(3, -1.0, 1.90, -0.50, 0.75, 5.5); add(3, -1.35, 1.90, -0.50, 0.75, 7.5);
  root.add(g); g.visible = false; g.userData.mats = mats; return g;
})();
let fireK = 0;
function updateFire(dt) {
  const e = E.e[0], wet = e.spray > 0, to = e.fire ? (wet ? 0.25 : 1) : 0; fireK += clamp(to - fireK, -dt * 0.6, dt * 1.2); const on = fireK > 0.01 || wet, was = FIREFX.visible; FIREFX.visible = on;
  if (on) FIREFX.children.forEach(q => { const u = q.material.uniforms; u.t.value += dt; q.visible = q.userData.kind === 3 ? wet : fireK > 0.02; if (q.userData.s == null) q.userData.s = u.s.value; u.s.value = q.userData.s * (q.userData.kind === 3 ? 1 : Math.max(fireK, 0.05)); });
  return on || was;
}
