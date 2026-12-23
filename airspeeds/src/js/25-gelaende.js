// Gelände: 268 × 389 km Alpen aus ../mindesthoehen/alpen-data.js (Raster 350 m) in Kacheln mit drei Stufen, darüber das Satellitenbild
// (Copernicus Sentinel-2) aus demselben Ordner. Übernommen aus sinkflug/src/js/25-gelaende.js.
// Hier ohne Überhöhung: die Welt W (in km) ist 1000-fach vergrössert und zieht unter dem Flugzeug durch, vom Bodensee übers Mittelland,
// links die Alpen. Unter 8,500 ft bleibt der Boden zurück, damit das Flugzeug auch «auf Meereshöhe» frei fliegt.
const HG = (() => {
  const o = window.ALPEN; if (!o) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('ALPEN'); } const s = atob(o.b);
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
const EX = 1, W = new T.Group(); W.scale.setScalar(1000); scene.add(W);
const texOK = [];
const terrU = {
  tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: { value: new T.Color('#c6d6e6') }, uSunL: { value: SUN.clone() },
};
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; terrU.tB.value = t; terrU.uOn.value = 1; dirty = true; $('#load').classList.add('done'); texOK.forEach(f => f(t.image)); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const NCX = 764, NCZ = 1112, EXT = { x0: HG.x0, x1: HG.x0 + NCX * HG.d, z0: HG.z0, z1: HG.z0 + NCZ * HG.d };
// Umland ausserhalb des Rasters: das Satellitenbild gespiegelt und stark verwischt, damit das Gelände nicht als Insel im Dunst steht
const UMLAND = `
vec3 umland(vec2 p){ vec2 u = (p - vec2(X0, Z0)) / vec2(WX, WZ); u = abs(mod(u + 1.0, 2.0) - 1.0); vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2DLodEXT(tB, vec2(u.x, 1.0 - u.y), 6.5).rgb; return pow(max(c, 0.0), vec3(0.66)) * 1.04 * 0.95; }`;
const terrM = new T.ShaderMaterial({
  uniforms: terrU, defines: { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2) },
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normal; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn; uniform vec3 uSunL, uFog; varying vec3 vP; varying vec3 vN; varying vec3 vW;${UMLAND}
void main(){
  float d = distance(cameraPosition, vW) * 0.001; vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ);
  vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 0.95); c = pow(max(c, 0.0), vec3(0.66)) * 1.04; c = mix(c, vec3(0.80, 0.83, 0.86), smoothstep(0.55, 0.95, dot(c, vec3(0.333))) * 0.55);      // Satellitenbild aufhellen
  float s = clamp(dot(n, uSunL), 0.0, 1.0); c *= 0.66 + 0.5 * s;
  vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); c = mix(umland(vP.xz), c, smoothstep(2.0, 24.0, min(e.x, e.y)));
  float f = exp(-pow(d / 230.0, 2.0));
  gl_FragColor = vec4(mix(uFog, c, f), 1.0);
}`, extensions: { derivatives: true, shaderTextureLOD: true },
});
const TERR = group(W);
const BODEN = mesh(new T.CircleGeometry(900, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: terrU, defines: terrM.defines, extensions: { shaderTextureLOD: true },
  vertexShader: 'varying vec3 vP; varying vec3 vW; void main(){ vP = position; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn; uniform vec3 uFog; varying vec3 vP; varying vec3 vW;${UMLAND}
void main(){ vec2 q = max(max(vec2(X0, Z0) - vP.xz, vP.xz - vec2(X0, Z0) - vec2(WX, WZ)), 0.0); float d = distance(cameraPosition, vW) * 0.001; gl_FragColor = vec4(mix(uFog, umland(vP.xz), (exp(-pow(d / 230.0, 2.0))) * (1.0 - smoothstep(60.0, 420.0, length(q)))), 1.0); }` }), W, [0, -0.4, 0]); BODEN.renderOrder = -5;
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
const _lc = V(0, 0, 0);
function terrLod() { W.worldToLocal(_lc.copy(camera.position)); for (const k of CH) { const d = Math.max(0, _lc.distanceTo(k.c) - 16), l = d < 45 ? 0 : d < 110 ? 1 : 2; if (l !== k.l) { k.l = l; k.m.geometry = k.G[l]; } } }
// Flugweg über dem Mittelland: Start und Ende in km, Richtung nach +x gedreht (die Alpen liegen dann hinter dem Flugzeug)
const WEG = { a: V(82, 0, -104), b: V(-84, 0, -56) }; WEG.L = WEG.a.distanceTo(WEG.b); WEG.d = WEG.b.clone().sub(WEG.a).normalize(); WEG.th = Math.atan2(WEG.d.z, WEG.d.x);
W.rotation.y = WEG.th; terrU.uSunL.value.copy(SUN).applyAxisAngle(V(0, 1, 0), -WEG.th);
let wegS = 46, wegH = 10.7;
function placeWorld(dt) {   // dt in s; wegS in km
  if (S.play && S.mode !== 'race') wegS += dt * S.now.gs * KT / 1000; if (wegS > WEG.L) wegS = 0;
  wegH = Math.max(2.6, (S.mode === 'race' ? 30000 : S.mode === 'sec' ? S.ft : 24000) * FT / 1000);
  const p = WEG.a.clone().addScaledVector(WEG.d, wegS).applyAxisAngle(V(0, 1, 0), WEG.th); W.position.set(-p.x * 1000, -wegH * 1000, -p.z * 1000); W.updateMatrixWorld(true);
}
