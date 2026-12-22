// Der Pilot: durchsichtiger Körper im Sitz, darin Kreislauf (Arterien rot, Venen blau, Haarnetze dazwischen), Gehirn, Lunge
// und das kleine Herz. Unter G-Last fallen die Gefässe über dem Herzen zusammen und die in den Beinen schwellen an:
// der Druck an jedem Punkt kommt aus der Höhe über dem Herzen (Blutsäule), gerechnet im Shader.
const PILOT = new T.Group();
const HC = V(0.03, 1.0, -0.015);             // Herz
const EYE_P = V(0.105, 1.3, 0);              // Augenhöhe: 30 cm über dem Herzen
const bodySdf = (function () {
  const arm = (x, y, z) => { let d = sCap(x, y, z, [-0.015, 1.05, 0.175], [0.05, 0.8, 0.232], 0.05, 0.038); d = smin(d, sCap(x, y, z, [0.05, 0.8, 0.232], [0.32, 0.735, 0.15], 0.04, 0.026), 0.03); d = smin(d, sCap(x, y, z, [0.33, 0.735, 0.147], [0.4, 0.735, 0.13], 0.028, 0.022), 0.02); return d; };
  const leg = (x, y, z) => { let d = sCap(x, y, z, [0.02, 0.53, 0.09], [0.46, 0.535, 0.112], 0.088, 0.058); d = smin(d, sCap(x, y, z, [0.465, 0.52, 0.112], [0.5, 0.1, 0.112], 0.058, 0.036), 0.04); d = smin(d, sCap(x, y, z, [0.49, 0.05, 0.112], [0.67, 0.035, 0.122], 0.036, 0.03), 0.04); return d; };
  return (x, y, z0) => {
    const z = Math.abs(z0);
    let d = sEll(x, y, z, [-0.01, 0.55, 0], [0.13, 0.11, 0.165]);
    d = smin(d, sEll(x, y, z, [0.0, 0.72, 0], [0.105, 0.17, 0.14]), 0.1);
    d = smin(d, sEll(x, y, z, [-0.01, 0.94, 0], [0.12, 0.17, 0.158]), 0.1);
    d = smin(d, sCap(x, y, z, [-0.02, 1.065, 0], [-0.02, 1.05, 0.15], 0.062, 0.052), 0.06);
    d = smin(d, sCap(x, y, z, [-0.015, 1.08, 0], [0.005, 1.19, 0], 0.054, 0.05), 0.04);
    let h = sEll(x, y, z, [0.005, 1.325, 0], [0.1, 0.115, 0.077]);
    h = smin(h, sEll(x, y, z, [0.045, 1.245, 0], [0.058, 0.062, 0.05]), 0.05);
    h = smin(h, sCap(x, y, z, [0.1, 1.31, 0], [0.118, 1.278, 0], 0.008, 0.013), 0.018);
    h = smin(h, sEll(x, y, z, [0.0, 1.29, 0.078], [0.022, 0.034, 0.01]), 0.01);
    d = smin(d, h, 0.03);
    d = smin(d, arm(x, y, z), 0.035);
    return smin(d, leg(x, y, z), 0.05);
  };
})();
const SKING = glassMat('#9cc4ee', 0.62, 0.07);
const bodyMesh = new T.Mesh(netz(bodySdf, [-0.2, -0.02, -0.32], [0.74, 1.48, 0.32], 0.0135), SKING); bodyMesh.renderOrder = 6; PILOT.add(bodyMesh);
themeHooks.push(d => { SKING.uniforms.uC.value.set(d ? '#a9cdf5' : '#5f8fc4'); SKING.uniforms.uK.value = d ? 0.6 : 0.7; });

