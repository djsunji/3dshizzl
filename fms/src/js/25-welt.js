// Welt: Zürich bis Barcelona mit echten Höhen (×1,8), Alpen im Dezember mit Schnee, Mittelmeer, Pisten von Zürich und Barcelona.
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
function decodeH(q) {
  const s = typeof atob === 'function' ? atob(q.d) : Buffer.from(q.d, 'base64').toString('latin1'), H = new Float32Array(q.nx * q.nz); let v = 0, i = 0, n = 0; const s8 = c => c > 127 ? c - 256 : c;
  while (i < s.length) { const c = s.charCodeAt(i++); if (c === 128) { let w = s.charCodeAt(i) | s.charCodeAt(i + 1) << 8; if (w > 32767) w -= 65536; i += 2; v += w; } else v += s8(c); H[n++] = v > 0 ? v * q.q : v * q.q * 8; }
  return H;
}
/* Pisten: Mitte, Länge, Richtung; das Gelände wird darum herum auf Pistenhöhe geglättet */
const STRIPS = [['LSZH', '16', '34'], ['LSZH', '14', '32'], ['LSZH', '10', '28'], ['LEBL', '06L', '24R'], ['LEBL', '06R', '24L'], ['LEBL', '02', '20']].map(([ap, a, b]) => { const A = RWY[ap][a], B = RWY[ap][b], p = map(A), q = map(B); return { ap, a, b, p, q, ha: A.el * FTKM * 1000, hb: B.el * FTKM * 1000, L: Math.hypot(q.x - p.x, q.z - p.z) }; });
const HF = {};
for (const k of ['gross', 'zrh', 'bcn']) { const q = HOEHEN[k], H = decodeH(q);
  if (k !== 'gross') for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const x = (q.x0 + i * q.st) / 1000, z = (q.z0 + j * q.st) / 1000; let w = 0, s = 0, m = 9; for (const r of STRIPS) { const ux = (r.q.x - r.p.x) / r.L, uz = (r.q.z - r.p.z) / r.L, t = (x - r.p.x) * ux + (z - r.p.z) * uz, c = Math.abs((x - r.p.x) * -uz + (z - r.p.z) * ux), e = Math.hypot(Math.max(0, -t, t - r.L), c); if (e > 1.6) continue; const g = 1 / (0.05 + e * e); w += g; s += g * lerp(r.ha, r.hb, clamp(t / r.L, 0, 1)); m = Math.min(m, e); } if (m < 1.5) { const o = j * q.nx + i, u = clamp((m - 0.45) / 1.05, 0, 1), t = s / w - 1.5; H[o] = lerp(t, H[o], u * u * (3 - 2 * u)); } }
  HF[k] = { q, H, at(x, z) { const u = clamp((x * 1000 - q.x0) / q.st, 0, q.nx - 1.001), v = clamp((z * 1000 - q.z0) / q.st, 0, q.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * q.nx + i; return (H[o] * (1 - a) + H[o + 1] * a) * (1 - c) + (H[o + q.nx] * (1 - a) + H[o + q.nx + 1] * a) * c; } }; }
const inBox = (q, x, z) => x * 1000 > q.x0 && x * 1000 < q.x0 + (q.nx - 1) * q.st && z * 1000 > q.z0 && z * 1000 < q.z0 + (q.nz - 1) * q.st;
const hgt = (x, z) => Math.max(0, (inBox(HOEHEN.zrh, x, z) ? HF.zrh : inBox(HOEHEN.bcn, x, z) ? HF.bcn : HF.gross).at(x, z)), gy = (x, z) => hgt(x, z) / 1000 * VX;   // m über Meer, Höhe im Bild
const EXT = (q => ({ x0: q.x0 / 1000, x1: (q.x0 + (q.nx - 1) * q.st) / 1000, z0: q.z0 / 1000, z1: (q.z0 + (q.nz - 1) * q.st) / 1000 }))(HOEHEN.gross), onMap = p => { const q = map(p); return q.x > EXT.x0 + 5 && q.x < EXT.x1 - 5 && q.z > EXT.z0 + 5 && q.z < EXT.z1 - 5; };

