// Kreisel: Läufer in kardanischer Aufhängung (Starrheit, Präzession), Lagekreisel und Kurskreisel in einem Flugzeug,
// Wendezeiger (ein Rahmen, Federn) und das scheinbare Wandern mit der Erddrehung auf der Erdkugel.
const GG = group(scene);
const _q = new T.Quaternion(), _a = new T.Vector3();

/* ---------- Kreisel mit zwei Rahmen ---------- */
// Ring mit rechteckigem Querschnitt, Achse y: Radius, Breite (axial), Dicke (radial)
function ringGeo(R, w, t, seg) { return new T.LatheGeometry([[R - t / 2, -w / 2], [R + t / 2, -w / 2], [R + t / 2, w / 2], [R - t / 2, w / 2], [R - t / 2, -w / 2]].map(p => new T.Vector2(p[0], p[1])), seg || 96); }
// Läufer: schwerer Kranz, dünne Scheibe, Nabe; Achse x
function rotorGeo(R) {
  const P = [[0.001, -0.17], [0.12, -0.17], [0.12, -0.05], [0.42, -0.04], [0.43, -0.12], [0.55, -0.12], [0.56, -0.1], [0.56, 0.1], [0.55, 0.12], [0.43, 0.12], [0.42, 0.04], [0.12, 0.05], [0.12, 0.17], [0.001, 0.17]];
  const g = new T.LatheGeometry(P.map(p => new T.Vector2(p[0] * R, p[1] * R)), 72); g.rotateZ(-Math.PI / 2); return g;
}
const gyRing1 = M.brass, gyRing2 = mStd('#b9c1c9', { metalness: 1, roughness: 0.22 }), gyRotor = mStd('#d5dbe1', { metalness: 1, roughness: 0.16 });
function bearing(parent, pos, axis, r, len) {
  const g = group(parent, pos); if (axis === 'x') g.rotation.z = Math.PI / 2; if (axis === 'z') g.rotation.x = Math.PI / 2;
  mesh(new T.CylinderGeometry(r, r, len, 20), M.brass, g); mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, len * 1.25, 6), M.steel, g); return g;
}
// root: fest mit dem Gehäuse; outer dreht um root-y, inner um outer-z, Läuferachse = inner-x.
function makeGyro(parent, R) {
  const root = group(parent), outer = group(root), inner = group(outer), rotor = group(inner);
  mesh(ringGeo(R, 0.09 * R, 0.07 * R).rotateZ(Math.PI / 2), gyRing1, outer);                 // äusserer Rahmen (Ebene y-z)
  mesh(ringGeo(R * 0.8, 0.08 * R, 0.06 * R), gyRing2, inner);                                  // innerer Rahmen (Ebene x-z)
  for (const s of [1, -1]) {
    bearing(root, [0, s * (R + 0.07 * R), 0], 'y', 0.06 * R, 0.16 * R);                         // Lager aussen (oben, unten)
    bearing(outer, [0, 0, s * R * 0.86], 'z', 0.055 * R, 0.14 * R);                             // Lager innen
    bearing(inner, [s * R * 0.8, 0, 0], 'x', 0.05 * R, 0.1 * R);                                // Läuferlager
  }
  mesh(new T.CylinderGeometry(0.03 * R, 0.03 * R, R * 1.6, 12), M.steel, inner, null, [0, 0, Math.PI / 2]);   // Läuferachse
  mesh(rotorGeo(R), gyRotor, rotor);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mesh(new T.BoxGeometry(R * 0.245, R * 0.05, R * 0.1), k % 2 ? M.black : M.mag, rotor, [0, Math.cos(a) * R * 0.565, Math.sin(a) * R * 0.565], [a, 0, 0]); }
  const ax = arrow(C.mag, 0.035 * Math.max(1, R)); GG.add(ax);
  const o = { root, outer, inner, rotor, R, ax, spin: 0 };
  o.setAxisWorld = aW => { root.updateWorldMatrix(true, false); root.getWorldQuaternion(_q); _a.copy(aW).applyQuaternion(_q.invert()).normalize(); inner.rotation.z = Math.asin(clamp(_a.y, -1, 1)); outer.rotation.y = Math.atan2(-_a.z, _a.x); };
  o.axisWorld = v => { inner.updateWorldMatrix(true, false); return v.set(1, 0, 0).transformDirection(inner.matrixWorld); };
  o.showAxis = (on, len) => { ax.visible = on; if (!on) return; const c = new T.Vector3(); root.getWorldPosition(c); const a = o.axisWorld(new T.Vector3()); ax.set(c.clone().addScaledVector(a, -len), a, 2 * len); };
  return o;
}
// Dejans Cessna 172 (Nase +x, rechte Fläche +z), Haut durchsichtig; L = Länge im Bild, Mitte der Kabine im Ursprung
function makePlane(parent, L, op) {
  const g = group(parent), c = C172_CLEAN.clone(true), k = L / 8.3;
  setGhost(c, op == null ? 0.16 : op); c.getObjectByName('seats').visible = false;
  const pg = c.getObjectByName('panel'); if (pg && pg.children[2]) pg.children[2].visible = false;
  c.scale.setScalar(k); c.position.set(1.0 * k, -0.25 * k, 0); g.add(c); g.userData.c172 = c;
  return g;
}
function setAtt(g, hdgDeg, pitchDeg, bankDeg) { g.rotation.order = 'YZX'; g.rotation.set(bankDeg * DEG, -hdgDeg * DEG, pitchDeg * DEG); }

