// Globus: Erde, Dunstsaum und Fläche über dem Netz der Strecke (Zeitfronten oder Zeit-Tal). Dunstsaum aus el-nino/src/js/25-globus.js.
const GLOBE = group(scene);
sunDir.set(-0.45, 0.8, -0.35).normalize(); keyL.position.copy(sunDir).multiplyScalar(300);
const earthU = { tDay: { value: null }, tWater: { value: null }, uSun: { value: sunDir }, uReady: { value: 0 }, uDim: { value: 0 }, uCam: { value: 1 } };
const earth = new T.Mesh(new T.SphereGeometry(RE, 192, 96), new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uDim; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun); float ndl = dot(N, L), day = smoothstep(-0.25, 0.25, ndl), w = texture2D(tWater, vUv).r * uReady;
  vec3 dc = mix(vec3(0.08, 0.17, 0.32), texture2D(tDay, vUv).rgb, uReady); dc = pow(dc, vec3(0.9)) + vec3(0.0, 0.012, 0.035) * w;
  float g = dot(dc, vec3(0.3, 0.5, 0.2)); dc = mix(dc, mix(vec3(0.045, 0.085, 0.16), vec3(0.17, 0.23, 0.31), smoothstep(0.02, 0.6, g + 0.25 * (1.0 - w))), uDim);
  vec3 col = dc * (0.30 + 0.85 * max(ndl, 0.0)) * mix(0.45, 1.0, day);
  vec3 H = normalize(L + V); col += vec3(1.0, 0.93, 0.8) * (pow(max(dot(N, H), 0.0), 180.0) * 0.22 + pow(max(dot(N, H), 0.0), 18.0) * 0.05) * w * (1.0 - uDim);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.6); col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.6 * smoothstep(-0.4, 0.35, ndl)); gl_FragColor = vec4(col, 1.0);
}` })); GLOBE.add(earth);
let toLoad = 3; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); dirty = true; };
const texL = new T.TextureLoader();
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); earthU.uReady.value = 1; loaded(); }, undefined, loaded);
earthU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.07, 128, 64), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float d = -dot(normalize(vN), normalize(vV)), a = pow(smoothstep(0.0, 0.38, d), 2.4); gl_FragColor = vec4(vec3(0.31, 0.56, 0.92) * a * 0.7, 1.0); }' })); halo.renderOrder = -1; GLOBE.add(halo);

/* ---------- Fläche über dem Netz ---------- */
// aT: Stunden seit dem Start, aV: Minuten mehr als die schnellste Strecke, aE: Abstand vom Rand des Netzes (0 … 1)
const VK = 12, hv = v => 1.0 + VK * (1 - Math.exp(-v / 26));
const sfU = { uT: { value: 0 }, uM: { value: 0 }, uA: { value: 1 }, uSun: { value: sunDir }, uEnd: { value: 5 } };
const SURF = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: sfU, transparent: true, depthWrite: true, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute float aT; attribute float aV; attribute float aE; attribute vec3 aN; uniform float uM; varying float vT; varying float vVv; varying float vE; varying vec3 vN; varying vec3 vW; void main(){ vT = aT; vVv = aV; vE = aE; vN = aN; float h = mix(1.0, 1.0 + ' + VK.toFixed(1) + ' * (1.0 - exp(-aV / 26.0)), uM); vec4 w = modelMatrix * vec4(position * (' + RE.toFixed(1) + ' + h), 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float uT; uniform float uM; uniform float uA; uniform float uEnd; uniform vec3 uSun; varying float vT; varying float vVv; varying float vE; varying vec3 vN; varying vec3 vW;
float line(float v, float w){ float f = fwidth(v); return 1.0 - smoothstep(w - 0.7, w + 0.7, abs(fract(v - 0.5) - 0.5) / max(f, 1e-5)); }
float at(float v, float c, float w){ return 1.0 - smoothstep(w - 0.7, w + 0.7, abs(v - c) / max(fwidth(v), 1e-5)); }
vec3 ramp(float v){ vec3 a = vec3(0.10, 0.80, 0.50), b = vec3(0.62, 0.86, 0.36), c = vec3(0.98, 0.80, 0.30), d = vec3(0.96, 0.47, 0.22), e = vec3(0.74, 0.20, 0.36), f = vec3(0.30, 0.14, 0.42); return v < 3.0 ? mix(a, b, v / 3.0) : v < 8.0 ? mix(b, c, (v - 3.0) / 5.0) : v < 18.0 ? mix(c, d, (v - 8.0) / 10.0) : v < 35.0 ? mix(d, e, (v - 18.0) / 17.0) : mix(e, f, clamp((v - 35.0) / 45.0, 0.0, 1.0)); }
void main(){
  if (uM > 0.5) {
    vec3 N = normalize(vN), Vw = normalize(cameraPosition - vW); float l = 0.42 + 0.62 * max(dot(N, uSun), 0.0) + 0.16 * pow(1.0 - max(dot(N, Vw), 0.0), 2.0); vec3 c = ramp(vVv) * l;
    float k = max(max(at(vVv, 2.0, 0.9), at(vVv, 5.0, 0.9)), max(max(at(vVv, 10.0, 0.9), at(vVv, 20.0, 0.9)), max(at(vVv, 40.0, 0.9), at(vVv, 60.0, 0.9)))); c = mix(c, vec3(1.0), 0.6 * k);
    float a = smoothstep(0.0, 0.16, vE) * (1.0 - smoothstep(75.0, 105.0, vVv)) * uA; if (a < 0.02) discard; gl_FragColor = vec4(c, a * 0.96); return;
  }
  if (vT > uT) discard;
  float big = line(vT, 1.5), half_ = line(vT * 2.0, 0.6), f = uT - vT, edge = 1.0 - smoothstep(1.4, 3.0, f / max(fwidth(vT), 1e-5)), glow = exp(-f * 3.2);
  vec3 c = mix(vec3(0.36, 0.72, 1.0), vec3(0.75, 0.93, 1.0), glow); float a = 0.07 + 0.26 * glow; c = mix(c, vec3(0.86, 0.95, 1.0), max(big, half_ * 0.5)); a = max(a, max(big * 0.85, half_ * 0.28)); c = mix(c, vec3(1.0), edge); a = max(a, edge);
  a *= smoothstep(0.0, 0.75, vE) * uA; if (a < 0.01) discard; gl_FragColor = vec4(c, a);
}` })); SURF.frustumCulled = false; GLOBE.add(SURF);
let sfKey = '';
function updSurf() {
  const val = S.mode === 'val', on = val || S.fronts && S.mode === 'trk'; SURF.visible = on; earthU.uDim.value = val ? 0.75 : S.fronts ? 0.55 : 0.28; if (!on) return;
  sfU.uM.value = val ? 1 : 0; SURF.material.depthWrite = val; SURF.renderOrder = val ? 5 : 6; const key = [val, S.day, S.rt, S.dir, S.fl, S.tas, S.wk.toFixed(2), S.zone].join(); if (key === sfKey) return; sfKey = key;
  const r = MT.solve(O()), G = r.G, n = G.nx * G.ny, Vv = val ? MT.valley(O()) : new Float32Array(n), pos = new Float32Array(n * 3), aN = new Float32Array(n * 3), aE = new Float32Array(n), idx = new Uint32Array((G.nx - 1) * (G.ny - 1) * 6); let k = 0;
  const W = new Float32Array(n * 3);
  for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) { const q = j * G.nx + i, p = vv(r.f.at((i - G.i0) * G.st, (j - G.j0) * G.st)), h = RE + hv(Vv[q]); pos[q * 3] = p.x; pos[q * 3 + 1] = p.y; pos[q * 3 + 2] = p.z; W[q * 3] = p.x * h; W[q * 3 + 1] = p.y * h; W[q * 3 + 2] = p.z * h; aE[q] = Math.min(1, Math.min(i, G.nx - 1 - i) / 14, Math.min(j, G.ny - 1 - j) / 14); if (i && j) { const a = q - G.nx - 1, b = q - G.nx, c = q - 1; idx.set([a, b, c, b, q, c], k); k += 6; } }
  if (val) for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) { const q = j * G.nx + i, g = (x, y) => (clamp(y, 0, G.ny - 1) * G.nx + clamp(x, 0, G.nx - 1)) * 3, a = g(i - 1, j), b = g(i + 1, j), c = g(i, j - 1), d = g(i, j + 1), ux = W[b] - W[a], uy = W[b + 1] - W[a + 1], uz = W[b + 2] - W[a + 2], wx = W[d] - W[c], wy = W[d + 1] - W[c + 1], wz = W[d + 2] - W[c + 2]; let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const s = (x * pos[q * 3] + y * pos[q * 3 + 1] + z * pos[q * 3 + 2] < 0 ? -1 : 1) / (Math.hypot(x, y, z) || 1); aN[q * 3] = x * s; aN[q * 3 + 1] = y * s; aN[q * 3 + 2] = z * s; }
  const g = SURF.geometry; g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aN', new T.BufferAttribute(aN, 3)); g.setAttribute('aT', new T.BufferAttribute(G.T, 1)); g.setAttribute('aV', new T.BufferAttribute(Vv, 1)); g.setAttribute('aE', new T.BufferAttribute(aE, 1)); g.setIndex(new T.BufferAttribute(idx, 1)); sfU.uEnd.value = r.mtt.h;
}
// Höhe eines Punkts über der Kugel: im Zeit-Tal liegen die Strecken auf der Fläche
const hAt = (a, b) => { if (S.mode !== 'val') return HT; const r = MT.solve(O()); return hv(Math.max(0, MT.gAt(Object.assign({}, r.G, { T: MT.valley(O()) }), a, b))) + 0.45; };
