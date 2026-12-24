// Boden: ein Flugplatz in einem einzigen Shader (Gras, Piste, Rollwege, Vorfelder, Markierungen, Risse) und die Grube, in der man die
// Schichten der Piste und den Druck der Räder sieht. Die Rechnung im Shader ist dieselbe wie R.stress in 05-rechnen.js.
const MAXW = 20;
const GU = {
  uW: { value: Array.from({ length: MAXW }, () => new T.Vector4(0, 0, 0, 1)) }, uN: { value: 0 }, uAmp: { value: 1 }, uPress: { value: 1 },      // Räder: x, z, Radius² der Aufstandsfläche, Druck in kPa
  uY: { value: [0, 0, 0, 0].map(() => 0) }, uF: { value: [1, 1, 1] }, uZe: { value: 1 }, uRig: { value: 0 }, uSoil: { value: 1 }, uWet: { value: 0 },    // Schichtgrenzen (Tiefe), Steifigkeitsfaktoren
  uPit: { value: new T.Vector4(0, 0, 0, 0) }, uPatch: { value: new T.Vector4(0, 0, 0, 0) },                                                 // Rechtecke x0, x1, z0, z1
  uRut: { value: 0 }, uDmg: { value: 0 }, uP: { value: [0, 0, 0, 0] },                                                                        // Spurrinnen: Tiefe, Schaden, z der Radspuren
  uTint: { value: new T.Vector4(0, 0, 0, 0) }, uTR: { value: new T.Vector4(-60, 60, -22.5, 22.5) }, uArea: { value: 0 }, uCol: { value: Array.from({ length: 5 }, () => new T.Vector3()) }, uTime: { value: 0 },
};
const GLSL_N = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p + n + 17.3)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.27 + vn(p * 4.1 + 3.7) * 0.15 + vn(p * 8.3) * 0.08; }
// Körner: x Abstand zum Rand der Zelle, y Zufallswert der Zelle
vec2 cells(vec2 p){ vec2 i = floor(p), f = fract(p), mr = vec2(0.0), mg = vec2(0.0); float d = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), r = g + h22(i + g) * 0.86 - f; float q = dot(r, r); if (q < d) { d = q; mr = r; mg = g; id = h21(i + g + 5.7); } }
  float e = 9.0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(float(x), float(y)), r = g + h22(i + g) * 0.86 - f; if (dot(mr - r, mr - r) > 0.0001) e = min(e, dot(0.5 * (mr + r), normalize(r - mr))); } return vec2(e, id); }
