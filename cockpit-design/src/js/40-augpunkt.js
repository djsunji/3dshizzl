// Im Cockpit gezeichnet: Sichtlinien, Sichtstreifen am Boden, Blickfelder, Ziele der Hand, Rahmen um Anzeigen, Lampen im Überkopfpaneel.
const NOFX = { transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide };
const glow = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), opacity: a }, NOFX, o));
const GRN2 = '#19c37d', RED2 = '#f0384f', AMB2 = '#f5a51b', BLU2 = '#2f8cff';
const dirDown = d => V(Math.cos(d * DEG), -Math.sin(d * DEG), 0);                       // Blickrichtung d Grad unter der Rumpfachse
// Rohr zwischen zwei Punkten, das sich neu setzen lässt
function ray(c, r, a, parent) { const m = mesh(new T.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, 0.5, 0), glow(c, a), parent); m.renderOrder = 6; m.set = (p, q, rr) => { limb(m, p, q); m.scale.x = m.scale.z = rr || r; }; return m; }
// Fläche aus Dreiecken, Ecken jedes Mal neu
function fan(c, a, parent) { const g = new T.BufferGeometry(), m = new T.Mesh(g, glow(c, a)); m.frustumCulled = false; m.renderOrder = 5; m.raycast = () => {}; parent.add(m); m.set = P => { const L = []; for (let i = 1; i < P.length - 1; i++) L.push(P[0], P[i], P[i + 1]); g.setAttribute('position', new T.Float32BufferAttribute(L.flatMap(p => [p.x, p.y, p.z]), 3)); }; return m; }

/* ---------- Augpunkt: Sicht über die Nase ---------- */
const SIGHT = group(CKP), GSTR = group(LANDG);
const EDOT = mesh(new T.SphereGeometry(0.012, 20, 14), glow(GRN2, 1, { depthTest: false }), SIGHT); EDOT.renderOrder = 20;
const DEP = group(SIGHT); mesh(new T.TorusGeometry(0.03, 0.003, 8, 40), glow('#ffffff', 0.95, { depthTest: false }), DEP, EYE.toArray()).renderOrder = 19;
const CUTR = ray(RED2, 0.004, 0.95, SIGHT), HORR = ray(BLU2, 0.003, 0.7, SIGHT), SEEN = fan(GRN2, 0.2, SIGHT), HID = fan(RED2, 0.16, SIGHT);
const strip = (c, a) => { const m = mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glow(c, a), GSTR); m.renderOrder = -4; m.set = (x0, x1, w, z) => { m.position.set((x0 + x1) / 2, 0.4, z || 0); m.scale.set(Math.max(0.01, x1 - x0), 1, w); }; return m; };
const SBLIND = strip(RED2, 0.55), SSEE = strip(GRN2, 0.6), SNEED = strip('#ffffff', 0.9);
const D100 = 280;                                                                        // Abstand des Auges von der Schwelle, wenn die Räder 100 ft hoch sind
let SEG = null;
function placeSight() {
  const dy = S.seat / 100, far = S.view === 'appr', e = EYE.clone().add(V(0, dy, 0)), c = R.cutoff(dy); SEG = R.segment(dy, S.rvr); placeWorld(D100, SEG.h - (R.EYE[1] - EYEY) - dy, R.PITCH);
  const gnd = x => LANDG.localToWorld(V(-D100 + x, 0.4, EYE.z)); CKP.updateMatrixWorld(true); const on = S.mode === 'eye'; SIGHT.visible = on && S.view !== 'pilot' && S.view !== 'balls'; GSTR.visible = on && far;
  EDOT.position.copy(e); EDOT.scale.setScalar(far ? 40 : 1); DEP.visible = !far; const n = gnd(SEG.near), f = gnd(SEG.far), L = 2.6, d1 = dirDown(c), hz = dirDown(R.PITCH);
  if (far) { CUTR.set(e, n, 0.35); HORR.visible = false; SEEN.set([e, n, f]); HID.set([e, gnd(0), n]); }
  else { CUTR.set(e, e.clone().addScaledVector(d1, L)); HORR.visible = true; HORR.set(e, e.clone().addScaledVector(hz, L)); const T1 = e.clone().addScaledVector(d1, L), T2 = e.clone().addScaledVector(hz, L); SEEN.set([e, T1, T2]); const g0 = dirDown(c + 16); HID.set([e, e.clone().addScaledVector(g0, L * 0.6), T1]); }
  SBLIND.set(-D100, -D100 + SEG.near, 26); SSEE.set(-D100 + SEG.near, -D100 + SEG.far, 26); SNEED.set(-D100 + SEG.near, -D100 + SEG.near + SEG.need, 5, -24);
}

