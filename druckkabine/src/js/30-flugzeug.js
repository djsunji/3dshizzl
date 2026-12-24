// Das Flugzeug: der A321neo mit Kabine, Cockpit und Systemen (aus a321neo, siehe a321neo/src/a321-auszug.js und kabine-anim.js),
// Haut durchsichtig, dazu
// Ausflussventil, Sicherheitsventile, Luftteilchen, Löcher, Nebel, Masken, Sauerstoffgenerator und Pilotenmasken.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y ab Boden nach oben, z nach rechts (sd = +1 rechts, −1 links).
// Kabinenboden bei y 3,39, Rumpfmitte 3,82, Cockpit-Rückwand X 4,69, hintere Druckkalotte X 38,4.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT;
scene.add(ACF);
// Fahrwerk und Klappen eingefahren
E.pose({ gear: 0, conf: 0 });
const midY = X => (E.fTop(X) + E.fBot(X)) / 2;
// Was man sieht: Kabine, Klimaanlage, Zapfluft, Sauerstoff; ohne Treibstoff, Hydraulik, Elektrik usw.
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 1, ac: 1, oxy: 1, water: 0, fire: 0, gear: 0, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
// Die grünen Sauerstoff-Kästen des Systembilds weg: hier gibt es echte Klappen und Masken
for (const o of E.pickables) if (o.userData.pid === 'o2pax') o.visible = false;
// Cockpit-Trennwand und Tür (für den Blick ins Cockpit von hinten ausblendbar)
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
// Gepäckfächer: eigenes Material, damit sie bei den Sauerstoffmasken durchsichtig werden
const BINS = E.pickables.filter(o => o.userData.pid === 'bins');
const BIN_GLASS = E.M.bin.clone(); BIN_GLASS.transparent = true; BIN_GLASS.opacity = 0.22; BIN_GLASS.depthWrite = false;
function binsGlass(on) { for (const b of BINS) b.material = on ? BIN_GLASS : E.M.bin; }
const MONUMENTS = E.pickables.filter(o => o.userData.pid === 'galley' || o.userData.pid === 'lav');
function monumentsShow(on) { for (const o of MONUMENTS) o.visible = on; }
function cockpitOpen(on) { for (const o of CKBULK) o.visible = !on; }
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
// Haut durchsichtig
let skinOp = 0.16;
function setSkin(op) {
  skinOp = op;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
  E.lineMat.opacity = 0.9 * Math.min(1, op * 2.5);
}
setSkin(skinOp);
// Kabinenwand innen etwas heller, damit man von aussen hineinsieht
if (E.M.cabinWall) E.M.cabinWall.side = T.BackSide;

/* ---------- Punkte auf der Haut ---------- */
const skinPt = (X, y, sd, off) => E.surfFrame(X, E.tAtY(X, y, sd), off || 0);
// Rahmen auf der Haut: Ursprung p, z = Normale nach aussen, x = nach hinten (Welt −x), y = ringsum
function skinBasis(X, y, sd, off) {
  const f = skinPt(X, y, sd, off), n = f.n.clone().normalize(), ax = V(-1, 0, 0), ay = n.clone().cross(ax).normalize(), ax2 = ay.clone().cross(n).normalize();
  const m = new T.Matrix4().makeBasis(ax2, ay, n); return { p: f.p, n, q: new T.Quaternion().setFromRotationMatrix(m) };
}

/* ---------- Ausflussventil (Outflow valve) hinten rechts unten ---------- */
const OFV = { X: 34.0, y: 2.77, sd: 1 };
const OFVG = new T.Group(); ACF.add(OFVG);
{
  const b = skinBasis(OFV.X, OFV.y, OFV.sd, 0.004); OFVG.position.copy(b.p); OFVG.quaternion.copy(b.q); OFV.n = b.n; OFV.p = b.p.clone();
  const W = 0.46, H = 0.3;
  const frame = new T.Group(); OFVG.add(frame);
  const fm = mStd('#c3cad2', { metalness: 0.85, roughness: 0.3 });
  for (const [w, h, x, y] of [[W + 0.06, 0.03, 0, H / 2 + 0.015], [W + 0.06, 0.03, 0, -H / 2 - 0.015], [0.03, H, W / 2 + 0.015, 0], [0.03, H, -W / 2 - 0.015, 0]]) mesh(new T.BoxGeometry(w, h, 0.03), fm, frame, [x, y, 0]);
  // Schacht nach innen
  const duct = mesh(new T.BoxGeometry(W, H, 0.26), mStd('#3a4048', { roughness: 0.6, metalness: 0.4, side: T.DoubleSide, transparent: true, opacity: 0.9 }), OFVG, [0, 0, -0.14]);
  duct.material.side = T.BackSide;
  // Zwei Klappen: vordere klappt nach aussen, hintere nach innen (Schubrückgewinnung wie bei Airlinern üblich)
  const dm = mStd('#eef1f4', { roughness: 0.35, metalness: 0.3 });
  OFV.fwd = new T.Group(); OFV.fwd.position.set(-W / 2, 0, 0); OFVG.add(OFV.fwd);
  mesh(new T.BoxGeometry(W * 0.48, H - 0.02, 0.018), dm, OFV.fwd, [W * 0.24, 0, 0]);
  OFV.aft = new T.Group(); OFV.aft.position.set(W / 2, 0, 0); OFVG.add(OFV.aft);
  mesh(new T.BoxGeometry(W * 0.48, H - 0.02, 0.018), dm, OFV.aft, [-W * 0.24, 0, 0]);
  // Antrieb (Motor und Stange) innen
  const act = mesh(new T.CylinderGeometry(0.045, 0.045, 0.16, 18), mStd('#2c3440', { metalness: 0.6, roughness: 0.4 }), OFVG, [0, H / 2 + 0.07, -0.16], [0, 0, Math.PI / 2]);
  mesh(new T.BoxGeometry(0.1, 0.08, 0.08), mStd('#1d6fe0', { roughness: 0.4 }), OFVG, [0.11, H / 2 + 0.07, -0.16]);
  OFV.rod = mesh(new T.CylinderGeometry(0.008, 0.008, 1, 8), M.chrome, OFVG);
  void act;
}
function placeOFV(open) {
  const a = clamp(open, 0, 1) * 62 * DEG;
  OFV.fwd.rotation.y = a; OFV.aft.rotation.y = a;   // beide Klappen drehen gleich: vorne hinaus, hinten hinein
  const p0 = V(0.04, 0.17, -0.16), p1 = V(-0.18 + 0.2 * Math.cos(a), 0.06, -0.2 * Math.sin(a) * 0.4);
  OFV.rod.position.copy(p0).add(p1).multiplyScalar(0.5); OFV.rod.scale.y = p0.distanceTo(p1);
  OFV.rod.quaternion.setFromUnitVectors(V(0, 1, 0), p1.clone().sub(p0).normalize());
}
placeOFV(0.1);

