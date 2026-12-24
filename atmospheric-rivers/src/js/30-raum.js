// Der Himmel über der Karte: der Fluss aus Wasserdampf als farbiger Dunst (wirklicher Transport ρ·q·V aus ERA5, gefärbt nach IVT), Volumenwolken
// aus der ERA5-Bewölkung, Schnittwand quer zum Fluss, Luftteilchen, Achse und Marke. Strahlengang nach medicanes/src/js/30-raum.js.
const clock = { value: 0 }, LIFT = { value: 1 };
const mkRT = (w, h) => new T.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = AR.rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const N3 = noise3();
/* ---------- Dunst und Wolken über der Karte ---------- */
// uCl: Deckkraft der Wolken, uHz: Deckkraft des Dunstes; uPl: Schnittebene (Normale x, z, Abstand, an); uWin: Fenster zum Flugzeug (x, z, halbe Breite, an)
const V4 = () => ({ value: new T.Vector4() });
const VU = { uG0: PU.uG0, uV3: { value: V3T }, uH: PU.uH, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 56 : 92 }, uCl: { value: 1 }, uHz: { value: 1 }, uPl: V4(), uWin: V4(), uTime: clock };
const LAYG = 'float lay(float z){ return z < 2.0 ? 2.0 * z : z < 6.0 ? z + 2.0 : min(11.0, 8.0 + (z - 6.0) * 0.5); }';
const VVS = 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', HASH = 'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }';
const vMat = (u, fs) => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending, vertexShader: VVS, fragmentShader: 'precision highp float; precision highp sampler3D;\n' + fs });
const volMat = vMat(VU, `uniform sampler2D uG0, uH; uniform sampler3D u3, uV3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform vec4 uPl, uWin; uniform float uLift, uDark, uCl, uHz, uTime; uniform int uSteps; in vec2 vN; out vec4 outC; ${GLU} ${IVG} ${LAYG} ${HASH}
const float YK = ${YK.toFixed(3)}; float HZ;
vec2 uvOf(vec3 p){ return vec2(p.x / ${(2 * HX).toFixed(1)}, -p.z / ${(2 * HZ).toFixed(2)}) + 0.5; }
vec2 vat(vec2 u, float z){ return texture(uV3, vec3((u.x * ${NX - 1}.0 + 0.5) / ${NX}.0, ((1.0 - u.y) * ${NY - 1}.0 + 0.5) / ${NY}.0, (lay(z) + 0.5) / ${NZ3}.0)).rg; }
float win(vec3 p){ return uWin.w < 0.5 ? 1.0 : 1.0 - smoothstep(-0.8, 0.0, p.z - uWin.y) * (1.0 - smoothstep(-1.2, 0.0, abs(p.x - uWin.x) - uWin.z - 0.45 * (p.z - uWin.y))); }
vec2 dens(vec3 p, bool fine){
  float z = p.y / YK; HZ = 0.0; vec2 w = (texture(u3, vec3(p.x, 1.0, p.z) / 15.0).rg - 0.55) * 1.7; vec2 u = uvOf(p + vec3(w.x, 0.0, w.y) * 1.6), e = min(u, 1.0 - u); float ed = smoothstep(0.0, 0.02, min(e.x, e.y)) * win(p); if (ed < 0.01) return vec2(0.0);
  vec2 v = vat(u, z); vec2 n = texture(u3, vec3(p.x, p.y * 0.9, p.z) / 4.2).rg; float nb = texture(u3, vec3(p.x, 3.0, p.z) / 16.0).r - 0.6, nf = fine ? texture(u3, p / 1.45 + 0.3).r : 0.55;
  if (uHz > 0.01) { float iv = texture(uG0, gu(u)).r; HZ = smoothstep(0.05, 0.62, v.g + 0.05 * (n.r - 0.6)) * smoothstep(215.0, 300.0, iv + 90.0 * (n.g - 0.55)) * ed * uHz * (0.55 + 0.9 * n.r); }
  if (uCl < 0.01) return vec2(0.0); float hi = smoothstep(6.0, 7.5, z); float fi = texture(u3, vec3(p.x * 0.6 + p.z * 0.3, p.y, p.z * 1.7 - p.x * 0.5) / 9.0).r;
  float lo = smoothstep(0.42, 0.66, v.r * 0.95 + 0.80 * (n.r - 0.62) + 0.34 * nb + 0.24 * (nf - 0.55)), ci = smoothstep(0.55, 1.05, v.r * 0.85 + 0.9 * (fi - 0.55) + 0.4 * nb) * 0.35;
  return vec2(mix(lo, ci, hi) * smoothstep(0.25, 0.55, z) * ed, 0.25 + 0.75 * clamp(z / 8.0, 0.0, 1.0));
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(${(-HX).toFixed(1)}, 0.0, ${(-HZ).toFixed(2)}) - ro) / rd, b = (vec3(${HX.toFixed(1)}, ${(TOPK * YK).toFixed(2)} * uLift, ${HZ.toFixed(2)}) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z);
  if (uPl.w > 0.5) { float dn = dot(rd.xz, uPl.xy), s0 = dot(ro.xz, uPl.xy) - uPl.z; if (s0 < 0.0) { if (dn <= 0.0) tf = -1.0; else tn = max(tn, -s0 / dn); } else if (dn < 0.0) tf = min(tf, -s0 / dn); }
  if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.10, 0.95), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 190; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * ${TK.toFixed(2)}) break;
    vec2 d = dens(p, true); float hz = HZ;
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.35, true).x, s2 = dens(p + sd * 1.0, false).x, s3 = dens(p + sd * 2.2, false).x, sun = exp(-(s1 * 0.7 + s2 * 0.9 + s3 * 0.7)); vec3 c = amb * (0.40 + 0.50 * d.y) + vec3(1.0, 0.975, 0.93) * 0.72 * (sun * 0.9 + 0.1) * (0.5 + 0.5 * d.y); float al = (1.0 - exp(-d.x * st * 1.9)) * uCl; col += T * al * c; T *= 1.0 - al; }
    if (hz > 0.02) { float al = 1.0 - exp(-hz * st * 0.62); vec3 c = ivc(texture(uG0, gu(uvOf(p))).r) * (0.80 + 0.35 * clamp(p.y / 4.0, 0.0, 1.0)); col += T * al * mix(c, vec3(1.0), 0.06); T *= 1.0 - al; }
    t += st * (d.x < 0.02 && hz < 0.02 ? 1.15 : 0.85);
  }
  float op = smoothstep(0.02, 0.45, uLift); outC = vec4(col * op * mix(1.0, 0.76, uDark), (1.0 - T) * op);
}`);
let VRT = null, volScale = COARSE ? 0.42 : 0.6;
const volQuad = new T.Mesh(QUADG, new T.ShaderMaterial({ uniforms: { uV: { value: null }, uPx: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D uV; uniform vec2 uPx; varying vec2 vUv; void main(){ vec4 c = texture2D(uV, vUv) * 0.36; c += (texture2D(uV, vUv + vec2(uPx.x, 0.0)) + texture2D(uV, vUv - vec2(uPx.x, 0.0)) + texture2D(uV, vUv + vec2(0.0, uPx.y)) + texture2D(uV, vUv - vec2(0.0, uPx.y))) * 0.11; c += (texture2D(uV, vUv + uPx) + texture2D(uV, vUv - uPx) + texture2D(uV, vUv + vec2(uPx.x, -uPx.y)) + texture2D(uV, vUv - vec2(uPx.x, -uPx.y))) * 0.05; gl_FragColor = c; }',
  transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
volQuad.frustumCulled = false; volQuad.renderOrder = 5; scene.add(volQuad);
function volSize() { const q = volScale * Math.min(1.5, devicePixelRatio || 1), w = Math.max(64, Math.round(stage.clientWidth * q)), h = Math.max(64, Math.round(stage.clientHeight * q)); if (!VRT) VRT = mkRT(w, h); else VRT.setSize(w, h); volQuad.material.uniforms.uV.value = VRT.texture; volQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); }
function drawVol() { camera.updateMatrixWorld(); VU.uEye.value.copy(camera.position); VU.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); blit(isMap() ? volMat : BLOCK.vol, VRT); }

/* ---------- Schnitt quer zum Fluss: Dampftransport (Farbe), Wind (Linien, kt), Nullgradgrenze. Links = links der Strömung ---------- */
const WALL_H = 12, WHW = 1100, WPX = [1536, 288], wallC = canvasTex(...WPX), wall = new T.Mesh(new T.PlaneGeometry(2 * WHW / UK, WALL_H * YK), new T.MeshBasicMaterial({ map: wallC.t, transparent: true, side: T.DoubleSide, depthWrite: false })); wall.renderOrder = 8; wall.visible = false; scene.add(wall); let wallK = '';
const FLC = [[0, [240, 246, 252]], [60, [158, 206, 240]], [140, [47, 143, 224]], [220, [47, 181, 106]], [300, [243, 207, 58]], [400, [217, 42, 60]]];
const flCol = v => { let i = 0; while (i < FLC.length - 2 && v > FLC[i + 1][0]) i++; const [a, A] = FLC[i], [b, B] = FLC[i + 1], u = clamp((v - a) / (b - a), 0, 1); return A.map((x, k) => Math.round(lerp(x, B[k], u))); };
const FLG = FLC.map(q => `rgb(${q[1].join()})`).join();
// Ort des Schnitts: Mitte, Strömungsrichtung; Punkt o km rechts der Strömung
const cutAt = () => { const R = rivNow(); return R ? AR.riverAt(R, S.cu) : null; };
function section(key, t, q, w, h, zt) {                                        // Gitter: F Transport g/m²/s, W Wind kt, T °C, Q g/kg
  const o = { F: new Float32Array(w * h), W: new Float32Array(w * h), T: new Float32Array(w * h), g: new Float32Array(w) };
  for (let i = 0; i < w; i++) { const s = (i / (w - 1) * 2 - 1) * WHW, x = q.x + q.tn * s, n = q.n - q.tx * s; o.g[i] = hMap(x, n); for (let j = 0; j < h; j++) { const z = (1 - j / (h - 1)) * zt, f = k => AR.val3(key, k, t, x, n, z), Tm = f('t3'), v = Math.hypot(f('u3'), f('v3')), p = j * w + i; o.W[p] = v * AR.KTS; o.T[p] = Tm; o.F[p] = AR.rhoZ(Tm, z) * f('q3') * v; } } return o;
}
function drawSection(g, W, H, sec, w, h, zt, o) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h); for (let p = 0; p < w * h; p++) { const k = flCol(sec.F[p]); im.data.set([...k, o.al ? Math.round(255 * clamp(0.42 + sec.F[p] / 200, 0, 0.92)) : 255], p * 4); } q.putImageData(im, 0, 0);
  g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); const X = x => (x + 1) / 2 * W, Y = n => (1 - n) / 2 * H, fs = o.fs, lab = [];
  const ln = (A, v, col, wd, ds, s) => { for (const l of AR.contours(A, v, w, h, 1, 1)) { const P = l.P.map(p => [X(p[0]), Y(p[1])]); g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = wd * 2.2; trace(g, P, l.closed); g.stroke(); g.setLineDash(ds || []); g.strokeStyle = col; g.lineWidth = wd; trace(g, P, l.closed); g.stroke(); const m = P[Math.floor(P.length * 0.35)]; if (s && m[0] > fs * 2 && m[0] < W - fs * 2 && m[1] > fs && m[1] < H - fs && !lab.some(b => Math.hypot(b[0] - m[0], b[1] - m[1]) < fs * 2.6)) lab.push([...m, s, col]); } g.setLineDash([]); };
  g.lineJoin = 'round'; for (const v of o.iso || [30, 50, 70, 90, 110, 130]) ln(sec.W, v, 'rgba(40,24,80,.85)', fs * 0.11, null, v + ' kt'); ln(sec.T, 0, '#0b56c9', fs * 0.19, [fs * 0.7, fs * 0.45], '0 °C'); for (const l of lab) txt(g, l[2], l[0], l[1], fs, l[3], 'rgba(255,255,255,.9)');
  g.fillStyle = '#5a5146'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i < w; i++) g.lineTo(i / (w - 1) * W, H - sec.g[i] / zt * H * (o.gk || 1)); g.lineTo(W, H); g.fill();
}

