// Gelände der Strecke: innen 128 × 128 km aus 100-m-Höhen in 400 Kacheln mit drei Stufen, aussen bis 180 km grob. Farbe aus den Luftbildern
// (SWISSIMAGE) in vier Schärfen, darüber wahlweise die Luftfahrtkarte ICAO (beides © swisstopo). Der Shader zeichnet auch die Kurslinie,
// die 10-NM-Striche, den Fächer (5° und 10°), Ringe um Kontrollpunkte und den Kreis der möglichen Orte auf den Boden.
const loader = new T.ImageLoader(), texOK = [], IMG = {};
function luft(k, f, need) {
  const t = new T.Texture(); t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  loader.load(f, im => {                              // am Handy halbe Kantenlänge: ein Viertel des Grafikspeichers
    IMG[k] = im; let src = im; const mx = Math.min(renderer.capabilities.maxTextureSize, COARSE ? 2048 : 4096), m = Math.max(im.width, im.height); if (m > mx) { src = document.createElement('canvas'); src.width = Math.round(im.width * mx / m); src.height = Math.round(im.height * mx / m); src.getContext('2d').drawImage(im, 0, 0, src.width, src.height); }
    t.image = src; t.needsUpdate = true; terrU[k + 'On'].value = 1; dirty = true; if (need) $('#load').classList.add('done'); texOK.forEach(h => h(k, im));
  }, undefined, () => { if (need) fail('The aerial image could not be loaded. Please reload the page.'); });
  return t;
}
const TX = { tF: 'route-fern.webp', tW: 'route-weit.webp', t0: 'route-s0.webp', t1: 'route-s1.webp', t2: 'route-s2.webp', t3: 'route-s3.webp', tA: 'route-start.webp', tB: 'route-ziel.webp', tC: 'route-karte.webp', tM: 'route-see.png' };
const NR = 7;                                                                  // Ringe
const terrU = {
  uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uFogD: { value: 0.0095 }, uVis: { value: 0 }, uT: { value: 0 }, uSky: { value: new T.Color('#9cc0e6') }, uCurve: { value: 0 },
  uDep: { value: new T.Vector2(DEP.x, DEP.z) }, uDir: { value: new T.Vector2(UX, UZ) }, uLeg: { value: LKM }, uLine: { value: 1 }, uFan: { value: 0 }, uChart: { value: 0 }, uWipe: { value: -1 }, uRes: { value: new T.Vector2(1, 1) },
  uCirc: { value: V(0, 0, 0) }, uRing: { value: [...Array(NR)].map(() => new T.Vector4(0, 0, 0, 0)) }, uBand: { value: 0 }, uDpr: { value: 1 },
};
for (const k in TX) { terrU[k + 'On'] = { value: 0 }; terrU[k] = { value: null }; }
for (const k in TX) terrU[k].value = luft(k, TX[k], k === 'tW');
const terrM = new T.ShaderMaterial({
  uniforms: terrU,
  // Erdkrümmung mit Refraktion ab 30 km vor der Kamera (nur in den Ansichten am Flugzeug)
  vertexShader: 'uniform float uCurve; varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normal; float d = max(0.0, distance(cameraPosition.xz, w.xz) - 30.0); w.y -= uCurve * d * d / 14860.0; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D ${Object.keys(TX).join(', ')}; uniform float ${Object.keys(TX).map(k => k + 'On').join(', ')}, uFogD, uVis, uT, uLeg, uLine, uFan, uChart, uWipe, uBand; uniform vec3 uSun, uFog, uSky, uCirc; uniform vec2 uDep, uDir, uRes; uniform vec4 uRing[${NR}]; varying vec3 vP; varying vec3 vN;
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float box(vec2 u, float e){ vec2 a = smoothstep(vec2(0.0), vec2(e), u) * smoothstep(vec2(0.0), vec2(e), 1.0 - u); return a.x * a.y; }
bool in1(vec2 u){ return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0; }
vec3 smp(sampler2D t, vec2 u){ return texture2D(t, vec2(u.x, 1.0 - u.y)).rgb; }
uniform float uDpr;
float lin(float d, float w, float px){ px *= uDpr; return 1.0 - smoothstep(w * 0.5 - 0.5, w * 0.5 + 0.7, abs(d) / px); }
void main(){
  float d = distance(cameraPosition, vP), alt = vP.y; vec3 n = normalize(vN);
  vec3 c = mix(vec3(0.27, 0.35, 0.20), vec3(0.5, 0.5, 0.47), smoothstep(1.6, 2.5, alt));                                  // bis die Bilder da sind
  vec2 u = (vP.xz + 180.0) / 360.0; c = mix(c, smp(tF, u), tFOn);
  u = (vP.xz + 64.0) / 128.0; float land = 1.0; if (in1(u)) { c = mix(c, smp(tW, u), tWOn * box(u, 0.04)); land = 1.0 - smoothstep(0.35, 0.65, smp(tM, u).r) * tMOn * step(alt, 0.7); }
  vec2 r = vP.xz - uDep, k = vec2(dot(r, uDir), dot(r, vec2(-uDir.y, uDir.x)));                                            // km entlang, km nach rechts
  float sx = (k.x + 5.0) / 121.0 * 4.0, qy = (k.y + 8.0) / 20.0, e = smoothstep(0.0, 0.07, qy) * smoothstep(0.0, 0.07, 1.0 - qy);
  if (qy > 0.0 && qy < 1.0 && sx > 0.0 && sx < 4.0) { vec2 g1 = dFdx(vec2(sx, qy)), g2 = dFdy(vec2(sx, qy)); float f = floor(sx); vec2 v = vec2(fract(sx), 1.0 - qy); vec2 a = vec2(g1.x, -g1.y), b = vec2(g2.x, -g2.y); vec3 w; float on;
    if (f < 0.5) { w = textureGrad(t0, v, a, b).rgb; on = t0On; } else if (f < 1.5) { w = textureGrad(t1, v, a, b).rgb; on = t1On; } else if (f < 2.5) { w = textureGrad(t2, v, a, b).rgb; on = t2On; } else { w = textureGrad(t3, v, a, b).rgb; on = t3On; }
    c = mix(c, w, on * e * smoothstep(0.0, 0.12, sx) * smoothstep(0.0, 0.12, 4.0 - sx)); }
  u = (vP.xz - vec2(${(DEP.x - 0.9).toFixed(4)}, ${(DEP.z - 0.9).toFixed(4)})) / 1.8; if (in1(u)) c = mix(c, smp(tA, u), tAOn * box(u, 0.07));
  u = (vP.xz - vec2(${(DST.x - 0.9).toFixed(4)}, ${(DST.z - 0.9).toFixed(4)})) / 1.8; if (in1(u)) c = mix(c, smp(tB, u), tBOn * box(u, 0.07));
  float near = (1.0 - smoothstep(0.6, 5.0, d)) * land; if (near > 0.0) { float g = (vn(vP.xz * 90.0) + vn(vP.xz * 230.0) * 0.8 + vn(vP.xz * 620.0) * 0.6) / 2.4 - 0.5; c *= 1.0 + g * 0.34 * near; }
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.2); c = pow(max(c, 0.0), vec3(0.8)) * vec3(1.12, 1.09, 1.0);   // heller und kräftiger
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.7 + 0.46 * s;
  if (land < 0.99) {                                                                                                         // See: Himmel und Sonne spiegeln
    vec3 E = normalize(cameraPosition - vP); vec2 p = vP.xz * 60.0; float nr = 1.0 - smoothstep(1.5, 14.0, d); vec2 g = (vec2(vn(p + uT * 0.4), vn(p + 31.0 - uT * 0.3)) - 0.5) * 0.2 * (0.2 + 0.8 * nr);
    vec3 N = normalize(vec3(g.x, 1.0, g.y)), R = reflect(-E, N); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(E, N), 0.0), 5.0); vec3 deep = mix(c, vec3(0.10, 0.27, 0.36), 0.55);
    vec3 q = mix(deep, mix(uFog, uSky, clamp(abs(R.y) * 1.8, 0.0, 1.0)), clamp(fr, 0.0, 0.8)); q += vec3(1.0, 0.94, 0.8) * pow(max(dot(R, uSun), 0.0), 180.0) * 0.7; c = mix(q, c, land); }
  float ck = 0.0;                                                                                                           // Karte: Überblendung oder Vorhang
  u = (vP.xz - vec2(-50.0, -46.0)) / vec2(102.0, 88.0); if (in1(u) && tCOn > 0.5) { ck = uWipe >= 0.0 ? smoothstep(-1.0, 1.0, uWipe * uRes.x - gl_FragCoord.x) : uChart; ck *= smoothstep(0.0, 0.004, min(min(u.x, 1.0 - u.x), min(u.y, 1.0 - u.y))); if (ck > 0.0) c = mix(c, smp(tC, u) * (0.9 + 0.12 * s), ck); }
  // Zeichnung auf dem Boden: Breite in Bildpunkten
  float px = max(fwidth(k.x), fwidth(k.y)); vec3 ink = mix(vec3(1.0, 0.96, 0.35), vec3(0.03, 0.05, 0.12), ck), cas = mix(vec3(0.03, 0.05, 0.1), vec3(1.0), ck);
  if (uBand > 0.0) { vec2 z = vec2(clamp(k.x, 0.0, uLeg), 0.0); float b = length(k - z); c = mix(c, vec3(0.2, 0.72, 0.95), uBand * 0.2 * step(b, 9.26)); c = mix(c, vec3(0.15, 0.7, 1.0), uBand * lin(b - 9.26, 3.0, px)); }
  if (uFan > 0.0) { for (int i = 0; i < 2; i++) { vec2 z = i == 0 ? k : vec2(uLeg - k.x, k.y); float m = smoothstep(0.0, 0.5, z.x) * (1.0 - smoothstep(uLeg * 0.5 - 0.02, uLeg * 0.5 + 0.02, z.x)), dash = step(fract(z.x / 1.852), 0.68);
      for (int j = 1; j < 3; j++) { float a = float(j) * 0.0872665, w = (abs(z.y) - z.x * tan(a)) * cos(a); c = mix(c, cas, uFan * m * 0.55 * dash * lin(w, 4.4, px)); c = mix(c, i == 0 ? vec3(1.0, 0.55, 0.1) : vec3(0.3, 0.75, 1.0), uFan * m * dash * lin(w, 2.4, px)); } } }
  if (uLine > 0.0 && k.x > -0.1 && k.x < uLeg + 0.1) {
    float py = max(fwidth(k.y), 1e-5), pz = max(fwidth(k.x), 1e-5), w = lin(k.y, 3.2, py), h = lin(k.y, 6.0, py), nmk = k.x / 1.852, t10 = abs(nmk - floor(nmk / 10.0 + 0.5) * 10.0) * 1.852, len = 1.3; if (nmk > 5.0) { w = max(w, lin(t10, 3.2, pz) * step(abs(k.y), len)); h = max(h, lin(t10, 6.0, pz) * step(abs(k.y), len)); }
    c = mix(c, cas, h * 0.6 * uLine); c = mix(c, ink, w * uLine); }
  for (int i = 0; i < ${NR}; i++) { vec4 g = uRing[i]; if (g.z > 0.0) { float w = length(vP.xz - g.xy) - g.z, pw = max(fwidth(w), 1e-5); vec3 rc = g.w > 1.5 ? vec3(1.0, 0.25, 0.3) : g.w > 0.5 ? vec3(0.25, 0.95, 0.5) : ink; c = mix(c, cas, 0.6 * lin(w, 6.0, pw)); c = mix(c, rc, lin(w, 3.2, pw)); } }
  if (uCirc.z > 0.0) { float w = length(vP.xz - uCirc.xy) - uCirc.z; c = mix(c, vec3(1.0, 0.7, 0.12), 0.24 * step(w, 0.0)); c = mix(c, vec3(0.05), 0.5 * lin(w, 6.5, px)); c = mix(c, vec3(1.0, 0.72, 0.12), lin(w, 3.6, px)); }
  float f = uVis > 0.0 ? 1.0 - exp(-3.9 * max(0.0, d - 0.6) / uVis) : 1.0 - exp(-pow(d * uFogD, 1.25) * mix(1.15, 0.7, smoothstep(0.8, 3.5, alt)));
  gl_FragColor = vec4(mix(c, uFog, f), 1.0);
}`, extensions: { derivatives: true },
});
if (!renderer.capabilities.isWebGL2) { terrM.fragmentShader = terrM.fragmentShader.replace(/textureGrad\((t\d), v, a, b\)/g, 'texture2D($1, v)'); }
themeHooks.push(() => { terrU.uFog.value.set(TH.fog); });
const TERR = group(scene);
(function aussen() {
  const n = HO.n, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), I = [], h = (i, j) => HO.H[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)];
  for (let j = 0, v = 0; j < n; j++) for (let i = 0; i < n; i++, v += 3) { pos[v] = HO.x0 + i * HO.d; pos[v + 1] = h(i, j); pos[v + 2] = HO.z0 + j * HO.d; const a = h(i - 1, j) - h(i + 1, j), b = h(i, j - 1) - h(i, j + 1), L = Math.hypot(a, 2 * HO.d, b); nor[v] = a / L; nor[v + 1] = 2 * HO.d / L; nor[v + 2] = b / L; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x = HO.x0 + i * HO.d, z = HO.z0 + j * HO.d; if (x >= -RIN && x < RIN && z >= -RIN && z < RIN) continue; const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(I); const m = mesh(g, terrM, TERR); m.frustumCulled = false;
})();
// Kacheln: 64 × 64 Zellen; Rand 80 m nach unten gezogen, damit zwischen den Stufen keine Lücken bleiben
const CH = [], CN = 64, B0 = COARSE ? 2 : 1, CM = CN / B0, NC = (HI.n - 1) / CN;
(function innen() {
  const W = CM + 3, idx = st => { const L = [0]; for (let i = 0; i <= CM; i += st) L.push(i + 1); L.push(CM + 2); const I = []; for (let b = 0; b < L.length - 1; b++) for (let a = 0; a < L.length - 1; a++) { const p = L[b] * W + L[a], q = L[b] * W + L[a + 1], r = L[b + 1] * W + L[a], s = L[b + 1] * W + L[a + 1]; I.push(p, r, q, q, r, s); } return new T.BufferAttribute(new Uint16Array(I), 1); };
  const IX = [1, 2, 4].map(idx), h = (i, j) => HI.H[clamp(j, 0, HI.n - 1) * HI.n + clamp(i, 0, HI.n - 1)];
  for (let cj = 0; cj < NC; cj++) for (let ci = 0; ci < NC; ci++) {
    const pos = new Float32Array(W * W * 3), nor = new Float32Array(W * W * 3); let mn = 9, mx = 0;
    for (let b = 0, v = 0; b < W; b++) for (let a = 0; a < W; a++, v += 3) {
      const sk = a === 0 || b === 0 || a === W - 1 || b === W - 1, i = ci * CN + clamp(a - 1, 0, CM) * B0, j = cj * CN + clamp(b - 1, 0, CM) * B0, y = h(i, j); if (y < mn) mn = y; if (y > mx) mx = y;
      pos[v] = HI.x0 + i * HI.d; pos[v + 1] = y - (sk ? 0.08 : 0); pos[v + 2] = HI.z0 + j * HI.d; const p = h(i - 1, j) - h(i + 1, j), q = h(i, j - 1) - h(i, j + 1), L = Math.hypot(p, 2 * HI.d, q); nor[v] = p / L; nor[v + 1] = 2 * HI.d / L; nor[v + 2] = q / L;
    }
    const Pb = new T.BufferAttribute(pos, 3), Nb = new T.BufferAttribute(nor, 3), c = V(HI.x0 + (ci + 0.5) * CN * HI.d, (mn + mx) / 2, HI.z0 + (cj + 0.5) * CN * HI.d);
    const G = IX.map(x => { const g = new T.BufferGeometry(); g.setAttribute('position', Pb); g.setAttribute('normal', Nb); g.setIndex(x); g.boundingSphere = new T.Sphere(c, Math.hypot(3.2, 3.2, (mx - mn) / 2 + 0.6)); return g; });
    CH.push({ m: mesh(G[2], terrM, TERR), G, c, l: 2 });
  }
})();
function terrLod() {
  const p = camera.position; for (const k of CH) { const dx = Math.max(0, Math.abs(p.x - k.c.x) - 3.2), dz = Math.max(0, Math.abs(p.z - k.c.z) - 3.2), d = Math.hypot(dx, dz, Math.max(0, p.y - k.c.y)), l = d < 11 ? 0 : d < 32 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } }
}
