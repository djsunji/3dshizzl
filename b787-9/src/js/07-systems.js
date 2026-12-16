/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (x, y, z, side) => V(XE + x, YE + y, ZE * side + z * side);
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [29, -1.0, 12],
  text: 'The 787-9 holds about 126,400 litres of fuel in three tanks: one main tank in each wing and the centre tank in the centre wing box. Outboard are the surge tanks. Each main tank has two boost pumps, the centre tank two stronger override pumps that feed first. Via crossfeed valves any tank can supply any engine. A nitrogen inerting system fills the empty spaces in the tanks with oxygen-depleted air and so lowers the fire risk. A fuel jettison system dumps fuel in an emergency to get down to landing mass.',
  facts: [['Usable fuel', '126,429 L (101.5 t, Boeing)'], ['Tanks', '2 main tanks, centre tank, 2 surge tanks'], ['Pumps', '2 per main tank, 2 override pumps in the centre tank'], ['Inerting', 'nitrogen-enriched air in the tanks'], ['Refuelling', 'Pressure refuelling under the left wing']],
  parts: ['Main tanks', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Crossfeed valves', 'Fuel jettison nozzles', 'APU line', 'Refuelling station']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 6.0, 'Centre tank'], [6.05, 22.5, 'Main tank'], [22.55, 24.6, 'Vent tank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(6.8, 0.2, -0.6, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.6, side), onW(ZE, 0.15, -0.5, side), engP(6.2, 1.8, 0, side), engP(4.6, 1.4, 0.0, side), engP(3.6, 1.0, 0.25, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(8.0, 0.62, -0.6, side), onW(23.8, 0.62, -0.6, side), onW(24.5, 0.85, -0.8, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(24.5, 0.95, -0.9, side).x, onW(24.5, 0.95, -0.9, side).y, onW(24.5, 0.95, -0.9, side).z, 10));
  });
  L.push(tube([onW(6.8, 0.2, -0.6, 1), V(27.5, -2.2, 1.2), V(27.5, -2.2, -1.2), onW(6.8, 0.2, -0.6, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(27.5, -2.2, 1.2), V(30, -2.3, 1.5), V(40, -2.2, 1.4), V(50, -1.5, 1.0), V(55, -0.6, 0.6), V(58.4, 0.55, 0.25)], RT * 0.7));   // APU-Leitung
  const rc = onW(13.5, 0.3, -1, 1);
  L.push(tube([rc, onW(11.5, 0.35, -0.5, 1), onW(3.6, 0.35, -0.5, 1), onW(3.6, 0.35, -0.5, -1), onW(13.5, 0.35, -0.5, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 27.5, -2.2, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: LINKS, MITTE, RECHTS ====================== */
const HYD = [
  { id: 'hyd_l', name: 'Left hydraulics', short: 'Hyd L', col: 0x3fbf5f, k: 0,
    text: 'The 787 works at 5,000 psi instead of the usual 3,000 psi: lines, actuators and fluid quantity become smaller and lighter. The left system has an engine-driven pump (EDP) on the left engine and an electric demand pump (EMP). It supplies flight control actuators and the left thrust reverser.',
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', 'EDP left, EMP'], ['Users', 'Flight controls, left thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_c', name: 'Centre hydraulics', short: 'Hyd C', col: 0x4d7dff, k: 1,
    text: 'The centre system has two electric pumps (EMPs) and, as emergency supply, the ram air turbine (RAT) in the right wing-to-body fairing, which also generates electricity. There are no air-driven pumps as on the 777, because there is no bleed air. It operates the landing gear, nose wheel steering, slat and flap drive and flight control actuators. On the 787 braking is electric, not hydraulic.',
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', '2 EMP, RAT'], ['Users', 'Landing gear, steering, slats, flaps, control surfaces'], ['Brakes', 'electric, not on the hydraulic system']], parts: ['Electric pumps', 'Ram air turbine (RAT)', 'Reservoir', 'Lines'] },
  { id: 'hyd_r', name: 'Right hydraulics', short: 'Hyd R', col: 0xffd23f, k: 2,
    text: 'The right system has an engine-driven pump on the right engine and an electric demand pump. It supplies flight control actuators and the right thrust reverser. Every control surface hangs on at least two systems; some spoilers and the stabiliser trim work electrically and so remain available even after a hydraulic failure.',
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', 'EDP right, EMP'], ['Users', 'Flight controls, right thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [36, -0.6, 10] : h.k === 1 ? [33, -2.5, 1.6] : [36, -0.6, -10], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12;
  const wingRun = side => [onW(SB + 0.3, f, -0.3, side), onW(10, f, -0.3, side), onW(17, f + 0.01, -0.3, side), onW(25, f + 0.02, -0.3, side)];
  const trunk = [V(31.0, -2.1 + dy, 0.4 * (1 - h.k)), V(38, -2.25 + dy, 0.4 * (1 - h.k)), V(48, -1.6 + dy, 0.3 * (1 - h.k)), V(54.5, 0.2 + dy, 0.2 * (1 - h.k)), V(56.6, 0.9 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(56.6, 0.9 + dy, 0), V(57.2, 2.2, 0.1 * (h.k - 1)), fv(VT, 2.5 + h.k * 2.2, fRud(2.5 + h.k * 2.2) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(56.6, 0.9 + dy, 0), sideV(fv(HT, 2.2 + h.k * 2.0, 0.68, 0), s)], RT * 0.8)));
  if (h.k !== 1) {
    const side = h.k === 0 ? 1 : -1;
    L.push(tube([engP(2.6, -1.05, 0.2, side), engP(4.8, 1.5, 0.15, side), engP(7.6, 1.85, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(2)), RT));
    L.push(tube([onW(ZE, f, -0.3, side), onW(5.5, f, -0.3, side), V(31.0, -2.1 + dy, 0.4 * (1 - h.k))], RT));
    SIDES.forEach(s => s !== side && L.push(tube(wingRun(s), RT * 0.8)));
    P.push(cyl(0.16, 0.16, 0.4, 'x', XE + 2.6, YE - 1.05, (ZE + 0.2) * side, 14));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 30.0, -2.1, side * 1.4, 16));
  } else {
    SIDES.forEach(s => L.push(tube(wingRun(s).slice(0, 2).reverse().concat([V(31.0, -2.1 + dy, 0)]), RT)));
    SIDES.forEach(s => L.push(tube([V(31.0, -2.1 + dy, 0), V(MG.x, -1.9, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([V(31.0, -2.1 + dy, 0), V(25, -2.5, 0), V(12, -2.6, 0.3), V(6.2, -2.2, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
    SIDES.forEach(s => L.push(tube([V(28, -2.3, 0), onW(4, 0.08, -0.4, s), onW(24, 0.08, -0.4, s)], RT * 0.7)));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 30.0, -2.3, 0, 16), cyl(0.2, 0.2, 0.5, 'x', 28.6, -2.4, 1.0, 12), cyl(0.2, 0.2, 0.5, 'x', 28.6, -2.4, -1.0, 12));
    /* Stauluftturbine im rechten Flügel-Rumpf-Übergang: liegt eingefahren nach vorn in der Verkleidung, klappt nach unten aus */
    const A0 = V(35.4, -2.55, -2.2), p = pivot(c.g, V(35.4, -2.55, -2.6), V(35.4, -2.55, -1.8), 1);
    const g = merge([rod(A0, V(35.4, -3.9, -2.2), 0.07, 10), cyl(0.16, 0.16, 0.36, 'x', 35.3, -4.0, -2.2, 14), sph(0.14, 35.07, -4.0, -2.2, 1.2, 1, 1)]);
    c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Ram air turbine (RAT)');
    const bl = new T.Group(); bl.position.set(35.07, -4.0, -2.2); p.inner.add(bl);
    c.add(merge([box(0.04, 1.05, 0.15, 0, 0, 0), box(0.04, 0.15, 1.05, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT propeller');
    RAT.g = p; RAT.blades = bl;
  }
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [8, -1.4, 1.6],
  text: 'The 787 is the "most electric" airliner: cabin air, wing anti-ice, brakes, engine starting and some actuators run on electricity instead of bleed air or hydraulics. Each engine drives two variable frequency starter-generators (VFSG, 250 kVA each, 235 V AC), and the APU two more (225 kVA each). Together about 1.45 MVA, roughly five times as much as on a 767. Large consumers run on ±270 V DC. Distribution is housed in a forward and an aft electronics bay; lithium-ion batteries and the ram air turbine secure the emergency supply.',
  facts: [['Main generators', '4 VFSGs of 250 kVA each (2 per engine)'], ['APU', '2 starter-generators of 225 kVA each'], ['Voltages', '235 V AC, 115 V AC, ±270 V DC, 28 V DC'], ['Emergency power', 'RAT generator, batteries'], ['Electronics bays', 'forward under the cockpit and aft in the cargo hold']],
  parts: ['Starter-generators', 'APU generators', 'Forward electronics bay', 'Aft electronics bay', 'Main lines', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.26, 0.26, 0.5, 'x', XE + 2.9, YE - 1.12, (ZE - 0.32) * side, 16), cyl(0.26, 0.26, 0.5, 'x', XE + 3.5, YE - 1.1, (ZE - 0.38) * side, 16));
    L.push(tube([engP(3.2, -1.1, -0.35, side), engP(5.2, 1.4, -0.1, side), engP(8.0, 1.85, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(33.5, -1.4, 0.9 * side)], RT * 0.8));
  });
  L.push(tube([V(33.5, -1.4, 0.9), V(25, -1.2, 1.6), V(12, -1.0, 1.6), V(8.5, -1.2, 1.2)], RT * 0.8), tube([V(33.5, -1.4, -0.9), V(25, -1.2, -1.6), V(12, -1.0, -1.6), V(8.5, -1.2, -1.2)], RT * 0.8));
  L.push(tube([V(58.6, 0.85, 0.3), V(55, 0.0, 1.0), V(45, -0.9, 1.6), V(36, -1.2, 1.2), V(33.5, -1.4, 0.9)], RT * 0.8));
  L.push(tube([V(8.5, -1.2, 0), V(8, -0.75, 0.5), V(4.4, -0.75, 0.7), V(3.0, -0.3, 0.6)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.1, 0.5, 7.0 + (i % 3) * 0.65, -1.35, i < 3 ? 0.62 : -0.62));
  for (let i = 0; i < 4; i++) P.push(box(0.55, 0.9, 0.45, 32.9 + (i % 2) * 0.65, -1.45, i < 2 ? 0.75 : -0.75));
  P.push(box(0.5, 0.3, 0.4, 6.4, -1.85, 0), cyl(0.18, 0.18, 0.35, 'x', 58.8, 0.85, 0.42, 14), cyl(0.18, 0.18, 0.35, 'x', 58.8, 0.85, -0.42, 14));
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bays');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Cabin air compressors and anti-icing', short: 'Compressor', cat: 'Systems', ata: '21 / 30', color: 0xf0663c, clip: true, vis: false, anchor: [22.5, -2.4, 2.6],
  text: 'The 787 takes no air from the engines for the cabin. Two air inlets at the front of the belly fairing lead outside air to four electrically driven compressors (cabin air compressors, two per side), which bring it up to cabin pressure and feed it to the air conditioning packs. This makes the engines run more efficiently, and no air that has passed through an engine enters the cabin. The wing is also de-iced electrically: heater mats in the slats. Only the engine inlet lips are still kept warm with bleed air.',
  facts: [['Source', 'Outside air via 2 inlets, 4 electric compressors'], ['Drive', 'Electricity from the starter-generators'], ['Wing anti-ice', 'electric heater mats in the slats'], ['Engine inlet', 'the only use of bleed air'], ['Unlike the 777', 'no bleed air system, no precoolers']],
  parts: ['Air inlets', 'Cabin air compressors', 'Ducts to the packs', 'Slat heater mats', 'Inlet anti-ice']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([V(20.6, -2.75, 2.0 * side), V(22.3, -2.55, 1.9 * side), V(24.0, -2.45, 1.7 * side), V(25.4, -2.45, 1.6 * side)], RT * 1.3));
    [22.6, 23.6].forEach(x => P.push(cyl(0.32, 0.32, 0.6, 'x', x, -2.45, 1.85 * side, 18)));
    P.push(box(0.5, 0.08, 0.6, 20.6, -2.80, 2.0 * side));
    A.push(tube(stepsBy(11.4, 26.6, 1.9).map(z => onW(z, 0.02, 0.6, side)), RT * 0.8), tube([onW(3.9, 0.02, 0.6, side), onW(8.0, 0.02, 0.6, side)], RT * 0.8));
    L.push(tube([engP(3.4, 0.9, 0, side), engP(2.2, 1.45, 0, side), engP(0.5, 1.62, 0, side)], RT * 0.7));
  });
  c.add(merge(L), mL, null, 'Air ducts'); c.add(merge(A), mW, null, 'Electric slat heater mats'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Cabin air compressors and inlets');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [26, -2.6, -2.4],
  text: 'Two air conditioning packs under the belly fairing cool the compressed outside air from the electric compressors. In the mix manifold it is mixed with filtered cabin air and distributed via risers into the ceiling ducts. Because the CFRP fuselage hardly fatigues, the 787 keeps the cabin at a cabin altitude of 6,000 ft instead of 8,000 ft and humidifies the air more. A gas filter removes odours and irritants. Outflow valves control the pressure.',
  facts: [['Packs', '2 under the centre wing'], ['Air source', 'electric compressors, no bleed air'], ['Cabin pressure altitude', '6,000 ft (otherwise usually 8,000 ft)'], ['Filter', 'HEPA and gas filters'], ['Zones', 'several temperature zones']],
  parts: ['Air conditioning packs', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(2.6, 0.8, 1.2, 0.15, 26.3, -2.55, 1.6 * side));
    L.push(tube([V(25.4, -2.45, 1.6 * side), V(26.3, -2.45, 1.6 * side)], RT * 1.2));
    L.push(tube([V(26.3, -2.15, 1.6 * side), V(25.4, -1.45, 0.6 * side), V(24.8, -1.0, 0)], RT * 1.2));
    L.push(tube([V(24.8, -1.0, 0), V(24.6, -0.55, 2.5 * side), V(24.6, 1.7, 2.1 * side), V(24.6, 2.15, 1.1 * side), V(8, 2.15, 1.1 * side)], RT * 1.1));
    L.push(tube([V(24.6, 2.15, 1.1 * side), V(50.5, 2.15, 1.1 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.7, 1.1, 24.8, -1.1, 0));
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [59.3, 1.0, 0.9],
  text: 'A small gas turbine (auxiliary power unit, APS 5000) sits in the tail cone. Unlike on other airliners it supplies no bleed air, only electricity: two starter-generators of 225 kVA each supply the network on the ground, the electric compressors of the air conditioning and electric engine starting. In flight it serves as a backup, also for ETOPS long-haul flights over water. The exhaust leaves the aircraft through the round opening at the end of the tail cone.',
  facts: [['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', '2 × 225 kVA, no bleed air'], ['Exhaust', 'at the end of the tail cone'], ['ETOPS', 'Can be started in flight']],
  parts: ['Gas turbine', 'Starter-generators', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  c.add(merge([cyl(0.38, 0.38, 1.2, 'x', 58.9, 0.80, 0, 20), cyl(0.24, 0.38, 0.45, 'x', 59.72, 0.80, 0, 18), tube([V(59.9, 0.80, 0), V(60.8, 0.78, 0), V(61.6, 0.76, 0), V(62.0, 0.76, 0)], 0.17, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  { const XF = 57.6, q = sec(XF), sh = new T.Shape(), N = 24, ys = range(q.yc - q.hh + 0.06, q.yc + q.hh - 0.06, N);   // Brandschott folgt dem Heckquerschnitt
    ys.forEach((y, i) => { const z = halfW(XF, y, 0.05); if (i) sh.lineTo(z, y); else sh.moveTo(z, y); });
    ys.slice().reverse().forEach(y => sh.lineTo(-halfW(XF, y, 0.05), y));
    const g = new T.ShapeGeometry(sh); g.rotateY(-PI / 2); g.translate(XF, 0, 0);
    c.add(g, c.m(0x9a7b60, { rough: 0.6, side: T.DoubleSide }), null, 'Firewall'); }
  const xa = 58.0, xb = 58.9, tA = 0.62, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [43.2, 2.4, 30],
  text: 'On the 787 the navigation lights (red left, green right, white aft) sit right at the back of the raked wingtips; all exterior lights are LED. In addition white strobes flash, and red beacons on the top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Beacons', 'top and bottom, red'], ['Strobes', 'Wing tips and tail, white'], ['Lights', 'Wing root, nose gear']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights']
});
const LIGHTS = [];
const GLOW = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
(function () {
  const lamp = (pos, col, kind, parent) => {
    const m = c.m(col, { glow: col, gi: 0.15, rough: 0.3 }); m.userData.noHi = true;
    const me = c.add(sph(0.06, pos.x, pos.y, pos.z, 1, 1, 1, 12, 8), m, parent, kind === 'nav' ? 'Navigation light' : kind === 'strobe' ? 'Strobe' : kind === 'beacon' ? 'Beacon' : 'Lights', { cast: false });
    const sm = new T.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const sp = new T.Sprite(sm); sp.position.copy(pos); sp.scale.set(1.0, 1.0, 1); sp.visible = false; (parent || c.g).add(sp);
    LIGHTS.push({ m, sp, kind });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.12, 0.4, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.3, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN - 0.15, 1.04, 0), 0xffffff, 'strobe'); lamp(V(33, 3.02, 0), 0xff2020, 'beacon'); lamp(V(30, -3.06, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.0, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [3.3, -0.6, 2.2],
  text: 'At the nose, pitot probes measure total pressure, static ports the ambient pressure, and angle-of-attack sensors and temperature probes the state of the air. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays and the fly-by-wire.',
  facts: [['Pitot probes', '3, heated'], ['Angle-of-attack sensors', '2'], ['Temperature probes', 'TAT-Sonde'], ['Computers', 'Air data and inertial reference system']],
  parts: ['Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.3, -0.45, 1], [3.3, -0.95, 1], [3.3, -0.45, -1], [3.3, -0.95, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(4.2, -1.3, side), a = fv3(4.2, t, 0), b = fv3(4.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Pitot probes and angle-of-attack sensors');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [42, 2.2, 2.4],
  text: 'On the 787 the stringers are co-cured with the CFRP skin of the barrel sections; the frames, about 0.6 m apart, are fitted afterwards. The cabin floor rests on floor beams, with the cargo floor below. At the front the pressure bulkhead behind the radome, and at the rear a domed pressure bulkhead ahead of the tail cone, close off the pressurised area.',
  facts: [['Frame spacing', 'approx. 0.6 m'], ['Construction', 'CFRP barrel sections with integrated stringers'], ['Pressure bulkheads', 'flat at the front, domed at the rear'], ['Differential pressure', 'approx. 0.65 bar (cabin altitude 6,000 ft)']], parts: ['Frames', 'Stringers', 'Floor beams', 'Pressure bulkheads']
});
(function () {
  const F = [];
  for (let x = 2.4; x < 60; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.4, 54, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [1.75 * Math.sin(u * PI / 2) + 0.01, 53.4 + 0.7 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.14, 1).translate(0, 0.45, 0));
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
