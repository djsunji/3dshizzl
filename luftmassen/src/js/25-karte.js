// Die Karte: Gelände, Bänder der Luftmassen, Volumenwolken entlang des Wegs, die Luftsäule mit ihren Luftteilchen, Schnitt entlang des Wegs.
const MAPG = group(scene), TL = new T.TextureLoader(), texLoad = [];
function loadTex(u, f) { const t = TL.load(u, x => { dirty = true; if (f) f(x); texLoad.forEach(g => g(x)); }, undefined, () => console.warn('Bild fehlt', u)); t.anisotropy = 8; return t; }
let HG = null;
const TX = { col: loadTex('karte.webp'), h: loadTex('karte-hoehe.webp', t => { const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); HG = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; }) };
function hMap(x, n) { if (!HG) return 0; const i = Math.round(clamp((x / 8400 + 0.5) * HG.w, 0, HG.w - 1)), j = Math.round(clamp((0.5 - (n - AM.N0) / 6720) * HG.h, 0, HG.h - 1)), r = HG.d[(j * HG.w + i) * 4] / 255; return r * r * 4.8; }
const HU = { uCol: { value: TX.col }, uH: { value: TX.h }, uF1: { value: null }, uF0: { value: null }, uJul: { value: 0 }, uShade: { value: 1 } };
const plate = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 260 : 400, COARSE ? 208 : 320).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: HU,
  vertexShader: `uniform sampler2D uH; varying vec2 vUv; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${YK.toFixed(1)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uF0; uniform float uJul, uShade; varying vec2 vUv;
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = texture2D(uH, vUv).g; c = pow(c, vec3(mix(0.72, 0.62, w))) * 1.04; c = mix(c, c * 0.82 + vec3(0.02, 0.07, 0.13), w);
  float lat = vUv.y, lum = dot(c, vec3(0.3, 0.6, 0.1)); vec3 green = vec3(0.36, 0.47, 0.25) * (0.7 + 0.7 * lum); c = mix(c, green, uJul * (1.0 - w) * smoothstep(0.55, 0.66, vUv.x) * smoothstep(0.60, 0.72, lat) * 0.55);
  vec4 f = texture2D(uF0, vUv + vec2(0.006, -0.008)); c *= 1.0 - 0.32 * uShade * smoothstep(0.1, 0.8, f.z);
  float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(vec3(0.93), c, smoothstep(0.002, 0.004, e)), 1.0); }` }));
MAPG.add(plate); mesh(new T.BoxGeometry(200, 3, 160), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.56, 0]);

/* ---------- Temperaturfarben ---------- */
const TC = [[-60, '#3b1d8f'], [-40, '#2746c7'], [-20, '#2f86e8'], [-8, '#6cc3ee'], [2, '#d6eef2'], [10, '#fff0a8'], [18, '#fdbf4e'], [27, '#ee6a34'], [40, '#b3142c']].map(([t, c]) => [t, new T.Color(c)]);
function tCol(t, o) { o = o || new T.Color(); for (let i = 0; i < TC.length - 1; i++) if (t <= TC[i + 1][0] || i === TC.length - 2) return o.copy(TC[i][1]).lerp(TC[i + 1][1], clamp((t - TC[i][0]) / (TC[i + 1][0] - TC[i][0]), 0, 1)); return o; }

/* ---------- Weg der gewählten Luftmasse ---------- */
const NP = 160; let TRK = null, trkKey = '';
function track(k) { const P = []; for (let i = 0; i <= NP; i++) { const a = AM.at(k, i / NP); P.push({ x: a.x, n: a.n, v: V(X3(a.x), 0, Z3(a.n)) }); } return P; }
const TRKS = {}; for (const k in AM.MASS) TRKS[k] = track(k);
const groundY = (x, n) => hMap(x, n) * YK;
const pos3 = (k, u, z) => { const a = AM.at(k, u); return V(X3(a.x), z === undefined ? groundY(a.x, a.n) + 0.4 : z * YK, Z3(a.n)); };
const halfW = u => lerp(300, 460, smooth(u, 0, 0.6)) * (1 - 0.25 * smooth(u, 0.8, 1));                     // halbe Breite des Stroms (km)