/* ---------- Sicherheitsventile im hinteren Druckschott, Unterdruckventil unten ---------- */
const SAFE = [];
{
  const yc = midY(38.4);
  for (const z of [-0.42, 0.42]) {
    const g = new T.Group(); g.position.copy(P(38.9, yc + 0.35, z)); g.rotation.z = Math.PI / 2; ACF.add(g);
    mesh(new T.CylinderGeometry(0.11, 0.11, 0.05, 28), mStd('#c3cad2', { metalness: 0.85, roughness: 0.3 }), g);
    mesh(new T.TorusGeometry(0.1, 0.012, 8, 28), M.chrome, g, [0, 0.03, 0], [Math.PI / 2, 0, 0]);
    const pop = mesh(new T.CylinderGeometry(0.085, 0.085, 0.02, 28), mStd('#e0364b', { roughness: 0.35 }), g, [0, -0.045, 0]);
    const spring = mesh(new T.CylinderGeometry(0.02, 0.02, 0.09, 10), M.steel, g, [0, -0.02, 0]);
    SAFE.push({ g, pop, spring });
  }
}
const NEG = {};
{
  const b = skinBasis(32.3, 2.75, -1, 0.004), g = new T.Group(); g.position.copy(b.p); g.quaternion.copy(b.q); ACF.add(g); NEG.g = g; NEG.n = b.n; NEG.p = b.p.clone();
  const fm = mStd('#c3cad2', { metalness: 0.85, roughness: 0.3 });
  mesh(new T.TorusGeometry(0.1, 0.014, 8, 26), fm, g);
  NEG.flap = new T.Group(); NEG.flap.position.set(0, 0.1, 0); g.add(NEG.flap);
  mesh(new T.CylinderGeometry(0.095, 0.095, 0.012, 26), mStd('#f2a516', { roughness: 0.4 }), NEG.flap, [0, -0.1, 0], [Math.PI / 2, 0, 0]);
}
function placeSafety(rel, neg) {
  for (const s of SAFE) { s.pop.position.y = -0.045 - rel * 0.07; s.spring.scale.y = 1 + rel * 1.4; s.spring.position.y = -0.02 - rel * 0.035; }
  NEG.flap.rotation.x = -neg * 55 * DEG;
}

