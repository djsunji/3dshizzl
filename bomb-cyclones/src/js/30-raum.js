// Der Himmel über der Karte: Volumenwolken aus den Bewölkungs- und Regenfeldern (ERA5 oder Lehrbild), Schnittwand mit Jetstream und Tropopause,
// Luftteilchen am Boden und auf 250 hPa, Luftströme des Lehrbildes als Bänder, Fronten, Marke, Flugplatz. Strahlengang nach medicanes/src/js/30-raum.js.
const RAUM = group(scene), clock = { value: 0 }, LIFT = { value: 0 };
const mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = BC.rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const N3 = noise3();
/* ---------- Volumenwolken ---------- */
// uA: Mitte des Sturms x, z, Stärke, Drehung des Rauschens; uCut: nur Wolken nördlich davon
const V4 = () => ({ value: new T.Vector4() });
const VU = { uG0: PU.uG0, uG1: PU.uG1, uH: PU.uH, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 56 : 92 }, uSolo: { value: 1 }, uCut: { value: 200 }, uTop: { value: TOPK }, uFine: { value: 0.8 }, uA: V4(), uBox: { value: new T.Vector4(-HX, HX, -HZ, HZ) } };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uG0, uG1, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform vec4 uA, uBox; uniform float uLift, uDark, uSolo, uCut, uTop, uFine; uniform int uSteps; in vec2 vN; out vec4 outC; ${GLU}
const float YK = ${YK.toFixed(3)}; float RN;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 uvOf(vec3 p){ return vec2(p.x / ${(2 * HX).toFixed(3)}, -p.z / ${(2 * HZ).toFixed(3)}) + 0.5; }
float d0, up; void put(float g, float u){ if (g > d0) { d0 = g; up = u; } }
vec2 dens(vec3 p, bool fine){
  d0 = 0.0; up = 0.5; RN = 0.0; float z = p.y / YK;
  // grobes Rauschen dreht sich mit dem Sturm spiralig ein, feines bleibt rund
  vec2 q = p.xz - uA.xy; float r = length(q), a0 = uA.z * 1.25 * log(max(r, 3.0) / 26.0) * (1.0 - smoothstep(14.0, 34.0, r)), c = cos(a0), s = sin(a0); vec3 w = vec3(c * q.x - s * q.y + uA.x, p.y, s * q.x + c * q.y + uA.y);
  float big = texture(u3, vec3(w.x, 2.0, w.z) / 15.0).r - 0.6, md = texture(u3, vec3(w.x, 3.0, w.z) / 6.0 + 0.4).g - 0.55; vec2 n = texture(u3, vec3(p.x, p.y * 1.1, p.z) / 3.4).rg; float nf = fine ? texture(u3, vec3(p.x, p.y * 1.3, p.z) / uFine + 0.3).r - 0.55 : 0.0;
  vec2 u = uvOf(p + vec3(n.r - 0.6, 0.0, n.g - 0.55) * 1.5), e = min(u, 1.0 - u); vec4 a = texture(uG0, gu(u)), b = texture(uG1, gu(u)); float f = smoothstep(0.0, 0.03, min(e.x, e.y)), pr = a.a * a.a, lc = b.r * f, mc = b.g * f, hc = a.b * f;
  float ns = smoothstep(0.12, 1.6, pr) * f, cb = smoothstep(2.5, 6.0, pr) * f;
  // tief: Schauer- und Haufenwolken; wo es regnet, dichte Schichten bis weit hinauf
  float t = mix(1.7 + 2.6 * big + 1.6 * md, mix(5.6, 8.8, max(cb, hc * ns)), ns) - 0.5 * (1.0 - lc);
  put(smoothstep(0.35, 0.65, z) * (1.0 - smoothstep(t - 0.9, t + 0.25, z + 1.9 * (0.62 - n.r) - 0.9 * nf)) * smoothstep(0.40, 0.62, max(lc * 0.70, ns * 0.95) + 0.62 * (n.r - 0.6) + 0.75 * big + 0.55 * md + 0.30 * nf) * mix(1.5, 2.2, ns), 0.22 + 0.78 * clamp(z / max(t, 1.0), 0.0, 1.0)); RN = 0.9 * smoothstep(0.5, 4.0, pr) * f;
  // mittelhoch
  put(smoothstep(3.0, 3.6, z) * (1.0 - smoothstep(4.7, 5.7, z + 1.1 * (0.6 - n.r) - 0.5 * nf)) * smoothstep(0.44, 0.78, mc * 0.80 + 0.6 * (n.g - 0.55) + 0.5 * big + 0.5 * md) * 0.95, 0.72);
  // Cirrus: Fäden, dem Wind entlang gezogen
  float fi = texture(u3, vec3(w.x * 0.45 + w.z * 0.2, p.y, w.z * 1.7 - w.x * 0.4) / 9.0).r - 0.55; put(smoothstep(7.2, 7.9, z) * (1.0 - smoothstep(8.6, 9.4, z)) * smoothstep(0.50, 1.0, hc * 0.86 + 0.75 * fi + 0.35 * big) * 0.42, 0.95);
  return vec2(d0, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(uBox.x, 0.0, uBox.z) - ro) / rd, b = (vec3(uBox.y, uTop * YK * uLift, min(uBox.w, uCut)) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.055, 0.85), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 190; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * ${TK.toFixed(2)}) break;
    vec2 d = dens(p, true); float rain = RN;
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.22, true).x, s2 = dens(p + sd * 0.65, false).x, s3 = dens(p + sd * 1.5, false).x, sun = exp(-(min(s1, 1.8) * 0.55 + min(s2, 1.8) * 0.75 + min(s3, 1.8) * 0.6)); float tx = texture(u3, p / 1.6 + 0.11).r * 0.6 + texture(u3, vec3(p.x, 2.0, p.z) / 7.0).r * 0.4; vec3 c = (amb * (0.36 + 0.50 * d.y) + vec3(1.0, 0.975, 0.93) * 0.66 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.74 + 0.42 * tx); float al = 1.0 - exp(-d.x * st * 3.6); col += T * al * c; T *= 1.0 - al; }
    else if (p.y < 0.24 && rain > 0.2) { float al = 1.0 - exp(-1.1 * st * rain * (0.5 + texture(u3, vec3(p.x, p.y * 0.12, p.z) / 1.1).r)); col += T * al * vec3(0.42, 0.49, 0.60); T *= 1.0 - al; }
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

