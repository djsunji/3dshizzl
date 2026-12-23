// Der Himmel über der Karte: Volumenwolken aus Feldern, die auf der Grafikkarte aus einzelnen Flecken entstehen, dazu Strahlströme,
// Gebiete mit Turbulenz, Vereisung und Wellen, die Tropopause, die Schicht der Karte und das Gebiet der Meldung.
// S.lift 0 … 1 zieht alles aus der flachen Karte in die Höhe.
const RAUM = group(scene), clock = { value: 0 }, LIFT = { value: 0 };
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- Flecken: { x, n (km um 12 UTC), rx, ry, a, b (km), t (km), d, k: 0 Quellwolke 1 Schicht 2 Cirrus 3 Asche 4 Sand, v, sp: um diesen Punkt drehen } ---------- */
function scatter(P, gap, r, keep) { const xs = P.map(p => p[0]), ns = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), n0 = Math.min(...ns), n1 = Math.max(...ns), R = []; for (let i = 0; i < 6000 && R.length < 260; i++) { const x = lerp(x0, x1, r()), n = lerp(n0, n1, r()); if (SW.inPoly(P, x, n) && !R.some(q => (q[0] - x) ** 2 + (q[1] - n) ** 2 < gap * gap)) R.push([x, n]); } return keep ? R.filter(() => r() < keep) : R; }
function splats(s) {
  const Z = SW.SCN[s], R = []; let sd = 7;
  for (const f of Z.F) {
    const r = rng(sd++ * 101), z0 = SW.zkm(f.base), z1 = SW.zkm(f.top), add = (x, n, rx, ry, a, d, k, o) => R.push(Object.assign({ x, n, rx, ry, a, b: z0, t: z1, d, k, v: f.v }, o));
    if (f.tc) { const c = f.c, sp = [c[0], c[1]]; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; add(c[0] + 128 * Math.cos(a), c[1] + 128 * Math.sin(a), 62, 62, 0, 1, 0, { t: z1 * lerp(0.94, 1, r()), sp, na: 1 }); } add(c[0], c[1], 330, 330, 0, 0.9, 1, { b: 0.6, t: 5.5, sp, eye: 1 }); for (let m = 0; m < 4; m++) for (let i = 0; i < 34; i++) { const q = 150 + i * 10, a = m * TAU / 4 + i * 0.105, w = lerp(76, 46, i / 34); add(c[0] + q * Math.cos(-a), c[1] + q * Math.sin(-a), w, w, 0, lerp(1, 0.8, i / 34), 0, { t: z1 * lerp(0.92, 0.5, (i / 34) ** 1.5) * lerp(0.86, 1, r()), sp, na: 1 }); if (i % 4 === 1) add(c[0] + q * Math.cos(-a), c[1] + q * Math.sin(-a), 130, 100, 0, 0.75 * (1 - i / 44), 1, { b: 0.8, t: 5, sp }); } add(c[0], c[1], 470, 470, 0, 0.8, 2, { t: 14.8, sp, eye: 1 }); continue; }
    if (f.k === 'cb') { const g = f.cov === 'FRQ' ? 88 : f.cov === 'OCNL' ? 140 : 215; for (const p of scatter(f.P, g, r)) { const w = (f.cov === 'FRQ' ? 74 : 64) * lerp(0.8, 1.2, r()); add(p[0], p[1], w, w * lerp(0.8, 1.1, r()), r() * 3, 1, 0, { t: z1 * lerp(f.top > 300 ? 0.8 : 0.66, 1, r()) }); } }
    else if (f.k === 'cld' && f.kind === 'lay') for (const p of scatter(f.P, 82, r)) add(p[0], p[1], 165 * lerp(0.8, 1.2, r()), 135, r() * 3, f.den, 1, { t: z1 * lerp(0.82, 1.03, r()) });
    else if (f.k === 'cld' && f.kind === 'ci') for (const p of scatter(f.P, 125, r)) add(p[0], p[1], 290 * lerp(0.7, 1.2, r()), 120, f.scn === 'jan' ? -0.25 : 0.9, f.den * lerp(0.6, 1, r()), 2, { t: z1 * lerp(0.95, 1.02, r()) });
    else if (f.k === 'cld') for (const p of scatter(f.P, 74, r, 0.8)) { const w = lerp(26, 46, r()); add(p[0], p[1], w, w, 0, 0.9, 0, { t: z1 * lerp(0.6, 1.1, r()) }); }
    else if (f.k === 'st') for (const p of scatter(f.P, 90, r)) add(p[0], p[1], 130, 120, 0, 0.75, 1, { b: Math.max(0.05, z0), t: Math.max(z1, 0.55) });
    else if (f.k === 'sand') for (const p of scatter(f.P, 90, r)) add(p[0], p[1], 170, 130, r() * 3, lerp(0.7, 1, r()), 4);
    else if (f.k === 'ash') { const A = SW.proj(15, 37.75), B = SW.proj(19.2, 35.8); for (let i = 0; i < 26; i++) { const u = i / 25, w = lerp(26, 120, u ** 0.8); add(lerp(A[0], B[0], u) + (r() - 0.5) * w * 0.8, lerp(A[1], B[1], u) + 46 * Math.sin(u * 2.6) + (r() - 0.5) * w * 0.6, w, w * 0.85, 0, lerp(1, 0.62, u), 3, { u }); } }
  } return R;
}
const FW = COARSE ? 640 : 1024, FH = Math.round(FW * 0.8), mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o)), FRT = [0, 1, 2].map(() => mkRT(FW, FH, { type: T.HalfFloatType }));
PU.uF0.value = FRT[0].texture; PU.uF1.value = FRT[1].texture; PU.uF2.value = FRT[2].texture;
const SPU = { uT: { value: 0 }, uPart: { value: 0 }, uOn: { value: 1 } };
const spMat = new T.ShaderMaterial({ uniforms: SPU, depthTest: false, depthWrite: false, transparent: true, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
  vertexShader: `attribute vec4 aP, aZ, aQ; attribute vec3 aV; uniform float uT; uniform int uPart; varying vec2 vQ; varying vec4 vZ; varying float vE;
void main(){ int k = int(aZ.w + 0.5); vQ = position.xy; vZ = aZ; vE = aV.z; if (k == 3) vZ.z *= 1.0 - smoothstep(0.0, 0.10, aQ.y - 0.64 - 0.07 * uT);   /* die Aschefahne wächst */ bool anv = uPart == 2 && k == 0 && aZ.y > 9.2 && aV.z < 0.5; bool on = uPart == 0 ? k == 0 : uPart == 1 ? k == 1 : (k > 1 || anv);
  if (!on) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec2 c = aP.xy; if (aQ.w > 0.5) { float a = uT * 0.28, s = sin(a), o = cos(a); vec2 d = c - aQ.yz; c = aQ.yz + vec2(o * d.x - s * d.y, s * d.x + o * d.y); }
  float s = sin(aQ.x), o = cos(aQ.x); vec2 q = position.xy * aP.zw * (anv ? 2.7 : 1.0); q = vec2(o * q.x - s * q.y, s * q.x + o * q.y); c += aV.xy * uT + q + (anv ? vec2(45.0, 14.0) : vec2(0.0)); gl_Position = vec4(c.x / ${SW.XW}.0, c.y / ${SW.NW}.0, 0.0, 1.0); }`,
  fragmentShader: `uniform int uPart; uniform float uOn; varying vec2 vQ; varying vec4 vZ; varying float vE; void main(){ float r = length(vQ); if (r > 1.0) discard; float f = 1.0 - smoothstep(0.25, 1.0, r); int k = int(vZ.w + 0.5); vec4 c = vec4(0.0); float d = vZ.z * f * uOn;
  if (uPart == 0) c = vec4(vZ.y, d, 0.0, 0.0); else if (uPart == 1) c = vec4(vZ.y, d * (vE > 0.5 ? smoothstep(0.20, 0.34, r) : 1.0), 20.0 - vZ.x, 0.0); else if (k == 0) c = vec4(0.98 * sqrt(f) * uOn, vZ.y - 0.1, 0.0, 0.0); else if (k == 2) c = vec4(d * (vE > 0.5 ? smoothstep(0.14, 0.25, r) : 1.0), vZ.y, 0.0, 0.0); else if (k == 3) c = vec4(0.0, 0.0, d, 0.0); else c = vec4(0.0, 0.0, 0.0, d); gl_FragColor = c; }` });
