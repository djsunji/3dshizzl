// Gewitterwolke für den Hinweis des Fluginformationsdienstes, als echte Volumenwolke (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus
// Kugeln). Ohne WebGL2 bleibt sie weg.
const CBPOS = { x: 27, z: -14 };
const CB = (() => {
  const U = { uOp: { value: 0.97 }, uDark: { value: 0 }, uFlash: { value: 0 }, uSun: { value: SUN.clone() } }; let W = null, tried = false;
  function build() {
    tried = true; const R = rng(97), L = [], y0 = Y(8500), H = Y(33000) - y0;
    for (let k = 0; k < 60; k++) { const u = k / 59, a = R() * TAU, w = u > 0.82 ? 11 : 6.2 + 1.6 * Math.sin(u * 5), d = w * Math.sqrt(R()) * 0.75, r = (u > 0.82 ? 3.9 : 3.6) * (0.8 + 0.45 * R()); L.push([Math.cos(a) * d + u * 2.5, y0 + H * (u > 0.82 ? 0.9 + 0.06 * R() : u * 1.08), Math.sin(a) * d, r, u > 0.82 ? 1.5 : r * 1.05, r, clamp(0.15 + 0.85 * u, 0, 1), 0]); }
    try { W = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 44 : 72, res: 64, density: 1.1, noise: 0.11 }); } catch (e) { console.warn(e); }
    if (W) { W.mesh.position.x += CBPOS.x; W.mesh.position.z += CBPOS.z; W.mesh.renderOrder = 9; scene.add(W.mesh); }
  }
  return { step(on, t) { if (on && !tried) build(); if (!W) return; W.mesh.visible = on; const c = t % 4.3; U.uFlash.value = c < 0.09 || (c > 0.2 && c < 0.27) ? 0.8 : 0; } };
})();
