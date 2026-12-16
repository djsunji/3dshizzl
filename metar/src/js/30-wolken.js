// Wolken aus dem Bericht: Schichten aus waagrechten Scheiben (Rauschen mit Schwelle = Bedeckungsgrad), Cumulonimbus und
// Towering Cumulus als Türme aus weichen Ballen, Niederschlag um die Kamera, Regenschleier unter Schauern, Blitze.

/* ---------- Schichten ---------- */
const SLICE_FS = `${ATMO_GL}
uniform vec4 uLb; uniform vec4 uLb2; uniform float uS; uniform float uA;
varying vec3 vW;
float cloudNv(vec2 xz, vec4 l, vec4 a){
  vec2 q = xz * a.x + a.yz;
  if (l.w > 1.5) { vec2 r = vec2(q.x * 0.35 + q.y * 0.12, q.y * 1.6 - q.x * 0.2); return texture2D(tN, r).b * 0.8 + texture2D(tN, q * 2.1).g * 0.2; }
  return texture2D(tN, q).r * 0.72 + texture2D(tN, q * 2.73 + vec2(0.37, 0.61)).g * 0.28;
}
void main(){
  vec4 l = uLb; float s = uS, k = l.w;
  float n = cloudNv(vW.xz, l, uLb2), need;
  if (l.z < 0.0) need = s < 0.45 ? -1.0 : 0.2 + 0.45 * (s - 0.45);                       // bedeckt: oben etwas beulig
  else if (k > 1.5) need = l.z;                                                           // Cirrus
  else if (k > 0.5) need = l.z + (0.95 - l.z) * 0.62 * pow(s, 1.35);                      // Cumulus: Kuppeln
  else { float u = max(0.0, s - 0.65) / 0.35; need = l.z + u * (0.07 + 0.16 * texture2D(tN, vW.xz * 0.37).g); } // Schichtwolke: oben beulig
  float d = smoothstep(need, need + (k > 0.5 && k < 1.5 ? 0.045 : 0.08), n);
  if (d < 0.01) discard;
  float sunUp = smoothstep(-0.05, 0.25, uSun.y);
  vec3 base = mix(vec3(0.72, 0.75, 0.8), vec3(0.42, 0.46, 0.52), uLb2.w);
  vec3 col = mix(base, vec3(1.0), pow(s, cameraPosition.y > l.y ? 0.3 : 0.75));
  vec3 lit = uAmb * 1.12 + uSunC * sunUp * (0.22 + 0.78 * s) * (k > 1.5 ? 1.0 : 0.85);
  col *= lit;
  vec3 v = normalize(vW - cameraPosition);
  col += uSunC * pow(max(dot(v, uSun), 0.0), 10.0) * 0.35 * (1.0 - d) * sunUp;
  col += mix(uFogC, vec3(1.0, 0.62, 0.32), 0.5) * uNight * (1.0 - s) * 0.07 * step(l.x, uGround + 1.5);
  col += vec3(0.8, 0.85, 1.0) * uFlash * (0.5 + 0.5 * (1.0 - s)) * step(k, 1.5);
  col = fogged(col, vW);
  gl_FragColor = vec4(col, d * uA);
}`;
const SLICE_VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const sliceGeo = new T.PlaneGeometry(240, 240, 1, 1); sliceGeo.rotateX(-Math.PI / 2);
const SKY = new T.Group(); scene.add(SKY);
let LAYERS = [];   // { base, top, cov, kind, sc, ox, oz, thr, dark, slices: [mesh], A }
function clearLayers() { for (const L of LAYERS) for (const m of L.slices) { SKY.remove(m); m.material.dispose(); } LAYERS = []; }
function addLayer(o) {
  const N = o.kind === 2 ? 3 : o.kind === 1 ? 9 : o.top - o.base > 0.8 ? 9 : 6;
  const A = o.kind === 2 ? 0.5 : o.cov >= 0.999 ? 0.997 : 0.985, a = 1 - Math.pow(1 - A, 1 / N);
  const L = Object.assign({ slices: [], N }, o); L.thr = thrFor(o.cov, o.kind);
  for (let i = 0; i < N; i++) {
    const s = N === 1 ? 0 : i / (N - 1);
    const m = new T.Mesh(sliceGeo, new T.ShaderMaterial({
      uniforms: share({ uLb: { value: new T.Vector4(L.base, L.top, L.thr, L.kind) }, uLb2: { value: new T.Vector4(L.sc, L.ox, L.oz, L.dark) }, uS: { value: s }, uA: { value: a } }, ...ALL_U),
      vertexShader: SLICE_VS, fragmentShader: SLICE_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
    m.position.y = L.base + (L.top - L.base) * s; m.frustumCulled = false; m.userData.s = s; L.slices.push(m); SKY.add(m);
  }
  LAYERS.push(L);
  return L;
}
// gleiche Rechnung wie im Shader: Wolkendichte 0 … 1 an einem Punkt
function cloudDensity(p) {
  let best = 0;
  for (const L of LAYERS) {
    if (p.y < L.base - 0.005 || p.y > L.top + 0.005) continue;
    const s = clamp((p.y - L.base) / Math.max(0.01, L.top - L.base), 0, 1), n = cloudNJs(p.x, p.z, L);
    let need;
    if (L.thr < 0) need = s < 0.45 ? -1 : 0.2 + 0.45 * (s - 0.45);
    else if (L.kind === 2) need = L.thr;
    else if (L.kind === 1) need = L.thr + (0.95 - L.thr) * 0.62 * Math.pow(s, 1.35);
    else { const u = Math.max(0, s - 0.65) / 0.35; need = L.thr + u * (0.07 + 0.16 * texN(p.x * 0.37, p.z * 0.37, 1)); }
    const d = smooth(n, need, need + (L.kind === 1 ? 0.045 : 0.08)) * (L.kind === 2 ? 0.5 : 1);
    best = Math.max(best, d);
  }
  for (const c of TOWERS) if (c.vol) best = Math.max(best, smooth(tvShapeJs(c, p.x - c.x, p.y - c.base, p.z - c.z), 0.45, 0.9));
  for (const c of TOWERS) for (const b of c.balls) { const dx = (p.x - b[0]) / b[3], dy = (p.y - b[1]) / b[4], dz = (p.z - b[2]) / b[5], r = dx * dx + dy * dy + dz * dz; if (r < 0.7) best = Math.max(best, smooth(1 - r, 0.3, 0.7)); }
  return best;
}
// Reihenfolge beim Zeichnen: die Scheiben, die von der Kamera am weitesten weg liegen (in der Höhe), zuerst
function sortSlices() {
  const y = camera.position.y, all = [];
  for (const L of LAYERS) for (const m of L.slices) { m.position.x = Math.round(camera.position.x); m.position.z = Math.round(camera.position.z); all.push(m); }
  all.sort((a, b) => Math.abs(b.position.y - y) - Math.abs(a.position.y - y));
  all.forEach((m, i) => { m.renderOrder = 20 + i; });
  let k = 20 + all.length; for (const c of TOWERS) {
    c.mesh.renderOrder = k++;
    // Volumenwolke: von aussen die Vorderseite der Hülle zeichnen (sonst verdeckt das Gelände die Rückseite), von innen die Rückseite
    if (c.vol) { const u = c.mesh.material.uniforms, q = camera.position.clone().sub(u.uO.value), m = 0.05;
      const inside = q.x > u.uBMin.value.x - m && q.x < u.uBMax.value.x + m && q.y > u.uBMin.value.y - m && q.y < u.uBMax.value.y + m && q.z > u.uBMin.value.z - m && q.z < u.uBMax.value.z + m;
      const sd = inside ? T.BackSide : T.FrontSide; if (c.mesh.material.side !== sd) { c.mesh.material.side = sd; c.mesh.material.needsUpdate = true; } }
  }
}

/* ---------- Türme: Cumulonimbus (mit Amboss an der Tropopause) und Towering Cumulus ---------- */
const PUFF_GEO = new T.IcosahedronGeometry(1, 2);
const PUFF_VS = `attribute float aShade; uniform float uT; varying vec3 vN; varying vec3 vW; varying float vSh;
float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
void main(){ vec3 seed = instanceMatrix[3].xyz * 1.7;
  float b = n3(position * 2.1 + seed + vec3(0.0, uT * 0.03, 0.0)) * 0.65 + n3(position * 4.7 + seed.zxy) * 0.35;
  vec4 w = modelMatrix * instanceMatrix * vec4(position * (0.84 + 0.34 * b), 1.0);
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vW = w.xyz; vSh = aShade; gl_Position = projectionMatrix * viewMatrix * w; }`;
const PUFF_FS = `${ATMO_GL}
varying vec3 vN; varying vec3 vW; varying float vSh;
void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float ndl = dot(n, uSun), nv = abs(dot(n, v));
  float sunUp = smoothstep(-0.05, 0.25, uSun.y);
  vec3 base = mix(vec3(0.24, 0.27, 0.32), vec3(1.0), smoothstep(0.0, 0.95, vSh));
  vec3 c = base * (uAmb * 1.1 + uSunC * sunUp * (0.25 + 0.75 * max(ndl, 0.0)));
  c += uSunC * pow(1.0 - nv, 3.0) * 0.25 * sunUp;
  c += vec3(0.8, 0.85, 1.0) * uFlash * 1.2 * (1.2 - vSh);
  c = fogged(c, vW);
  gl_FragColor = vec4(c, smoothstep(0.05, 0.55, nv)); }`;
const puffMat = new T.ShaderMaterial({ uniforms: share({}, ...ALL_U), vertexShader: PUFF_VS, fragmentShader: PUFF_FS, transparent: true, depthWrite: false });
let TOWERS = [];   // { mesh, balls: [[x, y, z, rx, ry, rz, shade]], cb, x, z, base }
function clearTowers() { for (const c of TOWERS) { SKY.remove(c.mesh); c.mesh.geometry.dispose(); if (c.vol) c.mesh.material.dispose(); if (c.shaft) { SKY.remove(c.shaft); c.shaft.geometry.dispose(); } } TOWERS = []; }
function addTower(x, z, base, cb, seed, rain, windDir) {
  if (VOL_OK) return addVolTower(x, z, base, cb, seed, rain, windDir);
  const R = rngJ(seed), balls = [], put = (px, py, pz, sx, sy, sz, sh) => balls.push([px, py, pz, sx, sy, sz, sh]);
  const wd = ((windDir || 250) + 180) * DEG, ux = Math.sin(wd), uz = -Math.cos(wd);   // windabwärts
  const top = cb ? 10.6 + R() * 1.2 : base + 2.6 + R() * 1.6, H = top - base;
  // Umriss: Radius über der Höhe (CB unten breit, in der Mitte am breitesten, oben etwas schmaler; TCU spitzer)
  const rad = u => cb ? 2.3 + 1.5 * Math.sin(Math.PI * Math.min(u / 1.2, 1)) - 0.5 * smooth(u, 0.7, 1) : 1.5 - 0.7 * u * u;
  const lean = cb ? 0.09 : 0.05, ctr = u => [x + ux * lean * u * H, z + uz * lean * u * H];
  // Schale aus Ballen, oben quellend (Blumenkohl), ein paar Ballen innen gegen Durchsicht
  const dy = cb ? 0.5 : 0.42, nR = Math.ceil(H / dy);
  for (let j = 0; j <= nR; j++) {
    const u = j / nR, r = rad(u), [cx, cz] = ctr(u), y = base + 0.25 + u * (H - 0.5), n = Math.max(5, Math.round(TAU * r / (cb ? 0.95 : 0.8)));
    for (let k = 0; k < n; k++) {
      const a = (k + R() * 0.6) / n * TAU, rr = r * (0.78 + R() * 0.2), s = (cb ? 0.85 : 0.6) * (0.75 + R() * 0.5) * (0.8 + 0.4 * u);
      put(cx + Math.cos(a) * rr, y + (R() - 0.5) * dy * 0.6, cz + Math.sin(a) * rr, s, s * 0.9, s, 0.2 + 0.8 * Math.pow(u, 0.8));
    }
    if (j % 2 === 0) put(cx, y, cz, r * 0.75, dy * 1.3, r * 0.75, 0.15 + 0.6 * u);
  }
  // Kuppe: CB mit überschiessender Kuppe, TCU mit runden Quellköpfen
  { const [cx, cz] = ctr(1), r = cb ? 1.6 : rad(1) * 1.1;
    for (let i = 0; i < (cb ? 18 : 14); i++) { const a = R() * TAU, q = Math.sqrt(R()), s = (cb ? 0.8 : 0.55) * (0.8 + R() * 0.5);
      put(cx + Math.cos(a) * q * r, top + (cb ? 0.3 : -0.1) + (1 - q * q) * (cb ? 0.7 : 0.5), cz + Math.sin(a) * q * r, s, s * 0.85, s, 1); } }
  // flache, dunkle Basis
  { const r = rad(0) * 1.1;
    for (let i = 0; i < (cb ? 26 : 12); i++) { const a = R() * TAU, q = Math.sqrt(R()) * r, s = (cb ? 1.2 : 0.8) * (0.8 + R() * 0.4);
      put(x + Math.cos(a) * q, base + s * 0.25, z + Math.sin(a) * q, s * 1.2, s * 0.3, s * 1.2, 0.0); } }
  if (cb) {
    // Amboss an der Tropopause: flach, windabwärts 15–20 km ausgezogen
    const [cx, cz] = ctr(0.9);
    for (let i = 0; i < 150; i++) {
      const u = Math.pow(R(), 0.8), along = -2.5 + u * 18, half = 2.6 + u * 5.5, side = (R() * 2 - 1) * half * (1 - 0.25 * R());
      const th = 1.3 - 0.8 * u, y = top - 0.55 - R() * th * 0.6 + 0.15 * u, s = 1.3 + R() * 1.1;
      put(cx + ux * along + uz * side, y, cz + uz * along - ux * side, s * 1.35, s * 0.28, s * 1.35, 0.8 + R() * 0.2);
    }
  }
  const im = new T.InstancedMesh(PUFF_GEO, puffMat, balls.length), o = new T.Object3D(), sh = new Float32Array(balls.length);
  balls.forEach((b, i) => { o.position.set(b[0], b[1], b[2]); o.scale.set(b[3], b[4], b[5]); o.rotation.set(0, b[0] * 1.7 + b[2], 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); sh[i] = b[6]; });
  im.geometry = PUFF_GEO.clone(); im.geometry.setAttribute('aShade', new T.InstancedBufferAttribute(sh, 1));
  im.frustumCulled = false; SKY.add(im);
  const c = { mesh: im, balls, cb, x, z, base, top };
  if (rain) { c.shaft = rainShaft(x + ux * (cb ? 0.6 : 0.2), z + uz * (cb ? 0.6 : 0.2), base, cb ? 2.6 : 1.2, rain, cb ? 2.2 : 1); SKY.add(c.shaft); }
  TOWERS.push(c); return c;
}
function rngJ(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* ---------- Regen- und Schneeschleier unter Schauern (von weitem sichtbar) ---------- */
const SHAFT_FS = `${ATMO_GL}
uniform float uSnow; uniform float uDens; varying vec3 vW; varying vec2 vUv;
void main(){
  float st = texture2D(tN, vec2(vUv.x * 6.0, vUv.y * 0.6 + uT * (uSnow > 0.5 ? 0.02 : 0.12))).g;
  float a = min(0.85, (0.22 + 0.25 * st) * uDens) * smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x) * smoothstep(1.0, 0.5, vUv.y) * (0.6 + 0.4 * vUv.y);
  vec3 c = mix(vec3(0.5, 0.54, 0.6) / uDens, vec3(0.85, 0.87, 0.9), uSnow) * (uAmb * 1.2 + uSunC * 0.3);
  c += vec3(0.8, 0.85, 1.0) * uFlash * 0.6;
  gl_FragColor = vec4(mix(c, fogged(c, vW), 1.0 / uDens), a);
}`;
const shaftMats = [];
function rainShaft(x, z, base, r, pr, dens) {
  const g = new T.CylinderGeometry(r * 0.8, r * 1.25, 1, 24, 1, true); g.translate(0, 0.5, 0);
  const m = new T.ShaderMaterial({ uniforms: share({ uSnow: { value: pr.k === 'snow' ? 1 : 0 }, uDens: { value: dens || 1 } }, ...ALL_U), transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: SHAFT_FS });
  const msh = new T.Mesh(g, m); const g0 = terrKm(x, -z); msh.position.set(x, g0, z); msh.scale.set(1, Math.max(0.1, base - g0), 1); msh.renderOrder = 15; return msh;
}

/* ---------- Niederschlag um die Kamera ---------- */
const NPR = LOWGPU ? 2200 : 4200, BOX = 0.24;
const precGeo = new T.BufferGeometry();
{
  const seed = new Float32Array(NPR * 2 * 3), end = new Float32Array(NPR * 2), R = rngJ(99);
  for (let i = 0; i < NPR; i++) { const a = R(), b = R(), c = R(); for (const e of [0, 1]) { const k = i * 2 + e; seed[k * 3] = a; seed[k * 3 + 1] = b; seed[k * 3 + 2] = c; end[k] = e; } }
  precGeo.setAttribute('position', new T.BufferAttribute(seed, 3)); precGeo.setAttribute('aEnd', new T.BufferAttribute(end, 1));
}
const precU = share({ uVel: { value: V(0, -0.006, 0) }, uLen: { value: 0.03 }, uBox: { value: BOX }, uTop: { value: 1 }, uPA: { value: 0.4 }, uPC: { value: new T.Color(0.8, 0.83, 0.88) }, uNum: { value: 1 } }, ...ALL_U);
const precMat = new T.ShaderMaterial({ uniforms: precU, transparent: true, depthWrite: false,
  vertexShader: `uniform vec3 uVel; uniform float uLen; uniform float uBox; uniform float uT; uniform float uNum; attribute float aEnd; varying float vA; varying vec3 vW;
  void main(){ vec3 c = cameraPosition; vec3 p = fract(position - uVel * uT / uBox - c / uBox) - 0.5; p = c + p * uBox;
    float wob = sin(uT * 1.7 + position.x * 40.0) * 0.0006 * step(uLen, 0.004);
    p.x += wob; p -= uVel * uLen * aEnd;
    vA = step(position.y + position.z * 0.37, uNum) * (1.0 - smoothstep(0.35, 0.5, length(p - c) / uBox));
    vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_PointSize = 2.5; }`,
  fragmentShader: `uniform float uTop; uniform float uPA; uniform vec3 uPC; uniform vec3 uAmb; uniform vec3 uSunC; uniform float uFlash; varying float vA; varying vec3 vW;
  void main(){ if (vW.y > uTop || vA < 0.01) discard; gl_FragColor = vec4(uPC * (uAmb * 1.4 + uSunC * 0.35) + uFlash * 0.6, uPA * vA); }` });
const precip = new T.LineSegments(precGeo, precMat); precip.frustumCulled = false; precip.renderOrder = 60; precip.visible = false; scene.add(precip);

/* ---------- Blitz ---------- */
const BOLT = tubes(3.2, 0.15); BOLT.material.uniforms.uW.value = 3.2; BOLT.visible = false; BOLT.renderOrder = 70; scene.add(BOLT);
let boltNext = 0, boltEnd = 0, flashV = 0;
function boltTick(now, ts) {
  if (!ts || !TOWERS.some(c => c.cb)) { BOLT.visible = false; U.uFlash.value = 0; return; }
  if (now > boltNext) {
    const cbs = TOWERS.filter(c => c.cb), c = cbs[Math.floor(Math.random() * cbs.length)], R = Math.random;
    const p = [], x0 = c.x + (R() - 0.5) * 2, z0 = c.z + (R() - 0.5) * 2, g = terrKm(x0, -z0); let x = x0, z = z0;
    const segs = [];
    for (let y = c.base + 0.2; y > g; y -= 0.08) {
      p.push(V(x, y, z)); x += (R() - 0.5) * 0.18; z += (R() - 0.5) * 0.18;
      if (R() < 0.09 && y - g > 0.4) { const q = [V(x, y, z)]; let bx = x, bz = z, by = y; const dx = (R() - 0.5) * 0.2, dz = (R() - 0.5) * 0.2;
        for (let k = 0, m = 3 + Math.floor(R() * 5); k < m; k++) { by -= 0.07; bx += dx + (R() - 0.5) * 0.1; bz += dz + (R() - 0.5) * 0.1; q.push(V(bx, by, bz)); } segs.push({ p: q, c: '#d9d2ff' }); }
    }
    p.push(V(x, g, z)); BOLT.geometry = tubeGeo([{ p, c: '#f4f0ff' }, ...segs], BOLT.geometry);
    BOLT.visible = R() < 0.65; boltEnd = now + 160; flashV = 1; boltNext = now + 2500 + R() * 6000;
  }
  if (now > boltEnd) BOLT.visible = false;
  flashV *= 0.86; U.uFlash.value = flashV * (now < boltEnd ? 1 : 0.5);
}
