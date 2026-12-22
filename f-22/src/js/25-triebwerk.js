/* F-22A, Teil 25: zwei Pratt & Whitney F119-PW-100. Von vorn: dreistufiger Fan, sechsstufiger Hochdruckverdichter, Ringbrennkammer, je eine Hoch- und Niederdruckturbine, die gegenläufig drehen,
   Nachbrenner, dann der Übergang vom runden Rohr zur rechteckigen Düse mit zwei Klappen, die den Strahl um 20° nach oben und unten lenken. Länge mit Düse 4,98 m, Nebenstromverhältnis 0,3.
   Schaufelzahlen und Innenformen sind angenähert. Das Kerntriebwerk ist in einer Gruppe gezeichnet, die mit KX längs und KR radial auf die Grösse des F119 gebracht wird; x nach hinten, Ursprung vorn in der Wellenmitte. */
const KX = 1.10, KR = 1.34;
const EP = ['l', 'r'].map((k, i) => ({ case: part('engine-' + (i + 1), 'engine'), n: i + 1 }));
const P_FAN = part('fan', 'engine'), P_HPC = part('hp-compressor', 'engine'), P_COMB = part('combustor', 'engine'), P_HPT = part('hp-turbine', 'engine'), P_LPT = part('lp-turbine', 'engine'), P_ABU = part('afterburner', 'engine'), P_NOZ = part('nozzles', 'engine'), P_EACC = part('engine-accessories', 'engine');
const RENG = [], N1G = [[], []], N2G = [[], []], FLAME = [], NOZ = [[], []], PLUME = [[], []], GLOW = [], PG = [];
const BACKS = [];
const NZ = { d0: 16.25, dp: 16.75, hw: 0.5, hp: 0.42, L: 1.0 };                                // Düse: Beginn, Drehachse der Klappen, halbe Breite, halbe Höhe an der Achse, Länge der Klappen
/* halbe Höhe der Öffnung über der Stellung in Prozent */
const nozR = p => lerp(0.13, 0.37, clamp(p, 0, 100) / 100);
const WALLS = [];
(function () {
  const pt = (P, i) => { const g = new T.Group(); g.position.set(EX0, ENG.y, (i ? 1 : -1) * ENG.z); g.rotation.y = PI; g.scale.set(KX, KR, KR); P.g.add(g); return g; }, rv = (pr, seg) => revolve(pr, { axis: 'x', seg: seg || 44 });
  const blades = (r0, r1, x, n, ch, tw, mat, th) => { const g = new T.Group(), geo = new T.BoxGeometry(ch, r1 - r0, th || 0.005, 2, 3, 1), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const f = p.getY(k) / (r1 - r0) + 0.5, a = tw * (0.35 + 0.65 * f), X0 = p.getX(k), Z0 = p.getZ(k) + 0.12 * ch * (1 - Math.pow(X0 / ch * 2, 2)); p.setXYZ(k, X0 * Math.cos(a) + Z0 * Math.sin(a), p.getY(k) + (r0 + r1) / 2, -X0 * Math.sin(a) + Z0 * Math.cos(a)); } geo.computeVertexNormals(); const im = new T.InstancedMesh(geo, mat, n), m = new T.Matrix4(); for (let k = 0; k < n; k++) im.setMatrixAt(k, m.makeRotationX(k / n * TAU)); g.add(im); g.position.x = x; return g; };
  const spin = (P, i, arr) => { const g = pt(P, i), s = new T.Group(); g.add(s); arr[i].push(s); return s; };
  for (let i = 0; i < 2; i++) {
    const all = [EP[i].case, P_FAN, P_HPC, P_COMB, P_HPT, P_LPT, P_ABU, P_EACC], own = all.map(P => [P.g, P.g.children.length]), sd = i ? 1 : -1;
    const cs = pt(EP[i].case, i), C = (P, g, pr, mat) => { const m = new T.Mesh(rv(pr, 56), cutMat(mat, i)); g.add(m); withCap(m, i); return m; };
    /* Aussengehäuse und Innengehäuse des Kerns, dazwischen der Nebenstrom */
    C(0, cs, [[0.355, 0], [0.385, 0], [0.385, 0.03], [0.372, 0.05], [0.366, 0.62], [0.385, 0.66], [0.385, 0.70], [0.372, 0.72], [0.372, 1.5], [0.40, 1.62], [0.40, 1.68], [0.392, 1.7], [0.398, 2.05], [0.425, 2.10], [0.425, 2.15], [0.41, 2.17], [0.412, 3.22], [0.42, 3.24], [0.42, 3.3], [0.402, 3.3], [0.405, 2.12], [0.382, 2.05], [0.378, 1.66], [0.358, 1.5], [0.355, 0.6]], MAT.titan);
    C(0, cs, [[0.262, 0.72], [0.270, 0.72], [0.248, 1.25], [0.262, 1.32], [0.292, 1.42], [0.292, 1.72], [0.300, 1.98], [0.294, 1.98], [0.284, 1.74], [0.284, 1.43], [0.255, 1.33], [0.240, 1.25]], MAT.kase);
    /* Fan: Haube mit Leitschaufeln, drei Stufen */
    const fs = pt(P_FAN, i); fs.add(blades(0.10, 0.352, 0.03, 17, 0.09, 0.0, cutMat(MAT.cold, i), 0.012)); fs.add(new T.Mesh(rv([[0, -0.20], [0.045, -0.165], [0.085, -0.09], [0.105, 0], [0.105, 0.05], [0, 0.05]]), MAT.alu));
    let s = spin(P_FAN, i, N1G); s.add(new T.Mesh(rv([[0, 0.06], [0.125, 0.07], [0.165, 0.30], [0.195, 0.58], [0.05, 0.6], [0.05, 0.64], [0, 0.64]]), MAT.alu)); [[0.13, 0.13, 0.35, 26, 0.10], [0.32, 0.165, 0.347, 34, 0.085], [0.50, 0.188, 0.343, 40, 0.07]].forEach(q => { s.add(blades(q[1], q[2], q[0], q[3], q[4], 0.85, MAT.cold)); fs.add(blades(q[1] + 0.02, q[2] + 0.004, q[0] + 0.095, q[3] + 7, 0.05, -0.4, cutMat(MAT.alu, i), 0.004)); });
    /* Hochdruckverdichter: sechs Stufen, die Schaufeln werden nach hinten kürzer */
    s = spin(P_HPC, i, N2G); s.add(new T.Mesh(rv([[0.062, 0.76], [0.155, 0.77], [0.19, 0.95], [0.212, 1.12], [0.219, 1.27], [0.062, 1.28]]), MAT.steel)); const hs = pt(P_HPC, i);
    for (let k = 0; k < 6; k++) { const x = 0.80 + k * 0.078, r0 = lerp(0.160, 0.217, Math.pow(k / 5, 0.65)), r1 = lerp(0.256, 0.240, k / 5); s.add(blades(r0, r1, x, 30 + k * 7, 0.036 - k * 0.002, 0.8, k < 3 ? MAT.cold : MAT.steel, 0.003)); hs.add(blades(r0 + 0.004, r1 + 0.004, x + 0.034, 36 + k * 7, 0.022, -0.6, cutMat(MAT.alu, i), 0.003)); }
    /* Ringbrennkammer mit Einspritzdüsen */
    const cb = pt(P_COMB, i); C(0, cb, [[0.262, 1.38], [0.268, 1.38], [0.27, 1.56], [0.255, 1.60], [0.25, 1.60], [0.264, 1.555], [0.262, 1.40]], MAT.hotD); C(0, cb, [[0.165, 1.38], [0.172, 1.38], [0.174, 1.55], [0.195, 1.60], [0.19, 1.60], [0.166, 1.555]], MAT.hotD); C(0, cb, [[0.17, 1.375], [0.265, 1.375], [0.265, 1.385], [0.17, 1.385]], MAT.hotD);
    for (let j = 0; j < 18; j++) { const a = (j + 0.5) / 18 * TAU, z = Math.sin(a), y = Math.cos(a); if (-sd * z > -0.06) cb.add(rod(V(1.33, 0.36 * y, 0.36 * z), V(1.38, 0.218 * y, 0.218 * z), 0.008, MAT.s_fuel, 8)); }
    const fm = c => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, clippingPlanes: [i ? cutR : cutL] }), fl = new T.Mesh(rv([[0.18, 1.39], [0.255, 1.39], [0.258, 1.54], [0.245, 1.60], [0.2, 1.60], [0.182, 1.54]]), fm(0xff7a1a)); fl.userData.keep = true; fl.raycast = function () {}; fl.renderOrder = 3; cb.add(fl); FLAME.push(fl);
    /* Turbinen: Hochdruck treibt den Verdichter, Niederdruck den Fan; Wellen ineinander */
    const ht = pt(P_HPT, i), lt = pt(P_LPT, i); ht.add(blades(0.196, 0.262, 1.625, 24, 0.045, 0.75, cutMat(MAT.hotD, i), 0.008)); s = spin(P_HPT, i, N2G); s.add(new T.Mesh(rv([[0.062, 1.28], [0.085, 1.28], [0.085, 1.62], [0.17, 1.655], [0.194, 1.66], [0.194, 1.71], [0.16, 1.72], [0.062, 1.73]]), MAT.turb)); s.add(blades(0.192, 0.262, 1.685, 62, 0.042, -0.85, MAT.turb, 0.006));
    lt.add(blades(0.188, 0.275, 1.76, 28, 0.05, 0.65, cutMat(MAT.hotD, i), 0.008)); s = spin(P_LPT, i, N1G); s.add(new T.Mesh(rv([[0, 0.64], [0.045, 0.64], [0.045, 1.78], [0.15, 1.80], [0.184, 1.80], [0.184, 1.86], [0.12, 1.88], [0, 1.89]]), MAT.turb2)); s.add(blades(0.182, 0.283, 1.83, 60, 0.045, -0.75, MAT.turb2, 0.006)); lt.add(new T.Mesh(rv([[0, 1.91], [0.17, 1.91], [0.14, 2.1], [0.07, 2.32], [0, 2.4]]), MAT.hotD)); lt.add(blades(0.14, 0.29, 1.96, 11, 0.09, 0, cutMat(MAT.hotD, i), 0.012));
    /* Nachbrenner: Sprühringe, Flammhalter, gelochter Mantel */
    const ab = pt(P_ABU, i); C(0, ab, [[0.372, 2.3], [0.378, 2.3], [0.385, 3.26], [0.379, 3.26]], MAT.hotD); [[2.16, 0.33, 0.007], [2.16, 0.22, 0.007]].forEach(q => ab.add(mesh(new T.TorusGeometry(q[1], q[2], 8, 56).rotateY(PI / 2), MAT.s_fuel, q[0], 0, 0))); for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; ab.add(rod(V(2.16, 0.37 * Math.cos(a), 0.37 * Math.sin(a)), V(2.16, 0.14 * Math.cos(a), 0.14 * Math.sin(a)), 0.006, MAT.steel, 6)); ab.add(rod(V(2.32, 0.37 * Math.cos(a), 0.37 * Math.sin(a)), V(2.35, 0.10 * Math.cos(a), 0.10 * Math.sin(a)), 0.011, MAT.hot, 6)); }
    [0.15, 0.27].forEach(r => ab.add(new T.Mesh(rv([[r - 0.016, 2.39], [r, 2.34], [r + 0.016, 2.39], [r + 0.012, 2.39], [r, 2.352], [r - 0.012, 2.39]]), MAT.hot))); { const h = new T.InstancedMesh(new T.CylinderGeometry(0.008, 0.008, 0.004, 8), cutMat(MAT.soot, i), 240), m = new T.Matrix4(), q = new T.Matrix4(); for (let j = 0; j < 240; j++) { const a = (j % 24) / 24 * TAU + (j / 24 | 0) % 2 * 0.13; m.makeRotationX(a); q.makeTranslation(2.42 + (j / 24 | 0) * 0.085, 0.377, 0); h.setMatrixAt(j, m.multiply(q)); } ab.add(h); }
    const fa = new T.Mesh(rv([[0, 2.4], [0.33, 2.42], [0.355, 2.8], [0.35, 3.25], [0, 3.3]]), fm(0xff9a3a)); fa.userData.keep = true; fa.raycast = function () {}; fa.renderOrder = 3; ab.add(fa); FLAME.push(fa);
    /* Geräteträger unten am Triebwerk */
    const ac = pt(P_EACC, i); ac.add(box(0.5, 0.10, 0.22, MAT.mag, 0.98, -0.43, 0)); ac.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.16, 20).rotateZ(PI / 2), MAT.dark, 1.3, -0.45, 0.06)); ac.add(box(0.2, 0.09, 0.12, MAT.alu, 0.62, -0.43, -0.05)); ac.add(new T.Mesh(sweep(rline([V(1.36, -0.45, 0.06), V(1.44, -0.44, 0.05), V(1.46, -0.40, 0.03)], 0.03), 0.01, 6), MAT.s_fuel)); ac.add(new T.Mesh(sweep(rline([V(1.4, -0.45, 0.05), V(2.05, -0.455, 0.05), V(2.12, -0.42, 0)], 0.05), 0.012, 6), MAT.s_fuel)); ac.add(rod(V(1.05, -0.38, 0), V(1.0, -0.22, 0), 0.02, MAT.steel, 10));
    /* Übergang rund auf rechteckig, danach obere und untere Klappe mit spitzer Hinterkante; Seitenwände fest */
    const nz = new T.Group(), zc = sd * ENG.z; P_NOZ.g.add(nz); if (i) RENG.push(nz);
    const rr = (hw, hh, e, d, m) => { const R = []; for (let k = 0; k < (m || 48); k++) { const a = k / (m || 48) * TAU + 0.001; R.push(V(X(d), ENG.y + spow(Math.sin(a), 2 / e) * hh, zc + spow(Math.cos(a), 2 / e) * hw)); } return R; };
    const tr = f => rr(lerp(0.505, NZ.hw - 0.01, f), lerp(0.505, NZ.hp - 0.10, f), lerp(2, 14, f * f), lerp(16.05, NZ.dp + 0.02, f)); nz.add(new T.Mesh(loft(span(0, 1, 10).map(tr)), MAT.nozI)); nz.add(new T.Mesh(loft(span(0, 1, 6).map(f => rr(lerp(0.535, 0.525, f), lerp(0.49, NZ.hp + 0.02, f), 14, lerp(NZ.d0 - 0.01, NZ.dp + 0.01, f)))), MAT.nozO));
    [1, -1].forEach(q => {
      const p = new T.Group(); p.position.set(X(NZ.dp), ENG.y + q * NZ.hp, zc); nz.add(p); NOZ[i].push([p, q]); const Lv = v => NZ.L + 0.2 * (1 - Math.abs(2 * v - 1)), hw = NZ.hw - 0.008;
      const F = o => (u, v) => V(-u * Lv(v), q * (o ? 0.025 * (1 - u) + 0.008 : -0.115 * Math.pow(1 - u, 1.5) - 0.008), lerp(-hw, hw, v)); p.add(new T.Mesh(surf(F(1), 14, 16, { out: V(0, q, 0) }), MAT.nozO)); p.add(new T.Mesh(surf(F(0), 14, 16, { out: V(0, -q, 0) }), MAT.nozI));
      [0, 1].forEach(v => p.add(new T.Mesh(surf((u, w) => F(0)(u, v).lerp(F(1)(u, v), w), 14, 1, { out: V(0, 0, v ? 1 : -1) }), MAT.nozS))); p.add(new T.Mesh(surf((v, w) => F(0)(1, v).lerp(F(1)(1, v), w), 16, 1, { out: V(-1, 0, 0) }), MAT.nozS)); for (let k = 1; k < 5; k++) p.add(rod(F(1)(0.03, k / 5), F(1)(0.96, k / 5), 0.004, MAT.dark, 5));
      p.add(mesh(new T.CylinderGeometry(0.028, 0.028, NZ.hw * 2, 16).rotateX(PI / 2), MAT.nozS, 0, 0, 0));
    });
    /* Seitenwand aussen und halber Mittelträger: werden aufgeschnitten ausgeblendet */
    { const w = (z0, z1, d1, h1) => { const g = loft([[NZ.d0 - 0.02, NZ.hp + 0.07], [NZ.dp, NZ.hp + 0.03], [d1, h1]].map(q => [[1, z0], [1, z1], [-1, z1], [-1, z0]].map(c => V(X(q[0]), ENG.y + c[0] * q[1], sd * c[1]))), { solid: true, capA: true, capB: true }); const m = new T.Mesh(g, MAT.nozS); m.userData.keep = true; nz.add(m); return m; }; WALLS.push(w(ENG.z + NZ.hw + 0.004, 1.45, 17.5, 0.16)); w(0, ENG.z - NZ.hw - 0.004, 17.42, 0.05); }
    /* Glut und Strahl des Nachbrenners */
    const gd = new T.Mesh(new T.CircleGeometry(0.47, 40).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0xffb060), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); gd.position.set(X(16.0), ENG.y, zc); gd.userData.keep = true; gd.raycast = function () {}; nz.add(gd); GLOW.push(gd);
    const bk = new T.Mesh(new T.CircleGeometry(0.505, 40).rotateY(PI / 2), MAT.soot); bk.position.set(X(15.5), ENG.y, zc); bk.userData.keep = true; bk.raycast = function () {}; nz.add(bk); BACKS.push(bk);
    const pg = new T.Group(); pg.position.set(X(NZ.dp), ENG.y, zc); nz.add(pg); PG.push(pg);
    const pl = (w0, h0, L, w1, h1, col, op, d) => { const geo = surf((u, v) => { const a = v * TAU, f = Math.pow(u, 0.8), k = 1 + d * Math.sin(u * 5 * TAU) * (1 - u), e = 2 / lerp(8, 2, sstep(0, 0.5, u)); return V(-u * L, spow(Math.sin(a), e) * lerp(h0, h1, f) * k, spow(Math.cos(a), e) * lerp(w0, w1, f) * (1 + 0.4 * (k - 1))); }, 60, 32, {}), m = geo.attributes.uv, c = new Float32Array(m.count * 4), k = lin(col); for (let j = 0; j < m.count; j++) { const u = m.getX(j); c[j * 4] = k.r; c[j * 4 + 1] = k.g; c[j * 4 + 2] = k.b; c[j * 4 + 3] = op * Math.pow(1 - u, 1.6) * (0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(u * 5 * TAU + 0.6)), 2)); } geo.setAttribute('color', new T.BufferAttribute(c, 4)); const e = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); e.position.x = -0.75; e.userData.keep = true; e.raycast = function () {}; e.renderOrder = 5; pg.add(e); PLUME[i].push(e); };
    pl(0.47, 0.30, 7.0, 0.3, 0.22, 0xff8436, 0.42, 0.10); pl(0.38, 0.22, 5.6, 0.14, 0.10, 0xffc27a, 0.5, 0.22); pl(0.24, 0.12, 4.0, 0.04, 0.03, 0x9fb8ff, 0.6, 0.35);
    if (i) own.forEach(q => RENG.push(...q[0].children.slice(q[1])));
    /* Strömung: kalt bis zur Brennkammer, heiss danach; Nebenstrom aussen herum */
    const Wp = (x, r, a) => V(EX0 - x * KX, ENG.y + r * KR * Math.cos(a), sd * ENG.z - sd * r * KR * Math.sin(a));
    [0.12, PI - 0.12, 1.1, PI - 1.1].forEach((a, k) => { const run = () => S.cut && E.e[i].n1 > 8, rt = () => clamp(E.e[i].n1 / 90, 0.12, 1.1), dy = Math.cos(a), O = o => Object.assign({ part: EP[i].case, v: 1.5, gap: 0.09, size: 0.0085, on: run, rate: rt }, o);
      flow(rline([Wp(-0.1, 0.26, a), Wp(0.12, 0.25, a), Wp(0.65, 0.28, a), Wp(0.76, 0.215, a), Wp(1.26, 0.229, a), Wp(1.36, 0.218, a)], 0.05), O({ col: SYS.air }));
      flow(rline([Wp(-0.1, 0.33, a), Wp(0.12, 0.325, a), Wp(0.65, 0.325, a), Wp(0.8, 0.318, a), Wp(1.6, 0.325, a), Wp(2.05, 0.345, a), Wp(2.3, 0.33, a), Wp(3.2, 0.34, a), Wp(3.8, 0.24, a), Wp(5.4, 0.22, a)], 0.06), O({ col: SYS.air }));
      flow(rline([Wp(1.42, 0.22, a), Wp(1.6, 0.226, a), Wp(1.85, 0.235, a), Wp(2.1, 0.23, a), Wp(2.5, 0.2, a), Wp(3.3, 0.2, a), Wp(3.9, 0.15, a), Wp(5.8, 0.16, a)], 0.06), O({ col: SYS.hot, v: 2.2, size: 0.0105, on: () => S.cut && E.e[i].run }));
    });
    /* Luft in den Einlauf und durch den geschwungenen Kanal */
    [[0.6, 0.5], [-0.6, 0.4], [0, -0.55], [0.1, 0.6], [0.65, -0.4], [-0.6, -0.5]].forEach(o => flow(rline([V(X(3.4), 1.92 + o[0] * 0.55, sd * (1.42 + o[1] * 0.5))].concat(span(5.6, 12.5, 14).map(d => { const c = ductC(d); return V(X(d), c[1] + o[0] * c[3], sd * (c[0] + o[1] * c[2] + c[4] * o[0])); })), 0.3), { col: SYS.air, v: 3.2, gap: 0.16, size: 0.010, part: EP[i].case, on: () => S.ovr === 'intake' && E.e[i].n1 > 8, rate: () => clamp(E.e[i].n1 / 90, 0.12, 1.1) }));
  }
})();
/* Düsenstellung, Glut und Nachbrennerstrahl; t für das Flackern */
function setEngines(E, t) {
  let lit = false;
  for (let i = 0; i < 2; i++) {
    const e = E.e[i], r = nozR(e.noz), ab = e.ab, th = Math.asin(clamp((NZ.hp - r) / 1.1, 0, 0.4)), tv = e.run ? E.tv * D2R : 0; NOZ[i].forEach(q => { q[0].rotation.z = q[1] * th - tv; }); PG[i].rotation.z = -tv; WALLS[i].visible = !S.cut;
    const fk = 0.9 + 0.1 * Math.sin(t * 47 + i * 2) * Math.sin(t * 31); GLOW[i].material.opacity = clamp((e.egt - 520) / 900, 0, 0.35) + 0.65 * ab * fk; BACKS[i].visible = !S.cut;
    PLUME[i].forEach((m, k) => { m.material.opacity = ab * fk * (skyNow && skyNow[0] === '1' ? 1 : 0.8); m.visible = ab > 0.02; m.scale.set((0.35 + 0.65 * ab) * (0.96 + 0.05 * fk), r / 0.33, 1); });
    FLAME[i * 2].material.opacity = e.run && S.cut ? 0.55 * fk : 0; FLAME[i * 2 + 1].material.opacity = S.cut ? 0.4 * ab * fk : 0; FLAME[i * 2].visible = e.run && S.cut; FLAME[i * 2 + 1].visible = ab > 0.02 && S.cut; if (ab > 0.02 || (S.cut && e.run)) lit = true;
  }
  return lit;
}
