// Quellwolken über der Kordillere als echte Volumenwolken (gemeinsam/volumenwolken.js, Raymarching), Basis 17,500 ft. Der Flugplatz und die
// Abflugwege bleiben frei. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rnd(91), BASE = Y(17500), VU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const form = () => { const s = 0.62 + R() * 0.4, n = 15, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.95, r = s * (0.40 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.35, r * 0.3 + 0.62 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.85, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  const inv = new T.Matrix4(), cp = new T.Vector3(), innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  // Verteilung: über den Bergen im Norden, Osten und Süden, weit weg von Piste, Wegen und Kameras
  const SP = [[14, -27, 2.0], [22, -21, 1.8], [31, -13, 2.1], [38, -3, 1.9], [44, 9, 2.0], [41, 24, 2.1], [30, 34, 1.8], [4, -36, 1.9], [-8, -44, 2.1], [48, -20, 2.0], [32, -36, 2.0], [56, 0, 2.1], [18, -46, 1.9], [54, 34, 2.0], [-22, -52, 2.0], [16, 48, 1.8], [-34, 42, 1.9]];
  const G = group(scene, [0, BASE, 0]), F = [0, 1, 2, 3].map(form), vf = []; let W = null;
  for (const L of F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: VU, steps: COARSE ? 40 : 72, res: 48, density: 24 }); if (!v) break; hell(v.material); v.mesh.renderOrder = 1; v.mesh.raycast = () => {}; vf.push(v); }
  if (vf.length === F.length) SP.forEach((s, i) => { const m = vf[i % 4].mesh.clone(); m.onBeforeRender = innen(m); m.position.x += s[0]; m.position.z += s[1]; m.scale.x *= s[2]; m.scale.z *= s[2]; G.add(m); });
  else { W = makePuffWolken(T, { renderOrder: 1 }); const P = []; SP.forEach((s, i) => F[i % 4].forEach(b => P.push([s[0] + b[0] * s[2], b[1], s[1] + b[2] * s[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; G.add(W.mesh); }
  const col = d => { VU.uDark.value = d ? 1 : 0; if (W) { W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); W.uniforms.uFog.value.set(TH.fog); W.uniforms.uFogD.value = 1 / 200; } }; themeHooks.push(col); col(false);
  let n = 0; return { step() { G.visible = S.clouds; VU.uOp.value = 0.95 * clamp(1.5 - (camera.position.y - 4) / 60, 0.6, 1); if (W && G.visible && ++n % 8 === 0) { W.uniforms.uOp.value = VU.uOp.value; W.sort(camera); } } };
})();
