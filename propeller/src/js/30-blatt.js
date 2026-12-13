// Blatt: Dejans Cessna 172 mit eigenem Propeller (gleiche Form wie im Cessna-Modell, aber verstellbar), drei Schnitte am Blatt,
// Geschwindigkeitsdreieck am gewählten Schnitt, Bahn der Blattspitze durch die Luft (Schraubenlinie).
// Rumpfsystem der Cessna: x nach vorn, y nach oben, z nach rechts. Die Propellernabe liegt im Ursprung der Szene.
const C1 = makeC172(T);
const CRAFT = C1.root; CRAFT.rotation.z = 0; CRAFT.position.x = -C1.PROPX;
C1.propSpin.visible = false;
CRAFT.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; });
CRAFT.getObjectByName('seats').visible = false;
const HUB0 = new T.Vector3(0, 0, 0);

/* ---------- Propeller bauen: Blätter mit Profil, Verwindung und Verstellachse ---------- */
// o: B Blätter, R, r0 (Fuss), chord(r), beta(r), th(r) Dicke, tips (Farbe der Spitze), seg Ringe
function bladeRings(o, flat) {
  const rs = o.rs, n = 9, out = [];
  rs.forEach((r, i) => {
    const c = o.chord(r, i), th = o.th(r), be = (flat ? o.beta(0.75 * o.R) : o.beta(r)) * DEG, f = { m: o.m == null ? 0.035 : o.m, p: 0.4, t: th }, sb = Math.sin(be), cb = Math.cos(be), ring = [];
    const P = (xc, up) => { const yc = C1.foilY(f, xc, up), u = 0.38 - xc; return V(c * (u * sb + yc * cb), r, c * (u * cb - yc * sb)); };
    for (let k = 0; k <= n; k++) ring.push(P((1 + Math.cos(k / n * Math.PI)) / 2, true));
    for (let k = 1; k < n; k++) ring.push(P((1 - Math.cos(k / n * Math.PI)) / 2, false));
    out.push(ring);
  });
  return out;
}
function bladeMesh(o, flat) {
  // Ein Netz mit drei Farben: Vorderseite (gewölbt, Index 0), Rückseite zum Piloten (matt schwarz gegen Blendung, 1), Spitze (Warnfarbe, 2)
  const rings = bladeRings(o, flat), half = rings[0].length / 2, k0 = o.tip ? (o.tipFrom || rings.length - 3) : 99;
  const geo = C1.loft(rings, { capA: 1, capB: o.tip ? 2 : 0, solid: true, mats: (i, j) => i >= k0 ? 2 : (j < half ? 0 : 1) });
  const g = new T.Group(); g.add(new T.Mesh(geo, [o.mat || M.paint, o.back || o.mat || M.paint, o.tip || o.mat || M.paint]));
  return g;
}
// Ein Propeller: spin (dreht um x) → je Blatt eine Gruppe (Lage im Kreis) → pitch (verstellt um die Blattachse y)
function makeProp(o) {
  const spin = new T.Group(), blades = [], pitch = [];
  for (let k = 0; k < o.B; k++) {
    const g = new T.Group(); g.rotation.x = k * TAU / o.B; spin.add(g);
    const p = new T.Group(); g.add(p); pitch.push(p);
    const m = bladeMesh(o, false); p.add(m); blades.push(m);
    if (o.flat) { const f = bladeMesh(o, true); f.visible = false; p.add(f); m.userData.flat = f; }
  }
  return { spin, blades, pitch, o, setPitch(d) { pitch.forEach(p => { p.rotation.y = d * DEG; }); }, setFlat(on) { blades.forEach(b => { b.visible = !on; if (b.userData.flat) b.userData.flat.visible = on; }); } };
}

