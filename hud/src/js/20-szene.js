// Bühne (aus nebel/, dazu Infrarot- und Synthetic-Vision-Darstellung über uMode): Renderer, Kamera, Licht, Himmel, Dunst- und Nebelschicht, Gelände mit Luftbild und Wolkenschatten, Rauschtextur
// für die Wolken (dieselben Zahlen in JS und im Shader), Beschriftungen im Bild.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
const LOWGPU = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(LOWGPU ? 1.5 : 2, devicePixelRatio || 1));
renderer.autoClear = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(40, 1, 0.003, 400);
camera.position.set(-8, 4, 10); camera.rotation.order = 'YXZ';
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(0, 0.6, 0);
controls.maxDistance = 120; controls.minDistance = 0.02; controls.maxPolarAngle = Math.PI * 0.497; controls.zoomSpeed = 1.1;
const hemiL = new T.HemisphereLight(0xffffff, 0x7d8470, 0.8); scene.add(hemiL);
const sunL = new T.DirectionalLight(0xffffff, 0.9); scene.add(sunL);

/* ---------- Gemeinsame Werte: Sonne, Licht, Dunst und Wolkenschichten ---------- */
const MAXL = 4;
const U = {
  uSun: { value: V(0.3, 0.5, 0.4).normalize() }, uSunC: { value: new T.Color(1, 1, 1) }, uAmb: { value: new T.Color(0.6, 0.65, 0.72) },
  uSkyTop: { value: new T.Color() }, uSkyHor: { value: new T.Color() }, uNight: { value: 0 }, uFlash: { value: 0 },
  uFogC: { value: new T.Color() }, uObsTop: { value: 0.9 }, uObsBot: { value: -5 }, uObsS: { value: 0.1 }, uLowS: { value: 0.05 }, uClrS: { value: 0.05 }, uGround: { value: ELEV },
  uL: { value: Array.from({ length: MAXL }, () => new T.Vector4(5, 5.1, 2, 0)) },   // Basis, Obergrenze (km über Meer), Schwelle, Art
  uL2: { value: Array.from({ length: MAXL }, () => new T.Vector4(0.05, 0, 0, 0)) }, // Massstab (1/km), Versatz x, z, Deckkraft
  uMode: { value: 0 }, uAcH: { value: 1 }, uHaz: { value: 0 }, uNL: { value: 0 }, uT: { value: 0 }, tN: { value: null },
};
const share = (o, ...k) => { for (const n of k) o[n] = U[n]; return o; };
const ALL_U = Object.keys(U);

