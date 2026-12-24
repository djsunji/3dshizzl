// Bühne: Renderer, Kamera, Licht, Himmel, Werkstoffe, Beschriftungen und die Bildkette: Szene in ein Bild mit Tiefe, dann in halber
// Auflösung die Wolken als echte Volumen (Raymarching mit Tiefe, keine Kugeln), zusammensetzen mit ACES und sRGB, darüber die
// Zeichnungen. Grundlage: waterspouts/src/js/20-szene.js.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
const GL2 = renderer.capabilities.isWebGL2;
renderer.setPixelRatio(Math.min(TOUCH ? 1.5 : 2, devicePixelRatio || 1));
renderer.outputEncoding = T.LinearEncoding; renderer.toneMapping = T.NoToneMapping;   // Tonwerte macht der letzte Schritt
renderer.localClippingEnabled = true; renderer.info.autoReset = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.1, 4e6); camera.position.set(-3000, 40, 600);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 200000; controls.minDistance = 0.4; controls.zoomSpeed = 1.1;
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Licht ---------- */
const SUN = V(-0.80, 0.44, 0.42).normalize();                       // Nachmittag, Sonne im Westen
const hemiL = new T.HemisphereLight(0xe6e8ea, 0x8a6a45, 0.55); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff1dc, 2.2); scene.add(keyL, keyL.target);
keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0005; keyL.shadow.normalBias = 0.05;
Object.assign(keyL.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 260 }); keyL.shadow.camera.updateProjectionMatrix();

/* ---------- Himmel ---------- */
const U = { uSun: { value: SUN.clone() }, uNight: { value: 0 }, uT: { value: 0 }, uHaze: { value: 0.35 }, uGrey: { value: 0 }, uAlt: { value: 0 }, uSpace: { value: 0 }, uDawn: { value: 0 } };
const SKY_GLSL = `
uniform vec3 uSun; uniform float uNight; uniform float uHaze; uniform float uGrey; uniform float uAlt; uniform float uSpace; uniform float uDawn;
// uAlt: Augenhöhe in km. Mit der Höhe wird der Himmel dunkel, am Horizont bleibt ein heller Saum
vec3 skyCol(vec3 d){
  if (uSpace > 0.5) return vec3(0.004, 0.006, 0.012);
  float dip = 0.0177 * sqrt(max(uAlt, 0.0)), h = max(d.y + dip, 0.0), s = max(dot(d, uSun), 0.0), thin = 1.0 - exp(-uAlt / 11.0);
  vec3 top = mix(vec3(0.045, 0.165, 0.46), vec3(0.003, 0.007, 0.030), thin), hor = mix(vec3(0.60, 0.69, 0.76), vec3(0.42, 0.62, 0.86), thin);
  vec3 c = mix(hor, top, pow(h, mix(0.48, 0.30, thin)));
  c = mix(c, vec3(0.42, 0.47, 0.53) * (0.8 + 0.5 * h), uGrey * 0.85);
  c += vec3(1.0, 0.82, 0.55) * (pow(s, 6.0) * 0.10 * (1.0 - thin) + pow(s, 60.0) * 0.25) * (1.0 - 0.7 * uGrey);
  c = mix(c, mix(vec3(0.98, 0.62, 0.36), vec3(0.13, 0.25, 0.50), pow(h, 0.36)) * (0.62 + 0.55 * pow(s, 3.0)), uDawn * 0.58);
  vec3 n = mix(vec3(0.030, 0.042, 0.075), vec3(0.006, 0.010, 0.026), pow(h, 0.5));
  return mix(c, n, uNight);
}
// Dunst zwischen Auge und Punkt: Luft und Aerosole nehmen mit der Höhe ab
vec3 fogTo(vec3 c, vec3 w){ vec3 d = w - cameraPosition; float l = length(d); d /= max(l, 1e-3); float y0 = min(w.y, cameraPosition.y), dy = abs(w.y - cameraPosition.y), H = 2600.0;
  float m = exp(-max(y0, 0.0) / H) * (dy < 1.0 ? 1.0 : (1.0 - exp(-dy / H)) * H / dy); return mix(c, skyCol(normalize(vec3(d.x, max(d.y, -0.0177 * sqrt(max(uAlt, 0.0))) , d.z))) * 0.94, 1.0 - exp((-l * m / 90000.0 - l / 900000.0) / (1.0 + uAlt / 22.0))); }`;
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }
`;
const sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.ShaderMaterial({
  uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace, uDawn: U.uDawn }, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: SKY_GLSL + `varying vec3 vD;
