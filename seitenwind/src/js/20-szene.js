// Szene, Himmel, Piste und Hilfen aus dem Modell Bird Strike (vogelschlag/src/js/20-szene.js); das Gelände ist hier echt: Luftbild und
// Höhen des Seelands mit den Alpen im Süden. Luftbilder und Höhendaten liegen bei vogelschlag/.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 1, 260000);
camera.position.set(-300, 120, 260);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(0, 0, 0);
controls.maxDistance = 70000; controls.minDistance = 6; controls.maxPolarAngle = Math.PI * 0.495; controls.zoomSpeed = 1.1;
const SUN = new T.Vector3(0.28, 0.6, -0.72).normalize(); // Nachmittagssonne aus Südwesten: Seitenlicht für Blicke von vorne und von hinten
const hemiL = new T.HemisphereLight(0xdfeaff, 0x5d6a48, 0.9); scene.add(hemiL);
const sunL = new T.DirectionalLight(0xfff2dd, 2.1); sunL.position.copy(SUN).multiplyScalar(400); scene.add(sunL); scene.add(sunL.target);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.04;
{ const c = sunL.shadow.camera; c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.near = 1; c.far = 900; }
// world: alles am Boden; im Steigflug werden die Höhen gestreckt (world.scale.y), das Flugzeug selbst nicht
const world = new T.Group(); scene.add(world);
const EXH = { v: 1, to: 1 };

/* ---------- Rauschen (gleich in JS und für Bäume, Wald und Höhen) ---------- */
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(ix, iy), hash2(ix + 1, iy), u), lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), u), v); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (o || 5); i++) { s += a * vnoise(x * f + i * 17.3, y * f - i * 9.1); f *= 2.03; a *= 0.5; } return s / (1 - Math.pow(0.5, o || 5)); }
let seed = 27027; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Gelände: echte Landschaft im Seeland ---------- */
// Luftbild (swisstopo SWISSIMAGE) in drei Stufen über echten Höhen (15-landschaft.js): nah 9,6 × 4,8 km, mitte 21 × 21 km, fern 128 × 128 km.
// Der Flugplatz selbst ist erfunden und liegt als Rasenfläche über dem Bild. x zeigt nach Westen, z nach Norden.
const i16 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
const bits = (s, n) => { const b = atob(s), o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = (b.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1) * 255; return o; };
const APR = { x0: -620, x1: 3260, z0: -640, z1: 470 };        // Flugplatzgelände
const aptD = (x, z) => Math.hypot(Math.max(APR.x0 - x, 0, x - APR.x1), Math.max(APR.z0 - z, 0, z - APR.z1));
const GR = {};
for (const k of ['far', 'mid']) { const L = LAND[k], raw = i16(L.h), H = new Float32Array(L.n * L.n); GR[k] = { x: L.x, z: L.z, s: L.s, n: L.n, H };
  for (let j = 0, q = 0; j < L.n; j++) for (let i = 0; i < L.n; i++, q++) { const x = L.x + i * L.s, z = L.z + j * L.s; let h = raw[q] / 4; { const e = smooth(aptD(x, z), 60, 900); h = h * e - 0.06 * (1 - e); }   // Rasen 6 cm tiefer als die Beläge: sonst scheint er dicht vor der Kamera durch
    if (k === 'mid') { const e = Math.min(i, j, L.n - 1 - i, L.n - 1 - j); if (e < 5) h = lerp(gridH(GR.far, x, z), h, e / 5); } H[q] = h; } }