/* ---------- Luft: Teilchen von den Packs über die Kabine zum Ausgang ---------- */
// Wege werden als Punktfolgen gebaut; ein Teilchen läuft mit Geschwindigkeit (m/s im Bild) seinen Weg ab.
function polyline(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L, len: L[L.length - 1] }; }
function along(pl, s, out) { const L = pl.L; s = clamp(s, 0, pl.len); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return out.copy(pl.pts[i - 1]).lerp(pl.pts[i], clamp(u, 0, 1)); }
function smoothPts(pts, n) { const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.25); return c.getPoints(n || pts.length * 8); }
// Zuluft: Pack → Mischkammer unter dem Boden → Steigleitung in der Seitenwand → Deckenkanal → Auslass über den Sitzreihen
function freshPath(sd, X0) {
  const a = [P(16.3, 2.2, sd * 0.85), P(15.6, 2.57, sd * 0.55), P(15.0, 2.82, sd * 0.25), P(15.1, 2.92, sd * 1.25), P(15.2, 3.62, sd * 1.75), P(15.25, 4.82, sd * 1.72), P(15.3, 5.67, sd * 0.6), P(X0 < 15.3 ? 14.7 : 15.9, 5.7, sd * 0.5), P(X0, 5.7, sd * 0.5)];
  return polyline(smoothPts(a, 60));
}
// Kabinenluft: aus dem Auslass an der Decke, unter den Gepäckfächern über die Sitze, zum Bodengitter an der Seitenwand, unter dem Boden nach hinten
function cabinPath(sd, X0) {
  const a = [P(X0, 5.58, sd * 0.42), P(X0 + 0.15, 5.15, sd * 0.36), P(X0 + 0.25, 4.76, sd * 0.85), P(X0 + 0.38, 4.1, sd * 1.66), P(X0 + 0.45, 3.5, sd * 1.78), P(X0 + 0.6, 3.22, sd * 1.5), P((X0 + 33.2) / 2 + 0.6, 3.0, sd * 1.15), P(Math.max(33.2, X0 + 1), 2.95, sd * 0.4)];
  return polyline(smoothPts(a, 50));
}
// Ausgänge: Ausflussventil, Sicherheitsventile (durch die Druckkalotte in den Heckkonus und hinaus), Lecks
const exitPaths = {
  ofv: () => polyline(smoothPts([P(33.2, 2.95, 0.4), P(33.6, 2.9, 0.75), OFV.p.clone().addScaledVector(OFV.n, -0.25), OFV.p.clone(), OFV.p.clone().addScaledVector(OFV.n, 0.7).add(V(-0.8, 0, 0)), OFV.p.clone().addScaledVector(OFV.n, 1.1).add(V(-4.5, -0.2, 0))], 40)),
  relief: () => { const y = midY(38.4) + 0.35; return polyline(smoothPts([P(33.2, 2.95, 0.1), P(35.6, 3.5, 0.2), P(37.6, y - 0.1, 0.42), P(38.9, y, 0.42), P(39.6, y + 0.05, 0.42), P(41.5, midY(41.5), 0.25), P(43.6, midY(43.6), 0.08), P(47.5, midY(44.2), 0)], 40)); },
};
const FLOW = { n: 0, items: [] };
{
  const NP = 520, geo = new T.SphereGeometry(0.045, 8, 6), mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const im = new T.InstancedMesh(geo, mat, NP); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; ACF.add(im);
  im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NP * 3), 3);
  FLOW.im = im; FLOW.n = NP;
  const ofvP = exitPaths.ofv(), relP = exitPaths.relief();
  FLOW.exits = { ofv: ofvP, relief: relP };
  for (let i = 0; i < NP; i++) {
    const sd = i % 2 ? 1 : -1, X0 = 5.4 + Math.random() * 30.4;
    FLOW.items.push({ f: freshPath(sd, X0), c: cabinPath(sd, X0), seg: Math.floor(Math.random() * 3), s: Math.random() * 30, ex: 'ofv', jit: V((Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.08) });
  }
}
const _m4 = new T.Matrix4(), _v = new T.Vector3(), _c = new T.Color(), _q = new T.Quaternion(), _sc = new T.Vector3();
const COL = { air: lin(C.air), cab: lin(C.cab), out: lin(C.out), jet: lin(C.jet) };
// st: { packs 0..1, ofv 0..1 (Fluss hinaus), relief 0..1, leak, show }
function placeFlow(dt, st) {
  const im = FLOW.im;
  for (let i = 0; i < FLOW.n; i++) {
    const p = FLOW.items[i];
    let show = st.show && (p.seg > 0 || st.packs > 0.02);
    // Fluss durch die Kabine: wie viel kommt herein; ohne Packs langsamer (nur noch die Lecks ziehen)
    const vIn = 3.2 * st.packs, vCab = 0.9 * Math.max(st.packs, 0.25), vOut = 4.5;
    if (p.seg === 0) { p.s += vIn * dt; if (p.s >= p.f.len) { p.seg = 1; p.s = 0; } along(p.f, p.s, _v); _c.copy(COL.air); }
    else if (p.seg === 1) {
      p.s += vCab * dt;
      if (p.s >= p.c.len) {
        const wO = st.ofv, wR = st.relief * 1.5, sum = wO + wR;
        if (sum < 0.03) { p.s = p.c.len; show = show && Math.random() < 0.6; }        // Ventil zu: die Luft staut sich
        else { p.ex = Math.random() * sum < wO ? 'ofv' : 'relief'; p.seg = 2; p.s = 0; }
      }
      along(p.c, p.s, _v); _c.copy(COL.cab);
    } else {
      const pl = FLOW.exits[p.ex]; p.s += vOut * (p.ex === 'ofv' ? 0.6 + st.ofv * 1.6 : 1.2) * dt;
      if (p.s >= pl.len) { p.seg = st.packs > 0.02 ? 0 : 1; p.s = 0; }
      along(pl, p.s, _v); _c.copy(COL.out);
    }
    _v.add(p.jit);
    const sc = show ? 1 : 0; _sc.set(sc, sc, sc);
    _m4.compose(_v, _q, _sc); im.setMatrixAt(i, _m4); im.setColorAt(i, _c);
  }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
}