float hs(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d); float s = dot(d, uSun);
  c += vec3(9.0, 7.6, 5.6) * smoothstep(0.99988, 0.99995, s) * (1.0 - uSpace) * (1.0 - uNight) * (1.0 - uGrey);
  if (uNight > 0.5 && d.y > 0.05) c += vec3(0.6) * step(0.9984, hs(floor(d * 420.0))) * smoothstep(0.05, 0.3, d.y);
  gl_FragColor = vec4(c, 1.0); }` }));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- Umgebung für Spiegelungen ---------- */
let ENVK = null;
function makeEnv() {
  const es = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(40, 48, 24), new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace, uDawn: U.uDawn }, side: T.BackSide,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: SKY_GLSL + 'varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d); if (d.y < 0.0) c = mix(c, vec3(0.34, 0.26, 0.17) * (1.0 - 0.9 * uNight), smoothstep(0.0, 0.12, -d.y)); gl_FragColor = vec4(c, 1.0); }' }));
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
// Alle festen Teile einer Gruppe nach Werkstoff zu je einem Netz verschmelzen; Untergruppen in keep bleiben beweglich
function bake(g, keep) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), M = new Map(), rm = [];
  (function walk(o) { for (const c of o.children) { if (keep && keep.includes(c)) continue; if (c.isMesh && !c.material.map && !c.isInstancedMesh) { let q = c.geometry.clone().applyMatrix4(inv.clone().multiply(c.matrixWorld)); if (c.matrixWorld.determinant() < 0) { q = q.index ? q.toNonIndexed() : q; for (const k of ['position', 'normal']) { const a = q.attributes[k]; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < 3; j++) { const t = a.array[3 * i + 3 + j]; a.array[3 * i + 3 + j] = a.array[3 * i + 6 + j]; a.array[3 * i + 6 + j] = t; } } } if (!M.has(c.material)) M.set(c.material, []); M.get(c.material).push(q); rm.push(c); } walk(c); } })(g);
  rm.forEach(c => c.parent.remove(c)); for (const [m, L] of M) mesh(merge(L), m, g); return g;
}
// Breiter Pfeil auf dem Boden oder dem Wasser (liegt in x/z, zeigt nach +x, Länge 1), mit weissem Rand
function flatArrow(color, w) {
  const g = new T.Group(); w = w || 0.12;
  const sh = (o, L0) => { const s = new T.Shape(); s.moveTo(-o, -w / 2 - o); s.lineTo(1 - w * 1.9, -w / 2 - o); s.lineTo(1 - w * 1.9 - o * 0.6, -w * 1.25 - o * 1.4); s.lineTo(1 + o * 2.2, 0); s.lineTo(1 - w * 1.9 - o * 0.6, w * 1.25 + o * 1.4); s.lineTo(1 - w * 1.9, w / 2 + o); s.lineTo(-o, w / 2 + o); return new T.ShapeGeometry(s); };
  const mk = (c, o, ro) => { const m = new T.Mesh(sh(o), new T.MeshBasicMaterial({ color: lin(c), side: T.DoubleSide, depthTest: false, transparent: true, opacity: 0.95 })); m.rotation.x = Math.PI / 2; m.renderOrder = ro; g.add(m); };
  mk('#ffffff', w * 0.16, 30); mk(color, 0, 31); g.visible = false; return g;
}

/* ---------- Volumen: Föhnmauer, Linsenwolken und Rotorwolken über der Sierra, Wolkenrollen der Morning Glory ---------- */
// Feld der Gebirgswelle als Bild: Höhe, auf der die Luft ungestört lief (km), Auf- und Abwind (m/s), Turbulenz
const FW = 301, FH = 160, FY0 = 1500, FY1 = 14500, fdat = new Uint16Array(FW * FH * 4), FTEX = new T.DataTexture(fdat, FW, FH, T.RGBAFormat, T.HalfFloatType); FTEX.minFilter = FTEX.magFilter = T.LinearFilter; FTEX.encoding = T.LinearEncoding;
const VU = {
  tD: { value: null }, tN: { value: null }, tF: { value: FTEX }, uIP2: { value: new T.Vector2(1, 1) }, uIP3: { value: new T.Vector2(0, 0) }, uCW: { value: new T.Matrix4() }, uCam: { value: V(0, 0, 0) }, uNF: { value: new T.Vector2(0.1, 1000) },
  uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace, uDawn: U.uDawn, uT: U.uT,
  uKind: { value: 0 },                                             // 0 nichts, 1 Gebirgswelle, 2 Morning Glory
  uL: { value: [0, 1, 2].map(() => new T.Vector4(0, 1, 1, 0)) },   // Schichten: Mitte, halbe Dicke, nötige Hebung (m), Dichte (0 = keine)
  uRo: { value: [0, 1, 2].map(() => new T.Vector4(0, 0, 0, 0)) },  // Rotorwolken: x, Höhe, Stärke
  uFl: { value: 0 },                                               // Weg der Luft (m): die Struktur zieht durch die stehende Wolke
  uMg: { value: new T.Vector4(0, 0, 0, 0) },                       // Rollen: x der ersten, Stärke 0..1, Drehung (rad)
  uCut: { value: 0 },                                              // 1: vor dem Schnitt (z > 0) keine Wolken
};
const WIG = 'float wig(float z){ return 1500.0 * sin(z / 9000.0) + 700.0 * sin(z / 4100.0); }\nfloat wigM(float z){ return 520.0 * sin(z / 16000.0) + 160.0 * sin(z / 5200.0); }\n';
const wig = z => 1500 * Math.sin(z / 9000) + 700 * Math.sin(z / 4100), wigM = z => 520 * Math.sin(z / 16000) + 160 * Math.sin(z / 5200);
const VOL_FS = `precision highp float; precision highp sampler3D;
uniform sampler2D tD; uniform sampler3D tN; uniform sampler2D tF; uniform vec2 uIP2; uniform vec2 uIP3; uniform mat4 uCW; uniform vec3 uCam; uniform vec2 uNF; uniform float uT; uniform float uKind; uniform vec4 uL[3]; uniform vec4 uRo[3]; uniform float uFl; uniform vec4 uMg; uniform float uCut;
varying vec2 vUv;
${SKY_GLSL.replace(/cameraPosition/g, 'uCam')}
${WIG}
// Rauschen mit Wiederholung per (m): weiter weg gröbere Stufe der Textur, sonst flimmert die Oberfläche körnig
float nl(vec3 p, float per, float lod){ return textureLod(tN, p, max(0.0, log2(max(lod, 1.0) * 5.0 / per))).r - 0.53; }
float layer(vec4 L, float z0, float lift, float n){ if (L.w < 0.01) return -4000.0; float m = 1.0 - abs(z0 - L.x) / L.y, need = L.z * (1.0 + 0.22 * (1.0 - m) + 0.075 * sin(z0 / L.y * 11.0)) + n; return min((lift - need) * 1.6, m * L.y * 0.8); }
// Gebirgswelle: Wolke, wo feuchte Luft genug gehoben ist. Vorn kondensiert sie, hinten verdunstet sie: die Wolke steht, die Luft zieht hindurch
float waveF(vec3 p, float lod){
  float x = p.x - (uCut > 0.5 ? 0.0 : wig(p.z)), am = 0.80 + 0.17 * cos(p.z / 3900.0 + 0.4 + x / 26000.0) + 0.09 * cos(p.z / 9700.0 + 1.0 - x / 15000.0); if (uCut > 0.5) am = 1.0; vec4 q = texture2D(tF, vec2((x + 30000.0) / 120000.0, (p.y - ${FY0}.0) / ${FY1 - FY0}.0)); float z0 = q.r * 1000.0, lift = (p.y - z0) * am;
  vec3 w = vec3(x - uFl, z0 * 5.0, p.z * 0.42); float n = nl(w / 9000.0, 9000.0, lod) * 130.0 + nl(w / 2600.0 + 0.4, 2600.0, lod) * 26.0, side = 46000.0 - abs(p.z), f = max(layer(uL[1], z0, lift, n), layer(uL[2], z0, lift, n * 0.8));
  if (x < 9000.0) f = max(f, layer(uL[0], z0, lift, n * 3.4 + nl(vec3(x - uFl, p.y, p.z) / 900.0, 900.0, lod) * 380.0)); else f = max(f, -4000.0);
  // Rotorwolke: zerrissene Haufen unter dem Wellenberg, die sich überschlagen
  for (int i = 0; i < 3; i++) { vec4 R = uRo[i]; if (R.z < 0.06) continue; vec2 e = vec2(x - R.x, p.y - R.y), r = vec2(2700.0, 820.0) * (0.55 + 0.45 * R.z); vec2 k = e / r; float k0 = length(k), k1 = length(k / r); if (k0 > 2.0) { f = max(f, -(k0 - 1.4) * r.y); continue; }
    float a = uT * 0.012, c = cos(a), s = sin(a); vec2 g = mat2(c, -s, s, c) * vec2(e.x * 0.55, e.y); vec3 b = vec3(g, p.z); float d = -k0 * (k0 - 1.0) / max(k1, 1e-6); d += nl(b / 3400.0, 3400.0, lod) * 1500.0 + nl(b / 1100.0 + 0.3, 1100.0, lod) * 620.0; if (lod < 200.0) d += nl(b / 380.0 + 0.6, 380.0, lod) * 230.0; d = min(d - 180.0 + 120.0 * R.z, (p.y - R.y + r.y * 0.85) * 1.2); f = max(f, d); }
  return min(f, side * 0.4);
}
// Morning Glory: liegende Walzen, vorn glatt, hinten zerrissen. Die Oberfläche dreht: vorn hinauf, hinten hinunter
float rollF(vec3 p, float lod){
  float x = p.x - uMg.x - wigM(p.z), n = clamp(floor(-x / 10000.0 + 0.5), 0.0, 3.0), s = n < 0.5 ? 1.0 : n < 1.5 ? 0.86 : n < 2.5 ? 0.70 : 0.54; x += n * 10000.0; s *= mix(0.55, 1.0, uMg.y); vec2 e = vec2(x - 0.28 * (p.y - 700.0), p.y - 720.0), r = vec2(930.0, 520.0) * s, k = e / r; float k0 = length(k), k1 = length(k / r), d = -k0 * (k0 - 1.0) / max(k1, 1e-6);
  if (d < -900.0) return d + 300.0; float back = smoothstep(0.45, -0.75, k.x), a = uMg.z, c = cos(a), sn = sin(a); vec2 g = mat2(c, sn, -sn, c) * e; vec3 b = vec3(g, p.z * 0.45 + n * 3300.0);
  float m = nl(b / 2300.0, 2300.0, lod) * mix(240.0, 620.0, back) + nl(b / 720.0 + 0.3, 720.0, lod) * mix(85.0, 330.0, back); if (lod < 130.0) m += nl(vec3(g, p.z) / 260.0 + 0.6, 260.0, lod) * mix(20.0, 120.0, back); if (lod < 26.0) m += nl(vec3(g, p.z) / 80.0 + 0.2, 80.0, lod) * mix(6.0, 34.0, back);
  m += 24.0 * (1.0 - back) * sin(atan(e.y, e.x) * 22.0 + p.z / 900.0 + 5.0 * nl(vec3(p.z) / 5000.0, 5000.0, lod));
  return min(d + m * s - 30.0 + 200.0 * (uMg.y - 1.0), (p.y - 215.0 + nl(b / 500.0, 500.0, lod) * 70.0) * 1.3);
}
float dens(vec3 p, float lod){ float f = uKind < 1.5 ? waveF(p, lod) : rollF(p, lod); return uCut > 0.5 ? min(f, uKind < 1.5 ? min(-p.z, (p.z + 5200.0) * 0.5) : -p.z) : f; }
void cloud(vec3 rd, float tS, float j, inout vec3 col, inout float Tr){
  if (uKind < 0.5) return; bool W = uKind < 1.5; vec3 lo = W ? vec3(-15000.0, 2300.0, uCut > 0.5 ? -5200.0 : -46000.0) : vec3(uMg.x - 33500.0, 130.0, -420000.0), hi = W ? vec3(90000.0, 13200.0, uCut > 0.5 ? 0.0 : 46000.0) : vec3(uMg.x + 2600.0, 1650.0, uCut > 0.5 ? 0.0 : 420000.0);
  vec3 ir = 1.0 / mix(rd, vec3(1e-6), step(abs(rd), vec3(1e-6))), a = (lo - uCam) * ir, b = (hi - uCam) * ir, mi = min(a, b), ma = max(a, b); float t0 = max(max(mi.x, mi.y), max(mi.z, 0.0)), t1 = min(min(ma.x, min(ma.y, ma.z)), min(tS, W ? 220000.0 : 200000.0)); if (t1 <= t0) return;
  float t = t0 + j * (W ? 60.0 : 14.0), tm = 0.0, fp = 1.0, tp = t0, ct = 1.0, m0 = W ? 34.0 : 7.0, mk = W ? 0.0032 : 0.0026, sh = W ? 420.0 : 170.0; int rf = 0; vec3 cc = vec3(0.0);
  for (int i = 0; i < ${TOUCH ? 84 : 130}; i++) {
    if (t > t1 || ct < 0.015) break; vec3 p = uCam + rd * t; float jt = 0.85 + 0.3 * fract(j + float(i) * 0.618034), mn = m0 + t * mk, f = dens(p, t * 0.02);
    if (f < 0.0) { fp = f; tp = t; t += max(mn, min(-f * (W ? 0.9 : 0.72), 3600.0)) * jt; continue; } if (fp < 0.0 && rf < 4) { t = mix(tp, t, fp / (fp - f)) + mn * (0.1 + 0.3 * j); fp = 1.0; rf++; continue; }   // Oberfläche genau treffen, sonst zeichnen die Schritte Ringe
    float d = (W ? 0.0075 : 0.020) * smoothstep(0.0, (W ? 170.0 : 55.0) + t * 0.002, f), dt = clamp(0.5 / max(d, 1e-6), mn, min(W ? 900.0 : 260.0, mn * 2.0 + f * 0.7)) * jt, g = dens(p + uSun * sh, max(W ? 150.0 : 60.0, t * 0.02)) - f; if (uCut > 0.5 && p.z > -sh) g = max(g, -40.0); float oc = clamp(0.62 - (dens(p + vec3(0.0, sh * 0.8, 0.0), max(W ? 150.0 : 60.0, t * 0.02)) - f) / sh * 0.75, 0.0, 1.0);
    float up = W ? 0.75 + 0.25 * smoothstep(3000.0, 6000.0, p.y) : smoothstep(150.0, 1150.0, p.y), li = clamp(0.42 - g / sh * 0.70, 0.0, 1.0) * mix(0.30, 1.0, up); vec3 sunC = mix(vec3(1.14, 1.08, 1.00), vec3(1.30, 0.86, 0.56), uDawn), shC = mix(mix(vec3(0.21, 0.24, 0.30), vec3(0.34, 0.40, 0.51), up), mix(vec3(0.20, 0.21, 0.27), vec3(0.42, 0.42, 0.50), up), uDawn), c = mix(shC * mix(0.66, 1.22, oc), sunC, li); if (W) c *= 0.88 + 0.55 * nl(vec3((p.x - uFl) * 0.8, p.y * 2.5, p.z * 0.22) / 2400.0, 2400.0, t * 0.02);
    float al = 1.0 - exp(-d * dt); cc += ct * al * c; tm += ct * al * t; ct *= 1.0 - al; t += dt;
  }
  float op = 1.0 - ct; if (op < 0.002) return; vec3 pm = uCam + rd * (tm / op); cc = fogTo(cc / op, pm) * op; cc *= 1.0 - 0.93 * uNight; col += Tr * cc; Tr *= ct;
}
void main(){
  vec3 vd = normalize(vec3(vUv * 2.0 - 1.0 + uIP3, -1.0) * vec3(1.0 / uIP2.x, 1.0 / uIP2.y, 1.0)), rd = normalize(mat3(uCW) * vd);
  float z = texture2D(tD, vUv).r, vz = uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)), tS = z >= 0.9999999 ? 1e9 : vz / max(-vd.z, 1e-4);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));   // Streumuster, das der Weichzeichner gut glättet
  vec3 col = vec3(0.0); float Tr = 1.0; cloud(rd, tS, j, col, Tr); gl_FragColor = vec4(col, 1.0 - Tr);
}`;
const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
let PIPE = null;
/* ---------- Zeichnungen über dem Bild (Ebene 1): Strahlen, Bahnen, Lichter, Pfeile. Sie prüfen die Tiefe selbst, Wolken und Nebel decken sie nicht zu ---------- */
const dtex = { value: null }, ORES = { value: new T.Vector2(1, 1) };
const OV_BD = 'vec3 bd(vec3 p){ return p; }';
const OV_FS = `uniform sampler2D tDp; uniform vec2 uRes; uniform float uHid; float vis(){ float d = texture2D(tDp, gl_FragCoord.xy / uRes).r; return gl_FragCoord.z <= d + 1e-7 ? 1.0 : uHid; }`;
function drawOver(w, h) { ORES.value.set(w, h); const ac = renderer.autoClear; renderer.autoClear = false; camera.layers.set(1); renderer.render(scene, camera); camera.layers.set(0); renderer.autoClear = ac; }
const over = o => { o.traverse(c => c.layers.set(1)); return o; };
// einfache Fläche oder Körper über dem Bild; hid: Anteil, wenn etwas davor steht
function ovMat(c, op, hid, o) { return new T.ShaderMaterial(Object.assign({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: { tDp: dtex, uRes: ORES, uHid: { value: hid || 0 }, uC: { value: new T.Color(c) }, uO: { value: op === undefined ? 1 : op } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: OV_FS + 'uniform vec3 uC; uniform float uO; void main(){ gl_FragColor = vec4(uC, uO * vis()); }' }, o)); }
// Linie mit fester Breite in Bildpunkten: set(Punkte [[x, y, z], …], Farben [[r, g, b], …] oder null)
function fatLine(n, c, px, hid, parent) {
  const g = new T.BufferGeometry(), P = new Float32Array(n * 6), A = new Float32Array(n * 6), B = new Float32Array(n * 6), S = new Float32Array(n * 2), K = new Float32Array(n * 6).fill(1), I = []; for (let i = 0; i < n; i++) { S[2 * i] = 1; S[2 * i + 1] = -1; if (i < n - 1) { const q = 2 * i; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  for (const [k, a, s] of [['position', P, 3], ['pa', A, 3], ['pb', B, 3], ['sd', S, 1], ['cl', K, 3]]) g.setAttribute(k, new T.BufferAttribute(a, s)); g.setIndex(I);
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: { tDp: dtex, uRes: ORES, uHid: { value: hid === undefined ? 0.25 : hid }, uC: { value: new T.Color(c) }, uO: { value: 1 }, uPx: { value: px }, uDash: { value: 0 } },
    vertexShader: `attribute vec3 pa; attribute vec3 pb; attribute float sd; attribute vec3 cl; uniform vec2 uRes; uniform float uPx; varying vec3 vC; ${OV_BD}