// Optische Dicke: drei Schichten übereinander. Unter uObsBot (Dunst unter dem gehobenen Nebel) uLowS je km, im Band
// uObsBot … uObsTop (Nebel oder Hochnebel) uObsS je km, darüber uClrS. Sicht V und Auslöschung σ: 5 % Kontrast bei σ · V = 3 (Koschmieder).
const ATMO_GL = `uniform vec3 uSun; uniform vec3 uSunC; uniform vec3 uAmb; uniform vec3 uSkyTop; uniform vec3 uSkyHor; uniform float uNight; uniform float uFlash;
uniform float uMode; uniform float uAcH; uniform float uHaz; uniform vec3 uFogC; uniform float uObsTop; uniform float uObsBot; uniform float uObsS; uniform float uLowS; uniform float uClrS; uniform float uGround;
uniform vec4 uL[${MAXL}]; uniform vec4 uL2[${MAXL}]; uniform int uNL; uniform float uT; uniform sampler2D tN;
// Weglänge eines Strahls (Start o, Richtung d, Länge L) zwischen den Höhen a und b
float slabLen(vec3 o, vec3 d, float L, float a, float b){
  if (abs(d.y) < 1e-5) return (o.y >= a && o.y <= b) ? L : 0.0;
  float t1 = (a - o.y) / d.y, t2 = (b - o.y) / d.y;
  float lo = clamp(min(t1, t2), 0.0, L), hi = clamp(max(t1, t2), 0.0, L);
  return max(hi - lo, 0.0);
}
float tauRay(vec3 o, vec3 d, float L){
  float inB = slabLen(o, d, L, uObsBot, uObsTop), lowL = slabLen(o, d, L, -5.0, uObsBot);
  return inB * uObsS + lowL * uLowS + max(L - inB - lowL, 0.0) * uClrS;
}
float tauAB(vec3 a, vec3 b){ vec3 d = b - a; float L = length(d); if (L < 1e-6) return 0.0; return tauRay(a, d / L, L); }
vec3 fogged(vec3 c, vec3 p){ float f = 1.0 - exp(-tauAB(cameraPosition, p)); return mix(c, uFogC, f); }
// Himmel ohne Wolken in Richtung d
vec3 skyClear(vec3 d){
  float h = d.y;
  if (uMode > 1.5) return mix(vec3(0.36, 0.62, 0.95), vec3(0.06, 0.22, 0.62), clamp(h * 2.2, 0.0, 1.0));
  if (uMode > 0.5) return vec3(0.1);
  vec3 c = mix(uSkyHor, uSkyTop, pow(clamp(h, 0.0, 1.0), 0.5));
  if (h < 0.0) c = uSkyHor * 0.92;
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99986, 0.99993, s) * 1.6 + pow(s, 60.0) * 0.3 + pow(s, 12.0) * 0.12 + pow(s, 4.0) * 0.07) * smoothstep(-0.03, 0.02, h) * (1.0 - uNight);
  return c;
}
// Wolkenschichten: Rauschen aus der Textur (r grob, g fein, b Faserstreifen für Cirrus)
float cloudN(vec2 xz, int i){
  vec4 a = uL2[i]; vec2 q = xz * a.x + a.yz;
  float k = uL[i].w;
  if (k > 1.5) { vec2 r = vec2(q.x * 0.35 + q.y * 0.12, q.y * 1.6 - q.x * 0.2); return texture2D(tN, r).b * 0.8 + texture2D(tN, q * 2.1).g * 0.2; }
  return texture2D(tN, q).r * 0.72 + texture2D(tN, q * 2.73 + vec2(0.37, 0.61)).g * 0.28;
}
// Schatten der Wolken auf dem Boden (0 = volle Sonne)
float cloudShade(vec3 p){
  float sh = 0.0;
  for (int i = 0; i < ${MAXL}; i++) {
    if (i >= uNL) break;
    vec4 l = uL[i]; float mid = l.x + (l.y - l.x) * 0.3;
    vec2 q = p.xz + uSun.xz * ((mid - p.y) / max(uSun.y, 0.08));
    float n = cloudN(q, i), c = smoothstep(l.z, l.z + 0.06, n);
    float op = l.w > 1.5 ? 0.25 : 0.82 + 0.15 * clamp((l.y - l.x) * 0.6, 0.0, 1.0);
    sh = 1.0 - (1.0 - sh) * (1.0 - c * op);
  }
  return sh;
}`;
const LIT_GL = `vec3 lightAt(vec3 p, vec3 n){ float sh = cloudShade(p); return uAmb + uSunC * max(dot(n, uSun), 0.0) * (1.0 - sh) * 0.95; }`;

