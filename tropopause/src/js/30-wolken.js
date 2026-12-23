// Volumenwolken (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte: das Gewitter mit Türmen, Amboss, Dom und Regen, die Wolkenschichten
// am Flugzeug und die Wolken des Tages auf dem Globus. Die Tropopause wird als durchsichtige Fläche im selben Strahl gezeichnet, so steckt der Dom wirklich darin.
// Rauschen, Licht und Marsch aus squall-line/src/js/40-volumen.js. den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m); q: 2 fein, 1 mittel, 0 grob für das Licht.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.TP_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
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
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
const VC = { tN: { value: noiseRT.texture }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uFar: { value: 260000 }, uHz: { value: 150000 }, uAlt: { value: 0 }, uSh: { value: new T.Vector4(0, 0, 0, 60000) }, uShC: { value: new T.Vector2(0, 0) } };
const HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3, uP4, uSh; uniform vec2 uNF, uRes, uShC; uniform vec3 uSun, uHaze; uniform float uPix, uLow, uFar, uHz, uFlow, uY, uH, uExt, uLs, uAlt; uniform int uSteps;
float ball(float g){ return 1.0 - (1.0 - g) * (1.0 - g); }
vec4 nz(vec3 p){ return textureLod(tN, p, 0.0); }
float gFt = 0.0; vec4 nl(vec3 p, float kachel){ return textureLod(tN, p, max(0.0, log2(gFt * ${NZ}.0 / kachel + 1e-6))); }
void strahl(out vec3 ro, out vec3 rd, out float tMaxD){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tMaxD = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
vec3 dreh(vec3 p){ return vec3(p.x * 0.74 + p.y * 0.58 - p.z * 0.34, -p.x * 0.18 + p.y * 0.66 + p.z * 0.73, p.x * 0.648 - p.y * 0.478 + p.z * 0.593); }
float smax(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }
float gStep = 100.0;
// Tropopause als Fläche: Höhe uSh.x + uSh.y · x (m), Deckkraft uSh.z, Radius uSh.w
vec4 flaeche(vec3 ro, vec3 rd, float tD, out float ts){ ts = -1.0; if (uSh.z < 0.001) return vec4(0.0); float q = rd.y - uSh.y * rd.x; if (abs(q) < 1e-6) return vec4(0.0); ts = (uSh.x + uSh.y * ro.x - ro.y - uAlt) / q; if (ts <= 0.0 || ts > tD) { ts = -1.0; return vec4(0.0); }
  vec3 p = ro + rd * ts; float r = length(p.xz - uShC) / uSh.w; if (r > 1.0) { ts = -1.0; return vec4(0.0); } vec2 g = (p.xz + vec2(uFlow, 0.0)) / 10000.0, w = vec2(ts * uPix / 10000.0) / max(abs(q), 0.02) + 1e-5, l = smoothstep(w * 2.2, w * 0.8, abs(fract(g - 0.5) - 0.5)); float fr = pow(1.0 - abs(q), 5.0), li = max(l.x, l.y) * (1.0 - smoothstep(0.05, 0.25, max(w.x, w.y)));
  float a = uSh.z * (0.17 + 0.40 * fr + 0.30 * li) * smoothstep(1.0, 0.55, r) * smoothstep(0.0, 900.0, ts); vec3 c = mix(vec3(0.50, 0.30, 0.92), vec3(0.86, 0.80, 1.0), max(li * 0.8, fr * 0.35)); return vec4(c * a, a); }`;
// Licht: tau = optische Dicke zur Sonne, mu = Winkel zur Sonne, h = Höhe in der Wolke 0 … 1, ao = Abschattung in den Falten
const LICHT = `
vec3 sonne(){ return mix(vec3(1.0, 0.975, 0.93), vec3(1.0, 0.66, 0.40), uLow); }
vec3 licht(float tau, float mu, float h, float ao){ float ms = 0.55 * exp(-tau * 0.16) + 0.45 / (1.0 + 0.09 * tau), ph = 0.92 + 0.5 * pow(max(mu, 0.0), 5.0) * exp(-tau * 0.12) + 0.10 * mu * mu;
  vec3 amb = mix(mix(vec3(0.27, 0.30, 0.34), vec3(0.25, 0.22, 0.27), uLow), mix(vec3(0.36, 0.44, 0.56), vec3(0.36, 0.35, 0.46), uLow), h); return sonne() * ms * ph * 0.76 * mix(0.8, 1.0, ao) + amb * ao * 0.76; }`;
// Marsch mit übersprungenem leerem Raum; beim Eintritt wird die Oberfläche durch Halbieren gesucht. LIT = Zeile, die aus p die Farbe c rechnet
const march = lit => `
vec4 lauf(vec3 ro, vec3 rd, float tD){
  float ts; vec4 F = flaeche(ro, rd, tD, ts); bool fl = ts > 0.0;
  vec3 bn = vec3(-uM.x + uM.z, uB.x - uAlt, -uM.y), bx = vec3(uM.x + uM.z, uB.y - uAlt, uM.y), iv = 1.0 / (rd + vec3(1e-7)), ta = (bn - ro) * iv, tb = (bx - ro) * iv, t0 = min(ta, tb), t1 = max(ta, tb);
  float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), min(tD, uFar)); if (tf <= tn || uExt <= 0.0) return F;
  gStep = (tf - tn) / float(uSteps); vec3 L = normalize(uSun), C = vec3(0.0); float mu = dot(rd, L), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = tn + min(gStep, 400.0 + tn * 0.02) * j, Tr = 1.0, tm = 0.0, wm = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 260; i++) { if (i >= uSteps * 3 || t > tf || Tr < 0.015) break; if (fl && t > ts) { fl = false; C += Tr * F.rgb; Tr *= 1.0 - F.a; } vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = true; t += d.y * (1.0 + 0.03 * max(0.0, float(i - 40))); continue; } float dt = d.y * (1.0 + 0.02 * max(0.0, float(i - 60))); if (erst && uB.w < 0.5) { erst = false; float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + min(dt, 60.0 + 0.0022 * t) * (0.35 + 0.4 * j)); continue; }
    dt = min(dt, tf - t + 1.0); float al = 1.0 - exp(-d.x * dt); vec3 c; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  if (wm > 0.001) { float f = 1.0 - exp(-pow(tm / wm / uHz, 1.5)); C = mix(C, uHaze * (1.0 - Tr), f * wm); } if (fl) { C += Tr * F.rgb; Tr *= 1.0 - F.a; } return vec4(C, 1.0 - Tr); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { tau += den(p + L * s1 * (0.70 + 0.25 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; }';

/* ---------- Das Gewitter ----------
   uP1 = (Untergrenze, Höhe des Turms, Höhe des Doms, Radius des Turms), uP2 = (Breite des Ambosses, Neigung mit der Höhe, Ausschlag der Ballen, Regen 0 … 1), uP3 = (Alter 0 … 1, Zug mit dem Wind 0 … 1, –, –). Der Wind weht nach +x. */
const D_CB = `
float achse(float y){ return uP2.y * max(y - uP1.x, 0.0); }
float turm(vec3 p, float y){ float R = uP1.w, yt = uP1.y, H = yt - uP1.x, h = clamp((y - uP1.x) / max(H, 1.0), 0.0, 1.0), ax = achse(y), d = -1e5; vec2 c = p.xz - vec2(ax, 0.0); float r0 = R * (0.92 + 0.16 * h);
  d = r0 - length(vec2(length(c), max(0.0, y - (yt - r0 * 0.75)) * 1.35));
  vec4 T1[5] = vec4[5](vec4(-1.00, 0.35, 0.62, 0.80), vec4(-0.55, -0.95, 0.58, 0.68), vec4(-1.75, -0.35, 0.50, 0.50), vec4(-0.45, 1.10, 0.52, 0.56), vec4(-2.40, 0.40, 0.40, 0.34));
  for (int i = 0; i < 5; i++) { vec4 k = T1[i]; float ri = R * k.z, ti = uP1.x + H * k.w * mix(0.55, 1.0, uP3.x); vec2 e = p.xz - vec2(ax * 0.8, 0.0) - k.xy * R * 0.92; d = smax(d, ri - length(vec2(length(e), max(0.0, y - (ti - ri)) * 1.15)), R * 0.35); }
  if (uP1.z > yt + 50.0) { vec3 v = vec3(c.x / (R * 0.86), (y - yt + 700.0) / (uP1.z - yt + 700.0), c.y / (R * 0.86)); d = smax(d, (1.0 - length(v)) * (uP1.z - yt + 700.0) * 0.8, 500.0); } return d; }
float amboss(vec3 p, float y, float n){ float W = uP2.x; if (W < 200.0) return -1e5; float x = p.x - achse(uP1.y) , wi = uP3.y, a = x > 0.0 ? W * (1.0 + 1.35 * wi) : W * (1.0 - 0.52 * wi), g = length(vec2(x / a, p.z / (W * (1.0 - 0.12 * wi)))) + (n - 0.5) * 0.30, th = mix(uP1.y * 0.22, uP1.y * 0.022, smoothstep(0.0, 0.92, g)), top = uP1.y - 120.0 * g, ym = top - th * 0.5; return min(th * 0.5 - abs(y - ym), (1.0 - g) * W * 0.4); }
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; float y = p.y + uAlt, A = uP2.z, x = 0.0, st, fern = smoothstep(30000.0, 110000.0, t), hoch = smoothstep(uP1.y * 0.72, uP1.y * 0.98, y); vec3 w = dreh(vec3(p.x, y - uFlow, p.z)); vec4 wp = nz(w / (A * 15.0));
  float s = turm(p + vec3((wp.r - 0.5), 0.0, (wp.a - 0.5)) * A * 1.4, y);
  if (s > -A * 2.2) { vec4 a = nl(w / (A * 7.5), A * 7.5); float b = (ball(wp.g) - 0.75) * A * 2.6 + (ball(a.g) - 0.75) * A * mix(1.4, 0.8, fern) + (a.r - 0.5) * A * 0.8; if (q > 0) { vec4 c = nl(w.zxy / (A * 3.1) + 0.37, A * 3.1); b += (ball(c.a) - 0.75) * A * 0.5 * (1.0 - 0.6 * fern); if (q > 1 && t < 90000.0) b += ((max(c.b, 0.3) - 0.5) * A * 0.24 + (nl(w.yzx / (A * 0.8), A * 0.8).a - 0.5) * A * 0.14) * (1.0 - fern); }
    b *= 1.0 - 0.35 * hoch; float d = min(s + b, y - uP1.x + (a.r - 0.5) * 220.0); if (d > 0.0) { x = uExt * mix(1.0, 0.5, hoch) * smoothstep(0.0, mix(90.0, 300.0, hoch), d); st = max(60.0, t * uPix * 1.6); } else st = max(-d * 0.5, 36.0 + t * uPix * 1.6); } else st = (-s - A * 1.2) * 0.7;
  if (uP2.x > 200.0 && y > uP1.y * 0.55) { vec4 e = nl(vec3(p.x / 34000.0, 0.31, p.z / 26000.0), 12000.0); float sa = amboss(p, y, e.r); if (sa > -900.0) { vec4 f = nl(vec3((p.x - uFlow * 2.0) / 15000.0, y / 4200.0, p.z / 5600.0), 5400.0); sa += ((f.r - 0.5) * 620.0 + (f.a - 0.5) * 260.0) * smoothstep(uP1.y * 1.01, uP1.y * 0.90, y); if (q > 1) sa += (nl(vec3(p.x / 5400.0, y / 1900.0, p.z / 1900.0) + 0.3, 2200.0).r - 0.5) * 260.0;
      if (sa > 0.0) { x = max(x, uExt * 0.26 * smoothstep(0.0, 420.0, sa)); st = min(st, max(90.0, t * uPix * 1.6)); } else st = min(st, max(-sa * 0.45, 44.0 + t * uPix * 1.5)); } else st = min(st, -sa * 0.55); } else if (uP2.x > 200.0) st = min(st, max((uP1.y * 0.55 - y) * 0.9, 80.0));
  if (y < uP1.x + 500.0 && uP2.w > 0.01) { float r = length((p.xz - vec2(uP1.w * 0.1 - (uP1.x - y) * 0.25, 0.0)) / uP1.w), l = nz(vec3((p.x + y * 0.25) / 5200.0, 0.4, p.z / 4300.0)).r, z = 0.0009 * uP2.w * smoothstep(1.05, 0.45, r) * (0.25 + 1.6 * smoothstep(0.34, 0.68, l)); if (z > 1e-6) { x = max(x, z); st = min(st, max(160.0, t * uPix * 2.0)); } else st = min(st, max((r - 1.05) * uP1.w * 0.6, 200.0)); }
  return vec2(x, x > 0.0 ? st : max(st, 12.0 + t * uPix)); }`;
/* ---------- Wolkenschichten am Flugzeug: uP1 = tiefe Schicht (unten, oben, Bedeckung, –), uP2 = hohe Schicht (unten, oben, Bedeckung, Neigung der Obergrenze in m je m) ---------- */
const D_LAY = `
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; float y = p.y + uAlt, x = 0.0, st; vec3 r = vec3(p.x + uFlow, y, p.z); float o2 = uP2.y + uP2.w * p.x, o1 = uP1.y; float a = y < uP1.x ? uP1.x - y : y > o1 ? y - o1 : 0.0, b = uP2.z < 0.02 ? 1e5 : y < uP2.x ? uP2.x - y : y > o2 ? y - o2 : 0.0; st = max(90.0, min(a, b) * 0.8);
  if (a <= 0.0 && uP1.z > 0.02) { float h = (y - uP1.x) / (o1 - uP1.x); vec4 g = nl(r / vec3(61000.0, 30000.0, 47000.0), 40000.0), f = nl(dreh(r) / 9200.0, 9200.0); float n = g.r * 0.62 + (ball(f.g) * 0.6 + f.r * 0.4) * 0.38; if (q > 0) n += (nl(dreh(r) / 2600.0, 2600.0).a - 0.5) * 0.10; float d = n - mix(0.74, 0.34, uP1.z) - 0.34 * h * h - 0.10 * smoothstep(0.12, 0.0, h); x = 0.0055 * smoothstep(0.0, 0.10, d); st = x > 0.0 ? max(130.0, t * 0.010) : max(170.0, max(-d * 2600.0, t * 0.012)); }
  if (b <= 0.0) { float H = o2 - uP2.x, h = (y - uP2.x) / H; vec4 g = nl(vec3(r.x / 90000.0, y / 26000.0, r.z / 42000.0) + 0.2, 40000.0), f = nl(vec3(r.x / 26000.0, y / 6000.0, r.z / 7000.0), 7000.0); float n = g.r * 0.6 + f.r * 0.4; if (q > 0) n += (nl(vec3(r.x / 8000.0, y / 2300.0, r.z / 1900.0), 2300.0).r - 0.5) * 0.16; float d = n - mix(0.66, 0.30, uP2.z) - 0.22 * (1.0 - h) * (1.0 - h), z = 0.00042 * smoothstep(0.0, 0.22, d) * smoothstep(0.0, 0.05, 1.0 - h); if (z > 0.0) { x = max(x, z); st = max(min(st, 420.0), t * 0.014); } else st = min(st, max(260.0, t * 0.014)); }
  return vec2(x, st); }`;
const KIND = { cb: { d: D_CB, steps: [92, 62], lit: TAPS + ` float hh = clamp((p.y + uAlt - uY) / uH, 0.0, 1.0), y = p.y + uAlt; tau += (1.0 - hh) * 1.6 * smoothstep(0.25, 0.0, hh); float up = 420.0 + t * uPix * 5.0, ao = exp(-0.16 * up * (den(p + vec3(0.25 * up, up, 0.0), t, 1).x + 0.6 * den(p + vec3(0.7 * up, 2.3 * up, 0.0), t, 0).x)); c = licht(tau * 0.95, mu, hh, mix(0.46, 1.0, ao)) * 0.98; if (d.x < 0.0016 && y < uP1.x + 200.0) c = vec3(0.45, 0.50, 0.57);` },
  lay: { d: D_LAY, steps: [84, 56], lit: 'float s1 = 260.0, tau = 0.0; for (int k = 0; k < 3; k++) { tau += den(p + L * s1 * 0.8, t, 0).x * s1; s1 *= 2.1; } float hh = clamp((p.y + uAlt) / 9000.0, 0.0, 1.0); c = licht(tau * 0.8, mu, 0.45 + 0.5 * hh, exp(-tau * 0.25) * 0.4 + 0.6) * 1.02;' } };
const FULL = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }, volScene = new T.Scene(), v4 = (a, b, c, d) => new T.Vector4(a || 0, b || 0, c || 0, d || 0);
function volume(kind, layer) { const K = KIND[kind], U = Object.assign({}, VC, { uM: { value: v4() }, uB: { value: v4(0, 0, 0, layer ? 1 : 0) }, uFlow: { value: 0 }, uY: { value: 0 }, uH: { value: 1 }, uExt: { value: 0.022 }, uLs: { value: 150 }, uP1: { value: v4() }, uP2: { value: v4() }, uP3: { value: v4() }, uP4: { value: v4() }, uSteps: { value: K.steps[COARSE ? 1 : 0] } });
  const m = new T.Mesh(QUAD, new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: FULL_VS, fragmentShader: HEAD + LICHT + K.d + march(K.lit) + 'void main(){ vec3 ro, rd; float tD; strahl(ro, rd, tD); vec4 c = lauf(ro, rd, tD); if (c.a < 0.003) discard; gl_FragColor = c; }' }, FULL))); m.frustumCulled = false; m.visible = false; volScene.add(m); return { m, U }; }
