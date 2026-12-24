// Lago Maggiore vor Locarno: Himmel, echtes Gelände mit Luftbild (15-landschaft.js, see.webp), Wasser mit Wellen, Bugwelle, Mulde hinter der Stufe und
// Kielspur, Gischt, Schnitt durch das Wasser, Bojen und Segelboote. Das Flugzeug bleibt im Ursprung, die Welt zieht vorbei (POS).
const SUN = V(-0.42, 0.50, 0.55).normalize(), POS = { x: -350, z: 980, h: -42 * DEG }, START = { x: -350, z: 980, h: -42 * DEG };
const WAVES = [[0.050, 0.9, 1.00], [0.083, 2.1, 0.62], [0.134, -0.4, 0.42], [0.21, 1.5, 0.22]].map(([f, a, k]) => { const K = f * TAU; return [Math.cos(a) * K, Math.sin(a) * K, Math.sqrt(9.81 * K), k]; });
const WU = { uT: { value: 0 }, uSun: { value: SUN }, uDark: { value: 0 }, uP: { value: new T.Vector2() }, uDir: { value: new T.Vector2(1, 0) }, uA: { value: 0 }, uRip: { value: 1 }, uV: { value: 0 }, uW: { value: 0 }, uDp: { value: 0.35 }, uXw: { value: 3 }, uOn: { value: 1 }, uSd: { value: new T.Vector2(1, 1) }, uCut: { value: 0 }, uFoam: { value: 0 }, uHor: { value: null }, uWind: { value: new T.Vector2(1, 0) } };
const SKY_G = `uniform vec3 uSun; uniform float uDark; uniform sampler2D uHor;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.25 + vn(p * 4.1 + 3.7) * 0.125 + vn(p * 8.3 + 1.3) * 0.0625; }
vec3 sky(vec3 d){ float up = max(d.y, 0.0); vec3 c = mix(vec3(0.62, 0.76, 0.90), vec3(0.085, 0.25, 0.60), 1.0 - exp(-up * 3.6)); float ci = fb(d.xz / (d.y + 0.14) * vec2(1.1, 3.2)); c = mix(c, vec3(0.90, 0.93, 0.97), smoothstep(0.50, 0.8, ci) * 0.38 * smoothstep(0.05, 0.3, d.y)); float sd = max(dot(d, uSun), 0.0); return c + vec3(1.0, 0.86, 0.62) * (pow(sd, 900.0) * 3.0 + pow(sd, 20.0) * 0.12); }
vec3 night(vec3 c){ return mix(c, c * vec3(0.20, 0.25, 0.38), uDark); }
const vec3 HAZE = vec3(0.60, 0.73, 0.87);`;
const TONE = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
const SKY = new T.Mesh(new T.SphereGeometry(100, 48, 32), new T.ShaderMaterial({ uniforms: WU, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }', fragmentShader: SKY_G + 'varying vec3 vD; void main(){ gl_FragColor = vec4(night(sky(normalize(vec3(vD.x, max(vD.y, 0.0), vD.z)))), 1.0);' + TONE + '}' }));
SKY.renderOrder = -10; SKY.frustumCulled = false; scene.add(SKY);

/* ---------- Gelände ---------- */
const LH = (() => { const b = atob(LAND.d), n = LAND.n, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = (b.charCodeAt(2 * i) + 256 * b.charCodeAt(2 * i + 1)) / 10 - 10; return a; })();
const landY = (x, z) => { const n = LAND.n, u = clamp((x / LAND.half + 1) / 2 * (n - 1), 0, n - 1.001), v = clamp((z / LAND.half + 1) / 2 * (n - 1), 0, n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j; return lerp(lerp(LH[j * n + i], LH[j * n + i + 1], a), lerp(LH[(j + 1) * n + i], LH[(j + 1) * n + i + 1], a), b); };
const WORLD = group(scene), landT = new T.TextureLoader().load('see.webp', () => { dirty = true; }); landT.encoding = T.LinearEncoding; landT.anisotropy = 8;
{
  const n = LAND.n, P = new Float32Array(n * n * 3), UV = new Float32Array(n * n * 2), I = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, u = i / (n - 1), v = j / (n - 1); P.set([(u * 2 - 1) * LAND.half, LH[k], (v * 2 - 1) * LAND.half], k * 3); UV.set([u, 1 - v], k * 2); if (i < n - 1 && j < n - 1 && Math.max(LH[k], LH[k + 1], LH[k + n], LH[k + n + 1]) > -5) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.ShaderMaterial({ uniforms: Object.assign({ map: { value: landT } }, WU), side: T.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vW; varying vec3 vN; varying float vY; void main(){ vU = uv; vN = normal; vY = position.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: SKY_G + `varying vec2 vU; varying vec3 vW; varying vec3 vN; varying float vY; uniform sampler2D map; void main(){ vec3 c = pow(texture2D(map, vU).rgb, vec3(2.2)) * 1.25; vec3 n = normalize(vN); float d = distance(vW, cameraPosition), px = d * 0.0012; vec2 q = vU * 16000.0; float det = 1.0 - smoothstep(1.5, 9.0, px); c *= 0.80 + 0.40 * mix(0.5, vn(q / 7.0) * 0.6 + vn(q / 2.6) * 0.4, det); float l = 0.62 + 0.62 * max(dot(n, uSun), 0.0); c *= l * vec3(1.10, 1.05, 0.96); if (vY < 0.8) c = mix(c, vec3(0.26, 0.24, 0.19), 0.6); float f = 1.0 - exp(-d / 26000.0); c = mix(c, HAZE * 0.92, f); gl_FragColor = vec4(night(c), 1.0);` + TONE + '}' });
  const k = mesh(g, m, WORLD); k.frustumCulled = false; k.raycast = () => {};
}
// Höhenwinkel des Horizonts rundum: damit spiegeln sich die Berge im See
const HOR = new Float32Array(360 * 4), horT = new T.DataTexture(HOR, 360, 1, T.RGBAFormat, T.FloatType); horT.wrapS = T.RepeatWrapping; horT.magFilter = horT.minFilter = T.NearestFilter; WU.uHor.value = horT; let horAt = [1e9, 0];
function horizon() { if (Math.hypot(POS.x - horAt[0], POS.z - horAt[1]) < 250) return; horAt = [POS.x, POS.z]; for (let a = 0; a < 360; a++) { let m = 0.004, dm = 9000, t = a * DEG - Math.PI; for (let r = 400; r < 9000; r *= 1.045) { const x = POS.x + Math.cos(t) * r, z = POS.z + Math.sin(t) * r; if (Math.abs(x) > LAND.half || Math.abs(z) > LAND.half) break; const e = landY(x, z) / r; if (e > m) { m = e; dm = r; } } HOR[a * 4] = m; HOR[a * 4 + 1] = dm / 9000; } horT.needsUpdate = true; }

/* ---------- Wasser ---------- */
const WATER_G = `uniform float uT; uniform vec2 uP; uniform vec2 uDir; uniform float uA; uniform float uRip; uniform float uV; uniform float uW; uniform float uDp; uniform float uXw; uniform float uOn; uniform vec2 uSd;
${'float waves(vec2 p){ return uA * (' + WAVES.map(w => `${w[3].toFixed(3)} * sin(dot(p, vec2(${w[0].toFixed(5)}, ${w[1].toFixed(5)})) - uT * ${w[2].toFixed(4)})`).join(' + ') + '); }'}
vec2 loc(vec2 w){ return vec2(dot(w, uDir), dot(w, vec2(-uDir.y, uDir.x))); }
// Störung durch die Schwimmer: l = (vor der Stufe, nach rechts)
float hullW(vec2 l){ float h = 0.0; for (int i = 0; i < 2; i++) { float z = abs(l.y - (i == 0 ? -1.12 : 1.12)), s = uXw - l.x, sp = max(s, 0.0), v = min(uV, 26.0), k = i == 0 ? uSd.x : uSd.y;
    float cr = 0.34 + sp * mix(0.34, 0.16, uW), wd = 0.16 + sp * mix(0.10, 0.045, uW), up = mix(min(0.0045 * v * v, 0.20), 0.13, uW) * smoothstep(-0.25, 0.35, s) * exp(-sp / mix(7.0, 9.0, uW));
    h += k * up * exp(-pow((z - cr) / wd, 2.0));
    float b = -l.x, bp = max(b, 0.0), L = 1.5 + v * 0.34, hol = (uDp + 0.10) * uW * smoothstep(-0.02, 0.10, b) * exp(-bp / L) * (1.0 - smoothstep(0.26, 0.40 + bp * 0.035, z)); h -= hol * k;
    h += k * 0.10 * uW * exp(-pow((bp - L * 2.1) / (L * 0.8), 2.0)) * exp(-pow(z / (0.5 + bp * 0.03), 2.0));
    float st = max(-2.7 - l.x, 0.0); h += k * (1.0 - uW) * min(0.0035 * v * v, 0.12) * cos(st * 9.81 / max(v * v, 3.0)) * exp(-st / 9.0) * smoothstep(0.0, 0.5, st) * exp(-pow(z / (0.6 + st * 0.12), 2.0)); }
  return h * uOn; }`;
const W_FRAG = SKY_G + WATER_G + `varying vec3 vW; uniform float uCut; uniform float uFoam; uniform vec2 uWind;
float rip(vec2 p, float px){ float h = 0.0; h += (vn(p / 5.4 + uWind * uT * 0.20) + vn(mat2(0.6, -0.8, 0.8, 0.6) * p / 3.6 - uWind * uT * 0.28)) * 0.16 * (1.0 - smoothstep(1.4, 6.0, px)); h += (vn(p / 1.25 + uWind * uT * 0.8) + vn(mat2(0.3, 0.95, -0.95, 0.3) * p / 0.8 - uWind * uT)) * 0.034 * (1.0 - smoothstep(0.3, 1.1, px)); h += (vn(p / 23.0) + vn(p / 14.0 + 3.0)) * 0.30 * (1.0 - smoothstep(6.0, 22.0, px)); return h * uRip; }
void main(){ vec2 w = vW.xz, p = w + uP, l = loc(w); if (uCut > 0.5 && l.y > 1.50) discard; vec3 ve = cameraPosition - vW; float dc = length(ve); vec3 v = ve / dc; float px = dc * 0.0011 / max(abs(v.y), 0.03); px = min(px, dc * 0.012);
  float e = max(0.05, px * 0.6), a = rip(p, px), sm = 1.0 - smoothstep(2.0, 16.0, px); float hx = rip(p + vec2(e, 0.0), px) - a, hz = rip(p + vec2(0.0, e), px) - a; float r2 = dot(l, l);
  float g = 0.06; float h0 = waves(p), wx = (waves(p + vec2(g, 0.0)) - h0) * sm, wz = (waves(p + vec2(0.0, g)) - h0) * sm; if (r2 < 6400.0) { float k0 = hullW(l); wx += hullW(loc(w + vec2(g, 0.0))) - k0; wz += hullW(loc(w + vec2(0.0, g))) - k0; }
  vec3 n = normalize(vec3(-hx / e * 0.6 - wx / g, 1.0, -hz / e * 0.6 - wz / g)); if (v.y < 0.0) n = -n;
  vec3 r = reflect(-v, n); r.y = abs(r.y) + (0.012 + 0.05 * smoothstep(2.0, 30.0, px)) * uRip; r = normalize(r);
  vec3 re = sky(r); float hu = (atan(r.z, r.x) / 6.2831853 + 0.5) * 360.0 - 0.5, hi = floor(hu); vec4 ho = mix(texture2D(uHor, vec2((hi + 0.5) / 360.0, 0.5)), texture2D(uHor, vec2((hi + 1.5) / 360.0, 0.5)), hu - hi); float el = r.y / max(length(r.xz), 1e-4); vec3 mt = mix(vec3(0.050, 0.085, 0.045) * (0.7 + 0.7 * vn(vec2(atan(r.z, r.x) * 40.0, el * 70.0))), HAZE * 0.92, 1.0 - exp(-ho.y * 9000.0 / 15000.0)); re = mix(re, mt, 1.0 - smoothstep(ho.x * 0.96 - 0.002, ho.x * 1.03 + 0.004, el));
  float f = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0); float gu = fb(p / 170.0 + uWind * uT * 0.01);
  vec3 deep = mix(vec3(0.010, 0.050, 0.062), vec3(0.016, 0.075, 0.080), gu) * 1.15; deep += vec3(0.02, 0.10, 0.09) * clamp(h0 * 1.6 + (r2 < 6400.0 ? hullW(l) * 2.2 : 0.0), 0.0, 0.7);
  vec3 c = mix(deep, re, clamp(f * mix(1.0, 0.72 + 0.5 * gu, uRip), 0.0, 1.0)); c += vec3(1.0, 0.86, 0.62) * pow(max(dot(r, uSun), 0.0), 300.0) * 2.2;
  // Schaum: Bugwelle, Rand der Mulde, Kielspur
  if (uFoam > 0.01 && l.x < 5.0 && l.x > -160.0) { float fo = 0.0; float bp = max(-l.x, 0.0); for (int i = 0; i < 2; i++) { float z = abs(l.y - (i == 0 ? -1.12 : 1.12)), s = uXw - l.x, sp = max(s, 0.0), cr = 0.34 + sp * mix(0.34, 0.16, uW), sk = i == 0 ? uSd.x : uSd.y; fo += sk * exp(-pow((z - cr) / (0.12 + sp * 0.06), 2.0)) * smoothstep(-0.1, 0.4, s) * exp(-sp / 7.0) * 1.1; fo += sk * (1.0 - smoothstep(0.30, 0.5 + bp * 0.05, z)) * smoothstep(0.4, 1.0 + uV * 0.25, bp) * exp(-bp / (6.0 + uV * 1.6)) * 0.9; }
    float t = vn(p * 2.7) * 0.40 + vn(p * 6.9 + 3.0) * 0.32 + vn(p * 16.0) * 0.28, k = smoothstep(0.06, -0.10, t - 0.16 - min(fo, 1.1) * 0.52); c = mix(c, mix(vec3(0.42, 0.60, 0.63), vec3(0.86, 0.90, 0.91), smoothstep(0.2, 0.8, k) * (0.72 + 0.4 * vn(p * 9.0))), clamp(k * min(fo * 2.2, 1.0) * uFoam, 0.0, 0.95)); }
  // Schaumkronen bei hohen Wellen
  if (uA > 0.12) { float cw = smoothstep(uA * 1.05, uA * 1.7, h0) * smoothstep(0.50, 0.66, vn(p * 1.7) * 0.40 + vn(p * 5.3) * 0.32 + vn(p * 15.0) * 0.28); c = mix(c, vec3(0.72, 0.80, 0.83), cw * 0.7 * sm); }
  c = mix(c, HAZE * 0.90, 1.0 - exp(-dc / 24000.0)); gl_FragColor = vec4(night(c), 1.0);` + TONE + '}';
const W_VERT = SKY_G + WATER_G + 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float r = length(w.xz); w.y += waves(w.xz + uP) * (1.0 - smoothstep(60.0, 400.0, r)); if (r < 60.0) w.y += hullW(loc(w.xz)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const LAKE = (() => { const n = LOW ? 260 : 380, m = LOW ? 200 : 300, A = 3.2, B = Math.asinh(16000 / A), P = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) P.push(A * Math.sinh((i / n * 2 - 1) * B), 0, A * 0.8 * Math.sinh((j / m * 2 - 1) * Math.asinh(16000 / A / 0.8))); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const k = mesh(g, new T.ShaderMaterial({ uniforms: WU, side: T.DoubleSide, vertexShader: W_VERT, fragmentShader: W_FRAG }), scene); k.frustumCulled = false; k.raycast = () => {}; return k; })();

/* ---------- Schnitt durch das Wasser: Vorderwand rechts vom rechten Schwimmer, dunkler Hintergrund links vom linken ---------- */
const CUT = group(scene); CUT.visible = false;
{
  const vs = 'varying vec2 vL; uniform float uZ; uniform vec2 uDir; varying vec2 vWp; void main(){ vL = position.xy; vec2 w = uDir * position.x + vec2(-uDir.y, uDir.x) * uZ; vWp = w; gl_Position = projectionMatrix * viewMatrix * vec4(w.x, position.y, w.y, 1.0); }', g = new T.PlaneGeometry(60, 16, 1, 1); g.translate(0, -7.2, 0);
  const back = mesh(g, new T.ShaderMaterial({ uniforms: Object.assign({ uZ: { value: -2.6 } }, WU), side: T.DoubleSide, vertexShader: vs, fragmentShader: SKY_G + WATER_G + 'varying vec2 vL; varying vec2 vWp; void main(){ float s = waves(vWp + uP) + hullW(vec2(vL.x, -2.6)); if (vL.y > s) discard; float d = clamp((s - vL.y) / 3.4, 0.0, 1.0); vec3 c = mix(vec3(0.10, 0.36, 0.40), vec3(0.012, 0.075, 0.12), pow(d, 0.7)); c *= 0.92 + 0.16 * vn(vL * vec2(0.8, 2.0) + uP * 0.3); gl_FragColor = vec4(night(c), 1.0);' + TONE + '}' }), CUT); back.frustumCulled = false;
  const front = mesh(g, new T.ShaderMaterial({ uniforms: Object.assign({ uZ: { value: 1.5 } }, WU), side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: SKY_G + WATER_G + 'varying vec2 vL; varying vec2 vWp; void main(){ float s = waves(vWp + uP) + hullW(vec2(vL.x, 1.44)); if (vL.y > s) discard; float d = s - vL.y; float ed = 1.0 - smoothstep(0.012, 0.035, d); vec3 c = mix(vec3(0.05, 0.30, 0.36), vec3(0.86, 0.96, 0.98), ed * 0.8); gl_FragColor = vec4(night(c), mix(0.20 + 0.22 * smoothstep(0.2, 2.6, d), 0.85, ed));' + TONE + '}' }), CUT); front.frustumCulled = false; front.renderOrder = 4;
}
const waveY = (x, z, t) => { let s = 0; for (const w of WAVES) s += w[3] * Math.sin(x * w[0] + z * w[1] - t * w[2]); return s * WU.uA.value; };

/* ---------- Gischt: weiche Tropfen, die der Schattierer selbst fliegen lässt ---------- */
const SPRAY = (() => {
  const n = LOW ? 900 : 2200, P = new Float32Array(n * 3), Q = new Float32Array(n * 4); for (let i = 0; i < n; i++) { P.set([rnd(), rnd(), rnd()], i * 3); Q.set([rnd(), rnd(), i % 2 ? 1 : -1, rnd()], i * 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('q', new T.BufferAttribute(Q, 4)); const U2 = Object.assign({ uS: { value: 0 }, uH: { value: 800 }, uDig: { value: 0 } }, WU);
  const m = new T.ShaderMaterial({ uniforms: U2, transparent: true, depthWrite: false, vertexShader: SKY_G + WATER_G + `attribute vec4 q; uniform float uS; uniform float uH; uniform float uDig; varying float vA; void main(){ float life = 0.35 + 0.65 * q.y, t = fract(uT * 0.9 / life + position.x * 7.0) * life, fr = t / life; float side = position.z > 0.5 ? 1.0 : -1.0, x0 = uXw - 0.1 - position.y * mix(1.3, 0.7, uW) + uDig * 0.6; float v = min(uV, 26.0);
      vec3 o = vec3(x0, 0.02, q.z * 1.12 + side * (0.28 + 0.05 * q.w)), vel = vec3(-v * (0.35 + 0.45 * q.x), (0.6 + 2.6 * q.w * q.w) * (0.4 + 0.075 * v) * (1.0 + uDig), side * (0.9 + 2.4 * q.x) * (0.25 + 0.075 * v)); vec3 l = o + vel * t; l.y -= 4.9 * t * t; if (q.x > 0.86) { l = vec3(-2.2 - v * (0.10 + 0.55 * q.w) * (0.4 + t), 0.10 + 0.7 * uW * q.y * sin(fr * 3.1), q.z * 1.12 + (position.z - 0.5) * (0.6 + t * 2.0)); }
      vec3 w = vec3(l.x * uDir.x - l.z * uDir.y, l.y, l.x * uDir.y + l.z * uDir.x); vec4 mv = viewMatrix * vec4(w, 1.0); gl_Position = projectionMatrix * mv; float sz = mix(0.05, 0.30, fr) * (0.6 + 0.8 * q.w); gl_PointSize = clamp(sz * uH / -mv.z, 1.0, 90.0); vA = (q.z < 0.0 ? uSd.x : uSd.y) * uS * smoothstep(0.0, 0.08, fr) * (1.0 - fr) * step(-0.25, l.y) * (position.y < 0.25 + uS ? 1.0 : 0.0); }`,
    fragmentShader: SKY_G + 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = vA * 0.62 * (1.0 - smoothstep(0.1, 1.0, r)); if (a < 0.004) discard; gl_FragColor = vec4(night(vec3(0.93, 0.96, 0.98)), a);' + TONE + '}' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; p.raycast = () => {}; scene.add(p); return { p, u: U2 };
})();

/* ---------- Bojen und Segelboote als Massstab ---------- */
const FLOATERS = []; let MB;
{
  const by = mStd('#f2c21a', { roughness: 0.45 }), wh = mStd('#f1f3f5', { roughness: 0.4 }), dirv = [Math.cos(START.h), Math.sin(START.h)];
  for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const g = new T.Group(); mesh(new T.CylinderGeometry(0.34, 0.42, 0.7, 18), by, g, [0, 0.12, 0]); mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 8), wh, g, [0, 0.75, 0]); mesh(new T.SphereGeometry(0.13, 12, 8), by, g, [0, 1.15, 0]); const a = -20 + i * 60, b = s * 38; g.position.set(START.x + dirv[0] * a - dirv[1] * b, 0, START.z + dirv[1] * a + dirv[0] * b); WORLD.add(g); FLOATERS.push({ g, k: 1, y: 0 }); }
  const hull = mStd('#f3f1ea', { roughness: 0.35, side: T.DoubleSide }), sail = mStd('#fbfaf5', { roughness: 0.9, side: T.DoubleSide }), teak = mStd('#b98a56', { roughness: 0.7 }), mast = mStd('#c9ccd0', { metalness: 0.6, roughness: 0.35 });
  const boat = motor => { const g = new T.Group(), N = 22, P = [], I = []; for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(-3.9, 4.6, u), b = u > 0.999 ? 0 : 1.35 * Math.pow(Math.sin(Math.PI * clamp(0.22 + 0.78 * u, 0, 1)), 0.7), sh = 0.85 + 0.25 * u * u; for (const [w, y] of [[1, sh], [0.86, 0.25], [0.35, -0.35], [0, -0.5], [-0.35, -0.35], [-0.86, 0.25], [-1, sh]]) P.push(x - (y < 0 ? 0.3 * u : 0), y, b * w); if (i < N) for (let k = 0; k < 6; k++) { const a = i * 7 + k; I.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); } }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); mesh(q, hull, g); mesh(new T.BoxGeometry(5.6, 0.05, 1.5), teak, g, [-0.4, 0.84, 0]); if (motor) { const gl = mStd('#22303c', { roughness: 0.12, metalness: 0.3 }), rd = mStd('#c3202b', { roughness: 0.4 }); mesh(new T.BoxGeometry(2.5, 0.75, 1.75), hull, g, [0.3, 1.2, 0]); mesh(new T.BoxGeometry(2.0, 0.55, 1.6), gl, g, [0.15, 1.8, 0]); mesh(new T.BoxGeometry(2.5, 0.08, 1.8), hull, g, [0.1, 2.12, 0]); mesh(new T.BoxGeometry(6.6, 0.12, 0.05), rd, g, [-0.3, 0.72, 1.18]); mesh(new T.BoxGeometry(6.6, 0.12, 0.05), rd, g, [-0.3, 0.72, -1.18]); mesh(new T.CylinderGeometry(0.02, 0.02, 1.1, 6), mast, g, [-0.7, 2.6, 0]); return g; } mesh(new T.BoxGeometry(2.4, 0.45, 1.2), hull, g, [0.6, 1.05, 0]); mesh(new T.CylinderGeometry(0.06, 0.08, 11, 8), mast, g, [0.7, 6.2, 0]);
    const tri = (a, b, c, bu) => { const K = 10, R1 = [], J = []; for (let i = 0; i <= K; i++) for (let k = 0; k <= K; k++) { const u = i / K, v = k / K * (1 - u), w = 1 - u - v; R1.push(a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v + bu * (27 * u * v * w + 2 * w * v)); if (i < K && k < K) { const e = i * (K + 1) + k; J.push(e, e + 1, e + K + 1, e + 1, e + K + 2, e + K + 1); } } const y = new T.BufferGeometry(); y.setAttribute('position', new T.Float32BufferAttribute(R1, 3)); y.setIndex(J); y.computeVertexNormals(); mesh(y, sail, g); };
    tri([0.62, 1.9, 0], [0.66, 11.5, 0], [-3.3, 1.9, 0.5], 0.35); tri([4.4, 1.2, 0], [0.8, 10.2, 0], [0.4, 1.7, 0.7], 0.35); return g; };
  for (const [a, b, r] of [[170, -120, 0.4], [420, 150, 2.2], [640, -190, 1.2], [900, 130, 0.2], [-60, 160, 2.8]]) { const g = boat(); g.rotation.order = 'YXZ'; g.rotation.y = r; g.position.set(START.x + dirv[0] * a - dirv[1] * b, 0, START.z + dirv[1] * a + dirv[0] * b); WORLD.add(g); FLOATERS.push({ g, k: 0, y: 0 }); }
  MB = boat(true); MB.visible = false; WORLD.add(MB); FLOATERS.push({ g: MB, k: 1, y: 0 });
}

/* ---------- Wolken: echte Volumen über den Bergen ---------- */
const CLOUDS = (() => {
  const U = { uOp: { value: 0.96 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, g = group(WORLD);
  const forms = [0, 1].map(f => { const L = [], s = 300 + 90 * f; for (let k = 0; k < 18; k++) { const u = k / 17, a = rnd() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(rnd()), r = s * (0.44 - 0.2 * u) * (0.8 + 0.4 * rnd()); L.push([Math.cos(a) * d * 1.7, r * 0.35 + s * 0.55 * u * (0.7 + 0.5 * rnd()), Math.sin(a) * d, r * 1.35, r * 0.85, r * 1.1, clamp(0.15 + 0.8 * Math.pow(u, 0.7), 0.05, 1), 0]); } const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: LOW ? 30 : 46, res: 48, colorChunks: true }); if (v) { v.mesh.raycast = () => {}; v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.92, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);'); } return v; });
  if (forms[0]) [[-5200, 2100, -5400, 1.5], [-1400, 2300, -6900, 1.9], [3300, 2150, -6200, 1.6], [6800, 2300, -2800, 1.5], [5200, 2250, 4300, 1.7], [900, 2400, 6300, 1.8], [-6600, 2300, 700, 1.5]].forEach((p, i) => { const m = forms[i % 2].mesh.clone(); m.material.side = T.FrontSide; m.onBeforeRender = () => {}; m.position.set(p[0], p[1], p[2]); m.scale.setScalar(p[3]); m.rotation.y = i * 1.3; m.renderOrder = -5; g.add(m); });
  themeHooks.push(d => { U.uDark.value = d ? 0.85 : 0; }); return g;
})();
themeHooks.push(d => { WU.uDark.value = d ? 0.62 : 0; });

/* ---------- Umgebung für Spiegelungen am Flugzeug: Himmel, Sonne, See ---------- */
function outdoor() { const es = new T.Scene(), s = new T.Mesh(new T.SphereGeometry(40, 32, 20), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })), p = s.geometry.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 40, k = Math.max(0, h); c.set(h < 0 ? [0.06, 0.13, 0.16] : h < 0.14 ? [0.16, 0.22, 0.20] : [lerp(0.62, 0.20, k), lerp(0.74, 0.40, k), lerp(0.88, 0.80, k)], i * 3); } s.geometry.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(s); const su = new T.Mesh(new T.SphereGeometry(3.4, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(26, 23, 18) })); su.position.copy(SUN).multiplyScalar(34); es.add(su); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; pm.dispose(); }
outdoor(); cv.addEventListener('webglcontextrestored', outdoor);

