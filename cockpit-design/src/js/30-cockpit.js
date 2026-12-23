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

/* ---------- Menschen (sitzend), lokal: +x nach vorn, y nach oben, Ursprung Hüfte auf dem Kissen ---------- */
// wie in der Druckkabine, dazu ein Kopf, der sich drehen und neigen kann (g.userData.head), und ein Arm, der zeigen kann
function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
  s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: seg || 3, curveSegments: 5 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
function person(o) {
  const g = new T.Group();
  const shirt = mStd(o.shirt, { roughness: 0.72 }), skin = mStd(o.skin, { roughness: 0.55 }), hair = mStd(o.hair, { roughness: 0.7 }),
    tr = mStd(o.trousers || '#1c2433', { roughness: 0.85 }), shoe = mStd('#121418', { roughness: 0.35 }), gold = mStd('#e5b84a', { roughness: 0.3, metalness: 0.7 }),
    navy = mStd('#141c2c', { roughness: 0.6 }), white = mStd('#fbfbf8', { roughness: 0.4 }), iris = mStd(o.eyes || '#3b2a1e', { roughness: 0.2 }),
    lip = mStd(o.lip || '#b8736a', { roughness: 0.5 });
  const hy = o.headY, hx = o.headX, tl = hy - 0.42;
  const up = group(g, [0, 0.15, 0]), ub = group(up, [0, -0.15, 0]);                       // Oberkörper, neigt sich um die Hüfte
  // Oberkörper: Brust breiter als Taille (Drehkörper), Hemd mit Krawatte, Kragen, Brusttasche, Schulterklappen
  const prof = [[0, 0], [0.13, 0.0], [0.14, 0.08], [0.155, tl * 0.55 + 0.1], [0.165, tl + 0.13], [0.135, tl + 0.2], [0.07, tl + 0.24], [0.05, tl + 0.25], [0, tl + 0.25]].map(([r, y]) => new T.Vector2(r, y));
  const torso = mesh(new T.LatheGeometry(prof, 28), shirt, ub, [hx - 0.07, 0.11, 0], [0, 0, 0.1]);
  torso.scale.set(0.72, 1, 1.32);
  const front = group(ub, [hx - 0.07, 0.11, 0], [0, 0, 0.1]);
  const tie = new T.Shape(); tie.moveTo(-0.012, 0); tie.lineTo(0.012, 0); tie.lineTo(0.022, -tl - 0.02); tie.lineTo(0, -tl - 0.05); tie.lineTo(-0.022, -tl - 0.02); tie.closePath();
  mesh(new T.ExtrudeGeometry(tie, { depth: 0.008, bevelEnabled: false }), navy, front, [0.116, tl + 0.17, 0], [0, Math.PI / 2, 0]);
  mesh(new T.BoxGeometry(0.02, 0.026, 0.03), navy, front, [0.114, tl + 0.175, 0]);
  for (const s of [-1, 1]) {
    mesh(new T.BoxGeometry(0.012, 0.05, 0.05), shirt, front, [0.105, tl + 0.18, s * 0.03], [s * 0.6, 0, -0.25]);          // Kragen
    mesh(new T.BoxGeometry(0.006, 0.07, 0.06), shirt, front, [0.112, tl * 0.62, -0.085 * (o.pocketR ? -1 : 1)]);           // Tasche
    // Schulterklappe mit Streifen
    const ep = group(front, [-0.01, tl + 0.2, s * 0.125], [s * -0.18, 0, 0]);
    mesh(roundBox(0.11, 0.012, 0.05, 0.005), navy, ep);
    for (let k = 0; k < (o.stripes || 0); k++) mesh(new T.BoxGeometry(0.006, 0.004, 0.052), gold, ep, [0.035 - k * 0.016, 0.007, 0]);
  }
  for (let k = 0; k < 4; k++) mesh(new T.SphereGeometry(0.0055, 8, 6), white, front, [0.118, tl * (0.12 + k * 0.2), 0.026]);  // Knöpfe
  // Beine: Hose, Schuhe
  mesh(new T.SphereGeometry(0.15, 18, 12), tr, g, [-0.02, 0.07, 0]).scale.set(1, 0.55, 1.2);
  mesh(roundBox(0.1, 0.03, 0.34, 0.012), tr, g, [-0.03, 0.155, 0]);   // Gürtel
  mesh(new T.BoxGeometry(0.035, 0.028, 0.05), gold, g, [0.03, 0.155, 0]);
  const arms = [];
  for (const s of [-1, 1]) {
    mesh(new T.CapsuleGeometry(0.07, 0.34, 6, 14), tr, g, [0.2, 0.06, s * 0.095], [0, 0, Math.PI / 2]);
    mesh(new T.CapsuleGeometry(0.056, 0.32, 6, 14), tr, g, [0.42, -0.17, s * 0.095], [0, 0, 0.08]);
    mesh(roundBox(0.25, 0.075, 0.095, 0.03), shoe, g, [0.48, -0.39, s * 0.095]);
    // Arm: Schulter, Ellbogen und Hand kommen aus armTo (zwei Glieder, die Hand liegt immer am Ziel)
    const q = group(g), part = (r0, r1, m) => mesh(new T.CylinderGeometry(r1, r0, 1, 16).translate(0, 0.5, 0), m, q), ball = (r, m) => mesh(new T.SphereGeometry(r, 16, 12), m, q);
    const hand = group(q); mesh(roundBox(0.09, 0.03, 0.075, 0.012), skin, hand, [0.045, 0, 0]);
    for (let k = 0; k < 4; k++) mesh(new T.CapsuleGeometry(0.0085, 0.055, 4, 8), skin, hand, [0.118 - Math.abs(k - 1.4) * 0.006, 0, -0.027 + k * 0.018], [0, 0, Math.PI / 2]);
    mesh(new T.CapsuleGeometry(0.0095, 0.04, 4, 8), skin, hand, [0.06, 0, s * -0.045], [0, s * 0.75, Math.PI / 2]);
    arms.push({ s, sh: V(), sl: part(0.066, 0.058, shirt), ua: part(0.047, 0.043, skin), fa: part(0.044, 0.03, skin), b0: ball(0.068, shirt), b1: ball(0.045, skin), b2: ball(0.031, skin), hand });
  }
  mesh(new T.CylinderGeometry(0.041, 0.047, 0.09, 16), skin, ub, [hx - 0.01, hy - 0.14, 0]);
  const col = mesh(new T.CylinderGeometry(0.056, 0.066, 0.05, 20, 1, true), shirt, ub, [hx - 0.02, hy - 0.155, 0], [0, 0, 0.12]); col.material.side = T.DoubleSide;
  // Kopf: Drehpunkt im Hals; +x ist das Gesicht
  const hd = group(ub, [hx - 0.01, hy - 0.1, 0]);
  const head = mesh(new T.SphereGeometry(0.1, 32, 24), skin, hd, [0.0, 0.11, 0]); head.scale.set(0.98, 1.1, 0.84);
  const jaw = mesh(new T.SphereGeometry(0.07, 24, 16), skin, hd, [0.012, 0.07, 0]); jaw.scale.set(0.95, 0.92, 1.0);
  const nm = mesh(new T.SphereGeometry(0.016, 14, 10), skin, hd, [0.097, 0.088, 0], [0, 0, -0.5]); nm.scale.set(0.9, 1.7, 0.85);
  mesh(new T.CapsuleGeometry(0.004, 0.026, 4, 8), lip, hd, [0.094, 0.045, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    const ear = mesh(new T.SphereGeometry(0.024, 12, 10), skin, hd, [0.0, 0.1, s * 0.084]); ear.scale.set(0.75, 1.15, 0.35);
    const ew = mesh(new T.SphereGeometry(0.013, 14, 10), white, hd, [0.083, 0.115, s * 0.033]); ew.scale.set(0.6, 0.8, 1.15);
    mesh(new T.SphereGeometry(0.0075, 12, 8), iris, hd, [0.09, 0.115, s * 0.033]);
    mesh(new T.CapsuleGeometry(0.003, 0.026, 4, 8), hair, hd, [0.094, 0.137, s * 0.035], [Math.PI / 2 + s * 0.12, 0, 0]);   // Augenbrauen
  }
  // Haare: Kappe über Hinterkopf und Seiten, vorne Scheitel; lange Haare als Knoten
  const cap = mesh(new T.SphereGeometry(0.106, 32, 18, 0, TAU, 0, Math.PI * 0.5), hair, hd, [-0.006, 0.122, 0], [0, 0, 0.62]); cap.scale.set(1.0, 1.06, 0.9);
  const back = mesh(new T.SphereGeometry(0.096, 24, 16), hair, hd, [-0.035, 0.1, 0]); back.scale.set(0.8, 1.02, 0.87);
  if (o.long) { mesh(new T.SphereGeometry(0.045, 16, 12), hair, hd, [-0.1, 0.13, 0]); mesh(new T.TorusGeometry(0.028, 0.008, 8, 20), navy, hd, [-0.075, 0.13, 0], [0, Math.PI / 2, 0]); }
  else for (const s of [-1, 1]) mesh(new T.SphereGeometry(0.03, 12, 10), o.temple || hair, hd, [0.01, 0.13, s * 0.08]).scale.set(1, 1, 0.4);
  // Headset mit Mikrofon
  const hs = mStd('#23272d', { roughness: 0.4 }), pad = mStd('#3a3f47', { roughness: 0.8 });
  mesh(new T.TorusGeometry(0.115, 0.009, 8, 32, Math.PI), hs, hd, [-0.005, 0.11, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) { mesh(new T.CylinderGeometry(0.036, 0.036, 0.026, 24), hs, hd, [0, 0.1, s * 0.097], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(0.03, 0.008, 8, 24), pad, hd, [0, 0.1, s * 0.085]); }
  const micS = -1;
  const mic = new T.CatmullRomCurve3([V(0, 0.085, micS * 0.11), V(0.06, 0.05, micS * 0.1), V(0.105, 0.045, micS * 0.045)]);
  mesh(new T.TubeGeometry(mic, 14, 0.004, 6, false), hs, hd);
  mesh(new T.SphereGeometry(0.011, 10, 8), hs, hd, [0.107, 0.045, micS * 0.04]);
  g.userData = { head: hd, arms, up };
  return g;
}

// Glied zwischen zwei Punkten (Zylinder der Länge 1 ab Ursprung entlang +y)
const YUP = V(0, 1, 0);
function limb(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(YUP, d.divideScalar(L || 1)); m.scale.set(1, L, 1); }
// Arm k (0 links, 1 rechts) der Person g greift nach dem Punkt p (Welt); s0 Schulter (Welt). Der Ellbogen hängt nach unten aussen.
function armTo(g, k, s0, p, grip) {
  const A = g.userData.arms[k]; g.updateMatrixWorld(true); const a = g.worldToLocal(s0.clone()), t = g.worldToLocal(p.clone()), L1 = 0.331, L2 = 0.26, Lh = grip ? 0.098 : 0.19;
  const u = t.clone().sub(a).normalize(), w = t.clone().addScaledVector(u, -Lh); let d = w.distanceTo(a); if (d > (L1 + L2) * 0.999) { d = (L1 + L2) * 0.999; w.copy(a).addScaledVector(u, d); }
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)), n = V(-0.15, -1, A.s * 0.55); n.addScaledVector(u, -n.dot(u)).normalize();
  const e = a.clone().addScaledVector(u, x).addScaledVector(n, h), m = a.clone().lerp(e, 0.62); limb(A.sl, a, m); limb(A.ua, m, e); limb(A.fa, e, w); A.b0.position.copy(a); A.b1.position.copy(e); A.b2.position.copy(w); A.sh.copy(s0);
  const hd = t.clone().sub(w); A.hand.position.copy(w); A.hand.quaternion.setFromUnitVectors(V(1, 0, 0), hd.normalize());
}

