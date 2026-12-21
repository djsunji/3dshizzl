// Verformen und Einfärben in der Grafikkarte: jeder Werkstoff bekommt eine Funktion flex(p, n, h), die den Weltpunkt p
// verschiebt und die Spannung h liefert (x: Zug + / Druck −, y: Schub, z: Deckkraft der Farbe). 1 = Farbe bei sicherer Last.
const HEAT = { value: 1 };
const HEAT_GLSL = `vec3 heatCol(vec3 h){ float t = clamp(h.x, -1.35, 1.35); vec3 n = vec3(0.50, 0.53, 0.56), c;
  if (t >= 0.0) { c = mix(n, vec3(0.80, 0.34, 0.012), smoothstep(0.0, 0.5, t)); c = mix(c, vec3(0.62, 0.008, 0.008), smoothstep(0.45, 1.0, t)); c = mix(c, vec3(0.30, 0.0, 0.10), smoothstep(1.05, 1.35, t)); }
  else { c = mix(n, vec3(0.035, 0.27, 0.72), smoothstep(0.0, 0.5, -t)); c = mix(c, vec3(0.004, 0.025, 0.42), smoothstep(0.45, 1.0, -t)); c = mix(c, vec3(0.05, 0.0, 0.22), smoothstep(1.05, 1.35, -t)); }
  return mix(c, vec3(0.17, 0.022, 0.50), clamp(h.y, 0.0, 1.0)); }`;
// o: { key, u: Uniforms, vdecl, flex: GLSL-Rumpf, fdecl, frag: GLSL nach der Farbe (darf diffuseColor, vH ändern und discard) }
function patch(mat, o) {
  const old = mat.onBeforeCompile, had = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile');
  mat.onBeforeCompile = (sh, r) => {
    if (had && old) old.call(mat, sh, r);
    Object.assign(sh.uniforms, o.u || {}, { uHeat: HEAT });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vH; varying vec2 vS;\n${o.vdecl || ''}\nvoid flex(inout vec3 p, vec3 n, inout vec3 h){ ${o.flex || ''} }`)
      .replace('#include <project_vertex>', `vec4 wP = vec4(transformed, 1.0); vec3 wN = normal;
#ifdef USE_INSTANCING
wP = instanceMatrix * wP; wN = mat3(instanceMatrix) * wN;
#endif
wP = modelMatrix * wP; wN = normalize(mat3(modelMatrix) * wN + 1e-6);
vH = vec3(0.0); vS = ${o.uv ? 'uv' : 'vec2(0.0)'}; { vec3 q = wP.xyz; flex(q, wN, vH); wP.xyz = q; }
vec4 mvPosition = viewMatrix * wP; gl_Position = projectionMatrix * mvPosition;`);
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vH; varying vec2 vS; uniform float uHeat;\n${HEAT_GLSL}\n${o.fdecl || ''}`);
    const mk = f.includes('#include <color_fragment>') ? '#include <color_fragment>' : null;
    if (mk) f = f.replace(mk, `${mk}\nvec3 hh = vH; float rgh = 0.0;\n${o.frag || ''}\nfloat hk = hh.z * uHeat; diffuseColor.rgb = mix(diffuseColor.rgb, heatCol(hh), hk);`);
    if (mk && f.includes('#include <metalnessmap_fragment>')) f = f.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - 0.95 * hk; roughnessFactor = clamp(mix(roughnessFactor, 0.55, hk) + rgh, 0.05, 1.0);');
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'flex-' + o.key;
  mat.needsUpdate = true;
  return mat;
}
// Ring aus einem Profil [[Radius, x], …] um die x-Achse, Winkel θ ab oben (0) zur +z-Seite
function ringGeo(prof, t0, t1, n) {
  const pos = [], idx = [], P2 = prof.concat([prof[0]]);
  for (let e = 0; e < prof.length; e++) { const a = P2[e], b = P2[e + 1], o = pos.length / 3; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, c = Math.cos(t), s = Math.sin(t); pos.push(a[1], c * a[0], s * a[0], b[1], c * b[0], s * b[0]); if (i < n) { const k = o + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Geometrien verschmelzen (nur Ort, Normale, uv)
function mergeG(L) {
  const P2 = [], N = [], U = [], I = []; let o = 0;
  for (const g of L) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P2.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) I.push(ix.getX(i) + o); else for (let i = 0; i < p.count; i++) I.push(i + o); o += p.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const boxG = (w, h, d, x, y, z, sx, sy, sz) => { const g = new T.BoxGeometry(w, h, d, sx || 1, sy || 1, sz || 1); g.translate(x || 0, y || 0, z || 0); return g; };
// Niete, Rauschen und Rissfeld (gemeinsam für Rumpfhaut, Klappe, Musterplatte)
const CRACK_GLSL = `
uniform float uA, uHoop, uMsd, uCx, uCs, uOpen, uMx0, uMx1;
float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float wob(float x){ return ((vns(vec2(x * 46.0, 3.0)) - 0.5) * 0.013 + (vns(vec2(x * 170.0, 9.0)) - 0.5) * 0.005) * smoothstep(0.004, 0.03, abs(x)); }
// Niet: x = Ring (dunkel), y = Kopf; verschwindet in der Ferne
vec2 rivet(vec2 p, float pitch, float r){ float fw = fwidth(p.x) + fwidth(p.y), k = 1.0 - smoothstep(r * 0.35, r * 1.1, fw); if (k <= 0.0) return vec2(0.0); float d = length(vec2((fract(p.x / pitch) - 0.5) * pitch, p.y)); return vec2(smoothstep(r + fw + 0.0004, r, d) * smoothstep(r - 0.0012 - fw, r - 0.0002, d), smoothstep(r + fw * 0.5, r - fw * 0.5, d)) * k; }
// Rissfeld: x = Spannungsfaktor (1 weit weg, 0 an den Rissufern, gross an den Spitzen), y = Abstand zum offenen Spalt (negativ = offen)
vec2 crack(vec2 q){
  float a = uA; if (a <= 0.0) return vec2(1.0, 1.0);
  vec2 z = vec2(q.x - uCx, q.y - uCs);
  if (uMsd > 0.5) { if (q.x < uMx0 || q.x > uMx1) return vec2(1.0, 1.0); z.x = (fract(q.x / 0.025) - 0.5) * 0.025; } else z.y -= wob(z.x);
  float y = abs(z.y), r = length(z), r1 = length(vec2(z.x - a, y)), r2 = length(vec2(z.x + a, y));
  float th = atan(y, z.x), t1 = atan(y, z.x - a), t2 = atan(y, z.x + a);
  float f = clamp(r / sqrt(max(r1 * r2, 1e-9)) * cos(th - 0.5 * (t1 + t2)), 0.0, 3.0);
  float w = abs(z.x) < a ? (0.0005 + 0.045 * a * uOpen) * sqrt(max(0.0, 1.0 - z.x * z.x / (a * a))) : -abs(abs(z.x) - a);
  return vec2(f, y - w);
}`;
const crackU = () => ({ uA: { value: 0 }, uHoop: { value: 0 }, uMsd: { value: 0 }, uCx: { value: 0 }, uCs: { value: 0 }, uOpen: { value: 1 }, uMx0: { value: 0 }, uMx1: { value: 0 } });
