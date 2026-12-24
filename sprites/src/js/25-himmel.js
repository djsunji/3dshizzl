// Himmel und Erde bei Nacht, ein Bild über den ganzen Schirm: Sterne, Nachthimmelslicht, Luftsaum am Horizont, Land und Meer im Mondlicht, Lichter der Städte.
// Die Erde ist eine Kugel. uC = h · (2R + h) kommt aus dem Rechner mit doppelter Genauigkeit, sonst zittert der Horizont.
const texL = new T.TextureLoader(); let toLoad = 2; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); }, noTex = () => fail('The map could not be loaded. Please reload the page.');
const tex = u => { const t = texL.load(u, loaded, undefined, noTex); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
// Gemeinsame Werte aller Schirmbilder: ro und Richtung am «Ort»
const GU = { uVI: { value: new T.Matrix4() }, uPA: { value: new T.Vector4() }, uRes: { value: new T.Vector2(4, 4) }, uC: { value: 1 }, uAlt: { value: 10 }, uNF: { value: new T.Vector2(1, 9000) }, uFw: { value: V(0, 0, -1) }, uSky: { value: 1 }, uCity: { value: 0 }, uMoonB: { value: 0.35 }, uMoon: { value: MOON }, uLitE: { value: new T.Vector4(0, 0, 0, 0) } };
const STRAHL = `precision highp float; uniform mat4 uVI; uniform vec4 uPA; uniform vec2 uRes, uNF; uniform float uC, uAlt; uniform vec3 uFw;
const float R = 6371.0;
void strahl(out vec3 ro, out vec3 rd){ vec2 n = gl_FragCoord.xy / uRes * 2.0 - 1.0; ro = uVI[3].xyz; rd = normalize(mat3(uVI) * vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0)); }
float radial(vec3 ro, vec3 rd){ return dot(ro + vec3(0.0, R, 0.0), rd); }
// Entfernung bis zum Boden, −1 wenn der Strahl vorbeigeht
float boden(float b){ float d = b * b - uC; return b < 0.0 && d > 0.0 ? uC / (-b + sqrt(d)) : -1.0; }
float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`;
const HW = 1500;                                                                                         // halbe Seite der Karte (km), wie in werkzeug/karte.py
const SKYM = new T.ShaderMaterial({ uniforms: Object.assign({ tM: { value: tex('karte.webp') }, tL: { value: tex('lichter.webp') } }, GU), vertexShader: FULL_VS, depthWrite: true, depthTest: true, depthFunc: T.AlwaysDepth,
  fragmentShader: STRAHL + `
uniform sampler2D tM, tL; uniform float uSky, uCity, uMoonB; uniform vec3 uMoon; uniform vec4 uLitE;
vec3 sterne(vec3 d){ vec3 c = vec3(0.0); for (int k = 0; k < 2; k++) { float f = k == 0 ? 70.0 : 150.0; vec3 p = d * f, i = floor(p); float h = h13(i + float(k) * 17.0); if (h > (k == 0 ? 0.90 : 0.86)) { vec3 o = 0.3 + 0.4 * vec3(h13(i + 3.1), h13(i + 7.7), h13(i + 11.3)); float r = length(p - i - o) / f / uPA.y * uRes.y * 0.5, m = pow(h13(i + 23.0), 5.0); c += mix(vec3(1.0, 0.86, 0.72), vec3(0.78, 0.87, 1.0), h13(i + 5.0)) * (0.16 + 0.84 * m) * exp(-r * r / (0.6 + 1.6 * m)); } } return c; }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h13(i), h13(i + vec3(1,0,0)), f.x), mix(h13(i + vec3(0,1,0)), h13(i + vec3(1,1,0)), f.x), f.y), mix(mix(h13(i + vec3(0,0,1)), h13(i + vec3(1,0,1)), f.x), mix(h13(i + vec3(0,1,1)), h13(i + vec3(1,1,1)), f.x), f.y), f.z); }
// Milchstrasse: Band mit dunklen Staubwolken
vec3 milch(vec3 d){ vec3 n = normalize(vec3(0.62, 0.42, 0.66)); float l = dot(d, n), w = exp(-l * l * 34.0); if (w < 0.02) return vec3(0.0); float a = vn(d * 6.0) * 0.55 + vn(d * 14.0) * 0.28 + vn(d * 33.0) * 0.17, s = smoothstep(0.42, 0.70, vn(d * 9.0 + 4.0) * 0.6 + vn(d * 24.0) * 0.4) * exp(-l * l * 220.0); return mix(vec3(0.050, 0.058, 0.088), vec3(0.092, 0.080, 0.074), exp(-l * l * 130.0)) * w * (0.25 + 1.35 * a * a * 1.8) * (1.0 - 0.75 * s); }
void main(){ vec3 ro, rd; strahl(ro, rd); float b = radial(ro, rd), t = boden(b); vec3 c; float dep = 1.0;
  vec3 airC = mix(vec3(0.030, 0.052, 0.105), vec3(0.055, 0.085, 0.15), uMoonB) * uSky, cityC = vec3(0.30, 0.19, 0.10) * uCity;
  if (t > 0.0) { vec3 p = ro + rd * t, n = vec3(p.x, p.y + R, p.z) / R; float r = length(n.xz), s = asin(min(r, 1.0)) * R; vec2 q = n.xz / max(r, 1e-6) * s, uv = vec2(0.5 + q.x / ${2 * HW}.0, 0.5 - q.y / ${2 * HW}.0); float e = max(abs(q.x), abs(q.y)), in_ = 1.0 - smoothstep(${HW - 260}.0, ${HW - 20}.0, e), cv = max(dot(-rd, n), 0.0);
    vec3 m = mix(vec3(0.05, 0.07, 0.10), texture(tM, uv).rgb, in_); float li = texture(tL, uv).r * in_;
    c = m * vec3(0.10, 0.135, 0.21) * (0.35 + 1.1 * uMoonB) + vec3(1.0, 0.74, 0.42) * li * 0.95 + vec3(1.0, 0.86, 0.66) * li * li * 0.5;
    c += m * vec3(0.7, 0.8, 1.1) * uLitE.w * exp(-length(q - uLitE.xz) / 42.0);                                                          // Blitz erhellt den Boden
    float L = 1.0 - exp(-0.055 * min(t / 8.0 , 1.0 / max(cv, 0.012)) ); float hr = smoothstep(0.045, 0.0, cv); c *= mix(1.0, 0.18 + 0.82 * smoothstep(8.0, 60.0, t), step(uAlt, 2.0)); c = mix(c, airC * (1.0 + 1.35 * hr) + vec3(0.018, 0.036, 0.09) * uSky * hr + cityC * (0.5 + 1.3 * hr), clamp(L, 0.0, 1.0));
    dep = clamp(0.5 + 0.5 * ((uNF.y + uNF.x) / (uNF.y - uNF.x) - 2.0 * uNF.x * uNF.y / ((uNF.y - uNF.x) * max(t * dot(rd, uFw), uNF.x))), 0.0, 1.0);
  } else {
    float ht = b < 0.0 ? max(0.0, (uC - b * b) / (R + sqrt(R * R + max(uC - b * b, 0.0)))) : uAlt, s = b / (R + uAlt), up = max(s, 0.0);
    float weg = b < 0.0 ? 1.0 + smoothstep(0.0, -0.02, s) : 1.0 / (1.0 + 26.0 * up);                                                       // Weg durch die Luft, am Horizont am längsten
    c = airC * exp(-ht / 9.0) * weg * 1.25 + vec3(0.010, 0.020, 0.050) * uSky * exp(-ht / 30.0) * weg;
    c += cityC * exp(-ht / 5.0) * exp(-up * 7.0) * weg;
    float gl = exp(-pow((ht - 90.0) / 5.0, 2.0)) * step(b, 0.0) + (uAlt < 85.0 && b >= 0.0 ? 0.04 / sqrt(up * up + 0.03) : 0.0) + (uAlt < 85.0 && b < 0.0 ? 0.10 : 0.0); c += vec3(0.040, 0.082, 0.034) * min(gl, 1.4);   // Nachthimmelslicht bei 90 km
    c += (sterne(rd) + milch(rd) * (1.0 - uMoonB * 0.6)) * exp(-weg * 0.8 * exp(-ht / 8.0)) * (1.0 / (0.4 + 0.6 * uSky)) * (1.0 - 0.7 * uCity) * smoothstep(0.0, 6.0, ht + up * 200.0);
  }
  if (uAlt < 2.0) { float el = b / (R + uAlt), q = vn(rd * 9.0 + 2.0) * 0.6 + vn(rd * 23.0) * 0.4, w = vn(rd * 160.0) * 0.5 + vn(rd * 420.0) * 0.5, k = -0.062 + 0.050 * q + smoothstep(0.35, 0.6, vn(rd * 14.0 + 9.0)) * 0.010 * w, a = 1.4 * uPA.y / uRes.y * 2.0;   // Standort auf dem Hügel: dunkle Kuppe mit Wald
    c = mix(c, vec3(0.013, 0.018, 0.026) * (0.55 + 0.9 * vn(rd * vec3(60.0, 260.0, 60.0)) * vn(rd * 11.0)) * 1.3 * (1.0 + 2.0 * uMoonB) + cityC * 0.05 * smoothstep(-0.02, 0.0, el - k), smoothstep(a, -a, el - k)); if (el < k) dep = 1.0; }
  c += (h13(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); gl_FragDepth = dep; }` });
{ const m = new T.Mesh(QUAD, SKYM); m.frustumCulled = false; skyS.add(m); }
function setGU() {
  camera.updateMatrixWorld(); const e = camera.projectionMatrix.elements; GU.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); GU.uNF.value.set(camera.near, camera.far); GU.uVI.value.multiplyMatrices(WINV, camera.matrixWorld);
  const m = GU.uVI.value.elements, x = m[12], y = m[13] + RE, z = m[14], r = Math.sqrt(x * x + y * y + z * z), h = r - RE; GU.uAlt.value = h; GU.uC.value = h * (2 * RE + h); GU.uFw.value.set(-m[8], -m[9], -m[10]);
}
