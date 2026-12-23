// Das tropische Gewittersystem als ein einziges Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte: Türme aus einer
// Höhenkarte mit Blumenkohl aus Worley-Rauschen, darüber der Eisschirm (Amboss), der mit dem Wind nach Osten zieht, darunter Regen.
// Der Schnitt zeigt wahlweise den Eisgehalt oder das Radarecho, mit denselben Formeln wie im Rechenkern (IC.iwc, IC.dbz).
// Rauschen, Licht, Marsch und Schatten aus squall-line/ und wolkenatlas/. den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m); q: 2 fein, 1 mittel, 0 grob.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.ICE_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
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
const VC = { tN: { value: noiseRT.texture }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uNr: { value: 0 }, uFar: { value: 110000 }, uBoil: { value: 0 }, uGl: { value: 0 }, uHz: { value: 95000 }, uMil: { value: 0 } };
const HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD, tH; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3; uniform vec2 uNF, uRes; uniform vec3 uSun, uHaze, uO; uniform float uPix, uLow, uNr, uFar, uBoil, uGl, uHz, uFlow, uY, uH, uExt, uLs; uniform int uSteps; uniform vec4 uSec; uniform vec3 uGp; uniform float uRain, uMil;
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
float gStep = 100.0, gW = 0.0;`   // gW: Rand für Licht und Schatten weicher, sonst wirken die Türme wie Stein;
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
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y * (1.0 + 0.03 * max(0.0, float(i - 40))); continue; } float dt = d.y * (1.0 + 0.02 * max(0.0, float(i - 60))); if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + min(dt, 60.0 + 0.0005 * t) * (0.35 + 0.4 * j)); continue; } t = max(tn, t - dt * 0.4 * j); continue; }
    dt = min(dt, tf - t + 1.0); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { gW = s1 * 0.9; tau += den(p + L * s1 * (0.70 + 0.25 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; } gW = 0.0;';   // Abstand der Proben gestreut, damit Schatten weich auslaufen


/* ---------- Dichte ---------- */
const MW = 160000, MN = COARSE ? 512 : 800;
const MAPT = (() => { const n = MN, H = IC.HMAP(n, MW), D = new Uint16Array(n * n * 4), hf = T.DataUtils.toHalfFloat, px = MW / n, at = (i, j) => H[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; D[k] = hf(H[j * n + i]); D[k + 1] = hf(Math.min(80, Math.hypot((at(i + 1, j) - at(i - 1, j)) / (2 * px), (at(i, j + 1) - at(i, j - 1)) / (2 * px)))); D[k + 3] = hf(1); }
  const t = new T.DataTexture(D, n, n, T.RGBAFormat, T.HalfFloatType); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; return t; })();
const F1_ = x => { const s = String(x); return /[.e]/.test(s) ? s : s + '.0'; };
const D_ICE = `
const vec2 MS = vec2(${MN}.0);
const vec4 ZL[${IC.CELLS.length}] = vec4[${IC.CELLS.length}](${IC.CELLS.map(c => `vec4(${[c[0], c[1], c[3], c[4]].map(F1_).join(', ')})`).join(', ')});
float kern(vec2 p){ float m = 0.0; for (int i = 0; i < ${IC.CELLS.length}; i++) { float d = distance(p, ZL[i].xy) / (1.2 * ZL[i].z); m = max(m, ZL[i].w * exp(-d * d)); } return m; }
float fahne(vec2 p){ float W = 34000.0 + 0.25 * max(p.x, 0.0); return (p.x > 0.0 ? exp(-p.x / 48000.0) : exp(-p.x * p.x / 2.89e8)) * exp(-p.y * p.y / (W * W)); }
float eis(vec3 p){ float k = kern(p.xz), f = fahne(p.xz), v = smoothstep(4900.0, 7600.0, p.y) * (1.0 - 0.92 * smoothstep(12000.0, 15200.0, p.y)) * (0.78 + 0.22 * smoothstep(6500.0, 9500.0, p.y)); return v * (2.9 * k + 1.15 * f * (1.0 - 0.5 * k)); }
float dbz(vec3 p){ float k = sqrt(kern(p.xz)), f = sqrt(fahne(p.xz)), h = (p.y - 4900.0) / 1000.0, b = exp(-h * h * 8.0); return h < 0.0 ? max(54.0 * k, 30.0 * f + 6.0 * f * b) : max(54.0 * k - 5.6 * h, 24.0 * f - 2.3 * h + 8.0 * f * b); }
// Höhenkarte weich abgetastet (kubischer B-Spline aus vier Zugriffen), sonst zeigen die steilen Wände waagrechte Stufen
vec4 karte(vec2 u){ u = u * MS - 0.5; vec2 f = fract(u), i = u - f, a = 1.0 - f, w0 = a * a * a / 6.0, w3 = f * f * f / 6.0, w1 = 2.0 / 3.0 - 0.5 * f * f * (2.0 - f), w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / MS, h1 = (i + 1.5 + w3 / g1) / MS;
  return (texture(tH, h0) * g0.x + texture(tH, vec2(h1.x, h0.y)) * g1.x) * g0.y + (texture(tH, vec2(h0.x, h1.y)) * g0.x + texture(tH, h1) * g1.x) * g1.y; }
