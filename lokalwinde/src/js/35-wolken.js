// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln): Quellwolken über den Thermiken, über
// den Bergen und als Reihe über der Seewindfront, dazu flacher Nebel im Tal. Grösse und Lage folgen der Uhrzeit. Jede Kopie prüft selbst,
// ob die Kamera in ihrem Kasten steckt (sonst fehlt die Wolke von innen). Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN }, uTint: { value: new T.Color('#ffffff') } }, UF = { uOp: { value: 0.8 }, uDark: { value: 0 }, uSun: { value: SUN }, uTint: { value: new T.Color('#ffffff') } };
  const cuForm = () => { const s = 0.62, n = 15, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(R()) * 0.95, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.4 + s * 0.8 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const fogForm = () => { const L = []; for (let k = 0; k < 22; k++) { const a = R() * TAU, d = 1.5 * Math.sqrt(R()), r = 0.62 + R() * 0.4; L.push([Math.cos(a) * d * 1.25, 0.05 + R() * 0.05, Math.sin(a) * d, r, 0.1 + R() * 0.05, r * 0.9, 0.55 + R() * 0.4, 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  const inv = new T.Matrix4(), cp = new T.Vector3();
  const innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.03); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const mk = (forms, uni, dens) => { const vf = []; for (const L of forms) { const v = makeVolumenWolke(T, L, { renderer, uniforms: uni, steps: COARSE ? 36 : 64, res: 48, density: dens }); if (!v) return null; hell(v.material); v.mesh.raycast = () => {}; vf.push(v); } return vf; };
  const cuF = [0, 1, 2, 3].map(cuForm), fF = [0, 1].map(fogForm), vCu = mk(cuF, U, 26), vF = mk(fF, UF, 11);
  // Plätze: k = Art (th Thermik, fr Front, mt Berg), Phase und Grösse je Wolke
  const L = [];
  THERMALS.forEach((t, i) => L.push({ k: 'th', x: t[0], z: t[1], s: 0.9 + 0.35 * R(), ph: R(), i }));
  for (let i = 0; i < 13; i++) L.push({ k: 'fr', z: -15.5 + i * 1.62 + (R() - 0.5) * 0.7, dx: (R() - 0.5) * 0.35, s: 1.0 + 0.45 * R(), ph: R(), i });
  [[-13.6, 0.4], [-18.4, 5.2], [-22.4, 11], [-10.8, 13.6], [-5.6, 9.6], [-0.8, 12.6], [4.6, 10.4], [-26.5, 15.6], [-20.6, -4.4], [-14.6, 18.6], [-24.4, 25.4], [2.4, 19.4], [-28.4, 2.8]].forEach(([x, z], i) => L.push({ k: 'mt', x, z, s: 1.2 + 0.7 * R(), ph: R(), i }));
  // Nebel: entlang des Flusses im Tal und davor
  const FOG = []; { const P = TRUNK.P; let acc = 0; for (let i = 1; i < P.length; i++) { const p = P[i]; acc += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); if (p.x > -3 || p.x < -30 || acc < 1.35) continue; acc = 0; const q = unwarp(p.x, p.z); FOG.push({ x: q[0], z: q[1], w: Math.min(1.1, p.w0), a: Math.atan2(P[i - 1].z - p.z, p.x - P[i - 1].x), ph: R() }); } }
  const G = group(scene), M = [], put = (vf, i, ord) => { const src = vf[i % vf.length].mesh, m = src.clone(); m.onBeforeRender = innen(m); m.renderOrder = ord; const g = group(G); g.add(m); g.visible = false; return g; };
  let W = null; if (vCu && vF) { L.forEach((c, i) => { c.g = put(vCu, i, 9); }); FOG.forEach((c, i) => { c.g = put(vF, i, 8); }); } else { W = makePuffWolken(T, { renderOrder: 9 }); W.mesh.raycast = () => {}; G.add(W.mesh); }
  nightHooks.push(n => { U.uDark.value = UF.uDark.value = n; const e = SUN.y; U.uTint.value.set('#ffffff').lerp(new T.Color('#ffc9a0'), n > 0.7 ? 0 : 0.6 * (1 - sstep(0.02, 0.4, e))); UF.uDark.value = n * 0.35; UF.uTint.value.set('#ffffff'); });
  let nP = 0;
  function step(t) {
    const h = S.h, on = S.cloud, off = offshore(S.wd, S.ws), C = seaCell(h, off, S.ws), cu = hasCu(h), base = cloudBase(h), yB = Y(base), P = [];
    for (const c of L) {
      let x = c.x, z = c.z, a = 0, y = yB; const life = 0.72 + 0.28 * Math.sin(t * 0.05 + c.ph * TAU);
      if (c.k === 'th') { const cool = C.on === 'sea' ? cellAt(C, coastX(z) - x, 200).cool : 0; a = cu * life * (1 - ss(0.1, 0.8, cool)) * 0.95; }
      else if (c.k === 'fr') { a = C.on === 'sea' && C.D > 1.2 ? cu * ss(1.2, 4, C.D) * (0.75 + 0.25 * life) * (C.U / 13) * 1.25 : 0; x = coastX(z) - C.D - 0.25 + c.dx + 0.35 * Math.sin(z * 0.9); if (x < -14 || hAt(x, z) > 1.0) a *= 0.5; y = yB - 0.12; }
      else { a = ss(10, 12.5, h) * (1 - ss(18.5, 20, h)) * life; y = Math.max(yB, hAt(x, z) + 0.12); }
      if (c.k === 'fr' && (S.view === 'valley' || S.view === 'narrow')) a = 0;
      a *= c.s; if (!S.ride && a > 0.05) { const e = Math.hypot(camera.position.x - x, camera.position.y - y - 0.3, camera.position.z - z), D = camera.position.distanceTo(controls.target); a *= ss(0.35, 0.62, e / D); }   // nichts verdeckt das Bild gleich vor der Kamera
      const vis = on && a > 0.08; if (c.g) { c.g.visible = vis; if (vis) { c.g.position.set(x, y, z); c.g.scale.set(a, a * (0.75 + 0.35 * cu), a); } } else if (vis) for (const b of cuF[c.i % 4]) P.push([x + b[0] * a, y + b[1] * a, z + b[2] * a, b[3] * a * 0.7, b[6]]);
      c.a = vis ? a : 0; c.wx = x;
    }
    const f = coldPool(h) * ss(0.55, 1, coldPool(h)); UF.uOp.value = 0.82 * f; for (const c of FOG) { const vis = on && f > 0.03 && !S.ride; if (c.g) { c.g.visible = vis; if (vis) { c.g.position.set(c.x, hAt(c.x, c.z) + 0.01 + 0.03 * (1 - f), c.z); c.g.rotation.y = c.a; c.g.scale.set(0.8, 0.8 + 0.4 * f, 0.62 * c.w + 0.12); } } }
    U.uOp.value = 0.95;
    if (W && ++nP % 8 === 1) { W.set(P); W.uniforms.uOp.value = 0.9; W.sort(camera); }
  }
  return { step, L, FOG };
})();