const fTex = (d, w, h) => { const t = new T.DataTexture(d, w, h, T.RedFormat, T.FloatType); t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; return t; };
const bx4 = q => new T.Vector4(q.x0 / 1000, (q.x0 + (q.nx - 1) * q.st) / 1000, q.z0 / 1000, (q.z0 + (q.nz - 1) * q.st) / 1000);
const WU = { uFog: { value: new T.Color() }, uDark: { value: 0 }, uSun: { value: SUN }, uVis: { value: 1500 }, uBox: { value: bx4(HOEHEN.gross) }, tH: { value: fTex(HF.gross.H, HOEHEN.gross.nx, HOEHEN.gross.nz) }, uHn: { value: new T.Vector2(HOEHEN.gross.nx, HOEHEN.gross.nz) }, uN1: { value: bx4(HOEHEN.zrh) }, uN2: { value: bx4(HOEHEN.bcn) } };
const COMMON = `uniform vec3 uFog, uSun; uniform vec2 uHn; uniform float uDark, uVis; uniform vec4 uBox, uN1, uN2; uniform sampler2D tH; varying vec3 vW;
${NOISE_GLSL}
float samp(vec2 m){ vec2 q = clamp((m - uBox.xz) / (uBox.yw - uBox.xz), 0.0, 1.0) * (uHn - 1.0), i = floor(q), f = q - i, e = 1.0 / uHn, o = (i + 0.5) * e;
  return mix(mix(texture2D(tH, o).r, texture2D(tH, o + vec2(e.x, 0.0)).r, f.x), mix(texture2D(tH, o + vec2(0.0, e.y)).r, texture2D(tH, o + e).r, f.x), f.y); }
float rim(vec2 m){ vec2 a = abs((m - 0.5 * (uBox.xz + uBox.yw)) / (0.5 * (uBox.yw - uBox.xz))); float e = pow(pow(a.x, 5.0) + pow(a.y, 5.0), 0.2); return smoothstep(0.80, 0.985, e + (fb(m / 60.0) - 0.5) * 0.06); }
vec3 fin(vec3 c, vec2 m, float d){ float hz = 1.0 - exp(-pow(d / uVis, 1.5)); return mix(c, uFog, clamp(max(hz, rim(m)), 0.0, 1.0)); }`;
const VS = 'varying vec3 vW; varying vec3 vN; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vH = position.y / 0.0018; gl_Position = projectionMatrix * viewMatrix * w; }';
const sea = new T.Mesh(new T.PlaneGeometry(9000, 9000, 60, 60).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: WU, depthWrite: false, extensions: { derivatives: true }, vertexShader: VS, fragmentShader: `${COMMON}
void main(){ vec2 m = vW.xz; float d = length(cameraPosition - vW), h = samp(m), pm = max(fwidth(m.x) + fwidth(m.y), 0.00005);
  vec3 c = mix(vec3(0.06, 0.24, 0.38), vec3(0.035, 0.15, 0.28), smoothstep(150.0, 2200.0, -h)); c = mix(vec3(0.13, 0.40, 0.46), c, smoothstep(0.0, 160.0, -h)); c *= 0.94 + 0.12 * fb(m / 21.0);
  float w = (vn(m / 0.06 + vn(m / 0.2) * 3.0) - 0.5) * (1.0 - smoothstep(0.012, 0.06, pm)); c *= 1.0 + w * 0.25; vec3 v = normalize(cameraPosition - vW); c = mix(c, uFog * 0.92, pow(1.0 - max(v.y, 0.0), 4.0) * 0.5);
  vec3 r = reflect(-v, normalize(vec3((vn(m / 1.5) - 0.5) * 0.06, 1.0, (vn(m / 1.3 + 7.0) - 0.5) * 0.06))); c += vec3(1.0, 0.93, 0.8) * pow(max(dot(r, uSun), 0.0), 70.0) * 0.22 * (1.0 - uDark);
  c = mix(c, c * vec3(0.22, 0.26, 0.4), uDark); gl_FragColor = vec4(fin(c, m, d), 1.0); }` }));
