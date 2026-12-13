// Regler (constant speed unit) und Verstellnabe, aufgeschnitten. Nabe sitzt am Propeller der Cessna (Ursprung der Szene),
// der Regler ist dreifach vergrössert über der Motorhaube gezeichnet und über eine Ölleitung mit der hohlen Kurbelwelle verbunden.
const GG = group(scene);
const CUT = new T.Plane(V(0, 0, 1), 0);                           // schneidet alles mit z < 0 weg: Blick von links ins Innere
const capMats = new Map();
// Schnittflächen: Rückseiten der aufgeschnittenen Körper flach eingefärbt (wie beim Cessna-Modell)
function addCaps(root) {
  const list = []; root.traverse(o => { if (o.isMesh && o.material && o.material.clippingPlanes && o.material.clippingPlanes.includes(CUT) && !o.userData.cap) list.push(o); });
  for (const o of list) {
    o.material.side = T.FrontSide;
    const c = o.material.userData.capCol || '#c0533a';
    if (!capMats.has(c)) capMats.set(c, new T.MeshBasicMaterial({ color: lin(c), side: T.BackSide, clippingPlanes: [CUT] }));
    const m = new T.Mesh(o.geometry, capMats.get(c)); m.userData.cap = true; m.raycast = () => {}; o.add(m);
  }
}
const cutM = (m, cap) => { const c = m.clone(); c.clippingPlanes = [CUT]; c.side = T.DoubleSide; c.userData = { capCol: cap }; return c; };
const MC = { alu: cutM(M.alu), steel: cutM(M.steel), dark: cutM(M.dark), brass: cutM(M.brass), oil: cutM(M.oil, '#e8a531'), alu2: cutM(M.metal) };
// Schale: äusserer Linienzug [Radius, Achslage] mit Wanddicke th nach innen
const shell = (pts, th) => pts.concat(pts.slice().reverse().map(([r, x]) => [Math.max(0.001, r - th), x]));
const mGhost = (m, op) => { const c = m.clone(); c.transparent = true; c.opacity = op; c.depthWrite = false; c.side = T.DoubleSide; return c; };

/* ---------- Nabe (dreht mit dem Propeller) ---------- */
const HUBG = new T.Group(); SPIN_B.add(HUBG);
const rev = (prof, mat, seg) => new T.Mesh(C1.revolve(prof, { axis: 'x', seg: seg || 48, crease: 50 }), mat);
// Nabenkörper mit Blattlagern, davor der Verstellzylinder
HUBG.add(rev(shell([[0.046, -0.075], [0.088, -0.075], [0.096, -0.05], [0.096, 0.05], [0.07, 0.075]], 0.012), MC.alu));
HUBG.add(rev([[0.062, 0.07], [0.068, 0.07], [0.068, 0.235], [0.03, 0.25], [0.025, 0.25], [0.025, 0.244], [0.06, 0.23], [0.062, 0.23]], MC.alu2));
// Hohle Kurbelwelle mit Ölbohrung
HUBG.add(rev([[0.03, -0.32], [0.045, -0.32], [0.045, -0.075], [0.03, -0.075]], MC.steel));
const OILTUBE = rev([[0.0, -0.32], [0.013, -0.32], [0.013, 0.12], [0.0, 0.12]], MC.oil); HUBG.add(OILTUBE);
// Kolben und Ölraum dahinter (einmot) oder davor (zweimot)
const PISTON = new T.Group(); HUBG.add(PISTON);
PISTON.add(rev([[0.0, -0.009], [0.061, -0.009], [0.061, 0.009], [0.0, 0.009]], MC.brass));
PISTON.add(rev([[0.0, 0.0], [0.012, 0.0], [0.012, -0.11], [0.0, -0.11]], MC.steel));          // Kolbenstange nach hinten
const OILVOL = rev([[0.0, 0], [0.06, 0], [0.06, 1], [0.0, 1]], MC.oil); HUBG.add(OILVOL);
// Feder (nur zweimot): drückt den Kolben nach vorn = grob / Segelstellung
function helixGeo(turns, r, wire, len) { const pts = []; for (let i = 0; i <= turns * 24; i++) { const a = i / 24 * TAU; pts.push(V(i / (turns * 24) * len, Math.cos(a) * r, Math.sin(a) * r)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), turns * 24, wire, 6, false); }
const FSPRING = new T.Mesh(helixGeo(7, 0.045, 0.0045, 1), MC.steel); HUBG.add(FSPRING);
// Blattfüsse mit Kurbelzapfen und Lenkern zum Kolben, Gegengewichte (zweimot)
const SHANKS = [], LINKS = [], CWS = [];
PROPB.pitch.forEach((p, k) => {
  const sh = new T.Group(); p.add(sh);
  sh.add(new T.Mesh(new T.CylinderGeometry(0.034, 0.034, 0.09, 28), MC.steel)).position.y = 0.075;
  sh.add(new T.Mesh(new T.CylinderGeometry(0.044, 0.044, 0.016, 28), MC.alu)).position.y = 0.112;        // Blattlager
  const pin = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.03, 12), MC.brass); pin.position.set(0, 0.05, 0.034); pin.rotation.x = Math.PI / 2; sh.add(pin);
  const cw = new T.Group(); sh.add(cw); CWS.push(cw);
  const cwm = new T.Mesh(new T.BoxGeometry(0.03, 0.028, 0.07), MC.dark); cwm.position.set(-0.05, 0.1, 0.0); cw.add(cwm);
  cw.add(rod2(V(-0.03, 0.1, 0), V(0, 0.1, 0), 0.008, MC.steel));
  const lk = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 1, 10), MC.steel); HUBG.add(lk); LINKS.push({ lk, pin, k });
  SHANKS.push(sh);
});
function rod2(a, b, r, mat) { const d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 10), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
// Durchsichtiger Spinner für den Regler-Teil
const SPINNER_G = spinner(0.33, 0.125, mGhost(M.chrome, 0.16)); SPIN_B.add(SPINNER_G);

