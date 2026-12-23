// Gewitter als Volumenwolken (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln): drei Formen in km, je Zelle eine gestreckte Kopie.
// Dazu je Zelle ein eigenes 3D-Feld mit der gerechneten Reflektivität: als grauer Regen unter der Basis oder als Radarkerne in Farbe.
const VR = 6.5, VT = 12;
const CLD = (() => {
  const U = { uDark: { value: 0 }, uSun: { value: SUN.clone().setY(SUN.y * 1.2).normalize() }, uOp: { value: 0.96 } }, F = [], inv = new T.Matrix4(), cp = V(0, 0, 0);
  // Turm mit Quellungen, flacher Basis, Überschiesser und Amboss nach Osten, davor kleinere Türme im Westen und Süden
  const form = seed => {
    const R = rng(seed), L = [], add = (x, y, z, rx, ry, rz, l) => L.push([x, y, z, rx, ry, rz, l, 0]);
    for (let k = 0; k < 58; k++) { const u = k / 57, y = 2.1 + u * 8.4, a = R() * TAU, rr = VR * (1.12 - 0.5 * Math.pow(u, 0.7)) * (k % 3 ? 0.78 : 0.3) * (0.7 + 0.4 * R()), r = 1.5 + 1.25 * R() + (1 - u) * 0.5; add(Math.cos(a) * rr + u * 0.9, y, Math.sin(a) * rr, r * 1.05, r * 0.92, r * 1.05, clamp(0.25 + u * 0.7 + (R() - 0.5) * 0.12, 0, 1)); }
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = VR * 0.95; add(Math.cos(a) * r * 0.8, 1.75, Math.sin(a) * r * 0.8, 2.6, 0.62, 2.6, 0.08); }
    for (let k = 0; k < 6; k++) add((R() - 0.5) * 3 + 0.8, 11.1 + R() * 0.4, (R() - 0.5) * 3, 1.7, 1, 1.7, 1);
    for (let k = 0; k < 46; k++) { const u = Math.pow(k / 45, 0.9), x = -VR * 1.15 + u * VR * 6.6, w = VR * (0.95 + 1.15 * u), z = (R() * 2 - 1) * w * 0.82; add(x, 10.65 - u * 0.25 + R() * 0.25, z, 3.6 + 1.6 * u, (1.0 - 0.45 * u) * (1 - 0.3 * Math.abs(z / w)), 3.8 + 1.4 * u, 0.62); }
    for (let k = 0; k < 11; k++) { const a = Math.PI * (0.5 + 0.95 * k / 10), d = VR * (1.02 + 0.2 * R()), h = 1 + (1 - Math.abs(k - 5) / 5) * 3.4 + R(); for (let q = 0; q < 3; q++) add(Math.cos(a) * d * (1 - q * 0.08), 2 + q * h * 0.4, Math.sin(a) * d * (1 - q * 0.08), 1.75 - q * 0.2, 1.1, 1.75 - q * 0.2, 0.22 + q * 0.25); }
    return L;
  };
  for (const s of [91, 4177, 7321]) {
    const v = makeVolumenWolke(T, form(s), { renderer, uniforms: { uDark: U.uDark, uSun: U.uSun }, steps: COARSE ? 64 : 110, res: 96, density: 2.6, noise: 0.13 }); if (!v) break;
    v.material.fragmentShader = v.material.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.55, 0.61, 0.72)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.44 + 0.42 * sun + 0.18 * ms)')
      // Der Amboss ist faserig vom Wind: dort das Rauschen in Windrichtung strecken
      .replace('vec3 q = p * uNoise', 'vec3 q = p * uNoise * mix(vec3(1.0), vec3(0.32, 1.0, 0.7), smoothstep(9.0, 10.2, p.y) * smoothstep(4.0, 9.0, length(p.xz)))'); v.mesh.raycast = () => {}; F.push(v);
  }
  const G = group(W), pool = [];
  const take = () => { const o = { ms: F.map(f => { const m = f.mesh.clone(); m.visible = false; m.renderOrder = 6; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.4);
    m.onBeforeRender = (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); const M = m.material; M.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; M.uniforms.uFlash.value = o.fl; M.uniforms.uOp.value = o.op; M.uniformsNeedUpdate = true; }; G.add(m); return m; }), fl: 0, op: 1, fn: 0 }; pool.push(o); return o; };
  let cur = null;
  function set(L) { if (L === cur) return; cur = L; while (pool.length < L.length) take(); pool.forEach((o, i) => { const c = L[i]; o.c = c; o.ms.forEach((m, j) => { m.visible = !!c && j === (i + (c.top > 12.3 ? 1 : 0)) % F.length; if (c) { m.position.x = m.position.z = 0; const s = Math.min(1.9, Math.max(reach(c) / 13.5, c.r / VR)); m.scale.set(s, c.top / VT, s); m.position.set(c.x, 0, c.z); m.updateMatrixWorld(true); } }); }); }
  let next = 0;
  function step(now, on, op) {
    G.visible = on; if (!on) return; pool.forEach((o, i) => { if (!o.c) return; o.op = op; if (now > o.fn) o.fn = now + (S.night || isDark() ? 1800 : 5200) * (0.4 + Math.random() * 1.6); const d = o.fn - now; o.fl = d < 260 ? (d > 180 ? 0.9 : d > 130 ? 0.1 : 0.7 * d / 130) * (isDark() || S.night ? 0.8 : 0.22) : 0; });
    // von hinten nach vorn zeichnen
    pool.filter(o => o.c).sort((a, b) => dist(b.c) - dist(a.c)).forEach((o, i) => o.ms.forEach(m => { m.renderOrder = 6 + i * 2 + 1; }));
  }
  const dist = c => (camera.position.x - c.x) ** 2 + (camera.position.z - c.z) ** 2;
  themeHooks.push(d => { U.uDark.value = d ? 1 : 0; });
  return { set, step, ok: F.length > 0, get list() { return pool; }, G };
})();
/* ---------- Reflektivität als Volumen ---------- */
const CORE = (() => {
  const G = group(W), cache = new Map(), D3 = T.Data3DTexture || T.DataTexture3D, inv = new T.Matrix4(), cp = V(0, 0, 0), uX = { value: 0 }, uN = { value: 0 }, uAl = { value: 1 };
  const FS = `precision highp sampler3D; uniform sampler3D tD; uniform vec3 uMin, uExt; uniform float uX, uN, uAl; varying vec3 vP; varying vec3 vRo;
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec3 ro = vRo, rd = normalize(vP - vRo), t0 = (uMin - ro) / rd, t1 = (uMin + uExt - ro) / rd, a = min(t0, t1), b = max(t0, t1); float tn = max(max(max(a.x, a.y), a.z), 0.0), tf = min(min(b.x, b.y), b.z); if (tf <= tn) discard;
  const int N = ${COARSE ? 40 : 64}; float dt = (tf - tn) / float(N), t = tn + dt * hash12(gl_FragCoord.xy); vec3 col = vec3(0.0); float Tr = 1.0;
  for (int i = 0; i < N; i++) { vec3 p = ro + rd * t, q = (p - uMin) / uExt; float v = texture(tD, q).r * 70.0; t += dt;
    float k = 0.0; vec3 c = vec3(0.0);
    if (uX > 0.5) { if (v > 50.0) { c = vec3(1.0, 0.24, 0.94); k = 1.1; } else if (v > 40.0) { c = vec3(1.0, 0.16, 0.16); k = 0.34; } else if (v > 30.0) { c = vec3(1.0, 0.86, 0.12); k = 0.13; } else if (v > 20.0) { c = vec3(0.12, 0.8, 0.3); k = 0.075; }
      else if (v > 5.0) { c = vec3(0.75, 0.85, 1.0); k = 0.012; }
      vec3 g = vec3(texture(tD, q + vec3(0.03, 0.0, 0.0)).r - texture(tD, q - vec3(0.03, 0.0, 0.0)).r, texture(tD, q + vec3(0.0, 0.05, 0.0)).r - texture(tD, q - vec3(0.0, 0.05, 0.0)).r, texture(tD, q + vec3(0.0, 0.0, 0.03)).r - texture(tD, q - vec3(0.0, 0.0, 0.03)).r); c *= 0.78 + 0.34 * clamp(dot(normalize(-g + 1e-5), normalize(vec3(-0.6, 0.7, 0.35))), -0.4, 1.0); }
    else { float r = smoothstep(18.0, 46.0, v) * (1.0 - smoothstep(1.3, 2.3, p.y)); k = r * 0.16; c = mix(vec3(0.44, 0.5, 0.6), vec3(0.09, 0.12, 0.2), uN); }
    float al = 1.0 - exp(-k * dt); col += Tr * al * c; Tr *= 1.0 - al; if (Tr < 0.02) break; }
  float A = (1.0 - Tr) * uAl; if (A < 0.004) discard; gl_FragColor = vec4(col * uAl, A);
}`;
  function make(c) {
    const R = Math.min(reach(c) * 1.05, reach(c) + 2), nx = 46, ny = 30, nz = 46, d = new Uint8Array(nx * ny * nz), an = c.r * 2.2, x0 = -R, x1 = R + an, z0 = -R, z1 = R;
    for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { const e = i === 0 || k === 0 || i === nx - 1 || k === nz - 1 || j === ny - 1; d[q] = e ? 0 : clamp(cellDbz(c, c.x + x0 + i / (nx - 1) * (x1 - x0), Math.min(c.top - 0.01, 0.02 + j / (ny - 1) * c.top), c.z + z0 + k / (nz - 1) * (z1 - z0)) / 70, 0, 1) * 255; }
    const t = new D3(d, nx, ny, nz); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    const mn = V(x0, 0, z0), ex = V(x1 - x0, c.top, z1 - z0), mat = new T.ShaderMaterial({ uniforms: { tD: { value: t }, uMin: { value: mn }, uExt: { value: ex }, uX, uN, uAl }, vertexShader: 'varying vec3 vP; varying vec3 vRo; void main(){ vP = position; vRo = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FS, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    const g = new T.BoxGeometry(ex.x, ex.y, ex.z); g.translate(mn.x + ex.x / 2, ex.y / 2, mn.z + ex.z / 2); const m = mesh(g, mat, G, [c.x, 0, c.z]); m.raycast = () => {}; m.frustumCulled = false;
    m.onBeforeRender = (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); mat.side = cp.x > x0 - 0.3 && cp.x < x1 + 0.3 && cp.z > z0 - 0.3 && cp.z < z1 + 0.3 && cp.y < c.top + 0.3 ? T.BackSide : T.FrontSide; }; return m;
  }
  const can = renderer.capabilities.isWebGL2; let cur = null;
  return { set(L) { if (!can || L === cur) return; cur = L; for (const [c, m] of cache) if (!L.includes(c)) { m.visible = false; if (cache.size > 24) { G.remove(m); m.material.uniforms.tD.value.dispose(); m.geometry.dispose(); m.material.dispose(); cache.delete(c); } } for (const c of L) { if (!cache.has(c)) cache.set(c, make(c)); cache.get(c).visible = true; } },
    step(on, x, al) { G.visible = on; uX.value = x ? 1 : 0; uN.value = isDark() || S.night ? 1 : 0; uAl.value = al; const L = CLD.list; for (const [c, m] of cache) { const o = L.find(q => q.c === c); m.renderOrder = o && CLD.ok ? o.ms[0].renderOrder - 1 : 6; } } };
})();
