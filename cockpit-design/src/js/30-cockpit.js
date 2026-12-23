// Das Cockpit des A321neo (aus a321neo, siehe a321neo/src/a321-auszug.js): Rumpf, Sitze, Besatzung und Bildschirme.
// Punkte im Rahmen des Flugzeugs = Welt: x nach vorn, y ab Boden, z nach rechts.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT;
const CKP = group(scene); CKP.add(ACF);
// Was man sieht: Rumpf, Ruder, Kabine, Cockpit, Triebwerke; keine Systeme
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
if (E.pose) E.pose({ gear: 1, conf: 4 });
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const o of E.pickables) if (o.userData.pid === 'o2pax') o.visible = false;
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
function cockpitOpen(on) { for (const o of CKBULK) o.visible = !on; }
// Haut ganz deckend (von aussen) oder halb durchsichtig
function setSkin(op) {
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
}
setSkin(1);

function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
  s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: seg || 3, curveSegments: 5 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
// Glied zwischen zwei Punkten (Zylinder der Länge 1 ab Ursprung entlang +y)
const YUP = V(0, 1, 0);
function limb(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(YUP, d.divideScalar(L || 1)); m.scale.set(1, L, 1); }
/* ---------- Besatzung: durchsichtige Menschen aus gemeinsam/glasmensch.js, +x nach vorn, Ursprung Hüfte auf dem Kissen ---------- */
const GM = makeGlasmensch(T, { low: matchMedia('(pointer: coarse)').matches, linear: true });
// Kopf so weit vorn, dass die Augen genau auf FIG.eye liegen; die Unterarme hängen am Rumpf statt am Oberarm, damit sich die Glieder strecken lassen
const HEADX = R.FIG.eye[0] - 0.0785, HEADY = R.FIG.eye[1] - 0.1085, SHO = V(...R.FIG.sh), AU = 0.27, TIP = V(0.343, -0.03, 0), GRIP = V(0.272, -0.022, 0);
function pilot(o) { const g = GM.person(o), u = g.userData; u.hd.position.set(HEADX, HEADY, 0); for (const a of u.arms) u.up.add(a.el); return g; }
// Rumpf um die Hüfte neigen (Grad, Richtung dir = [x, z] waagrecht) und um die Hochachse drehen; der Blick bleibt vorn
function leanTo(g, deg, dir, twist) {
  const u = g.userData, q = new T.Quaternion().setFromAxisAngle(V(dir[1], 0, -dir[0]).normalize(), deg * DEG), w = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), twist || 0), h = V(0, R.FIG.hip[1], 0);
  u.up.quaternion.copy(q).multiply(w); u.up.position.copy(h).sub(h.clone().applyQuaternion(u.up.quaternion)); u.hd.quaternion.copy(w).invert().multiply(new T.Quaternion().slerp(q.clone().invert(), 0.6));
}
const basis = (x, yy) => { const y = yy.clone().addScaledVector(x, -yy.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
// Arm k (0 links, 1 rechts) greift nach dem Punkt p (Welt): mit der Fingerspitze oder, grip, mit der Handfläche. s0 Schulter (Welt), null = wo sie sitzt.
// Der Ellbogen hängt nach unten aussen; stick: Hand am senkrechten Griff, Handfläche nach innen. Gliederlängen wie in 05-rechnen.js.
function armTo(g, k, s0, p, grip, stick) {
  const u = g.userData, A = u.arms[k], H = R.H0, L1 = 0.35, L = R.armLen(H, grip), h = grip ? GRIP : TIP, kx = Math.sqrt((L - L1) ** 2 - h.y * h.y * 1.21) / h.x, L2 = L - L1;
  g.updateMatrixWorld(true); const a = s0 ? u.up.worldToLocal(s0.clone()) : SHO.clone().setZ(A.s * SHO.z), t = u.up.worldToLocal(p.clone()), n = t.clone().sub(a), up = V(0, 1, 0).applyQuaternion(u.up.quaternion.clone().invert());
  let d = n.length(); n.normalize(); if (d > L * 0.999) { d = L * 0.999; t.copy(a).addScaledVector(n, d); }
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)), o = V(-0.1, 0, A.s * 0.38).sub(up); o.addScaledVector(n, -o.dot(n)).normalize();
  const e = a.clone().addScaledVector(n, x).addScaledVector(o, y), ua = e.clone().sub(a).normalize(), f = t.clone().sub(e).normalize();
  A.sh.position.copy(a); A.sh.quaternion.identity(); const yy = ua.clone().negate(), xx = f.clone().addScaledVector(yy, -f.dot(yy)); if (xx.length() < 0.02) xx.set(1, 0, 0).addScaledVector(yy, -yy.x); A.tw.quaternion.copy(basis(xx.normalize(), yy)); A.tw.scale.set(1, L1 / AU, 1);
  // Handrücken nach oben, beim Griff nach oben zum Gesicht; Hand so gedreht, dass der Greifpunkt auf p liegt
  const back = stick ? up.clone().multiplyScalar(0.55).add(V(0, 0, A.s)) : up.clone().add(V(-0.45, 0, 0));
  A.el.position.copy(e); A.el.quaternion.copy(basis(f, back)).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan2(-h.y * 1.1, h.x * kx))); A.el.scale.set(kx, 1.1, 1.1);
}

