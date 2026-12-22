// Die Wetterkarte in 3D: Gelände, Volumenwolken aus den Feldern (25-felder.js), Bilder als Tafeln darüber, Marke, Schnitt, Fronten.
const WXG = group(scene);

/* ---------- Gelände: Europa mit echten Höhen (12-fach) ---------- */
const PU = { uCol: { value: TEX.col }, uH: FU.uH, uSun: { value: V(0, 1, 0) }, uDay: { value: 1 }, uWin: { value: 0 }, uF0: IU.uF0, uF1: IU.uF1, uF2: IU.uF2, uShade: { value: 1 } };
const plate = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 300 : 400, COARSE ? 240 : 320).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU,
  vertexShader: `uniform sampler2D uH; varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${YK.toFixed(2)}; vP = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uF0, uF1, uF2; uniform vec3 uSun; uniform float uDay, uWin, uShade; varying vec2 vUv; varying vec3 vP;
void main(){ vec3 c = texture2D(uCol, vUv).rgb; c = pow(c, vec3(0.8)) * 1.08; float r = texture2D(uH, vUv).r, h = r * r * 4.8, w = texture2D(uH, vUv).g;
  c = mix(c, vec3(0.93, 0.95, 0.99) * (0.75 + 0.35 * dot(c, vec3(0.4))), uWin * smoothstep(0.85, 1.3, h) * (1.0 - w)); c = mix(c, c * vec3(0.95, 0.93, 0.85), uWin * 0.5 * (1.0 - w));
  vec2 s = vUv + uSun.xz * vec2(1.0, -1.0) / max(uSun.y, 0.25) * vec2(0.012, 0.015); float a = texture2D(uF0, s).z + texture2D(uF1, s).z + texture2D(uF1, s).w + texture2D(uF2, s).y * 0.7;
  float sh = 1.0 - 0.5 * uShade * (1.0 - exp(-a * 0.16)); vec3 day = c * sh, night = c * vec3(0.20, 0.26, 0.42) + vec3(0.01, 0.015, 0.03);
  gl_FragColor = vec4(mix(night, day, uDay), 1.0); }` }));
WXG.add(plate);
const skirt = mesh(new T.BoxGeometry(200, 3, 160), new T.MeshBasicMaterial({ color: 0x24344a }), WXG, [0, -1.56, 0]);

