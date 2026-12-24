// Quellwolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln), Untergrenze 2,500 m, je eine
// über jedem Aufwind der Strecke und einige daneben. Ohne WebGL2 weiche Bäusche als Ersatz. Form und Licht wie in kurvenflug/.
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const form = () => { const s = 0.62 + R() * 0.2, L = [], n = 14; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(R()) * 0.95, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.25, r * 0.4 + s * 0.62 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // steckt die Kamera im Kasten einer Wolke: Rückseiten zeichnen, sonst fehlt die Wolke von innen
  const inv = new T.Matrix4(), cp = V(0, 0, 0), innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const F = [0, 1, 2, 3].map(form), G = group(scene, [0, BASE / 1000, 0]), spots = [0, 1, 2, 3, 4].map(i => [PTS[i].x, PTS[i].z, i === 2 ? 1 : 1.25]).concat([[21, -9, 1.4], [6, -20, 1.5], [-9, -12, 1.5], [-20, -4, 1.6], [-21, 14, 1.5], [-2, -24, 1.6], [-18, 26, 1.5], [18, 12, 1.4], [28, -28, 1.7], [-28, -20, 1.8], [8, 24, 1.4]]), vf = []; let W = null;
  for (const L of F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 64, res: 48, density: 18 }); if (!v) break; hell(v.material); v.mesh.renderOrder = 9; v.mesh.raycast = () => {}; vf.push(v); }
  if (vf.length === F.length) spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = innen(m); m.position.multiplyScalar(sp[2]); m.position.x += sp[0]; m.position.z += sp[1]; m.scale.multiplyScalar(sp[2]); m.userData.sp = sp; G.add(m); });
  else { W = makePuffWolken(T, { renderOrder: 9 }); const P = []; spots.forEach((sp, i) => F[i % F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1] * sp[2], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; G.add(W.mesh); }
  themeHooks.push(d => { U.uDark.value = d ? 1 : 0; }); let n = 0;
  return { G, step() {                                 // an der Tafel und auf der Karte stehen keine Wolken vor den Linien
    G.visible = !onBoard() && S.view !== 'top'; if (W) { if (G.visible && ++n % 8 === 0) W.sort(camera); return; }
    for (const m of G.children) { const d = Math.hypot(m.position.x - camera.position.x, m.position.z - camera.position.z); m.visible = d > 1.4 * m.userData.sp[2] || S.mode === 'th' || inCab(S.view); }
  } };
})();
