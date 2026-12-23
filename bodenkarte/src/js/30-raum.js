// Der Himmel über der Karte: Volumenwolken aus den Flecken in SY.sky (die Grafikkarte zeichnet daraus Felder), Frontflächen,
// Luftteilchen im Wind, Marke mit Pfeilen. S.lift 0 … 1 zieht alles aus der flachen Karte in die Höhe, S.rel hebt das Druckrelief.
// Wolken nach sigwx/src/js/30-raum.js.
const RAUM = group(scene), clock = { value: 0 }, LIFT = { value: 0 }, rng = SY.rng;
const FW = COARSE ? 640 : 1024, FH = Math.round(FW * 0.8), mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o)), FRT = [0, 1, 2].map(() => mkRT(FW, FH, { type: T.HalfFloatType }));
PU.uF0.value = FRT[0].texture; PU.uF1.value = FRT[1].texture; PU.uF2.value = FRT[2].texture;
const SPU = { uT: { value: 0 }, uPart: { value: 0 }, uOn: { value: 1 }, uFog: { value: 0 }, uCv: { value: 0 } };
// Tagesgang wie in SY: m 1 Nebel, m 2 Gewitter
const spMat = new T.ShaderMaterial({ uniforms: SPU, depthTest: false, depthWrite: false, transparent: true, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
  vertexShader: `attribute vec4 aP, aZ; attribute vec2 aQ, aV; uniform float uT, uFog, uCv; uniform int uPart; varying vec2 vQ; varying vec4 vZ;
void main(){ int k = int(aZ.w + 0.5); vQ = position.xy; vZ = aZ; if (aQ.y > 1.5) { if (k == 0) vZ.y = aZ.x + (aZ.y - aZ.x) * (0.12 + 0.88 * uCv); vZ.z *= smoothstep(0.02, k == 0 ? 0.2 : 0.6, uCv); } else if (aQ.y > 0.5) vZ.z *= uFog;
  bool anv = uPart == 2 && k == 0 && vZ.y > 9.2; bool on = uPart == 0 ? k == 0 : uPart == 1 ? k == 1 : (k == 2 || anv); if (!on) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float s = sin(aQ.x), o = cos(aQ.x), g = anv ? 2.5 * smoothstep(9.2, 10.4, vZ.y) : 1.0; vec2 q = position.xy * aP.zw * g; q = vec2(o * q.x - s * q.y, s * q.x + o * q.y); vec2 c = aP.xy + aV * uT + q + (anv ? vec2(45.0, 14.0) : vec2(0.0)); gl_Position = vec4(c.x / ${SY.XW}.0, c.y / ${SY.NW}.0, 0.0, 1.0); }`,
  fragmentShader: `uniform int uPart; uniform float uOn; varying vec2 vQ; varying vec4 vZ; void main(){ float r = length(vQ); if (r > 1.0) discard; float f = 1.0 - smoothstep(0.25, 1.0, r); int k = int(vZ.w + 0.5); vec4 c; float d = vZ.z * f * uOn;
  if (uPart == 0) c = vec4(vZ.y, d, 0.0, 0.0); else if (uPart == 1) c = vec4(vZ.y, d, 20.0 - vZ.x, 0.0); else if (k == 0) c = vec4(0.98 * sqrt(f) * uOn, vZ.y - 0.1, 0.0, 0.0); else c = vec4(d, vZ.y, 0.0, 0.0); gl_FragColor = c; }` });
const spMesh = new T.Mesh(new T.BufferGeometry(), spMat); spMesh.frustumCulled = false; const spScene = new T.Scene(), spCam = new T.Camera(); spScene.add(spMesh); let spKey = '', fKey = '';
function buildSplats() {
  if (spKey === S.scn) return; spKey = S.scn; const L = SY.sky(S.scn), N = L.length, g = new T.InstancedBufferGeometry(), A = { aP: new Float32Array(N * 4), aZ: new Float32Array(N * 4), aQ: new Float32Array(N * 2), aV: new Float32Array(N * 2) }; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  L.forEach((q, i) => { A.aP.set([q.x, q.n, q.rx, q.ry], i * 4); A.aZ.set([q.b, q.t, q.d, q.k], i * 4); A.aQ.set([q.a, q.m], i * 2); A.aV.set(q.v, i * 2); }); for (const k in A) g.setAttribute(k, new T.InstancedBufferAttribute(A[k], A[k].length / N)); g.instanceCount = N; spMesh.geometry.dispose(); spMesh.geometry = g; fKey = '';
}
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
const _cc = new T.Color();
function drawFields() { buildSplats(); const k = S.scn + S.t.toFixed(3) + S.cloud; if (k === fKey) return; fKey = k; SPU.uT.value = S.t; SPU.uFog.value = SY.fogF(S.t); SPU.uCv.value = SY.cvF(S.t); SPU.uOn.value = S.cloud ? 1 : 0; const o = renderer.getRenderTarget(), a = renderer.getClearAlpha(); renderer.getClearColor(_cc); renderer.setClearColor(0, 0); for (let i = 0; i < 3; i++) { SPU.uPart.value = i; renderer.setRenderTarget(FRT[i]); renderer.clear(); renderer.render(spScene, spCam); } renderer.setRenderTarget(o); renderer.setClearColor(_cc, a); }