/* ---------- Volumenwolken: Strahl durch den Kasten, Dichte aus den Schichtkarten und 3D-Rauschen ---------- */
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const VU = { uF0: IU.uF0, uF1: IU.uF1, uF2: IU.uF2, uH: FU.uH, u3: { value: noise3() }, uSun: PU.uSun, uDay: PU.uDay, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uOp: { value: 1 }, uCut: { value: -9999 }, uRad: { value: 0 }, uSteps: { value: COARSE ? 46 : 72 }, uTm: { value: 0 } };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uF0, uF1, uF2, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform float uOp, uCut, uDay, uRad, uTm; uniform int uSteps; in vec2 vN; out vec4 outC;
const vec3 HB = vec3(100.0, 0.0, 80.0); const float YK = ${YK.toFixed(2)}, HT = ${(TOP * YK).toFixed(2)};
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec4 A, Bq, Cq; vec2 uvOf(vec3 p){ return vec2(p.x / 200.0, -p.z / 160.0) + 0.5; }
float dbz;
// Dichte (Anteil), oben = Lage in der Wolke 0…1
vec2 dens(vec3 p, bool fine){
  vec3 wq = fine ? vec3(texture(u3, p / 12.5 + 0.17).rg - 0.5, 0.0) : vec3(0.0); vec2 u = uvOf(p + vec3(wq.x, 0.0, wq.y) * 4.2); A = texture(uF0, u); Bq = texture(uF1, u); Cq = texture(uF2, u); float z = p.y / YK; vec3 q = vec3(p.x, p.y * 1.3, p.z);
  vec2 n = fine ? texture(u3, q / 21.0).rg : vec2(0.55); float n2 = fine ? texture(u3, q / 7.5 + 0.3).r : 0.5; float d = 0.0, up = 0.5;
  // tief
  float t = A.y + 0.12 * (n.g - 0.5), g = smoothstep(A.x - 0.12, A.x + 0.05, z) * (1.0 - smoothstep(t - 0.12, t + 0.06, z)) * smoothstep(1.0, 6.0, A.z); if (g > 0.0) { d = g * 1.7; up = 0.55 + 0.45 * smoothstep(A.x, t, z); }
  // mittelhoch
  t = Bq.y + 1.3 * (n.r - 0.55) + 0.4 * (n2 - 0.5); g = smoothstep(Bq.x - 0.1, Bq.x + 0.5, z + 0.5 * (n.g - 0.5)) * (1.0 - smoothstep(t - 0.5, t + 0.1, z)) * smoothstep(1.5, 15.0, Bq.z + 7.0 * (n.r - 0.5)); if (g > d) { d = g; up = smoothstep(Bq.x - 0.5, t, z); }
  // Quellwolke: Rand mit Zellen, oben runder
  float ct = A.w * (0.93 + 0.14 * n2), bs = 0.9; g = smoothstep(bs - 0.15, bs + 0.15, z) * (1.0 - smoothstep(ct - 0.5, ct + 0.05, z + 1.1 * (0.6 - n.r))) * smoothstep(0.10, 0.34, Bq.w / 40.0 * (0.55 + 0.9 * n.r) + 0.22 * (n2 - 0.5) * step(3.0, Bq.w)); if (g > 0.0 && g * 2.4 > d) { d = g * 2.4; up = 0.2 + 0.8 * smoothstep(bs, ct, z); }
  // Cirrus und Amboss
  float th = 0.5 + 0.10 * min(Cq.y, 10.0); g = smoothstep(Cq.x - th - 0.3, Cq.x - th * 0.4, z) * (1.0 - smoothstep(Cq.x - 0.1, Cq.x + 0.15, z)); float fi = fine ? texture(u3, vec3(p.x * 0.6 + p.z * 0.25, p.y * 2.0, p.z * 1.5 - p.x * 0.4) / 26.0).r : 0.5; g *= smoothstep(0.1, 7.0, Cq.y) * smoothstep(0.25, 0.75, fi + 0.06 * Cq.y); if (g * 0.9 > d) { d = g * 0.9; up = 0.95; }
  return vec2(d, up);
}
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 mn = vec3(-HB.x, 0.0, -HB.z), mx = vec3(HB.x, HT, HB.z); if (uCut > -9000.0) mx.z = -uCut / 10.0;
  vec3 a = (mn - ro) / rd, b = (mx - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = max(L / float(uSteps), 0.3), t = tn + st * hash(gl_FragCoord.xy + uTm), T = 1.0; vec3 col = vec3(0.0), sd = normalize(vec3(uSun.x, max(uSun.y, 0.35), uSun.z));
  st = min(st, 2.4);
  vec3 dayL = mix(vec3(0.26, 0.33, 0.52), vec3(1.0, 0.985, 0.95), uDay), amb = mix(vec3(0.10, 0.14, 0.26), vec3(0.50, 0.58, 0.72), uDay);
  for (int i = 0; i < 130; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; vec2 u = uvOf(p); float r = texture(uH, u).r; if (p.y < r * r * 4.8 * YK) break;
    vec2 d = dens(p, true); vec4 C2 = Cq; float z = p.y / YK;
    if (d.x > 0.02) {
      float s1 = dens(p + sd * 1.3, true).x, s2 = dens(p + sd * 3.0, false).x; float sun = exp(-(min(s1, 1.0) * 0.6 + min(s2, 1.0) * 0.7));
      vec3 c = amb * (0.22 + 0.48 * d.y) + dayL * (0.0 + 0.64 * sun) * (0.40 + 0.60 * d.y); float al = 1.0 - exp(-d.x * st * 1.15); col += T * al * c; T *= 1.0 - al;
    }
    // Niederschlag unter der Wolke, mit Radarfarben wenn gewählt
    if (C2.w > 14.0 && z < 3.2) { float k = smoothstep(14.0, 45.0, C2.w) * (1.0 - smoothstep(2.0, 3.2, z)); float al = 1.0 - exp(-k * st * 0.22); col += T * al * mix(vec3(0.32, 0.38, 0.48), vec3(0.5, 0.57, 0.68), uDay * 0.6); T *= 1.0 - al; }
    t += st * (d.x < 0.02 ? 1.25 : 0.9);
  }
  float al = (1.0 - T) * uOp; outC = vec4(col * uOp, al);
}` });
let VRT = null, volScale = COARSE ? 0.4 : 0.55;
const volQuad = new T.Mesh(QUADG, new T.ShaderMaterial({ uniforms: { uV: { value: null }, uPx: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D uV; uniform vec2 uPx; varying vec2 vUv; void main(){ vec4 c = texture2D(uV, vUv) * 0.36; c += (texture2D(uV, vUv + vec2(uPx.x, 0.0)) + texture2D(uV, vUv - vec2(uPx.x, 0.0)) + texture2D(uV, vUv + vec2(0.0, uPx.y)) + texture2D(uV, vUv - vec2(0.0, uPx.y))) * 0.11; c += (texture2D(uV, vUv + uPx) + texture2D(uV, vUv - uPx) + texture2D(uV, vUv + vec2(uPx.x, -uPx.y)) + texture2D(uV, vUv - vec2(uPx.x, -uPx.y))) * 0.05; gl_FragColor = c; }',
  transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
volQuad.frustumCulled = false; volQuad.renderOrder = 5; scene.add(volQuad);
function volSize() { const w = Math.max(64, Math.round(stage.clientWidth * volScale * Math.min(1.5, devicePixelRatio || 1))), h = Math.max(64, Math.round(stage.clientHeight * volScale * Math.min(1.5, devicePixelRatio || 1))); if (!VRT) VRT = mkRT(w, h); else VRT.setSize(w, h); volQuad.material.uniforms.uV.value = VRT.texture; volQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); }
function drawVol(mat, eyeU, invU) { camera.updateMatrixWorld(); eyeU.copy(camera.position); invU.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); blit(mat, VRT); }

/* ---------- Bilder als Tafeln über dem Wetter ---------- */
function sheetMat() { return new T.ShaderMaterial({ uniforms: { uA: { value: null }, uB: { value: null }, uSp: { value: 1.1 }, uOp: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D uA, uB; uniform float uSp, uOp; varying vec2 vUv; void main(){ vec3 c = vUv.x < uSp ? texture2D(uA, vUv).rgb : texture2D(uB, vUv).rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); c = mix(vec3(0.95), c, smoothstep(0.003, 0.0045, e)); if (abs(vUv.x - uSp) < 0.0016) c = vec3(0.95, 0.15, 0.45); gl_FragColor = vec4(c, uOp); }' }); }
const SHG = new T.PlaneGeometry(200, 160).rotateX(-Math.PI / 2);
const sheet = new T.Mesh(SHG, sheetMat()); sheet.position.y = SHEET; sheet.renderOrder = 12; WXG.add(sheet);
const STK = ['rad', 'ir', 'vis'].map((ch, i) => { const m = new T.Mesh(SHG, sheetMat()); m.position.y = 27 + i * 17; m.scale.setScalar(0.62); m.renderOrder = 13 + i; m.userData.ch = ch; WXG.add(m); return m; });
let sheetOp = 0, volOp = 1;

/* ---------- Marke: Säule unter dem Fadenkreuz ---------- */
const MK = group(WXG); let PRB = null, SNS = null;
const mkPole = mesh(new T.CylinderGeometry(0.16, 0.16, 1, 10), new T.MeshBasicMaterial({ color: 0xff2f86, transparent: true, opacity: 0.9, depthTest: false }), MK), mkRing = tubes(3.2, { depthTest: false }); MK.add(mkRing); mkPole.renderOrder = 30; mkRing.renderOrder = 31;
const ringP = (r, y) => [...Array(48)].map((_, k) => V(Math.cos(k / 48 * TAU) * r, y, Math.sin(k / 48 * TAU) * r)), CR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
tubeGeo([{ p: ringP(3, 0), c: '#ff2f86', closed: true }, ...CR.map(d => ({ p: [V(d[0] * 1.5, 0, d[1] * 1.5), V(d[0] * 4.6, 0, d[1] * 4.6)], c: '#ff2f86' }))], mkRing.geometry);
function placeMark() {
  MK.visible = S.mode === 'wx' && S.mark; if (S.mode !== 'wx') return; PRB = columns(S.px, S.pn, S.px, S.pn)[128]; SNS = sense(PRB);
  const y0 = PRB.h * YK, y1 = S.sheet ? SHEET : Math.max(PRB.h, topOf(PRB)) * YK + 2.5; MK.position.set(X3(S.px), 0, Z3(S.pn)); mkPole.scale.y = y1 - y0; mkPole.position.y = (y0 + y1) / 2; mkRing.position.y = y1 + 0.1; mkPole.visible = !S.sheet && !S.stack; if (S.stack) { MK.visible = false; }
}

/* ---------- Fronten auf dem Boden oder auf dem Bild ---------- */
const FRN = tubes(4.5, { depthTest: false }); FRN.renderOrder = 28; WXG.add(FRN);
const FSY = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, depthTest: false, transparent: true })); FSY.renderOrder = 29; FSY.frustumCulled = false; WXG.add(FSY);
function drawFronts() {
  const on = S.mode === 'wx' && S.fronts && S.scn === 'front' && !S.stack; FRN.visible = FSY.visible = on; if (!on) return;
  const t = S.t, y = S.sheet ? SHEET + 0.2 : 0.4, q = WX.triple(t), c = WX.low(t), cp = [], wp = [], op = [], inn = p => Math.abs(p.x) < 99.5 && Math.abs(p.z) < 79.5;
  for (let n = q[1]; n > -800; n -= 15) cp.push(V(X3(WX.coldX(n, t)), y, Z3(n))); for (let x = q[0]; x < 1000 && x < q[0] + 950; x += 15) wp.push(V(X3(x), y, Z3(WX.warmN(x, t)))); for (let n = q[1]; n < c[1]; n += 12) op.push(V(X3(WX.coldX(n, t)), y, Z3(n)));
  const L = [[cp.filter(inn), '#1d6fe0', 'c', 1], [wp.filter(inn), '#e0364b', 'w', 1], [op.filter(inn), '#8b3fd6', 'o', -1]]; tubeGeo(L.filter(l => l[0].length > 1).map(l => ({ p: l[0], c: l[1] })), FRN.geometry);
  const pos = [], col = [], K = new T.Color();
  for (const [P, cl, k, sg] of L) { K.set(cl); for (let i = 3; i < P.length - 3; i += 5) { const a = P[i - 1], b = P[i + 1], d = b.clone().sub(a).normalize(), m = P[i], nn = V(-d.z, 0, d.x).multiplyScalar(k === 'c' ? -1 : k === 'w' ? -1 : 1); if (k === 'w') nn.multiplyScalar(nn.z > 0 ? -1 : 1); else if (nn.x < 0) nn.multiplyScalar(-1);
    const tri = k === 'c' || (k === 'o' && (i / 5 | 0) % 2), R = 1.7, pts = tri ? [m.clone().addScaledVector(d, -R), m.clone().addScaledVector(nn, R * 1.7), m.clone().addScaledVector(d, R)] : [...Array(9)].map((_, j) => m.clone().addScaledVector(d, -R * Math.cos(j / 8 * Math.PI)).addScaledVector(nn, R * Math.sin(j / 8 * Math.PI)));
    for (let j = 1; j < pts.length - 1; j++) for (const v of [pts[0], pts[j], pts[j + 1]]) { pos.push(v.x, v.y + 0.05, v.z); col.push(K.r, K.g, K.b); } } }
  FSY.geometry.dispose(); FSY.geometry = new T.BufferGeometry(); FSY.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); FSY.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
}
// Schnittlinie
const CUTL = tubes(3); CUTL.renderOrder = 27; WXG.add(CUTL);
function drawCut() { CUTL.visible = S.mode === 'wx' && S.cut; const z = Z3(S.cn); VU.uCut.value = S.cut ? S.cn : -9999; if (S.cut) { const y = S.sheet ? SHEET + 0.2 : 0; tubeGeo([{ p: S.sheet ? [V(-100, y, z), V(100, y, z)] : [V(-100, 0.1, z), V(100, 0.1, z), V(100, TOP * YK, z), V(-100, TOP * YK, z)], closed: !S.sheet, c: '#ff2f86' }], CUTL.geometry); } }

function updWeather() {
  const on = S.mode === 'wx'; WXG.visible = on; if (!on) { MK.visible = false; return; }
  updFields(); const s = sunNow(0, 0), h = clamp(s.mu, -1, 1); PU.uSun.value.set(s.e, Math.max(h, 0.05), -s.n).normalize(); PU.uDay.value = smooth(h, -0.06, 0.22); PU.uWin.value = S.scn === 'high' ? 1 : 0;
  if (S.sheet) { sheet.material.uniforms.uA.value = image(S.ch); sheet.material.uniforms.uB.value = S.ch2 ? image(S.ch2) : null; sheet.material.uniforms.uSp.value = S.ch2 ? S.split : 1.1; }
  STK.forEach(m => { m.visible = S.stack; if (S.stack) { m.material.uniforms.uA.value = image(m.userData.ch); m.material.uniforms.uSp.value = 1.1; } });
  placeMark(); drawFronts(); drawCut();
}
