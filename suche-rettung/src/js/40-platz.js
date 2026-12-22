// Unfallstelle: Lichtung auf der Insel, 1 Einheit = 1 m. Notgelandete Cessna, Überlebende, Signalrauch, Bodenzeichen aus Stoffbahnen,
// Wald, Berge und Meer. Mit Schatten (nur hier).
const SITEG = group(scene), SEA_Y = -58;
const LANE = z => Math.abs(z - 18);
function hS(x, z) {
  const r = Math.hypot(x, z), out = sstep(78, 190, r), n = -z;
  let h = (fbm(x * 0.012 + 4, z * 0.012, 4) - 0.45) * 26 * out;
  h += sstep(95, 900, n) * 210 + sstep(420, 2300, n + 0.25 * Math.abs(x)) * (260 + 640 * ridged(x * 0.00085 + 1.3, z * 0.00085));
  h -= sstep(130, 520, z + 0.18 * Math.abs(x) - 20 + 60 * (fbm(x * 0.006, 2.2, 3) - 0.5)) * 92 * (1 - sstep(300, 1200, n));
  if (r > 1500) h -= sstep(1500, 2600, r) * sstep(-900, 700, z) * 160;
  return h * out;
}
const siteMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.25 });
landShader(siteMat, 1, false);
themeHooks.push(d => siteMat.color.set(d ? '#8a96ad' : '#ffffff'));
function siteTile(L, n, hole) {
  const g = new T.PlaneGeometry(L, L, n, n); g.rotateX(-Math.PI / 2); const P = g.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), e = L / n;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), h = hS(x, z); P.setY(i, hole && Math.max(Math.abs(x), Math.abs(z)) < hole ? h - 6 : h);
    const sl = Math.hypot(hS(x + e, z) - h, hS(x, z + e) - h) / e, f = fbm(x * 0.02, z * 0.02, 3), r = Math.hypot(x, z);
    c.set('#7f9c52').lerp(cHeath, sstep(0.45, 0.7, f) * 0.5); c.lerp(cWood, sstep(76, 110, r) * 0.75 * (LANE(z) < 16 && x > 0 && x < 260 ? 0 : 1)); c.lerp(cBeach, sstep(SEA_Y + 5, SEA_Y + 1.5, h)); c.lerp(cHeath, sstep(330, 480, h) * 0.8); c.lerp(cRock, clamp(sstep(0.62, 0.95, sl) + sstep(560, 700, h + f * 80), 0, 1)); c.lerp(cSnow, sstep(760, 880, h - sl * 60 + f * 60));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = mesh(g, siteMat, SITEG); m.receiveShadow = true; return m;
}
siteTile(640, coarse ? 110 : 160); siteTile(6800, coarse ? 170 : 260, 300);
const seaS = mesh(new T.CircleGeometry(16000, 64), seaMat(1, {}), SITEG, [0, SEA_Y, 0], [-Math.PI / 2, 0, 0]); seaS.material.uniforms.uFN.value = 500; seaS.material.uniforms.uFF.value = 9000; seaS.material.uniforms.uSwA = { value: 0 };
// Schleifspur der Notlandung
(function () { const K = canvasTex(512, 64), g = K.g, R = rnd(3); for (let i = 0; i < 1500; i++) { const l = [10, 32, 54][(R() * 3) | 0]; g.fillStyle = `rgba(${84 + R() * 30 | 0},${62 + R() * 22 | 0},38,${0.08 + R() * 0.22})`; g.fillRect(R() * 512, l - 4 + R() * 7, 6 + R() * 26, 1 + R() * 3); } K.t.anisotropy = 8; K.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(70, 3.4), new T.MeshStandardMaterial({ map: K.t, transparent: true, depthWrite: false, roughness: 1 }), SITEG, [18, 0.03, 18], [-Math.PI / 2, 0, 0]); m.receiveShadow = true; m.renderOrder = 1; })();

