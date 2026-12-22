// Sicht über dem Seeland: echtes Gelände, zwei Luftschichten mit eigener Trübung, Kontrast nach Koschmieder für jeden Bildpunkt.
// Dazu die schwarzen Tafeln in bekannten Abständen, die Cessna 172, Regen und Schnee, Sektoren des Beobachters.
// Gelände und Luftbilder aus vogelschlag/ (LAND = 15-landschaft.js; Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles).
const RWL = 2500, OBS = V(1250, 28, 300);
/* ---------- Dunst als GLSL: A = links (oder überall), B = rechts der Trennlinie ---------- */
const mkAir = () => ({ b: new T.Vector4(0.05, 0.013, 1000, 0), col: new T.Vector4(0.8, 0.8, 0.8, 0.5) });
const AIR = { A: mkAir(), B: mkAir() }, AU = { uA: { value: AIR.A.b }, uAc: { value: AIR.A.col }, uB: { value: AIR.B.b }, uBc: { value: AIR.B.col }, uCutX: { value: 1e6 }, uSunE: { value: V(-0.6, 0.35, 0.3).normalize() }, uSec: { value: new Float32Array(8) }, uSecOn: { value: 0 }, uObs: { value: OBS }, uT: clock };
const GL_AIR = `uniform vec4 uA, uAc, uB, uBc; uniform float uCutX, uSecOn; uniform vec3 uSunE, uObs; uniform float uSec[8];
float layF(float y, float zi){ float w = zi * 0.10, q = clamp((y - (zi - w)) / (2.0 * w), 0.0, 1.0); return y < zi - w ? y : (zi - w) + 2.0 * w * (q - 0.5 * q * q); }
float secB(vec2 p){ vec2 d = p - uObs.xz; float a = atan(-d.x, d.y) / 0.78539816; a = mod(a + 8.0, 8.0); int i = int(floor(a)); float f = smoothstep(0.3, 0.7, fract(a)); float x = 0.0, y = 0.0; for (int k = 0; k < 8; k++) { if (k == i) x = uSec[k]; if (k == (i + 1 - 8 * ((i + 1) / 8))) y = uSec[k]; } return mix(x, y, f); }
void airNow(out vec4 b, out vec4 c){ bool r = gl_FragCoord.x > uCutX; b = r ? uB : uA; c = r ? uBc : uAc; }
vec3 airCol(vec3 d, vec4 c, float share, float grey){ float m = max(dot(d, uSunE), 0.0); vec3 hi = vec3(0.68, 0.80, 0.93); vec3 lo = c.rgb * (1.08 - 0.12 * c.a * (1.0 - m) + c.a * (0.10 * pow(m, 3.0) + 0.30 * pow(m, 22.0)) * (1.0 - grey)); return mix(hi, lo, share); }
// Punkt w mit Farbe c, gesehen von der Kamera
vec3 hazed(vec3 c, vec3 w){ vec4 b, k; airNow(b, k); vec3 e = cameraPosition, d = w - e; float L = length(d), dy = d.y, f = abs(dy) < 1.0 ? (e.y < b.z ? 1.0 : 0.0) : (layF(w.y, b.z) - layF(e.y, b.z)) / dy; f = clamp(f, 0.0, 1.0);
  float b1 = b.x; if (uSecOn > 0.5) b1 = secB(w.xz); float tl = L * 0.001 * f * b1, tu = L * 0.001 * (1.0 - f) * b.y, t = exp(-tl - tu); return mix(airCol(d / L, k, tl / max(tl + tu, 1e-5), b.w), c, t); }
`;
const FARN = 400000;
/* ---------- Himmel ---------- */
const esky = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({ uniforms: AU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `varying vec3 vD; ${GL_AIR}
void main(){ vec3 d = normalize(vD); vec4 b, k; airNow(b, k); float h = d.y, m = max(dot(d, uSunE), 0.0);
  vec3 c = mix(vec3(0.70, 0.82, 0.94), vec3(0.22, 0.45, 0.80), pow(clamp(h, 0.0, 1.0), 0.55)); c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.9994, 0.9998, m) * 1.2 + pow(m, 60.0) * 0.25); c = mix(c, vec3(0.62, 0.67, 0.72) - 0.10 * clamp(h, 0.0, 1.0), b.w);
  if (h < 0.0) c = vec3(0.45, 0.52, 0.46);
  float e = cameraPosition.y, len, lo; if (h > 0.0) { lo = max(b.z - layF(e, b.z), 0.0) / max(h, 0.004); lo = min(lo, 160000.0); len = 7000.0 / max(h, 0.03); } else { len = min(e / max(-h, 0.0005), 260000.0); lo = len * clamp(layF(e, b.z) / max(e, 1.0), 0.0, 1.0); len -= lo; if (e > b.z) len = min(len, 260000.0); }
  float b1 = b.x; if (uSecOn > 0.5) b1 = secB(cameraPosition.xz + d.xz * 5000.0); float tl = lo * 0.001 * b1, tu = h < 0.0 ? len * 0.001 * b.y : 0.0; c = mix(airCol(d, k, tl / max(tl + tu, 1e-5), b.w), c, exp(-tl - tu)); gl_FragColor = vec4(c, 1.0); }` }));