/* ---------- Bänder am Boden: Pfeil von der Quelle nach Mitteleuropa ---------- */
const RIB_FS = 'uniform float uT, uA; varying vec3 vC; varying vec2 vQ; void main(){ float s = vQ.y, l = abs(vQ.x), a = uA * (1.0 - smoothstep(0.82, 1.0, l)) * smoothstep(0.0, 0.05, s); float f = fract(s * 9.0 + l * 0.32 - uT * 0.35); float ch = smoothstep(0.0, 0.08, f) * (1.0 - smoothstep(0.30, 0.42, f)); vec3 c = mix(vC, vec3(1.0), 0.45 * ch); c = mix(c, vC * 0.55, smoothstep(0.80, 0.92, l)); gl_FragColor = vec4(c, a * (0.72 + 0.28 * ch)); }';
const clock = { value: 0 };
function ribbon(k, hw) {
  const P = TRKS[k], n = NP, p = new Float32Array((n + 1) * 6 + 9), q = new Float32Array((n + 1) * 4 + 6), c = new Float32Array((n + 1) * 6 + 9), I = []; const end = Math.round(n * 0.93);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aQ', new T.BufferAttribute(q, 2)); g.setAttribute('aC', new T.BufferAttribute(c, 3));
  for (let i = 0; i < end; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const b = (n + 1) * 2; I.push(b, b + 1, b + 2); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uT: clock, uA: { value: 0.92 } }, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, vertexShader: 'attribute vec2 aQ; attribute vec3 aC; varying vec2 vQ; varying vec3 vC; void main(){ vQ = aQ; vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: RIB_FS })); m.frustumCulled = false; m.renderOrder = 2; MAPG.add(m);
  const col = new T.Color(); m.fill = (colOf) => { for (let i = 0; i <= n; i++) { const A = P[Math.max(0, i - 1)].v, B = P[Math.min(n, i + 1)].v, dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz) || 1, w = hw * lerp(0.75, 1, smooth(i / n, 0, 0.3)), y = groundY(P[i].x, P[i].n) + 0.35; colOf(i / n, col);
      for (const s of [0, 1]) { const o = (i * 2 + s) * 3, k2 = s ? 1 : -1; p[o] = P[i].v.x - dz / l * w * k2; p[o + 1] = y; p[o + 2] = P[i].v.z + dx / l * w * k2; q[(i * 2 + s) * 2] = k2; q[(i * 2 + s) * 2 + 1] = i / n; c[o] = col.r; c[o + 1] = col.g; c[o + 2] = col.b; } }
    const E = P[end].v, F = P[n].v, dx = F.x - E.x, dz = F.z - E.z, l = Math.hypot(dx, dz), y = Math.max(groundY(P[n].x, P[n].n), groundY(P[end].x, P[end].n)) + 0.4, w = hw * 2.1, o = b * 3; p.set([E.x - dz / l * w, y, E.z + dx / l * w, E.x + dz / l * w, y, E.z - dx / l * w, F.x, y, F.z], o); q.set([0, 0.9, 0, 0.9, 0, 0.9], b * 2); for (let i = 0; i < 3; i++) c.set([col.r, col.g, col.b], o + i * 3);
    g.attributes.position.needsUpdate = g.attributes.aQ.needsUpdate = g.attributes.aC.needsUpdate = true; }; return m;
}
const RIB = {}; for (const k in AM.MASS) RIB[k] = ribbon(k, 2.3);

/* ---------- Quellregionen: weiche Flecken ---------- */
const REG = {}; for (const k in AM.MASS) { if (k === 'rP') continue; const P = TRKS[k][0].v, m = mesh(new T.CircleGeometry(k === 'cT' ? 19 : 14, 48), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(AM.MASS[k].c) }, uT: clock }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.12), (0.62 * (1.0 - smoothstep(0.35, 1.0, r)) + 0.5 * smoothstep(0.03, 0.0, abs(r - 0.93))) ); }' }), MAPG, [P.x, 1, P.z], [-Math.PI / 2, 0, 0]); m.renderOrder = 1; REG[k] = m; }

