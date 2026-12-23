// Der Himmel: Volumenwolken aus den Feuchtefeldern eines Laufs (Europa) oder über den Alpen (Quellwolken, Gewitter, Nebel im Mittelland).
// Strahlengang nach blocking/src/js/30-raum.js.
const RAUM = group(scene), clock = { value: 0 }, LIFT = { value: 0 };
const FW = COARSE ? 640 : 1024, FH = Math.round(FW * 0.8), mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o)), FRT = [0, 1, 2].map(() => mkRT(FW, FH, { type: T.HalfFloatType }));
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = FC.rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const N3 = noise3();
const VU = { uF0: { value: FRT[0].texture }, uF1: { value: FRT[1].texture }, uF2: { value: FRT[2].texture }, uH: { value: TEX.h }, uTK: PU.uTK, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 50 : 84 }, uSolo: { value: 1 }, uWob: { value: 1.8 }, uCut: { value: 200 } };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uF0, uF1, uF2, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform float uTK, uLift, uDark, uSolo, uCut, uWob; uniform int uSteps; in vec2 vN; out vec4 outC;
const vec3 HB = vec3(100.0, 0.0, 80.0); const float YK = ${YK.toFixed(3)}, HT = ${(TOPK * YK).toFixed(2)}; vec4 A, B, C;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 uvOf(vec3 p){ return vec2(p.x / 200.0, -p.z / 160.0) + 0.5; }
// Dichte und Lage in der Wolke 0…1; p.y in voller Höhe
vec2 dens(vec3 p, bool fine){
  
  vec2 wq = fine ? texture(u3, p / vec3(9.0, 5.5, 9.0) + 0.17).rg - 0.5 : vec2(0.0), u = uvOf(p + vec3(wq.x, 0.0, wq.y) * uWob); A = texture(uF0, u); B = texture(uF1, u); C = texture(uF2, u); float z = p.y / YK, d = 0.0, up = 0.5; if (A.y + B.y + C.x < 0.02) return vec2(0.0);
  vec4 lo = fine ? vec4(texture(u3, vec3(p.x, 3.0, p.z) / 38.0).r) : vec4(0.5); vec2 n = fine ? texture(u3, vec3(p.x, p.y * 0.8, p.z) / 11.0).rg : vec2(0.55); float n2 = fine ? texture(u3, p / 4.2 + 0.3).r : 0.5, g;
  // Schicht: dünne Schichten (Nebel, Stratus) fast glatt, dicke unruhig
  float ba = 20.0 - B.z, tk = clamp((B.x - ba) / 3.0, 0.12, 1.0), t = B.x + tk * tk * 1.6 * (2.4 * (n.r - 0.62) + 0.9 * (n2 - 0.5) + 1.6 * (lo.r - 0.5)); g = smoothstep(ba - 0.1, ba + 0.25 * tk, z) * (1.0 - smoothstep(t - 0.6 * tk, t, z)) * smoothstep(0.12, 0.6, B.y + (0.55 * (n.r - 0.55) + 0.3 * (lo.r - 0.5)) * mix(0.35, 1.0, tk)); if (g > 0.0) { d = g * mix(1.7, 0.95, tk) * (1.0 + B.w); up = mix(0.42, 0.35 + 0.65 * smoothstep(ba, t, z), tk); }
  // Quellwolke: enger Fuss, zerfranster Turm
  float h = clamp(z / max(A.x, 0.5), 0.0, 1.2); g = smoothstep(0.35, 0.65, z) * (1.0 - smoothstep(A.x - 0.7, A.x + 0.1, z + 0.9 * (0.6 - n.r))) * smoothstep(0.0, 0.16, A.y + 0.62 * (n.r - 0.55) + 0.28 * (n2 - 0.5) - 0.30 - 0.16 * h * (1.0 - 0.6 * h)); if (g * 2.6 > d) { d = g * 2.6; up = 0.22 + 0.78 * h; }
  // Cirrus und Amboss
  float fi = fine ? texture(u3, vec3(p.x * 0.55 + p.z * 0.2, p.y * 1.6, p.z * 1.4 - p.x * 0.35) / 15.0).r : 0.5, an = smoothstep(0.45, 0.9, C.x), th = 0.35 + 0.5 * C.x + 0.9 * an; g = smoothstep(C.y - th - 0.5, C.y - th * 0.5, z + 0.7 * an * (n.r - 0.5)) * (1.0 - smoothstep(C.y - 0.15, C.y + 0.2, z + 0.5 * an * (n2 - 0.5))) * smoothstep(0.08, 0.6, C.x + 0.3 * (n.r - 0.55)) * mix(smoothstep(0.28, 0.72, fi + 0.25 * C.x), 1.0, an); float gd = g * mix(0.7, 2.2, an); if (gd > d) { d = gd; up = 0.72 + 0.28 * smoothstep(C.y - th, C.y, z); }
  return vec2(d, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(-HB.x, 0.0, -HB.z) - ro) / rd, b = (vec3(HB.x, HT * uLift, min(HB.z, uCut)) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.2, 1.25), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 170; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * uTK) break;
    vec2 d = dens(p, true);
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.7, true).x, s2 = dens(p + sd * 1.9, true).x, s3 = dens(p + sd * 4.0, false).x, sun = exp(-(min(s1, 1.8) * 0.55 + min(s2, 1.8) * 0.75 + min(s3, 1.8) * 0.6)); float tx = texture(u3, p / 5.0 + 0.11).r * 0.6 + texture(u3, vec3(p.x, 2.0, p.z) / 24.0).r * 0.4; vec3 c = (amb * (0.36 + 0.50 * d.y) + vec3(1.0, 0.975, 0.93) * 0.66 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.74 + 0.42 * tx); float al = 1.0 - exp(-d.x * st * 1.35); col += T * al * c; T *= 1.0 - al; }
    else if (p.y < 0.85 && (A.y > 0.45 || (B.y > 0.55 && B.x > 4.0 && B.z > 19.0))) { float q = max(A.y > 0.45 ? A.y : 0.0, 0.8 * B.y) * (0.5 + texture(u3, vec3(p.x, p.y * 0.12, p.z) / 9.0).r); float al = 1.0 - exp(-0.13 * st * q); col += T * al * vec3(0.42, 0.49, 0.60); T *= 1.0 - al; }                 // Regen
    t += st * (A.y + B.y + C.x < 0.01 ? 1.9 : d.x < 0.02 ? 1.15 : 0.9);
  }
  float op = smoothstep(0.02, 0.45, uLift) * uSolo; outC = vec4(col * op * mix(1.0, 0.72, uDark), (1.0 - T) * op);
}` });
let VRT = null, volScale = COARSE ? 0.4 : 0.55;
const volQuad = new T.Mesh(QUADG, new T.ShaderMaterial({ uniforms: { uV: { value: null }, uPx: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D uV; uniform vec2 uPx; varying vec2 vUv; void main(){ vec4 c = texture2D(uV, vUv) * 0.36; c += (texture2D(uV, vUv + vec2(uPx.x, 0.0)) + texture2D(uV, vUv - vec2(uPx.x, 0.0)) + texture2D(uV, vUv + vec2(0.0, uPx.y)) + texture2D(uV, vUv - vec2(0.0, uPx.y))) * 0.11; c += (texture2D(uV, vUv + uPx) + texture2D(uV, vUv - uPx) + texture2D(uV, vUv + vec2(uPx.x, -uPx.y)) + texture2D(uV, vUv - vec2(uPx.x, -uPx.y))) * 0.05; gl_FragColor = c; }',
  transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
volQuad.frustumCulled = false; volQuad.renderOrder = 5; scene.add(volQuad);
function volSize() { const q = volScale * Math.min(1.5, devicePixelRatio || 1), w = Math.max(64, Math.round(stage.clientWidth * q)), h = Math.max(64, Math.round(stage.clientHeight * q)); if (!VRT) VRT = mkRT(w, h); else VRT.setSize(w, h); volQuad.material.uniforms.uV.value = VRT.texture; volQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); }
function drawVol() { camera.updateMatrixWorld(); VU.uEye.value.copy(camera.position); VU.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); blit(volMat, VRT); }



/* ---------- Felder der Wolken: Quellwolken (Oberkante, Dichte), Schichten (Oberkante, Dichte, 20 − Untergrenze), Cirrus (Dichte, Oberkante) ---------- */
const HF = T.DataUtils.toHalfFloat, hfTex = (w, h) => { const t = new T.DataTexture(new Uint16Array(w * h * 4), w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
// Europa: Feuchte tief (850 hPa), Feuchte mittel (700, 500 hPa) und Regen des gezeigten Laufs; das Rauschen formt Bänder und Zellen
const GTX = hfTex(FC.UX, FC.UY), FU = { uG: { value: GTX }, u3: { value: N3 }, uPart: { value: 0 }, uW: { value: 1 } };
const fMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: FU, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'out vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler2D uG; uniform sampler3D u3; uniform int uPart; uniform float uW; in vec2 vU; out vec4 o;
void main(){ vec2 k = vec2(vU.x * 200.0, vU.y * 160.0), w = texture(u3, vec3(k / 62.0, 0.31)).rg - 0.5, w2 = texture(u3, vec3(k / 21.0, 0.63)).rg - 0.5, u = vU + (w * 11.0 + w2 * 4.0) / vec2(200.0, 160.0);
  vec4 a = texture(uG, u); float pr = a.z * a.z, n = texture(u3, vec3(k / 30.0, 0.12)).r - 0.5, n2 = texture(u3, vec3(k / 11.0, 0.44)).r - 0.5, wet = smoothstep(0.3, 2.5, pr);
  float lo = smoothstep(0.80, 0.98, a.x + 0.10 * n + 0.05 * wet), mi = smoothstep(0.74, 0.96, a.y + 0.14 * n + 0.05 * wet), hi = smoothstep(0.66, 0.96, a.y + 0.2 * n), cb = smoothstep(1.2, 5.0, pr) * uW;
  if (uPart == 0) { float c = smoothstep(0.02, 0.26, n2 + 0.5 * n - 0.10 + 0.32 * cb) * smoothstep(0.12, 0.5, cb), q = smoothstep(0.1, 0.3, n2 - 0.02) * smoothstep(0.62, 0.85, a.x) * (1.0 - mi) * 0.6; o = c > q ? vec4(10.5 * (0.8 + 0.2 * c), c, 0.0, 0.0) : vec4(2.6, q, 0.0, 0.0); }
  else if (uPart == 1) { float t = mix(1.25 + 0.3 * n, 3.4 + 4.6 * mi * (0.55 + 0.45 * smoothstep(0.5, 6.0, pr)), smoothstep(0.15, 0.5, mi)), d = max(lo * (1.0 - 0.5 * cb), mi * 0.95) * (1.0 - 0.35 * cb), ba = lo > 0.25 || pr > 0.6 ? 0.45 : mix(0.45, 2.8, smoothstep(0.25, 0.0, lo)); o = vec4(t, d, 20.0 - ba, 0.0); }
  else o = vec4(max(hi * 0.6, smoothstep(0.35, 0.8, cb) * 0.7), 10.8, 0.0, 0.0);
  float e = min(min(vU.x, 1.0 - vU.x), min(vU.y, 1.0 - vU.y)), f = smoothstep(0.0, 0.02, e); if (uPart == 2) o.x *= f; else o.y *= f; }` });
