/* A109S, Teil 25: zwei Pratt & Whitney Canada PW207C. Aufbau von vorn nach hinten: Untersetzungsgetriebe mit Abtrieb und Geräten, ringförmiger Einlauf,
   ein Radialverdichter, Umkehrbrennkammer (sie umschliesst die Turbinen), Gasgeneratorturbine, freie Nutzturbine, Abgasrohr. Die Welle der Nutzturbine
   läuft durch die hohle Gasgeneratorwelle nach vorn. Die Gehäuse lassen sich längs aufschneiden. Gezeichnet entlang x, Ursprung vorn in der Wellenmitte, x nach hinten. */
const EP = ['l', 'r'].map((k, i) => { const n = i + 1; return { case: part('engine-' + n, 'engine'), n: n }; });
const P_CEN = part('compressor', 'engine'), P_DIF = part('diffuser', 'engine'), P_COMB = part('combustor', 'engine'), P_GGT = part('gas-generator-turbine', 'engine'), P_PT = part('power-turbine', 'engine'), P_RED = part('engine-gearbox', 'engine'), P_INTK = part('engine-intakes', 'engine'), P_EXH = part('exhausts', 'engine'), P_FMU = part('fuel-metering', 'engine'), P_EECU = part('eecu', 'engine');
const RENG = [], N1G = [[], []], N2G = [[], []], FLAME = [], REDG = [];
(function () {
  const pt = (P, i) => { const g = new T.Group(); g.position.set(EX0, ENG.y, (i ? 1 : -1) * ENG.z); g.rotation.y = PI; P.g.add(g); return g; };             // lokal: +x nach hinten
  const rv = (pr, seg) => revolve(pr, { axis: 'x', seg: seg || 40 });
  const blades = (r0, r1, x, n, ch, tw, mat, th) => { const g = new T.Group(), geo = new T.BoxGeometry(ch, r1 - r0, th || 0.004); geo.translate(0, (r0 + r1) / 2, 0); const im = new T.InstancedMesh(geo, mat, n), m = new T.Matrix4(), q = new T.Matrix4(); for (let k = 0; k < n; k++) { m.makeRotationX(k / n * TAU); q.makeRotationY(tw); im.setMatrixAt(k, m.multiply(q)); } g.add(im); g.position.x = x; return g; };
  const spinner = (P, i, arr) => { const g = pt(P, i), s = new T.Group(); g.add(s); arr[i].push(s); return s; };
  const VANE = M(0xb8d4e6, { roughness: 0.3, metalness: 0.9, side: T.DoubleSide }), OUTY = ENGO - ENG.y;
  for (let i = 0; i < 2; i++) {
    const own = [EP[i].case, P_CEN, P_DIF, P_COMB, P_GGT, P_PT, P_RED, P_INTK, P_EXH, P_FMU, P_EECU].map(P => [P.g, P.g.children.length]);
    const sd = i ? 1 : -1, cs = pt(EP[i].case, i), C = (pr, mat, seg) => { const m = new T.Mesh(rv(pr, seg), cutMat(mat, i)); cs.add(m); withCap(m, i); return m; };
    /* Gehäuse: Einlaufwand, Verdichterdeckel, Gasgenerator, Abgaskegel */
    C([[0.060, 0.27], [0.205, 0.27], [0.215, 0.285], [0.205, 0.295], [0.075, 0.30], [0.066, 0.34], [0.060, 0.34]], MAT.kase);
    C([[0.215, 0.415], [0.222, 0.43], [0.205, 0.445], [0.150, 0.452], [0.115, 0.440], [0.092, 0.405], [0.098, 0.400], [0.122, 0.432], [0.152, 0.443], [0.200, 0.436]], MAT.kase);
    C([[0.205, 0.445], [0.236, 0.455], [0.244, 0.475], [0.244, 0.77], [0.228, 0.80], [0.170, 0.815], [0.170, 0.807], [0.224, 0.793], [0.237, 0.768], [0.237, 0.478], [0.230, 0.462], [0.204, 0.453]], MAT.hot);
    C([[0.132, 0.725], [0.138, 0.725], [0.150, 0.80], [0.178, 0.815], [0.178, 0.93], [0.171, 0.93], [0.171, 0.822], [0.145, 0.808]], MAT.hot);
    [[0.462, 0.242], [0.785, 0.24], [0.915, 0.184]].forEach(q => { for (let j = 0; j < 22; j++) { const a = j / 22 * TAU, z = q[1] * Math.sin(a); if (sd * z > 0.06) cs.add(mesh(new T.CylinderGeometry(0.0055, 0.0055, 0.03, 6).rotateZ(PI / 2), MAT.steel, q[0], q[1] * Math.cos(a), -z * 1)); } });
    /* zwölf Einspritzdüsen mit Ringleitung am hinteren Ende der Brennkammer */
    for (let j = 0; j < 12; j++) { const a = (j + 0.5) / 12 * TAU, z = Math.sin(a), y = Math.cos(a); if (-sd * z > -0.05) { cs.add(rod(V(0.80, 0.19 * y, 0.19 * z), V(0.845, 0.20 * y, 0.20 * z), 0.011, MAT.steel, 8)); } }
    cs.add(mesh(new T.TorusGeometry(0.202, 0.006, 6, 40, PI).rotateY(PI / 2).rotateX(sd > 0 ? -PI / 2 : PI / 2), MAT.s_fuel, 0.848, 0, 0)); cs.add(box(0.11, 0.05, 0.08, MAT.dark, 0.60, 0.262, -sd * 0.02));
    /* Einlauf: die Luft tritt ringsum radial durch ein Gitter ein */
    const it = pt(P_INTK, i); for (let j = 0; j < 40; j++) { const a = j / 40 * TAU; it.add(rod(V(0.29, 0.208 * Math.cos(a), 0.208 * Math.sin(a)), V(0.42, 0.214 * Math.cos(a), 0.214 * Math.sin(a)), 0.002, MAT.steel, 4)); } [0.32, 0.355, 0.39].forEach(x => it.add(mesh(new T.TorusGeometry(0.21, 0.0025, 5, 44).rotateY(PI / 2), MAT.steel, x, 0, 0)));
    /* Radialverdichter mit hohler Welle (N1) */
    let s = spinner(P_CEN, i, N1G); s.add(new T.Mesh(rv([[0.024, 0.37], [0.048, 0.37], [0.056, 0.41], [0.078, 0.445], [0.115, 0.468], [0.150, 0.476], [0.150, 0.486], [0.060, 0.505], [0.040, 0.52], [0.036, 0.60], [0.024, 0.60]]), MAT.cold));
    for (let j = 0; j < 22; j++) { const a0 = j / 22 * TAU; s.add(new T.Mesh(surf((u, v) => { const xh = lerp(0.372, 0.476, Math.pow(u, 1.5)), xt = lerp(0.372, 0.4535, Math.pow(u, 0.8)), rh = lerp(0.049, 0.150, Math.pow(u, 1.6)), rt = lerp(0.089, 0.150, Math.pow(u, 1.9)), a = a0 + 0.6 * (1 - u) * (1 - u); const r = lerp(rh, rt, v); return V(lerp(xh, xt, v), r * Math.cos(a), r * Math.sin(a)); }, 10, 2, {}), VANE)); }
    /* Diffusorrohre: vom Laufrad nach aussen und um 90 Grad nach hinten */
    const df = pt(P_DIF, i); for (let j = 0; j < 18; j++) { const a = j / 18 * TAU; if (sd * Math.sin(a) > 0.12) continue; const R = (r, x, da) => V(x, r * Math.cos(a + da), r * Math.sin(a + da)); df.add(new T.Mesh(sweep([R(0.154, 0.466, -0.20), R(0.185, 0.466, -0.08), R(0.210, 0.468, 0), R(0.222, 0.482, 0.03), R(0.226, 0.51, 0.04), R(0.226, 0.545, 0.04)], k => lerp(0.007, 0.0105, k), 8), MAT.alu)); }
    /* Umkehrbrennkammer: Kopf hinten, die Flamme läuft nach vorn und wendet nach innen zu den Turbinen */
    const cb = pt(P_COMB, i), K = pr => { const m = new T.Mesh(rv(pr), cutMat(MAT.hotD, i)); cb.add(m); withCap(m, i); };
    K([[0.208, 0.60], [0.212, 0.60], [0.212, 0.755], [0.200, 0.772], [0.165, 0.772], [0.152, 0.755], [0.152, 0.62], [0.156, 0.62], [0.156, 0.753], [0.167, 0.768], [0.198, 0.768], [0.208, 0.753]]); K([[0.208, 0.60], [0.212, 0.60], [0.206, 0.555], [0.180, 0.525], [0.140, 0.518], [0.105, 0.535], [0.090, 0.57], [0.094, 0.572], [0.108, 0.54], [0.140, 0.522], [0.178, 0.529], [0.202, 0.557]]); K([[0.152, 0.62], [0.156, 0.62], [0.150, 0.592], [0.139, 0.584], [0.130, 0.592], [0.130, 0.60], [0.133, 0.60], [0.139, 0.588], [0.147, 0.595]]);
    const fl = new T.Mesh(rv([[0.160, 0.76], [0.203, 0.76], [0.206, 0.65], [0.200, 0.575], [0.172, 0.538], [0.142, 0.530], [0.134, 0.575], [0.155, 0.61], [0.160, 0.66]], 40), new T.MeshBasicMaterial({ color: lin(0xff7a1a), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, clippingPlanes: [i ? cutR : cutL] })); fl.userData.keep = true; fl.raycast = function () {}; fl.renderOrder = 3; cb.add(fl); FLAME.push(fl);
    /* Turbinen: Gasgenerator (N1), dahinter die freie Nutzturbine (N2) */
    const gs = pt(P_GGT, i); gs.add(blades(0.092, 0.130, 0.598, 17, 0.022, 0.7, cutMat(MAT.hotD, i))); s = spinner(P_GGT, i, N1G); s.add(new T.Mesh(rv([[0.024, 0.60], [0.045, 0.603], [0.088, 0.622], [0.088, 0.644], [0.045, 0.650], [0.024, 0.650]]), MAT.turb)); s.add(blades(0.086, 0.128, 0.633, 34, 0.022, -0.7, MAT.turb));
    const ps = pt(P_PT, i); ps.add(blades(0.080, 0.133, 0.668, 21, 0.022, -0.6, cutMat(MAT.hotD, i))); s = spinner(P_PT, i, N2G); s.add(new T.Mesh(rv([[0, 0.690], [0.045, 0.692], [0.078, 0.70], [0.078, 0.722], [0.040, 0.735], [0, 0.75]]), MAT.turb2)); s.add(blades(0.076, 0.133, 0.710, 38, 0.022, 0.7, MAT.turb2)); s.add(new T.Mesh(rv([[0, 0.12], [0.016, 0.12], [0.016, 0.695], [0, 0.695]], 20), MAT.turb2));
    ps.add(new T.Mesh(rv([[0, 0.755], [0.060, 0.755], [0.050, 0.83], [0.02, 0.90], [0, 0.905]], 32), MAT.hotD));
    /* Untersetzungsgetriebe mit zwei Stirnradstufen, Gehäuse aufschneidbar; Abtrieb oben nach vorn */
    const rd = pt(P_RED, i), hs = (pr, y) => { const m = new T.Mesh(rv(pr, 36), cutMat(MAT.mag, i)); m.position.y = y || 0; rd.add(m); return m; }; hs([[0.05, 0.03], [0.165, 0.03], [0.185, 0.05], [0.185, 0.25], [0.205, 0.262], [0.205, 0.272], [0.06, 0.272], [0.06, 0.262], [0.175, 0.255], [0.175, 0.058], [0.16, 0.04], [0.05, 0.04]]);
    const gw = (r, z, x, y, arr, ratio, w, mat) => { const g = new T.Group(); g.position.set(x, y, 0); const q = new T.Mesh(gearGeo(r, w, z, 0.012).rotateZ(PI / 2), mat); g.add(q); g.userData.k = ratio; rd.add(g); REDG.push([g, i, ratio]); return g; };
    gw(0.026, 14, 0.205, 0, 0, 1, 0.035, MAT.gear2); gw(0.075, 40, 0.205, -0.101, 0, -0.347, 0.03, MAT.gear); gw(0.036, 18, 0.12, -0.101, 0, -0.347, 0.035, MAT.gear2); const og = gw(0.085, 42, 0.12, 0.020, 0, 0.147, 0.03, MAT.gear); rd.add(rod(V(0.09, -0.101, 0), V(0.24, -0.101, 0), 0.012, MAT.steel, 10));
    gw(0.070, 34, 0.075, 0.020, 0, 0.147, 0.02, MAT.gear2); gw(0.030, 15, 0.075, OUTY, 0, -0.343, 0.02, MAT.gear); rd.add(rod(V(0.12, OUTY, 0), V(-0.01, OUTY, 0), 0.018, MAT.steel, 14)); rd.add(mesh(revolve([[0.026, -0.01], [0.055, -0.01], [0.062, 0.04], [0.026, 0.04]], { seg: 28, axis: 'x' }), MAT.mag, 0, OUTY, 0));
    /* Kraftstoffregler am Getriebe, Steuerrechner im Verkleidungsraum */
    const fm = pt(P_FMU, i); fm.add(box(0.11, 0.11, 0.09, MAT.alu, 0.13, -0.195, sd * 0.06)); fm.add(mesh(new T.CylinderGeometry(0.028, 0.028, 0.09, 18).rotateZ(PI / 2), MAT.dark, 0.03, -0.19, sd * 0.07)); fm.add(new T.Mesh(sweep(rline([V(0.18, -0.21, sd * 0.06), V(0.34, -0.235, sd * 0.05), V(0.80, -0.255, sd * 0.03), V(0.845, -0.205, 0)], 0.04), 0.007, 6), MAT.s_fuel));
    P_EECU.g.add(box(0.24, 0.055, 0.15, MAT.dark, -0.95, 1.505, sd * 0.12)); for (let j = 0; j < 7; j++) P_EECU.g.add(box(0.22, 0.012, 0.004, MAT.alu, -0.95, 1.538, sd * 0.12 - 0.054 + j * 0.018)); P_EECU.g.add(new T.Mesh(sweep(rline([V(-0.83, 1.505, sd * 0.13), V(-0.78, 1.52, sd * 0.2), V(-0.78, 1.72, sd * 0.40)], 0.05), 0.008, 6), MAT.rubber));
    /* Abgasrohr: nach hinten und leicht nach aussen, am Ende schräg abgeschnitten, innen russig */
    const ax = k => V(EX0 - 0.915 - 0.42 * k, ENG.y + 0.015 * k, sd * (ENG.z + 0.09 * k)), rad = k => lerp(0.180, 0.172, k), tube = (d, o) => surf((u, v) => { const a = v * TAU, w = u * (1 - 0.13 * u * Math.sin(a) * 1), c = ax(w), t = ax(Math.min(1, w + 0.01)).sub(ax(Math.max(0, w - 0.01))).normalize(), n1 = V(0, 1, 0), n2 = t.clone().cross(n1).normalize(), r = rad(w) + d; return c.addScaledVector(n1, r * Math.cos(a)).addScaledVector(n2, r * Math.sin(a)); }, 24, 40, { out: p => V(0, (p.y - ENG.y) * o, (p.z - sd * ENG.z) * o) });
    P_EXH.g.add(new T.Mesh(tube(0, 1), MAT.soot)); P_EXH.g.add(new T.Mesh(tube(-0.008, -1), MAT.mesh));
    { const pts = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * TAU, w = 1 - 0.13 * Math.sin(a), c = ax(w), t = ax(1).sub(ax(0.98)).normalize(), n1 = V(0, 1, 0), n2 = t.clone().cross(n1).normalize(), r = rad(w) - 0.003; pts.push(c.addScaledVector(n1, r * Math.cos(a)).addScaledVector(n2, r * Math.sin(a))); } P_EXH.g.add(new T.Mesh(sweep(pts, 0.007, 6), MAT.soot)); }
    if (i) own.forEach(q => RENG.push(...q[0].children.slice(q[1])));
    /* Strömung in der Schnittebene: kalt bis zur Brennkammer, dann heiss */
    const Wp = (x, r, a) => V(EX0 - x, ENG.y + r * Math.cos(a), sd * ENG.z - sd * r * Math.sin(a));
    [0.12, PI - 0.12].forEach((a, k) => {
      const open = () => S.cut, run = () => open() && (E.e[i].run || E.e[i].n1 > 10), rt = () => clamp(E.e[i].n1 / 90, 0.15, 1.1), y0 = k ? -1 : 1;
      flow(rline([V(EX0 - 0.355, ENG.y + y0 * 0.36, sd * (ENG.z + 0.02)), Wp(0.355, 0.28, a), Wp(0.355, 0.12, a), Wp(0.385, 0.075, a), Wp(0.42, 0.085, a), Wp(0.455, 0.14, a), Wp(0.466, 0.20, a), Wp(0.50, 0.226, a), Wp(0.70, 0.225, a), Wp(0.782, 0.215, a), Wp(0.788, 0.185, a)], 0.04), { part: EP[i].case, col: SYS.air, v: 0.7, gap: 0.045, size: 0.0065, on: run, rate: rt });
      flow(rline([Wp(0.76, 0.182, a), Wp(0.60, 0.183, a), Wp(0.555, 0.168, a), Wp(0.537, 0.140, a), Wp(0.56, 0.112, a), Wp(0.63, 0.108, a), Wp(0.71, 0.106, a), Wp(0.80, 0.112, a), Wp(0.95, 0.12, a), Wp(1.35, 0.11, a).add(V(0, 0.01, sd * 0.09)), Wp(2.1, 0.13, a).add(V(0, 0.04, sd * 0.25))], 0.04), { part: EP[i].case, col: SYS.hot, v: 0.8, gap: 0.05, size: 0.0075, on: () => open() && E.e[i].run, rate: rt });
    });
  }
})();
