// Das Auge im Schnitt (rechtes Auge, waagrecht aufgeschnitten, von oben gesehen): Hornhaut, Iris mit Pupille, Linse,
// Glaskörper, Netzhaut mit Fovea (Zapfen, gelb) und Stäbchen (violett), Blinder Fleck am Sehnerv. Lichtstrahlen von einem
// Flugzeug in der Ferne bilden sich auf der Netzhaut ab. 1 Einheit = 10 mm; die Sehachse zeigt nach +x, die Nase nach −z.
const EYE = group(scene);
EYE.visible = false;
const EYE_R = 1.2;
const CUT = new T.Plane(V(0, -1, 0), 0.0);            // zeigt die untere Hälfte
const eyeMat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.45, metalness: 0, side: T.DoubleSide, clippingPlanes: [CUT] }, o || {}));
const EYE_ROT = group(EYE);                         // Blickrichtung (dreht um die Senkrechte)
// Netzhaut: Farbe nach Dichte der Zapfen und Stäbchen
const RETINA = (function () {
  const g = new T.SphereGeometry(EYE_R * 0.95, 128, 64), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const P = V(-1, 0, 0), N = V(-Math.cos(15 * DEG), 0, -Math.sin(15 * DEG)), v = V();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    // Winkel vom hinteren Pol; der Blinde Fleck liegt 15° zur Nase hin (−z), wo der Sehnerv austritt
    const e = Math.acos(clamp(v.dot(P), -1, 1)) / DEG, bs = Math.acos(clamp(v.dot(N), -1, 1)) / DEG < 3;
    const cn = R.cones(e), rd = R.rods(e);
    let c;
    if (e > 100) c = new T.Color('#c88a7a');
    else if (bs) c = new T.Color('#fff7e6');
    else { const k = clamp(cn / 150, 0, 1), kr = clamp(rd / 160, 0, 1); c = new T.Color('#d27e70').lerp(new T.Color('#8a3fa8'), kr * 0.75).lerp(new T.Color('#ffc21a'), Math.pow(k, 0.5)); }
    col.set([c.r, c.g, c.b].map(x => Math.pow(x, 2.2)), i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: T.BackSide, clippingPlanes: [CUT] }), EYE_ROT);
  return m;
})();
const SCLERA = mesh(new T.SphereGeometry(EYE_R, 96, 48), eyeMat('#f5f3ee', { side: T.FrontSide }), EYE_ROT);
const CHOROID = mesh(new T.SphereGeometry(EYE_R * 0.975, 96, 48), eyeMat('#5a2a26', { side: T.BackSide }), EYE_ROT);
// Schnittfläche: Ring der Lederhaut
mesh(new T.RingGeometry(EYE_R * 0.95, EYE_R, 96), new T.MeshStandardMaterial({ color: lin('#e8ddd0'), roughness: 0.6, side: T.DoubleSide }), EYE_ROT, [0, 0, 0], [Math.PI / 2, 0, 0]);
const VITR = mesh(new T.SphereGeometry(EYE_R * 0.93, 64, 32), new T.MeshPhysicalMaterial({ color: lin('#dfeefa'), roughness: 0.1, transparent: true, opacity: 0.12, depthWrite: false, clippingPlanes: [CUT] }), EYE_ROT);
const CORNEA = mesh(new T.SphereGeometry(0.78, 64, 32, 0, TAU, 0, 0.75), new T.MeshPhysicalMaterial({ color: lin('#e9f4ff'), roughness: 0.02, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide, clearcoat: 1, clippingPlanes: [CUT] }), EYE_ROT, [0.62, 0, 0], [0, 0, -Math.PI / 2]);
const IRIS = mesh(new T.RingGeometry(0.2, 0.62, 64), eyeMat('#3d6f9a', { roughness: 0.7 }), EYE_ROT, [1.0, 0, 0], [0, Math.PI / 2, 0]);
const LENS = mesh(new T.SphereGeometry(0.46, 48, 24), new T.MeshPhysicalMaterial({ color: lin('#f4f0d8'), roughness: 0.08, transparent: true, opacity: 0.55, depthWrite: false, clearcoat: 1, side: T.DoubleSide, clippingPlanes: [CUT] }), EYE_ROT, [0.72, 0, 0]);
LENS.scale.set(0.42, 1, 1);
// Sehnerv: tritt hinten zur Nase hin aus (15°)
const NERVE = (function () {
  const a = 15 * DEG, d = V(-Math.cos(a), 0, -Math.sin(a)), p = d.clone().multiplyScalar(EYE_R);
  const m = mesh(new T.CylinderGeometry(0.2, 0.24, 1.6, 32), eyeMat('#f2d98c', { roughness: 0.6 }), EYE_ROT);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d); m.position.copy(p).addScaledVector(d, 0.72);
  return { m, p };
})();
// Ziel: ein Flugzeug in der Ferne (Kopie der Cessna, klein)
const TGT = group(EYE);
let TGT_AC = null;
// in einem Halter mittig, damit die Verkleinerung um die Flugzeugmitte geschieht
try { const c = makeC172(T); c.root.rotation.z = 0; centre(c.root); TGT_AC = new T.Group(); TGT_AC.add(c.root); TGT.add(TGT_AC); TGT_AC.scale.setScalar(0.06); TGT_AC.rotation.y = Math.PI; } catch (e) { console.error(e); }
const TGT_LIGHT = (function () {
  const c = canvasTex(64, 64), g = c.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const s = new T.Sprite(new T.SpriteMaterial({ map: c.t, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); s.scale.setScalar(0.5); TGT.add(s); return s;
})();
// Lichtstrahlen
const RAYS = (function () {
  const m = new T.LineBasicMaterial({ color: lin('#ffb020'), transparent: true, opacity: 0.85, depthWrite: false });
  const lines = []; for (let i = 0; i < 5; i++) { const l = new T.Line(new T.BufferGeometry().setFromPoints([V(), V()]), m); l.frustumCulled = false; EYE.add(l); lines.push(l); }
  const spot = mesh(new T.CircleGeometry(0.05, 24), new T.MeshBasicMaterial({ color: lin('#ffb020'), transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }), EYE);
  return { lines, spot, m };
})();
const FOVEA_M = mesh(new T.RingGeometry(0.07, 0.1, 32), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.0, side: T.DoubleSide }), EYE_ROT, [-EYE_R * 0.945, 0.001, 0], [0, Math.PI / 2, 0]);