const spMesh = new T.Mesh(new T.BufferGeometry(), spMat); spMesh.frustumCulled = false; const spScene = new T.Scene(), spCam = new T.Camera(); spScene.add(spMesh); let spKey = '', fKey = '';
function buildSplats() {
  if (spKey === S.scn) return; spKey = S.scn; const L = splats(S.scn), N = L.length, g = new T.InstancedBufferGeometry(), A = { aP: new Float32Array(N * 4), aZ: new Float32Array(N * 4), aQ: new Float32Array(N * 4), aV: new Float32Array(N * 3) }; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  L.forEach((q, i) => { A.aP.set([q.x, q.n, q.rx, q.ry], i * 4); A.aZ.set([q.b, q.t, q.d, q.k], i * 4); A.aQ.set([q.a, q.sp ? q.sp[0] : q.u || 0, q.sp ? q.sp[1] : 0, q.sp ? 1 : 0], i * 4); A.aV.set([q.v[0], q.v[1], q.na || q.eye ? 1 : 0], i * 3); }); for (const k in A) g.setAttribute(k, new T.InstancedBufferAttribute(A[k], k === 'aV' ? 3 : 4)); g.instanceCount = N; spMesh.geometry.dispose(); spMesh.geometry = g; fKey = '';
}
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
const _cc = new T.Color();
function drawFields() { buildSplats(); const k = S.scn + S.t.toFixed(3) + S.cloud; if (k === fKey) return; fKey = k; SPU.uT.value = S.t - SW.VT; SPU.uOn.value = S.cloud ? 1 : 0; const o = renderer.getRenderTarget(), a = renderer.getClearAlpha(); renderer.getClearColor(_cc); renderer.setClearColor(0, 0); for (let i = 0; i < 3; i++) { SPU.uPart.value = i; renderer.setRenderTarget(FRT[i]); renderer.clear(); renderer.render(spScene, spCam); } renderer.setRenderTarget(o); renderer.setClearColor(_cc, a); }

