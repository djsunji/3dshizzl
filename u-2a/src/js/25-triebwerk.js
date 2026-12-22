/* U-2A, Teil 25: Pratt & Whitney J57-P-37A, ein Zweiwellen-Strahltriebwerk ohne Nebenstrom und ohne Nachbrenner. Von vorn: neunstufiger Niederdruckverdichter, siebenstufiger Hochdruckverdichter,
   acht Rohrbrennkammern im gemeinsamen Ringgehäuse, eine Hochdruck- und zwei Niederdruckturbinenstufen, dahinter das lange Strahlrohr bis ans Heck. Schaufelzahlen und Innenformen angenähert.
   Gezeichnet entlang x, Ursprung vorn in der Wellenmitte (EX0, ENG.y), x nach hinten. Aufgeschnitten fällt die linke Hälfte der Gehäuse weg. */
const P_ENG = part('engine', 'engine'), P_LPC = part('lp-compressor', 'engine'), P_HPC = part('hp-compressor', 'engine'), P_COMB = part('combustor', 'engine'), P_HPT = part('hp-turbine', 'engine'), P_LPT = part('lp-turbine', 'engine'), P_PIPE = part('tailpipe', 'engine'), P_EACC = part('engine-accessories', 'engine');
const N1G = [], N2G = [], FLAME = []; let GLOW = null;
const TPL = PIPE_END - EX0D;                                                           // Länge vom Verdichtereintritt bis zur Öffnung am Heck
(function () {
  const pt = P => { const g = new T.Group(); g.position.set(EX0, ENG.y, 0); g.rotation.y = PI; P.g.add(g); return g; }, rv = (pr, seg) => revolve(pr, { axis: 'x', seg: seg || 48 });
  const blades = (r0, r1, x, n, ch, tw, mat, th) => { const g = new T.Group(), geo = new T.BoxGeometry(ch, r1 - r0, th || 0.005, 2, 3, 1), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const f = p.getY(k) / (r1 - r0) + 0.5, a = tw * (0.35 + 0.65 * f), X0 = p.getX(k), Z0 = p.getZ(k) + 0.12 * ch * (1 - Math.pow(X0 / ch * 2, 2)); p.setXYZ(k, X0 * Math.cos(a) + Z0 * Math.sin(a), p.getY(k) + (r0 + r1) / 2, -X0 * Math.sin(a) + Z0 * Math.cos(a)); } geo.computeVertexNormals(); const im = new T.InstancedMesh(geo, mat, n), m = new T.Matrix4(); for (let k = 0; k < n; k++) im.setMatrixAt(k, m.makeRotationX(k / n * TAU)); g.add(im); g.position.x = x; return g; };
  const spin = (P, arr) => { const g = pt(P), s = new T.Group(); g.add(s); arr.push(s); return s; };
  const C = (g, pr, mat) => { const m = new T.Mesh(rv(pr, 64), cutMat(mat)); g.add(m); withCap(m); return m; };
  /* Gehäuse: Eintritt, Verdichter mit Einschnürung, Brennkammer, Turbine */
  const cs = pt(P_ENG);
  C(cs, [[0.455, 0], [0.485, 0], [0.485, 0.04], [0.472, 0.06], [0.445, 0.55], [0.405, 1.08], [0.43, 1.12], [0.43, 1.17], [0.395, 1.2], [0.36, 1.45], [0.345, 1.95], [0.40, 2.05], [0.478, 2.16], [0.495, 2.2], [0.495, 2.24], [0.482, 2.26], [0.482, 2.94], [0.495, 2.96], [0.495, 3.0], [0.47, 3.04], [0.47, 3.46], [0.455, 3.5], [0.455, 3.44], [0.455, 3.02], [0.466, 2.94], [0.466, 2.24], [0.385, 2.07], [0.328, 1.95], [0.342, 1.45], [0.378, 1.19], [0.390, 1.08], [0.43, 0.55]], MAT.kase);
  [0.3, 0.55, 0.8].forEach(x => { const r = lerp(0.472, 0.405, (x - 0.06) / 1.02) + 0.004; C(cs, [[r - 0.01, x], [r + 0.018, x], [r + 0.018, x + 0.03], [r - 0.01, x + 0.03]], MAT.alu); });
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; if (Math.sin(a) < -0.1) continue; cs.add(rod(V(2.3, 0.49 * Math.cos(a), 0.49 * Math.sin(a)), V(2.9, 0.49 * Math.cos(a), 0.49 * Math.sin(a)), 0.012, MAT.steel, 8)); }
  /* Niederdruckverdichter: Eintrittsleitschaufeln, neun Stufen */
  const ls = pt(P_LPC); ls.add(blades(0.17, 0.452, 0.05, 23, 0.07, 0.15, cutMat(MAT.cold), 0.008)); ls.add(new T.Mesh(rv([[0, -0.2], [0.07, -0.16], [0.13, -0.08], [0.165, 0], [0.17, 0.08], [0, 0.08]]), MAT.alu));
  let s = spin(P_LPC, N1G); s.add(new T.Mesh(rv([[0.05, 0.09], [0.175, 0.09], [0.215, 0.4], [0.262, 1.02], [0.05, 1.04]]), MAT.alu));
  for (let k = 0; k < 9; k++) { const x = 0.14 + k * 0.104, r0 = lerp(0.18, 0.26, k / 8), r1 = lerp(0.447, 0.385, Math.pow(k / 8, 1.1)); s.add(blades(r0, r1, x, 29 + k * 4, 0.056 - k * 0.002, 0.85, MAT.cold, 0.005)); if (k < 8) ls.add(blades(r0 + 0.01, r1 + 0.004, x + 0.052, 34 + k * 4, 0.036, -0.5, cutMat(MAT.alu), 0.004)); }
  /* Hochdruckverdichter: sieben Stufen */
  s = spin(P_HPC, N2G); s.add(new T.Mesh(rv([[0.085, 1.2], [0.235, 1.21], [0.262, 1.5], [0.278, 1.9], [0.085, 1.92]]), MAT.steel)); const hs = pt(P_HPC); hs.add(blades(0.25, 0.375, 1.14, 11, 0.07, 0, cutMat(MAT.alu), 0.01));
  for (let k = 0; k < 7; k++) { const x = 1.25 + k * 0.096, r0 = lerp(0.238, 0.277, k / 6), r1 = lerp(0.355, 0.325, k / 6); s.add(blades(r0, r1, x, 46 + k * 6, 0.044 - k * 0.002, 0.8, k < 4 ? MAT.cold : MAT.steel, 0.004)); if (k < 6) hs.add(blades(r0 + 0.006, r1 + 0.003, x + 0.048, 52 + k * 6, 0.028, -0.6, cutMat(MAT.alu), 0.003)); }
  /* Rohrbrennkammern: acht Flammrohre im Ring; links aufgeschnitten sieht man in die Rohre hinein */
  const cb = pt(P_COMB), fm = c => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, clippingPlanes: [cutL] });
  C(cb, [[0.18, 2.0], [0.19, 2.0], [0.2, 2.9], [0.19, 2.9]], MAT.kase);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, g = new T.Group(); g.position.set(0, 0.33 * Math.cos(a), 0.33 * Math.sin(a)); cb.add(g); const can = new T.Mesh(rv([[0.03, 2.12], [0.08, 2.15], [0.112, 2.24], [0.115, 2.7], [0.1, 2.92], [0.094, 2.92], [0.108, 2.7], [0.105, 2.24], [0.075, 2.16], [0.03, 2.13]], 28), cutMat(MAT.hotD)); g.add(can);
    for (let j = 0; j < 4; j++) g.add(new T.Mesh(rv([[0.114, 2.3 + j * 0.11], [0.119, 2.3 + j * 0.11], [0.119, 2.32 + j * 0.11], [0.114, 2.32 + j * 0.11]], 28), cutMat(MAT.hot)));
    g.add(rod(V(2.06, 0, 0), V(2.15, 0, 0), 0.012, MAT.s_fuel, 10)); const f = new T.Mesh(rv([[0, 2.16], [0.06, 2.24], [0.085, 2.45], [0.07, 2.75], [0.03, 2.95], [0, 2.97]], 20), fm(0xff7a1a)); f.userData.keep = true; f.raycast = function () {}; f.renderOrder = 3; g.add(f); FLAME.push(f); }
  cb.add(mesh(new T.TorusGeometry(0.33, 0.01, 8, 56).rotateY(PI / 2), MAT.s_fuel, 2.06, 0, 0));
  /* Turbinen: vorn eine Stufe für den Hochdruckverdichter, dahinter zwei für den Niederdruckverdichter; Wellen ineinander */
  const ht = pt(P_HPT), lt = pt(P_LPT); ht.add(blades(0.255, 0.42, 3.0, 40, 0.05, 0.75, cutMat(MAT.hotD), 0.008)); s = spin(P_HPT, N2G); s.add(new T.Mesh(rv([[0.085, 1.92], [0.11, 1.92], [0.11, 2.95], [0.22, 3.03], [0.25, 3.04], [0.25, 3.1], [0.2, 3.11], [0.085, 3.12]]), MAT.turb)); s.add(blades(0.248, 0.425, 3.07, 84, 0.045, -0.85, MAT.turb, 0.006));
  s = spin(P_LPT, N1G); s.add(new T.Mesh(rv([[0, 0.08], [0.05, 0.08], [0.06, 1.04], [0.06, 3.16], [0.2, 3.18], [0.242, 3.19], [0.236, 3.38], [0.15, 3.4], [0, 3.41]]), MAT.turb2)); [[3.14, 3.21], [3.27, 3.34]].forEach((q, k) => { lt.add(blades(0.244, 0.43 + k * 0.01, q[0], 44, 0.046, 0.65, cutMat(MAT.hotD), 0.007)); s.add(blades(0.24, 0.434 + k * 0.01, q[1], 72 - k * 8, 0.044, -0.75, MAT.turb2, 0.006)); });
  /* Austrittskegel und langes Strahlrohr */
  const tp = pt(P_PIPE); tp.add(new T.Mesh(rv([[0, 3.43], [0.232, 3.43], [0.2, 3.65], [0.1, 3.95], [0, 4.08]]), MAT.hotD)); tp.add(blades(0.19, 0.45, 3.55, 6, 0.1, 0, cutMat(MAT.hotD), 0.012));
  const Re = 0.285; C(tp, [[0.455, 3.5], [0.468, 3.5], [0.445, 4.0], [0.385, 4.6], [0.35, 5.4], [0.32, TPL - 0.6], [Re + 0.012, TPL], [Re, TPL], [0.31, TPL - 0.6], [0.34, 5.4], [0.375, 4.6], [0.433, 4.0]], MAT.hot);
  [4.6, 5.4, 6.2, 7.0].filter(x => x < TPL - 0.5).forEach(x => { const r = lerp(0.39, 0.33, (x - 4.6) / 2.4); C(tp, [[r - 0.01, x], [r + 0.016, x], [r + 0.016, x + 0.025], [r - 0.01, x + 0.025]], MAT.titan); });
  const gd = new T.Mesh(new T.CircleGeometry(0.33, 40).rotateY(PI / 2), new T.MeshBasicMaterial({ color: lin(0xff9040), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); gd.position.x = 3.9; gd.userData.keep = true; gd.raycast = function () {}; tp.add(gd); GLOW = gd;
  const bk = new T.Mesh(new T.CircleGeometry(0.43, 40).rotateY(PI / 2), MAT.soot); bk.position.x = 3.6; bk.userData.keep = true; bk.raycast = function () {}; tp.add(bk); GLOW.userData.bk = bk;
  /* Geräte unten am Triebwerk: Getriebe, Generator, Hydraulikpumpe, Kraftstoffregler, Anlasser, Öltank */
  const ac = pt(P_EACC); ac.add(box(0.36, 0.12, 0.34, MAT.mag, 1.3, -0.47, 0)); ac.add(rod(V(1.16, -0.42, 0), V(1.14, -0.25, 0), 0.025, MAT.steel, 12)); ac.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.2, 24).rotateZ(PI / 2), MAT.alu, 1.02, -0.47, 0.0)); ac.add(box(0.28, 0.13, 0.17, MAT.kase, 1.66, -0.45, 0.1)); ac.add(mesh(new T.CylinderGeometry(0.09, 0.09, 0.4, 24).rotateZ(PI / 2), MAT.s_oil, 1.7, -0.42, -0.16));
  ac.add(new T.Mesh(sweep(rline([V(1.8, -0.45, 0.1), V(1.96, -0.44, 0.1), V(2.06, -0.36, 0.04)], 0.05), 0.013, 8), MAT.s_fuel));
  /* Strömung: Luft bis zur Brennkammer, heisses Gas danach */
  const Wp = (x, r, a) => V(EX0 - x, ENG.y + r * Math.cos(a), r * Math.sin(a));
  [0.0, PI, 0.5, PI - 0.5].forEach(a => { const O = o => Object.assign({ part: P_ENG, v: 1.5, gap: 0.09, size: 0.009, on: () => S.cut && E.e.n1 > 6, rate: () => clamp(E.e.n1 / 90, 0.12, 1.1) }, o);
    flow(rline([Wp(-0.4, 0.3, a), Wp(0.1, 0.32, a), Wp(1.05, 0.33, a), Wp(1.2, 0.31, a), Wp(1.95, 0.3, a), Wp(2.12, 0.36, a)], 0.06), O({ col: SYS.air })); flow(rline([Wp(2.2, 0.33, a), Wp(2.9, 0.335, a), Wp(3.4, 0.34, a), Wp(4.0, 0.25, a), Wp(5.4, 0.2, a), Wp(TPL + 1.4, 0.18, a)], 0.08), O({ col: SYS.hot, v: 2.2, size: 0.0115, on: () => S.cut && E.e.run })); });
})();
function setEngines(E, t) {
  const e = E.e, fk = 0.9 + 0.1 * Math.sin(t * 47) * Math.sin(t * 31), lit = e.run && S.cut; FLAME.forEach((f, i) => { f.visible = lit; f.material.opacity = lit ? 0.55 * (0.88 + 0.12 * Math.sin(t * 39 + i * 2)) : 0; });
  GLOW.material.opacity = e.run ? clamp((e.egt - 300) / 700, 0, 0.45) * fk : 0; GLOW.userData.bk.visible = !S.cut; return lit;
}