/* ---------- Felder für die Wolken: je Kartenzelle der nächste Punkt des Wegs ---------- */
const FX = 168, FY = 134; const mkF = () => { const t = new T.DataTexture(new Uint16Array(FX * FY * 4), FX, FY, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const F0 = mkF(), F1 = mkF(); HU.uF0.value = F0; HU.uF1.value = F1; const NEAR = {};
function nearOf(k) {                                                    // je Zelle: Anteil des Wegs und Abstand (km)
  if (NEAR[k]) return NEAR[k]; const P = TRKS[k], a = new Float32Array(FX * FY * 2);
  for (let j = 0; j < FY; j++) for (let i = 0; i < FX; i++) { const x = ((i + 0.5) / FX - 0.5) * 8400, n = AM.N0 + ((j + 0.5) / FY - 0.5) * 6720; let b = 1e12, bi = 0; for (let q = 0; q <= NP; q += 2) { const d = (P[q].x - x) ** 2 + (P[q].n - n) ** 2; if (d < b) { b = d; bi = q; } } const o = (j * FX + i) * 2; a[o] = bi / NP; a[o + 1] = Math.sqrt(b); }
  return NEAR[k] = a;
}
function fields() {
  const a = nearOf(S.mass), R = AM.run(S.mass, S.mon), H = T.DataUtils.toHalfFloat, A = F0.image.data, B = F1.image.data, N = R.n, st = R.steps, on = S.clouds && S.view !== 'regions';
  for (let q = 0; q < FX * FY; q++) { const u = a[q * 2], d = a[q * 2 + 1], w = halfW(u), e = 1 - smooth(d, w * 0.55, w), f = u * N, i = Math.min(N - 1, Math.floor(f)), g = f - i, s = st[i], t = st[i + 1], L = (x, y) => x + (y - x) * g, near = g < 0.5 ? s : t, cu = z => z.kind === 'cu' || z.kind === 'tcu' || z.kind === 'cb' ? 1 : 0, am = on ? L(s.amt, t.amt) * e * (0.35 + 0.65 * smooth(u, 0.02, 0.1)) : 0, wet = s.top > 0 && t.top > 0;
    A[q * 4] = H(wet ? L(s.base, t.base) : near.base || 0.5); A[q * 4 + 1] = H(wet ? L(s.top, t.top) : near.top || 0.6); A[q * 4 + 2] = H(am); A[q * 4 + 3] = H(L(cu(s), cu(t)));
    const hz = S.mass === 'cT' ? 0.9 : smooth(L(s.b, t.b), 0.2, 0.9) * 0.5; B[q * 4] = H(on ? hz * e : 0); B[q * 4 + 1] = H(S.mass === 'cT' ? 3.6 : 0.9); B[q * 4 + 2] = H(on ? L(s.pcp, t.pcp) * e : 0); B[q * 4 + 3] = H(S.mass === 'cT' ? 1 : 0); }
  F0.needsUpdate = F1.needsUpdate = true;
}

/* ---------- Volumenwolken: Strahl durch den Kasten ---------- */
function noise3() {
  const N = 40, d = new Uint8Array(N * N * N * 2), r = rng(5), mk = n => { const g = new Float32Array(n * n * n * 3).map(() => r()); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, dx = i + a + g[o] - x, dy = j + b + g[o + 1] - y, dz = k + c + g[o + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return Math.sqrt(m); }; };
  const A = mk(4), B = mk(8), C2 = mk(14); for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, z = k / N, o = ((k * N + j) * N + i) * 2; d[o] = 255 * clamp(1.1 - (A(x, y, z) * 0.6 + B(x, y, z) * 0.28 + C2(x, y, z) * 0.12) * 1.25, 0, 1); d[o + 1] = 255 * clamp(1.1 - (B(x, y, z) * 0.65 + C2(x, y, z) * 0.35) * 1.25, 0, 1); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const VU = { uF0: { value: F0 }, uF1: { value: F1 }, uH: HU.uH, u3: { value: noise3() }, uSun: { value: SUN }, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uOp: { value: 1 }, uSteps: { value: COARSE ? 46 : 76 }, uHole: { value: new T.Vector4(0, 0, 0, 0) } };
const volMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: VU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending,
  vertexShader: 'out vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; precision highp sampler3D;
uniform sampler2D uF0, uF1, uH; uniform sampler3D u3; uniform vec3 uSun, uEye; uniform mat4 uInv; uniform float uOp; uniform int uSteps; uniform vec4 uHole; in vec2 vN; out vec4 outC;
const vec3 HB = vec3(100.0, 0.0, 80.0); const float YK = ${YK.toFixed(1)}, HT = ${(TOP * YK).toFixed(1)};
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 uvOf(vec3 p){ return vec2(p.x / 200.0, -p.z / 160.0) + 0.5; }
// Dichte und Lage in der Wolke 0 … 1
vec2 dens(vec3 p, bool fine){
  vec2 wq = fine ? texture(u3, p / 11.0 + 0.17).rg - 0.5 : vec2(0.0); vec4 A = texture(uF0, uvOf(p + vec3(wq.x, 0.0, wq.y) * 2.6)); if (A.z < 0.02) return vec2(0.0); float z = p.y / YK;
  vec2 n = texture(u3, vec3(p.x, p.y * 0.30, p.z) / 25.0).rg; vec2 n2 = fine ? texture(u3, p / 8.5 + 0.3).rg : vec2(0.55, 0.55);
  float st = smoothstep(A.x - 0.12, A.x + 0.05, z) * (1.0 - smoothstep(A.y - 0.05, A.y + 0.22, z + 0.35 * (0.55 - n.g))) * smoothstep(0.05, 0.6, A.z + 0.3 * (n.r - 0.5)) * 1.8;
  float h = clamp((z - A.x) / max(A.y - A.x, 0.2), 0.0, 1.0), tp = A.x + (A.y - A.x) * (0.45 + 0.75 * n.r), ht = clamp((z - A.x) / max(tp - A.x, 0.2), 0.0, 2.0);   // flache Basis, zerfranste Türme verschiedener Höhe
  float cell = n.r * 1.05 - 0.20 * ht * ht - (0.36 - 0.16 * h) * (1.0 - n2.r) - 0.10 * (1.0 - n2.g);
  float cu = smoothstep(A.x - 0.10, A.x + 0.06, z) * (1.0 - smoothstep(0.86, 1.04, ht + 0.25 * (0.55 - n2.r))) * smoothstep(0.0, 0.12, cell - (0.70 - 0.52 * A.z)) * 3.0;
  return vec2(mix(st, cu, smoothstep(0.35, 0.65, A.w)), h); }
void main(){
  vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5))));
  vec3 a = (vec3(-HB.x, 0.0, -HB.z) - ro) / rd, b = (vec3(HB.x, HT, HB.z) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) { outC = vec4(0.0); return; }
  float L = tf - tn, st = clamp(L / float(uSteps), 0.25, 1.9), t = tn + st * hash(gl_FragCoord.xy), T = 1.0; vec3 col = vec3(0.0), sd = normalize(uSun), amb = vec3(0.50, 0.58, 0.72);
  for (int i = 0; i < 150; i++) {
    if (t > tf || T < 0.02) break; vec3 p = ro + rd * t; vec2 u = uvOf(p); float r = texture(uH, u).r; if (p.y < r * r * 4.8 * YK) break;
    float z = p.y / YK, keep = uHole.w > 0.0 ? smoothstep(uHole.w * 0.8, uHole.w * 1.15, max(abs(p.x - uHole.x), abs(p.z - uHole.z))) : 1.0; vec2 d = dens(p, true) * vec2(keep, 1.0);
    if (d.x > 0.02) { float s1 = dens(p + sd * 1.0, true).x, s2 = dens(p + sd * 2.4, false).x, sun = exp(-(min(s1, 1.6) * 0.5 + min(s2, 1.6) * 0.5)); vec3 c = amb * (0.62 + 0.40 * d.y) + vec3(1.0, 0.985, 0.95) * 0.58 * sun * (0.62 + 0.38 * d.y); float al = 1.0 - exp(-d.x * st * 1.3); col += T * al * c; T *= 1.0 - al; }
    vec4 B = texture(uF1, u);
    if (B.x > 0.02 && z < B.y + 0.3) { float n = texture(u3, vec3(p.x, p.y * 2.0, p.z) / 30.0).r, k = B.x * keep * (1.0 - smoothstep(B.y - 0.7, B.y + 0.2, z + 0.6 * (n - 0.5))) * (B.w > 0.5 ? smoothstep(-0.2, 0.9, z) * 0.9 + 0.1 : 1.0), al = 1.0 - exp(-k * st * (B.w > 0.5 ? 0.22 : 0.10) * (0.45 + n)); col += T * al * (B.w > 0.5 ? vec3(0.88, 0.67, 0.40) : vec3(0.78, 0.78, 0.76)); T *= 1.0 - al; }
    if (B.z > 0.1) { vec4 A = texture(uF0, u); if (z < A.x + 0.4 && A.w > 0.3) { float c0 = texture(u3, vec3(p.x, A.x * YK * 0.55, p.z) / 17.0).r, k = smoothstep(0.60, 0.78, c0) * B.z * keep, al = 1.0 - exp(-k * st * 0.55); col += T * al * vec3(0.40, 0.47, 0.57); T *= 1.0 - al; } }
    t += st * (d.x < 0.02 ? 1.2 : 0.8);
  }
  outC = vec4(col, 1.0 - T) * uOp;
}` });
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
let VRT = null, volScale = COARSE ? 0.4 : 0.55;
const volQuad = new T.Mesh(QUADG, new T.ShaderMaterial({ uniforms: { uV: { value: null }, uPx: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D uV; uniform vec2 uPx; varying vec2 vUv; void main(){ vec4 c = texture2D(uV, vUv) * 0.36; c += (texture2D(uV, vUv + vec2(uPx.x, 0.0)) + texture2D(uV, vUv - vec2(uPx.x, 0.0)) + texture2D(uV, vUv + vec2(0.0, uPx.y)) + texture2D(uV, vUv - vec2(0.0, uPx.y))) * 0.11; c += (texture2D(uV, vUv + uPx) + texture2D(uV, vUv - uPx) + texture2D(uV, vUv + vec2(uPx.x, -uPx.y)) + texture2D(uV, vUv - vec2(uPx.x, -uPx.y))) * 0.05; gl_FragColor = c; }',
  transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
volQuad.frustumCulled = false; volQuad.renderOrder = 5; scene.add(volQuad);
function volSize() { const k = volScale * Math.min(1.5, devicePixelRatio || 1), w = Math.max(64, Math.round(stage.clientWidth * k)), h = Math.max(64, Math.round(stage.clientHeight * k)); if (!VRT) VRT = new T.WebGLRenderTarget(w, h, { depthBuffer: false }); else VRT.setSize(w, h); volQuad.material.uniforms.uV.value = VRT.texture; volQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); }
function drawVol() { camera.updateMatrixWorld(); VU.uEye.value.copy(camera.position); VU.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); blit(volMat, VRT); }

/* ---------- Luftsäule: farbig nach der Temperatur, Teilchen steigen, wenn sie instabil ist ---------- */
const COL = group(MAPG), CW = 5, CH = 10; const colTex = new T.DataTexture(new Uint8Array(64 * 4), 1, 64, T.RGBAFormat); colTex.magFilter = colTex.minFilter = T.LinearFilter;
const colMat = new T.ShaderMaterial({ uniforms: { tT: { value: colTex }, uA: { value: 0.40 } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying float vH; varying vec3 vN2; void main(){ vH = position.y; vN2 = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D tT; uniform float uA; varying float vH; varying vec3 vN2; void main(){ vec3 c = texture2D(tT, vec2(0.5, clamp(vH, 0.008, 0.992))).rgb; float l = abs(vN2.x) > 0.5 ? 0.86 : 1.0; gl_FragColor = vec4(c * l, uA * (1.0 - 0.75 * smoothstep(0.75, 1.0, vH))); }' });
const colBox = mesh(new T.BoxGeometry(CW * 2, 1, CW * 2).translate(0, 0.5, 0), colMat, COL); colBox.scale.y = CH * YK; colBox.renderOrder = 7;
const colEdge = tubes(2.4, {}); COL.add(colEdge); colEdge.renderOrder = 8; tubeGeo([0, CH * YK].map(y => ({ p: [V(-CW, y, -CW), V(CW, y, -CW), V(CW, y, CW), V(-CW, y, CW)], closed: true, c: '#ffffff', a: 0.9 })).concat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(d => ({ p: [V(d[0] * CW, 0, d[1] * CW), V(d[0] * CW, CH * YK, d[1] * CW)], c: '#ffffff', a: 0.9, a1: 0.35 }))), colEdge.geometry);
const ND = 260, DOT = dots(ND, 6.5); COL.add(DOT); DOT.renderOrder = 9; const DR = (() => { const r = rng(9); return Array.from({ length: ND }, () => ({ x: (r() - 0.5) * 1.8 * CW, z: (r() - 0.5) * 1.8 * CW, h: r(), v: 0.7 + r() * 0.7, p: r() * TAU, y: r() * CH, up: r() < 0.55 })); })();
const FLX = [0, 1, 2, 3].map(() => { const a = arrow('#e0364b', 0.28, 1); COL.add(a); return a; });
let ST = null;                                                          // Zustand der Säule
function placeCol() {
  ST = AM.col(S.mass, S.mon, S.u); const p = pos3(S.mass, S.u, 0); COL.position.copy(p); COL.position.y = 0.1; const c = new T.Color(), d = colTex.image.data;
  for (let i = 0; i < 64; i++) { const z = (i + 0.5) / 64 * CH; tCol(ST.T[Math.min(AM.NZ - 1, Math.round(z / AM.DZ))], c); d.set([c.r * 255, c.g * 255, c.b * 255, 255], i * 4); } colTex.needsUpdate = true;
  const L = clamp(Math.abs(ST.dT) * 0.5, 0.0, 5.5), up = ST.dT > 0; FLX.forEach((a, i) => { a.visible = L > 0.35; a.userData.col(up ? '#e0364b' : '#1d6fe0'); const q = V([-1, 1, 1, -1][i] * CW * 0.62, 0.3, [-1, -1, 1, 1][i] * CW * 0.62); if (L > 0.35) { if (up) a.set(q, V(0, 1, 0), L); else a.set(q.setY(0.3 + L), V(0, -1, 0), L); } });
}
const _c = new T.Color();
function moveDots(dt) {
  if (!ST) return; const P = DOT.geometry.attributes.position, C2 = DOT.geometry.attributes.color, conv = ST.dT > 0 && ST.kind !== 'st' && ST.kind !== 'fog', top = conv ? Math.max(ST.top || 0, ST.depth) : 0.4, sp = conv ? 0.5 + 0.35 * Math.min(6, top) : 0.1;
  for (let i = 0; i < ND; i++) { const o = DR[i]; let a = 0.9; if (i < 170) { if (o.up) o.y += dt * sp * o.v; else o.y -= dt * sp * 0.6 * o.v; if (o.y > top) { o.up = false; o.y = top; } if (o.y < 0.08) { o.up = true; o.y = 0.08; } } else o.y = 0.6 + o.h * (CH - 1);
    const w = Math.sin(clock.value * o.v + o.p) * (conv ? 0.35 : 0.12); P.setXYZ(i, o.x + w, o.y * YK, o.z + w * 0.7); tCol(ST.T[Math.min(AM.NZ - 1, Math.round(o.y / AM.DZ))], _c); if (i < 170) _c.lerp(new T.Color('#ffffff'), 0.25); C2.setXYZ(i, _c.r * a, _c.g * a, _c.b * a); }
  P.needsUpdate = C2.needsUpdate = true;
}

/* ---------- Schnitt entlang des Wegs: Temperatur, Wolken, 0-Grad-Linie ---------- */
const CUT = canvasTex(1024, 352), cutMat = new T.MeshBasicMaterial({ map: CUT.t, side: T.DoubleSide, transparent: true, opacity: 0.96 }); let CUTM = null, cutKey = '';
function paintCut(g, W, H, k, mon) {                                    // links die Quelle, rechts Zürich; Höhe 11 km
  const R = AM.run(k, mon), n = R.n, c = new T.Color(), ny = 88, img = document.createElement('canvas'); img.width = n + 1; img.height = ny; const q = img.getContext('2d'), I = q.createImageData(n + 1, ny);
  for (let i = 0; i <= n; i++) for (let j = 0; j < ny; j++) { const z = (1 - (j + 0.5) / ny) * 11; tCol(R.steps[i].T[Math.min(AM.NZ - 1, Math.round(z / AM.DZ))], c); I.data.set([c.r * 255, c.g * 255, c.b * 255, 255], (j * (n + 1) + i) * 4); }
  q.putImageData(I, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(img, 0, 0, W, H); const X = i => i / n * W, Y = z => H - z / 11 * H, r = rng(3);
  if (k === 'cT') { const gr = g.createLinearGradient(0, Y(4), 0, H); gr.addColorStop(0, 'rgba(190,120,40,0)'); gr.addColorStop(0.3, 'rgba(190,120,40,.42)'); gr.addColorStop(1, 'rgba(190,120,40,.42)'); g.fillStyle = gr; g.fillRect(0, Y(4), W, H - Y(4)); }
  // Wolken Bildpunkt für Bildpunkt: Schichten durchgehend, Quellwolken als einzelne zerfranste Türme mit flacher Basis
  const cw = 640, ch = Math.round(640 * H / W), cl = document.createElement('canvas'); cl.width = cw; cl.height = ch; const cg = cl.getContext('2d'), D = cg.createImageData(cw, ch), LT = (() => { const a = new Float32Array(64 * 64).map(() => r()); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), q = (p, o) => a[((o & 63) << 6) + (p & 63)]; return lerp(lerp(q(i, j), q(i + 1, j), su), lerp(q(i, j + 1), q(i + 1, j + 1), su), sv); }; })(), fb = (x, y) => LT(x, y) * 0.5 + LT(x * 2.1 + 9, y * 2.1) * 0.3 + LT(x * 4.3, y * 4.3 + 5) * 0.2;
  for (let x = 0; x < cw; x++) { let s = R.steps[Math.round(x / cw * n)]; const P = 34, isCu = q => q.amt && q.kind !== 'st' && q.kind !== 'fog', m = R.steps[Math.min(n, Math.round((Math.floor(x / P) + 0.5) * P / cw * n))]; if (isCu(m)) s = m; else if (isCu(s)) s = m; if (!s.amt) continue; const cu = isCu(s), c0 = Math.floor(x / P), jx = LT(c0 * 7.3, 3.5), hx = 0.72 + 0.4 * LT(c0 * 5.1, 9.5), top = Math.max(s.top, s.base + 0.35), wd = P * clamp(0.30 + 0.05 * (top - s.base), 0.3, 0.5), u = Math.abs(x - (c0 + 0.5) * P - (jx - 0.5) * 8) / wd;
    for (let y = 0; y < ch; y++) { const z = (1 - (y + 0.5) / ch) * 11, o = (y * cw + x) * 4, f = fb(x / 9, y / 9) - 0.5; let a = 0, l = 1; if (z >= s.base - 0.05) { if (cu) { const h = (z - s.base) / ((top - s.base) * hx); if (h < 1.3) { a = clamp((Math.min(1 - u * (0.95 + 0.35 * h), (1.05 - h) * 1.6) + f * 0.9) * 5, 0, 1) * clamp((z - s.base + 0.05) * 14, 0, 1); l = 0.80 + 0.16 * h + f * 0.35; } } else { a = clamp((top + 0.1 - z + f * 0.5) * 4, 0, 1); l = 0.86 + f * 0.3; } } else if (cu && s.pcp > 0.15 && u < 0.7) { a = 0.42 * clamp(LT((x - z * 1.5) / 1.6, 2.2) * 1.8 - 0.5, 0, 1); D.data.set([70, 100, 150, a * 255], o); continue; }
      if (a > 0) { const q = clamp(l, 0.6, 1); D.data.set([255 * q, 255 * Math.min(1, q * 1.02), 255 * Math.min(1, q * 1.05), a * 250], o); } } }
  cg.putImageData(D, 0, 0); g.drawImage(cl, 0, 0, W, H);
  g.setLineDash([W / 90, W / 140]); g.strokeStyle = '#0b2350'; g.lineWidth = Math.max(2, W / 400); g.beginPath(); let pen = false; for (let i = 0; i <= n; i++) { const t = R.steps[i].T; let z = -1; for (let j = AM.NZ - 1; j > 0; j--) if (t[j] < 0 && t[j - 1] >= 0) { z = AM.Z[j]; break; } if (z < 0) { pen = false; continue; } if (pen) g.lineTo(X(i), Y(z)); else { g.moveTo(X(i), Y(z)); pen = true; } } g.stroke(); g.setLineDash([]);
}
function buildCut() {
  const key = S.mass + S.mon; if (cutKey === key) return; cutKey = key; paintCut(CUT.g, 1024, 352, S.mass, S.mon); CUT.t.needsUpdate = true; if (CUTM) { MAPG.remove(CUTM); CUTM.geometry.dispose(); }
  const P = TRKS[S.mass], p = [], uv = [], I = []; for (let i = 0; i <= NP; i++) { p.push(P[i].v.x, 0.05, P[i].v.z, P[i].v.x, 11 * YK, P[i].v.z); uv.push(i / NP, 0, i / NP, 1); if (i < NP) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(I); CUTM = new T.Mesh(g, cutMat); CUTM.renderOrder = 6; MAPG.add(CUTM);
}
const ZRH = AM.proj(8.55, 47.46), zP = V(X3(ZRH[0]), 0, Z3(ZRH[1])); const pin = mesh(new T.CylinderGeometry(0.12, 0.12, 9, 8), new T.MeshBasicMaterial({ color: 0xd6246e, depthTest: false, transparent: true }), MAPG, [zP.x, 4.5, zP.z]); pin.renderOrder = 10;

let fKey = '', rKey = '';
function updMap() {
  const on = S.mode === 'map'; if (!on) return; const all = S.view === 'all' || S.view === 'regions', cut = S.view === 'cut'; HU.uJul.value = S.mon === 'jul' ? 1 : 0;
  const rk = [all, S.mass, S.mon, !!HG].join(); if (rk !== rKey) { rKey = rk; const c0 = new T.Color(); for (const k in RIB) { RIB[k].visible = all ? S.view === 'all' : k === S.mass; if (!RIB[k].visible) continue; const R = AM.run(k, S.mon); RIB[k].fill(all ? (u, c) => c.set(AM.MASS[k].c) : (u, c) => tCol(R.steps[Math.round(u * R.n)].T[0], c)); } }
  for (const k in REG) REG[k].visible = S.view === 'regions' || (S.view === 'all' && S.regions); for (const k in RIB) { RIB[k].visible = all ? S.view === 'all' : k === S.mass && S.view !== 'arrive' && !(S.view === 'follow' && S.u > 0.85); }   // die Pfeilspitze läge sonst in den Bergen
  pin.visible = S.view !== 'follow'; const fk = [S.mass, S.mon, S.clouds].join(); if (!all && fk !== fKey) { fKey = fk; fields(); } HU.uShade.value = all || cut || !S.clouds ? 0 : 1;
  buildCut(); CUTM.visible = cut; volQuad.visible = !all && !cut && (S.clouds || S.mass === 'cT'); COL.visible = !all; colMat.uniforms.uA.value = cut ? 0.12 : 0.42; if (!all) placeCol(); else ST = null;
  VU.uHole.value.set(COL.position.x, 0, COL.position.z, S.view === 'follow' ? CW : 0);
}
