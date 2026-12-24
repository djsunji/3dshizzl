// Feuer, Rauch, Dampf, See und fallendes Wasser. Das Feuer kommt aus dem Gitter in 05-rechnen.js: es färbt Boden und Bäume, setzt die Flammen und
// speist den Rauch. Der Rauch ist ein Volumen (Dejan: Wolken nie aus Kugeln): Dichte und Sonnenlicht werden in eine 3D-Textur gerechnet, der Shader
// läuft mit einem Strahl hindurch und frisst die Ränder mit 3D-Rauschen an.
/* ---------- Feuerkarte für Boden, Bäume und Flammen ---------- */
const FEUER = { F: F0, W: new Float32Array(FN), key: '', heat: new Float32Array(FN) };
const hitze = (F, i, W) => { if (F.st[i] !== 1) return 0; const a = F.t - F.ti[i]; return sstep(-0.1, 0.5, a) * (1 - 0.8 * sstep(1.4, 7, a)) * (1 - sstep(0.25, 0.8, (W[i] + F.w[i]) / NEED)); };
// Anteil der Wucht: vorn am Kopf 1, an den Flanken und hinten klein
const wucht = i => { const x = cellX(i) - 302, z = cellZ(i) - 2, r = Math.hypot(x, z) || 1; return Math.sqrt(rosDir(FIRE_WS, x / r) / headRos(FIRE_WS)); };
/* ---------- Flammen: Bilder mit Rauschen, die sich zur Kamera drehen und mit dem Wind neigen ---------- */
const NFL = COARSE ? 420 : 900, FLAM = (() => {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const aP = new T.InstancedBufferAttribute(new Float32Array(NFL * 4), 4), aS = new T.InstancedBufferAttribute(new Float32Array(NFL * 3), 3); g.setAttribute('aP', aP); g.setAttribute('aS', aS); g.instanceCount = 0;
  const m = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uB: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 aP; attribute vec3 aS; uniform float uT; varying vec2 vU; varying vec3 vS; void main(){ vec3 r = normalize(vec3(cameraPosition.z - aP.z, 0.0, aP.x - cameraPosition.x)); float y = position.y; vec3 w = aP.xyz + r * position.x * aS.x + vec3(0.55 * y * y, y, 0.0) * aS.y; w += vec3(0.0, -0.06, 0.0) * aS.y; vU = vec2(position.x + 0.5, y); vS = vec3(aP.w, aS.z, aS.x / aS.y); vec4 v = viewMatrix * vec4(w, 1.0); v.z += 1.2; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float uT; uniform float uB; varying vec2 vU; varying vec3 vS;
${RAUSCH}
void main(){ vec2 p = vec2((vU.x - 0.5) * vS.z * 3.2, vU.y * 2.6) + vS.x * 17.0; float t = uT * (1.5 + 0.5 * fract(vS.x * 7.0)); float n = fb(vec2(p.x * 1.5, p.y * 1.1 - t * 1.25)), n2 = fb(vec2(p.x * 3.4 + 9.0, p.y * 2.0 - t * 2.3)); float x = abs(vU.x - 0.5) * 2.0;
 float form = (1.0 - pow(x, 2.2)) * (1.0 - 0.15 * vU.y) - vU.y * (0.82 + 0.35 * x), d = form + (n - 0.5) * 1.25 + (n2 - 0.5) * 0.55 - 0.02; d *= smoothstep(0.0, 0.05, vU.y + 0.02); float a = smoothstep(0.02, 0.3, d), k = smoothstep(0.05, 0.85, d);
 vec3 c = mix(vec3(0.72, 0.10, 0.02), vec3(1.0, 0.42, 0.05), smoothstep(0.0, 0.35, k)); c = mix(c, vec3(1.0, 0.78, 0.28), smoothstep(0.3, 0.75, k)); c = mix(c, vec3(1.0, 0.95, 0.72), smoothstep(0.75, 1.0, k) * 0.8); a *= (0.55 + 0.4 * k) * vS.y; if (a < 0.01) discard; gl_FragColor = vec4(c * a * uB, a * 0.72); }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.raycast = () => {}; o.renderOrder = 3; scene.add(o); return { g, m, aP, aS, o };
})();
function flammen() {
  const F = FEUER.F, W = FEUER.W, L = []; for (let i = 0; i < FN; i++) { const h = FEUER.heat[i] = hitze(F, i, W); if (h > 0.1) L.push(i); } L.sort((a, b) => FEUER.heat[b] - FEUER.heat[a]); let n = 0; const P = FLAM.aP.array, Q = FLAM.aS.array;
  for (let r = 0; r < 3 && n < NFL; r++) for (const i of L) { if (n >= NFL) break; const h = FEUER.heat[i]; if (r && h < 0.3 * r) continue; const j = hsh(i, r * 3 + 1), k = hsh(i, r * 3 + 2), x = cellX(i) + (j - 0.5) * 9, z = cellZ(i) + (k - 0.5) * 9, w = wucht(i), H = (3.4 + 11.5 * w * w) * (0.5 + 0.5 * h) * (0.65 + 0.7 * hsh(i, r + 20)) * (hsh(i, r + 60) > 0.86 ? 1.8 : 1); P.set([x, hAt(x, z), z, hsh(i, r + 40)], n * 4); Q.set([3.2 + H * 0.7, H, 0.35 + 0.65 * h], n * 3); n++; }
  FLAM.g.instanceCount = n; FLAM.aP.needsUpdate = FLAM.aS.needsUpdate = true;
}
const _fc = new T.Color(), _fm = new T.Matrix4(), _fp = V(0, 0, 0), _fq = new T.Quaternion(), _fs = V(0, 0, 0);
// Bäume: versengt, verkohlt (ohne Nadeln, also schmaler) oder grün
function baeume() {
  const F = FEUER.F; for (const B of BRANDB) { let neu = false; B.z.forEach((i, j) => { const s = i < 0 ? 0 : F.st[i], a = i < 0 ? 0 : F.t - F.ti[i], k = s === 0 ? (i >= 0 && FEUER.W[i] + F.w[i] > 0.5 ? 1 : 0) : s === 1 ? a < 0.6 ? 2 : a < 2.5 ? 3 : 4 : 4; if (B.k[j] === k) return; B.k[j] = k; neu = true; const c = B.c0, o = j * 3, f = [1, 0.62, 0.8, 0.42, 0.16][k]; B.m.instanceColor.array.set(k < 2 ? [c[o] * f, c[o + 1] * f, c[o + 2] * f] : k === 2 ? [2.1, 0.9, 0.5] : [f * (2.0 + 1.2 * hsh(j, 4)), f * (0.95 + 0.55 * hsh(j, 4)), f * (1.6 + 0.9 * hsh(j, 4))], o); const t = B.L[j], q = k >= 4 ? 0.36 + 0.2 * hsh(j, 9) : k === 3 ? 0.68 : 1; B.m.getMatrixAt(j, _fm); _fm.decompose(_fp, _fq, _fs); _fs.x = _fs.z = t[2] * t[4] * q; B.m.setMatrixAt(j, _fm.compose(_fp, _fq, _fs)); }); if (neu) { B.m.instanceColor.needsUpdate = true; B.m.instanceMatrix.needsUpdate = true; } }
}
function feuerKarte() { const F = FEUER.F, W = FEUER.W, d = FT.d; for (let i = 0; i < FN; i++) { const s = F.st[i], a = F.t - F.ti[i], n = clamp((W[i] + F.w[i]) / NEED, 0, 1); d[i * 4] = s === 0 ? 0 : s === 1 ? 255 * (0.35 + 0.6 * sstep(0, 7, a)) : 245; d[i * 4 + 1] = 255 * Math.max(FEUER.heat[i], s === 1 ? 0.22 * (1 - n) : 0); d[i * 4 + 2] = 255 * (s === 3 ? Math.max(n, 0.35) : n); d[i * 4 + 3] = 255; } FT.t.needsUpdate = true; }

/* ---------- Rauch ---------- */
const RB = { x0: 236, y0: 6, z0: -330, x: 1180, y: 620, z: 660, nx: COARSE ? 72 : 100, ny: COARSE ? 36 : 48, nz: COARSE ? 40 : 56 };
if (renderer.capabilities.isWebGL2) makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1, 1, 0]], { renderer, res: 6 });   // legt das gemeinsame 3D-Rauschen an
const RAUCH = (() => {
  const D3 = T.Data3DTexture || T.DataTexture3D; if (!D3 || !renderer.capabilities.isWebGL2 || !makeVolumenWolke.noise) return null;
  const { nx, ny, nz } = RB, N = nx * ny * nz, tex = new Uint8Array(N * 4), den = new Float32Array(N), od = new Float32Array(N), t = new D3(tex, nx, ny, nz); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  const G0 = new Float32Array(240).map((_, i) => hAt(RB.x0 + i * 5, 0)), boden = x => { const u = clamp((x - RB.x0) / 5, 0, 238.9), i = Math.floor(u); return G0[i] + (G0[i + 1] - G0[i]) * (u - i); };
  // Wärme auf dem Gitter, in vier Stufen verschmiert
  const M = 96, Md = 1024 / M, ox = FG.x0 - 256, oz = -512, LV = [0, 1, 2, 3].map(() => new Float32Array(M * M)), tmp = new Float32Array(M * M);
  const blur = (a, r) => { for (let q = 0; q < 2; q++) { for (let j = 0; j < M; j++) { let s = 0; for (let i = -r; i < M; i++) { if (i + r < M) s += a[j * M + i + r]; if (i - r - 1 >= 0) s -= a[j * M + i - r - 1]; if (i >= 0) tmp[j * M + i] = s / (2 * r + 1); } } for (let i = 0; i < M; i++) { let s = 0; for (let j = -r; j < M; j++) { if (j + r < M) s += tmp[(j + r) * M + i]; if (j - r - 1 >= 0) s -= tmp[(j - r - 1) * M + i]; if (j >= 0) a[j * M + i] = s / (2 * r + 1); } } } };
  const smp = (a, x, z) => { const u = (x - ox) / Md - 0.5, v = (z - oz) / Md - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= M - 1 || j >= M - 1) return 0; const f = u - i, g = v - j, k = j * M + i; return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + M] * (1 - f) + a[k + M + 1] * f) * g; };
  let job = null;
  function start(F, W) {   // Wärme sammeln: auch die frisch gelöschten Zellen qualmen noch
    const a = LV[0]; a.fill(0); for (let i = 0; i < FN; i++) { const s = F.st[i]; if (!s) continue; const al = F.t - F.ti[i], q = s === 1 ? (1 - 0.72 * sstep(2, 9, al)) * (0.35 + 0.9 * wucht(i)) * (1 - 0.7 * clamp((W[i] + F.w[i]) / NEED, 0, 1)) : s === 3 ? 0.16 : s === 2 ? 0.05 : 0.02; const u = Math.floor((cellX(i) - ox) / Md), v = Math.floor((cellZ(i) - oz) / Md); a[v * M + u] += q * (FG.d * FG.d) / (Md * Md); }
    LV[1].set(a); LV[2].set(a); LV[3].set(a); blur(LV[0], 1); blur(LV[1], 2); blur(LV[2], 4); blur(LV[3], 7); job = { k: nz - 1, ph: 0, y: ny - 1 };
  }
  function schritt(nmax) {   // scheibenweise rechnen, damit das Bild nicht stockt
    while (job && nmax-- > 0) {
      if (job.ph === 0) { const k = job.k, z = RB.z0 + (k + 0.5) / nz * RB.z; for (let j = 0; j < ny; j++) { const y = RB.y0 + (j + 0.5) / ny * RB.y; for (let i = 0; i < nx; i++) { const x = RB.x0 + (i + 0.5) / nx * RB.x; let x0 = x, a = 0; const id = (k * ny + j) * nx + i; if (y < boden(x) - 6) { den[id] = 0; continue; } for (let q = 0; q < 5; q++) { a = Math.max(0, y - boden(x0)); x0 = lerp(x0, x - drift(a, FIRE_WS), 0.7); } const zs = z * (1 - 0.00035 * a); const l = clamp(Math.log2(Math.max(1, a / 16)), 0, 2.999), li = Math.floor(l), f = l - li, w = lerp(smp(LV[li], x0, zs), smp(LV[li + 1], x0, zs), f), ob = 1 - sstep(330, 600, a); den[id] = clamp(w * (1.25 + 0.0045 * a) * ob * sstep(-4, 5, a), 0, 1); } } if (--job.k < 0) { job.ph = 1; od.fill(0); } }
      else { const j = job.y, ny1 = j + 1, dy = RB.y / ny, sx = SUN.x / SUN.y * dy / (RB.x / nx), sz = SUN.z / SUN.y * dy / (RB.z / nz), len = dy / SUN.y; for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const id = (k * ny + j) * nx + i; let o = 0; if (ny1 < ny) { const u = i + sx, v = k + sz, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, get = (p, q) => p < 0 || q < 0 || p >= nx || q >= nz ? 0 : od[(q * ny + ny1) * nx + p]; o = (get(a, b) * (1 - f) + get(a + 1, b) * f) * (1 - g) + (get(a, b + 1) * (1 - f) + get(a + 1, b + 1) * f) * g; } const e = o + den[id] * len * 0.010; od[id] = e; tex[id * 4] = 255 * den[id]; tex[id * 4 + 1] = 255 * Math.exp(-o - den[id] * len * 0.004); tex[id * 4 + 3] = 255; } if (--job.y < 0) { job = null; t.needsUpdate = true; } }
    }
    return !job;
  }
  const U = { tS: { value: t }, tN: { value: makeVolumenWolke.noise }, uMin: { value: V(RB.x0, RB.y0, RB.z0) }, uExt: { value: V(RB.x, RB.y, RB.z) }, uT: { value: 0 }, uVP: { value: new T.Matrix4() }, uFw: { value: V(0, 0, 1) }, uOp: { value: 1 }, uHim: skyU.uHor };
  const fs = `precision highp sampler3D; uniform sampler3D tS; uniform sampler3D tN; uniform vec3 uMin; uniform vec3 uExt; uniform float uT; uniform mat4 uVP; uniform vec3 uFw; uniform float uA; uniform float uE; uniform float uOp; uniform vec3 uHim; varying vec3 vP;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){ vec3 ro = cameraPosition, rd = normalize(vP - ro), a = (uMin - ro) / rd, b = (uMin + uExt - ro) / rd, mn = min(a, b), mx = max(a, b); float c = max(dot(rd, uFw), 0.02), tn = max(max(max(mn.x, mn.y), max(mn.z, 0.0)), uA / c), tf = min(min(min(mx.x, mx.y), mx.z), uE / c); if (tf <= tn) discard;
 const int N = ${COARSE ? 54 : 84}; float gr = max(${COARSE ? '9.0' : '6.0'}, (tf - tn) / float(N)), t = tn + gr * h12(gl_FragCoord.xy + fract(uT) * 0.0), Tr = 1.0, th = -1.0; vec3 col = vec3(0.0);
 for (int i = 0; i < N; i++) { if (t > tf || Tr < 0.02) break; vec3 p = ro + rd * t; vec4 g = texture(tS, (p - uMin) / uExt); float dt = gr;
  if (g.r > 0.012) { float s = min(1.0, g.r * 1.15); vec3 q = p * 0.0088 - vec3(uT * 0.05, uT * 0.052, 0.0); float nz = texture(tN, q).r * 0.58 + texture(tN, q * 2.35 + 0.37 - vec3(0.0, uT * 0.03, 0.0)).r * 0.28; if (gr < 14.0) nz += texture(tN, q * 5.6 + 0.71 - vec3(0.0, uT * 0.07, 0.0)).r * 0.14; else nz += 0.07;
   float d = clamp((nz - (1.0 - s) * 0.82) / max(s, 0.08) * 1.5, 0.0, 1.0) * (0.25 + 0.75 * s);
   if (d > 0.004) { if (th < 0.0) th = t; float hoch = clamp((p.y - uMin.y) / 420.0, 0.0, 1.0); vec3 hell = mix(vec3(0.83, 0.79, 0.74), vec3(0.93, 0.92, 0.91), hoch), dunk = mix(vec3(0.27, 0.245, 0.23), vec3(0.47, 0.475, 0.49), hoch), k = mix(dunk, hell, clamp(g.g * 1.12 - 0.05 + (nz - 0.5) * 0.35, 0.0, 1.0)); k += vec3(0.75, 0.24, 0.04) * smoothstep(0.35, 1.0, g.r) * (1.0 - smoothstep(0.0, 0.17, hoch)) * 0.32; k = mix(k, uHim, 0.16 * smoothstep(300.0, 2600.0, t));
    float al = 1.0 - exp(-d * dt * 0.034); col += Tr * al * k; Tr *= 1.0 - al; } }
  t += dt; }
 float al = (1.0 - Tr) * uOp; if (al < 0.004 || th < 0.0) discard; vec4 cp = uVP * vec4(ro + rd * th, 1.0); gl_FragDepth = clamp(cp.z / cp.w * 0.5 + 0.5, 0.0, 1.0); gl_FragColor = vec4(col * uOp, al); }`;
  const geo = new T.BoxGeometry(RB.x, RB.y, RB.z); geo.translate(RB.x0 + RB.x / 2, RB.y0 + RB.y / 2, 0); const teil = o => { const m = new T.ShaderMaterial({ uniforms: Object.assign({ uA: { value: 0 }, uE: { value: 1e6 } }, U), vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: fs, transparent: true, depthWrite: false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }), k = new T.Mesh(geo, m); k.frustumCulled = false; k.raycast = () => {}; k.renderOrder = o; scene.add(k); return k; };
  const hin = teil(2), vor = teil(6), fw = V(0, 0, 0); // hinter und vor dem Hubschrauber
  return { start, schritt, U, hin, vor, den, get frei() { return !job; },
    bild(tm, p, an) { hin.visible = vor.visible = an; if (!an) return; U.uT.value = tm % 4000; camera.updateMatrixWorld(); camera.getWorldDirection(fw); U.uFw.value.copy(fw); U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const d = Math.max(0, p.clone().sub(camera.position).dot(fw)); hin.material.uniforms.uA.value = d; vor.material.uniforms.uE.value = d; vor.visible = d > 1; } };
})();
// Feuer auf den Stand bringen: F Zustand, W zusätzliches Wasser aus dem laufenden Abwurf
let rauchT = -1e9, rauchF = '';
function feuerSync(F, W, key, sofort) {
  if (key !== FEUER.key) { FEUER.key = key; FEUER.F = F; FEUER.W = W; flammen(); feuerKarte(); baeume(); dirty = true; }
  if (!RAUCH) return; const n = performance.now(); if (sofort) RAUCH.schritt(1e4); if (rauchF !== key && RAUCH.frei && (sofort || n - rauchT > 1800)) { rauchF = key; rauchT = n; RAUCH.start(F, W); } RAUCH.schritt(sofort ? 1e4 : 7);
}

