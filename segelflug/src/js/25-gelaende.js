// Gelände des Jura: innen 48 × 48 km aus 75-m-Höhen in Kacheln mit drei Stufen, aussen bis 110 km grob (mit den Alpen). Farbe aus
// Luftbildern (SWISSIMAGE © swisstopo, Frankreich BD ORTHO © IGN). Der Shader malt auf Wunsch die Gleitreichweite.
const TEX = [['tW', 'weit', -110, -110, 220], ['tL', 'mitte', -24, -24, 48], ['tA', 'chasseron', -2.8, -14, 10], ['tB', 'vaulion', -17.3, 4.6, 10], ['tC', 'montricher', -12.5, 15.1, 8]], loader = new T.TextureLoader();
const terrU = { uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uFogD: { value: 0.0058 }, uT: { value: 0 }, uSky: { value: new T.Color('#9cc0e6') }, uReach: { value: 0 }, uAc: { value: V(0, 0, 0) }, uGl: { value: new T.Vector4(0.036, 0.004, 0, 0) } };
for (const [k, f] of TEX) {
  const need = k === 'tL', on = terrU[k + 'On'] = { value: 0 }, t = loader.load('jura-' + f + '.webp', () => { dirty = true; on.value = 1; if (need) $('#load').classList.add('done'); }, undefined, () => { if (need) fail('The aerial image could not be loaded. Please reload the page.'); });
  t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; terrU[k] = { value: t };
}
const terrM = new T.ShaderMaterial({
  uniforms: terrU, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D ${TEX.map(t => t[0]).join(', ')}; uniform float ${TEX.map(t => t[0] + 'On').join(', ')}, uFogD, uT, uReach; uniform vec3 uSun, uFog, uSky, uAc; uniform vec4 uGl; varying vec3 vP; varying vec3 vN;
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
// Höhe über Grund bei der Ankunft (km), mit Wind
float arrive(vec3 P){ vec2 q = P.xz - uAc.xz; float L = length(q) + 1e-5; vec2 u = q / L; float al = dot(uGl.zw, u), cr = uGl.z * -u.y + uGl.w * u.x, gs = al + sqrt(max(uGl.x * uGl.x - cr * cr, 0.0)); return uAc.y - L / max(gs, 0.002) * uGl.y - P.y; }
vec3 reachCol(vec3 c, vec3 P){ if (uReach < 0.01) return c; float h = arrive(P), l = dot(c, vec3(0.3, 0.55, 0.15)), e = fwidth(h) * 1.6;
  vec3 g = mix(c, vec3(0.16, 0.80, 0.42) * (0.45 + 1.1 * l), 0.42), a = mix(c, vec3(1.0, 0.72, 0.13) * (0.5 + 1.1 * l), 0.46), o = mix(c, vec3(l), 0.55) * 0.62;
  vec3 r = mix(o, a, smoothstep(-e * 0.5, e * 0.5, h)); r = mix(r, g, smoothstep(-e * 0.5, e * 0.5, h - 0.3048)); return mix(c, r, uReach); }
float box(vec2 u, float e){ vec2 a = smoothstep(vec2(0.0), vec2(e), u) * smoothstep(vec2(0.0), vec2(e), 1.0 - u); return a.x * a.y; }
vec3 smp(sampler2D t, vec2 u){ return texture2D(t, vec2(u.x, 1.0 - u.y)).rgb; }
void main(){
  float d = distance(cameraPosition, vP); vec3 n = normalize(vN), c = mix(vec3(0.30, 0.38, 0.22), vec3(0.42, 0.46, 0.34), smoothstep(0.45, 1.3, vP.y)); vec2 u;
${TEX.map(([k, , x, z, w], i) => `  u = (vP.xz - vec2(${x.toFixed(2)}, ${z.toFixed(2)})) / ${w.toFixed(1)}; ${i ? 'if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) ' : ''}c = mix(c, smp(${k}, u), ${k}On${i ? ` * box(u, ${i === 1 ? '0.03' : '0.06'})` : ''});`).join('\n')}
  float k = 1.0 - smoothstep(0.4, 5.0, d); if (k > 0.0) { float r = (vn(vP.xz * 95.0) + vn(vP.xz * 240.0) * 0.8 + vn(vP.xz * 700.0) * 0.7) / 2.5 - 0.5; c *= 1.0 + r * 0.38 * k; }   // Körnung aus der Nähe
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.08); c = pow(max(c, 0.0), vec3(0.80)) * vec3(1.10, 1.08, 1.0);
  c *= 0.62 + 0.56 * clamp(dot(n, uSun), 0.0, 1.0);
  if (vP.y < 0.4304 && vP.x > 8.0 && vP.z < 0.0 && vP.x < 60.0) { vec3 E = normalize(cameraPosition - vP); vec2 p = vP.xz * 60.0; vec3 N = normalize(vec3((vn(p + uT * 0.3) - 0.5) * 0.06, 1.0, (vn(p.yx + 7.0 - uT * 0.25) - 0.5) * 0.06)), R = reflect(-E, N); float fr = 0.04 + 0.9 * pow(1.0 - max(dot(E, N), 0.0), 5.0); c = mix(c, mix(uFog, uSky, clamp(R.y * 1.6, 0.0, 1.0)), clamp(fr, 0.0, 0.8)) + vec3(1.0, 0.94, 0.8) * pow(max(dot(R, uSun), 0.0), 220.0) * 0.6; }
  c = reachCol(c, vP); gl_FragColor = vec4(mix(c, uFog, 1.0 - exp(-pow(d * uFogD, 1.3))), 1.0);
}` });
themeHooks.push(() => { terrU.uFog.value.set(TH.fog); });
const TERR = group(scene);
(function aussen() {
  const n = HO.n, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), I = [], h = (i, j) => HO.H[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)];
  for (let j = 0, v = 0; j < n; j++) for (let i = 0; i < n; i++, v += 3) { const x = HO.x0 + i * HO.d, z = HO.z0 + j * HO.d, m = Math.max(Math.abs(x), Math.abs(z)); pos[v] = x; pos[v + 1] = h(i, j) - Math.pow(Math.max(0, Math.hypot(x, z) - 30), 2) / 12742 - (m < 23.9 ? 0.05 : 0); pos[v + 2] = z; const a = h(i - 1, j) - h(i + 1, j), b = h(i, j - 1) - h(i, j + 1), L = Math.hypot(a, 2 * HO.d, b); nor[v] = a / L; nor[v + 1] = 2 * HO.d / L; nor[v + 2] = b / L; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x = HO.x0 + i * HO.d, z = HO.z0 + j * HO.d; if (x >= -23.99 && x + HO.d <= 23.99 && z >= -23.99 && z + HO.d <= 23.99) continue; const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(I); mesh(g, terrM, TERR).frustumCulled = false;
})();
// Kacheln: 80 × 80 Zellen (6 km); der Rand ist nach unten gezogen, damit zwischen den Stufen keine Lücken bleiben
const CH = [], CN = 80;
(function innen() {
  const W = CN + 3, idx = st => { const L = [0]; for (let i = 0; i <= CN; i += st) L.push(i + 1); L.push(CN + 2); const I = []; for (let b = 0; b < L.length - 1; b++) for (let a = 0; a < L.length - 1; a++) { const p = L[b] * W + L[a], q = L[b] * W + L[a + 1], r = L[b + 1] * W + L[a], s = L[b + 1] * W + L[a + 1]; I.push(p, r, q, q, r, s); } return new T.BufferAttribute(new Uint16Array(I), 1); };
  const IX = [1, 2, 4].map(idx), h = (i, j) => HI.H[clamp(j, 0, HI.n - 1) * HI.n + clamp(i, 0, HI.n - 1)], KM = CN * HI.d;
  for (let cj = 0; cj < 8; cj++) for (let ci = 0; ci < 8; ci++) {
    const pos = new Float32Array(W * W * 3), nor = new Float32Array(W * W * 3); let mn = 9, mx = 0;
    for (let b = 0, v = 0; b < W; b++) for (let a = 0; a < W; a++, v += 3) {
      const sk = a === 0 || b === 0 || a === W - 1 || b === W - 1, i = ci * CN + clamp(a - 1, 0, CN), j = cj * CN + clamp(b - 1, 0, CN), y = h(i, j); if (y < mn) mn = y; if (y > mx) mx = y;
      pos[v] = HI.x0 + i * HI.d; pos[v + 1] = y - (sk ? 0.09 : 0); pos[v + 2] = HI.z0 + j * HI.d; const p = h(i - 1, j) - h(i + 1, j), q = h(i, j - 1) - h(i, j + 1), L = Math.hypot(p, 2 * HI.d, q); nor[v] = p / L; nor[v + 1] = 2 * HI.d / L; nor[v + 2] = q / L;
    }
    const P = new T.BufferAttribute(pos, 3), N = new T.BufferAttribute(nor, 3), c = V(HI.x0 + (ci + 0.5) * KM, (mn + mx) / 2, HI.z0 + (cj + 0.5) * KM);
    const G = IX.map(x => { const g = new T.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', N); g.setIndex(x); g.boundingSphere = new T.Sphere(c, Math.hypot(KM * 0.51, KM * 0.51, (mx - mn) / 2 + 0.1)); return g; });
    CH.push({ m: mesh(G[2], terrM, TERR), G, c, l: 2, r: KM / 2 });
  }
})();
function terrLod() {
  const p = camera.position; for (const k of CH) { const dx = Math.max(0, Math.abs(p.x - k.c.x) - k.r), dz = Math.max(0, Math.abs(p.z - k.c.z) - k.r), d = Math.hypot(dx, dz), l = d < (COARSE ? 5 : 9) ? 0 : d < 22 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } }
}
