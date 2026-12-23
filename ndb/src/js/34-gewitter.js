// Gewitter bei Waldau: ein Turm mit Amboss als Volumenwolke (gemeinsam/volumenwolken.js, keine Kugeln), Blitze nach der Folge aus 05-rechnen.js
// und die Störwelle, die jeder Blitz zum Flugzeug schickt.
const CB = (() => {
  const R = rnd(43), L = [], U = { uOp: { value: 0.97 }, uDark: { value: 0 }, uFlash: { value: 0 }, uTint: { value: new T.Color('#e3e8f0') }, uSun: { value: SUN.clone() } }, G = group(scene, [CBP.x, 0, CBP.z]);
  const put = (x, y, z, a, b, c, l) => L.push([x, y, z, a, b, c, clamp(l, 0.05, 1), 0]);
  for (let i = 0; i < 40; i++) { const u = i / 39, a = R() * TAU, w = 1.9 + 0.7 * Math.sin(u * 3) - 0.5 * u, d = w * Math.sqrt(R()) * 0.85; put(Math.cos(a) * d + 0.5 * u, 1.9 + u * 7.0, Math.sin(a) * d * 0.85, 0.95 + 0.5 * R(), 0.75 + 0.3 * R(), 0.9 + 0.4 * R(), 0.1 + 0.95 * u); }
  for (let i = 0; i < 30; i++) { const a = R() * TAU, d = 4.6 * Math.sqrt(R()); put(Math.cos(a) * d * 1.25 + 1.6, 9.2 + 0.4 * R(), Math.sin(a) * d * 0.85, 1.4 + 0.5 * R(), 0.38 + 0.2 * R(), 1.2 + 0.4 * R(), 0.95); }
  for (let i = 0; i < 20; i++) { const a = R() * TAU, d = 3.0 * Math.sqrt(R()); put(Math.cos(a) * d * 1.1, 1.75 + 0.25 * R(), Math.sin(a) * d * 0.9, 1.0 + 0.3 * R(), 0.4 + 0.2 * R(), 0.9 + 0.3 * R(), 0.1); }
  const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE1 ? 60 : 100, res: 80, density: 9 });
  if (v) { v.mesh.renderOrder = 1; v.mesh.raycast = () => {}; G.add(v.mesh); } else { const W = makePuffWolken(T, { renderOrder: 1 }); W.set(L.map(b => [b[0], b[1], b[2], b[3], b[6]])); W.mesh.raycast = () => {}; G.add(W.mesh); }
  // Regenvorhang
  const rain = mesh(new T.CylinderGeometry(1.9, 2.1, 1.4, 48, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; void main(){ float s = 0.5 + 0.5 * sin(vU.x * 190.0 + sin(vU.x * 47.0) * 3.0); gl_FragColor = vec4(0.40, 0.46, 0.56, (0.26 + 0.16 * s) * smoothstep(0.0, 0.25, vU.y)); }' }), G, [0, 1.05, 0]); rain.raycast = () => {};
  const BO = tubes(4.2, { depthTest: false, blending: T.AdditiveBlending }), BH = tubes(13, { depthTest: false, blending: T.AdditiveBlending }); BO.renderOrder = 6; BH.renderOrder = 5.9; scene.add(BO, BH); let nB = -1;
  const jag = (a, b, r, n, k) => { let P = [a, b], d = a.distanceTo(b) * k; for (let i = 0; i < n; i++) { const Q = [P[0]]; for (let j = 1; j < P.length; j++) { const m = P[j - 1].clone().lerp(P[j], 0.42 + 0.16 * r()); m.x += (r() - 0.5) * d; m.y += (r() - 0.5) * d * 0.6; m.z += (r() - 0.5) * d; Q.push(m, P[j]); } P = Q; d *= 0.54; } return P; };
  function bolt(n) { const r = rnd(900 + n * 37), x = CBP.x - 1.2 - r() * 1.4, z = CBP.z + (r() - 0.35) * 2.6, a = V(x, 2.0, z), b = V(x + (r() - 0.5), Math.max(0.42, hAt(x, z)), z + (r() - 0.5)), M0 = jag(a, b, r, 6, 0.26), L0 = [{ p: M0, c: '#e6e2ff', a: 1 }]; for (let i = 0; i < 4; i++) { const p = M0[Math.floor((0.15 + 0.6 * r()) * M0.length)]; L0.push({ p: jag(p, p.clone().add(V((r() - 0.5) * 1.1, -0.3 - r() * 0.4, (r() - 0.5) * 1.1)), r, 4, 0.22), c: '#c9c4ff', a: 0.6, a1: 0.1 }); } tubeGeo(L0, BO.geometry); tubeGeo(L0.map(l => Object.assign({}, l, { c: '#6f63ff', a: 0.28, a1: 0.05 })), BH.geometry); }
  function step() {
    const on = S.storm && !isReg() && !['loop', 'stn', 'ac'].includes(S.view); G.visible = on; if (!on) { BO.visible = BH.visible = STOM.visible = false; return; }
    U.uDark.value = S.night ? 0.8 : 0; const q = strokeAt(S.t); if (q.n !== nB) { nB = q.n; bolt(q.n); } const vis = q.age < 0.9 && q.v > 0.2; BO.visible = BH.visible = vis; if (vis) { const f = Math.random() * 0.4 + 0.6; BO.material.opacity = f; } U.uFlash.value = 0.7 * q.v * (q.age < 0.5 ? 1 : 0.3);
    // Störwelle: Ringstück, das vom Blitz zum Flugzeug läuft
    STOM.visible = q.v > 0.08 && !inQuiz(); if (STOM.visible) { const c = V(CBP.x - 1.6, 1.6, CBP.z), p = OWN.position; tubeGeo([{ p: seg(c, p, 40), c: '#a78bfa', a: 0.25 + 0.75 * q.v, dash: 18 }], STOM.geometry); }
  }
  return { step };
})();