const CB = volume('cb'), LAY = volume('lay', true);

/* ---------- Wolken des Tages auf dem Globus: Bedeckung und Obergrenze aus den Daten, die Form aus Rauschen ---------- */
const CU = Object.assign({}, VC, { tA: { value: null }, tB: { value: null }, uK: { value: 0 }, uN: { value: new T.Vector2(240, 121) }, uInv: { value: new T.Matrix4() }, uL: LOK, uCut: HU.uCut, uFade: HU.uFade, uT: { value: 0 } });
const gVol = new T.Scene(), GCL = new T.Mesh(QUAD, new T.ShaderMaterial(Object.assign({ uniforms: CU, vertexShader: FULL_VS, fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler3D tN; uniform sampler2D tD; uniform mat4 uInv; uniform vec4 uPA, uCut, uFade; uniform vec2 uNF, uRes; uniform vec3 uL; uniform float uT; ${FELD_GL}
const float R0 = ${RE.toFixed(1)}; float nz(vec3 p){ return textureLod(tN, p, 0.0).r; }
float dens(vec3 p){ float r = length(p), h = r - R0; vec3 d = p / r; vec3 c = feld(d); float top = c.g; if (h < 0.7 || h > top + 0.6 || c.r < 0.08 || top < 1.0) return 0.0; if (uCut.w > 0.5 && dot(p, uCut.xyz) > 0.0) return 0.0;
  float n = nz(p * 0.031) * 0.42 + textureLod(tN, p * 0.083 + 0.3, 0.0).g * 0.33 + textureLod(tN, p * 0.21 + 0.7, 0.0).a * 0.25, u = h / max(top, 1.0), hoch = smoothstep(4.0, 10.0, top); return clamp((n - mix(0.80, 0.40, c.r * mix(0.72, 1.0, hoch)) - 0.18 * u * u) * 5.0, 0.0, 1.0) * smoothstep(top + 0.6, top - 0.8, h) * mix(0.55, 1.0, hoch); }
void main(){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 q = vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0), ro = (uInv * vec4(0.0, 0.0, 0.0, 1.0)).xyz, rd = normalize((uInv * vec4(q, 0.0)).xyz); float tD1 = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(q);
  float b = dot(ro, rd), R1 = R0 + 17.0, D = b * b - dot(ro, ro) + R1 * R1; if (D <= 0.0) discard; float s = sqrt(D), t0 = max(-b - s, 0.0), t1 = min(-b + s, tD1); if (t1 <= t0) discard; t1 = min(t1, t0 + 150.0); const int NS = ${COARSE ? 34 : 52};
  float dt = (t1 - t0) / float(NS), t = t0 + dt * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), Tr = 1.0; vec3 C = vec3(0.0), L = normalize(uL);
  for (int i = 0; i < NS; i++) { if (Tr < 0.03) break; vec3 p = ro + rd * t; float d = dens(p); if (uFade.w > 0.0) d *= 1.0 - smoothstep(uFade.w * 0.72, uFade.w, acos(clamp(dot(normalize(p), uFade.xyz), -1.0, 1.0))); if (d > 0.004) { float sh = exp(-(dens(p + L * 1.1) * 1.2 + dens(p + L * 2.8) * 2.0) * 0.8), nl = max(dot(normalize(p), L), 0.0); vec3 c = mix(vec3(0.50, 0.57, 0.70), vec3(1.0, 0.99, 0.97), clamp(0.10 + 0.85 * sh, 0.0, 1.0)) * (0.62 + 0.42 * nl); float a = 1.0 - exp(-d * dt * 0.95); C += Tr * a * c; Tr *= 1.0 - a; } t += dt; }
  float al = 1.0 - Tr; if (al < 0.004) discard; gl_FragColor = vec4(C, al); }` }, FULL))); GCL.frustumCulled = false; gVol.add(GCL);

// Zusammensetzen: das Volumenbild über das fertige Bild legen
const compS = new T.Scene(), compM = new T.Mesh(QUAD, new T.ShaderMaterial({ uniforms: { t: { value: volRT.texture }, uP: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * 0.32; c += (texture2D(t, vUv + uP * vec2(0.8, 0.3)) + texture2D(t, vUv + uP * vec2(-0.8, -0.3)) + texture2D(t, vUv + uP * vec2(-0.3, 0.8)) + texture2D(t, vUv + uP * vec2(0.3, -0.8))) * 0.17; if (c.a < 0.002) discard; gl_FragColor = c; }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); compM.frustumCulled = false; compS.add(compM);
let volScale = COARSE ? 0.42 : 0.55;
function sizeVol(w, h) { const k = Math.min(renderer.getPixelRatio() * volScale, 1500 / Math.max(w, h)), a = Math.max(4, Math.round(w * k)), b = Math.max(4, Math.round(h * k)); depthRT.setSize(a, b); volRT.setSize(a, b); VC.uRes.value.set(a, b); compM.material.uniforms.uP.value.set(1 / a, 1 / b); }
// Über die Erde gelegt, unter der Hülle: dieselbe Fläche noch einmal, als Teil der Kugelszene
const gQuad = new T.Mesh(QUAD, compM.material); gQuad.frustumCulled = false; gQuad.renderOrder = 2; gS.add(gQuad);
camera.layers.enable(1); const overScene = new T.Scene(), gOver = new T.Scene(), gO = new T.Group(); gOver.add(gO);                 // Linien und Marken über den Wolken
const hideInDepth = [];
function camUni() { camera.updateMatrixWorld(); const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; }
function depthPass(sc) { sc.overrideMaterial = depthMat; const v = hideInDepth.map(o => o.visible); hideInDepth.forEach(o => { o.visible = false; }); camera.layers.disable(1); renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(sc, camera); sc.overrideMaterial = null; camera.layers.enable(1); hideInDepth.forEach((o, i) => { o.visible = v[i]; }); renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); }
hideInDepth.push(sky, SHELL, halo, PIN, gQuad);
function drawLocal() { camUni(); depthPass(scene); renderer.render(volScene, compC); renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); renderer.render(overScene, camera); }
const _im = new T.Matrix4();
function drawGlobe(clouds) { camUni(); gG.updateMatrixWorld(true); _im.copy(gG.matrixWorld).invert(); LOK.value.copy(gKey.position).normalize().transformDirection(_im); CAML.value.copy(camera.position).applyMatrix4(_im); gQuad.visible = clouds; if (clouds) { CU.uInv.value.multiplyMatrices(_im, camera.matrixWorld); depthPass(gS); renderer.render(gVol, compC); } renderer.setRenderTarget(null); renderer.clear(); renderer.render(gS, camera); renderer.render(gOver, camera); }
