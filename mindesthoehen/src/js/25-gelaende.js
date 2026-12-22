// Gelände: 268 × 389 km Alpen aus dem Raster in alpen-data.js (350 m, Gipfel aus dem feinen Raster übernommen), in Kacheln mit drei
// Stufen, darüber das Satellitenbild (Copernicus Sentinel-2). Der Shader zeichnet Gradnetz, Korridor und auf Wunsch rot alles über der Flughöhe.
const texOK = [];
const terrU = {
  tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uAlt: { value: 3 }, uTaws: { value: 0 }, uGrid: { value: 1 },
  uA: { value: new T.Vector2() }, uB: { value: new T.Vector2() }, uW: { value: 0 }, uCap: { value: 0 }, uFoot: { value: 0 }, uFc: { value: new T.Color('#ffb21e') }, uSec: { value: new T.Vector2() },
};
new T.TextureLoader().load('alpen-bild.webp', t => { t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; terrU.tB.value = t; terrU.uOn.value = 1; dirty = true; $('#load').classList.add('done'); texOK.forEach(f => f(t.image)); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const NCX = 764, NCZ = 1112, EXT = { x0: HG.x0, x1: HG.x0 + NCX * HG.d, z0: HG.z0, z1: HG.z0 + NCZ * HG.d };
const terrM = new T.ShaderMaterial({
  uniforms: terrU, defines: { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2), KX: KX.toFixed(2), KZ: KZ.toFixed(2) },
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn, uAlt, uTaws, uGrid, uW, uCap, uFoot; uniform vec2 uA, uB, uSec; uniform vec3 uSun, uFog, uFc; varying vec3 vP; varying vec3 vN;
void main(){
  float d = distance(cameraPosition, vP); vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ);
  vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 0.95); c = pow(max(c, 0.0), vec3(0.66)) * 1.04;      // Satellitenbild aufhellen
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.66 + 0.5 * s;
  if (uFoot > 0.5) {                                                                                                  // Korridor (1), Feld (2) oder Sektor (3): aussen dunkler, Rand hell
    float q;
    if (uFoot < 1.5) { vec2 ab = uB - uA; float L = length(ab); ab /= L; vec2 r = vP.xz - uA; float t = dot(r, ab), k = abs(r.x * ab.y - r.y * ab.x); q = max(k - uW, max(-t, t - L)); if (uCap > 0.5) q = length(r - ab * clamp(t, 0.0, L)) - uW; }
    else if (uFoot < 2.5) { vec2 e = max(uA - vP.xz, vP.xz - uB); q = max(e.x, e.y); }
    else { vec2 r = vP.xz - uA; q = max(length(r) - uW, -dot(r, uSec)); }
    float w = max(fwidth(q) * 1.4, 0.12); c *= mix(1.0, 0.5, smoothstep(0.0, w, q)); c = mix(c, uFc, (1.0 - smoothstep(w * 0.8, w * 1.8, abs(q))) * 0.95);
  }
  if (uTaws > 0.5) {
    float hi = smoothstep(uAlt - 0.01, uAlt + 0.01, vP.y); c = mix(c, vec3(0.86, 0.14, 0.13) * (0.5 + 0.7 * s + l * 0.4), hi * 0.62);
    float e = fwidth(vP.y); c = mix(c, vec3(1.0), (1.0 - smoothstep(e * 0.8, e * 2.0, abs(vP.y - uAlt))) * 0.8);
  }
  if (uGrid > 0.01) { vec2 g = vec2(vP.x / KX + 8.5, 46.5 - vP.z / KZ), w = fwidth(g), k = abs(fract(g + 0.5) - 0.5) / w; float a = 1.0 - smoothstep(0.8, 2.0, min(k.x, k.y)); vec2 b = step(vec2(6.98, 44.98), g) * step(g, vec2(10.02, 48.02)); c = mix(c, vec3(1.0), a * uGrid * b.x * b.y); }
  vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); float f = smoothstep(2.0, 22.0, min(e.x, e.y));
  f *= 0.35 + 0.65 * exp(-pow(d / 620.0, 2.0));
  gl_FragColor = vec4(mix(uFog, c, f), 1.0);
}`, extensions: { derivatives: true },
});
const TERR = group(scene);
const BODEN = mesh(new T.CircleGeometry(2400, 48), new T.MeshBasicMaterial({ color: '#c6d6e6' }), scene, [0, -0.4, 0], [-Math.PI / 2, 0, 0]); BODEN.renderOrder = -5;
themeHooks.push(() => { terrU.uFog.value.set(TH.fog); BODEN.material.color.set(TH.fog); skyU.uHor.value.set(TH.fog); skyU.uBot.value.set(TH.fog); });
const CH = [], CN = 64, B0 = COARSE ? 2 : 1;
(function kacheln() {
  const memo = {}, h = (i, j) => HG.H[clamp(j, 0, HG.nz - 1) * HG.nx + clamp(i, 0, HG.nx - 1)] / 1000 * EX;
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
// Umriss am Boden: Korridor (5 oder 10 NM), Feld oder Sektor
function setFoot() {
  const i = selInfo(S.sel), U = terrU; if (!i) { U.uFoot.value = 0; return; }
  if (i.k === 's') { U.uFoot.value = 1; U.uA.value.set(i.s.a.x, i.s.a.z); U.uB.value.set(i.s.b.x, i.s.b.z); U.uW.value = (i.wide ? 10 : 5) * NMK; U.uCap.value = i.wide ? 1 : 0; U.uFc.value.set(i.wide ? COL.mora : COL.moca); }
  else if (i.k === 'c') { U.uFoot.value = 2; U.uA.value.set(i.c.x0, i.c.z0); U.uB.value.set(i.c.x1, i.c.z1); U.uFc.value.set(COL.grid); }
  else { const c = P[i.m.v], m = (i.m.f + (i.m.t < i.m.f ? i.m.t + 360 : i.m.t)) / 2 + VAR; U.uFoot.value = 3; U.uA.value.set(c.x, c.z); U.uW.value = 25 * NMK; U.uSec.value.set(Math.sin(m * DEG), -Math.cos(m * DEG)); U.uFc.value.set(COL.msa); }
}
