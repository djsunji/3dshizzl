// Bühne: Renderer, Kamera, Licht, Himmel, Werkstoffe, Beschriftungen und die Bildkette: Szene in ein Bild mit Tiefe, dann in halber
// Auflösung Staubteufel, Wasserhose, Tornado und Wolken als echte Volumen (Raymarching mit Tiefe, keine Kugeln), zusammensetzen mit ACES und sRGB, darüber die
// Zeichnungen. Grundlage: haboob/src/js/20-szene.js.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
const GL2 = renderer.capabilities.isWebGL2;
renderer.setPixelRatio(Math.min(TOUCH ? 1.5 : 2, devicePixelRatio || 1));
renderer.outputEncoding = T.LinearEncoding; renderer.toneMapping = T.NoToneMapping;   // Tonwerte macht der letzte Schritt
renderer.localClippingEnabled = true; renderer.info.autoReset = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.1, 1.3e6); camera.position.set(-3000, 40, 600);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 90000; controls.minDistance = 0.4; controls.zoomSpeed = 1.1;
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Licht ---------- */
const SUN = V(-0.80, 0.44, 0.42).normalize();                       // Nachmittag, Sonne im Westen
const hemiL = new T.HemisphereLight(0xe6e8ea, 0x8a6a45, 0.55); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff1dc, 2.2); scene.add(keyL, keyL.target);
keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0005; keyL.shadow.normalBias = 0.05;
Object.assign(keyL.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 260 }); keyL.shadow.camera.updateProjectionMatrix();

