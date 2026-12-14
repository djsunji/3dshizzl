// Das Flugzeug: Dejans E195-E2 mit Kabine, Frachträumen und Tanks (aus e195-e2, siehe build.js), Haut durchsichtig, am Stand.
// Dazu: Fluggäste nach Zonen, Gepäck in den Frachträumen, Treibstoff im Flügel, Schwerpunkt als Kugel, Lineale (Hebelarm ab Datum,
// MAC auf dem Flügel), Wippe neben dem Flugzeug, Waagen unter den Rädern und die verstellbare Höhenflosse.
// E195-Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m) = Hebelarm ab Datum, y nach oben, z nach rechts.
let E;
try { E = window.makeE195Kabine(T, renderer); } catch (e) { console.error('E195', e); fail('The aircraft could not be built.'); throw e; }
const P = E.P, ACF = E.ROOT, OX = E.OX, FLY = E.FLY;
scene.add(ACF);
// Weltkoordinate x zu einer Station X (am Boden, ohne Längsneigung)
const wx = X => OX - X;

/* ---------- Was man sieht ---------- */
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 1, fc: 0, fuel: 1, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
E.G.struct.traverse(o => { if (o.isLineSegments) o.visible = false; });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
ACF.traverse(o => { if (o.isMesh && o.castShadow) o.receiveShadow = false; });
E.M.cabinWall.side = T.BackSide;
// Haut: «cut» Schnittmodell (linke Rumpfhälfte weg, Rest deckend, Flügel halb durchsichtig für die Tanks),
// «glass» alles durchsichtig, «solid» geschlossen wie draussen am Stand
const M_ = E.M, WINGM = [M_.wing, M_.le], OPAQUE = [M_.tail, M_.nac, M_.lip];
const FUSM = E.skinMats.filter(m => !WINGM.includes(m) && !OPAQUE.includes(m));
const CUT = [new T.Plane(V(0, 0, 1), 0.01)];
let skinMode = 'cut';
function setMat(m, op, clip) {
  m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999;
  m.clippingPlanes = clip ? CUT : null; m.side = clip ? T.DoubleSide : m.userData.side0; m.needsUpdate = true;
}
for (const m of E.skinMats.concat(E.decalMats)) m.userData.side0 = m.side;
E.lineMat.userData.side0 = E.lineMat.side;
function setSkin(mode) {
  skinMode = mode;
  const cut = mode === 'cut', glass = mode === 'glass';
  for (const m of FUSM) setMat(m, glass ? 0.22 : 1, cut);
  for (const m of WINGM) setMat(m, glass ? 0.22 : cut ? 0.32 : 1, false);
  for (const m of OPAQUE) setMat(m, glass ? 0.3 : 1, false);
  for (const m of E.decalMats) { m.opacity = glass ? 0.22 : 1; m.clippingPlanes = cut ? CUT : null; m.needsUpdate = true; }
  if (M_.ckWall) { M_.ckWall.clippingPlanes = cut ? CUT : null; M_.ckWall.needsUpdate = true; }
  E.lineMat.opacity = glass ? 0.35 : 0.9; E.lineMat.clippingPlanes = cut ? CUT : null; E.lineMat.needsUpdate = true;
  dirty = true;
}
setSkin('cut');
// Gepäckfächer durchsichtig, damit man die Fluggäste von oben sieht
const BINS = E.pickables.filter(o => o.userData.pid === 'bins');
const BIN_GLASS = E.M.bin.clone(); BIN_GLASS.transparent = true; BIN_GLASS.opacity = 0.25; BIN_GLASS.depthWrite = false;
for (const b of BINS) b.material = BIN_GLASS;

/* ---------- Am Stand: Standlage wie im Airport Planning Manual; im Flug Fahrwerk ein ---------- */
const GEAR0 = { n: E.gearN ? E.gearN.grp.rotation.z : 0, m: E.gearM.map(m => ({ r: m.grp.rotation.x, p: m.grp.position.clone() })) };
function park(lift, air) {
  ACF.rotation.set(0, 0, E.PITCH * (1 - air), 'XYZ');
  const p0 = P(E.PIVX, 0, 0), q = p0.clone().applyAxisAngle(V(0, 0, 1), ACF.rotation.z);
  ACF.position.set(p0.x - q.x, p0.y - q.y - E.SINK * (1 - air) + lift, 0);
  if (E.gearN) E.gearN.grp.rotation.z = GEAR0.n + air * 92 * DEG;
  E.gearM.forEach((m, i) => { m.grp.rotation.x = GEAR0.m[i].r + m.sd * 88 * DEG * air; m.grp.position.copy(GEAR0.m[i].p).add(V(0, -0.3 * air, -m.sd * 0.6 * air)); });
  for (const b of E.braces) b.visible = air < 0.05;
}
park(0, 0);