/* ---------- Kapitän links, Erster Offizier rechts ---------- */
const CREW = [pilot({ tint: '#8fc0ff', stripes: 4, headset: true }), pilot({ tint: '#74dcc6', stripes: 3, headset: true })];
CREW.forEach(g => ACF.add(g));
const EYE = V(...R.EYE);
// Punkte des Cockpits: a321neo rechnet mit x nach hinten und z nach links
const L2W = (x, y, z) => V(21.74 - x, y + 3.82, -z);
const OVP = (xm, ym, h) => { const Y = 0.9811 - ym / 1000, c = Math.cos(24 * DEG), s = Math.sin(24 * DEG); return L2W(3.06 + c * Y, 1.06 + s * Y, 0.40 - xm / 1000).add(V(-s, -c, 0).multiplyScalar(h || 0)); };   // Überkopfpaneel, mm ab oben links
const PEP = (xm, ym) => V(18.788 - ym / 1000, 3.765, -0.25 + xm / 1000);                                                                                       // Deckel des Mittelsockels
/* Der Sitz des Kapitäns wird aus dem gemeinsamen Netz beider Sitze gelöst, damit er sich verstellen lässt */
const SEAT = group(ACF);
(function () {
  ACF.updateMatrixWorld(true); const v = V();
  for (const o of E.pickables.filter(q => q.userData.pid === 'pilotseat')) {
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = p.count / 3, A = [], B = [];
    for (let i = 0; i < n; i++) { v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.add(new T.Vector3().fromBufferAttribute(p, i * 3 + k)); v.divideScalar(3).applyMatrix4(o.matrixWorld); (v.z < -0.1 && v.x > 17.6 ? A : B).push(i); }
    const pick = L => { const q = new T.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, arr = new Float32Array(L.length * 3 * s); L.forEach((i, j) => { for (let c = 0; c < 3 * s; c++) arr[j * 3 * s + c] = a.array[i * 3 * s + c]; }); q.setAttribute(k, new T.BufferAttribute(arr, s)); } return q; };
    if (A.length) { const m = new T.Mesh(pick(A), o.material); m.matrixAutoUpdate = false; m.matrix.copy(ACF.matrixWorld).invert().multiply(o.matrixWorld); SEAT.add(m); o.geometry = pick(B); }
  }
  mesh(new T.CylinderGeometry(0.075, 0.075, 0.26, 24), M.steel, SEAT, [18.24, 3.63, -0.56]);              // Säule, falls der Sitz hoch steht
})();
/* Augenpunktanzeige am Mittelpfosten: drei Kugeln. Vom Augpunkt aus verdeckt die rote die weisse der Gegenseite. */
const BALLS = group(ACF), BALL = { red: V(18.985, EYE.y, 0), white: V(19.055, EYE.y, 0) };
// die kleine Anzeige des Flugzeugmodells (rote Kugel eigenes Teil, Metallkugel und Halter im gemeinsamen Netz) weicht der genauen
(function () {
  ACF.updateMatrixWorld(true); const b = new T.Box3(V(19.05, 4.675, -0.032), V(19.085, 4.73, 0.032)), v = V(); E.sub('Eye position indicator').forEach(o => { o.visible = false; });
  ACF.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.sub !== 'Cockpit' && o.name !== 'Cockpit') return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox.clone().applyMatrix4(o.matrixWorld).intersectsBox(b)) return;
    const q = g.attributes.position, ix = g.index, n = (ix ? ix.count : q.count) / 3; for (let i = 0; i < n; i++) { let all = true; for (let k = 0; k < 3 && all; k++) all = b.containsPoint(v.fromBufferAttribute(q, ix ? ix.getX(i * 3 + k) : i * 3 + k).applyMatrix4(o.matrixWorld)); if (all) { if (ix) { ix.setX(i * 3 + 1, ix.getX(i * 3)); ix.setX(i * 3 + 2, ix.getX(i * 3)); ix.needsUpdate = true; } else { for (const k of [1, 2]) q.setXYZ(i * 3 + k, q.getX(i * 3), q.getY(i * 3), q.getZ(i * 3)); q.needsUpdate = true; } } }
  });
})();
(function () {
  const red = mStd('#e02a22', { roughness: 0.35, emissive: '#e02a22', emissiveIntensity: 0.25 }), wh = mStd('#ffffff', { roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.3 });
  const kz = (BALL.white.x - EYE.x) / (BALL.red.x - EYE.x) - 1;
  mesh(new T.SphereGeometry(0.0078, 24, 16), red, BALLS, BALL.red.toArray()); mesh(new T.CylinderGeometry(0.0016, 0.0016, 0.032, 8), M.steel, BALLS, [BALL.red.x, EYE.y + 0.0225, 0]);
  for (const s of [-1, 1]) { const z = -s * EYE.z * kz; mesh(new T.SphereGeometry(0.0072, 24, 16), wh, BALLS, [BALL.white.x, EYE.y, z]); mesh(new T.CylinderGeometry(0.0016, 0.0016, 0.032, 8), M.steel, BALLS, [BALL.white.x, EYE.y + 0.0225, z]); }
  mesh(roundBox(0.12, 0.014, 0.12, 0.005), M.dark, BALLS, [19.03, EYE.y + 0.042, 0]);
})();
/* Schnitt: die linke Seite des Rumpfs wegnehmen, damit man von der Seite hineinsieht */
const CUTP = [new T.Plane(V(0, 0, 1), 0.86)], CUTM = new Set();
ACF.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => CUTM.add(m)); });
CREW.forEach(g => g.traverse(o => { if (o.isMesh) CUTM.delete(o.material); }));   // die Besatzung bleibt ganz
let cutOn = null;
function setCut(on) { if (on === cutOn) return; cutOn = on; CUTM.forEach(m => { m.clippingPlanes = on ? CUTP : null; m.needsUpdate = true; }); }
/* Besatzung setzen: H Körpergrösse (cm), fit Sitz eingestellt, dy Auge gegenüber dem Augpunkt (m), to Ziel der Hand */
const REST = { stick: V(18.45, 4.15, -1.04), thr: V(18.54, 3.99, -0.035) };
let RCH = null;
function seatCrew(H, fit, dy, to) {
  const h = H / 100, s = h / R.H0, r = R.root(h, fit), g = CREW[0]; g.scale.setScalar(s); g.position.set(r[0], r[1] + dy, r[2]);
  // Füsse: sitzt jemand so tief, dass sie in den Boden kämen, gehen die Unterschenkel nach vorn, bis die Fersen aufstehen
  const fl = (EYE.y - R.FIG.eye[1] - 0.4175 - g.position.y) / s; let kn = 0; while (kn < 1.2 && 0.06 - 0.06 * Math.sin(kn) - 0.4775 * Math.cos(kn) < fl - 1e-4) kn += 0.01; g.userData.legs.forEach(l => l.kn.rotation.set(0, 0, kn));
  SEAT.position.set(fit ? r[0] - (R.EYE[0] - R.FIG.eye[0]) : 0, fit ? R.seatFor(h) + dy : dy, 0);
  const T0 = to ? TARGETS[to] : null; RCH = T0 ? R.reach(h, fit, T0.p.toArray(), T0.grip) : null;
  const lean = RCH ? (RCH.lean === null ? R.FIG.lean : RCH.lean) : 0, dir = RCH ? RCH.u : [1, 0], side = RCH && RCH.side < 0 ? 0 : 1;
  leanTo(g, lean, dir, (side ? 1 : -1) * 0.5 * lean / R.FIG.lean);
  for (const k of [0, 1]) {
    if (T0 && k === side) { const a = V(...R.shoulder(h, fit, k ? 1 : -1, lean, dir)).add(V(0, dy, 0)); armTo(g, k, a, RCH.lean === null ? a.clone().add(T0.p.clone().sub(a).setLength(RCH.L)) : T0.p, T0.grip); continue; }
    g.updateMatrixWorld(true); const a = g.userData.up.localToWorld(SHO.clone().setZ((k ? 1 : -1) * SHO.z)); let p = k ? REST.thr : REST.stick, free = false;
    if (a.distanceTo(p) > R.armLen(h, true)) { p = a.clone().add(V(0.36 * s, -0.36 * s, 0)); free = true; } if (lean > 6) { p = V(r[0] + 0.3 * s, r[1] + dy + 0.15 * s, r[2] + (k ? 0.12 : -0.12) * s); free = true; }
    armTo(g, k, null, p, true, !k && !free);
  }
  // Erster Offizier: ruhig, Hand am Sidestick
  const f = CREW[1]; f.position.set(EYE.x - R.FIG.eye[0], EYE.y - R.FIG.eye[1], 0.56); armTo(f, 1, null, V(18.45, 4.15, 1.04), true, true); armTo(f, 0, null, V(18.47, 4.03, 0.42), true);
}