/* ---------- Propeller der Cessna (Mass wie im Cessna-Modell, Verwindung aus 05-rechnen) ---------- */
const C172P = {
  B: 2, R: PR.R, rs: [0.09, 0.16, 0.26, 0.4, 0.55, 0.7, 0.82, 0.91, 0.95, 0.965],
  chord: (r, i) => i >= 8 ? [0.085, 0.05][i - 8] : PR.chord(r), th: r => lerp(0.3, 0.085, Math.pow((r - 0.09) / 0.875, 0.55)), beta: r => PR.beta(r, 0),
  tip: M.tipW, tipFrom: 7, flat: true, mat: M.paint,
};
// Schnittebene für die Ansicht entlang des Blatts: alles über y = r weg (nur das obere Blatt reicht so hoch)
const BLADE_CLIP = new T.Plane(V(0, -1, 0), 50);
// McCauley-Blatt der Cessna: Vorderseite Aluminium lackiert (grau), Rückseite matt schwarz, Spitze weiss
C172P.mat = mStd('#a9b0b7', { metalness: 0.55, roughness: 0.38 }); C172P.mat.clippingPlanes = [BLADE_CLIP]; C172P.mat.side = T.DoubleSide;
C172P.back = M.black.clone(); C172P.back.clippingPlanes = [BLADE_CLIP]; C172P.back.side = T.DoubleSide;
C172P.tip = M.tipW.clone(); C172P.tip.clippingPlanes = [BLADE_CLIP]; C172P.tip.side = T.DoubleSide;
const PROPB = makeProp(C172P);
const SPIN_B = PROPB.spin;
// Spinner: gleich wie bei der Cessna (spitz, poliert)
function spinner(len, rad, mat) {
  const sp = [[0, -0.022], [rad, -0.022]]; for (let i = 0; i <= 14; i++) { const s = i / 14; sp.push([rad * Math.pow(1 - Math.pow(s, 1.5), 0.75), -0.012 + s * len]); }
  return new T.Mesh(C1.revolve(sp, { axis: 'x', seg: 40, crease: 60 }), mat || M.chrome);
}
const SPINNER_B = spinner(0.33, 0.125); SPIN_B.add(SPINNER_B);

/* ---------- Schnitte am Blatt ---------- */
const GB = group(scene);
const STA_MAT = new T.LineBasicMaterial({ color: lin('#d6246e'), transparent: true, opacity: 0.95, depthTest: false });
const SLICE_MAT = new T.MeshBasicMaterial({ color: lin('#ffd2e3'), transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false });
const SLICES = {};
function sectionRing(o, r, flat, grow) {
  const c = o.chord(r), th = o.th(r), be = (flat ? o.beta(0.75 * o.R) : o.beta(r)) * DEG, f = { m: 0.035, p: 0.4, t: th }, sb = Math.sin(be), cb = Math.cos(be), pts = [], n = 24;
  const P = (xc, up) => { const yc = C1.foilY(f, xc, up), u = 0.38 - xc; return V(c * (u * sb + yc * cb) * grow, r, c * (u * cb - yc * sb) * grow); };
  for (let k = 0; k <= n; k++) pts.push(P((1 + Math.cos(k / n * Math.PI)) / 2, true));
  for (let k = 1; k < n; k++) pts.push(P((1 - Math.cos(k / n * Math.PI)) / 2, false));
  return pts;
}
for (const [id, x] of Object.entries(STATIONS)) {
  const mk = flat => {
    const pts = sectionRing(C172P, x * PR.R, flat, 1.06), g = new T.Group();
    const ln = new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), STA_MAT); ln.renderOrder = 5; g.add(ln);
    const pos = []; const c = V(0, 0, 0); pts.forEach(p => c.add(p)); c.multiplyScalar(1 / pts.length);
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; pos.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z); }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.add(new T.Mesh(fg, SLICE_MAT));
    return g;
  };
  const a = mk(false), b = mk(true); b.visible = false; PROPB.pitch[0].add(a, b); SLICES[id] = { a, b, x };
}

/* ---------- Geschwindigkeitsdreieck am gewählten Schnitt (Blatt oben, Ebene x–z) ---------- */
const TRI = group(PROPB.spin.children[0]);
const KV = 0.0028;                                     // Meter im Bild je m/s
const triRot = arrow(C.rot, 0.007), triTas = arrow(C.tas, 0.007), triRel = arrow(C.rel, 0.008);
TRI.add(triRot, triTas, triRel);
const dashM = c => new T.LineDashedMaterial({ color: lin(c), dashSize: 0.025, gapSize: 0.018, transparent: true, opacity: 0.9, depthTest: false });
function line2(c, dashed) { const l = new T.Line(new T.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 1)]), dashed ? dashM(c) : new T.LineBasicMaterial({ color: lin(c), depthTest: false, transparent: true })); l.renderOrder = 6; TRI.add(l); return l; }
const lnPlane = line2('#7f8ea3', true), lnChord = line2('#d6246e', false), lnAir = line2(C.rel, true);
function setLine(l, a, b) { const p = l.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; l.geometry.computeBoundingSphere(); if (l.computeLineDistances) l.computeLineDistances(); }
// Winkelbögen in der Ebene x–z, Winkel von +z gegen +x gemessen
function arcLine(c, w) { const g = new T.BufferGeometry().setFromPoints(Array.from({ length: 33 }, () => V(0, 0, 0))); const l = new T.Line(g, new T.LineBasicMaterial({ color: lin(c), depthTest: false, transparent: true, linewidth: w || 1 })); l.renderOrder = 7; TRI.add(l); return l; }
const arcB = arcLine('#d6246e'), arcP = arcLine(C.rot), arcA = arcLine('#f2a516');
function setArc(l, y, rad, a0, a1) { const p = l.geometry.attributes.position; for (let i = 0; i <= 32; i++) { const a = lerp(a0, a1, i / 32) * DEG; p.setXYZ(i, Math.sin(a) * rad, y, Math.cos(a) * rad); } p.needsUpdate = true; l.geometry.computeBoundingSphere(); }
const TRIP = {};                                         // Punkte für die Beschriftungen (im Blattsystem)

