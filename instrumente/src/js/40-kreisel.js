// Kreisel: Läufer in kardanischer Aufhängung (Starrheit, Präzession), Lagekreisel und Kurskreisel in einem Flugzeug,
// Wendezeiger (ein Rahmen, Federn) und das scheinbare Wandern mit der Erddrehung auf der Erdkugel.
const GG = group(scene);
const _q = new T.Quaternion(), _a = new T.Vector3();

/* ---------- Kreisel mit zwei Rahmen ---------- */
// root: fest mit dem Gehäuse; outer dreht um root-y, inner um outer-z, Läuferachse = inner-x.
function makeGyro(parent, R) {
  const root = group(parent), outer = group(root), inner = group(outer), rotor = group(inner);
  const ringM = mStd('#7d8ba0', { metalness: 0.6, roughness: 0.3 }), ringM2 = mStd('#a3b1c4', { metalness: 0.6, roughness: 0.3 });
  mesh(new T.TorusGeometry(R, 0.07, 12, 72), ringM, outer, null, [0, Math.PI / 2, 0]);           // äusserer Rahmen (Ebene y-z)
  mesh(new T.TorusGeometry(R * 0.8, 0.065, 12, 72), ringM2, inner, null, [Math.PI / 2, 0, 0]);  // innerer Rahmen (Ebene x-z)
  for (const s of [1, -1]) {
    mesh(new T.CylinderGeometry(0.1, 0.1, 0.32, 12), M.brass, root, [0, s * (R + 0.12), 0]);                       // Lager aussen (oben, unten)
    mesh(new T.CylinderGeometry(0.09, 0.09, R * 0.22, 12), M.brass, outer, [0, 0, s * R * 0.9], [Math.PI / 2, 0, 0]); // Lager innen
    mesh(new T.CylinderGeometry(0.06, 0.06, R * 0.25, 10), M.metal, inner, [s * R * 0.7, 0, 0], [0, 0, Math.PI / 2]); // Läuferachse
  }
  const disc = mesh(new T.CylinderGeometry(R * 0.55, R * 0.55, R * 0.2, 48), mStd('#cfd6e0', { metalness: 0.3, roughness: 0.35 }), rotor, null, [0, 0, Math.PI / 2]);
  mesh(new T.TorusGeometry(R * 0.55, R * 0.06, 10, 48), mStd('#aab4c2', { metalness: 0.3, roughness: 0.35 }), rotor, null, [0, Math.PI / 2, 0]);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mesh(new T.BoxGeometry(R * 0.21, R * 0.12, R * 0.12), M.mag, rotor, [0, Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45]); }
  const ax = arrow(C.mag, 0.05); GG.add(ax);
  const o = { root, outer, inner, rotor, R, ax, spin: 0 };
  o.setAxisWorld = aW => { root.updateWorldMatrix(true, false); root.getWorldQuaternion(_q); _a.copy(aW).applyQuaternion(_q.invert()).normalize(); inner.rotation.z = Math.asin(clamp(_a.y, -1, 1)); outer.rotation.y = Math.atan2(-_a.z, _a.x); };
  o.axisWorld = v => { inner.updateWorldMatrix(true, false); return v.set(1, 0, 0).transformDirection(inner.matrixWorld); };
  o.showAxis = (on, len) => { ax.visible = on; if (!on) return; const c = new T.Vector3(); root.getWorldPosition(c); const a = o.axisWorld(new T.Vector3()); ax.set(c.clone().addScaledVector(a, -len), a, 2 * len); };
  return o;
}
// einfaches Flugzeug (Nase +x, rechte Fläche +z), durchsichtig
function makePlane(parent, L) {
  const g = group(parent), m = new T.MeshStandardMaterial({ color: 0xf2f5fa, roughness: 0.5, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide });
  const fus = mesh(new T.CapsuleGeometry(L * 0.07, L * 0.8, 6, 20), m, g, [0, 0, 0], [0, 0, Math.PI / 2]); edges(fus, 40);
  const wing = mesh(new T.BoxGeometry(L * 0.2, L * 0.015, L * 1.05), m, g, [L * 0.02, -L * 0.03, 0]); edges(wing);
  const tail = mesh(new T.BoxGeometry(L * 0.12, L * 0.012, L * 0.38), m, g, [-L * 0.42, 0, 0]); edges(tail);
  const fin = mesh(new T.BoxGeometry(L * 0.13, L * 0.16, L * 0.012), m, g, [-L * 0.43, L * 0.09, 0]); edges(fin);
  const nose = mesh(new T.ConeGeometry(L * 0.025, L * 0.06, 12), M.mag, g, [L * 0.5, 0, 0], [0, 0, -Math.PI / 2]);
  return g;
}
function setAtt(g, hdgDeg, pitchDeg, bankDeg) { g.rotation.order = 'YZX'; g.rotation.set(bankDeg * DEG, -hdgDeg * DEG, pitchDeg * DEG); }