/* ---------- Rauschtextur (kachelbar, 256 × 256), dieselbe Funktion prüft in JS, ob die Kamera in einer Wolke ist ---------- */
const NT = 256, NOISE = new Uint8Array(NT * NT * 4);
{
  const hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, P, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = k => ((k % P) + P) % P;
    const h = (di, dj) => hash(m(i + di), m(j + dj), s); return lerp(lerp(h(0, 0), h(1, 0), a), lerp(h(0, 1), h(1, 1), a), b); };
  const fbm = (x, y, oct, P0, s) => { let t = 0, am = 0.5, n = 0, f = 1; for (let o = 0; o < oct; o++) { t += am * vn(x * f, y * f, P0 * f, s + o * 17); n += am; am *= 0.5; f *= 2; } return t / n; };
  const f = new Float32Array(NT * NT * 3);
  for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
    const x = i / NT * 8, y = j / NT * 8, k = j * NT + i;
    f[k * 3] = fbm(x, y, 5, 8, 1); f[k * 3 + 1] = fbm(x * 2, y * 2, 4, 16, 7);
    f[k * 3 + 2] = fbm(x, y * 4, 4, 8, 3) * 0.6 + fbm(x * 3, y * 6, 3, 24, 5) * 0.4;
  }
  // auf 0 … 1 strecken (gleichmässiger nutzen)
  for (let c = 0; c < 3; c++) { let lo = 1, hi = 0; for (let k = 0; k < NT * NT; k++) { lo = Math.min(lo, f[k * 3 + c]); hi = Math.max(hi, f[k * 3 + c]); } for (let k = 0; k < NT * NT; k++) NOISE[k * 4 + c] = Math.round((f[k * 3 + c] - lo) / (hi - lo) * 255); }
  for (let k = 0; k < NT * NT; k++) NOISE[k * 4 + 3] = 255;
}
const noiseTex = new T.DataTexture(NOISE, NT, NT, T.RGBAFormat);
noiseTex.wrapS = noiseTex.wrapT = T.RepeatWrapping; noiseTex.magFilter = T.LinearFilter; noiseTex.minFilter = T.LinearMipmapLinearFilter; noiseTex.generateMipmaps = true; noiseTex.needsUpdate = true;
U.tN.value = noiseTex;
// wie texture2D mit Wiederholung und linearer Filterung
function texN(u, v, c) {
  const x = u * NT - 0.5, y = v * NT - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, m = k => ((k % NT) + NT) % NT;
  const g = (di, dj) => NOISE[(m(j + dj) * NT + m(i + di)) * 4 + c] / 255;
  return lerp(lerp(g(0, 0), g(1, 0), a), lerp(g(0, 1), g(1, 1), a), b);
}
function cloudNJs(x, z, L) {
  const qx = x * L.sc + L.ox, qz = z * L.sc + L.oz;
  if (L.kind === 2) { const rx = qx * 0.35 + qz * 0.12, rz = qz * 1.6 - qx * 0.2; return texN(rx, rz, 2) * 0.8 + texN(qx * 2.1, qz * 2.1, 1) * 0.2; }
  return texN(qx, qz, 0) * 0.72 + texN(qx * 2.73 + 0.37, qz * 2.73 + 0.61, 1) * 0.28;
}
// Schwelle für einen Bedeckungsgrad: Verteilung der Rauschwerte einmal auszählen
const QUANT = (() => {
  const out = {};
  for (const kind of [0, 2]) {
    const L = { sc: 1, ox: 0, oz: 0, kind }, a = [];
    for (let j = 0; j < 160; j++) for (let i = 0; i < 160; i++) a.push(cloudNJs(i / 160 * 3.3 + 0.013, j / 160 * 3.1 + 0.07, L));
    a.sort((p, q) => p - q); out[kind] = a;
  }
  return out;
})();
const thrFor = (cov, kind) => { if (cov >= 0.999) return -1; const a = QUANT[kind === 2 ? 2 : 0]; return a[clamp(Math.round((1 - cov) * (a.length - 1)), 0, a.length - 1)]; };

