// Kondensstreifen als echtes Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft durch die Dichte: je Triebwerk eine Abgasfahne, die sich
// nach der Verdünnung weitet, in die Randwirbel einrollt, sinkt, wellig wird und nach einigen Minuten als schräge, faserige Fläche ausbreitet.
// Dieselben Formeln wie in 05-rechnen.js (plumeR, sink, width, depth, od). Gerechnet wird in halber Auflösung in ein eigenes Bild, mit der Tiefe
// von Flugzeug und Gelände, damit diese den Streifen richtig verdecken.
makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1]], { renderer });                                               // legt das 3D-Rauschen an (gemeinsam/volumenwolken.js)
const NOISE3 = makeVolumenWolke.noise;
if (!renderer.capabilities.isWebGL2 || !NOISE3) { fail(); throw new Error('WebGL2'); }
NOISE3.minFilter = NOISE3.magFilter = T.LinearFilter;
const volScene = new T.Scene(), VOLS = [];
const depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
const VC = { tN: { value: NOISE3 }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uDay: { value: 1 }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uJ: { value: 0 } };
const VOL_VS = 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const VOL_HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD; uniform mat4 uVI; uniform vec4 uPA; uniform vec2 uNF; uniform vec2 uRes; uniform float uPix, uDay, uLow, uJ; uniform vec3 uSun, uHaze;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nz(vec3 p){ return texture(tN, p).r; }
void strahl(out vec3 ro, out vec3 rd, out float tMaxD){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tMaxD = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
// Rauschen mit gleitender Körnung: size = Grösse der Ballen in m, Stufen sind Zweierpotenzen, damit nichts springt
float nzS(vec3 p, float size){ float k = log2(size * 3.2), f = floor(k), u = k - f; float a = nz(p / exp2(f)), b = nz(p / exp2(f + 1.0)); return mix(a, b, u); }
// Rauschen kachelt: der lange Weg in x wird schräg durch den Würfel geführt, damit sich kein Muster wiederholt
vec3 dreh(vec3 p){ return vec3(p.x * 0.83 + p.y * 0.52 - p.z * 0.21, p.x * 0.31 + p.y * 0.78 + p.z * 0.54, p.x * 0.463 - p.y * 0.34 + p.z * 0.82); }
vec3 eis(float T, float mu, float dick){ float ph = 0.55 + 0.45 * pow(max(mu, 0.0), 6.0) + 0.9 * pow(max(mu, 0.0), 40.0); vec3 s = mix(vec3(1.0, 0.97, 0.92), vec3(1.0, 0.72, 0.5), uLow) * (0.26 + 0.74 * T) * ph * 0.86, a = mix(vec3(0.44, 0.51, 0.66), mix(vec3(0.42, 0.49, 0.60), vec3(0.42, 0.40, 0.48), uLow), uDay); return a + s * uDay; }`;
const TR_FS = VOL_HEAD + `
uniform vec3 uO; uniform vec2 uF; uniform vec4 uE[4]; uniform int uNE; uniform vec2 uA; uniform float uB, uK, uOn, uLife, uFlow, uBase, uX, uCut, uL, uWing, uOd, uDense; uniform vec3 uTe; uniform int uSteps;
float sinkA(float a){ return 340.0 * tanh(a / 170.0); }
float radA(float a){ return 2.9 * uK * pow(max(a, 0.02), 0.4); }
float widA(float a){ return 40.0 + 1.8 * max(0.0, a - 90.0) * smoothstep(60.0, 400.0, a); }
float depA(float a){ return min(620.0, 60.0 + 200.0 * smoothstep(40.0, 180.0, a) + 0.1 * max(0.0, a - 180.0)); }
float odA(float a){ return mix(0.55, 0.14, smoothstep(4.787, 9.980, log(max(a, 60.0)))); }
vec3 irid(float s){ vec3 c = mix(vec3(0.35, 0.55, 1.0), vec3(0.35, 1.0, 0.75), smoothstep(8.0, 40.0, s)); c = mix(c, vec3(1.0, 0.95, 0.35), smoothstep(40.0, 70.0, s)); c = mix(c, vec3(1.0, 0.45, 0.42), smoothstep(70.0, 105.0, s)); return mix(c, vec3(1.0), smoothstep(110.0, 175.0, s)); }
// q = (Weg hinter dem Ursprung, Höhe, Seite). Liefert Dichte (1/m), Abstand bis zum Rand (m), Schrittweite; voll = mit Rauschen
vec3 dens(vec3 q, float t, bool voll){
  float d = 1e9, x = 0.0, st = 1e9; float xa = q.x - uFlow; vec3 pa = vec3(xa, q.y, q.z);
  float a0 = uA.x + q.x * uA.y; float m = smoothstep(70.0, 240.0, a0);
  if (m < 0.999 && uDense > 0.0) for (int i = 0; i < 4; i++) { if (i >= uNE) break;
    float a = uA.y > 0.0 ? (q.x + uE[i].x) * uA.y : a0; if (a <= 0.0) { d = min(d, max(-(q.x + uE[i].x), length(q.yz - uE[i].yz) - 2.0)); st = min(st, 2.0); continue; }
    float r = radA(a), k = smoothstep(0.6, 13.0, a), sgz = sign(uE[i].z), amp = smoothstep(28.0, 115.0, a) * uB * 0.42, w = sin(xa * 6.2832 / (uB * 6.4) + 0.7) + 0.35 * sin(xa * 6.2832 / (uB * 2.7));
    vec2 c = vec2(uE[i].y - sinkA(a) + amp * 0.7 * w, mix(uE[i].z, sgz * uB * 0.3927, k) - sgz * amp * w);
    if (uNE > 2) { float ph = a * 0.45 + (abs(uE[i].z) > uB * 0.25 ? 3.14 : 0.0); c += k * radA(a) * 0.8 * vec2(cos(ph), sin(ph) * sgz); }
    r *= 1.0 + 0.25 * smoothstep(20.0, 120.0, a) * sin(xa * 6.2832 / (uB * 1.6)); float rr = max(r, t * uPix * 0.9), l = length(q.yz - c), dd = l - rr * 1.25; d = min(d, dd); st = min(st, rr * 0.34);
    if (dd < 0.0) { float qn = l / rr, b = 1.0 - smoothstep(0.35, 1.2, qn); float n = voll ? nzS(dreh(pa * vec3(0.75, 1.0, 1.0)) + float(i) * 7.3, r * 1.25) * 0.68 + nzS(dreh(pa.zxy * vec3(1.0, 0.9, 1.0)) + 31.0 * float(i), r * 0.45) * 0.32 : 0.55; n = mix(n, 0.55, smoothstep(0.25, 1.6, t * uPix * 0.9 / r));
      float s = clamp((n - (1.0 - b) * 0.88) / max(b, 0.06) * 1.35, 0.0, 1.0), on = smoothstep(uOn * (0.95 - 0.5 * qn * (0.5 + n)), uOn * (1.75 - 0.6 * qn), a), le = 1.0 - smoothstep(uLife * 0.5, uLife * 1.05, a + (n - 0.5) * uLife * 0.7);
      float tau = mix(3.4, 1.5, smoothstep(2.0, 70.0, a)) * smoothstep(0.0, 1.0, uDense) , e = tau / (2.0 * r); if (rr > r * 1.001) e = -log(max(1.0 - (1.0 - exp(-2.0 * r * e)) * r / rr, 1e-3)) / (2.0 * rr); x += s * e * on * le * (1.0 - m * m) * uDense; }
  }
  if (m > 0.001 && uDense > 0.0 && uLife > 80.0) {
    float w = widA(a0), h = depA(a0), top = 25.0, u = (top - q.y) / h, zc = (0.42 - u) * w * 0.8, hz = max(radA(a0) * 1.5, w * 0.30), wob = nz(vec3(xa / 5200.0, 0.3, u * 0.2)) - 0.5; zc += wob * w * 0.35;
    float cf = 1.0 / sqrt(1.0 + pow(w * 0.8 / h, 2.0)), dz = (abs(q.z - zc) - hz * 1.15) * cf, dy = max(top - 15.0 - h * 1.1 - q.y, q.y - top - 25.0), dd = max(dz, dy); d = min(d, max(dd, 0.0) + (dd < 0.0 ? dd : 0.0)); st = min(st, max(min(hz * cf, h * 0.4) * 0.22, t * uPix * 2.0));
    if (dd < 0.0) { float qz = (q.z - zc) / hz, b = (1.0 - smoothstep(0.2, 1.15, abs(qz))) * smoothstep(1.1, 0.75, u) * smoothstep(-0.05, 0.12, u); float g = clamp((q.y - uBase) / 60.0 + 0.5, 0.0, 1.0);
      float n = 0.55; if (voll) { float sz = h * 0.55; vec3 pf = vec3(xa, q.y * 0.6 + q.z * 0.12, q.z * 0.35 + (q.y * 0.7)); n = nzS(dreh(pf), sz) * 0.46 + nzS(dreh(pf.zxy) + 91.0, sz * 0.38) * 0.24 + nzS(dreh(pf.yzx) + 17.0, sz * 0.15) * 0.12 + nzS(dreh(pf * vec3(1.0, 0.4, 0.4)) + 500.0, sz * 3.7) * 0.18; float far = smoothstep(0.15, 1.2, t * uPix / (sz * 0.3)); n = mix(n, 0.53, far * 0.6); }
      float s = clamp((n - 0.30 - (1.0 - b) * 0.62) * 2.6, 0.0, 1.0), le = 1.0 - smoothstep(uLife * 0.5, uLife * 1.05, a0 + (n - 0.5) * uLife * 0.7); x += s * m * g * le * odA(a0) * uOd / (h * 0.62) * uDense; }
  }
  if (uWing > 0.0) { float az = abs(q.z), s = q.x + uTe.x - az * uTe.y, yc = uTe.z + az * 0.085 - s * 0.018, th = 0.22 + s * 0.011, dd = max(abs(q.y - yc) - th * 1.3, max(max(-s, s - 460.0), max(az - uB * 0.47, 2.3 - az))); float tr = max(th, t * uPix); if (dd < d) { d = dd; } st = min(st, max(tr * 0.5, 0.12));
    if (dd < 0.0) { float b = 1.0 - smoothstep(0.3, 1.3, abs(q.y - yc) / th), n = voll ? nzS(vec3(xa * 0.25, q.y, q.z), 1.2 + s * 0.02) : 0.5; x += b * smoothstep(0.22, 0.75, n + 0.22 * (1.0 - s / 460.0)) * smoothstep(0.5, 0.40, az / uB) * smoothstep(0.0, 3.0, s) * (1.0 - smoothstep(170.0, 460.0, s)) * uWing * 0.5 / (2.0 * th); } }
  return vec3(x, d, st);
}
void main(){
  vec3 ro, rd; float tD; strahl(ro, rd, tD); vec3 p0 = ro - uO; vec3 R = vec3(-uF.y, 0.0, uF.x);                    // lokal: nach hinten, oben, rechts
  vec3 o = vec3(-dot(p0.xz, uF), p0.y, dot(p0.xz, R.xz)), v = vec3(-dot(rd.xz, uF), rd.y, dot(rd.xz, R.xz)), L = normalize(uSun), l = vec3(-dot(L.xz, uF), L.y, dot(L.xz, R.xz));
  float hw = uX, yLo = uL, yHi = 60.0; vec3 bn = vec3(uCut, yLo, -hw), bx = vec3(uCut + 90000.0, yHi, hw), iv = 1.0 / (v + vec3(1e-7)), ta = (bn - o) * iv, tb = (bx - o) * iv, t0 = min(ta, tb), t1 = max(ta, tb);
  if (uA.y == 0.0 && uCut < -9.0e4) { t0.x = 0.0; t1.x = 9.0e4; }
  float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), min(tD, 1.3e5)); if (tf <= tn) discard;
  float j = h12(gl_FragCoord.xy + uJ * 17.0), t = tn, Tr = 1.0, mu = dot(rd, L), tm = 0.0, wm = 0.0; vec3 C = vec3(0.0); bool erst = true;
  for (int i = 0; i < 220; i++) { if (i >= uSteps || t > tf || Tr < 0.02) break; vec3 q = o + v * t; vec3 D = dens(q, t, true);
    if (D.y > 0.0) { t += max(D.y * 0.92, D.z * 0.5) ; continue; } if (erst) { t += D.z * j; erst = false; q = o + v * t; D = dens(q, t, true); }
    float dt = min(D.z, max(tf - t, 0.01)); if (D.x > 1e-7) { float s1 = D.z * 2.2, ab = dens(q + l * s1, t, false).x * s1 + dens(q + l * s1 * 3.2, t, false).x * s1 * 2.6; float al = 1.0 - exp(-D.x * dt); vec3 c = eis(exp(-ab * 0.8), mu, D.x);
      if (uWing > 0.0) { float s = q.x + uTe.x - abs(q.z) * uTe.y; c = mix(c, c * mix(vec3(1.0), irid(s), 0.42) * 1.12, uWing * (1.0 - smoothstep(150.0, 200.0, s))); } C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; }
    t += dt; }
  float al = 1.0 - Tr; if (al < 0.002) discard; t = tm / max(wm, 1e-4); C = mix(C, uHaze * al, 1.0 - exp(-pow(t / 150000.0, 1.3))); gl_FragColor = vec4(C, al);
}`;
function trail() {
  const U = Object.assign({}, VC, { uO: { value: V(0, 0, 0) }, uF: { value: new T.Vector2(1, 0) }, uE: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, uNE: { value: 2 }, uA: { value: new T.Vector2(0, 1 / 231) }, uB: { value: 35.8 }, uK: { value: 1 }, uOn: { value: 0.1 }, uLife: { value: 1e9 }, uFlow: { value: 0 }, uBase: { value: -480 }, uX: { value: 400 }, uCut: { value: -5 }, uL: { value: -700 }, uWing: { value: 0 }, uTe: { value: V(-4, 0.4, -1) }, uOd: { value: 1.7 }, uDense: { value: 1 }, uSteps: { value: COARSE ? 90 : 150 } });
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: TR_FS, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; volScene.add(m); m.visible = false; VOLS.push(m); return { m, U };
}
// Schichtwolke als Volumen: dünne Eiswolke auf Flughöhe mit Gasse (Distrail), aufziehender Cirrus oder Nebelmeer im Tal
const LA_FS = VOL_HEAD + `
uniform float uY, uH, uSz, uCov, uExt, uFlow, uLane, uV, uSoft, uFar; uniform vec2 uStr; uniform int uSteps;
float den(vec3 p, float t){ vec3 q = vec3(p.x - uFlow, 0.0, p.z); float h = (p.y - uY) / uH, g = smoothstep(0.0, 0.25, h) * smoothstep(1.0, 0.55, h); vec2 s = q.xz * uStr / uSz;
  float big = nz(vec3(s * 0.11, 0.17)), n = nz(vec3(s.x, h * 0.35 * uH / uSz, s.y) + big * 0.15) * 0.62 + nz(vec3(s.x * 2.7, h * uH / uSz, s.y * 2.7) + 0.4) * 0.38; n = mix(n, 0.5, smoothstep(uSz * 0.12, uSz * 1.2, t * uPix * 6.0));
  float c = clamp((n * 0.72 + big * 0.42 - (1.0 - uCov)) * uSoft, 0.0, 1.0) * g; if (uLane > 0.0 && p.x < 0.0) { float w = 9.0 + 0.075 * -p.x; w = min(w, 260.0); float rn = nz(vec3(q.x / 160.0, 0.5, p.z / 160.0)) - 0.5; c *= mix(1.0, smoothstep(w * 0.72, w * 1.15, abs(p.z) + rn * w * 0.5), smoothstep(0.0, -90.0, p.x)); } return c; }
