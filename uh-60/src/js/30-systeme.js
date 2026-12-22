/* UH-60L, Teil 30: Steuerung, Hydraulik, Kraftstoff, Elektrik, Brandschutz, Lichter und Antennen. Lage der Leitungen angenähert. */
const P_CYC = part('cyclic', 'ctl'), P_COL = part('collective', 'ctl'), P_PED = part('pedals', 'ctl'), P_ROD = part('control-rods', 'ctl'), P_MIX = part('mixing-unit', 'ctl'), P_TRIM = part('afcs-actuators', 'ctl'), P_SACT = part('stabilator-actuators', 'ctl');
const P_HY1 = part('hydraulic-1', 'hyd'), P_HY2 = part('hydraulic-2', 'hyd'), P_HYB = part('hydraulic-backup', 'hyd'), P_MACT = part('main-actuators', 'hyd'), P_YACT = part('yaw-actuator', 'hyd');
const P_MT = part('fuel-tanks', 'fuel'), P_XP = part('fuel-selectors', 'fuel'), P_PP = part('prime-pump', 'fuel'), P_FL = part('fuel-lines', 'fuel'), P_XF = part('crossfeed', 'fuel');
const P_GEN = part('generators', 'elec'), P_CONV = part('converters', 'elec'), P_BAT = part('battery', 'elec'), P_WIRE = part('wiring', 'elec'), P_EPU = part('external-power', 'elec');
const P_FDET = part('fire-detectors', 'fire'), P_BOT = part('fire-bottles', 'fire');
const P_NAV = part('nav-lights', 'light'), P_STR = part('anti-collision', 'light'), P_LAND = part('landing-lights', 'light'), P_ANT = part('antennas', 'light'), P_PIT = part('pitot-static', 'light');
const CT = { cyc: [], col: [], ped: [], act: [], stb: [], sel: [] };
(function () {
  /* Steuerknüppel, Pitch, Pedale: beide Sitze, der Kommandant sitzt rechts */
  [0.56, -0.56].forEach(z => {
    const c = new T.Group(); c.position.set(2.92, FL + 0.02, z); c.add(new T.Mesh(sweep(rline([V(0, 0, 0), V(0.05, 0.24, 0), V(-0.05, 0.42, 0), V(-0.03, 0.54, 0)], 0.1), 0.014, 10), MAT.dark)); c.add(rod(V(-0.035, 0.51, 0), V(-0.015, 0.64, 0), 0.022, MAT.rubber, 12, 0.027)); c.add(ball(0.007, MAT.redS, -0.036, 0.625, 0.008, 8)); P_CYC.g.add(c); CT.cyc.push(c); P_CYC.g.add(mesh(new T.ConeGeometry(0.06, 0.07, 18), MAT.rubber, 2.92, FL + 0.035, z));
    const l = new T.Group(); l.position.set(2.36, FL + 0.10, z - 0.30); l.add(rod(V(0, 0, 0), V(0.42, 0.09, 0), 0.015, MAT.dark, 10)); l.add(rod(V(0.27, 0.058, 0), V(0.43, 0.092, 0), 0.021, MAT.rubber, 12)); l.add(box(0.075, 0.06, 0.085, MAT.panel2, 0.47, 0.11, 0)); P_COL.g.add(l); CT.col.push(l);
    [1, -1].forEach(s => { const p = new T.Group(); p.position.set(3.44, FL + 0.03, z + s * 0.115); p.add(rod(V(0, 0, 0), V(-0.01, 0.14, 0), 0.011, MAT.alu, 8)); const b = box(0.018, 0.15, 0.10, MAT.alu, -0.015, 0.18, 0); b.rotation.z = 0.3; p.add(b); P_PED.g.add(p); CT.ped.push([p, s]); });
  });
  /* Stangen: unter dem Boden nach hinten, in der Wand hinter dem rechten Sitz hinauf aufs Dach zur Mischeinheit */
  const SR = MAT.s_ctl, R3 = [0, 1, 2]; R3.forEach(i => { const o = -0.05 + i * 0.05; P_ROD.g.add(new T.Mesh(sweep(rline([V(2.9, FL - 0.06, 0.3 + o), V(2.14, FL - 0.06, 0.75 + o), V(2.08, 1.3, 0.80 + o), V(2.04, 2.22, 0.56 + o), V(1.55, 2.38, 0.30 + o), V(1.12, 2.45, 0.02 + o)], 0.08, 5), 0.0095, 7), SR)); });
  P_ROD.g.add(new T.Mesh(sweep(rline([V(3.42, FL - 0.04, 0.42), V(2.16, FL - 0.04, 0.90), V(2.08, 1.3, 0.92), V(2.04, 2.22, 0.66), V(1.55, 2.38, 0.42), V(1.12, 2.45, 0.14)], 0.08, 5), 0.0085, 7), SR));
  [0.10, -0.10].forEach(z => P_ROD.g.add(new T.Mesh(sweep([V(0.86, 2.43, z), V(0.55, 2.40, z * 5.2), V(-0.6, 2.37, z * 5.2), V(-3.0, 2.06, z * 1.3), V(-7.3, 1.24, z * 0.6), V(-8.15, 1.62, z * 0.6), V(-9.68, 3.36, z * 0.6)], 0.0035, 5), MAT.steel)));             // Seile zum Heckrotor
  /* Mischeinheit vor dem Getriebe: koppelt Pitch, Knüppel und Pedale mechanisch */
  P_MIX.g.add(box(0.22, 0.035, 0.52, MAT.mag, 0.98, 2.40, 0)); [-0.18, -0.06, 0.06, 0.18].forEach((z, i) => { P_MIX.g.add(box(0.035, 0.14, 0.02, MAT.alu, 0.98 + (i % 2 ? 0.04 : -0.04), 2.48, z)); P_MIX.g.add(rod(V(1.04, 2.52, z), V(0.80, 2.52, z * 0.8), 0.009, SR, 8)); }); P_MIX.g.add(rod(V(0.98, 2.45, -0.25), V(0.98, 2.45, 0.25), 0.014, MAT.steel, 12));
  /* Pilotenhilfe: SAS-Steller und Verstärker für Pitch und Roll auf dem Dach, Trimmsteller unter dem Boden */
  [-0.20, -0.08, 0.04, 0.16].forEach((z, i) => { P_TRIM.g.add(rod(V(1.42, 2.40, z), V(1.20, 2.42, z), 0.024, i < 3 ? MAT.dark : MAT.s_hyd2, 14)); P_TRIM.g.add(rod(V(1.20, 2.42, z), V(1.10, 2.44, z), 0.009, MAT.chrome, 8)); }); [0.2, 0.34, 0.48].forEach(z => P_TRIM.g.add(box(0.13, 0.06, 0.07, MAT.panel2, 2.62, FL - 0.12, z)));
  /* Stabilator: zwei elektrische Steller hintereinander */
  [0, 1].forEach(k => { const m = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 1, 18), k ? MAT.kase : MAT.s_elec); m.userData.keep = true; P_SACT.g.add(m); CT.stb.push(m); }); const sr = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1, 12), MAT.chrome); sr.userData.keep = true; P_SACT.g.add(sr); CT.stb.push(sr); P_SACT.g.add(box(0.07, 0.10, 0.10, MAT.dark, -8.50, 1.80, 0)); [0.055, -0.055].forEach(z => P_SACT.g.add(mesh(new T.CylinderGeometry(0.026, 0.026, 0.11, 14).rotateZ(PI / 2), MAT.dark, -8.63, 1.78, z)));
  /* drei Hauptsteller unter der Taumelscheibe, jeder mit zwei Stufen: oben System 1, unten System 2 */
  [0, 2.09, 4.19].forEach((a, k) => { const R = 0.33; [[2.85, MAT.s_hyd1], [2.725, MAT.s_hyd2]].forEach(q => P_MACT.g.add(mesh(new T.CylinderGeometry(0.040, 0.040, 0.11, 20), q[1], R * Math.cos(a), q[0], R * Math.sin(a)))); const pr = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1, 12), MAT.chrome); pr.userData.keep = true; P_MACT.g.add(pr); CT.act.push({ m: pr, a: a, R: R }); P_MACT.g.add(box(0.07, 0.05, 0.07, MAT.dark, R * Math.cos(a), 2.65, R * Math.sin(a))); });
  /* Heckrotorsteller am Heckgetriebe: erste Stufe System 1, zweite Stufe Reserve */
  const yq = new T.Group(); yq.position.copy(TRG.position); yq.rotation.copy(TRG.rotation); P_YACT.g.add(yq); yq.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.07, 20).rotateX(PI / 2), MAT.s_hyd1, 0, 0, -0.44)); yq.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.07, 20).rotateX(PI / 2), MAT.s_hyd3, 0, 0, -0.52)); yq.add(mesh(new T.CylinderGeometry(0.014, 0.014, 0.10, 12).rotateX(PI / 2), MAT.chrome, 0, 0, -0.40));
  /* zwei Pumpenmodule an den Geräteträgern, dazu das elektrische Reservemodul. Behälter sitzt auf der Pumpe */
  [[P_HY1, -1, MAT.s_hyd1, SYS.hyd1, 0], [P_HY2, 1, MAT.s_hyd2, SYS.hyd2, 1]].forEach(q => {
    const P = q[0], s = q[1], on = () => E.hyd[q[4]] > 60, rt = () => 0.5 + E.nr / 200, fl = v => ({ rad: 0.05, flow: { col: q[3], on: on, rate: rt, v: v || 0.4, gap: 0.08, size: 0.009 } });
    P.g.add(mesh(new T.CylinderGeometry(0.050, 0.050, 0.16, 24).rotateZ(PI / 2), q[2], 0.56, 2.49, s * 0.27)); P.g.add(box(0.17, 0.10, 0.13, MAT.alu, 0.59, 2.60, s * 0.27)); P.g.add(mesh(new T.CylinderGeometry(0.052, 0.052, 0.09, 24), q[2], 0.59, 2.69, s * 0.27));
    [0, 2.09, 4.19].forEach((a, k) => pipe(P, [[0.50, 2.58, s * 0.24], [0.46, 2.68, s * 0.20], [0.44 * Math.cos(a * 0.55), 2.70 + (q[4] ? 0 : 0.10), 0.44 * Math.sin(a * 0.55) || s * 0.05], [0.37 * Math.cos(a), 2.72 + (q[4] ? 0 : 0.13), 0.37 * Math.sin(a)]], 0.008, q[2], fl()));
    if (!q[4]) pipe(P, [[0.52, 2.55, s * 0.30], [-0.1, 2.40, s * 0.55], [-1.2, 2.36, s * 0.55], [-3.0, 2.02, s * 0.14], [-7.3, 1.20, s * 0.08], [-8.15, 1.58, s * 0.05], [-9.70, 3.28, -0.03], [-9.92, 3.38, -0.03]], 0.008, q[2], fl(0.7));
    else pipe(P, [[0.62, 2.57, s * 0.22], [0.9, 2.44, s * 0.28], [1.30, 2.40, s * 0.22], [1.34, 2.41, s * 0.16]], 0.007, q[2], fl());
  });
  { const on = () => E.hyd[2] > 60, fl = v => ({ rad: 0.05, flow: { col: SYS.hyd3, on: on, v: v || 0.5, gap: 0.08, size: 0.009 } }); P_HYB.g.add(mesh(new T.CylinderGeometry(0.068, 0.068, 0.20, 24).rotateZ(PI / 2), MAT.dark, 0.98, 2.53, -0.42)); P_HYB.g.add(mesh(new T.CylinderGeometry(0.050, 0.050, 0.10, 24).rotateZ(PI / 2), MAT.s_hyd3, 0.83, 2.53, -0.42)); P_HYB.g.add(box(0.13, 0.08, 0.12, MAT.alu, 0.83, 2.62, -0.42)); P_HYB.g.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.08, 24), MAT.s_hyd3, 0.83, 2.69, -0.42));
    pipe(P_HYB, [[0.78, 2.60, -0.40], [0.70, 2.62, -0.34], [0.66, 2.62, -0.30]], 0.008, MAT.s_hyd3, fl()); pipe(P_HYB, [[0.78, 2.62, -0.38], [0.74, 2.64, 0], [0.66, 2.62, 0.24]], 0.008, MAT.s_hyd3, fl()); pipe(P_HYB, [[0.80, 2.50, -0.47], [-0.1, 2.36, -0.62], [-1.2, 2.33, -0.60], [-3.0, 1.98, -0.20], [-7.3, 1.17, -0.11], [-8.20, 1.56, -0.08], [-9.76, 3.24, -0.07], [-9.94, 3.36, -0.09]], 0.008, MAT.s_hyd3, fl(0.7));
    pipe(P_HYB, [[1.0, 2.45, -0.46], [0.2, 2.34, -0.62], [-1.5, 2.33, -0.50], [-1.62, 2.34, -0.32]], 0.007, MAT.s_hyd3, { rad: 0.06 }); }
  /* zwei Kraftstoffzellen hinter der Kabine, selbstdichtend und absturzsicher */
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const g = new T.Mesh(surf((u, v) => { const a = v * TAU, z = (z0 + z1) / 2 + (z1 - z0) / 2 * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.3), y = (y0 + y1) / 2 + (y1 - y0) / 2 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.3), k = lerp(1, 0.90, u); return V(lerp(x0, x1, u), y, z * k); }, 4, 44, { out: p => V(0, p.y - (y0 + y1) / 2, p.z - (z0 + z1) / 2) }), m); g.renderOrder = 2; return g; };
  P_MT.liq = [-1, 1].map(s => { P_MT.g.add(bx(-1.12, -2.02, 0.86, 1.78, s > 0 ? 0.04 : -0.96, s > 0 ? 0.96 : -0.04, s > 0 ? MAT.tank2 : MAT.tank)); const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), MAT.liq); m.position.set(-1.57, 0, s * 0.48); m.scale.set(0.86, 0.1, 0.82); m.userData.q = [0, 0, 0.88, 1.76]; m.userData.keep = true; P_MT.g.add(m); return m; });
  [-1, 1].forEach(s => { const y = 1.52, x = -1.45, z = bodyHalf(x, y); P_MT.g.add(new T.Mesh(sweep(rline([V(x, 1.66, s * 0.84), V(x, 1.62, s * 0.95), V(x, y, s * (z - 0.02))], 0.04), 0.035, 12), MAT.dark)); P_MT.g.add(mesh(new T.CylinderGeometry(0.055, 0.055, 0.016, 24).rotateX(PI / 2), MAT.dark, x, y, s * z)); });
  /* Saugförderung: die Pumpe sitzt am Triebwerk und zieht den Kraftstoff hoch. Wählhahn DIR oder XFD unter dem Dach */
  [0, 1].forEach(i => { const s = i ? 1 : -1, on = v => () => E.e[i].ff > 1 && E.sel[i] === v, rt = () => 0.4 + E.e[i].ff / 300;
    pipe(P_FL, [[-1.40, 0.94, s * 0.60], [-1.12, 1.0, s * 0.72], [-1.06, 1.9, s * 0.86], [-1.05, 2.20, s * 0.72]], 0.013, MAT.s_fuel, { rad: 0.07, flow: { col: SYS.fuel, v: 0.5, gap: 0.09, size: 0.011, on: () => E.e[0].ff > 1 && E.sel[0] === (i ? 'XFD' : 'DIR') || E.e[1].ff > 1 && E.sel[1] === (i ? 'DIR' : 'XFD'), rate: rt } });
    pipe(P_FL, [[-1.05, 2.20, s * 0.72], [-1.02, 2.32, s * 0.75], [-1.0, 2.68, s * 0.70], [-1.00, 2.735, s * 0.77]], 0.013, MAT.s_fuel, { rad: 0.05, flow: { col: SYS.fuel, v: 0.5, gap: 0.09, size: 0.011, on: () => E.e[i].ff > 1, rate: rt } });
    pipe(P_XF, [[-1.05, 2.16, -s * 0.70], [-1.10 - i * 0.08, 2.13, -s * 0.30], [-1.10 - i * 0.08, 2.13, s * 0.30], [-1.05, 2.22, s * 0.70]], 0.010, MAT.s_fuel, { rad: 0.06, flow: { col: SYS.fuel, v: 0.5, gap: 0.09, size: 0.011, on: on('XFD'), rate: rt } });
    const v = new T.Group(); v.position.set(-1.05, 2.20, s * 0.72); v.add(box(0.08, 0.08, 0.08, MAT.redS, 0, 0, 0)); const h = box(0.10, 0.018, 0.022, MAT.yel, 0.03, 0.05, 0); h.geometry.translate(0.02, 0, 0); v.add(h); P_XP.g.add(v); CT.sel.push(h); });
  P_PP.g.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.13, 20).rotateZ(PI / 2), MAT.s_fuel, -1.30, 2.30, 0.10)); pipe(P_PP, [[-1.24, 2.30, 0.10], [-1.08, 2.24, 0.30], [-1.05, 2.21, 0.66]], 0.008, MAT.s_fuel, { rad: 0.05 }); pipe(P_PP, [[-1.36, 2.30, 0.10], [-1.42, 2.40, 0.22], [-1.45, 2.42, 0.29]], 0.008, MAT.s_fuel, { rad: 0.03, flow: { col: SYS.fuel, v: 0.4, gap: 0.07, on: () => E.apuN > 20 } });
  /* Elektrik: zwei Drehstromgeneratoren vorn an den Geräteträgern, Umformer, Batterie, Sammelschienen in der Wand hinter den Sitzen */
  [0, 1].forEach(i => { const s = i ? 1 : -1; P_GEN.g.add(mesh(new T.CylinderGeometry(0.078, 0.078, 0.22, 28).rotateZ(PI / 2), MAT.dark, 0.59, 2.46, s * 0.42)); P_GEN.g.add(mesh(new T.CylinderGeometry(0.081, 0.081, 0.03, 28).rotateZ(PI / 2), MAT.s_elec, 0.56, 2.46, s * 0.42)); P_CONV.g.add(box(0.30, 0.14, 0.22, MAT.panel2, 1.72, 2.36, s * 0.24)); for (let k = 0; k < 6; k++) P_CONV.g.add(box(0.28, 0.004, 0.20, MAT.alu, 1.72, 2.435 + k * 0.004, s * 0.24)); P_CONV.g.add(box(0.31, 0.02, 0.225, MAT.s_elec, 1.72, 2.31, s * 0.24));
    pipe(P_WIRE, [[0.70, 2.44, s * 0.44], [1.2, 2.36, s * 0.52], [1.98, 2.30, s * 0.52], [2.08, 2.0, s * 0.78], [2.10, 1.5, s * 0.92]], 0.011, MAT.s_elec, { rad: 0.07, flow: { col: SYS.elec, v: 0.9, gap: 0.11, size: 0.010, on: () => !!(E.genOn && E.genOn[i]) } });
    pipe(P_WIRE, [[2.08, 1.9, s * 0.84], [2.02, 2.28, s * 0.44], [1.88, 2.34, s * 0.28]], 0.008, MAT.s_elec, { rad: 0.06, flow: { col: SYS.elec, v: 0.7, gap: 0.10, on: () => E.ac > 0 } });
    pipe(P_WIRE, [[2.10, 1.5, s * 0.92], [2.16, 0.70, s * 0.80], [3.3, 0.70, s * 0.14], [3.42, 0.80, s * 0.12], [3.44, 1.20, s * 0.12]], 0.009, MAT.s_elec, { rad: 0.08, flow: { col: SYS.elec, v: 0.8, gap: 0.14, size: 0.010, on: () => E.volts > 18 } });
    pipe(P_WIRE, [[2.10, 1.35, s * 0.92], [1.9, 0.70, s * 0.88], [-2.4, 0.98, s * 0.55], [-7.4, 1.18, s * 0.05], [-8.45, 1.78, s * 0.05]], 0.007, MAT.s_elec, { rad: 0.09, flow: { col: SYS.elec, v: 0.9, gap: 0.22, size: 0.009, on: () => E.ac > 0 && s > 0 } }); });
  pipe(P_WIRE, [[-1.78, 2.55, 0.32], [-1.5, 2.34, 0.62], [0.9, 2.32, 0.60], [1.98, 2.27, 0.56], [2.08, 1.9, 0.84]], 0.010, MAT.s_elec, { rad: 0.08, flow: { col: '#ffb84a', v: 1.0, gap: 0.12, size: 0.010, on: () => !!(E.genOn && E.genOn[2]) } });
  P_BAT.g.add(box(0.30, 0.10, 0.26, MAT.redS, 2.18, 0.665, 0)); P_BAT.g.add(box(0.31, 0.02, 0.27, MAT.dark, 2.18, 0.705, 0)); [1, -1].forEach(s => P_BAT.g.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.03, 10), MAT.s_elec, 2.18, 0.73, s * 0.07)));
  pipe(P_WIRE, [[2.18, 0.735, 0.07], [2.18, 0.745, 0.30], [2.14, 0.74, 0.80], [2.10, 1.4, 0.90]], 0.010, MAT.s_elec, { rad: 0.03, flow: { col: '#ffdf7a', v: 0.7, gap: 0.12, on: () => E.bat && E.amps < -1 } });
  { const x = 0.98, y = 1.0, z = bodyHalf(x, y); P_EPU.g.add(box(0.13, 0.12, 0.02, MAT.dark, x, y, z)); [0, 1, 2, 3].forEach(k => P_EPU.g.add(mesh(new T.CylinderGeometry(0.011, 0.011, 0.03, 10).rotateX(PI / 2), MAT.alu, x - 0.03 + (k % 2) * 0.06, y - 0.025 + (k >> 1) * 0.05, z + 0.01))); }
  /* Brandschutz: Lichtfühler an Triebwerken und APU, zwei Flaschen (Haupt- und Reserveflasche), beide erreichen alle drei Räume */
  [0, 1].forEach(i => { const s = i ? 1 : -1; [[-0.72, 0.20, 1.2], [-1.30, 0.19, 0.4], [-0.72, -0.20, 1.2]].forEach(q => { P_FDET.g.add(mesh(new T.CylinderGeometry(0.024, 0.030, 0.05, 16), MAT.s_fire, q[0], ENG.y + q[1] * 1.1, s * (ENG.z - 0.10))); });
    [0, 1].forEach(b => pipe(P_BOT, [[-1.93, 2.60 + b * 0.02, b ? 0.12 : -0.12], [-1.84, 2.72, s * 0.30], [-1.5, 2.73, s * (0.50 + b * 0.03)], [-1.0, 2.73, s * (0.60 + b * 0.03)]], 0.010, MAT.s_fire, { rad: 0.07, flow: { col: '#e8f4ff', v: 1.6, gap: 0.06, size: 0.016, on: () => !b && E.e[i].spray > 0 } })); });
  P_FDET.g.add(mesh(new T.CylinderGeometry(0.024, 0.030, 0.05, 16), MAT.s_fire, -1.45, 2.70, 0.42)); [0.12, -0.12].forEach(z => { P_BOT.g.add(ball(0.095, MAT.redS, -1.95, 2.50, z, 24)); P_BOT.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.05, 12), MAT.steel, -1.95, 2.60, z)); });
})();
/* ---------- Lichter, Antennen, Sonden ---------- */
const LT = { nav: [], str: [], bcn: [], land: [] };
(function () {
  const em = c => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.15, roughness: 0.2 }), lamp = (P, c, x, y, z, r, key, sz) => { const m = ball(r, em(c), x, y, z, 14); m.userData.keep = true; P.g.add(m); const g = glow(c, sz || 0.6); g.position.set(x, y, z); g.visible = false; P.g.add(g); LT[key].push([m, g]); };
  lamp(P_NAV, 0xff2222, 2.35, 0.76, -1.342, 0.030, 'nav'); lamp(P_NAV, 0x22ff66, 2.35, 0.76, 1.342, 0.030, 'nav'); lamp(P_NAV, 0xffffff, -10.17, 3.0, 0, 0.026, 'nav');
  lamp(P_STR, 0xff3322, -10.2, 3.80, 0, 0.045, 'str', 1.5); P_STR.g.add(mesh(new T.CylinderGeometry(0.045, 0.055, 0.05, 18), MAT.dark, -10.2, 3.75, 0)); lamp(P_STR, 0xff3322, -2.45, bodyC(-2.45)[0] - 0.02, 0, 0.045, 'bcn', 1.1);
  { const x = 2.75, y = bodyC(2.75)[0]; P_LAND.g.add(mesh(new T.CylinderGeometry(0.095, 0.08, 0.08, 24).rotateZ(-PI / 2 - 0.35), MAT.dark, x, y - 0.03, -0.30)); lamp(P_LAND, 0xfff4d8, x + 0.045, y - 0.047, -0.30, 0.06, 'land', 1.8); P_LAND.g.add(mesh(new T.CylinderGeometry(0.095, 0.08, 0.08, 24).rotateZ(-PI / 2 - 0.35), MAT.dark, x, y - 0.03, 0.30)); lamp(P_LAND, 0xfff4d8, x + 0.045, y - 0.047, 0.30, 0.06, 'land', 1.8); }
  const fin = (pts, th, m) => P_FUS.blade3(pts, th, m || MAT.black), top = x => bodyC(x)[1], bot = x => bodyC(x)[0];
  P_ANT.g.add(fin([[-4.4, top(-4.4) - 0.02], [-4.68, top(-4.68) - 0.02], [-4.72, top(-4.6) + 0.27], [-4.58, top(-4.6) + 0.27]], 0.014)); P_ANT.g.add(fin([[2.05, bot(2.0) + 0.02], [1.80, bot(1.9) + 0.02], [1.78, bot(1.9) - 0.24], [1.90, bot(1.9) - 0.24]], 0.014)); P_ANT.g.add(mesh(new T.CylinderGeometry(0.06, 0.07, 0.025, 22), MAT.dark, -3.9, top(-3.9) + 0.005, 0));
  [1, -1].forEach(s => { const z = bodyHalf(-6.2, 1.55); P_ANT.g.add(new T.Mesh(sweep(rline([V(-5.9, 1.58, s * (z - 0.02)), V(-5.9, 1.58, s * (z + 0.18)), V(-6.5, 1.50, s * (z + 0.16)), V(-6.5, 1.50, s * (z - 0.05))], 0.04), 0.009, 7), MAT.black)); });          // VOR/LOC
  P_ANT.g.add(new T.Mesh(sweep(rline([V(-2.9, 2.02, -0.62), V(-3.0, 2.06, -0.98), V(-7.2, 1.62, -0.56), V(-7.3, 1.58, -0.18)], 0.06), 0.011, 7), MAT.black));                                                                                                       // HF-Rohr an der linken Seite
  [1, -1].forEach(s => { const x = 2.60, y = top(2.6); P_PIT.g.add(new T.Mesh(sweep(rline([V(x, y - 0.03, s * 0.42), V(x + 0.03, y + 0.12, s * 0.44), V(x + 0.30, y + 0.12, s * 0.44)], 0.04), 0.013, 10), MAT.steel)); P_PIT.g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.006, 16).rotateX(PI / 2), MAT.steel, 1.1, 1.62, s * bodyHalf(1.1, 1.62))); });
})();
function setLights(t) {
  const p = E.volts > 18, set = (a, on, k) => a.forEach(q => { q[0].material.emissiveIntensity = on ? k : 0.12; q[1].visible = on; }); set(LT.nav, p && E.sw.nav, 2.5); set(LT.land, p && E.sw.land, 4);
  const s = p && E.sw.beacon && mod(t, 1.2) < 0.14, b = p && E.sw.beacon && mod(t + 0.6, 1.2) < 0.14; const ch = s !== setLights.s || b !== setLights.b; setLights.s = s; setLights.b = b; set(LT.str, s, 5); set(LT.bcn, b, 4); return ch;
}
/* Bewegliche Teile der Steuerung und Füllstände nach dem Zustand E */
function setControls(E) {
  CT.cyc.forEach(c => { c.rotation.z = -E.cycX * 0.2; c.rotation.x = E.cycY * 0.2; }); CT.col.forEach(c => { c.rotation.z = 0.02 + E.coll * 0.40; }); CT.ped.forEach(q => { q[0].rotation.z = -q[1] * E.ped * 0.24; });
  CT.act.forEach(q => { const up = SW.y - 0.03 + 0.07 * E.coll - (Math.cos(q.a) * Math.sin(E.cycX * 9 * D2R) + Math.sin(q.a) * Math.sin(E.cycY * 9 * D2R)) * 0.28, a = V(q.R * Math.cos(q.a), 2.86, q.R * Math.sin(q.a)), b = V(0.29 * Math.cos(q.a), up, 0.29 * Math.sin(q.a)), d = b.clone().sub(a); a.addScaledVector(d, 0.5); q.m.scale.y = d.length(); q.m.quaternion.setFromUnitVectors(_Y, d.normalize()); q.m.position.copy(a); });
  FA.bl.forEach(f => { f.rotation.x = E.fan * 20 * D2R; }); FA.spider.position.z = 0.16 - 0.03 * E.fan;
  /* Stabilator und seine beiden Steller: der Hebel sitzt vor dem Drehpunkt */
  STB.rotation.z = E.stab * D2R; { const f = V(-8.53, 1.80, 0), h = V(-9.10 + 0.05 * Math.sin(E.stab * D2R) - 0.02, 1.60 + 0.12 + 0.03 * Math.sin(E.stab * D2R), 0), g = [[0, 0.32], [0.32, 0.64], [0.6, 1]]; CT.stb.forEach((m, i) => putRod(m, f, h, g[i][0], g[i][1])); }
  P_MT.liq.forEach((m, i) => { const q = m.userData.q, h = Math.max(0.002, (q[3] - q[2]) * clamp(E.tank[i] / TANK.one, 0, 1)); m.scale.y = h; m.position.y = q[2] + h / 2; });
  CT.sel.forEach((h, i) => { h.rotation.y = E.sel[i] === 'OFF' ? 0 : (E.sel[i] === 'DIR' ? 0.9 : 1.8) * (i ? -1 : 1); });
  PCLS.forEach((l, i) => { l.rotation.z = E.e[i].sw === 'OFF' ? 0.35 : E.e[i].sw === 'IDLE' ? 0.0 : -0.4; });
  GT.cal[0].position.x = E.rbrake ? -0.541 : -0.530; GT.cal[1].position.x = E.rbrake ? -0.579 : -0.590;
  FLAME.forEach((m, i) => { const g = E.e[i], on = g.run || (g.starter && g.n1 > 18); m.material.opacity = on ? 0.35 + 0.35 * g.p / PW.eOei + 0.06 * Math.sin(E.t * 31 + i) : 0; });
  setDoors(E.doorC, E.doorS);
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
  [[-0.85, 0.55, 1.3], [-1.15, 0.70, 4.7], [-1.45, 0.58, 8.1]].forEach(a => add(1, a[0], 2.66, -ENG.z, a[1], a[2])); add(2, -1.35, 3.05, -ENG.z, 1.5, 2.2); add(3, -0.9, 2.50, -ENG.z, 0.95, 5.5); add(3, -1.35, 2.50, -ENG.z, 0.95, 7.5);
  root.add(g); g.visible = false; g.userData.mats = mats; return g;
})();
let fireK = 0;
function updateFire(dt) {
  const e = E.e[0], wet = e.spray > 0, to = e.fire ? (wet ? 0.25 : 1) : 0; fireK += clamp(to - fireK, -dt * 0.6, dt * 1.2); const on = fireK > 0.01 || wet, was = FIREFX.visible; FIREFX.visible = on;
  if (on) FIREFX.children.forEach(q => { const u = q.material.uniforms; u.t.value += dt; q.visible = q.userData.kind === 3 ? wet : fireK > 0.02; if (q.userData.s == null) q.userData.s = u.s.value; u.s.value = q.userData.s * (q.userData.kind === 3 ? 1 : Math.max(fireK, 0.05)); });
  return on || was;
}