/* ---------- Starrheit und Präzession: Kreisel auf einem Ständer ---------- */
const RIG = group(GG), RIG_B = group(RIG);
mesh(new T.CylinderGeometry(2.4, 2.6, 0.3, 48), M.dark, RIG_B, [0, -2.75, 0]);
mesh(new T.TorusGeometry(2.45, 0.09, 10, 64, Math.PI), mStd('#56637a', { metalness: 0.5, roughness: 0.4 }), RIG_B, [0, 0, 0], [0, 0, Math.PI / 2]); // Gabel hält den äusseren Rahmen oben und unten
const GYR = makeGyro(RIG_B, 2.2);
const ghostAx = arrow('#8c9cab', 0.03); GG.add(ghostAx);
const pushA = arrow(C.red, 0.08), actA = arrow(C.green, 0.08), precA = arrow(C.amber, 0.06); GG.add(pushA, actA, precA);

/* ---------- Lagekreisel und Kurskreisel im Flugzeug ---------- */
const AIG = group(GG), AIP = makePlane(AIG, 12);
const AIGY = makeGyro(AIP, 1.6); AIGY.root.rotation.z = Math.PI / 2; // Achse in Ruhe senkrecht
const DIG = group(GG), DIP = makePlane(DIG, 12);
const DIGY = makeGyro(DIP, 1.6);
const caseM = new T.MeshStandardMaterial({ color: 0x9fb4d6, transparent: true, opacity: 0.12, depthWrite: false });
for (const p of [AIP, DIP]) { const b = mesh(new T.BoxGeometry(4.2, 4.2, 4.2), caseM, p); edges(b); }