/* ---------- Himmel ---------- */
const skyMat = new T.ShaderMaterial({
  uniforms: share({}, ...ALL_U), side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `${ATMO_GL}
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); vec3 c = skyClear(d);
  if (uMode > 1.5) { gl_FragColor = vec4(c, 1.0); return; }
  if (uMode < 0.5 && uNight > 0.5 && d.y > 0.04) { float st = step(0.9984, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.04, 0.3, d.y) * (1.0 - smoothstep(0.0, 0.3, uObsS * step(uObsBot, cameraPosition.y) * step(cameraPosition.y, uObsTop + 0.02))); }
  // bis 400 km weit, nach unten nur bis zum Boden; klare Luft wie bisher abgeschätzt
  float L = d.y < -0.002 ? min(400.0, (cameraPosition.y - uGround) / -d.y) : 400.0;
  float inB = slabLen(cameraPosition, d, L, uObsBot, uObsTop), lowL = slabLen(cameraPosition, d, L, -5.0, uObsBot);
  float tau = inB * uObsS + lowL * uLowS + uClrS * 60.0 / (abs(d.y) * 6.0 + 1.0);
  c = mix(c, uFogC, 1.0 - exp(-tau));
  c += vec3(0.75, 0.8, 1.0) * uFlash * 0.5;
  gl_FragColor = vec4(c, 1.0);
}`,
});
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), skyMat);
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- Gelände mit Luftbild, Wolkenschatten, Dunst und Lichtern der Stadt in der Nacht ---------- */
const terrPos = new Float32Array(NX * NY * 3), terrNor = new Float32Array(NX * NY * 3);
for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) { terrPos[3 * k] = X0 + i * TSTEP; terrPos[3 * k + 1] = HM[k] * 0.001; terrPos[3 * k + 2] = -(N1 - j * TSTEP); }
for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) {
  const l = i > 0 ? k - 1 : k, r = i < NX - 1 ? k + 1 : k, u = j > 0 ? k - NX : k, d = j < NY - 1 ? k + NX : k;
  const dx = (HM[r] - HM[l]) * 0.001 / ((r - l) * TSTEP), dz = (HM[d] - HM[u]) * 0.001 / ((d - u) / NX * TSTEP);
  const L = Math.hypot(dx, 1, dz); terrNor[3 * k] = -dx / L; terrNor[3 * k + 1] = 1 / L; terrNor[3 * k + 2] = -dz / L;
}
const terrIdx = new Uint32Array((NX - 1) * (NY - 1) * 6);
for (let j = 0, q = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; terrIdx[q++] = a; terrIdx[q++] = c; terrIdx[q++] = b; terrIdx[q++] = b; terrIdx[q++] = c; terrIdx[q++] = d; }
const terrGeo = new T.BufferGeometry();
terrGeo.setAttribute('position', new T.BufferAttribute(terrPos, 3)); terrGeo.setAttribute('normal', new T.BufferAttribute(terrNor, 3)); terrGeo.setIndex(new T.BufferAttribute(terrIdx, 1));
const terrU = share({ tMain: { value: null }, tApt: { value: null }, uMainR: { value: new T.Vector4() }, uAptR: { value: new T.Vector4() }, uReady: { value: 0 }, uBox: { value: new T.Vector4(X0, N0, X1, N1) }, uSnow: { value: 0 }, uWet: { value: 0 } }, ...ALL_U);
{ const m = Z.tex.main, a = Z.tex.apt; terrU.uMainR.value.set(m.x0, m.n0, 1 / (m.x1 - m.x0), 1 / (m.n1 - m.n0)); terrU.uAptR.value.set(a.x0, a.n0, 1 / (a.x1 - a.x0), 1 / (a.n1 - a.n0)); }
const terrMat = new T.ShaderMaterial({
  uniforms: terrU,
  vertexShader: 'varying vec3 vW; varying vec3 vN;\nvoid main(){ vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `${ATMO_GL}
${LIT_GL}
uniform sampler2D tMain; uniform sampler2D tApt; uniform vec4 uMainR; uniform vec4 uAptR; uniform float uReady; uniform vec4 uBox; uniform float uSnow; uniform float uWet;
varying vec3 vW; varying vec3 vN;
float hh(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  float n = -vW.z;
  vec3 col = texture2D(tMain, vec2((vW.x - uMainR.x) * uMainR.z, (n - uMainR.y) * uMainR.w)).rgb;
  vec2 ua = vec2((vW.x - uAptR.x) * uAptR.z, (n - uAptR.y) * uAptR.w);
  float ea = min(min(ua.x, 1.0 - ua.x), min(ua.y, 1.0 - ua.y));
  if (ea > 0.0) col = mix(col, texture2D(tApt, ua).rgb, smoothstep(0.0, 0.12, ea));
  col = mix(vec3(0.5, 0.56, 0.45), col, uReady);
  float lum = dot(col, vec3(0.3, 0.55, 0.15)), sat = max(max(col.r, col.g), col.b) - min(min(col.r, col.g), col.b);
  float water = smoothstep(0.07, 0.15, col.b - col.r) * smoothstep(0.02, 0.07, col.b - col.g);
  // Schnee auf Wiesen und Dächern, nasser Boden etwas dunkler
  col = mix(col, vec3(0.93, 0.95, 0.98) * (0.85 + 0.15 * lum), uSnow * (1.0 - water) * smoothstep(0.05, 0.25, lum + 0.1));
  col *= 1.0 - 0.18 * uWet * (1.0 - water);
  vec3 N = normalize(vN);
  if (uMode > 1.5) {                                      // Synthetic Vision: Höhenfarben, Gitter 500 m, Wasser, Warnfarben
    float h = clamp((vW.y - 0.35) / 1.4, 0.0, 1.0);
    vec3 q = mix(vec3(0.16, 0.4, 0.16), vec3(0.62, 0.56, 0.3), smoothstep(0.02, 0.3, h)); q = mix(q, vec3(0.55, 0.38, 0.24), smoothstep(0.3, 0.7, h)); q = mix(q, vec3(0.85), smoothstep(0.75, 1.0, h));
    q = mix(q, vec3(0.1, 0.25, 0.7), water * uReady);
    q *= 0.45 + 0.75 * clamp(dot(N, normalize(vec3(-0.5, 0.75, -0.35))) * 1.5 - 0.35, 0.0, 1.0);
    if (uHaz > 0.5) { q = mix(q, vec3(0.95, 0.72, 0.05), 0.75 * smoothstep(uAcH - 0.16, uAcH - 0.15, vW.y)); q = mix(q, vec3(0.9, 0.1, 0.08), 0.85 * smoothstep(uAcH - 0.031, uAcH - 0.03, vW.y)); }
    vec2 gq = abs(fract(vW.xz * 2.0 + 0.5) - 0.5) / fwidth(vW.xz * 2.0); float dst = length(cameraPosition - vW);
    q = mix(q, q * 0.55, (1.0 - min(min(gq.x, gq.y), 1.0)) * smoothstep(14.0, 4.0, dst));
    q = mix(q, vec3(0.36, 0.62, 0.95), 1.0 - exp(-dst * 0.018));
    gl_FragColor = vec4(q, 1.0); return;
  }
  if (uMode > 0.5) {                                      // Infrarot: Beton und Dächer warm, Wiese kühler, Wasser am Tag kalt
    float warm = (1.0 - smoothstep(0.03, 0.12, sat)) * smoothstep(0.2, 0.45, lum);
    float q = 0.24 + 0.34 * warm + 0.18 * (lum - 0.35) - 0.1 * water + 0.08 * max(dot(N, uSun), 0.0) * (1.0 - uNight);
    gl_FragColor = vec4(fogged(vec3(q), vW), 1.0); return;
  }
  vec3 c = col * lightAt(vW, N) * 1.08;
  vec3 V = normalize(cameraPosition - vW), R = reflect(-V, vec3(0.0, 1.0, 0.0));
  c = mix(c, mix(c, skyClear(R) * 0.8, 0.06 + 0.5 * pow(1.0 - max(V.y, 0.0), 5.0)), water * uReady);
  // Nacht: Lichter in bebautem Gebiet (grau, wenig Farbe)
  float town = (1.0 - smoothstep(0.03, 0.1, sat)) * smoothstep(0.28, 0.5, lum) * (1.0 - water);
  vec2 g = floor(vW.xz * 90.0); float sp = step(0.86, hh(g)) * town;
  c += uNight * vec3(1.0, 0.72, 0.38) * sp * 1.6 * step(ea, 0.0);
  c += vec3(0.7, 0.75, 1.0) * uFlash * 0.25;
  // Rand des Geländes verschwindet im Dunst
  float dE = min(min(vW.x - uBox.x, uBox.z - vW.x), min(-vW.z - uBox.y, uBox.w + vW.z)), eK = smoothstep(0.0, 8.0, dE);
  c = fogged(c, vW);
  gl_FragColor = vec4(mix(mix(uSkyHor, uFogC, 0.6), c, eK), 1.0);
}`,
});
const terrain = new T.Mesh(terrGeo, terrMat); terrain.frustumCulled = false; scene.add(terrain);
const texLoader = new T.TextureLoader();
let texLeft = 2;
function texDone(t) { t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; if (--texLeft === 0) { terrU.uReady.value = 1; $('#load').classList.add('done'); } dirty = true; }
terrU.tMain.value = texLoader.load('../luftraum/zh-aerial.webp', texDone, undefined, () => fail('The aerial image could not be loaded. Please reload the page.'));
terrU.tApt.value = texLoader.load('../luftraum/zh-airport.webp', texDone, undefined, () => { if (--texLeft === 0) $('#load').classList.add('done'); });

/* ---------- Linien mit fester Breite in Pixeln ---------- */
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const lineMats = [];
function lineMat(w, fog) {
  const m = new T.ShaderMaterial({ uniforms: share({ uPx: { value: PX.k }, uW: { value: w }, uFogK: { value: fog === undefined ? 1 : fog } }, ...ALL_U), vertexShader: LINE_VS, transparent: true, depthWrite: false,
    fragmentShader: `${ATMO_GL}\nuniform float uFogK; varying vec4 vCol; varying float vL; varying vec3 vW; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; float f = 1.0 - exp(-tauAB(cameraPosition, vW) * uFogK); gl_FragColor = vec4(vCol.rgb, vCol.a * (1.0 - f)); }` });
  lineMats.push(m); return m;
}
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * TAU), Math.sin(k / SIDES * TAU)]);
const _t = V(0, 0, 0), _n1 = V(0, 0, 0), _n2 = V(0, 0, 0), _h = V(0, 0, 0), _col = new T.Color();
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length; if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), al = new Float32Array(nv), col = new Float32Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, ii = 0;
  for (const l of lines) {
    const P = l.p, n = P.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += P[i].distanceTo(P[i - 1]); cum.push(tot); }
    _col.set(l.c); const a = l.a === undefined ? 1 : l.a, base = v;
    for (let i = 0; i < n; i++) {
      _t.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); } else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) {
        const o = v * 3, c = RING6[k][0], s = RING6[k][1];
        pos[o] = P[i].x; pos[o + 1] = P[i].y; pos[o + 2] = P[i].z;
        nor[o] = _n1.x * c + _n2.x * s; nor[o + 1] = _n1.y * c + _n2.y * s; nor[o + 2] = _n1.z * c + _n2.z * s;
        al[v] = l.dash ? cum[i] / (tot || 1) * l.dash : -1;
        col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = a; v++;
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) { const a0 = base + i * SIDES + k, a1 = base + i * SIDES + (k + 1) % SIDES; idx[ii++] = a0; idx[ii++] = a0 + SIDES; idx[ii++] = a1; idx[ii++] = a1; idx[ii++] = a0 + SIDES; idx[ii++] = a1 + SIDES; }
  }
  if (geo) geo.dispose(); else geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aN', new T.BufferAttribute(nor, 3)); geo.setAttribute('aL', new T.BufferAttribute(al, 1)); geo.setAttribute('aCol', new T.BufferAttribute(col, 4));
  geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); return geo;
}
function tubes(w, fog) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, fog)); m.frustumCulled = false; return m; }

/* ---------- Beschriftungen im Bild (wenige: Vorschlag B) ---------- */
const LB = [], labelsEl = $('#labels');
function label(txt, small, c, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl tag'; d.style.setProperty('--c', c || '#8c9cab');
  d.innerHTML = txt + (small ? `<br><small>${small}</small>` : ''); labelsEl.appendChild(d);
  const o = { d, get, show: show || (() => true), pr: pr || 5 }; LB.push(o); return o;
}
function setLabel(o, txt, small) { const h = txt + (small ? `<br><small>${small}</small>` : ''); if (o.html !== h) { o.html = h; o.d.innerHTML = h; } }
const v3 = V(0, 0, 0); let labels2d = null;            // zeichnet die Linie vom Schild zum Symbol
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    const p2 = o.scr && o.scr(), of = o.off && o.d.dataset.arF !== 'dot' ? o.off : null; o.lead = null; if (o.scr && !p2) { o.d.style.visibility = 'hidden'; continue; }
    if (p2) { const x = clamp(p2[0] + (of ? of[0] : 0), 60, w - 60), y = p2[1] + (of ? of[1] : 0); v3.set(x / w * 2 - 1, 1 - y / h * 2, 0); if (of) o.lead = [p2[0], p2[1], x, y - 8]; } else v3.copy(o.get()).project(o.cam ? o.cam() : camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS.filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0, dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (dx || dy) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + dy).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else { kept.push(r); }
  }
  if (labels2d) for (const o of LB) { if (o.lead && o.d.style.visibility === 'visible') labels2d(o.lead); }
}
