// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln). Quellwolken eines
// Sommertags, Untergrenze rund 7,700 ft, neben den Kreisen. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 0.85 + R() * 0.5, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.7 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // Jede Kopie prüft selbst, ob die Kamera in ihrem Kasten steckt: dann die Rückseiten zeichnen, sonst fehlt die Wolke von innen
  const inv = new T.Matrix4(), cp = V(0, 0, 0), innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const sets = [{ k: 'cu', F: [0, 1, 2, 3].map(cuForm), dens: 17, y: 2.35, spots: [[-9, 1, 1.1], [-12, 9, 1.4], [6.5, 7.5, 1.1], [9.5, 0, 1.3], [-1, 12, 1.3], [4, 15, 1.4], [-15, -3, 1.5], [12, 10, 1.4], [-7, 17, 1.5], [17, -8, 1.6], [-18, 14, 1.7], [15, 18, 1.8], [-2, -16, 1.5], [9, -15, 1.6], [24, 3, 1.8], [-22, -12, 1.7]] }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 72, res: 48, density: st.dens }); if (!v) break; hell(v.material); v.mesh.renderOrder = 9; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = innen(m); m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: 9 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  const col = d => { U.uDark.value = d ? 1 : 0; for (const st of sets) if (st.W) { st.W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); st.W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); } };
  themeHooks.push(col); let n = 0;
  return { step() { const y = camera.position.y, on = !near(S.view) && !inCab(S.view) ? y < 2.2 : F[0].ft < 9000;   // Übersicht von weit oben: keine Wolke zwischen Kamera und Kreisen
    for (const st of sets) { st.G.visible = on; if (!st.W && on) for (const m of st.G.children) m.visible = Math.hypot(m.position.x - camera.position.x, m.position.z - camera.position.z) > 3.5; }
    if (++n % 8 === 0) for (const st of sets) if (st.W && on) { st.W.uniforms.uOp.value = U.uOp.value; st.W.sort(camera); } } };
})();