/* ---------- Schnitt durch das Zentrum von West nach Ost: Wind (Farbe), Linien gleicher potentieller Temperatur, Tropopause (2 PVU) ---------- */
const WALL_H = 14, CUTL = 1.7, HWK = 1100, wallC = canvasTex(1600, 400), wall = new T.Mesh(new T.PlaneGeometry(HWK / UK * 2, WALL_H * YK), new T.MeshBasicMaterial({ map: wallC.t, transparent: true, side: T.DoubleSide, depthWrite: false })); wall.renderOrder = 8; wall.visible = false; scene.add(wall); let wallK = '';
const zOf = p => 44.33 * (1 - Math.pow(p / 1013.25, 0.1903)), WCOL = [[30, [205, 226, 246]], [70, [96, 158, 232]], [100, [140, 84, 214]], [140, [226, 48, 128]], [190, [255, 196, 64]]];
const wcol = v => { for (let i = 0; i < WCOL.length - 1; i++) if (v <= WCOL[i + 1][0] || i === WCOL.length - 2) { const u = clamp((v - WCOL[i][0]) / (WCOL[i + 1][0] - WCOL[i][0]), 0, 1); return WCOL[i][1].map((q, k) => Math.round(lerp(q, WCOL[i + 1][1][k], u))); } };
// Wert des Schnittes: r km östlich des Zentrums, Höhe km
function secAt(f, t, r, z) {
  const W = BC.WX[S.cas], T0 = W.slT; let i = 0; while (i < T0.length - 2 && T0[i + 1] <= t) i++; const v = clamp((t - T0[i]) / (T0[i + 1] - T0[i]), 0, 1), u = clamp((r + 1500) / 50, 0, 59.999), a = Math.floor(u), L = W.slP; let j = 0; while (j < L.length - 2 && zOf(L[j + 1]) > z) j++; const w = clamp((zOf(L[j]) - z) / (zOf(L[j]) - zOf(L[j + 1])), 0, 1), b = A => { const g = (x, y) => A[y * 61 + x]; return lerp(lerp(g(a, j), g(a + 1, j), u - a), lerp(g(a, j + 1), g(a + 1, j + 1), u - a), w); }; return lerp(b(W.F[f][i]), b(W.F[f][i + 1]), v);
}
// Höhe der Tropopause (km): von oben herab die erste Stelle unter 2 PVU
function tropo(t, r) { let a = secAt('sp', t, r, 15); if (a < 2) return 15; for (let z = 14.8; z > 0.8; z -= 0.2) { const b = secAt('sp', t, r, z); if (b < 2) return z + 0.2 * (2 - b) / Math.max(1e-3, a - b); a = b; } return 0.8; }
const tropMin = t => { let m = [99, 0]; for (let r = -900; r <= 700; r += 50) { const z = tropo(t, r); if (z < m[0]) m = [z, r]; } return m; };
function drawWall(g, W, H, t) {
  const w = 160, h = 48, N = 81, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), TR = []; for (let i = 0; i < N; i++) TR.push(tropo(t, (i / (N - 1) * 2 - 1) * HWK)); for (let k = 0; k < 2; k++) for (let i = 1; i < N - 1; i++) TR[i] = (TR[i - 1] + 2 * TR[i] + TR[i + 1]) / 4;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const z = (1 - (j + 0.5) / h) * WALL_H, x = i / (w - 1), v = secAt('sw', t, (x * 2 - 1) * HWK, z), k = wcol(v), m = (j * w + i) * 4; im.data[m] = k[0]; im.data[m + 1] = k[1]; im.data[m + 2] = k[2]; im.data[m + 3] = Math.round(255 * smooth(v, 22, 62) * 0.86 * smooth(1 - Math.abs(x * 2 - 1), 0, 0.06)); } q.putImageData(im, 0, 0);
  g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); const X = i => i / (N - 1) * W, Y = z => (1 - z / WALL_H) * H;
  g.beginPath(); g.moveTo(0, 0); TR.forEach((z, i) => g.lineTo(X(i), Y(z))); g.lineTo(W, 0); g.closePath(); g.fillStyle = 'rgba(242,176,30,.20)'; g.fill();
  g.lineWidth = 2; g.strokeStyle = 'rgba(20,35,60,.42)'; for (let th = 264; th <= 380; th += 8) { let on = false; g.beginPath(); for (let i = 0; i < N; i++) { const r = (i / (N - 1) * 2 - 1) * HWK; let z = -1; for (let y = 0.3; y < WALL_H; y += 0.35) if (secAt('sh', t, r, y) >= th) { z = y; break; } if (z < 0.4) { on = false; continue; } if (on) g.lineTo(X(i), Y(z)); else g.moveTo(X(i), Y(z)); on = true; } g.stroke(); }
  for (const [lw, co] of [[13, 'rgba(255,255,255,.92)'], [7, '#d97706']]) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = co; g.beginPath(); TR.forEach((z, i) => i ? g.lineTo(X(i), Y(z)) : g.moveTo(0, Y(z))); g.stroke(); }
}