/* ---------- Wendezeiger: ein Rahmen, Läuferachse quer, Federn ---------- */
const TUG = group(GG), TUP = makePlane(TUG, 12);
const TU = { gim: group(TUP), rotor: null };
{
  const R = 1.6, ringM = mStd('#7d8ba0', { metalness: 0.6, roughness: 0.3 });
  mesh(new T.TorusGeometry(R, 0.07, 12, 72), ringM, TU.gim);                                 // Rahmen in der Ebene x-y, kippt um die Längsachse x
  for (const s of [1, -1]) {
    mesh(new T.CylinderGeometry(0.1, 0.1, 0.4, 12), M.brass, TUP, [s * (R + 0.15), 0, 0], [0, 0, Math.PI / 2]); // Lager vorne/hinten
  }
  TU.rotor = group(TU.gim);
  mesh(new T.CylinderGeometry(R * 0.55, R * 0.55, R * 0.2, 48), mStd('#cfd6e0', { metalness: 0.3, roughness: 0.35 }), TU.rotor, null, [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mesh(new T.BoxGeometry(R * 0.12, R * 0.12, R * 0.21), M.mag, TU.rotor, [Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45, 0]); }
  mesh(new T.CylinderGeometry(0.06, 0.06, R * 2, 10), M.metal, TU.gim, null, [Math.PI / 2, 0, 0]); // Läuferachse quer (z)
  // Federn zwischen Rahmen und Gehäuse
  TU.springs = [1, -1].map(s => mesh(new T.CylinderGeometry(0.07, 0.07, 1, 10), M.amber, TUP, [0, 0, 0]));
  mesh(new T.BoxGeometry(4.2, 4.2, 4.2), caseM, TUP);
}
TU.ax = arrow(C.mag, 0.05); GG.add(TU.ax);
TU.gim.position.set(0, 0, 0);

/* ---------- Erdkugel: scheinbares Wandern ---------- */
const EG = group(GG), ER = 4;
const earthMat = new T.MeshStandardMaterial({ color: 0x3d78c2, roughness: 0.85 });
const EARTH = mesh(new T.SphereGeometry(ER, 72, 48), earthMat, EG);
new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { earthMat.map = t; earthMat.color.set(0xffffff); earthMat.needsUpdate = true; dirty = true; }, undefined, () => {});
const axisLine = mesh(new T.CylinderGeometry(0.035, 0.035, ER * 2.7, 10), M.dark, EG);
const EP = group(EARTH); // Ort auf der Erde (dreht mit)
const EPF = group(EP);   // lokale Ebene: x = Ost, y = oben, z = Süd
EPF.scale.setScalar(1.25);
// Sterne: zeigen den festen Raum, gegen den sich die Erde dreht
{ const P = []; for (let i = 0; i < 700; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = 70; P.push(Math.sqrt(1 - u * u) * Math.cos(a) * r, u * r, Math.sqrt(1 - u * u) * Math.sin(a) * r); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); EG.add(new T.Points(g, new T.PointsMaterial({ color: 0x8c9cab, size: 2, sizeAttenuation: false }))); }
mesh(new T.CylinderGeometry(0.9, 0.9, 0.06, 40), mStd('#f4f6fa', { transparent: true, opacity: 0.85 }), EPF);
const northA = arrow(C.green, 0.05), gyroA = arrow(C.mag, 0.06); EPF.add(northA, gyroA);
// Pfeile im lokalen System: y = oben (senkrecht), Nord = −z
function placeEarthSpot(lat) {
  const lon = 8.5 * DEG, la = lat * DEG;
  // three.js-Kugel: u = Länge (Textur 0 bei −180°), Punkt = (−cos(lat)cos(lon+π)… ) — wir rechnen mit der Kugel-Parametrisierung
  const phi = (lon + Math.PI), th = Math.PI / 2 - la;
  const p = new T.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
  EP.position.copy(p.clone().multiplyScalar(ER * 1.005));
  const up = p.clone().normalize(), north = new T.Vector3(0, 1, 0).addScaledVector(up, -up.y);
  if (north.lengthSq() < 1e-6) north.set(-Math.cos(phi), 0, Math.sin(phi)).multiplyScalar(-1);
  north.normalize();
  const east = new T.Vector3().crossVectors(north, up).normalize();
  // lokale Achsen: x = Ost, y = oben, z = Süd (also −z = Nord)
  EP.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east, up, north.clone().negate()));
}