/* ---------- Luftteilchen: kurze Bänder mit dem Wind (Karte: Boden, Dampfstrom, Strahlstrom; Block: über das Gelände) ---------- */
const FN = COARSE ? 420 : 800, FL = 13, FP = [], fr = AR.rng(91);
const KTC = [[0, '#8cc4ff'], [20, '#21b6a8'], [40, '#f2b705'], [60, '#ef6c1a'], [90, '#d6246e']].map(([v, c]) => [v, new T.Color(c)]);
function ktCol(v, o) { for (let i = 0; i < KTC.length - 1; i++) if (v <= KTC[i + 1][0] || i === KTC.length - 2) return o.copy(KTC[i][1]).lerp(KTC[i + 1][1], clamp((v - KTC[i][0]) / (KTC[i + 1][0] - KTC[i][0]), 0, 1)); return o; }
const WET = new T.Color('#1f7ff0'), DRY = new T.Color('#f08a2c');
const flowG = new T.BufferGeometry(); { const n = FN * FL * 2; flowG.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); flowG.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 4), 4)); const I = []; for (let p = 0; p < FN; p++) for (let i = 0; i < FL - 1; i++) { const a = (p * FL + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } flowG.setIndex(I); }
const flowM = new T.Mesh(flowG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 vC; void main(){ gl_FragColor = vC; }' })); flowM.frustumCulled = false; scene.add(flowM);
function born(p) {
  p.T = []; p.age = 0; p.life = 3 + 4 * fr(); if (isBlk()) { p.x = (fr() - 0.5) * AR.BL; p.n = (fr() - 0.5) * AR.BW * 0.96; p.z = 0.25 + 2.4 * fr() * fr(); return; }
  const R = rivNow(); if (R && S.flow === 'vap' && fr() < 0.6) { const q = AR.riverAt(R, fr()), o = (fr() - 0.5) * 1000; p.x = q.x + q.tn * o; p.n = q.n - q.tx * o; } else if (S.view === 'coast' && fr() < 0.6) { const h = AR.proj(REGN(), ...AR.CASES[S.cas].hit); p.x = h[0] + (fr() - 0.5) * 2400; p.n = h[1] + (fr() - 0.5) * 2000; } else { p.x = lerp(-AR.XW, AR.XW, fr()) * 0.98; p.n = lerp(-AR.NW, AR.NW, fr()) * 0.98; }
}
let flT = 0, flowKey = ''; const _fc = new T.Color();
function stepFlow(dt) {
  const blk = isBlk(), sfc = S.flow === 'sfc', vap = S.flow === 'vap', on = ready() && (blk ? S.view !== 'map' : S.flow !== 'off' && S.view !== 'cut'); flowM.visible = on; flowM.renderOrder = sfc && !blk ? 4 : 11; if (!on) return;
  const fk = [S.mode, S.flow, S.view, S.cas].join(); if (fk !== flowKey) { flowKey = fk; for (const p of FP) { born(p); p.age = p.life * fr() * 0.5; } }
  flT += dt; const P = flowG.attributes.position, C = flowG.attributes.aC, rec = flT > 0.045; if (rec) flT = 0; const close = S.view === 'coast' || S.view === 'air', w0 = blk ? (phone() ? 0.2 : 0.13) : (phone() ? 0.42 : 0.28) * (close ? 0.55 : 1), key = S.cas, W = blk ? null : W0(), sA = Math.sin(S.ang * DEG), cA = Math.cos(S.ang * DEG), M = BLOCK.M;
  FP.forEach((p, m) => {
    if (blk && m % 2) { for (let e = 0; e < FL * 2; e++) C.setW(m * FL * 2 + e, 0); return; } p.age += dt; if (p.age > p.life) { born(p); return; } let pos;
    if (blk) { const v = 30 * dt * (0.8 + p.z * 0.25), a = M.ang * DEG; p.x += v * Math.cos(a); p.n += v * Math.sin(a); if (Math.abs(p.x) > AR.BL / 2 || Math.abs(p.n) > AR.BW / 2) { born(p); p.x = p.x > 0 && fr() < 0.6 ? -AR.BL / 2 + 4 : p.x; return; } const h = AR.blkAt(M.hs, p.x, p.n), wet = clamp(AR.blkAt(M.o.R, p.x, p.n) / M.iv, 0, 1); pos = [p.x / BU, (h + p.z * (1 - h / 7)) * BK, -p.n / BU]; _fc.copy(WET).lerp(DRY, smooth(wet, 0.93, 0.62)); }
    else {
      if (Math.abs(p.x) > AR.XW * 0.985 || Math.abs(p.n) > AR.NW * 0.985) { born(p); return; } let u, v, y;
      if (sfc) { u = AR.val(key, 'us', S.t, p.x, p.n); v = AR.val(key, 'vs', S.t, p.x, p.n); y = gndY(p.x, p.n) + 0.25; } else { const z = vap ? 1.2 : 10; u = AR.val3(key, 'u3', S.t, p.x, p.n, z); v = AR.val3(key, 'v3', S.t, p.x, p.n, z); y = vap ? Math.max(z * YK * S.lift, gndY(p.x, p.n)) + 0.35 : z * YK * S.lift + 0.3; }
      const kt = Math.hypot(u, v) * AR.KTS, q = (vap ? 14 : sfc ? 14 : 8) * dt * (close ? 0.6 : 1); let k = 1; if (vap) { const iv = AR.val(key, 'ivt', S.t, p.x, p.n); k = smooth(iv, 180, 330); ivCol(Math.max(250, iv), _fc).lerp(WHITE, 0.62); } else ktCol(sfc ? kt : kt * 0.62, _fc); p.k = k; p.x += u * q; p.n += v * q; pos = [X3(p.x), y, Z3(p.n)];
    }
    if (rec || !p.T.length) { p.T.unshift(pos); if (p.T.length > FL) p.T.pop(); } else p.T[0] = pos; const fade = Math.min(1, p.age * 2, (p.life - p.age) * 2) * (blk || p.k === undefined ? 1 : p.k);
    for (let e = 0; e < FL; e++) { const a = p.T[Math.min(e, p.T.length - 1)], b = p.T[Math.min(e + 1, p.T.length - 1)], c = p.T[Math.max(0, Math.min(e, p.T.length - 1) - 1)], dx = c[0] - b[0], dz = c[2] - b[2], l = Math.hypot(dx, dz) || 1, h = w0 * (1 - e / FL), o = (m * FL + e) * 2, al = fade * (1 - e / (FL - 1)) * 0.95; P.setXYZ(o, a[0] - dz / l * h, a[1], a[2] + dx / l * h); P.setXYZ(o + 1, a[0] + dz / l * h, a[1], a[2] - dx / l * h); C.setXYZW(o, _fc.r, _fc.g, _fc.b, al); C.setXYZW(o + 1, _fc.r, _fc.g, _fc.b, al); }
  }); P.needsUpdate = C.needsUpdate = true;
}
const WHITE = new T.Color('#ffffff'); for (let i = 0; i < FN; i++) FP.push({ T: [], age: 9, life: 0, x: 0, n: 0 });

/* ---------- Marke, Achse des Flusses ---------- */
const MK = group(scene), pinM = new T.MeshStandardMaterial({ color: COL.mk, emissive: COL.mk, emissiveIntensity: 0.35, roughness: 0.5 });
mesh(new T.CylinderGeometry(0.09, 0.09, 3, 10), pinM, MK, [0, 1.5, 0]); mesh(new T.SphereGeometry(0.55, 24, 16), pinM, MK, [0, 3.2, 0]); const ring = mesh(new T.TorusGeometry(1.2, 0.14, 10, 48), pinM, MK, [0, 0.14, 0], [Math.PI / 2, 0, 0]); MK.traverse(o => { o.renderOrder = 18; });
const AXL = flowTubes(5, 0.9), CUTL = tubes(3.4); AXL.renderOrder = 12; CUTL.renderOrder = 13; scene.add(AXL, CUTL); let axK = '';
function updMark() {
  const on = S.mk && S.mode === 'wx' && S.view !== 'cut'; MK.visible = on; if (on) { MK.position.set(X3(S.px), gndY(S.px, S.pn), Z3(S.pn)); const flat = S.view === 'map', k = S.view === 'coast' ? 0.7 : 1; MK.children[0].visible = MK.children[1].visible = !flat; MK.scale.setScalar(k * (phone() ? 1.6 : 1.1)); }
  const R = S.mode === 'wx' && WXR() ? rivNow() : null; AXL.visible = !!R && S.axis && S.view !== 'cut'; CUTL.visible = !!R && S.axis && (S.view === 'map' || S.view === 'sky'); if (AXL.visible) AXL.material.uniforms.uT.value = clock.value;
  if (R && S.axis) { const k = [S.cas, S.t.toFixed(1), S.cu.toFixed(3), S.lift.toFixed(2)].join(); if (k !== axK) { axK = k; const y = 1.6 * YK * S.lift + 0.5, P = R.P.filter((q, i) => i % 2 === 0).reverse().map(q => V(X3(q[0]), y, Z3(q[1]))); let d = 0; const al = P.map((q, i) => { if (i) d += q.distanceTo(P[i - 1]); return d / 7; }); tubeGeo([{ p: P, c: '#ffffff', al }], AXL.geometry); const q = AR.across(R, S.cu), a = o => V(X3(q.x + q.tn * o), y + 0.1, Z3(q.n - q.tx * o)); tubeGeo([{ p: seg(a(-q.wl), a(q.wr), 12), c: COL.mk }], CUTL.geometry); } }
}
function updRaum() {
  LIFT.value = S.lift; VU.uDark.value = isDark() ? 1 : 0; PU.uInkA.value = WXR() ? 1 : 0; const both = S.haze && S.cloud; VU.uCl.value = S.mode === 'fly' ? 0.8 : S.cloud ? (both ? 0.5 : 0.95) : 0; VU.uHz.value = S.mode === 'fly' ? 0 : S.haze ? 1 : 0;
  const cut = S.mode === 'wx' && S.view === 'cut' && WXR(), q = cut ? cutAt() : null; wall.visible = !!q; VU.uPl.value.w = q ? 1 : 0;
  if (q) { const tx = q.tx, tz = -q.tn; VU.uPl.value.set(tx, tz, X3(q.x) * tx + Z3(q.n) * tz, 1); wall.position.set(X3(q.x), WALL_H * YK / 2, Z3(q.n)); wall.rotation.y = Math.atan2(-tx, -tz); const k = [S.cas, tq(), S.cu.toFixed(3)].join(); if (k !== wallK) { wallK = k; const w = 140, h = 48; drawSection(wallC.g, ...WPX, section(S.cas, tq(), q, w, h, WALL_H), w, h, WALL_H, { fs: 30, al: true, gk: TK / YK }); wallC.t.needsUpdate = true; } }
  updMark();
}