let fKey = '';
function skyFields() {
  const R = R0(), m = S.tru ? 50 : S.mem, k = S.cas + m; if (!R || k === fKey) return; fKey = k; const L = ['rl', 'rm', 'ra'].map(f => FC.upsample(R.F[f][m])), D = GTX.image.data;
  for (let j = 0; j < FC.UY; j++) for (let i = 0; i < FC.UX; i++) { const o = ((FC.UY - 1 - j) * FC.UX + i) * 4, q = j * FC.UX + i; for (let c = 0; c < 3; c++) D[o + c] = HF(L[c][q]); } GTX.needsUpdate = true; FU.uW.value = S.cas === 'heat' ? 1 : 0.55;
  for (let i = 0; i < 3; i++) { FU.uPart.value = i; blit(fMat, FRT[i]); }
}

/* ---------- Wolken über den Alpen, auf der CPU, damit auch die Gitterzellen sie zählen können ---------- */
// cu: Quellwolken über den Kämmen, ein Gewitter südlich des Gotthards. fog: Hochnebel im Mittelland und in der Po-Ebene, Oberkante 850 m.
const AGX = 200, AGY = 160, ATX = [0, 1, 2].map(() => hfTex(AGX, AGY)), FOGT = 0.85, CBP = FC.aProj(9.35, 46.2);
const vnoise = (() => { const r = FC.rng(21), G = new Float32Array(4096).map(() => r()), at = (i, j) => G[((j & 63) << 6) | (i & 63)]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); }; })();
const hS = (x, n) => { let s = 0; for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) s += hAl(clamp(x + a, -133, 133), clamp(n + b, -106, 106)); return s / 5; };
function cuAt(x, n) {                                                       // [Bedeckung 0…1, Oberkante km]
  const d = Math.hypot(x - CBP[0], n - CBP[1]) + 5 * (vnoise(x / 6 + 9, n / 6) - 0.5); if (d < 13) return [smooth(13 - d, 0, 5), 11.2 * (0.86 + 0.14 * smooth(13 - d, 0, 9)), 1];
  const h = hS(x, n), v = 0.62 * vnoise(x / 9, n / 9 + 3) + 0.38 * vnoise(x / 4 + 7, n / 4), c = smooth(v + 0.24 * smooth(h, 0.5, 1.9), 0.62, 0.8); return [c * smooth(h, 0.35, 1.0), 2.9 + 1.5 * c + 0.45 * h, 0];
}
const fogAt = (x, n) => { const h = hAl(x, n); return h < FOGT - 0.02 && (n > -18 - 0.2 * x ? n > 5 : n < -45) ? 1 : 0; };
let aKey = '';
function alpFields() {
  const k = S.sky + (HG.al ? 1 : 0); if (k === aKey || !HG.al) return; aKey = k; const [A, B, C3] = ATX.map(t => t.image.data); A.fill(0); B.fill(0); C3.fill(0); const lo = HF(20 - 0.38);
  for (let j = 0; j < AGY; j++) for (let i = 0; i < AGX; i++) { const x = ((i + 0.5) / AGX - 0.5) * FC.AW, n = ((j + 0.5) / AGY - 0.5) * FC.AH, o = (j * AGX + i) * 4, e = smooth(Math.min(FC.AW / 2 - Math.abs(x), FC.AH / 2 - Math.abs(n)), 0, 5);
    if (S.sky === 'cu') { const q = cuAt(x, n); A[o] = HF(q[1]); A[o + 1] = HF(q[0] * e * (q[2] ? 1 : 0.75)); const d = Math.hypot(x - CBP[0] - 9, (n - CBP[1]) * 1.3); C3[o] = HF(0.85 * smooth(34 - d, 0, 20)); C3[o + 1] = HF(11.6); }
    else if (S.sky === 'fog') { B[o] = HF(FOGT); B[o + 1] = HF(e * fogAt(x, n)); B[o + 2] = lo; B[o + 3] = HF(5); } } ATX.forEach(t => { t.needsUpdate = true; });
}
const useSky = al => { const L = al ? ATX : FRT.map(r => r.texture); VU.uF0.value = L[0]; VU.uF1.value = L[1]; VU.uF2.value = L[2]; VU.uH.value = al ? TEX.ah : TEX.h; VU.uWob.value = al ? 1.8 : 6; };
const skyOn = () => S.mode === 'grid' ? !!S.sky && S.cell === 0 && !!HG.al && S.view !== 'side' : S.mode === 'ens' && S.view === 'sky' && RDY();
