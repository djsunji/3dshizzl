// Aus dem Modell Contaminated Runways (pistenzustand/src/js/20-szene.js), Gelände für den Anflug bis x = -51 km verlängert,
// ohne Sendemast, mit Dörfern unter An- und Abflug und dem Lärmteppich im Geländeshader (Farbstufen und Linien je 5 dB).
// Bühne: Renderer, Himmel, Gelände mit Feldern, Wald, Dörfern und Strassen, der Flugplatz mit Piste 27/09, Gebäude und ILS.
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
const SUN = new T.Vector3(-0.62, 0.46, 0.5).normalize(); // tiefe Nachmittagssonne: lange Schatten, warmes Licht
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

/* ---------- Gelände ---------- */
const TX0 = -51000, TX1 = 33000, TZ0 = -15000, TZ1 = 15000, TS = 150;
const TNX = Math.round((TX1 - TX0) / TS) + 1, TNZ = Math.round((TZ1 - TZ0) / TS) + 1;
// Fluss von den Bergen quer unter Ab- und Anflug, mit einem See; Strassen und Dörfer. Abstände auf einem 60-m-Raster, auch für den Shader
const VILX = [[-2200, 2600, 26], [900, 3300, 40], [2600, -2650, 34], [8200, -3300, 44], [11800, 4300, 30], [-600, -3600, 28], [15500, -3600, 36], [-12500, 3300, 30], [-13800, -3000, 26], [-23500, 2900, 36], [-22000, -3500, 28], [-35500, 3100, 30], [-36500, -2800, 26], [24500, -2900, 30], [15200, 7600, 95], [3600, -7600, 80], [-9500, -7800, 90], [-17500, 8800, 85], [-31000, -8200, 80], [24500, 5200, 60]];
const VILL = [...VILX, ...Object.values(NA.VIL).map(v => [v.x, v.z, v.big])];
const curve = (P, n) => new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], 0, p[1]))).getPoints(n).map(p => [p.x, p.z]);
const RIVER = curve([[31000, -15500], [25500, -9800], [19400, -7200], [18200, -3400], [14300, -1500], [12900, 900], [9900, 3000], [8800, 6300], [4600, 7300], [-900, 5900], [-6300, 6700], [-11800, 5300], [-19500, 6200], [-24800, 5000], [-26300, 900], [-28200, -2600], [-34500, -5600], [-42000, -4700], [-53000, -8200]], 420).map((p, i) => [p[0] + Math.sin(i * 0.31) * 130, p[1] + Math.cos(i * 0.23) * 150]);
const ROADS = [[[-49000, 900], [-29632, 60], [-23500, 2850], [-17594, 60], [-12500, 3250], [-7408, 60], [-2200, 2550], [900, 3250], [2700, 1290], [6500, 60], [11800, 4250], [21000, 60], [32000, 1500]],
  [[1150, RW.twZ - 330], [1150, -1500], [2600, -2600], [8200, -3250], [15500, -3550], [24500, -2850]], [[-36500, -2750], [-22000, -3450], [-13800, -2950], [-600, -3550], [1150, -1500]], [[6500, 60], [8200, -3250]], [[21000, 60], [24500, -2850]],
  [[11800, 4250], [15200, 7600], [24500, 5200], [21000, 60]], [[2600, -2600], [3600, -7600], [-9500, -7800], [-13800, -2950]], [[-23500, 2850], [-17500, 8800], [-2200, 9800], [15200, 7600]], [[-36500, -2750], [-31000, -8200], [-22000, -3450]]]
  .map(R => { const o = []; for (let i = 0; i < R.length - 1; i++) { const n = Math.max(20, Math.round(Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]) / 70)); for (let k = 0; k < n; k++) { const u = k / n; o.push([lerp(R[i][0], R[i + 1][0], u), lerp(R[i][1], R[i + 1][1], u) + Math.sin(u * TAU * 2) * 90 * smooth(u, 0, 0.1) * (1 - smooth(u, 0.9, 1))]); } } o.push(R[R.length - 1]); return o; });
const MW = 1400, MH = 500, RIVD = new Float32Array(MW * MH).fill(1500), ROAD = new Float32Array(MW * MH).fill(150);
function stamp(D, P, half, reach) { // Abstand zu einem Linienzug, nur in der Nähe gerechnet
  const sx = (TX1 - TX0) / MW, sz = (TZ1 - TZ0) / MH;
  for (let q = 1; q < P.length; q++) { const [ax, az] = P[q - 1], [bx, bz] = P[q], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach - TX0) / sx)), i1 = Math.min(MW - 1, Math.ceil((Math.max(ax, bx) + reach - TX0) / sx)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - reach - TZ0) / sz)), j1 = Math.min(MH - 1, Math.ceil((Math.max(az, bz) + reach - TZ0) / sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = TX0 + (i + 0.5) * sx - ax, z = TZ0 + (j + 0.5) * sz - az, u = clamp((x * dx + z * dz) / l2, 0, 1), d = Math.hypot(x - dx * u, z - dz * u) - half, k = j * MW + i; if (d < D[k]) D[k] = d; } }
}
stamp(RIVD, RIVER, 58, 1500); ROADS.forEach(P => stamp(ROAD, P, 0, 150));
for (let j = 0, k = 0; j < MH; j++) for (let i = 0; i < MW; i++, k++) { const x = TX0 + (i + 0.5) * 60, z = TZ0 + (j + 0.5) * 60; // zwei Seen mit unregelmässigem Ufer
  for (const [lx, lz, rx, rz] of [[5600, 7500, 2700, 900], [-21500, 6000, 1900, 700]]) { const e = Math.hypot((x - lx) / rx, (z - lz) / rz); if (e < 3) RIVD[k] = Math.min(RIVD[k], (e - 1) * rz + (vnoise(x / 420, z / 420) - 0.5) * 300); } }