/* ---------- Kapitän links, Erster Offizier rechts ---------- */
const CREW = [
  person({ shirt: '#f4f6f8', skin: '#e3bb9a', hair: '#4a3a2e', temple: '#9a958f', trousers: '#1c2433', headY: 0.86, headX: 0.08, stripes: 4, watch: true, eyes: '#4a5d6e' }),
  person({ shirt: '#f4f6f8', skin: '#b98868', hair: '#24170f', trousers: '#1c2433', headY: 0.86, headX: 0.08, stripes: 3, long: true, cheek: '#c97f6a', lip: '#9c5a52' }),
];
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
CREW.forEach(g => g.traverse(o => { if (o.isMesh) CUTM.delete(o.material); }));
let cutOn = null;
function setCut(on) { if (on === cutOn) return; cutOn = on; CUTM.forEach(m => { m.clippingPlanes = on ? CUTP : null; m.needsUpdate = true; }); }
/* Besatzung setzen: H Körpergrösse (cm), fit Sitz eingestellt, dy Auge gegenüber dem Augpunkt (m), p Ziel der rechten Hand */
const REST = { stick: V(18.45, 4.15, -1.04), thr: V(18.54, 3.99, -0.035) };
let RCH = null;
function seatCrew(H, fit, dy, to) {
  const h = H / 100, s = h / R.H0, r = R.root(h, fit), g = CREW[0], u = g.userData; g.scale.setScalar(s); g.position.set(r[0], r[1] + dy, r[2]);
  SEAT.position.set(fit ? r[0] - (R.EYE[0] - R.FIG.eye[0]) : 0, fit ? R.seatFor(h) + dy : dy, 0);
  const T0 = to ? TARGETS[to] : null; RCH = T0 ? R.reach(h, fit, T0.p.toArray(), T0.grip) : null;
  const lean = RCH ? (RCH.lean === null ? R.FIG.lean : RCH.lean) : 0, dir = RCH ? RCH.u : [1, 0]; u.up.quaternion.setFromAxisAngle(V(dir[1], 0, -dir[0]).normalize(), lean * DEG); u.head.rotation.set(0, 0, 0);
  const sh = k => V(...R.shoulder(h, fit, k ? 1 : -1, lean, dir)).add(V(0, dy, 0)), side = RCH && RCH.side < 0 ? 0 : 1;
  for (const k of [0, 1]) { const mine = T0 && k === side, a = sh(k); let p = mine ? T0.p : k ? REST.thr : REST.stick; if (!mine && a.distanceTo(p) > R.armLen(h, true)) p = a.clone().add(V(0.36 * s, -0.36 * s, 0)); if (!mine && lean > 6) p = V(r[0] + 0.3 * s, r[1] + dy + 0.15 * s, r[2] + (k ? 0.12 : -0.12) * s); if (mine && RCH.lean === null) p = a.clone().add(T0.p.clone().sub(a).setLength(RCH.L)); armTo(g, k, a, p, mine ? T0.grip : true); }
  // Erster Offizier: ruhig, Hand am Sidestick
  const f = CREW[1]; f.position.set(EYE.x - R.FIG.eye[0], EYE.y - R.FIG.eye[1], 0.56); f.updateMatrixWorld(true); const q = k => f.localToWorld(V(0.01, 0.61, (k ? 1 : -1) * 0.205)); armTo(f, 1, q(1), V(18.45, 4.15, 1.04), true); armTo(f, 0, q(0), V(18.47, 4.03, 0.42), true);
}