/* ---------- Sitz ---------- */
const SEAT = group(PILOT);
(function () {
  const pad = mStd('#59657a', { roughness: 0.8, metalness: 0 }), fr = mStd('#2f3743', { roughness: 0.5, metalness: 0.4 });
  const rb = (w, h, d, p, r, m) => { const s = new T.Shape(), a = w / 2, b = h / 2, k = Math.min(w, h) * 0.35; s.moveTo(-a + k, -b); s.lineTo(a - k, -b); s.quadraticCurveTo(a, -b, a, -b + k); s.lineTo(a, b - k); s.quadraticCurveTo(a, b, a - k, b); s.lineTo(-a + k, b); s.quadraticCurveTo(-a, b, -a, b - k); s.lineTo(-a, -b + k); s.quadraticCurveTo(-a, -b, -a + k, -b); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return mesh(g, m || pad, SEAT, p, r); };
  rb(0.5, 0.1, 0.4, [0.16, 0.385, 0], [0, 0, 0.04]); rb(0.09, 0.72, 0.4, [-0.2, 0.8, 0], [0, 0, 0.07]); rb(0.07, 0.2, 0.22, [-0.195, 1.29, 0], [0, 0, 0.02]);
  mesh(new T.BoxGeometry(0.4, 0.3, 0.3), fr, SEAT, [0.08, 0.17, 0]); mesh(new T.BoxGeometry(0.62, 0.02, 0.42), fr, SEAT, [0.14, 0.01, 0]);
})();

