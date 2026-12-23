// Wolken über dem Mittelland und den Voralpen als Volumenwolken (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln).
// Ohne WebGL2 bleiben sie weg. Jede Kopie prüft selbst, ob die Kamera in ihrem Kasten steckt (wie in parallelpisten/).
const WOLK = (() => {
  const R = rng(733), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, G = group(scene); let built = false;
  const form = () => { const L = [], ax = 1.1 + R() * 0.9; for (let k = 0; k < 26; k++) { const a = R() * TAU, u = Math.sqrt(R()), d = 13 * u, r = 3.2 + R() * 3.4 * (1.2 - u), h = (1 - 0.65 * u) * (0.6 + 0.7 * R()); L.push([Math.cos(a) * d * ax, 1.6 + h * 1.9, Math.sin(a) * d, r * 1.35, 1.3 + h * 1.6, r, 0.35 + 0.6 * h, 0]); } return L; };
  const inv = new T.Matrix4(), cp = V(0, 0, 0);
  const innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  function build() {
    built = true; const F = [0, 1, 2, 3].map(form).map(L => makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 36 : 60, res: 48, density: 0.9, noise: 0.075 })); if (F.some(f => !f)) return;
    // [x, z, Höhe in ft, Grösse]: über dem Mittelland und den Voralpen, neben den Flugwegen
    [[-92, -8, 5200, 0.9], [-70, 6, 6500, 1.1], [-112, -72, 5200, 0.8], [-58, -96, 5000, 0.9], [-18, -40, 5600, 1], [22, -52, 6500, 1.1], [34, -100, 5000, 0.8], [58, -76, 6500, 1], [-20, -122, 4800, 0.8], [40, -140, 4800, 0.9], [84, -112, 5600, 0.9], [62, 10, 9500, 1]].forEach(([x, z, h, s], i) => { const m = F[i % 4].mesh.clone(); m.onBeforeRender = innen(m); m.renderOrder = 3; m.position.x += x; m.position.z += z; m.position.y += Y(h); m.scale.x *= s; m.scale.z *= s; m.scale.y *= 0.45; G.add(m); });
  }
  return { step() { G.visible = S.cloud; if (S.cloud && !built) build(); } };
})();