/* ---------- Himmel ---------- */
const U = { uSun: { value: SUN.clone() }, uNight: { value: 0 }, uT: { value: 0 }, uHaze: { value: 0.35 }, uGrey: { value: 0 }, uAlt: { value: 0 }, uSpace: { value: 0 } };
const SKY_GLSL = `
uniform vec3 uSun; uniform float uNight; uniform float uHaze; uniform float uGrey; uniform float uAlt; uniform float uSpace;
// uAlt: Augenhöhe in km. Mit der Höhe wird der Himmel dunkel, am Horizont bleibt ein heller Saum
vec3 skyCol(vec3 d){
  if (uSpace > 0.5) return vec3(0.004, 0.006, 0.012);
  float dip = 0.0177 * sqrt(max(uAlt, 0.0)), h = max(d.y + dip, 0.0), s = max(dot(d, uSun), 0.0), thin = 1.0 - exp(-uAlt / 11.0);
  vec3 top = mix(vec3(0.045, 0.165, 0.46), vec3(0.003, 0.007, 0.030), thin), hor = mix(vec3(0.60, 0.69, 0.76), vec3(0.42, 0.62, 0.86), thin);
  vec3 c = mix(hor, top, pow(h, mix(0.48, 0.30, thin)));
  c = mix(c, vec3(0.42, 0.47, 0.53) * (0.8 + 0.5 * h), uGrey * 0.85);
  c += vec3(1.0, 0.82, 0.55) * (pow(s, 6.0) * 0.10 * (1.0 - thin) + pow(s, 60.0) * 0.25) * (1.0 - 0.7 * uGrey);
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
  uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace }, side: T.BackSide, depthWrite: false, depthTest: false,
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
  const es = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(40, 48, 24), new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace }, side: T.BackSide,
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

/* ---------- Volumen: Wolken, Schläuche, Gischt, Staub ---------- */
const VU = {
  tD: { value: null }, tN: { value: null }, uIP2: { value: new T.Vector2(1, 1) }, uIP3: { value: new T.Vector2(0, 0) }, uCW: { value: new T.Matrix4() }, uCam: { value: V(0, 0, 0) }, uNF: { value: new T.Vector2(0.1, 1000) },
  uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uAlt: U.uAlt, uSpace: U.uSpace, uT: U.uT,
  uCl: { value: new T.Vector4(0, 800, -9000, 2500) },              // Wolkenzug: an, halbe Breite, linkes Ende, Mächtigkeit (m)
  uWl: { value: new T.Vector4(0, 0, 0, 0) },                       // Wallcloud über dem Tornado: x, z, Absenkung (m); w: Regen 0..1
  uDv: { value: [0, 1, 2].map(() => new T.Vector4(0, 0, 0, 0)) },  // Staubteufel: x, z, Höhe (0 = keiner), Dichte
  uDr: { value: [0, 1, 2].map(() => new T.Vector2(5, 0)) },        // Halbmesser am Boden, Drehwinkel
  uFn: { value: [0, 1].map(() => new T.Vector4(0, 0, 0, 0)) },     // Schlauch: x, z, Halbmesser (0 = keiner), sichtbare Länge 0..1
  uFq: { value: [0, 1].map(() => new T.Vector4(0, 0, 0, 0)) },     // Neigung (m), Drehwinkel, Gischt oder Trümmer 0..1, Art (0 Wasser, 1 Boden)
};
const LINE_GLSL = `const float CB = ${WD.BASE.toFixed(1)}; uniform vec4 uCl; uniform vec4 uWl;
// Abstand vom Rand des Wolkenzugs im Grundriss (m, innen positiv). Er verläuft von West nach Ost über die Wasserhose
float lineF(vec2 p){ float c = p.y + 170.0 + 300.0 * (sin(p.x / 2700.0 + 0.6) - 0.565), hw = uCl.y * (0.80 + 0.20 * sin(p.x / 1300.0 + 0.9)); return min(hw - abs(c), min((p.x - uCl.z) * 0.7, (11000.0 - p.x) * 0.5)); }`;
const VOL_FS = `precision highp float; precision highp sampler3D;
uniform sampler2D tD; uniform sampler3D tN; uniform vec2 uIP2; uniform vec2 uIP3; uniform mat4 uCW; uniform vec3 uCam; uniform vec2 uNF; uniform float uT;
uniform vec4 uDv[3]; uniform vec2 uDr[3]; uniform vec4 uFn[2]; uniform vec4 uFq[2];
varying vec2 vUv;
${SKY_GLSL}
${LINE_GLSL}
float n3(vec3 p){ return textureLod(tN, p, 0.0).r; }
// Rauschen mit Wiederholung per (m): weiter weg gröbere Stufe der Textur, sonst flimmert die Oberfläche körnig
float nl(vec3 p, float per, float lod){ return textureLod(tN, p, max(0.0, log2(max(lod, 1.0) * 5.0 / per))).r; }
// Quellwolken in einer Reihe: flache Untergrenze, unterschiedlich hohe Türme, oben schmaler
float cuF(vec3 p, float lod){
  float g = lineF(p.xz), d2 = dot(p.xz - uWl.xy, p.xz - uWl.xy), y = p.y - CB + uWl.z * exp(-d2 / 160000.0);
  float tw = n3(vec3(p.x / 9000.0 + 0.13, 0.31, 0.62)) * 0.65 + n3(vec3(p.x / 3600.0, 0.77, 0.18)) * 0.35, dep = uCl.w * (0.40 + 1.15 * smoothstep(0.36, 0.66, tw)), hr = clamp(y / dep, 0.0, 1.5);
  float f = min(g - 0.42 * uCl.y * hr * hr, min(y * 1.25, (dep - y) * 0.75)), k = 0.10 + 0.90 * smoothstep(0.0, 320.0, y), s = clamp(uCl.w / 2500.0, 0.25, 1.2); vec3 w = p + vec3(uT * 2.0, -uT * 3.0, 0.0);
  float n = (nl(w / 2600.0, 2600.0, lod) - 0.53) * 1150.0 + (nl(w / 980.0 + 0.3, 980.0, lod) - 0.53) * 430.0; if (lod < 260.0) n += (nl(w / 340.0 + 0.6, 340.0, lod) - 0.53) * 150.0; if (lod < 60.0) n += (nl(w / 120.0 + 0.2, 120.0, lod) - 0.53) * 46.0;
  // Ansatz der Schläuche: hier bleibt die Untergrenze geschlossen und hängt etwas tiefer
  float c0 = 0.0; for (int i = 0; i < 2; i++) if (uFn[i].z > 0.5) { vec2 e = p.xz - uFn[i].xy - uFq[i].x * vec2(1.0, -0.30); float R = 170.0 + uFn[i].z * 2.6; c0 = max(c0, exp(-dot(e, e) / (R * R))); }
  return mix(f + n * k * s + 45.0 * (1.0 - smoothstep(40.0, 320.0, y)) * step(0.0, y), max(min(y + 55.0 * c0 * c0, 260.0), f), smoothstep(0.30, 0.85, c0) * (1.0 - smoothstep(150.0, 500.0, y)));
}
void cloud(vec3 rd, float t0, float tS, float j, inout vec3 col, inout float Tr){
  if (uCl.x < 0.01 || Tr < 0.02) return; float ry = abs(rd.y) < 1e-5 ? 1e-5 : rd.y, lo = CB - uWl.z - 75.0, hi = CB + uCl.w * 1.75, a0 = (lo - uCam.y) / ry, a1 = (hi - uCam.y) / ry;
  // Regen aus dem Nachbarturm: Streifen unter der Wolke
  if (uWl.w > 0.01) { float b0 = -uCam.y / ry, b1 = (CB + 60.0 - uCam.y) / ry, ta = max(t0, min(b0, b1)), tb = min(max(b0, b1), min(tS, 30000.0)); vec2 o = uCam.xz - vec2(1500.0, -250.0); float A = dot(rd.xz, rd.xz), B = dot(o, rd.xz), D = B * B - A * (dot(o, o) - 640000.0);
    if (D > 0.0 && A > 1e-9) { D = sqrt(D); ta = max(ta, (-B - D) / A); tb = min(tb, (-B + D) / A); if (tb > ta) { float dt = (tb - ta) / 14.0, od = 0.0; for (int i = 0; i < 14; i++) { vec3 p = uCam + rd * (ta + (float(i) + j) * dt); vec2 q = p.xz - vec2(1500.0, -250.0); od += dt * 0.0016 * uWl.w * smoothstep(0.25, 0.8, n3(vec3(q / 420.0, p.y / 5200.0 + uT * 0.02))) * (1.0 - smoothstep(300.0, 780.0, length(q))); } float op = 1.0 - exp(-od); col += Tr * vec3(0.30, 0.33, 0.37) * op; Tr *= 1.0 - op; } } }
  t0 = max(t0, min(a0, a1)); float t1 = min(max(a0, a1), min(tS, 26000.0)); if (t1 <= t0) return;
  float t = t0 + j * 12.0, tm = 0.0, fp = 1.0, tp = t0, ct = 1.0; int rf = 0; vec3 cc = vec3(0.0);
  for (int i = 0; i < ${TOUCH ? 66 : 104}; i++) {
    if (t > t1 || ct < 0.015) break; vec3 p = uCam + rd * t; float jt = 0.85 + 0.3 * fract(j + float(i) * 0.618034), mn = 9.0 + t * 0.0030, f = cuF(p, t * 0.02);
    if (f < 0.0) { fp = f; tp = t; t += max(mn, -f * 0.42) * jt; continue; } if (fp < 0.0 && rf < 3) { t = mix(tp, t, fp / (fp - f)) + mn * (0.1 + 0.3 * j); fp = 1.0; rf++; continue; }   // Oberfläche genau treffen, sonst zeichnen die Schritte Ringe
    float y = p.y - CB, d = 0.020 * smoothstep(0.0, 60.0 + t * 0.003, f), dt = clamp(0.5 / max(d, 1e-6), mn, min(260.0, mn * 2.0 + f * 0.7)) * jt, g = cuF(p + uSun * 190.0, max(120.0, t * 0.02)) - f;
    float up = smoothstep(-20.0, uCl.w * 0.55 + 200.0, y), li = clamp(0.40 - g / 190.0 * 0.62, 0.0, 1.0) * mix(0.10, 1.0, up); vec3 c = mix(mix(vec3(0.185, 0.205, 0.245), vec3(0.34, 0.39, 0.47), up), vec3(1.16, 1.08, 0.98), li);
    float a = 1.0 - exp(-d * dt); cc += ct * a * c; tm += ct * a * t; ct *= 1.0 - a; t += dt;
  }
  float op = 1.0 - ct; if (op < 0.002) return; float fg = 1.0 - exp(-max(tm / op - 1500.0, 0.0) / 24000.0); cc = mix(cc, skyCol(normalize(vec3(rd.x, max(rd.y, 0.03), rd.z))) * op, fg); col += Tr * cc; Tr *= ct;
}
// Achse des Schlauchs in der Höhe y: unten am Boden bei (x, z), oben um die Neigung versetzt, dazu leichte Bögen
vec2 axis(int i, float y){ float h = y / CB, tl = uFq[i].x; return uFn[i].xy + vec2(tl * pow(h, 1.4), -0.30 * tl * h * h) + uFn[i].z * vec2(0.9 * sin(h * 5.0 + 0.4 + uT * 0.13) * h, 0.7 * sin(h * 7.0 + uT * 0.10) * h); }
void funnel(int i, vec3 rd, float t0, float tS, float j, inout vec3 col, inout float Tr){
  vec4 F = uFn[i], K = uFq[i]; if (F.z < 0.5 || Tr < 0.02) return; float so = K.w, rs = F.z * mix(1.75, 1.35, so), hs = mix(52.0, 210.0, so) * (0.35 + 0.65 * K.z), top = CB + 30.0 - uWl.z * so;
  vec2 o = uCam.xz - F.xy - vec2(K.x * 0.42, -0.12 * K.x); float RR = abs(K.x) * 0.62 + F.z * 4.2 + 30.0, A = dot(rd.xz, rd.xz), B = dot(o, rd.xz), D = B * B - A * (dot(o, o) - RR * RR); if (D <= 0.0 || A < 1e-9) return; D = sqrt(D);
  float ry = abs(rd.y) < 1e-5 ? 1e-5 : rd.y, a0 = -uCam.y / ry, a1 = (top - uCam.y) / ry; t0 = max(max(t0, (-B - D) / A), min(a0, a1)); float t1 = min(min(tS, (-B + D) / A), max(a0, a1)); if (t1 <= t0) return;
  float t = t0, ct = 1.0, tm = 0.0, tip = top * (1.0 - F.w), px = 0.0012; vec3 cc = vec3(0.0); t += j * 0.12 * F.z;
  for (int s = 0; s < ${TOUCH ? 70 : 110}; s++) {
    if (t > t1 || ct < 0.02) break; vec3 p = uCam + rd * t; vec2 q = p.xz - axis(i, p.y); float d = length(q), h = p.y / top, an = atan(q.y, q.x) / 6.2831853, sp = K.y / 6.2831853;
    // Schlauch aus Wolkentröpfchen: dünne Wand, innen fast leer, oben trichterförmig in die Wolke
    float rf = F.z * (mix(0.42, 0.80, so) + 0.62 * h) + F.z * mix(2.3, 1.1, so) * exp(-(1.0 - h) * 8.0), ed = smoothstep(tip, tip + top * 0.22, p.y); rf *= mix(0.12, 1.0, sqrt(ed)); float dF = F.w < 0.01 || p.y < tip ? 1e3 : d - rf * 1.25;
    // Gischtring auf dem Wasser oder Staub und Trümmer am Boden: nach aussen geschleudert, dreht mit
    vec2 qs = p.xz - F.xy; float ds = length(qs), hh = p.y / hs, rr = rs * (0.72 + 0.60 * sqrt(clamp(hh, 0.0, 1.0))), dS = K.z < 0.01 ? 1e3 : max(abs(ds - rr) - rs * mix(0.75, 1.0, so), p.y - hs * 1.25), dm = min(dF, dS);
    if (dm > 0.0) { t += max(dm * 0.62, (0.10 * F.z + t * px)); continue; }
    float dt = max(0.11 * F.z, t * px * 2.0) * (0.8 + 0.4 * fract(j + float(s) * 0.618034)), dn = 0.0; vec3 c = vec3(0.0);
    vec2 dir = q / max(d, 1e-3); float sl = 0.5 + 0.5 * dot(dir, normalize(uSun.xz));
    if (dF < 0.0) { float x = d / rf, n = n3(vec3(an * 2.0 - sp * 0.9 + h * 3.0, h * 4.5 - uT * 0.02, 0.2)) * 0.6 + n3(vec3(an * 5.0 - sp * 2.0 + h * 9.0, h * 17.0 - uT * 0.05, 0.7)) * 0.4;
      float w = (exp(-pow((x - 0.80) / 0.24, 2.0)) + mix(0.16, 0.75, max(so, smoothstep(0.7, 1.0, h))) * (1.0 - smoothstep(0.7, 1.0, x))) * (0.55 + 0.9 * smoothstep(0.25, 0.75, n)) * (1.0 - smoothstep(1.05, 1.25, x)), dd = w * mix(1.05, 2.6, so) / F.z * smoothstep(0.0, 0.10, F.w) * mix(0.4, 1.0, ed);
      dd *= mix(1.0 - smoothstep(0.80, 0.98, h), 1.0, so); c += dd * mix(mix(mix(vec3(0.27, 0.30, 0.35), vec3(0.10, 0.105, 0.115), so), mix(vec3(0.88, 0.90, 0.92), vec3(0.34, 0.33, 0.33), so), sl * (0.55 + 0.45 * n)), vec3(0.20, 0.222, 0.262) * (0.85 + 0.3 * n), smoothstep(0.42, 0.90, h)); dn += dd; }
    if (dS < 0.0) { float a2 = atan(qs.y, qs.x) / 6.2831853, n = n3(vec3(a2 * 3.0 - sp * 1.1 + hh * 0.5, hh * 1.3 - uT * 0.16, ds / rs * 0.35)) * 0.55 + n3(vec3(a2 * 9.0 - sp * 3.0, hh * 3.1 - uT * 0.34, ds / rs * 0.9)) * 0.45;
      float w = exp(-pow((ds - rr) / (rs * mix(0.24, 0.50, so)), 2.0)) * (1.0 - smoothstep(mix(-0.05, 0.25, so), mix(0.95, 1.15, so), hh + mix(1.3, 0.55, so) * (0.5 - n))) * smoothstep(mix(0.34, 0.22, so), mix(0.80, 0.72, so), n) + exp(-pow((ds - rr) / (rs * mix(0.5, 0.7, so)), 2.0)) * exp(-hh * mix(9.0, 6.0, so)) * smoothstep(0.2, 0.7, n) * 0.9, dd = w * K.z * mix(1.7, 2.2, so) / F.z, s2 = 0.5 + 0.5 * dot(qs / max(ds, 1e-3), normalize(uSun.xz));
      c += dd * mix(mix(vec3(0.44, 0.50, 0.56), vec3(0.96, 0.98, 1.0), clamp(0.35 * s2 + 0.75 * n, 0.0, 1.0)), mix(vec3(0.13, 0.095, 0.065), vec3(0.52, 0.40, 0.28), s2 * n * 1.4), so); dn += dd; }
    float a = 1.0 - exp(-dn * dt); if (dn > 1e-6) { cc += ct * a * c / dn; tm += ct * a * t; ct *= 1.0 - a; } t += dt;
  }
  float op = 1.0 - ct; if (op < 0.002) return; float fg = 1.0 - exp(-max(tm / op, 0.0) / 24000.0); cc = mix(cc, skyCol(normalize(vec3(rd.x, max(rd.y, 0.03), rd.z))) * op, fg); col += Tr * cc; Tr *= ct;
}
// Staubteufel: Wand aus Staub mit klarerem Kern, am Boden ein breiter Rock aus Sand, oben ausgefranst und geneigt
void devil(int i, vec3 rd, float t0, float tS, float j, inout vec3 col, inout float Tr){
  vec4 F = uDv[i]; if (F.z < 1.0 || F.w < 0.003) return; float R0 = uDr[i].x, sp = uDr[i].y / 6.2831853, RR = R0 * 5.0 + F.z * 0.36, ry = abs(rd.y) < 1e-5 ? 1e-5 : rd.y, b0 = -uCam.y / ry, b1 = (F.z - uCam.y) / ry;
  vec2 o = uCam.xz - F.xy; float A = dot(rd.xz, rd.xz), B = dot(o, rd.xz), D = B * B - A * (dot(o, o) - RR * RR); if (D <= 0.0 || A < 1e-9) return; D = sqrt(D);
  t0 = max(max(t0, (-B - D) / A), min(b0, b1)); float t1 = min(min(tS, (-B + D) / A), max(b0, b1)); if (t1 <= t0) return; float t = t0 + j * 0.25 * R0, ct = 1.0; vec3 cc = vec3(0.0);
  for (int s = 0; s < ${TOUCH ? 64 : 100}; s++) {
    if (t > t1 || ct < 0.02) break; vec3 p = uCam + rd * t; float h = p.y / F.z; vec2 q = p.xz - F.xy - F.z * h * vec2(0.13 * sin(h * 3.6 + uT * 0.35), -0.10 - 0.08 * cos(h * 3.1 + uT * 0.27)); float r = length(q), rc = R0 * (0.75 + 2.1 * pow(h, 0.75)), a = atan(q.y, q.x) / 6.2831853;
    float dw = abs(r - rc) - rc * 0.75, dk = max(r - R0 * 4.2, p.y - R0 * 2.4), dm = min(r < rc ? -1.0 : dw, dk); if (dm > 0.0) { t += max(dm * 0.6, R0 * 0.16); continue; }
    float n = n3(vec3(a * 2.0 - sp * 0.8 + h * 2.6, h * 2.2 - uT * 0.05, r / R0 * 0.05)) * 0.55 + n3(vec3(a * 5.0 - sp * 2.0 + h * 5.0, h * 8.0 - uT * 0.14, r / R0 * 0.11 + 0.4)) * 0.45;
    float wall = exp(-pow((r - rc) / (0.40 * rc), 2.0)) + 0.22 * smoothstep(rc, 0.0, r), y0 = p.y / R0, sk = exp(-pow(r / (2.3 * R0), 2.0)) * exp(-y0 * 1.5) * (0.4 + 1.3 * smoothstep(0.3, 0.75, n));
    float d = F.w * (wall * (0.16 + 0.84 * smoothstep(0.26, 0.74, n)) * (1.0 - smoothstep(0.35, 1.0, h + 0.35 * (0.5 - n))) * mix(1.0, 0.34, h) * 1.75 + sk * 1.9) / R0, dt = max(0.16 * R0 * (1.0 + h * 1.6), t * 0.002) * (0.8 + 0.4 * fract(j + float(s) * 0.618034));
    if (d > 1e-5) { float li = 0.58 + 0.42 * dot(q / max(r, 1e-3), normalize(uSun.xz)); vec3 c = mix(vec3(0.26, 0.155, 0.080), vec3(0.96, 0.62, 0.34), li * (0.40 + 0.62 * n)); float al = 1.0 - exp(-d * dt); cc += ct * al * c; ct *= 1.0 - al; } t += dt;
  }
  float op = 1.0 - ct, fg = 1.0 - exp(-length(o) / 26000.0); cc = mix(cc, skyCol(normalize(vec3(rd.x, 0.02, rd.z))) * op, fg); col += Tr * cc; Tr *= ct;
}
void main(){
  vec3 vd = normalize(vec3(vUv * 2.0 - 1.0 + uIP3, -1.0) * vec3(1.0 / uIP2.x, 1.0 / uIP2.y, 1.0)), rd = normalize(mat3(uCW) * vd);
  float z = texture2D(tD, vUv).r, vz = uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)), tS = z >= 0.99999994 ? 1e9 : vz / max(-vd.z, 1e-4);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));   // Streumuster, das der Weichzeichner gut glättet
  vec3 col = vec3(0.0); float Tr = 1.0; bool hi = uCam.y > CB + 100.0;
  if (hi) cloud(rd, 0.0, tS, j, col, Tr);
  for (int i = 0; i < 3; i++) devil(i, rd, 0.0, tS, j, col, Tr); for (int i = 0; i < 2; i++) funnel(i, rd, 0.0, tS, j, col, Tr);
  if (!hi) cloud(rd, 0.0, tS, j, col, Tr);
  gl_FragColor = vec4(col, 1.0 - Tr);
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
