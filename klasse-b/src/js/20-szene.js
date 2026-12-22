// Bühne: Renderer, Himmel, Gelände mit Feldern und Wald, dazu ein kleiner Flugplatz mit einer Bahn (Asphalt oder Gras, trocken oder nass,
// Länge 500 bis 1,100 m, Neigung bis 3 %), Hangar, Klubhaus, Windsack, Hecke und Bäume hinter dem Bahnende. Himmel, Linien und
// Beschriftungen aus startstrecken/. Das ganze Gelände folgt der Neigung der Bahn (P.elev), darum bauen slopeHooks die Höhen neu.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 0.5, 60000);
camera.position.set(-120, 60, -160);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 6000; controls.minDistance = 4; controls.maxPolarAngle = Math.PI * 0.497; controls.zoomSpeed = 1.1;
const SUN = new T.Vector3(-0.45, 0.6, 0.62).normalize(); // Nachmittagssonne von links hinten
const hemiL = new T.HemisphereLight(0xdfeaff, 0x5d6a48, 0.9); scene.add(hemiL);
const sunL = new T.DirectionalLight(0xfff2dd, 2.1); sunL.position.copy(SUN).multiplyScalar(300); scene.add(sunL); scene.add(sunL.target);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.03;
{ const c = sunL.shadow.camera; c.left = -38; c.right = 38; c.top = 38; c.bottom = -38; c.near = 1; c.far = 700; }
const world = new T.Group(); scene.add(world);
const group = (p, pos) => { const g = new T.Group(); if (pos) g.position.set(...pos); (p || scene).add(g); return g; };
const slopeHooks = [], stripHooks = [];
/* ---------- Rauschen (gleich in JS und für Bäume, Wald und Höhen) ---------- */
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(ix, iy), hash2(ix + 1, iy), u), lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), u), v); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (o || 5); i++) { s += a * vnoise(x * f + i * 17.3, y * f - i * 9.1); f *= 2.03; a *= 0.5; } return s / (1 - Math.pow(0.5, o || 5)); }
let seed = 27027; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Gelände: Netz mit feinen Maschen am Platz und groben in der Ferne ---------- */
const NX = 230, NZ = 190, warp = (u, c, r) => c + r * (0.045 * u + 0.955 * Math.sign(u) * Math.pow(Math.abs(u), 3.1));
const AX = [...Array(NX)].map((_, i) => warp(i / (NX - 1) * 2 - 1, 500, 17000)), AZ = [...Array(NZ)].map((_, i) => warp(i / (NZ - 1) * 2 - 1, 0, 14000));
// Platz eben (nur die Bahnneigung), rundherum sanfte Hügel, hinten Voralpen
const flatMask = (x, z) => smooth(Math.hypot(Math.max(0, -700 - x, x - 1700), Math.max(0, Math.abs(z) - 260)), 60, 1500);
function baseH(x, z) {
  let h = (fbm(x / 3600 + 5, z / 3600 - 2, 5) - 0.42) * 300 + (fbm(x / 900 + 40, z / 900, 4) - 0.5) * 34; h = Math.max(-8, h) * flatMask(x, z);
  h *= lerp(0.3, 1, smooth(Math.abs(z), 300, 2200));                                               // An- und Abflug frei
  h += smooth(Math.hypot(x - 500, z), 6500, 13000) * Math.max(0, fbm(x / 3300 + 3, z / 3300 + 8, 6) * 2300 - 520) * smooth(Math.max(x, -z * 1.4), 1500, 9000);
  return Math.max(0, h);
}
const HB = new Float32Array(NX * NZ), terrPos = new Float32Array(NX * NZ * 3);
for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) { HB[k] = baseH(AX[i], AZ[j]); terrPos[3 * k] = AX[i]; terrPos[3 * k + 2] = AZ[j]; }
const find = (A, v) => { let a = 0, b = A.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (A[m] <= v) a = m; else b = m; } return a; };
function hAtBase(x, z) { const i = find(AX, x), j = find(AZ, z), u = clamp((x - AX[i]) / (AX[i + 1] - AX[i]), 0, 1), v = clamp((z - AZ[j]) / (AZ[j + 1] - AZ[j]), 0, 1), k = j * NX + i; return lerp(lerp(HB[k], HB[k + 1], u), lerp(HB[k + NX], HB[k + NX + 1], u), v); }
const hAt = (x, z) => hAtBase(x, z) + el(x);
const terrGeo = new T.BufferGeometry(); terrGeo.setAttribute('position', new T.BufferAttribute(terrPos, 3));
{ const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let q = 0; for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx.set([a, c, b, b, c, d], q); q += 6; } terrGeo.setIndex(new T.BufferAttribute(idx, 1)); }
slopeHooks.push(() => { for (let k = 0; k < HB.length; k++) terrPos[3 * k + 1] = HB[k] + el(terrPos[3 * k]); terrGeo.attributes.position.needsUpdate = true; terrGeo.computeVertexNormals(); });
// Wald: Dichte auf einem Raster (für Bäume und Shader)
const TX0 = -5000, TX1 = 7000, TZ0 = -5000, TZ1 = 5000, FW = 400, FH = 334, forest = new Uint8Array(FW * FH);
function forestAt(x, z) { let d = smooth(fbm(x / 1100 + 7, z / 1100 - 3, 5), 0.53, 0.6); if (x > -1500 && x < 2600 && Math.abs(z) < 300) d = 0; if (Math.abs(z) < 130 && x > -2600) d = 0; if (x > -500 && x < 1500 && z < 0 && z > -420) d = 0; return d; }
for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) forest[j * FW + i] = forestAt(lerp(TX0, TX1, (i + 0.5) / FW), lerp(TZ0, TZ1, (j + 0.5) / FH)) * 255;
const forestTex = new T.DataTexture(forest, FW, FH, T.RedFormat, T.UnsignedByteType); forestTex.magFilter = forestTex.minFilter = T.LinearFilter; forestTex.needsUpdate = true;
const U = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uDark: { value: 0 }, uCov: { value: 0 }, uWet: { value: 0 } };
// Bahn: x-Ende, halbe Breite, Gras (1) oder Asphalt (0)
const STRIP = { value: new T.Vector4(800, 11.5, 0, 0) };
const terrU = { tForest: { value: forestTex }, uRect: { value: new T.Vector4(TX0, TZ0, 1 / (TX1 - TX0), 1 / (TZ1 - TZ0)) }, uSun: U.uSun, uFogC: U.uFogC, uFogD: U.uFogD, uDark: U.uDark, uWet: U.uWet, uStrip: STRIP, tShade: { value: null } };
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
const terrMat = new T.ShaderMaterial({
  uniforms: terrU, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 6,
  vertexShader: 'varying vec3 vW; varying vec3 vN;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tForest; uniform vec4 uRect; uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark; uniform float uWet; uniform vec4 uStrip;
varying vec3 vW; varying vec3 vN;
${NOISE_GLSL}
void main(){
  vec2 p = vW.xz; float hgt = vW.y; float dist = length(cameraPosition - vW);
  float ang = 0.32; mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = R * p, cs = vec2(230.0, 130.0);
  vec2 cell = floor(q / cs); q.x += h21(vec2(cell.y, 3.1)) * cs.x; cell = floor(q / cs);
  vec2 f = fract(q / cs); float k = h21(cell); vec3 c;
  if (k < 0.40) c = vec3(0.33, 0.45, 0.17); else if (k < 0.58) c = vec3(0.43, 0.52, 0.21); else if (k < 0.70) c = vec3(0.68, 0.60, 0.34);
  else if (k < 0.80) c = vec3(0.44, 0.35, 0.24); else if (k < 0.92) c = vec3(0.27, 0.40, 0.16); else c = vec3(0.55, 0.56, 0.26);
  float far = smoothstep(2500.0, 400.0, dist);
  c *= 1.0 + (sin((k > 0.5 ? q.x : q.y) * 1.3) * 0.05) * step(0.58, k) * far;
  c *= 0.86 + 0.28 * vn(p / 40.0 + k * 50.0);
  float edge = min(min(f.x, 1.0 - f.x) * cs.x, min(f.y, 1.0 - f.y) * cs.y);
  c = mix(c, vec3(0.16, 0.26, 0.11), (1.0 - smoothstep(1.5, 5.0, edge)) * step(0.55, h21(cell + 7.0)) * 0.85);
  // Flugplatz: Wiese, daneben die gemähte Bahn
  float apt = smoothstep(-330.0, -300.0, p.x) * smoothstep(1330.0, 1300.0, p.x) * smoothstep(170.0, 160.0, abs(p.y + 60.0));
  float fine = mix(0.5, vn(p * 9.0) * 0.55 + vn(p * 31.0) * 0.45, smoothstep(70.0, 8.0, dist));
  float mid = vn(p / 3.0) * 0.5 + vn(p / 14.0) * 0.5;
  vec3 meadow = mix(vec3(0.27, 0.38, 0.13), vec3(0.42, 0.50, 0.20), mid) * (0.72 + 0.56 * fine);
  c = mix(c, meadow, apt);
  float inx = smoothstep(-31.0, -29.0, p.x) * smoothstep(uStrip.x + 31.0, uStrip.x + 29.0, p.x), hw = uStrip.y + (1.0 - uStrip.z) * 16.0;
  float strip = inx * smoothstep(hw + 0.6, hw - 0.6, abs(p.y));
  float mow = smoothstep(0.42, 0.58, abs(fract(p.y / 10.0) - 0.5) * 2.0);
  vec3 cut = mix(vec3(0.38, 0.50, 0.20), vec3(0.46, 0.58, 0.25), mow) * (0.80 + 0.22 * mid + 0.32 * (fine - 0.5));
  // Fahrspuren und kahle Stellen am Bahnanfang
  float worn = uStrip.z * exp(-pow((abs(p.y) - 1.3) / 0.8, 2.0)) * smoothstep(-20.0, 20.0, p.x) * smoothstep(uStrip.x * 0.75, 40.0, p.x) * (0.4 + 0.6 * vn(p / 5.0));
  cut = mix(cut, vec3(0.44, 0.38, 0.24), worn * 0.5);
  c = mix(c, cut, strip);
  c = mix(c, c * vec3(0.60, 0.70, 0.62), uWet * 0.75);
  // Pfützen auf nassem Gras
  float pud = uWet * apt * smoothstep(0.71, 0.76, vn(p / 6.0 + 3.0) * 0.7 + vn(p / 2.3) * 0.3) * smoothstep(300.0, 120.0, dist);
  // Wald
  float fo = texture2D(tForest, vec2((p.x - uRect.x) * uRect.z, (p.y - uRect.y) * uRect.w)).r * step(uRect.x, p.x) * step(p.x, uRect.x + 1.0 / uRect.z) * step(uRect.y, p.y) * step(p.y, uRect.y + 1.0 / uRect.w);
  float fd = smoothstep(0.35, 0.6, fo + (vn(p / 60.0) - 0.5) * 0.35);
  float away = smoothstep(4200.0, 5200.0, max(abs(p.x - 1000.0) * 0.85, abs(p.y))); fd = max(fd, away * smoothstep(0.5, 0.56, fb(p / 1100.0 + 2.0)));
  vec3 wood = mix(vec3(0.10, 0.18, 0.08), vec3(0.23, 0.34, 0.15), vn(p / 5.0) * 0.6 + vn(p / 13.0) * 0.4) * (0.85 + 0.3 * vn(p / 70.0));
  c = mix(c, wood, fd * (1.0 - apt));
  float rock = smoothstep(0.28, 0.5, 1.0 - vN.y) * smoothstep(350.0, 700.0, hgt); c = mix(c, vec3(0.45, 0.43, 0.40) * (0.8 + 0.4 * vn(p / 60.0)), rock);
  c = mix(c, vec3(0.93, 0.95, 0.98), smoothstep(780.0, 980.0, hgt + (vn(p / 200.0) - 0.5) * 220.0) * smoothstep(0.45, 0.8, vN.y));
  vec3 N = normalize(vN); float lit = 0.5 + 0.72 * max(dot(N, uSun), 0.0) * (1.0 - 0.38 * uWet);
  c *= lit; vec3 v = normalize(cameraPosition - vW); c = mix(c, uFogC * 0.8, pud * (0.25 + 0.6 * pow(1.0 - max(v.y, 0.0), 3.0)));
  c = mix(c, c * vec3(0.28, 0.32, 0.46) + vec3(0.004, 0.006, 0.014), uDark);
  c = mix(c, uFogC, clamp(1.0 - exp(-dist * uFogD), 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`,
});
const terrain = new T.Mesh(terrGeo, terrMat); terrain.frustumCulled = false; world.add(terrain);
// Schatten auf der Wiese: durchsichtige Fläche, die nur Schatten fängt (das Geländebild rechnet kein Schattenbild)
const shCatch = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -30 })); shCatch.receiveShadow = true; shCatch.renderOrder = 5; world.add(shCatch);

/* ---------- Himmel ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSunC: { value: new T.Color() }, uGlow: { value: new T.Color() }, uSun: U.uSun, uDark: U.uDark, uCov: U.uCov, uCam: { value: new T.Vector3() } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec3 uSun; uniform float uDark; uniform vec3 uCam;
varying vec3 vD;
${NOISE_GLSL}
uniform float uCov;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(uHor, uBot, smoothstep(0.0, 0.3, -h));
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99955, 0.9998, s) * 1.4 + pow(s, 24.0) * 0.28 + pow(s, 4.0) * 0.07) * smoothstep(-0.03, 0.02, h) * (1.0 - uDark);
  vec2 xz = d.xz + vec2(1e-4);
  c += uGlow * exp(-abs(h) * 7.0) * (0.25 + 0.75 * max(dot(normalize(xz), normalize(uSun.xz * -1.0 + vec2(0.0, 0.0))), 0.0));
  if (uDark > 0.5 && h > 0.04) { float st = step(0.9983, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.05, 0.35, h); }
  // geschlossene Schichtwolke nach dem Regen (nur Grau, die Quellwolken sind Volumenwolken)
  if (uCov > 0.01 && h > 0.0) { vec2 cp = d.xz / max(h, 0.04); float n = fb(cp * 1.1 + 3.0) * 0.6 + fb(cp * 3.1) * 0.4; vec3 cc = mix(vec3(0.62, 0.67, 0.74), vec3(0.86, 0.89, 0.93), n) * mix(1.0, 0.16, uDark); cc = mix(cc, uHor, smoothstep(0.22, 0.02, h)); c = mix(c, cc, uCov * smoothstep(0.18, 0.62, n + uCov * 0.35)); }
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
sky.onBeforeRender = (r, sc, cam) => skyU.uCam.value.copy(cam.position);

/* ---------- Leinwand-Texturen ---------- */
function cnvT(w, h, f, srgb) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb !== false) t.encoding = T.sRGBEncoding; return t; }
const rr = (a, b) => a + rnd() * (b - a);
const speck = (base, col, n) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = col(); x.fillRect(rnd() * w, rnd() * h, rr(1, 2.6), rr(1, 2.6)); } };

/* ---------- Flächen am Boden ---------- */
const flat = (c, k, o) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -4 * k }, o || {})); m.userData.ro = k; return m; };
function quads(q, mat, s, y) { // Vierecke in der Ebene (x, z in m) auf Höhe y, nach oben gerichtet
  const p = [], u = [], t = (a, b, c) => { if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) [b, c] = [c, b]; for (const v of [a, b, c]) { p.push(v[0], y || 0, v[1]); u.push(v[0] * s, v[1] * s); } };
  for (let i = 0; i < q.length; i += 8) { const v = [[q[i], q[i + 1]], [q[i + 2], q[i + 3]], [q[i + 4], q[i + 5]], [q[i + 6], q[i + 7]]]; t(v[0], v[1], v[2]); if (v[3][0] !== v[2][0] || v[3][1] !== v[2][1]) t(v[0], v[2], v[3]); }
  const g = new T.BufferGeometry(), n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const m = new T.Mesh(g, mat); m.renderOrder = mat.userData.ro || 0; m.receiveShadow = true; return m;
}
const rc = (q, x0, x1, z0, z1) => q.push(x0, z0, x1, z0, x1, z1, x0, z1);
const sg = (q, x0, z0, x1, z1, w) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; q.push(x0 + nx, z0 + nz, x1 + nx, z1 + nz, x1 - nx, z1 - nz, x0 - nx, z0 - nz); };

/* ---------- Linien mit fester Breite in Pixeln (wie im TCAS-Modell) ---------- */
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false, toneMapped: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * 2 * Math.PI), Math.sin(k / SIDES * 2 * Math.PI)]);
const _t = new T.Vector3(), _n1 = new T.Vector3(), _n2 = new T.Vector3(), _h = new T.Vector3(), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, dash: Anzahl Striche (0 = durchgezogen), closed }]
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length + (l.closed ? 1 : 0); if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), al = new Float32Array(nv), col = new Float32Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, ii = 0;
  for (const l of lines) {
    const Pp = l.closed ? [...l.p, l.p[0]] : l.p, n = Pp.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += Pp[i].distanceTo(Pp[i - 1]); cum.push(tot); }
    _col.set(l.c).convertSRGBToLinear(); _col.convertLinearToSRGB(); const a = l.a === undefined ? 1 : l.a, a1 = l.a1 === undefined ? a : l.a1, base = v;
    for (let i = 0; i < n; i++) {
      _t.subVectors(Pp[Math.min(n - 1, i + 1)], Pp[Math.max(0, i - 1)]).normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); }
      else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) {
        const o = v * 3, c = RING6[k][0], s = RING6[k][1];
        pos[o] = Pp[i].x; pos[o + 1] = Pp[i].y; pos[o + 2] = Pp[i].z;
        nor[o] = _n1.x * c + _n2.x * s; nor[o + 1] = _n1.y * c + _n2.y * s; nor[o + 2] = _n1.z * c + _n2.z * s;
        al[v] = l.dash ? cum[i] / (tot || 1) * l.dash : -1;
        col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = a + (a1 - a) * cum[i] / (tot || 1); v++;
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) {
      const a0 = base + i * SIDES + k, a1 = base + i * SIDES + (k + 1) % SIDES;
      idx[ii++] = a0; idx[ii++] = a0 + SIDES; idx[ii++] = a1; idx[ii++] = a1; idx[ii++] = a0 + SIDES; idx[ii++] = a1 + SIDES;
    }
  }
  if (geo) geo.dispose(); else geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aN', new T.BufferAttribute(nor, 3));
  geo.setAttribute('aL', new T.BufferAttribute(al, 1)); geo.setAttribute('aCol', new T.BufferAttribute(col, 4));
  geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); return geo;
}
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; return m; }
const seg = (a, b, n) => [...Array((n || 30) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 30)));

/* ---------- Beschriftungen im Bild ---------- */
const LB = [];
const labelsEl = $('#labels');
// cls: 'v' (Geschwindigkeit, farbig), 'dim' (Strecke, weiss), 'tag' (Name)
function label(cls, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl ' + cls; labelsEl.appendChild(d);
  const o = { d, get, show: show || (() => true), pr: pr || 5, html: '' }; LB.push(o); return o;
}
function setLabel(o, html, c, cls) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c !== undefined && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } if (cls !== undefined && o.cls !== cls) { o.cls = cls; o.d.className = 'lbl ' + cls; } }
const v3 = new T.Vector3();
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS.filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    const dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (dx || dy) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + dy).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { top: '#2f6cc4', hor: '#cfdcea', bot: '#b9c6d4', sunC: '#fff3d6', glow: '#140c04', fog: '#c9d6e4', fogD: 0.00007, hemi: 0.95, sun: 2.2, light: 0.55, exp: 1.0, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' },
  dark: { top: '#050b1c', hor: '#3a3b58', bot: '#171b2c', sunC: '#ffb27a', glow: '#8a4220', fog: '#2a2f48', fogD: 0.00009, hemi: 0.32, sun: 0.55, light: 1.7, exp: 1.0, ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a' },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const themeHooks = [];
let envRT = null;
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? 1 : 0;
  hemiL.intensity = TH.hemi; sunL.intensity = TH.sun; sunL.color.set(d ? 0xffb68a : 0xfff2dd); hemiL.color.set(d ? 0x7f8ab8 : 0xdfeaff); hemiL.groundColor.set(d ? 0x1c2030 : 0x5d6a48);
  scene.traverse(o => { if (o.userData && o.userData.night) o.visible = d; });
  // Spiegelungen aus demselben Himmel
  const es = new T.Scene(), g = new T.SphereGeometry(100, 32, 16), c = new Float32Array(g.attributes.position.count * 3), k = new T.Color();
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 100; k.set(TH.hor).lerp(new T.Color(y > 0 ? TH.top : TH.bot), Math.pow(Math.abs(y), 0.6)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  if (!d) { const s = new T.Mesh(new T.SphereGeometry(6, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(6, 5.6, 5) })); s.position.copy(SUN).multiplyScalar(80); es.add(s); }
  const pm = new T.PMREMGenerator(renderer); if (envRT) envRT.dispose(); envRT = pm.fromScene(es, 0.02); scene.environment = envRT.texture; pm.dispose();
  themeHooks.forEach(f => f(d));
  dirty = true;
}
