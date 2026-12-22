// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln). Quellwolken eines
// Sommertags, Untergrenze rund 8,000 ft, neben dem Flugweg; «low»: tiefe Schicht über Bern. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 0.85 + R() * 0.5, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.7 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // tiefe Schichtwolke für die Lektion «Diversion»: eine zusammenhängende Bank über Bern, breit gerechnet und flach skaliert
  const stForm = () => { const L = []; for (let x = -4; x <= 4; x += 0.8) for (let z = -5.4; z <= 5.4; z += 0.8) { const a = Math.atan2(z, x), e = 1 + 0.14 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5 + 2.4) + 0.07 * Math.sin(a * 9); if (Math.hypot(x / 4, z / 5.4) > 0.92 * e) continue; const r = 0.85 + R() * 0.5; L.push([x + (R() - 0.5) * 0.6, 0.55 + R() * 0.35, z + (R() - 0.5) * 0.6, r, 0.42 + R() * 0.3, r, 0.4 + R() * 0.45, 0]); } return L; };
  const cuS = [], stS = [], g = rng(4711); for (let i = 0, n = 0; n < (COARSE ? 16 : 26) && i < 400; i++) { const s = -6 + g() * 72, q = (g() - 0.5) * 60; if (Math.abs(q) < 4.2 || cuS.some(c => dist(c.p, pt(s, q)) < 9)) continue; const p = pt(s, q); cuS.push(Object.assign([p.x, p.z, 1.2 + g() * 1.3], { p })); n++; }
  { const p = pt(44.5, 0); stS.push([p.x, p.z, 3, 0.34]); }
  const sets = [{ k: 'cu', F: [0, 1, 2, 3].map(cuForm), dens: 17, y: 2.45, spots: cuS }, { k: 'low', F: [stForm()], dens: 7, res: 96, y: 1.2, spots: stS }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 72, res: st.res || 48, density: st.dens }); if (!v) break; hell(v.material); v.mesh.renderOrder = 9; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = () => {}; m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; if (sp[3]) { m.scale.y *= sp[3]; m.rotation.y = -Math.atan2(UZ, UX); } st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: 9 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  const col = d => { U.uDark.value = d ? 1 : 0; for (const st of sets) if (st.W) { st.W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); st.W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); } };
  themeHooks.push(col); let n = 0;
  return { step() {
    const y = camera.position.y, far = y > 9; for (const st of sets) { st.G.visible = S.cloud === st.k && !(far && st.k === 'cu'); if (!st.W && st.G.visible && st.k === 'cu') for (const m of st.G.children) m.visible = Math.hypot(m.position.x - camera.position.x, m.position.z - camera.position.z) > 5; }   // keine Quellwolke vor der Kamera
    U.uOp.value = 0.95; if (++n % 8 === 0) for (const st of sets) if (st.W && st.G.visible) { st.W.uniforms.uOp.value = U.uOp.value; st.W.sort(camera); } } };
})();