/* ---------- Dampf: kleines Volumen entlang der Linie, auf die das Wasser fiel ---------- */
const DAMPF = (() => {
  if (!RAUCH) return null; const U = { tN: { value: makeVolumenWolke.noise }, uA: { value: V(0, 0, 0) }, uB: { value: V(0, 0, 0) }, uR: { value: 5 }, uK: { value: 0 }, uT: { value: 0 }, uVP: RAUCH.U.uVP }, m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D tN; uniform vec3 uA; uniform vec3 uB; uniform float uR; uniform float uK; uniform float uT; uniform mat4 uVP; varying vec3 vP; uniform vec3 uMn; uniform vec3 uMx;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){ vec3 ro = cameraPosition, rd = normalize(vP - ro), a = (uMn - ro) / rd, b = (uMx - ro) / rd, mn = min(a, b), mx = max(a, b); float tn = max(max(mn.x, mn.y), max(mn.z, 0.0)), tf = min(min(mx.x, mx.y), mx.z); if (tf <= tn) discard; float dt = (tf - tn) / 34.0, t = tn + dt * h12(gl_FragCoord.xy), Tr = 1.0, th = -1.0; vec3 col = vec3(0.0), ab = uB - uA;
 for (int i = 0; i < 34; i++) { vec3 p = ro + rd * t; float u = clamp(dot(p - uA, ab) / dot(ab, ab), 0.0, 1.0); vec3 e = p - uA - ab * u; e.y *= 0.75; float s = 1.0 - length(e) / uR; if (s > 0.0) { s = smoothstep(0.0, 0.8, s); vec3 q = p * 0.035 - vec3(uT * 0.09, uT * 0.12, 0.0); float n = texture(tN, q).r * 0.6 + texture(tN, q * 2.4 + 0.3).r * 0.4, d = clamp((n - (1.0 - s) * 0.85) / max(s, 0.1) * 1.5, 0.0, 1.0); if (d > 0.01) { if (th < 0.0) th = t; float al = 1.0 - exp(-d * dt * 0.22 * uK); vec3 k = mix(vec3(0.68, 0.70, 0.73), vec3(0.97), clamp(n * 0.7 + 0.35 * e.y / uR + 0.25, 0.0, 1.0)); col += Tr * al * k; Tr *= 1.0 - al; } } t += dt; }
 float al = 1.0 - Tr; if (al < 0.004) discard; vec4 cp = uVP * vec4(ro + rd * th, 1.0); gl_FragDepth = clamp(cp.z / cp.w * 0.5 + 0.5, 0.0, 1.0); gl_FragColor = vec4(col, al); }` });
  U.uMn = { value: V(0, 0, 0) }; U.uMx = { value: V(1, 1, 1) }; const o = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); o.frustumCulled = false; o.raycast = () => {}; o.renderOrder = 5; o.visible = false; scene.add(o);
  // A, B: Enden der Linie am Boden; alt: Sekunden seit dem Auftreffen
  return { o, set(A, B, alt, tm) { o.visible = alt > 0 && alt < 22; if (!o.visible) return; const q = V(3.2 * alt, 2.2 * alt + 1, 0), r = 4 + 1.5 * Math.min(alt, 12); U.uA.value.copy(A).add(q); U.uB.value.copy(B).add(q); if (A.distanceTo(B) < 1) U.uB.value.x += 1; U.uR.value = r; U.uK.value = sstep(0, 1.2, alt) * Math.exp(-alt / 7); U.uT.value = tm; const a = U.uMn.value.copy(U.uA.value).min(U.uB.value).addScalar(-r * 1.4), b = U.uMx.value.copy(U.uA.value).max(U.uB.value).addScalar(r * 1.4); o.position.copy(a).add(b).multiplyScalar(0.5); o.scale.copy(b).sub(a); } };
})();

/* ---------- See: Wellen, Spiegelung des Himmels, Abwind des Rotors ---------- */
const SEE = (() => {
  const n = 160, m = 26, P = [], A = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const w = i / n * TAU, r = 1.09 * j / m, u = lakeR(LAKE.x + Math.cos(w) * LAKE.rx, LAKE.z + Math.sin(w) * LAKE.rz); P.push(LAKE.x + Math.cos(w) * LAKE.rx * r / u, LAKE.y, LAKE.z + Math.sin(w) * LAKE.rz * r / u); A.push(r); if (j) { const a = (j - 1) * n + i, b = (j - 1) * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); const U = { uT: { value: 0 }, uTop: skyU.uTop, uHor: skyU.uHor, uSun: { value: SUN }, uW: { value: V(0, 0, 0) }, uK: { value: V(0, 0, 0) }, uPx: BODU.uPx };
  const o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: true, side: T.DoubleSide, vertexShader: 'attribute float aR; varying float vR; varying vec3 vW; void main(){ vR = aR; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uW; uniform vec3 uK; uniform float uPx; varying float vR; varying vec3 vW;
${RAUSCH}
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f); float a = h21(i), b = h21(i + vec2(1.0, 0.0)), c = h21(i + vec2(0.0, 1.0)), e = h21(i + vec2(1.0, 1.0)), k = a - b - c + e; return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d * (vec2(b - a, c - a) + k * u.yx)); }
void main(){ vec2 p = vW.xz; vec3 e = cameraPosition - vW; float D = length(e), px = D * uPx; vec3 v = e / D; vec2 g = vec2(0.0); float t = uT;
 g += nd(p * vec2(0.22, 0.13) - vec2(t * 0.55, 0.0)).yz * 0.05 * (1.0 - smoothstep(1.0, 5.0, px)); g += nd(p * vec2(0.75, 0.45) - vec2(t * 1.1, t * 0.2)).yz * 0.055 * (1.0 - smoothstep(0.3, 1.6, px)); g += nd(p * vec2(2.3, 1.6) - vec2(t * 1.9, -t * 0.4)).yz * 0.045 * (1.0 - smoothstep(0.1, 0.6, px));
 vec2 q = p - uW.xy; float r = length(q), wk = uW.z * smoothstep(26.0, 7.0, r) * smoothstep(0.0, 4.0, r), sch = 0.0; if (wk > 0.0) { vec2 d = q / max(r, 0.1); float a = atan(q.y, q.x), s = sin(r * 2.1 - t * 9.0 + 2.0 * vn(vec2(a * 5.0, r * 0.3))); g += d * s * 0.16 * wk; float n = fb(vec2(a * 14.0, r * 0.55 - t * 3.2)); sch = wk * smoothstep(0.5, 0.78, n) * 0.55; }
 vec2 q2 = p - uK.xy; float r2 = length(q2); if (uK.z > 0.0 && r2 < 14.0) { g += q2 / max(r2, 0.1) * sin(r2 * 4.0 - t * 7.0) * 0.16 * uK.z * exp(-r2 * 0.28); sch = max(sch, uK.z * smoothstep(1.9, 0.8, abs(r2 - 0.9)) * 0.6 * vn(vec2(atan(q2.y, q2.x) * 6.0, t * 3.0))); }
 vec3 n = normalize(vec3(-g.x, 1.0, -g.y)), rf = reflect(-v, n); rf.y = abs(rf.y); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(v, n), 0.0), 5.0); vec3 hi = mix(uHor, uTop, pow(clamp(rf.y, 0.0, 1.0), 0.5)); float berg = smoothstep(0.02, 0.17, rf.y + 0.03 * vn(p * 0.05)); hi = mix(vec3(0.20, 0.28, 0.24), hi, berg);
 float ti = smoothstep(1.0, 0.55, vR); vec3 w = mix(vec3(0.24, 0.36, 0.31), vec3(0.045, 0.16, 0.20), ti); w *= 0.92 + 0.16 * fb(p * 0.02 + t * 0.01); vec3 c = mix(w, hi, clamp(fr * 1.05 + 0.03, 0.0, 0.85)); c += vec3(1.0, 0.95, 0.85) * pow(max(dot(rf, uSun), 0.0), 260.0) * 1.3; c = mix(c, vec3(0.90, 0.94, 0.95), clamp(sch, 0.0, 0.85));
 float al = smoothstep(1.03, 0.985, vR + 0.012 * vn(p * 0.5)) * mix(0.62, 1.0, smoothstep(1.0, 0.86, vR)); if (al < 0.01) discard; gl_FragColor = vec4(c, al); }` })); o.renderOrder = 0; o.raycast = () => {}; scene.add(o); return { o, U };
})();