/* ---------- Bahn der Blattspitze durch die Luft ---------- */
const HELIX_N = 220;
const helixL = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: HELIX_N }, () => V(0, 0, 0))), new T.LineBasicMaterial({ color: lin(C.rel), transparent: true, opacity: 0.95 }));
const helixG = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: HELIX_N }, () => V(0, 0, 0))), new T.LineDashedMaterial({ color: lin('#7f8ea3'), dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.8 }));
GB.add(helixL, helixG);

/* ---------- Rechnung für die gewählte Lage ---------- */
let BL = null;
function bladeSet() { return S.ptype === 'cs' ? (S.thr > 0.9 && S.kt < 90 ? 2700 : 2400) : 0; }
function bladeCompute() {
  const Vm = S.kt * KT; let rpm, d = 0, stop = '';
  const flat = S.flat && S.ptype === 'fixed';
  if (S.ptype === 'cs') { const c = csBlade(Vm, S.thr, bladeSet()); rpm = c.rpm; d = c.d; stop = c.stop; } else rpm = fixedRpm(Vm, S.thr, 0, flat);
  const pc = propCalc(Vm, rpm, d, { flat }), st = {};
  for (const [id, x] of Object.entries(STATIONS)) st[id] = station(Vm, rpm, d, x, flat);
  const span = []; for (let i = 0; i <= 30; i++) { const x = 0.22 + 0.76 * i / 30; span.push(Object.assign({ x }, station(Vm, rpm, d, x, flat))); }
  BL = { V: Vm, rpm, d, stop, pc, st, span, flat };
}
let bladeAng = 0;
function bladePlace(dt) {
  if (!BL) bladeCompute();
  PROPB.setPitch(BL.d); PROPB.setFlat(BL.flat);
  const sec = S.mode === 'blade' && S.view === 'section' && !S.spin;
  for (const k in SLICES) { const s = SLICES[k]; s.a.visible = !BL.flat; s.b.visible = BL.flat; const on = S.sta === k; [s.a, s.b].forEach(g => { g.children[1].material = on ? (sec ? SLICE_CUT : SLICE_MAT) : SLICE_DIM; }); }
  // Entlang des Blatts: Blatt unter dem Schnitt nur angedeutet, der Schnitt selbst dunkel wie das Blatt
  [C172P.mat, C172P.back, C172P.tip].forEach(m => { m.transparent = sec; m.opacity = sec ? 0.22 : 1; m.depthWrite = !sec; });
  // Drehen (stark verlangsamt) oder Blatt oben stehen lassen, damit man die Winkel lesen kann
  if (S.spin && S.mode === 'blade') { bladeAng += dt * TAU * 0.35 * BL.rpm / 2400; dirty = true; }
  else bladeAng = 0;
  SPIN_B.rotation.x = bladeAng;
  // Dreieck am Schnitt (nur im Blatt-Teil); in der Ansicht entlang des Blatts ist das Blatt über dem Schnitt weggeschnitten
  TRI.visible = S.mode === 'blade';
  for (const k in SLICES) SLICES[k].a.parent.visible = true;
  BLADE_CLIP.constant = (S.mode === 'blade' && S.view === 'section' && !S.spin) ? BL.st[S.sta].r + 0.002 : 50;
  const s = BL.st[S.sta], y = s.r, u = s.u * KV, v = s.V * KV;
  TRI.visible = TRI.visible && (!S.spin || bladeAng % TAU < 0.02);
  const secV = S.view === 'section' && !S.spin;
  for (const k in SLICES) { if (secV && k !== S.sta) { SLICES[k].a.visible = SLICES[k].b.visible = false; continue; } SLICES[k].a.visible = SLICES[k].a.visible && S.mode === 'blade'; SLICES[k].b.visible = SLICES[k].b.visible && S.mode === 'blade'; }
  triRot.set(V(0, y, 0), V(0, 0, 1), Math.max(u, 0.001));
  triTas.set(V(0, y, u), V(1, 0, 0), Math.max(v, 0.0005)); triTas.visible = v > 0.005;
  const dir = V(v, 0, u).normalize(), Lr = Math.max(0.12, Math.hypot(u, v)), cAhead = V(0, y, 0).addScaledVector(dir, Lr * 1.0 + 0.05);
  triRel.set(cAhead, dir.clone().negate(), Lr * 0.62);
  const be = (s.b) * DEG, ch = V(Math.sin(be), 0, Math.cos(be)), cl = C172P.chord(y) * 1.6 + 0.1;
  setLine(lnPlane, V(0, y, -0.18), V(0, y, Math.max(u, 0.2) + 0.12));
  setLine(lnChord, V(0, y, 0).addScaledVector(ch, -cl * 0.9), V(0, y, 0).addScaledVector(ch, cl * 1.15 + 0.12));
  setLine(lnAir, V(0, y, 0).addScaledVector(dir, -0.12), V(0, y, 0).addScaledVector(dir, Lr + 0.05));
  const rB = 0.2 + C172P.chord(y) * 0.5, rP = rB * 0.72, rA = rB * 1.32;
  setArc(arcB, y, rB, 0, s.b); setArc(arcP, y, rP, 0, s.phi); setArc(arcA, y, rA, s.phi, s.b);
  arcP.visible = s.phi > 0.4; arcA.visible = Math.abs(s.aoa) > 0.2;
  const mid = (a, r) => V(Math.sin(a * DEG) * r, y, Math.cos(a * DEG) * r);
  TRIP.b = mid(s.b / 2, rB); TRIP.p = mid(s.phi / 2, rP); TRIP.a = mid((s.phi + s.b) / 2, rA + 0.02); TRIP.rot = V(0, y, u * 0.5); TRIP.tas = V(v * 0.5, y, u); TRIP.rel = cAhead.clone();
  TRIP.y = y;
  // Spur der Blattspitze: hinter dem Propeller in der Luft. Gestrichelt: geometrische Steigung (ohne Schlupf)
  const w = BL.rpm / 60 * TAU, adv = w > 1 ? BL.V / w : 0, gp = PR.P / TAU * (BL.flat ? 1 : 1) * 1, pa = helixL.geometry.attributes.position, pg = helixG.geometry.attributes.position;
  for (let i = 0; i < HELIX_N; i++) {
    const th = -i / (HELIX_N - 1) * TAU * 2.2, a = bladeAng + th, R = PR.R * 0.995;
    pa.setXYZ(i, adv * th, R * Math.cos(a), R * Math.sin(a));
    const gb = Math.tan(PR.beta75(BL.d) * DEG) * TAU * 0.75 * PR.R / TAU;
    pg.setXYZ(i, gb * th, R * Math.cos(a), R * Math.sin(a));
  }
  pa.needsUpdate = pg.needsUpdate = true; helixL.geometry.computeBoundingSphere(); helixG.geometry.computeBoundingSphere(); helixG.computeLineDistances();
  helixL.visible = helixG.visible = S.view === 'helix' || S.view === 'all';
}
const SLICE_CUT = new T.MeshBasicMaterial({ color: lin('#22262c'), side: T.DoubleSide });
const SLICE_DIM = new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false });

