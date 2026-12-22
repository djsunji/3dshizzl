// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln): Quellwolken über den Gipfeln und
// ein Gewitterturm im Norden, dessen Amboss sich an der Tropopause ausbreitet. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 0.85 + R() * 0.5, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.7 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const cbForm = () => {
    const L = []; for (let k = 0; k < 46; k++) { const u = k / 45, y = 3.6 + u * 6.6, a = R() * TAU, w = 2.5 - 0.9 * u, d = w * Math.sqrt(R()), r = 1.15 + R() * 0.55; L.push([Math.cos(a) * d, y, Math.sin(a) * d * 0.9, r, r * 0.95, r, clamp(0.3 + 0.6 * u - 0.1 * d / w, 0.05, 1), 0]); }
    for (let k = 0; k < 40; k++) { const a = R() * TAU, d = Math.sqrt(R()), x = Math.cos(a) * d * 5.2 + 2.2; L.push([x, 10.5 + 0.12 * R(), Math.sin(a) * d * 3.3, 1.5 + R() * 0.7, 0.42 + 0.12 * R(), 1.3 + R() * 0.5, 0.8 + 0.2 * R(), 0]); } return L;
  };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  const sets = [{ F: [0, 1, 2, 3].map(cuForm), dens: 17, y: 3.75, spots: [[-8, -6, 1.2], [-12, 2, 1.5], [11.5, -5, 1.2], [13, 3, 1.4], [9, 10.5, 1.2], [1, 11, 1.4], [-14, -12, 1.5], [-4, -12, 1.3], [20, -14, 1.7], [-21, 9, 1.8], [7, 19, 1.6], [24, 10, 1.8], [-24, -14, 1.7]] },
    { cb: 1, F: [cbForm()], dens: 5, y: 0, spots: [[30, -34, 1]] }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 72, res: st.cb ? 72 : 48, density: st.dens }); if (!v) break; hell(v.material); v.mesh.renderOrder = -1; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = () => {}; m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: -1 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  let n = 0;
  return { sets, step() { sets[1].G.visible = S.place === 'col' && S.view !== 'box'; sets[0].G.visible = !(S.place === 'col' && S.view === 'low'); if (++n % 8 === 0) for (const st of sets) if (st.W && st.G.visible) st.W.sort(camera); } };
})();