/* ---------- Zonen in der Kabine ---------- */
const ZC = [C.zA, C.zB, C.zC, C.zD];
const ZONE3 = R.ZONES.map((z, i) => {
  const X0 = R.SEAT.X0 + i * 8 * R.SEAT.pitch - 0.12, X1 = X0 + 8 * R.SEAT.pitch;
  const m = mesh(new T.BoxGeometry(X1 - X0, 0.02, 2.5), new T.MeshBasicMaterial({ color: lin(ZC[i]), transparent: true, opacity: 0.32, depthWrite: false }), ACF);
  m.position.copy(P((X0 + X1) / 2, FLY + 0.015, 0));
  return { m, X0, X1 };
});

/* ---------- Fluggäste: sitzende Figuren, je Zone ein Satz, Sitze von vorne nach hinten ---------- */
const PAXM = (function () {
  const torsoG = new T.CylinderGeometry(0.15, 0.18, 0.56, 12); torsoG.rotateZ(-0.12);
  const headG = new T.SphereGeometry(0.105, 14, 10), legG = new T.BoxGeometry(0.42, 0.15, 0.34);
  const SZ = [-0.965, -0.495, 0.495, 0.965], out = [];
  const m4 = new T.Matrix4(), col = new T.Color();
  for (let z = 0; z < 4; z++) {
    const mt = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), mh = new T.MeshStandardMaterial({ color: lin('#d9b18f'), roughness: 0.7 });
    const torso = new T.InstancedMesh(torsoG, mt, 32), head = new T.InstancedMesh(headG, mh, 32), legs = new T.InstancedMesh(legG, mt, 32);
    let k = 0;
    for (let r = z * 8; r < z * 8 + 8; r++) {
      const X = R.SEAT.X0 + r * R.SEAT.pitch;
      for (const sz of SZ) {
        m4.makeTranslation(wx(X + 0.38), FLY + 0.86, sz); torso.setMatrixAt(k, m4);
        m4.makeTranslation(wx(X + 0.44), FLY + 1.25, sz); head.setMatrixAt(k, m4);
        m4.makeTranslation(wx(X + 0.08), FLY + 0.6, sz); legs.setMatrixAt(k, m4);
        col.set(ZC[z]).convertSRGBToLinear().lerp(lin('#ffffff'), (k % 3) * 0.12);
        torso.setColorAt(k, col); legs.setColorAt(k, col.clone().multiplyScalar(0.55)); k++;
      }
    }
    for (const im of [torso, head, legs]) { im.castShadow = false; im.count = 0; ACF.add(im); }
    out.push({ torso, head, legs });
  }
  return out;
})();
function placePax(L, show) { PAXM.forEach((p, i) => { const n = show ? clamp(L.pax[i], 0, 32) : 0; p.torso.count = p.head.count = p.legs.count = n; }); }