/* ---------- Bäume (Instanzen): Fichten in drei Stufen, Grasbüschel in der Nähe ---------- */
function mergeGeo(list) { const pos = [], nrm = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); pos.push(...g.attributes.position.array); nrm.push(...g.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); return g; }
(function trees() {
  const R = rnd(19), near = [], far = [], MAX = coarse ? 3500 : 9000;
  for (let i = 0; i < MAX * 5 && near.length + far.length < MAX; i++) {
    const a = R() * TAU, r = 79 + Math.pow(R(), 1.5) * 1150, x = Math.cos(a) * r, z = Math.sin(a) * r, h = hS(x, z); if (h < SEA_Y + 9 || h > 430) continue;
    if (LANE(z) < 15 && x > 0 && x < 250) continue; if (fbm(x * 0.011 + 8, z * 0.011, 3) < 0.4 && r > 110) continue; if (z > 60 && Math.abs(x) < 70 && R() < 0.7) continue;
    (r < 230 ? near : far).push([x, h - 0.3, z, (11 + R() * 11) * (1 - 0.4 * sstep(250, 430, h)), R()]);
  }
  const cone = (r, h, y, s) => { const g = new T.ConeGeometry(r, h, s, 1, true); g.translate(0, y, 0); return g; }, tr = new T.CylinderGeometry(0.018, 0.028, 0.25, 6, 1, true); tr.translate(0, 0.1, 0);
  const gn = mergeGeo([cone(0.2, 0.42, 0.33, 11), cone(0.165, 0.38, 0.52, 11), cone(0.12, 0.34, 0.7, 11), cone(0.07, 0.25, 0.87, 9), tr]), gf = mergeGeo([cone(0.2, 0.6, 0.38, 7), cone(0.13, 0.5, 0.74, 7)]);
  const mk = (geo, L, sh) => { const m = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.95, envMapIntensity: 0.12, flatShading: true, side: T.DoubleSide }), L.length), M4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), c2 = new T.Color('#4d7038'); L.forEach((t, i) => { q.setFromEuler(new T.Euler((t[4] - 0.5) * 0.06, t[4] * 40, 0)); const w = t[3] * (0.85 + 0.35 * ((t[4] * 7) % 1)); M4.compose(V(t[0], t[1], t[2]), q, V(w, t[3], w)); m.setMatrixAt(i, M4); m.setColorAt(i, c.set('#294a2b').lerp(c2, (t[4] * 13.7) % 1)); }); m.frustumCulled = false; m.castShadow = sh; m.receiveShadow = sh; m.raycast = () => {}; SITEG.add(m); return m; };
  mk(gn, near, true); mk(gf, far, false);
  const N = coarse ? 5000 : 15000, b = (() => { const p = [], n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + i, r = 0.05 + 0.05 * (i % 3), w = 0.011, h = 0.17 + 0.05 * (i % 4), l = 0.07 + 0.04 * (i % 3), x = Math.cos(a) * r, z = Math.sin(a) * r, dx = -Math.sin(a) * w, dz = Math.cos(a) * w, mx = x + Math.cos(a) * l * 0.35, mz = z + Math.sin(a) * l * 0.35; p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, mx + dx * 0.8, h * 0.6, mz + dz * 0.8, x - dx, 0, z - dz, mx + dx * 0.8, h * 0.6, mz + dz * 0.8, mx - dx * 0.8, h * 0.6, mz - dz * 0.8, mx - dx * 0.8, h * 0.6, mz - dz * 0.8, mx + dx * 0.8, h * 0.6, mz + dz * 0.8, x + Math.cos(a) * l, h, z + Math.sin(a) * l); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g; })(); const m = new T.InstancedMesh(b, new T.MeshLambertMaterial({ side: T.DoubleSide, emissive: '#33461e', emissiveIntensity: 0.4 }), N), M4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), c2 = new T.Color('#b9c272');
  for (let i = 0; i < N; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 74, x = Math.cos(a) * r, z = Math.sin(a) * r, inSig = Math.abs(x - 6) < 16 && Math.abs(z) < 9; q.setFromEuler(new T.Euler((R() - 0.5) * 0.7, R() * 6, (R() - 0.5) * 0.7)); M4.compose(V(x, 0, z), q, V(1, inSig ? 0.001 : 0.7 + R() * 0.9, 1)); m.setMatrixAt(i, M4); m.setColorAt(i, c.set('#7f9f4c').lerp(c2, R())); }
  m.receiveShadow = true; m.raycast = () => {}; SITEG.add(m);
})();

