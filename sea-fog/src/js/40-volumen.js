// Nebel, Stratus und Seerauch als ein einziges Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte; Ober- und Untergrenze,
// Menge und Temperatur kommen aus demselben Feld wie im Rechenkern (SF.field). Rauschen, Marsch und Schnitt aus lake-effect-snow/src/js/40-volumen.js.
// den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m); q: 2 fein, 1 mittel, 0 grob. Höhen im Bild = wahre Höhe × uVE.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.SEAFOG_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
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
uniform sampler3D tN; uniform sampler2D tD, tH; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3; uniform vec2 uNF, uRes; uniform vec3 uSun, uHaze, uO; uniform float uPix, uLow, uNr, uFar, uBoil, uGl, uHz, uFlow, uY, uH, uExt, uLs; uniform int uSteps; uniform vec4 uSec; uniform vec3 uGp; uniform float uVE, uVn, uFl, uDay, uSm, uTi, uTa, uRag; uniform vec2 uU, uTr;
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
float gStep = 100.0, gCap = 1e9;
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
  vec4 sec = vec4(0.0); if (uSec.x > 0.5) { float oq = quer(ro.xz), dq = quer(rd.xz); if (oq > uSec.y) { if (dq > -1e-5) return vec4(0.0); float tc = (uSec.y - oq) / dq; if (tc >= tf) return vec4(0.0); if (tc > tn) { tn = tc; sec = schnitt(ro + rd * tc, tc); tw = tc; } } else if (dq > 1e-5) tf = min(tf, (uSec.y - oq) / dq); if (tf <= tn) return vec4(0.0); }
  gStep = (tf - tn) / float(uSteps); gCap = 42.0 * uVE / max(abs(rd.y), 0.004); vec3 L = normalize(uSun), C = sec.rgb * sec.a; float mu = dot(rd, L), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = tn + gStep * j * uB.w, Tr = 1.0 - sec.a, tm = sec.a * tw, wm = sec.a, ts = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 300; i++) { if (i >= uSteps * 3 || t > tf || Tr < 0.015) break; vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y * (1.0 + 0.03 * max(0.0, float(i - 40))); continue; } float dt = d.y * (1.0 + 0.02 * max(0.0, float(i - 60))); if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + min(dt, 40.0 + 0.0022 * t) * (0.35 + 0.4 * j)); continue; } t = max(tn, t - dt * 0.4 * j); continue; }
    dt = min(dt, tf - t + 1.0); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;


