// Aus notfall/src/js/20-szene.js, mit eigenen Volumen für einen kleinen Brandherd.
// Bühne: Renderer, Kamera, Licht, Himmel, Werkstoffe, Beschriftungen und die Bildkette: Szene in ein Bild mit Tiefe, dann in halber
// Auflösung Rauch, Flammen und Wolken als echte Volumen (Raymarching mit Tiefe), dann zusammensetzen mit ACES und sRGB.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
const GL2 = renderer.capabilities.isWebGL2;
renderer.setPixelRatio(Math.min(TOUCH ? 1.5 : 2, devicePixelRatio || 1));
renderer.outputEncoding = T.LinearEncoding; renderer.toneMapping = T.NoToneMapping;   // Tonwerte macht der letzte Schritt
renderer.localClippingEnabled = true; renderer.info.autoReset = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.05, 40000); camera.position.set(-3, 2, -5);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 60; controls.minDistance = 0.25; controls.zoomSpeed = 1.1;
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Licht ---------- */
const SUN = V(-0.42, 0.62, -0.66).normalize();
const hemiL = new T.HemisphereLight(0xdcebf8, 0x55604c, 0.5); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff1dc, 2.2); scene.add(keyL, keyL.target);
keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0004; keyL.shadow.normalBias = 0.012;
Object.assign(keyL.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
const fireL = new T.PointLight(0xff7a2a, 0, 6, 1.6); scene.add(fireL);

/* ---------- Himmel (auch für die Spiegelung im Meer) ---------- */
const U = { uSun: { value: SUN.clone() }, uNight: { value: 0 }, uT: { value: 0 }, uHaze: { value: 0.35 }, uGrey: { value: 0 }, uStu: { value: 0 } };
const SKY_GLSL = `
uniform vec3 uSun; uniform float uNight; uniform float uHaze; uniform float uGrey;
vec3 skyCol(vec3 d){
  float h = max(d.y, 0.0), s = max(dot(d, uSun), 0.0);
  vec3 top = vec3(0.075, 0.20, 0.47), hor = vec3(0.50, 0.63, 0.77);
  vec3 c = mix(hor, top, pow(h, 0.48));
  c = mix(c, vec3(0.42, 0.47, 0.53) * (0.8 + 0.5 * h), uGrey * 0.85);
  c += vec3(1.0, 0.82, 0.55) * (pow(s, 6.0) * 0.10 + pow(s, 60.0) * 0.25) * (1.0 - 0.7 * uGrey);
  vec3 n = mix(vec3(0.030, 0.042, 0.075), vec3(0.006, 0.010, 0.026), pow(h, 0.5));
  return mix(c, n, uNight);
}`;
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
const sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.ShaderMaterial({
  uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uStu: U.uStu }, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: SKY_GLSL + `varying vec3 vD; uniform float uStu;
float hs(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d); float s = dot(d, uSun);
  c += vec3(9.0, 7.6, 5.6) * smoothstep(0.99988, 0.99995, s) * (1.0 - uNight) * (1.0 - uGrey);
  if (uNight > 0.5 && d.y > 0.05) c += vec3(0.6) * step(0.9984, hs(floor(d * 420.0))) * smoothstep(0.05, 0.3, d.y);
  if (d.y < 0.0) c = mix(c, c * vec3(0.62, 0.70, 0.80), smoothstep(0.0, 0.5, -d.y));
  c = mix(c, mix(mix(vec3(0.27, 0.33, 0.41), vec3(0.12, 0.17, 0.25), smoothstep(-0.15, 0.7, d.y)), mix(vec3(0.030, 0.040, 0.062), vec3(0.010, 0.014, 0.026), smoothstep(-0.15, 0.7, d.y)), uNight), uStu);
  gl_FragColor = vec4(c, 1.0); }` }));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- Umgebung für Spiegelungen ---------- */
let ENVK = null;
function makeEnv() {
  const es = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(40, 48, 24), new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey }, side: T.BackSide,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: SKY_GLSL + 'varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d); if (d.y < 0.0) c = mix(c, vec3(0.16, 0.17, 0.16) * (1.0 - 0.9 * uNight), smoothstep(0.0, 0.12, -d.y)); gl_FragColor = vec4(c, 1.0); }' }));
  es.add(m); const pm = new T.PMREMGenerator(renderer); const rt = pm.fromScene(es, 0.02, 0.1, 100); if (ENVK) ENVK.dispose(); ENVK = rt; scene.environment = rt.texture; pm.dispose();
}
cv.addEventListener('webglcontextrestored', () => makeEnv());

