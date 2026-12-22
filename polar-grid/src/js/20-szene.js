// Bühne: Renderer, Kamera, Erde (Globus und Karte) mit Gitter, Kompasszonen und Linien gleicher Variation oder Grivation, Himmel, Beschriftungen.
// Sterne, Linien und Beschriftungen nach strahlung/ und edto/.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, 0.002, 3000);
// OrbitControls lesen camera.up nur beim Erzeugen: wechselt «oben», werden sie neu gebaut
let controls = null, tw = null;
function makeControls() {
  const old = controls; controls = new T.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9; controls.minDistance = 0.25; controls.maxDistance = 90;
  if (old) { controls.target.copy(old.target); old.dispose(); }
  controls.addEventListener('start', () => { tw = null; });
}
makeControls();
const sunDir = V(1, 0.4, 0).normalize(), hemiL = new T.HemisphereLight(0xe8f0ff, 0x6a7688, 0.95), sunL = new T.DirectionalLight(0xffffff, 1.2); scene.add(hemiL, sunL);

/* ---------- Horizontalfeld um den Pol als Bild: Gitter-Ost und Gitter-Nord in µT ---------- */
const FT = 160, FCO = 56;                         // Pixel, Abstand vom Pol am Bildrand (Grad)
const fieldTex = {};
function fieldMap(sgn) {
  if (fieldTex[sgn]) return fieldTex[sgn]; const d = new Uint16Array(FT * FT * 4), H = T.DataUtils.toHalfFloat;
  for (let j = 0; j < FT; j++) for (let i = 0; i < FT; i++) {
    const e = (i + 0.5) / FT * 2 - 1, n = (j + 0.5) / FT * 2 - 1, co = Math.min(Math.hypot(e, n), 1.05) * FCO, lo = Math.atan2(e, -sgn * n) / DEG, ll = [sgn * (90 - co), lo], f = field(ll), g = (f.d + conv(ll)) * DEG, k = (j * FT + i) * 4;
    d[k] = H(f.h * Math.sin(g) / 1000); d[k + 1] = H(f.h * Math.cos(g) / 1000); d[k + 3] = H(1);
  }
  const tx = new T.DataTexture(d, FT, FT, T.RGBAFormat, T.HalfFloatType); tx.magFilter = tx.minFilter = T.LinearFilter; tx.needsUpdate = true; return fieldTex[sgn] = tx;
}

