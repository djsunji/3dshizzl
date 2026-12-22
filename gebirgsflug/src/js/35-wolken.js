// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln). «cu»: Quellwolken über den
// Gipfeln; «shut»: Stau am Pass, die Wolken liegen auf dem Übergang, die Täler sind offen. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 0.85 + R() * 0.5, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.7 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const stForm = () => { const L = []; for (let k = 0; k < 18; k++) { const a = R() * TAU, d = 1.7 * Math.sqrt(R()), r = 0.5 + R() * 0.45; L.push([Math.cos(a) * d * 1.3, 0.22 + R() * 0.14, Math.sin(a) * d, r, 0.2 + R() * 0.12, r * 0.85, 0.35 + R() * 0.5, 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  const sets = [{ k: 'cu', F: [0, 1, 2, 3].map(cuForm), dens: 17, y: 3.45, spots: [[-7, -4, 1.2], [-10, 3, 1.5], [9.5, -9, 1.2], [12, -2, 1.4], [6.5, 9.5, 1.2], [-3, 11, 1.4], [-12, -11, 1.5], [14, 6, 1.3], [-6, -13, 1.2], [20, -15, 1.7], [-20, 8, 1.8], [1, 18, 1.6], [24, 10, 1.8], [-24, -14, 1.7], [4, -22, 1.6]] },
    { k: 'shut', F: [0, 1, 2].map(stForm), dens: 26, y: 2.12, spots: [[-0.5, 1.3, 1], [2.4, 1.4, 1], [-3.4, 1.7, 1.1], [5.6, 0.6, 1.1], [0.9, 2.9, 1], [-2.2, 3.4, 1.1], [4.4, 2.8, 1], [-6.6, 2.2, 1.3], [8.8, 0.6, 1.3], [7.4, 2.9, 1.1], [-5.2, 4.2, 1.1], [11.8, 2, 1.3], [-9.6, 4, 1.4]] }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 72, res: 48, density: st.dens }); if (!v) break; hell(v.material); v.mesh.renderOrder = 9; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = () => {}; m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: 9 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  const col = d => { U.uDark.value = d ? 1 : 0; for (const st of sets) if (st.W) { st.W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); st.W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); } };
  themeHooks.push(col); let n = 0;
  return { step() { const y = camera.position.y; for (const st of sets) st.G.visible = S.cloud === st.k; U.uOp.value = S.cloud === 'cu' ? 0.95 * clamp(1.6 - y / 7, 0.12, 1) : 0.95; if (++n % 8 === 0) for (const st of sets) if (st.W && st.G.visible) { st.W.uniforms.uOp.value = U.uOp.value; st.W.sort(camera); } } };
})();
