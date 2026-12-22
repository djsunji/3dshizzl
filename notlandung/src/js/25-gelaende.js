// Gelände der Orbe-Ebene: innen 18 × 18 km aus 30-m-Höhen in 100 Kacheln mit drei Stufen, aussen bis 40 km grob. Farbe aus den
// Luftbildern (SWISSIMAGE, © swisstopo) in fünf Schärfen. Der Shader malt auf Wunsch die Gleitreichweite mit Wind und Gelände.
const TEX = {}, loader = new T.TextureLoader();
const texOK = [];
function luft(k, f, need) {
  const t = loader.load(f, x => { dirty = true; terrU[k + 'On'].value = 1; if (need) $('#load').classList.add('done'); texOK.forEach(h => h(k, x.image)); }, undefined, () => { if (need) fail('The aerial image could not be loaded. Please reload the page.'); });
  t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t;
}
const terrU = {
  tW: { value: null }, tL: { value: null }, tN: { value: null }, tA: { value: null }, tR: { value: null }, tM: { value: null }, tMOn: { value: 0 }, tROn: { value: 0 }, tWOn: { value: 0 }, tLOn: { value: 0 }, tNOn: { value: 0 }, tAOn: { value: 0 },
  uSun: { value: SUN }, uNight: { value: 0 }, uFog: { value: new T.Color('#c6d6e6') }, uFogD: { value: 0.0125 }, uT: { value: 0 }, uSky: { value: new T.Color('#9cc0e6') },
  uReach: { value: 0 }, uAc: { value: V(0, 0, 0) }, uGl: { value: new T.Vector4(0.036, 0.004, 0, 0) },      // TAS km/s, Sinken km/s, Wind km/s
};
terrU.tW.value = luft('tW', 'orbe-weit.webp'); terrU.tL.value = luft('tL', 'orbe-luftbild.webp', true); terrU.tN.value = luft('tN', 'orbe-plan.webp'); terrU.tA.value = luft('tA', 'orbe-platz.webp'); terrU.tR.value = luft('tR', 'orbe-wiese.webp'); terrU.tM.value = luft('tM', 'orbe-maske.png'); terrU.tM.value.anisotropy = 1;
const TERR_GLSL = `float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
uniform float uReach; uniform vec3 uAc; uniform vec4 uGl;
// Höhe über Grund bei der Ankunft (km), mit Wind
float arrive(vec3 P){ vec2 q = P.xz - uAc.xz; float L = length(q) + 1e-5; vec2 u = q / L; float al = dot(uGl.zw, u), cr = uGl.z * -u.y + uGl.w * u.x, gs = al + sqrt(max(uGl.x * uGl.x - cr * cr, 0.0)); return uAc.y - L / max(gs, 0.002) * uGl.y - P.y; }
vec3 reachCol(vec3 c, vec3 P){ if (uReach < 0.01) return c; float h = arrive(P), l = dot(c, vec3(0.3, 0.55, 0.15)), e = fwidth(h) * 1.6;
  vec3 g = mix(c, vec3(0.16, 0.80, 0.42) * (0.45 + 1.1 * l), 0.42), a = mix(c, vec3(1.0, 0.72, 0.13) * (0.5 + 1.1 * l), 0.46), o = mix(c, vec3(l), 0.55) * 0.62;
  vec3 r = mix(o, a, smoothstep(-e * 0.5, e * 0.5, h)); r = mix(r, g, smoothstep(-e * 0.5, e * 0.5, h - 0.3048)); r = mix(r, vec3(1.0), 0.9 * (1.0 - smoothstep(e * 0.6, e * 1.5, abs(h)))); r = mix(r, vec3(0.75, 1.0, 0.85), 0.75 * (1.0 - smoothstep(e * 0.5, e * 1.2, abs(h - 0.3048)))); return mix(c, r, uReach); }`;