/* ---------- Dichte ---------- */
// uVn: Streckung des Rauschens, uSm = 1 Seerauch, uRag: wie zerrissen, uTr = (kälteste, wärmste Farbe °C), uTa = Luft über dem Nebel °C; gTop, gC: Obergrenze und Menge am letzten Punkt
const D_SF = `
float gTop = 0.0, gC = 0.0, gB = 0.0;   // gCap (Kopf): von oben gesehen ist die Schicht dünn, grössere Schritte würden sie überspringen
vec4 feld(vec2 k){ return texture(tH, (k - vec2(${SF.G.x0}.0, ${SF.G.z0}.0)) / vec2(${SF.NX * SF.CELL}.0, ${SF.NZ * SF.CELL}.0)); }
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; float y = p.y / uVE; vec2 k = p.xz / 1000.0; vec4 f = feld(k); gC = 0.0; if (f.b < 0.015) return vec2(0.0, 420.0 + t * 0.01);
  vec2 w = uU * uTi; vec3 r = vec3((p.xz - w * 4.0) / uVn, y).xzy; f.b *= smoothstep(0.0, 9.0, min(min(k.x + 130.0, 110.0 - k.x), min(k.y + 70.0, 150.0 - k.y))); float ed = 4.0 * f.b * (1.0 - f.b) + uRag; vec4 gr = nz(vec3(k / 41.0, 0.31)), mi = nz(vec3((k - w * 0.004) / 9.5, 0.67)); bool fern = uSm < 0.5 && uVn > 1.5 && uVn < 9.0; if (fern) { vec2 wk = vec2(dot(k, uU), quer(k)); mi = mix(nz(vec3(wk / vec2(64.0, 24.0), 0.67)), nz(vec3(wk / vec2(21.0, 9.0), 0.23)), 0.35); }
  float b = f.b + ((gr.r - 0.5) * 0.9 + (mi.r - 0.5) * 0.8 + (mi.a - 0.6) * 0.35) * ed, c = uSm > 0.5 ? smoothstep(0.10, 0.42, b) : smoothstep(0.34, 0.66, b); gC = c; if (c <= 0.0) return vec2(0.0, max(140.0, (0.34 - b) * 1500.0) + t * uPix);
  if (uSm > 0.5) { bool weit = uVn > 1.5; vec4 n = nl(vec3(dot(r.xz, uU) / (weit ? 9000.0 : 260.0), y / 90.0 - uTi * 0.02, quer(r.xz) / (weit ? 1100.0 : 150.0)), weit ? 1100.0 : 170.0); if (weit) n.a = 0.12 + n.r * 0.9; vec4 m = nl(vec3(r.x, y - uTi * 1.4, r.z) / 62.0, 62.0); float h = f.r * (0.25 + (weit ? 2.3 : 3.6) * smoothstep(0.35, 0.8, n.a) * (weit ? 0.75 : smoothstep(0.3, 0.7, mi.a))); gTop = h; gB = 0.0; float x = uExt * (weit ? 1.5 : 2.6) * c * smoothstep(h, h * 0.2, y) * smoothstep(weit ? 0.30 : 0.40, 0.62, n.r * 0.6 + m.a * 0.5); return vec2(x, y > h ? max(6.0, (y - h) * 0.7 + min(t * uPix, gCap * 0.4)) : max(3.0, min(t * uPix * 1.7, gCap * 0.4))); }
  vec4 n = nl(dreh(r) / 760.0, 760.0); if (uVn > 9.0) c = smoothstep(0.0, 0.6, c); float bill = (ball(n.g) - 0.62) * (fern ? 18.0 : 52.0) + (mi.g - 0.5) * 34.0 + (gr.a - 0.5) * 30.0; if (fern) { vec2 wq = vec2(dot(p.xz, uU), quer(p.xz)) / 1000.0; bill += (nl(vec3(wq.x / 5.2, wq.y / 17.0, 0.4), 6.0).r - 0.5) * 74.0 + (mi.r - 0.5) * 46.0; } if (q > 0 && t < 60000.0) { vec4 m = nl(dreh(r.zxy) / 215.0 + 0.4, 215.0); bill += (ball(m.a) - 0.62) * 24.0; if (q > 1 && t < 14000.0) bill += (nl(dreh(r) / 58.0, 58.0).a - 0.55) * 13.0 * smoothstep(14000.0, 4000.0, t); }
  gTop = f.r * mix(0.30, 1.0, c) + bill * mix(0.35, 1.0, c); float d = gTop - y; gB = f.g; if (f.g > -20.0) { float u = f.g - 45.0 * (1.0 - smoothstep(85.0, 135.0, f.g)) + (n.r - 0.5) * 46.0 + (n.a - 0.6) * 26.0; d = min(d, y - u); }
  if (d <= 0.0) return vec2(0.0, max(5.0, -d * 0.55 * uVE) + min(t * uPix, gCap)); return vec2(uExt * smoothstep(0.0, 16.0, d) * mix(0.25, 1.0, c), max(9.0, min(t * uPix * 1.7, gCap))); }
vec3 warm(float T){ float x = clamp((T - uTr.x) / (uTr.y - uTr.x), 0.0, 1.0); vec3 c = mix(vec3(0.16, 0.38, 0.80), vec3(0.42, 0.72, 0.93), smoothstep(0.0, 0.33, x)); c = mix(c, vec3(0.97, 0.86, 0.55), smoothstep(0.30, 0.62, x)); return mix(c, vec3(0.94, 0.45, 0.20), smoothstep(0.62, 1.0, x)); }
// Schnittfläche entlang des Windes: Farbe = Lufttemperatur, unten vom Meer gekühlt oder vom Land geheizt, darüber der Nebel
vec4 schnitt(vec3 p, float t){ float y = p.y / uVE; vec2 k = p.xz / 1000.0; vec4 f = feld(k); vec2 d = den(p, t, 2); float kalt = uTa - f.a, H = max(60.0, f.r * 0.92), kk = smoothstep(0.0, 1.6, kalt), hh = mix(520.0, H, kk), T = mix(f.a - y * 0.0065 * (1.0 - kk), uTa + 0.6, smoothstep(hh * 0.75, hh + 130.0, y));
  vec3 c = warm(T); c = mix(c, vec3(0.97), smoothstep(0.0, uExt * 0.7, d.x) * 0.93); return vec4(c, 0.97 * smoothstep(790.0, 710.0, y) * smoothstep(-129.0, -122.0, k.x) * smoothstep(109.0, 102.0, k.x)); }`;
