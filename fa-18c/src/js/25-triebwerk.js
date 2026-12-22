/* F/A-18C, Teil 25: zwei General Electric F404-GE-402. Von vorn: dreistufiger Fan, siebenstufiger Hochdruckverdichter, Ringbrennkammer, je eine Hoch- und Niederdruckturbine,
   Mischer, Nachbrenner mit Einspritzung und Flammhaltern, verstellbare Düse. Länge 3,91 m, Durchmesser 0,89 m, Nebenstromverhältnis 0,34. Schaufelzahlen und Innenformen angenähert.
   Gezeichnet entlang x, Ursprung vorn in der Wellenmitte, x nach hinten. */
const EP = ['l', 'r'].map((k, i) => ({ case: part('engine-' + (i + 1), 'engine'), n: i + 1 }));
const P_FAN = part('fan', 'engine'), P_HPC = part('hp-compressor', 'engine'), P_COMB = part('combustor', 'engine'), P_HPT = part('hp-turbine', 'engine'), P_LPT = part('lp-turbine', 'engine'), P_ABU = part('afterburner', 'engine'), P_NOZ = part('nozzles', 'engine'), P_EACC = part('engine-accessories', 'engine');
const RENG = [], N1G = [[], []], N2G = [[], []], FLAME = [], NOZ = [[], []], PLUME = [[], []], GLOW = [];
const BACKS = [];
const NOZX = 3.27, NOZL = 0.86;                                                          // Beginn und Länge der Düse ab Triebwerksvorderkante
/* Innenradius am Düsenende über der Öffnung in Prozent */
const nozR = p => lerp(0.225, 0.385, clamp(p, 0, 100) / 100);
(function () {
  const pt = (P, i) => { const g = new T.Group(); g.position.set(EX0, ENG.y, (i ? 1 : -1) * ENG.z); g.rotation.y = PI; P.g.add(g); return g; }, rv = (pr, seg) => revolve(pr, { axis: 'x', seg: seg || 44 });
  const blades = (r0, r1, x, n, ch, tw, mat, th) => { const g = new T.Group(), geo = new T.BoxGeometry(ch, r1 - r0, th || 0.005, 2, 3, 1), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const f = p.getY(k) / (r1 - r0) + 0.5, a = tw * (0.35 + 0.65 * f), X0 = p.getX(k), Z0 = p.getZ(k) + 0.12 * ch * (1 - Math.pow(X0 / ch * 2, 2)); p.setXYZ(k, X0 * Math.cos(a) + Z0 * Math.sin(a), p.getY(k) + (r0 + r1) / 2, -X0 * Math.sin(a) + Z0 * Math.cos(a)); } geo.computeVertexNormals(); const im = new T.InstancedMesh(geo, mat, n), m = new T.Matrix4(); for (let k = 0; k < n; k++) im.setMatrixAt(k, m.makeRotationX(k / n * TAU)); g.add(im); g.position.x = x; return g; };
  const spin = (P, i, arr) => { const g = pt(P, i), s = new T.Group(); g.add(s); arr[i].push(s); return s; };
  for (let i = 0; i < 2; i++) {
    const all = [EP[i].case, P_FAN, P_HPC, P_COMB, P_HPT, P_LPT, P_ABU, P_EACC], own = all.map(P => [P.g, P.g.children.length]), sd = i ? 1 : -1;
    const cs = pt(EP[i].case, i), C = (P, g, pr, mat) => { const m = new T.Mesh(rv(pr, 56), cutMat(mat, i)); g.add(m); withCap(m, i); return m; };
    /* Aussengehäuse und Innengehäuse des Kerns, dazwischen der Nebenstrom */
    C(0, cs, [[0.355, 0], [0.385, 0], [0.385, 0.03], [0.372, 0.05], [0.366, 0.62], [0.385, 0.66], [0.385, 0.70], [0.372, 0.72], [0.372, 1.5], [0.40, 1.62], [0.40, 1.68], [0.392, 1.7], [0.398, 2.05], [0.425, 2.10], [0.425, 2.15], [0.41, 2.17], [0.42, 3.22], [0.435, 3.24], [0.435, 3.3], [0.405, 3.3], [0.405, 2.12], [0.382, 2.05], [0.378, 1.66], [0.358, 1.5], [0.355, 0.6]], MAT.titan);
    C(0, cs, [[0.262, 0.72], [0.270, 0.72], [0.248, 1.25], [0.262, 1.32], [0.292, 1.42], [0.292, 1.72], [0.300, 1.98], [0.294, 1.98], [0.284, 1.74], [0.284, 1.43], [0.255, 1.33], [0.240, 1.25]], MAT.kase);
    /* Fan: Haube mit Leitschaufeln, drei Stufen */
    const fs = pt(P_FAN, i); fs.add(blades(0.10, 0.352, 0.03, 17, 0.09, 0.0, cutMat(MAT.cold, i), 0.012)); fs.add(new T.Mesh(rv([[0, -0.20], [0.045, -0.165], [0.085, -0.09], [0.105, 0], [0.105, 0.05], [0, 0.05]]), MAT.alu));
    let s = spin(P_FAN, i, N1G); s.add(new T.Mesh(rv([[0, 0.06], [0.125, 0.07], [0.165, 0.30], [0.195, 0.58], [0.05, 0.6], [0.05, 0.64], [0, 0.64]]), MAT.alu)); [[0.13, 0.13, 0.35, 26, 0.10], [0.32, 0.165, 0.347, 34, 0.085], [0.50, 0.188, 0.343, 40, 0.07]].forEach(q => { s.add(blades(q[1], q[2], q[0], q[3], q[4], 0.85, MAT.cold)); fs.add(blades(q[1] + 0.02, q[2] + 0.004, q[0] + 0.095, q[3] + 7, 0.05, -0.4, cutMat(MAT.alu, i), 0.004)); });
    /* Hochdruckverdichter: sieben Stufen, die Schaufeln werden nach hinten kürzer */
    s = spin(P_HPC, i, N2G); s.add(new T.Mesh(rv([[0.062, 0.76], [0.155, 0.77], [0.19, 0.95], [0.212, 1.12], [0.219, 1.27], [0.062, 1.28]]), MAT.steel)); const hs = pt(P_HPC, i);
    for (let k = 0; k < 7; k++) { const x = 0.80 + k * 0.066, r0 = lerp(0.160, 0.217, Math.pow(k / 6, 0.65)), r1 = lerp(0.256, 0.240, k / 6); s.add(blades(r0, r1, x, 30 + k * 7, 0.036 - k * 0.002, 0.8, k < 3 ? MAT.cold : MAT.steel, 0.003)); hs.add(blades(r0 + 0.004, r1 + 0.004, x + 0.034, 36 + k * 7, 0.022, -0.6, cutMat(MAT.alu, i), 0.003)); }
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
    /* Düse: 12 Klappen aussen, 12 innen, dazwischen Dichtsegmente. Sie schwenken um den hinteren Rand des Gehäuses */
    const nz = pt(P_NOZ, i), n = 12, seg = (r0, r1, L, hw, mat, th, bulge) => { const g = new T.Mesh(surf((u, v) => { const r = lerp(r0, r1, u) + bulge * Math.sin(PI * u), a = lerp(-hw, hw, v) * (1 - 0.06 * u); return V(u * L, r * Math.cos(a) - r0, r * Math.sin(a)); }, 10, 6, { out: V(0, 1, 0) }), mat); g.userData.keep = true; return g; };
    for (let j = 0; j < n; j++) [0, 1, 2, 3].forEach(kind => {
      const a = (j + (kind % 2 ? 0.5 : 0)) / n * TAU, outer = kind < 2, r0 = outer ? (kind ? 0.424 : 0.430) : (kind === 3 ? 0.372 : 0.378), w = new T.Group(), p = new T.Group(); w.rotation.x = a; w.position.x = NOZX - (outer ? 0 : 0.05); p.position.y = r0; w.add(p); nz.add(w); const hw = PI / n * (kind % 2 ? 0.55 : 0.86);
      p.add(seg(r0, r0, NOZL, hw, outer ? (kind ? MAT.nozS : MAT.nozO) : MAT.nozI, 0, outer ? 0.012 : -0.035)); NOZ[i].push([p, r0, outer ? 0.008 : 0]);
    });
    nz.add(mesh(new T.TorusGeometry(0.431, 0.012, 10, 64).rotateY(PI / 2), MAT.nozS, NOZX - 0.005, 0, 0));
    /* Glut und Strahl des Nachbrenners */
    const gd = new T.Mesh(new T.CircleGeometry(0.33, 40).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0xffb060), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); gd.position.x = 3.1; gd.userData.keep = true; gd.raycast = function () {}; nz.add(gd); GLOW.push(gd); const bk = new T.Mesh(new T.CircleGeometry(0.375, 40).rotateY(PI / 2), MAT.soot); bk.position.x = 2.6; bk.userData.keep = true; bk.raycast = function () {}; nz.add(bk); (nz.userData.bk = bk); BACKS.push(bk);
    const pl = (r0, L, r1, col, op, d) => { const R = 26, q = new T.PlaneGeometry(1, 1, 1, 1), geo = surf((u, v) => { const a = v * TAU, r = (r0 + (r1 - r0) * Math.pow(u, 0.8)) * (1 + d * Math.sin(u * 5 * TAU) * (1 - u)); return V(u * L, r * Math.cos(a), r * Math.sin(a)); }, 60, 28, {}), m = geo.attributes.uv, c = new Float32Array(m.count * 4), k = lin(col); for (let j = 0; j < m.count; j++) { const u = m.getX(j); c[j * 4] = k.r; c[j * 4 + 1] = k.g; c[j * 4 + 2] = k.b; c[j * 4 + 3] = op * Math.pow(1 - u, 1.6) * (0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(u * 5 * TAU + 0.6)), 2)); } geo.setAttribute('color', new T.BufferAttribute(c, 4)); const e = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); e.position.x = NOZX + 0.55; e.userData.keep = true; e.raycast = function () {}; e.renderOrder = 5; nz.add(e); PLUME[i].push(e); };
    pl(0.33, 5.2, 0.16, 0xff8436, 0.42, 0.10); pl(0.24, 4.2, 0.06, 0xffc27a, 0.5, 0.22); pl(0.13, 3.0, 0.02, 0x9fb8ff, 0.6, 0.35);
    if (i) own.forEach(q => RENG.push(...q[0].children.slice(q[1])));
    /* Strömung: kalt bis zur Brennkammer, heiss danach; Nebenstrom aussen herum */
    const Wp = (x, r, a) => V(EX0 - x, ENG.y + r * Math.cos(a), sd * ENG.z - sd * r * Math.sin(a)), DU = [[0.05, 1.70, 0.88], [1.0, 1.70, 0.8], [2.0, 1.78, 0.66], [2.9, 1.87, 0.52]].map(q => [8.8 + q[0], q[1], q[2]]);
    [0.12, PI - 0.12, 1.1, PI - 1.1].forEach((a, k) => { const run = () => S.cut && E.e[i].n1 > 8, rt = () => clamp(E.e[i].n1 / 90, 0.12, 1.1), dy = Math.cos(a), O = o => Object.assign({ part: EP[i].case, v: 1.5, gap: 0.09, size: 0.0085, on: run, rate: rt }, o);
      flow(rline([Wp(-0.1, 0.26, a), Wp(0.12, 0.25, a), Wp(0.65, 0.28, a), Wp(0.76, 0.215, a), Wp(1.26, 0.229, a), Wp(1.36, 0.218, a)], 0.05), O({ col: SYS.air }));
      flow(rline([Wp(-0.1, 0.33, a), Wp(0.12, 0.325, a), Wp(0.65, 0.325, a), Wp(0.8, 0.318, a), Wp(1.6, 0.325, a), Wp(2.05, 0.345, a), Wp(2.3, 0.33, a), Wp(3.25, 0.34, a), Wp(4.0, 0.29, a)], 0.06), O({ col: SYS.air }));
      flow(rline([Wp(1.42, 0.22, a), Wp(1.6, 0.226, a), Wp(1.85, 0.235, a), Wp(2.1, 0.23, a), Wp(2.5, 0.2, a), Wp(3.3, 0.22, a), Wp(4.1, 0.2, a), Wp(5.6, 0.22, a)], 0.06), O({ col: SYS.hot, v: 2.2, size: 0.0105, on: () => S.cut && E.e[i].run }));
    });
    [[0.22, 0.13], [-0.2, 0.1], [0, -0.12], [0.02, 0.14]].forEach(o => flow(rline([V(X(7.2), DU[0][1] + o[0] * 1.6, sd * (DU[0][2] + o[1] * 1.8))].concat(DU.map(q => V(X(q[0]), q[1] + o[0], sd * (q[2] + o[1])))), 0.3), { col: SYS.air, v: 2.6, gap: 0.16, size: 0.013, part: EP[i].case, on: () => (S.ovr === 'intake' || (S.skin < 0.5 && !S.cut)) && E.e[i].n1 > 8, rate: () => clamp(E.e[i].n1 / 90, 0.12, 1.1) }));
  }
})();
/* Düsenstellung, Glut und Nachbrennerstrahl; t für das Flackern */
function setEngines(E, t) {
  let lit = false;
  for (let i = 0; i < 2; i++) {
    const e = E.e[i], r = nozR(e.noz), ab = e.ab; NOZ[i].forEach(q => { q[0].rotation.z = -Math.asin(clamp((q[1] - r - q[2]) / NOZL, -0.2, 0.5)); });
    const fk = 0.9 + 0.1 * Math.sin(t * 47 + i * 2) * Math.sin(t * 31); GLOW[i].material.opacity = clamp((e.egt - 520) / 900, 0, 0.35) + 0.65 * ab * fk; BACKS[i].visible = !S.cut;
    PLUME[i].forEach((m, k) => { m.material.opacity = ab * fk * (skyNow && skyNow[0] === '1' ? 1 : 0.8); m.visible = ab > 0.02; m.scale.set((0.35 + 0.65 * ab) * (0.96 + 0.05 * fk), r / 0.34, r / 0.34); });
    FLAME[i * 2].material.opacity = e.run && S.cut ? 0.55 * fk : 0; FLAME[i * 2 + 1].material.opacity = S.cut ? 0.4 * ab * fk : 0; FLAME[i * 2].visible = e.run && S.cut; FLAME[i * 2 + 1].visible = ab > 0.02 && S.cut; if (ab > 0.02 || (S.cut && e.run)) lit = true;
  }
  return lit;
}
