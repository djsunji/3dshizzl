// Gelände: 268 × 389 km Alpen aus dem Raster in ../mindesthoehen/alpen-data.js (350 m, Gipfel aus dem feinen Raster übernommen), in Kacheln mit drei
// Stufen, darüber das Satellitenbild (Copernicus Sentinel-2). Der Shader zeichnet das Gradnetz und das Gebiet mit gestörtem GNSS.
const texOK = [];
const terrU = {
  tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uGrid: { value: 0.14 }, uJam: { value: 0 }, uJ: { value: new T.Vector3(JAM.x, JAM.z, JAM.r) },
};
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; terrU.tB.value = t; terrU.uOn.value = 1; dirty = true; $('#load').classList.add('done'); texOK.forEach(f => f(t.image)); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const NCX = 764, NCZ = 1112, EXT = { x0: HG.x0, x1: HG.x0 + NCX * HG.d, z0: HG.z0, z1: HG.z0 + NCZ * HG.d };
const terrM = new T.ShaderMaterial({
  uniforms: terrU, defines: { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2), KX: KX.toFixed(2), KZ: KZ.toFixed(2) },
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn, uGrid, uJam; uniform vec3 uSun, uFog, uJ; varying vec3 vP; varying vec3 vN;
void main(){
  float d = distance(cameraPosition, vP); vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ);
  vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 0.95); c = pow(max(c, 0.0), vec3(0.66)) * 1.04; c = mix(c, vec3(0.80, 0.83, 0.86), smoothstep(0.55, 0.95, dot(c, vec3(0.333))) * 0.55);      // Satellitenbild aufhellen
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.66 + 0.5 * s;
  if (uJam > 0.5) { float q = length(vP.xz - uJ.xy) - uJ.z, w = max(fwidth(q) * 1.5, 0.15); c = mix(c, vec3(0.86, 0.12, 0.16), (1.0 - smoothstep(0.0, w, q)) * 0.3); c = mix(c, vec3(1.0, 0.35, 0.38), 1.0 - smoothstep(w, w * 2.0, abs(q))); }   // gestörtes Gebiet
  if (uGrid > 0.01) { vec2 g = vec2(vP.x / KX + 8.5, 46.5 - vP.z / KZ), w = fwidth(g), k = abs(fract(g + 0.5) - 0.5) / w; float a = 1.0 - smoothstep(0.8, 2.0, min(k.x, k.y)); vec2 b = step(vec2(6.98, 44.98), g) * step(g, vec2(10.02, 48.02)); c = mix(c, vec3(1.0), a * uGrid * b.x * b.y); }
  vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); float f = smoothstep(2.0, 22.0, min(e.x, e.y));
  f *= 0.35 + 0.65 * exp(-pow(d / 620.0, 2.0));
  gl_FragColor = vec4(mix(uFog, c, f), 1.0);
}`, extensions: { derivatives: true },
});
const TERR = group(ALP);
const BODEN = mesh(new T.CircleGeometry(2400, 48), new T.MeshBasicMaterial({ color: '#c6d6e6' }), ALP, [0, -0.4, 0], [-Math.PI / 2, 0, 0]); BODEN.renderOrder = -5;
themeHooks.push(() => { terrU.uFog.value.set(TH.fog); BODEN.material.color.set(TH.fog); skyU.uHor.value.set(TH.fog); skyU.uBot.value.set(TH.fog); });
const CH = [], CN = 64, B0 = COARSE ? 2 : 1;
(function kacheln() {
  // Nur fürs Bild leicht geglättet: die einzeln eingesetzten Gipfelpunkte stehen sonst wie Nadeln da. Gerechnet wird mit dem vollen Raster.
  const nx = HG.nx, nz = HG.nz, G5 = [0, 1, 2, 1, 0], A = new Float32Array(nx * nz), H2 = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += G5[k + 2] * HG.H[j * nx + clamp(i + k, 0, nx - 1)]; A[j * nx + i] = s / 4; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += G5[k + 2] * A[clamp(j + k, 0, nz - 1) * nx + i]; H2[j * nx + i] = s / 4; }
  const memo = {}, h = (i, j) => H2[clamp(j, 0, nz - 1) * nx + clamp(i, 0, nx - 1)] / 1000 * EX;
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