esky.frustumCulled = false; esky.renderOrder = -10; eye.add(esky);
const eSun = new T.DirectionalLight(0xfff3e0, 0.9), eHemi = new T.HemisphereLight(0xe6f0ff, 0x7a8468, 0.6); eye.add(eSun, eHemi);

/* ---------- Gelände ---------- */
const GR = {}, i16 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
const bits = (s, n) => { const b = atob(s), o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = (b.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1) * 255; return o; };
const APR = { x0: -620, x1: 3260, z0: -640, z1: 470 }, aptD = (x, z) => Math.hypot(Math.max(APR.x0 - x, 0, x - APR.x1), Math.max(APR.z0 - z, 0, z - APR.z1));
function gridH(G, x, z) { const fi = clamp((x - G.x) / G.s, 0, G.n - 1.001), fj = clamp((z - G.z) / G.s, 0, G.n - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * G.n + i; return lerp(lerp(G.H[k], G.H[k + 1], u), lerp(G.H[k + G.n], G.H[k + G.n + 1], u), v); }
for (const k of ['far', 'mid']) { const L = LAND[k], raw = i16(L.h), H = new Float32Array(L.n * L.n); GR[k] = { x: L.x, z: L.z, s: L.s, n: L.n, H };
  for (let j = 0, q = 0; j < L.n; j++) for (let i = 0; i < L.n; i++, q++) { const x = L.x + i * L.s, z = L.z + j * L.s; let h = raw[q] / 4 * smooth(aptD(x, z), 60, 900); if (k === 'mid') { const e = Math.min(i, j, L.n - 1 - i, L.n - 1 - j); if (e < 5) h = lerp(gridH(GR.far, x, z), h, e / 5); } H[q] = h; } }
const hEye = (x, z) => { const M = GR.mid, e = (M.n - 1) * M.s; return gridH(x > M.x && x < M.x + e && z > M.z && z < M.z + e ? M : GR.far, x, z); };
function gridGeo(G, skip) { const n = G.n, P = new Float32Array(n * n * 3), I = []; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { P[3 * k] = G.x + i * G.s; P[3 * k + 1] = G.H[k]; P[3 * k + 2] = G.z + j * G.s; if (i < n - 1 && j < n - 1 && !(skip && skip(G.x + (i + 0.5) * G.s, G.z + (j + 0.5) * G.s))) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1)); g.computeVertexNormals(); return g; }
const plain = () => { const t = new T.DataTexture(new Uint8Array([122, 134, 84, 255]), 1, 1, T.RGBAFormat); t.needsUpdate = true; return t; };
const maskTex = b => { const t = new T.DataTexture(bits(b, 512 * 512), 512, 512, T.RedFormat, T.UnsignedByteType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const LU = Object.assign({ tN: { value: plain() }, tM: { value: plain() }, tF: { value: plain() }, tW: { value: maskTex(LAND.water) }, tWF: { value: maskTex(LAND.waterFar) }, uSnow: { value: 0 }, uWet: { value: 0 } }, AU);
let photoLeft = -1;
function photos() {                                                     // erst laden, wenn die Sicht gebraucht wird
  if (photoLeft >= 0) return; photoLeft = 3; for (const [k, f] of [['tF', 'fern'], ['tM', 'mitte'], ['tN', 'nah']]) TL.load('../vogelschlag/' + f + '.webp', t => { if (k === 'tM' && COARSE) { const c = document.createElement('canvas'); c.width = c.height = 2048; c.getContext('2d').drawImage(t.image, 0, 0, 2048, 2048); t = new T.CanvasTexture(c); } t.flipY = false; t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; LU[k].value = t; photoLeft--; dirty = true; }, undefined, () => { photoLeft--; console.warn('Luftbild fehlt', f); });
}
const GL_N = 'float h21(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0)), u.x), u.y); } float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }\n';
const terrMat = new T.ShaderMaterial({ uniforms: LU, extensions: { derivatives: true }, vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tN, tM, tF, tW, tWF; uniform float uSnow, uWet; varying vec3 vP; varying vec3 vN; ${GL_N}${GL_AIR}
float inside(vec2 u, float e){ vec2 d = min(u, 1.0 - u); return smoothstep(0.0, e, min(d.x, d.y)); }
float box(vec2 p, vec2 c, vec2 h, float px){ vec2 d = abs(p - c) - h; return 1.0 - smoothstep(-px, px, max(d.x, d.y)); }
void main(){ vec2 p = vP.xz; float dist = length(cameraPosition - vP), px = max(max(length(dFdx(p)), length(dFdy(p))) * 0.6, 0.05);
  vec2 uF = (p - vec2(-62500.0, -64000.0)) / 128000.0, uM = (p - vec2(-9000.0, -10500.0)) / 21000.0, uN = (p - vec2(-3000.0, -2800.0)) / vec2(9600.0, 4800.0);
  vec3 c = mix(texture2D(tF, uF).rgb, texture2D(tM, uM).rgb, inside(uM, 0.03)); c = mix(c, texture2D(tN, uN).rgb, inside(uN, 0.03));
  float near = 1.0 - smoothstep(300.0, 2500.0, dist); c *= 1.0 + near * (0.5 * (fb(p / 9.0) - 0.5) + 0.35 * (vn(p / 1.7) - 0.5) * (1.0 - smoothstep(0.5, 2.0, px)));
  vec2 ctr = vec2(${((APR.x0 + APR.x1) / 2).toFixed(1)}, ${((APR.z0 + APR.z1) / 2).toFixed(1)}), hd = vec2(${((APR.x1 - APR.x0) / 2).toFixed(1)}, ${((APR.z1 - APR.z0) / 2).toFixed(1)}), qd = abs(p - ctr) - hd + 150.0; float sd = length(max(qd, 0.0)) + min(max(qd.x, qd.y), 0.0) - 150.0, apt = 1.0 - smoothstep(-px, px, sd);
  vec3 g = mix(vec3(0.33, 0.43, 0.22), vec3(0.45, 0.50, 0.28), smoothstep(0.3, 0.75, fb(p / 190.0))) * (0.92 + 0.16 * vn(p / 23.0)) * (0.965 + 0.07 * smoothstep(0.42, 0.58, abs(fract(p.y / 26.0) - 0.5) * 2.0)); g *= 1.0 + near * 0.35 * (fb(p / 2.2) - 0.5); c = mix(c, g, apt);
  float tar = max(box(p, vec2(${(RWL / 2).toFixed(1)}, 0.0), vec2(${(RWL / 2 + 60).toFixed(1)}, 22.5), px), max(box(p, vec2(${(RWL / 2).toFixed(1)}, 180.0), vec2(${(RWL / 2).toFixed(1)}, 9.0), px), box(p, vec2(1250.0, 265.0), vec2(330.0, 62.0), px))); for (int i = 0; i < 4; i++) tar = max(tar, box(p, vec2(60.0 + float(i) * ${((RWL - 120) / 3).toFixed(1)}, 100.0), vec2(9.0, 90.0), px));
  c = mix(c, vec3(0.27, 0.28, 0.30) * (0.9 + 0.2 * vn(p / 5.0)), tar);
  float u = p.x < ${(RWL / 2).toFixed(1)} ? p.x : ${RWL.toFixed(1)} - p.x, az = abs(p.y), wh = 0.0; if (az < 23.0) { wh = step(6.0, u) * step(u, 36.0) * step(3.0, az) * step(az, 20.0) * step(0.5, fract((az - 3.0) / 3.4)); wh = max(wh, step(300.0, u) * step(u, 360.0) * step(9.0, az) * step(az, 15.0)); wh = max(wh, step(80.0, u) * step(az, 0.45) * step(0.4, fract(p.x / 50.0))); wh = max(wh, step(0.0, u) * step(21.3, az) * step(az, 22.3)); }
  c = mix(c, vec3(0.93), wh * (1.0 - smoothstep(4.0, 26.0, px)) * 0.95); float yl = step(abs(az - 180.0), 0.3) * step(0.0, u); c = mix(c, vec3(0.95, 0.78, 0.15), yl * (1.0 - smoothstep(0.4, 2.0, px)));
  vec3 N = normalize(vN); vec3 sl = normalize(vec3(uSunE.x, max(uSunE.y, 0.45), uSunE.z)); float rel = max(dot(N, sl), 0.0) / sl.y; c *= mix(0.60, 1.05, clamp(rel, 0.0, 1.3)); c *= mix(1.0, 0.72, uA.w);
  float wat = smoothstep(0.35, 0.65, mix(texture2D(tWF, uF).r, texture2D(tW, uM).r, inside(uM, 0.02))) * (1.0 - apt); if (wat > 0.0) { vec3 E = normalize(cameraPosition - vP); float fr = 0.04 + 0.9 * pow(1.0 - max(E.y, 0.0), 5.0); vec3 R = reflect(-E, normalize(vec3((vn(p / 90.0) - 0.5) * 0.08, 1.0, (vn(p / 90.0 + 7.0) - 0.5) * 0.08))); c = mix(c, mix(vec3(0.10, 0.22, 0.30), vec3(0.62, 0.75, 0.88), fr) + vec3(1.0, 0.9, 0.7) * pow(max(dot(R, uSunE), 0.0), 120.0) * 0.8 * (1.0 - uA.w), wat); }
  float sn = max(uSnow * (0.92 - 0.25 * fb(p / 60.0)) * (1.0 - wat) * (1.0 - 0.75 * tar), smoothstep(1500.0, 2300.0, vP.y + 500.0 * (fb(p / 700.0) - 0.5)) * 0.9); c = mix(c, vec3(0.90, 0.93, 0.97) * (0.70 + 0.32 * clamp(rel, 0.0, 1.2)) * mix(1.0, 0.85, uA.w), sn);
  c = hazed(c, vP); float ed = min(min(uF.x, uF.y), min(1.0 - uF.x, 1.0 - uF.y)); gl_FragColor = vec4(c, 1.0); if (ed < 0.004) discard; }` });
for (const g of [gridGeo(GR.mid), gridGeo(GR.far, (x, z) => x > -9000 && x < 12000 && z > -10500 && z < 10500)]) { const m = new T.Mesh(g, terrMat); m.frustumCulled = false; eye.add(m); }

/* ---------- Gebäude am Platz: mit derselben Luft davor ---------- */
const hzMat = c => new T.ShaderMaterial({ uniforms: Object.assign({ uC: { value: new T.Color(c) } }, AU), vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `uniform vec3 uC; varying vec3 vW; varying vec3 vN; ${GL_AIR} void main(){ vec3 N = normalize(vN); float l = 0.62 + 0.38 * max(dot(N, normalize(vec3(uSunE.x, max(uSunE.y, 0.5), uSunE.z))), 0.0) + 0.08 * N.y; vec3 c = uC * l; gl_FragColor = vec4(hazed(c * mix(1.0, 0.75, uA.w), vW), 1.0); }` });
const bld = (x, z, w, h, d, c) => mesh(new T.BoxGeometry(w, h, d), hzMat(c), eye, [x, h / 2, z]);
bld(1040, 372, 150, 15, 42, '#d6dade'); bld(1040, 350.6, 146, 5, 0.6, '#38536e'); bld(1430, 376, 90, 19, 55, '#b9c3cc'); bld(1430, 348, 70, 13, 0.8, '#7f8d99'); bld(1540, 376, 70, 16, 50, '#c9cfd4'); bld(1540, 350.6, 54, 11, 0.8, '#8a97a3');
const TWR = group(eye, [1250, 0, 352]); mesh(new T.CylinderGeometry(4, 5, 22, 16), hzMat('#e8ebee'), TWR, [0, 11, 0]); mesh(new T.CylinderGeometry(7.2, 5.6, 4.6, 12), hzMat('#2f4a63'), TWR, [0, 24.2, 0]); mesh(new T.CylinderGeometry(8, 8, 0.8, 12), hzMat('#dfe3e7'), TWR, [0, 26.9, 0]); mesh(new T.CylinderGeometry(0.15, 0.15, 7, 6), hzMat('#c94040'), TWR, [0, 30.8, 0]);

/* ---------- Schwarze Tafeln: gleich gross im Blick, 1 bis 40 km entfernt, Blick nach Süden zu den Alpen ---------- */
const BKM = [1, 2, 5, 10, 20, 40], BEYE = V(1250, 60, -60), BOARDS = BKM.map((d, i) => { const a = (-15 + i * 6) * DEG, el = 5.4 * DEG, L = d * 1000, m = mesh(new T.PlaneGeometry(1, 1), hzMat('#000000'), eye, [BEYE.x + Math.sin(a) * L * Math.cos(el), BEYE.y + Math.sin(el) * L, BEYE.z - Math.cos(a) * L * Math.cos(el)]); m.material.side = T.DoubleSide; m.material.fragmentShader = m.material.fragmentShader.replace('vec3 c = uC * l;', 'vec3 c = vec3(0.0);'); m.scale.setScalar(L * 0.062); m.lookAt(BEYE); m.renderOrder = 3; m.userData.km = d; return m; });
const boardB = () => AIR.A.b.x;
function boardTau(d) { const y1 = BEYE.y + Math.sin(3.6 * DEG) * d * 1000; return AM.tau(BEYE.y, y1, d * 1000, AIR.A.b.z, AIR.A.b.x, AIR.A.b.y); }

/* ---------- Cessna 172 ---------- */
const OWN = group(eye); OWN.rotation.order = 'YXZ'; let PROP = null, ownOk = false;
function makeOwn() {
  if (ownOk) return; ownOk = true; try { const C2 = makeC172(T), r = C2.root; r.rotation.z = 0;
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null; r.updateMatrixWorld(true); const c = new T.Box3().setFromObject(r).getCenter(V(0, 0, 0)); r.position.sub(c); OWN.add(r); } catch (e) { console.error('C172', e); }
}

/* ---------- Regen, Niesel, Schnee rund um die Kamera ---------- */
const PCN = COARSE ? 2600 : 5000, PCP = (() => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); const q = new Float32Array(PCN * 4), r = rng(19); for (let i = 0; i < PCN * 4; i++) q[i] = r(); g.setAttribute('aQ', new T.InstancedBufferAttribute(q, 4)); g.instanceCount = PCN;
  const U = { uT: clock, uV: { value: 9 }, uLen: { value: 0.5 }, uW: { value: 0.006 }, uKeep: { value: 1 }, uBox: { value: 26 }, uC: { value: new T.Vector4(0.86, 0.9, 0.95, 0.5) }, uRnd: { value: 0 }, uPx: PXU() };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec4 aQ; uniform float uT, uV, uLen, uW, uKeep, uBox, uRnd, uPx; varying float vA; varying vec2 vQ; void main(){ vec3 s = aQ.xyz * uBox; s.y -= uT * uV * (0.85 + 0.3 * aQ.w); s.x += uRnd * sin(uT * 0.9 + aQ.w * 40.0) * 0.5 + uT * uV * 0.12; vec3 w = mod(s - cameraPosition, uBox) - 0.5 * uBox + cameraPosition; vec4 a = viewMatrix * vec4(w, 1.0), b = viewMatrix * vec4(w + vec3(-0.12, 1.0, 0.0) * uLen, 1.0); vec4 p = position.y < 0.5 ? a : b; float W = max(uW, -a.z * uPx * 0.7); p.x += position.x * W; if (uRnd > 0.5) { p = a; p.xy += vec2(position.x, position.y * 2.0 - 1.0) * W; } float d = -a.z; vA = step(aQ.w, uKeep) * smoothstep(0.6, 2.0, d) * smoothstep(uBox * 0.5, uBox * 0.3, d); vQ = vec2(position.x, position.y * 2.0 - 1.0); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec4 uC; uniform float uRnd; varying float vA; varying vec2 vQ; void main(){ float a = uRnd > 0.5 ? smoothstep(1.0, 0.5, length(vQ)) : 1.0 - vQ.x * vQ.x; gl_FragColor = vec4(uC.rgb, uC.a * vA * a); }' })); m.frustumCulled = false; m.renderOrder = 20; m.U = U; eye.add(m); return m; })();
function PXU() { const u = { value: PX.k }; lineMats.push({ uniforms: { uPx: u } }); return u; }

/* ---------- Beobachter: Ringe und Sektoren auf dem Boden ---------- */
const RINGS = tubes(2.4, { depthTest: false }), SECL = tubes(5, { depthTest: false }); RINGS.renderOrder = 21; SECL.renderOrder = 22; eye.add(RINGS, SECL);
const ringP = (R, n) => [...Array(n || 96)].map((_, i) => { const a = i / (n || 96) * TAU; return V(OBS.x + Math.sin(a) * R, 340, OBS.z + Math.cos(a) * R); });
tubeGeo([5000, 10000].map(R => ({ p: ringP(R), closed: true, c: '#ffffff', a: 0.9 })), RINGS.geometry);
const VCOL = v => v >= 5000 ? '#16a34a' : v >= 1500 ? '#f2a516' : '#e0364b';
const SECF = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.34, depthTest: false, depthWrite: false, side: T.DoubleSide })); SECF.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(8 * 10 * 9), 3)); SECF.geometry.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(8 * 10 * 9), 3)); SECF.frustumCulled = false; SECF.renderOrder = 20; SECL.add(SECF);
function fan(i, P, c) { const p = SECF.geometry.attributes.position, q = SECF.geometry.attributes.color, k = new T.Color(c); for (let j = 0; j < 10; j++) { const o = (i * 10 + j) * 3; p.setXYZ(o, OBS.x, 330, OBS.z); p.setXYZ(o + 1, P[j].x, 330, P[j].z); p.setXYZ(o + 2, P[j + 1].x, 330, P[j + 1].z); for (let m = 0; m < 3; m++) q.setXYZ(o + m, k.r, k.g, k.b); } }
function drawSec() { const L = [], v = SECT[S.sec].v, n = 10; for (let i = 0; i < 8; i++) { const R = Math.min(v[i], 10000), P = []; for (let k = 0; k <= n; k++) { const a = (i - 0.5 + k / n) * 45 * DEG; P.push(V(OBS.x - Math.sin(a) * R, 340, OBS.z + Math.cos(a) * R)); } const c0 = V(OBS.x, 340, OBS.z); fan(i, P, VCOL(v[i])); L.push({ p: P, c: VCOL(v[i]) }, { p: [c0, P[0]], c: '#ffffff', a: 0.55 }); } tubeGeo(L, SECL.geometry); SECF.geometry.attributes.position.needsUpdate = SECF.geometry.attributes.color.needsUpdate = true; }

/* ---------- Standorte: Kamera und Flugzeug ----------
   ac: Flugzeug (Ort, Kurs als Vektor), look: wohin geschaut wird */
const THR = V(300, 0, 0);
const SPOTS = {
  boards: () => ({ eye: BEYE.clone(), look: V(BEYE.x, BEYE.y + 3000 * Math.tan(2.6 * DEG), BEYE.z - 3000), fov: 34 }),
  tower: () => ({ eye: V(OBS.x, 60, 250), look: V(OBS.x, 40, -3000) }),
  cruise: () => ({ ac: V(1250, S.alt * FT, 5200), dir: V(0.1, 0, -1) }),
  over: () => ({ ac: V(1250, S.alt * FT, 760), dir: V(1, 0, 0), tgt: V(1250, 0, 0) }),
  final: () => ({ ac: V(-9260 + 300, (9260 * Math.tan(3 * DEG)), 0), dir: V(1, -0.0524, 0), tgt: V(500, 0, 0) }),
  short: () => ({ ac: V(-2700, 3000 * Math.tan(3 * DEG), 0), dir: V(1, -0.0524, 0), tgt: V(500, 0, 0) }),
  sun: () => ({ ac: V(2500, S.alt * FT, 1500), dir: S.sun === 'up' ? V(1, 0, -0.35) : V(-1, 0, 0.35) }),
  side: () => ({ eye: V(-5200, 1500, 5200), look: V(1500, 0, -6500), fov: 40 }),
  sector: () => ({ top: 1 }),
};
function ownPose() { const p = (SPOTS[S.view] || SPOTS.boards)(); if (p.ac) { makeOwn(); OWN.position.copy(p.ac); const d = p.dir.clone().normalize(); OWN.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y) + (S.view === 'final' || S.view === 'short' ? 0.05 : 0.02)); } OWN.visible = !!p.ac; return p; }
// Sicht zu einem Ziel: Schrägentfernung (km), optische Dicke, Kontrast
function sight(t) { const a = OWN.position, L = a.distanceTo(t), k = AM.tau(a.y, t.y, L, AIR.A.b.z, AIR.A.b.x, AIR.A.b.y); return { L: L / 1000, c: Math.exp(-k) }; }
const RWP = V(300, 0, 0);

function setAir(o, k, own) { const c = CAUSE[k]; o.b.set(extOf(k, own), AM.B0 * 1.15, own ? S.zi : c.zi, c.grey ? 1 : 0); o.col.set(c.col[0], c.col[1], c.col[2], c.fwd); }
function updEye() {
  if (S.mode !== 'vis') return; photos(); setAir(AIR.A, S.cause, true); if (S.cmp) setAir(AIR.B, S.cmp, false); const sec = !!S.sec; AU.uSecOn.value = sec ? 1 : 0;
  if (sec) { SECT[S.sec].v.forEach((v, i) => { AU.uSec.value[i] = 3000 / v; }); AIR.A.b.z = 330; drawSec(); }
  const up = S.view === 'sun', sun = up ? V(0.94, 0.20, -0.33) : S.view === 'boards' ? V(-0.72, 0.52, 0.45) : V(-0.6, 0.5, 0.35); AU.uSunE.value.copy(sun).normalize(); eSun.position.copy(AU.uSunE.value).multiplyScalar(1000);
  const c = CAUSE[S.cause], wet = !!c.R && !S.cmp; eSun.intensity = c.grey ? 0.35 : 0.95; eHemi.intensity = c.grey ? 0.75 : 0.55; LU.uSnow.value = S.cause === 'snow' ? 1 : 0;
  BOARDS.forEach(m => { m.visible = S.view === 'boards'; }); RINGS.visible = SECL.visible = S.view === 'sector' && sec;
  PCP.visible = wet && S.view !== 'sector'; if (wet) { const U = PCP.U, sn = S.cause === 'snow', dz = S.cause === 'drizzle'; U.uRnd.value = sn ? 1 : 0; U.uV.value = sn ? 1.3 : dz ? 2.2 : 8.5; U.uLen.value = dz ? 0.08 : 0.55; U.uW.value = sn ? 0.018 : 0.004; U.uBox.value = sn ? 16 : 24; U.uKeep.value = clamp(sn ? 0.25 + S.rate / 4 * 0.75 : dz ? 0.3 + S.rate / 2 : 0.12 + Math.pow(S.rate / 50, 0.6), 0, 1); U.uC.value.set(0.92, 0.95, 0.98, sn ? 0.95 : 0.42); }
  ownPose();
}