/* ---------- Luftteilchen: kurze Bänder mit dem Wind am Boden oder auf 250 hPa ---------- */
const FN = COARSE ? 420 : 800, FL = 13, FP = [], fr = BC.rng(91);
const KTC = [[0, '#8cc4ff'], [20, '#21b6a8'], [40, '#f2b705'], [60, '#ef6c1a'], [90, '#d6246e']].map(([v, c]) => [v, new T.Color(c)]);
function ktCol(v, o) { for (let i = 0; i < KTC.length - 1; i++) if (v <= KTC[i + 1][0] || i === KTC.length - 2) return o.copy(KTC[i][1]).lerp(KTC[i + 1][1], clamp((v - KTC[i][0]) / (KTC[i + 1][0] - KTC[i][0]), 0, 1)); return o; }
const flowG = new T.BufferGeometry(); { const n = FN * FL * 2; flowG.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); flowG.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 4), 4)); const I = []; for (let p = 0; p < FN; p++) for (let i = 0; i < FL - 1; i++) { const a = (p * FL + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } flowG.setIndex(I); }
const flowM = new T.Mesh(flowG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 vC; void main(){ gl_FragColor = vC; }' })); flowM.frustumCulled = false; flowM.renderOrder = 11; scene.add(flowM);
let NOW = null;                                                             // Sturm im Bild
const closeV = () => ['eye', 'field', 'air', 'sting', 'storm'].includes(S.view);
function born(p) {
  p.T = []; p.age = 0; p.life = 3 + 4 * fr(); if (NOW && closeV() && S.mode !== 'fly' && fr() < 0.8) { const o = S.mode === 'port' ? { x: FLD.position.x * UK, n: -FLD.position.z * UK } : NOW, r = (S.view === 'field' ? 800 : 1300) * Math.sqrt(fr()), a = TAU * fr(); p.x = o.x + r * Math.cos(a); p.n = o.n + r * Math.sin(a); } else { p.x = lerp(-BC.XW, BC.XW, fr()) * 0.98; p.n = lerp(-BC.NW, BC.NW, fr()) * 0.98; }
}
let flT = 0, flowKey = ''; const _fc = new T.Color();
function stepFlow(dt) {
  if (!FP.length) for (let i = 0; i < FN; i++) { const p = {}; born(p); p.age = p.life * fr(); FP.push(p); }
  const sfc = S.flow === 'sfc', on = S.flow !== 'off' && ready() && S.view !== 'cut' && !!WV.us; flowM.visible = on; flowM.renderOrder = sfc ? 4 : 11; if (!on) return; const fk = [S.mode, S.flow, S.view, S.cas, S.apt].join(); if (fk !== flowKey) { flowKey = fk; for (const p of FP) { born(p); p.age = p.life * fr() * 0.5; } }
  flT += dt; const P = flowG.attributes.position, C = flowG.attributes.aC, rec = flT > 0.045; if (rec) flT = 0; const close = closeV(), w0 = (phone() ? 0.32 : 0.21) * (close ? 0.5 : 1), near = close ? 0.45 : 1, U = sfc ? WV.us : WV.u2, Q = sfc ? WV.vs : WV.v2;
  FP.forEach((p, m) => {
    p.age += dt; if (p.age > p.life || Math.abs(p.x) > BC.XW * 0.985 || Math.abs(p.n) > BC.NW * 0.985) { born(p); return; }
    const u = BC.bil(U, BC.GX, BC.GY, p.x, p.n) * BC.KTS, v = BC.bil(Q, BC.GX, BC.GY, p.x, p.n) * BC.KTS, q = (sfc ? 14 : 5.5) * dt * near; p.x += u * q; p.n += v * q; const y = S.rel > 0.01 ? relAt(p.x, p.n) + 0.4 : sfc ? gndY(p.x, p.n) + (close ? 0.09 : 0.25) : S.view === 'map' ? 0.3 : 9.8 * YK, pos = [X3(p.x), y, Z3(p.n)]; ktCol(Math.hypot(u, v) * (sfc ? 1 : 0.47), _fc);
    if (rec || !p.T.length) { p.T.unshift(pos); if (p.T.length > FL) p.T.pop(); } else p.T[0] = pos;
    const fade = Math.min(1, p.age * 2, (p.life - p.age) * 2);
    for (let e = 0; e < FL; e++) { const a = p.T[Math.min(e, p.T.length - 1)], b = p.T[Math.min(e + 1, p.T.length - 1)], c = p.T[Math.max(0, Math.min(e, p.T.length - 1) - 1)], dx = c[0] - b[0], dz = c[2] - b[2], l = Math.hypot(dx, dz) || 1, h = w0 * (1 - e / FL), o = (m * FL + e) * 2, al = fade * (1 - e / (FL - 1)) * 0.95; P.setXYZ(o, a[0] - dz / l * h, a[1], a[2] + dx / l * h); P.setXYZ(o + 1, a[0] + dz / l * h, a[1], a[2] - dx / l * h); C.setXYZW(o, _fc.r, _fc.g, _fc.b, al); C.setXYZW(o + 1, _fc.r, _fc.g, _fc.b, al); }
  }); P.needsUpdate = C.needsUpdate = true;
}

/* ---------- Luftströme des Lehrbildes: flache Bänder, durch die Streifen in Stromrichtung laufen, mit Pfeilspitze ---------- */
const BLT = group(scene), BW = { wcb: 3.0, ccb: 1.9, dry: 2.6, stj: 1.1, jet: 3.6 };
for (const k in BC.BELT) {
  const B = BC.BELT[k], L = BC.spl(B.P, 14).map(p => V(X3(p[0] + BC.IX[0]), p[2] * YK, Z3(p[1] + BC.IX[1]))), n = L.length, NS = 10, P = [], U = [], I = [], hd = 7, w = BW[k];
  let d = 0; L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], s = new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize(); if (i) d += p.distanceTo(L[i - 1]); const e = n - 1 - i, ww = e < hd ? w * 1.75 * e / hd : w * (0.55 + 0.45 * Math.min(1, i / (n * 0.35))), th = 0.22 + 0.10 * w; for (let q = 0; q < NS; q++) { const t = q / NS * TAU; P.push(p.x + s.x * Math.cos(t) * ww / 2, Math.max(0.12, p.y + Math.sin(t) * th / 2), p.z + s.z * Math.cos(t) * ww / 2); U.push(d, i / (n - 1), Math.sin(t)); } });
  for (let i = 0; i < n - 1; i++) for (let q = 0; q < NS; q++) { const a = i * NS + q, b = i * NS + (q + 1) % NS; I.push(a, a + NS, b, b, a + NS, b + NS); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(U, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: true, uniforms: { uC: { value: new T.Color(B.c) }, uT: clock, uO: { value: 1 } }, vertexShader: 'attribute vec3 aU; varying vec3 vU; void main(){ vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uC; uniform float uT, uO; varying vec3 vU; void main(){ float s = fract(vU.x / 3.4 - uT * ${k === 'jet' ? '0.9' : k === 'stj' ? '0.8' : '0.42'}), st = smoothstep(0.0, 0.5, s) * (1.0 - smoothstep(0.86, 1.0, s)); vec3 c = uC * (0.72 + 0.28 * vU.z) + vec3(0.30) * st * (0.6 + 0.4 * vU.z); gl_FragColor = vec4(c, uO * smoothstep(0.0, 0.10, vU.y) * 0.93); }` }));
  m.renderOrder = 12; m.frustumCulled = false; m.userData = { k, L }; BLT.add(m);
}
const FRT = tubes(4.2); FRT.renderOrder = 6; FRT.frustumCulled = false; scene.add(FRT); let frtK = '';
function updBelts() {
  const id = !real(); BLT.visible = FRT.visible = id && S.view !== 'map'; if (!id) return; const g = S.g; BLT.children.forEach(m => { const o = S[m.userData.k] ? BC.beltOn(m.userData.k, g) : 0; m.visible = o > 0.02 && !(S.view === 'sting' && m.userData.k === 'jet'); m.material.uniforms.uO.value = o; });
  const k = W0().g; if (k !== frtK) { frtK = k; const F = BC.fronts(k), L = (P, c) => ({ p: P.map(p => V(X3(p[0] + BC.IX[0]), 0.16, Z3(p[1] + BC.IX[1]))), c }); tubeGeo([L(F.cf, '#2b6df2'), L(F.wf, '#e5383b')], FRT.geometry); }
}

/* ---------- Marke, Flugplatz mit Piste und Windpfeil, Bahn des idealen Sturms ---------- */
const MK = group(scene), pin = group(MK), pinM = new T.MeshStandardMaterial({ color: COL.mk, emissive: COL.mk, emissiveIntensity: 0.35, roughness: 0.5 });
mesh(new T.CylinderGeometry(0.06, 0.06, 2, 10), pinM, pin, [0, 1, 0]); mesh(new T.SphereGeometry(0.36, 24, 16), pinM, pin, [0, 2.2, 0]); const ring = mesh(new T.TorusGeometry(0.8, 0.09, 10, 48), pinM, pin, [0, 0.1, 0], [Math.PI / 2, 0, 0]);
pin.traverse(o => { o.renderOrder = 18; });
const FLD = group(scene), RWS = group(FLD), windA = arrow('#ffd23f', 0.05); FLD.add(windA); FLD.visible = false; let fldK = '';
const over = o => { o.traverse(q => { if (q.isMesh) { q.renderOrder = 19; q.material.transparent = true; q.material.depthTest = false; } }); return o; };
function buildField() { if (fldK === S.apt) return; fldK = S.apt; while (RWS.children.length) RWS.remove(RWS.children[0]); for (const [, q] of BC.PORTS[S.apt].rw) { const c = canvasTex(64, 512), g = c.g; g.fillStyle = '#2b3038'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#fff'; for (let i = 60; i < 460; i += 44) g.fillRect(29, i, 6, 26); for (const y of [12, 476]) for (let x = 6; x < 60; x += 9) g.fillRect(x, y, 5, 24); c.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(0.2, 1.7).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: c.t }), RWS); m.rotation.y = -q * DEG; m.position.y = RWS.children.length * 0.004; } over(RWS); }
function updMark() {
  const on = S.mk && S.mode === 'wx'; MK.visible = on; if (on) { pin.position.set(X3(S.px), relAt(S.px, S.pn), Z3(S.pn)); const flat = S.view === 'map', k = S.view === 'eye' ? 0.7 : 1; pin.children[0].visible = pin.children[1].visible = !flat; pin.scale.setScalar(k * (phone() ? 1.5 : 1)); ring.scale.setScalar(hid() ? 1.7 : 1); }
  const pt = S.mode === 'port'; FLD.visible = pt; if (!pt || !WXR()) return; buildField(); const q = BC.port(S.apt, S.t), A = q.A; FLD.position.set(X3(A.x), gndY(A.x, A.y) + 0.12, Z3(A.y)); const w = (q.dd + BC.north(A.x, A.y) + 180) * DEG, L = 0.35 + q.ff / 40; RWS.rotation.y = -BC.north(A.x, A.y) * DEG; windA.set(V(-Math.sin(w) * L / 2, 0.35, Math.cos(w) * L / 2), V(Math.sin(w), 0, -Math.cos(w)), L); over(windA); windA.visible = q.ff > 3; FLD.scale.setScalar(S.view === 'map' ? 3 : 1.7);
}
function updRaum() {
  NOW = ready() ? cur() : null; const o = NOW, c = o ? Z3(o.n) : 0;
  LIFT.value = PU.uLift.value = S.lift; PU.uRel.value = S.rel; sheet.visible = S.rel > 0.01 && real() && WXR(); VU.uDark.value = PU.uDark.value = isDark() ? 1 : 0; PU.uInkA.value = 1; if (o) VU.uA.value.set(X3(o.x), c, 0.35 + 0.65 * o.s, 0); else VU.uA.value.z = 0;
  { const n = o && S.mode === 'wx' && S.view === 'eye', p = S.mode === 'port' && S.view === 'field' ? FLD.position : n ? { x: X3(o.x), z: c } : null, R = 40; if (p) VU.uBox.value.set(Math.max(-HX, p.x - R), Math.min(HX, p.x + R), Math.max(-HZ, p.z - R), Math.min(HZ, p.z + R)); else VU.uBox.value.set(-HX, HX, -HZ, HZ); }
  const cut = S.view === 'cut' && !!o; wall.visible = cut; VU.uCut.value = cut ? c : 200; if (cut) { wall.scale.y = Math.max(0.05, S.lift); wall.position.set(X3(o.x), WALL_H * YK * S.lift / 2, c); const k = [S.cas, tq()].join(); if (k !== wallK) { wallK = k; drawWall(wallC.g, 1600, 400, tq()); wallC.t.needsUpdate = true; } }
  const L = { '': 0, fa: 1, t8: 2, rh: 3, gu: 4, ct: 5 }[S.lay]; if (L) PU.uLay.value = L; PU.uLayA.value = L ? 1 : 0; updBelts(); updMark();
}
