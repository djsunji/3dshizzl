// Gelände: ein Netz aus Ringen um Ladeplatz und Baustelle (nah fein, fern grob), Höhe aus hAt() in 05-rechnen.js.
// Die Farbe entsteht im Shader: Wiese mit Mähstreifen, Kiesplatz, Strasse, Bach mit Kiesufer, Waldboden, Fels und Schnee.
const BODU = { uPx: { value: 0.001 }, uHut: { value: new T.Vector2(HUT.x, 0) }, uTr: { value: new T.Vector2(SITE.train.x, SITE.train.z) } };
const BODEN_GLSL = `uniform float uPx; uniform vec2 uHut; uniform vec2 uTr; varying vec3 vWp;
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 5.3) + 0.15 * vn(p * 4.3 - 2.7); }
vec3 lin3(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float fein(float px, float w){ return 1.0 - smoothstep(w * 0.25, w * 0.9, px); }
float river(float z){ return -355.0 + 46.0 * sin(z * 0.0042) + 22.0 * sin(z * 0.0113 + 1.0); }
float road(float z){ return 34.0 + 16.0 * sin(z * 0.006); }
vec3 kies(vec2 p, float px){ float k = h21(floor(p * 11.0)); return mix(vec3(0.62, 0.60, 0.56), mix(vec3(0.50, 0.485, 0.46), vec3(0.73, 0.71, 0.67), k), fein(px, 0.1)) * (0.88 + 0.22 * vn(p * 0.7)); }
vec3 grund(vec2 p, float h, vec3 n, float px){
  float a = fb(p * 0.018), b = vn(p * 0.35), st = 1.0 - n.y;
  vec3 c = mix(vec3(0.36, 0.47, 0.20), vec3(0.47, 0.54, 0.26), smoothstep(0.3, 0.7, a)); c *= 0.9 + 0.2 * b;
  // Parzellen am Talboden mit Mähstreifen
  vec2 q = vec2(p.x * 0.985 + p.y * 0.17, p.y * 0.985 - p.x * 0.17), f = floor(q / vec2(78.0, 150.0)); float id = h21(f + 3.0), tal = (1.0 - smoothstep(6.0, 22.0, abs(h))) * step(abs(p.y), 4200.0);
  vec3 feld = id < 0.34 ? vec3(0.42, 0.53, 0.23) : id < 0.62 ? vec3(0.53, 0.58, 0.29) : id < 0.84 ? vec3(0.37, 0.49, 0.21) : vec3(0.62, 0.59, 0.36);
  float strip = 0.5 + 0.5 * sin(q.x * 1.55); feld *= 0.96 + 0.08 * mix(0.5, smoothstep(0.3, 0.7, strip), fein(px, 1.7)); feld *= 0.93 + 0.14 * vn(p * 0.21); c = mix(c, feld, tal * 0.85);
  c *= 0.93 + 0.14 * vn(p * 5.0) * fein(px, 0.35) + 0.05 * vn(p * 23.0) * fein(px, 0.09);
  // Waldboden am Hang, höher oben Matten, Fels und Schnee
  float hoch = smoothstep(480.0, 760.0, h + 120.0 * (vn(p * 0.004) - 0.5)); c = mix(c, vec3(0.50, 0.50, 0.33), hoch * 0.8);
  float fe = smoothstep(0.24, 0.42, st + 0.12 * (vn(p * 0.02) - 0.5)) * smoothstep(90.0, 260.0, h); vec3 fels = vec3(0.52, 0.50, 0.475) * (0.74 + 0.36 * vn(p * 0.045) + 0.18 * vn(p * 0.19)); c = mix(c, fels, max(fe, smoothstep(860.0, 1080.0, h) * 0.8));
  float sn = smoothstep(980.0, 1160.0, h + 190.0 * (vn(p * 0.006) - 0.5) - 420.0 * st); c = mix(c, vec3(0.93, 0.95, 0.98), sn);
  // Bach: Kiesufer und nasses Bett
  float r = abs(p.x - river(p.y)); if (abs(p.y) < 5200.0) { c = mix(c, kies(p, px), 1.0 - smoothstep(13.0, 20.0, r + 5.0 * vn(p * 0.09))); float wa = 1.0 - smoothstep(8.5, 10.0, r + 2.0 * vn(p * 0.13)); c = mix(c, mix(vec3(0.36, 0.55, 0.58), vec3(0.52, 0.68, 0.70), fb(p * vec2(0.5, 0.16))), wa); c = mix(c, vec3(0.90, 0.95, 0.96), wa * smoothstep(0.62, 0.8, fb(p * vec2(0.9, 0.3) + 7.0)) * 0.7); }
  // Talstrasse mit Mittellinie und Zufahrt zum Ladeplatz
  float w = abs(p.x - road(p.y) - 42.0); if (abs(p.y) < 4200.0) { c = mix(c, vec3(0.60, 0.585, 0.54), 1.0 - smoothstep(3.4, 4.2, w)); c = mix(c, vec3(0.335, 0.34, 0.35) * (0.95 + 0.1 * vn(p * 3.0)), 1.0 - smoothstep(2.9, 3.05 + px, w)); c = mix(c, vec3(0.88), (1.0 - smoothstep(0.05, 0.09 + px * 0.5, w)) * step(0.5, fract(p.y / 9.0)) * fein(px, 0.6)); }
  float zu = abs(p.y - 21.0 - 0.1 * p.x); c = mix(c, kies(p, px) * 0.95, (1.0 - smoothstep(2.0, 2.7, zu)) * step(-6.0, p.x) * (1.0 - step(82.0, p.x)));
  // Ladeplatz: gewalzter Kies. Baustelle auf der Terrasse: Erde und Kies. Übungsplatz: gemähter Kreis
  float R = length(p * vec2(1.0, 1.08)); c = mix(c, kies(p, px), 1.0 - smoothstep(25.0, 28.0, R + 3.0 * vn(p * 0.24)));
  float H = length((p - uHut) * vec2(0.86, 1.0) - vec2(6.0, 0.0)); vec3 erde = mix(vec3(0.50, 0.41, 0.30), vec3(0.60, 0.51, 0.39), fb(p * 0.8)) * (0.9 + 0.15 * vn(p * 4.0)); c = mix(c, mix(erde, kies(p, px), smoothstep(0.45, 0.65, fb(p * 0.21 + 4.0))), 1.0 - smoothstep(26.0, 32.0, H + 6.0 * vn(p * 0.13)));
  return c; }`;
