// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln): Quellwolken über den Bergen
// (aus circling/). Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rnd(91), BASE_Y = 3.1, coarse = matchMedia('(pointer: coarse)').matches;
  const VOLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 1.1 + R() * 0.7, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.8 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  // Unterseiten heller und Ränder weicher als in der gemeinsamen Vorlage: Schönwetterwolken
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  const sets = [{ F: [0, 1, 2, 3].map(cuForm), U: VOLU, dens: 16, spots: [[-15, -7, 1.4], [-19, 4, 1.5], [-12, 14, 1.4], [-3, 12, 1.2], [6, 15, 1.5], [16, 13, 1.3], [26, 15, 1.5], [-24, -17, 1.5], [22, -20, 1.0], [-9, -24, 1.1]], y: BASE_Y }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: st.U, steps: coarse ? 44 : 80, res: 48, density: st.dens }); if (!v) break; hell(v.material); v.mesh.renderOrder = 1; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = () => {}; m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: 1 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  const col = d => { VOLU.uDark.value = d ? 1 : 0; for (const st of sets) if (st.W) { st.W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); st.W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); st.W.uniforms.uFog.value.set(TH.fog); st.W.uniforms.uFogD.value = 1 / 160; } };
  themeHooks.push(col); col(false);
  let n = 0;
  function step() {
    sets[0].G.visible = S.clouds && S.view !== 'top'; VOLU.uOp.value = 0.95 * clamp(1.5 - camera.position.y / 30, 0.3, 1);
    if (++n % 8 === 0) for (const st of sets) if (st.W && st.G.visible) { st.W.uniforms.uOp.value = st.U.uOp.value; st.W.sort(camera); }
  }
  return { step };
})();