/* ---------- Erde ---------- */
const earthU = Object.assign({ tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, tF: { value: null }, uSun: { value: sunDir }, uReady: { value: 0 }, uGrid: { value: 0 }, uZone: { value: 0 }, uIso: { value: 0 }, uIsoG: { value: 0 }, uLon0: { value: 0 }, uMer: { value: 1 } }, MO);
const EARTH_FS = `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform sampler2D tF; uniform vec3 uSun; uniform float uReady; uniform float uGrid; uniform float uZone; uniform float uIso; uniform float uIsoG; uniform float uLon0; uniform float uMer; uniform float uCap; uniform float uMo; uniform float uS;
varying vec3 vN; varying vec3 vW;
const float PI = 3.14159265;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.1 + 3.7; a *= 0.5; } return s; }
vec2 fu(vec3 n){ float co = acos(clamp(uS * n.y, -1.0, 1.0)), r = length(n.xz); vec2 d = r > 1e-6 ? vec2(-n.z, -uS * n.x) / r : vec2(0.0); return 0.5 + 0.5 * d * co / ${(FCO * RAD).toFixed(5)}; }
vec2 fxy(vec3 n){ return texture2D(tF, fu(n)).xy; }
float wr(float a){ return a - 2.0 * PI * floor(a / (2.0 * PI) + 0.5); }
float ang(vec3 n){ vec2 g = fxy(n); float a = atan(g.x, g.y); if (uIsoG < 0.5) a += uS * atan(-n.z, n.x); else a += uS * uLon0; return a; }
float ln(float d, float w, float px){ return 1.0 - smoothstep(w * 0.5 * px, (w * 0.5 + 1.0) * px, d); }
vec3 gDx, gDy; float ft(vec3 d){ return length(vec2(dot(gDx, d), dot(gDy, d))) * ${RE} + 1e-6; } // Bildpunkt quer zur Linie
void main(){
  vec3 N = normalize(vN); float la = asin(clamp(N.y, -1.0, 1.0)), lo = atan(-N.z, N.x), cl = cos(la);
  vec2 uv = vec2(fract(lo / (2.0 * PI) + 0.5), la / PI + 0.5); uv.y = clamp(uv.y, 0.012, 0.992);
  vec3 L = normalize(uSun), W = normalize(cameraPosition - vW);
  // Gradienten von Hand: ohne sie zieht die Naht bei 180° eine Linie
  vec3 dx = dFdx(vN), dy = dFdy(vN); gDx = dx; gDy = dy; float px = 0.5 * (length(dx) + length(dy)) * ${RE};
  float lod = log2(max(px / ${(RE * Math.PI * 2 / 4096).toFixed(6)}, 1.0));
  vec3 dc = mix(vec3(0.10, 0.22, 0.42), texture2DLodEXT(tDay, uv, lod).rgb, uReady); float w = texture2DLodEXT(tWater, uv, max(lod - 2.0, 0.0)).r * uReady;
  float lum = dot(dc, vec3(0.3, 0.59, 0.11));
  // Meereis (schematisch): am Nordpol bis etwa 78° N, im Atlantik weiter nördlich
  float ice = 0.0; if (la > 1.18) { vec2 q = N.xz * 26.0; float atl = exp(-pow(wr(lo - 0.35) / 0.75, 2.0)); float edge = radians(76.5 + 4.5 * atl) + (fb(q * 0.45) - 0.5) * 0.10; float seaI = smoothstep(edge - 0.012, edge + 0.02, la); w = la > 1.50 ? 1.0 : w; ice = seaI * smoothstep(0.35, 0.6, w);
  float crack = smoothstep(0.035, 0.0, abs(fb(q * 1.7) - 0.47)) * 0.45 + smoothstep(0.02, 0.0, abs(fb(q * 3.9 + 9.0) - 0.5)) * 0.25; vec3 ic = mix(vec3(0.80, 0.88, 0.95), vec3(0.95, 0.975, 1.0), fb(q * 2.3)); ic = mix(ic, vec3(0.30, 0.47, 0.66), crack); dc = mix(dc, ic, ice); }
  float ndl = dot(N, L), day = smoothstep(-0.12, 0.16, ndl);
  vec3 nc = texture2DLodEXT(tNight, uv, max(lod - 1.0, 0.0)).rgb * uReady; float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1))) * (1.0 - ice);
  vec3 col = mix(dc * vec3(0.20, 0.25, 0.36) + vec3(1.0, 0.74, 0.38) * city * 0.7, dc * (0.46 + 0.62 * max(ndl, 0.0)), day);
  vec3 H = normalize(L + W); col += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, H), 0.0), 40.0) * 0.10 * w * (1.0 - ice) * day;
  // Kartenbild: helle Farben, damit die Linien gut zu lesen sind
  vec3 land = mix(vec3(0.84, 0.81, 0.70), vec3(0.97, 0.97, 0.95), smoothstep(0.35, 0.8, lum)), sea = mix(vec3(0.60, 0.75, 0.88), vec3(0.88, 0.94, 0.98), ice); vec3 paper = mix(land, sea, smoothstep(0.35, 0.6, w)); col = mix(col, paper * 0.93, uCap * smoothstep(0.0, 0.6, uMo) * 0.92);
  float bright = uCap * smoothstep(0.0, 0.6, uMo), pole = uS * la; vec3 dark = vec3(0.10, 0.16, 0.28);
  vec2 g = fxy(N); float hh = length(g), fadeF = smoothstep(${((90 - FCO + 2) * RAD).toFixed(4)}, ${((90 - FCO + 8) * RAD).toFixed(4)}, pole);
  if (uZone > 0.01) {
    float c = smoothstep(6.0, 2.0, hh); vec3 zc = mix(vec3(1.0, 0.66, 0.10), vec3(0.93, 0.12, 0.16), smoothstep(2.15, 1.95, hh)); float a = hh < 2.0 ? 0.62 : hh < 6.0 ? 0.30 + 0.20 * c : 0.0;
    col = mix(col, zc * (0.55 + 0.5 * dot(col, vec3(0.333))), a * uZone * fadeF);
    vec3 e1 = normalize(cross(N, vec3(0.3, 0.2, 0.9))), e2 = cross(N, e1); const float E = 0.006; vec2 g2 = vec2(length(fxy(normalize(N + e1 * E))) - hh, length(fxy(normalize(N + e2 * E))) - hh); float gr = length(g2) / E / ${RE}, pz = ft((e1 * g2.x + e2 * g2.y) / max(length(g2), 1e-6));
    float l1 = ln(abs(hh - 2.0) / max(gr, 1e-4), 2.4, pz), l2 = ln(abs(hh - 6.0) / max(gr, 1e-4), 1.8, pz); col = mix(col, vec3(0.80, 0.05, 0.10), l1 * uZone * fadeF); col = mix(col, vec3(0.86, 0.46, 0.0), l2 * uZone * fadeF);
  }
  if (uMer > 0.01) {
    vec3 eE = normalize(vec3(N.z, 0.0, -N.x)), eN = cross(eE, N); float dm = wr(lo - PI / 6.0 * floor(lo / (PI / 6.0) + 0.5)), m = ln(abs(sin(dm)) * cl * ${RE}, 1.0, ft(eE)) * step(abs(la), 1.49), a0 = degrees(la), p = ln(abs(a0 - 10.0 * floor(a0 / 10.0 + 0.5)) * ${(RAD * RE).toFixed(5)}, 0.9, ft(eN)) * step(abs(a0), 86.0);
    vec3 mc = mix(mix(vec3(0.75, 0.86, 1.0), dark, max(bright, ice * 0.9)), mix(vec3(0.10, 0.52, 0.28), vec3(0.45, 0.95, 0.62), (1.0 - bright) * (1.0 - ice)), 0.75); col = mix(col, mc, max(m * 0.8, p * 0.42) * uMer);
  }
  if (uIso > 0.01) {
    float a = ang(N); vec3 e1 = normalize(cross(N, vec3(0.3, 0.2, 0.9))), e2 = cross(N, e1); const float E = 0.004; vec2 g2 = vec2(wr(ang(normalize(N + e1 * E)) - a), wr(ang(normalize(N + e2 * E)) - a)); float gr = length(g2) / E / ${RE}, pz = ft((e1 * g2.x + e2 * g2.y) / max(length(g2), 1e-6));
    float st = PI / 18.0, d = wr(a - st * floor(a / st + 0.5)), k = floor(a / st + 0.5), big = step(abs(mod(k + 0.5, 3.0) - 0.5), 0.25), a10 = ln(abs(d) / max(gr, 1e-4), 1.0, pz) * 0.55, a30 = ln(abs(d) / max(gr, 1e-4), 2.2, pz); float lim = 1.0 - smoothstep(4.0, 9.0, gr * pz / st * 10.0);
    col = mix(col, mix(vec3(1.0, 0.66, 0.24), vec3(0.72, 0.33, 0.0), max(bright, ice * 0.75)), max(a10 * lim, a30 * big * max(lim, 0.35)) * uIso * fadeF);
  }
  if (uGrid > 0.01) {
    float kk = 2.0 / (1.0 + max(uS * N.y, -0.3)) * ${RE} * cl, l1 = lo - uLon0; vec2 gp = vec2(kk * sin(l1), -uS * kk * cos(l1)); float fad = smoothstep(0.62, 0.78, pole); vec2 fw = vec2(length(vec2(dFdx(gp.x), dFdy(gp.x))), length(vec2(dFdx(gp.y), dFdy(gp.y)))) + 1e-6;
    float ln1 = ln(abs(gp.x - floor(gp.x + 0.5)), 1.9, fw.x), ln2 = ln(abs(gp.y - floor(gp.y + 0.5)), 0.9, fw.y) * 0.5; vec2 c = vec2(gp.x - floor(gp.x + 0.5), fract(gp.y / 2.0 + 0.25 * mod(floor(gp.x + 0.5), 2.0) * 2.0) * 2.0 - 1.0);
    float ch = step(abs(c.x), 0.15) * ln(abs(c.y + abs(c.x) * 1.5) * 0.55, 2.6, max(fw.x, fw.y)); vec3 gc = mix(vec3(1.0, 0.36, 0.72), vec3(0.78, 0.05, 0.42), max(bright, ice * 0.8));
    col = mix(col, gc, max(max(ln1, ln2), ch) * uGrid * fad);
  }
  if (uCap < 0.5) { float fr = pow(1.0 - max(dot(N, W), 0.0), 2.4); col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.5 * (0.35 + 0.65 * day)); col *= 1.0 - 0.62 * uMo; }
  else if (!gl_FrontFacing) col = vec3(0.80, 0.83, 0.88);
  gl_FragColor = vec4(col, 1.0);
}`.replace(/texture2DLodEXT/g, 'textureLod');
const earthM = cap => new T.ShaderMaterial({ uniforms: Object.assign({ uCap: { value: cap } }, earthU), extensions: { derivatives: true }, side: cap ? T.DoubleSide : T.FrontSide,
  vertexShader: `${MO_GLSL} varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(position); vec4 w = modelMatrix * vec4(${cap ? 'mo(position * 1.0006)' : 'position'}, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: EARTH_FS });
const earth = new T.Mesh(new T.SphereGeometry(RE, 256, 160), earthM(0)); scene.add(earth);
// Kappe um den Pol, wird zur Karte; für die Südhalbkugel gespiegelt
const CAPCO = 58, caps = {};
for (const s of [1, -1]) {
  const NR = 80, NA = 180, p = [], ix = []; for (let r = 0; r <= NR; r++) for (let a = 0; a <= NA; a++) { const v = vOf([s * (90 - CAPCO * r / NR), a / NA * 360]); p.push(v[0] * RE, v[1] * RE, v[2] * RE); }
  for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++) { const i = r * (NA + 1) + a, j = i + NA + 1; s > 0 ? ix.push(i, j, j + 1, i, j + 1, i + 1) : ix.push(i, j + 1, j, i, i + 1, j + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new T.Mesh(g, earthM(1)); m.frustumCulled = false; m.visible = false; scene.add(m); caps[s] = m;
}
let toLoad = 3; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); };
const texL = new T.TextureLoader(), aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tx.wrapS = T.RepeatWrapping; return tx; };
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { aniso(tx); earthU.uReady.value = 1; loaded(); }, undefined, loaded);
earthU.tNight.value = texL.load('../gnss/earth-night.webp', loaded, undefined, loaded);
earthU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.06, 128, 64), new T.ShaderMaterial({ uniforms: { uSun: { value: sunDir } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.45, d), 2.2); float lit = smoothstep(-0.4, 0.4, dot(vP, normalize(uSun))); gl_FragColor = vec4(vec3(0.32, 0.58, 1.0), a * (0.25 + 0.8 * lit)); }' }));
scene.add(halo);

/* ---------- Sterne und Sonne ---------- */
(() => {
  const n = 4200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - u * u); p.set([r * Math.cos(a) * 1500, u * 1500, r * Math.sin(a) * 1500], i * 3);
    const m = Math.pow(rnd(), 7), t = rnd(), br = 0.28 + 0.72 * Math.min(1, m * 4 + 0.3 * rnd()), col = t < 0.16 ? [0.72, 0.8, 1] : t < 0.76 ? [1, 1, 1] : t < 0.92 ? [1, 0.92, 0.78] : [1, 0.78, 0.6];
    c.set(col.map(x => x * br), i * 3); z[i] = 1.2 + m * 3.8;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aC', new T.BufferAttribute(c, 3)); g.setAttribute('aS', new T.BufferAttribute(z, 1));
  const pts = new T.Points(g, new T.ShaderMaterial({ uniforms: { uD: { value: Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uD; varying vec3 vC; void main(){ vC = aC; gl_PointSize = aS * uD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * (smoothstep(1.0, 0.0, r) * 0.55 + smoothstep(0.45, 0.0, r) * 0.6), 1.0); }' }));
  pts.frustumCulled = false; pts.renderOrder = -9; scene.add(pts);
})();
const sunSp = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.09, 'rgba(255,250,230,1)'); r.addColorStop(0.14, 'rgba(255,225,150,0.55)'); r.addColorStop(0.4, 'rgba(255,200,110,0.14)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(260); scene.add(s); return s; })();

/* ---------- Polarlicht: ausgefranste Vorhänge auf dem Oval um den geomagnetischen Pol, nur im Winter ---------- */
const aurU = { uT: { value: 0 }, uA: { value: 0 } }, aurora = new T.Group(); scene.add(aurora);
for (const [pl, s] of [[[80.7, -72.7], 1], [[-80.7, 107.3], -1]]) for (const [rad, k] of [[21, 0], [23.5, 1]]) {
  const n = 420, p = [], u = [], ix = []; for (let i = 0; i <= n; i++) { const a = i / n * 360, w = rad + 1.3 * Math.sin(a * DEG * 5 + k) + 0.8 * Math.sin(a * DEG * 13 + 2 * k), v = vOf(destOf(pl, a, w * 60)); for (const h of [0.10, 0.62]) p.push(v[0] * (RE + h), v[1] * (RE + h), v[2] * (RE + h)); u.push(i / n, 0, i / n, 1); if (i) { const b = i * 2 - 2; ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: Object.assign({ uK: { value: k } }, aurU), transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uA; uniform float uK; varying vec2 vQ; float h(float n){ return fract(sin(n * 127.1) * 43758.5453); } float n1(float x, float P){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h(mod(i, P)), h(mod(i + 1.0, P)), f); }
void main(){ float a = vQ.x, r = n1(a * 300.0 + uT * 0.5, 300.0) * 0.5 + n1(a * 900.0 - uT, 900.0) * 0.5, b = smoothstep(0.25, 0.8, n1(a * 14.0 + uT * 0.06 + uK * 7.0, 14.0)), v = vQ.y, e = smoothstep(0.0, 0.10, v) * pow(1.0 - v, 1.6 + r * 2.0); gl_FragColor = vec4(mix(vec3(0.20, 1.0, 0.55), vec3(0.75, 0.30, 0.95), smoothstep(0.35, 0.95, v)), e * b * (0.55 + 1.5 * r) * uA); }` }));
  m.frustumCulled = false; m.renderOrder = 7; m.userData.s = s; aurora.add(m);
}