/* ---------- Volumenwolken: Strahl durch den Kasten ---------- */
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const VU = { uF0: PU.uF0, uF1: PU.uF1, uF2: PU.uF2, uH: PU.uH, u3: { value: noise3() }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 50 : 84 }, uSolo: { value: 1 } };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uF0, uF1, uF2, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform float uLift, uDark, uSolo; uniform int uSteps; in vec2 vN; out vec4 outC;
const vec3 HB = vec3(100.0, 0.0, 80.0); const float YK = ${YK.toFixed(3)}, HT = ${(TOPK * YK).toFixed(2)}; vec4 A, B, C;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 uvOf(vec3 p){ return vec2(p.x / 200.0, -p.z / 160.0) + 0.5; }
// Dichte, Lage in der Wolke 0…1, Art (0 Wolke, 1 Asche, 2 Sand); p.y in voller Höhe
vec3 dens(vec3 p, bool fine){
  vec2 wq = fine ? texture(u3, p / 7.0 + 0.17).rg - 0.5 : vec2(0.0), u = uvOf(p + vec3(wq.x, 0.0, wq.y) * 1.8); A = texture(uF0, u); B = texture(uF1, u); C = texture(uF2, u); float z = p.y / YK, d = 0.0, up = 0.5, k = 0.0; if (A.y + B.y + C.x + C.z + C.w < 0.02) return vec3(0.0);
  vec4 lo = fine ? vec4(texture(u3, vec3(p.x, 3.0, p.z) / 38.0).r) : vec4(0.5); vec2 n = fine ? texture(u3, vec3(p.x, p.y * 0.8, p.z) / 11.0).rg : vec2(0.55); float n2 = fine ? texture(u3, p / 4.2 + 0.3).r : 0.5, g;
  // Schicht
  float ba = 20.0 - B.z, t = B.x + 2.4 * (n.r - 0.62) + 0.9 * (n2 - 0.5) + 1.6 * (lo.r - 0.5); g = smoothstep(ba - 0.1, ba + 0.25, z) * (1.0 - smoothstep(t - 0.6, t, z)) * smoothstep(0.12, 0.6, B.y + 0.55 * (n.r - 0.55) + 0.3 * (lo.r - 0.5)); if (g > 0.0) { d = g * 0.95; up = 0.35 + 0.65 * smoothstep(ba, t, z); }
  // Quellwolke: enger Fuss, zerfranster Turm
  float h = clamp(z / max(A.x, 0.5), 0.0, 1.2); g = smoothstep(0.35, 0.65, z) * (1.0 - smoothstep(A.x - 0.7, A.x + 0.1, z + 0.9 * (0.6 - n.r))) * smoothstep(0.0, 0.16, A.y + 0.62 * (n.r - 0.55) + 0.28 * (n2 - 0.5) - 0.30 - 0.16 * h * (1.0 - 0.6 * h)); if (g * 2.6 > d) { d = g * 2.6; up = 0.22 + 0.78 * h; }
  // Cirrus und Amboss
  float fi = fine ? texture(u3, vec3(p.x * 0.55 + p.z * 0.2, p.y * 1.6, p.z * 1.4 - p.x * 0.35) / 15.0).r : 0.5, an = smoothstep(0.45, 0.9, C.x), th = 0.35 + 0.5 * C.x + 0.9 * an; g = smoothstep(C.y - th - 0.5, C.y - th * 0.5, z + 0.7 * an * (n.r - 0.5)) * (1.0 - smoothstep(C.y - 0.15, C.y + 0.2, z + 0.5 * an * (n2 - 0.5))) * smoothstep(0.08, 0.6, C.x + 0.3 * (n.r - 0.55)) * mix(smoothstep(0.28, 0.72, fi + 0.25 * C.x), 1.0, an); float gd = g * mix(0.7, 2.2, an); if (gd > d) { d = gd; up = 0.72 + 0.28 * smoothstep(C.y - th, C.y, z); }
  // Asche: Säule am Vulkan, dann Fahne von FL100 bis FL240; Sand vom Boden bis FL120
  g = smoothstep(2.9 - 2.6 * smoothstep(0.86, 0.97, C.z), 3.3 - 2.4 * smoothstep(0.86, 0.97, C.z), z) * (1.0 - smoothstep(6.5, 7.4, z + 0.8 * (n.r - 0.5))) * smoothstep(0.10, 0.5, C.z + 0.45 * (n.r - 0.55)); if (g * 1.1 > d) { d = g * 1.1; up = smoothstep(2.8, 7.2, z); k = 1.0; }
  g = (1.0 - smoothstep(2.3, 3.7, z + 1.0 * (n.r - 0.5))) * smoothstep(0.12, 0.6, C.w + 0.35 * (n.r - 0.55)); if (g * 0.55 > d) { d = g * 0.55; up = 0.3 + 0.2 * z; k = 2.0; }
  return vec3(d, up, k);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(-HB.x, 0.0, -HB.z) - ro) / rd, b = (vec3(HB.x, HT * uLift, HB.z) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.2, 1.25), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 170; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * ${TK.toFixed(2)}) break;
    vec3 d = dens(p, true);
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.7, true).x, s2 = dens(p + sd * 1.9, true).x, s3 = dens(p + sd * 4.0, false).x, sun = exp(-(min(s1, 1.8) * 0.55 + min(s2, 1.8) * 0.75 + min(s3, 1.8) * 0.6)); float tx = texture(u3, p / 5.0 + 0.11).r * 0.6 + texture(u3, vec3(p.x, 2.0, p.z) / 24.0).r * 0.4; vec3 c = (amb * (0.44 + 0.46 * d.y) + vec3(1.0, 0.975, 0.93) * 0.62 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.74 + 0.42 * tx); if (d.z > 1.5) c *= vec3(0.93, 0.74, 0.47); else if (d.z > 0.5) c *= vec3(0.46, 0.38, 0.32); float al = 1.0 - exp(-d.x * st * 1.35); col += T * al * c; T *= 1.0 - al; }
    else if (A.y > 0.45 && p.y < 0.8) { float al = 1.0 - exp(-0.25 * st * A.y); col += T * al * vec3(0.42, 0.49, 0.60); T *= 1.0 - al; }                 // Regen
    t += st * (A.y + B.y + C.x + C.z + C.w < 0.01 ? 1.9 : d.x < 0.02 ? 1.15 : 0.9);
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

