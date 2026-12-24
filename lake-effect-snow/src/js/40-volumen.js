// Alle Wolken des Modells als ein einziges Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte: Einzelband über dem See,
// Wolkenstrassen quer dazu, Schneefall darunter, Schnitt entlang des Windes. Rauschen, Licht, Marsch und Schatten aus squall-line/src/js/40-volumen.js.
// den(p, t, q) liefert (Dichte in 1/m, Schrittweite in m); q: 2 fein, 1 mittel, 0 grob für das Licht. Höhen im Bild = wahre Höhe × uVE.
if (!renderer.capabilities.isWebGL2) { fail(); throw new Error('WebGL2'); }
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), QUAD = new T.PlaneGeometry(2, 2);

/* ---------- 3D-Rauschen, auf der Grafikkarte gerechnet: r Wolkenrauschen, g grosse Ballen, b kleine Ballen, a mittlere Ballen ---------- */
const NZ = window.LAKE_N || (COARSE ? 96 : 128), noiseRT = new T.WebGL3DRenderTarget(NZ, NZ, NZ, { depthBuffer: false });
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
uniform sampler3D tN; uniform sampler2D tD, tH; uniform mat4 uVI; uniform vec4 uPA, uB, uM, uP1, uP2, uP3; uniform vec2 uNF, uRes; uniform vec3 uSun, uHaze, uO; uniform float uPix, uLow, uNr, uFar, uBoil, uGl, uHz, uFlow, uY, uH, uExt, uLs; uniform int uSteps; uniform vec4 uSec; uniform vec3 uGp; uniform float uVE, uVn, uAir, uGa, uCe, uCa, uFl; uniform vec2 uU, uK; uniform vec4 uL1[2], uL2[2];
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
  vec4 sec = vec4(0.0); if (uSec.x > 0.5) { float oq = quer(ro.xz), dq = quer(rd.xz); if (oq > uSec.y) { if (dq > -1e-5) return vec4(0.0); float tc = (uSec.y - oq) / dq; if (tc >= tf) return vec4(0.0); if (tc > tn) { tn = tc; sec = schnitt(ro + rd * tc, tc); tw = tc; } } else if (dq > 1e-5) tf = min(tf, (uSec.y - oq) / dq); if (tf <= tn) return vec4(0.0); }
  gStep = (tf - tn) / float(uSteps); vec3 L = normalize(uSun), C = sec.rgb * sec.a; float mu = dot(rd, L), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = tn + gStep * j * uB.w, Tr = 1.0 - sec.a, tm = sec.a * tw, wm = sec.a, ts = 0.0, tl = tn; bool erst = true;
  for (int i = 0; i < 300; i++) { if (i >= uSteps * 3 || t > tf || Tr < 0.015) break; vec3 p = ro + rd * t; vec2 d = den(p, t, 2);
    if (d.x <= 0.0) { tl = t; erst = erst || uB.w < 0.5; t += d.y * (1.0 + 0.03 * max(0.0, float(i - 40))); continue; } float dt = d.y * (1.0 + 0.02 * max(0.0, float(i - 60))); if (erst) { erst = false; if (uB.w < 0.5) { float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = 0.5 * (a + b); if (den(ro + rd * m, m, 1).x > 0.0) b = m; else a = m; } t = min(t, b + min(dt, 40.0 + 0.0022 * t) * (0.35 + 0.4 * j)); continue; } t = max(tn, t - dt * 0.4 * j); continue; }
    dt = min(dt, tf - t + 1.0); float nr = uNr > 0.0 ? mix(0.05, 1.0, smoothstep(uNr, uNr * 1.8, t)) : 1.0, ta = d.x * dt * nr, al = 1.0 - exp(-ta); vec3 c; ts += ta; ${lit}
    C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) return vec4(0.0); t = tm / max(wm, 1e-4); tw = t; ENDE float f = 1.0 - exp(-pow(t / uHz, 1.5)); C = mix(C, uHaze * al, f); return vec4(C, al) * (1.0 - smoothstep(uFar * 0.72, uFar * 0.98, t)); }`;
const TAPS = 'float s1 = uLs, tau = 0.0, jl = fract(j * 7.13 + float(i) * 0.618); for (int k = 0; k < 4; k++) { tau += den(p + L * s1 * (0.80 + 0.08 * jl), t, k < 2 ? 1 : 0).x * s1; s1 *= 2.15; }';   // Abstand der Proben gestreut, damit Schatten weich auslaufen


/* ---------- Dichte: Band, Wolkenstrassen, Schneefall ---------- */
// uU = Windrichtung (x, z), uK = (Wachstum der Wolken mit dem Fetch, Höhe der Inversion über dem See), uP1 = (Abstand der Strassen km, Ordnung 0 … 1, Schneefall der Strassen, –)
// uL1[i] = (b0, a0, a1, halbe Breite) in km, uL2[i] = (Stärke, Obergrenze m über See, Phase, Schneefall in der Mitte cm/h): dieselben Werte wie im Rechenkern (LE.line, LE.inBand).
const D_LE = `
const float SEE = ${LE.LAKE}.0, BAS = ${LE.LAKE + LE.BASE}.0;
vec4 feld(vec2 k){ return texture(tH, (k - vec2(${LE.G.x0}.0, ${LE.G.z0}.0) + ${LE.CELL / 2}) / vec2(${(LE.NX * LE.CELL).toFixed(1)}, ${(LE.NZ * LE.CELL).toFixed(1)})); }
float welle(float a, float l){ return 2.2 * sin(a / 31.0 + l * 2.0) + 1.1 * sin(a / 13.0 + l); }
// Band i: x = Abstand zur Mitte in km, y = Stärke entlang des Sees 0 … 1
vec2 band(int i, float a, float b){ vec4 L = uL1[i]; return vec2(b - L.x - welle(a, uL2[i].z), uL2[i].x * smoothstep(L.y + 35.0, L.y + 150.0, a) * exp(-max(0.0, a - L.z - 25.0) / 55.0) * smoothstep(5.0, 75.0, min(330.0 - abs(a * uU.x - b * uU.y), 190.0 - abs(a * uU.y + b * uU.x)))); }
float hoehe(float F){ return min(uK.y, 500.0 + uK.x * sqrt(max(0.0, F - 12.0) / 100.0)); }
vec2 den(vec3 p, float t, int q){ gFt = t * uPix * 1.3; float y = p.y / uVE, x = 0.0, st = 1e5, sn = 0.0; vec2 k = p.xz / 1000.0; float a = dot(k, uU), b = quer(k); vec3 r = vec3(p.x / uVn, y, p.z / uVn);
  float F = feld(k).r, ruhe = 0.0, d = -4000.0, A = 210.0, fern = smoothstep(25000.0, 260000.0, t), dk = 1.0; vec4 wp = nz(dreh(r) / 6300.0), gr = nz(vec3(a / 46.0, b / 33.0, 0.37));
  for (int i = 0; i < 2; i++) { vec2 e = band(i, a, b); if (e.y < 0.015) continue; float c = abs(e.x) / uL1[i].w, cel = nz(vec3(a / uCe, b / uCe * 1.2, 0.15 + float(i) * 0.4)).a; ruhe = max(ruhe, min(1.0, 1.5 * e.y * (1.0 - smoothstep(24.0, 55.0, abs(e.x))))); if (c > 2.2) continue;
    float tp = smoothstep(0.0, 0.14, e.y) * (uL2[i].y - ${LE.BASE}.0) * pow(e.y, 0.4) * (0.66 + 0.55 * mix(0.55, cel, uCa)) * pow(max(0.0, 1.0 - pow(min(c, 1.0), 2.6)), 0.6), s = min(BAS + tp - y, (1.0 - c) * uL1[i].w * 420.0); if (s > d) { d = s; A = 430.0; }
    sn = max(sn, uL2[i].w * e.y * (1.0 - smoothstep(0.45, 1.0, c + (gr.r - 0.5) * 0.25))); }
  // Wolkenstrassen: Walzen in Windrichtung, mit dem Fetch dicker; ohne Ordnung nur einzelne Zellen
  if (F > 16.0 && ruhe < 0.98 && uK.x > 0.0) { float h = hoehe(F) - ${LE.BASE}.0 - 150.0; if (h > 0.0) { float bw = b + (nz(vec3(a / 230.0, b / 120.0, 0.6)).r - 0.5) * 4.0, wa = 0.5 + 0.5 * cos(bw / uP1.x * 6.2832), z = nz(vec3(a / 95.0, b / 60.0, 0.8)).a, zz = nz(vec3(a / 75.0, b / 70.0, 0.2)).g, m = mix(zz * 1.05 - 0.22, wa * 0.86 + (z - 0.6) * 0.75, uP1.y), f = smoothstep(0.34, 0.86, m) * (1.0 - ruhe); float s = min(BAS + h * (0.25 + 0.85 * f) - y, (f - 0.12) * uP1.x * 330.0); if (s > d) { d = s; A = 210.0; } sn = max(sn, uP1.z * f * smoothstep(300.0, 1300.0, h)); } }
  d = min(d, y - BAS + 90.0 + (gr.a - 0.5) * 220.0);
  if (d > -A * 1.5) { vec4 n = nl(dreh(r) / (A * 7.5), A * 7.5); float g = (ball(n.g) - 0.75) * A * mix(1.25, 0.5, fern) + (ball(wp.g) - 0.75) * A * mix(2.4, 1.6, fern) + (n.r - 0.5) * A * 0.8; if (q > 0 && t < 90000.0) { vec4 c = nl(dreh(r.zxy) / (A * 3.1) + 0.37, A * 3.1); g += (ball(c.a) - 0.75) * A * 0.5 * (1.0 - fern); if (q > 1 && t < 40000.0) g += ((max(c.b, 0.3) - 0.5) * A * 0.26 + (nl(r.yzx / (A * 0.8), A * 0.8).a - 0.5) * A * 0.14) * smoothstep(40000.0, 8000.0, t); }
    g *= uGa * smoothstep(BAS - 100.0, BAS + 500.0, y); float dd = d + g; if (dd > 0.0) { x = uExt * smoothstep(0.0, 110.0, dd); st = max(70.0, t * uPix * 1.6); } else st = max(-dd * 0.5, 30.0 + t * uPix * 1.6); } else st = (-d - A * 0.8) * 0.7;
  // Schneefall: Dichte aus der Sicht (3.9 / Sicht); Streifen vom Wind schräg gestellt
  if (y < BAS + 260.0 && sn > 0.02) { vec2 v = k * 1000.0 - uU * (y - SEE) * 1.4; float l = nz(vec3(v / 5200.0, 0.3 + y / 21000.0)).r, l2 = nz(vec3(v / 1500.0, 0.7 + y / 9000.0)).r, z = 0.00125 * sn * (0.45 + 1.1 * smoothstep(0.3, 0.7, l)) * (0.75 + 0.5 * smoothstep(0.3, 0.7, l2)) * smoothstep(BAS + 260.0, BAS - 60.0, y); if (z > x) { x = z; st = min(st, max(60.0, max(gStep * 0.3, t * uPix * 2.0))); } }
  else if (sn > 0.02) st = min(st, max(60.0, (y - BAS - 200.0) * 0.8));
  return vec2(x, x > 0.0 ? st : max(st, 10.0 + t * uPix)); }
