/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (D, x, y, z) => V(D.x + x, D.y + y, D.z + z * Math.sign(D.z));   // Punkt am Triebwerk D, z positiv = nach aussen
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)
const ycAt = x => sec(x).yc;

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -2.2, 14],
  text: 'The A380 carries up to about 320,000 litres of fuel (about 254 t) in eleven tanks. It has no centre tank: each wing contains an inner tank, a mid tank, an outer tank and two feed tanks that supply the engines; on top comes the trim tank in the horizontal stabilizer. In flight the computers transfer fuel between the tanks, keep the feed tanks full, relieve the wing and move the centre of gravity aft. On the ground pressure refuelling is through couplings under both wings.',
  facts: [['Fuel', 'up to approx. 320,000 L'], ['Tanks', '11: inner, mid, outer tank and 2 feed tanks per wing, plus the trim tank'], ['Supply', 'feed tank to engine, crossfeed possible'], ['Fuel jettison', 'Nozzles at the wing trailing edges'], ['Refuelling', 'Pressure refuelling under both wings']],
  parts: ['Inner tanks', 'Feed tanks 1 to 4', 'Mid tanks', 'Outer tanks', 'Trim tank', 'Vent tanks', 'Feed pumps', 'Crossfeed line', 'Fuel jettison nozzles', 'Refuelling couplings']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[3.6, 9.6, 'Inner tanks', 1], [9.65, 17.3, 'Feed tanks 2 and 3', 1], [17.35, 23.0, 'Mid tanks', 1], [23.05, 29.3, 'Feed tanks 1 and 4', 1], [29.35, 35.8, 'Outer tanks', 1], [35.85, 38.4, 'Vent tanks', 0]].forEach(t => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.60, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2]); if (t[3]) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const gh = both(foilGeo(HT, stepsBy(1.8, 12.5, 0.9), 0.14, 0.62, { sc: 0.8, nF: 8 }));
  c.add(gh, shell, THS.inner, 'Trim tank'); c.add(gh, mFuel, THS.inner, 'Trim tank, fuel');
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z), sp = D.no === 2 || D.no === 3 ? 12.5 : 27.5, pump = onW(sp, 0.2, -0.7, side);
    L.push(tube([pump, onW((sp + s) / 2, 0.18, -0.7, side), onW(s, 0.15, -0.6, side), engP(D, 5.0, 1.55, 0), engP(D, 3.6, 1.15, 0), engP(D, 3.0, 0.8, 0.25)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(4.5, 0.58, -0.7, side), onW(30.4, 0.58, -0.7, side), onW(31.0, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    const j = onW(31.0, 0.92, -1, side); P.push(cyl(0.08, 0.04, 0.4, 'x', j.x, j.y, j.z, 10));
  });
  L.push(tube([onW(27.5, 0.24, -0.6, 1), onW(12.5, 0.24, -0.6, 1), onW(5.0, 0.24, -0.6, 1), V(28.0, -3.0, 1.2), V(28.0, -3.0, -1.2), onW(5.0, 0.24, -0.6, -1), onW(12.5, 0.24, -0.6, -1), onW(27.5, 0.24, -0.6, -1)], RT));   // Querspeiseleitung
  L.push(tube([V(28.0, -3.0, 0.6), V(40, -3.3, 0.9), V(52, -2.9, 0.9), V(60, -1.0, 0.8), V(65.5, 1.0, 0.4)], RT * 0.7));   // Umpumpleitung zum Trimmtank und zur APU
  const rc = onW(18.0, 0.3, -1, 1);
  L.push(tube([rc, onW(16.5, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(16.5, 0.35, -0.6, -1), onW(18.0, 0.3, -1, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Fuel lines');
  SIDES.forEach(e => { const r2 = onW(18.0, 0.3, -1, e); P.push(box(0.7, 0.12, 0.5, r2.x, r2.y - 0.05, r2.z)); }); P.push(cyl(0.2, 0.2, 0.3, 'z', 28.0, -3.0, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: ZWEI SYSTEME, 5000 PSI ====================== */
const HYDTXT = 'The A380 works at 5,000 psi instead of the usual 3,000 psi: lines, actuators and fluid quantity become smaller and lighter. There are only two hydraulic systems, green and yellow. The two electrical networks serve as the third and fourth power sources: electro-hydrostatic actuators (EHA, EBHA) with their own motor and their own small hydraulic system move the control surfaces if both systems fail (2H/2E architecture).';
const HYD = [
  { id: 'hyd_g', name: 'Green hydraulics', short: 'Green', col: 0x3fbf5f, ks: [0, 1], text: 'The green system is driven by the two left engines, with two pumps (EDP) per engine; on the ground two electric pumps help. Among other things it operates the landing gear, the normal brakes and flight control actuators. ' + HYDTXT,
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', '4 EDP on engines 1 and 2, 2 electric pumps'], ['Users', 'Landing gear, brakes, flight controls']], parts: ['Engine-driven pumps', 'Electric pumps', 'Reservoir', 'Lines'] },
  { id: 'hyd_y', name: 'Yellow hydraulics', short: 'Yellow', col: 0xffd23f, ks: [2, 3], text: 'The yellow system is driven by the two right engines, with two pumps (EDP) per engine; on the ground two electric pumps help, which also move the cargo doors. Among other things it operates the alternate brakes, the cargo doors and flight control actuators. ' + HYDTXT,
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', '4 EDP on engines 3 and 4, 2 electric pumps'], ['Users', 'Alternate brakes, cargo doors, flight controls']], parts: ['Engine-driven pumps', 'Electric pumps', 'Reservoir', 'Lines'] }
];
const RAT = {};                                   // die Stauluftturbine der A380 liefert nur Strom (für EHA/EBHA) und ist hier nicht gebaut
HYD.forEach((h, hk) => {
  const side = hk ? -1 : 1, D0 = ENGS[h.ks[0]];
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: [D0.x + 5, D0.y - 0.6, D0.z + 1.2 * side], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], dy = (hk - 0.5) * 0.2, zt = side * 0.3;
  const hub = V(35.0, -2.9 + dy, 1.6 * side);
  h.ks.forEach((k, ii) => {
    const D = ENGS[k], s = Math.abs(D.z), f = 0.66 + ii * 0.02;
    L.push(tube([engP(D, 2.7, -1.0, 0.2), engP(D, 4.6, 1.4, 0.15), engP(D, 6.7, 1.75, 0), onW(s, f, -0.3, side), onW(s * 0.5 + 1.5, f, -0.3, side), onW(SB + 0.3, f, -0.3, side), hub], RT));
    P.push(cyl(0.15, 0.15, 0.38, 'x', D.x + 2.7, D.y - 1.0, D.z + 0.2 * side, 14), cyl(0.15, 0.15, 0.38, 'x', D.x + 3.2, D.y - 1.0, D.z + 0.2 * side, 14));
  });
  L.push(tube([hub, V(46, -3.2 + dy, zt), V(56, -1.9 + dy, zt), V(62, 0.0 + dy, zt * 0.6), V(64.6, 1.2 + dy, 0)], RT));
  L.push(tube([V(64.6, 1.2 + dy, 0), V(65.0, 3.0, 0.08 * side), fv(VT, 3.0 + hk * 5.5, fRud(3.0 + hk * 5.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(e => L.push(tube([V(64.6, 1.2 + dy, 0), sideV(fv(HT, 3.0 + hk * 5.0, fEl(3.0 + hk * 5.0) - 0.03, 0), e)], RT * 0.8)));
  L.push(tube([onW(9, 0.67, -0.3, side), onW(20, 0.69, -0.3, side), onW(31, 0.71, -0.3, side)], RT * 0.8));
  if (!hk) {
    SIDES.forEach(e => L.push(tube([hub, V(MG.x, -2.6, (MG.z - 1.0) * e), V(BG.x, -2.9, BG.z * e)], RT * 0.8)));
    L.push(tube([hub, V(30, -3.4, 0.3), V(15, -3.4, 0.3), V(8.5, -3.0, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  } else L.push(tube([hub, V(40, -3.4, -1.6), V(48.1, -3.0, -2.2)], RT * 0.8), tube([V(30, -3.4, -1.0), V(11.7, -3.0, -2.2)], RT * 0.8));
  P.push(cyl(0.26, 0.26, 0.7, 'x', 34.0, -2.9, 1.6 * side, 16), cyl(0.18, 0.18, 0.5, 'x', 33.0, -3.2, 2.2 * side, 14), cyl(0.18, 0.18, 0.5, 'x', 33.0, -3.2, 1.0 * side, 14));
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [11, -1.6, 1.6],
  text: 'Each of the four engines drives a variable frequency generator (VFG) for 115 V AC: the frequency follows the engine speed (360 to 800 Hz), and the heavy constant speed drive is not needed. On top come two generators on the APU, four external power receptacles and a ram air turbine (RAT) as emergency power source. On the A380 electricity also powers the flight controls: the electro-hydrostatic actuators (EHA, EBHA) are connected to the two AC essential networks.',
  facts: [['Main generators', '4 VFG, 150 kVA each, 360 to 800 Hz'], ['APU', '2 generators, 120 kVA each'], ['External power', '4 receptacles'], ['Emergency power', 'RAT with 70 kVA, batteries'], ['Network', '115 V AC, 28 V DC'], ['Electronics bay', 'below the main deck at the front']],
  parts: ['Generators (VFG)', 'APU generators', 'Electronics bay', 'Main lines', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    P.push(cyl(0.24, 0.24, 0.5, 'x', D.x + 3.0, D.y - 1.0, D.z - 0.3 * side, 16));
    L.push(tube([engP(D, 3.0, -1.0, -0.3), engP(D, 4.9, 1.35, -0.1), engP(D, 7.1, 1.8, 0), onW(s, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(18, -2.4, 1.6 * side), V(12, -2.3, 1.5 * side), V(10.5, -2.2, 1.1 * side)], RT * 0.8));
  });
  L.push(tube([V(68.3, ycAt(68.3) - 0.2, 0.3), V(63, ycAt(63) - 0.6, 1.0), V(50, -1.6, 2.6), V(30, -1.6, 2.9), V(14, -1.6, 2.6), V(10.5, -2.2, 1.1)], RT * 0.8));
  L.push(tube([V(10.5, -2.2, 0), V(8, -1.6, 0.5), V(4.6, -0.7, 0.8), V(3.4, -0.4, 0.7)], RT * 0.7));
  for (let i = 0; i < 8; i++) P.push(box(0.55, 1.1, 0.5, 7.3 + (i % 4) * 0.65, -2.2, i < 4 ? 0.7 : -0.7));
  P.push(box(0.5, 0.3, 0.4, 7.2, -2.95, 0));
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bay');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air and anti-ice', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -1.0, 9],
  text: 'Hot compressed air is taken from the intermediate- or high-pressure compressor of each Trent 900, cooled in the precooler in the pylon and led through a manifold along the wing leading edge to the middle of the fuselage. There it feeds the two air conditioning packs, the wing anti-ice (only on the three outer slats on each side) and engine start. On the ground the APU supplies the air.',
  facts: [['Source', '4 engines, APU on the ground'], ['Precooler', 'in the pylon'], ['Users', '2 packs, wing anti-ice, engine start'], ['Manifold', 'along the leading edge, across the fuselage']],
  parts: ['Bleed valves', 'Precooler', 'Manifold', 'Crossfeed', 'Wing anti-ice']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    L.push(tube([engP(D, 4.0, 0.7, 0), engP(D, 5.7, 1.5, 0), engP(D, 6.9, 1.75, 0), onW(s, 0.08, 0.1, side)], RT * 1.2));
    P.push(box(0.7, 0.4, 0.45, D.x + 6.0, D.y + 1.75, D.z));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(25.7, 0.08, 0.1, side), onW(14.8, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(21.5, -2.9, 1.2 * side)], RT * 1.2));
    A.push(tube([onW(26.6, 0.05, 0.25, side), onW(38.0, 0.05, 0.25, side)], RT * 0.8));
  });
  L.push(tube([V(21.5, -2.9, 1.2), V(21.5, -2.9, -1.2)], RT * 1.2), tube([V(21.5, -2.9, 0), V(19.6, -3.3, 0)], RT * 1.2));
  L.push(tube([V(21.5, -2.9, 0), V(30, -3.3, 0.6), V(45, -3.3, 0.6), V(56, -2.0, 0.6), V(62, 0.0, 0.5), V(67.2, ycAt(67.2) - 0.3, 0.3)], RT));
  c.add(merge(L), mL, null, 'Bleed ducts'); c.add(merge(A), mW, null, 'Wing anti-ice'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Precooler');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [22, -2.9, -2.4],
  text: 'Two large air conditioning packs in the belly fairing ahead of the wing, each with two cooling turbines, cool the bleed air. In the mixer unit it is mixed with filtered cabin air and distributed through risers into the ceiling ducts of the main and upper decks. The cabin is divided into many temperature zones. Four outflow valves control the cabin pressure; at cruise altitude the A380 keeps a cabin pressure altitude of about 5,000 to 6,000 ft.',
  facts: [['Packs', '2, each with 2 cooling turbines'], ['Cabin pressure altitude', 'about 5,000 to 6,000 ft in cruise'], ['Air mixing', 'about 50 % fresh air, HEPA filters'], ['Outflow valves', '4']],
  parts: ['Air conditioning packs (2)', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(k => {
    P.push(rbox(2.8, 0.85, 1.3, 0.15, 18.9, -3.45, 1.45 * k));
    L.push(tube([V(18.9, -3.0, 1.45 * k), V(19.9, -2.4, 0.7 * k), V(20.5, -2.0, 0)], RT * 1.2));
  });
  SIDES.forEach(side => {
    L.push(tube([V(20.5, -2.0, 0), V(20.3, -1.5, 2.9 * side), V(20.3, 0.85, 2.8 * side), V(20.3, 0.98, 1.4 * side), V(8, 0.98, 1.4 * side)], RT * 1.1));
    L.push(tube([V(20.3, 0.98, 1.4 * side), V(55.6, 0.98, 1.4 * side)], RT * 1.1));
    L.push(tube([V(20.3, 0.85, 2.8 * side), V(20.3, 2.9, 2.5 * side), V(20.3, 3.45, 1.2 * side)], RT), tube([V(8.5, 3.45, 1.2 * side), V(55.6, 3.45, 1.2 * side)], RT));
  });
  P.push(box(1.0, 0.7, 1.2, 20.5, -2.1, 0));
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [68.4, 2.4, 0.9],
  text: 'A Pratt & Whitney Canada gas turbine (PW980A) sits in the tail cone, the largest APU in an airliner. On the ground it supplies electricity (two generators of 120 kVA each) and bleed air for the air conditioning and engine start. Before starting, the inlet flap opens; the exhaust leaves the aircraft at the end of the tail. A firewall separates it from the fuselage.',
  facts: [['Type', 'PW980A, about 1,300 kW'], ['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', '2 generators of 120 kVA each and bleed air'], ['Exhaust', 'Outlet at the tail end']],
  parts: ['Gas turbine', 'Generators', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 }), y0 = ycAt(67.8);
  c.add(merge([cyl(0.42, 0.42, 1.3, 'x', 67.6, y0, 0, 20), cyl(0.24, 0.42, 0.5, 'x', 68.5, y0, 0, 18), tube([V(68.7, y0, 0), V(69.5, lerp(y0, ycAt(LEN), 0.5), 0), V(LEN - 0.05, ycAt(LEN), 0)], 0.15, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  const yb = ycAt(66.6); c.add(box(0.05, 1.8, 1.6, 66.6, yb, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Firewall');
  const xa = 67.2, xb = 68.2, tA = 0.70, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(NIGHT, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [50.0, 1.6, 39.6],
  text: 'The navigation lights (red left, green right, white aft) sit on the wingtip fences. White strobes flash as well, and red beacons on top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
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
    const tip = sideV(fv(W, TIP - 0.03, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.05, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, ycAt(LEN) + 0.25, 0), 0xffffff, 'strobe'); lamp(V(41, FT(41) + 0.05, 0), 0xff2020, 'beacon'); lamp(V(30, -4.76, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, FB(NG.x) - 0.35, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [3.2, -0.6, 2.4],
  text: 'The A380 measures the air with combined probes at the nose. Three multi-function probes (MFP) each measure total pressure, angle of attack and total air temperature in one unit. Three side-slip angle probes (SSA) sit further forward, six integrated static probes (ISP) flush in the skin measure the ambient pressure. A standby pitot and standby static probes feed the standby instruments directly. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays, autopilot and flight controls. All probes are heated; two ice detectors report ice build-up.',
  facts: [['Multi-function probes (MFP)', '3: total pressure, angle of attack, temperature'], ['Side-slip angle probes (SSA)', '3'], ['Integrated static probes (ISP)', '6, flush in the skin'], ['Standby', '1 pitot probe, 2 static probes'], ['Ice detectors', '2'], ['Computers', 'Air data and inertial reference system (ADIRS)']],
  parts: ['Multi-function probes', 'Side-slip angle probes', 'Static probes', 'Standby pitot', 'Ice detectors']
});
(function () {
  /* Lage nach Airbus «Antennas and Probes» (AC A380, Bild 2-11-0): MFP 1 links, MFP 2 und 3 rechts, SSA am Bug, ISP weiter hinten */
  const P = [], D = [], mS = c.m(0xa9b0b7, { metal: 0.85, rough: 0.28 }), mP = c.m(0x8a9199, { metal: 0.6, rough: 0.4 });
  const out = (x, y, side, o) => fv3(x, tOf(x, y, side), o);
  const pitot = (x, y, side) => { const a = out(x, y, side, -0.01), b = out(x, y, side, 0.17), t = b.clone().add(V(-0.26, 0, 0)); P.push(rod(a, b, 0.016, 8, 0.028), rod(b, t, 0.014, 8, 0.008), sph(0.02, b.x, b.y, b.z, 1, 1, 1, 8, 6)); };
  const vane = (x, y, side) => { const a = out(x, y, side, -0.01), b = out(x, y, side, 0.10); P.push(rod(a, b, 0.014, 8), box(0.17, 0.012, 0.05, b.x + 0.05, b.y, b.z)); D.push(disc(x, y, side, 0.07)); };
  function disc(x, y, side, r) { const o = out(x, y, side, 0.004), n = V().fromArray(fnrm(x, tOf(x, y, side))), g = new T.CircleGeometry(r, 18); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n))); g.translate(o.x, o.y, o.z); return g; }
  [[2.95, -0.62, 1], [3.35, -0.50, -1], [3.35, -1.02, -1]].forEach(q => { pitot(q[0], q[1], q[2]); vane(q[0] + 0.32, q[1] - 0.04, q[2]); });   // MFP 1 bis 3: Staurohr mit Anstellwinkelfahne
  pitot(3.05, -1.12, 1);                                                                                         // Standby-Pitot
  [[1.35, -1.25, 1], [1.35, -1.25, -1], [1.35, -1.75, -1]].forEach(q => vane(q[0], q[1], q[2]));                 // SSA 1 bis 3
  SIDES.forEach(side => { [[8.3, -0.2], [9.0, -2.0], [9.3, -2.3]].forEach(q => D.push(disc(q[0], q[1], side, 0.075))); D.push(disc(1.9, -1.55, side, 0.05)); });   // ISP und Standby-Statik
  SIDES.forEach(side => { const a = out(5.3, -1.9, side, -0.01), b = out(5.3, -1.9, side, 0.09); P.push(rod(a, b, 0.012, 6)); });   // Eisdetektoren
  c.add(merge(P), mS, null, 'Multi-function probes, side-slip probes, standby pitot'); c.add(merge(D), mP, null, 'Static probes', { cast: false });
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Frames about 0.64 m apart give the oval fuselage its shape, stringers running lengthwise stiffen the skin. Two floors on cross beams carry the main and upper decks, with the cargo floor below. The upper fuselage shell is partly made of GLARE, a laminate of thin aluminium sheets and glass fibre layers that slows cracks. At the front the pressure bulkhead behind the radome closes the pressurised area, at the rear a domed CFRP pressure bulkhead ahead of the tail cone.',
  facts: [['Frame spacing', 'approx. 0.64 m'], ['Pressure bulkheads', 'flat at the front, domed CFRP at the rear'], ['Materials', 'Aluminium, GLARE in the upper shell, CFRP at the tail'], ['Floors', 'Main deck, upper deck, cargo hold']], parts: ['Frames', 'Stringers', 'Floor beams', 'Upper deck floor', 'Pressure bulkheads']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 70; x += 1.28) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(uniq(stepsBy(2.2, 14, 0.25).concat(stepsBy(14, 64, 1.0))), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  { const xb = 56.3, sb = sec(xb); F.push(lathe(range(0, 1, 10).map(u => [(sb.w - 0.08) * Math.sin(u * PI / 2) + 0.01, xb + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, (sb.hu + sb.hl) / 2 / sb.w, 1).translate(0, sb.yc + (sb.hu - sb.hl) / 2, 0)); }
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