const terrM = new T.ShaderMaterial({
  uniforms: terrU,
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tW, tL, tN, tA, tR, tM; uniform float tWOn, tLOn, tNOn, tAOn, tROn, tMOn, uNight, uFogD, uT; uniform vec3 uSun, uFog, uSky; varying vec3 vP; varying vec3 vN;
${TERR_GLSL}
float box(vec2 u, float e){ vec2 a = smoothstep(vec2(0.0), vec2(e), u) * smoothstep(vec2(0.0), vec2(e), 1.0 - u); return a.x * a.y; }
vec3 smp(sampler2D t, vec2 u){ return texture2D(t, vec2(u.x, 1.0 - u.y)).rgb; }
void main(){
  float d = distance(cameraPosition, vP), alt = vP.y; vec3 n = normalize(vN);
  vec3 c = mix(vec3(0.30, 0.38, 0.22), vec3(0.42, 0.46, 0.34), smoothstep(0.45, 1.1, alt)), w; float land = 1.0;   // bis die Bilder da sind
  vec2 u = (vP.xz + 40.0) / 80.0; w = smp(tW, u); c = mix(c, w, tWOn);
  u = (vP.xz + 9.0) / 18.0; if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) { c = mix(c, smp(tL, u), tLOn * box(u, 0.05)); land = 1.0 - smp(tM, u).g * tMOn; }
  if (max(abs(vP.x), abs(vP.z)) > 8.1) { float q = vP.y + 0.0009 * dot(vP.xz, vP.xz) / 144.0, e = smoothstep(8.1, 9.0, max(abs(vP.x), abs(vP.z))); land = mix(land, 1.0 - (1.0 - smoothstep(0.4300, 0.4312, q)) * step(w.r * 0.98, w.b), e); }   // See ausserhalb der Maske
  u = (vP.xz - vec2(-6.6, 2.4)) / 4.2; if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tN, u), tNOn * box(u, 0.04));
  u = (vP.xz - vec2(-2.4, -3.6)) / vec2(3.6, 3.0); if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tA, u), tAOn * box(u, 0.05));
  u = (vP.xz - vec2(-5.4, 3.8)) / vec2(0.9, 1.4); if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) c = mix(c, smp(tR, u), tROn * box(u, 0.05));
  // Körnung aus der Nähe: das Luftbild hat 0.5 bis 5 m je Punkt; auf Grün eher Halme, sonst Krume
  float k = (1.0 - smoothstep(0.12, 1.6, d)) * land; if (k > 0.0) { float r = (vn(vP.xz * 190.0) + vn(vP.xz * 520.0) * 0.8 + vn(vP.xz * 1500.0) * 0.7) / 2.5 - 0.5, q = (1.0 - smoothstep(0.02, 0.16, d)); r += (vn(vP.xz * vec2(9000.0, 5200.0)) - 0.5) * 0.7 * q; c *= 1.0 + r * 0.42 * k; }
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.16); c = pow(max(c, 0.0), vec3(0.84)) * vec3(1.10, 1.08, 1.0);
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.74 + 0.40 * s;
  if (land < 0.99) {                                                                            // See: kleine Wellen spiegeln Himmel und Sonne
    vec3 E = normalize(cameraPosition - vP); float nr = 1.0 - smoothstep(0.2, 6.0, d); vec2 p = vP.xz * 420.0; float t = uT;
    vec2 g = vec2(vn(p + vec2(t * 0.9, t * 0.5)) - vn(p + vec2(0.6 + t * 0.9, t * 0.5)), vn(p + vec2(t * 0.9, t * 0.5)) - vn(p + vec2(t * 0.9, 0.6 + t * 0.5))) * 0.34 + (vec2(vn(p * 0.21 + t * 0.2), vn(p * 0.21 + 9.0 - t * 0.17)) - 0.5) * 0.12 + (vec2(vn(p * 4.3 + t * 2.0), vn(p * 4.3 + 5.0 - t * 1.7)) - 0.5) * 0.22 * (1.0 - smoothstep(0.02, 0.5, d));
    vec3 N = normalize(vec3(g.x * (0.15 + 0.85 * nr), 1.0, g.y * (0.15 + 0.85 * nr))), R = reflect(-E, N); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(E, N), 0.0), 5.0);
    vec3 q = mix(c * vec3(0.92, 1.0, 1.02), mix(uFog, uSky, clamp(abs(R.y) * 1.6, 0.0, 1.0)), clamp(fr, 0.0, 0.85)); q += vec3(1.0, 0.94, 0.8) * pow(max(dot(R, uSun), 0.0), 260.0) * 0.8; c = mix(q, c, land);
  }
  c = mix(c, c * vec3(0.3, 0.38, 0.58), uNight); c = reachCol(c, vP);
  float f = 1.0 - exp(-pow(d * uFogD, 1.25));
  gl_FragColor = vec4(mix(c, uFog, f), 1.0);
}`, extensions: { derivatives: true },
});
themeHooks.push(d => { terrU.uNight.value = d ? 1 : 0; terrU.uFog.value.set(TH.fog); });
const TERR = group(scene);
(function aussen() {
  const n = HO.n, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), I = [], h = (i, j) => HO.H[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)];
  for (let j = 0, v = 0; j < n; j++) for (let i = 0; i < n; i++, v += 3) { const x = HO.x0 + i * HO.d, z = HO.z0 + j * HO.d, m = Math.max(Math.abs(x), Math.abs(z)); pos[v] = x; pos[v + 1] = h(i, j) - 0.0009 * Math.pow(Math.hypot(x, z) / 12, 2) - (m < 9 ? 0.02 : 0); pos[v + 2] = z; const a = h(i - 1, j) - h(i + 1, j), b = h(i, j - 1) - h(i, j + 1), L = Math.hypot(a, 2 * HO.d, b); nor[v] = a / L; nor[v + 1] = 2 * HO.d / L; nor[v + 2] = b / L; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x = HO.x0 + i * HO.d, z = HO.z0 + j * HO.d; if (x >= -8.99 && x + HO.d <= 8.99 && z >= -8.99 && z + HO.d <= 8.99) continue; const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(I); const m = mesh(g, terrM, TERR); m.frustumCulled = false;
})();
// Kacheln: 60 × 60 Zellen; Rand 40 m nach unten gezogen, damit zwischen den Stufen keine Lücken bleiben
const CH = [], CN = 60, B0 = COARSE ? 2 : 1, CM = CN / B0;
(function innen() {
  const W = CM + 3, idx = st => { const L = [0]; for (let i = 0; i <= CM; i += st) L.push(i + 1); L.push(CM + 2); const I = []; for (let b = 0; b < L.length - 1; b++) for (let a = 0; a < L.length - 1; a++) { const p = L[b] * W + L[a], q = L[b] * W + L[a + 1], r = L[b + 1] * W + L[a], s = L[b + 1] * W + L[a + 1]; I.push(p, r, q, q, r, s); } return new T.BufferAttribute(new Uint16Array(I), 1); };
  const IX = [1, 2, B0 === 1 ? 4 : 3].map(idx), h = (i, j) => HI.H[clamp(j, 0, HI.n - 1) * HI.n + clamp(i, 0, HI.n - 1)], KM = CN * HI.d;
  for (let cj = 0; cj < 10; cj++) for (let ci = 0; ci < 10; ci++) {
    const pos = new Float32Array(W * W * 3), nor = new Float32Array(W * W * 3); let mn = 9, mx = 0;
    for (let b = 0, v = 0; b < W; b++) for (let a = 0; a < W; a++, v += 3) {
      const sk = a === 0 || b === 0 || a === W - 1 || b === W - 1, i = ci * CN + clamp(a - 1, 0, CM) * B0, j = cj * CN + clamp(b - 1, 0, CM) * B0, y = h(i, j); if (y < mn) mn = y; if (y > mx) mx = y;
      pos[v] = HI.x0 + i * HI.d; pos[v + 1] = y - (sk ? 0.04 : 0); pos[v + 2] = HI.z0 + j * HI.d; const p = h(i - 1, j) - h(i + 1, j), q = h(i, j - 1) - h(i, j + 1), L = Math.hypot(p, 2 * HI.d, q); nor[v] = p / L; nor[v + 1] = 2 * HI.d / L; nor[v + 2] = q / L;
    }
    const P = new T.BufferAttribute(pos, 3), N = new T.BufferAttribute(nor, 3), c = V(HI.x0 + (ci + 0.5) * KM, (mn + mx) / 2, HI.z0 + (cj + 0.5) * KM);
    const G = IX.map(x => { const g = new T.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', N); g.setIndex(x); g.boundingSphere = new T.Sphere(c, Math.hypot(KM * 0.51, KM * 0.51, (mx - mn) / 2 + 0.06)); return g; });
    const m = mesh(G[2], terrM, TERR); CH.push({ m, G, c, l: 2, r: KM / 2 });
  }
})();
function terrLod() {
  const p = camera.position; for (const k of CH) { const dx = Math.max(0, Math.abs(p.x - k.c.x) - k.r), dz = Math.max(0, Math.abs(p.z - k.c.z) - k.r), d = Math.hypot(dx, dz, Math.max(0, p.y - k.c.y)), l = d < 3.2 ? 0 : d < 8 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } }
}
function reachSet() {   // Gleitreichweite vom jetzigen Ort: beste Geschwindigkeit, Wind in mittlerer Höhe
  const a = S.ac, W = windAt(1500, windNow()), m = (a.ft + a.g) / 2, v = vGlide(); terrU.uAc.value.set(a.x, Y(a.ft), a.z);
  terrU.uGl.value.set(tasOf(v, m) * KTM / 1000, sinkOf(v, m, { m: S.m }) * FTK / 60, W.u * KTM / 1000, W.v * KTM / 1000);
}