/* ---------- Cessna nach der Notlandung: Bugrad eingeknickt, leicht verdreht; Notsender im Heck ---------- */
const WRECK = group(SITEG, [-19, 0, 17]); WRECK.rotation.order = 'YXZ';
(function () { WRECK.add(C172); shadows(C172); WRECK.rotation.set(0.05, Math.PI + 0.25, -0.13); WRECK.updateMatrixWorld(true); const b = new T.Box3().setFromObject(C172); WRECK.position.y -= b.min.y + 0.12; if (C172_PROP) C172_PROP.rotation.x = 0.7; })();
const ELTB = group(WRECK, [-2.35, -0.12, 0]);
{ const m = new T.MeshBasicMaterial({ color: '#ff7a1a', depthTest: false, transparent: true, opacity: 0.95 }), k = new T.MeshBasicMaterial({ color: '#1a2230', depthTest: false, transparent: true }); const a = mesh(new T.BoxGeometry(0.42, 0.16, 0.2), m, ELTB), b = mesh(new T.BoxGeometry(0.1, 0.1, 0.21), k, ELTB, [0.12, 0, 0.002]); a.renderOrder = 20; b.renderOrder = 21; mesh(new T.CylinderGeometry(0.012, 0.012, 0.62, 6), mStd('#1a2230'), ELTB, [0.3, 0.75, 0], [0, 0, 0.35]); }
const ELTS = group(SITEG, [5.6, 0, 11.4]); mesh(new T.BoxGeometry(0.3, 0.5, 0.18), mStd('#ffd21f', { roughness: 0.6 }), ELTS, [0, 0.25, 0]); mesh(new T.CylinderGeometry(0.012, 0.012, 0.9, 6), mStd('#1a2230'), ELTS, [0.08, 0.9, 0]); shadows(ELTS);
// abgeworfener Sender (AD) neben dem Heck, mit kurzer Antenne
const ELTD = group(SITEG, [-15.5, 0, 18.3]); ELTD.rotation.set(0, 0.7, 0.12); mesh(new T.CylinderGeometry(0.26, 0.26, 0.2, 24), mStd('#ff7a1a', { roughness: 0.5 }), ELTD, [0, 0.13, 0]); mesh(new T.CylinderGeometry(0.265, 0.265, 0.05, 24), mStd('#1a2230'), ELTD, [0, 0.13, 0]); mesh(new T.CylinderGeometry(0.01, 0.01, 0.7, 6), mStd('#1a2230'), ELTD, [0.1, 0.55, 0]); shadows(ELTD);
// Stelle, von der das Signal ausgeht
const eltAt = () => (S.elt === 's' ? ELTS.position.clone().add(V(0.08, 1.2, 0)) : S.elt === 'ad' ? ELTD.position.clone().add(V(0.1, 0.9, 0)) : ELTB.getWorldPosition(V(0, 0, 0)).add(V(0, 0.9, 0)));
const ELTR = tubes(2.6); ELTR.material.depthTest = false; ELTR.renderOrder = 22; SITEG.add(ELTR);

