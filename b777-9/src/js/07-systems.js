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
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -1.4, 15],
  text: 'The 777-9 holds about 197,000 litres of fuel in three tanks: one main tank in each wing and the centre tank in the centre wing box, which extends into the wing roots. Outboard are the surge tanks. Each main tank has two boost pumps, the centre tank two stronger override pumps that feed first. Via crossfeed valves any tank can supply any engine. A fuel jettison system dumps fuel at the wingtips in an emergency to get down to landing mass.',
  facts: [['Usable fuel', '197 356 L (157 t)'], ['Tanks', '2 main tanks, centre tank, 2 surge tanks'], ['Pumps', '2 per main tank, 2 override pumps in the centre tank'], ['Fuel jettison', 'Nozzles near the wing tips'], ['Refuelling', 'Pressure refuelling under the left wing']],
  parts: ['Main tanks', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Crossfeed valves', 'Fuel jettison nozzles', 'APU line', 'Refuelling station']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 7.5, 'Centre tank'], [7.55, 27.4, 'Main tank'], [27.45, 30.6, 'Vent tank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(8.4, 0.2, -0.7, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.7, side), onW(ZE, 0.15, -0.6, side), engP(6.5, 2.0, 0, side), engP(5.0, 1.6, 0.0, side), engP(4.2, 1.15, 0.3, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(9.5, 0.62, -0.7, side), onW(30.4, 0.62, -0.7, side), onW(31.2, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(31.2, 0.95, -1, side).x, onW(31.2, 0.95, -1, side).y, onW(31.2, 0.95, -1, side).z, 10));
  });
  L.push(tube([onW(8.4, 0.2, -0.7, 1), V(33.5, -2.6, 1.2), V(33.5, -2.6, -1.2), onW(8.4, 0.2, -0.7, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(33.5, -2.6, 1.2), V(36, -2.7, 1.5), V(46, -2.5, 1.5), V(60, -1.6, 1.2), V(67, -0.3, 0.8), V(69.9, 0.75, 0.3)], RT * 0.7));   // APU-Leitung
  const rc = onW(16.0, 0.3, -1, 1);
  L.push(tube([rc, onW(14.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(16, 0.35, -0.6, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 33.5, -2.6, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: LINKS, MITTE, RECHTS ====================== */
const HYD = [
  { id: 'hyd_l', name: 'Left hydraulics', short: 'Hyd L', col: 0x3fbf5f, k: 0,
    text: 'The left system has an engine-driven pump (EDP) on the left GE9X and an electric AC motor pump (ACMP) as demand pump. It supplies flight control actuators and the left thrust reverser.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP left, ACMP'], ['Users', 'Flight controls, left thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_c', name: 'Centre hydraulics', short: 'Hyd C', col: 0x4d7dff, k: 1,
    text: 'The centre system is the largest: two electric pumps (ACMP) and two air-driven pumps (ADP) running on bleed air, plus the ram air turbine (RAT) in the right wing-to-body fairing as emergency supply. It operates the landing gear, nose wheel steering, slats and flaps, the alternate brakes and flight control actuators.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', '2 ACMPs, 2 ADPs (bleed air), RAT'], ['Users', 'Landing gear, steering, slats, flaps, alternate brakes, control surfaces']], parts: ['Electric pumps', 'Air-driven pumps', 'Ram air turbine (RAT)', 'Reservoir', 'Lines'] },
  { id: 'hyd_r', name: 'Right hydraulics', short: 'Hyd R', col: 0xffd23f, k: 2,
    text: 'The right system has an engine-driven pump on the right GE9X and an electric demand pump. It supplies the normal brakes, flight control actuators and the right thrust reverser. Every control surface hangs on at least two of the three systems.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP right, ACMP'], ['Users', 'Normal brakes, flight controls, right thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [44, -1.0, 12] : h.k === 1 ? [42, -2.9, 1.6] : [44, -1.0, -12], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12;
  const wingRun = side => [onW(SB + 0.3, f, -0.3, side), onW(12, f, -0.3, side), onW(20, f + 0.01, -0.3, side), onW(29, f + 0.02, -0.3, side)];
  const trunk = [V(37.5, -2.4 + dy, 0.4 * (1 - h.k)), V(46, -2.55 + dy, 0.4 * (1 - h.k)), V(58, -1.8 + dy, 0.3 * (1 - h.k)), V(66, 0.2 + dy, 0.2 * (1 - h.k)), V(69.0, 0.9 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(69.0, 0.9 + dy, 0), V(69.6, 2.5, 0.1 * (h.k - 1)), fv(VT, 3 + h.k * 2.5, fRud(3 + h.k * 2.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(69.0, 0.9 + dy, 0), sideV(fv(HT, 2.5 + h.k * 2.5, 0.68, 0), s)], RT * 0.8)));
  if (h.k !== 1) {
    const side = h.k === 0 ? 1 : -1;
    L.push(tube([engP(3.2, -1.25, 0.2, side), engP(5.5, 1.7, 0.15, side), engP(8.0, 1.95, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(1)), RT));
    L.push(tube([onW(ZE, f, -0.3, side), onW(6.5, f, -0.3, side), V(37.5, -2.4 + dy, 0.4 * (1 - h.k))], RT));
    SIDES.forEach(s => s !== side && L.push(tube(wingRun(s), RT * 0.8)));
    P.push(cyl(0.18, 0.18, 0.45, 'x', XE + 3.2, YE - 1.25, (ZE + 0.2) * side, 14));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 36.5, -2.4, side * 1.4, 16));
  } else {
    SIDES.forEach(s => L.push(tube(wingRun(s).slice(0, 2).reverse().concat([V(37.5, -2.4 + dy, 0)]), RT)));
    SIDES.forEach(s => L.push(tube([V(37.5, -2.4 + dy, 0), V(MG.x, -2.1, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([V(37.5, -2.4 + dy, 0), V(30, -2.8, 0), V(15, -2.9, 0.3), V(6.5, -2.4, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
    SIDES.forEach(s => L.push(tube([V(33, -2.6, 0), onW(4, 0.08, -0.4, s), onW(28, 0.08, -0.4, s)], RT * 0.7)));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 36.5, -2.6, 0, 16), cyl(0.2, 0.2, 0.5, 'x', 33.8, -2.7, 1.0, 12), cyl(0.2, 0.2, 0.5, 'x', 33.8, -2.7, -1.0, 12));
    /* Stauluftturbine im rechten Flügel-Rumpf-Übergang: liegt eingefahren nach vorn in der Verkleidung, klappt nach unten aus */
    const A0 = V(42.6, -2.75, -2.2), p = pivot(c.g, V(42.6, -2.75, -2.6), V(42.6, -2.75, -1.8), 1);
    const g = merge([rod(A0, V(42.6, -4.2, -2.2), 0.08, 10), cyl(0.18, 0.18, 0.4, 'x', 42.5, -4.3, -2.2, 14), sph(0.16, 42.25, -4.3, -2.2, 1.2, 1, 1)]);
    c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Ram air turbine (RAT)');
    const bl = new T.Group(); bl.position.set(42.25, -4.3, -2.2); p.inner.add(bl);
    c.add(merge([box(0.04, 1.2, 0.16, 0, 0, 0), box(0.04, 0.16, 1.2, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT propeller');
    RAT.g = p; RAT.blades = bl;
  }
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [9, -1.6, 1.6],
  text: 'Each GE9X drives a main generator (IDG) with 115 V AC, plus the APU generator. An electrical load management system (ELMS from GE) distributes the power and sheds non-essential loads when power is short; according to GE it handles about 30% more power than on the 777. Two backup generators on the engines (twice as strong as on the 777) and the ram air turbine safeguard the flight controls. The equipment is in the electronics bay at the front under the cockpit.',
  facts: [['Main generators', '2 IDGs, plus APU generator'], ['Backup', '2 backup generators, RAT, batteries'], ['Distribution', 'ELMS (GE), 115 V AC, 28 V DC'], ['External power', '2 receptacles under the nose'], ['Electronics bay', 'below the cockpit']],
  parts: ['Generators', 'Backup generators', 'APU generator', 'Electronics bay', 'Main lines', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.3, 0.3, 0.6, 'x', XE + 3.6, YE - 1.3, (ZE - 0.35) * side, 16), cyl(0.2, 0.2, 0.4, 'x', XE + 4.3, YE - 1.25, (ZE - 0.45) * side, 14));
    L.push(tube([engP(3.6, -1.3, -0.35, side), engP(5.8, 1.6, -0.1, side), engP(8.5, 2.0, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(28, -1.4, 1.0 * side), V(15, -1.0, 1.6 * side), V(9.5, -1.2, 1.2 * side)], RT * 0.8));
  });
  L.push(tube([V(70.3, 0.85, 0.3), V(66, 0.0, 1.2), V(50, -0.5, 2.2), V(30, -0.4, 2.4), V(12, -0.6, 2.0), V(9.5, -1.2, 1.2)], RT * 0.8));
  L.push(tube([V(9.5, -1.2, 0), V(9, -0.7, 0.5), V(4.2, -0.7, 0.8), V(2.2, -0.2, 0.7)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.3, 0.5, 8.2 + (i % 3) * 0.65, -1.4, i < 3 ? 0.65 : -0.65));
  P.push(box(0.5, 0.3, 0.4, 7.6, -1.95, 0), cyl(0.18, 0.18, 0.35, 'x', 70.1, 0.9, 0.45, 14));
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bay');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air and anti-ice', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -0.6, 8.8],
  text: 'Unlike the 787, the 777X still uses bleed air: hot compressed air is taken from the high-pressure compressor of the GE9X, cooled in the precooler on the pylon and led through ducts in the wing leading edge to the centre of the fuselage. There it feeds the air conditioning packs, the air-driven hydraulic pumps and tank pressurisation. A branch heats the slats (wing anti-ice); the inlet lips are heated separately. On the ground the APU supplies the bleed air.',
  facts: [['Source', 'GE9X HP compressor, APU on the ground'], ['Precooler', 'in the pylon'], ['Users', 'Packs, ADPs, wing and engine anti-ice'], ['Unlike the 787', 'the 787 is bleedless']],
  parts: ['Bleed valves', 'Precooler', 'Lines in the leading edge', 'Crossfeed', 'Slat anti-ice duct']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([engP(4.8, 0.9, 0, side), engP(6.8, 1.8, 0, side), engP(8.2, 2.05, 0, side), onW(ZE, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(31.5, -2.2, 1.2 * side)], RT * 1.2));
    P.push(box(0.8, 0.45, 0.5, XE + 7.2, YE + 2.05, ZE * side));
    A.push(tube([onW(11.4, 0.06, 0.2, side), onW(31.5, 0.06, 0.2, side)], RT * 0.8));
  });
  L.push(tube([V(31.5, -2.2, 1.2), V(31.5, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(31.5, -2.2, 0), V(40, -2.5, 0.6), V(55, -2.2, 0.6), V(64, -0.6, 0.5), V(69.8, 0.7, 0.4)], RT));
  c.add(merge(L), mL, null, 'Bleed ducts'); c.add(merge(A), mW, null, 'Slat anti-ice'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Precooler');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [31.5, -2.9, -2.4],
  text: 'Two air conditioning packs under the belly fairing cool the bleed air in air cycle machines with turbine and heat exchangers. In the mix manifold it is mixed with filtered cabin air and distributed via risers into the ceiling ducts. The 777X keeps the cabin altitude at 6,000 ft and humidifies the air more than the 777. Outflow valves at the rear control the pressure.',
  facts: [['Packs', '2 under the centre wing'], ['Cabin pressure altitude', '6 000 ft (777: 8 000 ft)'], ['Air mixing', 'about 50 % fresh air, HEPA filters'], ['Zones', 'several temperature zones']],
  parts: ['Air conditioning packs', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(3.0, 0.9, 1.3, 0.15, 31.6, -2.85, 1.6 * side));
    L.push(tube([V(31.6, -2.4, 1.6 * side), V(30.2, -1.5, 0.6 * side), V(29.6, -1.1, 0)], RT * 1.2));
    L.push(tube([V(29.6, -1.1, 0), V(29.4, -0.7, 2.7 * side), V(29.4, 2.0, 2.2 * side), V(29.4, 2.45, 1.2 * side), V(9, 2.45, 1.2 * side)], RT * 1.1));
    L.push(tube([V(29.4, 2.45, 1.2 * side), V(63.5, 2.45, 1.2 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.8, 1.2, 29.6, -1.2, 0));
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [70.6, 1.3, 1.1],
  text: 'A small gas turbine (auxiliary power unit) sits in the tail cone. On the ground it supplies electricity and bleed air for air conditioning and engine starting; in flight it serves as a backup, also for ETOPS long-haul flights over water. Before starting, the inlet door opens; the exhaust leaves the aircraft through the opening on the left at the tail edge. A firewall separates it from the fuselage.',
  facts: [['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', 'Electricity and bleed air on the ground'], ['Exhaust', 'Exhaust on the left of the tail cone'], ['ETOPS', 'Can be started in flight']],
  parts: ['Gas turbine', 'Generator', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  c.add(merge([cyl(0.42, 0.42, 1.4, 'x', 70.7, 0.95, 0, 20), cyl(0.26, 0.42, 0.5, 'x', 71.65, 0.95, 0, 18), tube([V(71.85, 0.95, 0), V(72.6, 1.0, 0.05), V(73.3, 1.08, 0.2), V(73.75, 1.12, 0.36)], 0.17, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  c.add(box(0.05, 1.8, 2.0, 69.6, 1.0, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Firewall');
  const xa = 69.9, xb = 71.0, tA = 0.62, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [50.6, 2.6, 36],
  text: 'Navigation lights (red left, green right, white aft) sit at the wingtips ahead of the winglets. In addition white strobes flash, and red beacons on the top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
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
    /* Positionslicht vorn an der Winglet-Wurzel, Strobe an ihrer Hinterkante */
    lamp(sideV(fv(WGL, 0.30, 0, 0), side).add(V(-0.05, 0, 0)), side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(WGL, 0.30, 1, 0), side).add(V(0.05, 0, 0)), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, 1.25, 0), 0xffffff, 'strobe'); lamp(V(40, 3.14, 0), 0xff2020, 'beacon'); lamp(V(36, -3.43, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.4, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [3.0, -0.5, 2.3],
  text: 'At the nose, pitot probes measure total pressure, static ports the ambient pressure, and angle-of-attack sensors and temperature probes the state of the air. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays and the fly-by-wire.',
  facts: [['Pitot probes', '3, heated'], ['Angle-of-attack sensors', '2'], ['Temperature probes', 'TAT-Sonde'], ['Computers', 'Air data and inertial reference system']],
  parts: ['Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[2.85, -0.30, 1], [2.85, -0.72, 1], [2.85, -0.30, -1], [2.85, -0.72, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(3.85, -0.85, side), a = fv3(3.85, t, 0), b = fv3(3.85, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Pitot probes and angle-of-attack sensors');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Frames about 0.6 m apart give the fuselage its shape, and longitudinal stringers stiffen the skin. The cabin floor rests on floor beams, with the cargo floor below. At the front the pressure bulkhead behind the radome, and at the rear a domed pressure bulkhead ahead of the tail cone, close off the pressurised area.',
  facts: [['Frame spacing', 'approx. 0.6 m'], ['Pressure bulkheads', 'flat at the front, domed at the rear'], ['Differential pressure', 'approx. 0.6 bar']], parts: ['Frames', 'Stringers', 'Floor beams', 'Pressure bulkheads']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 73; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 66, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [2.36 * Math.sin(u * PI / 2) + 0.01, 64.2 + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, (sec(64.2).hh - 0.07) / 2.37, (sec(64.2).w - 0.07) / 2.37).translate(0, sec(64.2).yc, 0));   // Druckschott an den Querschnitt angepasst (ragte unten 7 cm heraus)
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