// Ziel: Winkel vom Blick (° , + = zur Schläfe = nach rechts im Gesichtsfeld), Entfernung im Bild
function eyeCase() {
  // Lage des Ziels und Brennweite für den gewählten Fall
  if (S.eye === 'blind') { const d = Math.max(60, 3000 - 100 * S.t); return { ang: 15, d, far: 2.6 + 4.4 * clamp(d / 3000, 0, 1), focusFar: true, light: false }; }
  if (S.eye === 'night') return { ang: 0, d: 3000, far: 6, focusFar: true, light: true };
  if (S.eye === 'myopia') return { ang: 6, d: 3000, far: 6, focusFar: S.focusFar, light: false };
  return { ang: 0, d: 3000, far: 6, focusFar: true, light: false };
}
function placeEye() {
  const k = eyeCase(), gz = S.gaze;
  EYE_ROT.rotation.y = -gz * DEG;
  // Pupille: Tag eng, Nacht weit
  const night = S.eye === 'night', pr = night ? 0.42 : 0.18;
  IRIS.geometry.dispose(); IRIS.geometry = new T.RingGeometry(pr, 0.62, 64);
  // Linse: dicker beim Nahsehen (leere Sicht)
  const near = !k.focusFar; LENS.scale.set(near ? 0.55 : 0.42, 1, 1);
  // Ziel im Raum (rechts = +z)
  const a = k.ang * DEG, dir = V(Math.cos(a), 0, Math.sin(a));
  TGT.position.copy(dir.clone().multiplyScalar(k.far)).add(V(0, 0.0, 0));
  TGT_AC.visible = !k.light; TGT_LIGHT.visible = k.light;
  if (TGT_AC) { const sc = S.eye === 'blind' ? 0.09 * clamp(3000 / k.d, 1, 6) * (k.far / 12) : 0.09; TGT_AC.scale.setScalar(sc); }
  // Strahlen: parallel aus der Richtung des Ziels, durch die Pupille, gebrochen zur Netzhaut
  const rel = (k.ang - gz) * DEG, dRel = V(Math.cos(rel), 0, Math.sin(rel));
  // Bildpunkt: Gerade durch den Knotenpunkt auf die Netzhaut (Kugel mit Radius rr)
  const rr = EYE_R * 0.945, node = V(0.55, 0, 0);
  const hitSphere = (o, u) => { const b = o.dot(u), c = o.lengthSq() - rr * rr; return o.clone().addScaledVector(u, -b + Math.sqrt(Math.max(0, b * b - c))); };
  const imgP = hitSphere(node, dRel.clone().negate());
  // Brennpunkt: bei leerer Sicht (auf 1–2 m gestellt) liegt er für ein fernes Ziel vor der Netzhaut
  const focus = near ? node.clone().lerp(imgP, 0.7) : imgP.clone();
  const toW = v => v.clone().applyAxisAngle(V(0, 1, 0), -gz * DEG);
  const perp = V(-dRel.z, 0, dRel.x);
  RAYS.lines.forEach((l, i) => {
    const off = (i - 2) / 2 * pr * 0.85;
    const lensP = V(0.72, 0, 0).addScaledVector(perp, off);
    const start = lensP.clone().addScaledVector(dRel, k.far - 0.9);
    const pts = [toW(start), toW(lensP), toW(focus)];
    if (near) pts.push(toW(hitSphere(focus, focus.clone().sub(lensP).normalize())));
    l.geometry.setFromPoints(pts);
  });
  const blur = near ? 0.16 : 0.035;
  RAYS.spot.position.copy(toW(imgP)); RAYS.spot.lookAt(V(0, 0, 0)); RAYS.spot.scale.setScalar(blur / 0.05);
  RAYS.spot.visible = true;
  const vis = eyeSees();
  RAYS.m.opacity = 0.85; RAYS.spot.material.color.set(vis.v > 0.15 ? '#ffb020' : '#7f8ea3');
  FOVEA_M.material.opacity = 0.9;
}
// Was das Auge vom Ziel sieht: v (0…1), Unschärfe, Grund
function eyeSees() {
  const k = eyeCase(), e = k.ang - S.gaze, ae = Math.abs(e);
  const inBlind = e >= 12 && e <= 18 && S.eye === 'blind' ? true : e >= 12 && e <= 18;
  if (inBlind) return { v: 0, why: 'Blind spot: no receptors where the optic nerve leaves the eye', e };
  if (S.eye === 'night') {
    const thr = R.darkThr(S.t / 60), rodsOk = R.rods(-e) / 160, conesOk = R.cones(-e) / 150;   // R zählt auf der Netzhaut: nasal negativ
    // schwaches Licht: sichtbar, wenn die Schwelle tief genug ist und genug Stäbchen dort liegen
    const rodV = clamp((2.6 - R.rodThr(S.t / 60)) / 1.6, 0, 1) * clamp(rodsOk * 1.4, 0, 1), coneV = clamp((2.6 - R.coneThr(S.t / 60)) / 1.6, 0, 1) * conesOk;
    const v = Math.max(rodV, coneV);
    return { v, why: ae < 3 ? (v < 0.1 ? 'Fovea: only cones, and they need more light' : 'Seen') : v < 0.1 ? (thr > 2.6 ? 'Eyes not yet adapted to the dark' : 'Too few rods here') : 'Seen with the rods', e, thr };
  }
  if (S.eye === 'myopia' && !k.focusFar) return { v: 0.35, blur: 1, why: 'Empty field myopia: focused about 1–2 m ahead', e };
  const sharp = ae < 2 ? 1 : clamp(1 - ae / 30, 0.2, 1);
  return { v: 1, blur: 1 - sharp, why: ae < 2 ? 'On the fovea: sharp' : 'Off the fovea: less sharp', e };
}