/* ---------- Ziele: Bauteile mit Ort, Name und Griffart ---------- */
const leverPos = (o, y) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(0, y, 0)); };
const gsfP = (x, y) => { const p = V(), q = new T.Quaternion(), s = V(); AK.gsfMatrix(x, y, 0.012).decompose(p, q, s); return p; };
const gearP = () => { const o = AK.mov.gearLever[0]; o.updateWorldMatrix(true, false); return o.getWorldPosition(V()).add(V(-0.06, 0, 0)); };
const TARGETS = {
  stick: { n: 'Sidestick', p: V(18.45, 4.15, -1.04), grip: 1 }, thr: { n: 'Thrust levers', p: leverPos(AK.COCKPIT.thr[0], 0.37).setZ(0), grip: 1 }, sb: { n: 'Speed brake lever', p: leverPos(AK.COCKPIT.sb, 0.215), grip: 1 }, flap: { n: 'Flap lever', p: leverPos(AK.COCKPIT.flap, 0.215), grip: 1 },
  gear: { n: 'Gear lever', p: gearP(), grip: 1 }, alt: { n: 'Autopilot panel (FCU)', p: gsfP(92, 96) }, mcdu: { n: 'MCDU', p: ANK.mcdu.p.clone() }, fuel: { n: 'Fuel pumps, overhead', p: OVP(266, 398, 0.005) }, rmp: { n: 'Radio panel', p: PEP(93, 590) },
  pfd: { n: 'Own PFD', p: ANK.pfdL.p.clone() }, nd: { n: 'Own ND', p: ANK.ndL.p.clone() }, ewd: { n: 'Engine and warning display', p: ANK.ewd.p.clone() }, mw: { n: 'Master warning light', p: gsfP(-640, 60) }, fire: { n: 'Fire handles, overhead', p: OVP(214, 62, 0.01) }, cb: { n: 'Circuit breakers', p: V(17.06, 4.6, 0.9) },
};
const TMARK = group(CKP), TRING = mesh(new T.TorusGeometry(0.032, 0.0035, 10, 40), glow(GRN2, 1, { depthTest: false }), TMARK); TRING.renderOrder = 21;
const TLINE = ray(GRN2, 0.0025, 0.9, TMARK); TLINE.material.depthTest = false; TLINE.renderOrder = 20;
const ZC = [GRN2, '#8bc34a', AMB2, RED2];

/* ---------- Blickfelder: Kegel um die normale Blicklinie, 15° unter der Waagrechten ---------- */
const CONES = group(CKP), CRING = [];
(function () {
  const ax = dirDown(R.LOS), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), ax);
  for (const [a, c] of [[15, GRN2], [35, AMB2]]) {
    const L = 0.55, r = L * Math.sin(a * DEG), z = L * Math.cos(a * DEG), g = group(CONES, EYE.toArray()); g.quaternion.copy(q);
    const ring = mesh(new T.TorusGeometry(r, 0.0022, 8, 96), glow(c, 1, { depthTest: false }), g, [0, 0, z]); ring.renderOrder = 18;
    const body = mesh(new T.ConeGeometry(r, z, 64, 1, true).rotateX(-Math.PI / 2).translate(0, 0, z / 2), glow(c, 0.13), g); body.renderOrder = 7; CRING.push({ ring, body });
  }
  const l = ray('#ffffff', 0.002, 0.8, CONES); l.set(EYE, EYE.clone().addScaledVector(ax, 0.75)); CONES.axis = l;
})();
function placeZone() {
  const side = S.view === 'side', on = S.mode === 'zone'; CONES.visible = on; CRING.forEach(c => { c.body.visible = side; }); CONES.axis.visible = side; TMARK.visible = on || S.mode === 'reach';
  if (!TMARK.visible) return; const t = TARGETS[on ? S.spot : S.to], c = on ? ZC[R.zone(R.look(t.p.toArray()).a)] : !RCH || RCH.lean === null ? RED2 : RCH.lean > 2 ? AMB2 : GRN2;
  TRING.position.copy(t.p); TRING.quaternion.copy(camera.quaternion); TRING.material.color.copy(lin(c)); TLINE.material.color.copy(lin(c)); TLINE.visible = on && side; if (TLINE.visible) TLINE.set(EYE, t.p);
}