/* ---------- Fallendes Wasser: jedes Paket ein zerrissener Schleier, der sich mit der Fallhöhe öffnet ---------- */
const FALLH = (() => { const a = [0]; for (let k = 1; k <= 1200; k++) { let h = a[k - 1]; const t = k * 0.01; for (let i = 0; i < 4; i++) h += (t - fallT(h)) / (1 / VT + 0.55 / 6 * Math.exp(-h / 6)); a.push(h); } return t => { const u = clamp(t / 0.01, 0, 1199), i = Math.floor(u); return a[i] + (a[i + 1] - a[i]) * (u - i); }; })();
const NW = 330, WASSER = (() => {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const aP = new T.InstancedBufferAttribute(new Float32Array(NW * 4), 4), aD = new T.InstancedBufferAttribute(new Float32Array(NW * 4), 4), aS = new T.InstancedBufferAttribute(new Float32Array(NW * 2), 2); g.setAttribute('aP', aP); g.setAttribute('aD', aD); g.setAttribute('aS', aS); g.instanceCount = 0;
  const m = new T.ShaderMaterial({ uniforms: {}, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 aP; attribute vec4 aD; attribute vec2 aS; varying vec2 vU; varying vec3 vK; void main(){ vec3 e = normalize(cameraPosition - aP.xyz), d = normalize(aD.xyz); d = normalize(d - e * dot(d, e) * 0.98); vec3 r = normalize(cross(d, e)); vec3 w = aP.xyz + r * position.x * aS.x + d * position.y * aD.w; vU = position.xy + 0.5; vK = vec3(aP.w, aS.y, aD.w / aS.x); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
    fragmentShader: `varying vec2 vU; varying vec3 vK;
${RAUSCH}
void main(){ vec2 q = vU - 0.5; float x = abs(q.x) * 2.0, y = abs(q.y) * 2.0; vec2 p = vec2(q.x * 7.0, q.y * vK.z * 1.6) + vK.x * 31.0; float n = fb(p), n2 = fb(p * vec2(3.1, 1.3) + 4.0), f = (1.0 - x * x) * (1.0 - y * y), a = smoothstep(0.32, 0.95, f * 0.75 + n * 0.5 + (n2 - 0.5) * 0.7) * smoothstep(0.0, 0.25, f) * vK.y; if (a < 0.006) discard; vec3 c = mix(vec3(0.66, 0.77, 0.84), vec3(0.98, 0.99, 1.0), clamp(n2 * 0.9 + 0.25 - q.x * 0.35, 0.0, 1.0)); gl_FragColor = vec4(c * a, a); }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.raycast = () => {}; o.renderOrder = 4; scene.add(o); return { g, aP, aD, aS, o };
})();
function wasserStep(R, t) {
  let n = 0; const P = WASSER.aP.array, D = WASSER.aD.array, Q = WASSER.aS.array, ws = R.o.ws * KTM; if (R.pk) for (let i = 0; i < R.pk.length; i++) { const p = R.pk[i], a = t - p.t; if (a < 0 || a > p.tf + 0.15) continue; const H = FALLH(a), k = TAUV * (1 - Math.exp(-a / TAUV)), dr = ws * Math.max(0, a - k), s = 0.55 + 0.42 * Math.min(1, a * 1.4) * sigA(H), v = Math.exp(-a / TAUV), dx = p.us * v + ws * (1 - v), dz = p.ul * v, dy = -Math.min(VT, 4 + 8 * a);
    for (let j = 0; j < 3 && n < NW; j++) { const e = hsh(i, j) - 0.5, f = hsh(i, j + 5) - 0.5, y = p.h0 - H - 0.3 + f * (0.3 + 0.12 * H); if (y < hAt(p.x0, p.z0) - 25) continue; P.set([p.x0 + p.us * k + dr + e * s * 0.5, y, p.z0 + p.ul * k + f * s * 1.5, hsh(i, j + 9)], n * 4); D.set([dx, dy, dz, 1.6 + 0.24 * H + s * 0.8], n * 4); Q.set([s * 1.9, clamp(0.86 - 0.011 * H, 0.14, 0.8) * (0.45 + 0.55 * p.l0 / R.pk[0].l0) * (1 - sstep(p.tf - 0.1, p.tf + 0.15, a))], n * 2); n++; } }
  WASSER.g.instanceCount = n; WASSER.o.visible = n > 0; if (n) WASSER.aP.needsUpdate = WASSER.aD.needsUpdate = WASSER.aS.needsUpdate = true;
}
