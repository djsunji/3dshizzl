// Der Himmel über der Karte: Volumenwolken des Sturms (Augenwand, Spiralarme, Schirm aus Cirrus) und der ERA5-Bewölkung ringsum,
// Schnittwand mit dem warmen Kern, Luftteilchen am Boden, in der Höhe und im Schnitt, Marke. Strahlengang nach blocking/src/js/30-raum.js.
// Die Form des Sturms ist gezeichnet (Auge und Arme sind kleiner als das ERA5-Gitter); sie muss zu arm() und tower() in 05-rechnen.js passen.
const RAUM = group(scene), clock = { value: 0 }, LIFT = { value: 0 };
const mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = MC.rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const N3 = noise3();
/* ---------- Volumenwolken ---------- */
// uA: Mitte x, z, Stärke, Auge; uB: Oberkante km, Drehung, Blende, Grösse (1 = Medicane). uP, uQ: zweiter Sturm (Hurrikan zum Vergleich)
// uWin: Fenster zum Flugzeug (x, z, halbe Breite, an); uCut: nur Wolken nördlich davon; uAmb: Bewölkung ringsum aus ERA5
const V4 = () => ({ value: new T.Vector4() });
const VU = { uG0: PU.uG0, uG1: PU.uG1, uH: PU.uH, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 56 : 92 }, uSolo: { value: 1 }, uCut: { value: 200 }, uTop: { value: TOPK }, uAmb: { value: 1 }, uFair: { value: 0 }, uA: V4(), uB: V4(), uP: V4(), uQ: V4(), uWin: V4(), uFine: { value: 1 }, uBox: { value: new T.Vector4(-HX, HX, -HZ, HZ) } };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uG0, uG1, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform vec4 uA, uB, uP, uQ, uWin, uBox; uniform float uLift, uDark, uSolo, uCut, uTop, uAmb, uFair, uFine; uniform int uSteps; in vec2 vN; out vec4 outC; ${GLU}
const float YK = ${YK.toFixed(3)}, KS = ${MC.KS}; float RN;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 uvOf(vec3 p){ return vec2(p.x / ${(2 * HX).toFixed(1)}, -p.z / ${(2 * HZ).toFixed(1)}) + 0.5; }
float win(vec3 p){ return uWin.w < 0.5 ? 1.0 : 1.0 - smoothstep(-0.5, 0.0, p.z - uWin.y) * (1.0 - smoothstep(-0.8, 0.0, abs(p.x - uWin.x) - uWin.z - 0.45 * (p.z - uWin.y))); }
float armF(float r, float th, float ph){ float a = th + log(max(r, 8.0) / 30.0) / KS - ph; return smoothstep(0.15, 0.95, 0.62 * cos(a) + 0.38 * cos(2.0 * a + 1.1)); }
float gmax, up, d0;
void put(float g, float u){ if (g > d0) { d0 = g; up = u; } }
void storm(vec3 p, vec4 A, vec4 B, bool fine){
  vec2 q = p.xz - A.xy; float k = 20.0 / B.w, r = length(q) * k; if (r > 330.0 || A.z * B.z < 0.02) return; float z = p.y / YK, s = A.z, e = A.w;
  // Grobes Rauschen mit dem Wirbel verdreht, feines nur mitgedreht: Arme laufen spiralig, Türme bleiben rund
  float a0 = log(max(r, 14.0) / 30.0) * 1.1 - B.y, c = cos(a0), n0 = sin(a0), cr = cos(-B.y), sr = sin(-B.y), sc = mix(1.0, B.w, 0.45); vec3 w = vec3(c * q.x - n0 * q.y, p.y, n0 * q.x + c * q.y) / sc, w2 = vec3(cr * q.x - sr * q.y, p.y, sr * q.x + cr * q.y) / sc; vec2 n = texture(u3, vec3(w2.x, w2.y * 0.55, w2.z) / 3.3 + 0.13).rg; float big = texture(u3, vec3(w.x, 2.0, w.z) / 7.0).r, nf = fine ? texture(u3, vec3(w2.x, w2.y * 1.0, w2.z) / 1.25 + 0.37).r : 0.5;
  float r1 = r + (n.r - 0.6) * 12.0 + (big - 0.6) * 22.0, th = atan(-q.y, q.x) + (n.g - 0.55) * 0.35;
  float rw = r1 - 2.3 * max(z - 3.0, 0.0) * e, wall = exp(-pow((rw - 46.0) / 20.0, 2.0)) * mix(0.55, 1.0, e), fill = (1.0 - e) * (1.0 - smoothstep(40.0, 75.0, r1)) * 0.7, ar = armF(r1, th, B.y) * smoothstep(45.0, 80.0, r1) * (1.0 - 0.85 * smoothstep(90.0, 230.0, r1)) * (1.0 - smoothstep(230.0, 300.0, r1));
  float T = clamp(max(max(wall, fill), ar) * mix(0.35, 1.0, s) * B.z, 0.0, 1.0); { float ce = smoothstep(0.50, 0.68, texture(u3, vec3(w2.x, 5.0, w2.z) / 11.0).r + 0.25 * (n.r - 0.6)), gr = smoothstep(0.55, 0.97, s); T = max(T * mix(ce, 1.0, gr), ce * (1.0 - smoothstep(70.0, 210.0, r1)) * smoothstep(0.05, 0.5, s) * (1.0 - gr) * B.z); } float eyeC = e * (1.0 - smoothstep(16.0, 30.0, r));
  float top = mix(4.0, B.x + 0.4, smoothstep(0.15, 0.6, T)) * (1.0 - 0.32 * smoothstep(80.0, 190.0, r1)) - 1.1 * (1.0 - T), h = clamp(z / top, 0.0, 1.0);
  float g = smoothstep(0.3, 0.8, z) * (1.0 - smoothstep(top - 0.9, top + 0.2, z + 3.6 * (0.68 - n.r) + 1.1 * (0.58 - nf))) * smoothstep(0.16, 0.40, T + 0.50 * (n.r - 0.62) + (0.45 + 0.75 * smoothstep(60.0, 130.0, r)) * (big - 0.62) + 0.22 * (nf - 0.58) - 0.12 * h) * (1.0 - eyeC); put(g * 3.0, 0.2 + 0.8 * h); RN = max(RN, T * (1.0 - eyeC));
  // Ausfluss: Cirrus-Schirm mit Loch über dem Auge, Fäden nach aussen
  float sh = s * B.z * (1.0 - smoothstep(90.0, 270.0, r + (big - 0.6) * 190.0)) * smoothstep(0.35, 0.8, s) * (1.0 - e * (1.0 - smoothstep(38.0, 62.0, r1))), fi = texture(u3, vec3(w.x, p.y * 1.5, w.z * 1.6) / 6.0).r; g = smoothstep(B.x - 1.5, B.x - 0.7, z + (n.g - 0.5)) * (1.0 - smoothstep(B.x - 0.3, B.x + 0.1, z)) * smoothstep(0.30, 0.95, sh * (0.55 + 0.45 * smoothstep(60.0, 170.0, r)) + 1.1 * (fi - 0.62)); put(g * 0.55, 0.95);
  // tiefe Wolken: im Auge ein paar flache, aussen Schauerwolken
  float lo = max(eyeC * 0.55, s * smoothstep(70.0, 130.0, r) * (1.0 - smoothstep(220.0, 320.0, r)) * 0.5) * B.z; g = smoothstep(0.4, 0.6, z) * (1.0 - smoothstep(1.1, 2.0, z + (0.6 - n.r))) * smoothstep(0.30, 0.55, lo + 1.1 * (texture(u3, vec3(w.x, 1.0, w.z * 1.5) / 3.6).r - 0.60) + 0.45 * (n.g - 0.55)); put(g * 1.3, 0.40 + 0.25 * z);
}
vec2 dens(vec3 p, bool fine){
  float wn = win(p); d0 = 0.0; up = 0.5; RN = 0.0; if (wn < 0.01) return vec2(0.0); storm(p, uA, uB, fine); if (uP.z > 0.0) storm(p, uP, uQ, fine); float z = p.y / YK, near = 1.0 - uA.z * uB.z * (1.0 - smoothstep(170.0, 330.0, length(p.xz - uA.xy) * 20.0));
  if (uAmb > 0.01 && near > 0.02) {
    vec2 w = (texture(u3, vec3(p.x, 1.0, p.z) / 13.0).rg - 0.55) * 1.6, u = uvOf(p + vec3(w.x, 0.0, w.y) * 2.0), e = min(u, 1.0 - u); vec4 b = texture(uG1, gu(u)), a = texture(uG0, gu(u)); float f = uAmb * near * smoothstep(0.0, 0.02, min(e.x, e.y)), pr = a.a * a.a, lc = b.r * f, mc = b.g * f, hc = a.b * f;
    vec2 n = texture(u3, vec3(p.x, p.y * 0.8, p.z) / 4.6).rg; float nb = texture(u3, vec3(p.x, 3.0, p.z) / 17.0).r - 0.6, nf = fine ? texture(u3, p / 1.5 + 0.3).r : 0.5;
    float cb = smoothstep(1.2, 5.0, pr) * f, t = mix(1.9 + 1.2 * nb, 7.0, cb); put(smoothstep(0.35, 0.6, z) * (1.0 - smoothstep(t - 0.9, t + 0.2, z + 1.2 * (0.6 - n.r) * (1.0 + 2.0 * cb))) * smoothstep(0.42, 0.62, max(lc * 0.72, cb) + 0.75 * (n.r - 0.6) + 0.35 * nb + 0.22 * (nf - 0.55)) * 1.7, 0.25 + 0.7 * clamp(z / t, 0.0, 1.0)); RN = max(RN, 0.7 * cb);
    put(smoothstep(3.4, 3.9, z) * (1.0 - smoothstep(4.6, 5.4, z + 0.8 * (0.6 - n.r))) * smoothstep(0.45, 0.8, mc * 0.8 + 0.7 * (n.g - 0.55) + 0.5 * nb) * 0.7, 0.7);
    float fi = texture(u3, vec3(p.x * 0.6 + p.z * 0.3, p.y, p.z * 1.7 - p.x * 0.5) / 9.0).r; put(smoothstep(7.4, 7.9, z) * (1.0 - smoothstep(8.3, 8.8, z)) * smoothstep(0.55, 1.0, hc * 0.8 + 0.8 * (fi - 0.55) + 0.4 * nb) * 0.4, 0.95);
  }
  if (uFair > 0.01) { vec2 n = texture(u3, vec3(p.x, p.y * 0.8, p.z) / 12.0).rg; float nb = texture(u3, vec3(p.x, 3.0, p.z) / 27.0).r - 0.6; put(smoothstep(0.4, 0.6, z) * (1.0 - smoothstep(1.0, 2.0, z + (0.6 - n.r))) * smoothstep(0.46, 0.62, uFair * near * 0.42 + 0.8 * (n.r - 0.58) + 0.7 * nb) * 1.5, 0.3 + 0.35 * z); }
  return vec2(d0 * wn, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(uBox.x, 0.0, uBox.z) - ro) / rd, b = (vec3(uBox.y, uTop * YK * uLift, min(uBox.w, uCut)) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.055, 0.85), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 190; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * ${TK.toFixed(2)}) break;
    vec2 d = dens(p, true); float rain = RN;
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.22, true).x, s2 = dens(p + sd * 0.65, false).x, s3 = dens(p + sd * 1.5, false).x, sun = exp(-(min(s1, 1.8) * 0.55 + min(s2, 1.8) * 0.75 + min(s3, 1.8) * 0.6)); float tx = texture(u3, p / 1.6 + 0.11).r * 0.6 + texture(u3, vec3(p.x, 2.0, p.z) / 7.0).r * 0.4; vec3 c = (amb * (0.36 + 0.50 * d.y) + vec3(1.0, 0.975, 0.93) * 0.66 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.74 + 0.42 * tx); float al = 1.0 - exp(-d.x * st * 3.6); col += T * al * c; T *= 1.0 - al; }
    else if (p.y < 0.2 && rain > 0.4) { float al = 1.0 - exp(-1.1 * st * rain * (0.5 + texture(u3, vec3(p.x, p.y * 0.12, p.z) / 1.1).r)); col += T * al * vec3(0.42, 0.49, 0.60); T *= 1.0 - al; }
    t += st * (d.x < 0.02 ? 1.1 + 0.004 * t : 0.85);
  }
  float op = smoothstep(0.02, 0.45, uLift) * uSolo; outC = vec4(col * op * mix(1.0, 0.72, uDark), (1.0 - T) * op);
}` });
let VRT = null, volScale = COARSE ? 0.42 : 0.6;
const volQuad = new T.Mesh(QUADG, new T.ShaderMaterial({ uniforms: { uV: { value: null }, uPx: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D uV; uniform vec2 uPx; varying vec2 vUv; void main(){ vec4 c = texture2D(uV, vUv) * 0.36; c += (texture2D(uV, vUv + vec2(uPx.x, 0.0)) + texture2D(uV, vUv - vec2(uPx.x, 0.0)) + texture2D(uV, vUv + vec2(0.0, uPx.y)) + texture2D(uV, vUv - vec2(0.0, uPx.y))) * 0.11; c += (texture2D(uV, vUv + uPx) + texture2D(uV, vUv - uPx) + texture2D(uV, vUv + vec2(uPx.x, -uPx.y)) + texture2D(uV, vUv - vec2(uPx.x, -uPx.y))) * 0.05; gl_FragColor = c; }',
  transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
volQuad.frustumCulled = false; volQuad.renderOrder = 5; scene.add(volQuad);
function volSize() { const q = volScale * Math.min(1.5, devicePixelRatio || 1), w = Math.max(64, Math.round(stage.clientWidth * q)), h = Math.max(64, Math.round(stage.clientHeight * q)); if (!VRT) VRT = mkRT(w, h); else VRT.setSize(w, h); volQuad.material.uniforms.uV.value = VRT.texture; volQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); }
function drawVol() { camera.updateMatrixWorld(); VU.uEye.value.copy(camera.position); VU.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); blit(volMat, VRT); }

/* ---------- Schnitt durch das Zentrum von West nach Ost: Temperatur gegen die Umgebung ---------- */
const WALL_H = 14, wallC = canvasTex(1024, 256), wall = new T.Mesh(new T.PlaneGeometry(1, WALL_H * YK), new T.MeshBasicMaterial({ map: wallC.t, transparent: true, side: T.DoubleSide, depthWrite: false })); wall.renderOrder = 8; wall.visible = false; scene.add(wall); let wallK = '';
const AMAX = () => real() ? 4 : 6, anomC = a => { const u = clamp(a / AMAX(), -1, 1), k = Math.abs(u), c = u > 0 ? [222, 52, 30] : [28, 92, 214]; return c.map(v => Math.round(lerp(246, v, Math.pow(k, 0.7)))); };
const zOf = p => 44.33 * (1 - Math.pow(p / 1013.25, 0.1903)), HWK = () => 340;      // halbe Breite der Wand (km)
// Abweichung (K) an (km östlich des Zentrums, Höhe km): aus ERA5 oder aus dem idealen Sturm
function anomAt(o, r, z) {
  if (!real()) return MC.anomI(o, Math.abs(r), z); const W = W0(), T0 = W.slT; let i = 0; while (i < T0.length - 2 && T0[i + 1] <= S.t) i++; const f = clamp((S.t - T0[i]) / (T0[i + 1] - T0[i]), 0, 1), u = clamp((r + 700) / 25, 0, 55.999), a = Math.floor(u), L = W.slP; let j = 0; while (j < L.length - 2 && zOf(L[j + 1]) > z) j++; const v = clamp((zOf(L[j]) - z) / (zOf(L[j]) - zOf(L[j + 1])), 0, 1), g = (A, x, y) => A[y * 57 + x], b = A => lerp(lerp(g(A, a, j), g(A, a + 1, j), u - a), lerp(g(A, a, j + 1), g(A, a + 1, j + 1), u - a), v); return lerp(b(W.F.sl[i]), b(W.F.sl[i + 1]), f);
}
function drawWall(g, W, H, o, solid) {
  const w = 128, h = 40, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), R = HWK(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = anomAt(o, (i / (w - 1) * 2 - 1) * R, (1 - (j + 0.5) / h) * WALL_H), k = anomC(a), m = (j * w + i) * 4; im.data[m] = k[0]; im.data[m + 1] = k[1]; im.data[m + 2] = k[2]; const zk = (1 - (j + 0.5) / h) * WALL_H, rk = Math.abs(i / (w - 1) * 2 - 1); im.data[m + 3] = solid ? 255 : Math.round(255 * (real() ? 1 - smooth(zk, 7.8, 9.6) : 1) * (1 - smooth(rk, 0.7, 1)) * clamp(0.10 + Math.abs(a) / AMAX() * 0.8, 0, 0.76)); } q.putImageData(im, 0, 0);
  g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H);
}

/* ---------- Luftteilchen: kurze Bänder. Boden und 300 hPa mit dem Wind, im Schnitt der Kreislauf des Sturms ---------- */
const FN = COARSE ? 420 : 800, FL = 13, FP = [], fr = MC.rng(91);
const KTC = [[0, '#8cc4ff'], [20, '#21b6a8'], [40, '#f2b705'], [60, '#ef6c1a'], [90, '#d6246e']].map(([v, c]) => [v, new T.Color(c)]);
function ktCol(v, o) { for (let i = 0; i < KTC.length - 1; i++) if (v <= KTC[i + 1][0] || i === KTC.length - 2) return o.copy(KTC[i][1]).lerp(KTC[i + 1][1], clamp((v - KTC[i][0]) / (KTC[i + 1][0] - KTC[i][0]), 0, 1)); return o; }
const CIRC = { in: new T.Color('#1f8bff'), up: new T.Color('#ff8a1f'), out: new T.Color('#b06bff'), eye: new T.Color('#ff3d6e') };
const flowG = new T.BufferGeometry(); { const n = FN * FL * 2; flowG.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); flowG.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 4), 4)); const I = []; for (let p = 0; p < FN; p++) for (let i = 0; i < FL - 1; i++) { const a = (p * FL + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } flowG.setIndex(I); }
const flowM = new T.Mesh(flowG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 vC; void main(){ gl_FragColor = vC; }' })); flowM.frustumCulled = false; flowM.renderOrder = 11; scene.add(flowM);
let NOW = null, NV2 = null;                                                 // Sturm im Bild, idealer Wirbel
const circOn = () => S.mode === 'engine' && S.view === 'cut' && S.g > 0.8;
function born(p) {
  p.T = []; p.age = 0; p.life = 3 + 4 * fr(); p.w = -1;
  if (circOn()) { p.eye = fr() < 0.10 * (NOW ? NOW.e : 0); p.th = TAU * fr(); p.u = fr(); p.life = p.eye ? 5 : 7; p.age = p.life * p.u; p.b = 0.7 + 0.6 * fr(); return; }
  if (NOW && (S.view === 'eye' || S.mode === 'port' || S.mode === 'engine') && fr() < 0.8) { const r = 420 * Math.sqrt(fr()), a = TAU * fr(); p.x = NOW.x + r * Math.cos(a); p.n = NOW.n + r * Math.sin(a); } else { p.x = lerp(-MC.XW, MC.XW, fr()) * 0.98; p.n = lerp(-MC.NW, MC.NW, fr()) * 0.98; }
}
for (let i = 0; i < FN; i++) { const p = {}; born(p); p.age = p.life * fr(); FP.push(p); }
let flT = 0, flowKey = ''; const _fc = new T.Color();
function stepFlow(dt) {
  const ci = circOn(), id = !real(), sfc = S.flow === 'sfc', on = ci || (S.flow !== 'off' && ready() && S.view !== 'cut'); flowM.visible = on; flowM.renderOrder = !ci && (sfc || id) ? 4 : 11; if (!on) return; const fk = [S.mode, S.flow, S.view, S.cas, ci].join(); if (fk !== flowKey) { flowKey = fk; for (const p of FP) { born(p); if (!ci) p.age = p.life * fr() * 0.5; } }
  flT += dt; const P = flowG.attributes.position, C = flowG.attributes.aC, rec = flT > 0.045; if (rec) flT = 0; const close = S.view === 'eye' || S.view === 'field' || S.mode === 'engine' || S.view === 'air', w0 = (phone() ? 0.30 : 0.19) * (close ? 0.36 : 1), G2 = GTX[2].image.data, W = real() ? W0() : null, iA = W ? Math.min(W.F.us.length - 2, Math.floor(S.t / 3)) : 0, fA = W ? clamp(S.t / 3 - iA, 0, 1) : 0, near = close ? 0.36 : 1, o0 = NOW || { x: 0, n: 0 };
  FP.forEach((p, m) => {
    if (ci && m % 5 > 2) { for (let e = 0; e < FL * 2; e++) C.setW(m * FL * 2 + e, 0); return; } p.age += dt; if (p.age > p.life) { born(p); if (ci) { p.age = 0; p.u = 0; } else return; } let kt = 0, pos;
    if (ci) {                                                              // Kreislauf: hinein, hinauf in der Augenwand, oben hinaus; im Auge langsam sinkend
      const u = p.age / p.life, top = o0.top - 0.8; let r, z, sp; if (p.eye) { r = 14 * p.b; z = lerp(top * 0.8, 1.5, u); sp = 0.5; _fc.copy(CIRC.eye); } else if (u < 0.4) { const q = u / 0.4; r = lerp(260 * p.b, 47, 1 - (1 - q) * (1 - q)); z = 0.35 + 0.25 * p.b; sp = 1.4 + 2.6 * q; _fc.copy(CIRC.in); } else if (u < 0.68) { const q = (u - 0.4) / 0.28; z = lerp(0.6, top, q); r = 47 + 2.3 * Math.max(0, z - 3) * o0.e + 10 * (p.b - 1); sp = 3.4 - 1.6 * q; _fc.copy(CIRC.up); } else { const q = (u - 0.68) / 0.32; r = lerp(62, 270 * p.b, q); z = top + 0.5 * p.b; sp = 1.2 * (1 - q) - 0.35 * q; _fc.copy(CIRC.out); }
      p.th += sp * dt * 0.9; const x = o0.x + r * Math.cos(p.th), n = o0.n + r * Math.sin(p.th); pos = [X3(x), Math.max(z * YK, gndY(x, n) + 0.06), Z3(n)];
    } else {
      let u, v; if (Math.abs(p.x) > MC.XW * 0.985 || Math.abs(p.n) > MC.NW * 0.985) { born(p); return; }
      if (id) { const w = NV2 ? MC.wind(NV2, p.x - o0.x, p.n - o0.n, o0.q ? o0.q.tx * S.spd : 0, o0.q ? o0.q.tn * S.spd : 0) : [0, 0]; u = w[0]; v = w[1]; }
      else if (sfc) { const f = k => lerp(MC.bil(W.F[k][iA], MC.GX, MC.GY, p.x, p.n), MC.bil(W.F[k][iA + 1], MC.GX, MC.GY, p.x, p.n), fA); u = f('us') * MC.KTS; v = f('vs') * MC.KTS; }
      else { const i = Math.round((p.x + MC.XW) / (2 * MC.XW) * (MC.UX - 1)), j = Math.round((MC.NW - p.n) / (2 * MC.NW) * (MC.UY - 1)), o = (j * MC.UX + i) * 4; u = T.DataUtils.fromHalfFloat(G2[o + 2]) * MC.KTS; v = T.DataUtils.fromHalfFloat(G2[o + 3]) * MC.KTS; }
      kt = Math.hypot(u, v); const q = (sfc || id ? 6.5 : 3) * dt * near; p.x += u * q; p.n += v * q; const y = S.rel > 0.01 ? relAt(p.x, p.n) + 0.4 : sfc || id ? gndY(p.x, p.n) + (close ? 0.09 : 0.25) : S.view === 'map' ? 0.3 : 9.2 * YK; pos = [X3(p.x), y, Z3(p.n)]; if (!sfc && !id) kt *= 0.62; ktCol(kt, _fc);
    }
    if (rec || !p.T.length) { p.T.unshift(pos); if (p.T.length > FL) p.T.pop(); } else p.T[0] = pos;
    const fade = Math.min(1, p.age * 2, (p.life - p.age) * 2) * (ci && !p.eye && p.age / p.life < 0.4 ? 0.62 : 1), ww = ci ? 0.06 * (phone() ? 1.5 : 1) : w0;
    for (let e = 0; e < FL; e++) { const a = p.T[Math.min(e, p.T.length - 1)], b = p.T[Math.min(e + 1, p.T.length - 1)], c = p.T[Math.max(0, Math.min(e, p.T.length - 1) - 1)]; let dx = c[0] - b[0], dz = c[2] - b[2]; if (ci) { dz = c[1] - b[1]; } const l = Math.hypot(dx, dz) || 1, h = ww * (1 - e / FL), o = (m * FL + e) * 2, al = fade * (1 - e / (FL - 1)) * 0.95; if (ci) { P.setXYZ(o, a[0] - dz / l * h, a[1] + dx / l * h, a[2]); P.setXYZ(o + 1, a[0] + dz / l * h, a[1] - dx / l * h, a[2]); } else { P.setXYZ(o, a[0] - dz / l * h, a[1], a[2] + dx / l * h); P.setXYZ(o + 1, a[0] + dz / l * h, a[1], a[2] - dx / l * h); } C.setXYZW(o, _fc.r, _fc.g, _fc.b, al); C.setXYZW(o + 1, _fc.r, _fc.g, _fc.b, al); }
  }); P.needsUpdate = C.needsUpdate = true;
}

/* ---------- Marke, Flugplatz mit Piste und Windpfeil, Bahn des idealen Sturms ---------- */
const MK = group(scene), pin = group(MK), pinM = new T.MeshStandardMaterial({ color: COL.mk, emissive: COL.mk, emissiveIntensity: 0.35, roughness: 0.5 });
mesh(new T.CylinderGeometry(0.06, 0.06, 2, 10), pinM, pin, [0, 1, 0]); mesh(new T.SphereGeometry(0.36, 24, 16), pinM, pin, [0, 2.2, 0]); const ring = mesh(new T.TorusGeometry(0.8, 0.09, 10, 48), pinM, pin, [0, 0.1, 0], [Math.PI / 2, 0, 0]);
pin.traverse(o => { o.renderOrder = 18; });
const FLD = group(scene), RWS = group(FLD), windA = arrow('#ffd23f', 0.05), PTRK = tubes(3.2); FLD.add(windA); PTRK.renderOrder = 6; scene.add(PTRK); FLD.visible = PTRK.visible = false; let fldK = '', ptK = '';
const over = o => { o.traverse(q => { if (q.isMesh) { q.renderOrder = 19; q.material.transparent = true; q.material.depthTest = false; } }); return o; };
function buildField() { if (fldK === S.apt) return; fldK = S.apt; while (RWS.children.length) RWS.remove(RWS.children[0]); for (const [, q] of MC.PORTS[S.apt].rw) { const c = canvasTex(64, 512), g = c.g; g.fillStyle = '#2b3038'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#fff'; for (let i = 60; i < 460; i += 44) g.fillRect(29, i, 6, 26); for (const y of [12, 476]) for (let x = 6; x < 60; x += 9) g.fillRect(x, y, 5, 24); c.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(0.2, 1.7).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: c.t }), RWS); m.rotation.y = -q * DEG; m.position.y = RWS.children.length * 0.004; } over(RWS); }
function updMark() {
  const on = S.mk && S.mode === 'wx'; MK.visible = on; if (on) { pin.position.set(X3(S.px), relAt(S.px, S.pn), Z3(S.pn)); const flat = S.view === 'map', k = S.view === 'eye' ? 0.45 : 1; pin.children[0].visible = pin.children[1].visible = !flat; pin.scale.setScalar(k * (phone() ? 1.5 : 1)); ring.scale.setScalar(hid() ? 1.7 : 1); }
  const pt = S.mode === 'port'; FLD.visible = PTRK.visible = pt; if (!pt) return; buildField(); const q = NOW.q, A = q.A; FLD.position.set(X3(A.x), gndY(A.x, A.y) + 0.12, Z3(A.y)); const w = MC.dirOf ? (q.dd + 180) * DEG : 0, L = 0.35 + q.ff / 40; windA.set(V(-Math.sin(w) * L / 2, 0.35, Math.cos(w) * L / 2), V(Math.sin(w), 0, -Math.cos(w)), L); over(windA); windA.visible = q.ff > 3; FLD.scale.setScalar(S.view === 'map' ? 2.6 : 1.25);
  const k = [S.apt, S.off, S.spd].join(); if (k !== ptK) { ptK = k; const L2 = []; for (let t = -15; t <= 15; t++) { const c = MC.pass(S.apt, S.off, S.force, S.spd, t); L2.push(V(X3(c.cx), 0.14, Z3(c.cn))); } tubeGeo([{ p: L2, c: COL.trk, dash: 40 }], PTRK.geometry); }
}
const BIGX = MC.proj(6.6, 38.6);                                            // Platz für den Hurrikan zum Vergleich
function updRaum() {
  NOW = ready() ? cur() : null; NV2 = S.mode === 'port' ? MC.FORCE[S.force] : S.mode === 'engine' && NOW ? MC.mkV(NOW.v, lerp(70, 40, NOW.e), 1.35) : null;
  LIFT.value = PU.uLift.value = S.lift; PU.uRel.value = S.rel; sheet.visible = S.rel > 0.01 && real() && WXR(); VU.uDark.value = PU.uDark.value = isDark() ? 1 : 0; PU.uInkA.value = real() ? 1 : 0;
  const o = NOW, c = o ? Z3(o.n) : 0; if (o) { VU.uA.value.set(X3(o.x), c, S.cloud || !real() ? o.s : 0, o.e); VU.uB.value.set(o.top, o.ph, o.fade, 1); PU.uC.value.set(X3(o.x), c, clamp(o.s * (S.mode === 'engine' ? o.v / 60 : 1), 0, 1) * o.fade, 0); } else { VU.uA.value.z = 0; PU.uC.value.z = 0; }
  const big = S.mode === 'engine' && S.big; if (big) { VU.uP.value.set(X3(BIGX[0]), Z3(BIGX[1]), 1, 1); VU.uQ.value.set(15, clock.value * 0.05, 1, 2.8); } else VU.uP.value.z = 0; VU.uTop.value = big ? 15.6 : TOPK; VU.uAmb.value = real() && S.cloud ? 1 : 0; VU.uFair.value = real() ? 0 : big ? 0.35 : 0.8;
  { const n = S.mode === 'engine' && !big || S.view === 'eye' && S.mode === 'wx' || S.view === 'field'; const R = 26; if (n && o) VU.uBox.value.set(Math.max(-HX, X3(o.x) - R), Math.min(HX, X3(o.x) + R), Math.max(-HZ, c - R), Math.min(HZ, c + R)); else VU.uBox.value.set(-HX, HX, -HZ, HZ); }
  const cut = S.view === 'cut' && !!o; wall.visible = cut; VU.uCut.value = cut ? c : 200; if (cut) { wall.position.set(X3(o.x), WALL_H * YK / 2, c); wall.scale.x = HWK() / UK * 2; const k = real() ? [S.cas, tq()].join() : ['e', S.g.toFixed(2), S.sst, S.t5].join(); if (k !== wallK) { wallK = k; drawWall(wallC.g, 1024, 256, o, false); wallC.t.needsUpdate = true; } }
  const L = { '': 0, st: 1, hf: 2, rt: 3, gu: 4 }[real() ? S.lay : '']; if (L) PU.uLay.value = L; PU.uLayA.value = L ? 1 : 0; { const R = { jan: [12, 20], qen: [16, 26], ian: [20, 30], dan: [20, 30] }[S.cas]; PU.uSR.value.set(...R); const Q = { jan: [-34, -14], qen: [-30, -10], ian: [-20, -4], dan: [-20, -4] }[S.cas]; PU.uRg.value.set(...Q); }
  updMark();
}
