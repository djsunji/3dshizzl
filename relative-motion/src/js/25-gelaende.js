// Gelände: 268 × 389 km Alpen aus ../mindesthoehen/alpen-data.js (Raster 350 m) in Kacheln mit drei Stufen, darüber das Satellitenbild
// (Copernicus Sentinel-2) aus demselben Ordner. Übernommen aus sinkflug/src/js/25-gelaende.js, dazu Felder und Wald im Shader, wenn die Kamera nah am Boden ist.
const texOK = [];
const terrU = {
  tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uAlt: { value: 3 }, uTaws: { value: 0 },
};
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; terrU.tB.value = t; terrU.uOn.value = 1; dirty = true; $('#load').classList.add('done'); texOK.forEach(f => f(t.image)); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const NCX = 764, NCZ = 1112, EXT = { x0: HG.x0, x1: HG.x0 + NCX * HG.d, z0: HG.z0, z1: HG.z0 + NCZ * HG.d };
// Umland ausserhalb des Rasters: das Satellitenbild gespiegelt und stark verwischt, damit das Gelände nicht als Insel im Dunst steht
const UMLAND = `
vec3 umland(vec2 p){ vec2 u = (p - vec2(X0, Z0)) / vec2(WX, WZ); u = abs(mod(u + 1.0, 2.0) - 1.0); vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = mix(texture2DLodEXT(tB, vec2(u.x, 1.0 - u.y), 6.5).rgb, texture2DLodEXT(tB, vec2(u.x, 1.0 - u.y), 9.0).rgb, 0.7); return pow(max(c, 0.0), vec3(0.66)) * 1.04 * 0.95; }`;
const terrM = new T.ShaderMaterial({
  uniforms: terrU, defines: { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2), KX: KX.toFixed(2), KZ: KZ.toFixed(2) },
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn, uAlt, uTaws; uniform vec3 uSun, uFog; varying vec3 vP; varying vec3 vN;${UMLAND}
float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.0 + p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  float d = distance(cameraPosition, vP); vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ);
  vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 0.95); c = pow(max(c, 0.0), vec3(0.66)) * 1.04; c = mix(c, vec3(0.80, 0.83, 0.86), smoothstep(0.55, 0.95, dot(c, vec3(0.333))) * 0.55);      // Satellitenbild aufhellen
  float nah = 1.0 - smoothstep(8.0, 44.0, d);
  if (nah > 0.01) {
    vec2 w = vP.xz + 0.05 * vec2(n2(vP.xz * 3.0), n2(vP.zx * 3.0 + 9.0)), q = mat2(0.86, 0.5, -0.5, 0.86) * w; vec2 fs = h2(floor(q * 0.9)) > 0.5 ? vec2(3.6, 8.0) : vec2(7.0, 3.2), id = floor(q * fs), e2 = abs(fract(q * fs) - 0.5);
    float gr = smoothstep(0.015, 0.07, c.g - c.b) * (1.0 - smoothstep(-0.005, 0.03, c.b - c.r)) * (1.0 - smoothstep(1.7, 2.3, vP.y)) * smoothstep(0.86, 0.95, n.y), wald = 1.0 - smoothstep(0.30, 0.42, dot(c, vec3(0.333)) + (n2(vP.xz * 5.0) - 0.5) * 0.10), fe = h2(id) - 0.5, bn = 1.0 - smoothstep(0.004, 0.03 + d * 0.004, 0.5 - max(e2.x, e2.y)), ba = n2(vP.xz * 24.0) * 0.55 + n2(vP.xz * 62.0) * 0.45 - 0.5;
    vec3 feld = c * (1.0 + fe * 0.24 - bn * 0.08 + ba * 0.10) + vec3(0.05, 0.03, -0.03) * step(0.28, fe), baum = c * (0.90 + ba * 0.75); c = mix(c, mix(feld, baum, wald), nah * gr);
  }
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.66 + 0.5 * s;
  if (uTaws > 0.5) {
    float hi = smoothstep(uAlt - 0.01, uAlt + 0.01, vP.y); c = mix(c, vec3(0.86, 0.14, 0.13) * (0.5 + 0.7 * s + l * 0.4), hi * 0.62);
    float e = fwidth(vP.y); c = mix(c, vec3(1.0), (1.0 - smoothstep(e * 0.8, e * 2.0, abs(vP.y - uAlt))) * 0.8);
  }
  vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); c = mix(umland(vP.xz), c, smoothstep(2.0, 24.0, min(e.x, e.y)));
  float f = exp(-pow(d / 1500.0, 2.0));
  gl_FragColor = vec4(mix(uFog, c, f), 1.0);
}`, extensions: { derivatives: true, shaderTextureLOD: true },
});
const TERR = group(scene);
const BODEN = mesh(new T.CircleGeometry(2400, 48), new T.ShaderMaterial({ uniforms: terrU, defines: terrM.defines, extensions: { shaderTextureLOD: true },
  vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn; uniform vec3 uFog; varying vec3 vP;${UMLAND}
void main(){ vec2 q = max(max(vec2(X0, Z0) - vP.xz, vP.xz - vec2(X0, Z0) - vec2(WX, WZ)), 0.0); float d = distance(cameraPosition, vP); gl_FragColor = vec4(mix(uFog, umland(vP.xz), (exp(-pow(d / 1500.0, 2.0))) * (1.0 - smoothstep(60.0, 420.0, length(q)))), 1.0); }` }), scene, [0, -0.4, 0], [-Math.PI / 2, 0, 0]); BODEN.renderOrder = -5;
themeHooks.push(() => { terrU.uFog.value.set(TH.fog); skyU.uHor.value.set(TH.fog); skyU.uBot.value.set(TH.fog); });
const CH = [], CN = 64, B0 = COARSE ? 2 : 1;
(function kacheln() {
  // Nur fürs Bild leicht geglättet: die einzeln eingesetzten Gipfelpunkte stehen sonst wie Nadeln da. Gerechnet wird mit dem vollen Raster.
  const nx = HG.nx, nz = HG.nz, G5 = [0, 1, 2, 1, 0], A = new Float32Array(nx * nz), H2 = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += G5[k + 2] * HG.H[j * nx + clamp(i + k, 0, nx - 1)]; A[j * nx + i] = s / 4; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += G5[k + 2] * A[clamp(j + k, 0, nz - 1) * nx + i]; H2[j * nx + i] = s / 4; }
  const rand = (i, j) => { const e = Math.min(i, j, NCX - i, NCZ - j) * HG.d, u = clamp((e - 1) / 26, 0, 1); return u * u * (3 - 2 * u); };   // am Rand flach auslaufen
  const memo = {}, h = (i, j) => H2[clamp(j, 0, nz - 1) * nx + clamp(i, 0, nx - 1)] / 1000 * EX * rand(i, j);
  const idx = (nx, nz, st) => { const k = [nx, nz, st].join(); if (memo[k]) return memo[k]; const li = n => { const L = [0]; for (let i = 0; i <= n; i += st) L.push(i + 1); L.push(n + 2); return L; }, A = li(nx), B = li(nz), W = nx + 3, I = []; for (let b = 0; b < B.length - 1; b++) for (let a = 0; a < A.length - 1; a++) { const p = B[b] * W + A[a], q = B[b] * W + A[a + 1], r = B[b + 1] * W + A[a], s = B[b + 1] * W + A[a + 1]; I.push(p, r, q, q, r, s); } return memo[k] = new T.BufferAttribute(new Uint16Array(I), 1); };
  for (let cj = 0; cj < NCZ; cj += CN) for (let ci = 0; ci < NCX; ci += CN) {
    const cx = Math.min(CN, NCX - ci), cz = Math.min(CN, NCZ - cj), mx = cx / B0, mz = cz / B0, W = mx + 3, Hh = mz + 3, pos = new Float32Array(W * Hh * 3), nor = new Float32Array(W * Hh * 3); let mn = 99, mm = 0;
    for (let b = 0, v = 0; b < Hh; b++) for (let a = 0; a < W; a++, v += 3) {
      const sk = a === 0 || b === 0 || a === W - 1 || b === Hh - 1, i = ci + clamp(a - 1, 0, mx) * B0, j = cj + clamp(b - 1, 0, mz) * B0, y = h(i, j); mn = Math.min(mn, y); mm = Math.max(mm, y);
      pos[v] = HG.x0 + i * HG.d; pos[v + 1] = y - (sk ? 0.8 : 0); pos[v + 2] = HG.z0 + j * HG.d; const p = h(i - 1, j) - h(i + 1, j), q = h(i, j - 1) - h(i, j + 1), L = Math.hypot(p, 2 * HG.d, q); nor[v] = p / L; nor[v + 1] = 2 * HG.d / L; nor[v + 2] = q / L;
    }
    const Pa = new T.BufferAttribute(pos, 3), N = new T.BufferAttribute(nor, 3), c = V(HG.x0 + (ci + cx / 2) * HG.d, (mn + mm) / 2, HG.z0 + (cj + cz / 2) * HG.d);
    const G = [1, 2, 4].map(st => { const g = new T.BufferGeometry(); g.setAttribute('position', Pa); g.setAttribute('normal', N); g.setIndex(idx(mx, mz, st)); g.boundingSphere = new T.Sphere(c, Math.hypot(cx * HG.d / 2, cz * HG.d / 2, (mm - mn) / 2 + 1)); return g; });
    CH.push({ m: mesh(G[2], terrM, TERR), G, c, l: 2 });
  }
})();
function terrLod() { const p = camera.position; for (const k of CH) { const d = Math.max(0, p.distanceTo(k.c) - 16), l = d < 75 ? 0 : d < 260 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } } }
