// Wolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln). S.base = 0: ein paar Quellwolken
// über den Hügeln. S.base > 0: tiefe Schichtwolken über Platz und Anflug mit dieser Untergrenze (ft über Meer).
const CU = (() => {
  const R = rng(917), U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const cuForm = () => { const s = 0.85 + R() * 0.5, n = 14, L = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.3, r * 0.35 + s * 0.7 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.42 + 0.55 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1), 0]); } return L; };
  const stForm = () => { const L = []; for (let k = 0; k < 20; k++) { const a = R() * TAU, d = 1.8 * Math.sqrt(R()), r = 0.6 + R() * 0.45; L.push([Math.cos(a) * d * 1.3, 0.13 + R() * 0.04, Math.sin(a) * d, r, 0.12 + R() * 0.04, r * 0.85, 0.35 + R() * 0.5, 0]); } return L; };
  const hell = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  const deck = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const p = along(-2 + i * 2.35 + (j % 2) * 1.1, (j - 1.5) * 1.7); deck.push([p.x + R() * 0.5, p.z + R() * 0.5, 1.25 + R() * 0.25]); }
  const sets = [{ k: 'cu', F: [0, 1, 2, 3].map(cuForm), dens: 17, y: 2.35, spots: [[-31, -8, 1.5], [-28, -34, 1.6], [24, -32, 1.6], [27, -8, 1.5], [17, 10, 1.4], [-24, 8, 1.4], [30, 14, 1.8], [-8, 19, 1.4], [8, 20, 1.6], [-34, -20, 1.8], [36, -22, 1.8]] }, { k: 'st', F: [0, 1, 2].map(stForm), dens: 30, y: 0, spots: deck }];
  for (const st of sets) {
    const vf = []; for (const L of st.F) { const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 32 : 56, res: 48, density: st.dens }); if (!v) break; hell(v.material); v.mesh.renderOrder = 10; v.mesh.raycast = () => {}; vf.push(v); }
    st.G = group(scene, [0, st.y, 0]);
    if (vf.length === st.F.length) st.spots.forEach((sp, i) => { const m = vf[i % vf.length].mesh.clone(); m.onBeforeRender = () => {}; m.position.x += sp[0]; m.position.z += sp[1]; m.scale.x *= sp[2]; m.scale.z *= sp[2]; st.G.add(m); });
    else { const W = st.W = makePuffWolken(T, { renderOrder: 10 }), P = []; st.spots.forEach((sp, i) => st.F[i % st.F.length].forEach(b => P.push([sp[0] + b[0] * sp[2], b[1], sp[1] + b[2] * sp[2], b[3] * 0.7, b[6]]))); W.set(P); W.mesh.raycast = () => {}; st.G.add(W.mesh); }
  }
  let n = 0;
  return { step() { const low = S.base > 0, near = inCab(S.view) || S.view === 'chase'; for (const st of sets) st.G.visible = st.k === (low ? 'st' : 'cu') && !(st.k === 'cu' && (S.view === 'plan' || S.item)); sets[1].G.position.y = Y(S.base) - 0.03; U.uOp.value = low ? (near ? 0.95 : 0.5) : 0.9; if (++n % 8 === 0) for (const st of sets) if (st.W && st.G.visible) { st.W.uniforms.uOp.value = U.uOp.value; st.W.sort(camera); } } };
})();
// Sicht: in der Wolke weiss, darunter die gemeldete Sicht (nur aus dem Cockpit und dicht hinter dem Flugzeug)
function haze() {
  const near = inCab(S.view) || S.view === 'chase', y = camera.position.y / FTK, b = S.base; let f = near ? 0.0095 : 0.0095 * clamp(12 / camera.position.distanceTo(controls.target), 0.22, 1), h = 0;
  if (near && b > 0) { const inC = sstep(b - 25, b + 70, y) * (1 - sstep(b + 900, b + 1100, y)); f = lerp(2.2 / (S.vis || 4), 14, inC); h = 0.9; if (y > b + 1000) { f = 0.02; h = 0.2; } }
  { const v = S.vis || 4, d = Math.hypot(camera.position.x, camera.position.z); LIGHT.material.uniforms.uK.value = near && b > 0 ? (y > b + 40 ? 0 : 1 - sstep(v * 1.1, v * 1.7, d)) : 1; }
  terrU.uFogD.value = f; skyU.uHaze.value = h; skyU.uHazeC.value.copy(terrU.uFog.value); return f;
}
