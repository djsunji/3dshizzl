// Der Himmel über der Karte: Volumenwolken aus Bewölkung, Feuchte, Regen und Labilität der ERA5-Felder, Luftteilchen, Marke.
// Strahlengang und Rauschen nach sigwx/src/js/30-raum.js und «Reading a Synoptic Chart».
const RAUM = group(scene), clock = { value: 0 }, LIFT = { value: 0 };
const FW = COARSE ? 640 : 1024, FH = Math.round(FW * 0.8), mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o)), FRT = [0, 1, 2].map(() => mkRT(FW, FH, { type: T.HalfFloatType }));
PU.uF0.value = FRT[0].texture; PU.uF1.value = FRT[1].texture; PU.uF2.value = FRT[2].texture; let fKey = '';
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
/* ---------- Volumenwolken: Strahl durch den Kasten ---------- */
// Fenster: beim Flug bleiben die Wolken zwischen Kamera und Flugzeug weg (x, z, halbe Breite, an)
const WIN = { value: new T.Vector4(0, 0, 11, 0) };
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = BK.rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const N3 = noise3();
const VU = { uF0: PU.uF0, uF1: PU.uF1, uF2: PU.uF2, uH: PU.uH, u3: { value: N3 }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uLift: LIFT, uDark: { value: 0 }, uSteps: { value: COARSE ? 50 : 84 }, uSolo: { value: 1 }, uCut: PU.uCut, uCutB: PU.uCutB, uWin: WIN };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uF0, uF1, uF2, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform vec4 uWin; uniform float uLift, uDark, uSolo, uCut, uCutB; uniform int uSteps; in vec2 vN; out vec4 outC;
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
  float ba = 20.0 - B.z, tk = clamp((B.x - ba) / 3.0, 0.12, 1.0), t = B.x + tk * tk * 1.6 * (2.4 * (n.r - 0.62) + 0.9 * (n2 - 0.5) + 1.6 * (lo.r - 0.5)); g = smoothstep(ba - 0.1, ba + 0.25 * tk, z) * (1.0 - smoothstep(t - 0.6 * tk, t, z)) * smoothstep(0.12, 0.6, B.y + (0.55 * (n.r - 0.55) + 0.3 * (lo.r - 0.5)) * mix(0.35, 1.0, tk)); if (g > 0.0) { d = g * mix(1.7, 0.95, tk); up = mix(0.42, 0.35 + 0.65 * smoothstep(ba, t, z), tk); }
  // Quellwolke: enger Fuss, zerfranster Turm
  float h = clamp(z / max(A.x, 0.5), 0.0, 1.2); g = smoothstep(0.35, 0.65, z) * (1.0 - smoothstep(A.x - 0.7, A.x + 0.1, z + 0.9 * (0.6 - n.r))) * smoothstep(0.0, 0.16, A.y + 0.62 * (n.r - 0.55) + 0.28 * (n2 - 0.5) - 0.30 - 0.16 * h * (1.0 - 0.6 * h)); if (g * 2.6 > d) { d = g * 2.6; up = 0.22 + 0.78 * h; }
  // Cirrus und Amboss
  float fi = fine ? texture(u3, vec3(p.x * 0.55 + p.z * 0.2, p.y * 1.6, p.z * 1.4 - p.x * 0.35) / 15.0).r : 0.5, an = smoothstep(0.45, 0.9, C.x), th = 0.35 + 0.5 * C.x + 0.9 * an; g = smoothstep(C.y - th - 0.5, C.y - th * 0.5, z + 0.7 * an * (n.r - 0.5)) * (1.0 - smoothstep(C.y - 0.15, C.y + 0.2, z + 0.5 * an * (n2 - 0.5))) * smoothstep(0.08, 0.6, C.x + 0.3 * (n.r - 0.55)) * mix(smoothstep(0.28, 0.72, fi + 0.25 * C.x), 1.0, an); float gd = g * mix(0.7, 2.2, an); if (gd > d) { d = gd; up = 0.72 + 0.28 * smoothstep(C.y - th, C.y, z); }
  return vec2(d * wn, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(-HB.x, 0.0, max(-HB.z, uCutB)) - ro) / rd, b = (vec3(HB.x, HT * uLift, min(HB.z, uCut)) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.2, 1.25), t = tn + st * hash(gl_FragCoord.xy), T = 1.0, iv = 1.0 / max(uLift, 0.05); vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 170; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; p.y *= iv; float r = texture(uH, uvOf(p)).r; if (p.y < r * r * 4.8 * ${TK.toFixed(2)}) break;
    vec2 d = dens(p, true);
    if (d.x > 0.02) { float s1 = dens(p + sd * 0.7, true).x, s2 = dens(p + sd * 1.9, true).x, s3 = dens(p + sd * 4.0, false).x, sun = exp(-(min(s1, 1.8) * 0.55 + min(s2, 1.8) * 0.75 + min(s3, 1.8) * 0.6)); float tx = texture(u3, p / 5.0 + 0.11).r * 0.6 + texture(u3, vec3(p.x, 2.0, p.z) / 24.0).r * 0.4; vec3 c = (amb * (0.36 + 0.50 * d.y) + vec3(1.0, 0.975, 0.93) * 0.66 * (sun * 0.92 + 0.08) * (0.45 + 0.55 * d.y)) * (0.74 + 0.42 * tx); float al = 1.0 - exp(-d.x * st * 1.35); col += T * al * c; T *= 1.0 - al; }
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