/* ---------- Volumenwolken: Strahl durch den Kasten ---------- */
// Fenster: in der Ansicht an der Marke bleiben die Wolken und Flächen zwischen Kamera und Marke weg (x, z, halbe Breite, an)
const WIN = { value: new T.Vector4(0, 0, 11, 0) };
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const N3 = noise3();
const VU = { uF0: PU.uF0, uF1: PU.uF1, uF2: PU.uF2, uH: PU.uH, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 50 : 84 }, uSolo: { value: 1 }, uCut: PU.uCut, uWin: WIN };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uF0, uF1, uF2, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform vec4 uWin; uniform float uLift, uDark, uSolo, uCut; uniform int uSteps; in vec2 vN; out vec4 outC;
const vec3 HB = vec3(100.0, 0.0, 80.0); const float YK = ${YK.toFixed(3)}, HT = ${(TOPK * YK).toFixed(2)}; vec4 A, B, C;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 uvOf(vec3 p){ return vec2(p.x / 200.0, -p.z / 160.0) + 0.5; }
// Dichte und Lage in der Wolke 0…1; p.y in voller Höhe
float win(vec3 p){ return uWin.w < 0.5 ? 1.0 : 1.0 - smoothstep(-0.9, 0.0, p.z - uWin.y) * (1.0 - smoothstep(-1.2, 0.0, abs(p.x - uWin.x) - uWin.z - 0.45 * (p.z - uWin.y))); }
vec2 dens(vec3 p, bool fine){
  float wn = win(p); if (wn < 0.01) { A = B = C = vec4(0.0); return vec2(0.0); }
  vec2 wq = fine ? texture(u3, p / 7.0 + 0.17).rg - 0.5 : vec2(0.0), u = uvOf(p + vec3(wq.x, 0.0, wq.y) * 1.8); A = texture(uF0, u); B = texture(uF1, u); C = texture(uF2, u); float z = p.y / YK, d = 0.0, up = 0.5; if (A.y + B.y + C.x < 0.02) return vec2(0.0);
  vec4 lo = fine ? vec4(texture(u3, vec3(p.x, 3.0, p.z) / 38.0).r) : vec4(0.5); vec2 n = fine ? texture(u3, vec3(p.x, p.y * 0.8, p.z) / 11.0).rg : vec2(0.55); float n2 = fine ? texture(u3, p / 4.2 + 0.3).r : 0.5, g;
  // Schicht: dünne Schichten (Nebel, Stratus) fast glatt, dicke unruhig
  float ba = 20.0 - B.z, tk = clamp((B.x - ba) / 3.0, 0.12, 1.0), t = B.x + tk * (2.4 * (n.r - 0.62) + 0.9 * (n2 - 0.5) + 1.6 * (lo.r - 0.5)); g = smoothstep(ba - 0.1, ba + 0.25 * tk, z) * (1.0 - smoothstep(t - 0.6 * tk, t, z)) * smoothstep(0.12, 0.6, B.y + (0.55 * (n.r - 0.55) + 0.3 * (lo.r - 0.5)) * mix(0.35, 1.0, tk)); if (g > 0.0) { d = g * mix(1.7, 0.95, tk); up = mix(0.8, 0.35 + 0.65 * smoothstep(ba, t, z), tk); }
  // Quellwolke: enger Fuss, zerfranster Turm
  float h = clamp(z / max(A.x, 0.5), 0.0, 1.2); g = smoothstep(0.35, 0.65, z) * (1.0 - smoothstep(A.x - 0.7, A.x + 0.1, z + 0.9 * (0.6 - n.r))) * smoothstep(0.0, 0.16, A.y + 0.62 * (n.r - 0.55) + 0.28 * (n2 - 0.5) - 0.30 - 0.16 * h * (1.0 - 0.6 * h)); if (g * 2.6 > d) { d = g * 2.6; up = 0.22 + 0.78 * h; }
  // Cirrus und Amboss
  float fi = fine ? texture(u3, vec3(p.x * 0.55 + p.z * 0.2, p.y * 1.6, p.z * 1.4 - p.x * 0.35) / 15.0).r : 0.5, an = smoothstep(0.45, 0.9, C.x), th = 0.35 + 0.5 * C.x + 0.9 * an; g = smoothstep(C.y - th - 0.5, C.y - th * 0.5, z + 0.7 * an * (n.r - 0.5)) * (1.0 - smoothstep(C.y - 0.15, C.y + 0.2, z + 0.5 * an * (n2 - 0.5))) * smoothstep(0.08, 0.6, C.x + 0.3 * (n.r - 0.55)) * mix(smoothstep(0.28, 0.72, fi + 0.25 * C.x), 1.0, an); float gd = g * mix(0.7, 2.2, an); if (gd > d) { d = gd; up = 0.72 + 0.28 * smoothstep(C.y - th, C.y, z); }
  return vec2(d * wn, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(-HB.x, 0.0, -HB.z) - ro) / rd, b = (vec3(HB.x, HT * uLift, min(HB.z, uCut)) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.2, 1.25), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 170; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * ${TK.toFixed(2)}) break;
    vec2 d = dens(p, true);
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.7, true).x, s2 = dens(p + sd * 1.9, true).x, s3 = dens(p + sd * 4.0, false).x, sun = exp(-(min(s1, 1.8) * 0.55 + min(s2, 1.8) * 0.75 + min(s3, 1.8) * 0.6)); float tx = texture(u3, p / 5.0 + 0.11).r * 0.6 + texture(u3, vec3(p.x, 2.0, p.z) / 24.0).r * 0.4; vec3 c = (amb * (0.44 + 0.46 * d.y) + vec3(1.0, 0.975, 0.93) * 0.62 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.74 + 0.42 * tx); float al = 1.0 - exp(-d.x * st * 1.35); col += T * al * c; T *= 1.0 - al; }
    else if (p.y < 0.85 && (A.y > 0.45 || (B.y > 0.55 && B.x > 4.0 && B.z > 19.0))) { float q = max(A.y > 0.45 ? A.y : 0.0, 0.8 * B.y) * (0.5 + texture(u3, vec3(p.x, p.y * 0.12, p.z) / 3.0).r); float al = 1.0 - exp(-0.22 * st * q); col += T * al * vec3(0.42, 0.49, 0.60); T *= 1.0 - al; }                 // Regen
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