uniform vec4 uPit, uPatch; uniform float uRut, uDmg, uRig, uP[4];
float rut(float z){ float s = 0.0; for (int i = 0; i < 4; i++) if (uP[i] != 0.0) { float q = (abs(z) - uP[i]) / 0.42; s += exp(-q * q) - 0.22 * exp(-(abs(q) - 2.0) * (abs(q) - 2.0) * 1.4); } return s * uRut; }
bool inR(vec2 p, vec4 r){ return p.x > r.x && p.x < r.y && p.y > r.z && p.y < r.w; }
`;
const GLSL_G = `
varying vec3 vWp; uniform vec4 uTint, uTR; uniform float uArea, uTime; uniform vec3 uCol[5];
float bx(vec2 p, vec2 a, vec2 b){ vec2 c = (a + b) * 0.5, d = abs(p - c) - (b - a) * 0.5; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float smn(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float ln(float d, float w, float aa){ return 1.0 - smoothstep(w - aa, w + aa, abs(d)); }
float dRwy(vec2 p){ return bx(p, vec2(-900.0, -22.5), vec2(1900.0, 22.5)); }
float dA(vec2 p){ float d = bx(p, vec2(288.5, -201.5), vec2(311.5, -15.0)); d = smn(d, bx(p, vec2(-880.0, -201.5), vec2(511.5, -178.5)), 40.0); d = smn(d, bx(p, vec2(488.5, -235.0), vec2(511.5, -178.5)), 30.0); return smn(d, bx(p, vec2(-891.5, -201.5), vec2(-868.5, -15.0)), 40.0); }
float dB(vec2 p){ float d = bx(p, vec2(1088.5, -311.5), vec2(1111.5, -15.0)); return smn(d, bx(p, vec2(990.0, -311.5), vec2(1190.0, -288.5)), 40.0); }
float dAp1(vec2 p){ return bx(p, vec2(350.0, -480.0), vec2(1000.0, -225.0)); }
float dAp2(vec2 p){ return bx(p, vec2(1180.0, -420.0), vec2(1450.0, -225.0)); }
float dPad(vec2 p){ return bx(p, vec2(-46.0, 46.0), vec2(46.0, 92.0)); }
vec3 slabs(vec2 p, vec2 off, float aa, vec3 c){ vec2 q = (p + off) / 7.5, i = floor(q), f = abs(fract(q) - 0.5); float e = (0.5 - max(f.x, f.y)) * 7.5; c *= 0.94 + 0.1 * h21(i); return mix(c, c * 0.45, (1.0 - smoothstep(0.012, 0.012 + max(aa, 0.012), e)) * clamp(0.03 / aa, 0.15, 1.0)); }
`;
const GLSL_COL = `
  vec2 p = vWp.xz; if (inR(p, uPit)) discard;
  #ifndef PATCH
  if (inR(p, uPatch)) discard;
  #endif
  float aa = max(length(fwidth(p)) * 0.6, 0.002), far = smoothstep(0.05, 0.6, aa), rough = 0.92;
  // Gras: Flecken, Mähstreifen, Halme
  float g1 = fbm(p * 0.013), g2 = vn(p * 0.21), g3 = mix(vn(p * 9.0) * 0.6 + vn(p * 31.0) * 0.4, 0.5, far), field = h21(floor((p + 60.0 * vec2(vn(p.yx * 0.002), vn(p * 0.002))) / vec2(420.0, 300.0)));
  float out1 = smoothstep(500.0, 760.0, max(abs(p.x - 500.0) - 1500.0, abs(p.y + 150.0) * 1.0));
  vec3 c = mix(vec3(0.105, 0.165, 0.05), vec3(0.19, 0.235, 0.085), g1 * 0.8 + g2 * 0.25); c *= 0.72 + 0.56 * g3; c = mix(c, mix(vec3(0.1, 0.17, 0.05), mix(vec3(0.33, 0.29, 0.13), vec3(0.17, 0.25, 0.07), step(0.45, field)), step(0.25, field)) * (0.85 + 0.3 * g1), out1);
  float r = dRwy(p), a = dA(p), b = dB(p), p1 = dAp1(p), p2 = dAp2(p), pd = dPad(p), sh = min(min(r - 7.5, min(a, b) - 6.0), min(p1, p2) - 5.0);
  float asp = 0.9 + 0.2 * (fbm(p * 0.09) - 0.5) + 0.35 * (1.0 - far) * (vn(p * 42.0) - 0.5), cr = 0.0; vec2 so = vec2(3.75, 3.75);
  vec3 cAs = vec3(0.062, 0.064, 0.069) * asp, cCo = vec3(0.4, 0.39, 0.365) * (0.93 + 0.14 * (fbm(p * 0.15) - 0.5) + 0.12 * (1.0 - far) * (vn(p * 60.0) - 0.5));
  c = mix(c, cAs * 1.35, 1.0 - smoothstep(-aa, aa, sh));
  c = mix(c, slabs(p, vec2(0.0), aa, cCo), 1.0 - smoothstep(-aa, aa, pd));
  bool rig = uRig > 0.5 && uArea < 0.5;
  if (min(a, b) < 0.5) { c = mix(c, cAs * 1.05, 1.0 - smoothstep(-aa, aa, min(a, b))); float y = min(min(abs(p.x - 300.0) + step(p.y, -190.0) * 99.0, abs(p.x - 500.0) + step(-190.0, p.y) * 99.0), min(abs(p.y + 190.0) + step(501.0, p.x) * 99.0, abs(p.x + 880.0) + step(p.y, -190.0) * 99.0)); y = min(y, min(abs(p.x - 1100.0) + step(p.y, -300.0) * 99.0, abs(p.y + 300.0))); c = mix(c, vec3(0.75, 0.5, 0.05), (1.0 - smoothstep(0.12 - aa, 0.12 + aa, y)) * clamp(0.3 / aa, 0.0, 1.0)); }
  c = mix(c, slabs(p, vec2(0.0), aa, cCo), 1.0 - smoothstep(-aa, aa, p1));
  float al = abs(fract((p.x - 380.0) / 90.0) - 0.5) * 90.0; if (p1 < 0.0 && p.y < -290.0) c = mix(c, vec3(0.75, 0.5, 0.05), (1.0 - smoothstep(0.15 - aa, 0.15 + aa, al)) * clamp(0.35 / aa, 0.0, 1.0)); if (p1 < 0.0) c = mix(c, vec3(0.75, 0.5, 0.05), (1.0 - smoothstep(0.15 - aa, 0.15 + aa, abs(p.y + 290.0))) * clamp(0.35 / aa, 0.0, 1.0));
  if (p2 < 0.5) { vec3 o = cAs * 1.7 * (0.75 + 0.6 * fbm(p * 0.03)); vec2 ce = aa < 0.8 ? cells(p / 9.0) : vec2(1.0); o = mix(o, o * 0.4, (1.0 - smoothstep(0.004, 0.004 + aa / 9.0, ce.x)) * 0.8); c = mix(c, o, 1.0 - smoothstep(-aa, aa, p2)); }
  if (r < 0.5) {
    vec3 q = rig ? slabs(p, so, aa, cCo) : cAs; float rub = exp(-pow((p.x + 480.0) / 170.0, 2.0)) + exp(-pow((p.x - 1480.0) / 170.0, 2.0)); q = mix(q, q * 0.35, clamp(rub, 0.0, 1.0) * exp(-pow((abs(p.y) - 4.5) / 3.0, 2.0)) * (0.5 + 0.5 * vn(vec2(p.x * 0.02, p.y * 3.0))));
    q *= 1.0 - (rig ? 0.16 : 0.1) * exp(-pow((abs(p.y) - 5.0) / 2.6, 2.0));
    // Markierungen: Mittellinie, Randstriche, Schwelle, Zielpunkt
    float w = ln(p.y, 0.45, aa) * step(abs(fract((p.x + 15.0) / 50.0) - 0.3), 0.3) * step(-800.0, p.x) * step(p.x, 1800.0); w = max(w, ln(abs(p.y) - 21.5, 0.45, aa)); float e = min(p.x + 900.0, 1900.0 - p.x); w = max(w, step(6.0, e) * step(e, 36.0) * step(abs(fract(abs(p.y) / 3.6) - 0.5), 0.25) * step(abs(p.y), 21.0) * step(1.8, abs(p.y))); w = max(w, step(400.0, e) * step(e, 460.0) * ln(abs(p.y) - 12.0, 3.0, aa));
    q = mix(q, vec3(0.78), w * (0.72 + 0.28 * vn(p * 5.0)) * clamp(0.9 / aa, 0.0, 1.0)); c = mix(c, q, 1.0 - smoothstep(-aa, aa, r)); rough = 0.85;
  }
  // Schaden in den Radspuren
  if (uDmg > 0.001 && r < 0.0 && abs(p.x) < 45.0) {
    float zn = 9.0; for (int i = 0; i < 4; i++) if (uP[i] != 0.0) zn = min(zn, abs(abs(p.y) - uP[i]));
    if (uRig < 0.5) { float m = smoothstep(0.95, 0.2, zn + 0.35 * (vn(p * 1.3) - 0.5)); vec2 ce = cells(p * vec2(2.6, 3.4) + 0.5 * vec2(vn(p * 3.0), vn(p.yx * 3.0))); float k = smoothstep(h21(floor(p * vec2(0.5, 0.8))) * 0.75 + 0.12, 1.25, uDmg * m * 1.35); cr = (1.0 - smoothstep(0.02 + 0.05 * k, 0.045 + 0.06 * k + aa * 2.0, ce.x)) * smoothstep(0.02, 0.25, k); c *= 1.0 - 0.22 * m * min(uDmg, 1.0); }
    else { vec2 q = (p + so) / 7.5, i = floor(q), f = fract(q) - 0.5; float h = h21(i + 3.1), on = smoothstep(h * 0.8 + 0.1, h * 0.8 + 0.3, uDmg) * step(zn, 4.6), wv = 0.03 * (vn(p * 2.3) - 0.5); float d1 = abs(f.x + wv * 2.0 + (h - 0.5) * 0.5), d2 = abs(abs(f.x) + abs(f.y) - 0.78 + wv); float l = min(d1, mix(9.0, d2, step(0.55, uDmg))); cr = on * (1.0 - smoothstep(0.0012 * uDmg, 0.0035 * uDmg + aa / 7.5, l)); }
    c = mix(c, vec3(0.012), cr * 0.92);
  }
  // Farbe des Urteils und der Flächen
  float st = 0.72 + 0.28 * step(0.5, fract((p.x + p.y) / 6.0)), tx = 1.0 - smoothstep(-1.5, 1.5, bx(p, uTR.xz, uTR.yw)); c = mix(c, uTint.rgb * st, uTint.a * tx);
  if (uArea > 0.5) { vec4 t = vec4(0.0); if (r < 0.0) t = vec4(uCol[0], 1.0); else if (p1 < 0.0) t = vec4(uCol[3], 1.0); else if (p2 < 0.0) t = vec4(uCol[4], 1.0); else if (a < 0.0) t = vec4(uCol[1], 1.0); else if (b < 0.0) t = vec4(uCol[2], 1.0); c = mix(c, t.rgb, t.a * step(0.001, dot(t.rgb, vec3(1.0))) * 0.62); }
  diffuseColor.rgb = c;
`;
function groundMat(patch) {
  const m = new T.MeshStandardMaterial({ roughness: 0.92, metalness: 0, envMapIntensity: 0.55 }); if (patch) m.defines = Object.assign(m.defines || {}, { PATCH: 1 });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + GLSL_N).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifdef PATCH\nfloat zw0 = (modelMatrix * vec4(position, 1.0)).z; objectNormal = normalize(vec3(0.0, 1.0, (rut(zw0 + 0.02) - rut(zw0 - 0.02)) / 0.04));\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef PATCH\ntransformed.y -= rut((modelMatrix * vec4(position, 1.0)).z);\n#endif\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_N + GLSL_G).replace('#include <color_fragment>', GLSL_COL); };
  m.customProgramCacheKey = () => 'boden' + (patch ? 1 : 0); return m;
}
const gGeo = new T.PlaneGeometry(9000, 9000); gGeo.rotateX(-Math.PI / 2); const ground = mesh(gGeo, groundMat(false), scene, [500, 0, 0]); ground.receiveShadow = true;
const pGeo = new T.PlaneGeometry(1, 1, 1, 420); pGeo.rotateX(-Math.PI / 2); const patch = mesh(pGeo, groundMat(true), scene); patch.receiveShadow = true; patch.visible = false; patch.frustumCulled = false;

/* ---------- Grube ---------- */
const pitM = new T.MeshStandardMaterial({ roughness: 0.95, metalness: 0, side: T.BackSide, envMapIntensity: 0.6 });
pitM.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, GU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWp; varying vec3 vNw;` + GLSL_N + `
uniform vec4 uW[${MAXW}]; uniform int uN; uniform float uAmp, uPress, uY[4], uF[3], uZe, uSoil, uWet;
float zeq(float d){ if (d < uY[1]) return d * uF[0]; float z = uY[1] * uF[0]; if (d < uY[2]) return z + (d - uY[1]) * uF[1]; z += (uY[2] - uY[1]) * uF[1]; if (d < uY[3]) return z + (d - uY[2]) * uF[2]; return uZe + d - uY[3]; }
float press(vec3 w, float d){ float ze = max(zeq(d), 0.001), s = 0.0; for (int i = 0; i < ${MAXW}; i++) { if (i >= uN) break; vec4 q = uW[i]; vec2 e = w.xz - q.xy; s += q.w * (1.0 - pow(1.0 + q.z / (ze * ze), -1.5)) * pow(1.0 + dot(e, e) / (ze * ze + 1.5 * q.z), -2.5); } return s * uAmp; }
vec3 pal(float u){ vec3 a = vec3(0.05, 0.2, 0.75), b = vec3(0.0, 0.55, 0.75), c = vec3(0.1, 0.62, 0.2), d = vec3(0.92, 0.75, 0.05), e = vec3(0.9, 0.3, 0.02), f = vec3(0.7, 0.02, 0.03); u *= 5.0; return u < 1.0 ? mix(a, b, u) : u < 2.0 ? mix(b, c, u - 1.0) : u < 3.0 ? mix(c, d, u - 2.0) : u < 4.0 ? mix(d, e, u - 3.0) : mix(e, f, min(u - 4.0, 1.0)); }`)
    .replace('#include <color_fragment>', `
  bool wx = abs(vNw.x) > 0.5, fl = abs(vNw.y) > 0.5; vec2 p = fl ? vWp.xz : wx ? vWp.zy : vWp.xy; float rt = wx ? rut(vWp.z) : 0.0; if (!fl && vWp.y > -rt) discard;
  float d = fl ? 9.0 : max(0.0, -(vWp.y + rt * exp(vWp.y * 1.2))), aa = length(fwidth(p)) * 0.6; vec3 c;
  float by = 0.02 * (vn(p * 3.0) - 0.5);
  if (d < uY[1]) { if (uRig > 0.5) { vec2 ce = cells(p * 26.0); c = vec3(0.45, 0.44, 0.41) * (0.94 + 0.14 * (ce.y - 0.5)); c = mix(c, vec3(0.3, 0.29, 0.27), step(0.72, ce.y) * smoothstep(0.03, 0.1, ce.x) * 0.6); float j = abs(fract((p.x + 3.75) / 7.5 + 0.5) - 0.5) * 7.5; c = mix(c, vec3(0.05), 1.0 - smoothstep(0.012, 0.018 + aa, j)); float dw = max(j - 0.25, abs(d - uY[1] * 0.5) - 0.02); c = mix(c, vec3(0.2, 0.12, 0.07), 1.0 - smoothstep(0.0, aa + 0.004, dw)); }
    else { vec2 ce = cells(p * vec2(34.0, 42.0)); c = mix(vec3(0.016), vec3(0.13, 0.13, 0.135) * (0.5 + ce.y), smoothstep(0.03, 0.12, ce.x)); c *= d < 0.05 ? 1.15 : 0.85; c = mix(c, vec3(0.01), (1.0 - smoothstep(0.002, 0.004 + aa, abs(d - 0.05))) * 0.8); if (uDmg > 0.05 && wx) { float zz = 9.0; for (int i = 0; i < 4; i++) if (uP[i] != 0.0) zz = min(zz, abs(abs(p.x) - uP[i])); float k = abs(fract(p.x * 4.0 + 0.5 * vn(p * vec2(3.0, 14.0))) - 0.5) / 4.0; c = mix(c, vec3(0.0), step(zz, 0.6) * smoothstep(uY[1] * (1.0 - uDmg * 1.1), uY[1] * (1.02 - uDmg * 0.9), d) * (1.0 - smoothstep(0.004, 0.008 + aa, k))); } } }
  else if (d < uY[2] + by) { vec2 ce = cells(p * 15.0); c = mix(vec3(0.1, 0.095, 0.085), vec3(0.34, 0.325, 0.3) * (0.62 + 0.65 * ce.y), smoothstep(0.02, 0.09, ce.x)); }
  else if (d < uY[3] + by * 2.0) { vec2 ce = cells(p * vec2(8.0, 10.0)); c = mix(vec3(0.34, 0.29, 0.21) * (0.85 + 0.3 * vn(p * 60.0)), vec3(0.46, 0.43, 0.38) * (0.65 + 0.6 * ce.y), smoothstep(0.07, 0.15, ce.x) * step(0.4, ce.y)); }
  else { float n = fbm(p * vec2(1.4, 3.6)), f = vn(p * 70.0) * 0.5 + vn(p * 28.0) * 0.5;
    if (uSoil < 0.5) { vec2 ce = cells(p * 4.2); c = mix(vec3(0.15, 0.125, 0.095), vec3(0.32, 0.29, 0.25) * (0.6 + 0.6 * ce.y), smoothstep(0.02, 0.1, ce.x)); }
    else if (uSoil < 1.5) { vec2 ce = cells(p * 9.0); c = mix(vec3(0.23, 0.14, 0.065) * (0.8 + 0.4 * f), vec3(0.3, 0.24, 0.17) * (0.6 + 0.6 * ce.y), smoothstep(0.1, 0.18, ce.x) * step(0.62, ce.y)); }
    else if (uSoil < 2.5) c = mix(vec3(0.2, 0.12, 0.06), vec3(0.29, 0.185, 0.1), n) * (0.82 + 0.36 * f); else c = mix(vec3(0.085, 0.075, 0.065), vec3(0.15, 0.135, 0.12), smoothstep(0.35, 0.65, n)) * (0.9 + 0.2 * f);
    c *= 0.9 + 0.25 * n; float w = max(uWet, step(2.5, uSoil) * 0.5); c = mix(c, c * vec3(0.5, 0.56, 0.66), w); }
  if (!fl) { float bd = min(abs(d - uY[1]), min(abs(d - uY[2] - by), abs(d - uY[3] - by * 2.0))); c *= mix(0.55, 1.0, smoothstep(0.006, 0.02 + aa, bd)); }
  vec3 em = vec3(0.0);
  if (uPress > 0.01 && uN > 0) { float s = press(vWp, max(d, 0.004)), u = log(max(s, 1.0) / 12.0) / log(1500.0 / 12.0); if (u > 0.0) { u = min(u, 1.0); float al = uPress * smoothstep(0.0, 0.12, u) * 0.82, k = u * 9.0, li = abs(fract(k - 0.5) - 0.5) / max(fwidth(k), 0.0001); vec3 q = pal(u); q = mix(q * 0.5, q, smoothstep(0.4, 1.5, li)); c *= 1.0 - al; em = q * al * 0.95; } }
  diffuseColor.rgb = c;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += em;');
};
const PIT = { D: 4.0, m: mesh((() => { const g = new T.BoxGeometry(1, 1, 1).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, p = [], n = []; for (let i = 0; i < P.count; i++) if (N.getY(i) < 0.5) { p.push(P.getX(i), P.getY(i) - 0.5, P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return o; })(), pitM, scene) };
PIT.m.receiveShadow = true; PIT.m.frustumCulled = false;
PIT.put = r => { const on = !!r; PIT.m.visible = on; PIT.r = r; GU.uPit.value.set(...(r || [0, 0, 0, 0])); if (on) { PIT.m.position.set((r[0] + r[1]) / 2, 0, (r[2] + r[3]) / 2); PIT.m.scale.set(r[1] - r[0], PIT.D, r[3] - r[2]); PIT.m.updateMatrixWorld(true); } };
const PATCHR = r => { patch.visible = !!r; GU.uPatch.value.set(...(r || [0, 0, 0, 0])); if (r) { patch.position.set((r[0] + r[1]) / 2, 0, (r[2] + r[3]) / 2); patch.scale.set(r[1] - r[0], 1, r[3] - r[2]); patch.updateMatrixWorld(true); } };
// Räder für den Druck setzen (Liste wie in R.stress, dx verschiebt)
function setWheels(ws, dx, dz) { GU.uN.value = ws.length; ws.forEach(([x, z, kg, p], i) => GU.uW.value[i].set(x + (dx || 0), z + (dz || 0), kg * R.G / (p * 1e6) / Math.PI, p * 1000)); }
let LAY = null;
function setLayers(type, th, sub) { LAY = R.layers(type, th, sub); const y = [0]; LAY.forEach(l => y.push(l.y0 + l.h)); while (y.length < 4) y.push(y[y.length - 1]); GU.uY.value = y; GU.uF.value = [0, 1, 2].map(i => LAY[i] ? LAY[i].f : 1); GU.uZe.value = LAY.ze; GU.uRig.value = type === 'R' ? 1 : 0; GU.uSoil.value = 'ABCD'.indexOf(sub); }

/* ---------- Umgebung: Hügel, Bäume, Gebäude ---------- */
(() => {
  const hill = (x, z) => { const n = (a, b) => Math.sin(a * 1.7 + 2.1 * Math.sin(b * 1.3)) * Math.cos(b * 1.1 + 1.3 * Math.sin(a * 0.9)); return n(x / 900, z / 900) * 0.6 + n(x / 370 + 4, z / 370) * 0.25 + n(x / 150, z / 150 + 9) * 0.08; };
  const nr = 26, na = 150, p = [], ix = [], col = [], c1 = lin('#5d7a45'), c2 = lin('#33502f'), c3 = lin('#8b9a62'), q = new T.Color();
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = 2700 + 4600 * i / nr, a = j / na * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, u = smooth(r, 2700, 5200), h = -4 + u * (190 + 260 * hill(x, z)) * (0.75 + 0.5 * smooth(r, 4200, 7000)); p.push(x + 500, Math.max(-4, h), z); const f = hill(x * 2.3 + 500, z * 2.3); q.copy(c1).lerp(c2, smooth(f + u * 0.4, 0.05, 0.3)).lerp(c3, smooth(-f, 0.25, 0.5) * 0.7); col.push(q.r, q.g, q.b); if (i < nr && j < na) { const k = i * (na + 1) + j; ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), scene);
  // Bäume: gezackte Kronen, in Gruppen
  const rn = rng(77), crown = (() => { const a = new T.IcosahedronGeometry(0.4, 2), P = a.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.2 * Math.sin(x * 19 + y * 7) * Math.cos(z * 17 + y * 11); P.setXYZ(i, x * k, 0.56 + y * k * 1.15, z * k); } a.computeVertexNormals(); return a; })(), N = COARSE ? 900 : 2200, im = new T.InstancedMesh(crown, new T.MeshLambertMaterial(), N), m4 = new T.Matrix4(), qt = new T.Quaternion(), UP = V(0, 1, 0); let n = 0, cx = 0, cz = 0, left = 0;
  while (n < N) { if (left <= 0) { const a = rn() * TAU, r = 700 + rn() * 1900; cx = 500 + Math.cos(a) * r * 1.15; cz = Math.sin(a) * r; left = 8 + rn() * 34; } left--; const x = cx + (rn() - 0.5) * 130, z = cz + (rn() - 0.5) * 70; if (Math.abs(z) < 330 && x > -1300 && x < 2300 || z < 0 && z > -620 && x > 150 && x < 1650) continue; const h = 9 + rn() * 12; qt.setFromAxisAngle(UP, rn() * TAU); m4.compose(V(x, -0.6, z), qt, V(h * 0.8, h, h * 0.8)); im.setMatrixAt(n, m4); im.setColorAt(n, q.copy(lin('#35542c')).lerp(lin('#6d8a3e'), rn() * 0.8)); n++; }
  scene.add(im);
  // Terminal, Turm, Hallen
  const win = (w, h, a, b, nx, ny) => { const t = canvasTex(w, h); t.g.fillStyle = a; t.g.fillRect(0, 0, w, h); t.g.fillStyle = b; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) t.g.fillRect((i + 0.06) * w / nx, (j + 0.18) * h / ny, w / nx * 0.88, h / ny * 0.6); return t.t; };
  const mT = new T.MeshStandardMaterial({ map: win(1024, 128, '#d9dee3', '#35536e', 44, 2), roughness: 0.35, metalness: 0.2 }), roof = mStd('#8e979f'), wh = mStd('#dfe3e6'), hall = new T.MeshStandardMaterial({ map: win(512, 128, '#b9c2c9', '#7e8c98', 5, 1), roughness: 0.7 });
  const box = (x, z, w, h, d, m) => { const b = mesh(new T.BoxGeometry(w, h, d), [wh, wh, roof, roof, m, m], scene, [x, h / 2, z]); return b; };
  box(675, -545, 460, 17, 46, mT); box(675, -570, 200, 27, 40, mT); for (let i = 0; i < 5; i++) { box(470 + i * 90, -506, 5, 5, 40, wh).position.y = 6.5; } box(1255, -470, 80, 17, 60, hall); box(1365, -470, 90, 20, 60, hall);
  mesh(new T.CylinderGeometry(4.5, 6, 46, 20), wh, scene, [1080, 23, -470]); mesh(new T.CylinderGeometry(9, 6.5, 6, 20), mStd('#27435c', { roughness: 0.15, metalness: 0.4 }), scene, [1080, 48.5, -470]); mesh(new T.CylinderGeometry(9.6, 9.6, 1.2, 20), roof, scene, [1080, 52, -470]);
})();