/* ---------- Beschriftungen ---------- */
const inG = id => () => S.mode === 'gyro' && S.gy === id;
const wpos = o => () => o.getWorldPosition(new T.Vector3());
const gLbl = (id, t, s, c, o, pr) => label(t, s, c, typeof o === 'function' ? o : wpos(o), inG(id), pr);
const spot = (o, x, y, z) => () => o.localToWorld(new T.Vector3(x, y, z));
gLbl('rigid', 'Spin axis', 'Stays fixed in space', C.mag, () => GYR.ax.localToWorld(new T.Vector3(0, 0.2, 0)).add(new T.Vector3(0, 0.35, 0)), 1);
gLbl('rigid', 'Outer gimbal', 'Turns about the vertical', '#7d8ba0', spot(GYR.outer, 0, 1.6, 1.5), 3);
gLbl('rigid', 'Inner gimbal', 'Tilts about the horizontal', '#a3b1c4', spot(GYR.inner, 0.4, 0, 1.9), 3);
gLbl('prec', 'Push here', 'Force on the top of the rim', C.red, spot(GYR.inner, -0.6, 1.5, 0), 1);
gLbl('prec', 'It acts here', '90° later in the direction of spin', C.green, spot(GYR.inner, -0.6, 0, 1.5), 1);
gLbl('ai', 'Spin axis vertical', 'Earth gyro: stays upright', C.mag, () => wpos(AIGY.root)().add(new T.Vector3(0, 2.9, 0)), 1);
gLbl('ai', 'Outer gimbal', 'Pivots on the roll axis', '#7d8ba0', spot(AIGY.outer, 0, 1.6, 1.5), 3);
gLbl('di', 'Spin axis horizontal', 'Tied gyro: keeps its direction', C.mag, () => wpos(DIGY.root)().add(new T.Vector3(2.6, 0.4, 0)), 1);
gLbl('turn', 'One gimbal', 'Tilts against the springs', '#7d8ba0', spot(TU.gim, 0, 1.75, 0), 2);
gLbl('turn', 'Spin axis across', 'Rate gyro', C.mag, () => wpos(TU.gim)().add(new T.Vector3(0, 0.2, 2.4)), 1);
gLbl('earth', 'Local north', 'Turns with the Earth', C.green, () => EPF.localToWorld(new T.Vector3(0, 0.2, -1.6)), 1);
gLbl('earth', 'Gyro axis', 'Keeps its direction in space', C.mag, () => gyroA.localToWorld(new T.Vector3(0, 1.6, 0)), 1);
gLbl('earth', 'Earth axis', '15° per hour', '#7a8a99', () => EG.localToWorld(new T.Vector3(0, ER * 1.3, 0)), 4);

