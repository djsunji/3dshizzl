// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln). Bei gutem Wetter Quellwolken
// über den Bergen (Basis um 9,500 ft), bei tiefen Wolken eine aufgebrochene Stratocumulus-Schicht über den Endanflügen
// (Untergrenze S.ceil), übernommen aus parallelpisten/. Ist die Kamera über der Schicht, wird sie fast durchsichtig. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rnd(91), BASE = 2.9, coarse = matchMedia('(pointer: coarse)').matches;
  const VOLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, LOWU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 1.1 + R() * 0.7, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.8 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const scForm = () => { const L = []; for (let k = 0; k < 16; k++) { const a = R() * TAU, d = 1.7 * Math.sqrt(R()), r = 0.5 + R() * 0.45; L.push([Math.cos(a) * d * 1.3, 0.13 + R() * 0.05, Math.sin(a) * d, r, 0.11 + R() * 0.07, r * 0.85, 0.3 + R() * 0.5, 0]); } return L; };
  // Unterseiten heller und Ränder weicher als in der gemeinsamen Vorlage: Schönwetterwolken
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // Tiefe Schicht: deutlichere Schatten und Ballen, sonst ist die Wolke von nahem nur eine weisse Fläche
  const tief = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.68, 0.76, 0.88)').replace('vec3(1.0, 1.0, 0.98)', 'vec3(1.0, 0.985, 0.95)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.60 + 0.30 * sun + 0.14 * ms) * mix(1.06, 0.86, smoothstep(0.15, 0.95, dr.x))').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 1.1'); };
  // Jede Kopie prüft selbst, ob die Kamera in ihrem Kasten steckt: dann die Rückseiten zeichnen, sonst fehlt die Wolke von innen
  const inv = new T.Matrix4(), cp = new T.Vector3();
  const innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const sets = [{ F: [0, 1, 2, 3].map(cuForm), U: VOLU, dens: 16, look: hell, spots: [[-15, -7, 1.4], [-19, 4, 1.5], [-12, 14, 1.4], [-3, 12, 1.2], [6, 15, 1.5], [16, 13, 1.3], [26, 15, 1.5], [-24, -17, 1.5], [22, -20, 1.0], [-9, -24, 1.1]], y: BASE },
    { F: [0, 1, 2].map(scForm), U: LOWU, dens: 26, look: tief, spots: [[-8, -7, 1.4], [-2, -6, 1.5], [4, -5.5, 1.5], [10, -4, 1.5], [15.5, -2.5, 1.5], [21, -3, 1.5], [27, -1, 1.5], [7, 1.5, 1.4], [13, 1.8, 1.4], [18.5, 1.2, 1.4], [24, 2.6, 1.5], [2, 3.6, 1.3], [-5, 4.4, 1.3], [6.5, -1.8, 1.2], [12, -8, 1.6], [20, -7.5, 1.6], [30, -5, 1.5], [9.5, -0.4, 1.4], [13, -1, 1.5], [16.5, 0, 1.5], [20, -0.8, 1.5], [23.5, 0, 1.5]], y: 0 }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: st.U, steps: coarse ? 44 : 80, res: 48, density: st.dens }); if (!v) break; st.look(v.material); v.mesh.renderOrder = 2.6; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = innen(m); m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: 2.6 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  const col = d => { VOLU.uDark.value = LOWU.uDark.value = d ? 1 : 0; for (const st of sets) if (st.W) { st.W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); st.W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); st.W.uniforms.uFog.value.set(TH.fog); st.W.uniforms.uFogD.value = 1 / 160; } };
  themeHooks.push(col); col(false);
  let n = 0;
  function step() {
    const [cu, lo] = sets, yB = Y(THR_FT + S.ceil), above = camera.position.y > yB + 0.05;
    cu.G.visible = S.clouds && !S.low && S.view !== 'side' && !(S.view === 'over' && S.scn === 'low'); lo.G.visible = S.clouds && S.low; lo.G.position.y = yB;
    VOLU.uOp.value = 0.95 * clamp(1.5 - camera.position.y / 30, 0.45, 1); LOWU.uOp.value = above && !inCab(S.view) && S.view !== 'chase' ? 0.12 : 0.96;
    if (++n % 8 === 0) for (const st of sets) if (st.W && st.G.visible) { st.W.uniforms.uOp.value = st.U.uOp.value; st.W.sort(camera); }
  }
  return { step };
})();
