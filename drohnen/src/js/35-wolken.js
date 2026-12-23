// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln): Quellwolken am Horizont und über den Bergen.
// Ohne WebGL2 weiche Bäusche als Ersatz. Unterseiten und Ränder wie in circling/src/js/35-wolken.js heller.
const CU = (() => {
  const R = rnd(91), BASE = 1750, U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const form = () => { const s = 520 + R() * 300, n = 15, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.95, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.4, r * 0.35 + s * 0.75 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // Jede Kopie prüft selbst, ob die Kamera in ihrem Kasten steckt: dann die Rückseiten zeichnen, sonst fehlt die Wolke von innen
  const inv = new T.Matrix4(), cp = new T.Vector3();
  const innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const SP = [[-5200, -6600, 1.5], [1200, -8800, 1.7], [6800, -6100, 1.4], [11500, -2600, 1.6], [12800, 3400, 1.5], [7200, 6900, 1.4], [600, 8200, 1.6], [-6400, 4700, 1.5], [-9200, -900, 1.6], [5200, -6300, 0.9], [9000, -9500, 1.8], [-2300, -7400, 0.9]], G = group(scene, [0, BASE, 0]), F = [0, 1, 2, 3].map(form), vf = [];
  for (const L of F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 72, res: 48, density: 0.024 }); if (!v) break; hell(v.material); v.mesh.raycast = () => {}; v.mesh.renderOrder = 1; vf.push(v); }
  let W = null;
  if (vf.length === F.length) SP.forEach((p, i) => { const m = vf[i % 4].mesh.clone(); m.onBeforeRender = innen(m); m.position.x += p[0]; m.position.z += p[1]; m.scale.multiplyScalar(p[2]); G.add(m); });
  else { W = makePuffWolken(T, { renderOrder: 1 }); const P = []; SP.forEach((p, i) => F[i % 4].forEach(b => P.push([p[0] + b[0] * p[2], b[1] * p[2], p[1] + b[2] * p[2], b[3] * 0.7 * p[2], b[6]]))); W.set(P); W.mesh.raycast = () => {}; G.add(W.mesh); }
  themeHooks.push(d => { U.uDark.value = d ? 1 : 0; if (W) { W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); W.uniforms.uFog.value.set(TH.fog); W.uniforms.uFogD.value = 1 / 60000; } });
  let n = 0; return { G, step() { if (W && ++n % 12 === 0) W.sort(camera); } };
})();