function gridH(G, x, z) { const fi = clamp((x - G.x) / G.s, 0, G.n - 1.001), fj = clamp((z - G.z) / G.s, 0, G.n - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * G.n + i; return lerp(lerp(G.H[k], G.H[k + 1], u), lerp(G.H[k + G.n], G.H[k + G.n + 1], u), v); }
function hAtGround(x, z) { const M = GR.mid, e = (M.n - 1) * M.s; return gridH(x > M.x && x < M.x + e && z > M.z && z < M.z + e ? M : GR.far, x, z); }
function gridGeo(G, skip) { const n = G.n, P = new Float32Array(n * n * 3), I = []; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { P[3 * k] = G.x + i * G.s; P[3 * k + 1] = G.H[k]; P[3 * k + 2] = G.z + j * G.s; if (i < n - 1 && j < n - 1 && !(skip && skip(G.x + (i + 0.5) * G.s, G.z + (j + 0.5) * G.s))) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1)); g.computeVertexNormals(); return g; }
// Wald und Baumreihen aus dem Luftbild (9,4-m-Raster), für die Bäume
const WOOD = bits(LAND.wood, 1024 * 512), woodAt = (x, z) => { const i = Math.floor((x + 3000) / 9.375), j = Math.floor((z + 2800) / 9.375); return i >= 0 && j >= 0 && i < 1024 && j < 512 && WOOD[j * 1024 + i] > 0; };
const maskTex = b => { const t = new T.DataTexture(bits(b, 512 * 512), 512, 512, T.RedFormat, T.UnsignedByteType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }, waterTex = maskTex(LAND.water), waterFar = maskTex(LAND.waterFar);
// Luftbilder laden; bis dahin ein ruhiges Grün. LOADED: der Ladebildschirm wartet darauf
let texLeft = 3; const texDone = () => { texLeft--; dirty = true; if (texLeft <= 0) $('#load').classList.add('done'); };
const plain = (r, g, b, a) => { const t = new T.DataTexture(new Uint8Array([r, g, b, a === undefined ? 255 : a]), 1, 1, T.RGBAFormat); t.needsUpdate = true; return t; };
function photo(name, key) { terrU[key] = { value: plain(122, 134, 84) }; new T.TextureLoader().load(name, t => {
    if (key === 'tMid' && matchMedia('(pointer: coarse)').matches) { const c = document.createElement('canvas'); c.width = c.height = 3072; c.getContext('2d').drawImage(t.image, 0, 0, 3072, 3072); t = new T.CanvasTexture(c); }   // am Telefon Speicher sparen
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.flipY = false; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; terrU[key].value = t; texDone(); }, undefined, texDone); }
// Rasen: gemalte Halme, nahtlos, Mittelwert um 0,5 (färbt als Faktor)
const bladeTex = (() => { const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = mulberry(77); x.fillStyle = 'rgb(96,99,86)'; x.fillRect(0, 0, n, n); x.lineCap = 'round';
  for (let i = 0; i < 26000; i++) { const u = i / 26000, X = r() * n, Y = r() * n, a = r() * TAU, l = 14 + r() * 34, b = 84 + u * 58 + (r() - 0.5) * 40, dry = r() < 0.09; x.strokeStyle = dry ? `rgba(${b * 1.22 | 0},${b * 1.1 | 0},${b * 0.86 | 0},.6)` : `rgba(${b * 0.97 | 0},${b * 1.02 | 0},${b * 0.88 | 0},.75)`; x.lineWidth = 1.2 + r() * 2.4; const cx = Math.cos(a), cy = Math.sin(a), bx = (r() - 0.5) * 16, by = (r() - 0.5) * 16;
    for (const ox of [0, X > n - 60 ? -n : X < 60 ? n : 0]) for (const oy of [0, Y > n - 60 ? -n : Y < 60 ? n : 0]) { x.beginPath(); x.moveTo(X + ox, Y + oy); x.quadraticCurveTo(X + ox + cx * l * 0.5 + bx, Y + oy + cy * l * 0.5 + by, X + ox + cx * l, Y + oy + cy * l); x.stroke(); } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; })();

const U = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uDark: { value: 0 }, uCov: { value: 0.36 }, uCB: { value: 2300 } };
const terrU = { tBlade: { value: bladeTex }, tWat: { value: waterTex }, tWatF: { value: waterFar }, uSun: U.uSun, uFogC: U.uFogC, uFogD: U.uFogD, uDark: U.uDark, uCov: U.uCov, uCB: U.uCB, uHor: { value: new T.Color() }, uTop: { value: new T.Color() }, uNT: { value: 0 }, uGrass: { value: 0 },
  uTown: { value: [[-450, 2200, 420], [-1950, -2100, 330], [-1450, -2900, 260], [-3750, 1200, 420], [-2950, -1200, 200], [2550, 2700, 330], [-6900, -1100, 520], [6100, 2900, 300]].map(v => V(...v)) } };
photo('../vogelschlag/nah.webp', 'tNear'); photo('../vogelschlag/mitte.webp', 'tMid'); photo('../vogelschlag/fern.webp', 'tFar');
const NOISE_GLSL = `
float h21(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
// Wolkenschatten: Dichte an einem Punkt der Wolkenebene (m)
const CLOUD_GLSL = `
uniform float uCov; uniform float uCB;
float cloudD(vec2 p){
  float n = fb(p / 1300.0 + vec2(3.7, 1.3)) * 0.8 + fb(p / 5200.0 - 2.3) * 0.2;
  float d = smoothstep(1.0 - uCov, 1.0 - uCov + 0.1, n);
  d *= 0.55 + 0.6 * fb(p / 260.0 + 7.1);
  return clamp(d, 0.0, 1.0);
}`;
const terrMat = new T.ShaderMaterial({
  uniforms: terrU, toneMapped: false,
  vertexShader: 'varying vec3 vW; varying vec3 vN; varying vec3 vP;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vP = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tNear; uniform sampler2D tMid; uniform sampler2D tFar; uniform sampler2D tBlade; uniform sampler2D tWat; uniform sampler2D tWatF;
uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark; uniform vec3 uHor; uniform vec3 uTop; uniform float uNT; uniform float uGrass; uniform vec3 uTown[8];
varying vec3 vW; varying vec3 vN; varying vec3 vP;
${NOISE_GLSL}
${CLOUD_GLSL}
float inside(vec2 u, float e){ vec2 d = min(u, 1.0 - u); return smoothstep(0.0, e, min(d.x, d.y)); }
void main(){
  vec2 p = vP.xz; float dist = length(cameraPosition - vW), px = max(length(dFdx(p)), length(dFdy(p)));
  vec2 uF = (p - vec2(-62500.0, -64000.0)) / 128000.0, uM = (p - vec2(-9000.0, -10500.0)) / 21000.0, uN = (p - vec2(-3000.0, -2800.0)) / vec2(9600.0, 4800.0);
  vec3 cf = texture2D(tFar, uF).rgb, cm = texture2D(tMid, uM).rgb, cn = texture2D(tNear, uN).rgb;
  vec3 c = mix(cf, cm, inside(uM, 0.03)); c = mix(c, cn, inside(uN, 0.03));
  // von nahem: feine Struktur, damit das Luftbild nicht verschwimmt
  float nr = 1.0 - smoothstep(150.0, 1500.0, dist);
  vec2 pr = mat2(0.80, 0.60, -0.60, 0.80) * p;
  vec3 b1 = texture2D(tBlade, p / 2.6).rgb * 2.05, b2 = texture2D(tBlade, pr / 9.7).rgb * 2.05, b3 = texture2D(tBlade, pr / 41.0 + 0.37).rgb * 2.05;
  vec3 bl = mix(vec3(1.0), b1, 0.8 * (1.0 - smoothstep(25.0, 90.0, dist))) * mix(vec3(1.0), b2, 0.55 * (1.0 - smoothstep(60.0, 320.0, dist))) * mix(vec3(1.0), b3, 0.35 * nr);
  c *= mix(vec3(1.0), bl, 0.8);
  float dm = (1.0 - smoothstep(900.0, 5000.0, dist)) * (1.0 - 0.6 * inside(uN, 0.03)); c *= 1.0 + dm * (0.55 * (fb(p / 13.0) - 0.5) + 0.35 * (vn(p / 4.0) - 0.5) * (1.0 - smoothstep(1.0, 4.0, px)));
  // Flugplatz: gemähter Rasen, breite Mähbahnen, Fahrweg am Zaun
  vec2 hd = vec2(${((APR.x1 - APR.x0) / 2).toFixed(1)}, ${((APR.z1 - APR.z0) / 2).toFixed(1)}), ctr = vec2(${((APR.x1 + APR.x0) / 2).toFixed(1)}, ${((APR.z1 + APR.z0) / 2).toFixed(1)});
  vec2 qd = abs(p - ctr) - hd + 150.0; float sd = length(max(qd, 0.0)) + min(max(qd.x, qd.y), 0.0) - 150.0;
  float apt = 1.0 - smoothstep(-px, px + 1.0, sd);
  float big = fb(p / 190.0), med = vn(p / 23.0);
  vec3 grass = mix(vec3(0.345, 0.440, 0.235), vec3(0.455, 0.500, 0.285), smoothstep(0.3, 0.75, big)) * (0.93 + 0.14 * med);
  float mow = smoothstep(0.42, 0.58, abs(fract(p.y / 26.0) - 0.5) * 2.0); grass *= 0.965 + 0.07 * mow;
  grass = mix(grass, vec3(0.50, 0.49, 0.25) * (0.80 + 0.34 * vn(p / 7.0)), uGrass);
  grass *= bl;
  float rd = 1.0 - smoothstep(2.4, 2.8 + px, abs(sd + 9.0)); grass = mix(grass, vec3(0.62, 0.60, 0.55), rd * 0.85);
  c = mix(c, grass, apt);
  // Licht: das Luftbild ist schon beleuchtet, das Relief kommt dazu
  vec3 N = normalize(vN); float rel = max(dot(N, uSun), 0.0) / uSun.y; c *= mix(0.62, 1.04, clamp(rel, 0.0, 1.35)) * mix(vec3(1.0), vec3(1.05, 1.0, 0.93), clamp(rel, 0.0, 1.0));
  vec2 sp = p + uSun.xz / max(uSun.y, 0.25) * (uCB - vP.y);
  float csh = cloudD(sp) * (1.0 - uDark) * smoothstep(1500.0, 3200.0, length((p - vec2(1300.0, 0.0)) * vec2(0.7, 1.0)));
  c *= mix(vec3(1.0), vec3(0.72, 0.76, 0.83), csh);
  // Seen: Wellen, Himmel und Sonne spiegeln
  float wat = smoothstep(0.35, 0.65, mix(texture2D(tWatF, uF).r, texture2D(tWat, uM).r, inside(uM, 0.02))) * (1.0 - apt);
  if (wat > 0.0) { vec3 E = normalize(cameraPosition - vW); float rp = 1.0 - smoothstep(4.0, 60.0, px);
    vec2 rn = (vec2(vn(p / 7.0 + uNT * 0.3), vn(p / 7.0 + 19.0 - uNT * 0.3)) - 0.5) * 0.12 * rp + (vec2(vn(p / 130.0), vn(p / 130.0 + 7.0)) - 0.5) * 0.04;
    vec3 Nw = normalize(vec3(rn.x, 1.0, rn.y)); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(E, Nw), 0.0), 5.0); vec3 rf = reflect(-E, Nw);
    vec3 wc = mix(c, mix(uHor, uTop, pow(clamp(rf.y, 0.0, 1.0), 0.5)), clamp(fr * 0.9 + 0.05, 0.0, 1.0));
    wc += vec3(1.0, 0.88, 0.66) * (pow(max(dot(rf, uSun), 0.0), 260.0) * 0.9 + pow(max(dot(rf, uSun), 0.0), 22.0) * 0.12) * (1.0 - uDark); c = mix(c, wc, wat); }
  c = mix(c, c * mix(vec3(0.24, 0.28, 0.42), vec3(0.8), wat * 0.6) + vec3(0.004, 0.006, 0.014), uDark);
  // nachts: Lichter der Dörfer
  if (uDark > 0.5) { float tn = 0.0; for (int i = 0; i < 8; i++) tn = max(tn, 1.0 - smoothstep(uTown[i].z * 0.5, uTown[i].z, length(p - uTown[i].xy) + (vn(p / 90.0) - 0.5) * 220.0));
    vec2 lc = floor(p / 46.0); float on = step(0.45, h21(lc + 2.0)), pt = 1.0 - smoothstep(0.03, 0.10 + min(px / 60.0, 0.4), length(fract(p / 46.0) - 0.3 - 0.4 * vec2(h21(lc), h21(lc + 9.0)))); c += vec3(1.0, 0.68, 0.34) * tn * (1.0 - apt) * (on * pt * 0.9 + 0.05); }
  // Dunst: in der Ferne blauer, am Rand des Geländes in den Horizont
  float fog = 1.0 - exp(-dist * uFogD * mix(0.22, 1.0, exp(-max(cameraPosition.y - 1500.0, 0.0) / 9000.0))); fog = max(fog, 1.0 - smoothstep(0.0, 0.06, min(min(uF.x, uF.y), min(1.0 - uF.x, 1.0 - uF.y))));
  c = mix(c, mix(uFogC, uHor, smoothstep(25000.0, 70000.0, dist)), clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`,
});
for (const g of [gridGeo(GR.mid), gridGeo(GR.far, (x, z) => x > -9000 && x < 12000 && z > -10500 && z < 10500)]) { const m = new T.Mesh(g, terrMat); m.frustumCulled = false; world.add(m); }