vec4 cut(vec4 p, vec4 q){ float n = 0.02; if (p.w < n && q.w > n) p = mix(p, q, (n - p.w) / (q.w - p.w)); return p; }
void main(){ vC = cl; mat4 M = projectionMatrix * modelViewMatrix; vec4 p = M * vec4(bd(position), 1.0), a = M * vec4(bd(pa), 1.0), b = M * vec4(bd(pb), 1.0); p = cut(cut(p, b), a); a = cut(a, p); b = cut(b, p);
  vec2 u = (b.xy / max(b.w, 1e-4) - a.xy / max(a.w, 1e-4)) * uRes; float l = length(u); u = l > 1e-5 ? u / l : vec2(1.0, 0.0); p.xy += vec2(-u.y, u.x) * sd * uPx * uPR / uRes * p.w; gl_Position = p; }`.replace('uniform float uPx;', 'uniform float uPx; const float uPR = ' + renderer.getPixelRatio().toFixed(2) + ';'),
    fragmentShader: OV_FS + 'uniform vec3 uC; uniform float uO; varying vec3 vC; void main(){ gl_FragColor = vec4(uC * vC, uO * vis()); }' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 20; over(o); (parent || scene).add(o);
  o.set = (L, cols) => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { const q = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(k - 1, i + 1)]; for (let s = 0; s < 2; s++) for (let d = 0; d < 3; d++) { const j = 6 * i + 3 * s + d; P[j] = q[d]; A[j] = a[d]; B[j] = b[d]; if (cols) K[j] = cols[i][d]; } } for (const a of ['position', 'pa', 'pb', 'cl']) g.attributes[a].needsUpdate = true; g.setDrawRange(0, Math.max(0, (k - 1) * 6)); };
  o.upto = i => g.setDrawRange(0, Math.max(0, Math.floor(i)) * 6); return o;
}
// Punkte mit fester Grösse: Kreise mit weissem Rand
function dots(n, px, parent) {
  const g = new T.BufferGeometry(), P = new Float32Array(n * 3), K = new Float32Array(n * 3).fill(1); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('cl', new T.BufferAttribute(K, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { tDp: dtex, uRes: ORES, uHid: { value: 0.35 }, uPx: { value: px * renderer.getPixelRatio() } }, vertexShader: 'attribute vec3 cl; uniform float uPx; varying vec3 vC; ' + OV_BD + 'void main(){ vC = cl; gl_Position = projectionMatrix * modelViewMatrix * vec4(bd(position), 1.0); gl_PointSize = uPx; }',
    fragmentShader: OV_FS + 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.34, 0.38, r)), smoothstep(0.5, 0.45, r) * vis()); }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 22; over(o); (parent || scene).add(o); o.set = (L, cols) => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) for (let d = 0; d < 3; d++) { P[3 * i + d] = L[i][d]; if (cols) K[3 * i + d] = cols[i][d]; } g.attributes.position.needsUpdate = g.attributes.cl.needsUpdate = true; g.setDrawRange(0, k); }; return o;
}
const rgb = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; };
if (GL2) {
  const w0 = makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1]], { res: 8 });
  if (w0) {
    VU.tN.value = makeVolumenWolke.noise; VU.tN.value.generateMipmaps = true; VU.tN.value.minFilter = T.LinearMipmapLinearFilter; VU.tN.value.needsUpdate = true; w0.mesh.geometry.dispose();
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
      VU.tD.value = dt; dtex.value = dt; CU.tC.value = this.rt.texture; CU.tV.value = this.rv.texture; CU.uPx.value.set(k * 0.6 / W, k * 0.6 / H);
    }, render() {
      renderer.info.reset();
      renderer.setRenderTarget(this.rt); renderer.render(scene, camera);
      VU.uIP2.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]); VU.uIP3.value.set(camera.projectionMatrix.elements[8], camera.projectionMatrix.elements[9]); VU.uCW.value.copy(camera.matrixWorld); VU.uCam.value.copy(camera.position); VU.uNF.value.set(camera.near, camera.far);
      q.material = volM; renderer.setRenderTarget(this.rv); renderer.render(qs, cam);
      q.material = cmpM; renderer.setRenderTarget(null); renderer.render(qs, cam);
      drawOver(this.rt.width, this.rt.height, dtex.value);
    }, CU };
  }
}
if (!PIPE) { renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; }
const drawScene = () => PIPE ? PIPE.render() : renderer.render(scene, camera);

/* ---------- Beschriftungen im Bild ---------- */
const LB = [], labelsEl = $('#labels');
function label(txt, small, c, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl tag'; d.style.setProperty('--c', c || '#8c9cab');
  const o = { d, get, show: show || (() => true), pr: pr || 5 }; labelsEl.appendChild(d); LB.push(o); setLabel(o, txt, small); return o;
}
function setLabel(o, txt, small, c) { const h = txt + (small ? `<br><small>${small}</small>` : ''); if (o.html !== h) { o.html = h; o.d.innerHTML = h; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = new T.Vector3(), PANELS = ['#hud', '#timebar', '#camSeg', '#call', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    let ok = S.labels && o.show(); if (ok) { v3.copy(o.get()); v3.project(camera); ok = v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02; }
    o.on = ok; o.d.style.visibility = ok ? 'visible' : 'hidden'; if (!ok) continue;
    o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.filter(e => !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.on).sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