/* ---------- Gefässe ---------- */
const BU = { uT: { value: 0 }, uTb: { value: 0 }, uG: { value: 1 }, uPs: { value: 100 }, uUp: { value: V(0, 1, 0) }, uHc: { value: HC }, uFlow: { value: 1 }, uAmp: { value: 0.3 }, uRed: { value: new T.Color('#e02b2f') }, uBlue: { value: new T.Color('#3f63d6') }, uGx: { value: 0 }, uTone: { value: 0 } };
const BLOODM = new T.ShaderMaterial({ uniforms: BU,
  vertexShader: `attribute vec3 aC; attribute vec4 aS; uniform float uTb, uG, uPs, uAmp, uGx, uTone; uniform vec3 uUp, uHc; varying vec3 vN; varying vec4 vS; varying float vP;
void main(){ float y = dot(aC - uHc, uUp); float P = uPs - 78.0 * uG * y; vP = P;
  float pl = fract(uTb - aS.z * 0.45); float pulse = smoothstep(0.0, 0.08, pl) * exp(-pl * 6.0) * (1.0 - aS.x);
  float s = 1.0 + uAmp * pulse; float e = mix(1.0, mix(0.34, 1.0, smoothstep(2.0, 62.0, P)) * (1.0 + 0.55 * smoothstep(135.0, 420.0, P)), uGx);
  s *= e * (1.0 - uTone * 0.25); vec3 p = aC + normal * aS.y * s; vN = normalize(normalMatrix * normal); vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `uniform vec3 uRed, uBlue; uniform float uT, uFlow, uGx; varying vec3 vN; varying vec4 vS; varying float vP;
void main(){ vec3 c = mix(uRed, uBlue, smoothstep(0.25, 0.75, vS.x)); float dry = uGx * (1.0 - smoothstep(4.0, 45.0, vP));
  float b = fract(vS.z * 15.0 - uT * vS.w * mix(1.0, 0.12, dry)); float k = smoothstep(0.55, 0.8, b) * (1.0 - smoothstep(0.92, 1.0, b));
  vec3 n = normalize(vN); float l = 0.62 + 0.5 * max(dot(n, normalize(vec3(-0.3, 0.7, 0.65))), 0.0); float sp = pow(max(dot(n, normalize(vec3(-0.2, 0.5, 0.85))), 0.0), 30.0);
  c = c * l + vec3(1.0, 0.86, 0.8) * k * 0.26 * uFlow + sp * 0.35; c = mix(c, vec3(0.62, 0.66, 0.74) * l, dry * 0.8); c = mix(c, c * vec3(0.72, 0.5, 0.62), uGx * smoothstep(200.0, 420.0, vP) * 0.6);
  gl_FragColor = vec4(c, 1.0); }` });
const VEINS = (function () {
  const P = [], N = [], C3 = [], S4 = [], ix = [];
  // Rohr: pts, Radius r0→r1, venös v0→v1, Abstand d0 vom Herzen (m, für Pulswelle und Perlen), Tempo
  function tube(pts, r0, r1, v0, v1, d0, sp, seg) {
    const c = curveOf(pts), L = c.getLength(), n = seg || Math.max(8, Math.round(L / 0.022)), fr = c.computeFrenetFrames(n, false), K = 7, b = P.length / 3;
    for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPointAt(u), r = lerp(r0, r1, u), v = lerp(v0, v1, u); for (let j = 0; j <= K; j++) { const a = j / K * TAU, nx = fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a), ny = fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a), nz = fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a); P.push(p.x + nx * r, p.y + ny * r, p.z + nz * r); N.push(nx, ny, nz); C3.push(p.x, p.y, p.z); S4.push(v, r, d0 + u * L, sp); if (i < n && j < K) { const q = b + i * (K + 1) + j; ix.push(q, q + K + 1, q + 1, q + 1, q + K + 1, q + K + 2); } } }
    return d0 + L;
  }
  const off = (p, dx, dz) => p.map(q => [q[0] + dx, q[1], q[2] + dz]);
  const back = p => p.slice().reverse();
  const h = [HC.x, HC.y, HC.z];
  // Haarnetz: viele feine Bögen von der Arterie zur Vene durch das Organ
  const rnd = rng(31);
  function bed(a, b, c, r, n, v0, v1, d0, w) { for (let i = 0; i < n; i++) { const th = rnd() * TAU, u = rnd() * 2 - 1, k = Math.pow(rnd(), 0.35), s = Math.sqrt(1 - u * u), m = [c[0] + r[0] * k * s * Math.cos(th), c[1] + r[1] * k * u, c[2] + r[2] * k * s * Math.sin(th)], q = [lerp(a[0], m[0], 0.55) + (rnd() - 0.5) * r[0] * 0.5, lerp(a[1], m[1], 0.55) + (rnd() - 0.5) * r[1] * 0.4, lerp(a[2], m[2], 0.55) + (rnd() - 0.5) * r[2] * 0.5], z = [lerp(b[0], m[0], 0.55) + (rnd() - 0.5) * r[0] * 0.5, lerp(b[1], m[1], 0.55) + (rnd() - 0.5) * r[1] * 0.4, lerp(b[2], m[2], 0.55) + (rnd() - 0.5) * r[2] * 0.5]; tube([a, q, m, z, b], w, w, v0, v1, d0, 0.5, 18); } }
  // Aorta
  const arch = [[0.03, 1.0, -0.015], [0.03, 1.05, -0.005], [0.01, 1.085, -0.004], [-0.03, 1.08, -0.012], [-0.05, 1.03, -0.014], [-0.052, 0.86, -0.012], [-0.045, 0.72, -0.01], [-0.045, 0.62, -0.006]];
  const dA = tube(arch, 0.0125, 0.0085, 0, 0, 0, 0.9);
  tube(back([[0.032, 1.0, 0.022], [-0.02, 0.93, 0.03], [-0.04, 0.8, 0.02], [-0.045, 0.62, 0.016]]), 0.0085, 0.011, 1, 1, 0, 0.6);           // untere Hohlvene
  tube([[-0.005, 1.1, 0.02], [0.012, 1.06, 0.03], [0.03, 1.02, 0.024]], 0.0095, 0.011, 1, 1, 0, 0.6);                                       // obere Hohlvene
  for (const s of [-1, 1]) {
    // Kopf
    const ca = [[0.005, 1.085, 0.004 * s], [-0.002, 1.12, 0.022 * s], [0.005, 1.2, 0.026 * s], [0.008, 1.27, 0.026 * s], [0.005, 1.3, 0.022 * s]], ve = [[-0.012, 1.3, 0.03 * s], [-0.006, 1.24, 0.038 * s], [-0.008, 1.14, 0.034 * s], [-0.005, 1.1, 0.02]];
    const dk = tube(ca, 0.006, 0.0046, 0, 0, 0.1, 0.9); tube(ve, 0.005, 0.0066, 1, 1, 0.3, 0.6);
    bed(ca[4], ve[0], [0.0, 1.345, 0.03 * s], [0.075, 0.058, 0.032], 17, 0, 1, dk, 0.0016);
    // Arm
    const ar = [[0.0, 1.088, 0.01 * s], [-0.012, 1.085, 0.07 * s], [-0.016, 1.068, 0.15 * s], [0.012, 0.94, 0.2 * s], [0.05, 0.805, 0.228 * s], [0.19, 0.77, 0.19 * s], [0.32, 0.737, 0.147 * s]];
    const da = tube(ar, 0.0062, 0.0034, 0, 0, 0.1, 0.9); tube(back(off(ar.slice(1), 0.014, 0)).concat([[0.005, 1.075, 0.022]]), 0.0036, 0.0066, 1, 1, 0.4, 0.6);
    bed(ar[6], [0.334, 0.737, 0.147 * s], [0.385, 0.736, 0.132 * s], [0.03, 0.013, 0.018], 6, 0, 1, da, 0.0014);
    bed([0.01, 0.94, 0.2 * s], [0.026, 0.94, 0.2 * s], [0.02, 0.9, 0.207 * s], [0.028, 0.07, 0.024], 7, 0, 1, da * 0.5, 0.0013);
    // Bein
    const le = [[-0.045, 0.625, -0.006], [-0.03, 0.575, 0.045 * s], [0.03, 0.535, 0.088 * s], [0.24, 0.535, 0.1 * s], [0.44, 0.525, 0.112 * s], [0.488, 0.46, 0.112 * s], [0.495, 0.28, 0.112 * s], [0.5, 0.1, 0.112 * s], [0.53, 0.055, 0.114 * s], [0.6, 0.045, 0.118 * s]];
    const dl = tube(le, 0.0076, 0.0036, 0, 0, dA, 0.9); tube(back(off(le.slice(1), 0, 0.017)).concat([[-0.045, 0.625, 0.016]]), 0.004, 0.0082, 1, 1, dA + 0.6, 0.6);
    bed(le[9], [0.6, 0.045, 0.118 * s + 0.017], [0.63, 0.04, 0.122 * s], [0.035, 0.012, 0.022], 6, 0, 1, dl, 0.0014);
    bed([0.24, 0.535, 0.1 * s], [0.24, 0.535, 0.1 * s + 0.017], [0.24, 0.53, 0.105 * s], [0.13, 0.05, 0.05], 13, 0, 1, dA + 0.3, 0.0015);
    bed([0.495, 0.32, 0.112 * s], [0.495, 0.32, 0.112 * s + 0.017], [0.478, 0.3, 0.115 * s], [0.03, 0.11, 0.032], 10, 0, 1, dA + 0.7, 0.0014);
    // Lunge: venöses Blut hin, frisches zurück
    const pa = [h, [0.035, 1.03, 0.01 * s], [0.0, 1.02, 0.045 * s], [-0.01, 1.0, 0.065 * s]], pv = [[-0.02, 0.965, 0.065 * s], [0.0, 0.975, 0.03 * s], [0.02, 0.99, -0.01]];
    const dp = tube(pa, 0.0085, 0.006, 1, 1, 0, 0.8); tube(pv, 0.0055, 0.0075, 0, 0, 0.3, 0.8);
    bed(pa[3], pv[0], [-0.01, 0.955, 0.09 * s], [0.07, 0.115, 0.045], 26, 1, 0, dp, 0.0016);
    // Nieren
    bed([-0.05, 0.78, -0.01], [-0.042, 0.77, 0.018], [-0.055, 0.775, 0.07 * s], [0.022, 0.04, 0.022], 7, 0, 1, 0.35, 0.0016);
  }
  bed([-0.045, 0.72, -0.01], [-0.042, 0.72, 0.018], [0.03, 0.69, 0], [0.055, 0.085, 0.09], 24, 0, 1, 0.42, 0.0017);                          // Darm und Leber
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(C3, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(S4, 4)); g.setIndex(ix);
  const m = new T.Mesh(g, BLOODM); m.frustumCulled = false; PILOT.add(m); return m;
})();

/* ---------- Organe ---------- */
const BRAINM = new T.MeshPhysicalMaterial({ color: lin('#e7a9a4'), roughness: 0.5, clearcoat: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
const brain = new T.Mesh(netz((x, y, z) => { const w = Math.sin(x * 150 + 3 * Math.sin(y * 70 + z * 40)) * Math.sin(y * 130 + 2.5 * Math.sin(z * 80 + x * 60)); let d = sEll(x, y, Math.abs(z), [0.0, 1.35, 0.03], [0.082, 0.062, 0.036]) + 0.0028 * w; d = smin(d, sEll(x, y, z, [-0.045, 1.3, 0], [0.032, 0.022, 0.045]), 0.008); return smin(d, sCap(x, y, z, [-0.012, 1.3, 0], [-0.012, 1.24, 0], 0.012), 0.012); }, [-0.1, 1.22, -0.085], [0.1, 1.43, 0.085], 0.0052), BRAINM); brain.renderOrder = 4; PILOT.add(brain);
const LUNGM = glassMat('#e58f9a', 0.5, 0.06);
const lungs = new T.Mesh(netz((x, y, z0) => { const z = Math.abs(z0); return smax(smax(sEll(x, y, z, [-0.012, 0.95, 0.085], [0.09, 0.145, 0.06]), -(y - 0.835 + z * 0.15), 0.03), -sEll(x, y, z0, [0.04, 0.965, -0.02], [0.06, 0.075, 0.06]), 0.02); }, [-0.12, 0.8, -0.16], [0.1, 1.11, 0.16], 0.009), LUNGM); lungs.renderOrder = 3; PILOT.add(lungs);
const heartS = new T.Mesh(HEART_GEO.whole, beatMat({}, true)); heartS.scale.setScalar(0.105); heartS.rotation.y = Math.PI / 2; heartS.position.set(HC.x + 0.008, HC.y - 0.015, HC.z - 0.012); PILOT.add(heartS);
for (const z of [-0.032, 0.032]) { const e = mesh(new T.SphereGeometry(0.0125, 20, 16), mStd('#ffffff', { roughness: 0.15 }), PILOT, [0.086, 1.312, z]); mesh(new T.SphereGeometry(0.0066, 16, 12), mStd('#25405f', { roughness: 0.1 }), e, [0.0078, 0, 0]); }

// Zustand auf den Piloten legen. o: { G, Ps, up, gx, flow, amp, supply 0…1 }
function setPilot(tb, t, o) {
  BU.uTb.value = tb; BU.uT.value = t * (o.flow === undefined ? 1 : o.flow); BU.uG.value = o.G === undefined ? 1 : o.G; BU.uPs.value = o.Ps || 120; BU.uGx.value = o.gx || 0;
  BU.uUp.value.copy(o.up || V(0, 1, 0)); BU.uAmp.value = o.amp === undefined ? 0.35 : o.amp;
  const s = o.supply === undefined ? 1 : o.supply; BRAINM.color.copy(lin('#6f7685')).lerp(lin(o.red ? '#e0414a' : '#e7a9a4'), s); BRAINM.opacity = 0.42 + 0.4 * (1 - s) + (o.red || 0) * 0.3;
}
