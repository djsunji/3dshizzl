// Die Böenlinie als ein einziges Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte: Türme aus einer Höhenkarte mit Blumenkohl
// aus Worley-Rauschen, Amboss und Schichtgebiet, Böenwalze über der Front, Regen. Dazu der Schnitt quer durch die Linie mit Luftmassen oder Radarecho.
// Rauschen, Licht, Marsch und Schatten aus wolkenatlas/src/js/40-volumen.js. den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m); q: 2 fein, 1 mittel, 0 grob für das Licht.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.SQL_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
(function rauschen() {
  const t = noiseRT.texture; t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.generateMipmaps = false;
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
  const gl = renderer.getContext(); renderer.state.bindTexture(gl.TEXTURE_3D, renderer.properties.get(t).__webglTexture); gl.generateMipmap(gl.TEXTURE_3D); renderer.state.unbindTexture();   // kleinere Stufen: ferne Flächen werden nicht körnig
})();

/* ---------- Gemeinsamer Kopf ---------- */
const depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }), CUTP = new T.Plane(V(0, 0, -1), 1e7); depthMat.clippingPlanes = [CUTP]; renderer.localClippingEnabled = true;   // beim Schnitt fehlt der Boden davor
const VC = { tN: { value: noiseRT.texture }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uNr: { value: 0 }, uFar: { value: 110000 }, uBoil: { value: 0 }, uGl: { value: 0 }, uHz: { value: 95000 } };
const HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD, tH; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3; uniform vec2 uNF, uRes; uniform vec3 uSun, uHaze, uO; uniform float uPix, uLow, uNr, uFar, uBoil, uGl, uHz, uFlow, uY, uH, uExt, uLs; uniform int uSteps; uniform vec4 uSec; uniform vec3 uGp; uniform float uRain;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Abstand zum Zellkern → runde Kuppe mit schmaler Furche
float ball(float g){ return 1.0 - (1.0 - g) * (1.0 - g); }
vec4 nz(vec3 p){ return textureLod(tN, p, 0.0); }
float gFt = 0.0; vec4 nl(vec3 p, float kachel){ return textureLod(tN, p, max(0.0, log2(gFt * ${NZ}.0 / kachel + 1e-6))); }   // Stufe nach der Grösse eines Bildpunkts in der Wolke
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
  float tn = max(max(t0.x, max(t0.y, t0.z)), uNr * 0.6), tf = min(min(t1.x, min(t1.y, t1.z)), min(tD, uFar)); tw = 1e6; if (tf <= tn) return vec4(0.0);
  vec4 sec = vec4(0.0); if (uSec.x > 0.5) { if (ro.z > uSec.y) { if (rd.z > -1e-5) return vec4(0.0); float tc = (uSec.y - ro.z) / rd.z; if (tc >= tf) return vec4(0.0); if (tc > tn) { tn = tc; sec = schnitt(ro + rd * tc, tc); tw = tc; } } else if (rd.z > 1e-5) tf = min(tf, (uSec.y - ro.z) / rd.z); if (tf <= tn) return vec4(0.0); }
  gStep = (tf - tn) / float(uSteps); vec3 L = normalize(uSun), C = sec.rgb * sec.a; float mu = dot(rd, L), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = tn + gStep * j * uB.w, Tr = 1.0 - sec.a, tm = sec.a * tw, wm = sec.a, ts = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 300; i++) { if (i >= uSteps * 3 || t > tf || Tr < 0.015) break; vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y * (1.0 + 0.03 * max(0.0, float(i - 40))); continue; } float dt = d.y * (1.0 + 0.02 * max(0.0, float(i - 60))); if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + min(dt, 60.0 + 0.0022 * t) * (0.35 + 0.4 * j)); continue; } t = max(tn, t - dt * 0.4 * j); continue; }
    dt = min(dt, tf - t + 1.0); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { tau += den(p + L * s1 * (0.70 + 0.25 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; }';   // Abstand der Proben gestreut, damit Schatten weich auslaufen


/* ---------- Dichte der Böenlinie ---------- */
// uP1 = (Abstand der Türme von der Böenfront, Höhenfaktor, Ausschlag, Randbreite), uP2 = (Schichtgebiet 0 … 1, Böenwalze 0 … 1, Regen 0 … 1, einzelne Zellen → Linie), uP3 = (Bogen m, Neigung m auf 10 km, vom Wind abgelöst 0 … 1, –)
// uO = (x der Böenfront, 0, Mitte der Linie). Dieselbe Form der Front und dieselbe Höhenkarte wie im Rechenkern (SQ.front, SQ.map).
const MP = SQ.map(COARSE ? [280, 1540] : [400, 2200]);
const MAPT = (() => { const n = MP.n, m = MP.m, D = new Uint16Array(n * m * 4), hf = T.DataUtils.toHalfFloat, px = SQ.MUW / n, pz = SQ.MVW / m, st = (H, i, j) => { const p = (a, b) => H[clamp(b, 0, m - 1) * n + clamp(a, 0, n - 1)]; return Math.min(80, Math.hypot((p(i + 1, j) - p(i - 1, j)) / (2 * px), (p(i, j + 1) - p(i, j - 1)) / (2 * pz))); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; D[k] = hf(MP.a[j * n + i]); D[k + 1] = hf(st(MP.a, i, j)); D[k + 2] = hf(MP.b[j * n + i]); D[k + 3] = hf(st(MP.b, i, j)); }
  const t = new T.DataTexture(D, n, m, T.RGBAFormat, T.HalfFloatType); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; return t; })();
const D_SQ = `
const vec2 MS = vec2(${MP.n}.0, ${MP.m}.0);
// Höhenkarte weich abgetastet (kubischer B-Spline aus vier Zugriffen), sonst zeigen die steilen Wände waagrechte Stufen
vec4 karte(vec2 u){ u = u * MS - 0.5; vec2 f = fract(u), i = u - f, a = 1.0 - f, w0 = a * a * a / 6.0, w3 = f * f * f / 6.0, w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f), w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / MS, h1 = (i + 1.5 + w3 / g1) / MS;
  return (texture(tH, h0) * g0.x + texture(tH, vec2(h1.x, h0.y)) * g1.x) * g0.y + (texture(tH, vec2(h0.x, h1.y)) * g0.x + texture(tH, h1) * g1.x) * g1.y; }
float front(float z){ return uP3.x * exp(-pow((z - 4000.0) / 36000.0, 2.0)) - 7000.0 * (z / 95000.0) * (z / 95000.0) + 900.0 * sin(z / 9100.0) + 500.0 * sin(z / 3700.0 + 1.0); }
float uVon(float s, float y){ return s - uP1.x - uP3.y * (y - uY) / 10000.0; }
vec2 turmKarte(float u, float z, float q){ vec2 c = vec2((u + 12000.0) / 40000.0, (z + 110000.0) / 220000.0); vec4 m = q > 0.5 ? karte(c) : texture(tH, c); return mix(m.rg, m.ba, uP2.w); }
const float WS = 100000.0;
const vec3 ZL[8] = vec3[8](${SQ.CELLS.map(c => `vec3(${c.map(x => x.toFixed(2)).join(', ')})`).join(', ')});
// Amboss vorn und Schichtgebiet hinten: Abstand zur Oberfläche, innen positiv
float decke(float s, float y, float z, vec4 e){ float az = abs(z), ru = sqrt(max(0.0, 1.0 - pow(max(az - 52000.0, 0.0) / 49000.0, 2.0))), lap = nz(vec3(0.2, 0.55, z / 88000.0)).r, loch = smoothstep(4000.0, 15000.0, abs(z - 26000.0)); float W = WS * uP2.x * (0.35 + 0.65 * ru) * (0.86 + 0.5 * (nz(vec3(0.7, 0.15, z / 150000.0)).r - 0.3)), LA = 30000.0 * uP2.x * (0.15 + 0.85 * ru) * (0.30 + 1.9 * smoothstep(0.30, 0.72, lap)) * mix(0.45, 1.0, loch), sm0 = uP1.x + 4000.0, d;
  float top = 11250.0 * mix(0.80, 1.0, uP1.y * uP1.y) + (e.r - 0.5) * 900.0, en = (99000.0 - abs(z)) + (e.a - 0.5) * 9000.0; if (en < -3000.0) return en;
  if (s < sm0) { float g = (sm0 - s) / LA + (e.r - 0.5) * 0.35, th = mix(3400.0, 320.0, smoothstep(0.0, 0.9, g)), ym = top - 260.0 * g * g - th * 0.5; d = th * 0.5 - abs(y - ym); if (g > 1.0) d = min(d, (1.0 - g) * LA * 0.6); }
  else { float g = (s - sm0) / W + (e.r - 0.5) * 0.16, th = mix(6100.0, 900.0, smoothstep(0.62, 1.0, g)), ym = top - 1500.0 * g * g - th * 0.5; d = th * 0.5 - abs(y - ym); if (g > 1.0) d = min(d, (1.0 - g) * W * 0.6); }
  if (uP2.w < 0.99) { float m = 9.0; for (int i = 0; i < 8; i++) { vec3 c = ZL[i]; vec2 v = vec2((s - uP1.x - 3500.0 - c.y) / 9500.0, (z - c.x) / 7600.0) / c.z; m = min(m, length(v)); } d = min(d, (1.0 - m + (e.r - 0.5) * 0.7) * 7000.0 + uP2.w * 26000.0); }   // einzelne Zellen: jede hat ihren eigenen Amboss
  return min(d, en * 0.4); }
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; vec3 r = p - uO; float s = front(r.z) - r.x, y = p.y, A = uP1.z, x = 0.0, st = 1e5;
  vec4 wp = nz(dreh(vec3(r.x, y * 0.8, r.z)) / (A * 15.0));
  // Türme
  float u = uVon(s, y); float sT = -9000.0; if (u > -14500.0 && u < 30500.0) { vec2 m = turmKarte(u + (wp.r - 0.5) * A * 0.9, r.z + (wp.a - 0.5) * A * 0.9, 1.0); float yy = y - uY; sT = m.x < 0.0 ? -length(vec2(m.x, max(yy, 0.0))) : (m.x * uP1.y - yy) / sqrt(1.0 + m.y * m.y * uP1.y * uP1.y); sT = min(sT, yy + 60.0); } else sT = -(abs(u - 8000.0) - 19000.0);
  float fern = smoothstep(15000.0, 90000.0, t), hoch = smoothstep(7000.0, 11200.0, y); vec3 w = dreh(vec3(r.x, y - uBoil, r.z));
  if (sT > -A * 1.35) { vec4 a = nl(w / (A * 7.5), A * 7.5); float b = (ball(a.g) - 0.75) * A * mix(1.3, 0.35, fern) + (ball(wp.g) - 0.75) * A * mix(2.8, 1.1, fern) + (ball(nz(w.yzx / (A * 38.0)).g) - 0.75) * A * mix(3.0, 6.0, fern) + (a.r - 0.5) * A * mix(0.9, 0.4, fern); if (q > 0 && t < 90000.0) { vec4 c = nl(w.zxy / (A * 3.1) + 0.37, A * 3.1); b += (ball(c.a) - 0.75) * A * 0.45 * (1.0 - fern); if (q > 1 && t < 60000.0) b += smoothstep(60000.0, 12000.0, t) * ((max(c.b, 0.3) - 0.5) * A * 0.24 + (nl(w.yzx / (A * 0.8), A * 0.8).a - 0.5) * A * 0.13); } b *= 1.0 - 0.45 * hoch;
    float d = min(sT + b, y - uY + (a.r - 0.5) * 160.0 + 30.0), W = mix(uP1.w, 380.0, hoch); if (d > 0.0) { x = uExt * mix(1.0, 0.45, hoch) * smoothstep(0.0, W, d); st = max(uP1.w * 0.6, t * uPix * 1.6); } else st = max(-d * 0.5, 34.0 + t * uPix * 1.6); } else st = (-sT - A * 0.7) * 0.7;
  // Amboss und Schichtgebiet
  if (y > 3600.0) { vec4 e = nl(vec3(r.x / 31000.0, y / 14000.0, r.z / 17000.0), 9000.0); float sa = decke(s, y, r.z, e); if (sa > -1100.0) { vec4 f = nl(vec3(r.x / 16000.0, y / 5200.0, r.z / 5600.0), 5400.0); float ob = mix(1.0, 0.3, smoothstep(60000.0, 200000.0, t)) * mix(1.0, 0.22, smoothstep(8600.0, 10600.0, y) * smoothstep(-16000.0, 2000.0, s)); sa += ((f.r - 0.5) * 1150.0 + (f.a - 0.5) * 320.0) * ob; if (q > 1) sa += ob * (nl(vec3(r.x / 5200.0, y / 2300.0, r.z / 2100.0) + 0.3, 2200.0).r - 0.5) * 420.0;
      if (sa > 0.0) { float k = mix(0.42, 0.24, smoothstep(0.0, -20000.0, s)); x = max(x, uExt * k * smoothstep(0.0, 520.0, sa)); st = min(st, max(90.0, t * uPix * 1.6)); } else st = min(st, max(-sa * 0.45, 40.0 + t * uPix * 1.4)); } else st = min(st, -sa * 0.55); } else st = min(st, max((3600.0 - y) * 0.9, 60.0));
  // Böenwalze (Shelf Cloud): Keil über der Böenfront; löst sich die Front, wird daraus eine Rolle
  if (y < 3400.0 && uP2.y > 0.02 && s > -2500.0 && s < 9500.0) { float en = 96000.0 - abs(r.z); vec4 e = nz(vec3(r.x / 9000.0, y / 6000.0, r.z / 9000.0)); float ss = s + (e.r - 0.5) * 1500.0 + (y - 1000.0) * -0.35, lo = 860.0 + 620.0 * smoothstep(300.0, 3000.0, ss) + (e.a - 0.5) * 170.0, hi = 1120.0 + 1500.0 * smoothstep(0.0, 5200.0, ss), k = min(min(hi - y, y - lo) * 0.85, ss * 0.5); k = min(k, (6800.0 - s) * 0.4);
    float ro = (1.0 - length(vec2((ss - 800.0) / 820.0, (y - 1240.0) / 400.0))) * 390.0; k = mix(k, ro, uP3.z); k = min(k, en * 0.3) - (1.0 - uP2.y) * 500.0;
    if (k > -260.0) { float ter = nz(vec3(r.x / 14000.0, 0.3, r.z / 14000.0)).r; k += sin(y * 0.034 + s * 0.0022 + ter * 14.0) * 34.0 * smoothstep(3800.0, 300.0, s); if (q > 0) { vec4 f = nl(vec3(r.x / 1900.0, y / 700.0, r.z / 3600.0), 900.0); k += (f.r - 0.5) * 210.0 + (f.a - 0.5) * 60.0; if (q > 1 && t < 30000.0) k += (nz(vec3(r.x / 520.0, y / 260.0, r.z / 900.0)).r - 0.5) * 70.0; }
      if (k > 0.0) { x = max(x, uExt * smoothstep(0.0, 70.0, k)); st = min(st, max(26.0, t * uPix * 1.6)); } else st = min(st, max(-k * 0.5, 22.0 + t * uPix * 1.8)); } else st = min(st, (-k - 120.0) * 0.6); } else if (uP2.y > 0.02 && s > -9000.0 && s < 14000.0) st = min(st, max(250.0, max(-2300.0 - s, max(s - 9400.0, y - 3300.0)) * 0.7));
  // Regen: Starkregen unter den Türmen, Übergangszone, Schichtregen
  if (y < 5600.0 && uP2.z > 0.0 && s > 0.0) { float us = s - uP1.x, e = smoothstep(-1000.0, 9000.0, 97000.0 - abs(r.z)), l = nz(vec3((r.x + y * 0.22) / 5200.0, 0.4 + y / 40000.0, r.z / 4200.0)).r, z = 0.0; if (e > 0.0) {
      if (y < 1500.0 && us > -900.0 && us < 15500.0) { float pr = mix(smoothstep(500.0, 4500.0, turmKarte(us, r.z, 0.0).x), smoothstep(-900.0, 1500.0, us) * (1.0 - smoothstep(8000.0, 13500.0, us)), uP2.w); z = 0.0011 * pr * uP1.y * (0.30 + 1.6 * smoothstep(0.36, 0.68, l)); }
      float g = (us - 9000.0) / (WS * uP2.x); if (g > 0.0 && g < 0.92) z = max(z, 0.00022 * uP2.x * uP2.w * (0.28 + 0.72 * smoothstep(0.02, 0.24, g)) * (1.0 - smoothstep(0.62, 0.90, g)) * (0.5 + smoothstep(0.35, 0.68, l)));
      z *= e * uP2.z * uRain; if (z > 0.0) { x = max(x, z); st = min(st, max(130.0, max(gStep * 0.35, t * uPix * 2.0))); } } }
  return vec2(x, x > 0.0 ? st : max(st, 10.0 + t * uPix)); }
// Radarecho am Schnitt, wie SQ.dbz
float echo(vec3 r, float y){ float s = front(r.z) - r.x, h = turmKarte(uVon(s, y), r.z, 1.0).x * uP1.y, rel = h - max(0.0, y - uY), d = 0.0; if (rel > -800.0 && h > 0.0) d = mix(18.0, 57.0, smoothstep(2500.0, 9500.0, h)) * smoothstep(-800.0, 1800.0, rel) * (1.0 - 0.55 * smoothstep(6500.0, 13000.0, y));
  float g = (s - uP1.x - 9000.0) / (WS * uP2.x); if (g > 0.0 && g < 1.0) { float q = smoothstep(0.02, 0.24, g) * (1.0 - smoothstep(0.62, 0.9, g)), b = 15.0 + 15.0 * q, v = y > 3950.0 ? b - (y - 3950.0) / 6000.0 * 22.0 : y > 3350.0 ? b + 9.0 * q : b; d = max(d, v * uP2.x * smoothstep(0.0, 0.1, 0.95 - g)); }
  return d + (nz(vec3(r.x / 23000.0, y / 9000.0, 0.3)).r - 0.5) * 8.0 + (nz(vec3(r.x / 9100.0, y / 5000.0, 0.7)).r - 0.5) * 4.0; }
// Schnittfläche: 1 = Luftmassen (warm, kalt), 2 = Radarecho; sonst nur die Wolke
vec4 schnitt(vec3 p, float t){ vec3 r = p - uO; float s = front(r.z) - r.x, y = p.y; vec2 d = den(p, t, 2); gStep = 100.0; float cl = smoothstep(0.0, uExt * 0.35, d.x); float kn = smoothstep(0.0, uExt * 0.12, d.x) * (1.0 - smoothstep(uExt * 0.12, uExt * 0.24, d.x)); vec3 wol = mix(mix(vec3(0.50, 0.57, 0.66), vec3(0.80, 0.85, 0.91), smoothstep(1000.0, 11000.0, y)), vec3(0.36, 0.43, 0.54), kn * 0.8); vec4 o = vec4(wol, cl * 0.96); float hg = y - 425.0;
  if (uSec.z > 1.5) { float e = echo(r, y); vec3 c = e < 30.0 ? vec3(0.13, 0.66, 0.30) : e < 40.0 ? vec3(0.93, 0.80, 0.14) : e < 50.0 ? vec3(0.88, 0.22, 0.18) : vec3(0.82, 0.24, 0.80); float a = smoothstep(16.5, 18.5, e) * 0.92; o = vec4(mix(o.rgb, c, a), max(o.a, a)); }
  else if (uSec.z > 0.5) { float hc = 1550.0 * smoothstep(0.0, 1500.0, s) * mix(1.0, 0.62, smoothstep(9000.0, 45000.0, s)) * (1.0 - smoothstep(85000.0, 125000.0, s)) * uP2.w + (nz(vec3(r.x / 5000.0, 0.2, 0.6)).r - 0.5) * 500.0 * smoothstep(0.0, 2500.0, s); float a = 0.78 * smoothstep(0.0, 160.0, hc - hg) * step(0.0, s); o = vec4(mix(o.rgb, vec3(0.16, 0.42, 0.90), a), max(o.a, a)); float w = 0.62 * smoothstep(2100.0, 900.0, hg) * smoothstep(300.0, -300.0, s) * smoothstep(-60000.0, -20000.0, s); o = vec4(mix(o.rgb, vec3(0.95, 0.48, 0.16), w), max(o.a, w)); }
  return o; }`;
const KIND = { sq: { d: D_SQ, steps: [96, 66], lit: TAPS + ` float hh = clamp((p.y - uY) / uH, 0.0, 1.0), sF = front(p.z - uO.z) - (p.x - uO.x), ab = smoothstep(-3500.0, 2500.0, sF) * (1.0 - smoothstep(60000.0, 105000.0, sF)) * smoothstep(-3000.0, 8000.0, 97000.0 - abs(p.z - uO.z)) * uP2.w; tau += (1.0 - hh) * 2.0 * smoothstep(0.30, 0.0, hh); float up = 420.0 + t * uPix * 5.0, ao = exp(-0.16 * up * (den(p + vec3(0.25 * up, up, 0.0), t, 1).x + 0.6 * den(p + vec3(0.7 * up, 2.3 * up, 0.0), t, 0).x)); c = licht(tau * 0.95, mu, hh, mix(0.42 + 0.26 * smoothstep(6500.0, 9500.0, p.y), 1.0, ao)) * 0.96;
    if (d.x < 0.0024 && p.y < 5600.0) c = mix(vec3(0.36, 0.41, 0.47), vec3(0.60, 0.65, 0.71), smoothstep(12000.0, 60000.0, sF));
    float un = ab * smoothstep(4200.0, 700.0, p.y); c *= mix(vec3(1.0), vec3(0.50, 0.55, 0.58), un * smoothstep(-0.12, 0.02, rd.y) * smoothstep(3500.0, 900.0, ro.y)); c = mix(c, vec3(0.62, 0.72, 1.0) * 1.25, uGl * exp(-length((p - uGp) / vec3(4200.0, 3600.0, 4200.0))));` } };
const PROG = {}, volScene = new T.Scene(), VOLS = [], blend = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const UNI = ['uB', 'uM', 'uP1', 'uP2', 'uP3'];
// Eine Wolke: o.kind, o.y (Untergrenze), o.h (Dicke), o.ext, o.p1 … p3, o.box (unterster und oberster Punkt), o.path (längster Weg), o.tile = [Mitte x, z, Halbachse x, z]
function volume(o) {
  const K = KIND[o.kind], U = Object.assign({}, VC), v4 = a => new T.Vector4(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0), t = o.tile, c = o.c || [0, 0];
  Object.assign(U, { tH: { value: o.map ? o.map.t : null }, uO: { value: V(t ? t[0] : c[0], 0, t ? t[1] : c[1]) }, uM: { value: v4(t ? [t[2], t[3], 0, 1] : [o.halfX, o.halfZ, 0, 0]) }, uB: { value: v4([o.box[0], o.box[1], o.path || 1e6, /layer|ci/.test(o.kind) ? 1 : 0]) }, uFlow: { value: 0 }, uY: { value: o.y }, uH: { value: o.h }, uExt: { value: o.ext }, uLs: { value: o.ls || 40 }, uP1: { value: v4(o.p1 || []) }, uP2: { value: v4(o.p2 || []) }, uP3: { value: v4(o.p3 || []) }, uSteps: { value: K.steps[COARSE ? 1 : 0] }, uSec: { value: new T.Vector4(0, 0, 0, 0) }, uGp: { value: V(0, 0, 0) }, uRain: { value: 1 } });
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

/* ---------- Schatten der Wolken am Boden: Karte von 300 km Seitenlänge, einmal je Himmel gerechnet ---------- */
const shRT = new T.WebGLRenderTarget(256, 256, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), SHW = 300000, probeRT = new T.WebGLRenderTarget(1, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }), one = new T.Scene(), oneM = new T.Mesh(QUAD); oneM.frustumCulled = false; one.add(oneM); terrU.tS.value = shRT.texture; const shC = new T.Vector2();
const MULT = { transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.SrcAlphaFactor };
function bakeShadow() {
  renderer.setRenderTarget(shRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); for (const v of VOLS) { if (!v.m.visible) continue; if (!v.sh) { v.U.uShC = { value: shC }; v.sh = v.mat('uniform vec2 uShC; void main(){ vec2 q = (gl_FragCoord.xy / 256.0 - 0.5) * ' + SHW.toFixed(1) + ' + uShC; vec3 L = normalize(uSun), a = vec3(q.x, 425.0, q.y); float y0 = max(uB.x, 425.0), s = (uB.y - y0) / L.y / 36.0, x = 0.0; gStep = s; a += L * (y0 - 425.0) / L.y; for (int i = 0; i < 36; i++) { x += den(a + L * s * (float(i) + 0.5), 20000.0, 0).x * s; } gl_FragColor = vec4(vec3(exp(-x * 0.22)), 1.0); }'); Object.assign(v.sh, MULT); } oneM.material = v.sh; renderer.render(one, compC); }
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
