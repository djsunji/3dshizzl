// Rauch und Wolke als ein einziges Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte: geneigte Rauchsäule, darüber die Cumulus- oder
// Cumulonimbuswolke mit Blumenkohl aus Worley-Rauschen, Amboss, ziehende Rauchschicht, Regen, Ausfluss am Boden, Rauch an der Feuerfront. Rauschen, Marsch und Schatten aus lake-effect-snow/src/js/40-volumen.js.
// den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m) und setzt gK (0 Rauch … 1 Wolke) und gR (Regen); q: 2 fein, 1 mittel, 0 grob für das Licht.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.FIRE_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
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
const VC = { tN: { value: noiseRT.texture }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uNr: { value: 0 }, uFar: { value: 110000 }, uBoil: { value: 0 }, uGl: { value: 0 }, uHz: { value: 95000 }, uTag: { value: 1 } };
const HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD, tH, tA; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3, uQ1, uIs; uniform vec2 uNF, uRes, uU; uniform vec3 uSun, uHaze, uO, uGp; uniform float uPix, uLow, uNr, uFar, uBoil, uGl, uHz, uExt, uLs, uAc, uTag, uFl; uniform int uSteps; uniform vec4 uSec;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Abstand zum Zellkern → runde Kuppe mit schmaler Furche
float ball(float g){ g = 0.5 * (g + uFl + sqrt((g - uFl) * (g - uFl) + 0.02)); return 1.0 - (1.0 - g) * (1.0 - g); }
vec4 nz(vec3 p){ return textureLod(tN, p, 0.0); }
float gFt = 0.0; vec4 nl(vec3 p, float kachel){ return textureLod(tN, p, max(0.0, log2(gFt * ${NZ}.0 / kachel + 1e-6))); }   // Stufe nach der Grösse eines Bildpunkts in der Wolke
void strahl(out vec3 ro, out vec3 rd, out float tMaxD){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tMaxD = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
// Rauschwürfel schräg stellen, damit an ebenen Wänden keine Reihen entstehen
vec3 dreh(vec3 p){ return vec3(p.x * 0.74 + p.y * 0.58 - p.z * 0.34, -p.x * 0.18 + p.y * 0.66 + p.z * 0.73, p.x * 0.648 - p.y * 0.478 + p.z * 0.593); }
vec2 rot(vec2 p){ return vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8); }
// Rand des Ausschnitts (Reiter Levels: jede Gattung auf ihrer Kachel), in m nach innen; n: Unruhe
float rand(vec2 r, float n){ return uM.w > 0.5 ? (1.0 - length(r / uM.xy)) * min(uM.x, uM.y) + (n - 0.5) * 1500.0 : 1e5; }
float gStep = 100.0;
float quer(vec2 p){ return -p.x * uU.y + p.y * uU.x; }`;
// Licht: tau = optische Dicke zur Sonne, mu = Winkel zur Sonne, h = Höhe in der Wolke 0 … 1, ao = Abschattung in den Falten
const LICHT = `
vec3 sonne(){ return mix(vec3(1.0, 0.985, 0.96), vec3(1.0, 0.66, 0.40), uLow); }
vec3 licht(float tau, float mu, float h, float ao){ float ms = 0.55 * exp(-tau * 0.16) + 0.45 / (1.0 + 0.09 * tau), ph = 0.92 + 0.5 * pow(max(mu, 0.0), 5.0) * exp(-tau * 0.12) + 0.10 * mu * mu;
  vec3 amb = mix(mix(vec3(0.33, 0.37, 0.43), vec3(0.25, 0.22, 0.27), uLow), mix(vec3(0.36, 0.44, 0.56), vec3(0.36, 0.35, 0.46), uLow), h); return sonne() * ms * ph * 0.76 * mix(0.8, 1.0, ao) + amb * ao * 0.76; }`;
// Marsch mit übersprungenem leerem Raum; beim Eintritt wird die Oberfläche durch Halbieren gesucht, sonst zeichnen die Schritte Stufen; LIT = Zeile, die aus p die Farbe c rechnet
const march = lit => `
vec4 lauf(vec3 ro, vec3 rd, float tD, out float tw){
  vec3 bn = vec3(uO.x - uM.x, uB.x, uO.z - uM.y), bx = vec3(uO.x + uM.x, uB.y, uO.z + uM.y), iv = 1.0 / (rd + vec3(1e-7)), ta = (bn - ro) * iv, tb = (bx - ro) * iv, t0 = min(ta, tb), t1 = max(ta, tb);
  float tn = max(max(t0.x, max(t0.y, t0.z)), uNr * 0.6), tf = min(min(t1.x, min(t1.y, t1.z)), min(tD, uFar)); tw = 1e6; if (tf <= tn) return vec4(0.0);
  vec4 sec = vec4(0.0); if (uSec.x > 0.5) { float oq = quer(ro.xz), dq = quer(rd.xz); if (oq > uSec.y) { if (dq > -1e-5) return vec4(0.0); float tc = (uSec.y - oq) / dq; if (tc >= tf) return vec4(0.0); if (tc > tn) { tn = tc; sec = schnitt(ro + rd * tc, tc); if (sec.a < 0.0) return vec4(0.0); tw = tc; } } else if (dq > 1e-5) tf = min(tf, (uSec.y - oq) / dq); if (tf <= tn) return vec4(0.0); }
  gStep = (tf - tn) / float(uSteps); vec3 L = normalize(uSun), C = sec.rgb * sec.a; float mu = dot(rd, L), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = tn + gStep * j * uB.w, Tr = 1.0 - sec.a, tm = sec.a * tw, wm = sec.a, ts = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 300; i++) { if (i >= uSteps * 3 || t > tf || Tr < 0.015) break; vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y * (1.0 + 0.03 * max(0.0, float(i - 40))); continue; } float dt = d.y * (1.0 + 0.02 * max(0.0, float(i - 60))); if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + min(dt, 50.0 + 0.0022 * t) * (0.35 + 0.4 * j)); continue; } t = max(tn, t - dt * 0.4 * j); continue; }
    dt = min(dt, tf - t + 1.0); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { tau += den(p + L * s1 * (0.72 + 0.22 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; }';   // Abstand der Proben gestreut, damit Schatten weich auslaufen


/* ---------- Dichte: Säule, Wolke, Amboss, Rauchschicht, Regen, Ausfluss, Rauch an der Front ---------- */
// uO = Fuss der Säule (x, 0, z), uU = Windrichtung. uP1 = (Höhe über 1200 m, Radius am Fuss, Neigung, Kondensationsniveau), uP2 = (Länge des Ambosses, Anfang, Deckkraft, Wolke 0 … 1),
// uP3 = (Länge der Rauchschicht, Deckkraft, Stärke der Säule, Rauch an der Front), uQ1 = (Regen, Radius des Ausflusses, Stärke, Abstand des Ambosses unter der Spitze). Dieselbe Grundform wie FW.radius und FW.near.
const D_FC = `
const float GND = ${FW.GND}.0, A = 460.0; float gK = 0.0, gR = 0.0;
float boden(vec2 p){ return texture(tH, (p / 1000.0 - vec2(${X0.toFixed(1)}, ${Z0.toFixed(1)}) + ${(FW.G.d / 2).toFixed(2)}) / vec2(${(FW.G.n * FW.G.d).toFixed(1)}, ${(FW.G.m * FW.G.d).toFixed(1)})).r; }
float radius(float h, float H){ return uP1.y * (1.0 - 0.30 * smoothstep(0.0, 1600.0, h)) + 0.155 * max(h, 0.0) + 700.0 * smoothstep(0.55 * H, 0.85 * H, h); }
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; gK = 0.0; gR = 0.0; vec3 r = p - uO; float y = p.y, h = y - GND, a = dot(r.xz, uU), b = quer(r.xz), x = 0.0, st = 1e5, H = uP1.x, kru = smoothstep(200.0, 3500.0, h), ax = a - uP1.z * max(h, 0.0) - (nz(vec3(h / 21000.0, 0.21, 0.63)).r - 0.5) * 2600.0 * kru, fern = smoothstep(70000.0, 260000.0, t);
  vec3 w = dreh(vec3(r.x, y - uBoil, r.z)); vec4 wp = nz(w / (A * 15.0));
  // Säule und Turm: Radius wächst mit der Höhe, oben eine Kuppel
  float R = radius(h, H), hc = H - 0.62 * radius(H, H), bb = b + (nz(vec3(0.37, h / 23000.0, 0.11)).r - 0.5) * 2200.0 * kru, s = h > hc ? R - length(vec3(ax, bb, (h - hc) * 1.6)) : R - length(vec2(ax, bb)), am = A * mix(0.58, 1.14, smoothstep(0.0, 3400.0, h)); float cw = smoothstep(uP1.w - 350.0, uP1.w + 550.0, y + (wp.r - 0.5) * 2200.0 + (wp.a - 0.5) * 900.0) * uP2.w;
  if (s > -am * 2.1) { vec4 n = nl(w / (A * 7.5), A * 7.5), m = nz(w.yzx / (A * 34.0)); float g = (ball(n.g) - 0.75) * mix(1.5, 0.7, fern) + (ball(wp.g) - 0.75) * mix(3.0, 2.2, fern) + (ball(m.g) - 0.75) * 2.4 + (n.r - 0.5) * 0.8; if (q > 0 && t < 200000.0) { vec4 c = nl(w.zxy / (A * 3.1) + 0.37, A * 3.1); g += (ball(c.a) - 0.75) * 0.62 * (1.0 - fern); if (q > 1 && t < 90000.0) g += smoothstep(90000.0, 20000.0, t) * ((max(c.b, 0.3) - 0.5) * 0.30 + (nl(w.yzx / (A * 0.8), A * 0.8).a - 0.5) * 0.20); }
    float d = s + g * am, W = mix(520.0, 190.0, cw); if (d > 0.0) { x = uExt * mix(0.32 * uP3.z * mix(1.0, 0.55, smoothstep(0.5 * H, H, h)), 1.0, cw) * smoothstep(0.0, W, d); gK = cw; st = max(mix(130.0, 90.0, cw), t * uPix * 1.6); } else st = max(-d * 0.45, 40.0 + t * uPix * 1.6); } else st = (-s - am * 1.2) * 0.72;
  // Amboss: Eis und Rauch, der Wind zieht ihn nach Nordosten
  if (uP2.x > 3000.0) { float ya = GND + H - uQ1.w, e2 = a - uP1.z * H, g = clamp(e2 / uP2.x, 0.0, 1.2), th = mix(1250.0, 420.0, smoothstep(0.0, 0.9, g)), B = 7000.0 + 0.30 * max(e2, 0.0); float gr = th - abs(y - ya + 500.0 * g * g); if (gr > -2600.0) { vec4 e = nz(dreh(vec3(r.x / 26000.0, y / 15000.0, r.z / 26000.0))); float k = min(gr + (e.r - 0.5) * 900.0, (B * (0.72 + 0.62 * e.a) - abs(b)) * 0.22); k = min(k, (uP2.x * (0.66 + 0.60 * e.r) - e2) * 0.14); k = min(k, (e2 - uP2.y + (uP2.y > 100.0 ? (e.a - 0.5) * 12000.0 : 5600.0)) * 0.2);
      if (k > -900.0) { vec4 f = nl(dreh(vec3(a / 26000.0, y / 6400.0, b / 8600.0)), 6400.0); k += (f.r - 0.5) * 1000.0 + (f.a - 0.5) * 200.0; if (q > 1) k += (nl(dreh(vec3(a / 9000.0, y / 2300.0, b / 3000.0)) + 0.3, 2300.0).r - 0.5) * 420.0; if (k > 0.0) { float z = uExt * uP2.z * mix(0.24, 0.05, smoothstep(0.05, 0.95, g)) * smoothstep(0.0, 1000.0, k); if (z > x) { x = z; gK = max(gK, 0.74 - 0.14 * g); } st = min(st, max(150.0, t * uPix * 1.6)); } else st = min(st, max(-k * 0.45, 60.0 + t * uPix * 1.4)); } else st = min(st, (-k - 500.0) * 0.6 + 60.0); } else st = min(st, (-gr - 1300.0) * 0.8); }
  // Rauchschicht: ohne Wolke breitet sich der Rauch auf der Höhe der Säule aus
  if (uP3.y > 0.02) { float yl = GND + H - 900.0, e2 = a - uP1.z * H, B = uP1.y * 1.6 + 1200.0 + 0.34 * max(e2, 0.0), g = clamp(e2 / uP3.x, 0.0, 1.0), gr = 620.0 - abs(y - yl); if (gr > -1800.0) { vec4 e = nz(dreh(vec3(r.x / 21000.0, y / 12000.0, r.z / 21000.0))); float k = min(gr + (e.r - 0.5) * 800.0, (B * (0.7 + 0.6 * e.a) - abs(b)) * 0.2); k = min(k, (uP3.x - e2) * 0.12); k = min(k, (e2 + 2500.0) * 0.2); if (k > -700.0) { vec4 f = nl(dreh(vec3(a / 9000.0, y / 3300.0, b / 3300.0)), 3300.0); k += (f.r - 0.5) * 900.0 + (f.a - 0.5) * 300.0; if (k > 0.0) { float z = uExt * 0.10 * uP3.y * mix(1.0, 0.25, g) * smoothstep(0.0, 700.0, k); if (z > x) { x = z; gK = 0.0; } st = min(st, max(150.0, t * uPix * 1.6)); } else st = min(st, max(-k * 0.45, 60.0 + t * uPix * 1.4)); } else st = min(st, (-k - 400.0) * 0.6 + 60.0); } else st = min(st, (-gr - 900.0) * 0.8); }
  // Regen unter der Wolke: der grösste Teil verdunstet in der trockenen Luft
  if (uQ1.x > 0.02) { float yr = uP1.w + 500.0; if (y < yr) { vec2 v = vec2(a - uP1.z * (uP1.w - GND) - 3600.0 - (yr - y) * 0.22, b); float d = length(v) - 3300.0; if (d < 900.0) { float l = nz(vec3(v / 3400.0, y / 24000.0)).r, u = smoothstep(uP1.w - mix(1800.0, 9000.0, uQ1.x), uP1.w - 200.0, y), z = 0.00065 * uQ1.x * u * smoothstep(900.0, -1500.0, d) * smoothstep(0.38, 0.66, l); if (z > x) { x = z; gK = 0.0; gR = 1.0; } st = min(st, max(200.0, gStep * 0.4)); } else st = min(st, (d - 900.0) * 0.8 + 100.0); } else st = min(st, max(200.0, (y - yr) * 0.9)); }
  // Bodennah: Rauch an der Front und die Walze des Ausflusses
  float hb = h > 2600.0 ? 9000.0 : y - boden(p.xz); if (hb < 1500.0) { vec2 af = (p.xz / 1000.0 - vec2(${FW.FX.toFixed(1)}, ${FW.FZ.toFixed(1)}) + ${(FW.FC / 2).toFixed(2)}) / ${(FW.FN * FW.FC).toFixed(1)}; if (uP3.w > 0.02 && min(af.x, af.y) > 0.0 && max(af.x, af.y) < 1.0) { float ar = texture(tA, af + (wp.ra - 0.5) * 0.02).r, z = smoothstep(uAc * 0.70, uAc * 0.96, ar) * (1.0 - smoothstep(uAc * 1.01, uAc * 1.10, ar)); if (z > 0.01) { vec4 n = nl(w / 2300.0, 2300.0); z *= smoothstep(0.30, 0.66, n.r * 0.6 + n.a * 0.5 - hb / 2600.0 + 0.06) * smoothstep(1500.0, 300.0, hb) * 0.0042 * uP3.w; if (z > x) { x = z; gK = 0.0; } } st = min(st, max(110.0, t * uPix * 2.0)); }
    if (uQ1.z > 0.02) { float d = length(r.xz - uU * 5500.0) + (wp.r - 0.5) * 3000.0 - uQ1.y, k = min(d + 3600.0, -d); if (k > -300.0) { vec4 n = nl(w / 1700.0, 1700.0); float z = smoothstep(0.0, 900.0, k + (n.r - 0.5) * 1400.0) * smoothstep(900.0 * (0.6 + 0.8 * n.a), 60.0, hb) * 0.0030 * uQ1.z; if (z > x) { x = z; gK = 0.12; } } st = min(st, max(110.0, t * uPix * 2.0)); } } else st = min(st, max(120.0, h > 2600.0 ? h - 2400.0 : (hb - 1400.0) * 0.6));
  return vec2(x, x > 0.0 ? st : max(st, 14.0 + t * uPix)); }
// Schnittfläche entlang des Windes: trockene Mischungsschicht (Sand), feuchtere Luft darüber (Blau), Rauch braun, Tröpfchen hellblau, Eis weiss, der heisse Kern orange; Linien für 0, −20 und −40 °C
vec4 schnitt(vec3 p, float t){ if (p.y < boden(p.xz)) return vec4(-1.0); vec3 r = p - uO; float y = p.y, h = y - GND, a = dot(r.xz, uU); vec2 d = den(p, t, 2); float ck = gK, rk = gR, cl = rk > 0.5 ? smoothstep(0.0, 0.0004, d.x) * 0.5 : smoothstep(0.0, uExt * mix(0.05, 0.22, ck), d.x), hm = uSec.w;
  float un = (nz(vec3(a / 34000.0, 0.3, 0.6)).r - 0.5) * 420.0; vec3 c = mix(mix(vec3(0.91, 0.80, 0.62), vec3(0.95, 0.88, 0.74), clamp(h / (hm - GND), 0.0, 1.0)), mix(vec3(0.66, 0.80, 0.95), vec3(0.33, 0.50, 0.82), clamp((y - hm) / 9000.0, 0.0, 1.0)), smoothstep(-160.0, 160.0, y - hm - un));
  float R = radius(h, uP1.x), ax = abs(a - uP1.z * max(h, 0.0)) / max(R, 1.0), ho = (1.0 - smoothstep(0.0, 0.62, ax)) * (1.0 - smoothstep(0.55 * uP1.x, 0.95 * uP1.x, h)) * smoothstep(-900.0, 100.0, h); vec3 rau = mix(vec3(0.42, 0.33, 0.26), vec3(0.98, 0.46, 0.12), ho * (1.0 - 0.72 * smoothstep(0.0, 0.75 * uP1.x, h))), trop = vec3(0.70, 0.86, 0.98), eis = vec3(1.0);
  vec3 wo = mix(trop, eis, smoothstep(uIs.y - 700.0, uIs.z, y + (nz(r / 7000.0).r - 0.5) * 1500.0)); wo = mix(wo, vec3(0.98, 0.66, 0.40), ho * 0.30); c = mix(c, mix(rk > 0.5 ? vec3(0.42, 0.55, 0.72) : rau, wo, ck), cl * 0.96);
  float bl = 18.0 + t * uPix * 1.1; vec4 li = vec4(0.0); vec4 hl = vec4(uIs.x, uIs.y, uIs.z, uP1.w); for (int i = 0; i < 4; i++) { float s = 1.0 - smoothstep(bl * 0.6, bl, abs(y - hl[i])); s *= i == 3 ? 1.0 : step(0.45, fract(a / 3200.0)); li = max(li, vec4(vec3(i == 3 ? 1.0 : 0.0), 1.0) * s); } c = mix(c, li.r > 0.5 ? vec3(0.05, 0.45, 0.30) : vec3(0.10, 0.18, 0.42), li.a * 0.85);
  return vec4(c, 0.97 * smoothstep(${FW.ZT + 2600}.0, ${FW.ZT + 1900}.0, y) * smoothstep(-31000.0, -29500.0, a) * smoothstep(59000.0, 57500.0, a)); }`;
const KIND = { fc: { d: D_FC, steps: [110, 74], lit: 'float ck = gK, rk = gR; ' + TAPS + ` vec3 rr = p - uO; float h = p.y - GND, hh = clamp(h / uP1.x, 0.0, 1.0), up = 330.0 + t * uPix * 4.0, ao = exp(-0.045 * up * (den(p + vec3(0.2 * up, up, 0.2 * up), t, 1).x + den(p + vec3(-0.1 * up, 2.2 * up, 0.5 * up), t, 0).x));
    tau += (1.0 - hh) * 1.6 * smoothstep(0.4, 0.0, hh); c = licht(tau * mix(1.25, 0.72, ck), mu, hh, mix(mix(0.46, 0.55, ck), 1.0, ao)); vec3 rau = mix(vec3(0.70, 0.55, 0.43), vec3(0.80, 0.68, 0.57), smoothstep(0.0, 6000.0, h)), wol = mix(vec3(0.90, 0.83, 0.76), vec3(1.0, 0.985, 0.965), smoothstep(0.35, 0.75, hh)); c *= mix(rau * mix(0.62, 1.12, exp(-tau * 0.30)), wol, ck); if (rk > 0.5) c = vec3(0.44, 0.45, 0.48);
    c *= 0.035 + 0.965 * uTag; float nq = length(rr.xz) / (uP1.y * 1.25); c += vec3(1.0, 0.34, 0.06) * uP3.w * (0.16 + 0.75 * (1.0 - uTag)) * exp(-max(h + 500.0, 0.0) / mix(1100.0, 620.0, uTag)) * exp(-nq * nq) * (1.0 - ck);
    c = max(c, mix(vec3(0.30, 0.17, 0.09), vec3(0.40, 0.34, 0.30), ck) * (0.1 + 0.9 * uTag) * exp(-t / 2600.0)); c += vec3(0.62, 0.72, 1.0) * uGl * exp(-length((p - uGp) / vec3(3600.0, 3000.0, 3600.0)));` } };
const PROG = {}, volScene = new T.Scene(), VOLS = [], blend = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
// Eine Wolke: o.kind, o.y (Untergrenze), o.h (Dicke), o.ext, o.box (unterster und oberster Punkt)
function volume(o) {
  const K = KIND[o.kind], U = Object.assign({}, VC), v4 = a => new T.Vector4(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0) , c = o.c || [0, 0];
  Object.assign(U, { tH: TV.tH, tA: TV.tA, uAc: TV.uAc, uO: { value: V(c[0], 0, c[1]) }, uM: { value: v4([o.halfX, o.halfZ, 0, 0]) }, uB: { value: v4([o.box[0], o.box[1], 1e6, 0]) }, uExt: { value: o.ext }, uLs: { value: o.ls || 40 }, uP1: { value: v4([]) }, uP2: { value: v4([]) }, uP3: { value: v4([]) }, uQ1: { value: v4([]) }, uIs: { value: v4([]) }, uSteps: { value: K.steps[COARSE ? 1 : 0] }, uSec: { value: v4([]) }, uGp: { value: V(0, 0, 0) }, uFl: { value: 0.36 }, uU: { value: new T.Vector2(FW.U[0], FW.U[1]) } });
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

/* ---------- Schatten der Wolken am Boden: Karte von 160 km Seitenlänge, einmal je Himmel gerechnet ---------- */
const shRT = new T.WebGLRenderTarget(512, 512, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), SHW = 160000, one = new T.Scene(), oneM = new T.Mesh(QUAD); oneM.frustumCulled = false; one.add(oneM); TV.tS.value = shRT.texture; const shC = new T.Vector2();
const MULT = { transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.SrcAlphaFactor };
function bakeShadow() {
  renderer.setRenderTarget(shRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); for (const v of VOLS) { if (!v.m.visible) continue; if (!v.sh) { v.U.uShC = { value: shC }; v.sh = v.mat('uniform vec2 uShC; void main(){ vec2 q = (gl_FragCoord.xy / 512.0 - 0.5) * ' + SHW.toFixed(1) + ' + uShC; vec3 L = uSun; L.y = max(L.y, 0.14); vec3 a = vec3(q.x, 1200.0, q.y); float s = (uB.y - 2600.0) / L.y / 28.0, x = 0.0; gStep = s; a += L * 1400.0 / L.y; for (int i = 0; i < 28; i++) { x += den(a + L * s * (float(i) + 0.5), 60000.0, 0).x * s; } gl_FragColor = vec4(vec3(exp(-x * 0.16)), 1.0); }'); Object.assign(v.sh, MULT); } oneM.material = v.sh; renderer.render(one, compC); }
  renderer.setClearColor(0, 0); renderer.setRenderTarget(null);
}
/* ---------- Rauch über Fresno: gleichmässige Schicht mit welliger Oberseite, der Weg durch sie wird genau gerechnet ---------- */
const FU = Object.assign({ uK: { value: 0 }, uTop: { value: 400 }, uC: { value: new T.Color('#b9946a') }, uC2: { value: new T.Color('#e9a45c') } }, VC), FUM = new T.Mesh(QUAD, new T.ShaderMaterial(Object.assign({ uniforms: FU, vertexShader: FULL_VS, fragmentShader: HEAD.replace(/uniform vec4 uSec;/, 'uniform vec4 uSec; uniform float uK, uTop; uniform vec3 uC, uC2;') + `
void main(){ vec3 ro, rd; float tD, L; strahl(ro, rd, tD); tD = min(tD, 90000.0); float t = rd.y > 1e-4 ? (uTop - ro.y) / rd.y : rd.y < -1e-4 ? (uTop - ro.y) / rd.y : 1e6; vec3 q = ro + rd * clamp(t, 0.0, 60000.0); float top = uTop * (0.84 + 0.32 * nz(vec3(q.xz / 9000.0, 0.4)).r + 0.10 * (nz(vec3(q.xz / 2100.0, 0.7)).r - 0.5)); bool drin = ro.y < top;
  if (abs(rd.y) < 1e-4) L = drin ? tD : 0.0; else { t = (top - ro.y) / rd.y; L = drin ? (rd.y > 0.0 ? min(max(t, 0.0), tD) : tD) : (rd.y < 0.0 ? max(0.0, tD - max(t, 0.0)) : 0.0); }
  float dichte = 0.85 + 0.5 * (nz(vec3((ro + rd * min(L, 3000.0) * 0.5) / 5200.0)).r - 0.3), al = 1.0 - exp(-L * uK * dichte), mu = max(dot(rd, normalize(uSun)), 0.0); vec3 c = mix(uC * 0.86, uC * 1.05, clamp(0.5 + rd.y * 1.6, 0.0, 1.0)); c = mix(c, uC2, 0.55 * pow(mu, 14.0) + 0.28 * pow(mu, 3.0)); if (al < 0.002) discard; gl_FragColor = vec4(c * al, al); }` }, blend))); FUM.frustumCulled = false; FUM.visible = false; volScene.add(FUM);
function draw() {
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uLow.value = DAY.low;
  const vis = NODEPTH.map(o => o.visible); NODEPTH.forEach(o => { o.visible = false; }); sky.visible = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; NODEPTH.forEach((o, i) => { o.visible = vis[i]; }); camera.layers.enable(1); sky.visible = true;
  renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC); renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); renderer.render(overScene, camera);
}
