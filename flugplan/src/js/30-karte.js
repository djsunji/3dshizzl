// Die Karte als Tischplatte mit echtem Relief (karte.webp und 06-hoehen.js, beide aus werkzeug/karte.py), darüber FIR-Grenzen,
// der Flugweg in seiner Höhe mit Vorhang bis zum Boden, die Tore an den FIR-Grenzen und unser Flugzeug (Dejans A321neo).
const MAPG = new T.Group(); scene.add(MAPG);

/* ---------- Gelände ---------- */
const HM = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) {                                                     // Höhe in Metern
  const x = clamp((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5, 0, HOEHEN.nx - 1.001), y = clamp((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5, 0, HOEHEN.ny - 1.001);
  const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * HOEHEN.nx + i;
  return 20 * ((HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + HOEHEN.nx] * (1 - u) + HM[k + HOEHEN.nx + 1] * u) * v);
}
const gY = (lat, lon) => YM(hM(lat, lon));
const P3 = (lat, lon, fl) => V(mx(lon), YFL(fl), mz(lat));
const mapTexture = new T.TextureLoader().load('karte.webp', () => { dirty = true; });
mapTexture.encoding = T.sRGBEncoding; mapTexture.anisotropy = 8;
const landMat = new T.MeshStandardMaterial({ map: mapTexture, roughness: 0.95, metalness: 0 });
{
  const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = MCX + (u - 0.5) * MW; pos[n * 3 + 1] = YM(HM[n] * 20); pos[n * 3 + 2] = MCZ + (v - 0.5) * MH; uv[n * 2] = u; uv[n * 2 + 1] = 1 - v;
    if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = new T.Mesh(g, landMat); m.receiveShadow = true; MAPG.add(m);
}
const sideMat = mStd('#24364f', { roughness: 0.6 });
const plate = new T.Mesh(new T.BoxGeometry(MW, 0.45, MH), sideMat); plate.position.set(MCX, -0.232, MCZ); MAPG.add(plate);
const shTex = (() => { const t = canvasTex(256, 256), g = t.g, d = g.createImageData(256, 256), e = (v, a, b) => smooth(v, a, b); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = Math.abs(i - 128) / 128, v = Math.abs(j - 128) / 128, k = (1 - e(u, 0.35, 0.98)) * (1 - e(v, 0.35, 0.98)), n = (j * 256 + i) * 4; d.data[n] = d.data[n + 1] = d.data[n + 2] = 255 * k; d.data[n + 3] = 255; } g.putImageData(d, 0, 0); t.t.encoding = T.LinearEncoding; t.t.needsUpdate = true; return t.t; })();
const plateShadow = new T.Mesh(new T.PlaneGeometry(MW * 1.6, MH * 1.6), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.35, depthWrite: false }));
plateShadow.rotation.x = -Math.PI / 2; plateShadow.position.set(MCX + 0.6, -0.9, MCZ + 1.0); MAPG.add(plateShadow);
themeHooks.push(d => { landMat.color.set(d ? '#7f8ba6' : '#ffffff'); landMat.color.convertSRGBToLinear(); sideMat.color.copy(lin(d ? '#121c30' : '#33475f')); plateShadow.material.opacity = d ? 0.3 : 0.18; });

