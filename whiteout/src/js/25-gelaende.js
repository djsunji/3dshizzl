// Gelände: ein Netz aus Ringen um den Landeplatz (nah fein, fern grob), je eines für das Schneefeld und die Wüste. Die Farbe entsteht im Shader.
// uLay: loser Belag (1 = unberührt, 0 = weggeblasen), uCl: Wolke (Schatten am Boden), uFlat: flaches Licht (kein Schatten, alles gleich hell).
function hAt(site, x, z) {
  const r = Math.hypot(x, z), n = vnoise(x * 0.0021 + 11, z * 0.0021 + 4), k = 1 - Math.abs(2 * vnoise(x * 0.00036 + 31, z * 0.00036 + 7) - 1), k2 = 1 - Math.abs(2 * vnoise(x * 0.0009 + 5, z * 0.0009 + 17) - 1), k3 = 1 - Math.abs(2 * vnoise(x * 0.0026 + 8, z * 0.0026 + 2) - 1), k4 = vnoise(x * 0.011, z * 0.011);
  if (site === 'snow') { const q = slopeH(x, z), b = sstep(700, 3400, r), a = sstep(110, 500, r) * (14 * (n - 0.45) + 2.2 * (k4 - 0.5)) * (1 - 0.8 * sstep(40, 200, x) * (1 - sstep(150, 420, Math.abs(z)))); return Math.min(q, 60 + 0.3 * q) + a + b * (90 + 1150 * k * k + 420 * k2 * k2 * k + 130 * k3 * k + 16 * k4); }
  const b = sstep(1500, 5200, r); return sstep(120, 700, r) * (9 * (n - 0.45) + 1.2 * (k4 - 0.5)) + b * (40 + 620 * k * k * k + 300 * k2 * k2 * k + 90 * k3 * k + 10 * k4);
}
const groundAt = (x, z) => Math.hypot(x, z) < 110 ? 0 : hAt(SITEOF(S.surf), x, z);
const LAYT = (() => { const t = new T.DataTexture(new Uint8Array(NX * NZ).fill(255), NX, NZ, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const BODU = { uPx: { value: 0.001 }, uFlat: { value: 0 }, uFlatC: { value: new T.Color('#e4e9ef') }, uNacht: { value: 0 }, uLay: { value: LAYT }, uG0: { value: new T.Vector3() }, uGX: { value: new T.Vector3(1, 1, 1) }, uCl: { value: null }, uClOn: { value: 0 }, uSunW: { value: SUN }, uLamp: { value: new T.Vector4(0, 0, 0, 0) }, uLampD: { value: new T.Vector3(0, -1, 0) }, uTyp: { value: 0 } };
const BODEN_GLSL = `precision highp sampler3D;
uniform float uPx; uniform float uFlat; uniform vec3 uFlatC; uniform float uNacht; uniform sampler2D uLay; uniform vec3 uG0; uniform vec3 uGX; uniform sampler3D uCl; uniform float uClOn; uniform vec3 uSunW; uniform vec4 uLamp; uniform vec3 uLampD; uniform float uTyp; varying vec3 vWp;
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 5.3) + 0.15 * vn(p * 4.3 - 2.7); }
vec3 lin3(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float fein(float px, float w){ return 1.0 - smoothstep(w * 0.25, w * 0.9, px); }
// Kleinformen der Oberfläche (m): Windrippen im Schnee und im Sand, je nach Entfernung ausgeblendet
float relS(vec2 p, float px){ vec2 q = vec2(p.x * 0.72 + p.y * 0.69, p.y * 0.72 - p.x * 0.69); return 0.55 * (fb(p * 0.045) - 0.5) + 0.11 * (vn(q * vec2(0.35, 1.5)) - 0.5) * fein(px, 1.2) + 0.035 * (vn(q * vec2(1.3, 5.0) + 9.0) - 0.5) * fein(px, 0.35) + 0.008 * vn(p * 17.0) * fein(px, 0.08); }
float relD(vec2 p, float px){ vec2 q = vec2(p.x * 0.8 + p.y * 0.6, p.y * 0.8 - p.x * 0.6); float w = q.y * 14.0 + 3.0 * vn(q * 0.5); return 0.4 * (fb(p * 0.05) - 0.5) + 0.018 * sin(w) * fein(px, 0.3) * smoothstep(0.35, 0.65, vn(p * 0.11 + 3.0)) + 0.03 * (vn(p * 2.3) - 0.5) * fein(px, 0.4) + 0.012 * vn(p * 13.0) * fein(px, 0.09); }
vec3 schnee(vec2 p, float h, vec3 n, float px, float lay, out float rau){
  vec3 c = vec3(0.945, 0.96, 0.985); rau = lay;
  c *= 0.97 + 0.05 * vn(p * 0.35);
  float fr = smoothstep(0.25, 0.85, 1.0 - lay); vec3 alt = mix(vec3(0.70, 0.765, 0.84), vec3(0.80, 0.85, 0.90), vn(p * 0.8)) * (0.94 + 0.1 * vn(p * vec2(1.2, 5.0))); float gr = smoothstep(0.66, 0.78, vn(p * 0.42 + 7.0) * 0.7 + vn(p * 2.6) * 0.3) * smoothstep(0.6, 1.0, fr); alt = mix(alt, vec3(0.46, 0.43, 0.32) * (0.7 + 0.5 * vn(p * 9.0)), gr * 0.8); c = mix(c, alt, fr);
  float st = 1.0 - n.y; c = mix(c, vec3(0.40, 0.395, 0.40) * (0.75 + 0.45 * vn(p * 0.05) + 0.2 * vn(p * 0.21)), smoothstep(0.30, 0.44, st + 0.10 * (vn(p * 0.012) - 0.5) + 0.05 * (vn(p * 0.06) - 0.5)) * smoothstep(60.0, 160.0, h));
  return c; }
vec3 wueste(vec2 p, float h, vec3 n, float px, float lay, out float rau){
  float a = fb(p * 0.021 + 3.0), b = fb(p * 0.17); rau = 1.0; vec3 c = mix(vec3(0.80, 0.68, 0.50), vec3(0.71, 0.57, 0.40), smoothstep(0.35, 0.7, a)); c = mix(c, vec3(0.63, 0.53, 0.41), smoothstep(0.52, 0.72, b) * 0.55);
  float kies = smoothstep(0.5, 0.62, fb(p * 0.034 + 20.0)); float ko = step(0.8, h21(floor(p * 9.0))) * fein(px, 0.12); c = mix(c, mix(vec3(0.58, 0.51, 0.42), vec3(0.42, 0.36, 0.30), ko), kies * 0.55);
  if (uTyp > 1.5) { float r = length(p - vec2(2.0, 0.0)), w = 1.0 - smoothstep(26.0, 33.0, r + 5.0 * vn(p * 0.2)); c = mix(c, mix(vec3(0.40, 0.35, 0.29), vec3(0.56, 0.52, 0.46), step(0.45, h21(floor(p * 7.0))) * fein(px, 0.16) + 0.5 * (1.0 - fein(px, 0.16))), w); }
  else if (uTyp > 0.5) c = mix(c, vec3(0.87, 0.74, 0.52), 0.5);
  c *= 1.0 - 0.09 * smoothstep(0.1, 0.8, 1.0 - lay);
  // Fahrspur zum Gehöft
  float sp = abs(p.y + 34.0 + 12.0 * sin(p.x * 0.013) - 0.05 * p.x), ra = (1.0 - smoothstep(0.16, 0.34, abs(sp - 0.85))) * step(length(p), 900.0); c *= 1.0 - 0.2 * ra * fein(px, 1.4);
  float st = 1.0 - n.y; vec3 fels = mix(vec3(0.56, 0.42, 0.31), vec3(0.42, 0.32, 0.25), vn(vec2(h * 0.09, 0.3 * vn(p * 0.01)))) * (0.82 + 0.3 * vn(p * 0.03)); c = mix(c, fels, smoothstep(0.03, 0.2, st) * smoothstep(20.0, 90.0, h)); return c; }`;
const BODEN = {};
function makeBoden(site) {
  const nr = COARSE ? 110 : 150, ns = COARSE ? 144 : 216, R = [0]; for (let i = 1; i <= nr; i++) R.push(26 * i / 3 * Math.pow(1.0545 + (COARSE ? 0.0155 : 0), i)); const k = 26000 / R[nr]; for (let i = 1; i <= nr; i++) R[i] *= Math.pow(k, i / nr);
  const pos = new Float32Array((nr + 1) * ns * 3), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, o = (i * ns + j) * 3, x = Math.cos(a) * R[i], z = Math.sin(a) * R[i]; pos[o] = x; pos[o + 1] = hAt(site, x, z); pos[o + 2] = z; if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns, d = b + ns, e = c + ns; if (i % 2) ix.push(b, c, e, b, e, d); else ix.push(b, c, d, c, e, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const sn = site === 'snow', m = new T.MeshLambertMaterial({ toneMapped: false });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, BODU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position; vNo = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo;\n' + BODEN_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
 vec2 bp = vWp.xz; float bd = length(cameraPosition - vWp), bpx = clamp(bd * uPx * 1.3 / max(0.10, abs(cameraPosition.y - vWp.y) / bd), 0.004, bd * uPx * 7.0); vec3 bn = normalize(vNo); vec2 luv = (bp - uG0.xz) / uGX.xz; float lay = all(greaterThan(luv, vec2(0.0))) && all(lessThan(luv, vec2(1.0))) ? texture2D(uLay, luv).r : 1.0; float rau;
 float e = max(0.02, bpx * 0.8), r0 = ${sn ? 'relS' : 'relD'}(bp, bpx), rx = ${sn ? 'relS' : 'relD'}(bp + vec2(e, 0.0), bpx), rz = ${sn ? 'relS' : 'relD'}(bp + vec2(0.0, e), bpx); vec3 bnn = normalize(bn - vec3(rx - r0, 0.0, rz - r0) / e * ${sn ? '1.0' : '0.9'});
 vec3 bc = ${sn ? 'schnee' : 'wueste'}(bp, vWp.y, bn, bpx, lay, rau); float gl = max(0.0, dot(bnn, uSunW)), g0 = max(0.05, dot(bn, uSunW));
 float sh0 = 1.0; if (uClOn > 0.5) { vec3 q = (vec3(bp.x, 1.2, bp.y) - uG0) / uGX; if (all(greaterThan(q.xz, vec2(0.0))) && all(lessThan(q.xz, vec2(1.0)))) sh0 = mix(1.0, texture(uCl, q).g, 0.55); }
 ${sn ? 'float gi = step(0.985, h21(floor(bp * 28.0) + floor(cameraPosition.xz * 1.5))) * fein(bpx, 0.05) * (1.0 - uFlat) * (1.0 - uNacht);' : 'float gi = 0.0;'}
 diffuseColor.rgb = lin3(clamp(bc, 0.0, 1.0)) * ${sn ? '0.51' : '0.70'} * mix(clamp(gl / g0, 0.25, 1.7) * sh0, 1.0, uFlat) + gi * 0.35;`).replace('#include <output_fragment>', `
 { vec3 fc = lin3(uFlatC) * (${sn ? '1.0' : '0.8'}); float fr = smoothstep(0.30, 0.44, 1.0 - normalize(vNo).y) * smoothstep(60.0, 160.0, vWp.y); outgoingLight = mix(outgoingLight, fc * (1.0 - 0.35 * fr), uFlat); }
 if (uLamp.w > 0.0) { vec3 ld = vWp - uLamp.xyz; float d2 = dot(ld, ld), c = dot(ld / sqrt(d2), uLampD); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.95, 0.85) * uLamp.w * smoothstep(0.80, 0.97, c) * max(0.15, -ld.y / sqrt(d2)) * 900.0 / (60.0 + d2); }
#include <output_fragment>`); };
  m.customProgramCacheKey = () => 'boden' + site; const b = new T.Mesh(g, m); b.receiveShadow = true; b.raycast = () => {}; b.layers.enable(2); scene.add(b); return b;
}
themeHooks.push(d => { BODU.uNacht.value = d ? 1 : 0; });