/* ---------- Gepäck und Fracht: Koffer und Kisten in den Frachträumen ---------- */
const HOLD3 = (function () {
  const spans = [[6.9, 12.1, 2.02, 2.95], [24.7, 31.6, 2.18, 2.95]], bl = 0.44, bh = 0.28, bw = 0.56;
  const geo = new T.BoxGeometry(bl - 0.04, bh - 0.03, bw - 0.05), pal = ['#30425f', '#6a2f3f', '#3d5a3a', '#6b6f78', '#22303d', '#8a5a2b', '#2f6f8f', '#a3402c'];
  const m4 = new T.Matrix4(), col = new T.Color();
  return spans.map(([X0, X1, y0, y1], hi) => {
    const cells = [];
    for (let y = y0 + 0.04; y + bh < y1 - 0.02; y += bh) {
      for (let X = X0 + 0.3; X < X1 - 0.25; X += bl) {
        const w = Math.min(E.zAt(X, y, 0.14), E.zAt(X, y + bh, 0.14), E.zAt(X - bl / 2, y, 0.14), E.zAt(X + bl / 2, y, 0.14)), n = Math.floor(2 * w / bw);
        for (let k = 0; k < n; k++) cells.push({ X, y: y + bh / 2, z: (k - (n - 1) / 2) * bw });
      }
    }
    // erst die untere Lage, von hinten im Raum zur Tür
    cells.sort((a, b) => a.y - b.y || (hi ? a.X - b.X : b.X - a.X));
    const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }), cells.length);
    cells.forEach((c, k) => { m4.makeRotationY((Math.sin(k * 12.9898) * 0.5) * 0.12); m4.setPosition(wx(c.X), c.y, c.z); im.setMatrixAt(k, m4); im.setColorAt(k, col.set(pal[(k * 7 + hi * 3) % pal.length]).convertSRGBToLinear()); });
    im.count = 0; ACF.add(im);
    return { im, n: cells.length, max: R.HOLDS[hi].max };
  });
})();
function placeHolds(L, show) { HOLD3.forEach((h, i) => { const kgv = L[R.HOLDS[i].id]; h.im.count = show ? clamp(Math.round(kgv / h.max * h.n), kgv > 0 ? 1 : 0, h.n) : 0; }); }

/* ---------- Treibstoff: Tanks füllen sich von der Wurzel nach aussen (Schnittebenen) ---------- */
const FUEL = (function () {
  const tanks = [];
  E.G.fuel.traverse(o => { if (o.isMesh) { const id = o.userData.pid; if (id === 'tankL' || id === 'tankR') tanks.push(o); else o.visible = false; } });
  const planes = [new T.Plane(V(0, 0, -1), 0), new T.Plane(V(0, 0, 1), 0)];
  const full = new T.MeshStandardMaterial({ color: lin(C.fuel), roughness: 0.35, metalness: 0.05, transparent: true, opacity: 0.78, depthWrite: false, clippingPlanes: planes, emissive: lin('#6b4a00'), emissiveIntensity: 0.25 });
  const ghost = new T.MeshBasicMaterial({ color: lin('#c9a23a'), transparent: true, opacity: 0.16, depthWrite: false });
  for (const t of tanks) { const g = t.clone(); g.material = ghost; t.parent.add(g); t.material = full; t.renderOrder = 2; }
  return { tanks, planes, full };
})();
function placeFuel(q, show) {
  const s = q > 1 ? R.fuelAt(q).s + 0.05 : -1;
  FUEL.planes[0].constant = s; FUEL.planes[1].constant = s;
  for (const t of FUEL.tanks) t.visible = show && q > 1;
}

/* ---------- Höhenflosse (THS) mit Höhenrudern drehbar um den hinteren Holm ---------- */
const THS = new T.Group(); THS.position.copy(P(39.25, 4.19, 0)); ACF.add(THS);
{
  const list = [];
  ACF.traverse(o => { if (o.userData && o.userData.ths) list.push(o); });
  for (const s of E.surfs) if (s.type === 'elev') list.push(s.piv);
  ACF.updateMatrixWorld(true);
  for (const o of list) THS.attach(o);
  const tm = new T.MeshStandardMaterial({ color: lin('#5d8fd6'), roughness: 0.45, metalness: 0.2, transparent: true, opacity: 0.82 });
  THS.traverse(o => { if (o.isMesh) o.material = tm; });
  // Nulllage (0 Einheiten) als gestrichelte Linie auf der rechten Flosse
  for (const z of [2.5, -2.5]) {
    const l = new T.Line(new T.BufferGeometry().setFromPoints([P(37.7, 4.5, z), P(41.2, 4.5, z)]), new T.LineDashedMaterial({ color: 0x0e1b2c, dashSize: 0.12, gapSize: 0.08 }));
    l.computeLineDistances(); ACF.add(l);
  }
}
// Einheiten nach oben = Vorderkante nach unten; 1 Einheit ≈ 1° (im Bild doppelt, damit man es sieht)
function placeTrim(u) { THS.rotation.z = -u * 2 * DEG; }