/* ---------- Regler (dreifach vergrössert) ---------- */
const GOVG = group(GG, [-0.42, 0.78, 0]);
const GK = 3;                                                     // Vergrösserung
const GS = group(GOVG); GS.scale.setScalar(GK);
const gmat = { body: cutM(mStd('#aeb6c0', { metalness: 0.9, roughness: 0.32 })), sleeve: cutM(M.chrome) };
// Gehäuse: Fuss mit Ölpumpe, Mittelteil mit Steuerventil, Kopf mit Fliehgewichten und Feder
const yRev = (prof, mat, seg) => new T.Mesh(C1.revolve(prof, { axis: 'y', seg: seg || 40, crease: 50 }), mat);
GS.add(yRev(shell([[0.01, -0.02], [0.045, -0.02], [0.045, 0.02], [0.03, 0.03], [0.03, 0.06], [0.04, 0.07], [0.04, 0.125], [0.022, 0.135], [0.022, 0.15], [0.006, 0.15]], 0.004), gmat.body, 48));
const flange = new T.Mesh(new T.BoxGeometry(0.11, 0.008, 0.09), M.alu); flange.position.y = -0.024; GS.add(flange);
// Antriebswelle und Kopf mit Fliehgewichten (dreht mit dem Motor)
const HEAD = group(GS, [0, 0.075, 0]);
HEAD.add(new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.1, 12), M.steel)).position.y = -0.04;
HEAD.add(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.008, 32), M.steel));
const FW = [1, -1].map(s => {
  const pv = group(HEAD, [s * 0.022, 0.006, 0]);
  const arm = new T.Mesh(new T.BoxGeometry(0.008, 0.034, 0.014), M.brass); arm.position.set(0, 0.017, 0); pv.add(arm);
  const wt = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.016, 16), M.brass); wt.rotation.x = Math.PI / 2; wt.position.set(s * 0.004, 0.034, 0); pv.add(wt);
  const toe = new T.Mesh(new T.BoxGeometry(0.02, 0.005, 0.012), M.brass); toe.position.set(-s * 0.01, 0.002, 0); pv.add(toe);
  return { pv, s };
});
// Steuerventil (pilot valve) mit Kolbenbund in einer Buchse; Lager oben auf den Zehen der Fliehgewichte
const VALVE = group(GS, [0, 0.08, 0]);
VALVE.add(new T.Mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.07, 10), M.chrome)).position.y = -0.03;
const LAND = new T.Mesh(new T.CylinderGeometry(0.0068, 0.0068, 0.008, 20), M.chrome); LAND.position.y = -0.045; VALVE.add(LAND);
VALVE.add(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.004, 20), M.steel)).position.y = 0.004;
const SLEEVE = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.05, 20, 1, true), gmat.sleeve); SLEEVE.position.y = 0.035; GS.add(SLEEVE);
const PORT = new T.Mesh(new T.TorusGeometry(0.0095, 0.0018, 8, 24), M.oil); PORT.rotation.x = Math.PI / 2; PORT.position.y = 0.035; GS.add(PORT);
// Speeder-Feder über dem Ventil, oben der Federteller am Hebel des Piloten
const SPR = new T.Mesh(helixGeo(8, 0.012, 0.0017, 1), M.steel); SPR.rotation.z = Math.PI / 2; GS.add(SPR);
const SEAT = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.004, 24), M.steel); GS.add(SEAT);
const LEVER = group(GS, [0, 0.165, 0]);
LEVER.add(new T.Mesh(new T.BoxGeometry(0.075, 0.006, 0.012), M.dark)).position.x = 0.03;
const KNOBG = new T.Mesh(new T.SphereGeometry(0.007, 16, 12), M.blue); KNOBG.position.x = 0.067; LEVER.add(KNOBG);
// Ölpumpe im Fuss: zwei Zahnräder
const PUMP = [0, 1].map(i => { const g = group(GS, [i ? 0.016 : -0.016, 0.0, 0]); const gm = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.012, 18), M.steel); g.add(gm); for (let k = 0; k < 10; k++) { const t = new T.Mesh(new T.BoxGeometry(0.006, 0.012, 0.004), M.steel); const a = k / 10 * TAU; t.position.set(Math.cos(a) * 0.015, 0, Math.sin(a) * 0.015); t.rotation.y = -a; g.add(t); } return g; });
// Ölleitungen: vom Steuerventil zur Kurbelwelle (zur Nabe), Ablauf in den Sumpf, Zulauf vom Motor
const govW = v => { GOVG.updateWorldMatrix(true, true); return GS.localToWorld(v.clone()); };
const OILP = pipe([[-0.42 + 0.012 * GK, 0.78 + 0.035 * GK, 0.03], [-0.3, 0.9, 0.04], [-0.2, 0.7, 0.04], [-0.26, 0.25, 0.04], [-0.33, 0.02, 0.02], [-0.32, 0, 0], [-0.1, 0, 0], [0.1, 0, 0]].map(p => p), 0.011, M.oil, GG);
const OILP_IN = pipe([[-0.42 - 0.03 * GK, 0.78 - 0.005 * GK, 0.03], [-0.62, 0.7, 0.04], [-0.7, 0.35, 0.04], [-0.72, 0.1, 0.04]], 0.009, mStd('#b0812a', { roughness: 0.4 }), GG);
const OILP_DR = pipe([[-0.42 + 0.02 * GK, 0.78 - 0.01 * GK, 0.06], [-0.44, 0.55, 0.1], [-0.5, 0.2, 0.1], [-0.52, -0.2, 0.1]], 0.008, mStd('#7a5b20', { roughness: 0.5 }), GG);
// Ölpunkte in den Leitungen
const DOTS = []; const dotM = new T.MeshBasicMaterial({ color: lin('#ffd27a') });
[[OILP, 26], [OILP_IN, 12], [OILP_DR, 10]].forEach(([p, n]) => { for (let i = 0; i < n; i++) { const d = new T.Mesh(new T.SphereGeometry(0.009, 8, 6), dotM); d.userData = { p, u: i / n }; GG.add(d); DOTS.push(d); } });