/* ---------- Löcher: Türdichtung, Fenster, Frachttür ---------- */
const HOLE = {};
{
  // Fenster links über dem Flügel, Loch mit ausgefranstem Rand
  const wX = E.WINX[25], b = skinBasis(wX, E.WINY, -1, 0.012), g = new T.Group(); g.position.copy(b.p); g.quaternion.copy(b.q); ACF.add(g);
  const sh = new T.Shape(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, r = 1 + 0.18 * Math.sin(a * 5) * Math.cos(a * 3); const x = Math.cos(a) * 0.2 * r, y = Math.sin(a) * 0.26 * r; if (k) sh.lineTo(x, y); else sh.moveTo(x, y); }
  mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: 0x050608, side: T.DoubleSide }), g);
  mesh(new T.TorusGeometry(0.24, 0.025, 6, 30), mStd('#8d96a0', { metalness: 0.8, roughness: 0.5 }), g, [0, 0, 0.01]).scale.set(0.9, 1.15, 1);
  HOLE.window = { g, p: b.p.clone(), n: b.n.clone(), X: wX };
  g.visible = false;
  // Türdichtung vorne links (L1): kein sichtbares Loch, nur ein feiner Strahl am Türspalt
  const d = skinBasis(5.33 - 0.41, 4.45, -1, 0.02);
  HOLE.seal = { p: d.p.clone(), n: d.n.clone(), X: 4.95 };
  // hintere Frachttür rechts: fliegt auf
  const door = E.doorsArr.find(x => x.kind === 'cargo' && x.H0.x < 0);
  const c = skinBasis(29.62, 2.64, 1, 0.02);
  HOLE.door = { door, p: c.p.clone(), n: c.n.clone(), X: 29.62 };
  // Das Türblatt bleibt deckend, damit man es an der durchsichtigen Haut sieht; dahinter eine dunkle Öffnung
  if (door) for (const o of door.meshes) { o.material = o.material.clone(); o.material.transparent = false; o.material.opacity = 1; o.material.depthWrite = true; }
  const dk = new T.Group(); dk.position.copy(c.p).addScaledVector(c.n.clone().normalize(), -0.03); dk.quaternion.copy(c.q); ACF.add(dk);
  mesh(new T.PlaneGeometry(1.82, 1.24), new T.MeshBasicMaterial({ color: 0x050608, side: T.DoubleSide }), dk);
  HOLE.door.dark = dk; dk.visible = false;
}
function placeHole(kind, open) {
  HOLE.window.g.visible = kind === 'window' && open > 0;
  const d = HOLE.door.door;
  HOLE.door.dark.visible = kind === 'door' && open > 0;
  if (d) { const a = kind === 'door' ? smooth(open, 0, 1) * 118 * DEG : 0; d.piv.quaternion.setFromAxisAngle(V(1, 0, 0), -d.sd * a); }
}

