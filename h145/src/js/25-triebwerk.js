/* H145, Teil 25: zwei Safran Arriel 2E. Aufbau von vorn nach hinten: Abtrieb und Geräteträger, Axialverdichter, Radialverdichter, Ringbrennkammer mit
   Schleuderrad-Einspritzung, Gasgeneratorturbine, freie Nutzturbine, Abgasrohr. Die Gehäuse lassen sich längs aufschneiden. Gezeichnet entlang x,
   Ursprung in der Wellenmitte am vorderen Ende, x nach hinten positiv (wird gespiegelt). */
const EP = ['l', 'r'].map((k, i) => { const n = i + 1; return { case: part('engine-' + n, 'engine'), n: n }; });
const P_AXI = part('axial-compressor', 'engine'), P_CEN = part('centrifugal-compressor', 'engine'), P_COMB = part('combustor', 'engine'), P_GGT = part('gas-generator-turbine', 'engine'), P_PT = part('power-turbine', 'engine'), P_RED = part('engine-gearbox', 'engine'), P_INTK = part('engine-intakes', 'engine'), P_EXH = part('exhausts', 'engine'), P_FMU = part('fuel-metering', 'engine'), P_EECU = part('eecu', 'engine');
const N1G = [[], []], N2G = [[], []], FLAME = [];
const EX0 = -0.62;                                                                                  // Vorderkante der Triebwerke im Rumpf
(function () {
  const pt = (P, i) => { const g = new T.Group(); g.position.set(EX0, ENG.y, (i ? 1 : -1) * ENG.z); g.rotation.y = PI; P.g.add(g); return g; };             // lokal: +x nach hinten
  const rv = (pr, seg) => revolve(pr, { axis: 'x', seg: seg || 40 });
  const blades = (r0, r1, x, n, ch, tw, mat, th) => { const g = new T.Group(), geo = new T.BoxGeometry(ch, r1 - r0, th || 0.004); geo.translate(0, (r0 + r1) / 2, 0); const im = new T.InstancedMesh(geo, mat, n), m = new T.Matrix4(), q = new T.Matrix4(); for (let k = 0; k < n; k++) { m.makeRotationX(k / n * TAU); q.makeRotationY(tw); im.setMatrixAt(k, m.multiply(q)); } g.add(im); g.position.x = x; return g; };
  const spinner = (P, i, arr) => { const g = pt(P, i), s = new T.Group(); g.add(s); arr[i].push(s); return s; };
  for (let i = 0; i < 2; i++) {
    const cs = pt(EP[i].case, i), C = (pr, mat, seg) => { const m = new T.Mesh(rv(pr, seg), cutMat(mat, i)); cs.add(m); withCap(m, i); return m; };
    /* Gehäuse: Einlauf, Verdichter, Diffusor, Brennkammer, Turbinen */
    C([[0.125, 0.17], [0.135, 0.17], [0.135, 0.30], [0.150, 0.34], [0.215, 0.38], [0.225, 0.43], [0.218, 0.43], [0.208, 0.39], [0.142, 0.35], [0.125, 0.31]], MAT.kase);
    C([[0.225, 0.43], [0.23, 0.43], [0.23, 0.45], [0.215, 0.46], [0.215, 0.66], [0.19, 0.70], [0.183, 0.695], [0.207, 0.655], [0.207, 0.45], [0.225, 0.442]], MAT.hot);
    C([[0.190, 0.70], [0.196, 0.70], [0.196, 0.72], [0.165, 0.73], [0.162, 0.88], [0.172, 0.89], [0.172, 0.905], [0.150, 0.905], [0.152, 0.73], [0.183, 0.715]], MAT.hot);
    [0.43, 0.70, 0.895].forEach((x, k) => { const R = [0.227, 0.192, 0.168][k]; for (let j = 0; j < 20; j++) { const a = j / 20 * TAU, z = R * Math.sin(a); if ((i ? 1 : -1) * z > 0.07) cs.add(mesh(new T.CylinderGeometry(0.0055, 0.0055, 0.034, 6).rotateZ(PI / 2), MAT.steel, x, R * Math.cos(a), z)); } });      // Flanschschrauben auf der nicht geschnittenen Hälfte
    /* Leitungen und Zündbox auf dem Gehäuse */
    [0.6, 1.9].forEach(a => cs.add(new T.Mesh(sweep(rline([V(0.18, 0.15 * Math.cos(a), 0.15 * Math.sin(a) * (i ? 1 : -1)), V(0.34, 0.2 * Math.cos(a), 0.2 * Math.sin(a) * (i ? 1 : -1)), V(0.62, 0.225 * Math.cos(a), 0.225 * Math.sin(a) * (i ? 1 : -1))], 0.05), 0.007, 6), MAT.steel)));
    cs.add(box(0.11, 0.05, 0.08, MAT.dark, 0.55, 0.235, (i ? 1 : -1) * 0.02));
    /* Einlaufgitter: Luft tritt ringsum radial ein */
    const it = pt(P_INTK, i); it.add(new T.Mesh(rv([[0.06, 0.05], [0.075, 0.05], [0.10, 0.12], [0.11, 0.17], [0.10, 0.17], [0.07, 0.10]], 36), MAT.alu)); for (let j = 0; j < 30; j++) { const a = j / 30 * TAU; it.add(rod(V(0.05, 0.165 * Math.cos(a), 0.165 * Math.sin(a)), V(0.17, 0.140 * Math.cos(a), 0.140 * Math.sin(a)), 0.0022, MAT.steel, 4)); } [0.05, 0.09, 0.13].forEach((x, k) => it.add(mesh(new T.TorusGeometry([0.165, 0.157, 0.148][k], 0.003, 5, 40).rotateY(PI / 2), MAT.steel, x, 0, 0)));
    /* Gasgenerator: Axialstufe, Radialrad, Turbine auf einer Welle (N1) */
    let s = spinner(P_AXI, i, N1G); s.add(new T.Mesh(rv([[0, 0.165], [0.03, 0.175], [0.055, 0.21], [0.062, 0.26], [0, 0.26]]), MAT.cold)); s.add(blades(0.058, 0.122, 0.225, 21, 0.045, 0.75, MAT.cold));
    s = spinner(P_CEN, i, N1G); const imp = rv([[0, 0.30], [0.05, 0.30], [0.062, 0.33], [0.09, 0.365], [0.15, 0.392], [0.178, 0.397], [0.178, 0.405], [0.05, 0.42], [0, 0.42]]); s.add(new T.Mesh(imp, MAT.cold));
    for (let j = 0; j < 22; j++) { const a0 = j / 22 * TAU, f = surf((u, v) => { const x = lerp(0.305, 0.392, Math.pow(u, 1.6)), rh = lerp(0.052, 0.176, Math.pow(u, 1.5)), rt = lerp(0.118, 0.178, Math.pow(u, 1.8)), r = lerp(rh, rt, v), a = a0 + 0.55 * (1 - u) * (1 - u); return V(lerp(x, x - 0.045 * (1 - u) + 0.0, v * 0.4), r * Math.cos(a), r * Math.sin(a)); }, 9, 2, {}); s.add(new T.Mesh(f, MAT.vane || (MAT.vane = M(0xb8d4e6, { roughness: 0.3, metalness: 0.9, side: T.DoubleSide })))); }
    s.add(new T.Mesh(rv([[0, 0.42], [0.025, 0.42], [0.025, 0.66], [0, 0.66]], 20), MAT.steel));
    const st = pt(P_CEN, i); st.add(blades(0.182, 0.206, 0.40, 26, 0.03, 0.2, cutMat(MAT.alu, i)));                                                         // Diffusor
    /* Ringbrennkammer mit Schleuderrad */
    const cb = pt(P_COMB, i), K = pr => { const m = new T.Mesh(rv(pr), cutMat(MAT.hotD, i)); cb.add(m); withCap(m, i); };
    K([[0.190, 0.455], [0.194, 0.455], [0.194, 0.62], [0.175, 0.665], [0.170, 0.662], [0.190, 0.615]]); K([[0.06, 0.47], [0.187, 0.47], [0.187, 0.475], [0.064, 0.475]]); K([[0.075, 0.51], [0.079, 0.51], [0.095, 0.60], [0.12, 0.66], [0.116, 0.663], [0.09, 0.605]]);
    s = spinner(P_COMB, i, N1G); s.add(new T.Mesh(rv([[0.025, 0.485], [0.058, 0.488], [0.058, 0.502], [0.025, 0.505]], 30), MAT.brassy || (MAT.brassy = M(0xc9a34a, { roughness: 0.3, metalness: 0.95 }))));
    const fl = new T.Mesh(rv([[0.085, 0.50], [0.15, 0.485], [0.183, 0.51], [0.182, 0.60], [0.165, 0.65], [0.125, 0.655], [0.10, 0.60]], 40), new T.MeshBasicMaterial({ color: lin(0xff7a1a), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, clippingPlanes: [i ? cutR : cutL] })); fl.userData.keep = true; fl.raycast = function () {}; fl.renderOrder = 3; cb.add(fl); FLAME.push(fl);
    /* Turbinen: Gasgenerator (N1) und freie Nutzturbine (N2) mit Leitkränzen */
    const gs = pt(P_GGT, i); gs.add(blades(0.112, 0.180, 0.685, 23, 0.028, 0.7, cutMat(MAT.hotD, i))); s = spinner(P_GGT, i, N1G); s.add(new T.Mesh(rv([[0, 0.655], [0.05, 0.665], [0.10, 0.71], [0.10, 0.74], [0.04, 0.75], [0, 0.75]]), MAT.turb)); s.add(blades(0.098, 0.146, 0.725, 30, 0.026, -0.7, MAT.turb));
    const ps = pt(P_PT, i); ps.add(blades(0.09, 0.150, 0.775, 25, 0.026, -0.6, cutMat(MAT.hotD, i))); s = spinner(P_PT, i, N2G); s.add(new T.Mesh(rv([[0, 0.80], [0.05, 0.80], [0.085, 0.81], [0.085, 0.84], [0.05, 0.855], [0.02, 0.86], [0.02, 0.97], [0, 0.97]]), MAT.turb2)); s.add(blades(0.083, 0.146, 0.825, 36, 0.026, 0.7, MAT.turb2));
    /* Untersetzungsgetriebe hinten unten, Abtriebswelle unter dem Triebwerk nach vorn, Geräteträger vorn */
    const rd = pt(P_RED, i), q = i ? -1 : 1; rd.add(new T.Mesh(rv([[0, 0.88], [0.075, 0.88], [0.085, 0.90], [0.085, 0.98], [0.06, 1.0], [0, 1.0]]), MAT.mag)); rd.add(box(0.10, 0.17, 0.12, MAT.mag, 0.94, -0.09, 0)); rd.add(rod(V(0.92, -0.18, 0), V(-0.0, -0.18, 0), 0.022, MAT.steel, 14)); rd.add(rod(V(0.88, -0.18, 0), V(0.08, -0.18, 0), 0.036, MAT.kase, 16, 0.036)); rd.add(new T.Mesh(rv([[0, 0], [0.09, 0], [0.105, 0.02], [0.105, 0.05], [0.06, 0.06], [0, 0.06]]), MAT.mag)); rd.add(box(0.09, 0.24, 0.17, MAT.mag, 0.045, -0.12, 0));
    /* Kraftstoffregler am Geräteträger, Steuerrechner im Verkleidungsraum */
    const fm = pt(P_FMU, i); fm.add(box(0.12, 0.11, 0.09, MAT.alu, 0.14, -0.09, q * 0.11)); fm.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.10, 18).rotateZ(PI / 2), MAT.dark, 0.23, -0.08, q * 0.11)); fm.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.05, 12), MAT.steel, 0.14, -0.01, q * 0.11));
    P_EECU.g.add(box(0.24, 0.055, 0.16, MAT.dark, -0.95, 2.485, (i ? 1 : -1) * 0.13)); for (let j = 0; j < 7; j++) P_EECU.g.add(box(0.22, 0.012, 0.004, MAT.alu, -0.95, 2.518, (i ? 1 : -1) * 0.13 - 0.06 + j * 0.02)); P_EECU.g.add(new T.Mesh(sweep(rline([V(-0.83, 2.485, (i ? 1 : -1) * 0.14), V(-0.78, 2.49, (i ? 1 : -1) * 0.2), V(-0.76, 2.51, (i ? 1 : -1) * 0.31)], 0.05), 0.009, 6), MAT.rubber));
    /* Abgasrohr: biegt nach aussen */
    const sd = i ? 1 : -1, ax = k => { const x = EX0 - 0.90 - 0.64 * k; return V(x, ENG.y - 0.015 * k, sd * (ENG.z + 0.155 * k * k)); }, rad = k => lerp(0.165, 0.150, sstep(0, 0.5, k)), tube = (d, o) => surf((u, v) => { const c = ax(u), t = ax(Math.min(1, u + 0.01)).sub(ax(Math.max(0, u - 0.01))).normalize(), n1 = V(0, 1, 0), n2 = t.clone().cross(n1).normalize(), a = v * TAU, r = rad(u) + d; return c.addScaledVector(n1, r * Math.cos(a)).addScaledVector(n2, r * Math.sin(a)); }, 24, 36, { out: o > 0 ? p => V(0, p.y - ENG.y, p.z - sd * ENG.z) : p => V(0, ENG.y - p.y, sd * ENG.z - p.z) });
    P_EXH.g.add(new T.Mesh(tube(0, 1), MAT.titan)); P_EXH.g.add(new T.Mesh(tube(-0.008, -1), MAT.hotD));
    { const c = ax(1), t = ax(1).sub(ax(0.98)).normalize(), rg = new T.Mesh(new T.TorusGeometry(0.147, 0.0075, 8, 40), MAT.titan); rg.position.copy(c); rg.quaternion.setFromUnitVectors(V(0, 0, 1), t); P_EXH.g.add(rg); }
    /* Strömung: Kaltluft hinein, durch den Verdichter, heiss durch die Turbinen, Abgas hinaus. Zwei Wege je Triebwerk, in der Schnittebene */
    const W = (x, r, a) => V(EX0 - x, ENG.y + r * Math.cos(a), sd * ENG.z + r * Math.sin(a) * -sd);
    [0.12, PI - 0.12].forEach((a, k) => {
      const open = () => S.cut, run = () => open() && (E.e[i].run || E.e[i].n1 > 10), rt = () => clamp(E.e[i].n1 / 90, 0.15, 1.1);
      flow(rline([V(1.0, 2.62 + k * 0.1, sd * 0.5), V(0.35, 2.62 + k * 0.1, sd * 0.52), V(-0.3, 2.66 + k * 0.05, sd * 0.56), W(0.10, 0.17, a + 0.4), W(0.16, 0.10, a), W(0.30, 0.09, a), W(0.36, 0.13, a), W(0.402, 0.20, a), W(0.46, 0.20, a)], 0.05), { part: EP[i].case, col: SYS.air, v: 0.9, gap: 0.06, size: 0.008, on: run, rate: rt });
      flow(rline([W(0.50, 0.17, a), W(0.56, 0.16, a), W(0.64, 0.15, a), W(0.70, 0.13, a), W(0.86, 0.115, a), W(1.0, 0.11, a), W(1.25, 0.10, a).add(V(0, 0, sd * 0.03)), W(1.62, 0.09, a).add(V(0, 0, sd * 0.155)), W(2.4, 0.12, a).add(V(0, 0, sd * 0.5))], 0.05), { part: EP[i].case, col: SYS.hot, v: 1.1, gap: 0.06, size: 0.009, on: () => open() && E.e[i].run, rate: rt });
    });
  }
})();