/* ---------- Lauf ---------- */
let GR = null, govLast = null, govAng = 0;
function govRecompute() { GR = govRun(S.gov, S.hub); }
function govAt(t) { const R = GR.R, k = clamp(t / 0.05, 0, R.length - 1), i = Math.floor(k), u = k - i, a = R[i], b = R[Math.min(i + 1, R.length - 1)]; const o = {}; for (const n in a) o[n] = typeof a[n] === 'number' ? lerp(a[n], b[n], u) : a[n]; return o; }
const _pw = new T.Vector3(), _pl = new T.Vector3();
function govPlace(dt) {
  if (!GR) govRecompute();
  const r = govAt(S.t), twin = S.hub === 'twin'; govLast = r;
  PROPB.setPitch(r.d); PROPB.setFlat(false);
  // Propeller dreht verlangsamt mit der Drehzahl
  if (S.play || S.spinG) govAng += dt * TAU * 0.3 * r.rpm / 2400;
  SPIN_B.rotation.x = govAng;
  // Kolben: Weg proportional zur Verstellung; Ölraum hinter (einmot) oder vor (zweimot) dem Kolben
  const px = 0.09 + (r.d - CS.dMin) / (GOV.feather - CS.dMin) * 0.13;
  PISTON.position.x = px;
  if (twin) { OILVOL.position.x = px + 0.009; OILVOL.scale.set(Math.max(0.001, 0.228 - px - 0.009), 1, 1); FSPRING.visible = true; FSPRING.position.x = 0.03; FSPRING.scale.set(Math.max(0.01, px - 0.012 - 0.03), 1, 1); }
  else { OILVOL.position.x = 0.072; OILVOL.scale.set(Math.max(0.001, px - 0.009 - 0.072), 1, 1); FSPRING.visible = false; }
  CWS.forEach(c => { c.visible = twin; });
  // Lenker vom Kolbenrand zum Kurbelzapfen am Blattfuss
  HUBG.updateWorldMatrix(true, true);
  for (const L of LINKS) {
    L.pin.updateWorldMatrix(true, false); L.pin.getWorldPosition(_pw); HUBG.worldToLocal(_pl.copy(_pw));
    const a = V(px, _pl.y * 0.55, _pl.z * 0.55), b = _pl.clone(), d = b.clone().sub(a);
    L.lk.position.copy(a).addScaledVector(d, 0.5); L.lk.scale.set(1, d.length(), 1); L.lk.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  // Regler: Fliehgewichte kippen nach aussen, Ventil steigt; Federteller folgt dem Hebel
  const fly = r.fly, tilt = clamp(fly, -0.6, 0.6) * 0.55;
  FW.forEach(f => { f.pv.rotation.z = -f.s * tilt; });
  HEAD.rotation.y += dt * TAU * 0.8 * r.rpm / 2400;
  VALVE.position.y = 0.083 + tilt * 0.016;
  LAND.position.y = -0.045;
  const seatY = r.set > 0 ? 0.152 - (r.set - 1900) / 1000 * 0.02 : 0.158;
  SEAT.position.y = seatY; SPR.position.y = VALVE.position.y + 0.006; SPR.scale.set(Math.max(0.01, seatY - VALVE.position.y - 0.006), 1, 1);
  LEVER.rotation.z = r.set > 0 ? -(r.set - 2400) / 1000 * 0.6 : 0.35;
  PUMP.forEach((g, i) => { g.rotation.y += (i ? -1 : 1) * dt * 6 * r.rpm / 2400; });
  // Öl: Ventil oben (Überdrehzahl) schickt Öl zur Nabe (einmot) bzw. lässt es ab (zweimot)
  const flowTo = r.oil < 0.5 ? 0 : (twin ? -1 : 1) * clamp(r.valve / 2, -1, 1);
  const v = S.play ? dt * 0.35 * flowTo : 0;
  for (const d of DOTS) {
    const p = d.userData.p; d.visible = S.flow && S.mode === 'gov' && r.oil > 0.5 && (p === OILP ? Math.abs(flowTo) > 0.05 : true);
    if (p === OILP) d.userData.u = (d.userData.u + v + 1) % 1; else if (S.play) d.userData.u = (d.userData.u + dt * 0.25 * (p === OILP_DR ? (flowTo < -0.05 || (!twin && flowTo < -0.05) ? 1 : 0.3) : 1)) % 1;
    d.position.copy(p.userData.curve.getPointAt(d.userData.u));
  }
  OILTUBE.visible = r.oil > 0.5;
  dirty = true;
}
/* ---------- Beschriftungen ---------- */
const isG = () => S.mode === 'gov';
const ggw = v => () => govW(v);
label('Governor', '3× enlarged', '#8796ab', ggw(V(0.05, 0.15, 0)), isG, 3);
label('Flyweights', '', '#c99a3c', ggw(V(-0.03, 0.115, 0)), () => isG() && S.view !== 'hub', 2);
label('Speeder spring', 'set by the propeller lever', '#9da6b0', ggw(V(0.02, 0.135, 0)), () => isG() && S.view !== 'hub', 4);
label('Pilot valve', '', '#e3e7ea', ggw(V(-0.018, 0.04, 0)), () => isG() && S.view === 'gov', 4);
label('Oil pump', '', '#e09a1c', ggw(V(0.03, -0.005, 0)), () => isG() && S.view === 'gov', 6);
label('Pitch-change piston', '', '#c99a3c', () => { HUBG.updateWorldMatrix(true, true); return HUBG.localToWorld(V(PISTON.position.x, 0.065, 0.01)); }, () => isG() && S.view !== 'gov', 3);
label('Oil to the hub', 'through the crankshaft', '#e09a1c', () => { HUBG.updateWorldMatrix(true, true); return HUBG.localToWorld(V(-0.16, -0.01, 0.02)); }, () => isG() && S.view === 'hub', 5);
label('Feather spring', '', '#9da6b0', () => { HUBG.updateWorldMatrix(true, true); return HUBG.localToWorld(V(0.05, -0.05, 0.01)); }, () => isG() && S.hub === 'twin' && S.view === 'hub', 5);
label('Pitch link', 'piston pushes, blade turns', '#9da6b0', () => { LINKS[0].lk.updateWorldMatrix(true, false); return LINKS[0].lk.localToWorld(V(0, 0, 0)); }, () => isG() && S.view === 'hub', 6);
label('Blade root', 'turns in its bearing', '#262b31', () => { SHANKS[0].updateWorldMatrix(true, false); return SHANKS[0].localToWorld(V(0, 0.16, 0)); }, () => isG() && S.view === 'hub' && S.hub !== 'twin', 7);
label('Counterweight', '', '#262b31', () => { SHANKS[0].updateWorldMatrix(true, false); return SHANKS[0].localToWorld(V(-0.05, 0.12, 0)); }, () => isG() && S.hub === 'twin' && S.view === 'hub', 6);
addCaps(GG);
