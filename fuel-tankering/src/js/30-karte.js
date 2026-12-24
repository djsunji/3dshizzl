// Europa als Tischplatte mit echtem Relief (karte.webp und 06-hoehen.js aus flugplan/). An jedem Flughafen steht ein Münzstapel: seine Höhe ist
// der Treibstoffpreis. Der Hinweg ist blau, der Rückweg grün (mitgebrachter Treibstoff) oder violett (am Ziel gekauft).
const MAPG = new T.Group(); scene.add(MAPG);
const HM = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) {                                                     // Höhe in Metern
  const x = clamp((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5, 0, HOEHEN.nx - 1.001), y = clamp((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5, 0, HOEHEN.ny - 1.001);
  const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * HOEHEN.nx + i;
  return 20 * ((HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + HOEHEN.nx] * (1 - u) + HM[k + HOEHEN.nx + 1] * u) * v);
}
const gY = (lat, lon) => YM(hM(lat, lon));
const mapTexture = new T.TextureLoader().load('/*KARTE*/', () => { dirty = true; });
mapTexture.encoding = T.sRGBEncoding; mapTexture.anisotropy = 8;
const landMat = new T.MeshStandardMaterial({ map: mapTexture, roughness: 0.95, metalness: 0 }), sideMat = mStd('#24364f', { roughness: 0.6 });
{
  const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = MCX + (u - 0.5) * MW; pos[n * 3 + 1] = YM(HM[n] * 20); pos[n * 3 + 2] = MCZ + (v - 0.5) * MH; uv[n * 2] = u; uv[n * 2 + 1] = 1 - v;
    if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = new T.Mesh(g, landMat); m.receiveShadow = true; MAPG.add(m);
}
const shTex = (() => { const t = canvasTex(256, 256), g = t.g, d = g.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = Math.abs(i - 128) / 128, v = Math.abs(j - 128) / 128, k = (1 - smooth(u, 0.35, 0.98)) * (1 - smooth(v, 0.35, 0.98)), n = (j * 256 + i) * 4; d.data[n] = d.data[n + 1] = d.data[n + 2] = 255 * k; d.data[n + 3] = 255; } g.putImageData(d, 0, 0); t.t.encoding = T.LinearEncoding; t.t.needsUpdate = true; return t.t; })();
MTANK.userData.sh.alphaMap = shTex; MTANK.userData.sh.needsUpdate = true;
const plateSh = [];
function plateFor(grp, w, h, cx, cz) {
  const b = new T.Mesh(new T.BoxGeometry(w, 0.45, h), sideMat); b.position.set(cx, -0.232, cz); grp.add(b);
  const s = new T.Mesh(new T.PlaneGeometry(w * 1.6, h * 1.6), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.35, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(cx + 0.6, -0.9, cz + 1); grp.add(s); plateSh.push(s.material);
}
plateFor(MAPG, MW, MH, MCX, MCZ);
themeHooks.push(d => { landMat.color.set(d ? '#7f8ba6' : '#ffffff'); landMat.color.convertSRGBToLinear(); sideMat.color.copy(lin(d ? '#121c30' : '#33475f')); plateSh.forEach(m => { m.opacity = d ? 0.3 : 0.18; }); });

/* ---------- Flughäfen und Preise ---------- */
function pin(grp, p, y, c) {
  const g = new T.Group(); g.position.copy(p).setY(y); grp.add(g);
  const st = new T.Mesh(new T.CylinderGeometry(0.02, 0.028, 0.32, 10), mStd('#1d2533')); st.position.y = 0.16; g.add(st);
  const m = mStd(c, { emissive: lin(c), emissiveIntensity: 0.35 }), hd = new T.Mesh(new T.OctahedronGeometry(0.095, 2), m); hd.position.y = 0.36; hd.castShadow = true; g.add(hd);
  const rm = new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }), ring = new T.Mesh(new T.RingGeometry(0.17, 0.2, 48), rm); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  return { g, col(k) { m.color.copy(lin(k)); m.emissive.copy(lin(k)); rm.color.copy(lin(k)); }, top: () => g.position.clone().add(V(0, 0.5, 0)) };
}
const PIN = {}; ['LSZH'].concat(R.DEST).forEach(k => { const a = R.AD[k], c = k === 'LSZH' ? COL.trip : COL.buy; PIN[k] = pin(MAPG, V(mx(a[1]), 0, mz(a[0])), gY(a[0], a[1]), c); PIN[k].l = tag('ap', a[2], '', c, PIN[k].top, () => place() === 'eu' && PIN[k].g.visible, k === 'LSZH' ? 2 : 1); PIN[k].l.d.setAttribute('data-ar-keep', ''); });
const COINS = 30, COIN_T = 0.046, COIN_E = 50, coinM = () => new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.75, roughness: 0.32 });   // eine Münze = 50 € je Tonne
const PRICE = {}; ['A', 'B'].forEach(k => { const m = new T.InstancedMesh(new T.CylinderGeometry(0.17, 0.17, COIN_T * 0.86, 40), coinM(), COINS); m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < COINS; i++) m.setColorAt(i, lin(i % 2 ? '#f0b429' : '#d99a12')); MAPG.add(m); PRICE[k] = m; });
function placePrices() {
  const put = (m, ad, dx, dz, eurT) => { const a = R.AD[ad], y = gY(a[0], a[1]), n = eurT / COIN_E; for (let i = 0; i < COINS; i++) { const f = clamp(n - i, 0, 1); setI(m, i, mx(a[1]) + dx, y + 0.02 + (i + f / 2) * COIN_T, mz(a[0]) + dz, f > 0.02 ? 1 : 0, f, 1); } m.instanceMatrix.needsUpdate = true; };
  put(PRICE.A, 'LSZH', 0.42, 0.1, S.p.pA); put(PRICE.B, S.p.to, S.p.to === 'LPPT' ? -0.42 : 0.42, 0.1, S.p.pB); setLabel(PIN.LSZH.l, 'Zurich', fmt(S.p.pA) + ' €/t'); R.DEST.forEach(k => { PIN[k].g.visible = k === S.p.to; setLabel(PIN[k].l, R.AD[k][2], fmt(S.p.pB) + ' €/t'); });
}

