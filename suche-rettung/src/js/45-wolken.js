// Wolken und Signalrauch als echte Volumen (gemeinsam/volumenwolken.js, Raymarching; Regel: nie aus Kugeln). Vier Cumulusformen,
// mehrfach aufgestellt: im Suchgebiet rings um das Suchrechteck, an der Unfallstelle (in Metern) über Meer und Bergen.
const VOLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
themeHooks.push(d => { VOLU.uDark.value = d ? 1 : 0; });
const CLOUDS = [];
(function () {
  const R = rnd(77), forms = [];
  for (let f = 0; f < 4; f++) {
    const s = 0.9 + 0.35 * f, L = [], n = 22 + f * 4;
    for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(R()) * 1.15, r = s * (0.62 - 0.26 * u) * (0.85 + 0.3 * R()); L.push([Math.cos(a) * d * 1.25, r * 0.45 + s * 0.62 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.85, r * 1.15, clamp(0.15 + 0.8 * Math.pow(u, 0.7) + 0.15 * (R() - 0.5), 0.05, 1), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: coarse ? 44 : 84, res: 64, density: 5.5, noise: 0.72 }); if (!v) return; v.mesh.raycast = () => {}; forms.push(v);
  }
  const put = (G, x, y, z, k, f) => { const m = forms[f % 4].mesh.clone(); m.onBeforeRender = () => {}; m.material.side = T.FrontSide; m.position.set(x, y, z); m.scale.setScalar(k); m.rotation.y = 0; m.renderOrder = 4; G.add(m); CLOUDS.push(m); };
  for (const [x, z, k, f] of [[-60, -22, 1.6, 1], [-54, 24, 1.4, 2], [-30, -38, 1.5, 3], [-12, -44, 1.3, 0], [8, -40, 1.7, 2], [27, -47, 1.4, 1], [44, -33, 1.5, 3], [68, -26, 1.6, 0], [74, 8, 1.5, 2], [-76, 4, 1.8, 3], [86, -44, 2, 1]]) put(AREAG, x, 1.55, z, k, f);
  for (const [x, z, k, f] of [[-3900, -7600, 620, 1], [900, -9800, 760, 3], [5200, -6800, 640, 2], [-6800, -2600, 600, 0], [4300, 4600, 700, 1], [-1900, 6200, 720, 3], [900, 8200, 700, 2]]) put(SITEG, x, 2300, z, k, f);
})();
/* ---------- Oranger Signalrauch: eine Fahne, die sich mit dem Wind neigt ---------- */
const SMK = (() => {
  const U = { uOp: { value: 0.9 }, uTint: { value: new T.Color('#ff7d2a') }, uT: { value: 0 }, uDark: VOLU.uDark, uSun: VOLU.uSun }, L = [], R = rnd(23);
  for (let i = 0; i < 26; i++) { const u = i / 25, r = 0.5 + u * 3.6; L.push([u * u * 15 + (R() - 0.5) * r * 0.7, 0.4 + u * 15, (R() - 0.5) * r * 0.9, r, r * 0.95, r, 0.55 + 0.3 * R(), 0]); }
  const w = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: coarse ? 44 : 72, res: 64, density: 0.55, noise: 0.2 }); if (!w) return { tick() {}, m: null };
  w.mesh.position.set(-31, 0, -20); w.mesh.raycast = () => {}; w.mesh.renderOrder = 5; SITEG.add(w.mesh);
  mesh(new T.CylinderGeometry(0.09, 0.09, 0.3, 10), mStd('#ff5a12'), SITEG, [-31, 0.15, -20]);
  return { m: w.mesh, tick(dt) { w.mesh.visible = S.smoke; U.uT.value += dt * 420 * 0.24; U.uOp.value = S.night ? 0.35 : 0.9; } };
})();
