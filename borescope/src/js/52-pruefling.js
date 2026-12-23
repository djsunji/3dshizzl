// Eine Verdichterschaufel auf dem Ständer (1 Einheit = 1 cm, 5.6 cm hoch): Kerbe, Delle, verbogene Spitze, Erosion, Riss. Spannung als Farbe, glätten, Riss wächst bis zum Bruch.
const BLH = 5.6, BLC = 3.4;
function makeBlade(parent) {
  const g = group(parent), U = { g }, body = group(g); let key = '', mat = bladeMat('comp', { size: [BLC, BLH], seed: 3, env: 1 }), low = null, up = group(g), mU = mat.userData.U;
  const cl = [new T.Plane(V(0, 1, 0), 1e3)], ca = [new T.Plane(V(0, -1, 0), 1e3)]; const mUp = bladeMat('comp', { size: [BLC, BLH], seed: 3, env: 1 }), uU = mUp.userData.U; mUp.clippingPlanes = cl; mat.clippingPlanes = ca;
  // Fuss: Plattform und Schwalbenschwanz in einem Stück Scheibe
  const RT = mStd('#9aa2ab', { metalness: 0.85, roughness: 0.38 }), DI = mStd('#6d7681', { metalness: 0.8, roughness: 0.42 });
  rbox(g, 3.3, 0.22, 2.5, RT, [0, -0.1, 0], null, 0.08, 0.04);
  const dove = new T.Shape([[-0.75, -0.2], [0.75, -0.2], [0.62, -0.62], [1.05, -1.25], [1.05, -1.55], [-1.05, -1.55], [-1.05, -1.25], [-0.62, -0.62]].map(p => new T.Vector2(...p))), dg = new T.ExtrudeGeometry(dove, { depth: 3.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 2 }); dg.translate(0, 0, -1.55); dg.rotateY(Math.PI / 2); const dm = new T.Mesh(dg, RT); shadow(dm); g.add(dm);
  const ds = new T.Shape([[-2.6, -0.34], [-0.8, -0.34], [-0.68, -0.64], [-1.12, -1.27], [-1.12, -1.62], [1.12, -1.62], [1.12, -1.27], [0.68, -0.64], [0.8, -0.34], [2.6, -0.34], [2.6, -2.5], [-2.6, -2.5]].map(p => new T.Vector2(...p))), d2 = new T.ExtrudeGeometry(ds, { depth: 2.7, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 2 }); d2.translate(0, 0, -1.35); d2.rotateY(Math.PI / 2); const d3 = new T.Mesh(d2, DI); shadow(d3); g.add(d3);
  // Massstab neben der Schaufel, in cm, und die drei Zonen
  const ZC = ['#dc3340', '#e8a013', '#1fa866']; U.zn = group(g); for (let i = 0; i < 3; i++) { const m = rbox(U.zn, 0.14, BLH / 3 - 0.06, 0.14, mStd(ZC[i], { roughness: 0.45, emissive: ZC[i], emissiveIntensity: 0.2 }), [-2.35, BLH * (i + 0.5) / 3, 0.0], null, 0.05, 0.03); } for (let i = 0; i <= 5; i++) rod(U.zn, [-2.35, i, 0], [-2.62, i, 0], 0.018, MATS.bolt, 8);
  const outer = new T.Mesh(new T.BufferGeometry(), mat), top = new T.Mesh(new T.BufferGeometry(), mUp); outer.castShadow = top.castShadow = outer.receiveShadow = true; body.add(outer); up.add(top);
  U.dm = V(); U.fall = 0; U.L = 0;
  U.build = () => {
    const d = S.d / 10, v = S.at / 100, k = d > 0 ? S.kd : 'none', K = [k, S.d, S.at, S.fix].join(); if (K === key) return; key = K; const dc = d / 10 / BLC, h = d / 10 / BLH; let D = {}, vs = fineV(v, 0.05, 4), kind = 0, q = [0, v, 0.05, 0.05];
    if (S.fix && k !== 'none') { const hw = Math.max(0.02, h * 5.5); D = DMG.blend(v, dc * 1.1, hw); vs = fineV(v, hw * 1.05, 40); kind = 7; q = [0, v, dc * 1.2 + 0.05, hw * 1.1]; }
    else if (k === 'nick') { const hw = Math.max(0.008, h * 0.75); D = DMG.nick(v, dc, hw); vs = fineV(v, hw * 1.1, 44); kind = 1; q = [dc * 0.5, v, dc + 0.025, hw * 1.4]; }
    else if (k === 'dent') { const hw = Math.max(0.02, h * 1.8); D = DMG.dent(v, dc, hw); vs = fineV(v, hw * 1.6, 40); kind = 1; q = [0, v, dc + 0.03, hw * 0.8]; }
    else if (k === 'curl') { D = DMG.curl(d / 45); vs = fineV(0.88, 0.12, 26); kind = 1; q = [0, 1, 0.22, 0.12]; }
    else if (k === 'erosion') { D = DMG.erosion(dc * 0.6); vs = fineV(0.6, 0.4, 90); kind = 9; }
    const geo = foil(Object.assign({ flat: BLH, s: 0, chord: BLC, stag: v => -0.42 - 0.3 * v, camber: v => -0.075 + 0.03 * v, thick: v => 0.095 - 0.045 * v, nu: 34, vs }, D)); outer.geometry.dispose(); outer.geometry = top.geometry = geo;
    for (const u of [mU, uU]) { u.uKind.value = kind; u.uQ.value.set(...q); }
  };
  const at = (x, v) => { const c = BLC, gg = -0.42 - 0.3 * v, m = -0.075 + 0.03 * v, X = (x - 0.5) * c, Y = 4 * m * x * (1 - x) * c; return V(X * Math.cos(gg) - Y * Math.sin(gg), v * BLH, -(X * Math.sin(gg) + Y * Math.cos(gg))); }; U.at = at;
  U.upd = dt => {
    U.build(); const d = S.d / 10, v = S.at / 100, fx = S.fix, tip = S.kd === 'curl' || S.kd === 'erosion', L = tip && S.kd !== 'crack' ? 0 : R.crack(S.N, d, v, S.kd, fx); U.L = L; const x0 = fx ? d / 10 / BLC : S.kd === 'crack' ? 0 : d / 10 / BLC, own = S.kd === 'crack' && !fx ? Math.max(L, d) : L; // mm
    for (const u of [mU, uU]) { u.uCrk.value = own > 0 ? own / 10 : 0; if (own > 0) u.uQ.value.x = u.uKind.value === 0 || u.uKind.value === 8 ? 0 : u.uQ.value.x; if (own > 0) u.uQ.value.x = x0 * 0.9; else if (u.uKind.value === 1 && S.kd === 'nick') u.uQ.value.x = x0 * 0.5; u.uStress.value = S.look === 'stress' ? 1 : 0; u.uPk.value = d > 0 ? R.kf(d, S.kd, fx) : 1; if (S.kd === 'curl' || S.kd === 'erosion') u.uPk.value = fx ? 1.4 : 1 + 0.1 * d; }
    const br = own >= 25; U.broken = br; ca[0].constant = br ? v * BLH + 0.0 : 1e3; cl[0].constant = -v * BLH; top.visible = br; U.fall = br ? Math.min(1.6, U.fall + dt) : 0; up.position.set(-U.fall * 0.9, U.fall * 1.1 - U.fall * U.fall * 0.35, U.fall * 0.3); up.rotation.set(0, 0, U.fall * 0.25); if (br) { cl[0].normal.set(Math.sin(U.fall * 0.25) * -1, Math.cos(U.fall * 0.25), 0); const p = V(0, v * BLH, 0).applyEuler(up.rotation).add(up.position); cl[0].constant = -cl[0].normal.dot(p); } U.zn.visible = true;
    U.dm.copy(tip && !fx ? S.kd === 'curl' ? at(0.02, 0.985).add(V(Math.sin(0.71), 0, Math.cos(0.71)).multiplyScalar(d / 10 * 2.0)) : at(0.04, 0.62) : at(Math.min(0.5, x0), v));
  };
  return U;
}