/* ---------- Welt nachführen ---------- */
let WT = 0; const _w = new T.Vector2();
// s: { V, w, d, xw, on, spray, dig }, dt Sekunden
function placeWorld(s, dt) {
  WT += dt; WU.uT.value = WT; const c = Math.cos(POS.h), n = Math.sin(POS.h); WU.uDir.value.set(c, n); WU.uP.value.set(POS.x, POS.z); WORLD.position.set(-POS.x, 0, -POS.z); horizon();
  WU.uV.value = s.V; WU.uW.value = s.w; WU.uDp.value = s.d; WU.uXw.value = s.xw; WU.uOn.value = s.on; WU.uSd.value.set(s.l == null ? 1 : s.l, s.rr == null ? 1 : s.rr); WU.uFoam.value = s.on * sstep(1.2, 5, s.V); SPRAY.u.uS.value = s.on * s.spray; SPRAY.u.uDig.value = s.dig || 0; SPRAY.p.visible = s.on * s.spray > 0.01; SPRAY.u.uH.value = cv.height / (2 * Math.tan(camera.fov * DEG / 2));
  for (const f of FLOATERS) { const p = f.g.position, d = Math.hypot(p.x - POS.x, p.z - POS.z); if (d < 700) { p.y = waveY(p.x, p.z, WT); f.g.rotation.x = 0.03 * Math.sin(WT * 1.3 + p.x) + (f.k ? 0 : 0.16); } }
}