// Eisschirm: Abstand zur Oberfläche, innen positiv. Nach Westen kurz, nach Osten lang und dünn auslaufend
float schirm(vec3 r, vec4 e){ r.z += (e.a - 0.5) * 9000.0; float hw = 40000.0 + 0.16 * max(r.x, 0.0), ex = r.x < 0.0 ? -r.x / 27000.0 : r.x / 158000.0, g = length(vec2(ex, r.z / hw)) + (e.r - 0.5) * 0.30, th = mix(8600.0, 520.0, smoothstep(0.10, 0.86, g)), top = 14300.0 + (e.a - 0.5) * 500.0 - 1300.0 * g * g, d = th * 0.5 - abs(r.y - top + th * 0.5); return g > 0.96 ? min(d, (1.0 - g) * 26000.0) : d; }
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; vec3 r = p - uO; float y = p.y, A = uP1.z, x = 0.0, st = 1e5;
  vec4 wp = nz(dreh(vec3(r.x, y * 0.8, r.z)) / (A * 15.0));
  // Türme und kleine Quellwolken
  float sT = -9000.0, out_ = max(abs(r.x), abs(r.z)) - 78000.0; if (out_ < 0.0) { vec2 m = karte((r.xz + (wp.ra - 0.5) * A * 0.9) / ${MW}.0 + 0.5).rg; float yy = y - uY; sT = m.x < 0.0 ? -length(vec2(m.x, max(yy, 0.0))) : (m.x - yy) / sqrt(1.0 + m.y * m.y); sT = min(sT, yy + 60.0); } else sT = -out_ - 25000.0;
  float fern = smoothstep(15000.0, 90000.0, t), hoch = smoothstep(9000.0, 13500.0, y); vec3 w = dreh(vec3(r.x, y - uBoil, r.z));
  if (sT > -A * 1.35) { vec4 a = nl(w / (A * 7.5), A * 7.5); float b = (ball(a.g) - 0.75) * A * mix(1.3, 1.05, fern) + (ball(wp.g) - 0.75) * A * mix(2.8, 2.5, fern) + (ball(nz(w.yzx / (A * 38.0)).g) - 0.75) * A * mix(3.0, 3.9, fern) + (a.r - 0.5) * A * mix(0.9, 0.4, fern); if (q > 0 && t < 90000.0) { vec4 c = nl(w.zxy / (A * 3.1) + 0.37, A * 3.1); b += (ball(c.a) - 0.75) * A * 0.45 * (1.0 - fern); if (q > 1 && t < 60000.0) b += smoothstep(60000.0, 12000.0, t) * ((max(c.b, 0.3) - 0.5) * A * 0.24 + (nl(w.yzx / (A * 0.8), A * 0.8).a - 0.5) * A * 0.13); } b *= 1.0 - 0.3 * hoch;
    float d = min(sT + b, y - uY + (a.r - 0.5) * 160.0 + 30.0), W = mix(uP1.w, 300.0, hoch); if (d > -gW * 0.4) { x = uExt * mix(1.0, 0.55, hoch) * smoothstep(-gW * 0.4, W + gW, d); st = max(uP1.w * 0.6, t * uPix * 1.6); } else st = max(-d * 0.5, 34.0 + t * uPix * 1.6); } else st = (-sT - A * 0.7) * 0.7;
  // Eisschirm: faserig, in Windrichtung gestreckt
  if (y > 4300.0) { vec4 e = nl(vec3(r.x / 62000.0, y / 21000.0, r.z / 30000.0), 9000.0); float sa = schirm(r, e); if (sa > -1100.0) { float zw = r.z + (e.a - 0.5) * 16000.0 + (e.g - 0.5) * 7000.0; vec4 f = nl(vec3(r.x / 17000.0, y / 5200.0, zw / 8200.0), 5400.0); float ob = mix(1.0, 0.3, smoothstep(70000.0, 260000.0, t)); sa += ((f.r - 0.5) * 1250.0 + (f.a - 0.5) * 340.0) * ob; if (q > 1) sa += ob * (nl(vec3(r.x / 6200.0, y / 2300.0, zw / 3100.0) + 0.3, 2200.0).r - 0.5) * 460.0;
      if (sa > -gW * 0.4) { x = max(x, uExt * mix(0.34, 0.05, smoothstep(10000.0, 150000.0, r.x)) * smoothstep(-gW * 0.4, 620.0 + gW, sa)); st = min(st, max(90.0, min(t * uPix * 1.6, 330.0))); } else st = min(st, max(-sa * 0.45, 40.0 + min(t * uPix * 1.4, 260.0))); } else st = min(st, -sa * 0.55); } else st = min(st, max((4300.0 - y) * 0.9, 60.0));
  // Regen unter der Nullgradgrenze
  if (y < 5200.0) { float k = kern(r.xz), f = fahne(r.xz), z = 0.0010 * smoothstep(0.35, 0.8, k) + 0.00016 * smoothstep(0.25, 0.8, f); if (z > 1e-6) { float l = nz(vec3((r.x + y * 0.25) / 6200.0, 0.4 + y / 40000.0, r.z / 5200.0)).r; z *= (0.25 + 1.7 * smoothstep(0.34, 0.70, l)) * uRain; x = max(x, z); st = min(st, max(140.0, max(gStep * 0.35, t * uPix * 2.0))); } }
  return vec2(x, x > 0.0 ? st : max(st, 10.0 + t * uPix)); }
