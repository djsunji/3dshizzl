// Die Luft über London: Wärmefeld aus der echten Bebauung, farbiger Schnitt, Temperaturkurve, Volumen (Wärmeglocke, Nebel, Dunst,
// Quellwolken) und treibende Luft. Höhen über Grund in m, im Bild mal EX.v. Dejans Regel: Wolken sind echte Volumen, nie Kugeln.
/* ---------- Wärmefeld s(x, z): 0 Land, 1 Stadtmitte ---------- */
const FN = 128, FW = 64000, BAU = new Uint8Array(b64(window.BEBAUT)), FELD0 = new Float32Array(FN * FN), FELD = new Float32Array(FN * FN), feldB = new Uint8Array(FN * FN * 4), feldT = new T.DataTexture(feldB, FN, FN, T.RGBAFormat); feldT.magFilter = feldT.minFilter = T.LinearFilter; terrU.tS.value = feldT;
function blur(A, r) { const B = new Float32Array(A.length), n = Math.ceil(r * 2.6), W = []; let s = 0; for (let i = -n; i <= n; i++) { const w = Math.exp(-i * i / (2 * r * r)); W.push(w); s += w; } const R = (P, dx, dy) => { const Q = new Float32Array(P.length); for (let y = 0; y < FN; y++) for (let x = 0; x < FN; x++) { let v = 0; for (let i = -n; i <= n; i++) v += W[i + n] * P[clamp(y + dy * i, 0, FN - 1) * FN + clamp(x + dx * i, 0, FN - 1)]; Q[y * FN + x] = v / s; } return Q; }; void B; return R(R(A, 1, 0), 0, 1); }
let MITTE = V(-8000, 0, 0);
{ const A = Float32Array.from(BAU, v => v / 255), weit = blur(A, 11), mit = blur(A, 3.2), nah = blur(A, 0.8), Q = A.map((_, i) => weit[i] * 0.55 + mit[i] * 0.33 + nah[i] * 0.12), so = Float32Array.from(Q).sort(), lo = so[Math.floor(so.length * 0.04)], hi = so[Math.floor(so.length * 0.997)]; let sx = 0, sz = 0, sm = 0;
  for (let i = 0; i < Q.length; i++) { const v = clamp((Q[i] - lo) / (hi - lo), 0, 1); FELD0[i] = v * v * (1.6 - 0.6 * v); if (FELD0[i] > 0.75) { const w = FELD0[i] - 0.75; sx += w * (i % FN); sz += w * Math.floor(i / FN); sm += w; } } MITTE = V((sx / sm + 0.5) / FN * FW - FW / 2, 0, (sz / sm + 0.5) / FN * FW - FW / 2); }