sea.frustumCulled = false; sea.renderOrder = -5; scene.add(sea);
// Land: Felder, Wald, Fels, im Dezember Schnee ab etwa 1500 m, um Barcelona trockener
function landMesh(k) {
  const { q, H } = HF[k], pos = new Float32Array(q.nx * q.nz * 3), idx = [], land = (a, b, c, d) => H[a] > 0 || H[b] > 0 || H[c] > 0 || H[d] > 0;
  for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const o = j * q.nx + i; pos[o * 3] = (q.x0 + i * q.st) / 1000; pos[o * 3 + 1] = Math.max(-20, H[o]) * 0.001 * VX; pos[o * 3 + 2] = (q.z0 + j * q.st) / 1000; }
  for (let j = 0; j < q.nz - 1; j++) for (let i = 0; i < q.nx - 1; i++) { const a = j * q.nx + i, b = a + q.nx; if (land(a, b, a + 1, b + 1)) idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: WU, defines: k === 'gross' ? { GROSS: 1 } : {}, extensions: { derivatives: true }, vertexShader: VS, fragmentShader: `${COMMON}
varying vec3 vN; varying float vH;
bool inb(vec2 m, vec4 b){ return m.x > b.x + 0.3 && m.x < b.y - 0.3 && m.y > b.z + 0.3 && m.y < b.w - 0.3; }
void main(){ vec2 m = vW.xz; float d = length(cameraPosition - vW), pm = max(fwidth(m.x) + fwidth(m.y), 0.00005);
#ifdef GROSS
  if (inb(m, uN1) || inb(m, uN2)) discard;
#endif
  if (vH < 1.0 + (vn(m / 0.33) - 0.5) * 1.6) discard;
  vec3 n = normalize(vN); float st = 1.0 - n.y, no = fb(m / 9.0), n2 = fb(m / 1.3), so = smoothstep(60.0, 260.0, m.y);
  vec2 r = mat2(0.93, 0.36, -0.36, 0.93) * m, bs = vec2(0.42, 0.26), bc = floor(r / bs); float k1 = h21(bc + 1.7);
  vec3 fld = k1 < 0.4 ? vec3(0.40, 0.47, 0.26) : k1 < 0.7 ? vec3(0.50, 0.50, 0.31) : vec3(0.46, 0.41, 0.29); fld *= 0.93 + 0.14 * vn(m / 0.05); fld = mix(fld, vec3(0.42, 0.46, 0.29), smoothstep(0.05, 0.3, pm)); fld = mix(fld, fld * vec3(1.16, 1.06, 0.92), so);
  vec3 fo = mix(vec3(0.16, 0.24, 0.15), vec3(0.25, 0.31, 0.19), n2), rk = mix(vec3(0.48, 0.45, 0.41), vec3(0.60, 0.57, 0.52), n2), sn = vec3(0.92, 0.95, 0.99);
  float fw = smoothstep(0.50, 0.62, no + st * 1.4 + smoothstep(500.0, 1100.0, vH) * 0.18); float fa = smoothstep(0.12, 0.9, pm); fw = mix(fw, 0.22 + 0.55 * smoothstep(0.35, 0.68, fb(m / 45.0 + 9.0) + smoothstep(400.0, 1200.0, vH) * 0.25), fa * 0.8); vec3 c = mix(fld, fo, fw * 0.85);
  c = mix(c, rk, smoothstep(1650.0, 2150.0, vH + (no - 0.5) * 400.0)); float sl = mix(1450.0, 1900.0, so); c = mix(c, sn, smoothstep(sl, sl + 450.0, vH + (n2 - 0.5) * 500.0) * (1.0 - smoothstep(0.42, 0.62, st) * 0.7));
  float tw = smoothstep(0.70, 0.76, fb(m / 4.2 + 4.0)) * (1.0 - smoothstep(450.0, 650.0, vH)); vec2 hc = floor(r / 0.05); c = mix(c, mix(vec3(0.60, 0.58, 0.55), h21(hc) < 0.4 ? vec3(0.42, 0.42, 0.42) : vec3(0.72, 0.62, 0.55), 1.0 - smoothstep(0.02, 0.07, pm)), tw * 0.6);
  c *= 0.46 + 0.74 * max(0.0, dot(n, uSun)) ; c = mix(c, c * vec3(0.17, 0.20, 0.33), uDark); c += vec3(1.0, 0.72, 0.4) * tw * uDark * 0.35;
  gl_FragColor = vec4(fin(c, m, d), 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = -4; scene.add(m); return m;
}
const LAND = ['gross', 'zrh', 'bcn'].map(landMesh);
/* Pisten */
const RWG = group(scene);
function rwTex(a, b, L) {
  const c = canvasTex(128, 2048), g = c.g, W = 128, H = 2048, mpp = L * 1000 / H, Y = m => H - m / mpp; g.fillStyle = '#41444a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f4f0'; g.fillRect(2, 0, 3, H); g.fillRect(W - 5, 0, 3, H);
  for (let i = 0; i < 8; i++) for (const m of [40, L * 1000 - 10]) g.fillRect(12 + i * 13 + (i > 3 ? 4 : 0), Y(m), 7, 30 / mpp);
  const num = (t, m, r) => { g.save(); g.translate(W / 2, Y(m)); if (r) g.rotate(Math.PI); g.scale(1, 1.2); g.font = '700 34px Arial Narrow, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(t, 0, 0); g.restore(); }; num(a, 80); num(b, L * 1000 - 80, 1);
  for (let m = 160; m < L * 1000 - 160; m += 60) g.fillRect(W / 2 - 1.5, Y(m + 32), 3, 32 / mpp); c.t.encoding = T.sRGBEncoding; return c.t;
}
STRIPS.forEach(r => {
  const n = 12, W = 0.05, pos = [], uv = [], idx = [], ux = (r.q.x - r.p.x) / r.L, uz = (r.q.z - r.p.z) / r.L;
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { pos.push(r.p.x + ux * r.L * i / n - uz * s * W / 2, (lerp(r.ha, r.hb, i / n) + 1.2) / 1000 * VX, r.p.z + uz * r.L * i / n + ux * s * W / 2); uv.push((s + 1) / 2, i / n); } for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = mesh(g, new T.MeshBasicMaterial({ map: rwTex(r.a, r.b, r.L), side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }), RWG); m.renderOrder = -3; m.frustumCulled = false;
});
themeHooks.push(d => { WU.uFog.value.set(TH.hor); WU.uDark.value = d ? 1 : 0; });

/* ---------- Erdkugel für Wegpunkte weit weg (Bild aus ../navigationsglobus) ---------- */
const gv = (p, h) => { const a = p.la * DEG, o = p.lo * DEG, r = RG + (h || 0); return V(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o)); };
const GU = { tDay: { value: null }, uReady: { value: 0 }, uSun: { value: gv({ la: 25, lo: -30 }).normalize() } };
mesh(new T.SphereGeometry(RG, 160, 80), new T.ShaderMaterial({ uniforms: GU, vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(position); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform sampler2D tDay; uniform vec3 uSun; uniform float uReady; varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vec3 N = normalize(vN), W = normalize(cameraPosition - vW); float l = max(dot(N, uSun), 0.0); vec3 c = mix(vec3(0.16, 0.27, 0.45), texture2D(tDay, vUv).rgb, uReady) * (0.35 + 0.8 * l); float f = pow(1.0 - max(dot(N, W), 0.0), 2.4); gl_FragColor = vec4(mix(c, vec3(0.36, 0.6, 1.0), f * 0.55), 1.0); }' }), glS);
new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.anisotropy = 8; GU.tDay.value = t; GU.uReady.value = 1; dirty = true; });
{ const sp = mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: 'varying vec3 vD; float h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } void main(){ vec3 d = normalize(vD), g = floor(d * 260.0); float r = h(g), s = step(0.9976, r) * smoothstep(0.5, 0.1, length(fract(d * 260.0) - 0.5)); gl_FragColor = vec4(vec3(0.012, 0.02, 0.045) + vec3(0.8, 0.86, 1.0) * s * (0.4 + 0.6 * h(g + 3.0)), 1.0); }' }), glS); sp.frustumCulled = false; sp.renderOrder = -10; }