/* ---------- Starrheit und Präzession: Kreisel auf einem Ständer ---------- */
const RIG = group(GG), RIG_B = group(RIG);
{ // Sockel aus Guss, Säule, Gabel aus Messing
  const base = new T.LatheGeometry([[0.001, -3.25], [2.3, -3.25], [2.4, -3.15], [2.3, -2.95], [1.6, -2.85], [0.45, -2.7], [0.3, -2.4], [0.001, -2.4]].map(p => new T.Vector2(p[0], p[1])), 72);
  mesh(base, mStd('#2a2e34', { metalness: 0.5, roughness: 0.55 }), RIG_B); mesh(new T.TorusGeometry(2.3, 0.04, 8, 72), M.brass, RIG_B, [0, -2.95, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.14, 0.18, 0.5, 24), M.brass, RIG_B, [0, -2.6, 0]);
}
mesh(ringGeo(2.45, 0.2, 0.12, 64).rotateZ(Math.PI / 2), M.brass, RIG_B).geometry; // Gabel als ganzer Bügel (Ebene y-z)
const GYR = makeGyro(RIG_B, 2.2); GYR.root.position.y = 0;
const ghostAx = arrow('#8c9cab', 0.03); GG.add(ghostAx);
const pushA = arrow(C.red, 0.08), actA = arrow(C.green, 0.08), precA = arrow(C.amber, 0.06); GG.add(pushA, actA, precA);

/* ---------- Lagekreisel und Kurskreisel im Flugzeug ---------- */
const AIG = group(GG), AIP = makePlane(AIG, 18);
const AIGY = makeGyro(AIP, 1.15); AIGY.root.rotation.z = Math.PI / 2; // Achse in Ruhe senkrecht
const DIG = group(GG), DIP = makePlane(DIG, 18);
const DIGY = makeGyro(DIP, 1.15);
const caseM = new T.MeshStandardMaterial({ color: 0x9fb4d6, transparent: true, opacity: 0.12, depthWrite: false });

/* ---------- Wendezeiger: ein Rahmen, Läuferachse quer, Federn ---------- */
const TUG = group(GG), TUP = makePlane(TUG, 18);
const TU = { gim: group(TUP), rotor: null, R: 1.15 };
{
  const R = TU.R;
  mesh(ringGeo(R, 0.09 * R, 0.07 * R).rotateX(Math.PI / 2), gyRing1, TU.gim);                 // Rahmen in der Ebene x-y, kippt um die Längsachse x
  for (const s of [1, -1]) bearing(TUP, [s * (R + 0.08), 0, 0], 'x', 0.06, 0.18);            // Lager vorne/hinten
  TU.rotor = group(TU.gim);
  const rg = rotorGeo(R); rg.rotateY(Math.PI / 2); mesh(rg, gyRotor, TU.rotor);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mesh(new T.BoxGeometry(R * 0.1, R * 0.05, R * 0.245), k % 2 ? M.black : M.mag, TU.rotor, [Math.cos(a) * R * 0.565, Math.sin(a) * R * 0.565, 0], [0, 0, a + Math.PI / 2]); }
  mesh(new T.CylinderGeometry(0.03, 0.03, R * 2, 10), M.steel, TU.gim, null, [Math.PI / 2, 0, 0]); // Läuferachse quer (z)
  for (const s of [1, -1]) bearing(TU.gim, [0, 0, s * R * 0.92], 'z', 0.05, 0.12);
  // Federn zwischen Rahmen und Gehäuse (Schraubenfedern)
  const coil = (() => { const P = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * 9 * TAU; P.push(new T.Vector3(Math.cos(a) * 0.08, u - 0.5, Math.sin(a) * 0.08)); } return new T.TubeGeometry(new T.CatmullRomCurve3(P), 320, 0.014, 6, false); })();
  TU.springs = [1, -1].map(() => mesh(coil, mStd('#9aa3ad', { metalness: 1, roughness: 0.3 }), TUP, [0, 0, 0]));
  TU.anchors = [1, -1].map(s => mesh(new T.BoxGeometry(0.3, 0.08, 0.3), M.dark, TUP, [0, s * (R + 0.6), 0]));
}
TU.ax = arrow(C.mag, 0.05); GG.add(TU.ax);
TU.gim.position.set(0, 0, 0);