/* ---------- Gebiete als Körper: Wände mit Farbe an den Kanten, Umriss unten und oben ---------- */
const WALL_VS = 'attribute float aH; varying float vH; varying vec3 vP; void main(){ vH = aH; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const WALL_FS = 'uniform vec3 uC; uniform float uA; varying float vH; varying vec3 vP; void main(){ float e = pow(abs(vH * 2.0 - 1.0), 3.0); gl_FragColor = vec4(uC, min(uA * (0.045 + 0.30 * e), 0.5)); }';
const CAP_FS = 'uniform vec3 uC; uniform float uA; varying float vH; varying vec3 vP; void main(){ float s = step(0.80, fract((vP.x + vP.z) * 0.42)); gl_FragColor = vec4(uC, uA * (0.035 + 0.075 * s)); }';
function bodyGeo(P, y0, y1) {                                             // P: Bildpunkte [x, z]
  const n = P.length, pos = [], h = [], I = []; for (let i = 0; i <= n; i++) { const p = P[i % n]; pos.push(p[0], y0, p[1], p[0], y1, p[1]); h.push(0, 1); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); w.setAttribute('aH', new T.Float32BufferAttribute(h, 1)); w.setIndex(I);
  const c = new T.BufferGeometry(), cp = [], F = T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(p[0], p[1])), []), ci = []; for (const y of [y0, y1]) { const o = cp.length / 3; P.forEach(p => cp.push(p[0], y, p[1])); F.forEach(f => ci.push(o + f[0], o + f[1], o + f[2])); } c.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); c.setAttribute('aH', new T.Float32BufferAttribute(new Array(cp.length / 3).fill(0), 1)); c.setIndex(ci); return [w, c];
}
function body3(color, par) {
  const g = group(par || RAUM), U = { uC: { value: new T.Color(color) }, uA: { value: 1 } }, mk = (fs, o) => { const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: U, vertexShader: WALL_VS, fragmentShader: fs, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = o; m.frustumCulled = false; g.add(m); return m; }, w = mk(WALL_FS, 8), c = mk(CAP_FS, 7), l = tubes(2.2); l.renderOrder = 9; g.add(l);
  g.fill = (P, y0, y1, dash) => { const [a, b] = bodyGeo(P, y0, y1); w.geometry.dispose(); c.geometry.dispose(); w.geometry = a; c.geometry = b; tubeGeo([y0, y1].map(y => ({ p: P.map(p => V(p[0], y, p[1])), closed: true, c: color, dash: dash || 0 })), l.geometry); }; g.U = U; g.line = l; return g;
}
const BODY = { jan: null, sep: null };
const unit = P => P.map(p => [X3(p[0]), Z3(p[1])]);
// unruhige Linien in Windrichtung (Turbulenz), stehende Wellen (Gebirge)
function wavy(f, r) {
  const Z = SW.SCN[f.scn], J = Z.F.find(q => q.k === 'jet'), L = [], y0 = YF(f.base), y1 = YF(f.top), mt = f.k === 'mtw', col = colOf(f), P = f.P;
  const N = mt ? 11 : 16; for (let i = 0; i < N * 6 && L.length < N; i++) { const c = scatter(P, 1, r)[0]; if (!c) break; let d; if (mt) d = [0.5, 0.86]; else { const q = SW.nearJet(J, c[0], c[1]); d = [q.u, q.v]; if (f.id === 't4') d = [1, 0.1]; } const y = lerp(y0 + 0.5, y1 - 0.5, r()), ph = r() * 9, len = mt ? 330 : 420, p = []; for (let k = 0; k <= 60; k++) { const s = (k / 60 - 0.5) * len, x = c[0] + d[0] * s, n = c[1] + d[1] * s; if (!SW.inPoly(P, x, n)) { if (p.length > 14) break; p.length = 0; continue; } const w = mt ? 0.75 * Math.sin(s / 17) : 0.26 * Math.sin(s / 9 + ph) + 0.2 * Math.sin(s / 5.3 + 2 * ph); p.push(V(X3(x), y + w, Z3(n))); } if (p.length > 14) L.push({ p, c: col, a: 0.95, al: p.map((_, k) => k / 22 + ph) }); } return L;
}
function buildBodies(s) {
  if (BODY[s]) return BODY[s]; const G = BODY[s] = group(RAUM); G.by = {}; const r = rng(77);
  for (const f of SW.SCN[s].F) {
    if (f.k === 'jet') { G.add(G.by[f.id] = jetMesh(f)); continue; } if (!['cb', 'turb', 'ice', 'mtw', 'ash', 'sand', 'st', 'wind', 'mt'].includes(f.k)) continue;
    const b = body3(colOf(f), G); b.fill(unit(f.P), YF(f.base || 0), YF(Math.max(f.top || 25, (f.base || 0) + 6)), f.k === 'turb' || f.k === 'mtw' ? 40 : 0); G.by[f.id] = b;
    if (f.k === 'turb' || f.k === 'mtw') { const w = flowTubes(2.4, f.k === 'mtw' ? 0.5 : 0.9); tubeGeo(wavy(f, r), w.geometry); w.renderOrder = 10; b.add(w); b.flow = w; }
    if (f.k === 'ice') { const n = f.fz ? 130 : 420, p = dots(n, 4.4), a = p.geometry.attributes, c = new T.Color(f.sev === 'SEV' ? '#a97bff' : '#8fc2ff'); for (let i = 0; i < n; i++) { let q; do { q = [lerp(-SW.XW, SW.XW, r()), lerp(-SW.NW, SW.NW, r())]; } while (!SW.inPoly(f.P, q[0], q[1])); a.position.setXYZ(i, X3(q[0]), YF(lerp(f.base + 3, f.top - 3, r())), Z3(q[1])); a.color.setXYZ(i, c.r, c.g, c.b); a.aS.setX(i, lerp(0.6, 1.3, r())); } p.renderOrder = 10; b.add(p); }
  } return G;
}
/* ---------- Strahlstrom: Hülle bei 80 kt, Farbe nach dem Wind im Kern, innen laufende Linien ---------- */
const KTC = [[80, '#38a5ee'], [105, '#22b8a0'], [130, '#f2c516'], [150, '#f08a24'], [170, '#d6246e']].map(([v, c]) => [v, new T.Color(c)]);
function ktCol(v, o) { o = o || new T.Color(); for (let i = 0; i < KTC.length - 1; i++) if (v <= KTC[i + 1][0] || i === KTC.length - 2) return o.copy(KTC[i][1]).lerp(KTC[i + 1][1], clamp((v - KTC[i][0]) / (KTC[i + 1][0] - KTC[i][0]), 0, 1)); return o; }
function jetMesh(f) {
  const g = group(null), P = f.P.map(p => ({ x: X3(p[0]), z: Z3(p[1]), kt: Math.max(p[2], 80.01), fl: p[3] })), M = 24, N = P.length, pos = new Float32Array(N * M * 3), nor = new Float32Array(N * M * 3), col = new Float32Array(N * M * 3), ss = new Float32Array(N * M), I = []; let s = 0; const c = new T.Color(), L = [], CR = [[0, 0], [0.42, 0.1], [-0.42, 0.05], [0.12, 0.5], [-0.1, -0.5], [0.7, 0], [-0.7, 0]].map(() => []), OF = [[0, 0], [0.42, 0.15], [-0.42, 0.1], [0.12, 0.55], [-0.1, -0.5], [0.72, 0], [-0.72, 0]];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], p = P[i], l = Math.hypot(b.x - a.x, b.z - a.z), t = [(b.x - a.x) / l, (b.z - a.z) / l], q = SW.depth(p.kt, p.fl, 80); if (i) s += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); ktCol(p.kt, c); const w = Math.max(q.w / UK, 0.5), up = Math.max(YF(q.t) - YF(p.fl), 0.12), dn = Math.max(YF(p.fl) - YF(q.b), 0.12);
    for (let k = 0; k < M; k++) { const an = k / M * TAU, cx = Math.cos(an), cy = Math.sin(an), o = (i * M + k) * 3; pos[o] = p.x - t[1] * cx * w; pos[o + 1] = YF(p.fl) + cy * (cy > 0 ? up : dn); pos[o + 2] = p.z + t[0] * cx * w; nor[o] = -t[1] * cx; nor[o + 1] = cy * 1.6; nor[o + 2] = t[0] * cx; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; ss[i * M + k] = s; if (i < N - 1) { const e = i * M + k, n = i * M + (k + 1) % M; I.push(e, e + M, n, n, e + M, n + M); } }
    OF.forEach((h, j) => CR[j].push([V(p.x - t[1] * h[0] * w, YF(p.fl) + h[1] * (h[1] > 0 ? up : dn), p.z + t[0] * h[0] * w), c.clone(), s])); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('aC', new T.BufferAttribute(col, 3)); G.setAttribute('aS', new T.BufferAttribute(ss, 1)); G.setIndex(I);
  g.U = { uA: { value: 1 }, uT: clock }; const m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: g.U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec3 aC; attribute float aS; varying vec3 vC, vN2, vW; varying float vS; void main(){ vC = aC; vS = aS; vN2 = normalize(normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uA, uT; varying vec3 vC, vN2, vW; varying float vS; void main(){ float f = 1.0 - abs(dot(normalize(vN2), normalize(cameraPosition - vW))); float s = pow(0.5 + 0.5 * sin(vS * 0.42 - uT * 3.2), 3.0); float a = 0.16 + 0.44 * f * f + 0.09 * s; gl_FragColor = vec4(mix(vC, vec3(1.0), 0.12 * s), min(a * uA, 0.8)); }' })); m.renderOrder = 11; m.frustumCulled = false; g.add(m);
  const fl = flowTubes(2.6, 0.9); tubeGeo(CR.map((Q, j) => ({ p: Q.map(q => q[0]), cs: Q.map(q => q[1].clone().lerp(new T.Color('#ffffff'), 0.25)), c: '#fff', a: j ? 0.9 : 1, al: Q.map(q => q[2] / 11 + j * 0.37) })), fl.geometry); fl.renderOrder = 12; g.add(fl); g.flow = fl;
  const e = P[N - 1], b = P[N - 4], h = mesh(new T.ConeGeometry(1.7, 4.4, 20), new T.MeshBasicMaterial({ color: ktCol(e.kt), transparent: true }), g, [e.x, YF(e.fl), e.z]); h.quaternion.setFromUnitVectors(V(0, 1, 0), V(e.x - b.x, 0, e.z - b.z).normalize()); h.renderOrder = 12; g.tip = h; return g;
}
/* ---------- Tropopause ---------- */
const TPU = { uA: { value: 1 } }, tropM = new T.Mesh(new T.PlaneGeometry(200, 160, 89, 71).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: TPU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute float aF; varying float vF; varying vec3 vP; void main(){ vF = aF; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uA; varying float vF; varying vec3 vP; void main(){ float u = clamp((vF - 240.0) / 270.0, 0.0, 1.0); vec3 c = u < 0.5 ? mix(vec3(0.36, 0.22, 0.75), vec3(0.16, 0.62, 0.86), u * 2.0) : mix(vec3(0.16, 0.62, 0.86), vec3(0.98, 0.66, 0.22), u * 2.0 - 1.0); float fw = fwidth(vF / 50.0), l = abs(fract(vF / 50.0 + 0.5) - 0.5) / max(fw, 1e-6) + 4.0 * (1.0 - smoothstep(0.0004, 0.0015, fw)); vec2 g = abs(fract(vP.xz / 10.0) - 0.5); float gr = smoothstep(0.47, 0.5, max(g.x, g.y)); gl_FragColor = vec4(mix(c, vec3(1.0), 0.75 * (1.0 - smoothstep(0.8, 2.0, l))), uA * (0.46 + 0.4 * (1.0 - smoothstep(0.8, 2.0, l)) + 0.12 * gr)); }' })); tropM.renderOrder = 13; tropM.frustumCulled = false; RAUM.add(tropM); let tpKey = '';
function drawTrop() { tropM.visible = S.trop && S.mode !== 'sigmet'; if (!tropM.visible || tpKey === S.scn) return; tpKey = S.scn; const A = tropField(S.scn, 90, 72), p = tropM.geometry.attributes.position; for (let i = 0; i < A.length; i++) p.setY(i, YF(A[i])); p.needsUpdate = true; tropM.geometry.setAttribute('aF', new T.BufferAttribute(A, 1)); }
/* ---------- Höhenmass und Schicht der Karte ---------- */
const RUL = tubes(2.2), SLAB = tubes(2.6); RUL.renderOrder = 6; SLAB.renderOrder = 14; RAUM.add(RUL, SLAB); const RFL = [100, 200, 300, 400, 500], RP = [[-100, 80], [100, -80]];
tubeGeo(RP.flatMap(([x, z]) => [{ p: [V(x, 0, z), V(x, YF(560), z)], c: '#5a6b80' }].concat([...Array(12)].map((_, i) => ({ p: [V(x, YF(i * 50), z), V(x + (x < 0 ? 1 : -1) * (i % 2 ? 1.2 : 2.6), YF(i * 50), z)], c: '#5a6b80' })))), RUL.geometry);
const slabP = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(200, 160).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1d6fe0', transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 6; RAUM.add(m); return m; }); let slKey = '';
function drawSlab() { const L = SW.lims(S.chart, S.style), t = Math.min(L.t, 560), on = S.slab && S.mode === 'chart' && (S.view === 'sky' || S.view === 'side' || S.view === 'chart'); SLAB.visible = on; slabP[0].visible = on && L.b > 0; slabP[1].visible = on; const k = L.b + '/' + t; if (k === slKey) return; slKey = k; slabP[0].position.y = YF(L.b); slabP[1].position.y = YF(t); const q = y => [V(-100, y, -80), V(100, y, -80), V(100, y, 80), V(-100, y, 80)]; tubeGeo([L.b, t].map(v => ({ p: q(YF(v) + 0.02), closed: true, c: '#1d6fe0' })).concat([[-100, -80], [100, -80], [100, 80], [-100, 80]].map(([x, z]) => ({ p: [V(x, YF(L.b), z), V(x, YF(t), z)], c: '#1d6fe0', a: 0.6 }))), SLAB.geometry); }
/* ---------- Gebiet der Meldung ---------- */
const FIRL = tubes(3); FIRL.renderOrder = 14; scene.add(FIRL); let frKey = '';
function drawFir() { const m = S.mode === 'sigmet' ? sigOf() : null; FIRL.visible = !!m && S.lift > 0.3; if (!m || frKey === m.fir) return; frKey = m.fir; tubeGeo([{ p: SW.FIR[m.fir].P.map(p => V(X3(p[0]), 0.35, Z3(p[1]))), closed: true, c: '#2f8bff' }], FIRL.geometry); }
const SIGB = body3(HCOL.sig); SIGB.visible = false; let sgKey = ''; const sigOf = () => SW.MSG.find(m => m.id === S.sig);
function drawSig() { const m = S.mode === 'sigmet' ? sigOf() : null, on = !!m && m.k !== 'GAMET'; SIGB.visible = on; SIGB.on = on; if (!on) { sgKey = ''; return; } const t = clamp(S.t, m.a, m.b), live = S.t >= m.a - 0.01 && S.t <= m.b + 0.01; SIGB.live = live; const k = m.id + t.toFixed(3); if (k === sgKey) return; sgKey = k; const f = SW.SCN[m.scn].by[m.f], lv = m.lv ? [m.lv[0] === 'TOP' ? Math.min(f.base, 30) : m.lv[0], m.lv[1]] : [0, 40]; SIGB.fill(unit(SW.msgPoly(m, t)), YF(lv[0]) + 0.05, YF(lv[1])); }

/* ---------- Was ist zu sehen? ---------- */
function showOf(f) {                                                        // 0 … 1: Sichtbarkeit eines Gebiets im 3D-Bild
  if (S.mode === 'sigmet') return 0; if (S.mode === 'route') return SW.HZ.includes(f.k) || f.k === 'jet' ? (f.k === 'jet' ? (S.jet ? 0.45 : 0) : FLY && FLY.near.some(h => h.f === f) ? 1 : 0) : 0;
  const L = { jet: S.jet, turb: S.turb, mtw: S.turb, ice: S.ice, ash: true, sand: true }[f.k]; if (L === false) return 0;
  if (f.k === 'ash' || f.k === 'sand') return S.sel === f.id ? 1 : 0; if (!SW.onChart(f, S.chart, S.style)) return S.sel === f.id ? 0.6 : 0; return S.sel ? (S.sel === f.id ? 1.35 : 0.3) : f.k === 'cb' ? 0.65 : 0.85;
}
function updRaum() {
  LIFT.value = S.lift; PU.uLift.value = S.lift; RAUM.scale.y = Math.max(S.lift, 0.02); RAUM.visible = true; const a = smooth(S.lift, 0.05, 0.5), G = buildBodies(S.scn); for (const s in BODY) if (BODY[s]) BODY[s].visible = s === S.scn; drawTrop(); drawSlab(); drawSig(); drawFir(); RUL.visible = a > 0.05;
  for (const f of SW.SCN[S.scn].F) { const b = G.by[f.id]; if (!b) continue; const v = showOf(f) * a, d = SW.at(f, S.t); b.visible = v > 0.01; if (!b.visible) continue; b.position.set(X3(d[0]), 0, Z3(d[1])); b.U.uA.value = v; if (b.line) b.line.material.uniforms.uW.value = S.sel === f.id ? 3.6 : 2.2; if (b.flow) b.flow.visible = v > 0.25; if (b.line) b.line.visible = v > 0.12; if (b.tip) b.tip.material.opacity = Math.min(1, v); }
  if (SIGB.on) { SIGB.U.uA.value = SIGB.live ? 1.5 : 0.5; SIGB.line.material.uniforms.uW.value = SIGB.live ? 3.6 : 1.8; } TPU.uA.value = a; slabP.forEach(m => { m.material.opacity = 0.09 * a; }); SLAB.visible = SLAB.visible && a > 0.1; VU.uDark.value = PU.uDark.value = isDark() ? 1 : 0;
  PU.uPaper.value = S.mode === 'sigmet' || S.mode === 'route' ? 0.72 * (1 - 0.8 * a) : 1 - 0.92 * a; PU.uInkA.value = S.mode === 'route' ? 0.55 : 1 - 0.42 * a;
}