/* ---------- Strahl durchs Loch, Nebel, umherfliegendes Papier ---------- */
const JET = { n: 260, items: [] };
{
  const im = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), new T.MeshBasicMaterial({ color: lin('#dfe8f2'), transparent: true, opacity: 0.85, toneMapped: false }), JET.n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; ACF.add(im); JET.im = im;
  for (let i = 0; i < JET.n; i++) JET.items.push({ a: P(6 + Math.random() * 30, 3.6 + Math.random() * 1.8, (Math.random() - 0.5) * 3.2), u: Math.random(), spd: 0.6 + Math.random() * 0.8, sp: V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5) });
}
// Papierstücke: im Stand verteilt, beim grossen Loch zum Loch gerissen
const PAPER = { n: 40, items: [] };
{
  const im = new T.InstancedMesh(new T.PlaneGeometry(0.21, 0.15), mStd('#f7f5ef', { roughness: 0.9, side: T.DoubleSide }), PAPER.n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; ACF.add(im); PAPER.im = im;
  for (let i = 0; i < PAPER.n; i++) PAPER.items.push({ a: P(7 + Math.random() * 28, 3.95 + Math.random() * 0.3, (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 1.3)), r: V(Math.random() * 6, Math.random() * 6, Math.random() * 6), d: Math.random() });
}
// Nebel in der Kabine: innere Hülle, weiss, durchsichtig
const FOG = (function () {
  const xs = []; for (let X = E.XCB + 0.1; X < E.XAB - 0.1; X += 0.5) xs.push(X);
  const rings = xs.map(X => { const r = []; for (let j = 0; j < 40; j++) { const t = j / 40 * TAU; const q = E.fpt(X, t, 0.16); if (q.y < E.FLY + 0.02) q.y = E.FLY + 0.02; r.push(q); } return r; });
  const pos = [], idx = []; rings.forEach(r => r.forEach(p => pos.push(p.x, p.y, p.z)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < 40; j++) { const a = i * 40 + j, b = i * 40 + (j + 1) % 40, c = (i + 1) * 40 + j, d = (i + 1) * 40 + (j + 1) % 40; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xf2f6fa, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
  m.renderOrder = 5; ACF.add(m); return m;
})();
function holeInfo(kind) { return kind === 'window' ? HOLE.window : kind === 'door' ? HOLE.door : HOLE.seal; }
// st: { kind, rush 0..1 (Stärke des Ausströmens), fog 0..1, show, t }
function placeJet(dt, st) {
  const im = JET.im, h = holeInfo(st.kind), on = st.rush > 0.01 && st.show;
  for (let i = 0; i < JET.n; i++) {
    const p = JET.items[i];
    if (!on) { _sc.set(0, 0, 0); _m4.compose(p.a, _q, _sc); im.setMatrixAt(i, _m4); continue; }
    const big = st.kind !== 'seal';
    p.u += dt * p.spd * (big ? 0.35 + st.rush * 1.6 : 0.6);
    if (p.u > 1) { p.u = 0; p.a.copy(big ? P(clamp(lerp(h.X - 9, h.X + 9, Math.random()), 5.2, 37.6), 3.6 + Math.random() * 1.8, (Math.random() - 0.5) * 3.2) : h.p.clone().addScaledVector(h.n, -0.15).add(V((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.6, 0))); }
    // erst zum Loch, dann hinaus und nach hinten weg
    const u = p.u, k = big ? 0.7 : 0.3;
    if (u < k) _v.copy(p.a).lerp(h.p, Math.pow(u / k, 2.2));
    else { const w = (u - k) / (1 - k); _v.copy(h.p).addScaledVector(h.n, w * (big ? 3 : 1.2)).add(V(-w * w * (big ? 9 : 3), 0, 0)).addScaledVector(p.sp, w * (big ? 1.2 : 0.3)); }
    const s = big ? 0.6 + st.rush * 0.8 : 0.45; _sc.set(s, s, s);
    _m4.compose(_v, _q, _sc); im.setMatrixAt(i, _m4);
  }
  im.instanceMatrix.needsUpdate = true;
  // Papier: wird bei Fenster und Frachttür mitgerissen
  const pim = PAPER.im, pull = st.kind === 'door' ? st.rush : st.kind === 'window' ? st.rush * 0.5 : 0;
  for (let i = 0; i < PAPER.n; i++) {
    const p = PAPER.items[i], w = clamp(pull * 1.6 - p.d * 0.6, 0, 1);
    _v.copy(p.a).lerp(h.p.clone().addScaledVector(h.n, 2 * w * w), w);
    _q.setFromEuler(new T.Euler(p.r.x + st.t * 7 * w, p.r.y + st.t * 5 * w, p.r.z));
    const s = st.paper && (w < 0.98) ? 1 : 0; _sc.set(s, s, s); _m4.compose(_v, _q, _sc); pim.setMatrixAt(i, _m4);
  }
  _q.identity(); pim.instanceMatrix.needsUpdate = true;
  FOG.material.opacity = st.fog * (isDark() ? 0.5 : 0.62); FOG.visible = st.fog > 0.01;
}

/* ---------- Masken über den Sitzen (drei je Reihe und Seite, aus der Serviceeinheit unter dem Gepäckfach) ---------- */
const MASK = { topY: 4.94, drop: 0.66, z: [0.95, 1.29, 1.12], seatZ: [0.49, 1.0], faceY: 4.59, hipY: E.FLY + 0.5 };
const MASKS = { items: [] };
{
  const rows = [];
  for (const r of E.rows) for (const sd of [-1, 1]) rows.push({ X: r.X - 0.15, sd });   // X: 15 cm vor der Sitzmitte
  const cupG = new T.CylinderGeometry(0.062, 0.045, 0.085, 18, 1, true), bagG = new T.SphereGeometry(0.055, 12, 8);
  const cupM = mStd(C.mask, { roughness: 0.45, side: T.DoubleSide }), bagM = mStd('#bfe8c8', { roughness: 0.4, transparent: true, opacity: 0.75 });
  const n = rows.length * 3;
  MASKS.cup = new T.InstancedMesh(cupG, cupM, n); MASKS.bag = new T.InstancedMesh(bagG, bagM, n);
  for (const im of [MASKS.cup, MASKS.bag]) { im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; ACF.add(im); }
  MASKS.lid = new T.InstancedMesh(new T.BoxGeometry(0.24, 0.012, 0.4), mStd('#eceae4', { roughness: 0.6 }), rows.length); MASKS.lid.instanceMatrix.setUsage(T.DynamicDrawUsage); ACF.add(MASKS.lid);
  const tubePos = new Float32Array(n * 6); const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(tubePos, 3));
  MASKS.tube = new T.LineSegments(tg, new T.LineBasicMaterial({ color: lin('#e8f4ff'), transparent: true, opacity: 0.9 })); MASKS.tube.frustumCulled = false; ACF.add(MASKS.tube);
  rows.forEach((r, k) => { for (let j = 0; j < 3; j++) MASKS.items.push({ r, k, j, top: P(r.X + 0.12 - j * 0.04, MASK.topY, r.sd * MASK.z[j]), ph: Math.random() * TAU }); });
  MASKS.rows = rows;
}
// d: 0 versteckt … 1 ganz herabgefallen; pull: 0..1 (Maske zum Gesicht gezogen, nur Reihe «focusRow»); bag 0..1
function placeMasks(d, t, focusRow, pull, bag) {
  const pos = MASKS.tube.geometry.attributes.position.array, show = d > 0.001;
  MASKS.cup.visible = MASKS.bag.visible = MASKS.tube.visible = show;
  MASKS.rows.forEach((r, k) => { const a = smooth(d * 3, 0, 1) * 80 * DEG; _q.setFromAxisAngle(V(1, 0, 0), -r.sd * a); _v.copy(P(r.X + 0.08, MASK.topY + 0.008, r.sd * 1.12)); _sc.set(1, 1, 1); _m4.compose(_v, _q, _sc); MASKS.lid.setMatrixAt(k, _m4); });
  MASKS.lid.instanceMatrix.needsUpdate = true;
  if (!show) return;
  MASKS.items.forEach((m, i) => {
    let drop = MASK.drop * Math.min(1, d * 1.15) + 0.03 * Math.sin(d * 18) * (1 - d);
    let v = m.top.clone(); v.y -= drop;
    const sw = 0.025 * Math.sin(t * 1.7 + m.ph) * (1 - (m.k === focusRow ? pull : 0));
    v.x += sw; v.z += sw * 0.5;
    if (m.k === focusRow && m.j < 2 && pull > 0) { const face = P(m.r.X + 0.1, MASK.faceY, m.r.sd * MASK.seatZ[m.j]); v.lerp(face, smooth(pull, 0, 1)); }
    _q.setFromAxisAngle(V(0, 0, 1), m.k === focusRow && m.j < 2 ? smooth(pull, 0, 1) * 90 * DEG : 0);
    _sc.set(1, 1, 1); _m4.compose(v, _q, _sc); MASKS.cup.setMatrixAt(i, _m4);
    const b = m.k === focusRow ? bag : 0.25; _v.copy(v).add(V(0, -0.075, 0)); _sc.set(1 + b * 0.25, 0.8 + b * 0.6, 1 + b * 0.25); _m4.compose(_v, _q.identity(), _sc); MASKS.bag.setMatrixAt(i, _m4);
    pos.set([m.top.x, m.top.y, m.top.z, v.x, v.y + 0.04, v.z], i * 6);
  });
  MASKS.cup.instanceMatrix.needsUpdate = MASKS.bag.instanceMatrix.needsUpdate = true; MASKS.tube.geometry.attributes.position.needsUpdate = true;
}


/* ---------- Fluggäste in der gezeigten Reihe ---------- */
const PAX = [];
{
  const skinT = ['#c9a385', '#8d5b3e', '#e2c2a4'], shirts = ['#3d7be0', '#b8486a', '#4f8f5b'];
  const r = MASKS.rows[2 * 12];
  MASK.seatZ.forEach((z, i) => {
    const g = new T.Group(); g.position.copy(P(r.X + 0.3, MASK.hipY, r.sd * z)); ACF.add(g); PAX.push(g);
    const sh = mStd(shirts[i], { roughness: 0.75 }), sk = mStd(skinT[i], { roughness: 0.7 }), tr = mStd('#2b3340', { roughness: 0.8 });
    mesh(new T.CylinderGeometry(0.15, 0.17, 0.52, 16), sh, g, [0, 0.3, 0], [0, 0, 0.12]);
    mesh(new T.SphereGeometry(0.15, 16, 10, 0, TAU, 0, Math.PI / 2), sh, g, [-0.03, 0.55, 0], [0, 0, 0.12]);
    mesh(new T.CylinderGeometry(0.045, 0.05, 0.08, 12), sk, g, [-0.04, 0.62, 0]);
    mesh(new T.SphereGeometry(0.1, 20, 14), sk, g, [-0.04, 0.74, 0]);
    mesh(new T.SphereGeometry(0.103, 20, 10, 0, TAU, 0, Math.PI * 0.45), mStd(i ? '#2a1c14' : '#6b4a2b', { roughness: 0.9 }), g, [-0.06, 0.76, 0], [0, 0, 0.35]);
    for (const s of [-1, 1]) {
      mesh(new T.BoxGeometry(0.44, 0.14, 0.13), tr, g, [0.2, 0.02, s * 0.085]);
      mesh(new T.BoxGeometry(0.12, 0.44, 0.12), tr, g, [0.42, -0.2, s * 0.085]);
      mesh(new T.CylinderGeometry(0.045, 0.04, 0.42, 10), sh, g, [0.06, 0.3, s * 0.2], [0, 0, 0.5]);
    }
    g.visible = false;
  });
}

/* ---------- Sauerstoffgenerator (aufgeschnitten) über der 13. Economy-Reihe links, über dem Flügel ---------- */
const GEN = { row: 2 * 12 };   // Index in MASKS.rows: 13. Economy-Reihe, links
{
  const r = MASKS.rows[GEN.row], g = new T.Group(); g.position.copy(P(r.X + 0.16, 5.02, -1.12)); ACF.add(g); GEN.g = g;
  // Gehäuse (Stahl, aufgeschnitten: halb durchsichtig)
  const shell = mesh(new T.CylinderGeometry(0.045, 0.045, 0.24, 28, 1, true, 0, Math.PI * 1.35), mStd('#b9c2cf', { metalness: 0.9, roughness: 0.3, side: T.DoubleSide }), g, [0, 0, 0], [0, 0, Math.PI / 2]);
  shell.rotation.x = 0.9;
  for (const x of [-0.12, 0.12]) mesh(new T.CylinderGeometry(0.047, 0.047, 0.012, 28), M.steel, g, [x, 0, 0], [0, 0, Math.PI / 2]);
  // Kern: Natriumchlorat mit Eisenpulver, brennt von vorne nach hinten ab
  GEN.fresh = mesh(new T.CylinderGeometry(0.036, 0.036, 1, 24), mStd('#f1efe6', { roughness: 0.8 }), g, [0, 0, 0], [0, 0, Math.PI / 2]);
  GEN.spent = mesh(new T.CylinderGeometry(0.036, 0.036, 1, 24), mStd('#5b534b', { roughness: 0.9 }), g, [0, 0, 0], [0, 0, Math.PI / 2]);
  GEN.zone = mesh(new T.CylinderGeometry(0.038, 0.038, 0.012, 24), new T.MeshBasicMaterial({ color: lin('#ff7a1a'), toneMapped: false }), g, [0, 0, 0], [0, 0, Math.PI / 2]);
  GEN.glow = new T.PointLight(0xff7a1a, 0, 0.9); g.add(GEN.glow);
  // Zündkopf mit Stift und Reissleine zur Maske
  mesh(new T.BoxGeometry(0.03, 0.05, 0.05), M.dark, g, [0.135, 0, 0]);
  GEN.pin = mesh(new T.CylinderGeometry(0.004, 0.004, 0.05, 8), M.chrome, g, [0.135, -0.04, 0]);
  // Leitung zu den Masken (Verteiler)
  mesh(new T.CylinderGeometry(0.008, 0.008, 0.12, 8), mStd(C.o2, { roughness: 0.4 }), g, [-0.12, -0.05, 0], [0, 0, 0]);
  GEN.lan = new T.Line(new T.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, -0.3, 0)]), new T.LineBasicMaterial({ color: 0xd6246e })); g.add(GEN.lan);
}
// burn 0..1 (Anteil abgebrannt), on: brennt gerade, pinOut 0..1
function placeGen(burn, on, pinOut, maskPos) {
  const L = 0.22, x0 = 0.11 - burn * L;
  GEN.spent.scale.y = Math.max(0.001, burn * L); GEN.spent.position.x = 0.11 - burn * L / 2;
  GEN.fresh.scale.y = Math.max(0.001, (1 - burn) * L); GEN.fresh.position.x = -0.11 + (1 - burn) * L / 2;
  GEN.zone.position.x = x0; GEN.zone.visible = on; GEN.glow.position.x = x0; GEN.glow.intensity = on ? 0.9 + 0.2 * Math.sin(performance.now() / 90) : 0;
  GEN.pin.position.y = -0.04 - pinOut * 0.22; GEN.pin.visible = pinOut < 0.99;
  const a = GEN.lan.geometry.attributes.position; a.setXYZ(0, 0.135, -0.04 - pinOut * 0.22, 0);
  const loc = GEN.g.worldToLocal(maskPos.clone()); a.setXYZ(1, loc.x, loc.y + 0.04, loc.z); a.needsUpdate = true;
}