/* ---------- Lauf ---------- */
const X1 = new T.Vector3(1, 0, 0), Y1 = new T.Vector3(0, 1, 0);
let gyState = {};
function rigidBase(t) { const w = smooth(t, 3, 5) - smooth(t, 19, 21); return { yaw: 55 * Math.sin((t - 3) * 0.45) * w, tilt: 32 * Math.sin((t - 3) * 0.62) * w, roll: 22 * Math.sin((t - 3) * 0.31) * w }; }
function gyPlace(dt) {
  const t = S.t, id = S.gy, spinOn = S.spin || id !== 'rigid' && id !== 'prec';
  RIG.visible = id === 'rigid' || id === 'prec'; AIG.visible = id === 'ai'; DIG.visible = id === 'di'; TUG.visible = id === 'turn'; EG.visible = id === 'earth';
  const spinRate = (S.play ? 1 : 0) * 14; // im Bild langsam, damit man das Drehen sieht
  GYR.ax.visible = AIGY.ax.visible = DIGY.ax.visible = TU.ax.visible = ghostAx.visible = pushA.visible = actA.visible = precA.visible = false;
  if (id === 'rigid') {
    const b = rigidBase(t); RIG_B.rotation.order = 'YXZ'; RIG_B.rotation.set(b.tilt * DEG, b.yaw * DEG, b.roll * DEG);
    if (spinOn) GYR.setAxisWorld(new T.Vector3(1, 0, 0.35).normalize()); else { GYR.outer.rotation.y = -Math.atan(0.35); GYR.inner.rotation.z = 0; }
    if (spinOn) GYR.rotor.rotation.x += spinRate * dt;
    GYR.showAxis(true, 3.4);
    ghostAx.visible = true; ghostAx.set(new T.Vector3(1, 0, 0.35).normalize().multiplyScalar(-3.6), new T.Vector3(1, 0, 0.35), 7.2);
    gyState = { b };
  } else if (id === 'prec') {
    RIG_B.rotation.set(0, 0, 0);
    const p = smooth(t, 3, 7);
    if (spinOn) { GYR.outer.rotation.y = -65 * DEG * p; GYR.inner.rotation.z = 0; GYR.rotor.rotation.x += spinRate * dt; }
    else { GYR.outer.rotation.y = 0; GYR.inner.rotation.z = 55 * DEG * p; }
    GYR.showAxis(true, 3.4);
    const pushing = t > 2.5 && t < 7.5;
    if (pushing) {
      GYR.inner.updateWorldMatrix(true, true);
      const top = GYR.inner.localToWorld(new T.Vector3(0, 1.25, 0)), dir = new T.Vector3(-1, 0, 0).transformDirection(GYR.inner.matrixWorld);
      pushA.visible = true; pushA.set(top.clone().addScaledVector(dir, -1.6), dir, 1.5);
      if (spinOn) { const side = GYR.inner.localToWorld(new T.Vector3(0, 0, 1.25)); actA.visible = true; actA.set(side.clone().addScaledVector(dir, -1.6), dir, 1.5); }
    }
    gyState = { p, pushing };
  } else if (id === 'ai') {
    const a = aiAtt(t); setAtt(AIP, 25, a.pitch, a.bank); AIG.rotation.y = 0;
    AIGY.setAxisWorld(Y1); AIGY.rotor.rotation.x += spinRate * dt; AIGY.showAxis(true, 2.6);
    gyState = a;
  } else if (id === 'di') {
    const h = diHdg(t); setAtt(DIP, h, 0, diBank(t));
    DIGY.setAxisWorld(X1); DIGY.rotor.rotation.x += spinRate * dt; DIGY.showAxis(true, 2.6);
    gyState = { h };
  } else if (id === 'turn') {
    const r = turnRate(t), hd = TU_H(t), bank = Math.atan(61.7 * r * DEG / 9.81) / DEG;
    setAtt(TUP, hd, 0, bank);
    TU.gim.rotation.x = -r / 3 * 14 * DEG; // Präzession gegen die Federn: Ausschlag ∝ Drehrate
    TU.rotor.rotation.z += spinRate * dt;
    TU.springs.forEach((sp, i) => { const s = i ? -1 : 1, top = new T.Vector3(0, s * 1.6, 0).applyEuler(TU.gim.rotation), base = new T.Vector3(0, s * 2.1, 0.0); const mid = top.clone().add(base).multiplyScalar(0.5); sp.position.copy(mid).add(new T.Vector3(0, 0, 0)); sp.scale.y = Math.max(0.05, top.distanceTo(base)); sp.quaternion.setFromUnitVectors(Y1, base.clone().sub(top).normalize()); });
    TUP.updateWorldMatrix(true, true);
    const c = new T.Vector3(); TU.gim.getWorldPosition(c); const a = new T.Vector3(0, 0, 1).transformDirection(TU.gim.matrixWorld); TU.ax.visible = true; TU.ax.set(c.clone().addScaledVector(a, -2.5), a, 5);
    gyState = { r, hd, bank };
  } else if (id === 'earth') {
    placeEarthSpot(S.lat);
    const rot = t * 15 * DEG; yawFollow(rot - (gyState.rot || 0)); EARTH.rotation.y = rot;
    const d = earthDrift(S.lat, t);
    northA.set(new T.Vector3(0, 0.08, 0), new T.Vector3(0, 0, -1), 1.3);
    const g = new T.Vector3(Math.sin(d * DEG), 0, -Math.cos(d * DEG)); // im Uhrzeigersinn von oben gesehen
    gyroA.set(new T.Vector3(0, 0.12, 0), g, 1.3);
    gyState = { d, rot };
  }
}
const TU_H = (() => { const a = [0]; for (let i = 1; i <= 36 * 20; i++) a.push(a[i - 1] + turnRate((i - 0.5) / 20) / 20); return t => a[clamp(Math.round(t * 20), 0, a.length - 1)]; })();
