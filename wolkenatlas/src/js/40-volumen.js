// Alle zehn Gattungen als echte Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte, je Bauart ein Schattierer:
//   HAUFEN  Cu       Höhenkarte der Türme, darauf Blumenkohl aus dreistufigem Worley-Rauschen, flache Basis
//   TURM    Cb       dieselbe Karte, dazu Amboss, Mamma, Regen
//   ZELLEN  Cc Ac Sc Schicht aus einzelnen Ballen oder Walzen, mit Lücken, Türmchen (castellanus)
//   LINSE   Ac len   gestapelte glatte Linsen einer Leewelle
//   SCHICHT Cs As Ns St gleichmässige Schicht, Fasern, Halo, Sonne wie durch Mattglas, Regen und Fetzen
//   FASERN  Ci       Fallstreifen aus Eis: jede Faser hängt an ihrem Kopf und wird vom Wind verzogen
// den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m); q: 2 fein, 1 mittel, 0 grob für das Licht. Gerechnet wird in halber Auflösung mit der Tiefe
// von Gelände und Flugzeug (Verfahren aus contrails/src/js/40-volumen.js).
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.CLA_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
(function rauschen() {
  const t = noiseRT.texture; t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.generateMipmaps = false;
  const m = new T.ShaderMaterial({ uniforms: { uZ: { value: 0 }, uN: { value: NZ } }, depthTest: false, depthWrite: false, vertexShader: FULL_VS, fragmentShader: `precision highp float; precision highp int; uniform float uZ, uN;
uvec3 pcg(uvec3 v){ v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 rn(ivec3 c, int f, int s){ c = ((c % f) + f) % f; return vec3(pcg(uvec3(c + s * 57)) >> 8u) / 16777216.0; }
float worley(vec3 p, int f, int s){ p *= float(f); ivec3 i = ivec3(floor(p)); vec3 u = fract(p); float m = 9.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { ivec3 o = ivec3(x, y, z); vec3 d = vec3(o) + rn(i + o, f, s) - u; m = min(m, dot(d, d)); } return 1.0 - sqrt(m); }
float g3(ivec3 c, vec3 d, int f, int s){ return dot(normalize(rn(c, f, s) * 2.0 - 1.0 + 1e-4), d); }
float perlin(vec3 p, int f, int s){ p *= float(f); ivec3 i = ivec3(floor(p)); vec3 u = fract(p), w = u * u * u * (u * (u * 6.0 - 15.0) + 10.0);
  float a = mix(g3(i, u, f, s), g3(i + ivec3(1,0,0), u - vec3(1,0,0), f, s), w.x), b = mix(g3(i + ivec3(0,1,0), u - vec3(0,1,0), f, s), g3(i + ivec3(1,1,0), u - vec3(1,1,0), f, s), w.x), c = mix(g3(i + ivec3(0,0,1), u - vec3(0,0,1), f, s), g3(i + ivec3(1,0,1), u - vec3(1,0,1), f, s), w.x), d = mix(g3(i + ivec3(0,1,1), u - vec3(0,1,1), f, s), g3(i + ivec3(1,1,1), u - vec3(1,1,1), f, s), w.x); return mix(mix(a, b, w.y), mix(c, d, w.y), w.z); }
void main(){ vec3 p = vec3(gl_FragCoord.xy, uZ + 0.5) / uN; float r = perlin(p, 4, 1) + 0.5 * perlin(p, 8, 2) + 0.27 * perlin(p, 16, 3) + 0.14 * perlin(p, 32, 4);
  gl_FragColor = clamp(vec4(0.5 + r * 0.62, worley(p, 5, 5), worley(p, 18, 6), worley(p, 9, 7)), 0.0, 1.0); }` });
  const q = new T.Mesh(QUAD, m), sc = new T.Scene(); q.frustumCulled = false; sc.add(q); for (let k = 0; k < NZ; k++) { m.uniforms.uZ.value = k; renderer.setRenderTarget(noiseRT, k); renderer.render(sc, compC); } renderer.setRenderTarget(null); m.dispose();
})();