/* ---------- Pilotinnen und Piloten mit Schnellmaske ---------- */
const CREW = { masks: [], pilots: [] }, CK = { X: 2.86, y: 3.815, boxX: 2.88, boxY: 4.04, boxZ: 1.25 };
{
  const skin = mStd('#c9a385', { roughness: 0.7 }), shirt = mStd('#f4f6f8', { roughness: 0.7 }), dark = mStd('#1f2a3a', { roughness: 0.6 });
  // Hüfte so, dass die Augen am Augenpunkt des A321-Cockpits liegen (X 2,70, y 4,70, z ±0,56)
  for (const z of [-0.56, 0.56]) {
    const g = new T.Group(); g.position.copy(P(CK.X, CK.y, z)); ACF.add(g); CREW.pilots.push(g);
    mesh(new T.CapsuleGeometry ? new T.CapsuleGeometry(0.17, 0.42, 6, 12) : new T.CylinderGeometry(0.17, 0.17, 0.7, 12), shirt, g, [0.05, 0.36, 0]);
    for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.06, 0.012, 0.012), dark, g, [0.2, 0.56, s * 0.05], [0, 0, 0.3]);
    mesh(new T.SphereGeometry(0.105, 20, 16), skin, g, [0.08, 0.86, 0]);
    mesh(new T.SphereGeometry(0.108, 20, 12, 0, TAU, 0, Math.PI * 0.42), dark, g, [0.06, 0.88, 0]);
    // Stauraum der Maske an der Seitenkonsole
    const box = new T.Group(); box.position.copy(P(CK.boxX, CK.boxY, Math.sign(z) * CK.boxZ)); ACF.add(box);
    mesh(new T.BoxGeometry(0.2, 0.12, 0.13), mStd('#2a2f34', { roughness: 0.6 }), box);
    const doorL = mesh(new T.BoxGeometry(0.2, 0.006, 0.065), mStd('#3a4048', { roughness: 0.5 }), box, [0, 0.063, -0.033]);
    mesh(new T.BoxGeometry(0.06, 0.004, 0.03), mStd('#f2a516', { roughness: 0.4 }), box, [0.05, 0.068, 0.03]);
    // Maske: Mund-Nasen-Schale, aufblasbares Kopfgeschirr (rot), Schlauch
    const m = new T.Group(); ACF.add(m);
    const cup = mesh(new T.SphereGeometry(0.06, 18, 12, 0, TAU, 0, Math.PI / 2), mStd('#59626e', { roughness: 0.5, side: T.DoubleSide }), m, [0, 0, 0], [0, 0, -Math.PI / 2]);
    mesh(new T.CylinderGeometry(0.03, 0.03, 0.05, 14), mStd('#e3e6ea', { metalness: 0.4, roughness: 0.4 }), m, [0.07, -0.02, 0], [0, 0, Math.PI / 2]);
    const harness = new T.Group(); harness.position.set(-0.125, 0.03, 0); m.add(harness);
    const hm = mStd('#d8262e', { roughness: 0.45 });
    mesh(new T.TorusGeometry(0.1, 0.016, 8, 36, Math.PI * 1.3), hm, harness, [0, -0.01, 0], [Math.PI / 2, 0, Math.PI * 0.35]);
    mesh(new T.TorusGeometry(0.108, 0.016, 8, 36, Math.PI * 0.75), hm, harness, [0, 0, 0], [0, 0, Math.PI * 0.25]);
    const hose = new T.Line(new T.BufferGeometry().setFromPoints(new Array(16).fill(0).map(() => V(0, 0, 0))), new T.LineBasicMaterial({ color: 0x2b3035 })); hose.frustumCulled = false; ACF.add(hose);
    CREW.masks.push({ m, cup, harness, box, door: doorL, hose, z, head: P(CK.X - 0.1, CK.y + 0.86, z) });
    void cup;
  }
}
// on: 0 in der Box … 1 auf dem Gesicht; inflate: Geschirr aufgeblasen
function placeCrew(on, inflate, show) {
  for (const p of CREW.pilots) p.visible = show;
  for (const c of CREW.masks) {
    c.box.visible = show; c.m.visible = show; c.hose.visible = show;
    const a = smooth(on, 0, 0.35), b = smooth(on, 0.3, 1);
    const inBox = c.box.position.clone().add(V(0, 0.07, 0)), lift = inBox.clone().add(V(0.05, 0.55, -Math.sign(c.z) * 0.1)), face = c.head.clone().add(V(0.1, -0.03, 0));
    const p = on < 0.35 ? inBox.clone().lerp(lift, a) : lift.clone().lerp(face, b);
    c.m.position.copy(p); c.m.rotation.set(0, 0, 0);
    c.door.rotation.x = -Math.sign(c.z) * a * 1.4;
    const s = 1 + 0.3 * inflate; c.harness.scale.set(s, s, s); c.harness.visible = on > 0.15;
    const g = c.hose.geometry.attributes.position, A = c.box.position.clone().add(V(-0.05, -0.04, 0)), B = p.clone().add(V(0.08, -0.04, 0));
    for (let i = 0; i < 16; i++) { const u = i / 15; const q = A.clone().lerp(B, u); q.y -= Math.sin(u * Math.PI) * 0.12; g.setXYZ(i, q.x, q.y, q.z); }
    g.needsUpdate = true;
  }
}
placeCrew(0, 0, false);