/* ---------- Frontflächen: Kaltfront 1:80 steil nach hinten, Warmfront 1:150 flach nach vorn, Okklusion hebt den Fuss ---------- */
const SLOPE = { c: 80, w: 150 }, SHU = { uA: { value: 1 }, uCut: PU.uCut }, SHT = group(RAUM), MX = 26, SN = 60;
function sheet(k) {
  const pos = new Float32Array((SN + 1) * (MX + 1) * 3), I = []; for (let i = 0; i < SN; i++) for (let j = 0; j < MX; j++) { const a = i * (MX + 1) + j, b = a + MX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(k === 'c' ? '#2f7df0' : '#ee3f56') }, uA: SHU.uA, uCut: SHU.uCut, uWin: WIN }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uC; uniform vec4 uWin; uniform float uA, uCut; varying vec3 vP; void main(){ if (uWin.w > 0.5 && vP.z > uWin.y && abs(vP.x - uWin.x) < uWin.z + 0.45 * (vP.z - uWin.y)) discard; if (vP.z > uCut || abs(vP.x) > 100.0 || abs(vP.z) > 80.0) discard; float km = vP.y / ${YK.toFixed(2)}, f = fract(km), w = fwidth(km) * 1.3, l = 1.0 - smoothstep(0.0, w, min(f, 1.0 - f)), e = smoothstep(fwidth(vP.z) * 5.0, fwidth(vP.z) * 2.0, abs(vP.z - uCut)); gl_FragColor = vec4(uC, uA * (uCut < 100.0 ? 0.09 + 0.14 * l + 0.95 * e : 0.24 + 0.32 * l)); }` })); m.renderOrder = 8; m.frustumCulled = false; SHT.add(m); return m;
}
const SHC = {};
function drawSheets() {
  const on = (S.sheet || S.view === 'cut') && S.lift > 0.1 && S.mode !== 'plot'; SHT.visible = on; if (!on) return; const need = {};
  for (const f of SY.SCN[S.scn].fr) for (const k of f.k === 'o' ? ['c', 'w'] : SLOPE[f.k] ? [f.k] : []) need[S.scn + f.id + k] = [f, k];
  for (const id in SHC) SHC[id].visible = !!need[id];
  for (const id in need) {
    const [f, k] = need[id], m = SHC[id] || (SHC[id] = sheet(k)), t = +S.t.toFixed(2); if (m._t === t) continue; m._t = t; const P = SY.line(f, t), n = P.length - 1, a = m.geometry.attributes.position, top = 6.5, side = k === 'c' ? -1 : 1, q0 = P[0], q1 = P[n], ml = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), M = [-(q1[1] - q0[1]) / ml, (q1[0] - q0[0]) / ml];
    for (let i = 0; i <= SN; i++) { const u = i / SN * n, e = Math.min(n - 1, Math.floor(u)), p = [lerp(P[e][0], P[e + 1][0], u - e), lerp(P[e][1], P[e + 1][1], u - e)], A = P[Math.max(0, e - 4)], B = P[Math.min(n, e + 5)], l = Math.hypot(B[0] - A[0], B[1] - A[1]), N = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], h0 = f.k === 'o' ? 4.6 * (1 - i / SN) + 0.05 : 0.05;
      for (let j = 0; j <= MX; j++) { const w = j / MX, z = lerp(h0, top, w), d = (z - h0) * SLOPE[k], b = 0.75 * w, x = lerp(N[0], M[0], b), y = lerp(N[1], M[1], b), c = Math.hypot(x, y) || 1; a.setXYZ(i * (MX + 1) + j, X3(p[0] + x / c * d * side), z * YK, Z3(p[1] + y / c * d * side)); } } a.needsUpdate = true;
  }
}
/* ---------- Linie des Schnitts auf dem Boden ---------- */
const CUTL = tubes(3); CUTL.renderOrder = 12; RAUM.add(CUTL); let cutK = null;
function drawCut() { const on = S.view === 'cut' && S.mode === 'chart'; PU.uCut.value = on ? Z3(S.cn) : 200; CUTL.visible = on; WIN.value.set(X3(S.px), Z3(S.pn) - 0.6, 11, S.view === 'spot' && S.mode === 'chart' ? 1 : 0); if (on && cutK !== S.cn) { cutK = S.cn; const p = []; for (let i = 0; i <= 160; i++) { const x = lerp(-SY.XW, SY.XW, i / 160); p.push(V(X3(x), hMap(x, S.cn) * TK + 0.15, Z3(S.cn))); } tubeGeo([{ p, c: '#d6246e' }], CUTL.geometry); } }

/* ---------- Luft in Bewegung: kurze Bänder, die mit dem Wind laufen; Farbe nach der Geschwindigkeit ---------- */
const FN = COARSE ? 420 : 760, FL = 13, WG = { k: '', u: null, v: null }, FP = [], fr = rng(91);
const KTC = [[0, '#6aa9e8'], [20, '#21b6a8'], [40, '#f2b705'], [60, '#ef6c1a'], [85, '#d6246e']].map(([v, c]) => [v, new T.Color(c)]);
function ktCol(v, o) { for (let i = 0; i < KTC.length - 1; i++) if (v <= KTC[i + 1][0] || i === KTC.length - 2) return o.copy(KTC[i][1]).lerp(KTC[i + 1][1], clamp((v - KTC[i][0]) / (KTC[i + 1][0] - KTC[i][0]), 0, 1)); return o; }
// Wind auf dem Druckgitter: geostrophisch, in engen Tiefs gedämpft, am Boden zum tiefen Druck gedreht und gebremst
function windGrid() {
  const t = tq(), k = S.scn + t + S.flow + !!HG; if (WG.k === k) return; WG.k = k; const { nx, ny } = SY.G, A = SY.grid(S.scn, t); if (!WG.u) { WG.u = new Float32Array(nx * ny); WG.v = new Float32Array(nx * ny); }
  const hx = 2 * SY.XW / (nx - 1), sfc = S.flow === 'sfc'; for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = j * nx + i, x = -SY.XW + i * hx, n = SY.NW - j * hx, px = (A[o + 1] - A[o - 1]) / (2 * hx), pn = (A[o - nx] - A[o + nx]) / (2 * hx), g = Math.hypot(px, pn) || 1e-9, lat = SY.unproj(x, n)[1]; let kt = SY.geoKt(g * SY.scale(x, n), lat); kt = 75 * Math.tanh(kt / 75); let ux = -pn / g, un = px / g;
    if (sfc) { const wet = SY.water ? SY.water(x, n) : false, a = (wet ? 10 : 30) * DEG, c = Math.cos(a), s = Math.sin(a); kt *= wet ? 0.7 : 0.5; [ux, un] = [ux * c - un * s, ux * s + un * c]; } WG.u[o] = ux * kt; WG.v[o] = un * kt; }
}
const flowG = new T.BufferGeometry(); { const n = FN * FL * 2; flowG.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); flowG.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 4), 4)); const I = []; for (let p = 0; p < FN; p++) for (let i = 0; i < FL - 1; i++) { const a = (p * FL + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } flowG.setIndex(I); }
const flowM = new T.Mesh(flowG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 vC; void main(){ gl_FragColor = vC; }' })); flowM.frustumCulled = false; flowM.renderOrder = 11; scene.add(flowM);
const born = p => { p.x = lerp(-SY.XW, SY.XW, fr()) * 0.99; p.n = lerp(-SY.NW, SY.NW, fr()) * 0.99; p.age = 0; p.life = 3 + 4 * fr(); p.T = []; }; for (let i = 0; i < FN; i++) { const p = {}; born(p); p.age = p.life * fr(); FP.push(p); }
let flT = 0;
function stepFlow(dt, k) {
  const on = S.flow !== 'off' && S.mode === 'chart'; flowM.visible = on; if (!on) return; windGrid(); flT += dt; const { nx, ny } = SY.G, P = flowG.attributes.position, C = flowG.attributes.aC, co = new T.Color(), rec = flT > 0.045; if (rec) flT = 0; const w0 = phone() ? 0.42 : 0.24;
  FP.forEach((p, m) => {
    p.age += dt; let i = (p.x + SY.XW) / (2 * SY.XW) * (nx - 1), j = (SY.NW - p.n) / (2 * SY.NW) * (ny - 1); if (p.age > p.life || i < 1 || j < 1 || i > nx - 2 || j > ny - 2) { born(p); return; } i = Math.round(i); j = Math.round(j); const u = WG.u[j * nx + i], v = WG.v[j * nx + i], kt = Math.hypot(u, v), q = 5.2 * dt * (k || 1);
    p.x += u * q; p.n += v * q; const y = relAt(p.x, p.n) + (S.lift > 0.5 ? (S.flow === 'sfc' ? 0.35 : 0.75) : 0.3); if (rec || !p.T.length) { p.T.unshift([X3(p.x), y, Z3(p.n)]); if (p.T.length > FL) p.T.pop(); } else p.T[0] = [X3(p.x), y, Z3(p.n)];
    ktCol(kt, co); const fade = Math.min(1, p.age * 2, (p.life - p.age) * 2); for (let e = 0; e < FL; e++) { const a = p.T[Math.min(e, p.T.length - 1)], b = p.T[Math.min(e + 1, p.T.length - 1)], c = p.T[Math.max(0, Math.min(e, p.T.length - 1) - 1)], dx = c[0] - b[0], dz = c[2] - b[2], l = Math.hypot(dx, dz) || 1, h = w0 * (1 - e / FL), o = (m * FL + e) * 2, al = fade * (1 - e / (FL - 1)) * 0.95; P.setXYZ(o, a[0] - dz / l * h, a[1], a[2] + dx / l * h); P.setXYZ(o + 1, a[0] + dz / l * h, a[1], a[2] - dx / l * h); C.setXYZW(o, co.r, co.g, co.b, al); C.setXYZW(o + 1, co.r, co.g, co.b, al); }
  }); P.needsUpdate = C.needsUpdate = true;
}

/* ---------- Marke: Nadel, Pfeile für Kräfte und Wind ---------- */
const MK = group(scene), pin = group(MK), pinM = new T.MeshStandardMaterial({ color: COL.mk, emissive: COL.mk, emissiveIntensity: 0.35, roughness: 0.5 });
mesh(new T.CylinderGeometry(0.09, 0.09, 3, 10), pinM, pin, [0, 1.5, 0]); mesh(new T.SphereGeometry(0.55, 24, 16), pinM, pin, [0, 3.2, 0]); const ring = mesh(new T.TorusGeometry(1, 0.12, 10, 48), pinM, pin, [0, 0.1, 0], [Math.PI / 2, 0, 0]);
const ARR = { geo: arrow(COL.geo, 0.34), sfc: arrow(COL.sfc, 0.34), pgf: arrow(COL.pgf, 0.3), cor: arrow(COL.cor, 0.3), fri: arrow('#8a5a12', 0.3) }, AE = {}; for (const k in ARR) { MK.add(ARR[k]); ARR[k].visible = false; ARR[k].userData.mat.depthTest = false; }
// Kräfte als Pfeile in kt: Druckkraft = f·V(geostrophisch), Corioliskraft = f·V, Reibung = Rest
function forces(w) {
  const pg = [-w.up[0], -w.up[1]], A = SY.vec(1, w.to), B = SY.vec(1, w.sto), rt = v => [v[1], -v[0]], g = Math.min(w.geo, 95), s = g * (w.wet ? 0.7 : 0.5), P = pg.map(v => v * g), cg = rt(A).map(v => v * g), cs = rt(B).map(v => v * s);
  return { pgf: P, geoCor: cg, sCor: cs, fri: [-(P[0] + cs[0]), -(P[1] + cs[1])], A, B, g, s };
}
function updMark() {
  const on = S.mk && S.mode === 'chart'; MK.visible = on; for (const k in ARR) AE[k] = null; if (!on) return; const x = X3(S.px), z = Z3(S.pn), y = relAt(S.px, S.pn); pin.position.set(x, y, z); const flat = S.lift < 0.3 && S.rel < 0.3; pin.children[0].visible = pin.children[1].visible = !flat; ring.scale.setScalar((phone() ? 1.7 : 1.1) * (hid() ? 1.7 : 1));
  const w = SY.wind(S.scn, tq(), S.px, S.pn), F = forces(w), ZM = S.view === 'chart' ? S.zm : 1, K = 0.24 / Math.sqrt(ZM) * (ZM < 0.4 ? 1.5 : 1), pxu = flat ? stage.clientHeight / (2 * Math.tan(camera.fov * DEG / 2) * Math.max(20, camPose('chart').p.y)) : 0, off = d => pxu ? (Math.abs(d.x) * 52 + Math.abs(d.z) * 15) / pxu : 0.8, set = (k, v, h) => { const L = Math.hypot(v[0], v[1]); ARR[k].visible = L > 1; if (L <= 1) return; const a = V(x, y + 0.9 + (h || 0), z), d = V(v[0], 0, -v[1]).multiplyScalar(K); ARR[k].set(a, d, Math.max(2.4, d.length())); AE[k] = a.clone().add(d.normalize().multiplyScalar(Math.max(2.4, L * K) + off(d))); }; for (const k in ARR) ARR[k].visible = false;
  if (S.arr === 'wind') { set('geo', F.A.map(v => v * Math.min(w.kt, 95)), 0.2); set('sfc', F.B.map(v => v * Math.min(w.sfc, 95))); }
  else if (S.arr === 'force') { set('pgf', F.pgf); set('cor', F.geoCor); set('geo', F.A.map(v => v * F.g), 0.1); }
  else if (S.arr === 'fric') { set('pgf', F.pgf); set('cor', F.sCor); set('fri', F.fri); set('sfc', F.B.map(v => v * F.s), 0.1); }
  { const b = S.arr === 'fric' ? w.sto + 225 : w.to + 180, q = SY.vec(1, b), d = V(q[0], 0, -q[1]); AE.name = flat ? V(x, y + 1, z).add(d.multiplyScalar(off(d) + 1.6)) : null; }
  MK.userData.w = w;
}
function updRaum() {
  LIFT.value = S.lift; PU.uLift.value = S.lift; PU.uRel.value = S.rel; pressTex(); RAUM.scale.y = Math.max(S.lift, 0.02); const a = smooth(S.lift, 0.05, 0.5); SHU.uA.value = a; drawSheets(); drawCut(); updMark(); VU.uDark.value = PU.uDark.value = isDark() ? 1 : 0; VU.uSolo.value = 1 - S.rel;
  PU.uPaper.value = 1 - 0.92 * a; PU.uInkA.value = 1 - 0.25 * a * (1 - S.rel);
}