/* ---------- Linien mit fester Breite in Pixeln, folgen der Karte ---------- */
const RES = { value: new T.Vector2(1, 1) };
// lines: [{ p: [Vector3 auf der Kugel], c, w, dash? (Strichlänge in Einheiten) }]
function lineMesh(lines, o) {
  o = o || {}; const segs = []; for (const l of lines) { let len = 0; for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], d = a.distanceTo(b); segs.push([a, b, l.c, l.w || 1.5, len, len + d, l.dash || 0]); len += d; } }
  const n = segs.length, A = new Float32Array(n * 12), B = new Float32Array(n * 12), M = new Float32Array(n * 16), C = new Float32Array(n * 12), I = new Uint32Array(n * 6), D = new Float32Array(n * 4), c = new T.Color();
  segs.forEach((s, i) => { c.set(s[2]); for (let k = 0; k < 4; k++) { const j = i * 4 + k; A.set([s[0].x, s[0].y, s[0].z], j * 3); B.set([s[1].x, s[1].y, s[1].z], j * 3); C.set([c.r, c.g, c.b], j * 3); M.set([k < 2 ? 0 : 1, k % 2 ? 1 : -1, s[3], s[6]], j * 4); D[j] = k < 2 ? s[4] : s[5]; } I.set([0, 1, 2, 2, 1, 3].map(x => x + i * 4), i * 6); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('aB', new T.BufferAttribute(B, 3)); g.setAttribute('aM', new T.BufferAttribute(M, 4)); g.setAttribute('aC', new T.BufferAttribute(C, 3)); g.setAttribute('aD', new T.BufferAttribute(D, 1)); g.setIndex(new T.BufferAttribute(I, 1));
  const U = Object.assign({ uRes: RES, uOp: { value: o.op === undefined ? 1 : o.op }, uTo: { value: 1e9 }, uDim: { value: 1 } }, MO), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute vec3 aB; attribute vec4 aM; attribute vec3 aC; attribute float aD; uniform vec2 uRes; ${MO_GLSL} varying vec3 vC; varying float vS; varying float vD; varying float vL;
void main(){ vec4 a = projectionMatrix * modelViewMatrix * vec4(mo(position), 1.0), b = projectionMatrix * modelViewMatrix * vec4(mo(aB), 1.0); vC = aC; vS = aM.y; vD = aD; vL = aM.w;
  if (a.w < 0.01 || b.w < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) < 1e-4 ? vec2(1.0, 0.0) : normalize(d); vec4 p = aM.x < 0.5 ? a : b;
  p.xy += (vec2(-d.y, d.x) * aM.y + d * (aM.x * 2.0 - 1.0) * 0.3) * aM.z / uRes * p.w; gl_Position = p; }`,
    fragmentShader: 'uniform float uOp; uniform float uTo; uniform float uDim; varying vec3 vC; varying float vS; varying float vD; varying float vL; void main(){ if (vL > 0.0 && mod(vD, vL) > vL * 0.6) discard; float a = 1.0 - smoothstep(0.55, 1.0, abs(vS)); gl_FragColor = vec4(vC, a * uOp * (vD > uTo ? uDim : 1.0)); }' }));
  m.frustumCulled = false; m.renderOrder = o.order || 6; m.U = U; if (o.over) m.material.depthTest = false; scene.add(m); return m;
}
const dropLine = m => { if (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } return null; };

/* ---------- Beschriftungen ---------- */
const LB = [], labelsEl = $('#labels');
function mkLabel(html, cls, get, o) {
  const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labelsEl.appendChild(d);
  const l = Object.assign({ d, get, pr: 5, show: () => true, html }, o || {}); if (l.c) d.style.setProperty('--c', l.c); if (l.keep) d.setAttribute('data-ar-keep', ''); LB.push(l); return l;
}
function setLabel(o, html, c) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = V(0, 0, 0), _ray = V(0, 0, 0), PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function behindEarth(p) {
  const c = camera.position; _ray.subVectors(p, c); const L = _ray.length(); _ray.divideScalar(L);
  const b = c.dot(_ray), cc = c.lengthSq() - (RE * 0.998) ** 2, disc = b * b - cc; if (disc < 0) return false; const t0 = -b - Math.sqrt(disc); return t0 > 0 && t0 < L - 1e-3;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    const p = S.labels && o.show() ? o.get() : null; let on = !!p && (S.mo > 0.5 || !behindEarth(p));
    if (on) { v3.copy(p).project(camera); on = v3.z <= 1 && Math.abs(v3.x) <= 1.02 && Math.abs(v3.y) <= 1.02; }
    if (!on) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.x = (v3.x + 1) / 2 * w; o.y = (1 - v3.y) / 2 * h; o.d.style.left = o.x.toFixed(1) + 'px'; o.d.style.top = o.y.toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.concat($$('.ar-fk')).filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { if (o.edge === false) { o.d.style.visibility = 'hidden'; continue; } o.d.style.left = (o.x + dx).toFixed(1) + 'px'; r = o.d.getBoundingClientRect(); }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