/* ---------- Höhenkarten für Cu und Cb: Höhe der Türme über der Basis (aussen negativ = Abstand) und Steigung ---------- */
const MAPN = 512, MAPS = {};
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
// Kuppeln: [x, z, Radius, Höhe]; steil: 2 = Kuppel, 5 = Turm mit steilen Wänden
function hmap(key, W, domes, steil, wrap, glatt = 2) {
  if (MAPS[key]) return MAPS[key]; const n = MAPN, H = new Float32Array(n * n).fill(-4000), px = W / n;
  for (const [x, z, R, h] of domes) { const out = Math.min(R * 2.2 + 300, wrap ? 1700 : 5000), i0 = Math.floor((x - R - out + W / 2) / px), i1 = Math.ceil((x + R + out + W / 2) / px), j0 = Math.floor((z - R - out + W / 2) / px), j1 = Math.ceil((z + R + out + W / 2) / px);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!wrap && (i < 0 || j < 0 || i >= n || j >= n)) continue; const dx = (i + 0.5) * px - W / 2 - x, dz = (j + 0.5) * px - W / 2 - z, d = Math.hypot(dx, dz), k = ((j % n + n) % n) * n + (i % n + n) % n, v = d < R ? h * Math.pow(1 - Math.pow(d / R, steil), 0.62) : R - d; if (v > H[k]) H[k] = v; } }
  for (let q = 0; q < glatt; q++) { const c = H.slice(), a = (i, j) => c[((j + n) % n) * n + (i + n) % n]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = (a(i, j) * 4 + (a(i - 1, j) + a(i + 1, j) + a(i, j - 1) + a(i, j + 1)) * 2 + a(i - 1, j - 1) + a(i + 1, j - 1) + a(i - 1, j + 1) + a(i + 1, j + 1)) / 16; }   // geglättet, sonst zeigen steile Wände Stufen
  const D = new Uint16Array(n * n * 4), hf = T.DataUtils.toHalfFloat, at = (i, j) => H[((j + n) % n) * n + (i + n) % n];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4, g = Math.hypot(at(i + 1, j) - at(i - 1, j), at(i, j + 1) - at(i, j - 1)) / (2 * px); D[k] = hf(at(i, j)); D[k + 1] = hf(Math.min(g, 80)); D[k + 3] = hf(1); }
  const t = new T.DataTexture(D, n, n, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = wrap ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.needsUpdate = true; return MAPS[key] = { t, W, H, at: (x, z) => at(Math.floor((x + W / 2) / px), Math.floor((z + W / 2) / px)) };
}
function cuMap(sp) {
  const W = 26000, r = rng({ hum: 11, med: 23, con: 5 }[sp]), D = [], n = { hum: 74, med: 44, con: 13 }[sp], P = [];
  for (let k = 0, tries = 0; k < n && tries < 4000; tries++) { const x = (r() - 0.5) * W, z = (r() - 0.5) * W, gap = { hum: 1900, med: 2500, con: 5200 }[sp]; if (P.some(q => { const a = Math.abs(q[0] - x), b = Math.abs(q[1] - z); return Math.hypot(Math.min(a, W - a), Math.min(b, W - b)) < gap; })) continue; P.push([x, z]); k++;
    const s = 0.65 + 0.6 * r(), m = { hum: 5, med: 8, con: 15 }[sp];
    for (let i = 0; i < m; i++) { const a = r() * TAU, q = Math.sqrt(r()) * s, o = { hum: 620, med: 640, con: 1250 }[sp] * q, R = { hum: 420, med: 480, con: 780 }[sp] * s * (1.05 - 0.45 * q) * (0.7 + 0.5 * r()), h = { hum: 270, med: 1000, con: 3700 }[sp] * s * (1 - 0.72 * Math.pow(q / 1.25, 1.2)) * (0.72 + 0.4 * r()); D.push([x + Math.cos(a) * o * 1.25, z + Math.sin(a) * o, R, h]); } }
  return hmap('cu.' + sp, W, D, { hum: 2, med: 2.4, con: 2.6 }[sp], true);
}
function cbMap() {
  const r = rng(77), D = [[0, 0, 3300, 9300], [900, -500, 2500, 9700]];
  for (let i = 0; i < 46; i++) { const a = r() * TAU, q = Math.sqrt(r()); D.push([Math.cos(a) * q * 3700, Math.sin(a) * q * 3300, 900 + 700 * r(), 9200 * (1 - 0.40 * Math.pow(q, 3)) * (0.80 + 0.2 * r())]); }
  for (let i = 0; i < 26; i++) { const u = r(), x = -3600 - u * 7600; D.push([x, 700 + (r() - 0.5) * 2600 * (1.1 - u * 0.6), 650 + 500 * r(), (4600 - 3500 * u) * (0.6 + 0.5 * r())]); }                  // Flankenlinie aus jungen Türmen
  return hmap('cb', 28000, D, 2.6, false, 16);
}