/* ---------- Schwerpunkt: Kugel im Flugzeug, Lot zum Boden ---------- */
const CGB = new T.Group(); ACF.add(CGB);
{
  const m = mStd(C.cg, { roughness: 0.3, emissive: C.cg, emissiveIntensity: 0.35 });
  mesh(new T.SphereGeometry(0.34, 32, 20), m, CGB);
  // Schachbrett-Kugel wie die Schwerpunktmarke auf Zeichnungen
  const q = mStd('#0e1b2c', { roughness: 0.4 });
  mesh(new T.SphereGeometry(0.345, 32, 20, 0, Math.PI / 2, 0, Math.PI / 2), q, CGB); mesh(new T.SphereGeometry(0.345, 32, 20, Math.PI, Math.PI / 2, Math.PI / 2, Math.PI / 2), q, CGB);
  mesh(new T.SphereGeometry(0.345, 32, 20, Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2), q, CGB); mesh(new T.SphereGeometry(0.345, 32, 20, Math.PI * 1.5, Math.PI / 2, 0, Math.PI / 2), q, CGB);
  for (const o of CGB.children) o.renderOrder = 5;
}
const CGLINE = new T.Line(new T.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, -1, 0)]), new T.LineDashedMaterial({ color: lin(C.cg), dashSize: 0.25, gapSize: 0.15, transparent: true, opacity: 0.9 }));
CGLINE.computeLineDistances(); scene.add(CGLINE);
const CGY = 3.55;
function placeCG(x, show) {
  CGB.visible = show; CGLINE.visible = show;
  CGB.position.copy(P(x, CGY, 0));
  ACF.updateMatrixWorld(true);
  const w = CGB.getWorldPosition(V(0, 0, 0));
  CGLINE.position.set(w.x, w.y, 0); CGLINE.scale.y = Math.max(0.01, w.y - 0.03);
}