/* ---------- Erdkugel: scheinbares Wandern ---------- */
const EG = group(GG), ER = 4;
const earthMat = new T.MeshStandardMaterial({ color: lin('#3d78c2'), roughness: 0.62, metalness: 0.05 });
const EARTH = mesh(new T.SphereGeometry(ER, 72, 48), earthMat, EG);
new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.encoding = T.sRGBEncoding; t.anisotropy = 8; earthMat.map = t; earthMat.color.set(0xffffff); earthMat.needsUpdate = true; dirty = true; }, undefined, () => {});
const atmo = mesh(new T.SphereGeometry(ER * 1.035, 64, 32), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float k = pow(1.0 - abs(dot(vN, vV)), 2.2); gl_FragColor = vec4(0.35, 0.62, 1.0, 1.0) * k * 1.1; }' }), EG);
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
gLbl('ai', 'Spin axis vertical', 'Earth gyro: stays upright', C.mag, () => wpos(AIGY.root)().add(new T.Vector3(0, 2.1, 0)), 1);
gLbl('ai', 'Outer gimbal', 'Pivots on the roll axis', '#7d8ba0', spot(AIGY.outer, 0, 0.9, 0.9), 3);
gLbl('di', 'Spin axis horizontal', 'Tied gyro: keeps its direction', C.mag, () => wpos(DIGY.root)().add(new T.Vector3(2.0, 0.3, 0)), 1);
gLbl('turn', 'One gimbal', 'Tilts against the springs', '#7d8ba0', spot(TU.gim, 0, 1.1, 0), 2);
gLbl('turn', 'Spin axis across', 'Rate gyro', C.mag, () => wpos(TU.gim)().add(new T.Vector3(0, 0.2, 1.9)), 1);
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
    AIGY.setAxisWorld(Y1); AIGY.rotor.rotation.x += spinRate * dt; AIGY.showAxis(true, 1.9);
    gyState = a;
  } else if (id === 'di') {
    const h = diHdg(t); setAtt(DIP, h, 0, diBank(t));
    DIGY.setAxisWorld(X1); DIGY.rotor.rotation.x += spinRate * dt; DIGY.showAxis(true, 1.9);
    gyState = { h };
  } else if (id === 'turn') {
    const r = turnRate(t), hd = TU_H(t), bank = Math.atan(61.7 * r * DEG / 9.81) / DEG;
    setAtt(TUP, hd, 0, bank);
    TU.gim.rotation.x = -r / 3 * 14 * DEG; // Präzession gegen die Federn: Ausschlag ∝ Drehrate
    TU.rotor.rotation.z += spinRate * dt;
    TU.springs.forEach((sp, i) => { const s = i ? -1 : 1, top = new T.Vector3(0, s * TU.R, 0).applyEuler(TU.gim.rotation), base = new T.Vector3(0, s * (TU.R + 0.56), 0.0); const mid = top.clone().add(base).multiplyScalar(0.5); sp.position.copy(mid).add(new T.Vector3(0, 0, 0)); sp.scale.y = Math.max(0.05, top.distanceTo(base)); sp.quaternion.setFromUnitVectors(Y1, base.clone().sub(top).normalize()); });
    TUP.updateWorldMatrix(true, true);
    const c = new T.Vector3(); TU.gim.getWorldPosition(c); const a = new T.Vector3(0, 0, 1).transformDirection(TU.gim.matrixWorld); TU.ax.visible = true; TU.ax.set(c.clone().addScaledVector(a, -1.9), a, 3.8);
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