const bil = (A, x, z) => { const u = clamp((x + FW / 2) / FW * FN - 0.5, 0, FN - 1.001), v = clamp((z + FW / 2) / FW * FN - 0.5, 0, FN - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * FN + i; return lerp(lerp(A[k], A[k + 1], f), lerp(A[k + FN], A[k + FN + 1], f), g); };
let feldK = -1;
// Wind aus Westen verschiebt die warme Luft nach Osten und zieht sie in die Länge
function feld(kt) { if (kt === feldK) return; feldK = kt; const L = Math.min(9500, kt * 520), n = 9; let mx = 0; for (let j = 0; j < FN; j++) for (let i = 0; i < FN; i++) { const x = (i + 0.5) / FN * FW - FW / 2, z = (j + 0.5) / FN * FW - FW / 2; let s = 0, w = 0; for (let k = 0; k < n; k++) { const q = Math.exp(-k * 0.28); s += q * bil(FELD0, x - k / (n - 1) * L * 1.6, z); w += q; } const v = s / w; FELD[j * FN + i] = v; if (v > mx) mx = v; }
  for (let i = 0; i < FELD.length; i++) { FELD[i] /= mx; feldB[4 * i] = Math.round(FELD[i] * 255); feldB[4 * i + 1] = Math.round(FELD0[i] * 255); feldB[4 * i + 3] = 255; } feldT.needsUpdate = true; }
const sAt = (x, z) => bil(FELD, x, z);
/* ---------- Profile als Textur: R Land, G Stadt (°C), bis PH m ---------- */
const PN = 96, profA = new Uint16Array(PN * 4), profT = new T.DataTexture(profA, PN, 1, T.RGBAFormat, T.HalfFloatType); profT.magFilter = profT.minFilter = T.LinearFilter;
const AIR = { ph: 700, top: 500 };
function profil() { AIR.ph = AIR.top; for (let i = 0; i < PN; i++) { const z = i / (PN - 1) * AIR.ph, h = T.DataUtils.toHalfFloat; profA[4 * i] = h(NOW.r(z)); profA[4 * i + 1] = h(NOW.c(z)); profA[4 * i + 2] = 0; profA[4 * i + 3] = h(1); } profT.needsUpdate = true; }
/* ---------- Schnitt West–Ost durch die Stadtmitte ---------- */
const CUTZ = () => MITTE.z, SX0 = -31000, SX1 = 31000;
const AU = { tS: terrU.tS, tP: { value: profT }, uEX: { value: 14 }, uPH: { value: 700 }, uTd: { value: 11 }, uDrift: { value: 0 } };
const WALL = (() => {
  const g = new T.PlaneGeometry(1, 1); g.translate(0.5, 0.5, 0);
  const U2 = Object.assign({ uR: { value: new T.Vector2(10, 28) }, uZ: { value: 0 }, uA: { value: 0 }, uX: { value: new T.Vector2(SX0, SX1) } }, AU);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U2, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tS, tP; uniform vec2 uR, uX; uniform float uZ, uA, uPH, uDrift; varying vec2 vUv;
vec3 ramp(float u){ vec3 c = mix(vec3(0.13, 0.22, 0.74), vec3(0.16, 0.58, 0.96), smoothstep(0.0, 0.28, u)); c = mix(c, vec3(0.55, 0.88, 0.84), smoothstep(0.25, 0.48, u)); c = mix(c, vec3(1.0, 0.84, 0.32), smoothstep(0.45, 0.70, u)); return mix(c, vec3(0.94, 0.34, 0.16), smoothstep(0.68, 1.0, u)); }
void main(){ float x = mix(uX.x, uX.y, vUv.x), z = vUv.y * uPH; vec2 P = texture2D(tP, vec2(vUv.y * 0.99 + 0.005, 0.5)).rg; float s = texture2D(tS, vec2(x - z * uDrift + 32000.0, uZ + 32000.0) / 64000.0).r, t = mix(P.r, P.g, s);
  vec3 c = ramp(clamp((t - uR.x) / (uR.y - uR.x), 0.0, 1.0)); float w = max(fwidth(t), 1e-4), l = (1.0 - smoothstep(0.6, 1.6, abs(fract(t + 0.5) - 0.5) / w)) * (1.0 - smoothstep(0.12, 0.4, w)); c = mix(c, vec3(1.0), l * 0.6);
  float a = uA * smoothstep(0.0, 0.05, min(vUv.x, 1.0 - vUv.x)) * smoothstep(1.0, 0.84, vUv.y); gl_FragColor = vec4(c, a * (1.0 + 0.3 * l)); }` }));
  m.renderOrder = 4; m.visible = false; m.frustumCulled = false; scene.add(m); return { m, U: U2 };
})();
/* ---------- Temperaturkurve über dem Schnitt: Klippe, Hochfläche, Gipfel ---------- */
const LINE = tubes(4.5), LBASE = tubes(1.6); for (const m of [LINE, LBASE]) { m.renderOrder = 7; scene.add(m); } const LK = 640; let lineK = '';   // Bildhöhe je °C
const lineP = x => V(x, 900 + sAt(x, CUTZ()) * NOW.d * LK, CUTZ());
function drawLine() { LINE.visible = LBASE.visible = !!S.line && S.scene === 'city'; if (!LINE.visible) return; const k = NOW.d.toFixed(2) + '|' + S.kt; if (k === lineK) return; lineK = k; const p = [], b = [], st = []; for (let i = 0; i <= 150; i++) { const x = lerp(SX0 + 1500, SX1 - 1500, i / 150); p.push(lineP(x)); if (i % 10 === 0) b.push(V(x, 900, CUTZ())); if (i % 15 === 0) st.push({ p: [V(x, 60, CUTZ()), lineP(x)], c: '#ffffff', a: 0.4 }); } tubeGeo([{ p, c: '#ff5a2c' }], LINE.geometry); tubeGeo([{ p: b, c: '#ffffff', a: 0.8, dash: 60 }, ...st], LBASE.geometry); }

/* ---------- Volumen: halbe Auflösung mit Tiefe der Szene (Verfahren aus inversionen/src/js/35-volumen.js) ---------- */
makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1]], { renderer }); const NOISE3 = makeVolumenWolke.noise;
if (!renderer.capabilities.isWebGL2 || !NOISE3) { fail(); throw new Error('WebGL2'); } NOISE3.minFilter = NOISE3.magFilter = T.LinearFilter; terrU.tN.value = NOISE3;
const volScene = new T.Scene(), VOLS = [], quadC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
const VC = { tN: { value: NOISE3 }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector2() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uSun: { value: SUN }, uAmb: { value: new T.Color() }, uKey: { value: new T.Color() }, uFog: { value: U.uFogC.value }, uT: { value: 0 }, uDark: U.uDark };
const VOL_HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD, tS, tP; uniform mat4 uVI; uniform vec2 uPA, uNF, uRes; uniform float uT, uEX, uPH, uTd, uDrift, uDark; uniform vec3 uSun, uAmb, uKey, uFog;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nz(vec3 p){ return texture(tN, p).r; }
void strahl(out vec3 ro, out vec3 rd, out float tD0){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3(n * uPA, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tD0 = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
float phase(float mu){ return 0.72 + 0.28 * pow(max(mu, 0.0), 4.0) + 0.6 * pow(max(mu, 0.0), 30.0); }
float feld(vec2 p, float z){ return texture(tS, (p - vec2(z * uDrift, 0.0) + 32000.0) / 64000.0).r; }
float rand(vec2 p){ vec2 q = p / 32000.0; q *= q; q *= q; return smoothstep(1.0, 0.80, pow(q.x + q.y, 0.25)); }
// Weg durch die Schicht zwischen y0 und y1
bool schicht(vec3 ro, vec3 rd, float y0, float y1, float tD0, out float tn, out float tf){ float vy = abs(rd.y) < 1e-5 ? 1e-5 : rd.y, a = (y0 - ro.y) / vy, b = (y1 - ro.y) / vy; tn = max(min(a, b), 0.0); tf = min(max(a, b), tD0); vec2 iv = 1.0 / (rd.xz + vec2(1e-7)), ta = (vec2(-32000.0) - ro.xz) * iv, tb = (vec2(32000.0) - ro.xz) * iv, t0 = min(ta, tb), t1 = max(ta, tb); tn = max(tn, max(t0.x, t0.y)); tf = min(tf, min(t1.x, t1.y)); return tf > tn; }
`;
function volume(U0, fs) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: Object.assign({}, VC, AU, U0), vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: VOL_HEAD + fs, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.visible = false; volScene.add(m); VOLS.push(m); return { m, U: U0 }; }
// Untere Luft: Wärmeglocke (Farbe nach dem Unterschied), Nebel wo die Luft bis zum Taupunkt abkühlt, Dunst unter dem Deckel
const LOW = volume({ uDome: { value: 0 }, uFogK: { value: 0 }, uHaze: { value: 0 }, uTopM: { value: 300 }, uFogH: { value: 70 }, uMix: { value: 300 }, uFine: { value: 0 } }, `
uniform float uDome, uFogK, uHaze, uTopM, uFogH, uMix, uFine;
void main(){
  vec3 ro, rd; float tDd, tn, tf; strahl(ro, rd, tDd); if (!schicht(ro, rd, 0.0, uTopM * uEX, tDd, tn, tf)) discard;
  float N = float(STEPS), t0 = tn, Tr = 1.0, j = h12(gl_FragCoord.xy + fract(uT)), pt = tn, mu = dot(rd, uSun), sq = tn < 200.0 ? 2.2 : 1.0; vec3 C = vec3(0.0); tf = min(tf, tn + 110000.0);
  for (int i = 0; i < STEPS; i++) { if (Tr < 0.02) break; float e = tn + (tf - tn) * pow((float(i) + 1.0) / N, sq), dt = e - pt, t = pt + dt * j; pt = e; vec3 p = ro + rd * t; float z = p.y / uEX, r = rand(p.xz), s = feld(p.xz, z); vec2 P = texture(tP, vec2(clamp(z / uPH, 0.0, 1.0) * 0.99 + 0.005, 0.5)).rg; float d = s * max(P.g - P.r, 0.0);
    if (uDome > 0.0) { float a = uDome * smoothstep(0.35, 4.5, d) * 0.00060 * dt / max(1.0, uEX * 0.09) * r; a = 1.0 - exp(-a); vec3 c = mix(vec3(1.0, 0.80, 0.36), vec3(0.94, 0.26, 0.16), smoothstep(1.2, 6.0, d)); C += Tr * a * c * mix(0.95, 0.85, uDark); Tr *= 1.0 - a; }
    if (uFogK > 0.0 && z < uFogH * 1.5) { float T0 = mix(texture(tP, vec2(0.012, 0.5)).r, texture(tP, vec2(0.012, 0.5)).g, s), f = smoothstep(0.35, -0.85, T0 - uTd + (nz(vec3(p.xz / 21000.0, 0.3)) - 0.5) * 1.1); float n = mix(nz(vec3((p.x + p.z * 0.37) / 31000.0 - uT * 0.0004, z / 900.0, (p.z - p.x * 0.37) / 19000.0)) * 0.62 + nz(vec3((p.x - p.z * 0.6) / 9700.0, z / 420.0, (p.z + p.x * 0.6) / 13300.0)) * 0.26 + nz(vec3((p.x + p.z * 0.9) / 4300.0, z / 260.0, (p.z - p.x * 0.9) / 5100.0)) * 0.12, 0.55 + 0.3 * nz(vec3(p.x / 700.0 - uT * 0.01, z / 90.0, p.z / 700.0)), uFine), h = uFogH * (0.72 + 0.55 * n);
      float a = 1.0 - exp(-f * uFogK * smoothstep(h, h * 0.72, z) * (0.55 + 0.9 * n) * mix(0.0011, 0.0125, uFine) * dt * r); vec3 c = uAmb * (0.72 + 0.45 * clamp(z / h, 0.0, 1.0)) * mix(1.0, 1.75, uDark) + uKey * (0.25 + 0.55 * clamp(z / h, 0.0, 1.0)) * phase(mu); c *= 0.92 + 0.2 * (n - 0.5); C += Tr * a * c; Tr *= 1.0 - a; }
    if (uHaze > 0.0) { float a = 1.0 - exp(-uHaze * (0.10 + s) * smoothstep(uMix, uMix * 0.86, z) * (0.8 + 0.4 * nz(vec3(p.x / 9000.0, z / 900.0, p.z / 9000.0))) * mix(0.000125, 0.000050, uDark) * dt * r); vec3 c = vec3(0.86, 0.72, 0.56) * (uAmb * 0.75 + uKey * 0.55 * phase(mu)); C += Tr * a * c; Tr *= 1.0 - a; }
  }
  float al = 1.0 - Tr; if (al < 0.003) discard; gl_FragColor = vec4(C, al);
}`.replace(/STEPS/g, COARSE ? '40' : '64'));
// Quellwolken: über der Stadt mehr und mit höherer Basis
const CUM = volume({ uB: { value: new T.Vector2(1300, 1500) }, uCovL: { value: 0.3 }, uCovC: { value: 0.5 }, uDep: { value: 500 }, uDr: { value: 0 } }, `
uniform vec2 uB; uniform float uCovL, uCovC, uDep, uDr;
float wo(vec3 p, bool fein){ float s = feld(p.xz, 0.0), b = mix(uB.x, uB.y, s), z = p.y / uEX, h = (z - b) / uDep; if (h < 0.0 || h > 1.0) return 0.0; vec2 q = p.xz - vec2(uDr, 0.0); float cov = mix(uCovL, uCovC, smoothstep(0.15, 0.8, s));
  float g = nz(vec3(q / 9500.0, 0.13)) * 0.7 + nz(vec3(q / 3900.0, 0.61)) * 0.3, c = smoothstep(1.0 - cov, 1.0 - cov + 0.30, g); if (c < 0.01) return 0.0; float form = c - pow(h, 1.25) * 0.88, un = smoothstep(0.0, 0.035, h);   // unten flach, nach oben schmaler
  if (!fein) return un * smoothstep(0.02, 0.40, form); if (form < -0.35) return 0.0; float n = nz(vec3(q.x + q.y * 0.31, p.y * 1.1, q.y - q.x * 0.31) / 3100.0 + 0.2) * 0.55 + nz(vec3(q.x - q.y * 0.4, p.y, q.y + q.x * 0.4) / 1250.0) * 0.30 + nz(vec3(q.x, p.y, q.y) / 480.0) * 0.15; return un * smoothstep(0.0, 0.16, form + (n - 0.62) * 1.15 * (0.35 + 0.65 * smoothstep(0.0, 0.3, h)) - 0.05); }
void main(){
  vec3 ro, rd; float tDd, tn, tf; strahl(ro, rd, tDd); if (!schicht(ro, rd, min(uB.x, uB.y) * uEX, (max(uB.x, uB.y) + uDep) * uEX, tDd, tn, tf)) discard; tf = min(tf, tn + 90000.0);
  float N = float(STEPS), dt = (tf - tn) / N, t = tn + dt * h12(gl_FragCoord.xy), Tr = 1.0, mu = dot(rd, uSun), ls = uDep * uEX * 0.16, tm = 0.0, wm = 0.0; vec3 C = vec3(0.0);
  for (int i = 0; i < STEPS; i++) { if (Tr < 0.02 || t > tf) break; vec3 p = ro + rd * t; float d = wo(p, true); if (d > 0.01) { d *= rand(p.xz); float a = 1.0 - exp(-d * 0.0085 * dt), sh = wo(p + uSun * ls, false) + 1.5 * wo(p + uSun * ls * 2.5, false), h = clamp((p.y / uEX - mix(uB.x, uB.y, feld(p.xz, 0.0))) / uDep, 0.0, 1.0); vec3 c = uAmb * (0.50 + 0.62 * h) + uKey * exp(-sh * 0.95) * phase(mu) * 1.28 * (0.45 + 0.55 * smoothstep(0.0, 0.35, h)); C += Tr * a * c; tm += Tr * a * t; wm += Tr * a; Tr *= 1.0 - a; } t += dt; }
  float al = 1.0 - Tr; if (al < 0.004) discard; tm /= max(wm, 1e-4); C = mix(C, uFog * al, 1.0 - exp(-tm * 0.000004)); gl_FragColor = vec4(C, al);
}`.replace(/STEPS/g, COARSE ? '56' : '96'));
// Regen unter dem Schauer
const RAIN = volume({ uC: { value: V() }, uRr: { value: 3600 }, uBase: { value: 1300 }, uOn: { value: 0 } }, `
uniform vec3 uC; uniform float uRr, uBase, uOn;
void main(){ vec3 ro, rd; float tDd, tn, tf; strahl(ro, rd, tDd); if (!schicht(ro, rd, 0.0, uBase * uEX, tDd, tn, tf)) discard; vec3 o = ro - uC; float b = dot(o.xz, rd.xz), a2 = dot(rd.xz, rd.xz), c2 = dot(o.xz, o.xz) - uRr * uRr * 1.6, D = b * b - a2 * c2; if (D < 0.0) discard; D = sqrt(D); tn = max(tn, (-b - D) / a2); tf = min(tf, (-b + D) / a2); if (tf <= tn) discard;
  float dt = (tf - tn) / 28.0, t = tn + dt * h12(gl_FragCoord.xy), Tr = 1.0; for (int i = 0; i < 28; i++) { vec3 p = ro + rd * t - uC; float h = p.y / (uBase * uEX); vec2 q = p.xz + vec2((1.0 - h) * 900.0, 0.0); float r = length(q) / uRr, st = 0.45 + 1.1 * nz(vec3(q.x / 1500.0, p.y / 52000.0 + uT * 0.12, q.y / 1500.0)); Tr *= exp(-uOn * smoothstep(1.05, 0.35, r) * st * 0.00030 * dt); t += dt; }
  float al = 1.0 - Tr; if (al < 0.004) discard; gl_FragColor = vec4((uAmb * 0.55 + uKey * 0.12) * vec3(0.86, 0.92, 1.0) * al, al); }`);
const COMP = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: volRT.texture }, uP: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * 0.40; c += (texture2D(t, vUv + uP * vec2(0.5, 0.17)) + texture2D(t, vUv + uP * vec2(-0.5, -0.17)) + texture2D(t, vUv + uP * vec2(-0.17, 0.5)) + texture2D(t, vUv + uP * vec2(0.17, -0.5))) * 0.15; if (c.a < 0.002) discard; gl_FragColor = c; }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
COMP.frustumCulled = false; COMP.renderOrder = 6; scene.add(COMP);
function sizeVol(w, h) { const k = renderer.getPixelRatio() * (COARSE ? 0.42 : 0.55), a = Math.max(4, Math.round(w * k)), b = Math.max(4, Math.round(h * k)); depthRT.setSize(a, b); volRT.setSize(a, b); VC.uRes.value.set(a, b); COMP.material.uniforms.uP.value.set(1 / a, 1 / b); }
camera.layers.enable(1);                                                                      // Ebene 1: Durchsichtiges zählt nicht zur Tiefe
function layerSplit() { scene.traverse(o => { if (o === sky || o.isSprite || o.isPoints || ((o.isMesh || o.isLine || o.isLineSegments) && [].concat(o.material).some(m => m.transparent))) o.layers.set(1); }); }
function drawVol() {
  if (!(COMP.visible = VOLS.some(m => m.visible))) return; camera.updateMatrixWorld(); const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5]); VC.uNF.value.set(camera.near, camera.far); VC.uVI.value.copy(camera.matrixWorld);
  const sv = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; camera.layers.disable(1); scene.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; camera.layers.enable(1); renderer.shadowMap.autoUpdate = sv;
  const a = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, quadC); renderer.setRenderTarget(null); renderer.setClearColor(0, a);
}
/* ---------- Schauer östlich der Stadt: ein wachsender Wolkenturm (gemeinsam/volumenwolken.js) ---------- */
const CB = (() => {
  const R = mulberry(77), L = [], B = 1300; for (let k = 0; k < 74; k++) { const u = k / 73, h = B + 6900 * Math.pow(u, 0.9), w = 2500 * (1 - 0.35 * smooth(0, 0.7, u)) + 1500 * smooth(0.75, 1, u), a = R() * TAU, d = Math.sqrt(R()) * w, r = lerp(1250, 900, u) * (0.8 + 0.45 * R()); L.push([Math.cos(a) * d + 1100 * u, h, Math.sin(a) * d * 0.9, r * 1.2, r * (u > 0.86 ? 0.65 : 1), r * 1.1, clamp(0.22 + 0.9 * u, 0, 1), clamp(u * 0.86 + 0.06 * R(), 0, 0.95)]); }
  const tint = { value: new T.Color(1, 1, 1) }, prog = { value: 0 }, op = { value: 0.97 }; let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: { uSun: { value: SUN }, uTint: tint, uProg: prog, uOp: op, uDark: U.uDark }, density: 0.0021, noise: 0.00033, steps: COARSE ? 70 : 120, res: 84 }); } catch (e) { console.warn(e); }
  const g = new T.Group(); g.visible = false; scene.add(g); if (v) { g.add(v.mesh); v.mesh.renderOrder = 6.5; } return { g, prog, tint, B, top: 8200 };
})();
const CBX = () => V(27000, 0, MITTE.z + 1500);