/* ---------- Himmel ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSunC: { value: new T.Color() }, uGlow: { value: new T.Color() }, uSun: U.uSun, uDark: U.uDark, uCov: U.uCov, uCB: U.uCB, uCam: { value: new T.Vector3() } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec3 uSun; uniform float uDark; uniform vec3 uCam;
varying vec3 vD;
${NOISE_GLSL}
${CLOUD_GLSL}
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), mix(0.58, 0.42, uDark))) : mix(uHor, uBot, smoothstep(0.1, 0.5, -h));
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99955, 0.9998, s) * 1.4 + pow(s, 24.0) * 0.28 + pow(s, 4.0) * 0.07) * smoothstep(-0.03, 0.02, h) * (1.0 - uDark);
  vec2 xz = d.xz + vec2(1e-4);
  c += uGlow * exp(-abs(h) * 7.0) * (0.25 + 0.75 * max(dot(normalize(xz), normalize(uSun.xz * -1.0 + vec2(0.0, 0.0))), 0.0));
  if (uDark > 0.5 && h > 0.04) { float st = step(0.9983, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.05, 0.35, h); }
  // nur feiner Cirrus in grosser Höhe, in Fasern; die Quellwolken sind Volumenwolken (25-wolken.js)
  if (h > 0.0) {
    float t = 9000.0 / max(h, 0.02); vec2 cp = d.xz * t; cp = mat2(0.86, 0.5, -0.5, 0.86) * cp; cp += (vec2(fb(cp / 9000.0), fb(cp / 9000.0 + 5.0)) - 0.5) * 7000.0;
    float fib = fb(vec2(cp.x / 15000.0, cp.y / 1300.0) + 2.0) * 0.65 + fb(vec2(cp.x / 6000.0, cp.y / 420.0)) * 0.35, pat = smoothstep(0.42, 0.72, fb(cp / 21000.0 + 1.7));
    float ci = smoothstep(0.42, 0.80, fib) * pat * smoothstep(0.03, 0.22, h) * (1.0 - smoothstep(60000.0, 200000.0, t));
    c = mix(c, mix(vec3(1.0, 0.99, 0.97), vec3(0.42, 0.27, 0.32), uDark), ci * mix(0.55, 0.35, uDark));
  }
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
sky.onBeforeRender = (r, sc, cam) => skyU.uCam.value.copy(cam.position);

/* ---------- Leinwand-Texturen ---------- */
function cnvT(w, h, f, srgb) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb !== false) t.encoding = T.sRGBEncoding; return t; }
const rr = (a, b) => a + rnd() * (b - a);
const speck = (base, col, n) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = col(); x.fillRect(rnd() * w, rnd() * h, rr(1, 2.6), rr(1, 2.6)); } };
const TXR = {
  asph: cnvT(512, 512, (x, w, h) => { speck('#4a4d52', () => { const v = rr(50, 98) | 0; return `rgba(${v},${v},${v + 3},.5)`; }, 26000)(x, w, h); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(30,30,32,${rr(0.15, 0.35)})`; x.lineWidth = rr(0.6, 1.4); x.beginPath(); let px = rnd() * w, py = rnd() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += rr(-30, 30); py += rr(-30, 30); x.lineTo(px, py); } x.stroke(); } }),
  conc: cnvT(512, 512, (x, w, h) => { speck('#a7a7a2', () => { const v = rr(140, 190) | 0; return `rgba(${v},${v},${v - 4},.5)`; }, 22000)(x, w, h); x.strokeStyle = 'rgba(60,60,60,.45)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }),
  rub: cnvT(512, 64, (x, w, h) => { for (let i = 0; i < 1600; i++) { const y = h / 2 + (rnd() + rnd() + rnd() - 1.5) * h * 0.45; x.fillStyle = `rgba(10,10,12,${rr(0.05, 0.16)})`; x.fillRect(rnd() * w, y, rr(20, 140), rr(1, 3)); } }),
  glow: cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.1, 1], [0.22, 0.72], [0.4, 0.27], [0.66, 0.08], [1, 0]].forEach(([s, a]) => g.addColorStop(s, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false),
  win: cnvT(256, 64, (x, w, h) => { x.fillStyle = '#8a9099'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = '#2b3b4f'; x.fillRect(i * 16 + 2, 14, 12, 34); } }),
};
[TXR.asph, TXR.conc].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });

/* ---------- Flächen am Boden (Piste, Rollwege, Markierungen) ---------- */
// Schichten über dem Gelände mit polygonOffset (k höher = weiter oben)
const flat = (c, k, o) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -4 * k }, o || {})); m.userData.ro = k; return m; };
const RM = { sh: flat(0x2c2d2d, 2, { map: TXR.conc }), rwy: flat(0xffffff, 3, { map: TXR.asph }), twy: flat(0xd8d8d8, 3, { map: TXR.asph }), apron: flat(0x5f5e5a, 3, { map: TXR.conc }), rub: flat(0xffffff, 4, { map: TXR.rub, transparent: true, depthWrite: false }),
  white: flat(0xd9d7d0, 5, { roughness: 0.85 }), yel: flat(0xf3c316, 5, { roughness: 0.75 }), stp: flat(0xb9b3a2, 3, { map: TXR.asph }) };
function quads(q, mat, s, y) { // Vierecke in der Ebene (x, z in m) auf Höhe y, nach oben gerichtet
  const p = [], u = [], t = (a, b, c) => { if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) [b, c] = [c, b]; for (const v of [a, b, c]) { p.push(v[0], y || 0, v[1]); u.push(v[0] * s, v[1] * s); } };
  for (let i = 0; i < q.length; i += 8) { const v = [[q[i], q[i + 1]], [q[i + 2], q[i + 3]], [q[i + 4], q[i + 5]], [q[i + 6], q[i + 7]]]; t(v[0], v[1], v[2]); if (v[3][0] !== v[2][0] || v[3][1] !== v[2][1]) t(v[0], v[2], v[3]); }
  const g = new T.BufferGeometry(), n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const m = new T.Mesh(g, mat); m.renderOrder = mat.userData.ro || 0; m.receiveShadow = true; return m;
}
const rc = (q, x0, x1, z0, z1) => q.push(x0, z0, x1, z0, x1, z1, x0, z1);
const sg = (q, x0, z0, x1, z1, w) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; q.push(x0 + nx, z0 + nz, x1 + nx, z1 + nz, x1 - nx, z1 - nz, x0 - nx, z0 - nz); };
const airport = new T.Group(); world.add(airport);
const NUMT = {};
function drawNum(c, s) { const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); x.font = '700 400px "Barlow Condensed","Arial Narrow",Arial,sans-serif';
  const m = x.measureText(s), a = m.actualBoundingBoxAscent || 300, d = m.actualBoundingBoxDescent || 0; x.save(); x.fillStyle = '#fff'; x.translate(w / 2, h / 2); x.scale(w * 0.94 / m.width, h * 0.96 / (a + d)); x.textAlign = 'center'; x.fillText(s, 0, (a - d) / 2); x.restore(); }
function numMat(s) { if (!NUMT[s]) { const c = document.createElement('canvas'); c.width = 500; c.height = 600; drawNum(c, s); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; NUMT[s] = { c, t, m: flat(0xf4f4f2, 5, { map: t, transparent: true, depthWrite: false, roughness: 0.75 }) }; } return NUMT[s].m; }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const s in NUMT) { drawNum(NUMT[s].c, s); NUMT[s].t.needsUpdate = true; } dirty = true; });

/* ---------- Leuchtpunkte ---------- */
const LC = { w: 0xfff0c8, y: 0xffb22a, r: 0xff2b18, g: 0x20ff6e, b: 0x3a6dff };
function glowMat(size, minPx, maxPx) {
  const m = new T.PointsMaterial({ size, map: TXR.glow, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true, fog: false, toneMapped: false });
  m.onBeforeCompile = sh => { sh.uniforms.uK = LIGHTK; sh.vertexShader = 'uniform float uK;\n' + sh.vertexShader.replace('if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );', `if ( isPerspective ) gl_PointSize = clamp( gl_PointSize * ( scale / - mvPosition.z ), ${minPx.toFixed(1)} * uK, ${maxPx.toFixed(1)} );`);
    sh.fragmentShader = 'uniform float uK;\n' + sh.fragmentShader.replace('#include <premultiplied_alpha_fragment>', '#include <premultiplied_alpha_fragment>\n\tgl_FragColor.rgb *= uK;'); };
  return m;
}
const LIGHTK = { value: 1 };
const LM = glowMat(4.2, 2.4, 17), PAM = glowMat(5.5, 3, 20);
function pts(list, mat) { const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new T.Color();
  list.forEach((l, i) => { p.set([l[0], l[1], l[2]], 3 * i); k.setHex(l[3]); c.set([k.r, k.g, k.b], 3 * i); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  const o = new T.Points(g, mat); o.renderOrder = 8; o.frustumCulled = false; return o; }

/* ---------- Piste 27/09 mit Stopway ---------- */
{
  const L = RW.L, W = RW.W, H = RW.H, SH = 7.5, g = airport; let q;
  // Schultern, Belag, Stopway (andere Farbe), Abrieb
  q = []; rc(q, -60, RW.stop, H, H + SH); rc(q, -60, RW.stop, -H - SH, -H); g.add(quads(q, RM.sh, 0.02));
  q = []; rc(q, 0, L, -H, H); g.add(quads(q, RM.rwy, 1 / 24));
  q = []; rc(q, -60, 0, -H, H); g.add(quads(q, RM.stp, 1 / 24)); // Strahlschutz vor dem Anfang
  q = []; rc(q, L, RW.stop, -H, H); g.add(quads(q, RM.stp, 1 / 24));
  // Wendefläche am Anfang (links), damit die Besatzung ganz am Anfang aufreihen kann
  q = []; q.push(0, -H, 60, -H, 45, -H - 22, 0, -H - 22); g.add(quads(q, RM.rwy, 1 / 24));
  for (const [x0, x1, s] of [[RW.thr + 400, RW.thr + 1150, 1], [L - 1150, L - 400, -1]]) { const pg = new T.PlaneGeometry(x1 - x0, W * 0.62); pg.rotateX(-Math.PI / 2); pg.translate((x0 + x1) / 2, 0, 0); const m = new T.Mesh(pg, RM.rub); m.renderOrder = 4; g.add(m); }
  // weisse Markierungen
  q = [];
  const ns = 6, half = 21, gap = half / ns - 1.8;
  const E = [{ x: RW.thr, s: 1, n: '27' }, { x: L, s: -1, n: '09' }];
  const X = (e, a, b) => e.s > 0 ? [e.x + a, e.x + b] : [e.x - b, e.x - a];
  for (const e of E) {
    for (let k = 0; k < ns; k++) { const z0 = gap + k * (1.8 + gap); for (const sd of [1, -1]) rc(q, ...X(e, 6, 36), Math.min(sd * z0, sd * (z0 + 1.8)), Math.max(sd * z0, sd * (z0 + 1.8))); }
    for (const sd of [1, -1]) rc(q, ...X(e, 400, 455), Math.min(sd * 9, sd * 16), Math.max(sd * 9, sd * 16)); // Zielpunkt
    for (const p of [150, 300, 600, 750, 900]) for (const sd of [1, -1]) for (const o of (p < 300 ? [6, 9.5, 13] : p < 750 ? [6, 9.5] : [6])) rc(q, ...X(e, p, p + 22.5), Math.min(sd * o, sd * (o + 1.8)), Math.max(sd * o, sd * (o + 1.8))); // Aufsetzzone
  }
  // versetzte Schwelle 27: Querbalken und Pfeile auf der Achse
  rc(q, RW.thr - 1.8, RW.thr, -H + 1, H - 1);
  for (let a = 30; a + 30 < RW.thr; a += 60) { const tip = RW.thr - a; sg(q, tip - 30, 0, tip - 2, 0, 0.9); sg(q, tip, 0, tip - 10, 3.6, 0.9); sg(q, tip, 0, tip - 10, -3.6, 0.9); }
  // Achse: 30 m Strich, 20 m Lücke
  for (let x = RW.thr + 70; x + 30 < L - 70; x += 50) rc(q, x, x + 30, -0.45, 0.45);
  for (let x = 20; x + 30 < RW.thr - 20; x += 50) rc(q, x, x + 30, -0.45, 0.45);
  rc(q, 0, L, H - 0.9, H); rc(q, 0, L, -H, -H + 0.9);
  g.add(quads(q, RM.white, 0.025));
  for (const e of E) {
    const m = new T.Mesh(new T.PlaneGeometry(7.6, 9), numMat(e.n)); m.rotation.set(-Math.PI / 2, 0, e.s > 0 ? -Math.PI / 2 : Math.PI / 2); m.position.set(e.x + e.s * 52.5, 0, 0); m.renderOrder = 5; g.add(m);
  }
  // Stopway: gelbe Winkel (Pfeilspitzen zum Pistenende), Anfang vor der Piste ebenso
  q = [];
  for (const [x0, len, s] of [[L, RW.stop - L, 1], [0, -60, -1]]) {
    const n = Math.floor(Math.abs(len) / 30);
    for (let i = 0; i < n; i++) { const xa = x0 + s * (15 + i * 30); sg(q, xa, 0, xa + s * 14, H - 3, 0.9); sg(q, xa, 0, xa + s * 14, -H + 3, 0.9); }
  }
  g.add(quads(q, RM.yel, 0.025));

  /* Befeuerung */
  const LT = [], add = (x, y, z, c) => LT.push([x, y, z, c]);
  for (let x = 0; x <= L + 0.1; x += 60) for (const sd of [1, -1]) add(x, 0.35, sd * (H + 1), x < RW.thr ? LC.r : x >= L - 600 ? LC.y : LC.w); // Rand; vor der Schwelle rot, die letzten 600 m gelb
  let k = 0; for (let x = L - 7.5; x > RW.thr; x -= 15, k++) { const d = L - x; add(x, 0.04, 0.6, d <= 300 ? LC.r : d <= 900 ? (k % 2 ? LC.r : LC.w) : LC.w); } // Achse
  for (let a = 60; a <= 900; a += 60) for (const sd of [1, -1]) for (const o of [6, 7.5, 9]) add(RW.thr + a, 0.04, sd * o, LC.w); // Aufsetzzone
  for (let a = 30; a <= 900; a += 30) for (const o of [-2, -1, 0, 1, 2]) { const x = RW.thr - a; add(x, x < 0 ? Math.max(0.6, -x * 0.012) : 0.04, o, LC.w); } // Anflug: Barretten bis 900 m
  for (const sd of [1, -1]) for (let o = 4.5; o <= 15; o += 1.5) { const x = RW.thr - 300; add(x, x < 0 ? 1 : 0.04, sd * o, LC.w); }
  for (let i = 0; i <= 14; i++) { const z = -H + i * W / 14; add(RW.thr, 0.04, z, LC.g); add(L, 0.04, z, LC.r); add(RW.stop, 0.3, z, LC.r); } // Schwelle grün, Pistenende rot, Stopway-Ende rot
  for (const sd of [1, -1]) for (let o = 0; o < 5; o++) add(RW.thr, 0.3, sd * (H + 2 + o * 3), LC.g); // Flügelbarren
  for (let x = L + 50; x <= RW.stop; x += 50) for (const sd of [1, -1]) add(x, 0.35, sd * (H + 1), LC.r); // Stopway: rot
  airport.add(pts(LT, LM));
  // PAPI links, 330 m nach der Schwelle
  airport.add(pts([0, 1, 2, 3].map(i => [RW.thr + 330, 0.9, -(H + 15 + i * 9), i < 2 ? LC.w : LC.r]), PAM));
  for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.BoxGeometry(1.2, 0.8, 2), new T.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.6 })); b.position.set(RW.thr + 330.8, 0.45, -(H + 15 + i * 9)); airport.add(b); }
}

/* ---------- Rollwege, Vorfeld ---------- */
{
  const g = airport, TZ = RW.twZ, TW = 23; let q = [];
  rc(q, -80, RW.L + 80, TZ - TW / 2, TZ + TW / 2);
  for (const x of [-40, 700, 1500, RW.L + 40]) rc(q, x - TW / 2, x + TW / 2, TZ, -RW.H - 7);
  g.add(quads(q, RM.twy, 1 / 24));
  q = []; rc(q, 780, 1520, TZ - 247, TZ - TW / 2); g.add(quads(q, RM.apron, 1 / 30)); // Vorfeld bis ans Terminal
  // gelbe Linien: Achsen und Haltelinien vor der Piste
  q = [];
  rc(q, -80, RW.L + 80, TZ - 0.08, TZ + 0.08);
  for (const x of [-40, 700, 1500, RW.L + 40]) {
    sg(q, x, TZ, x, -RW.H - 1, 0.16);
    const hz = -RW.H - 7 - 60; // Rollhalteort 90 m von der Achse
    for (const o of [0, 0.9]) rc(q, x - TW / 2, x + TW / 2, hz - o - 0.15, hz - o + 0.15);
    for (let d = x - TW / 2; d < x + TW / 2; d += 1.8) for (const o of [2.4, 3.3]) rc(q, d, d + 0.9, hz - o - 0.15, hz - o + 0.15);
  }
  g.add(quads(q, RM.yel, 0.025, 0.01));
  // Rollweg: blaue Ränder, grüne Achse
  const LT = [];
  for (let x = -80; x <= RW.L + 80; x += 50) for (const sd of [1, -1]) LT.push([x, 0.35, TZ + sd * (TW / 2 + 1), LC.b]);
  for (let x = -80; x <= RW.L + 80; x += 30) LT.push([x, 0.04, TZ, LC.g]);
  for (const x of [-40, 700, 1500, RW.L + 40]) { for (let z = TZ + TW / 2; z < -RW.H - 7; z += 15) LT.push([x, 0.04, z, LC.g]); for (let o = -10; o <= 10; o += 2.5) LT.push([x + o, 0.04, -RW.H - 67, 0xffaa22]); }
  g.add(pts(LT, glowMat(2.6, 1.6, 10)));
}

/* ---------- Gebäude, Flugzeuge auf dem Vorfeld, Antennen ---------- */
const WSOCK = { piv: null, sock: null }, WINTER = { mats: [] };
const lin = h => new T.Color(h).convertSRGBToLinear();   // wahre Farbe für die Materialien
const mS = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, metalness: 0.05, envMapIntensity: 0.45 }, o));
function box(g, w, h, d, mat, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
const BLD = { wall: mS(0x6a655c), dark: mS(0x2e3640), glass: mS(0x1d2a3a, { roughness: 0.2, metalness: 0.3, envMapIntensity: 0.6 }), roof: mS(0x2e3236), red: mS(0xc23a2f), white: mS(0xf2f2f2), hang: mS(0x384048, { metalness: 0.1, roughness: 0.7 }) };
BLD.win = mS(0xffffff, { map: TXR.win, roughness: 0.4 }); TXR.win.wrapS = T.RepeatWrapping;
{
  const g = airport, TZ = RW.twZ;
  // Turm
  const tw = new T.Group(); tw.position.set(1640, 0, TZ - 245); g.add(tw);
  const sh = new T.Mesh(new T.CylinderGeometry(3.2, 4, 38, 20), BLD.wall); sh.position.y = 19; sh.castShadow = true; tw.add(sh);
  const cab = new T.Mesh(new T.CylinderGeometry(7.5, 6, 6, 8), BLD.glass); cab.position.y = 41; tw.add(cab);
  const cr = new T.Mesh(new T.CylinderGeometry(8, 8, 1.4, 8), BLD.roof); cr.position.y = 44.6; tw.add(cr);
  const ant = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 8, 6), BLD.red); ant.position.y = 49; tw.add(ant);
  // Gleitwegsender rechts der Aufsetzzone, Landekurssender hinter dem Stopway, Windsack
  const gs = new T.Group(); gs.position.set(RW.thr + 300, 0, RW.H + 120); g.add(gs);
  for (let i = 0; i < 4; i++) { const p = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 4, 8), i % 2 ? BLD.white : BLD.red); p.position.y = 2 + i * 4; gs.add(p); }
  box(gs, 5, 3, 4, BLD.wall, 6, 0, 0);
  const loc = new T.Group(); loc.position.set(RW.resa + 70, 0, 0); g.add(loc);
  for (let i = 0; i < 16; i++) { const z = -26 + i * 52 / 15; const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3.2, 6), BLD.white); p.position.set(0, 1.6, z); loc.add(p); const a = new T.Mesh(new T.BoxGeometry(0.3, 0.2, 2.4), BLD.white); a.position.set(0, 3.1, z); loc.add(a); }
  const lb = new T.Mesh(new T.BoxGeometry(0.4, 0.4, 54), BLD.white); lb.position.y = 3.3; loc.add(lb);
  box(loc, 4, 3, 5, BLD.wall, 25, 0, 30);
  const ws = new T.Group(); ws.position.set(RW.thr + 150, 0, -RW.H - 70); g.add(ws);
  const wp = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 7, 6), BLD.white); wp.position.y = 3.5; ws.add(wp);
  const wc = new T.Mesh(new T.CylinderGeometry(0.45, 0.2, 3.6, 12, 1, true), mS(0xff7a1a, { side: T.DoubleSide })); wc.rotation.z = Math.PI / 2; wc.position.set(-1.8, 6.6, 0);
  const wpiv = new T.Group(); wpiv.position.set(0, 0, 0); wpiv.add(wc); ws.add(wpiv); WSOCK.piv = wpiv; WSOCK.sock = wc;
}
// Flugzeuge auf dem Vorfeld (einfach, in Metern)
function makeJet(len, tail) {
  const o = new T.Group(), wht = mS(0xf3f5f8, { roughness: 0.4 }), gry = mS(0xaab4c0), tl = mS(tail), drk = mS(0x3a4656);
  const cyl = (r1, r2, L, m, x, y, z) => { const g = new T.CylinderGeometry(r1, r2, L, 16); g.rotateZ(-Math.PI / 2); const me = new T.Mesh(g, m); me.position.set(x, y, z); me.castShadow = true; o.add(me); return me; };
  const s = len / 38;
  cyl(2 * s, 2 * s, 26 * s, wht, 0, 3.4 * s, 0); const n = new T.Mesh(new T.SphereGeometry(2 * s, 16, 10), wht); n.scale.set(1.9, 1, 1); n.position.set(13 * s, 3.4 * s, 0); o.add(n);
  cyl(2 * s, 0.5 * s, 8 * s, wht, -17 * s, 3.9 * s, 0);
  const wg = new T.Mesh(new T.BoxGeometry(5 * s, 0.4 * s, 34 * s), gry); wg.position.set(-1 * s, 2.4 * s, 0); wg.castShadow = true; o.add(wg);
  const hs = new T.Mesh(new T.BoxGeometry(3 * s, 0.3 * s, 12 * s), gry); hs.position.set(-19 * s, 4.4 * s, 0); o.add(hs);
  const fn = new T.Mesh(new T.BoxGeometry(4.5 * s, 6 * s, 0.4 * s), tl); fn.position.set(-19 * s, 8 * s, 0); fn.rotation.z = -0.5; o.add(fn);
  for (const z of [-5.8, 5.8]) cyl(0.95 * s, 0.8 * s, 4 * s, drk, 1 * s, 1.5 * s, z * s);
  return o;
}

const themeHooks0 = [];
const NEARBY = [];   // Bäume, aus grosser Höhe weggelassen
/* ---------- Bäume: stehen dort, wo das Luftbild Wald und Baumreihen zeigt ---------- */
{
  const few = matchMedia('(pointer: coarse)').matches, N = few ? 9000 : 13000;
  // Krone aus vielen Blattflächen, Normalen nach aussen: von nahem locker, von weitem rund. Nadelbaum schlank, Laubbaum breit
  const leafT = cnvT(256, 256, (x, w) => { const r = mulberry(5); for (let i = 0; i < 260; i++) { const a = r() * TAU, d = Math.sqrt(r()) * w * 0.36, X = w / 2 + Math.cos(a) * d, Y = w / 2 + Math.sin(a) * d, b = 120 + r() * 135 | 0; x.fillStyle = `rgb(${b},${b},${b * 0.94 | 0})`; x.save(); x.translate(X, Y); x.rotate(r() * TAU); x.beginPath(); x.ellipse(0, 0, 11 + r() * 9, 5 + r() * 5, 0, 0, TAU); x.fill(); x.restore(); } });
  const crown = (n, ry, rx, y0, cone) => { const r = mulberry(n), P = [], Nn = [], Uv = [], Cc = [], q = new T.Quaternion(), e = new T.Euler(), a = V();
    for (let i = 0; i < n; i++) { const th = r() * TAU, ph = Math.acos(1 - 2 * (i + 0.5) / n), k = 0.62 + 0.38 * r(), yy = Math.cos(ph), wd = cone ? (1 - (yy + 1) / 2) * 1.25 + 0.08 : Math.sin(ph) * (1 + 0.16 * Math.sin(th * 3 + yy * 4)), o = V(Math.cos(th) * wd * rx * k, y0 + yy * ry * (cone ? 1 : k), Math.sin(th) * wd * rx * k), nn = V(Math.cos(th) * wd, yy * 0.9 + 0.35, Math.sin(th) * wd).normalize(), s = (cone ? 2.0 * (0.5 + wd * 0.8) : 3.4) * (0.8 + 0.5 * r()), sh = clamp(0.5 + 0.55 * (yy * 0.5 + 0.5) * k, 0.55, 1.12); e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { a.set((u - 0.5) * s, (v - 0.5) * s, 0).applyQuaternion(q).add(o); P.push(a.x, a.y, a.z); Nn.push(nn.x, nn.y, nn.z); Uv.push(u, v); Cc.push(sh, sh, sh); } }
    const g = new T.BufferGeometry(); for (const [k, A, s] of [['position', P, 3], ['normal', Nn, 3], ['uv', Uv, 2], ['color', Cc, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(A, s)); return g; };
  const lm = (() => { const m = new T.MeshLambertMaterial({ map: leafT, alphaTest: 0.45, vertexColors: true, side: T.DoubleSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n\tnormal = normalize( vNormal ); geometryNormal = normal;'); }; return m; })();
  const trunk = new T.CylinderGeometry(0.16, 0.3, 4, 5); trunk.translate(0, 1.7, 0);
  const I1 = new T.InstancedMesh(crown(few ? 20 : 30, 5.6, 2.5, 7.2, true), lm, N), I2 = new T.InstancedMesh(crown(few ? 20 : 30, 4.0, 3.9, 7.4, false), lm, N), IT = new T.InstancedMesh(trunk, mS(lin('#5b4a3a')), N * 2);
  const M = new T.Matrix4(), Q = new T.Quaternion(), Sc = V(), Ps = V(), col = new T.Color(), cells = []; let n1 = 0, n2 = 0, nt = 0;
  for (let k = 0; k < WOOD.length; k++) if (WOOD[k]) { const x = -3000 + (k % 1024 + 0.5) * 9.375, z = -2800 + ((k / 1024 | 0) + 0.5) * 9.375, a = aptD(x, z); if (a < 25 || (x < 0 && x > -1500 && Math.abs(z) < 130) || Math.hypot(x - PLAN.TIP.x, z - PLAN.TIP.z) < 260) continue; cells.push([x, z, a]); }
  // nahe am Flugplatz jeder Baum, weiter weg ausgedünnt
  cells.forEach(c => { c.k = rnd() * (1 + Math.pow(c[2] / 900, 1.3)); }); cells.sort((a, b) => a.k - b.k);
  for (const c of cells) { if (n1 + n2 >= N) break; const x = c[0] + (rnd() - 0.5) * 9, z = c[1] + (rnd() - 0.5) * 9, s = 1.05 + rnd() * 0.75, con = vnoise(x / 260, z / 260) > 0.6 && rnd() < 0.75;
    Q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); Sc.set(s, s * (0.85 + rnd() * 0.45), s); Ps.set(x, hAtGround(x, z) - 0.3, z); M.compose(Ps, Q, Sc); IT.setMatrixAt(nt++, M);
    if (con) { I1.setMatrixAt(n1, M); I1.setColorAt(n1++, col.setHSL(0.27 + rnd() * 0.05, 0.24, 0.33 + rnd() * 0.07).convertSRGBToLinear()); } else { I2.setMatrixAt(n2, M); I2.setColorAt(n2++, col.setHSL(0.21 + rnd() * 0.07, 0.30, 0.40 + rnd() * 0.10).convertSRGBToLinear()); } }
  I1.count = n1; I2.count = n2; IT.count = nt; for (const I of [I1, I2, IT]) { NEARBY.push(I); I.frustumCulled = false; world.add(I); }
}
/* ---------- Grashalme rund um die Kamera: ein Kachelmuster, das im Shader mitwandert ---------- */
const TUFT = (() => { const few = matchMedia('(pointer: coarse)').matches, n = few ? 15000 : 26000, L = 74, r = mulberry(8), P = [], C = [], tri = (x, z, h, a, l) => { const w = 0.006 + 0.03 * h, c = Math.cos(a) * w, s = Math.sin(a) * w, mx = x + s / w * l * 0.4, mz = z + c / w * l * 0.4, tx = x + s / w * l, tz = z + c / w * l; P.push(x - c, 0, z - s, x + c, 0, z + s, mx, h * 0.62, mz, tx, h, tz, mx - c * 0.7, h * 0.6, mz - s * 0.7, mx + c * 0.7, h * 0.6, mz + s * 0.7); C.push(0.62, 0.62, 0.92, 1.10, 0.92, 0.92); };
  for (let i = 0; i < 9; i++) tri((r() - 0.5) * 0.34, (r() - 0.5) * 0.34, 0.07 + r() * 0.09, r() * TAU, (r() - 0.5) * 0.12);
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(C, 1)); const O = new Float32Array(n * 4); for (let i = 0; i < n; i++) O.set([r() * L, r() * L, r() * TAU, r()], i * 4); g.setAttribute('aO', new T.InstancedBufferAttribute(O, 4)); g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, toneMapped: false, uniforms: { uGrass: terrU.uGrass, uDark: U.uDark, uNT: terrU.uNT, uPond: { value: 0 } }, vertexShader: `attribute vec4 aO; attribute float aS; uniform float uGrass; uniform float uNT; uniform float uPond; varying vec3 vC; varying float vS;
${NOISE_GLSL}
float box(vec2 p, vec4 b){ return step(b.x, p.x) * step(p.x, b.y) * step(b.z, p.y) * step(p.y, b.w); }
void main(){ float L = ${L.toFixed(1)}; vec2 c = cameraPosition.xz, o = mod(aO.xy - c, L) - L * 0.5 + c; float d = length(o - c), k = 1.0 - smoothstep(L * 0.28, L * 0.5, d);
  float pav = box(o, vec4(-61.0, ${(RW.stop + 1).toFixed(1)}, ${(-RW.H - 7.6).toFixed(1)}, ${(RW.H + 7.6).toFixed(1)})) + box(o, vec4(-92.0, ${(RW.L + 92).toFixed(1)}, ${(RW.twZ - 12).toFixed(1)}, ${(RW.twZ + 12).toFixed(1)})) + box(o, vec4(770.0, 1530.0, ${(RW.twZ - 260).toFixed(1)}, ${RW.twZ.toFixed(1)}));
  for (int i = 0; i < 4; i++) { float x = i == 0 ? -40.0 : i == 1 ? 700.0 : i == 2 ? 1500.0 : ${(RW.L + 40).toFixed(1)}; pav += box(o, vec4(x - 12.0, x + 12.0, ${RW.twZ.toFixed(1)}, 0.0)); }
  vec2 q = (o - vec2(${PLAN.POND.x.toFixed(1)}, ${PLAN.POND.z.toFixed(1)})) / vec2(52.0, 31.0); pav += uPond * step(length(q), 1.0); pav += 1.0 - box(o, vec4(${APR.x0.toFixed(1)}, ${APR.x1.toFixed(1)}, ${APR.z0.toFixed(1)}, ${APR.z1.toFixed(1)}));
  float s = k * (1.0 - min(pav, 1.0)) * mix(0.75 + 0.5 * aO.w, 2.3 + 1.6 * aO.w, uGrass); float a = aO.z, cs = cos(a), sn = sin(a); vec3 v = position; v.xz = mat2(cs, sn, -sn, cs) * v.xz; v.y *= mix(1.0, 1.35, uGrass);
  v.xz += v.y * vec2(0.22, 0.1) * sin(uNT * 1.7 + o.x * 0.35 + o.y * 0.2); vec3 w = vec3(o.x, 0.0, o.y) + v * s;
  vec3 b = mix(vec3(0.345, 0.440, 0.235), vec3(0.455, 0.500, 0.285), smoothstep(0.3, 0.75, fb(o / 190.0))); b = mix(b, vec3(0.53, 0.52, 0.27), uGrass); vC = b * (0.85 + 0.35 * aO.w) * mix(vec3(1.0), vec3(1.22, 1.08, 0.86), step(0.86, fract(aO.w * 7.3))); vS = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); if (s < 0.05) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'uniform float uDark; varying vec3 vC; varying float vS; void main(){ vec3 c = vC * vS; c = mix(c, c * vec3(0.24, 0.28, 0.42), uDark); gl_FragColor = vec4(c, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 1; world.add(m); return m; })();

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
const PANELS = () => ['#hud', '#timebar', '#camSeg', '#call', '#stick', '#levers', '.ar-fk'].map(s => $(s)).filter(Boolean);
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
  const obs = PANELS().filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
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
  light: { top: '#2f6fbd', hor: '#d3e1ea', bot: '#cad7e0', sunC: '#fff3d6', glow: '#140c04', fog: '#a9c3dd', fogD: 0.000017, hemi: 0.72, sun: 2.05, light: 0.55, exp: 0.88, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' },
  dusk: { top: '#2b4a80', hor: '#f3bd92', bot: '#8d7f86', sunC: '#ffb27a', glow: '#8a3a18', fog: '#a58f98', fogD: 0.00002, hemi: 0.62, sun: 0.9, light: 1.35, exp: 1.0, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' },
  dark: { top: '#050b1c', hor: '#3a3b58', bot: '#171b2c', sunC: '#ffb27a', glow: '#8a4220', fog: '#2a2f48', fogD: 0.00002, hemi: 0.32, sun: 0.55, light: 1.7, exp: 1.0, ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a' },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const themeHooks = [...themeHooks0];
let envRT = null;
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  terrU.uHor.value.set(TH.hor); terrU.uTop.value.set(TH.top); skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? (TH === THEME.dusk ? 0.5 : 1) : 0;
  hemiL.intensity = TH.hemi; sunL.intensity = TH.sun; sunL.color.set(d ? 0xffb68a : 0xfff2dd); hemiL.color.set(d ? 0x7f8ab8 : 0xdfeaff); hemiL.groundColor.set(d ? 0x1c2030 : 0x5d6a48);
  renderer.toneMappingExposure = TH.exp; LIGHTK.value = TH.light; scene.traverse(o => { if (o.userData && o.userData.night) o.visible = d; });
  // Spiegelungen aus demselben Himmel
  const es = new T.Scene(), g = new T.SphereGeometry(100, 32, 16), c = new Float32Array(g.attributes.position.count * 3), k = new T.Color();
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 100; k.set(TH.hor).lerp(new T.Color(y > 0 ? TH.top : TH.bot), Math.pow(Math.abs(y), 0.6)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  if (!d) { const s = new T.Mesh(new T.SphereGeometry(6, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(6, 5.6, 5) })); s.position.copy(SUN).multiplyScalar(80); es.add(s); }
  const pm = new T.PMREMGenerator(renderer); if (envRT) envRT.dispose(); envRT = pm.fromScene(es, 0.02); scene.environment = envRT.texture; pm.dispose();
  themeHooks.forEach(f => f(d));
  dirty = true;
}