// Schnittfläche entlang des Windes: Luft vom kalten Blau (ankommend) zum warmen Orange (über dem See geheizt), Wolke, Schnee, Inversion
vec4 schnitt(vec3 p, float t){ float y = p.y / uVE; vec2 k = p.xz / 1000.0; float a = dot(k, uU), b = quer(k), F = feld(k).r; vec2 d = den(p, t, 2); float cl = smoothstep(0.0, uExt * 0.35, d.x), hh = SEE + hoehe(F);
  float mi = 1.0 - smoothstep(-260.0, 160.0, y - hh + (nz(vec3(k / 21.0, y / 2600.0)).r - 0.5) * 420.0), w = clamp(sqrt(max(0.0, F - 4.0) / 190.0), 0.0, 1.0) * step(0.001, uK.x); vec3 kalt = mix(vec3(0.42, 0.62, 0.90), vec3(0.20, 0.38, 0.72), clamp(y / 6500.0, 0.0, 1.0)), warm = mix(vec3(0.97, 0.62, 0.30), vec3(0.93, 0.76, 0.52), clamp((y - SEE) / max(hh - SEE, 1.0), 0.0, 1.0)), c = mix(kalt, warm, mi * w * 0.9);
  float in_ = uK.y + SEE; c = mix(c, vec3(0.75, 0.16, 0.24), (1.0 - smoothstep(22.0, 55.0, abs(y - in_))) * step(uK.y, 5000.0) * 0.9);
  if (d.x > 0.0 && y < BAS + 100.0 && d.x < 0.016) c = mix(c, vec3(0.86, 0.90, 0.96), 0.12 + 0.5 * smoothstep(0.0, 0.010, d.x)); c = mix(c, mix(mix(vec3(0.60, 0.66, 0.75), vec3(0.98), smoothstep(BAS, BAS + 3200.0, y)), warm, 0.34 * w), cl * 0.93);
  return vec4(c, 0.96 * smoothstep(7600.0, 6900.0, y) * smoothstep(-329.0, -300.0, k.x) * smoothstep(329.0, 305.0, k.x)); }`;
const KIND = { le: { d: D_LE, steps: [110, 74], lit: TAPS.replace('s1 = uLs', 's1 = uLs * mix(1.0, uVE, 0.55)') + ` float yy = p.y / uVE, hh = clamp((yy - uY) / uH, 0.0, 1.0); tau = tau / mix(1.0, uVE, 0.55) + (1.0 - hh) * 1.2 * smoothstep(0.35, 0.0, hh); float up = (260.0 + t * uPix * 3.0) * uVE, ao = exp(-0.045 * up / uVE * (den(p + vec3(0.2 * up, up, 0.2 * up), t, 1).x + den(p + vec3(-0.1 * up, 2.2 * up, 0.5 * up), t, 0).x));
    if (yy < BAS + 60.0 && d.x < 0.018) c = mix(mix(vec3(0.47, 0.52, 0.59), vec3(0.70, 0.735, 0.78), uAir), vec3(0.82, 0.855, 0.90), mix(smoothstep(SEE, BAS, yy) * 0.35 + 0.35, 1.0, exp(-tau * 0.8))); else { float fe = smoothstep(25000.0, 260000.0, t); c = licht(tau * mix(0.8, 0.58, fe), mu, hh, mix(mix(0.50, 0.56, fe), 1.0, ao)) * mix(0.90, 0.81, fe) + vec3(0.15, 0.17, 0.20) * (1.0 - fe) * (1.0 - exp(-tau * 0.35)) * mix(0.45, 1.0, hh); } c *= mix(vec3(1.0), vec3(0.62, 0.67, 0.73), smoothstep(BAS + 700.0, BAS - 50.0, yy) * smoothstep(-0.10, 0.04, rd.y) * smoothstep(1500.0, 600.0, ro.y / uVE)); c = max(c, vec3(0.57, 0.61, 0.66) * exp(-t / 2600.0));` } };
const PROG = {}, volScene = new T.Scene(), VOLS = [], blend = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const UNI = ['uB', 'uM', 'uP1', 'uP2', 'uP3'];
// Eine Wolke: o.kind, o.y (Untergrenze), o.h (Dicke), o.ext, o.p1 … p3, o.box (unterster und oberster Punkt), o.path (längster Weg), o.tile = [Mitte x, z, Halbachse x, z]
function volume(o) {
  const K = KIND[o.kind], U = Object.assign({}, VC), v4 = a => new T.Vector4(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0), t = o.tile, c = o.c || [0, 0];
  Object.assign(U, { tH: TV.tF, uO: { value: V(t ? t[0] : c[0], 0, t ? t[1] : c[1]) }, uM: { value: v4(t ? [t[2], t[3], 0, 1] : [o.halfX, o.halfZ, 0, 0]) }, uB: { value: v4([o.box[0], o.box[1], o.path || 1e6, /layer|ci/.test(o.kind) ? 1 : 0]) }, uFlow: { value: 0 }, uY: { value: o.y }, uH: { value: o.h }, uExt: { value: o.ext }, uLs: { value: o.ls || 40 }, uP1: { value: v4(o.p1 || []) }, uP2: { value: v4(o.p2 || []) }, uP3: { value: v4(o.p3 || []) }, uSteps: { value: K.steps[COARSE ? 1 : 0] }, uSec: { value: new T.Vector4(0, 0, 0, 0) }, uGp: { value: V(0, 0, 0) }, uVE: TV.uVE, uVn: { value: 1 }, uAir: { value: 0 }, uGa: { value: 1 }, uCe: { value: 90 }, uCa: { value: 1 }, uFl: { value: 0.3 }, uU: { value: new T.Vector2(1, 0) }, uK: { value: new T.Vector2() }, uL1: { value: [new T.Vector4(), new T.Vector4()] }, uL2: { value: [new T.Vector4(), new T.Vector4()] } });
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

/* ---------- Schatten der Wolken am Boden: Karte von 700 km Seitenlänge, einmal je Himmel gerechnet ---------- */
const shRT = new T.WebGLRenderTarget(512, 512, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), SHW = 700000, one = new T.Scene(), oneM = new T.Mesh(QUAD); oneM.frustumCulled = false; one.add(oneM); TV.tS.value = shRT.texture; const shC = new T.Vector2();
const MULT = { transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.SrcAlphaFactor };
function bakeShadow() {
  renderer.setRenderTarget(shRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); for (const v of VOLS) { if (!v.m.visible) continue; if (!v.sh) { v.U.uShC = { value: shC }; v.sh = v.mat('uniform vec2 uShC; void main(){ vec2 q = (gl_FragCoord.xy / 512.0 - 0.5) * ' + SHW.toFixed(1) + ' + uShC; vec3 L = normalize(uSun), a = vec3(q.x, 174.0 * uVE, q.y); float y0 = 850.0 * uVE, s = (uB.y - y0) / L.y / 24.0, x = 0.0; gStep = s; a += L * (y0 - 174.0 * uVE) / L.y; for (int i = 0; i < 24; i++) { x += den(a + L * s * (float(i) + 0.5), 60000.0, 0).x * s; } gl_FragColor = vec4(vec3(exp(-x / uVE * 0.10)), 1.0); }'); Object.assign(v.sh, MULT); } oneM.material = v.sh; renderer.render(one, compC); }
  renderer.setClearColor(0, 0); renderer.setRenderTarget(null);
}
function draw() {
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uLow.value = DAY.low;
  const on = VOLS.filter(v => v.m.visible); if (on.length > 1) { for (const v of on) { const O = v.U.uO.value, y = (v.o.box[0] + v.o.box[1]) / 2, dy = Math.max(v.o.box[0] - camera.position.y, camera.position.y - v.o.box[1], 0); v.k = v.o.tile ? camera.position.distanceTo(_t.set(O.x, y, O.z)) : dy; } on.sort((a, b) => b.k - a.k).forEach((v, i) => { v.m.renderOrder = i; }); }
  sky.visible = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; const tv = TREES.visible, fv = FLAKES.visible; TREES.visible = FLAKES.visible = false; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; TREES.visible = tv; FLAKES.visible = fv; camera.layers.enable(1); sky.visible = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); renderer.render(compS, compC); renderer.render(overScene, camera);
}
