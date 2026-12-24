// Wolken, Nebel und Regen als echte Volumen (Dejans Regel: nie Wolken aus Kugeln), nach wolkenatlas/src/js/40-volumen.js: ein Strahl läuft durch die Dichte.
//   ZELLEN  Sc       Schicht aus Ballen, mit Lücken
//   SCHICHT Cs As St Nebel und Regenschauer
// Neu ist optik(): Sie legt das Licht der Ringe und Bögen auf die Teilchen der Wolke. Die Winkelverteilung kommt aus den Tabellen in 35-licht.js.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.HALO_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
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

/* ---------- Gemeinsamer Kopf ---------- */
const depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
const VC = { tN: { value: noiseRT.texture }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uNr: { value: 0 }, uFar: { value: 110000 }, uBoil: { value: 0 }, uGl: { value: 0 }, uHz: { value: 95000 } }; Object.assign(VC, OPT, acU);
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
float gStep = 100.0;
uniform sampler2D tM, tR, tP, tA; uniform vec4 uW, uOp; uniform float uDim; vec3 gR; uniform vec3 uEye, uAc, uAx, uAy; uniform float uAn;
vec3 sonneO(){ return mix(vec3(1.0, 0.975, 0.93), vec3(1.0, 0.72, 0.46), uLow); }
// Schatten des Flugzeugs: Der Halbschatten wächst mit dem Abstand (Sonne 0,53° breit)
float schattenA(vec3 p, vec3 L){ if (uAn < 0.5) return 0.0; vec3 q = p - uAc; float s = -dot(q, L); if (s < 0.0) return 0.0; vec2 u = vec2(dot(q, uAx), dot(q, uAy)); float w = s * 0.0093; if (max(abs(u.x), abs(u.y)) > 45.0 + w) return 0.0; float l = log2(max(w * 0.55 / 0.352, 1.0)), x = 0.0;
  for (int k = 0; k < 8; k++) { float a = float(k) * 0.7854, r = w * (k % 2 == 0 ? 0.22 : 0.40); vec2 v = (u + vec2(cos(a), sin(a)) * r) / 90.0 + 0.5; x += textureLod(tA, clamp(v, 0.0, 1.0), l).a * step(max(abs(v.x - 0.5), abs(v.y - 0.5)), 0.5); } return x / 8.0; }
// Licht der Ringe: uW = (Tropfen, Eis regellos, Eis ausgerichtet, Verstärkung), uOp = (1: vom Auge uEye aus gerechnet, Dämpfung, Regen: Südrand z, Untergrenze)
vec3 ringe(vec3 d, vec3 L){ float a = atan(length(cross(d, L)), dot(d, L)) * 57.29578; vec3 P = vec3(0.0); if (uW.x > 0.0) P += uW.x * textureLod(tM, vec2(((a < 15.0 ? a / 60.0 : a > 165.0 ? 0.75 + (a - 165.0) / 60.0 : 0.25 + (a - 15.0) / 300.0) * 767.0 + 0.5) / 768.0, 0.5), 0.0).rgb; if (uW.y > 0.0) P += uW.y * textureLod(tR, vec2(a / 180.0, 0.5), 0.0).rgb;
  if (uW.z > 0.0) { vec2 h = normalize(d.xz + vec2(1e-6)), s = normalize(L.xz); float az = atan(abs(h.x * s.y - h.y * s.x), dot(h, s)) * 0.3183099; P += uW.z * textureLod(tP, vec2(clamp(az, 0.001, 0.999), asin(clamp(d.y, -1.0, 1.0)) * 0.3183099 + 0.5), 0.0).rgb; } return P; }
// weich begrenzt, damit helle Ringe ihre Farbe behalten
vec3 weich(vec3 x){ x = max(x, 0.0); float m = max(max(x.r, x.g), max(x.b, 1e-5)); return x * (1.0 - exp(-m)) / m; }
vec3 optik(vec3 C, float al, vec3 p, vec3 rd, float ts, vec3 L){ C *= uDim; if (uOp.w > 0.0) return C; vec3 P = min(ringe(uOp.x > 0.5 ? normalize(p - uEye) : rd, L), vec3(4e3));
  float sh = schattenA(p, L); C *= 1.0 - 0.62 * sh; return C + sonneO() * weich(P * uW.w) * al * exp(-ts * uOp.y) * (1.0 - 0.9 * sh); }