/* ---------- Himmel und Wolken ---------- */
const SKY = (function () {
  const g = new T.SphereGeometry(1400, 32, 16), col = new Float32Array(g.attributes.position.count * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, depthWrite: false, toneMapped: false })); m.renderOrder = -10; scene.add(m);
  // Wolkendecke tief unter dem Flugzeug
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; const cg = cvs.getContext('2d');
  cg.fillStyle = 'rgba(0,0,0,0)'; cg.fillRect(0, 0, 512, 512);
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 1400; i++) { const x = rnd() * 512, y = rnd() * 512, r = 6 + rnd() * 30, gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.33)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, TAU); cg.fill(); }
  const tex = new T.CanvasTexture(cvs); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 14); tex.encoding = T.sRGBEncoding;
  const clouds = new T.Mesh(new T.CircleGeometry(1300, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, depthWrite: false })); clouds.rotation.x = -Math.PI / 2; clouds.position.y = -260; clouds.renderOrder = -9; scene.add(clouds);
  const base = new T.Mesh(new T.CircleGeometry(1300, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.y = -262; base.renderOrder = -9.5; scene.add(base);
  return { m: g, mesh: m, clouds, base, col, h: -1 };
})();
// Farbe des Himmels nach Flughöhe: oben dunkler; nachts fast schwarz
function placeSky(hft, show) {
  SKY.mesh.visible = SKY.clouds.visible = SKY.base.visible = show;
  const k = Math.round(clamp(hft, 0, 45000) / 500) + (isDark() ? 1000 : 0); if (k === SKY.h) return; SKY.h = k;
  const u = clamp(hft / 40000, 0, 1), dark = isDark();
  const top = new T.Color(dark ? '#02040a' : '#1f5ebd').lerp(new T.Color(dark ? '#000003' : '#0b2a6e'), u), hor = new T.Color(dark ? '#16223a' : '#cde0f1').lerp(new T.Color(dark ? '#0d1730' : '#8fb4e3'), u);
  const p = SKY.m.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = clamp(p.getY(i) / 1400, -1, 1), w = Math.pow(Math.max(0, h), 0.55); const c = hor.clone().lerp(top, w); if (h < 0) c.copy(hor).multiplyScalar(0.92); SKY.col.set([c.r, c.g, c.b].map(x => Math.pow(x, 2.2)), i * 3); }
  p.needsUpdate = true; SKY.m.attributes.color.needsUpdate = true;
  SKY.clouds.material.opacity = dark ? 0.22 : 0.7; SKY.base.material.color.set(dark ? '#141d2e' : '#b9cde4'); SKY.base.material.opacity = dark ? 0.85 : 0.55;
  SKY.clouds.position.y = SKY.base.position.y + 2 - 0 * u;
}
