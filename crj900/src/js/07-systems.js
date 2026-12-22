/* ====================== SYSTEME ====================== */
/* Strömungsanzeige: wandernde Streifen entlang der Leitungen (uv.x = Bogenlänge in m) */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.4, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; m.userData.noHi = false; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (s, y, z, side) => V(XE + s, YE + y, (ZE + z) * side);     // Punkt relativ zum Triebwerk (z nach aussen)
const PIPE = { feed: [], hyd: {} };

/* Weg vom Triebwerk durch den Pylon in den hinteren Geräteraum: k versetzt parallele Leitungen */
const viaPylon = (side, k) => [V(27.75 + 0.28 * k, 0.62, 1.95 * side), V(27.75 + 0.28 * k, 0.58, 1.25 * side), V(27.9 + 0.28 * k, 0.45, 0.95 * side)];

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [18.6, -0.6, 5.6],
  text: 'Three tanks: one in each wing and the centre tank in the centre wing box. Next to the wing root sits a collector tank on each side. Ejector pumps without moving parts keep it full, and from there a main ejector feeds the engine. Two electric boost pumps start automatically when the feed pressure is low. Centre tank fuel is transferred into the wing tanks. Because the engines sit at the tail, the feed lines run a long way through the fuselage. The APU is fed from the left collector tank. A crossflow pump corrects an imbalance between the wings.',
  facts: [['Capacity', 'approx. 10,990 L (8,890 kg)'], ['Wing tanks', 'approx. 4,200 L each'], ['Centre tank', 'approx. 2,590 L'], ['Feed', 'ejector pumps, 2 electric boost pumps as backup'], ['Refuelling', 'single point, right wing root']],
  parts: ['Wing tanks', 'Centre tank', 'Collector tanks', 'Vent tanks', 'Boost pumps', 'Engine feed lines', 'Crossflow pump', 'APU line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2), y0: -1.52, y1: -0.62 };
const setFuel = () => { FUEL.plane.constant = lerp(FUEL.y0, FUEL.y1, A.fuel / 100); };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Centre tank'], [SB + 0.03, 10.0, 'Wing tank'], [10.05, 11.0, 'Vent tank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.6), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const col = onW(1.85, 0.52, -0.2, side);
    P.push(rbox(0.42, 0.24, 0.5, 0.04, col.x, col.y + 0.04, col.z), cyl(0.06, 0.06, 0.2, 'x', col.x + 0.34, col.y - 0.02, col.z, 12));
    PIPE.feed.push(tube([col, V(20.35, -1.05, 1.05 * side), V(21.5, -1.12, 0.62 * side), V(25.6, -1.1, 0.62 * side), V(27.2, -0.75, 0.75 * side)].concat(viaPylon(side, 0).reverse(), [engP(1.9, -0.1, -0.42, side), engP(1.8, -0.36, -0.10, side)]), 0.028));
    L.push(tube([V(16.9, -1.12, 0.25 * side), V(17.4, -1.16, 0.9 * side), col], 0.024));                         // Mitteltank -> Flügeltank
  });
  L.push(tube([onW(1.85, 0.52, -0.2, 1), V(18.6, -1.3, 0.6), V(18.6, -1.3, -0.6), onW(1.85, 0.52, -0.2, -1)], 0.026));       // Querverbindung
  L.push(tube([V(21.5, -1.12, 0.62), V(25.6, -1.02, 0.40), V(28.0, -0.8, 0.30), V(30.0, -0.35, 0.22), V(31.6, 0.05, 0.12)], 0.018));   // APU-Leitung
  const rc = onW(1.75, 0.10, -0.9, -1);
  L.push(tube([rc, onW(2.3, 0.35, -0.4, -1), onW(7.5, 0.35, -0.3, -1)], 0.024), tube([onW(2.3, 0.35, -0.4, -1), V(16.6, -1.22, 0), onW(2.3, 0.35, -0.4, 1), onW(7.5, 0.35, -0.3, 1)], 0.024));
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.26, 0.08, 0.20, rc.x, rc.y - 0.02, rc.z), cyl(0.09, 0.09, 0.2, 'z', 18.6, -1.3, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Collector tanks, boost pumps, crossflow pump, refuelling coupling');
})();