function rivD(x, z) { const fi = clamp((x - TX0) / 60 - 0.5, 0, MW - 1.001), fj = clamp((z - TZ0) / 60 - 0.5, 0, MH - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * MW + i; return lerp(lerp(RIVD[k], RIVD[k + 1], u), lerp(RIVD[k + MW], RIVD[k + MW + 1], u), v); }
// Flugplatz eben; Hügel weiter weg; unter An- und Abflug fast flach
function airportMask(x, z) { const dx = x < -1500 ? (-1500 - x) : x > 3400 ? x - 3400 : 0, dz = Math.max(0, Math.abs(z) - 700); return smooth(Math.hypot(dx, dz), 300, 2600); }
function groundH(x, z) {
  let h = (fbm(x / 4200, z / 4200, 5) - 0.45) * 260 + (fbm(x / 1300 + 40, z / 1300, 4) - 0.5) * 50;
  h = Math.max(-12, h) * airportMask(x, z);
  const corr = smooth(Math.abs(z), 500, 2400) * 0.75 + 0.25; h *= x > 2600 || x < -1500 ? corr : 1;
  // Voralpen weit hinten links und rechts
  const far = smooth(-z, 7000, 13000) * smooth(x, 4000, 30000);
  h += far * (fbm(x / 2600 + 3, z / 2600, 5) * 1400 - 250) * (0.6 + 0.4 * smooth(x, 12000, 30000));
  h *= (1 - smooth(Math.abs(z), 12500, 14900)) * smooth(x, TX0, TX0 + 3000) * (1 - smooth(x, TX1 - 2500, TX1)); // am Rand eben: dahinter geht die weite Ebene weiter
  // unter An- und Abflug flach: die Lärmrechnung nimmt ebenen Boden an
  h *= 0.25 + 0.75 * smooth(Math.abs(z), 900, 4500);
  h *= smooth(rivD(x, z), 90, 1450);   // Flusstal
  return Math.max(0, h);
}
const terrPos = new Float32Array(TNX * TNZ * 3), HG = new Float32Array(TNX * TNZ);
for (let j = 0, k = 0; j < TNZ; j++) for (let i = 0; i < TNX; i++, k++) { const x = TX0 + i * TS, z = TZ0 + j * TS; HG[k] = groundH(x, z); terrPos[3 * k] = x; terrPos[3 * k + 1] = HG[k]; terrPos[3 * k + 2] = z; }
function hAtGround(x, z) {
  const fi = clamp((x - TX0) / TS, 0, TNX - 1.001), fj = clamp((z - TZ0) / TS, 0, TNZ - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * TNX + i;
  return lerp(lerp(HG[k], HG[k + 1], u), lerp(HG[k + TNX], HG[k + TNX + 1], u), v);
}
const terrGeo = new T.BufferGeometry();
terrGeo.setAttribute('position', new T.BufferAttribute(terrPos, 3));
{ const idx = new Uint32Array((TNX - 1) * (TNZ - 1) * 6); let q = 0; for (let j = 0; j < TNZ - 1; j++) for (let i = 0; i < TNX - 1; i++) { const a = j * TNX + i, b = a + 1, c = a + TNX, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; } terrGeo.setIndex(new T.BufferAttribute(idx, 1)); }
terrGeo.computeVertexNormals();
// Wald: Dichte auf einem Raster (auch für die Bäume), als Bild an den Shader
const FW = 840, FH = 240, forest = new Uint8Array(FW * FH);
const fU = x => (x - TX0) / (TX1 - TX0), fV = z => (z - TZ0) / (TZ1 - TZ0);
function forestAt(x, z) {
  const n = fbm(x / 1500 + 7, z / 1500 - 3, 5) + (vnoise(x / 420, z / 420) - 0.5) * 0.13, hl = hAtGround(x, z), rd = rivD(x, z);
  let d = smooth(n, 0.56, 0.64) + smooth(hl, 60, 160) * smooth(n, 0.42, 0.52) * 0.9;
  if (Math.abs(z) < 420 && x > -1400 && x < 3300) d = 0;                     // Flugplatz
  if (Math.abs(z) < 260 && x > -1600 && x < 4400) d = 0;                     // Anflug und Abflug frei
  d = Math.max(d, smooth(vnoise(x / 300 + 9, z / 300), 0.45, 0.6) * smooth(rd, 20, 60) * (1 - smooth(rd, 130, 210)) * smooth(Math.hypot(x - 1000, z), 3500, 5000)); // Ufergehölz
  for (const [vx, vz, n] of VILL) d *= smooth(Math.hypot(x - vx, z - vz), 250 + n * 3, 480 + n * 5);   // Dörfer frei
  d *= smooth(rd, 5, 45);
  return clamp(d, 0, 1);
}
for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) forest[j * FW + i] = forestAt(TX0 + (i + 0.5) / FW * (TX1 - TX0), TZ0 + (j + 0.5) / FH * (TZ1 - TZ0)) * 255;
const forestTex = new T.DataTexture(forest, FW, FH, T.RedFormat, T.UnsignedByteType); forestTex.magFilter = T.LinearFilter; forestTex.minFilter = T.LinearFilter; forestTex.needsUpdate = true;

// Karte für den Shader: G Abstand zum Wasser, B Abstand zur Strasse, A Siedlung
const mapTex = (() => { const D = new Uint8Array(MW * MH * 4);
  for (let k = 0; k < MW * MH; k++) { D[4 * k + 1] = clamp((RIVD[k] + 100) / 700, 0, 1) * 255; D[4 * k + 2] = clamp(ROAD[k] / 150, 0, 1) * 255; }
  for (const [vx, vz, n] of VILL) { const R = 150 + n * 4.4, a = R * 1.6; for (let j = Math.max(0, Math.floor((vz - a - TZ0) / 60)); j <= Math.min(MH - 1, (vz + a - TZ0) / 60); j++) for (let i = Math.max(0, Math.floor((vx - a - TX0) / 60)); i <= Math.min(MW - 1, (vx + a - TX0) / 60); i++) { const x = TX0 + (i + 0.5) * 60, z = TZ0 + (j + 0.5) * 60, q = 1 - smooth(Math.hypot(x - vx, z - vz) + (vnoise(x / 130, z / 130) - 0.5) * R * 0.9, R * 0.62, R); D[4 * (j * MW + i) + 3] = Math.max(D[4 * (j * MW + i) + 3], q * 255); } }
  const t = new T.DataTexture(D, MW, MH, T.RGBAFormat, T.UnsignedByteType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; })();

const U = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uDark: { value: 0 }, uExh: { value: 1 }, uCov: { value: 0.36 }, uCB: { value: 2300 } };
const terrU = { tMap: { value: mapTex }, uAC: { value: new T.Vector4(0, 0, 0, 0) }, uAC2: { value: new T.Vector4(0, 0, 0, 0) }, tForest: { value: forestTex }, uRect: { value: new T.Vector4(TX0, TZ0, 1 / (TX1 - TX0), 1 / (TZ1 - TZ0)) }, uSun: U.uSun, uFogC: U.uFogC, uFogD: U.uFogD, uDark: U.uDark, uCov: U.uCov, uCB: U.uCB,
  uHor: { value: new T.Color() }, uTop: { value: new T.Color() }, uSnowG: { value: 0 }, uWetG: { value: 0 },
  tNoise: { value: null }, uNR: { value: new T.Vector4(0, 0, 1, 1) }, uNM: { value: 0 }, uNT: { value: 0 }, uNA: { value: 0.8 } };
const NOISE_GLSL = `
float h21(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
// Schönwetter-Cumulus (bei nasser Piste fast bedeckt): Dichte an einem Punkt der Wolkenebene (m)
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
  fragmentShader: `uniform sampler2D tMap; uniform vec4 uAC; uniform vec4 uAC2; uniform sampler2D tForest; uniform vec4 uRect; uniform float uSnowG; uniform float uWetG; uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark; uniform vec3 uHor; uniform vec3 uTop;
uniform sampler2D tNoise; uniform vec4 uNR; uniform float uNM; uniform float uNT; uniform float uNA;
varying vec3 vW; varying vec3 vN; varying vec3 vP;
${NOISE_GLSL}
${CLOUD_GLSL}
// Farbstufen je 5 dB(A) ab 50 (gleich wie die Skala im Bild)
vec3 dbCol(float L){
  float k = floor((L - 50.0) / 5.0);
  return k < 0.5 ? vec3(0.45, 0.78, 0.62) : k < 1.5 ? vec3(0.66, 0.85, 0.36) : k < 2.5 ? vec3(0.98, 0.85, 0.27) : k < 3.5 ? vec3(0.98, 0.62, 0.16) : k < 4.5 ? vec3(0.92, 0.33, 0.16) : k < 5.5 ? vec3(0.76, 0.12, 0.34) : vec3(0.48, 0.10, 0.50);
}
float isoL(float v){ float w = max(fwidth(v), 1e-4); return 1.0 - smoothstep(0.6, 1.8, abs(fract(v + 0.5) - 0.5) / w); }
// Schallwellen am Boden: Ringe laufen mit Schallgeschwindigkeit vom Flugzeug weg
float wave(vec4 a, vec2 p){ float d = length(vec3(p.x, 0.0, p.y) - a.xyz); return pow(0.5 + 0.5 * cos((d - uNT * 340.0) / 620.0 * 6.2832), 7.0) * a.w * exp(-d / 2600.0); }
void main(){
  vec2 p = vP.xz; float hgt = vP.y;
  float dist = length(cameraPosition - vW), px = max(length(dFdx(p)), length(dFdy(p)));
  vec2 fuv = vec2((p.x - uRect.x) * uRect.z, (p.y - uRect.y) * uRect.w); float eo = max(abs(fuv.x - 0.5), abs(fuv.y - 0.5));
  vec4 mp = texture2D(tMap, fuv); float inM = step(eo, 0.499), dRiv = mix(600.0, mp.g * 700.0 - 100.0, inM), dRoad = mix(150.0, mp.b * 150.0, inM), town = mp.a * inM;
  // Felder: gedrehte Raster mit Zufallsgrössen, je Feld eine Frucht
  float ang = 0.32 + 0.25 * (vn(p / 9000.0) - 0.5);
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = R * (p + (vec2(vn(p / 900.0), vn(p / 900.0 + 31.0)) - 0.5) * 420.0);   // verbogenes Raster: gewachsene Fluren
  vec2 cs = vec2(260.0, 150.0);
  vec2 cell = floor(q / cs); float row = h21(vec2(cell.y, 3.1));
  q.x += row * cs.x; cell = floor(q / cs);
  vec2 f = fract(q / cs);
  float k = h21(cell);
  vec3 c;
  if (k < 0.34) c = vec3(0.36, 0.53, 0.17);        // Wiese
  else if (k < 0.52) c = vec3(0.48, 0.62, 0.22);   // helle Wiese
  else if (k < 0.66) c = vec3(0.80, 0.69, 0.35);   // Getreide
  else if (k < 0.75) c = vec3(0.52, 0.40, 0.28);   // gepflügt
  else if (k < 0.90) c = vec3(0.27, 0.45, 0.16);   // Mais
  else c = vec3(0.78, 0.74, 0.24);                 // Raps
  c *= 0.93 + 0.14 * h21(cell + 3.0);
  float rows = mix(0.5, sin((k > 0.5 ? q.x : q.y) * 1.2) * 0.5 + 0.5, 1.0 - smoothstep(0.8, 2.5, px));
  c *= 0.94 + 0.08 * rows * step(0.52, k);
  c *= 0.86 + 0.28 * vn(p / 40.0 + k * 50.0) * (0.6 + 0.4 * vn(p / 7.0));
  float edge = min(min(f.x, 1.0 - f.x) * cs.x, min(f.y, 1.0 - f.y) * cs.y);
  float hedge = (1.0 - smoothstep(1.5, 5.0, edge)) * step(0.55, h21(cell + 7.0));
  c = mix(c, vec3(0.16, 0.26, 0.11), hedge * 0.85);
  c = mix(c, c * 0.88 + vec3(0.03, 0.02, 0.0), 1.0 - smoothstep(0.0, 2.0, edge)); // Ackergrenzen
  // Flugplatz: gemähtes Gras mit Streifen
  float apt = (1.0 - smoothstep(330.0, 380.0, abs(p.y + 40.0))) * (1.0 - smoothstep(-1300.0, -1180.0, -p.x)) * (1.0 - smoothstep(3250.0, 3380.0, p.x));
  vec3 grass = vec3(0.40, 0.56, 0.24) * (0.95 + 0.06 * smoothstep(0.35, 0.65, abs(fract(p.y / 24.0) - 0.5) * 2.0)) * (0.86 + 0.16 * vn(p / 25.0) + 0.08 * vn(p / 3.0));
  c = mix(c, grass, apt);
  // Wald
  float fo = texture2D(tForest, fuv).r;
  fo = mix(fo, smoothstep(0.55, 0.63, fb(p / 1700.0 + 4.0)), smoothstep(0.485, 0.5, eo));
  // von weit oben verschwimmen die Felder zu grösseren Flächen (sonst Ziegelmuster)
  float fw = smoothstep(5000.0, 26000.0, length(cameraPosition - vW));
  c = mix(c, mix(vec3(0.35, 0.52, 0.18), vec3(0.70, 0.66, 0.31), smoothstep(0.25, 0.8, 0.6 * vn(p / 1900.0) + 0.4 * vn(p / 500.0))), fw * 0.5);
  // Siedlung: Dächer, Gärten, Gassen; von nahem stehen dort die Häuser
  float tw = smoothstep(0.25, 0.55, town);
  if (tw > 0.0) { vec2 hc = floor(p / 26.0), hf = fract(p / 26.0) - 0.5; float hh = h21(hc + 0.7);
    vec3 roof = hh < 0.55 ? vec3(0.66, 0.34, 0.24) : hh < 0.8 ? vec3(0.52, 0.42, 0.38) : vec3(0.80, 0.78, 0.74), lawn = vec3(0.36, 0.52, 0.20) * (0.9 + 0.2 * vn(p / 9.0));
    float hs = step(max(abs(hf.x), abs(hf.y)), 0.33) * step(hh, 0.93), farT = smoothstep(900.0, 2600.0, dist);
    c = mix(c, mix(lawn, mix(lawn, roof, hs), farT), tw); c = mix(c, vec3(0.56, 0.40, 0.31), tw * smoothstep(9.0, 30.0, px) * 0.75); }
  // nahe: Halme, Klee und Blumen
  float nr = 1.0 - smoothstep(60.0, 420.0, dist);
  if (nr > 0.0) { vec2 pg = mat2(0.80, 0.60, -0.60, 0.80) * p; float g1 = vn(pg * 1.7 + 0.8 * vn(p * 0.9)), g2 = fb(pg * 3.1 + 40.0); c *= 1.0 + nr * (0.30 * (g1 - 0.5) + 0.75 * (g2 - 0.5) * (1.0 - smoothstep(20.0, 120.0, dist)) + 0.22 * (vn(p / 6.0) - 0.5));
    vec2 fc = floor(p * 1.6); float fl = step(0.965, h21(fc)) * (1.0 - smoothstep(0.10, 0.22, length(fract(p * 1.6) - 0.5))) * max(step(k, 0.52), town) * smoothstep(0.45, 0.7, vn(p / 14.0)); c = mix(c, h21(fc + 5.0) > 0.45 ? vec3(0.96, 0.94, 0.86) : vec3(0.98, 0.83, 0.18), fl * (1.0 - smoothstep(30.0, 110.0, dist))); }
  // Strassen von weit oben (nahe liegt dort das Strassenband)
  float rw = clamp(px * 0.8, 14.0, 30.0); c = mix(c, vec3(0.80, 0.78, 0.72), (1.0 - smoothstep(rw, rw * 1.8, dRoad)) * smoothstep(3.0, 9.0, px) * 0.6 * (1.0 - apt));
  float fd = smoothstep(0.35, 0.6, fo + (vn(p / 60.0) - 0.5) * 0.35);
  // Waldschatten auf dem Feld, von der Sonne weg
  float fsh = texture2D(tForest, fuv + uSun.xz * 75.0 * uRect.zw).r; c *= 1.0 - 0.34 * smoothstep(0.35, 0.7, fsh) * inM * (1.0 - fd) * (1.0 - uDark);
  float cr = mix(0.5, vn(p / 6.0) * 0.55 + vn(p / 14.0) * 0.45, 1.0 - smoothstep(8.0, 30.0, px));
  vec3 wood = mix(vec3(0.10, 0.20, 0.09), vec3(0.27, 0.42, 0.15), cr) * (0.82 + 0.36 * vn(p / 90.0)); wood = mix(wood, vec3(0.36, 0.43, 0.15) * (0.7 + 0.6 * cr), 0.55 * smoothstep(0.5, 0.75, vn(p / 330.0 + 3.0))); // Laubwald heller
  wood *= 1.0 + 0.5 * inM * (fo - texture2D(tForest, fuv + uSun.xz * 45.0 * uRect.zw).r);   // Sonnenseite
  wood *= 0.8 + 0.2 * smoothstep(0.35, 0.75, fo);
  c = mix(c, wood, fd);
  // Felsen und Schnee in den Bergen
  float rock = smoothstep(0.55, 0.8, 1.0 - vN.y) * smoothstep(400.0, 700.0, hgt);
  c = mix(c, vec3(0.45, 0.43, 0.40) * (0.8 + 0.4 * vn(p / 30.0)), rock);
  float snow = smoothstep(1150.0, 1350.0, hgt + (vn(p / 200.0) - 0.5) * 200.0) * smoothstep(0.35, 0.75, vN.y);
  c = mix(c, vec3(0.93, 0.95, 0.98), snow);
  // Wasser: Kiesufer, Tiefe, Himmel und Sonne spiegeln
  float shore = dRiv + (vn(p / 45.0) - 0.5) * 22.0, wat = 1.0 - smoothstep(-px, px + 1.5, shore);
  c = mix(c, vec3(0.70, 0.66, 0.54), (1.0 - smoothstep(3.0, 12.0 + px, shore)) * 0.8);
  // Wetter: nasses Gras dunkler, Schnee deckt Felder und (weniger) den Wald
  c *= 1.0 - 0.22 * uWetG;
  float sg = clamp(uSnowG * (0.82 + 0.3 * vn(p / 90.0)) - fd * 0.35 * uSnowG, 0.0, 1.0);
  // Schnee: Verwehungen (bläuliche Mulden), Furchen und Stoppeln schauen bei wenig Schnee durch, Hecken bleiben dunkel
  float drift = fb(p / vec2(55.0, 22.0) + k * 9.0);
  vec3 sn = mix(vec3(0.70, 0.76, 0.86), vec3(0.93, 0.945, 0.97), smoothstep(0.25, 0.75, drift)) * (0.95 + 0.05 * vn(p / 3.0));
  sn *= 1.0 - (0.16 * rows * step(0.52, k) + 0.08 * (1.0 - smoothstep(0.0, 3.0, edge))) * (1.15 - uSnowG);
  sn = mix(sn, vec3(0.35, 0.40, 0.33), smoothstep(0.62, 0.9, vn(p / 2.2 + k * 3.0)) * (1.0 - uSnowG) * 0.6);
  c = mix(c, sn, sg * (1.0 - hedge * 0.5));
  c = mix(c, vec3(0.20, 0.24, 0.20) * (0.8 + 0.4 * vn(p / 4.0)), hedge * sg * 0.35); // Hecken ragen dunkel aus dem Schnee
  // Licht
  vec3 N = normalize(vN);
  float ndl = max(dot(N, uSun), 0.0) / uSun.y; vec3 lit = vec3(0.40, 0.46, 0.55) + vec3(0.70, 0.60, 0.44) * min(ndl, 1.9);   // blaues Himmelslicht, warme Sonne
  vec2 sp = vP.xz + uSun.xz / max(uSun.y, 0.25) * (uCB - hgt);
  float csh = cloudD(sp) * (1.0 - uDark) * smoothstep(1300.0, 2600.0, length((vP.xz - vec2(1150.0, -120.0)) * vec2(0.62, 1.0)));
  lit *= 1.0 - 0.34 * csh;
  c *= lit;
  if (wat > 0.0) { vec3 E = normalize(cameraPosition - vW); float rp = 1.0 - smoothstep(4.0, 40.0, px); vec2 rn = (vec2(vn(p / 7.0 + uNT * 0.3), vn(p / 7.0 + 19.0 - uNT * 0.3)) - 0.5) * 0.10 * rp + (vec2(vn(p / 90.0), vn(p / 90.0 + 7.0)) - 0.5) * 0.05;
    vec3 Nw = normalize(vec3(rn.x, 1.0, rn.y)); float fr = 0.05 + 0.95 * pow(1.0 - max(dot(E, Nw), 0.0), 4.0); vec3 rf = reflect(-E, Nw);
    vec3 wc = mix(mix(vec3(0.16, 0.38, 0.42), vec3(0.05, 0.20, 0.31), smoothstep(0.0, 60.0, -shore)), mix(uHor, uTop, pow(clamp(rf.y, 0.0, 1.0), 0.5)), clamp(fr + 0.12, 0.0, 1.0));
    wc += vec3(1.0, 0.86, 0.62) * (pow(max(dot(rf, uSun), 0.0), 220.0) * 1.3 + pow(max(dot(rf, uSun), 0.0), 18.0) * 0.16) * (1.0 - uDark); c = mix(c, wc * (1.0 - 0.15 * csh), wat); }
  c = mix(c, c * mix(vec3(0.26, 0.31, 0.47), vec3(0.8), wat * 0.6) + vec3(0.004, 0.006, 0.014), uDark);
  // nachts: Lichter der Dörfer und Strassen
  if (uDark > 0.5) { vec2 lc = floor(p / 34.0); float on = step(0.42, h21(lc + 2.0)), pt = 1.0 - smoothstep(0.05, 0.20 + min(px / 60.0, 0.4), length(fract(p / 34.0) - 0.5)); float far = smoothstep(500.0, 1800.0, dist);
    c += vec3(1.0, 0.66, 0.30) * smoothstep(0.3, 0.6, town) * (on * pt * 0.9 * far + 0.10); vec2 rl = floor(p / 90.0); c += vec3(1.0, 0.62, 0.28) * (1.0 - smoothstep(10.0, 34.0, dRoad)) * 0.20 * far * (1.0 - apt); }
  // Lärmteppich: grösster Pegel (R, B) und wann er kommt (G, A); er wächst mit dem Flug
  if (uNM > 0.5) {
    vec2 nu = (p - uNR.xy) * uNR.zw;
    if (nu.x > 0.0 && nu.x < 1.0 && nu.y > 0.0 && nu.y < 1.0) {
      vec4 nt = texture2D(tNoise, nu);
      float ra = smoothstep(nt.g - 0.5, nt.g + 0.5, uNT), rb = smoothstep(nt.a - 0.5, nt.a + 0.5, uNT);
      float lum = 0.70 + 0.62 * dot(c, vec3(0.33)); float wv = (wave(uAC, p) + wave(uAC2, p)) * min(1.0, uNA * 1.25);
      if (uNM < 2.5) {
        float L = uNM < 1.5 ? nt.r : nt.b, rv = uNM < 1.5 ? ra : rb, ta = uNM < 1.5 ? nt.g : nt.a;
        float on = smoothstep(49.7, 50.3, L) * rv, il = isoL(L / 5.0) * smoothstep(49.0, 50.0, L) * rv;
        float bf = fract((L - 50.0) / 5.0);                                        // in jeder Stufe zum Rand hin kräftiger
        c = mix(c, dbCol(L) * lum * (0.90 + 0.16 * bf), on * uNA * (0.86 + 0.14 * bf));
        c = mix(c, vec3(1.0, 0.99, 0.95), il * 0.62 * (1.0 - smoothstep(0.08, 0.3, fwidth(L) * 0.2)) * min(1.0, uNA * 1.25));
        float fr = exp(-pow((uNT - ta) / 1.6, 2.0)) * step(0.5, uNT) * smoothstep(50.0, 58.0, L); // Front des Schalls
        c = mix(c, vec3(1.0), fr * 0.45 * min(1.0, uNA * 1.25));
      } else {
        // Unterschied: rosa = NADP 1 (oder CDO) leiser, blau = das andere leiser
        float D = nt.r - nt.b, on = min(ra, rb) * smoothstep(49.0, 51.0, max(nt.r, nt.b)) * min(1.0, uNA * 1.25);
        float q = smoothstep(0.4, 0.8, abs(D)) * (0.35 + 0.65 * clamp(abs(D) / 4.0, 0.0, 1.0));
        c = mix(c, vec3(0.93) * lum, on * 0.35);
        c = mix(c, (D < 0.0 ? vec3(0.90, 0.10, 0.44) : vec3(0.06, 0.40, 0.92)) * (lum + 0.12), on * q * 0.85);
        c = mix(c, vec3(0.10, 0.12, 0.18), isoL(D) * smoothstep(0.5, 0.9, abs(D)) * on * 0.4);
      }
      c = mix(c, vec3(1.0), clamp(wv, 0.0, 0.5));
      c = mix(c, c * vec3(0.62, 0.64, 0.72), uDark * 0.4);
    }
  }
  // Dunst
  float fog = 1.0 - exp(-dist * uFogD - pow(dist / 150000.0, 3.0));
  c = mix(c, mix(uFogC, uHor, smoothstep(30000.0, 110000.0, dist)), clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`,
});
const terrain = new T.Mesh(terrGeo, terrMat); terrain.frustumCulled = false; terrain.receiveShadow = false; world.add(terrain);
// weite Ebene bis zum Horizont, gleicher Shader, vier Streifen um das Gelände
{ const B = 260000, P = [], N = [], I = []; for (const [x0, x1, z0, z1] of [[-B, B, -B, TZ0], [-B, B, TZ1, B], [-B, TX0, TZ0, TZ1], [TX1, B, TZ0, TZ1]]) { const k = P.length / 3; P.push(x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z1); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); I.push(k, k + 2, k + 1, k, k + 3, k + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); const m = new T.Mesh(g, terrMat); m.frustumCulled = false; world.add(m); }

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
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.58)) : mix(uHor, uBot, smoothstep(0.1, 0.5, -h));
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
const RM = { sh: flat(0x6d6f70, 2, { map: TXR.conc }), rwy: flat(0xffffff, 3, { map: TXR.asph }), twy: flat(0xd8d8d8, 3, { map: TXR.asph }), apron: flat(0x5f5e5a, 3, { map: TXR.conc }), rub: flat(0xffffff, 4, { map: TXR.rub, transparent: true, depthWrite: false }),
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

const themeHooks0 = [], VSH = {}, NEARBY = [];   // NEARBY: Bäume und Häuser, aus grosser Höhe weggelassen
/* ---------- Bäume, Dörfer, Strassen ---------- */
{
  const VIL = VILL;
  const nH = VIL.reduce((a, v) => a + v[2], 0), LANES = [], SPOT = [];
  // Häuser stehen an einer Hauptgasse und Quergassen, Giebel zur Strasse; Kirche und Kamerastandort bleiben frei
  for (const [vx, vz, n] of VIL) {
    const a0 = (hash2(vx, vz) - 0.5) * 0.7, R = 95 + n * 3.6, at = (u, v) => [vx + Math.cos(a0) * u - Math.sin(a0) * v, vz + Math.sin(a0) * u + Math.cos(a0) * v], G = [[[-R, 0], [R, 0]]], cam = camAt({ x: vx, z: vz, big: n }), cam2 = [2 * vx - cam[0], cam[1]];
    for (let c = -1; c <= 1; c++) { const u = c * R * 0.55; G.push([[u, -R * 0.75], [u + 18, R * 0.95]]); } if (n > 55) G.push([[-R, R * 0.55], [R, R * 0.5]], [[-R, -R * 0.5], [R, -R * 0.55]]);
    const pos = [];
    for (const [A, B] of G) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l; const P = []; for (let s = 0; s <= l; s += 20) P.push(at(A[0] + ux * s, A[1] + uz * s)); LANES.push(P);
      for (let s = 14; s < l - 8; s += 27) for (const sd of [1, -1]) pos.push([A[0] + ux * s - uz * 17 * sd, A[1] + uz * s + ux * 17 * sd, Math.atan2(-uz, ux) - a0 + (sd > 0 ? Math.PI : 0)]); }
    pos.forEach(p => { p.k = Math.hypot(p[0], p[1]) * (0.7 + 0.6 * rnd()); }); pos.sort((a, b) => a.k - b.k);
    const used = []; let c = 0;
    for (const p of pos) { if (c >= n) break; const [x, z] = at(p[0], p[1]); if (used.some(q => Math.hypot(q[0] - x, q[1] - z) < 21) || Math.hypot(x - vx - 28, z - vz + 26) < 34 || Math.hypot(x - cam[0], z - cam[1]) < 38 || Math.hypot(x - cam2[0], z - cam2[1]) < 38) continue;
      if (G.some(([A, B]) => { const dx = B[0] - A[0], dz = B[1] - A[1], u = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(p[0] - A[0] - dx * u, p[1] - A[1] - dz * u) < 13; })) continue;
      used.push([x, z]); SPOT.push([x, z, p[2], n]); c++; } }
  const SPOT0 = (x, z) => SPOT.some(q => Math.hypot(q[0] - x, q[1] - z) < 11) || LANES.some(P => P.some(q => Math.hypot(q[0] - x, q[1] - z) < 11));
  const N = matchMedia('(pointer: coarse)').matches ? 5000 : 8000, trunk = new T.CylinderGeometry(0.18, 0.25, 2.4, 5); trunk.translate(0, 1.2, 0);
  // Kronen mit Hell-Dunkel von innen nach aussen: Tanne aus drei Stockwerken, Laubbaum mit unregelmässiger Krone
  const shade = (g, y0, y1, a, b) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = clamp((p.getY(i) - y0) / (y1 - y0), 0, 1), v = lerp(a, b, u); c.set([v, v, v * 0.96], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const merge = L => { const o = new T.BufferGeometry(); for (const n of ['position', 'normal', 'color']) { const A = L.map(g => (g.index ? g.toNonIndexed() : g).attributes[n].array), F = new Float32Array(A.reduce((s, a) => s + a.length, 0)); let k = 0; for (const a of A) { F.set(a, k); k += a.length; } o.setAttribute(n, new T.BufferAttribute(F, 3)); } return o; };
  const crown = merge([[2.7, 4.6, 3.6], [2.1, 4.2, 6.2], [1.4, 3.8, 8.8]].map(([r, h, y]) => { const g = new T.ConeGeometry(r, h, 7, 1, true); g.translate(0, y, 0); return shade(g, y - h / 2, y + h / 2, 0.45, 1.12); }));
  const crown2 = (() => { const g = new T.IcosahedronGeometry(3.2, N < 6000 ? 1 : 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 0.74 + 0.5 * vnoise(x * 0.62 + z * 0.45 + 9, y * 0.72 + z * 0.55 + 4); p.setXYZ(i, x * f, y * f * 1.1 + 5.6, z * f); }
    const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) - 5.2, z = p.getZ(i), l = Math.hypot(x, y, z); n.setXYZ(i, x / l, y / l, z / l); } return shade(g, 2.4, 8.6, 0.42, 1.15); })();
  const mC = mS(0x35552a, { roughness: 0.95, vertexColors: true, side: T.DoubleSide }), mC2 = mS(0x4c6d2e, { roughness: 0.95, vertexColors: true }), mT = mS(0x4d3b2a);
  WINTER.mats.push([mC, 0.7], [mC2, 0.8]);
  const I1 = new T.InstancedMesh(crown, mC, N), I2 = new T.InstancedMesh(crown2, mC2, N), IT = new T.InstancedMesh(trunk, mT, N * 2);
  const M = new T.Matrix4(), Q = new T.Quaternion(), Sc = new T.Vector3(), Ps = new T.Vector3(), col = new T.Color();
  let n1 = 0, n2 = 0, nt = 0;
  const NV = Object.values(NA.VIL);
  for (let tries = 0; tries < N * 30 && (n1 < N || n2 < N); tries++) {
    // Bäume in der Nähe des Flugplatzes dichter, weit weg keine
    let x = rnd() < 0.72 ? -4000 + rnd() * 14000 : -34000 + rnd() * 56000, z = (rnd() < 0.5 ? -1 : 1) * Math.pow(rnd(), 1.7) * 4200;
    if (tries < 1500) { const v = NV[tries % NV.length], a = rnd() * TAU, r = 60 + Math.sqrt(rnd()) * (120 + v.big * 5); x = v.x + Math.cos(a) * r; z = v.z + Math.sin(a) * r; if (Math.hypot(x - camAt(v)[0], z - camAt(v)[1]) < 45 || Math.hypot(x - 2 * v.x + camAt(v)[0], z - camAt(v)[1]) < 45 || SPOT0(x, z)) continue; }   // Bäume im Dorf, Standort der Kamera frei
    else if (forestAt(x, z) < 0.55 + rnd() * 0.3) continue;
    const y = hAtGround(x, z), s = 0.75 + rnd() * 0.7;
    Q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU); Sc.set(s, s * (0.85 + rnd() * 0.4), s); Ps.set(x, y - 0.3, z); M.compose(Ps, Q, Sc);
    const conifer = rnd() < 0.55;
    if (conifer && n1 < N) { I1.setMatrixAt(n1, M); col.setHSL(0.27 + rnd() * 0.05, 0.42, 0.33 + rnd() * 0.12).convertSRGBToLinear(); I1.setColorAt(n1++, col); }
    else if (!conifer && n2 < N) { I2.setMatrixAt(n2, M); col.setHSL(0.22 + rnd() * 0.07, 0.45, 0.36 + rnd() * 0.13).convertSRGBToLinear(); I2.setColorAt(n2++, col); }
    else continue;
    if (nt < N * 2) IT.setMatrixAt(nt++, M);
  }
  I1.count = n1; I2.count = n2; IT.count = nt;
  for (const I of [I1, I2, IT]) { NEARBY.push(I); I.castShadow = false; I.frustumCulled = false; world.add(I); }
  // Dörfer: Häuser mit Satteldach, nachts Fenster hell
  const hb = new T.BoxGeometry(1, 1, 1); hb.translate(0, 0.5, 0);
  // Satteldach: First längs x, Grundfläche 1 × 1, Unterkante auf der Wand (y = 1), Höhe 1
  const rf = (() => { const h = 0.5, P = [], t = (a, b, c) => P.push(...a, ...b, ...c), A = [-h, 1, h], B = [h, 1, h], Cc = [h, 1, -h], Dd = [-h, 1, -h], E = [-h, 2, 0], F = [h, 2, 0];
    t(A, B, F); t(A, F, E); t(Cc, Dd, E); t(Cc, E, F); t(B, Cc, F); t(Dd, A, E); t(A, Cc, B); t(A, Dd, Cc); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; })();
  const houseT = cnvT(256, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const X = 20 + i * 60, Y = 16 + r * 58; if (r && i === 2) { x.fillStyle = '#6b4a34'; x.fillRect(X, Y, 28, 54); continue; } x.fillStyle = '#5c7a4e'; x.fillRect(X - 9, Y, 8, 34); x.fillRect(X + 27, Y, 8, 34); x.fillStyle = '#2c3a4a'; x.fillRect(X, Y, 26, 34); x.fillStyle = '#e9edf2'; x.fillRect(X + 12, Y, 2, 34); x.fillRect(X, Y + 15, 26, 2); } });
  const winT = cnvT(256, 128, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (const [r, i] of [[0, 1], [0, 3], [1, 0], [1, 3]]) { x.fillStyle = r ? '#ffcf86' : '#ffb765'; x.fillRect(20 + i * 60, 16 + r * 58, 12, 34); x.fillRect(34 + i * 60, 16 + r * 58, 12, 34); } });
  const IH = new T.InstancedMesh(hb, mS(0xffffff, { map: houseT, emissive: 0x000000, emissiveMap: winT }), nH), IR = new T.InstancedMesh(rf, mS(0xffffff, { roughness: 0.8 }), nH);
  WINTER.mats.push([IR.material, 0.9]);
  const IC = new T.InstancedMesh(hb, mS(0x6a4436), nH), IG = new T.InstancedMesh(hb, mS(0x14260c, { roughness: 1, envMapIntensity: 0.2 }), nH * 3); themeHooks0.push(d => { IH.material.emissive.set(d ? 0xffffff : 0x000000); IH.material.emissiveIntensity = 1.6; });
  const WL = []; let nh = 0, ng = 0;
  for (const [x, z, a] of SPOT) {
    const y = hAtGround(x, z), w = 10 + rnd() * 6, d = 8.5 + rnd() * 3.5, h = 5.4 + rnd() * 1.8;
    Q.setFromAxisAngle(V(0, 1, 0), a + (rnd() - 0.5) * 0.08); Sc.set(w, h, d); Ps.set(x, y, z); M.compose(Ps, Q, Sc);
    IH.setMatrixAt(nh, M); col.setHSL(0.09 + rnd() * 0.05, 0.12 + rnd() * 0.3, 0.72 + rnd() * 0.16).convertSRGBToLinear(); IH.setColorAt(nh, col);
    Sc.set(w * 1.1, d * 0.42, d * 1.16); Ps.y = y + h - d * 0.42; M.compose(Ps, Q, Sc); Ps.y = y; IR.setMatrixAt(nh, M); if (rnd() < 0.8) col.setHSL(0.025 + rnd() * 0.03, 0.42, 0.34 + rnd() * 0.1).convertSRGBToLinear(); else col.setHSL(0.6, 0.06, 0.3 + rnd() * 0.08).convertSRGBToLinear(); IR.setColorAt(nh, col);
    Sc.set(0.9, 3.4, 0.9); Ps.set(x + Math.cos(a) * w * 0.24, y + h + 0.4, z - Math.sin(a) * w * 0.24); M.compose(Ps, Q, Sc); IC.setMatrixAt(nh, M);
    // Hecke um den Garten: hinten und auf beiden Seiten (z zeigt vom Haus zur Strasse)
    const ca = Math.cos(a), sa = Math.sin(a); for (const [u, v, L, W] of [[0, -14, 23, 1], [-11.5, -4, 1, 20], [11.5, -4, 1, 20]]) { if (rnd() < 0.22) continue; Ps.set(x + ca * u + sa * v, y - 0.1, z - sa * u + ca * v); if (LANES.some(P => P.some(q => Math.hypot(q[0] - Ps.x, q[1] - Ps.z) < 13))) continue; Sc.set(L, 1.1 + rnd() * 0.5, W); Q.setFromAxisAngle(V(0, 1, 0), a); M.compose(Ps, Q, Sc); IG.setMatrixAt(ng++, M); }
    if (rnd() < 0.35) WL.push([x + (rnd() - 0.5) * 6, y + 2.5, z + (rnd() - 0.5) * 6, 0xffc070]);
    nh++;
  }
  IH.count = IR.count = IC.count = nh; NEARBY.push(IC, IG, IH, IR); IC.castShadow = true; IC.frustumCulled = false; world.add(IC); IG.count = ng; IG.castShadow = IG.receiveShadow = true; IG.frustumCulled = false; world.add(IG);
  // Kirchen mit spitzem Turm in den Dörfern mit Messstelle
  const cw = mS(0xb9b2a4), cr = mS(0x5a3a30, { roughness: 0.8 });
  for (const k in NA.VIL) { const v = NA.VIL[k], x = v.x + 34, z = v.z - 26, y = hAtGround(x, z), c = new T.Group(); c.position.set(x, y, z); world.add(c);
    box(c, 22, 9, 10, cw, 0, 0, 0); const r = new T.Mesh(rf, cr); r.scale.set(23, 7, 12); r.position.y = 2; r.castShadow = true; c.add(r);
    box(c, 6, 20, 6, cw, -13, 0, 0); const sp = new T.Mesh(new T.ConeGeometry(4.6, 14, 4), cr); sp.rotation.y = Math.PI / 4; sp.position.set(-13, 27, 0); sp.castShadow = true; c.add(sp); }
  for (const I of [IH, IR]) { I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; world.add(I); }
  const vilL = pts(WL, glowMat(4, 1.5, 8)); vilL.userData.night = true; world.add(vilL);
  // Schatten im Dorf (Ansicht «From the village»): durchsichtiges Bodenstück, das nur Schatten zeigt
  for (const k in NA.VIL) { const v = NA.VIL[k], g = new T.PlaneGeometry(900, 900, 24, 24); g.rotateX(-Math.PI / 2); const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) + v.x, hAtGround(q.getX(i) + v.x, q.getZ(i) + v.z) + 0.25, q.getZ(i) + v.z);
    const m = new T.Mesh(g, new T.ShadowMaterial({ opacity: 0.42, color: 0x0a1420, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 })); m.receiveShadow = true; m.visible = false; m.frustumCulled = false; world.add(m); VSH[k] = m; }
  // Strassen zwischen den Dörfern und zum Flugplatz
  const roadM = new T.MeshStandardMaterial({ color: 0x191a1b, roughness: 1, envMapIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  for (const [pts2, hw] of [...ROADS.map(p => [p, 3.5]), ...LANES.map(p => [p, 2.6])]) {
    const P2 = [], I = [];
    pts2.forEach((p, i) => { const a = pts2[Math.max(0, i - 1)], b = pts2[Math.min(pts2.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * hw, nz = dx / l * hw;
      for (const sd of [1, -1]) { const x = p[0] + nx * sd, z = p[1] + nz * sd; P2.push(x, hAtGround(x, z) + 0.4, z); } if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const m = new T.Mesh(geo, roadM); m.receiveShadow = true; world.add(m);
  }
}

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
const PANELS = ['#hud', '#timebar', '#camSeg', '#call', '#scale', '.ar-fk'].map(s => $(s)).filter(Boolean);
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
  light: { top: '#2465bd', hor: '#cfdfec', bot: '#c6d2dc', sunC: '#fff3d6', glow: '#140c04', fog: '#b4cbe2', fogD: 0.0000085, hemi: 0.95, sun: 2.2, light: 0.55, exp: 1.0, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' },
  dark: { top: '#050b1c', hor: '#3a3b58', bot: '#171b2c', sunC: '#ffb27a', glow: '#8a4220', fog: '#2a2f48', fogD: 0.000012, hemi: 0.32, sun: 0.55, light: 1.7, exp: 1.0, ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a' },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const themeHooks = [...themeHooks0];
let envRT = null;
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  terrU.uHor.value.set(TH.hor); terrU.uTop.value.set(TH.top); skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? 1 : 0;
  hemiL.intensity = TH.hemi; sunL.intensity = TH.sun; sunL.color.set(d ? 0xffb68a : 0xfff2dd); hemiL.color.set(d ? 0x7f8ab8 : 0xdfeaff); hemiL.groundColor.set(d ? 0x1c2030 : 0x5d6a48);
  LIGHTK.value = TH.light; scene.traverse(o => { if (o.userData && o.userData.night) o.visible = d; });
  // Spiegelungen aus demselben Himmel
  const es = new T.Scene(), g = new T.SphereGeometry(100, 32, 16), c = new Float32Array(g.attributes.position.count * 3), k = new T.Color();
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 100; k.set(TH.hor).lerp(new T.Color(y > 0 ? TH.top : TH.bot), Math.pow(Math.abs(y), 0.6)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  if (!d) { const s = new T.Mesh(new T.SphereGeometry(6, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(6, 5.6, 5) })); s.position.copy(SUN).multiplyScalar(80); es.add(s); }
  const pm = new T.PMREMGenerator(renderer); if (envRT) envRT.dispose(); envRT = pm.fromScene(es, 0.02); scene.environment = envRT.texture; pm.dispose();
  themeHooks.forEach(f => f(d));
  dirty = true;
}