const BODEN = (() => {
  const cx = 200, nr = COARSE ? 128 : 176, ns = COARSE ? 168 : 256, R = [0], fein = COARSE ? 88 : 128, r0 = 660; for (let i = 1; i <= nr; i++) R.push(i <= fein ? r0 * i / fein : r0 * Math.pow(26000 / r0, (i - fein) / (nr - fein)));
  const pos = new Float32Array((nr + 1) * ns * 3), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = (j + (i % 2) * 0.5) / ns * TAU, o = (i * ns + j) * 3, x = cx + Math.cos(a) * R[i], z = Math.sin(a) * R[i]; pos[o] = x; pos[o + 1] = hAt(x, z); pos[o + 2] = z; if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns, d = b + ns, e = c + ns; if (i % 2) ix.push(b, c, e, b, e, d); else ix.push(b, c, d, c, e, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.MeshLambertMaterial({ toneMapped: false });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, BODU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position; vNo = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo;\n' + BODEN_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
 float bd = length(cameraPosition - vWp), bpx = clamp(bd * uPx * 1.3 / max(0.12, abs(cameraPosition.y - vWp.y) / bd), 0.004, bd * uPx * 6.0); diffuseColor.rgb = lin3(clamp(grund(vWp.xz, vWp.y, normalize(vNo), bpx), 0.0, 1.0)) * 0.62;`); };
  const b = new T.Mesh(g, m); b.receiveShadow = true; b.raycast = () => {}; scene.add(b); return b;
})();
