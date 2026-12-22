// Gelände rund um den Gotthard: innen 32 × 32 km aus 40-m-Höhen in 100 Kacheln mit drei Stufen, aussen bis 70 km grob. Farbe aus den
// Luftbildern (SWISSIMAGE, © swisstopo) in fünf Schärfen. Der Shader färbt auf Wunsch alles über der Flughöhe rot (wie TAWS).
const TEX = {}, loader = new T.TextureLoader();
const texOK = [];
function luft(k, f, need) {
  const t = loader.load(f, x => { dirty = true; terrU[k + 'On'].value = 1; if (need) $('#load').classList.add('done'); texOK.forEach(h => h(k, x.image)); }, undefined, () => { if (need) fail('The aerial image could not be loaded. Please reload the page.'); });
  t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t;
}
const terrU = {
  tW: { value: null }, tL: { value: null }, tN: { value: null }, tA: { value: null }, tR: { value: null }, tROn: { value: 0 }, tWOn: { value: 0 }, tLOn: { value: 0 }, tNOn: { value: 0 }, tAOn: { value: 0 },
  uSun: { value: SUN }, uNight: { value: 0 }, uFog: { value: new T.Color('#c6d6e6') }, uFogD: { value: 0.0095 }, uAlt: { value: 3 }, uTaws: { value: 0 },
};
terrU.tW.value = luft('tW', 'gotthard-weit.webp'); terrU.tL.value = luft('tL', 'gotthard-luftbild.webp', true); terrU.tN.value = luft('tN', 'gotthard-nah.webp'); terrU.tA.value = luft('tA', 'gotthard-ambri.webp'); terrU.tR.value = luft('tR', 'gotthard-piste.webp');
const terrM = new T.ShaderMaterial({
  uniforms: terrU,
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tW, tL, tN, tA, tR; uniform float tWOn, tLOn, tNOn, tAOn, tROn, uNight, uFogD, uAlt, uTaws; uniform vec3 uSun, uFog; varying vec3 vP; varying vec3 vN;
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float box(vec2 u, float e){ vec2 a = smoothstep(vec2(0.0), vec2(e), u) * smoothstep(vec2(0.0), vec2(e), 1.0 - u); return a.x * a.y; }
vec3 smp(sampler2D t, vec2 u){ return texture2D(t, vec2(u.x, 1.0 - u.y)).rgb; }
void main(){
  float d = distance(cameraPosition, vP), alt = vP.y; vec3 n = normalize(vN);
  vec3 c = mix(vec3(0.27, 0.33, 0.21), vec3(0.52, 0.5, 0.47), smoothstep(1.7, 2.5, alt));                                  // bis die Bilder da sind
  vec2 u = (vP.xz + 70.0) / 140.0; c = mix(c, smp(tW, u), tWOn);
  u = (vP.xz + 16.0) / 32.0; if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tL, u), tLOn * box(u, 0.05));
  u = (vP.xz - vec2(-4.0, -10.0)) / vec2(14.0, 18.0); if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tN, u), tNOn * box(u, 0.03));
  u = (vP.xz - vec2(7.4, 4.2)) / vec2(4.0, 3.0); if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tA, u), tAOn * box(u, 0.06));
  u = (vP.xz - vec2(8.9, 5.05)) / vec2(2.0, 0.9); if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tR, u), tROn * box(u, 0.04));
  // Körnung aus der Nähe: das Luftbild hat 0.5 bis 10 m je Punkt
  float k = 1.0 - smoothstep(0.3, 3.0, d); if (k > 0.0) { float r = (vn(vP.xz * 170.0) + vn(vP.xz * 420.0) * 0.8 + vn(vP.xz * 1100.0) * 0.6) / 2.4 - 0.5; c *= 1.0 + r * 0.5 * k; }
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.18); c = pow(max(c, 0.0), vec3(0.86)) * 1.07;               // Schatten aufhellen, Farbe kräftiger
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.72 + 0.42 * s;
  c = mix(c, c * vec3(0.3, 0.38, 0.58), uNight);
  if (uTaws > 0.5) {
    float a = smoothstep(uAlt - 0.004, uAlt + 0.004, alt), b = smoothstep(uAlt - 0.3088, uAlt - 0.3008, alt) * (1.0 - a);
    c = mix(c, vec3(0.86, 0.14, 0.13) * (0.55 + 0.8 * l + 0.25 * s), a * 0.5); c = mix(c, vec3(0.97, 0.7, 0.12) * (0.55 + 0.8 * l + 0.25 * s), b * 0.42);
    float e = fwidth(alt); c = mix(c, vec3(1.0), (1.0 - smoothstep(e * 0.8, e * 2.2, abs(alt - uAlt))) * 0.85);
  }
  float f = 1.0 - exp(-pow(d * uFogD, 1.25) * mix(1.25, 0.75, smoothstep(1.0, 3.5, alt)));
  gl_FragColor = vec4(mix(c, uFog, f), 1.0);
}`, extensions: { derivatives: true },
});
themeHooks.push(d => { terrU.uNight.value = d ? 1 : 0; terrU.uFog.value.set(TH.fog); });
const TERR = group(scene);
(function aussen() {
  const n = HO.n, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), I = [], h = (i, j) => HO.H[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)];
  for (let j = 0, v = 0; j < n; j++) for (let i = 0; i < n; i++, v += 3) { pos[v] = HO.x0 + i * HO.d; pos[v + 1] = h(i, j) - 0.0009 * Math.pow(Math.hypot(pos[v], HO.z0 + j * HO.d) / 12, 2); pos[v + 2] = HO.z0 + j * HO.d; const a = h(i - 1, j) - h(i + 1, j), b = h(i, j - 1) - h(i, j + 1), L = Math.hypot(a, 2 * HO.d, b); nor[v] = a / L; nor[v + 1] = 2 * HO.d / L; nor[v + 2] = b / L; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x = HO.x0 + i * HO.d, z = HO.z0 + j * HO.d; if (x >= -16 && x < 16 && z >= -16 && z < 16) continue; const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(I); const m = mesh(g, terrM, TERR); m.frustumCulled = false;
})();
// Kacheln: 80 × 80 Zellen; Rand 60 m nach unten gezogen, damit zwischen den Stufen keine Lücken bleiben
const CH = [], CN = 80, B0 = COARSE ? 2 : 1, CM = CN / B0;
(function innen() {
  const W = CM + 3, idx = st => { const L = [0]; for (let i = 0; i <= CM; i += st) L.push(i + 1); L.push(CM + 2); const I = []; for (let b = 0; b < L.length - 1; b++) for (let a = 0; a < L.length - 1; a++) { const p = L[b] * W + L[a], q = L[b] * W + L[a + 1], r = L[b + 1] * W + L[a], s = L[b + 1] * W + L[a + 1]; I.push(p, r, q, q, r, s); } return new T.BufferAttribute(new Uint16Array(I), 1); };
  const IX = (B0 === 1 ? [1, 2, 4] : [1, 2, 4]).map(idx), h = (i, j) => HI.H[clamp(j, 0, HI.n - 1) * HI.n + clamp(i, 0, HI.n - 1)];
  for (let cj = 0; cj < 10; cj++) for (let ci = 0; ci < 10; ci++) {
    const pos = new Float32Array(W * W * 3), nor = new Float32Array(W * W * 3); let mn = 9, mx = 0;
    for (let b = 0, v = 0; b < W; b++) for (let a = 0; a < W; a++, v += 3) {
      const sk = a === 0 || b === 0 || a === W - 1 || b === W - 1, i = ci * CN + clamp(a - 1, 0, CM) * B0, j = cj * CN + clamp(b - 1, 0, CM) * B0, y = h(i, j); if (y < mn) mn = y; if (y > mx) mx = y;
      pos[v] = HI.x0 + i * HI.d; pos[v + 1] = y - (sk ? 0.06 : 0); pos[v + 2] = HI.z0 + j * HI.d; const p = h(i - 1, j) - h(i + 1, j), q = h(i, j - 1) - h(i, j + 1), L = Math.hypot(p, 2 * HI.d, q); nor[v] = p / L; nor[v + 1] = 2 * HI.d / L; nor[v + 2] = q / L;
    }
    const P = new T.BufferAttribute(pos, 3), N = new T.BufferAttribute(nor, 3), c = V(HI.x0 + (ci + 0.5) * CN * HI.d, (mn + mx) / 2, HI.z0 + (cj + 0.5) * CN * HI.d);
    const G = IX.map(x => { const g = new T.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', N); g.setIndex(x); g.boundingSphere = new T.Sphere(c, Math.hypot(1.62, 1.62, (mx - mn) / 2 + 0.1)); return g; });
    const m = mesh(G[2], terrM, TERR); CH.push({ m, G, c, l: 2 });
  }
})();
function terrLod() {
  const p = camera.position; for (const k of CH) { const dx = Math.max(0, Math.abs(p.x - k.c.x) - 1.6), dz = Math.max(0, Math.abs(p.z - k.c.z) - 1.6), d = Math.hypot(dx, dz, Math.max(0, p.y - k.c.y)), l = d < 4.5 ? 0 : d < 13 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } }
}