/* ---------- Werkstoffe und Helfer ---------- */
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.55, metalness: 0.05 }, o, o && o.emissive ? { emissive: lin(o.emissive) } : {}));
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (f) f(g, w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return { c, g, t }; }
const FONT = '"Inter", system-ui, sans-serif';
// Geometrien verschmelzen (ohne Index, Position und Normale)
function merge(list) {
  const p = [], n = []; for (let g of list) { if (g.index) g = g.toNonIndexed(); const a = g.attributes; for (let i = 0; i < a.position.array.length; i++) { p.push(a.position.array[i]); n.push(a.normal.array[i]); } }
  const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return r;
}
// Breiter Pfeil auf dem Boden oder dem Wasser (liegt in x/z, zeigt nach +x, Länge 1), mit weissem Rand
function flatArrow(color, w) {
  const g = new T.Group(); w = w || 0.12;
  const sh = (o, L0) => { const s = new T.Shape(); s.moveTo(-o, -w / 2 - o); s.lineTo(1 - w * 1.9, -w / 2 - o); s.lineTo(1 - w * 1.9 - o * 0.6, -w * 1.25 - o * 1.4); s.lineTo(1 + o * 2.2, 0); s.lineTo(1 - w * 1.9 - o * 0.6, w * 1.25 + o * 1.4); s.lineTo(1 - w * 1.9, w / 2 + o); s.lineTo(-o, w / 2 + o); return new T.ShapeGeometry(s); };
  const mk = (c, o, ro) => { const m = new T.Mesh(sh(o), new T.MeshBasicMaterial({ color: lin(c), side: T.DoubleSide, depthTest: false, transparent: true, opacity: 0.95 })); m.rotation.x = Math.PI / 2; m.renderOrder = ro; g.add(m); };
  mk('#ffffff', w * 0.16, 30); mk(color, 0, 31); g.visible = false; return g;
}

