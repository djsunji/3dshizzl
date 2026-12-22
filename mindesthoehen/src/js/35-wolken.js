// Wolken über den Alpen als Volumenwolken (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln). Sie verdecken die Gipfel: genau dann
// zählen die Mindesthöhen. Ohne WebGL2 bleiben sie weg.
const WOLK = (() => {
  const R = rng(733), U = { uOp: { value: 0.96 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, G = group(scene); let built = false;
  const form = () => { const L = []; const ax = 1.1 + R() * 0.9; for (let k = 0; k < 26; k++) { const a = R() * TAU, u = Math.sqrt(R()), d = 13 * u, r = 3.2 + R() * 3.4 * (1.2 - u), h = (1 - 0.65 * u) * (0.6 + 0.7 * R()); L.push([Math.cos(a) * d * ax, 1.6 + h * 1.9, Math.sin(a) * d, r * 1.35, 1.3 + h * 1.6, r, 0.35 + 0.6 * h, 0]); } return L; };
  function build() {
    built = true; const F = [0, 1, 2, 3, 4].map(form).map(L => makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 36 : 60, res: 48, density: 0.9, noise: 0.075 })); if (F.some(f => !f)) return;
    F.forEach(v => { v.mesh.renderOrder = 9; }); let n = 0;
    for (let t = -3; t <= 3; t += 0.75) for (let w = -1; w <= 1; w++) { const m = F[(n++ * 2 + (w > 0 ? 1 : 0)) % 5].mesh.clone(), a = 0.42, x = t * 38 + (R() - 0.5) * 24, y = w * 25 + (R() - 0.5) * 20; m.onBeforeRender = () => {}; m.position.x += x * Math.cos(a) + y * Math.sin(a) + 14; m.position.z += -x * Math.sin(a) + y * Math.cos(a) - 6; m.position.y += Y(8200) + (R() - 0.5) * 2; const s = 0.8 + R() * 0.75; m.scale.x *= s; m.scale.z *= s; G.add(m); }
  }
  return { step() { G.visible = S.cloud; U.uOp.value = S.view === 'chase' ? 0.6 : 0.96; if (S.cloud && !built) build(); } };
})();
