// Zwei offene Instrumente: links dreht der Kreisel die Kugel mit dem Horizont, rechts dreht er über ein Getriebe mit Richtungsumkehr das Flugzeugsymbol.
// Das Gehäuse rollt mit dem Flugzeug, der Kreisel bleibt aufrecht. Übersetzungen stimmen genau (1 : −1); im wirklichen Gerät besorgen das oft Stellmotoren.
const LAB = group(scene), labL = new T.DirectionalLight(0xffffff, 0); labL.position.set(-9, 20, 14); labL.castShadow = true; labL.shadow.mapSize.set(2048, 2048); labL.shadow.bias = -0.0004; labL.shadow.normalBias = 0.03; labL.shadow.radius = 5; Object.assign(labL.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); scene.add(labL, labL.target);
const BGT = canvasTex(8, 512); BGT.t.encoding = T.sRGBEncoding; const paintBg = d => { const g = BGT.g, q = g.createLinearGradient(0, 0, 0, 512); (d ? ['#0a1326', '#16243f', '#0c1629'] : ['#dce8f5', '#f2f7fc', '#c3d2e3']).forEach((c, i) => q.addColorStop(i * 0.5, c)); g.fillStyle = q; g.fillRect(0, 0, 8, 512); BGT.t.needsUpdate = true; }; themeHooks.push(paintBg);
const floorM = new T.ShadowMaterial({ opacity: 0.3 }), LFL = mesh(new T.PlaneGeometry(160, 160), floorM, LAB, [0, -4.4, 0], [-Math.PI / 2, 0, 0]); LFL.receiveShadow = true;
const MM = { blk: mStd('#1b2027', { roughness: 0.42, metalness: 0.35 }), steel: mStd('#c5ced9', { roughness: 0.24, metalness: 0.85 }), brass: mStd('#c99a45', { roughness: 0.28, metalness: 0.9 }), yel: mStd('#f0a800', { roughness: 0.6, metalness: 0, envMapIntensity: 0.4, emissive: lin('#ffb400'), emissiveIntensity: 0.3 }), gW: mStd('#3f8fe8', { roughness: 0.35, metalness: 0.45 }), gR: mStd('#f08a2c', { roughness: 0.35, metalness: 0.45 }), glas: new T.MeshStandardMaterial({ color: lin('#9fc3ea'), transparent: true, opacity: 0.13, roughness: 0.1, metalness: 0.2, side: T.DoubleSide, depthWrite: false }) };
const BENCH = group(LAB), INST = {};
// Kugel mit Himmel, Boden und Leiter. Die Mitte der Vorderseite zeigt nach +z
const BALLT = (() => { const K = canvasTex(2048, 1024), g = K.g; const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#1560b4'); q.addColorStop(1, '#3f9bea'); g.fillStyle = q; g.fillRect(0, 0, 2048, 512); const r = g.createLinearGradient(0, 512, 0, 1024); r.addColorStop(0, '#96602a'); r.addColorStop(1, '#5a3413'); g.fillStyle = r; g.fillRect(0, 512, 2048, 512); g.fillStyle = '#fff'; g.fillRect(0, 507, 2048, 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 34px ' + FONT; const cx = 512, pd = 1024 / 180; for (let p = -60; p <= 60; p += 5) { if (!p) continue; const y = 512 - p * pd, w = p % 10 ? 42 : 86; g.fillRect(cx - w, y - 2.5, 2 * w, 5); if (p % 10 === 0) for (const s of [-1, 1]) g.fillText(Math.abs(p), cx + s * (w + 34), y + 1); } K.t.encoding = T.sRGBEncoding; K.t.anisotropy = 16; return K.t; })();
const zahnrad = (r, n, h, m, loch) => { const s = new T.Shape(), a = TAU / n, t = 0.055; for (let i = 0; i < n; i++) for (const [u, q] of [[0, -t], [0.22, -t], [0.32, t], [0.68, t], [0.78, -t]]) { const w = (i + u - 0.5) * a, x = Math.sin(w) * (r + q), y = Math.cos(w) * (r + q); i || u ? s.lineTo(x, y) : s.moveTo(x, y); } if (loch) { const p = new T.Path(); p.absarc(0, 0, loch, 0, TAU, true); s.holes.push(p); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 48 }); g.translate(0, 0, -h / 2); return new T.Mesh(g, m); };
// Innen verzahnter Ring
const innenRad = (r, n, ra, h, m) => { const s = new T.Shape(); s.absarc(0, 0, ra, 0, TAU, false); const p = new T.Path(), a = TAU / n, t = 0.055; for (let i = 0; i < n; i++) for (const [u, q] of [[0, t], [0.22, t], [0.32, -t], [0.68, -t], [0.78, t]]) { const w = -(i + u) * a, x = Math.sin(w) * (r + q), y = Math.cos(w) * (r + q); i || u ? p.lineTo(x, y) : p.moveTo(x, y); } s.holes.push(p); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 64 }); g.translate(0, 0, -h / 2); return new T.Mesh(g, m); };
// r1, r2 so gewählt, dass das Symbol genau gleich weit rollt wie das Gehäuse gegen den Kreisel (R1·r2 = r1·R2)
const GR = (() => { const R1 = 1.5, r1 = 0.35, r2 = r1 * (R1 + r1) / (R1 - r1); return { R1, r1, r2, R2: R1 + r1 + r2, d: R1 + r1 }; })();
function symbol(par, m, z) { const g = group(par, [0, 0, z]), b = (w, h, x, y, r) => mesh(new T.BoxGeometry(w, h, 0.1), m, g, [x, y, 0], [0, 0, r || 0]); return { g, b }; }
function makeInst(k) {
  const root = group(BENCH), CASE = group(root), I = { k, root, CASE }, RB = 1.86, cyl = (r, l, m, p, pos) => mesh(new T.CylinderGeometry(r, r, l, 32), m, p, pos, [Math.PI / 2, 0, 0]);
  // Gehäuse: Frontring, unten Blech, oben Glas, Rückwand als Ring
  const ring = new T.Mesh(new T.LatheGeometry([[2.28, 2.3], [2.62, 2.42], [2.95, 2.36], [3.06, 2.1], [3.06, 1.6], [2.66, 1.5], [2.55, 1.6], [2.28, 2.3]].map(([r, y]) => new T.Vector2(r, y)), 96), MM.blk); ring.rotation.x = Math.PI / 2; CASE.add(ring);
  for (const [a, l, m] of [[0, TAU, MM.blk], [0, TAU, MM.glas]]) { const c = mesh(new T.CylinderGeometry(2.66, 2.66, 6.6, 64, 1, true, a, l), m === MM.glas ? m : Object.assign(m.clone(), { side: T.DoubleSide }), CASE, [0, 0, -1.75], [Math.PI / 2, 0, 0]); if (m === MM.glas) c.renderOrder = 5; I.shell = (I.shell || []).concat(c); }
  const back = mesh(new T.RingGeometry(0.5, 2.66, 64), Object.assign(MM.blk.clone(), { side: T.DoubleSide }), CASE, [0, 0, -5.05]); back.visible = true; cyl(0.16, 0.5, MM.steel, CASE, [0, 0, -4.85]); mesh(new T.BoxGeometry(0.12, 5.1, 0.1), MM.steel, CASE, [0, 0, -5.0]);
  I.mask = mesh(new T.CircleGeometry(2.62, 64), new T.MeshBasicMaterial({ color: lin('#0d1116') }), CASE, [0, 0, -1.35]);
  // Skala der Querlage auf dem Frontring
  const M_ = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), marks = k === 'W' ? [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60] : [-60, -45, -30, -15, 0, 15, 30, 45, 60]; for (const a of marks) { const big = a % 30 === 0; for (const sd of k === 'W' ? [0] : [-1, 1]) { const w = k === 'W' ? a * DEG : sd * (90 * DEG) + a * DEG, r = 2.66, m = mesh(new T.BoxGeometry(big ? 0.075 : 0.045, big ? 0.34 : 0.22, 0.02), M_, CASE, [Math.sin(w) * r, Math.cos(w) * r, 2.45], [0, 0, -w]); m.renderOrder = 2; } }
  // Kugel
  const BR = I.BR = group(CASE), BP = I.BP = group(BR); const ball = mesh(new T.SphereGeometry(RB, 64, 48), mStd('#a9adb3', { map: BALLT, roughness: 0.8, metalness: 0, envMapIntensity: 0.35 }), BP); ball.rotation.y = 0; I.ball = ball;
  // Kreisel hinten: Rahmen (rollt gegen das Gehäuse), Läufer mit senkrechter Achse
  const FR = I.FR = group(CASE), z0 = -3.35; cyl(0.1, 0.8, MM.steel, FR, [0, 0, -4.45]); cyl(0.1, 0.8, MM.steel, FR, [0, 0, -2.15]); const rg = mesh(new T.TorusGeometry(1.1, 0.085, 14, 64), k === 'W' ? MM.gW : MM.steel, FR, [0, 0, z0], [Math.PI / 2, 0, 0]); const HO = I.HO = group(FR, [0, 0, z0]); mesh(new T.CylinderGeometry(0.05, 0.05, 2.2, 12), MM.steel, HO, null, [0, 0, Math.PI / 2]); const RO = I.RO = group(HO); const rot = mesh(new T.LatheGeometry([[0.12, -0.32], [0.45, -0.32], [0.5, -0.12], [0.78, -0.24], [0.84, -0.2], [0.84, 0.2], [0.78, 0.24], [0.5, 0.12], [0.45, 0.32], [0.12, 0.32]].map(([r, y]) => new T.Vector2(r, y)), 48), MM.brass, RO); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; mesh(new T.CylinderGeometry(0.07, 0.07, 0.52, 14), MM.blk, RO, [Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65]); } mesh(new T.CylinderGeometry(0.07, 0.07, 1.9, 16), MM.steel, HO); for (const y of [-0.95, 0.95]) mesh(new T.SphereGeometry(0.12, 16, 10), MM.steel, HO, [0, y, 0]);
  if (k === 'W') {
    // Rahmen trägt die Kugel: beide bleiben waagrecht. Welle zur Kugel
    cyl(0.14, 1.2, MM.gW, BR, [0, 0, -2.1]); for (const s of [-1, 1]) mesh(new T.TorusGeometry(2.02, 0.05, 10, 40, Math.PI / 2), MM.gW, BR, null, [Math.PI / 2, 0, s > 0 ? Math.PI : -Math.PI / 2]);
    const q = symbol(CASE, MM.yel, 2.12); q.b(1.05, 0.13, -1.12, 0); q.b(1.05, 0.13, 1.12, 0); q.b(0.13, 0.36, -0.62, -0.13); q.b(0.13, 0.36, 0.62, -0.13); q.b(0.2, 0.2, 0, 0); mesh(new T.BoxGeometry(0.62, 0.05, 0.05), MM.yel, q.g, [-1.95, 0, 0]); mesh(new T.BoxGeometry(0.62, 0.05, 0.05), MM.yel, q.g, [1.95, 0, 0]); I.SY = q.g;
    const p = new T.Shape(); p.moveTo(0, 0.36); p.lineTo(-0.17, 0); p.lineTo(0.17, 0); p.closePath(); const pt = mesh(new T.ExtrudeGeometry(p, { depth: 0.04, bevelEnabled: false }), MM.yel, BR, [0, 2.0, 2.18]); I.PT = pt; mesh(new T.TorusGeometry(2.14, 0.035, 8, 80), MM.gW, BR, [0, 0, 2.14]); for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.05, 0.05, 2.2), MM.gW, BR, [s * 2.14, 0, 1.05]);
  } else {
    cyl(0.12, 1.0, MM.steel, CASE, [0, 0, -1.9]);
    I.G1 = zahnrad(GR.R1, 60, 0.18, MM.gR); I.G1.position.z = -2.42; FR.add(I.G1); I.SH = group(CASE, [0, GR.d, 0]); const a = zahnrad(GR.r1, 14, 0.24, MM.steel), b = zahnrad(GR.r2, 22, 0.2, MM.steel); a.position.z = -2.42; b.position.z = 1.62; I.SH.add(a, b); cyl(0.07, 4.2, MM.steel, I.SH, [0, 0, -0.4]);
    const q = I.Q = group(CASE), iR = innenRad(GR.R2, 95, 2.52, 0.18, MM.gR); iR.position.z = 1.62; q.add(iR);
    const sy = symbol(q, MM.yel, 2.1); sy.b(1.9, 0.13, -1.22, 0); sy.b(1.9, 0.13, 1.22, 0); mesh(new T.CylinderGeometry(0.21, 0.21, 0.12, 28), MM.yel, sy.g, null, [Math.PI / 2, 0, 0]); sy.b(0.1, 0.62, 0, 0.42); sy.b(0.6, 0.08, 0, 0.62); for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.14, 0.09, 0.5), MM.yel, sy.g, [s * 2.2, 0, -0.27]); I.SY = sy.g;
  }
  CASE.traverse(o => { if (o.isMesh && !o.material.transparent && o.material !== M_) { o.castShadow = true; o.receiveShadow = true; } }); I.shell.forEach(c => { c.castShadow = false; }); I.ball.receiveShadow = I.mask.receiveShadow = I.mask.castShadow = false; return INST[k] = I;
}
makeInst('W'); makeInst('R');
// Wahrer Horizont im Raum hinter beiden Instrumenten
const HZL = tubes(3); HZL.position.z = 0; LAB.add(HZL); tubeGeo([{ p: seg(V(-9.5, 0, 2.7), V(9.5, 0, 2.7), 40), c: '#ffffff', a: 0.95, dash: 34 }], HZL.geometry); HZL.material.depthTest = false; HZL.renderOrder = 12;
let rotA = 0;
// ride: 1 = das Bild rollt mit dem Gehäuse (so sieht es der Pilot), 0 = im Raum
function poseInst(I, ph, th, ride) {
  const p = ph * DEG, q = th * DEG, W = I.k === 'W'; I.root.rotation.set(ride ? 0 : q * 0.6, 0, ride ? 0 : -p, 'ZXY'); I.BR.rotation.z = W ? p : 0; I.BP.rotation.x = q; I.FR.rotation.z = p; I.HO.rotation.x = -q; I.RO.rotation.y = rotA; if (!W) { I.SH.rotation.z = -p * GR.R1 / GR.r1; I.Q.rotation.z = -p; }
}
let rideK = 1;
function runBench(s, dt) {
  if (S.play) rotA += dt * 14; const T_ = S.mode === 'test', want = T_ || S.view === 'front' ? 1 : 0; rideK = want; const one = S.one, both = !one;
  for (const k of ['W', 'R']) { const I = INST[k]; I.root.visible = both || one === k; I.root.position.x = both ? (k === 'W' ? -4 : 4) : 0; poseInst(I, s.ph, s.th, rideK); const o = S.view === 'open' && !T_; I.shell[0].visible = !o; I.shell[1].visible = o; I.mask.visible = !o; }
  HZL.visible = !T_ && S.view === 'room';
}