/* ---------- Überlebende, Rettungstrupp ---------- */
const P1 = person('#e8590c'), P2 = person('#1d6fe0', '#4a4338'), G1 = person('#f2a516', '#c2352b'), G2 = person('#f2a516', '#c2352b'), WM = person('#f2a516', '#c2352b');
P1.position.set(2.2, 0, 11.6); P1.rotation.y = 0.9; P2.position.set(4.2, 0, 12.4); P2.rotation.y = 1.3; G1.position.set(-4.4, 0, 11); G2.position.set(-5.8, 0, 12.2); G1.rotation.y = 0.8; G2.rotation.y = 0.4; SITEG.add(P1, P2, G1, G2, WM);
const ROPE = mesh(new T.CylinderGeometry(0.02, 0.02, 1, 6), mStd('#d7dde5'), SITEG);
HELI.position.set(-6, 27, -26); SITEG.add(HELI);

/* ---------- Bodenzeichen: Stoffbahnen, wie von oben gelesen (Norden oben) ---------- */
const SIGC = { x: 6, z: 0 }, SIGG = group(SITEG, [SIGC.x, 0.05, SIGC.z]), sigM = mStd('#ff5a12', { roughness: 0.75, emissive: new T.Color('#ff5a12'), emissiveIntensity: 0.16 }), sigW = mStd('#f6f7f8', { roughness: 0.8 });
let sigKey = '';
function buildSig() {
  const k = S.sig + S.size; if (k === sigKey) return; sigKey = k; while (SIGG.children.length) { SIGG.children[0].geometry.dispose(); SIGG.remove(SIGG.children[0]); }
  const s = S.size, w = Math.max(0.28, s * 0.13);
  SIGNALS[S.sig].st.forEach(([x0, y0, x1, y1], i) => { const L = Math.hypot(x1 - x0, y1 - y0) * s, a = Math.atan2(y1 - y0, x1 - x0), cx = (x0 + x1) / 2 * s, cz = -(y0 + y1) / 2 * s; const e = mesh(new T.BoxGeometry(L + w * 1.24, 0.03, w * 1.24), sigW, SIGG, [cx, 0, cz], [0, a, 0]), m = mesh(new T.BoxGeometry(L + w, 0.05, w), sigM, SIGG, [cx, 0.02 + i * 0.002, cz], [0, a, 0]); e.receiveShadow = m.receiveShadow = m.castShadow = true; });
  shadowNow();
}
/* ---------- Schatten der Sonne, nur an der Unfallstelle ---------- */
keyL.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048); { const c = keyL.shadow.camera; c.left = c.bottom = -95; c.right = c.top = 95; c.near = 10; c.far = 420; keyL.shadow.bias = -0.0006; keyL.shadow.normalBias = 0.05; }
function shadowNow() { renderer.shadowMap.needsUpdate = true; }