void main(){ vec3 ro, rd; float tD; strahl(ro, rd, tD); if (abs(rd.y) < 1e-5) rd.y = 1e-5; float a = (uY - ro.y) / rd.y, b = (uY + uH - ro.y) / rd.y, tn = max(min(a, b), 0.0), tf = min(min(max(a, b), tD), uFar); if (tf <= tn) discard;
  vec3 L = normalize(uSun), C = vec3(0.0); float Tr = 1.0, mu = dot(rd, L), j = h12(gl_FragCoord.xy + uJ * 17.0), N = float(uSteps), pt = tn, tm = 0.0, wm = 0.0, sq = tn < 1.0 ? 2.0 : 1.0;
  for (int i = 0; i < 90; i++) { if (i >= uSteps || Tr < 0.02) break; float t = tn + (tf - tn) * pow((float(i) + j) / N, sq), dt = tn + (tf - tn) * pow((float(i) + 1.0) / N, sq) - pt; pt += dt; vec3 p = ro + rd * t; float d = den(p, t) * uExt; if (d < 1e-7) continue; float s = uH * 0.28, ab = (den(p + L * s, t) + den(p + L * s * 2.2, t) * 1.3) * uExt * s; float al = 1.0 - exp(-d * dt); C += Tr * al * eis(exp(-ab * 0.55), mu, d); tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; }
  float al = 1.0 - Tr; if (al < 0.002) discard; float t = tm / max(wm, 1e-4), f = 1.0 - exp(-pow(t / (uFar * 0.55), 1.6)); C = mix(C, uHaze * al, f); float o = 1.0 - smoothstep(uFar * 0.6, uFar * 0.95, t) * 0.9; gl_FragColor = vec4(C, al) * o; }`;
function layer(o) {
  const U = Object.assign({}, VC); for (const [k, v] of Object.entries(Object.assign({ uY: -100, uH: 200, uSz: 900, uCov: 0.5, uExt: 0.004, uFlow: 0, uLane: 0, uV: 231, uSoft: 3, uFar: 130000 }, o))) U[k] = { value: v }; U.uStr = { value: o.str || new T.Vector2(1, 1) }; U.uSteps = { value: COARSE ? 30 : 46 }; delete U.str;
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: LA_FS, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.visible = false; volScene.add(m); VOLS.push(m); return { m, U };
}
// Zusammensetzen: das Volumenbild über das fertige Bild legen
const compS = new T.Scene(), compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), compM = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: volRT.texture }, uP: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * 0.40; c += (texture2D(t, vUv + uP * vec2(0.5, 0.17)) + texture2D(t, vUv + uP * vec2(-0.5, -0.17)) + texture2D(t, vUv + uP * vec2(-0.17, 0.5)) + texture2D(t, vUv + uP * vec2(0.17, -0.5))) * 0.15; if (c.a < 0.002) discard; gl_FragColor = c; }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); compM.frustumCulled = false; compS.add(compM);
let volScale = COARSE ? 0.42 : 0.55;
function sizeVol(w, h) { const k = renderer.getPixelRatio() * volScale, a = Math.max(4, Math.round(w * k)), b = Math.max(4, Math.round(h * k)); depthRT.setSize(a, b); volRT.setSize(a, b); VC.uRes.value.set(a, b); compM.material.uniforms.uP.value.set(1 / a, 1 / b); }
camera.layers.enable(1); let frameN = 0; const overScene = new T.Scene();                                                       // overScene: Linien, Pfeile und Marken über den Wolken
function draw(sc, over) {
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }   // Strahl direkt aus der Projektion: die Umkehrmatrix ist bei naher Ebene von wenigen Metern zu ungenau
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uDay.value = DAY.k; VC.uLow.value = DAY.low; VC.uJ.value = 0;
  const vol = VOLS.some(m => m.visible);
  if (vol) { const sv = sky.visible; sky.visible = false; camera.layers.disable(1); sc.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(sc, camera); sc.overrideMaterial = null; camera.layers.enable(1); sky.visible = sv; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC); }
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(sc, camera); if (vol) renderer.render(compS, compC); if (over) renderer.render(over, camera); frameN++;
}