// Schnittfläche: 1 = Eisgehalt, 2 = Radarecho, 0 = nur die Wolke
vec4 schnitt(vec3 p, float t){ vec3 r = p - uO; vec2 d = den(p, t, 2); gStep = 100.0; float cl = smoothstep(0.0, uExt * 0.03, d.x), n = nz(vec3(r.x / 17000.0, p.y / 6000.0, 0.3)).r - 0.5, m = nz(vec3(r.x / 6000.0, p.y / 2600.0, 0.7)).r - 0.5; vec4 o = vec4(mix(vec3(0.42, 0.50, 0.60), vec3(0.72, 0.79, 0.87), smoothstep(1000.0, 12000.0, p.y)), cl * 0.94);
  if (uSec.z > 1.5) { float e = dbz(r) + n * 7.0 + m * 4.0; vec3 c = e < 30.0 ? vec3(0.10, 0.70, 0.29) : e < 40.0 ? vec3(0.95, 0.83, 0.13) : e < 50.0 ? vec3(0.90, 0.20, 0.17) : vec3(0.84, 0.23, 0.84); float a = smoothstep(19.5, 20.5, e) * 0.94; o = vec4(mix(o.rgb * 0.42, c, a), max(o.a, a)); }
  else if (uSec.z > 0.5) { float e = max(0.0, eis(r) * (1.0 + n * 0.55 + m * 0.35)); vec3 c = mix(vec3(0.80, 0.90, 0.97), vec3(0.35, 0.72, 0.98), smoothstep(0.1, 0.8, e)); c = mix(c, vec3(0.13, 0.36, 0.92), smoothstep(0.8, 1.8, e)); c = mix(c, vec3(0.42, 0.10, 0.72), smoothstep(1.8, 3.1, e)); float a = smoothstep(0.05, 0.22, e) * 0.95 * max(cl, smoothstep(0.3, 0.7, e)); o = vec4(mix(o.rgb, c, a), max(o.a, a)); }
  return o; }`;
const KIND = { ice: { d: D_ICE, steps: [96, 66], lit: TAPS + ` float hh = clamp((p.y - uY) / uH, 0.0, 1.0), ab = smoothstep(0.10, 0.55, fahne(p.xz - uO.xz)); tau += (1.0 - hh) * 1.6 * smoothstep(0.30, 0.0, hh); float up = 420.0 + t * uPix * 3.0; gW = up * 1.3; float ao = exp(-0.16 * up * (den(p + vec3(0.25 * up, up, 0.0), t, 1).x + 0.6 * den(p + vec3(0.7 * up, 2.3 * up, 0.0), t, 0).x)); gW = 0.0; c = licht(tau * 0.95, mu, hh, mix(mix(0.56, 0.70, max(ab, smoothstep(8500.0, 12500.0, p.y))), 1.0, ao)) * 0.96;
    if (d.x < 0.0024 && p.y < 5200.0) c = vec3(0.50, 0.55, 0.61);
    float un = ab * smoothstep(7500.0, 1500.0, p.y); c *= mix(vec3(1.0), vec3(0.62, 0.66, 0.70), un); c = mix(c, vec3(0.62, 0.72, 1.0) * 1.25, uGl * exp(-length((p - uGp) / vec3(4200.0, 3600.0, 4200.0)))); c = mix(c, vec3(0.63, 0.68, 0.735) * (0.94 + 0.06 * rd.y), uMil);` } };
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
const shRT = new T.WebGLRenderTarget(256, 256, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), SHW = 420000, probeRT = new T.WebGLRenderTarget(1, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }), one = new T.Scene(), oneM = new T.Mesh(QUAD); oneM.frustumCulled = false; one.add(oneM); terrU.tS.value = shRT.texture; const shC = new T.Vector2();
const MULT = { transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.SrcAlphaFactor };
function bakeShadow() {
  renderer.setRenderTarget(shRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); for (const v of VOLS) { if (!v.m.visible) continue; if (!v.sh) { v.U.uShC = { value: shC }; v.sh = v.mat('uniform vec2 uShC; void main(){ vec2 q = (gl_FragCoord.xy / 256.0 - 0.5) * ' + SHW.toFixed(1) + ' + uShC; vec3 L = normalize(uSun), a = vec3(q.x, 0.0, q.y); float y0 = max(uB.x, 0.0), s = (uB.y - y0) / L.y / 36.0, x = 0.0; gStep = s; a += L * (y0 - 0.0) / L.y; for (int i = 0; i < 36; i++) { x += den(a + L * s * (float(i) + 0.5), 20000.0, 0).x * s; } gl_FragColor = vec4(vec3(exp(-x * 0.22)), 1.0); }'); Object.assign(v.sh, MULT); } oneM.material = v.sh; renderer.render(one, compC); }
  renderer.setClearColor(0, 0); renderer.setRenderTarget(null);
}
/* ---------- Dichte am Flugzeug: dieselbe Formel, ein Bildpunkt ---------- */
const probeB = new Uint8Array(4), probeU = { value: V(0, 0, 0) };
function probe(p) {
  probeU.value.copy(p); let x = 0; for (const v of VOLS) { if (!v.m.visible) continue; if (!v.pr) { v.U.uPt = probeU; v.pr = v.mat('uniform vec3 uPt; void main(){ gStep = 30.0; float x = 0.0; for (int i = 0; i < 4; i++) x += den(uPt + vec3(float(i) * 12.0 - 18.0, 0.0, 0.0), 50.0, 2).x * 0.25; gl_FragColor = vec4(clamp((log2(max(x, 1e-6)) + 20.0) / 16.0, 0.0, 1.0), 0.0, 0.0, 1.0); }'); v.pr.uniforms = v.U; v.pr.blending = T.NoBlending; } oneM.material = v.pr; renderer.setRenderTarget(probeRT); renderer.render(one, compC); renderer.readRenderTargetPixels(probeRT, 0, 0, 1, 1, probeB); if (probeB[0] > 1) x = Math.max(x, Math.pow(2, probeB[0] / 255 * 16 - 20)); }
  renderer.setRenderTarget(null); return x;
}
function draw() {
  if (!VOL_ON()) { renderer.setRenderTarget(null); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera); renderer.render(overScene, camera); return; }
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uLow.value = DAY.low;
  const on = VOLS.filter(v => v.m.visible); if (on.length > 1) { for (const v of on) { const O = v.U.uO.value, y = (v.o.box[0] + v.o.box[1]) / 2, dy = Math.max(v.o.box[0] - camera.position.y, camera.position.y - v.o.box[1], 0); v.k = v.o.tile ? camera.position.distanceTo(_t.set(O.x, y, O.z)) : dy; } on.sort((a, b) => b.k - a.k).forEach((v, i) => { v.m.renderOrder = i; }); }
  sky.visible = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; camera.layers.enable(1); sky.visible = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); renderer.render(overScene, camera);
}