/* ---------- Volumen: Rauch im Raum, Brandherd (Rauchsäule, Flammen, Dampf, Löschmittel), Wolken ---------- */
const VU = {
  tD: { value: null }, tN: { value: null }, uIP: { value: new T.Matrix4() }, uCW: { value: new T.Matrix4() }, uCam: { value: V(0, 0, 0) }, uNF: { value: new T.Vector2(0.1, 1000) },
  uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uT: U.uT,
  uRm: { value: 0 }, uRA: { value: V(0, 0, 0) }, uRB: { value: V(0, 0, 0) }, uRk: { value: new T.Vector4(0, 0, 0, 0) },   // Dichte, Reichweite in x, Zimmer rund (1), Decke
  uS: { value: V(0, 0, 0) }, uK: { value: 1 }, uQ: { value: new T.Vector4(0, 0, 0, 0) }, uJ: { value: V(0, 0, 0) }, uTop: { value: 1.6 }, uW: { value: V(1, 0.3, 0) },   // Rauch, Flamme, Dampf; Strahl; Decke; Breite, Höhe
  uAg: { value: new T.Vector4(0, 0, 0, 0) }, uAd: { value: V(0, 0, 0) },                                             // Löschmittel: Düse und Stärke, Vektor zum Ziel
  uCl: { value: new T.Vector4(900, 1500, 0.45, 1) }, uClO: { value: new T.Vector2(0, 0) },
};
const VOL_FS = `precision highp float; precision highp sampler3D;
uniform sampler2D tD; uniform sampler3D tN; uniform mat4 uIP; uniform mat4 uCW; uniform vec3 uCam; uniform vec2 uNF; uniform float uT;
uniform float uRm; uniform vec3 uRA; uniform vec3 uRB; uniform vec4 uRk; uniform vec3 uS; uniform float uK; uniform vec4 uQ; uniform vec3 uJ; uniform float uTop; uniform vec3 uW; uniform vec4 uAg; uniform vec3 uAd;
uniform vec4 uCl; uniform vec2 uClO;
varying vec2 vUv;
${SKY_GLSL}
float n3(vec3 p){ return texture(tN, p).r; }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
bool box(vec3 ro, vec3 rd, vec3 a, vec3 b, out float t0, out float t1){ vec3 u = (a - ro) / rd, v = (b - ro) / rd, mn = min(u, v), mx = max(u, v); t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)); t1 = min(min(mx.x, mx.y), mx.z); return t1 > t0; }
void main(){
  vec4 q = uIP * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 vd = normalize(q.xyz / q.w); vec3 rd = normalize(mat3(uCW) * vd);
  float z = texture2D(tD, vUv).r; float vz = uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); float tS = z >= 0.999999 ? 1e9 : vz / max(-vd.z, 1e-4);
  float j = h12(gl_FragCoord.xy + fract(uT) * 61.0); vec3 col = vec3(0.0); float Tr = 1.0; float t0, t1; float day = mix(1.0, 0.36, uNight);
  // Brandherd: Rauchsäule mit Strahl, Flammen, Dampf, Löschmittel
  float act = uQ.x + uQ.y + uQ.z + uAg.w; vec3 bl = uS - vec3(1.15, 0.25, 1.15) * uK, bh = uS + vec3(1.15 * uK, uTop, 1.15 * uK); float tP0 = 1e9, tP1 = 1e9; bool pl = act > 0.004 && box(uCam, rd, bl, bh, tP0, tP1); if (pl) tP1 = min(tP1, tS);
  // Raum: Rauchschicht unter der Decke, zuerst was vor dem Brandherd liegt
  bool rm = uRm > 0.5 && uRk.x > 0.004 && box(uCam, rd, uRA, uRB, t0, t1); if (rm) { t1 = min(t1, tS); rm = t1 > t0; }
  if (rm) { const int N = 36; float dt = (t1 - t0) / float(N);
    for (int i = 0; i < N; i++) { vec3 p = uCam + rd * (t0 + (float(i) + j) * dt); float cy = p.y - 3.82; if (uRk.z > 0.5 && cy * cy + p.z * p.z > 3.5) continue;
      float a = uRk.x * exp(-abs(p.x - uS.x) / uRk.y), ly = uRk.w - 0.35 - 1.4 * smoothstep(0.0, 0.8, a); vec3 w = p * vec3(0.42, 0.75, 0.55) + vec3(uT * 0.012, -uT * 0.02, uT * 0.006);
      float n = n3(w) * 0.65 + n3(w * 2.7 + 0.31) * 0.35; float d = a * (0.25 + 1.5 * smoothstep(-0.45, 0.45, p.y - ly + (n - 0.5) * 0.8)) * (0.3 + 1.3 * n) * 3.2;
      vec3 c = mix(vec3(0.46, 0.46, 0.47), vec3(0.22, 0.22, 0.225), clamp(a * 0.8, 0.0, 1.0)) * day; float al = 1.0 - exp(-d * dt); col += Tr * al * c; Tr *= 1.0 - al; if (Tr < 0.02) break; } }
  if (pl && tP1 > tP0 && Tr > 0.02) { const int N = ${TOUCH ? 48 : 72}; float dt = (tP1 - tP0) / float(N), ds = dt / uK;
    for (int i = 0; i < N; i++) { vec3 p = uCam + rd * (tP0 + (float(i) + j) * dt), s = (p - uS) / uK; float up = max(s.y, 0.0);
      vec2 cx = uJ.xz * (1.0 - exp(-up * 5.0)) * 0.42; vec2 e = s.xz - cx; e.x = sign(e.x) * max(abs(e.x) - uW.x, 0.0); float r = length(e);
      vec3 w = vec3(s.x, s.y - uT * 0.55, s.z) * 0.9; float n = n3(w) * 0.55 + n3(w * 2.6 + 0.3) * 0.3 + n3(w * 6.1 + 0.7) * 0.15;
      float ce = smoothstep(uTop / uK - 0.42, uTop / uK - 0.05, s.y);                 // breitet sich unter der Decke aus
      float R = 0.055 + 0.30 * up * (1.0 - 0.35 * up) + 0.85 * ce; float sm = uQ.x * smoothstep(1.0, 0.15, r / R + (n - 0.5) * 1.9) * step(-0.02, s.y) * 14.0 / (1.0 + 4.0 * up);
      float st = uQ.z * smoothstep(1.0, 0.1, r / (0.13 + 0.34 * up) + (n - 0.5) * 1.8) * step(-0.05, s.y) * smoothstep(1.0, 0.35, up) * 9.0;
      float ag = 0.0; if (uAg.w > 0.01) { vec3 g = p - uAg.xyz; float L = length(uAd), h = clamp(dot(g, uAd) / (L * L), 0.0, 1.25), gr = length(g - uAd * h); vec3 wa = p * 1.6 - uAd / L * uT * 1.7; ag = uAg.w * smoothstep(1.0, 0.2, gr / (0.03 + 0.24 * h * uK) + (n3(wa) - 0.5) * 1.5) * step(0.001, h) * (9.0 / (0.6 + 3.0 * h)); }
      // Flammen: Zungen, die mit der Höhe schmaler werden
      float H = uW.y * (0.55 + 0.6 * uQ.y); vec3 f = vec3(s.xz * 3.2, s.y * 1.7 - uT * 1.5).xzy; float fn = n3(f) * 0.6 + n3(f * 2.3 + 0.17) * 0.4; float u = up / H;
      float fr = r / (0.075 + 0.05 * uQ.y) / max(1.15 - u, 0.06); float fl = uQ.y > 0.01 ? smoothstep(1.0, 0.25, fr * 0.62 + (fn - 0.42) * 2.1 * (0.3 + u) + u * 0.55) * step(-0.015, s.y) * min(1.0, uQ.y * 2.0) : 0.0;
      float d = sm + st + ag; float hot = exp(-dot(s, s) * 9.0) * uQ.y;
      vec3 cs = mix(vec3(0.30, 0.30, 0.31), vec3(0.62, 0.62, 0.63), smoothstep(0.0, 1.0, n + up * 0.35 - uQ.y * 0.4)) * day + vec3(1.0, 0.42, 0.1) * hot * 0.8;
      vec3 c = (cs * sm + vec3(0.90, 0.94, 0.98) * day * (st + ag)) / max(d, 1e-4); float al = 1.0 - exp(-d * ds);
      vec3 fc = mix(vec3(1.5, 0.28, 0.03), vec3(3.4, 1.75, 0.5), smoothstep(0.35, 1.0, fl * (1.15 - 0.6 * u)));
      col += Tr * al * c + Tr * fc * fl * ds * 13.0; Tr *= 1.0 - al; Tr *= 1.0 - clamp(fl * ds * 3.0, 0.0, 0.6); if (Tr < 0.02) break; } }
  // Wolken: Schicht zwischen uCl.x und uCl.y
  float ry = abs(rd.y) < 1e-4 ? 1e-4 : rd.y; float a0 = (uCl.x - uCam.y) / ry, a1 = (uCl.y - uCam.y) / ry; t0 = max(min(a0, a1), 0.0); t1 = min(max(a0, a1), 36000.0);
  if (uCl.w > 0.01 && Tr > 0.03 && t1 > t0 && t0 < tS) {
    t1 = min(min(t1, tS), t0 + 9000.0); const int N = ${TOUCH ? 30 : 44}; float dt = (t1 - t0) / float(N); float th = uCl.y - uCl.x; vec3 cc = vec3(0.0); float ct = 1.0, tm = 0.0;
    for (int i = 0; i < N; i++) {
      float t = t0 + (float(i) + j) * dt; vec3 p = uCam + rd * t; float h = (p.y - uCl.x) / th; if (h < 0.0 || h > 1.0) continue;
      vec2 o = p.xz + uClO; float cv = n3(vec3(o * 0.000105, 0.21)) * 0.65 + n3(vec3(o * 0.00031, 0.63)) * 0.35;
      float base = smoothstep(1.0 - uCl.z, 1.0 - uCl.z + 0.22, cv) * smoothstep(0.0, 0.10, h) * (1.0 - smoothstep(0.35 + 0.6 * cv, 1.0, h)); if (base < 0.02) continue;
      vec3 w = vec3(o.x, p.y, o.y) * 0.00125; float n = n3(w) * 0.55 + n3(w * 3.1 + 0.2) * 0.3 + n3(w * 8.3 + 0.6) * 0.15;
      float d = clamp((base - (1.0 - n) * 0.95) * 2.4, 0.0, 1.0); if (d < 0.004) continue;
      vec3 l = w + uSun * 0.10; float sd = clamp(base - (1.0 - n3(l)) * 0.95, 0.0, 1.0);
      float li = exp(-sd * 2.6) * (0.45 + 0.55 * h); vec3 c = mix(vec3(0.36, 0.41, 0.50), vec3(1.05, 1.0, 0.94), li); c = mix(c, c * 0.62, uGrey); c *= mix(1.0, 0.045, uNight);
      float a = 1.0 - exp(-d * dt * 0.012); cc += ct * a * c; tm += ct * a * t; ct *= 1.0 - a; if (ct < 0.02) break;
    }
    float op = 1.0 - ct; if (op > 0.002) { float fg = 1.0 - exp(-max(tm / op - 2500.0, 0.0) / 11000.0); cc = mix(cc, skyCol(normalize(vec3(rd.x, max(rd.y, 0.015), rd.z))) * op, fg); float fa = 1.0 - smoothstep(20000.0, 34000.0, t0); col += Tr * cc * uCl.w * fa; Tr *= 1.0 - op * uCl.w * fa; }
  }
  gl_FragColor = vec4(col, 1.0 - Tr);
}`;
const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
let PIPE = null;
if (GL2) {
  const w0 = makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1]], { res: 8 });
  if (w0) {
    VU.tN.value = makeVolumenWolke.noise; w0.mesh.geometry.dispose();
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new T.PlaneGeometry(2, 2);
    const volM = new T.ShaderMaterial({ uniforms: VU, vertexShader: QUAD_VS, fragmentShader: VOL_FS, depthTest: false, depthWrite: false });
    const CU = { tC: { value: null }, tV: { value: null }, uPx: { value: new T.Vector2() }, uUnder: { value: 0 }, uExp: { value: 1.0 } };
    const cmpM = new T.ShaderMaterial({ uniforms: CU, vertexShader: QUAD_VS, depthTest: false, depthWrite: false, fragmentShader: `uniform sampler2D tC; uniform sampler2D tV; uniform vec2 uPx; uniform float uExp; varying vec2 vUv;
vec3 rrt(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537, b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){ const mat3 A = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); return clamp(B * rrt(A * (c * uExp / 0.6)), 0.0, 1.0); }
void main(){ vec3 c = texture2D(tC, vUv).rgb;
  vec4 v = texture2D(tV, vUv) * 0.36; v += (texture2D(tV, vUv + vec2(uPx.x, 0.0)) + texture2D(tV, vUv - vec2(uPx.x, 0.0)) + texture2D(tV, vUv + vec2(0.0, uPx.y)) + texture2D(tV, vUv - vec2(0.0, uPx.y))) * 0.16;
  c = aces(c * (1.0 - v.a) + v.rgb);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); gl_FragColor = vec4(c, 1.0); }` });
    const q = new T.Mesh(geo, volM); q.frustumCulled = false; const qs = new T.Scene(); qs.add(q);
    PIPE = { rt: null, rv: null, size(w, h) {
      if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); this.rv.dispose(); }
      const pr = renderer.getPixelRatio(), W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr));
      const dt = new T.DepthTexture(W, H, T.UnsignedIntType);
      this.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthTexture: dt, samples: 4 });
      const k = pr > 1.2 ? 2.5 : 2; this.rv = new T.WebGLRenderTarget(Math.round(W / k), Math.round(H / k), { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
      VU.tD.value = dt; CU.tC.value = this.rt.texture; CU.tV.value = this.rv.texture; CU.uPx.value.set(k * 0.6 / W, k * 0.6 / H);
    }, render() {
      renderer.info.reset();
      renderer.setRenderTarget(this.rt); renderer.render(scene, camera);
      VU.uIP.value.copy(camera.projectionMatrixInverse); VU.uCW.value.copy(camera.matrixWorld); VU.uCam.value.copy(camera.position); VU.uNF.value.set(camera.near, camera.far);
      q.material = volM; renderer.setRenderTarget(this.rv); renderer.render(qs, cam);
      q.material = cmpM; renderer.setRenderTarget(null); renderer.render(qs, cam);
    }, CU };
  }
}
if (!PIPE) { renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; }
const drawScene = () => PIPE ? PIPE.render() : renderer.render(scene, camera);

/* ---------- Beschriftungen im Bild ---------- */
const LBS = [], labelsEl = $('#labels');
function label(txt, small, c, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl tag'; d.style.setProperty('--c', c || '#8c9cab');
  const o = { d, get, show: show || (() => true), pr: pr || 5 }; labelsEl.appendChild(d); LBS.push(o); setLabel(o, txt, small); return o;
}
function setLabel(o, txt, small, c) { const h = txt + (small ? `<br><small>${small}</small>` : ''); if (o.html !== h) { o.html = h; o.d.innerHTML = h; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = new T.Vector3(), PANELS = ['#hud', '#timebar', '#camSeg', '#call', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LBS) {
    let ok = S.labels && o.show(); if (ok) { v3.copy(o.get()).project(camera); ok = v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02; }
    o.on = ok; o.d.style.visibility = ok ? 'visible' : 'hidden'; if (!ok) continue;
    o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.filter(e => !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LBS.filter(o => o.on).sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
