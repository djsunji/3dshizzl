// Gelände: 268 × 389 km Alpen und Poebene (../mindesthoehen/alpen-data.js, Satellitenbild alpen-bild.webp) in Kacheln mit drei Stufen.
// Der Shader legt auf Wunsch die Bodenechos des Radars auf das Gelände. Dazu die Pisten von Malpensa.
const terrU = {
  tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uNight: { value: 0 },
  tR: { value: null }, uLit: { value: 0 }, uPos: { value: new T.Vector2() }, uHd: { value: 0 }, uRng: { value: 148 },
};
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; terrU.tB.value = t; terrU.uOn.value = 1; dirty = true; $('#load').classList.add('done'); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const terrM = new T.ShaderMaterial({
  uniforms: terrU, defines: { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2) },
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB, tR; uniform float uOn, uNight, uLit, uHd, uRng; uniform vec2 uPos; uniform vec3 uSun, uFog; varying vec3 vP; varying vec3 vN; varying vec3 vW;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  float d = distance(cameraPosition, vW); vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ);
  vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = pow(max(mix(vec3(l), c, 0.95), 0.0), vec3(0.66)) * 1.04;
  float near = (1.0 - smoothstep(4.0, 26.0, d)) * smoothstep(0.012, 0.05, l) * (1.0 - smoothstep(0.7, 1.4, vP.y));              // aus der Nähe: Felder andeuten, das Bild hat nur 95 m je Punkt
  if (near > 0.01) { vec2 g = mat2(0.94, 0.34, -0.34, 0.94) * vP.xz * vec2(3.1, 4.7), i = floor(g), f = fract(g); i.x += floor(h2(vec2(i.y, 3.0)) * 3.0); float a = h2(i), b = smoothstep(0.0, 0.06, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
    c *= 1.0 + near * ((a - 0.5) * 0.42 * b - (1.0 - b) * 0.16); c = mix(c, c * vec3(1.12, 1.05, 0.8), near * step(0.72, a) * 0.6); }
  float s = clamp(dot(n, uSun), 0.0, 1.0); c *= 0.66 + 0.5 * s;
  c *= mix(vec3(1.0), vec3(0.17, 0.21, 0.36), uNight);
  if (uLit > 0.5) { vec2 r = vP.xz - uPos; float R = length(r), az = atan(r.x, -r.y) - uHd; az = mod(az + 3.14159265, 6.2831853) - 3.14159265; az = degrees(az);
    if (abs(az) < 60.0 && R < uRng) { vec4 q = texture2D(tR, vec2((az + 60.5) / 121.0, R / uRng)); c *= 0.62; if (q.a > 0.3 && q.a < 0.7) c = mix(c, q.rgb, 0.72); }
    float e = min(abs(R - uRng), 1e3) / max(fwidth(R), 1e-4); if (abs(az) < 60.0) c = mix(c, vec3(1.0), (1.0 - smoothstep(1.0, 2.4, e)) * 0.7); }
  vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); float f = smoothstep(2.0, 24.0, min(e.x, e.y));
  f *= 0.35 + 0.65 * exp(-pow(d / 620.0, 2.0));
  gl_FragColor = vec4(mix(uFog, c, f), 1.0);
}`, extensions: { derivatives: true },
});
const TERR = group(W);
const BODEN = mesh(new T.CircleGeometry(2400, 48), new T.MeshBasicMaterial({ color: '#c6d6e6' }), scene, [0, -0.4, 0], [-Math.PI / 2, 0, 0]); BODEN.renderOrder = -5;
themeHooks.push(d => { terrU.uFog.value.set(TH.fog); terrU.uNight.value = d ? 1 : 0; BODEN.material.color.set(TH.fog); skyU.uHor.value.set(TH.fog); skyU.uBot.value.set(TH.fog); });
const CH = [];
(function kacheln() {
  const CN = 64, B0 = COARSE ? 2 : 1, NCX = 764, NCZ = 1112, memo = {}, h = (i, j) => HG.H[clamp(j, 0, HG.nz - 1) * HG.nx + clamp(i, 0, HG.nx - 1)] / 1000;
  const idx = (nx, nz, st) => { const k = [nx, nz, st].join(); if (memo[k]) return memo[k]; const li = n => { const L = [0]; for (let i = 0; i <= n; i += st) L.push(i + 1); L.push(n + 2); return L; }, A = li(nx), B = li(nz), Wd = nx + 3, I = []; for (let b = 0; b < B.length - 1; b++) for (let a = 0; a < A.length - 1; a++) { const p = B[b] * Wd + A[a], q = B[b] * Wd + A[a + 1], r = B[b + 1] * Wd + A[a], s = B[b + 1] * Wd + A[a + 1]; I.push(p, r, q, q, r, s); } return memo[k] = new T.BufferAttribute(new Uint16Array(I), 1); };
  for (let cj = 0; cj < NCZ; cj += CN) for (let ci = 0; ci < NCX; ci += CN) {
    const cx = Math.min(CN, NCX - ci), cz = Math.min(CN, NCZ - cj), mx = cx / B0, mz = cz / B0, Wd = mx + 3, Hh = mz + 3, pos = new Float32Array(Wd * Hh * 3), nor = new Float32Array(Wd * Hh * 3); let mn = 99, mm = 0;
    for (let b = 0, v = 0; b < Hh; b++) for (let a = 0; a < Wd; a++, v += 3) {
      const sk = a === 0 || b === 0 || a === Wd - 1 || b === Hh - 1, i = ci + clamp(a - 1, 0, mx) * B0, j = cj + clamp(b - 1, 0, mz) * B0, y = h(i, j); mn = Math.min(mn, y); mm = Math.max(mm, y);
      pos[v] = HG.x0 + i * HG.d; pos[v + 1] = y - (sk ? 0.4 : 0); pos[v + 2] = HG.z0 + j * HG.d; const p = h(i - 1, j) - h(i + 1, j), q = h(i, j - 1) - h(i, j + 1), L = Math.hypot(p, 2 * HG.d, q); nor[v] = p / L; nor[v + 1] = 2 * HG.d / L; nor[v + 2] = q / L;
    }
    const Pa = new T.BufferAttribute(pos, 3), N = new T.BufferAttribute(nor, 3), c = V(HG.x0 + (ci + cx / 2) * HG.d, (mn + mm) / 2, HG.z0 + (cj + cz / 2) * HG.d);
    const G = [1, 2, 4].map(st => { const g = new T.BufferGeometry(); g.setAttribute('position', Pa); g.setAttribute('normal', N); g.setIndex(idx(mx, mz, st)); g.boundingSphere = new T.Sphere(c, Math.hypot(cx * HG.d / 2, cz * HG.d / 2, (mm - mn) / 2 + 1)); return g; });
    CH.push({ m: mesh(G[2], terrM, TERR), G, c, l: 2 });
  }
})();
function terrLod() { const p = camera.position; for (const k of CH) { const d = Math.max(0, Math.hypot(p.x - k.c.x, p.y - k.c.y * EX, p.z - k.c.z) - 16), l = d < 75 ? 0 : d < 260 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } } }
/* ---------- Malpensa: zwei Pisten mit Rollweg, Lage ungefähr ---------- */
const FIELD = group(W);
(() => {
  const K = canvasTex(1024, 64), g = K.g; g.fillStyle = '#4b5058'; g.fillRect(0, 0, 1024, 64); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? '20,22,26' : '110,114,120'},.12)`; g.fillRect(Math.random() * 1024, Math.random() * 64, 60, 3); }
  g.fillStyle = '#f2f4f6'; g.fillRect(0, 2, 1024, 2); g.fillRect(0, 60, 1024, 2); for (let x = 60; x < 964; x += 18) g.fillRect(x, 31, 10, 2); for (const x of [6, 1000]) for (let k = 0; k < 8; k++) g.fillRect(x, 6 + k * 7, 18, 4); for (const x of [84, 926]) { g.fillRect(x, 16, 14, 7); g.fillRect(x, 41, 14, 7); } K.t.needsUpdate = true;
  const strip = (off, w, mat, y, len, lo) => { const m = mesh(new T.PlaneGeometry(len, w), mat, FIELD); const c = [RWY.x + RDIR.x * lo - RDIR.z * off, RWY.z + RDIR.z * lo + RDIR.x * off]; m.rotation.set(-Math.PI / 2, 0, (90 - RWY.hdg) * DEG); m.position.set(c[0], RWY.el + y, c[1]); m.userData.y = y; m.raycast = () => {}; return m; };
  const gr = new T.MeshBasicMaterial({ color: '#7f9366', polygonOffset: true, polygonOffsetFactor: -2 }), ta = new T.MeshBasicMaterial({ color: '#6d737b', polygonOffset: true, polygonOffsetFactor: -4 }), ru = new T.MeshBasicMaterial({ map: K.t, polygonOffset: true, polygonOffsetFactor: -6 });
  for (const off of [0, -0.81]) { strip(off, 0.22, gr, 0.004, RWY.len + 0.3, RWY.len / 2); strip(off, 0.06, ru, 0.008, RWY.len, RWY.len / 2); }
  strip(0.3, 0.025, ta, 0.006, RWY.len * 0.96, RWY.len / 2); strip(0.62, 0.42, ta, 0.005, 1.3, 1.5);
  themeHooks.push(d => { const k = d ? 0.35 : 1; gr.color.set('#7f9366').multiplyScalar(k); ta.color.set('#6d737b').multiplyScalar(k); ru.color.setScalar(d ? 0.45 : 1); });
})();
