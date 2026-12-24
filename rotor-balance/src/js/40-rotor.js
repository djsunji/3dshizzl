// Der Rotor mit Fehler: Trimmklappen, farbige Blattspitzen, Gewichte, Besatzung aus Glas, Bewegung der Blätter und des Rumpfs.
const BC = ['#ffd21f', '#e0364b', '#2f8bff', '#22b455', '#b26bff'], BN = ['yellow', 'red', 'blue', 'green', 'purple'];
const GMEN = makeGlasmensch(T, { low: COARSE, linear: true });
const pitchG = (o, i) => o.k === 'r44' ? o.K.blades[i].fea : o.k === 'h125' ? o.K.MOV.blades[i].chains[0].pi : o.K.SPIN.blades[i].feather;
// Sitze der Besatzung im Rahmen des Hubschraubers: Hüfte, Knüppel und Hebel, Füsse
const SITZE = {
  r44: [{ at: [0.99, 0.99, 0.29], k: 0.86, lean: -0.12, hands: [[1.27, 0.86, 0.05], [1.34, 1.12, 0.29]], feet: [[1.72, 0.66, 0.2], [1.72, 0.66, 0.38]] }, { at: [0.99, 0.99, -0.29], k: 0.86, lean: -0.12, hands: [[1.38, 1.06, -0.4], [1.38, 1.06, -0.2]], feet: [[1.66, 0.66, -0.38], [1.66, 0.66, -0.2]] }],
  h125: [{ at: [1.6, 1.335, 0.42], k: 0.93, lean: -0.02, hands: [[1.94, 1.21, 0.155], [2.03, 1.53, 0.44]], feet: [[2.62, 1.06, 0.32], [2.62, 1.06, 0.52]] }],
  h145: [0.4, -0.4].map(z => ({ at: [1.75, 1.36, z], k: 0.88, lean: -0.1, hands: [[2.1, 1.2, z - 0.27], [2.17, 1.54, z]], feet: [[2.6, 1.04, z - 0.1], [2.6, 1.04, z + 0.1]] })),
  uh60: [0.56, -0.56].map(z => ({ at: [2.32, 1.5, z], k: 0.9, lean: -0.08, hands: [[2.62, 1.36, z - 0.27], [2.72, 1.66, z]], feet: [[3.12, 1.12, z - 0.1], [3.12, 1.12, z + 0.1]] })),
};
const _m4 = new T.Matrix4(), _v = V(0, 0, 0);
/* Umriss eines Blatts im System seines Verstellgelenks: Spitze, Dicke und Hinterkante bei r */
function masse(o, i) {
  const g = pitchG(o, i), P = []; o.g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert();
  g.traverse(m => { if (!m.isMesh || !m.geometry.attributes.position) return; const p = m.geometry.attributes.position; _m4.multiplyMatrices(inv, m.matrixWorld); for (let j = 0; j < p.count; j++) { _v.fromBufferAttribute(p, j).applyMatrix4(_m4); P.push(_v.x, _v.y, _v.z); } });
  let xt = 0; for (let j = 0; j < P.length; j += 3) xt = Math.max(xt, P[j]);
  // z und y der Kanten bei x: Punkte in der Nähe, sonst die ganze gerade Blattstrecke
  const an = (x, w) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let j = 0; j < P.length; j += 3) if (Math.abs(P[j] - x) < w) { a = Math.min(a, P[j + 2]); b = Math.max(b, P[j + 2]); c = Math.min(c, P[j + 1]); d = Math.max(d, P[j + 1]); } return a > b ? null : { a, b, c, d }; };
  return { xt, an: x => an(x, 0.12) || an(x, 0.5) || an(x, 1.6) || an(xt - 0.3, 2) };
}
function ausbau(o) {
  if (o.bb) return o.bb; const H = o.H, M = masse(o, 0), hin = H.dir, B = o.bb = [], sc = H.R / 5.03, xT = M.xt, s = M.an(xT - 0.35), dick = Math.max(0.035, s.d - s.c), tief = s.b - s.a, xk = xT * 0.76, q = M.an(xk), te = hin > 0 ? q.b : q.a, ym = (q.c + q.d) / 2;
  for (let i = 0; i < H.N; i++) {
    const g = pitchG(o, i), f = mStd(BC[i], { roughness: 0.45, emissive: lin(BC[i]), emissiveIntensity: 0.25 }), band = mesh(new T.BoxGeometry(0.16 * sc, dick * 1.12, tief * 1.02), f, g, [xT - 0.09 * sc, (s.c + s.d) / 2, (s.a + s.b) / 2]);
    const tab = group(g, [xk, ym, te]), t = mesh(new T.BoxGeometry(0.42 * sc, 0.008 * sc, 0.075 * sc), mStd('#ff8a1f', { roughness: 0.4, metalness: 0.2, emissive: lin('#ff8a1f'), emissiveIntensity: 0.25 }), tab, [0, 0, hin * 0.0375 * sc]);
    const wg = group(g, [xT + 0.004, (s.c + s.d) / 2, lerp(s.a, s.b, hin > 0 ? 0.3 : 0.7)]), W = [...Array(10)].map((_, j) => mesh(new T.CylinderGeometry(0.034 * sc, 0.034 * sc, 0.013 * sc, 20), mStd('#d9a521', { roughness: 0.3, metalness: 0.7, envMapIntensity: 0.9 }), wg, [(j + 0.6) * 0.016 * sc, 0, 0], [0, 0, PI / 2]));
    [band, t, ...W].forEach(m => { m.castShadow = true; m.raycast = () => {}; }); B.push({ g, band, tab, W, xT, xk, te, ym });
  }
  o.sitze = SITZE[o.k].map((q, i) => { const p = GMEN.sitz(Object.assign({}, q, { tint: i ? '#74dcc6' : '#8fc0ff', headset: true, order: 8, hands: q.hands.map(h => V(...h)), feet: q.feet.map(h => V(...h)) })); o.M.ROOT.add(p); return p; });
  if (o.k === 'r44') { o.sehne = [...Array(5)].map((_, j) => mesh(new T.CylinderGeometry(0.03, 0.03, 0.012, 18), mStd('#d9a521', { roughness: 0.3, metalness: 0.7 }), o.K.hubTeeter, [0, 0.0, 0], [PI / 2, 0, 0])); o.sehne.forEach(m => { m.castShadow = true; m.raycast = () => {}; }); }
  // Messfühler: seitlich am Getriebe unter dem Mast, senkrecht vorn in der Kabine; sie leuchten durch die Zelle
  const mf = (c, p) => { const m = mesh(new T.BoxGeometry(0.11, 0.11, 0.11), new T.MeshBasicMaterial({ color: lin(c), depthTest: false, transparent: true, toneMapped: false }), o.M.ROOT, p); m.renderOrder = 12; m.raycast = () => {}; return m; }, a = SITZE[o.k][0].at;
  o.sensL = mf('#ff3b6b', [-0.05, o.G.hub - 0.95 * (o.k === 'r44' ? 1.35 : 1), 0.1]); o.sensV = mf('#2f8bff', [a[0] + 0.62, a[1] - 0.1, 0]);
  o.U.uCut.value = 1e9; return B;   // hier wird nichts abgeschnitten, der ganze Hubschrauber bleibt
}
/* ---------- Werte zum Zustand ---------- */
let WK = '', WW = null;
function werte() {
  const H = HX(), st = S.st, v = S.at === 'fly' ? S.kt : 0, key = JSON.stringify([S.head, v, S.nr, st]); if (key === WK) return WW; WK = key;
  const h = bahn(H, st, v), L = latZ(H, st, v), Q = vertZ(H, st, v), g = S.at === 'fly' ? 1 : 0.45, n = nrev(H, S.head, v, st.abs, S.nr / 100) * g;
  WW = { h, sp: split(h), L, Q, lat: len(L), vert: len(Q), n, tail: st.tail + 0.05, v }; dirty = true; return WW;
}
/* ---------- Stellung der Blätter ---------- */
let PSI = 0.6, NRV = 1, STK = '', ST = null, ZT = 0;
const EXT = () => S.view === 'tips' || S.view === 'blade' ? 10 : 30;                  // so viel höher ist der Bahnunterschied gezeichnet
function flug() { const H = HX(), kt = S.at === 'fly' ? S.kt : 0, k = [S.head, kt, S.nr, S.at].join(); if (k === STK) return ST; STK = k; const u = { mass: H.m, g: S.at === 'fly' ? 1 : 0.22, nr: S.nr / 100, v: kt * KTM, tc: 0, ts: 0 }, c = cycFor(H, u, kt ? -1 * RAD : 0, 0); u.tc = c[0]; u.ts = c[1]; ST = Object.assign({ u }, steady(H, u, c[0], c[1])); return ST; }
// Schlagwinkel von Blatt i beim Azimut p, ohne und mit seinem Bahnfehler
const winkel = (H, i, p) => { const s = flug(), r = sstep(0.25, 0.85, NRV); return lerp(droopOf(H, 0.02), s.b0 + (s.bc * Math.cos(p) + s.bs * Math.sin(p)), r) + werte().h[i] / 1000 / H.R * EXT() * r; };
function pose(H) {
  const n = H.N, s = flug(), w = { psi: PSI, b: [], z: Array(n).fill(0), th: [], t0: s.c.th0, tc: s.u.tc * NRV, ts: s.u.ts * NRV, droop: clamp(1 - NRV * 2.6, 0, 1) }; w.t0 = lerp(0.05, w.t0, sstep(0.4, 1, NRV));
  for (let i = 0; i < n; i++) { const p = PSI + i * TAU / n; w.b[i] = winkel(H, i, p); w.th[i] = w.t0 + w.tc * Math.cos(p) + w.ts * Math.sin(p) + S.st.pl[i] * 0.08 * DEG * 4; }
  return w;
}
/* ---------- Bewegung des Rumpfs, stark vergrössert ---------- */
const VX = 250;                                                                      // Weg der Zelle im Bild gegen wirklich
const an = k => !S.only || S.only === k;
function ruettel(H) {
  const w = werte(), o = H.om * S.nr / 100, m = IPS * VX * NRV, aL = Math.atan2(w.L[1], w.L[0]), aV = Math.atan2(w.Q[1], w.Q[0]), L = an('lat') ? w.lat * m / o : 0, Q = an('vert') ? w.vert * m / o : 0, N = an('n') ? w.n * m / (o * H.N) : 0, t = BXX().tail / cpm(H), Y = an('tail') ? w.tail * m / (o * t) : 0;
  // Über der Resonanz: der Rumpf weicht gegen die Kraft aus
  return { z: -L * Math.cos(PSI + aL - H.dir * PI / 2), x: 0.35 * L * Math.cos(PSI + aL), nose: Q * Math.cos(PSI + aV), y: -N * Math.cos(H.N * PSI), tail: Y * Math.cos(PSI * t) };
}
/* ---------- Markierstab: Mensch neben dem Rotor, weisses Band, die gefärbten Spitzen lassen Striche zurück ---------- */
const A0 = 42 * DEG, dirA = V(Math.cos(A0), 0, Math.sin(A0));                          // Ort des Blitzes und des Bands: vorn rechts
const FLAG = group(scene), FP = GMEN.person({ tint: '#ffc861', stand: true, belt: true, headset: true }); FLAG.add(FP); let fahneKey = '';
const STAB = mesh(new T.CylinderGeometry(1, 1, 1, 12), mStd('#aeb6bf', { metalness: 0.6, roughness: 0.35 }), FLAG), BAND = mesh(new T.PlaneGeometry(0.24, 0.9), new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 0.9 }), FLAG), STRICH = BC.map(c => mesh(new T.BoxGeometry(0.241, 0.024, 0.012), new T.MeshBasicMaterial({ color: lin(c), side: T.DoubleSide, toneMapped: false }), FLAG));
FLAG.traverse(m => { m.raycast = () => {}; }); [STAB, BAND].forEach(m => { m.castShadow = true; });
function fahne(H, ph) {
  FLAG.visible = S.flag; if (!S.flag) return; const r = H.R * Math.cos(flug().b0) + 0.012, c = HC.clone(), top = HC.y + H.R * Math.sin(flug().b0), key = [S.head, top.toFixed(2)].join();
  BAND.position.copy(c).addScaledVector(dirA, r + 0.02).setY(top); BAND.rotation.y = PI / 2 - A0; const q = V(0, 0, 0).copy(c).addScaledVector(dirA, r + 1.75).setY(groundY());
  if (key !== fahneKey) { fahneKey = key; FP.position.copy(q).setY(groundY() + 0.02); FP.rotation.y = PI - A0; GMEN.pose(FP, { stand: true, hands: [V(0.34, 0.62, -0.1), V(0.42, 0.86, 0.06)] }); FP.updateMatrixWorld(true); const B = new T.Box3().setFromObject(FP); FP.position.y += groundY() - B.min.y; }
  FP.updateMatrixWorld(true); const a = FP.localToWorld(V(0.2, 0.42, -0.02)), b = BAND.position.clone().addScaledVector(dirA, 0.02).setY(top - 0.42), e = BAND.position.clone().addScaledVector(dirA, 0.02).setY(top + 0.45), d = b.clone().sub(a), L = d.length(); STAB.position.copy(a).addScaledVector(d, 0.5); STAB.scale.set(0.018, L, 0.018); STAB.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(L));
  const h = werte().h; STRICH.forEach((m, i) => { m.visible = i < H.N && ZT > 1.2 && NRV > 0.8; if (m.visible) { m.position.copy(BAND.position).addScaledVector(dirA, 0).setY(top + h[i] / 1000 * EXT()); m.rotation.y = BAND.rotation.y; } });
}
