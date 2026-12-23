// Globus: Erde, farbige Auflage (Werte und Abweichungen), Dunstsaum und Wolken. Erde und Wolkenhülle aus zirkulation/src/js/25-globus.js.
// Die Wolken sind ein Volumen: Ein Durchgang malt die Wolkenkarte aus Bewölkung und Regen, ein zweiter geht mit Strahlen durch die Hülle
// zwischen Boden und 17 km. Keine Kugeln (Dejans Regel).
const GLOBE = group(scene);
/* ---------- Erde ---------- */
const earthU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, tOv: { value: null }, tCM: { value: null }, uOv: { value: 0.6 }, uSun: { value: sunDir }, uReady: { value: 0 }, uNight: { value: 0 }, uDim: { value: 0 }, uSh: { value: 0.35 }, uSeason: { value: 0 }, uBlur: { value: 0 }, uSea: { value: 0 } };
const earth = new T.Mesh(new T.SphereGeometry(RE, COARSE ? 128 : 192, COARSE ? 64 : 96), new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform sampler2D tOv; uniform sampler2D tCM; uniform float uOv; uniform vec3 uSun; uniform float uReady; uniform float uNight; uniform float uDim; uniform float uSh; uniform float uSeason; uniform float uBlur; uniform float uSea;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun);
  float ndl = dot(N, L), day = smoothstep(-0.1, 0.2, ndl), w = texture2D(tWater, vUv).r * uReady;
  vec3 dc = mix(vec3(0.10, 0.2, 0.36), texture2D(tDay, vUv).rgb, uReady);
  dc = pow(dc, vec3(0.86)) * 1.08 + vec3(0.0, 0.012, 0.03) * w;
  // Wolkenschatten: Karte ein Stück zur Sonne hin verschoben gelesen
  float cs = texture2D(tCM, vUv + vec2(0.003, 0.002)).r;
  dc *= 1.0 - uSh * smoothstep(0.15, 0.8, cs);
  vec4 ov = texture2D(tOv, vUv); if (uBlur > 0.0) { vec2 b = vec2(uBlur, uBlur * 2.0); ov = ov * 0.24 + 0.12 * (texture2D(tOv, vUv + b) + texture2D(tOv, vUv - b) + texture2D(tOv, vUv + b * vec2(1.0, -1.0)) + texture2D(tOv, vUv + b * vec2(-1.0, 1.0))) + 0.07 * (texture2D(tOv, vUv + b * vec2(1.8, 0.0)) + texture2D(tOv, vUv - b * vec2(1.8, 0.0)) + texture2D(tOv, vUv + b * vec2(0.0, 1.8)) + texture2D(tOv, vUv - b * vec2(0.0, 1.8))); }
  ov.a *= mix(1.0, smoothstep(0.35, 0.65, w), uSea);   // Meerestemperatur nur auf dem Wasser
  float g = dot(dc, vec3(0.3, 0.5, 0.2));
  dc = mix(dc, vec3(g) * 0.75 + 0.05, uDim * ov.a);
  dc = mix(dc, ov.rgb * (0.70 + 0.75 * g), ov.a * uOv);
  vec3 dayC = dc * (0.34 + 0.86 * max(ndl, 0.0));
  vec3 nc = texture2D(tNight, vUv).rgb * uNight;
  float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 nightC = dc * mix(vec3(0.17, 0.2, 0.3), vec3(0.42, 0.44, 0.5), uSeason) + vec3(1.0, 0.74, 0.38) * city * 0.75;
  vec3 col = mix(nightC, dayC, day);
  vec3 H = normalize(L + V); col += vec3(1.0, 0.93, 0.8) * (pow(max(dot(N, H), 0.0), 160.0) * 0.4 + pow(max(dot(N, H), 0.0), 20.0) * 0.08) * w * day * (1.0 - ov.a * uOv);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.62 * smoothstep(-0.3, 0.35, ndl));
  gl_FragColor = vec4(col, 1.0);
}` }));
earth.renderOrder = 0; GLOBE.add(earth);
let toLoad = 2; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); dirty = true; };
const texL = new T.TextureLoader(), aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx; };
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { aniso(tx); earthU.uReady.value = 1; loaded(); }, undefined, loaded);
earthU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
// Dunstsaum ausserhalb der Erde
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.07, 128, 64), new T.ShaderMaterial({ uniforms: { uSun: { value: sunDir } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float d = -dot(normalize(vN), normalize(vV)), a = pow(smoothstep(0.0, 0.38, d), 2.4), sd = dot(normalize(vP), normalize(uSun)); gl_FragColor = vec4(mix(vec3(0.6, 0.45, 0.4), vec3(0.31, 0.56, 0.92), smoothstep(-0.2, 0.3, sd)) * a * (0.12 + 0.75 * smoothstep(-0.35, 0.45, sd)), 1.0); }' }));
halo.renderOrder = -1; GLOBE.add(halo);

/* ---------- Auflage: ein Bild 480 × 240 ---------- */
const mixC = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
const hx = (h, a) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255, a * 255]; };
const RAMP = {
  slp: [[976, hx('#1b2f9e', 1)], [990, hx('#2d63d8', 0.95)], [1002, hx('#5aa2ee', 0.8)], [1010, hx('#a9d2f4', 0.45)], [1013, hx('#ffffff', 0.12)], [1016, hx('#ffdca0', 0.5)], [1021, hx('#ff9f3f', 0.85)], [1027, hx('#ee5a24', 0.95)], [1036, hx('#b3261e', 1)]],
  sst: [[14, hx('#24308f', 1)], [18, hx('#2f6fd6', 1)], [21, hx('#39a6d8', 1)], [24, hx('#6fd0b0', 1)], [26, hx('#d9e36a', 1)], [28, hx('#f7a935', 1)], [29.5, hx('#e8501f', 1)], [31, hx('#b3161a', 1)]],
  sstA: [[-3, hx('#1a2f9c', 1)], [-1.6, hx('#2f74e0', 0.95)], [-0.7, hx('#7fbcf5', 0.8)], [-0.2, hx('#dcecfa', 0.25)], [0, hx('#ffffff', 0.08)], [0.2, hx('#fdeccb', 0.25)], [0.7, hx('#ffb765', 0.82)], [1.6, hx('#ee5a24', 0.96)], [3, hx('#a5101c', 1)]],
  tA: [[-4, hx('#1a2f9c', 1)], [-2, hx('#2f74e0', 0.95)], [-0.8, hx('#7fbcf5', 0.8)], [-0.25, hx('#dcecfa', 0.25)], [0, hx('#ffffff', 0.06)], [0.25, hx('#fdeccb', 0.25)], [0.8, hx('#ffb765', 0.82)], [2, hx('#ee5a24', 0.96)], [4, hx('#a5101c', 1)]],
  rainA: [[-6, hx('#6b3a10', 1)], [-3, hx('#a8651f', 0.97)], [-1, hx('#dba85a', 0.88)], [-0.25, hx('#f3e3bd', 0.3)], [0, hx('#ffffff', 0.05)], [0.25, hx('#cdeedd', 0.3)], [1, hx('#58c09a', 0.88)], [3, hx('#148a83', 0.97)], [6, hx('#0a4a72', 1)]],
  slpA: [[-12, hx('#3a1b8c', 1)], [-6, hx('#5a55dd', 0.95)], [-2, hx('#a3b4f6', 0.8)], [-0.5, hx('#e3e8fb', 0.25)], [0, hx('#ffffff', 0.06)], [0.5, hx('#fbe9d0', 0.25)], [2, hx('#ffc07a', 0.82)], [6, hx('#f07a22', 0.96)], [12, hx('#a83a10', 1)]],
  rain: [[0.3, hx('#e3b765', 0.42)], [1, hx('#efe0a8', 0.22)], [2.2, hx('#c5ecc4', 0.45)], [4, hx('#5cbf8b', 0.85)], [7, hx('#1f8fbf', 0.95)], [11, hx('#2350c4', 1)], [17, hx('#4b1fa0', 1)]],
};
function ramp(R, v) { if (v <= R[0][0]) return R[0][1]; for (let i = 1; i < R.length; i++) if (v <= R[i][0]) return mixC(R[i - 1][1], R[i][1], (v - R[i - 1][0]) / (R[i][0] - R[i - 1][0])); return R[R.length - 1][1]; }
const LUT = {}; for (const k in RAMP) { const R = RAMP[k], a = R[0][0], b = R[R.length - 1][0], L = []; for (let i = 0; i <= 255; i++) L.push(ramp(R, a + (b - a) * i / 255)); LUT[k] = { a, b, L }; }
const OW = 480, OH = 240, ovC = canvasTex(OW, OH), ovI = ovC.g.createImageData(OW, OH);
ovC.t.wrapS = T.RepeatWrapping; ovC.t.generateMipmaps = false; ovC.t.minFilter = T.LinearFilter; earthU.tOv.value = ovC.t; earthU.uNight.value = 0;
// Name der Farbfläche: Feld und ob es die Abweichung ist
const fieldOf = col => { const an = /A$/.test(col); return [an ? col.slice(0, -1) : col, an]; };
let ovKey = '';
function updOverlay() {
  if (inBox()) return; const col = S.col, on = col !== 'none', o = now(), key = [col, o.src, S.p.toFixed(2), o.s].join();
  earthU.uSeason.value = 0.85; earthU.uOv.value = on ? 0.9 : 0; earthU.uDim.value = on ? 0.55 : 0; earthU.uSea.value = /^sst/.test(col) ? 1 : 0; if (key === ovKey || !on) return; ovKey = key;
  const [k, an] = fieldOf(col), F = an ? NK.ano(k, o) : NK.map(k, o), D = ovI.data, { a, b, L } = LUT[col], q = 255 / (b - a);
  for (let y = 0; y < OH; y++) { const lat = 90 - (y + 0.5) / OH * 180; for (let x = 0; x < OW; x++) { const v = NK.bil(F, -180 + (x + 0.5) / OW * 360, lat), c = L[clamp(Math.round((v - a) * q), 0, 255)], i = (y * OW + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = c[3]; } }
  ovC.g.putImageData(ovI, 0, 0); ovC.t.needsUpdate = true;
}

/* ---------- Wolken ---------- */
const HI3D = renderer.capabilities.isWebGL2;
// Rauschen 48³, kachelbar: quellende Zellen und Wertrauschen (wie gemeinsam/volumenwolken.js)
function noise3() {
  const N = 48, raw = new Float32Array(N * N * N), out = new Uint8Array(N * N * N), G = [4, 8, 16].map(c => { const a = new Float32Array(c * c * c * 3); for (let i = 0; i < a.length; i++) a[i] = srnd(); return { c, a }; });
  const wor = (u, v, w, g) => { const c = g.c, x = u * c, y = v * c, z = w * c, ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z); let d = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = ((((iz + k + c) % c) * c + (iy + j + c) % c) * c + (ix + i + c) % c) * 3, a = ix + i + g.a[q] - x, b = iy + j + g.a[q + 1] - y, e = iz + k + g.a[q + 2] - z, r = a * a + b * b + e * e; if (r < d) d = r; } return 1 - Math.sqrt(d); };
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, w = z / N; raw[(z * N + y) * N + x] = wor(u, v, w, G[0]) * 0.55 + wor(u, v, w, G[1]) * 0.3 + wor(u, v, w, G[2]) * 0.15; }
  const so = Float32Array.from(raw).sort(), lo = so[Math.floor(so.length * 0.01)], hi = so[Math.floor(so.length * 0.99)]; for (let i = 0; i < raw.length; i++) out[i] = Math.round(clamp((raw[i] - lo) / (hi - lo), 0, 1) * 255);
  const t = new (T.Data3DTexture || T.DataTexture3D)(out, N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const NCY = 14, CL = { on: HI3D, k: COARSE ? 0.5 : 0.62, cloudKey: '', t: 0, last: -9 };
const covT = new T.DataTexture(new Uint8Array(120 * 61 * 4), 120, 61, T.RGBAFormat); covT.wrapS = T.RepeatWrapping; covT.magFilter = covT.minFilter = T.LinearFilter;
const orthoC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadG = new T.PlaneGeometry(2, 2), rtOpt = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false };
const cmRT = new T.WebGLRenderTarget(COARSE ? 1024 : 1536, COARSE ? 512 : 768, Object.assign({ wrapS: T.RepeatWrapping }, rtOpt)), clRT = new T.WebGLRenderTarget(4, 4, rtOpt);
const nz3 = HI3D ? noise3() : null;
const cmU = { tCov: { value: covT }, tN: { value: nz3 }, uT: { value: 0 }, uCy: { value: [...Array(NCY)].map(() => new T.Vector4(0, 1, 0, 0)) }, uMix: { value: 0 } };
const NOISE_GL = 'precision highp sampler3D; uniform sampler3D tN; float n3(vec3 p){ return texture(tN, p).r; }';
const cmMat = HI3D ? new T.ShaderMaterial({ uniforms: cmU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: NOISE_GL + `
uniform sampler2D tCov; uniform float uT; uniform vec4 uCy[${NCY}]; varying vec2 vUv;
const float PI = 3.14159265;
void main(){
  float lon = vUv.x * 2.0 * PI, lat = (vUv.y - 0.5) * PI; vec3 d = vec3(-cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
  float arm = 0.0, eye = 0.0, dry = 0.0; vec3 q = d;
  // Tiefs an der Polarfront: das Rauschen einrollen und eine Kommawolke dazulegen
  for (int i = 0; i < ${NCY}; i++) {
    vec4 c = uCy[i]; if (c.w == 0.0) continue; float R = abs(c.w), s = sign(c.w), r = acos(clamp(dot(d, c.xyz), -1.0, 1.0)) / R; if (r > 2.6) continue;
    vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), c.xyz)), n = cross(c.xyz, e); float ph = atan(dot(d, n), dot(d, e)) * s;
    float a = 2.6 * exp(-r * 1.5) * s, ca = cos(a), sa = sin(a); q = q * ca + cross(c.xyz, q) * sa + c.xyz * dot(c.xyz, q) * (1.0 - ca);
    float sp = ph + 2.1 * log(r + 0.12) + 0.6, b = cos(sp); float w = exp(-r * r * 0.42);
    arm = max(arm, smoothstep(0.30 + 0.25 * r, 1.0, b) * w * smoothstep(0.04, 0.2, r) + 0.6 * exp(-r * r * 14.0)); dry = max(dry, smoothstep(0.35, -0.6, b) * w);
  }
  vec4 k = texture2D(tCov, vUv + vec2(0.5 / 120.0, 0.0)); float cov = k.r, rain = k.g, cb = k.b;
  vec3 z = q * vec3(1.0, 1.7, 1.0);
  float f = n3(z * 0.62 + vec3(uT * 0.0016, 0.0, 0.0)) * 0.42 + n3(z * 1.37 + 0.31 + vec3(0.0, uT * 0.002, 0.0)) * 0.3 + n3(z * 3.1 + 0.67) * 0.17 + n3(z * 6.7 + 0.13) * 0.11;
  // Haufen von Gewittern: grobe Gruppen mal feine Zellen
  float grp = n3(d * 0.9 + vec3(0.17, uT * 0.003, uT * 0.002)), cell = n3(d * 4.6 + vec3(uT * 0.006, 0.4, 0.0)) * 0.6 + n3(d * 9.5 + 0.21) * 0.4;
  float fil = n3(q * 5.3 + 0.5) * 0.6 + n3(q * 11.0) * 0.4;
  float th = 0.74 - 0.58 * cov, lay = smoothstep(th, th + 0.42, f + (0.20 + 0.34 * fil) * arm - 0.20 * dry + 0.16 * (fil - 0.5));
  float tow = cb * smoothstep(0.50 - 0.34 * cb, 0.85 - 0.34 * cb, grp) * smoothstep(0.36, 0.66, cell);
  float dens = max(lay * (0.35 + 0.65 * smoothstep(0.05, 0.5, cov)), tow);
  float top = mix(0.07 + 0.08 * f + 0.12 * arm + 0.05 * rain, 0.17 + 0.25 * cell, smoothstep(0.15, 0.6, tow));
  gl_FragColor = vec4(dens, top, tow, 1.0);
}` }) : null;
const cmScene = new T.Scene(); if (cmMat) { const m = new T.Mesh(quadG, cmMat); m.frustumCulled = false; cmScene.add(m); }
earthU.tCM.value = cmRT.texture;
const clU = { tCM: { value: cmRT.texture }, tN: { value: nz3 }, uInv: { value: new T.Matrix4() }, uCam: { value: V(0, 0, 0) }, uSun: { value: sunDir }, uT: { value: 0 }, uN: { value: COARSE ? 26 : 40 }, uFade: { value: 1 } };
const clMat = HI3D ? new T.ShaderMaterial({ uniforms: clU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: NOISE_GL + `
uniform sampler2D tCM; uniform mat4 uInv; uniform vec3 uCam; uniform vec3 uSun; uniform float uT; uniform int uN; varying vec2 vP;
const float PI = 3.14159265, R0 = ${RE.toFixed(1)}, H = ${(17 * HK).toFixed(1)}, HC = ${(11.5 * HK).toFixed(1)};
vec4 cm(vec3 d){ vec2 uv = vec2(atan(d.z, -d.x) / (2.0 * PI), asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5); return textureLod(tCM, uv, 0.0); }
float dens(vec3 p, out float hh, out float tw){
  float r = length(p); vec3 d = p / r; float h = (r - R0) / H; vec4 c = cm(d); hh = h; tw = c.b;
  float lo = 0.02, top = lo + c.g * 0.92; if (h < lo * 0.6 || h > top || c.r < 0.02) return 0.0;
  // oben laufen Türme und Schichten rund aus
  float u = (h - lo) / (top - lo), pr = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.72, 1.0, u)), wid = c.r - 0.26 * u * u * u;
  float n = n3(p * 0.062 + vec3(uT * 0.002, 0.0, 0.0)) * 0.5 + n3(p * 0.17 + 0.4) * 0.30 + n3(p * 0.45 + 0.2) * 0.20;
  return clamp((wid * 1.12 - (1.0 - n) * 0.98) * 2.1, 0.0, 1.0) * pr;
}
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec4 f = uInv * vec4(vP, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uCam), ro = uCam; float b = dot(ro, rd), rr = dot(ro, ro), R1 = R0 + HC, D = b * b - rr + R1 * R1; if (D <= 0.0) { gl_FragColor = vec4(0.0); return; }
  float s = sqrt(D), t0 = max(-b - s, 0.0), t1 = -b + s; if (t1 <= 0.0) { gl_FragColor = vec4(0.0); return; }
  float D0 = b * b - rr + R0 * R0; if (D0 > 0.0) { float g = -b - sqrt(D0); if (g > 0.0) t1 = min(t1, g); }
  float dt = (t1 - t0) / float(uN), t = t0 + dt * hash12(gl_FragCoord.xy), Tr = 1.0; vec3 col = vec3(0.0); float h, w, h2, w2;
  for (int i = 0; i < 72; i++) {
    if (i >= uN || Tr < 0.03) break; vec3 p = ro + rd * t; float d = dens(p, h, w);
    if (d > 0.004) {
      vec3 N = normalize(p); float nl = dot(N, uSun), day = smoothstep(-0.12, 0.3, nl);
      float d1 = dens(p + uSun * 0.9, h2, w2), d2 = dens(p + uSun * 2.4, h2, w2), sh = exp(-(d1 * 1.3 + d2 * 2.2) * 0.75);
      vec3 lc = mix(vec3(0.42, 0.50, 0.65), vec3(1.0, 0.99, 0.97), clamp(-0.05 + 0.85 * sh + 0.5 * h, 0.0, 1.0));
      lc *= mix(vec3(0.16, 0.19, 0.29), vec3(0.62 + 0.42 * max(nl, 0.0)), day);
      float a = 1.0 - exp(-d * dt * 1.15); col += Tr * a * lc; Tr *= 1.0 - a;
    }
    t += dt;
  }
  gl_FragColor = vec4(col, 1.0 - Tr);
}` }) : null;
const clScene = new T.Scene(); if (clMat) { const m = new T.Mesh(quadG, clMat); m.frustumCulled = false; clScene.add(m); }
// Das kleine Wolkenbild wird über die Erde gelegt, unter Linien und Beschriftungen
const clQuad = new T.Mesh(quadG, new T.ShaderMaterial({ uniforms: { tC: { value: clRT.texture }, uK: { value: 1 }, uD: { value: new T.Vector2() } }, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D tC; uniform float uK; uniform vec2 uD; varying vec2 vUv; void main(){ vec4 c = texture2D(tC, vUv) * 0.28; c += 0.12 * (texture2D(tC, vUv + uD) + texture2D(tC, vUv - uD) + texture2D(tC, vUv + vec2(uD.x, -uD.y)) + texture2D(tC, vUv + vec2(-uD.x, uD.y))); c += 0.06 * (texture2D(tC, vUv + vec2(uD.x * 1.9, 0.0)) + texture2D(tC, vUv - vec2(uD.x * 1.9, 0.0)) + texture2D(tC, vUv + vec2(0.0, uD.y * 1.9)) + texture2D(tC, vUv - vec2(0.0, uD.y * 1.9))); gl_FragColor = c * uK; }' }));
clQuad.frustumCulled = false; clQuad.renderOrder = 2; clQuad.visible = false; scene.add(clQuad);
// Bewölkung aus ERA5 in der gewählten Phase
function updCov() {
  const o = now(), key = [o.src, S.p.toFixed(1), o.s].join(); if (key === CL.cloudKey) return; CL.cloudKey = key; const D = covT.image.data, C = NK.map('cloud', o), R = NK.map('rain', o);
  for (let j = 0; j < 61; j++) { const a = Math.abs(-90 + 3 * j), tr = 1 - smooth(a, 24, 36); for (let i = 0; i < 120; i++) { const q = j * 120 + i, r = clamp(R[q] / 11, 0, 1); let c = clamp((C[q] / 100 - 0.18) / 0.8, 0, 1); c *= 0.86 + 0.14 * r;
    D[q * 4] = c * 255; D[q * 4 + 1] = r * 255; D[q * 4 + 2] = clamp((R[q] - 2.4) / 6, 0, 1) * tr * 255; D[q * 4 + 3] = 255; } }
  covT.needsUpdate = true; CL.last = -9;
}
// Tiefs auf der Zugbahn: auf dem Atlantik folgen sie der Phase der NAO
const CYC = [...Array(NCY)].map((_, i) => ({ n: i < 7, lon: (i % 7) * 51 + (i < 7 ? 8 : 31) + srnd() * 16, off: -3 + 7 * srnd(), r: 0.15 + 0.07 * srnd(), v: 0.55 + 0.25 * srnd() }));
const _pv = new T.Matrix4(); let clKey = '';
function drawClouds() {
  const on = CL.on && S.clouds && !inBox(); clQuad.visible = on; earthU.uSh.value = on ? 0.3 : 0; if (!on) return; updCov(); const rt0 = renderer.getRenderTarget();
  if (CL.t - CL.last > 0.12 || CL.last < 0) {
    CL.last = CL.t; cmU.uT.value = CL.t;
    CYC.forEach((c, i) => { const lo = c.lon + c.v * CL.t * 0.6, w = ((lo + 540) % 360) - 180, la = c.n ? 51 + c.off + (isN() && w > -60 && w < 40 ? S.p * 8 * smooth(w, -60, -15) : 0) : -53 + c.off, p = P3(lo, la).normalize(); cmU.uCy.value[i].set(p.x, p.y, p.z, c.r * (c.n ? 1 : -1)); });
    renderer.setRenderTarget(cmRT); renderer.render(cmScene, orthoC); clKey = '';
  }
  const w = Math.max(2, Math.round(cv.width * CL.k)), h = Math.max(2, Math.round(cv.height * CL.k)); if (clRT.width !== w || clRT.height !== h) { clRT.setSize(w, h); clQuad.material.uniforms.uD.value.set(0.5 / w, 0.5 / h); clKey = ''; }
  camera.updateMatrixWorld(); _pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const key = _pv.elements.map(x => x.toFixed(4)).join() + sunDir.x.toFixed(3) + sunDir.y.toFixed(3);
  if (key !== clKey) { clKey = key; clU.uInv.value.copy(_pv).invert(); clU.uCam.value.copy(camera.position); clU.uN.value = Math.round((camera.position.length() < RE * 2.1 ? 68 : 40) * (COARSE ? 0.65 : 1)); clU.uT.value = CL.t; renderer.setRenderTarget(clRT); renderer.render(clScene, orthoC); }
  renderer.setRenderTarget(rt0);
}