// Regen: Das Licht der Bögen entsteht an jedem Punkt des Strahls, den die Sonne unter der Wolke hindurch erreicht
vec3 regen(vec3 p, vec3 L){ return sonneO() * weich((uOp.x > 0.5 ? ringe(normalize(p - uEye), L) : gR) * uW.w) * smoothstep(-300.0, 500.0, p.z - uOp.z + (uOp.w - p.y) / max(L.y, 0.03) * L.z); }`;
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
  tf = min(tf, tn + uB.z); gStep = (tf - tn) / float(uSteps); vec3 L = normalize(uSun), C = vec3(0.0); gR = uOp.w > 0.0 && uOp.x < 0.5 ? ringe(rd, L) : vec3(0.0); float mu = dot(rd, L), j = h12(gl_FragCoord.xy), t = tn + gStep * j * uB.w, Tr = 1.0, tm = 0.0, wm = 0.0, ts = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 260; i++) { if (i >= uSteps * 2 || t > tf || Tr < 0.015) break; vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y; continue; } float dt = d.y; if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + dt * j); continue; } t = max(tn, t - dt * j); continue; }
    dt = min(dt, tf - t + 0.01); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { tau += den(p + L * s1 * (0.35 + 0.8 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; }';   // Abstand der Proben gestreut, damit Schatten weich auslaufen

/* ---------- Dichten ---------- */
// Ballen und Walzen. uP1 = (Zellgrösse, Schwelle, Anteil, Randbreite), uP2 = (Streckung x, z, Flecken, Türmchen), uP3 = (Grösse der Flecken, Ausschlag, –, –)
const D_CELL = `
vec2 den(vec3 p, float t, int q){ vec3 r = p - uO; float n0 = nz(vec3(r.xz / 9000.0, 0.7)).r, ra = rand(r.xz, n0); r.x -= uFlow; float ym = uY + uH * 0.42, y = p.y - ym, hm = uH * 0.5, up = hm * (1.0 + uP2.w * 4.2); float aus = max(-hm * 1.35 - y, y - up * 1.25); if (aus > 0.0) return vec2(0.0, aus + 2.0); if (ra < -400.0) return vec2(0.0, -ra * 0.6);
  vec2 g = rot(r.xz) * uP2.xy, L = vec2(uP1.x * 5.0); vec4 big = nz(vec3(r.xz / uP3.x, 0.31)), wv = nz(vec3(g / (L * 2.7), 0.77)); g += (vec2(wv.r, wv.a) - 0.5) * uP1.x * 0.9; float c1 = nz(vec3(g / L, 0.13 + p.y / uP1.x * 0.02)).g, c2 = nz(vec3(rot(g) / (L * 1.23), 0.61)).g, c = mix(c1, c2, smoothstep(0.44, 0.56, wv.r));
  float k = (c - uP1.y) * uP1.z + (big.r - 0.5) * uP2.z; k = min(k, ra / 500.0); float h = hm * clamp(k, -1.0, 1.0); if (y > 0.0 && uP2.w > 0.0) { float tu = smoothstep(0.38, 0.72, nz(vec3(g / (L * 0.8), 0.45)).g + (nz(vec3(g / L, p.y / 2600.0)).r - 0.5) * 0.7) * smoothstep(0.0, 0.4, k); h *= 1.0 + 3.6 * uP2.w * tu; }
  float s = (h - abs(y)) * 0.8, A = uP3.y; vec3 w = vec3(r.x, p.y - uBoil * 0.4, r.z); if (q > 0 && s > -A * 1.2) { vec4 a = nz(w / (A * 7.0)); s += (a.a - 0.5) * A * 0.9 + (a.r - 0.5) * A * 1.9; if (q > 1 && t < A * 220.0) { vec4 e = nz(w.zxy / (A * 2.4)); s += (e.a - 0.5) * A * 0.35 + (e.r - 0.5) * A * 0.7; } }
  float vol = uP1.w; if (s <= 0.0) return vec2(0.0, max(min(-s * 0.7, uP1.x * 0.16), 4.0 + t * uPix * 1.3)); return vec2(uExt * smoothstep(0.0, vol, s), max(vol * 0.45, t * uPix * 1.6)); }`;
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
const EIS = 'float a = 0.5 + 0.45 * pow(max(mu, 0.0), 6.0) + 0.35 * pow(max(mu, 0.0), 30.0); c = sonne() * (0.72 + 0.55 * a) * 0.90 + mix(vec3(0.10, 0.13, 0.19), vec3(0.10, 0.09, 0.14), uLow);';
const KIND = {
  cell: { d: D_CELL, lit: TAPS + ' c = licht(tau * uP3.z, mu, clamp((p.y - uY) / uH, 0.0, 1.0), 1.0) * 0.88;', steps: [76, 54] },
  // Schicht: Licht von oben nach dem Zweistrom-Modell, damit eine dicke Schicht unten dunkel und eine dünne hell ist
  layer: { d: D_LAYER, lit: 'float tu = ueber(p), hh = clamp((p.y - uY) / uH, 0.0, 1.0), T2 = 0.17 + 0.83 / (1.0 + 0.055 * tu); vec3 kl = mix(vec3(0.80, 0.86, 0.95), vec3(0.88, 0.70, 0.62), uLow); c = kl * T2 * mix(0.80, 0.98, hh * hh) + sonne() * 0.12 * exp(-tu * 0.25) * hh + vec3(0.035, 0.04, 0.05); if (uP3.x > 0.0) { ' + EIS + ' c *= uM.w > 0.5 ? 1.12 : mix(0.96, 0.80, smoothstep(-0.02, 0.25, rd.y)); if (rd.y < 0.0) { vec2 e = p.xz - uO.xz - vec2(uFlow, 0.0); float fl = nz(vec3(rot(e) * vec2(1.0, 0.45) / 6400.0, 0.37)).r * 0.6 + nz(vec3(rot(e) * vec2(1.0, 0.5) / 2100.0, 0.71)).r * 0.4; c *= mix(vec3(1.0), mix(vec3(0.60, 0.69, 0.82), vec3(1.10, 1.09, 1.07), smoothstep(0.36, 0.62, fl)), smoothstep(0.0, -0.12, rd.y)); } } if (uOp.w > 0.0 && p.y < uY) c += regen(p, L);',
    steps: [60, 44] },
};
const volScene = new T.Scene(), VOLS = [], blend = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const UNI = ['uB', 'uM', 'uP1', 'uP2', 'uP3'];
// Eine Wolke: o.kind, o.y (Untergrenze), o.h (Dicke), o.ext, o.p1 … p3, o.box (unterster und oberster Punkt), o.path (längster Weg), o.tile = [Mitte x, z, Halbachse x, z]
function volume(o) {
  const K = KIND[o.kind], U = Object.assign({}, VC), v4 = a => new T.Vector4(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0), t = o.tile, c = o.c || [0, 0];
  Object.assign(U, { tH: { value: null }, uO: { value: V(t ? t[0] : c[0], 0, t ? t[1] : c[1]) }, uM: { value: v4(t ? [t[2], t[3], 0, 1] : [o.half || 2e5, o.half || 2e5, 0, 0]) }, uB: { value: v4([o.box[0], o.box[1], o.path || 1e6, /layer/.test(o.kind) ? 1 : 0]) }, uFlow: { value: 0 }, uY: { value: o.y }, uH: { value: o.h }, uExt: { value: o.ext }, uLs: { value: o.ls || 40 }, uP1: { value: v4(o.p1 || []) }, uP2: { value: v4(o.p2 || []) }, uP3: { value: v4(o.p3 || []) }, uSteps: { value: K.steps[COARSE ? 1 : 0] } });
  const src = HEAD + LICHT + K.d + march(K.lit).replace('ENDE', 'C = optik(C, al, ro + rd * t, rd, ts, L);'), mat = f => new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: FULL_VS, fragmentShader: src + f }, blend));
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