/* ---------- FIR-Grenzen (vereinfacht) als feine Bänder auf dem Gelände: [Länge, Breite] ---------- */
const BORDERS = [
  [[5.96, 46.13], [6.1, 46.6], [6.9, 47.3], [7.6, 47.6], [8.6, 47.8], [9.6, 47.5], [9.5, 47.0], [10.4, 46.9], [10.1, 46.3], [9.0, 45.85], [7.9, 45.95], [7.0, 45.9], [5.96, 46.13]],
  [[6.1, 46.6], [4.8, 46.9], [2.9, 47.0], [0.2, 46.5], [-2.0, 46.5], [-4.0, 45.6], [-8.0, 45.0]],
  [[2.9, 47.0], [2.95, 45.9], [2.95, 45.0], [2.9, 44.0], [2.6, 43.2], [1.9, 42.5]],
  [[7.0, 45.9], [6.9, 45.0], [7.6, 44.1], [7.6, 43.6], [8.2, 43.0], [8.2, 41.3], [4.7, 41.8], [3.2, 42.4], [1.9, 42.5], [0.7, 42.8], [-0.7, 42.9], [-1.8, 43.35], [-2.05, 43.62], [-4.0, 44.4], [-8.0, 45.0], [-12.4, 45.0]],
  [[0.7, 42.8], [0.0, 41.0], [-0.9, 40.0], [-1.0, 38.5], [-2.0, 36.95]],
  [[-12.4, 43.0], [-9.6, 43.0], [-8.9, 41.9], [-8.2, 42.1], [-6.6, 41.95], [-6.35, 41.5], [-6.9, 41.0], [-6.9, 40.2], [-7.0, 39.7], [-7.5, 39.6], [-7.0, 39.0], [-7.3, 38.4], [-7.0, 38.0], [-7.4, 37.2], [-7.4, 36.95]],
];
{
  const pos = [], idx = [], w = 0.022;
  BORDERS.forEach(L => { const P = []; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.12)); for (let k = i ? 1 : 0; k <= n; k++) { const lo = lerp(a[0], b[0], k / n), la = lerp(a[1], b[1], k / n); P.push(V(mx(lo), gY(la, lo) + 0.018, mz(la))); } }
    const o = pos.length / 3; P.forEach((p, i) => { const q = P[Math.min(P.length - 1, i + 1)], r = P[Math.max(0, i - 1)], dx = q.x - r.x, dz = q.z - r.z, l = Math.hypot(dx, dz) || 1; pos.push(p.x - dz / l * w, p.y, p.z + dx / l * w, p.x + dz / l * w, p.y, p.z - dx / l * w); if (i) { const k = o + i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 1; MAPG.add(m);
}

/* ---------- Flughäfen ---------- */
const AP_TOP = {};
Object.keys(AD).forEach(id => {
  const a = AD[id], g = new T.Group(), alt = id === 'LPPR', c = alt ? '#f2a516' : '#d6246e'; g.position.set(mx(a[1]), gY(a[0], a[1]), mz(a[0])); MAPG.add(g);
  const st = new T.Mesh(new T.CylinderGeometry(0.02, 0.028, 0.32, 10), mStd('#1d2533')); st.position.y = 0.16; g.add(st);
  const hd = new T.Mesh(new T.SphereGeometry(0.075, 20, 14), mStd(c, { emissive: lin(c), emissiveIntensity: 0.35 })); hd.position.y = 0.36; hd.castShadow = true; g.add(hd);
  const ring = new T.Mesh(new T.RingGeometry(0.17, 0.2, 48), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  AP_TOP[id] = g.position.clone().add(V(0, 0.5, 0));
  label('ap', id, c, () => AP_TOP[id], () => S.scene === 'map', alt ? 3 : 1).d.title = a[2];
});

/* ---------- Flugweg: Röhre in Flughöhe, Vorhang bis zum Boden ---------- */
function pathPts(k, cap, step, from, to) { const P = [], L = to || lenOf(k); for (let d = from || 0; d <= L + 0.01; d += step || 4) { const p = posAt(k, d); P.push({ d, lat: p[0], lon: p[1], v: P3(p[0], p[1], Math.max(flAt(k, d, cap), 0)) }); } const e = posAt(k, L); P.push({ d: L, lat: e[0], lon: e[1], v: P3(e[0], e[1], to ? flAt(k, L, cap) : 4) }); return P; }
function makePath(k, col, o) {
  o = o || {}; const g = new T.Group(), P = pathPts(k, o.cap, 4, o.from, o.to), cu = new T.CatmullRomCurve3(P.map(p => p.v)), c = lin(col);
  const tube = new T.Mesh(new T.TubeGeometry(cu, P.length * 2, o.r || 0.028, 8, false), new T.ShaderMaterial({
    uniforms: { uC: { value: c }, uD: { value: o.dash ? 12 : 0 }, uOp: { value: 1 } },
    vertexShader: 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC; uniform float uD, uOp; varying float vU; void main(){ if (uD > 0.0 && fract(vU * uD) > 0.6) discard; gl_FragColor = linearToOutputTexel(vec4(uC, uOp)); }', transparent: true }));
  tube.renderOrder = 6; g.add(tube);
  const pos = [], h = [], idx = []; P.forEach((p, i) => { const y0 = gY(p.lat, p.lon) + 0.01; pos.push(p.v.x, Math.min(y0, p.v.y), p.v.z, p.v.x, p.v.y, p.v.z); h.push(0, 1); if (i) { const n = i * 2; idx.push(n - 2, n - 1, n, n, n - 1, n + 1); } });
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('h', new T.Float32BufferAttribute(h, 1)); cg.setIndex(idx);
  const cur = new T.Mesh(cg, new T.ShaderMaterial({ uniforms: { uC: { value: c } }, side: T.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: 'attribute float h; varying float vH; void main(){ vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC; varying float vH; void main(){ gl_FragColor = linearToOutputTexel(vec4(uC, 0.04 + 0.30 * vH * vH)); }' }));
  cur.renderOrder = 5; cur.visible = !o.dash; g.add(cur); MAPG.add(g); return g;
}
const ROUTES = { filed: makePath('filed', '#d6246e'), direct: makePath('direct', '#f2a516', { dash: true, from: distTo('direct', 'BIRNU'), to: distTo('direct', 'GIRUX') }), south: makePath('south', '#0fa38f'), low: makePath('filed', '#0fa38f', { cap: 280 }) };
// Wegpunkte als kleine Dreiecke auf dem Weg
const WPM = new T.Group(); MAPG.add(WPM);
PATHS.filed.slice(1, -1).forEach(id => { const d = distTo('filed', id), p = WP[id], v = P3(p[0], p[1], flAt('filed', d)), m = new T.Mesh(new T.OctahedronGeometry(0.085), mStd('#ffffff', { emissive: lin('#ffffff'), emissiveIntensity: 0.25 })); m.position.copy(v); m.castShadow = true; WPM.add(m);
  label('wp', id, '#d6246e', () => v.clone().add(V(0, 0.12, 0)), () => S.scene === 'map' && (S.mode === 'form' && S.item === '15' || (S.mode === 'notam' && id === 'ELMOR')), 4); });
{ const v = P3(WP.PEKAB[0], WP.PEKAB[1], 380); label('tag', 'PEKAB/N0447F380', '#2f7de1', () => v.clone().add(V(0, 0.45, 0)), () => S.scene === 'map' && S.mode === 'form' && S.item === '15', 2); }

/* ---------- Tore an den FIR-Grenzen: Zeit seit dem Start ---------- */
const GATES = new T.Group(); MAPG.add(GATES);
FIRS.forEach((f, i) => {
  const d = distTo('filed', f[1]), a = posAt('filed', d - 6), b = posAt('filed', d + 6), dx = mx(b[1]) - mx(a[1]), dz = mz(b[0]) - mz(a[0]), g = new T.Group(), p = WP[f[1]], w = 1.7, h = YFL(430);
  g.position.set(mx(p[1]), 0, mz(p[0])); g.rotation.y = Math.atan2(dx, dz);
  const pane = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin('#2f7de1'), transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false })); pane.position.y = h / 2; pane.renderOrder = 4; g.add(pane);
  const fr = mStd('#dfeaff', { emissive: lin('#8db8ff'), emissiveIntensity: 0.5 }); [[-w / 2, h / 2, 0.03, h], [w / 2, h / 2, 0.03, h], [0, h, w + 0.03, 0.03]].forEach(q => { const m = new T.Mesh(new T.BoxGeometry(q[2], q[3], 0.03), fr); m.position.set(q[0], q[1], 0); g.add(m); });
  GATES.add(g); const top = V(mx(p[1]), h + 0.08, mz(p[0]));
  label('tag', `${f[0]} ${hm4(EET[i][1])}`, '#2f7de1', () => top, () => S.scene === 'map' && GATES.visible, 2);
});

/* ---------- Unser Flugzeug auf der Karte ---------- */
const JET = new T.Group(); MAPG.add(JET);
function placeOn(k, t, cap) {                    // t: Minuten seit dem Start
  const d = distAt(k, t), a = posAt(k, d), n = d < lenOf(k) - 3 ? 1 : -1, b = posAt(k, d + 3 * n), pa = P3(a[0], a[1], flAt(k, d, cap)), pb = P3(b[0], b[1], flAt(k, d + 3 * n, cap));
  if (n < 0) pb.sub(pa).negate().add(pa);
  JET.position.copy(pa); JET.position.y += 0.05; pb.y = pa.y + (pb.y - pa.y) * 0.3 + 0.05; JET.lookAt(pb); return { d, lat: a[0], lon: a[1], fl: flAt(k, d, cap) };
}
