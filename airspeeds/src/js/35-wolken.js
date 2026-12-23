// Einzelne Haufenwolken über dem Mittelland als Volumenwolken (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln). In km, neben dem
// Flugweg, Obergrenze rund 8,000 ft. Ohne WebGL2 bleiben sie weg. Jede Kopie prüft selbst, ob die Kamera in ihrem Kasten steckt.
const WOLK = (() => {
  const R = rng(4711), U = { uOp: { value: 0.96 }, uDark: { value: 0 }, uSun: { value: terrU.uSunL.value.clone() } }, G = group(W); let built = false;
  const form = () => { const L = [], ax = 1.1 + R() * 0.8; for (let k = 0; k < 24; k++) { const a = R() * TAU, u = Math.sqrt(R()), d = 2.3 * u, r = 0.62 + R() * 0.55 * (1.2 - u), h = (1 - 0.7 * u) * (0.55 + 0.7 * R()); L.push([Math.cos(a) * d * ax, 0.35 + h * 0.75, Math.sin(a) * d, r * 1.3, 0.3 + h * 0.6, r, 0.35 + 0.6 * h, 0]); } return L; };
  const inv = new T.Matrix4(), cp = V(0, 0, 0);
  const innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.02); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  function build() {
    built = true; const F = [0, 1, 2].map(form).map(L => makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 28 : 44, res: 44, density: 4.6, noise: 0.42 })); if (F.some(f => !f)) return;
    const q = V(-WEG.d.z, 0, WEG.d.x);   // quer zum Weg; + zeigt im Bild nach vorn, − zu den Alpen
    for (let i = 0; i < 26; i++) { const s = (i + R() * 0.8) * WEG.L / 25, o = (i % 4 === 3 ? 1 : -1) * (6 + R() * 26), p = WEG.a.clone().addScaledVector(WEG.d, s).addScaledVector(q, o), m = F[i % 3].mesh.clone(), k = 0.7 + R() * 0.7; m.onBeforeRender = innen(m); m.renderOrder = 1; m.scale.set(k, k * 0.8, k); m.position.set(p.x, 1.45 + R() * 0.25, p.z); G.add(m); }
  }
  return { step() { if (!built) build(); const c = W.worldToLocal(camera.position.clone()); for (const m of G.children) m.visible = Math.hypot(m.position.x - c.x, m.position.z - c.z) < 75; } };
})();