/* ---------- Lampen im Überkopfpaneel für den Versuch «Dark and quiet» ---------- */
const LAMPS = [
  ['ENG 1 PUMP', 206, 256], ['ELEC PUMP', 380, 256], ['ENG 2 PUMP', 560, 256], ['PTU', 470, 210], ['ELAC 1', 32, 270], ['SEC 1', 76, 270], ['FAC 1', 120, 270], ['ELAC 2', 676, 210], ['SEC 2', 720, 210], ['SEC 3', 764, 210], ['FAC 2', 720, 264],
  ['L TK PUMP 1', 210, 398], ['L TK PUMP 2', 266, 398], ['CTR TK PUMP 1', 366, 398], ['CTR TK PUMP 2', 440, 398], ['R TK PUMP 1', 530, 398], ['R TK PUMP 2', 588, 398], ['BAT 1', 262, 486], ['BAT 2', 330, 486], ['AC ESS FEED', 470, 486], ['GALY & CAB', 560, 486], ['GEN 1', 230, 570], ['APU GEN', 330, 570], ['BUS TIE', 400, 526], ['GEN 2', 560, 570],
  ['GPWS SYS', 30, 540], ['PACK 1', 250, 718], ['PACK 2', 550, 718], ['HOT AIR', 568, 642], ['ENG 1 BLEED', 196, 752], ['ENG 2 BLEED', 604, 752], ['BLOWER', 682, 712], ['EXTRACT', 756, 712], ['CAB FANS', 719, 760],
].map(([n, x, y]) => ({ n, x, y }));
const LAMPG = group(CKP);
(function () {
  const tex = (t, c) => { const k = canvasTex(128, 128), g = k.g; g.fillStyle = '#0b0d10'; g.fillRect(0, 0, 128, 128); g.fillStyle = c; g.fillRect(8, 8, 112, 112); g.fillStyle = '#0b0d10'; g.font = '800 40px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 67); return k.t; };
  const mk = (t, c) => new T.MeshBasicMaterial({ map: tex(t, c), toneMapped: false }), on = mk('ON', '#4be884'), ft = mk('FAULT'.slice(0, 5), '#ffb020'), geo = new T.PlaneGeometry(0.0195, 0.0195);
  const c = Math.cos(24 * DEG), s = Math.sin(24 * DEG), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, 1), V(-c, s, 0), V(-s, -c, 0)));
  for (const L of LAMPS) { L.p = OVP(L.x, L.y, 0.0052); L.m = mesh(geo, on, LAMPG, L.p.toArray()); L.m.quaternion.copy(q); L.set = v => { L.m.visible = !!v; if (v) L.m.material = v === 2 ? ft : on; }; L.set(0); }
})();
// quiet: normal = dunkel, Störung = gelb; sonst normal = Licht an, Störung = Licht aus
function setLamps(fault, quiet) { LAMPS.forEach((L, i) => L.set(quiet ? (i === fault ? 2 : 0) : (i === fault ? 0 : 1))); }

// Der Fahrwerkhebel bekommt sein Rad (Reifen und Felge), wie in den Bauvorschriften verlangt
AK.mov.gearLever.forEach(g => { const k = knobMesh('gear', g); k.position.z = 0.062; k.scale.setScalar(0.056); });
/* ---------- Bewegte Hebel im Cockpit («Which way?», «Guards and gates») ---------- */
const MOV = { thr: 0, flap: 0, sb: 0, gear: 0, stick: 0, alt: 0 }, MOVT = Object.assign({}, MOV);
function applyMov(dt) {
  let ch = false; for (const k in MOV) { const d = MOVT[k] - MOV[k]; if (Math.abs(d) > 1e-4) { MOV[k] += d * Math.min(1, dt * 5); if (Math.abs(MOVT[k] - MOV[k]) < 2e-3) MOV[k] = MOVT[k]; ch = true; } }
  if (!ch && applyMov.done) return; applyMov.done = true; dirty = true; const C1 = AK.COCKPIT;
  C1.thr.forEach(g => { g.rotation.z = 0.05 + 0.24 * MOV.thr; }); C1.flap.rotation.z = 0.0 + 0.27 * MOV.flap; C1.sb.rotation.z = 0.05 + 0.25 * MOV.sb; AK.mov.gearLever.forEach(g => { g.position.y = 0.045 * MOV.gear; }); C1.stick[1].rotation.z = 0.28 * MOV.stick; C1.stick[0].rotation.z = 0.28 * MOV.stick;
}