// Licht: von der Obergrenze her gerechnet (Schicht), dazu das Relief der Ballen gegen die Sonne
const KIND = { sf: { d: D_SF, steps: [90, 60], lit: `float yy = p.y / uVE, dp = max(0.0, gTop - yy), bb = gB, tp = gTop, s1 = (28.0 + t * uPix * 3.0) * uVn, sh = den(p + L * s1, t, 1).x + 0.7 * den(p + L * s1 * 2.6, t, 0).x; float tau = min(dp * uExt / max(0.3, L.y) * 0.30, 3.0) + sh / uExt * mix(0.55, 0.85, uDay), ho = exp(-dp / 90.0);
    c = licht(tau, mu, mix(0.55, 1.0, ho), mix(0.72, 1.0, ho)); c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.62) * mix(0.93, 1.03, ho); if (bb > -20.0) c *= mix(1.0, 0.80, smoothstep(0.05, 0.35, rd.y) * smoothstep(60.0, 10.0, yy - bb)); if (uVn > 1.5 && uVn < 9.0) { den(p + vec3(L.x, 0.0, L.z) * 1500.0, t, 1); c *= 0.93 - 0.24 * clamp((gTop - tp) / 46.0, -0.45, 1.0); } else c *= 0.95; c = max(c, vec3(0.75, 0.775, 0.80) * uDay); c *= mix(vec3(0.17, 0.21, 0.30), vec3(1.0), uDay);` } };
const PROG = {}, volScene = new T.Scene(), VOLS = [], blend = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const UNI = ['uB', 'uM', 'uP1', 'uP2', 'uP3'];
// Eine Wolke: o.kind, o.y (Untergrenze), o.h (Dicke), o.ext, o.p1 … p3, o.box (unterster und oberster Punkt), o.path (längster Weg), o.tile = [Mitte x, z, Halbachse x, z]
function volume(o) {
  const K = KIND[o.kind], U = Object.assign({}, VC), v4 = a => new T.Vector4(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0), t = o.tile, c = o.c || [0, 0];
  Object.assign(U, { tH: TV.tF, uO: { value: V(t ? t[0] : c[0], 0, t ? t[1] : c[1]) }, uM: { value: v4(t ? [t[2], t[3], 0, 1] : [o.halfX, o.halfZ, 0, 0]) }, uB: { value: v4([o.box[0], o.box[1], o.path || 1e6, /layer|ci/.test(o.kind) ? 1 : 0]) }, uFlow: { value: 0 }, uY: { value: o.y }, uH: { value: o.h }, uExt: { value: o.ext }, uLs: { value: o.ls || 40 }, uP1: { value: v4(o.p1 || []) }, uP2: { value: v4(o.p2 || []) }, uP3: { value: v4(o.p3 || []) }, uSteps: { value: K.steps[COARSE ? 1 : 0] }, uSec: { value: new T.Vector4(0, 0, 0, 0) }, uGp: { value: V(0, 0, 0) }, uVE: TV.uVE, uVn: { value: 1 }, uFl: { value: 0.3 }, uDay: { value: 1 }, uSm: { value: 0 }, uTi: { value: 0 }, uTa: { value: 19 }, uRag: { value: 0 }, uTr: { value: new T.Vector2(9, 21) }, uU: { value: new T.Vector2(1, 0) } });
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

// Flugzeug frei über dem Nebel: erst nach dem Volumen zeichnen, sonst franst sein Rand im gröberen Volumenbild aus
function frei() { const g = PLN.g; if (!g || !g.visible || S.view !== 'chase' || Math.min(g.position.y, camera.position.y) < (LG.top + 90) * TV.uVE.value) return null; if (!PLN.eb) { PLN.eb = true; g.traverse(o => o.layers.enable(3)); } return g; }
function draw() {
  const fg = frei(); if (fg) fg.visible = false;
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uLow.value = DAY.low;
  const on = VOLS.filter(v => v.m.visible); if (on.length > 1) { for (const v of on) { const O = v.U.uO.value, y = (v.o.box[0] + v.o.box[1]) / 2, dy = Math.max(v.o.box[0] - camera.position.y, camera.position.y - v.o.box[1], 0); v.k = v.o.tile ? camera.position.distanceTo(_t.set(O.x, y, O.z)) : dy; } on.sort((a, b) => b.k - a.k).forEach((v, i) => { v.m.renderOrder = i; }); }
  sky.visible = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; const tv = TREES.visible; TREES.visible = false; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; TREES.visible = tv; camera.layers.enable(1); sky.visible = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); if (fg) { const m = camera.layers.mask; fg.visible = true; camera.layers.set(3); renderer.render(scene, camera); camera.layers.mask = m; } renderer.render(overScene, camera);
}
