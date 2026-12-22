// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln). Quellwolken eines Sommertags,
// Untergrenze rund 1,100 m über dem Platz. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = P.rng(917), Uc = { uOp: { value: 0.95 }, uDark: U.uDark, uSun: { value: SUN.clone() } }, F = [];
  for (let f = 0; f < 4; f++) { const s = 0.85 + R() * 0.5, L = []; for (let k = 0; k < 14; k++) { const u = k / 13, a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.7 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } F.push(L); }
  const G = group(scene, [0, 1100, 0]), spots = [[5200, -1700, 700], [7800, 1500, 900], [4200, 3300, 650], [11500, -3300, 1200], [13500, 900, 1300], [1500, -5200, 800], [-3800, 2600, 700], [-6500, -2500, 900], [9000, 5600, 1000], [600, 6400, 850], [17000, -7500, 1500], [18000, 5000, 1500], [-9000, 4800, 1100]], vf = [];
  for (const L of F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: Uc, steps: COARSE ? 40 : 70, res: 48, density: 17 }); if (!v) break; v.mesh.renderOrder = -5; v.mesh.raycast = () => {}; v.material.fragmentShader = v.material.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)'); vf.push(v); }
  if (vf.length === F.length) spots.forEach((sp, i) => { const g = group(G, [sp[0], 0, sp[1]]); g.scale.setScalar(sp[2]); const m = vf[i % 4].mesh.clone(); m.onBeforeRender = () => {}; g.add(m); });
  else { const W = makePuffWolken(T, { renderOrder: -5 }), L = []; spots.forEach((sp, i) => F[i % 4].forEach(b => L.push([sp[0] + b[0] * sp[2], b[1] * sp[2], sp[1] + b[2] * sp[2], b[3] * sp[2] * 0.7, b[6]]))); W.set(L); G.add(W.mesh); }
  return { G };
})();