/* ====================== HYDRAULIK: SYSTEME 1, 2 UND 3 ====================== */
/* Stellzylinder-Positionen je Verbraucher und System */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(side > 0 ? 0 : 1, onW(8.75, 0.66, 0, side)); add(2, onW(9.25, 0.66, 0, side));                                  // Querruder: links 1 + 3, rechts 2 + 3
    [[0, 2], [1, 0], [2, 1], [3, 0]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.04, 0.35), side)); });   // Spoiler
    [0, 1, 2].forEach(k => add(k, sideV(fv(HT, 0.40 + k * 0.32, 0.60, 0), side)));                                      // Höhenruder: je drei Einheiten
  });
  [0, 1, 2].forEach(k => add(k, fv(VT, 0.75 + k * 0.6, 0.60, 0)));                                                     // Seitenruder: drei Einheiten
})();
const HYD = [
  { id: 'hyd_g', name: 'Hydraulic system 1', short: '1', col: 0x3fbf5f, k: 0,
    text: 'System 1 belongs to the left engine. Pump 1A is driven by that engine and runs all the time; the electric pump 1B is the backup and starts by itself as soon as the flaps leave position 0. The system supplies the rudder, both elevators, the left aileron, some of the spoilers and the left thrust reverser. All three systems are fully separate and never exchange fluid.',
    facts: [['Pressure', '3,000 psi (207 bar)'], ['Pump 1A', 'driven by the left engine'], ['Pump 1B', 'electric, automatic with flaps out'], ['Users', 'rudder, elevators, left aileron, spoilers, left reverser']],
    parts: ['Engine-driven pump 1A', 'Electric pump 1B', 'Reservoir', 'Lines', 'Power control units'] },
  { id: 'hyd_b', name: 'Hydraulic system 2', short: '2', col: 0x4d7dff, k: 1,
    text: 'System 2 belongs to the right engine. Pump 2A is engine-driven, the electric pump 2B is the backup with the same automatic logic. It supplies the rudder, both elevators, the right aileron, some of the spoilers, the outboard wheel brakes and the right thrust reverser. After an emergency gear extension it helps to push the main gear into the lock.',
    facts: [['Pressure', '3,000 psi (207 bar)'], ['Pump 2A', 'driven by the right engine'], ['Pump 2B', 'electric, automatic with flaps out'], ['Users', 'rudder, elevators, right aileron, spoilers, outboard brakes, right reverser']],
    parts: ['Engine-driven pump 2A', 'Electric pump 2B', 'Reservoir', 'Lines', 'Power control units'] },
  { id: 'hyd_y', name: 'Hydraulic system 3', short: '3', col: 0xffd23f, k: 2,
    text: 'System 3 has only electric pumps, so it does not depend on one particular engine. Pump 3A runs all the time. Pump 3B helps when the flaps are out, and after a total loss of generators it is driven by the air-driven generator (ADG). System 3 supplies the landing gear, the nose wheel steering, the inboard brakes and one unit on every primary flight control. So with the ADG alone the aircraft can still be flown.',
    facts: [['Pressure', '3,000 psi (207 bar)'], ['Pumps', '3A and 3B, both electric'], ['Emergency', '3B from the ADG'], ['Users', 'landing gear, nose wheel steering, inboard brakes, all primary flight controls']],
    parts: ['Electric pumps 3A and 3B', 'Reservoir', 'Lines', 'Power control units', 'Air-driven generator'] }
];
const RAT = { pv: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulics ' + h.short, cat: 'Systems', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [h.k < 2 ? 28.5 : 20.6, h.k < 2 ? -0.2 : -0.9, [0.5, -0.5, 0][h.k]] });
  const k = h.k, res = [V(28.45, -0.42, 0.42), V(28.45, -0.42, -0.42), V(20.75, -1.05, 0)][k], zk = [0.26, -0.26, 0][k], yk = -0.80, L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  if (k < 2) L.push(tube([res, V(27.9, -0.78, zk), V(26.5, yk, zk), V(18.4, yk, zk)], 0.02));                       // Hauptstrang unter dem Boden nach vorn
  else L.push(tube([res, V(20.4, yk, 0), V(18.4, yk, 0)], 0.02), tube([res, V(22.0, -0.95, 0), V(26.5, yk, 0), V(28.2, -0.5, 0), V(29.6, 0.3, 0)], 0.02));
  SIDES.forEach(side => {
    if (k < 2 && side !== (k ? -1 : 1)) return L.push(tube([V(18.4, yk, zk), V(18.7, -0.98, 0.9 * side), onW(2.4, 0.60 + 0.02 * k, 0.1, side), onW(6.2, 0.60 + 0.02 * k, 0, side)], 0.016));
    const pts = [V(18.4, yk, zk), V(18.7, -0.98, 0.9 * side)]; stepsBy(2.4, 9.2, 0.9).forEach(s => pts.push(onW(s, 0.60 + 0.02 * k, 0.1 - 0.1 * k, side)));
    L.push(tube(pts, 0.018));
  });
  /* durch die Seitenflosse zum Seitenruder und in die Höhenflosse */
  L.push(tube([k < 2 ? res : V(29.6, 0.3, 0), V(30.6, 0.55, zk * 0.4), fv(VT, 0.75, 0.52 + 0.03 * k, 0), fv(VT, 1.9, 0.52 + 0.03 * k, 0), fv(VT, 2.75, 0.56 + 0.03 * k, 0)], 0.016));
  SIDES.forEach(side => L.push(tube([fv(VT, 2.75, 0.56 + 0.03 * k, 0), sideV(fv(HT, 0.2, 0.56, 0), side), sideV(fv(HT, 0.40 + k * 0.32, 0.56, 0), side)], 0.014)));
  ACT[k].forEach(a => P.push(cyl(0.035, 0.035, 0.24, a.ax, a.p.x - 0.06, a.p.y, a.p.z, 10)));
  if (k < 2) {                                                          // Triebwerkspumpe und Elektropumpe
    const side = k ? -1 : 1, edp = engP(1.80, -0.36, 0.09 * side, side);
    L.push(tube([edp, engP(2.0, -0.1, -0.45, side)].concat(viaPylon(side, 1), [res]), 0.02));
    P.push(cyl(0.06, 0.06, 0.2, 'x', edp.x, edp.y, edp.z, 12), cyl(0.075, 0.075, 0.28, 'x', 29.2, -0.55, 0.30 * side, 14));
    L.push(tube([V(29.2, -0.55, 0.30 * side), res], 0.016));
    if (k === 1) SIDES.forEach(s2 => L.push(tube([V(20.3, yk, zk), V(19.9, -0.86, 1.0 * s2), V(19.62, -1.15, 1.95 * s2)], 0.013)));
  } else {
    P.push(cyl(0.075, 0.075, 0.28, 'x', 21.25, -1.12, 0.24, 14), cyl(0.075, 0.075, 0.28, 'x', 21.25, -1.12, -0.24, 14));
    SIDES.forEach(side => L.push(tube([V(21.25, -1.12, 0.24 * side), res], 0.016), tube([V(20.2, yk, 0), V(19.85, -0.84, 1.0 * side), V(19.58, -1.12, 1.95 * side)], 0.016)));
    L.push(tube([V(18.4, yk, 0), V(15.2, -0.78, 0.12), V(7.0, -0.78, 0.12), V(3.0, -0.78, 0.12), V(GEAR.NP.x, -0.82, 0.08)], 0.016));
  }
  P.push(cyl(0.13, 0.13, 0.34, k < 2 ? 'y' : 'x', res.x, res.y, res.z, 18));
  c.add(merge(L), mL, null, 'Lines, system ' + h.short);
  c.add(merge(P), mC, null, 'Reservoir, pumps, actuators, system ' + h.short);
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrics and avionics bay', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [5.6, -0.95, 0.7],
  text: 'An integrated drive generator (IDG) on each engine turns at a constant 12,000 rpm and gives 115 V AC at 400 Hz; the APU drives a third generator. Bus priority is automatic: if one generator fails, another takes over its bus. Four transformer rectifier units (TRU) make 28 V DC. Two batteries, one in the nose and one at the tail, carry the most important loads for a short time. If all AC power is lost in flight, the air-driven generator (ADG) drops out of the right side of the nose: a small propeller in the airstream feeds the essential bus, hydraulic pump 3B, slats, flaps and pitch trim.',
  facts: [['Generators', '2 IDG and 1 APU generator, 40 kVA each'], ['Alternating current', '115 V, 400 Hz'], ['Direct current', '28 V from 4 TRUs'], ['Batteries', '24 V: 17 Ah main, 43 Ah APU'], ['Emergency', 'air-driven generator, 15 kVA'], ['External power', 'receptacle at the front right']],
  parts: ['Avionics bay', 'Transformer rectifier units', 'Main battery', 'APU battery', 'Generator cables', 'External power receptacle']
});
const RACKX = [4.75, 5.35, 5.95];
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  RACKX.forEach(xx => SIDES.forEach(side => R.push(rbox(0.54, 0.44, 0.34, 0.02, xx, -0.96, 0.44 * side))));
  c.add(merge(R), mR, null, 'Equipment racks in the avionics bay');
  c.add(merge([0, 1, 2, 3].map(i => rbox(0.24, 0.18, 0.18, 0.02, 3.3 + (i % 2) * 0.3, -0.98, i < 2 ? 0.32 : -0.32))), c.m(0x7f78a8, { metal: 0.5, rough: 0.4 }), null, 'Transformer rectifier units (4)');
  c.add(merge([rbox(0.26, 0.20, 0.20, 0.02, 0.98, -0.42, 0.24)]), mB, null, 'Main battery, 17 Ah');
  c.add(merge([rbox(0.34, 0.24, 0.24, 0.02, 30.0, -0.32, -0.28)]), mB, null, 'APU battery, 43 Ah');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(1.42, -0.36, 0.11 * side, side), engP(2.1, -0.15, -0.46, side)].concat(viaPylon(side, 2), [V(27.6, -0.35, 1.02 * side), V(26.0, -0.80, 1.0 * side), V(18.5, -0.80, 1.02 * side), V(6.9, -0.80, 1.02 * side), V(6.2, -0.92, 0.62 * side)]), 0.024));
  });
  L.push(tube([V(31.35, 0.15, -0.2), V(29.8, -0.2, -0.42), V(27.6, -0.6, -0.85), V(26.0, -0.80, -0.92), V(6.9, -0.80, -0.92), V(6.2, -0.92, -0.5)], 0.02));
  L.push(tube([V(3.05, -1.18, -0.42), V(3.6, -1.0, -0.42), V(4.5, -0.92, -0.42)], 0.02), tube([V(0.98, -0.42, 0.24), V(2.2, -0.62, 0.62), V(3.3, -0.86, 0.40), V(4.5, -0.92, 0.42)], 0.016));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(rbox(0.24, 0.16, 0.05, 0.015, 3.05, -1.14, -halfW(3.05, -1.14) + 0.012), mB, null, 'External power receptacle');
})();
c = comp({
  id: 'adg', name: 'Air-driven generator (ADG)', short: 'ADG', cat: 'Systems', ata: '24', color: 0xb48cff, label: false, anchor: [1.12, -1.0, -1.02],
  text: 'If all AC generators fail in flight, a small propeller swings out of the right side of the nose into the airflow. It drives a generator that supplies the essential AC bus and pump 3B of hydraulic system 3. The crew can also deploy it by hand; it can only be stowed again on the ground.',
  facts: [['Output', '15 kVA, 115 V, 400 Hz'], ['Deploys', 'automatically when all AC generators are lost in flight, or by hand'], ['Supplies', 'essential AC bus and hydraulic pump 3B']],
  parts: ['Air-driven generator (ADG)', 'ADG propeller']
});
(function () {
  /* Air-Driven Generator: klappt rechts an der Nase in den Fahrtwind */
  const P = V(1.28, -0.70, -0.52), H = V(1.12, -1.00, -1.02), pv = pivot(c.g, P, P.clone().add(V(1, 0, 0)), 1); RAT.pv = pv;
  const mA = c.m(0xc9ced3, { metal: 0.8, rough: 0.35 });
  c.add(merge([rod(P, V(1.28, H.y, H.z), 0.035, 12), cyl(0.075, 0.075, 0.30, 'x', H.x + 0.13, H.y, H.z, 18)]), mA, pv.inner, 'Air-driven generator (ADG)');
  const hub = new T.Group(); hub.position.copy(H).add(V(-0.06, 0, 0)); pv.inner.add(hub); RAT.blades = hub;
  [merge([sph(0.05, 0, 0, 0, 1.4, 1, 1), rbox(0.02, 0.46, 0.05, 0.008, 0, 0, 0)])].forEach(g => { const m = new T.Mesh(g, c.m(0x24292e, { metal: 0.4, rough: 0.5 })); m.userData.sub = 'ADG propeller'; hub.add(m); });
  pv.g.visible = false;
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [15.6, -0.75, 1.9],
  text: 'Each engine gives compressed air from its high-pressure compressor: normally from the 6th stage, at low thrust from the 10th. The ducts meet in the aft equipment bay, where an isolation valve separates left and right. There the packs take their air, so the way is short. Only the wing anti-ice needs long ducts forward to the slats. Leak detection loops along the ducts warn of hot air escaping. The APU can also feed the manifold, on the ground and in flight up to 25,000 ft.',
  facts: [['Extraction', 'HP compressor, 6th and 10th stage'], ['Manifold pressure', 'approx. 45 psi'], ['Users', 'packs, wing and cowl anti-ice, engine start'], ['Coupling', 'isolation valve'], ['Leaks', 'dual detection loops along the ducts']],
  parts: ['Bleed valves', 'Manifold with isolation valve', 'Ducts to the wing', 'APU line', 'Ground connection']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const wz = 0.80 * side;
    L.push(tube([engP(1.6, 0.27, -0.05, side), engP(1.9, 0.22, -0.42, side), V(28.62, 0.64, 1.95 * side), V(28.62, 0.60, 1.2 * side), V(28.70, 0.30, 0.45 * side), V(28.70, 0.30, 0.05 * side)], 0.042));
    L.push(tube([V(28.70, 0.30, 0.45 * side), V(28.2, -0.55, 0.72 * side), V(26.4, -0.97, wz), V(21.0, -1.02, wz), V(18.0, -0.84, 0.88 * side), V(15.4, -0.88, 0.92 * side), onW(1.9, 0.055, 0, side), onW(2.2, 0.055, 0, side)], 0.034));
    P.push(rbox(0.16, 0.14, 0.16, 0.03, 28.62, 0.62, 1.62 * side));
  });
  L.push(tube([V(28.70, 0.30, 0.45), V(28.70, 0.30, -0.45)], 0.042));
  L.push(tube([V(31.75, 0.40, 0.05), V(30.6, 0.36, 0.05), V(29.4, 0.34, 0.05), V(28.70, 0.30, 0.05)], 0.036));
  c.add(merge(L), mD, null, 'Bleed ducts');
  P.push(cyl(0.075, 0.075, 0.16, 'z', 28.70, 0.30, -0.12, 14), rbox(0.18, 0.05, 0.18, 0.02, 28.9, FB(28.9) + 0.03, -0.2));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Bleed valves, isolation valve, ground connection');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [29.4, 0.2, 0.7],
  text: 'Both packs stand in the aft equipment bay right behind the pressure bulkhead. Ram air from the inlet at the fin root cools the hot bleed air in heat exchangers, then the air cycle machine cools it further by expansion. The left pack mainly supplies the flight deck, the right one the cabin; each can serve both. The air leaves through the outflow valve in the aft pressure bulkhead. Its opening sets the cabin pressure, controlled by two automatic controllers with a manual backup.',
  facts: [['Packs', '2 air cycle machines in the aft equipment bay'], ['Ram air', 'inlet at the fin root'], ['Cabin altitude', 'caution above 8,500 ft, warning above 10,000 ft'], ['Differential pressure', 'warning above 8.6 psi'], ['Control', '2 automatic controllers, manual backup']],
  parts: ['Pack left and right', 'Heat exchangers', 'Ram air duct', 'Ceiling ducts', 'Flight deck duct', 'Outflow valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(0.75, 0.30, 0.36, 0.04, 29.35, -0.05, 0.40 * side), cyl(0.13, 0.13, 0.22, 'z', 29.9, -0.02, 0.36 * side, 18));
    L.push(tube([V(29.0, 0.05, 0.40 * side), V(28.2, 0.5, 0.42 * side), V(27.3, 0.98, 0.36 * side), V(24.7, 1.10, 0.36 * side), V(5.6, 1.10, 0.36 * side)], 0.055, { dens: 2 }));
    [8, 12, 16, 20].forEach(x => L.push(tube([V(x, 1.10, 0.36 * side), V(x, 0.98, 0.84 * side), V(x, 0.55, 1.15 * side)], 0.03)));
  });
  L.push(tube([V(29.0, -0.1, 0.40), V(27.9, -0.62, 0.52), V(26.5, -0.93, 0.40), V(20.9, -0.93, 0.42), V(18.4, -0.78, 0.42), V(6.9, -0.78, 0.30), V(3.6, -0.78, 0.55), V(2.6, -0.55, 0.62)], 0.045));      // Leitung zum Cockpit
  U.push(rbox(0.5, 0.26, 0.7, 0.04, 29.35, 0.32, 0), tubeY(27.62, FT(27.62), 29.2, 0.42));
  U.push(cyl(0.11, 0.11, 0.07, 'x', 27.24, 0.45, -0.55, 20), rbox(0.10, 0.12, 0.12, 0.02, 27.33, 0.45, -0.72));
  function tubeY(x0, y0, x1, y1) { return tube([V(x0, y0, 0), V(28.4, 0.95, 0), V(x1, y1, 0)], 0.055, { rs: 10 }); }
  c.add(merge(U), mU, null, 'Packs, heat exchangers, ram air duct, outflow valve');
  c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc9b58a, clip: true, anchor: [32.2, 0.75, 0.4],
  text: 'A small gas turbine in the tail cone, in its own fireproof compartment. On the ground it supplies electricity and bleed air, so the aircraft does not need ground equipment. In flight it is a reserve: its generator works up to 41,000 ft, its bleed air up to 25,000 ft, and it can be started up to 37,000 ft. The exhaust leaves through the tail cone. On the ground a fire is extinguished automatically.',
  facts: [['Generator', '40 kVA, up to 41,000 ft'], ['Bleed air', 'up to 25,000 ft'], ['Starting', 'up to 37,000 ft, from the APU battery'], ['Fuel', 'from the left collector tank'], ['Fire protection', 'own compartment, own bottle']],
  parts: ['Gas turbine', 'Gearbox', 'Generator', 'Air intake with door', 'Exhaust pipe', 'Firewall']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const XF = 31.0, sF = sec(XF);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(XF, t, -0.03); return [XF, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Firewall');
  c.add(merge([cyl(0.17, 0.20, 0.72, 'x', 32.05, 0.27, 0, 24), rbox(0.28, 0.24, 0.30, 0.04, 31.55, 0.22, 0), cyl(0.085, 0.085, 0.22, 'x', 31.32, 0.20, -0.12, 14), cyl(0.06, 0.06, 0.16, 'x', 31.34, 0.24, 0.12, 12)]), mA, null, 'Gas turbine, gearbox, generator');
  const end = sec(FLEN);
  c.add(merge([tube([V(32.4, 0.27, 0), V(32.9, 0.30, 0), V(FLEN - 0.01, end.yc, 0)], 0.10, { rs: 14 }), tube([V(31.62, 0.30, -0.08), V(31.5, 0.42, -0.26), V(31.45, 0.50, -0.36)], 0.08, { rs: 12 })]), mE, null, 'Exhaust pipe and air intake');
  /* Einlaufklappe rechts oben am Heckkonus, Scharnier vorn */
  const t0 = PI - 0.75, t1 = PI - 0.25, p = pivot(c.g, fv3(31.25, t0, 0.006), fv3(31.25, t1, 0.006), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(31.25, 31.65, 0.08), range(t0, t1, 5), (x, t) => fpt(x, t, 0.007)), c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'APU inlet door');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [23.6, -0.9, 0.5],
  text: 'A potable water tank under the cabin floor supplies the galley and the wash basin; a line brings the water forward. The lavatory at the rear has a waste tank that is emptied on the ground through a service panel on the outside. Heaters protect lines and drains, because outside air at cruise altitude is far below freezing.',
  facts: [['Potable water', 'tank under the floor'], ['Lavatory', 'waste tank, emptied on the ground'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Potable water tank', 'Waste tank', 'Lines', 'Service connections']
});
(function () {
  c.add(merge([cyl(0.15, 0.15, 0.7, 'x', 23.2, -1.02, 0.12, 18), rbox(0.55, 0.30, 0.5, 0.05, 24.2, -1.00, 0.18), box(0.18, 0.02, 0.18, 24.2, FB(24.2) + 0.03, 0.1)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Potable water tank and waste tank');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(22.85, -1.0, 0.12), V(21.8, -0.84, 0.52), V(18.4, -0.76, 0.60), V(6.9, -0.76, 0.60), V(5.6, -0.74, -0.40), V(5.4, -0.45, -0.75)], 0.014), tube([V(23.55, -1.0, 0.12), V(24.0, -0.76, 0.6), V(24.1, -0.2, 0.85)], 0.014)]), mL, null, 'Water lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [7.6, 0.9, -0.8],
  text: 'If cabin pressure is lost, the pilots put on quick-donning masks that are fed from a high-pressure cylinder. For the passengers, chemical generators sit in the service units above the seats. The masks drop when the cabin altitude climbs above about 14,000 ft; pulling a mask starts its generator. Its oxygen lasts long enough for an emergency descent to a level where everybody can breathe normally.',
  facts: [['Cockpit', 'high-pressure cylinder, quick-donning masks'], ['Cabin', 'chemical generators in the service units'], ['Deployment', 'automatic above approx. 14,000 ft cabin altitude']],
  parts: ['Crew bottle', 'Line to the masks', 'Chemical generators']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.09, 0.09, 0.48, 'x', 7.0, -1.02, -0.40, 16), sph(0.09, 7.24, -1.02, -0.40), sph(0.09, 6.76, -1.02, -0.40)]), mB, null, 'Crew oxygen bottle');
  c.add(tube([V(6.7, -1.02, -0.40), V(6.4, -0.78, -0.68), V(4.2, -0.78, -0.70), V(3.0, -0.72, -0.78), V(2.6, -0.25, -0.98)], 0.012), flowMat(c, 0x9be86f, 'oxy'), null, 'Line to the masks');
  ROWS.forEach(x => SIDES.forEach(s => G.push(box(0.16, 0.05, 0.22, x, 0.66, 0.80 * s))));
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemical oxygen generators in the service units');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [28.0, 0.1, 0.5],
  text: 'Detection loops surround each engine and the APU. When one overheats, a warning light, a red message and the fire bell alert the crew. Pushing the ENG FIRE switch closes the fuel, hydraulic and bleed air valves, switches the generator off and arms the bottles. Two bottles can both be used for either engine. The APU has its own bottle, and the baggage compartments have smoke detectors and an extinguishing system.',
  facts: [['Engines', '2 bottles, each for either engine'], ['APU', '1 bottle, automatic on the ground'], ['Baggage', 'smoke detectors, extinguishing system'], ['Controls', 'ENG FIRE and BOTTLE switches']],
  parts: ['Engine fire bottles', 'APU fire bottle', 'Baggage compartment bottles', 'Extinguishing lines', 'Fire detection loops']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { B.push(sph(0.10, 27.75, 0.15, 0.20 * side)); L.push(tube([V(27.75, 0.15, 0.20 * side)].concat(viaPylon(side, 0.5).reverse(), [engP(2.0, 0.15, -0.46, side), engP(1.55, 0.40, 0, side)]), 0.012)); });
  B.push(sph(0.09, 30.6, 0.30, 0.22), sph(0.09, 22.2, -1.02, 0.35), sph(0.07, 22.2, -1.05, -0.35));
  L.push(tube([V(30.6, 0.30, 0.22), V(31.2, 0.42, 0.18), V(31.8, 0.50, 0.12)], 0.012), tube([V(22.2, -1.02, 0.35), V(24.0, -0.80, 0.75), V(25.0, -0.76, 0.8), V(25.4, 1.05, 0.40)], 0.012), tube([V(22.2, -1.05, -0.35), V(21.0, -0.86, -0.55), V(18.4, -0.77, -0.55), V(15.0, -0.80, -0.35), V(9.0, -0.80, -0.35)], 0.012));
  SIDES.forEach(side => { const g = new T.TorusGeometry(0.50, 0.007, 6, 48); g.rotateY(PI / 2); g.translate(XE + 1.75, YE, ZE * side); L.push(g); });
  c.add(merge(B), mR, null, 'Fire extinguisher bottles');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines and detection loops');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [8.6, 1.75, 0.1],
  text: 'The weather radar sweeps inside the radome. Pitot-static probes on both sides of the nose measure total and static pressure for two air data computers and the standby instrument. Two angle-of-attack vanes feed the stall protection computer: it switches on continuous ignition, then the stick shaker and finally the stick pusher. The antennas on top and below serve radio, transponder, TCAS, distance measuring, GPS and the radio altimeter.',
  facts: [['Air data', 'pitot-static probes, 2 air data computers'], ['Stall protection', '2 vanes: ignition, shaker, pusher'], ['Navigation', 'VOR/ILS, DME, ADF, GPS, attitude and heading systems'], ['Warnings', 'TCAS, terrain warning (EGPWS)']],
  parts: ['Weather radar', 'Pitot-static probes', 'Angle-of-attack vanes', 'Temperature probe', 'VHF', 'ATC and TCAS', 'DME', 'GPS', 'Radio altimeter']
});
const PROBES = [[1.98, -0.16, 1], [1.98, -0.16, -1], [2.18, -0.30, 1], [2.18, -0.30, -1]], VANES = [[2.62, -0.36, 1], [2.62, -0.36, -1]];
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.72, -0.60, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.72, 0.60, 0); RADAR.add(ri);
  c.add(merge([cyl(0.25, 0.25, 0.03, 'x', 0.55, -0.60, 0, 32), box(0.16, 0.06, 0.06, 0.64, -0.60, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.12, 0.26, 0.26, 0.80, -0.58, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.95, h); s.lineTo(len * 0.55, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A2 = [];
  [[5.2, top, 0.05, 0.24], [7.4, top, 0.24, 0.36], [9.4, top, 0.06, 0.2], [20.6, top, 0.24, 0.36], [6.3, bot, 0.07, 0.2], [8.2, bot, 0.24, 0.36], [7.2, bot, 0.09, 0.16], [22.9, bot, 0.09, 0.18]].forEach(a => A2.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A2), mW, null, 'Antennas (VHF, ATC, TCAS, DME, marker)');
  c.add(merge([sph(0.16, 11.2, FT(11.2), 0, 1.5, 0.2, 0.9), sph(0.10, 6.4, FT(6.4), 0, 1.2, 0.2, 1), box(0.2, 0.02, 0.16, 24.6, FB(24.6) - 0.005, 0.3), box(0.2, 0.02, 0.16, 24.6, FB(24.6) - 0.005, -0.3)]), mW, null, 'GPS and ADF antennas, radio altimeter antennas');
  const P = [];
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), e = b.clone().addScaledVector(fnorm(q[0], t), 0.10);
    P.push(rod(b, e, 0.014, 6), cyl(0.010, 0.010, 0.22, 'x', e.x - 0.10, e.y, e.z, 8));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.002), n = fnorm(q[0], t); P.push(rod(b, b.clone().addScaledVector(n, 0.012), 0.045, 18), rod(b, b.clone().addScaledVector(n, 0.06), 0.008, 6), box(0.10, 0.03, 0.012, b.x + 0.05, b.y + n.y * 0.06, b.z + n.z * 0.06)); });
  { const t = tOf(2.4, -0.55, -1), b = fv3(2.4, t, 0), n = fnorm(2.4, t); P.push(rod(b, b.clone().addScaledVector(n, 0.09), 0.018, 8)); }
  c.add(merge(P), mP, null, 'Pitot-static probes, angle-of-attack vanes, temperature probe');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [22.6, 0.4, 12.4],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights at the wingtips and tail and red beacons on top and bottom make the aircraft visible. Landing lights sit in the wing roots and on the nose gear, together with the taxi lights. Logo lights shine on the fin, inspection lights on the wing leading edge and the engine inlets.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'white, wingtips and tail'], ['Beacon', 'red, top and bottom'], ['Landing lights', 'wing roots and nose gear']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights', 'Logo lights', 'Wing inspection lights']
});
const LIGHTS = [];
(function () {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.7)'); gr.addColorStop(0.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const glowTex = new T.CanvasTexture(cvs);
  const add = (p, col, kind, size, nm) => {
    const m = c.m(col, { glow: col, gi: 0.15, metal: 0.1, rough: 0.2 }); m.userData.noHi = true;
    /* kleine Linsen statt Kugeln: Landescheinwerfer 11 cm, Warnblinker als flache Kuppel, Positions- und Blitzlichter 4 cm */
    const r = kind === 'land' ? 0.055 : kind === 'beacon' ? 0.038 : 0.02;
    c.add(kind === 'beacon' ? sph(r, p.x, p.y, p.z, 1.7, 0.9, 1, 14, 10) : sph(r, p.x, p.y, p.z, 1.5, 1, 1, 12, 8), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(p); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.04, 0.04, 0), side); tip.x -= 0.04;
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 2.2, side > 0 ? 'Red navigation light' : 'Green navigation light');
    add(tip.clone().add(V(0.3, 0.03, 0)), 0xffffff, 'strobe', 6, 'Strobe');
    add(sideV(fv(W, 1.75, 0.01, 0), side), 0xfff3d6, 'land', 4.5, 'Landing lights');
    add(sideV(fv(HT, 1.2, 0.35, -1.0), side), 0xfff3d6, 'logo', 2.0, 'Logo lights');
    add(V(13.4, 0.05, side * (halfW(13.4, 0.05) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Wing inspection light');
  });
  add(V(FLEN + 0.012, sec(FLEN).yc + 0.185, 0), 0xffffff, 'nav', 1.8, 'White tail light');
  add(V(FLEN + 0.012, sec(FLEN).yc - 0.185, 0), 0xffffff, 'strobe', 4.5, 'Tail strobe');
  add(V(14.2, FT(14.2) + 0.012, 0), 0xff2a1a, 'beacon', 3.0, 'Upper beacon');
  add(V(17.6, -1.79, 0), 0xff2a1a, 'beacon', 3.0, 'Lower beacon');
})();