/* ---------- Felder der Wolken: Quellwolken (Oberkante, Dichte), Schichten (Oberkante, Dichte, 20 − Untergrenze), Cirrus (Dichte, Oberkante) ---------- */
// Das Rauschen verzerrt die groben Felder (150 km) zu Bändern und Zellen und wandert langsam mit
const FU = { uG0: PU.uG0, uG1: { value: GTX[1] }, uG2: PU.uG2, u3: { value: N3 }, uPart: { value: 0 }, uT: { value: 0 }, uOn: { value: 1 } };
const fMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: FU, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'out vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler2D uG0, uG1, uG2; uniform sampler3D u3; uniform int uPart; uniform float uT, uOn; in vec2 vU; out vec4 o; ${GLU}
void main(){ vec2 k = vec2(vU.x * 200.0, vU.y * 160.0), dr = vec2(uT * 0.05, 0.0); vec2 w = texture(u3, vec3((k - dr) / 62.0, 0.31)).rg - 0.5, w2 = texture(u3, vec3((k - dr) / 21.0, 0.63)).rg - 0.5; vec2 u = vU + (w * 11.0 + w2 * 4.0) / vec2(200.0, 160.0);
  vec4 a = texture(uG1, gu(u)), b = texture(uG2, gu(u)); float zt = clamp(texture(uG0, gu(u)).g, 5.5, 13.0), cc = clamp(a.x, 0.0, 1.0), pr = a.y * a.y, n = texture(u3, vec3((k - dr) / 30.0, 0.12)).r - 0.5, n2 = texture(u3, vec3((k - dr) / 11.0, 0.44)).r - 0.5;
  float lo = smoothstep(0.74, 0.96, a.z + 0.10 * n) * smoothstep(0.25, 0.75, cc), mi = smoothstep(0.62, 0.92, a.w + 0.16 * n) * smoothstep(0.3, 0.8, cc), hi = smoothstep(0.62, 0.98, b.x + 0.16 * n) * smoothstep(0.2, 0.7, cc), cb = clamp(b.y, 0.0, 1.0);
  if (uPart == 0) { float c = smoothstep(0.02, 0.26, n2 + 0.5 * n - 0.10 + 0.32 * cb) * smoothstep(0.12, 0.5, cb); float q = smoothstep(0.1, 0.3, n2 - 0.02) * lo * (1.0 - mi) * (1.0 - smoothstep(0.86, 0.97, a.z)) * (1.0 - smoothstep(16.0, 24.0, b.a)) * 0.55; o = c > q ? vec4(min(zt + 0.4, 12.5) * (0.8 + 0.2 * c), c, 0.0, 0.0) : vec4(2.6, q, 0.0, 0.0); }
  else if (uPart == 1) { float t = mix(1.25 + 0.3 * n, 3.4 + 4.6 * mi * (0.55 + 0.45 * smoothstep(0.5, 6.0, pr)), smoothstep(0.15, 0.5, mi)), d = max(lo * (1.0 - 0.5 * cb), mi * 0.95) * (1.0 - 0.35 * cb), ba = lo > 0.25 || pr > 0.6 ? 0.45 : mix(0.45, 2.8, smoothstep(0.25, 0.0, lo)); o = vec4(t, d, 20.0 - ba, 0.0); }
  else o = vec4(max(hi * 0.62, smoothstep(0.35, 0.8, cb) * 0.7), min(zt - 0.2, 11.8), 0.0, 0.0);
  float e = min(min(vU.x, 1.0 - vU.x), min(vU.y, 1.0 - vU.y)); float f = smoothstep(0.0, 0.02, e) * uOn; if (uPart == 2) o.x *= f; else o.y *= f; }` });
function drawFields() { if (!WXR()) return; const k = gKey + S.cloud; if (k === fKey) return; fKey = k; FU.uT.value = S.t; FU.uOn.value = S.cloud ? 1 : 0; for (let i = 0; i < 3; i++) { FU.uPart.value = i; blit(fMat, FRT[i]); } }

/* ---------- Schnitt: Temperatur gegen das Mittel der Breite, Tropopause, 500 und 300 hPa ---------- */
const WALL_H = 16, wallC = canvasTex(2000, 340), wall = new T.Mesh(new T.PlaneGeometry(200, WALL_H * YK), new T.MeshBasicMaterial({ map: wallC.t, transparent: true, side: T.DoubleSide, depthWrite: false })); wall.renderOrder = 4; wall.visible = false; MAPG.add(wall); let wallK = '';
function anomRow(key, t, n) { const N = 80, L = []; for (let i = 0; i <= N; i++) { const x = lerp(-BK.XW, BK.XW, i / N), v = f => BK.val(key, f, t, x, n); L.push({ x, t8: v('t8'), t5: v('t5'), t3: v('t3'), z5: v('z5') / 1000, z3: v('z3') / 1000, zt: v('zt') }); } const m = k => L.reduce((a, b) => a + b[k], 0) / L.length, M = { t8: m('t8'), t5: m('t5'), t3: m('t3') }; for (const l of L) for (const k in M) l['a' + k] = l[k] - M[k]; return L; }
const anomC = a => { const u = clamp(a / 9, -1, 1), k = Math.abs(u), c = u > 0 ? [226, 74, 40] : [34, 98, 214]; return c.map(v => Math.round(lerp(246, v, Math.pow(k, 0.8)))); };
function drawWall(g, W, H, L, o) {
  const im = g.createImageData(W / 5, H / 5), w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  for (let i = 0; i < w; i++) { const u = i / (w - 1) * (L.length - 1), a = Math.min(L.length - 2, Math.floor(u)), f = u - a, v = k => lerp(L[a][k], L[a + 1][k], f), z5 = v('z5'), z3 = v('z3'), A = [v('at8'), v('at5'), v('at3')], zt = v('zt'); for (let j = 0; j < h; j++) { const z = (1 - (j + 0.5) / h) * WALL_H, d = z < 1.5 ? A[0] : z < z5 ? lerp(A[0], A[1], (z - 1.5) / (z5 - 1.5)) : z < z3 ? lerp(A[1], A[2], (z - z5) / (z3 - z5)) : A[2], fd = 1 - smooth(z, z3 + 0.8, z3 + 3), col = anomC(d * fd), q = (j * w + i) * 4, st = z > zt ? 0.78 : 1; im.data[q] = col[0] * st; im.data[q + 1] = col[1] * st * (z > zt ? 0.9 : 1); im.data[q + 2] = Math.min(255, col[2] * (z > zt ? 0.98 : 1)); im.data[q + 3] = o.a; } }
  c.getContext('2d').putImageData(im, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, W, H); const P = k => L.map((l, i) => [i / (L.length - 1) * W, (1 - l[k] / WALL_H) * H]), ln = (k, col, w2, ds) => { g.setLineDash(ds || []); g.strokeStyle = col; g.lineWidth = w2; g.lineJoin = 'round'; trace(g, P(k)); g.stroke(); g.setLineDash([]); };
  ln('z5', '#0e1b2c', o.lw * 0.6, [o.lw * 3, o.lw * 2]); ln('z3', '#0e1b2c', o.lw * 0.6, [o.lw * 3, o.lw * 2]); ln('zt', '#fff', o.lw * 1.9); ln('zt', COL.trop, o.lw * 1.2);
}
function updWall() { const on = S.view === 'cut' && S.mode === 'wx' && WXR(); wall.visible = on; PU.uCut.value = on ? Z3(S.cn) + 2.6 : 200; PU.uCutB.value = on ? Z3(S.cn) : -200; if (!on) return; wall.position.set(0, WALL_H * YK / 2, Z3(S.cn)); const k = [S.cas, tq(), S.cn].join(); if (k === wallK) return; wallK = k; drawWall(wallC.g, 2000, 340, anomRow(S.cas, tq(), S.cn), { a: 235, lw: 4 }); wallC.t.needsUpdate = true; }

/* ---------- Luft in Bewegung: kurze Bänder, die mit dem Wind laufen; Farbe nach der Geschwindigkeit ---------- */
const FN = COARSE ? 460 : 860, FL = 13, FP = [], fr = BK.rng(91);
const KTC = [[0, '#6aa9e8'], [30, '#21b6a8'], [60, '#f2b705'], [90, '#ef6c1a'], [130, '#d6246e']].map(([v, c]) => [v, new T.Color(c)]);
function ktCol(v, o) { for (let i = 0; i < KTC.length - 1; i++) if (v <= KTC[i + 1][0] || i === KTC.length - 2) return o.copy(KTC[i][1]).lerp(KTC[i + 1][1], clamp((v - KTC[i][0]) / (KTC[i + 1][0] - KTC[i][0]), 0, 1)); return o; }
const flowG = new T.BufferGeometry(); { const n = FN * FL * 2; flowG.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); flowG.setAttribute('aC', new T.BufferAttribute(new Float32Array(n * 4), 4)); const I = []; for (let p = 0; p < FN; p++) for (let i = 0; i < FL - 1; i++) { const a = (p * FL + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } flowG.setIndex(I); }
const flowM = new T.Mesh(flowG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 vC; void main(){ gl_FragColor = vC; }' })); flowM.frustumCulled = false; flowM.renderOrder = 11; scene.add(flowM);

const born = p => { if (S.mode === 'wave') { p.x = fr() * 360; p.n = 27 + 52 * fr(); } else { p.x = lerp(-BK.XW, BK.XW, fr()) * 0.98; p.n = lerp(-BK.NW, BK.NW, fr()) * 0.98; } p.age = 0; p.life = 3 + 4 * fr(); p.T = []; }; for (let i = 0; i < FN; i++) { const p = {}; born(p); p.age = p.life * fr(); FP.push(p); }
let flT = 0, flowKey = ''; const _fc = new T.Color();
function stepFlow(dt) {
  const wv = S.mode === 'wave', sfc = S.flow === 'sfc', on = wv || (S.flow !== 'off' && WXR()); flowM.visible = on; if (!on) return; const fk = S.mode + S.flow; if (fk !== flowKey) { flowKey = fk; for (const p of FP) { born(p); p.age = p.life * fr() * 0.5; } }
  flT += dt; const P = flowG.attributes.position, C = flowG.attributes.aC, rec = flT > 0.045; if (rec) flT = 0; const w0 = (phone() ? 0.42 : 0.26) * (wv ? 1.5 : 1), G0 = wv || sfc ? null : GTX[0].image.data, W = W0(), iA = W ? Math.min(W.n - 2, Math.floor(S.t / W.h)) : 0, fA = W ? clamp(S.t / W.h - iA, 0, 1) : 0, near = wv ? 1 : S.view === 'air' ? 0.3 : S.foc ? 0.6 : 1;
  FP.forEach((p, m) => {
    p.age += dt; if (p.age > p.life) { born(p); return; } let kt, pos;
    if (wv) { const w = BK.windW(S, p.x, p.n, wph()); kt = Math.hypot(w[0], w[1]) * BK.KTS; const k = 86400 * 0.42 * dt; p.x += w[0] * k / (BK.RE * 1000 * Math.cos(p.n * DEG)) / DEG; p.n += w[1] * k / (BK.RE * 1000) / DEG; if (p.n < 25.5 || p.n > 84) { born(p); return; } pos = discP(p.x, p.n); pos[1] += 0.45; kt *= 1.4; }
    else {
      let u, v; if (Math.abs(p.x) > BK.XW * 0.985 || Math.abs(p.n) > BK.NW * 0.985) { born(p); return; }
      if (sfc) { const f = k => lerp(BK.bil(W.F[k][iA], BK.GX, BK.GY, p.x, p.n), BK.bil(W.F[k][iA + 1], BK.GX, BK.GY, p.x, p.n), fA); u = f('us') * BK.KTS; v = f('vs') * BK.KTS; }
      else { const i = Math.round((p.x + BK.XW) / (2 * BK.XW) * (BK.UX - 1)), j = Math.round((BK.NW - p.n) / (2 * BK.NW) * (BK.UY - 1)), o = (j * BK.UX + i) * 4; u = T.DataUtils.fromHalfFloat(G0[o + 2]) * BK.KTS; v = T.DataUtils.fromHalfFloat(G0[o + 3]) * BK.KTS; }
      kt = Math.hypot(u, v); const q = (sfc ? 15 : 6.5) * dt * near; p.x += u * q; p.n += v * q; const y = sfc ? hMap(p.x, p.n) * TK * S.lift + 0.45 : S.rel > 0.01 ? relAt(p.x, p.n) + 0.4 : S.trop > 0.01 ? relAt(p.x, p.n) + 0.4 : S.view === 'chart' ? 0.35 : 9.4 * YK; pos = [X3(p.x), y, Z3(p.n)]; if (sfc) kt *= 2.6;
    }
    if (rec || !p.T.length) { p.T.unshift(pos); if (p.T.length > FL) p.T.pop(); } else p.T[0] = pos;
    ktCol(kt, _fc); const fade = Math.min(1, p.age * 2, (p.life - p.age) * 2); for (let e = 0; e < FL; e++) { const a = p.T[Math.min(e, p.T.length - 1)], b = p.T[Math.min(e + 1, p.T.length - 1)], c = p.T[Math.max(0, Math.min(e, p.T.length - 1) - 1)], dx = c[0] - b[0], dz = c[2] - b[2], l = Math.hypot(dx, dz) || 1, h = w0 * near * (1 - e / FL), o = (m * FL + e) * 2, al = fade * (1 - e / (FL - 1)) * 0.95; P.setXYZ(o, a[0] - dz / l * h, a[1], a[2] + dx / l * h); P.setXYZ(o + 1, a[0] + dz / l * h, a[1], a[2] - dx / l * h); C.setXYZW(o, _fc.r, _fc.g, _fc.b, al); C.setXYZW(o + 1, _fc.r, _fc.g, _fc.b, al); }
  }); P.needsUpdate = C.needsUpdate = true;
}

/* ---------- Marke ---------- */
const MK = group(scene), pin = group(MK), pinM = new T.MeshStandardMaterial({ color: COL.mk, emissive: COL.mk, emissiveIntensity: 0.35, roughness: 0.5 });
mesh(new T.CylinderGeometry(0.09, 0.09, 3, 10), pinM, pin, [0, 1.5, 0]); mesh(new T.SphereGeometry(0.55, 24, 16), pinM, pin, [0, 3.2, 0]); const ring = mesh(new T.TorusGeometry(1, 0.12, 10, 48), pinM, pin, [0, 0.1, 0], [Math.PI / 2, 0, 0]);
pin.traverse(o => { o.renderOrder = 18; });
function updMark() { const on = S.mk && S.mode === 'wx'; MK.visible = on; if (!on) return; pin.position.set(X3(S.px), relAt(S.px, S.pn), Z3(S.pn)); const flat = S.view === 'chart'; pin.children[0].visible = pin.children[1].visible = !flat; ring.scale.setScalar((phone() ? 1.7 : 1.1) * (hid() ? 1.7 : 1)); }
function updRaum() {
  LIFT.value = S.lift; PU.uLift.value = S.lift; PU.uAir.value = S.lift * (1 - S.rel) * (1 - S.trop); PU.uRel.value = S.rel; PU.uTrop.value = S.trop; sheet.visible = S.rel > 0.01; tropM.visible = S.trop > 0.01; PU.uTemp.value = S.col === 't' ? 1 : 0; PU.uJet.value = S.jet ? 1 : 0;
  { const s = S.cas === 'omega' || S.cas === 'flood' || S.cas === 'cut'; PU.uRg.value.set(s ? -28 : -42, s ? -4 : -10); } updWall(); updMark(); VU.uDark.value = PU.uDark.value = isDark() ? 1 : 0; VU.uSolo.value = 1; PU.uPaper.value = 1 - smooth(S.lift, 0.05, 0.6); PU.uInkA.value = 1;
}