/* ---------- Wege als Röhren mit Vorhang ---------- */
function tubeMat(col) { return new T.ShaderMaterial({ uniforms: { uC: { value: lin(col) }, uA: { value: 1 }, uT: tU.uT, uFl: { value: 0 } }, transparent: true,
  vertexShader: 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA, uT, uFl; varying float vU; void main(){ vec3 c = mix(uC, vec3(1.0), uFl * 0.55 * smoothstep(0.86, 1.0, sin(vU * 60.0 - uT * 5.0))); gl_FragColor = linearToOutputTexel(vec4(c, uA)); }' }); }
function makePath(grp, pts, col, ground, r) {
  const g = new T.Group(), cu = new T.CatmullRomCurve3(pts, false, 'centripetal'), n = pts.length * 3, m = tubeMat(col); const tube = new T.Mesh(new T.TubeGeometry(cu, n, r || 0.034, 8, false), m); tube.renderOrder = 6; g.add(tube);
  let cm = null;
  if (ground) { const pos = [], h = [], idx = []; pts.forEach((p, i) => { const y0 = ground(p) + 0.01; pos.push(p.x, Math.min(y0, p.y), p.z, p.x, p.y, p.z); h.push(0, 1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('h', new T.Float32BufferAttribute(h, 1)); cg.setIndex(idx);
    cm = new T.ShaderMaterial({ uniforms: { uC: { value: lin(col) }, uA: { value: 1 } }, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'attribute float h; varying float vH; void main(){ vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vH; void main(){ gl_FragColor = linearToOutputTexel(vec4(uC, uA * (0.04 + 0.28 * vH * vH))); }' });
    const c = new T.Mesh(cg, cm); c.renderOrder = 5; g.add(c); }
  grp.add(g); return { g, a(v, fl) { m.uniforms.uA.value = v; m.uniforms.uFl.value = fl || 0; if (cm) cm.uniforms.uA.value = v; } };
}
const euG = p => gY(LAT0 - p.z / KZ, LON0 + p.x / KX), P3 = (lat, lon, fl) => V(mx(lon), YFL(fl), mz(lat)), ROUTE = {};
R.DEST.forEach(k => {
  const f = R.fly(R.plan({ to: k, x: 0 })), D = R.lenOf(k), pts = back => { const o = [], a = R.segOf(f, 'climb', back).t0, b = R.segOf(f, 'descent', back).t1; for (let i = 0; i <= 90; i++) o.push(spot(k, R.at(f, lerp(a, b - 0.001, i / 90)))); return o; }; void D;
  ROUTE[k] = { out: makePath(MAPG, pts(0), COL.trip, euG), back: makePath(MAPG, pts(1), COL.back, euG), buy: makePath(MAPG, pts(1), COL.buy, euG) };
});
// Hin- und Rückweg liegen etwas nebeneinander
function spot(k, q) { const c = R.posAt(k, q.d), D = R.lenOf(k), a = R.posAt(k, q.d - 8), b = R.posAt(k, q.d + 8), dx = mx(b[1]) - mx(a[1]), dz = mz(b[0]) - mz(a[0]), l = Math.hypot(dx, dz) || 1, e = 0.13 * Math.sin(Math.PI * clamp(q.d / D, 0, 1)) ** 0.5 * (q.back ? 1 : -1); return P3(c[0], c[1], Math.max(3, q.fl)).add(V(-dz / l * e, 0, dx / l * e)); }
function paintRoutes() { R.DEST.forEach(k => { const r = ROUTE[k], on = k === S.p.to, some = P.x > 1; r.out.g.visible = on; r.back.g.visible = on && some; r.buy.g.visible = on && !some; const q = R.at(F, S.t); r.out.a(q.back ? 0.35 : 1); r.back.a(q.back ? 1 : 0.35); r.buy.a(q.back ? 1 : 0.35); }); }

/* ---------- Flugzeug: Kopie mit eingefahrenem Fahrwerk, das Original steht auf dem Vorfeld ---------- */
const MJET = new T.Group(); MAPG.add(MJET);
function mount(root, len, grp, size) { root.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) o.castShadow = true; }); root.rotation.y = -Math.PI / 2; const w = new T.Group(); w.add(root); w.scale.setScalar(size / len); grp.add(w); return w; }
if (E) {
  E.pose({ gear: 0, conf: 0 }); const c = E.ROOT.clone(true); E.pose({ gear: 1, conf: 0 }); mount(c, 44.5, MJET, 0.85); c.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
}
const posF = t => spot(S.p.to, R.at(F, t));
function aim(j, f, t, end) { const p = f(t), b = t < end - 0.3 ? f(t + 0.25) : p.clone().add(p.clone().sub(f(t - 0.25))); if (b.distanceTo(p) < 1e-4) { b.copy(f(Math.min(end, t + 14))); } j.position.copy(p); j.position.y += 0.06; b.y = p.y + (b.y - p.y) * 0.3 + 0.06; if (b.distanceTo(j.position) > 1e-4) j.lookAt(b); }

/* ---------- Echte Volumenwolken (gemeinsam/volumenwolken.js, nie Kugeln) ---------- */
const CLD = new T.Group(); MAPG.add(CLD); const VOLU = { uOp: { value: 0.92 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() } };
{
  let s = 911; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, coarse = matchMedia('(pointer: coarse)').matches, inv = new T.Matrix4(), cp = V(0, 0, 0);
  const soft = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // Steckt die Kamera im Kasten der Wolke, werden die Rückseiten gezeichnet, sonst fehlt sie von innen
  const inside = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.03); return (r, sc, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const cu = () => { const z = 0.34 + R() * 0.2, L = []; for (let k = 0; k < 13; k++) { const u = k / 12, a = R() * TAU, d = z * (1 - 0.5 * u) * Math.sqrt(R()), r = z * (0.4 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.5, r * 0.3 + z * 0.42 * u, Math.sin(a) * d, r * 1.4, r * 0.75, r * 1.15, clamp(0.45 + 0.5 * u, 0, 1), 0]); } return L; };
  const make = (L, U, o) => { let v = null; try { v = makeVolumenWolke(T, L, Object.assign({ renderer, uniforms: U, steps: coarse ? 32 : 52, res: 48 }, o)); } catch (e) { console.warn(e); } if (v) { soft(v.material); v.mesh.raycast = () => {}; v.mesh.renderOrder = 7; } return v; };
  const forms = [0, 1, 2].map(() => make(cu(), VOLU, { density: 26 })).filter(Boolean);
  [[-9.8, 47.6, 0.35, 1.1], [-6.8, 48.4, 0.36, 1.3], [-4.6, 46.9, 0.33, 0.9], [-1.0, 48.6, 0.4, 1.1], [4.0, 48.9, 0.42, 1.0], [8.6, 42.6, 0.36, 1.0], [-3.4, 38.1, 0.55, 0.9], [0.4, 38.0, 0.36, 0.8], [6.9, 39.2, 0.34, 1.1]].forEach((q, i) => { const f = forms[i % forms.length]; if (!f) return; const m = f.mesh.clone(); m.position.x += mx(q[0]); m.position.y += q[2]; m.position.z += mz(q[1]); m.scale.multiplyScalar(q[3]); m.onBeforeRender = inside(m); CLD.add(m); });
}
themeHooks.push(d => { VOLU.uDark.value = d ? 1 : 0; });