/* ---------- Beschriftungen ---------- */
const triW = v => () => { TRI.updateWorldMatrix(true, false); return TRI.localToWorld(v.clone()); };
const isB = () => S.mode === 'blade' && TRI.visible;
label('Blade angle', '', '#d6246e', () => triW(TRIP.b || V())(), isB, 2);
label('Helix angle', '', C.rot, () => triW(TRIP.p || V())(), () => isB() && BL && BL.st[S.sta].phi > 3, 3);
const lbAoa = label('Angle of attack', '', '#f2a516', () => triW(TRIP.a || V())(), () => isB() && BL && Math.abs(BL.st[S.sta].aoa) > 1, 1);
const lbRot = label('Rotation', '', C.rot, () => triW(TRIP.rot || V())(), () => isB() && S.view === 'section', 4);
label('TAS', '', C.tas, () => triW(TRIP.tas || V())(), () => isB() && S.view === 'section' && BL && BL.V > 5, 4);
label('Relative airflow', '', C.rel, () => triW(TRIP.rel || V())(), () => isB() && S.view === 'section', 4);
label('Plane of rotation', '', '#7f8ea3', () => triW(V(0, TRIP.y || 0.6, -0.16))(), () => isB() && S.view === 'section', 6);
for (const [id, x] of Object.entries(STATIONS)) label({ root: 'Root', mid: 'Middle', tip: 'Tip' }[id], '', '#d6246e', () => { PROPB.pitch[0].updateWorldMatrix(true, false); return PROPB.pitch[0].localToWorld(V(-0.05, x * PR.R, -0.12)); }, () => S.mode === 'blade' && S.view !== 'section', 7);
label('Path of the tip', 'through the air', C.rel, () => { const p = helixL.geometry.attributes.position; return V(p.getX(150), p.getY(150), p.getZ(150)); }, () => S.mode === 'blade' && S.view === 'helix', 5);
label('Geometric pitch', 'no slip', '#7f8ea3', () => { const p = helixG.geometry.attributes.position; return V(p.getX(200), p.getY(200), p.getZ(200)); }, () => S.mode === 'blade' && S.view === 'helix' && BL && BL.V > 10, 6);
