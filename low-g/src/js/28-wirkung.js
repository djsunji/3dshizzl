// Aussehen von Hubschrauber und Bruch: glänzender Lack, Rotorscheibe mit nachziehenden Blättern, Funken und Splitter.
/* Lack und Metall: glatter und mit kräftigerer Spiegelung des Himmels */
function lackieren(M) { const f = new Set(); M.ROOT.traverse(o => [].concat(o.material || []).forEach(m => f.add(m))); f.forEach(m => { if (!m.isMeshStandardMaterial || m.transparent) return; if (m.roughness === 0.3 && m.metalness < 0.1) { m.roughness = 0.17; m.envMapIntensity = 1.15; } else if (m.metalness > 0.6) m.envMapIntensity = 1.35; }); }
// Aus dem Sitz sind die Scheiben fast unsichtbar, von aussen spiegeln sie
function scheiben(H, an) { if (H.innenS === an) return; H.innenS = an; if (!H.glas) { const f = new Set(); H.M.ROOT.traverse(o => [].concat(o.material || []).forEach(m => { if (m.isMeshStandardMaterial && m.transparent && m.roughness < 0.1) f.add(m); })); H.glas = [...f].map(m => [m, m.opacity, m.envMapIntensity]); } H.glas.forEach(([m, o, e]) => { m.opacity = an ? o * 0.3 : o; m.envMapIntensity = an ? e * 0.3 : e; }); }
/* Rotorscheibe: hinter jedem Blatt ein Schweif, aussen der Kreis der Blattspitzen. Die Drehung kommt von rotA, darum sitzt der Schweif am Blatt */
function wischer(R, n, spitze, op) {
  const g = new T.RingGeometry(0.06, 1, 96, 6); g.rotateX(-PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 0.03 * Math.hypot(P.getX(i), P.getZ(i)));
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uPhi: { value: 0 }, uN: { value: n }, uOp: { value: op }, uTip: { value: new T.Color(spitze) }, uNacht: BODU.uNacht }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uPhi; uniform float uN; uniform float uOp; uniform vec3 uTip; uniform float uNacht; varying vec2 vP;
void main(){ float r = length(vP), t = 6.2831853 / uN, b = mod(uPhi - atan(-vP.y, vP.x), t) / t, tip = smoothstep(0.95, 0.957, r) * (1.0 - smoothstep(0.988, 1.0, r));
  float a = (0.1 + 0.5 * exp(-b * 5.0) + 0.1 * exp(-(1.0 - b) * 22.0)) * smoothstep(0.06, 0.2, r) * (1.0 - smoothstep(0.988, 1.0, r)) + tip * (0.2 + 0.4 * exp(-b * 3.0));
  vec3 c = mix(gl_FrontFacing ? vec3(0.93, 0.95, 0.97) : vec3(0.3, 0.33, 0.37), uTip, tip * 0.85); gl_FragColor = vec4(c * (1.0 - 0.45 * uNacht), a * uOp); }` }));
  m.scale.set(R, R, R); m.renderOrder = 4; m.raycast = () => {}; return m;
}
/* Bruch am Mast: Splitter und Funken als Funktion der Zeit seit der Berührung (s im Ablauf), darum lässt sich auch zurückspulen */
const BRUCH = (() => {
  const G = group(scene), R = rnd(77), N = COARSE ? 40 : 70, F = COARSE ? 110 : 220, m = new T.InstancedMesh(new T.TetrahedronGeometry(1, 0), mStd('#ffffff', { roughness: 0.35, metalness: 0.5, envMapIntensity: 1 }), N), c = new T.Color(), S0 = [];
  for (let i = 0; i < N; i++) { const a = R() * TAU, v = 2 + 9 * R() * R(); S0.push({ v: V(Math.cos(a) * v, 1.5 + 5 * R(), Math.sin(a) * v), w: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), q: 9 + 22 * R(), s: [0.025 + 0.075 * R(), 0.01 + 0.012 * R(), 0.03 + 0.1 * R() * R()] }); m.setColorAt(i, c.set(['#c9ced4', '#8f979f', '#1d55c4', '#e9edf0', '#2a2e33', '#f0a21c'][(R() * 6) | 0]).convertSRGBToLinear()); }
  m.frustumCulled = false; m.raycast = () => {}; m.castShadow = true; G.add(m);
  const fg = new T.BufferGeometry(), fp = new Float32Array(F * 6), fv = []; for (let i = 0; i < F; i++) { const a = R() * TAU, v = 5 + 16 * R(); fv.push([Math.cos(a) * v, (R() - 0.25) * 9, Math.sin(a) * v, 0.12 + 0.4 * R()]); } fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const fc = new Float32Array(F * 6); fg.setAttribute('color', new T.BufferAttribute(fc, 3));
  const fu = new T.LineSegments(fg, new T.LineBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false })); fu.frustumCulled = false; fu.raycast = () => {}; G.add(fu);
  const bl = new T.Sprite(new T.SpriteMaterial({ map: glanzT, color: '#ffd9a0', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false })); bl.raycast = () => {}; G.add(bl);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1); G.visible = false;
  // o = Ort der Berührung, v = Tempo des Hubschraubers, t = Zeit seither
  return { aus() { G.visible = false; }, zeig(o, v, t) {
    G.visible = t >= 0 && t < 4; if (!G.visible) return; const z = (1 - Math.exp(-0.35 * t)) / 0.35; G.position.set(o.x + v.x * z, o.y + v.y * t, o.z + v.z * z);
    S0.forEach((k, i) => { p.copy(k.v).multiplyScalar(z); p.y -= 4.4 * t * t; m4.compose(p, q.setFromAxisAngle(k.w, k.q * t), s.set(...k.s)); m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < F; i++) { const k = fv[i], u = Math.max(0, 1 - t / k[3]), a = Math.max(0, t - 0.022), o2 = i * 6; for (let j = 0; j < 3; j++) { const g = j === 1 ? 4.9 : 0; fp[o2 + j] = k[j] * t - g * t * t; fp[o2 + 3 + j] = k[j] * a - g * a * a; } fc[o2] = 1.0 * u; fc[o2 + 1] = 0.75 * u; fc[o2 + 2] = 0.35 * u; fc[o2 + 3] = 0.6 * u; fc[o2 + 4] = 0.2 * u; } fg.attributes.position.needsUpdate = fg.attributes.color.needsUpdate = true; fu.visible = t < 0.55;
    const h = Math.exp(-t * 14); bl.visible = h > 0.02; bl.material.opacity = h; bl.scale.setScalar(2.2 + 5 * t); } };
})();
