// Ein Würfel Luft: Kugeln = Luftteilchen. Anzahl nach der Dichte, Tempo nach der Wurzel der Temperatur, hellblau = Wasserdampf.
// makeAirBox(Kante) → { g, set(Dichte, °C, Anteil Wasser), step(dt) }; einer in der Säule, zwei neben der Piste in Samedan.
function makeAirBox(size, edge, seed) {
  const N = 520, g = new T.Group(), R = rng(seed || 99), P = new Float32Array(N * 3), VV = new Float32Array(N * 3), h = 0.5;
  const im = new T.InstancedMesh(new T.SphereGeometry(0.017, 12, 9), new T.MeshLambertMaterial({ color: '#ffffff' }), N), dum = new T.Object3D(), col = new T.Color(); im.frustumCulled = false;
  for (let i = 0; i < N; i++) { const a = R() * TAU, z = R() * 2 - 1, r = Math.sqrt(1 - z * z), s = 0.6 + 0.8 * R(); P.set([R() - h, R() - h, R() - h].map(v => v * 0.95), i * 3); VV.set([Math.cos(a) * r * s, z * s, Math.sin(a) * r * s], i * 3); im.setColorAt(i, col.set('#ffb03a')); }
  const glass = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#0d2648', transparent: true, opacity: 0.42, depthWrite: false, side: T.BackSide }), g); glass.renderOrder = 3; im.renderOrder = 4; g.add(im);
  const E = tubes(2.6), q = [[-h, -h], [h, -h], [h, h], [-h, h]], L = []; for (const y of [-h, h]) L.push({ p: q.map(([x, z]) => V(x, y, z)), closed: true, c: edge }); for (const [x, z] of q) L.push({ p: [V(x, -h, z), V(x, h, z)], c: edge }); tubeGeo(L, E.geometry); E.renderOrder = 5; g.add(E);
  g.scale.setScalar(size); let n = 0, v = 1, w = 0;
  const o = { g, set(rho, t, water) {
    n = clamp(Math.round(rho / 1.225 * 400), 1, N); v = Math.sqrt((t + KELV) / 288.15); const k = Math.round((water || 0) * n); im.count = n;
    if (k !== w) { w = k; for (let i = 0; i < N; i++) im.setColorAt(i, col.set(i < k ? '#5fd0ff' : '#ffb03a')); im.instanceColor.needsUpdate = true; }
  }, get n() { return n; }, step(dt) {
    const d = Math.min(dt, 0.05) * 0.34 * v; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const j = i * 3 + k; P[j] += VV[j] * d; if (P[j] > 0.478) { P[j] = 0.478; VV[j] = -Math.abs(VV[j]); } else if (P[j] < -0.478) { P[j] = -0.478; VV[j] = Math.abs(VV[j]); } } dum.position.fromArray(P, i * 3); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); } im.instanceMatrix.needsUpdate = true;
  } }; o.set(1.225, 15, 0); o.step(0); return o;
}
// Säule: links neben der Säule auf Höhe der Sonde
const BOX1 = makeAirBox(4.6, '#ffffff', 31); scene.add(BOX1.g);
// Samedan: zwei Würfel von 9 m neben dem Anfang der Piste, links Vergleich (blau), rechts heute
const BOXR = makeAirBox(0.009, BLU, 71), BOXO = makeAirBox(0.009, MAG, 53); scene.add(BOXR.g, BOXO.g);
const waterOf = (pa, t, rh) => (rh || 0) / 100 * eSat(t) / ISA.at(pa).p;
function boxSpot(k) { const s = WAYS[S.dir][0].s, a = wayAt(S.dir, s + 0.024), b = wayAt(S.dir, s + 0.036), l = Math.hypot(b.x - a.x, b.z - a.z), n = V(-(b.z - a.z) / l, 0, (b.x - a.x) / l), p = k ? b : a, d = V((b.x - a.x) / l, 0, (b.z - a.z) / l); p.x += n.x * 0.021 + (k ? d.x * 0.001 : 0); p.z += n.z * 0.021 + (k ? d.z * 0.001 : 0); return { p: V(p.x, hAt(p.x, p.z) + 0.0056, p.z), r: Math.atan2(-d.z, d.x) }; }
function stepBoxes(dt) {
  const c = S.place === 'col' && S.probe === 'box', s = S.place === 'sam' && S.boxes; BOX1.g.visible = c; BOXR.g.visible = BOXO.g.visible = s;
  if (c) { const a = air().at(S.h), pa = ISA.hOf(a.p); BOX1.set(rhoOf(pa, a.t, S.crh), a.t, waterOf(pa, a.t, S.crh)); BOX1.g.position.set(CX - CW - 3.4, Math.max(Y(S.h), 4.6), CZ + CD); BOX1.step(dt); }
  if (s) { const o = today(), r = REFS[S.ref]; BOXO.set(rhoOf(o.pa0, o.t, o.rh), o.t, waterOf(o.pa0, o.t, o.rh)); BOXR.set(rhoOf(r.pa0, r.t, 0), r.t, 0); [[BOXR, 0], [BOXO, 1]].forEach(([b, k]) => { const q = boxSpot(k); b.g.position.copy(q.p); b.g.rotation.y = q.r; b.step(dt); }); }
}