/* ---------- Lineale: Hebelarm ab Datum auf dem Vorfeld, MAC auf dem linken Flügel ---------- */
const RUL = new T.Group(); scene.add(RUL);
const ARMR = (function () {
  const X0 = -3, X1 = 44, w = X1 - X0, tx = canvasTex(4096, 128);
  const m = mesh(new T.PlaneGeometry(w, 1.3), new T.MeshBasicMaterial({ map: tx.t, transparent: true, depthWrite: false }), RUL);
  m.rotation.set(-Math.PI / 2, 0, Math.PI); m.position.set(wx((X0 + X1) / 2), 0.02, -3.1); m.renderOrder = 1;
  // Pfosten an der Bezugslinie
  const post = mesh(new T.CylinderGeometry(0.035, 0.035, 5.6, 10), mStd('#0e1b2c', { roughness: 0.5 }), RUL, [wx(0), 2.8, -3.1]);
  const flag = mesh(new T.BoxGeometry(0.04, 0.5, 0.9), mStd('#0e1b2c', { roughness: 0.5 }), RUL, [wx(0), 5.35, -2.65]);
  void post; void flag;
  const X = px => X0 + px / 4096 * w, PX = Xs => (Xs + 3) / w * 4096;
  function draw(o) {
    const g = tx.g; g.clearRect(0, 0, 4096, 128);
    g.fillStyle = 'rgba(255,255,255,0.88)'; g.fillRect(PX(0), 18, PX(42) - PX(0), 92);
    g.fillStyle = '#0e1b2c'; g.font = `700 30px ${FONT}`; g.textAlign = 'center';
    for (let s = 0; s <= 42; s++) {
      const x = PX(s), big = s % 5 === 0;
      g.fillRect(x - (big ? 2 : 1), 18, big ? 4 : 2, big ? 40 : 22);
      if (big) g.fillText(s + ' m', x, 92);
    }
    // MAC zwischen LEMAC und TEMAC
    g.fillStyle = 'rgba(22,163,74,0.22)'; g.fillRect(PX(R.LEMAC), 18, PX(R.LEMAC + R.MAC) - PX(R.LEMAC), 92);
    g.fillStyle = '#16a34a'; g.fillRect(PX(R.LEMAC) - 2, 10, 4, 108); g.fillRect(PX(R.LEMAC + R.MAC) - 2, 10, 4, 108);
    // Schwerpunkt
    if (o) { const x = PX(o.x); g.fillStyle = C.cg; g.beginPath(); g.moveTo(x, 20); g.lineTo(x - 20, 0); g.lineTo(x + 20, 0); g.fill(); g.fillRect(x - 3, 18, 6, 92); }
    tx.t.needsUpdate = true;
  }
  return { m, draw, X };
})();
const MACR = (function () {
  const s = R.MACS, Wl = E.W[-1], top = Math.max(Wl.pt(s, 0.3, 1).y, Wl.pt(s, 0.1, 1).y);
  const tx = canvasTex(1024, 256), g0 = new T.Group(); ACF.add(g0);
  const m = mesh(new T.PlaneGeometry(R.MAC, R.MAC * 0.25), new T.MeshBasicMaterial({ map: tx.t, transparent: true, depthWrite: false, side: T.DoubleSide }), g0);
  m.rotation.set(-Math.PI / 2, 0, Math.PI); m.position.copy(P(R.LEMAC + R.MAC / 2, top + 0.22, -s)); m.renderOrder = 4;
  function draw(o, mass, marks) {
    const g = tx.g, W = 1024, X = p => p / 100 * W; g.clearRect(0, 0, W, 256);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(0, 40, W, 176);
    if (mass) { const l = R.limits(mass); g.fillStyle = 'rgba(22,163,74,0.3)'; g.fillRect(X(l.fwd), 40, X(l.aft) - X(l.fwd), 176); g.fillStyle = '#16a34a'; g.fillRect(X(l.fwd) - 3, 40, 6, 176); g.fillRect(X(l.aft) - 3, 40, 6, 176); }
    g.fillStyle = '#0e1b2c'; g.font = `700 40px ${FONT}`; g.textAlign = 'center';
    for (let p = 0; p <= 100; p += 5) { const big = p % 25 === 0; g.fillRect(X(p) - (big ? 3 : 1.5), 40, big ? 6 : 3, big ? 60 : 32); if (big && p > 0 && p < 100) g.fillText(p + ' %', X(p), 160); }
    g.font = `800 34px ${FONT}`; g.textAlign = 'left'; g.fillText('LEMAC', 10, 200); g.textAlign = 'right'; g.fillText('TEMAC', W - 10, 200);
    // ZFM, TOM und LM als kleine Marken an der Hinterkante des Lineals
    for (const q of marks || []) { const x = X(clamp(q.p, 0, 100)); g.fillStyle = q.c; g.beginPath(); g.moveTo(x, 214); g.lineTo(x - 22, 256); g.lineTo(x + 22, 256); g.fill(); g.fillRect(x - 2, 176, 4, 40); g.fillStyle = '#fff'; g.font = `800 22px ${FONT}`; g.textAlign = 'center'; g.fillText(q.t, x, 251); }
    if (o && o.p > -5 && o.p < 105) { const x = X(clamp(o.p, 0, 100)); g.fillStyle = C.cg; g.beginPath(); g.moveTo(x, 44); g.lineTo(x - 26, 0); g.lineTo(x + 26, 0); g.fill(); g.fillRect(x - 4, 40, 8, 176); }
    tx.t.needsUpdate = true;
  }
  return { g: g0, m, draw, top, s };
})();