/* ---------- Gemeinsamer Kopf ---------- */
const depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
const VC = { tN: { value: noiseRT.texture }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uNr: { value: 0 }, uFar: { value: 110000 }, uBoil: { value: 0 }, uGl: { value: 0 }, uHz: { value: 95000 } };
const HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD, tH; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3; uniform vec2 uNF, uRes; uniform vec3 uSun, uHaze, uO; uniform float uPix, uLow, uNr, uFar, uBoil, uGl, uHz, uFlow, uY, uH, uExt, uLs; uniform int uSteps;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Abstand zum Zellkern → runde Kuppe mit schmaler Furche
float ball(float g){ return 1.0 - (1.0 - g) * (1.0 - g); }
vec4 nz(vec3 p){ return texture(tN, p); }
void strahl(out vec3 ro, out vec3 rd, out float tMaxD){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tMaxD = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
// Rauschwürfel schräg stellen, damit an ebenen Wänden keine Reihen entstehen
vec3 dreh(vec3 p){ return vec3(p.x * 0.74 + p.y * 0.58 - p.z * 0.34, -p.x * 0.18 + p.y * 0.66 + p.z * 0.73, p.x * 0.648 - p.y * 0.478 + p.z * 0.593); }
vec2 rot(vec2 p){ return vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8); }
// Rand des Ausschnitts (Reiter Levels: jede Gattung auf ihrer Kachel), in m nach innen; n: Unruhe
float rand(vec2 r, float n){ return uM.w > 0.5 ? (1.0 - length(r / uM.xy)) * min(uM.x, uM.y) + (n - 0.5) * 1500.0 : 1e5; }
float gStep = 100.0;`;
// Licht: tau = optische Dicke zur Sonne, mu = Winkel zur Sonne, h = Höhe in der Wolke 0 … 1, ao = Abschattung in den Falten
const LICHT = `
vec3 sonne(){ return mix(vec3(1.0, 0.975, 0.93), vec3(1.0, 0.66, 0.40), uLow); }
vec3 licht(float tau, float mu, float h, float ao){ float ms = 0.55 * exp(-tau * 0.16) + 0.45 / (1.0 + 0.09 * tau), ph = 0.92 + 0.5 * pow(max(mu, 0.0), 5.0) * exp(-tau * 0.12) + 0.10 * mu * mu;
  vec3 amb = mix(mix(vec3(0.27, 0.30, 0.34), vec3(0.25, 0.22, 0.27), uLow), mix(vec3(0.36, 0.44, 0.56), vec3(0.36, 0.35, 0.46), uLow), h); return sonne() * ms * ph * 0.76 * mix(0.8, 1.0, ao) + amb * ao * 0.76; }`;
// Marsch mit übersprungenem leerem Raum; beim Eintritt wird die Oberfläche durch Halbieren gesucht, sonst zeichnen die Schritte Stufen; LIT = Zeile, die aus p die Farbe c rechnet
const march = lit => `
vec4 lauf(vec3 ro, vec3 rd, float tD, out float tw){
  vec3 bn = vec3(uO.x - uM.x, uB.x, uO.z - uM.y), bx = vec3(uO.x + uM.x, uB.y, uO.z + uM.y), iv = 1.0 / (rd + vec3(1e-7)), ta = (bn - ro) * iv, tb = (bx - ro) * iv, t0 = min(ta, tb), t1 = max(ta, tb);
  float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), min(tD, uFar)); tw = 1e6; if (tf <= tn) return vec4(0.0);
  tf = min(tf, tn + uB.z); gStep = (tf - tn) / float(uSteps); vec3 L = normalize(uSun), C = vec3(0.0); float mu = dot(rd, L), j = h12(gl_FragCoord.xy), t = tn + gStep * j * uB.w, Tr = 1.0, tm = 0.0, wm = 0.0, ts = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 260; i++) { if (i >= uSteps * 2 || t > tf || Tr < 0.015) break; vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y; continue; } float dt = d.y; if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + dt * j); continue; } t = max(tn, t - dt * j); continue; }
    dt = min(dt, tf - t + 0.01); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { tau += den(p + L * s1 * (0.35 + 0.8 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; }';   // Abstand der Proben gestreut, damit Schatten weich auslaufen

/* ---------- Dichten ---------- */
// Haufenwolke. uP1 = (Kartenbreite, Höhenfaktor, Ausschlag, Randbreite)
const D_HEAP = `
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; r.x -= uFlow; float y = p.y - uY, A = uP1.z; vec4 wp = nz(dreh(vec3(r.x, p.y * 0.8, r.z)) / (A * 15.0)); vec4 m = texture(tH, (r.xz + (wp.ra - 0.5) * A * 1.8) / uP1.x + 0.5); float s = m.r < 0.0 ? -length(vec2(m.r, max(y, 0.0))) : (m.r * uP1.y - y) / sqrt(1.0 + m.g * m.g * uP1.y * uP1.y); s = min(s, y + 40.0);
  if (uM.w > 0.5) s = min(s, rand(p.xz - uO.xz, 0.5)); if (s < -A) return vec2(0.0, max((-s - A * 0.6) * 0.75, 25.0));
  vec3 w = dreh(vec3(r.x, p.y - uBoil, r.z)); vec4 a = nz(w / (A * 7.5)); float b = (ball(a.g) - 0.75) * A * 1.35 + (a.r - 0.5) * A * 1.0; if (q > 0) { vec4 c = nz(w.zxy / (A * 3.1) + 0.37); b += (ball(c.a) - 0.75) * A * 0.45; if (q > 1) { b += (c.b - 0.5) * A * 0.24; if (t < 7000.0) b += (nz(w.yzx / (A * 0.75)).a - 0.5) * A * 0.14 * smoothstep(7000.0, 3500.0, t); } }
  float d = min(s + b, y + (a.r - 0.5) * 50.0); if (d <= 0.0) return vec2(0.0, max(-d * 0.55, 9.0 + t * uPix * 1.4)); return vec2(uExt * smoothstep(0.0, uP1.w, d), max(uP1.w * 0.6, t * uPix * 1.6)); }`;
// Gewitterwolke. uP1 wie oben, uP2 = (Amboss 0 … 1, Mamma, Regen, Höhe des Ambosses)
const D_CB = `
// Höhenkarte weich abgetastet (kubischer B-Spline aus vier Zugriffen), sonst zeigen die steilen Wände waagrechte Stufen
vec4 karte(vec2 u){ u = u * ${MAPN}.0 - 0.5; vec2 f = fract(u), i = u - f, a = 1.0 - f, w0 = a * a * a / 6.0, w3 = f * f * f / 6.0, w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f), w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / ${MAPN}.0, h1 = (i + 1.5 + w3 / g1) / ${MAPN}.0;
  return (texture(tH, h0) * g0.x + texture(tH, vec2(h1.x, h0.y)) * g1.x) * g0.y + (texture(tH, vec2(h0.x, h1.y)) * g0.x + texture(tH, h1) * g1.x) * g1.y; }
float amb(vec3 r, float y, vec4 a){ vec2 e = vec2(r.x - 3600.0, r.z + 300.0); float g = length(e / vec2(r.x > 3600.0 ? 12800.0 : 7800.0, 6900.0)) + (a.r - 0.5) * 0.34, top = uP2.w - 260.0 * g * g, th = mix(4200.0, 480.0, smoothstep(0.05, 0.95, g)), ym = top - th * 0.5; float s = th * 0.5 - abs(y - ym); return g > 1.0 ? min(s, (1.0 - g) * 7000.0) : s; }
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; float y = p.y - uY, A = uP1.z; vec4 wp = nz(dreh(vec3(r.x, p.y * 0.8, r.z)) / (A * 15.0)); vec4 m = karte((r.xz + (wp.ra - 0.5) * A * 0.9) / uP1.x + 0.5); float s = m.r < 0.0 ? -length(vec2(m.r, max(y, 0.0))) : (m.r * uP1.y - y) / sqrt(1.0 + m.g * m.g * uP1.y * uP1.y); s = min(s, y + 60.0);
  vec3 w = dreh(vec3(r.x, p.y - uBoil, r.z)); vec4 a = nz(w / (A * 7.5)); float hoch = smoothstep(0.55, 0.95, y / uP2.w) * uP2.x, x = 0.0, st = 1e5;
  if (s > -A * 1.3) { float b = (ball(a.g) - 0.75) * A * 1.3 + (ball(wp.g) - 0.75) * A * 2.8 + (a.r - 0.5) * A * 0.9; if (q > 0) { vec4 c = nz(w.zxy / (A * 3.1) + 0.37); b += (ball(c.a) - 0.75) * A * 0.45; if (q > 1) b += (max(c.b, 0.3) - 0.5) * A * 0.24 + (nz(w.yzx / (A * 0.8)).a - 0.5) * A * 0.13; } b *= 1.0 - 0.55 * hoch;
    float d = min(s + b, y + (a.r - 0.5) * 90.0), W = mix(uP1.w, 420.0, hoch); if (d > 0.0) { x = uExt * mix(1.0, 0.4, hoch) * smoothstep(0.0, W, d); st = max(uP1.w * 0.6, t * uPix * 1.6); } else st = max(-d * 0.55, 20.0 + t * uPix * 1.4); } else st = (-s - A * 0.7) * 0.75;
  if (uP2.x > 0.0 && y > uP2.w - 4700.0) { vec4 e = nz(vec3(r.x / 21000.0, y / 9000.0, r.z / 5200.0)); float sa = amb(r, y, e); if (sa > -900.0) { vec2 pol = r.xz - vec2(900.0, -300.0); float an = atan(pol.y, pol.x), le = length(pol); vec4 f = nz(vec3(an * 1.9, le / 16000.0, y / 6500.0)); sa += (f.r - 0.5) * 620.0 + (e.a - 0.5) * 200.0;
      if (q > 1) sa += (nz(vec3(an * 6.0, le / 6000.0, y / 2600.0) + 0.3).r - 0.5) * 300.0; if (uP2.y > 0.0) { float un = smoothstep(uP2.w - 700.0, uP2.w - 1500.0, y); vec4 mm = nz(vec3(r.x / 4200.0, 0.27, r.z / 4200.0)); sa += un * uP2.y * ((mm.g - 0.42) * 1750.0); }
      if (sa > 0.0) { x = max(x, uExt * mix(0.30, 0.55, uP2.y) * smoothstep(0.0, mix(520.0, 120.0, uP2.y), sa)); st = min(st, max(mix(90.0, 45.0, uP2.y), t * uPix * 1.6)); } else st = min(st, max(-sa * 0.45, 40.0 + t * uPix * 1.4)); } else st = min(st, -sa * 0.6); } else if (uP2.x > 0.0) st = min(st, max(60.0, abs(uP2.w - 4700.0 - y) * 0.9 + 60.0));
  if (y < 120.0 && uP2.z > 0.0) { float g = length((r.xz - vec2(500.0, 0.0)) / vec2(3000.0, 2600.0)); if (g < 1.25) { float l = nz(vec3((r.x + y * 0.18) / 2600.0, 0.4 + y / 30000.0, r.z / 2600.0)).r; x = max(x, uP2.z * smoothstep(1.15, 0.45, g + (l - 0.5) * 0.8) * (0.35 + 1.5 * smoothstep(0.40, 0.68, l))); st = min(st, max(110.0, t * uPix * 2.0)); } else st = min(st, (g - 1.2) * 2400.0 + 60.0); }
  return vec2(x, x > 0.0 ? st : max(st, 12.0)); }`;
// Ballen und Walzen. uP1 = (Zellgrösse, Schwelle, Anteil, Randbreite), uP2 = (Streckung x, z, Flecken, Türmchen), uP3 = (Grösse der Flecken, Ausschlag, –, –)
const D_CELL = `
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; float n0 = nz(vec3(r.xz / 9000.0, 0.7)).r, ra = rand(r.xz, n0); r.x -= uFlow; float ym = uY + uH * 0.42, y = p.y - ym, hm = uH * 0.5, up = hm * (1.0 + uP2.w * 4.2); float aus = max(-hm * 1.35 - y, y - up * 1.25); if (aus > 0.0) return vec2(0.0, aus + 2.0); if (ra < -400.0) return vec2(0.0, -ra * 0.6);
  vec2 g = rot(r.xz) * uP2.xy, L = vec2(uP1.x * 5.0); vec4 big = nz(vec3(r.xz / uP3.x, 0.31)), wv = nz(vec3(g / (L * 2.7), 0.77)); g += (vec2(wv.r, wv.a) - 0.5) * uP1.x * 0.9; float c1 = nz(vec3(g / L, 0.13 + p.y / uP1.x * 0.02)).g, c2 = nz(vec3(rot(g) / (L * 1.23), 0.61)).g, c = mix(c1, c2, smoothstep(0.44, 0.56, wv.r));
  float k = (c - uP1.y) * uP1.z + (big.r - 0.5) * uP2.z; k = min(k, ra / 500.0); float h = hm * clamp(k, -1.0, 1.0); if (y > 0.0 && uP2.w > 0.0) { float tu = smoothstep(0.38, 0.72, nz(vec3(g / (L * 0.8), 0.45)).g + (nz(vec3(g / L, p.y / 2600.0)).r - 0.5) * 0.7) * smoothstep(0.0, 0.4, k); h *= 1.0 + 3.6 * uP2.w * tu; }
  float s = (h - abs(y)) * 0.8, A = uP3.y; vec3 w = vec3(r.x, p.y - uBoil * 0.4, r.z); if (q > 0 && s > -A * 1.2) { vec4 a = nz(w / (A * 7.0)); s += (a.a - 0.5) * A * 0.9 + (a.r - 0.5) * A * 1.9; if (q > 1 && t < A * 220.0) { vec4 e = nz(w.zxy / (A * 2.4)); s += (e.a - 0.5) * A * 0.35 + (e.r - 0.5) * A * 0.7; } }
  float vol = uP1.w; if (s <= 0.0) return vec2(0.0, max(min(-s * 0.7, uP1.x * 0.16), 4.0 + t * uPix * 1.3)); return vec2(uExt * smoothstep(0.0, vol, s), max(vol * 0.45, t * uPix * 1.6)); }`;
// Linsenwolke einer Leewelle: gestapelte, glatte Teller, quer zum Wind gestreckt
const D_LENS = `
float teller(vec3 r, vec3 c, vec3 e){ vec3 d = r - c; d.y += d.x * d.x / (e.x * 9.0) * 1.0 + d.z * d.z / (e.z * 14.0); float a = 1.0 - pow(abs(d.x / e.x), 2.2) - pow(abs(d.z / e.z), 2.4); return a < 0.0 ? -length(vec2((sqrt(1.0 - a) - 1.0) * min(e.x, e.z), max(abs(d.y) - 30.0, 0.0))) : e.y * a * (d.y > 0.0 ? 1.0 : 0.38) - abs(d.y); }
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; r.y = p.y - uY; float s = teller(r, vec3(0.0, 0.0, 0.0), vec3(1900.0, 330.0, 4300.0)); s = max(s, teller(r, vec3(150.0, 420.0, 100.0), vec3(1450.0, 260.0, 3300.0))); s = max(s, teller(r, vec3(260.0, 760.0, 250.0), vec3(950.0, 210.0, 2300.0)));
  s = max(s, teller(r, vec3(-8200.0, 150.0, 900.0), vec3(1500.0, 260.0, 3600.0))); s = max(s, teller(r, vec3(-8000.0, 500.0, 1000.0), vec3(1000.0, 190.0, 2500.0))); s = max(s, teller(r, vec3(8300.0, -100.0, -700.0), vec3(1300.0, 220.0, 3300.0))); s = max(s, teller(r, vec3(16200.0, 100.0, 300.0), vec3(1100.0, 180.0, 2800.0)));
  if (uM.w > 0.5) s = min(s, rand(r.xz, 0.5)); if (s < -160.0) return vec2(0.0, (-s - 90.0) * 0.8); if (q > 0) { vec4 a = nz(vec3(r.x / 5200.0, r.y / 520.0, r.z / 9000.0)); s += (a.r - 0.5) * 60.0; if (q > 1) s += (nz(vec3(r.x / 1500.0, r.y / 900.0, r.z / 3800.0)).r - 0.5) * 40.0; }
  if (s <= 0.0) return vec2(0.0, max(-s * 0.6, 8.0 + t * uPix * 1.3)); return vec2(uExt * smoothstep(0.0, uP1.w, s), max(22.0, t * uPix * 1.6)); }`;
// Schicht. uP1 = (Fasern, Kontrast, Rand unten, Bedeckung), uP2 = (Regen 1/m, Fetzen, Streckung x, z), uP3 = (Halo, Sonne, Korngrösse, –)
const D_LAYER = `
float dick(vec2 r){ return nz(vec3(r / 17000.0, 0.21)).r * 0.65 + nz(vec3(r / 6100.0, 0.83)).r * 0.35; }
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; float n0 = nz(vec3(r.xz / 9000.0, 0.7)).r, ra = uM.w > 0.5 ? rand(r.xz, 0.5) + (nz(vec3(r.x / 3600.0, p.y / 6000.0, r.z / 3600.0)).r - 0.5) * 2600.0 : 1e5; if (ra < 0.0) return vec2(0.0, max(gStep * 0.7, -ra * 0.5)); r.x -= uFlow; float h = (p.y - uY) / uH, x = 0.0, st = max(gStep, 14.0), sm = smoothstep(0.0, 900.0, ra);
  float G = uP3.z; vec4 wv = nz(vec3(r.xz / 7300.0, 0.4)); vec3 g3 = vec3((rot(r.xz) + (wv.ra - 0.5) * G * 0.45) * uP2.zw / G, p.y / G * 1.3).xzy; vec4 a = nz(g3); float zi = (a.r - 0.5) * uP1.z; if (h > -0.6 && h < 1.1) { float g = smoothstep(0.0, 0.10 + uP1.z * 0.25, h + zi) * smoothstep(1.0, 0.90, h - zi * 0.3), k = 1.0; if (q > 0) { float f = a.r * 0.55 + nz(g3.zyx * 2.9 + 0.4).r * 0.45; k = mix(1.0, smoothstep(0.30, 0.72, f) * 1.7, uP1.x); }
    float D = dick(r.xz); k *= mix(1.0, clamp((D - 0.30) * 3.6, 0.12, 2.2), uP1.y); if (uP1.w < 1.0) { float cv = clamp((a.r * 0.6 + a.a * 0.22 + D * 0.45 - (1.05 - uP1.w * 0.62)) * 7.0, 0.0, 1.0); k *= cv; } x = uExt * g * k * sm; st = min(st, max(uH * 0.09, t * uPix * 2.0)); if (uExt > 0.006) st = min(st, max(26.0, t * 0.035)); }
  if (uP2.x > 0.0 && h < 0.03) { float l = nz(vec3((r.x + (uY - p.y) * 0.3) / 2300.0, 0.5 + p.y / 26000.0, r.z / 2300.0)).r; x = max(x, uP2.x * sm * (0.35 + 1.5 * smoothstep(0.38, 0.70, l))); }
  if (uP2.y > 0.0 && h < 0.02) { float yy = p.y - (uY - 210.0); vec4 b = nz(vec3(r.x / 1500.0, p.y / 760.0, r.z / 1500.0)), c = nz(vec3(r.x / 420.0, p.y / 420.0, r.z / 420.0)); float s = b.r * 0.62 + c.a * 0.26 + c.r * 0.2 + (n0 - 0.5) * 0.6 - 0.60 - pow(abs(yy) / 170.0, 2.0) * 0.28; if (s > 0.0) x = max(x, uP2.y * 0.02 * smoothstep(0.0, 0.10, s) * sm); if (abs(yy) < 230.0) st = min(st, max(24.0, t * 0.012)); }
  return vec2(x, st); }
float ueber(vec3 p){ float h = clamp((p.y - uY) / uH, 0.0, 1.0); return min(uExt * max(rand(p.xz - uO.xz, 0.5), 0.0) * 1.3 + 5.0, 1.0 * uExt * uH * (1.0 - h) / max(uSun.y, 0.25) * mix(1.0, clamp((dick(p.xz - uO.xz - vec2(uFlow, 0.0)) - 0.30) * 3.6, 0.2, 2.0), uP1.y)); }`;
// Federwolke. uP1 = (Verzug m, Schwelle, Haken 0/1, Dichte der Flecken), uP2 = (Faserbreite, Länge, –, –)
const D_CI = `
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; float n0 = nz(vec3(r.xz / 9000.0, 0.7)).r, ra = rand(r.xz, n0); if (ra < 0.0) return vec2(0.0, max(gStep, -ra * 0.5)); r.x -= uFlow; float u = (uY + uH - p.y) / uH; if (u < 0.0 || u > 1.0) return vec2(0.0, gStep);
  vec4 wa = nz(vec3(r.xz / 21000.0, 0.15)); vec2 g = vec2(r.x + uP1.x * (0.25 * u + u * u * 0.9), r.z + 500.0 * u * (wa.g - 0.3)); g += (vec2(wa.r, wa.a) - 0.5) * vec2(2600.0, uP2.w); float fw = uP2.x;
  vec4 pa = nz(vec3(g / vec2(52000.0, 12000.0), 0.55)); float hd = uP1.z > 0.5 ? smoothstep(0.44, 0.70, nz(vec3(g / vec2(9000.0, 5200.0), 0.33)).g) : 1.0, len = clamp(0.35 + (nz(vec3(g.x / 7000.0, 0.9, g.y / (fw * 9.0))).r - 0.42) * uP2.y, 0.08, 1.0);
  float f = nz(vec3(g.x / uP2.z, 0.37 + u * 0.05, g.y / (fw * 8.0))).r * 0.55 + nz(vec3(g.x / (uP2.z * 0.45), 0.71 + u * 0.08, g.y / (fw * 3.0))).r * 0.32 + (q > 1 ? nz(vec3(g.x / (uP2.z * 0.22), 0.2, g.y / (fw * 1.1))).r : 0.5) * 0.12;
  float k = f + (pa.r - 0.5) * uP1.w, d = smoothstep(uP1.y, uP1.y + 0.24, k) * smoothstep(len, len * 0.35, u) * smoothstep(0.0, 0.07, u) * hd; d *= 0.6 + 1.3 * exp(-u * 7.0) * uP1.z + 0.4 * (1.0 - u); return vec2(uExt * d * smoothstep(0.0, 1500.0, ra), gStep); }`;
const EIS = 'float a = 0.5 + 0.45 * pow(max(mu, 0.0), 6.0) + 0.35 * pow(max(mu, 0.0), 30.0); c = sonne() * (0.72 + 0.55 * a) * 0.90 + mix(vec3(0.10, 0.13, 0.19), vec3(0.10, 0.09, 0.14), uLow);';
const KIND = {
  heap: { d: D_HEAP, lit: TAPS + ' c = licht(tau, mu, clamp((p.y - uY) / uH, 0.0, 1.0), clamp(1.0 - 0.05 * ts, 0.75, 1.0));', steps: [84, 60] },
  cb: { d: D_CB, lit: TAPS + ' float hh = clamp((p.y - uY) / uH, 0.0, 1.0); tau += (1.0 - hh) * 3.0 * smoothstep(0.35, 0.0, hh); c = licht(tau * 0.7, mu, hh, 0.95); if (p.y < uY - 60.0) c = mix(vec3(0.40, 0.44, 0.50), vec3(0.46, 0.38, 0.38), uLow); c = mix(c, vec3(0.62, 0.72, 1.0) * 1.2, uGl * exp(-length((p - uO - vec3(300.0, uY + 1400.0 - uO.y, 0.0)) / vec3(2600.0, 2300.0, 2600.0))));', steps: [90, 64] },
  cell: { d: D_CELL, lit: TAPS + ' c = licht(tau * uP3.z, mu, clamp((p.y - uY) / uH, 0.0, 1.0), 1.0) * 0.88;', steps: [76, 54] },
  lens: { d: D_LENS, lit: TAPS + ' c = licht(tau * 2.2, mu, clamp(0.35 + (p.y - uY) / 1800.0, 0.0, 1.0), 0.96) * 0.95;', steps: [80, 56] },
  // Schicht: Licht von oben nach dem Zweistrom-Modell, damit eine dicke Schicht unten dunkel und eine dünne hell ist
  layer: { d: D_LAYER, lit: 'float tu = ueber(p), hh = clamp((p.y - uY) / uH, 0.0, 1.0), T2 = 0.17 + 0.83 / (1.0 + 0.055 * tu); vec3 kl = mix(vec3(0.80, 0.86, 0.95), vec3(0.88, 0.70, 0.62), uLow); c = kl * T2 * mix(0.80, 0.98, hh * hh) + sonne() * 0.12 * exp(-tu * 0.25) * hh + vec3(0.035, 0.04, 0.05); if (uP3.x > 0.0) { ' + EIS + ' c *= uM.w > 0.5 ? 1.12 : mix(0.96, 0.80, smoothstep(-0.02, 0.25, rd.y)); }',
    end: `if (uP3.x > 0.0) { float w = acos(clamp(mu, -1.0, 1.0)) * 57.2958, e = w - 21.7; vec3 hl = vec3(exp(-pow(e / 0.55, 2.0)), exp(-pow((e - 0.55) / 0.65, 2.0)), exp(-pow((e - 1.05) / 0.85, 2.0))) * vec3(1.0, 0.88, 0.80); hl *= e > 0.0 ? 1.0 : 1.0; hl += vec3(0.62) * exp(-max(e - 0.6, 0.0) / 3.2) * step(0.6, e); C += hl * uP3.x * al * 0.40; C *= 1.0 - 0.10 * smoothstep(21.5, 20.0, w) * al; }
if (uP3.y > 0.0) { float tq = ts, a0 = exp(-tq * 0.18) * uP3.y; C += sonne() * a0 * (0.85 * pow(max(mu, 0.0), 900.0) + 0.42 * pow(max(mu, 0.0), 140.0) + 0.16 * pow(max(mu, 0.0), 22.0)) * al; }`, steps: [60, 44] },
  ci: { d: D_CI, lit: EIS, steps: [64, 46] },
};
const PROG = {}, volScene = new T.Scene(), VOLS = [], blend = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const UNI = ['uB', 'uM', 'uP1', 'uP2', 'uP3'];
// Eine Wolke: o.kind, o.y (Untergrenze), o.h (Dicke), o.ext, o.p1 … p3, o.box (unterster und oberster Punkt), o.path (längster Weg), o.tile = [Mitte x, z, Halbachse x, z]
function volume(o) {
  const K = KIND[o.kind], U = Object.assign({}, VC), v4 = a => new T.Vector4(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0), t = o.tile, c = o.c || [0, 0];
  Object.assign(U, { tH: { value: o.map ? o.map.t : null }, uO: { value: V(t ? t[0] : c[0], 0, t ? t[1] : c[1]) }, uM: { value: v4(t ? [t[2], t[3], 0, 1] : [o.half || 2e5, o.half || 2e5, 0, 0]) }, uB: { value: v4([o.box[0], o.box[1], o.path || 1e6, /layer|ci/.test(o.kind) ? 1 : 0]) }, uFlow: { value: 0 }, uY: { value: o.y }, uH: { value: o.h }, uExt: { value: o.ext }, uLs: { value: o.ls || 40 }, uP1: { value: v4(o.p1 || []) }, uP2: { value: v4(o.p2 || []) }, uP3: { value: v4(o.p3 || []) }, uSteps: { value: K.steps[COARSE ? 1 : 0] } });
  const src = HEAD + LICHT + K.d + march(K.lit).replace('ENDE', K.end || ''), mat = f => new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: FULL_VS, fragmentShader: src + f }, blend));
  const m = new T.Mesh(QUAD, mat('void main(){ vec3 ro, rd; float tD, tw; strahl(ro, rd, tD); vec4 c = lauf(ro, rd, tD, tw); if (c.a < 0.003) discard; gl_FragColor = c; }')); m.frustumCulled = false; m.visible = false; volScene.add(m);
  const X = { m, U, o, mat, near: null }; VOLS.push(X); return X;
}
// Zusammensetzen: das Volumenbild über das fertige Bild legen
const compS = new T.Scene(), compM = new T.Mesh(QUAD, new T.ShaderMaterial({ uniforms: { t: { value: volRT.texture }, uP: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * 0.32; c += (texture2D(t, vUv + uP * vec2(0.8, 0.3)) + texture2D(t, vUv + uP * vec2(-0.8, -0.3)) + texture2D(t, vUv + uP * vec2(-0.3, 0.8)) + texture2D(t, vUv + uP * vec2(0.3, -0.8))) * 0.17; if (c.a < 0.002) discard; gl_FragColor = c; }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); compM.frustumCulled = false; compS.add(compM);
let volScale = COARSE ? 0.42 : 0.55;
function sizeVol(w, h) { const k = Math.min(renderer.getPixelRatio() * volScale, 1500 / Math.max(w, h)), a = Math.max(4, Math.round(w * k)), b = Math.max(4, Math.round(h * k)); depthRT.setSize(a, b); volRT.setSize(a, b); VC.uRes.value.set(a, b); compM.material.uniforms.uP.value.set(1 / a, 1 / b); }
camera.layers.enable(1); const overScene = new T.Scene();                                                       // overScene: Linien und Marken über den Wolken

/* ---------- Schatten der Wolken am Boden: Karte von 60 km Seitenlänge, einmal je Himmel gerechnet ---------- */
const shRT = new T.WebGLRenderTarget(256, 256, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), SHW = 60000, probeRT = new T.WebGLRenderTarget(1, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }), one = new T.Scene(), oneM = new T.Mesh(QUAD); oneM.frustumCulled = false; one.add(oneM); terrU.tS.value = shRT.texture; const shC = new T.Vector2();
const MULT = { transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.SrcAlphaFactor };
function bakeShadow() {
  renderer.setRenderTarget(shRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); for (const v of VOLS) { if (!v.m.visible) continue; if (!v.sh) { v.U.uShC = { value: shC }; v.sh = v.mat('uniform vec2 uShC; void main(){ vec2 q = (gl_FragCoord.xy / 256.0 - 0.5) * ' + SHW.toFixed(1) + ' + uShC; vec3 L = normalize(uSun), a = vec3(q.x, 425.0, q.y); float y0 = max(uB.x, 425.0), s = (uB.y - y0) / L.y / 36.0, x = 0.0; gStep = s; a += L * (y0 - 425.0) / L.y; for (int i = 0; i < 36; i++) { x += den(a + L * s * (float(i) + 0.5), 20000.0, 0).x * s; } gl_FragColor = vec4(vec3(exp(-x * 0.35)), 1.0); }'); Object.assign(v.sh, MULT); } oneM.material = v.sh; renderer.render(one, compC); }
  renderer.setClearColor(0, 0); renderer.setRenderTarget(null);
}
/* ---------- Dichte am Flugzeug: dieselbe Formel, ein Bildpunkt ---------- */
const probeB = new Uint8Array(4), probeU = { value: V(0, 0, 0) };
function probe(p) {
  probeU.value.copy(p); let x = 0; for (const v of VOLS) { if (!v.m.visible) continue; if (!v.pr) { v.U.uPt = probeU; v.pr = v.mat('uniform vec3 uPt; void main(){ gStep = 30.0; float x = 0.0; for (int i = 0; i < 4; i++) x += den(uPt + vec3(float(i) * 12.0 - 18.0, 0.0, 0.0), 50.0, 2).x * 0.25; gl_FragColor = vec4(clamp((log2(max(x, 1e-6)) + 20.0) / 16.0, 0.0, 1.0), 0.0, 0.0, 1.0); }'); v.pr.uniforms = v.U; v.pr.blending = T.NoBlending; } oneM.material = v.pr; renderer.setRenderTarget(probeRT); renderer.render(one, compC); renderer.readRenderTargetPixels(probeRT, 0, 0, 1, 1, probeB); if (probeB[0] > 1) x = Math.max(x, Math.pow(2, probeB[0] / 255 * 16 - 20)); }
  renderer.setRenderTarget(null); return x;
}
function draw() {
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uLow.value = DAY.low;
  const on = VOLS.filter(v => v.m.visible); if (on.length > 1) { for (const v of on) { const O = v.U.uO.value, y = (v.o.box[0] + v.o.box[1]) / 2, dy = Math.max(v.o.box[0] - camera.position.y, camera.position.y - v.o.box[1], 0); v.k = v.o.tile ? camera.position.distanceTo(_t.set(O.x, y, O.z)) : dy; } on.sort((a, b) => b.k - a.k).forEach((v, i) => { v.m.renderOrder = i; }); }
  sky.visible = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; const tv = TREES.visible; TREES.visible = false; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; TREES.visible = tv; camera.layers.enable(1); sky.visible = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); renderer.render(overScene, camera);
}