/* ---------- Bewegung: Winken, Hubschrauber mit Winde, Vorbeiflug mit Antwort ---------- */
const RP = { t: 0 }, spot = new T.SpotLight(0xfff2d8, 0, 420, 0.16, 0.6, 1); SITEG.add(spot, spot.target);
const hSpot = new T.SpotLight(0xf4f7ff, 0, 90, 0.3, 0.5, 1); SITEG.add(hSpot, hSpot.target);
function siteTick(dt, now) {
  const tt = now / 1000, res = SIGNALS[S.sig].g === 'res', on = S.play ? dt : 0;
  G1.visible = G2.visible = res; ELTS.visible = S.elt === 's'; if (S.view === 'wreck') ELTS.position.set(-15.5, 0, 18.2); else ELTS.position.set(5.6, 0, 11.4); ELTD.visible = S.elt === 'ad'; ELTB.visible = S.view === 'wreck' && S.elt !== 's' && S.elt !== 'ad';
  P2.visible = true; const wv = Math.sin(tt * 5) * 18;
  if (S.pose === 'Y') { armPose(P1, 145, 145); armPose(P2, 8, 8); } else if (S.pose === 'N') { armPose(P1, 145, 35); armPose(P2, 8, 8); } else { armPose(P1, 150 + wv, 150 - wv); armPose(P2, 10, 140 + wv); }
  if (S.pose !== 'wave') { P1.rotation.y = -Math.atan2(HELI.position.z - P1.position.z, HELI.position.x - P1.position.x); }
  // Hubschrauber
  const h = S.heli !== 'off'; HELI.visible = h; WM.visible = ROPE.visible = h && S.heli === 'winch';
  if (h) {
    HL.rot.rotation.y += dt * 24; HELI.position.set(-6 + Math.sin(tt * 0.5) * 0.4, 18 + Math.sin(tt * 0.8) * 0.3, -9); HELI.rotation.set(Math.sin(tt * 0.6) * 0.02, -0.75, 0.03);
    HL.beacon.visible = (tt % 1.1) < 0.16; HL.lamp.visible = S.night; hSpot.intensity = S.night ? 2.2 : 0; hSpot.position.copy(HELI.position); hSpot.target.position.set(P1.position.x, 0, P1.position.z);
    if (WM.visible) { HELI.updateMatrixWorld(true); RP.w = ((RP.w || 0) + on * 0.07) % 1; const k = 0.5 - 0.5 * Math.cos(RP.w * TAU), top = HELI.localToWorld(V(1.3, 0.8, 1.5)), y = lerp(top.y - 3.4, 0.02, clamp(k * 1.15, 0, 1)); WM.position.set(top.x, y, top.z); armPose(WM, 25, 25); ROPE.position.set(top.x, (top.y + y + 1.5) / 2, top.z); ROPE.scale.y = Math.max(0.1, top.y - y - 1.5); }
    if ((RP.n = (RP.n || 0) + 1) % 3 === 0) shadowNow();
  } else hSpot.intensity = 0;
  // Vorbeiflug: 10 s je Durchgang, 3 s Pause; Flügel wippen oder Landescheinwerfer zweimal
  const pl = S.view === 'reply'; if (pl) { needPlane(); if (PLANE.parent !== SITEG) SITEG.add(PLANE); PLANE.scale.setScalar(1); }
  if (PLANE.parent === SITEG) PLANE.visible = pl;
  if (pl) {
    RP.t = (RP.t + on) % 13; const u = RP.t / 10, x = -230 + 460 * u; PLANE.visible = u < 1; PLANE.position.set(x, 88, -165);
    const env = sstep(0.18, 0.3, u) * sstep(0.86, 0.74, u); RP.rock = S.reply === 'rock' ? Math.sin((u - 0.18) * 10 * 2.6) * 24 * env : 0; PLANE.rotation.set(RP.rock * DEG, 0, 0);
    const b = (RP.t - 3) / 0.8, lit = S.reply === 'lights' && b > 0 && b < 4 && Math.floor(b) % 2 === 0; RP.lit = lit; PL.land.forEach(s => { s.visible = lit; }); spot.intensity = lit && S.night ? 1.6 : 0; spot.position.set(x + 8, 87, -160); spot.target.position.set(x * 0.5 + 40, 0, -20);
    PL.strobe.visible = (tt % 1.2) < 0.07; PL.red.visible = PL.green.visible = S.night;
  } else spot.intensity = 0;
  // Ringe um den Notsender
  const L = []; if (S.view === 'wreck') { const c = eltAt(); for (let i = 0; i < 3; i++) { const k = (tt * 0.4 + i / 3) % 1; L.push({ p: [...Array(41)].map((_, j) => V(c.x + Math.cos(j / 40 * TAU) * (0.3 + k * 4), c.y + k * 0.5, c.z + Math.sin(j / 40 * TAU) * (0.3 + k * 4))), c: i ? '#ff7a1a' : '#e0364b', a: (1 - k) * 0.95 }); } }
  ELTR.visible = L.length > 0; if (L.length) tubeGeo(L, ELTR.geometry);
}
