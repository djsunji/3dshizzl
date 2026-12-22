// Wetterfelder und Bilder, auf der Grafikkarte gerechnet: aus Wetterlage und Zeit entstehen drei Karten mit den Wolkenschichten,
// daraus die Bilder jedes Kanals. Wolken im Raum (30-wetter.js) und Bilder kommen so immer aus demselben Himmel.
// F0 = tiefe Wolken (Basis, Obergrenze, Dicke) + Obergrenze Quellwolke, F1 = Mittelhohe (Basis, Obergrenze, Dicke) + Dicke Quellwolke,
// F2 = Cirrus (Obergrenze, Dicke), Feuchte in der Höhe, Radarecho. Höhen in km, Dicke = optische Dicke.
const texLoad = [], TL = new T.TextureLoader();
function loadTex(u, srgb) { const t = TL.load(u, () => { dirty = true; fieldKey = ''; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; if (srgb) t.anisotropy = 16; return t; }
let fieldKey = '';
const TEX = { col: loadTex('europa.webp', 1), h: loadTex('europa-hoehe.webp') };

/* ---------- Rauschen: eine kachelbare Textur (R fbm, G Quellen, B Zellränder, A feines fbm) ---------- */
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function noiseTex() {
  const N = 512, d = new Uint8Array(N * N * 4), r = rng(11);
  const val = n => { const g = new Float32Array(n * n).map(() => r()); return (u, v) => { u *= n; v *= n; const i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (x, y) => g[((y + n) % n) * n + (x + n) % n]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const wor = n => { const g = new Float32Array(n * n * 2).map(() => r()); return (u, v) => { u *= n; v *= n; const i = Math.floor(u), j = Math.floor(v); let m = 9, m2 = 9; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const o = (((j + y + n) % n) * n + (i + x + n) % n) * 2, dx = i + x + g[o] - u, dy = j + y + g[o + 1] - v, q = Math.sqrt(dx * dx + dy * dy); if (q < m) { m2 = m; m = q; } else if (q < m2) m2 = q; } return [m, m2]; }; };
  const f = [4, 8, 16, 32, 64].map(val), h = [16, 32, 64, 128].map(val), w = [8, 20, 44].map(wor), c = wor(14);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N, v = j / N, o = (j * N + i) * 4; let a = 0, k = 0.5, s = 0; for (const q of f) { a += q(u, v) * k; s += k; k *= 0.55; } let b = 0, sb = 0; k = 0.5; for (const q of h) { b += q(u, v) * k; sb += k; k *= 0.6; }
    const g = 0.55 * w[0](u, v)[0] + 0.3 * w[1](u, v)[0] + 0.15 * w[2](u, v)[0], e = c(u, v);
    d[o] = 255 * clamp((a / s - 0.5) * 1.7 + 0.5, 0, 1); d[o + 1] = 255 * clamp(1.15 - g * 1.5, 0, 1); d[o + 2] = 255 * clamp(1 - (e[1] - e[0]) * 2.2, 0, 1); d[o + 3] = 255 * clamp((b / sb - 0.5) * 1.7 + 0.5, 0, 1);
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const NOISE = noiseTex();
const FU = { uT: { value: 0 }, uScn: { value: 0 }, uN: { value: NOISE }, uH: { value: TEX.h }, uC: { value: [...Array(14)].map(() => new T.Vector4()) }, uD: { value: [...Array(14)].map(() => new T.Vector4()) }, uPart: { value: 0 } };
const GL_WX = `precision highp float;
uniform float uT; uniform int uScn; uniform sampler2D uN, uH; uniform vec4 uC[14]; uniform vec4 uD[14];
const vec2 WH = vec2(1000.0, 800.0);
vec4 nz(vec2 p, float L){ return texture2D(uN, p / L); }
float gs(float x, float w){ return exp(-x * x / (w * w)); }
float hgt(vec2 p){ float r = texture2D(uH, p / (2.0 * WH) + 0.5).r; return r * r * 4.8; }
float wat(vec2 p){ return texture2D(uH, p / (2.0 * WH) + 0.5).g; }
`;
const GL_FIELD = GL_WX + `
uniform int uPart; varying vec2 vUv;
float lb, lt, lq, ct, mb, mt, mq, cq, it, iq, uth, dz;
void addLow(float b, float t, float q){ if (q > lq) { lq = q; lb = b; lt = t; } }
void addMid(float b, float t, float q){ if (q > mq) { mq = q; mb = b; mt = t; } }
void addCi(float t, float q){ if (q > iq) { iq = q; it = t; } }
void addCon(float t, float q){ if (q > cq) { cq = q; ct = t; } }
void front(vec2 p, float h){
  vec2 c = vec2(-700.0 + 48.0 * uT, 560.0 + 6.0 * uT), q = p - vec2(48.0, 16.0) * uT;      // q wandert mit
  vec4 A = nz(q, 900.0), Bn = nz(q + 131.0, 330.0), F = nz(q * 1.0 + 57.0, 210.0);
  vec2 w = p + (vec2(A.r, A.a) - 0.5) * 90.0;
  float d = c.y - w.y, dd = max(d, -60.0), xc = c.x + 420.0 * (1.0 - exp(-dd / 260.0)) - 0.00042 * dd * dd, sl = 1.615 * exp(-dd / 260.0) - 0.00084 * dd;
  float sC = (w.x - xc) / sqrt(1.0 + sl * sl);
  float yt = c.y - 260.0, xt = c.x + 420.0 * 0.6321 - 28.4, dx = w.x - xt;
  float sW = (w.y - (yt - 0.25 * dx - 0.00012 * dx * dx)) / sqrt(1.0 + pow(0.25 + 0.00024 * dx, 2.0));
  float south = smoothstep(180.0, 330.0, d), fade = 1.0 - 0.55 * smoothstep(900.0, 1300.0, d);
  // Kaltfront: Ns-Band, darin Cb-Linie, dahinter scharfer Rand am Jet
  float band = smoothstep(-210.0, -150.0, sC + 40.0 * (Bn.r - 0.5)) * (1.0 - smoothstep(20.0, 75.0, sC)) * south * fade;
  addMid(1.2, 6.3 + 1.7 * smoothstep(-170.0, -10.0, sC) + 1.0 * (F.g - 0.5), 34.0 * band * smoothstep(0.12, 0.5, Bn.r + 0.35 * band));
  addCi(9.6 + 0.7 * (Bn.r - 0.5), 4.5 * smoothstep(-265.0, -238.0, sC) * (1.0 - smoothstep(60.0, 230.0, sC)) * south * (0.35 + 0.9 * Bn.a));
  float line = gs(sC - 8.0, 26.0) * smoothstep(200.0, 340.0, d) * fade, cells = smoothstep(0.42, 0.72, F.g * 0.75 + 0.35 * nz(q, 140.0).g);
  addCon(6.0 + 5.4 * line * cells + 0.6 * F.g, 42.0 * smoothstep(0.32, 0.6, line * cells));
  dz = max(dz, 33.0 * smoothstep(0.25, 0.9, band) * smoothstep(0.3, 0.75, Bn.r + 0.2) * (1.0 - smoothstep(-20.0, 60.0, abs(sC + 60.0) - 60.0)));
  dz = max(dz, 49.0 * smoothstep(0.15, 0.8, line * cells) + 4.0 * (F.a - 0.5) * line);
  // Warmfront: Ci, As, Ns; die Basis sinkt gegen die Front
  float east = smoothstep(-70.0, 60.0, dx) * (1.0 - smoothstep(850.0, 1250.0, dx)), wn = sW + 70.0 * (Bn.r - 0.5);
  float ns = smoothstep(-45.0, 10.0, wn) * (1.0 - smoothstep(220.0, 330.0, wn)) * east, as = smoothstep(150.0, 260.0, wn) * (1.0 - smoothstep(380.0, 480.0, wn)) * east;
  addMid(0.7, 7.4 + 0.5 * (F.r - 0.5), 30.0 * ns); addMid(clamp(wn / 100.0, 1.5, 5.5), 7.6, 9.0 * as * (0.7 + 0.6 * F.r));
  addCi(9.4 + 0.5 * F.r, 2.4 * smoothstep(-30.0, 120.0, wn) * (1.0 - smoothstep(470.0, 690.0, wn)) * east * (0.3 + 1.0 * nz(vec2(q.x * 0.35, q.y), 260.0).a));
  dz = max(dz, 31.0 * smoothstep(0.35, 0.95, ns) * smoothstep(0.2, 0.7, Bn.a + 0.25) * (1.0 - smoothstep(170.0, 240.0, wn)));
  // Okklusion: Band vom Tripelpunkt um den Kern (Komma)
  vec2 o = w - c; float r = length(o), th = atan(o.y, o.x), a = mod(th + 0.80, 6.2832), rs = 352.0 - 50.0 * a, oc = gs((r - rs) / 1.0, 78.0 - 7.0 * a) * (1.0 - smoothstep(3.6, 4.9, a));
  addMid(0.9, 7.6 - 0.75 * a + 0.8 * (F.g - 0.5), 32.0 * smoothstep(0.25, 0.75, oc + 0.3 * (Bn.r - 0.5))); addCi(9.0, 2.2 * oc * step(a, 2.8));
  dz = max(dz, 32.0 * smoothstep(0.45, 0.95, oc) * smoothstep(0.3, 0.6, Bn.r));
  // Warmsektor: Stratus und Stratocumulus
  float ws = smoothstep(40.0, 120.0, sC) * smoothstep(10.0, 90.0, -sW) * smoothstep(-20.0, 90.0, dx) * smoothstep(-640.0, -380.0, p.y - 40.0 * A.r);
  addLow(max(h + 0.15, 0.45), max(1.5 + 0.25 * F.r, h + 0.5), 13.0 * ws * smoothstep(0.34, 0.68, 0.65 * A.r + 0.4 * F.r) * (1.0 - smoothstep(1.1, 1.7, h)));
  // Rückseite: Zellen aus Quellwolken und Schauern in der Kaltluft
  float cold = (1.0 - smoothstep(-420.0, -290.0, sC)) * smoothstep(60.0, 220.0, r) * smoothstep(-420.0, -150.0, p.y), oz = nz(q + (vec2(Bn.r, Bn.a) - 0.5) * 70.0 + (vec2(F.a, F.r) - 0.5) * 34.0, 760.0).b, sh = nz(q + 300.0, 420.0).g;
  float cu = smoothstep(0.34, 0.74, oz * (0.35 + 0.55 * Bn.a + 0.55 * F.g)) * cold;
  addCon(2.6 + 3.2 * smoothstep(0.5, 0.85, sh), 17.0 * cu); dz = max(dz, 41.0 * smoothstep(0.62, 0.95, oz) * smoothstep(0.5, 0.72, sh) * cold);
  uth = clamp(0.5 + 0.35 * (A.r - 0.5) + 0.35 * smoothstep(-200.0, 100.0, sC) * south - 0.75 * gs(sC + 350.0, 105.0) * smoothstep(60.0, 260.0, d) - 0.25 * gs(r - 170.0, 80.0) * step(o.y, 0.0), 0.0, 1.0);
}
void storm(vec2 p, float h, float land){
  vec4 A = nz(p - vec2(20.0, 8.0) * uT, 700.0), F = nz(p - vec2(30.0, 11.0) * uT, 190.0); float hr = 11.0 + uT, noon = smoothstep(9.0, 13.0, hr) * (1.0 - smoothstep(17.5, 20.5, hr));
  uth = 0.42 + 0.35 * (A.r - 0.5); float shade = 0.0;
  for (int i = 0; i < 14; i++) {
    vec4 c = uC[i], e = uD[i]; if (c.z <= 0.0) continue; vec2 o = p - c.xy; float r = length(o + (vec2(F.r, F.a) - 0.5) * 34.0);
    vec2 u = vec2(0.94, 0.342); float al = dot(o, u), ac = dot(o, vec2(-u.y, u.x)), sg = c.w * (1.0 + 0.85 * smoothstep(-20.0, 90.0, al));
    float an = length(vec2(al - 0.42 * c.w, ac * 1.25) + (vec2(A.a, F.r) - 0.5) * 46.0) / max(sg, 1.0);
    float ice = (1.0 - smoothstep(0.45, 1.0, an)) * smoothstep(9.0, 11.0, c.z) * (0.75 + 0.5 * F.a) * smoothstep(20.0, 34.0, c.w);
    addCi(c.z - 0.9 - 0.7 * smoothstep(0.3, 1.0, an), 13.0 * ice * ice * e.z + 1.6 * ice);
    float co = 1.0 - smoothstep(0.55, 1.15, r / e.y - 0.35 * (F.g - 0.5)); addCon(c.z * (0.8 + 0.2 * co) + 0.55 * co * F.g, 50.0 * smoothstep(0.05, 0.55, co) * e.z);
    dz = max(dz, e.x * smoothstep(0.0, 0.65, 1.0 - smoothstep(0.35, 1.25, r / e.y)) + 5.0 * (F.g - 0.5) * step(r, e.y)); dz = max(dz, 31.0 * e.z * step(9.0, c.z) * (1.0 - smoothstep(0.25, 1.05, length(o - u * 0.14 * c.w + (vec2(F.r, F.a) - 0.5) * 50.0) / (0.55 * c.w)) ) * (0.75 + 0.5 * F.a)); shade = max(shade, ice);
  }
  float cu = smoothstep(0.64, 0.84, nz(p - vec2(18.0, 6.0) * uT, 330.0).g + 0.5 * (A.r - 0.5) + 0.08 * smoothstep(0.3, 1.5, h)) * land * noon * (1.0 - shade);
  addCon(max(h, 0.9) + 0.9 + 0.7 * F.g, 9.0 * cu);
  // Seenebel über der kühlen Nordsee, Cirrus im Nordwesten
  float sea = (1.0 - land) * smoothstep(300.0, 430.0, p.y + 60.0 * (A.r - 0.5)) * smoothstep(-160.0, 20.0, p.x + 80.0 * (F.r - 0.5)) * smoothstep(0.2, 0.42, nz(p - vec2(6.0, 3.0) * uT, 520.0).r + 0.12);
  addLow(0.0, 0.25, 11.0 * sea);
  float j = p.y - (420.0 + 0.32 * (p.x + 700.0)) - 60.0 * (A.r - 0.5); addCi(10.8, 1.7 * smoothstep(-160.0, 0.0, j) * (1.0 - smoothstep(20.0, 60.0, j)) * nz(vec2(p.x * 0.3 - 20.0 * uT, p.y + 0.1 * p.x), 240.0).a * 1.5);
  uth = clamp(uth + 0.35 * shade - 0.5 * gs(j - 170.0, 90.0), 0.0, 1.0);
}
void winter(vec2 p, float h, float land){
  vec4 A = nz(p, 800.0), F = nz(p - vec2(4.0, 1.0) * uT, 240.0); float hr = 4.0 + uT;
  float po = smoothstep(-420.0, -300.0, -abs(p.y + 320.0) - 200.0) * smoothstep(-20.0, 60.0, p.x) * (1.0 - smoothstep(420.0, 520.0, p.x));
  vec2 pw = p + (vec2(A.r, A.a) - 0.5) * 190.0 + (vec2(F.r, F.a) - 0.5) * 60.0; float ch = gs(pw.x * 0.94 + pw.y * 0.34 - 90.0, 330.0) * gs(pw.y * 0.94 - pw.x * 0.34 + 85.0, 120.0), da = gs(pw.x - 720.0, 260.0) * gs(pw.y - 10.0, 200.0), fr = gs(pw.x + 330.0, 200.0) * gs(pw.y + 20.0, 260.0) * 0.9;
  float zt = 0.0; zt = max(zt, 0.30 * po); zt = max(zt, 0.86 * smoothstep(0.25, 0.6, ch)); zt = max(zt, 0.42 * smoothstep(0.3, 0.6, da)); zt = max(zt, 0.20 * smoothstep(0.35, 0.6, fr));
  zt += 0.07 * (F.r - 0.5) - 0.02 * max(0.0, hr - 10.0); float dep = zt - h;
  float fog = smoothstep(0.01, 0.10, dep) * land * smoothstep(0.16, 0.36, A.r + 0.35 * (F.a - 0.4) + 0.12); fog *= 1.0 - smoothstep(9.5, 15.0, hr) * (0.55 - 1.4 * dep);
  addLow(h, max(zt, h + 0.03), 15.0 * clamp(fog, 0.0, 1.0));
  // Jetbewölkung (nur Cirrus, kein Regen) im Norden, dünner Cirrus im Südwesten
  float j = p.y - (380.0 - 0.42 * (p.x + 500.0)) - 26.0 * uT * 0.4 - 90.0 * (A.r - 0.5), str = nz(vec2(p.x + 0.42 * p.y - 45.0 * uT, (p.y + 0.42 * p.x) * 3.0), 520.0).a;
  addCi(9.3, 3.4 * smoothstep(0.0, 120.0, j) * (1.0 - smoothstep(250.0, 275.0, j)) * (0.35 + 0.9 * str));
  addCi(9.0, 0.9 * gs(p.x + 520.0 - 20.0 * uT, 260.0) * gs(p.y + 470.0, 130.0) * smoothstep(0.35, 0.7, nz(vec2(p.x * 0.25, p.y + 0.2 * p.x), 200.0).a));
  uth = clamp(0.3 + 0.3 * (A.r - 0.5) + 0.35 * smoothstep(0.0, 120.0, j) - 0.6 * gs(j - 330.0, 80.0), 0.0, 1.0);
}
void main(){
  vec2 p = (vUv - 0.5) * 2.0 * WH; lb = 0.0; lt = 0.5; lq = 0.0; ct = 1.5; mb = 2.0; mt = 5.0; mq = 0.0; cq = 0.0; it = 9.0; iq = 0.0; uth = 0.5; dz = 0.0;
  float h = hgt(p), land = 1.0 - wat(p);
  if (uScn == 0) front(p, h); else if (uScn == 1) storm(p, h, land); else winter(p, h, land);
  gl_FragColor = uPart == 0 ? vec4(lb, lt, lq, ct) : uPart == 1 ? vec4(mb, mt, mq, cq) : vec4(it, iq, uth, dz);
}`;
const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const QUADG = new T.PlaneGeometry(2, 2), QCAM = new T.Camera(), QS = new T.Scene(), QM = new T.Mesh(QUADG); QM.frustumCulled = false; QS.add(QM);
function blit(mat, rt) { const o = renderer.getRenderTarget(); QM.material = mat; renderer.setRenderTarget(rt); renderer.render(QS, QCAM); renderer.setRenderTarget(o); }
const FW = COARSE ? 768 : 1024, FH = Math.round(FW * 0.8);
const mkRT = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
const FRT = [0, 1, 2].map(() => mkRT(FW, FH, { type: T.HalfFloatType }));
const fieldMat = new T.ShaderMaterial({ uniforms: FU, vertexShader: QUAD_VS, fragmentShader: GL_FIELD, depthTest: false, depthWrite: false });

/* ---------- Bilder: ein Kanal aus den Feldern ---------- */
const SU = { uSunC: { value: V(0, 0, 0) }, uDec: { value: 0 }, uHr: { value: 12 } };
const IU = { uT: FU.uT, uScn: FU.uScn, uN: FU.uN, uH: FU.uH, uC: FU.uC, uD: FU.uD, uF0: { value: FRT[0].texture }, uF1: { value: FRT[1].texture }, uF2: { value: FRT[2].texture }, uCh: { value: 0 }, ...SU, uSk: { value: new T.Vector4() }, uAt: { value: new T.Vector4() } };
const GL_SUN = `uniform float uDec, uHr;
vec2 ll(vec2 p){ float dy = ${WX.r0.toFixed(4)} - p.y, r = length(vec2(p.x, dy)), a = atan(p.x, dy); return vec2(7.0 * 0.0174532925 + a / ${WX.nn.toFixed(8)}, 2.0 * atan(pow(${(WX.RE * WX.FF).toFixed(4)} / r, 1.0 / ${WX.nn.toFixed(8)})) - 1.5707963); }
vec3 sunAt(vec2 p){ vec2 g = ll(p); float H = (uHr - 12.0) * 0.2617994 + g.x; return vec3(-cos(uDec) * sin(H), sin(uDec) * cos(g.y) - cos(uDec) * sin(g.y) * cos(H), sin(g.y) * sin(uDec) + cos(g.y) * cos(uDec) * cos(H)); }
`;
const GL_COL = `uniform sampler2D uF0, uF1, uF2; uniform vec4 uSk, uAt;     // uSk: Land am Boden, je km Höhe, Meer, Winter; uAt: T0, Tropopause
float tz(float z){ if (uScn == 2) return max(-1.0 - 1.5 * min(z, 0.8) + 6.0 * smoothstep(0.5, 1.3, z) - 6.2 * max(0.0, z - 1.1), -61.0); return max(uAt.x - 6.5 * z, uAt.x - 6.5 * uAt.y); }
float BB(float t){ return exp(-1325.0 / (t + 273.15)); } float Bi(float L){ return -1325.0 / log(L) - 273.15; }
float al(float q){ return 0.13 * q / (1.0 + 0.13 * q); } float em(float q){ return 1.0 - exp(-q * 0.5); }
float snowAt(float h){ return uScn == 2 ? smoothstep(0.85, 1.25, h) : smoothstep(2.4, 3.2, h); }
float skinT(float h, float w){ return w > 0.5 ? uSk.z : uSk.x + uSk.y * h; }
float irT(vec4 a, vec4 b, vec4 c, float h, float w){ float L = BB(skinT(h, w)), e = em(a.z); L = mix(L, BB(tz(a.y)), e); e = em(b.z); L = mix(L, BB(tz(b.y)), e); e = em(b.w); L = mix(L, BB(tz(a.w)), e); e = em(c.y); L = mix(L, BB(tz(c.x)), e); return Bi(L); }
float ad(float r, float q){ float a = al(q); return a + (1.0 - a) * (1.0 - a) * r / (1.0 - a * r); }
float topH(vec4 a, vec4 b, vec4 c, float h){ float z = h; z = mix(z, max(z, a.y), al(a.z * 3.0)); z = mix(z, max(z, b.y), al(b.z * 3.0)); z = mix(z, max(z, a.w), al(b.w * 3.0)); return mix(z, max(z, c.x), al(c.y * 1.6)); }
`;
const GL_DBZ = `vec4 dbzCol(float d){ return d < 10.0 ? vec4(0.0) : d < 20.0 ? vec4(0.498, 0.706, 0.910, 0.75) : d < 30.0 ? vec4(0.18, 0.698, 0.29, 1.0) : d < 40.0 ? vec4(0.969, 0.863, 0.18, 1.0) : d < 50.0 ? vec4(0.89, 0.227, 0.173, 1.0) : vec4(0.753, 0.169, 0.816, 1.0); }
`;
const GL_IMG = GL_WX + GL_SUN + GL_COL + GL_DBZ + `
uniform int uCh; varying vec2 vUv;
float tp(vec2 u){ vec4 a = texture2D(uF0, u), b = texture2D(uF1, u), c = texture2D(uF2, u); return topH(a, b, c, hgt((u - 0.5) * 2.0 * WH)); }
vec3 irCol(float t){ float g = clamp((28.0 - t) / 90.0, 0.0, 1.0); vec3 c = vec3(g);
  if (t < -32.0) c = mix(vec3(0.25, 0.65, 0.95), vec3(0.05, 0.2, 0.75), clamp((-32.0 - t) / 8.0, 0.0, 1.0));
  if (t < -40.0) c = mix(vec3(0.1, 0.75, 0.25), vec3(0.75, 0.9, 0.15), clamp((-40.0 - t) / 7.0, 0.0, 1.0));
  if (t < -47.0) c = mix(vec3(0.98, 0.8, 0.1), vec3(0.9, 0.15, 0.1), clamp((-47.0 - t) / 6.0, 0.0, 1.0));
  if (t < -53.0) c = mix(vec3(0.45, 0.02, 0.08), vec3(0.08), clamp((-53.0 - t) / 3.0, 0.0, 1.0)); return c; }
void main(){
  vec2 p = (vUv - 0.5) * 2.0 * WH; vec4 a = texture2D(uF0, vUv), b = texture2D(uF1, vUv), c = texture2D(uF2, vUv); float h = hgt(p), w = wat(p); vec3 o = vec3(0.0);
  if (uCh == 0) {
    vec3 s = sunAt(p); float r = w > 0.5 ? 0.05 : mix(0.16 * (0.75 + 0.5 * nz(p, 300.0).a), 0.72, snowAt(h)); r = ad(r, a.z); r = ad(r, b.z); r = ad(r, b.w); r = ad(r, c.y);
    vec2 e = vec2(1.0) / vec2(${FW}.0, ${FH}.0); float z = tp(vUv), gx = tp(vUv + vec2(e.x, 0.0)) - tp(vUv - vec2(e.x, 0.0)), gy = tp(vUv + vec2(0.0, e.y)) - tp(vUv - vec2(0.0, e.y)), km = 4000.0 * e.x;
    vec3 n = normalize(vec3(-gx * 3.2 / km, -gy * 3.2 / km, 1.0)); float mu = max(s.z, 0.0), lm = clamp(dot(n, normalize(vec3(s.xy, max(s.z, 0.12)))) / max(s.z, 0.25), 0.45, 1.45);
    float sh = 1.0; vec2 dir = normalize(s.xy + 1e-5); float tn = max(s.z, 0.05) / max(length(s.xy), 0.05); for (int i = 1; i < 9; i++) { float D = 6.0 * float(i); float zz = tp(vUv + dir * D / (2.0 * WH)); sh = min(sh, 1.0 - 0.6 * smoothstep(0.3, 1.5, zz - z - D * tn)); }
    o = vec3(pow(clamp(r * 1.35 * mu / (mu + 0.35) * lm * sh * 1.1, 0.0, 1.0), 0.62));
  } else if (uCh == 1 || uCh == 2) { float t = irT(a, b, c, h, w); o = uCh == 1 ? vec3(clamp((28.0 - t) / 90.0, 0.0, 1.0)) : irCol(t); }
  else if (uCh == 3) { float t = mix(-17.0, -46.0, c.z); float e = em(b.z) * smoothstep(4.0, 8.0, b.y); t = mix(t, min(t, tz(b.y)), e); e = em(b.w) * smoothstep(4.0, 8.0, a.w); t = mix(t, min(t, tz(a.w)), e); e = em(c.y) * smoothstep(4.0, 8.0, c.x); t = mix(t, min(t, tz(c.x)), e); o = vec3(clamp((-14.0 - t) / 48.0, 0.0, 1.0)); }
  else if (uCh == 4) {
    float t = irT(a, b, c, h, w), day = smoothstep(-0.05, 0.1, sunAt(p).z), hi = max(em(b.z), max(em(b.w) * smoothstep(3.0, 6.0, a.w), em(c.y))), thin = em(c.y) * (1.0 - em(c.y)) * 4.0 * (1.0 - em(b.z)) * (1.0 - em(b.w));
    float wl = max(em(a.z), em(b.w) * (1.0 - smoothstep(3.0, 6.0, a.w))) * (1.0 - hi), d12 = -1.6 + 1.4 * em(a.z + b.z + b.w) - 2.6 * thin + 0.3 * em(b.z + b.w), d39 = 1.0 + 6.5 * wl + 1.2 * em(b.z) - 4.5 * thin + (nz(p, 60.0).a - 0.5) * 6.0 * em(b.w) * smoothstep(6.0, 9.0, a.w) - 30.0 * day * (0.3 + wl);
    o = clamp(vec3((d12 + 4.0) / 6.0, d39 / 10.0, (t + 273.15 - 243.0) / 50.0), 0.0, 1.0);
  } else {
    float cov = 0.0; for (int i = 0; i < 12; i++) { float q = float(i) * 0.5236; cov = max(cov, 1.0 - wat(clamp(p + 170.0 * vec2(cos(q), sin(q)), -WH + 5.0, WH - 5.0))); } cov = max(cov, 1.0 - w);
    vec3 g = mix(vec3(0.30, 0.33, 0.37), vec3(0.17, 0.20, 0.25), w) * (0.9 + 0.12 * h); if (cov < 0.5) g = vec3(0.09, 0.10, 0.12) + 0.05 * step(0.5, fract((p.x + p.y) / 28.0));
    vec4 e = dbzCol(c.w); o = mix(g, e.rgb, e.a * step(0.5, cov));
  }
  // Küsten als feine Linie
  vec2 k = vec2(1.6) / vec2(${FW}.0, ${FH}.0); float cw = abs(texture2D(uH, vUv + vec2(k.x, 0.0)).g - texture2D(uH, vUv - vec2(k.x, 0.0)).g) + abs(texture2D(uH, vUv + vec2(0.0, k.y)).g - texture2D(uH, vUv - vec2(0.0, k.y)).g);
  o = mix(o, uCh == 5 ? vec3(0.75, 0.8, 0.86) : vec3(0.98, 0.82, 0.25), 0.55 * smoothstep(0.35, 0.9, cw));
  gl_FragColor = vec4(o, 1.0);
}`;
const imgMat = new T.ShaderMaterial({ uniforms: IU, vertexShader: QUAD_VS, fragmentShader: GL_IMG, depthTest: false, depthWrite: false });
const CHI = { vis: 0, ir: 1, irc: 2, wv: 3, fog: 4, rad: 5 }, IRT = {};
for (const k of Object.keys(CHI)) { IRT[k] = mkRT(FW, FH, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); IRT[k].texture.anisotropy = 8; }

/* ---------- Ablesen: 12 Werte entlang einer Linie, in Bytes verpackt (überall lesbar) ---------- */
const PN = 256, PRT = mkRT(PN, 12, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), PSC = [16, 16, 64, 16, 16, 16, 64, 64, 16, 32, 1, 80];
const probeMat = new T.ShaderMaterial({ uniforms: { uF0: IU.uF0, uF1: IU.uF1, uF2: IU.uF2, uA: { value: new T.Vector2() }, uB: { value: new T.Vector2() }, uSc: { value: PSC } }, vertexShader: QUAD_VS, depthTest: false, depthWrite: false,
  fragmentShader: `precision highp float; uniform sampler2D uF0, uF1, uF2; uniform vec2 uA, uB; uniform float uSc[12]; varying vec2 vUv;
void main(){ int r = int(floor(vUv.y * 12.0)); vec2 p = mix(uA, uB, (gl_FragCoord.x - 0.5) / 255.0), u = p / vec2(2000.0, 1600.0) + 0.5; vec4 f = r < 4 ? texture2D(uF0, u) : r < 8 ? texture2D(uF1, u) : texture2D(uF2, u); int k = r - (r / 4) * 4;
float v = k == 0 ? f.x : k == 1 ? f.y : k == 2 ? f.z : f.w, s = 1.0; for (int i = 0; i < 12; i++) if (i == r) s = uSc[i]; v = clamp(v / s, 0.0, 1.0) * 65535.0; float hi = floor(v / 256.0); gl_FragColor = vec4(hi / 255.0, floor(v - hi * 256.0) / 255.0, 0.0, 1.0); }` });
const PBUF = new Uint8Array(PN * 12 * 4), KEYS = ['lb', 'lt', 'ltau', 'ct', 'mb', 'mt', 'mtau', 'ctau', 'it', 'itau', 'uth', 'dbz'];
// liefert 256 Säulen zwischen A und B (km)
function columns(ax, an, bx, bn) {
  updFields(); probeMat.uniforms.uA.value.set(ax, an); probeMat.uniforms.uB.value.set(bx, bn); blit(probeMat, PRT); renderer.readRenderTargetPixels(PRT, 0, 0, PN, 12, PBUF);
  return [...Array(PN)].map((_, i) => { const o = { x: lerp(ax, bx, i / 255), n: lerp(an, bn, i / 255) }; KEYS.forEach((k, r) => { const q = (r * PN + i) * 4; o[k] = (PBUF[q] * 256 + PBUF[q + 1]) / 65535 * PSC[r]; }); return Object.assign(o, ground(o.x, o.n)); });
}
// Höhe und Wasser für die Rechnung in JS aus demselben Bild
let HG = null;
texLoad.push(t => { if (t !== TEX.h) return; const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); HG = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; });
function ground(x, n) {
  if (!HG) return { h: 0, water: 0, snow: 0 }; const u = clamp((x / 2000 + 0.5) * HG.w - 0.5, 0, HG.w - 1.001), v = clamp((0.5 - n / 1600) * HG.h - 0.5, 0, HG.h - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const q = k => { const o = (j * HG.w + i) * 4 + k, d = HG.d, w = HG.w * 4; return ((d[o] * (1 - a) + d[o + 4] * a) * (1 - b) + (d[o + w] * (1 - a) + d[o + w + 4] * a) * b) / 255; }, r = q(0), h = r * r * 4.8;
  return { h, water: q(1), snow: S.scn === 'high' ? WX.ss(0.85, 1.25, h) : WX.ss(2.4, 3.2, h) };
}
const sunNow = (x, n) => { const g = WX.unproj(x, n); return WX.sun(S.scn, S.t, g[0], g[1]); };
// alles, was die Messgeräte an einem Ort sehen
function sense(c) { const s = sunNow(c.x, c.n), r = WX.visR(c, c), ir = WX.irT(S.scn, S.t, c, c); return { mu: s.mu, r, ir, wv: WX.wvT(S.scn, c), gv: WX.greyVIS(r, s.mu), gi: WX.greyIR(ir), dbz: c.dbz, kind: WX.kind(c, c.h) }; }

/* ---------- Nachführen ---------- */
let imgKey = {};
function updFields() {
  const k = S.scn + '|' + S.t.toFixed(3) + '|' + !!HG; if (k === fieldKey) return; fieldKey = k; imgKey = {};
  const s = WX.SCN[S.scn]; FU.uT.value = S.t; FU.uScn.value = s.i; SU.uDec.value = -23.44 * Math.cos(2 * Math.PI * (s.day + 10) / 365) * DEG; SU.uHr.value = WX.utc(S.scn, S.t);
  WX.CELLS.forEach((_, i) => { const c = WX.cell(i, S.t); FU.uC.value[i].set(c.x, c.n, c.top, c.R); FU.uD.value[i].set(c.dbz, Math.max(1, c.core), c.d || 0, 0); });
  const a = WX.skin(S.scn, S.t, 0, 0); IU.uSk.value.set(a, WX.skin(S.scn, S.t, 1, 0) - a, WX.skin(S.scn, S.t, 0, 1), 0); IU.uAt.value.set(s.T0, s.trop, 0, 0);
  for (let i = 0; i < 3; i++) { FU.uPart.value = i; blit(fieldMat, FRT[i]); }
}
function image(ch) { updFields(); if (imgKey[ch] !== fieldKey) { imgKey[ch] = fieldKey; IU.uCh.value = CHI[ch]; blit(imgMat, IRT[ch]); } return IRT[ch].texture; }