/* ---------- Treibende Luft: Stadtwind, Wind, Aufwinde ---------- */
const ZEIT = 1500, _w = { u: 0, v: 0, w: 0, s: 0 };                                         // 1 s im Bild = ZEIT s in Wirklichkeit (Region)
const THQ = (x, z) => { const a = vnoise(x / 420 + 3.1, z / 420 - 1.7), b = vnoise(x / 170 - 5, z / 170 + 9); return smooth(0.50, 0.74, a * 0.75 + b * 0.25) * 1.5 - 0.32; };   // Aufwinde: schmal und stark, dazwischen weit und schwach abwärts
function windAt(x, y, z) {
  const B = AIR.br, H = Math.max(120, AIR.hz), q = y / H, dx = x - MITTE.x - AIR.lee, dz = z - MITTE.z, r = Math.hypot(dx, dz) + 1, f = r / 14000, F = f * Math.exp(1 - f), lo = q < 1.25 ? Math.cos(clamp(q, 0, 1) * Math.PI) : 0, W = S.kt * KT * (0.42 + 0.58 * Math.min(1, y / 250));
  _w.u = W - dx / r * B * F * lo; _w.v = -dz / r * B * F * lo; _w.w = q < 1.1 ? B * H / 14000 * 2.3 * (1 - f) * Math.exp(-f * 0.9) * Math.sin(clamp(q, 0, 1) * Math.PI) : 0; _w.s = Math.hypot(_w.u, _w.v); return _w;
}
AIR.br = 0; AIR.hz = 300; AIR.lee = 0;
// Wind zwischen und über den Hochhäusern: unten im Mittel schwach und wirbelig, oben gleichmässig. s: Böe (+) oder Flaute (−)
function gustAt(x, y, z, t) {
  const U = S.kt * KT, m = U * UH.windZ(y, true), e = Math.exp(-y / 150) * U * 0.85, q = 150 + y * 0.9, a = vnoise((x - t * 40) / q + 3, z / q) - 0.5, b = vnoise(x / q - 9, (z + t * 25) / q + 4) - 0.5, c = vnoise(x / q + 7, (y * 1.5 - t * 20) / q - z / q) - 0.5;
  _w.u = m + a * e; _w.v = b * e * 1.3; _w.w = c * e * 0.9; _w.s = clamp((a * e) / Math.max(0.5, U * 0.35), -0.45, 0.45); return _w;
}
const FLOW = (() => {
  const N = COARSE ? 420 : 900, K = 14, NV = N * K * 2, pos = new Float32Array(NV * 3), dir = new Float32Array(NV * 3), side = new Float32Array(NV), col = new Float32Array(NV * 4), H = new Float32Array(N * K * 3), P = [], ix = new Uint32Array(N * (K - 1) * 6);
  for (let i = 0; i < N; i++) { P.push({ a: 1, L: 0, x: 0, y: 0, z: 0, up: 0, k: 1 }); for (let k = 0; k < K; k++) { const v = (i * K + k) * 2; side[v] = -1; side[v + 1] = 1; if (k < K - 1) ix.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], (i * (K - 1) + k) * 6); } }
  const g = new T.BufferGeometry(), A = (a, n) => { const b = new T.BufferAttribute(a, n); b.setUsage(T.DynamicDrawUsage); return b; }; g.setAttribute('position', A(pos, 3)); g.setAttribute('aN', A(dir, 3)); g.setAttribute('aS', new T.BufferAttribute(side, 1)); g.setAttribute('aCol', A(col, 4)); g.setIndex(new T.BufferAttribute(ix, 1));
  const U0 = { uPx: { value: PX.k }, uW: { value: 2.7 }, uE: { value: 0 } }, VSH = 'attribute vec3 aN; attribute float aS; attribute vec4 aCol; uniform float uPx, uW, uE; varying vec4 vCol; varying float vS; void main(){ vec3 e = cameraPosition - position; float d = length(e); vec3 n = cross(normalize(e), aN); float l = length(n); n = l > 0.001 ? n / l : vec3(0.0); vec3 w = position + n * aS * (uW + uE) * 0.5 * uPx * d * (0.35 + 0.65 * aCol.a); vCol = aCol; vS = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }';
  const edge = new T.ShaderMaterial({ uniforms: { ...U0, uE: { value: 2.4 } }, vertexShader: VSH, fragmentShader: 'varying vec4 vCol; varying float vS; void main(){ gl_FragColor = vec4(0.03, 0.08, 0.16, vCol.a * 0.34 * (1.0 - vS * vS)); }', transparent: true, depthWrite: false, side: T.DoubleSide }), line = new T.ShaderMaterial({ uniforms: U0, vertexShader: VSH, fragmentShader: 'varying vec4 vCol; varying float vS; void main(){ gl_FragColor = vec4(vCol.rgb, vCol.a * (1.0 - smoothstep(0.6, 1.0, abs(vS)))); }', transparent: true, depthWrite: false, side: T.DoubleSide });
  lineMats.push(edge, line); const m0 = new T.Mesh(g, edge), m1 = new T.Mesh(g, line); m0.renderOrder = 10; m1.renderOrder = 10.1; for (const m of [m0, m1]) { m.frustumCulled = false; scene.add(m); }
  let reg = '', acc = 0; const DS = 0.07;
  const spawn = (i, fresh) => { const p = P[i]; if (S.gust) { p.x = -4300 + (Math.random() - 0.5) * 3000; p.z = 450 + (Math.random() - 0.5) * 2400; p.y = 6 + 420 * Math.pow(Math.random(), 1.5); } else if (S.th) { const c = AIR.thc || V(); p.x = c.x + (Math.random() - 0.5) * 3600; p.z = c.z + (Math.random() - 0.5) * 2400; p.y = 5 + 900 * Math.random(); } else { const flach = S.view === 'sect' || S.view === 'cloud'; p.x = MITTE.x + (Math.random() - 0.5) * 52000; p.z = MITTE.z + (flach ? (Math.random() - 0.25) * 9000 : (Math.random() - 0.5) * 46000); p.y = Math.max(8, AIR.hz * 1.12 * Math.pow(Math.random(), 0.8)); if (Math.abs(p.x) > 31500 || Math.abs(p.z) > 31500) { p.L = 0; p.a = 1; return; } } p.L = 5 * (0.6 + 0.8 * Math.random()); p.a = fresh ? Math.random() * p.L * 0.7 : 0; p.k = 1; for (let k = 0; k < K; k++) { const o = (i * K + k) * 3; H[o] = p.x; H[o + 1] = p.y * EX.v; H[o + 2] = p.z; } };
  let tG = 0; function step(dt) { tG += dt;
    const on = !!S.flow || !!S.th || !!S.gust, key = on ? (S.gust ? 'g' : S.th ? 'th' : 'r' + S.view + Math.round(AIR.hz / 60)) : ''; m0.visible = m1.visible = on; if (!on) { reg = ''; return; } if (key !== reg) { reg = key; for (let i = 0; i < N; i++) spawn(i, true); }
    acc += dt; let shift = false; if (acc >= DS) { acc = Math.min(DS, acc - DS); shift = true; }
    for (let i = 0; i < N; i++) {
      const p = P[i]; let vis = p.L > 0; p.a += dt; if (!vis || p.a > p.L) { spawn(i); vis = p.L > 0; } let r = 0.3, gg = 0.62, b = 1;
      if (vis) { if (S.gust) { gustAt(p.x, p.y, p.z, tG); p.x += _w.u * 20 * dt; p.z += _w.v * 20 * dt; p.y = Math.max(5, p.y + _w.w * 20 * dt); p.up = _w.s; } else if (S.th) { const w = THQ(p.x, p.z), v = w * Math.sin(clamp(p.y / 1000, 0.03, 1) * Math.PI * 0.75) * 70; p.y = Math.max(4, p.y + v * dt); p.x += S.kt * KT * 5 * dt; p.up = w; } else { const w = windAt(p.x, p.y, p.z); p.x += w.u * ZEIT * dt; p.z += w.v * ZEIT * dt; p.y = Math.max(4, p.y + w.w * ZEIT * dt); p.up = w.w * 60; } const u = clamp(p.up * (S.gust ? 6 : 2.2), -1, 1); if (u > 0) { r = lerp(0.92, 1.0, u); gg = lerp(0.95, 0.42, u); b = lerp(1.0, 0.16, u); } else { r = lerp(0.92, 0.24, -u); gg = lerp(0.95, 0.60, -u); } }
      const q0 = i * K * 3; if (shift) H.copyWithin(q0 + 3, q0, q0 + (K - 1) * 3); H[q0] = p.x; H[q0 + 1] = p.y * EX.v; H[q0 + 2] = p.z; const fade = vis ? clamp(Math.min(1, p.a / 0.5, (p.L - p.a) / 0.7), 0, 1) : 0;
      for (let k = 0; k < K; k++) { const o = q0 + k * 3, v = (i * K + k) * 2, f = k < K - 1 ? 3 : 0, e = k > 0 ? 3 : 0; let dx = H[o - e] - H[o + f], dy = H[o - e + 1] - H[o + f + 1], dz = H[o - e + 2] - H[o + f + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const al = fade * (1 - k / (K - 1));
        for (let s = 0; s < 2; s++) { const q = (v + s) * 3; pos[q] = H[o]; pos[q + 1] = H[o + 1]; pos[q + 2] = H[o + 2]; dir[q] = dx; dir[q + 1] = dy; dir[q + 2] = dz; const c = (v + s) * 4; col[c] = r; col[c + 1] = gg; col[c + 2] = b; col[c + 3] = al; } }
    }
    for (const k of ['position', 'aN', 'aCol']) g.attributes[k].needsUpdate = true; dirty = true;
  }
  return { step, reset() { reg = ''; } };
})();
/* ---------- Orte und Vergleich der Grössen: Säule je Ort, Höhe = grösster Unterschied dieser Nacht ---------- */
const ORTE = [{ n: 'London', P: 9e6, pt: '9 million', x: MITTE.x, z: MITTE.z }, { n: 'Harlow', P: 80000, pt: '80,000', x: 3900, z: -29600 }, { n: 'Brentwood', P: 50000, pt: '50,000', x: 17900, z: -12900 }, { n: 'Epping', P: 10000, pt: '10,000', x: 4400, z: -21700 }];
const BARS = ORTE.map(o => { const m = new T.Mesh(new T.CylinderGeometry(620, 620, 1, 28), new T.MeshStandardMaterial({ color: lin('#ff7a3c'), roughness: 0.5, emissive: lin('#ff5a1c'), emissiveIntensity: 0.35 })); m.visible = false; scene.add(m); return m; });
function towns() { const on = !!S.towns && S.scene === 'city'; ORTE.forEach((o, i) => { BARS[i].visible = on; if (!on) return; o.d = UH.peak({ ...S, P: o.P, hw: 1 }).d; const h = Math.max(60, o.d * 1150); BARS[i].scale.y = h; BARS[i].position.set(o.x, h / 2, o.z); }); }
// Ring: 20 bis 50 km hinter der Mitte, wo Städte den Regen verstärken
const RING = tubes(3.5); RING.renderOrder = 8; RING.visible = false; scene.add(RING); { const arc = r => { const p = []; for (let a = -26; a <= 26; a += 2) { const x = MITTE.x + Math.cos(a * DEG) * r, z = MITTE.z + Math.sin(a * DEG) * r; if (Math.abs(x) < 31500) p.push(V(x, 60, z)); } return p; }; tubeGeo([20000, 30000, 40000].map(r => ({ p: arc(r), c: '#ffffff', a: 0.85, dash: 26 })).filter(l => l.p.length > 1), RING.geometry); }