/* ---------- Wippe: alle Massen auf einem Balken, der auf dem Schwerpunkt liegt ---------- */
const SAW = (function () {
  const g = new T.Group(); g.position.set(0, 0, 23); scene.add(g);
  const beamY = 2.4, BH = 0.45, X0 = -1.5, X1 = 42.5, LEN = X1 - X0;
  // Schiene am Boden, auf der das Lager zum Schwerpunkt fährt
  const railM = mStd('#5b6573', { roughness: 0.55, metalness: 0.5 });
  mesh(new T.BoxGeometry(LEN + 2, 0.16, 2.2), railM, g, [wx(20.5), 0.08, 0]).receiveShadow = true;
  mesh(new T.BoxGeometry(LEN + 2, 0.04, 0.12), mStd('#f2c230', { roughness: 0.5 }), g, [wx(20.5), 0.17, 1.02]);
  mesh(new T.BoxGeometry(LEN + 2, 0.04, 0.12), mStd('#f2c230', { roughness: 0.5 }), g, [wx(20.5), 0.17, -1.02]);
  // Wippe: rock dreht um die Lagerspitze, inner trägt Balken und Blöcke in Flugzeugkoordinaten
  const rock = new T.Group(); g.add(rock); const inner = new T.Group(); rock.add(inner);
  const beam = mesh(new T.BoxGeometry(LEN, BH, 1.6), mStd('#d9dee5', { metalness: 0.5, roughness: 0.4 }), inner, [wx(20.5), beamY + BH / 2, 0]);
  beam.castShadow = true; beam.receiveShadow = true;
  // Massstab auf der Vorderseite: Arm ab Datum in Metern
  const ct = canvasTex(4096, 64), c = ct.g;
  c.fillStyle = '#f4f6f9'; c.fillRect(0, 0, 4096, 64); c.fillStyle = '#0e1b2c'; c.textAlign = 'center'; c.font = '700 30px ' + FONT;
  for (let X = 0; X <= 42; X++) { const u = (X1 - X) / LEN * 4096; c.fillRect(u - (X % 5 ? 1.5 : 3), 0, X % 5 ? 3 : 6, X % 5 ? 16 : 26); if (X % 5 === 0) c.fillText(X + ' m', u, 56); }
  ct.t.needsUpdate = true;
  mesh(new T.PlaneGeometry(LEN, BH * 0.92), new T.MeshStandardMaterial({ map: ct.t, roughness: 0.6 }), inner, [wx(20.5), beamY + BH / 2, 0.81]);
  // Lager (Keil) unter dem Schwerpunkt
  const sh = new T.Shape(); sh.moveTo(-0.8, 0); sh.lineTo(0.8, 0); sh.lineTo(0, beamY - 0.16); sh.lineTo(-0.8, 0);
  const pivot = mesh(new T.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false }), mStd(C.cg, { roughness: 0.4 }), g); pivot.geometry.translate(0, 0.16, -0.6); pivot.castShadow = true;
  // Blöcke: Höhe proportional zur Masse (10 cm je Tonne)
  const k = 0.1 / 1000, blocks = {};
  function block(id, color, wdt) { const b = mesh(new T.BoxGeometry(wdt, 1, 1.3), mStd(color, { roughness: 0.55 }), inner); b.castShadow = true; blocks[id] = b; return b; }
  block('dom', C.dom, 2.6); ['zA', 'zB', 'zC', 'zD'].forEach((z, i) => block(z, ZC[i], 1.6)); block('h1', C.hold, 1.2); block('h2', C.hold, 1.2); block('fuel', C.fuel, 1.8);
  let px = null, ang = 0;
  function place(items, cgx, dt) {
    for (const it of items) {
      const b = blocks[it.id]; if (!b) continue;
      const h = Math.max(0.001, it.m * k); b.visible = it.m > 0; b.scale.y = h; b.position.set(wx(it.x), beamY + BH + h / 2, 0);
    }
    // Das Lager folgt dem Schwerpunkt langsam; solange es daneben steht, kippt die Wippe zur schweren Seite
    px = px === null || dt < 0 ? cgx : lerp(px, cgx, 1 - Math.exp(-dt * 1.2));
    const tgt = clamp((cgx - px) * 0.8, -0.1, 0.1);
    ang = dt < 0 ? tgt : lerp(ang, tgt, 1 - Math.exp(-dt * 7));
    pivot.position.set(wx(px), 0, 0);
    rock.position.set(wx(px), beamY, 0); rock.rotation.z = ang;
    inner.position.set(-wx(px), -beamY, 0);
  }
  return { g, place, blocks, beamY, k, pivot, rock, tilt: () => ang, px: () => px };
})();

/* ---------- Waagen unter den Rädern (Wägung) ---------- */
const SCALES = (function () {
  const g = new T.Group(); scene.add(g); const m = mStd('#3a4350', { roughness: 0.5, metalness: 0.4 }), top = mStd('#c9d0d8', { roughness: 0.4, metalness: 0.6 });
  const list = [[R.ARM.nose, 0, 1.3], [R.ARM.main, 3.37, 2.0], [R.ARM.main, -3.37, 2.0]].map(([X, z, w]) => {
    const p = new T.Group(); p.position.set(wx(X), 0, z); g.add(p);
    mesh(new T.BoxGeometry(1.4, 0.12, w), m, p, [0, 0.06, 0]).castShadow = true;
    mesh(new T.BoxGeometry(1.3, 0.02, w - 0.1), top, p, [0, 0.125, 0]);
    // Anzeige
    mesh(new T.BoxGeometry(0.06, 0.5, 0.4), m, p, [0.75, 0.3, 0]);
    return p;
  });
  return { g, list, h: 0.135 };
})();
