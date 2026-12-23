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
const engP = (s, y, z, side) => V(XO(XE + s), YE + y, (ZE + z) * side);     // Punkt relativ zum Triebwerk (z nach aussen)

/* Weg vom Triebwerk durch den Pylon in den hinteren Geräteraum: k versetzt parallele Leitungen */
const viaPylon = (side, k) => [V(12.70 + 0.14 * k, YE - 0.03, 1.12 * side), V(12.70 + 0.14 * k, YE - 0.04, 0.80 * side), V(12.74 + 0.14 * k, 0.32, 0.50 * side)];

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [8.7, -0.5, 4.2],
  text: 'Each wing is one tank; there is no centre tank and no tank in the fuselage. Fuel flows by gravity from the outer cells inwards into a collector next to the wing root, which stays full even in a turn. Jet pumps without moving parts feed the engine on the same side. An electric boost pump helps for the start and for crossfeed. A small difference between the wings is levelled automatically. Warm fuel returning from the engines keeps the tanks from getting too cold.',
  facts: [['Usable fuel', '3,369 L (2,705 kg)'], ['Tanks', '2, one per wing'], ['Feed', 'jet pumps, electric boost pumps for start and crossfeed'], ['Balancing', 'automatic from about 220 lb, limit 330 lb'], ['Refuelling', 'single point at the right wing root, or over the wing']],
  parts: ['Wing tanks', 'Collector tanks', 'Vent tanks', 'Boost pumps', 'Engine feed lines', 'Crossfeed line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2), y0: -1.20, y1: -0.10 };
const setFuel = () => { FUEL.plane.constant = lerp(FUEL.y0, FUEL.y1, A.fuel / 100); };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  [[0.42, SB - 0.02, 'Collector tank'], [SB + 0.02, 7.30, 'Wing tank'], [7.34, 7.95, 'Vent tank']].forEach((t, i) => {
    const g = both(foilGeo(W, stepsBy(t[0], t[1], 0.4), 0.16, 0.6, { sc: 0.86, nF: 8 }));
    c.add(g, shell, null, t[2] + ' (left and right)'); if (i < 2) c.add(g, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const col = onW(0.9, 0.5, -0.1, side);
    P.push(rbox(0.16, 0.10, 0.16, 0.02, col.x, col.y, col.z), cyl(0.035, 0.035, 0.12, 'x', col.x + 0.16, col.y, col.z, 12));
    L.push(tube([col, V(8.9, -0.98, 0.62 * side), V(9.8, -0.84, 0.36 * side), V(11.4, -0.78, 0.34 * side), V(12.2, -0.40, 0.42 * side)].concat(viaPylon(side, 0).reverse(), [engP(1.45, -0.12, -0.30, side), engP(1.60, -0.27, -0.03, side)]), 0.015));
    L.push(tube([onW(7.0, 0.42, -0.3, side), onW(4.0, 0.42, -0.4, side), onW(1.6, 0.45, -0.4, side), col], 0.012));      // Sammelleitung zum Kollektor
  });
  L.push(tube([onW(0.9, 0.5, -0.1, 1), V(8.36, -1.12, 0.3), V(8.36, -1.12, -0.3), onW(0.9, 0.5, -0.1, -1)], 0.013));       // Querverbindung
  const rc = onW(1.42, 0.06, -0.9, -1);
  L.push(tube([rc, onW(1.7, 0.30, -0.3, -1), onW(5.2, 0.30, -0.2, -1)], 0.014), tube([onW(1.7, 0.30, -0.3, -1), V(7.9, -1.08, 0), onW(1.7, 0.30, -0.3, 1), onW(5.2, 0.30, -0.2, 1)], 0.014));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.14, 0.05, 0.12, rc.x, rc.y - 0.01, rc.z), cyl(0.045, 0.045, 0.10, 'z', 8.36, -1.12, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Boost pumps, crossfeed valve, refuelling coupling');
})();

/* ====================== STEUERSEILE UND -STANGEN ====================== */
c = comp({
  id: 'seile', name: 'Control cables and rods', short: 'Control cables', cat: 'Flight controls', ata: '27', color: 0x9ccf6a, vis: false, clip: true, anchor: [6.4, -0.75, 0.2],
  text: 'The ailerons, the elevators and the rudder have no hydraulic actuators. Thin steel cables run from the cockpit under the cabin floor to the wing and up through the fin, and bell cranks and rods move the surfaces. The pilot feels the real air loads, lightened by balance tabs. With no hydraulics and even with all electricity lost, the primary controls still work.',
  facts: [['Primary controls', 'manual, cables and rods'], ['Needs hydraulics', 'no'], ['Needs electricity', 'no; only trim, flaps, spoilers, yaw damper'], ['Routing', 'estimated']],
  parts: ['Aileron cables', 'Elevator cables', 'Rudder cables', 'Bell cranks and pulleys']
});
(function () {
  const L = [], P = [], line = (pts, dz) => SIDES.forEach(s => L.push(tube(pts.map(p => V(p.x, p.y + 0.012 * s, p.z + (dz || 0) * s)), 0.0045, { rs: 5, tension: 0 })));
  const pul = (p, ax) => P.push(cyl(0.035, 0.035, 0.012, ax || 'z', p.x, p.y, p.z, 16));
  /* Querruder: Säule, unter dem Boden zum Hinterholm, im Flügel nach aussen, Stange zum Ruder */
  const a0 = V(2.95, -0.76, 0), a1 = V(8.52, -0.80, 0); line([a0, a1], 0.018); pul(a0, 'y'); pul(a1, 'y');
  SIDES.forEach(side => { const q = onW(6.6, 0.64, 0, side); [0.012, -0.012].forEach(d => L.push(tube([V(8.52 + d, -0.84, 0.04 * side), onW(1.5, 0.63, 0, side), q].map(p => V(p.x + d, p.y, p.z)), 0.0045, { rs: 5, tension: 0 }))); pul(q, 'y'); L.push(rod(q, onW(6.6, 0.76, 0, side), 0.012, 8)); });
  /* Höhenruder (links der Mitte) und Seitenruder (rechts): unter dem Boden nach hinten, in der Flosse nach oben */
  const run1 = z => [V(3.0, -0.78, z), V(10.6, -0.80, z), V(12.6, -0.45, z * 0.8), V(14.3, 0.10, z * 0.5)];
  line(run1(0.10)); line(run1(-0.10)); [0.10, -0.10].forEach(z => run1(z).forEach(p => pul(p)));
  const e1 = V(15.35, 2.72, 0); line([V(14.3, 0.10, 0.05), V(14.75, 0.75, 0.03), e1]); pul(e1);
  SIDES.forEach(side => L.push(rod(e1, sideV(fv(HT, 0.22, 0.74, 0), side), 0.010, 8)));
  const r1 = fv(VT, 0.55, 0.72, 0); line([V(14.3, 0.10, -0.05), r1.clone().add(V(-0.02, 0, 0))]); pul(r1, 'y');
  c.add(merge(L), c.m(0x9ccf6a, { metal: 0.6, rough: 0.35, glow: 0x9ccf6a, gi: 0.25 }), null, 'Cables and rods'); c.add(merge(P), c.m(0xd9dee3, { metal: 0.7, rough: 0.35 }), null, 'Pulleys and bell cranks');
})();

/* ====================== BREMSHYDRAULIK ====================== */
c = comp({
  id: 'hyd', name: 'Brake hydraulics', short: 'Brakes', cat: 'Systems', ata: '29 32', color: 0x4d7dff, vis: false, clip: true, anchor: [8.0, -1.25, 0.4],
  text: 'The PC-24 has only one small hydraulic system, and it does one job: the wheel brakes. An electric power pack in the fairing holds the pressure between 2,700 and 3,100 psi and runs only when needed. Accumulators store enough pressure for several brake applications if the pump or the electricity fails. The brake control unit releases a wheel that is about to lock. A separate handle works the parking and emergency brake from its own accumulator.',
  facts: [['Pressure', '2,700 to 3,100 psi'], ['Pump', 'one electric power pack, runs on demand'], ['Reserve', 'accumulators'], ['Users', 'only the wheel brakes'], ['Protection', 'anti-skid on all four main wheels']],
  parts: ['Electric power pack', 'Accumulators', 'Brake control unit', 'Brake lines', 'Parking and emergency brake valve']
});
(function () {
  const mL = flowMat(c, 0x4d7dff, 'hyd'), mC = c.m(0x4d7dff, { metal: 0.5, rough: 0.35 }), B = V(7.75, -1.18, 0), L = [], P = [];
  P.push(rbox(0.30, 0.12, 0.18, 0.02, B.x, B.y, B.z), cyl(0.05, 0.05, 0.18, 'x', B.x + 0.02, B.y + 0.09, 0.03, 16), cyl(0.045, 0.045, 0.30, 'x', B.x, B.y, 0.22, 16), cyl(0.045, 0.045, 0.30, 'x', B.x, B.y, -0.22, 16), sph(0.045, B.x + 0.15, B.y, 0.22), sph(0.045, B.x + 0.15, B.y, -0.22), rbox(0.14, 0.07, 0.12, 0.01, 8.18, -1.20, 0));
  L.push(tube([B, V(8.18, -1.20, 0)], 0.009));
  SIDES.forEach(side => { L.push(tube([V(8.18, -1.20, 0.03 * side), V(8.50, -1.22, 0.5 * side), V(8.56, -1.10, 1.2 * side), V(XO(GEAR.MP.x), GEAR.MP.y, GEAR.MP.z * side)], 0.008)); L.push(tube([V(B.x, B.y, 0.22 * side), B], 0.008)); });
  L.push(tube([B, V(7.0, -1.05, -0.10), V(5.0, -0.82, -0.14), V(3.3, -0.78, -0.12), V(3.0, -0.5, -0.05)], 0.007));             // Leitung zum Park- und Notbremsventil im Sockel
  c.add(merge(L), mL, null, 'Brake lines'); c.add(merge(P), mC, null, 'Electric power pack, accumulators, brake control unit');
})();

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical power', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [11.9, -0.1, 0.5],
  text: 'Everything runs on 28 V direct current. A starter-generator on each engine delivers up to 400 A to its own bus; a cross tie joins the buses if one generator fails. Two batteries, one in the nose and one at the rear, start the engines and carry the essential bus for about an hour if both generators are lost. Instead of a wall of circuit breakers, four electronic distribution units switch the loads; the crew sees and resets their breakers on the screen. The landing gear, the flaps, the trim and the air conditioning are all electric.',
  facts: [['Generators', '2 starter-generators, 28 V DC, 400 A each'], ['Batteries', '2, approx. 40 Ah each'], ['Buses', 'left, right and essential, with cross tie'], ['Distribution', '4 units with electronic circuit breakers'], ['Both generators lost', 'approx. 60 min on batteries'], ['External power', '28.5 V DC']],
  parts: ['Power control units', 'Distribution units', 'Battery 1', 'Battery 2', 'Generator cables', 'External power receptacle']
});
const RACKX = [1.46, 1.88];
(function () {
  const mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), mU = c.m(0x7f78a8, { metal: 0.5, rough: 0.4 }), L = [];
  c.add(merge([rbox(0.26, 0.20, 0.16, 0.015, 11.78, -0.30, 0.42), rbox(0.26, 0.20, 0.16, 0.015, 11.78, -0.30, -0.42)]), mU, null, 'Power control units left and right');
  c.add(merge([rbox(0.10, 0.36, 0.26, 0.015, 3.98, -0.30, -0.62), rbox(0.10, 0.36, 0.20, 0.015, 3.98, 0.12, -0.70), rbox(0.24, 0.16, 0.16, 0.015, 11.78, -0.05, 0.42), rbox(0.24, 0.16, 0.16, 0.015, 11.78, -0.05, -0.42)]), mU, null, 'Distribution units with electronic circuit breakers (4)');
  c.add(rbox(0.26, 0.18, 0.16, 0.015, 1.18, -0.28, 0.24), mB, null, 'Battery 1'); c.add(rbox(0.26, 0.18, 0.16, 0.015, 12.25, -0.40, -0.14), mB, null, 'Battery 2');
  SIDES.forEach(side => {
    L.push(tube([engP(1.26, -0.29, -0.02, side), engP(1.45, -0.15, -0.31, side)].concat(viaPylon(side, 1), [V(12.3, -0.05, 0.48 * side), V(11.92, -0.28, 0.44 * side)]), 0.013));
    L.push(tube([V(11.66, -0.30, 0.42 * side), V(11.2, -0.62, 0.40 * side), V(10.4, -0.79, 0.42 * side), V(4.6, -0.78, 0.46 * side), V(3.98, -0.55, 0.58 * side), V(2.6, -0.30, 0.56 * side), V(2.05, -0.20, 0.40 * side)], 0.013));
  });
  L.push(tube([V(11.78, -0.30, 0.36), V(11.78, -0.30, -0.36)], 0.012), tube([V(12.12, -0.40, -0.14), V(11.9, -0.34, -0.34)], 0.011), tube([V(1.30, -0.28, 0.24), V(1.70, -0.30, 0.38), V(2.3, -0.30, 0.50)], 0.010));
  const xp = V(12.05, -0.30, -(halfW(12.05, -0.30) - 0.01)); L.push(tube([xp, V(12.0, -0.30, -0.6), V(11.9, -0.30, -0.48)], 0.012));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(rbox(0.16, 0.11, 0.03, 0.01, xp.x, xp.y, xp.z), mB, null, 'External power receptacle');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [7.2, -0.8, 0.8],
  text: 'Each engine gives compressed air from its compressor. A precooler built into the engine takes off the first heat, and the pressure is regulated to about 45 to 60 psi. The air does three jobs: it pressurises and heats the cabin, it heats the wing leading edges and engine inlets against ice, and it inflates the rubber boots on the tail. A cross-bleed valve joins both sides, so one engine can supply everything. Unlike in an airliner, the bleed air does not start the engines: that is done electrically.',
  facts: [['Pressure', 'approx. 45 to 60 psi'], ['Users', 'pressurisation, heating, wing and inlet anti-ice, tail boots'], ['Coupling', 'cross-bleed valve'], ['Engine start', 'electric, no bleed air needed']],
  parts: ['Bleed valves with precooler', 'Cross-bleed valve', 'Ducts to the wing', 'Line to the tail boots']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [], N = V(12.95, 0.18, 0);
  SIDES.forEach(side => {
    L.push(tube([engP(1.40, 0.24, -0.06, side), engP(1.45, 0.16, -0.31, side)].concat(viaPylon(side, 2), [V(N.x, N.y, 0.15 * side), N]), 0.024));
    L.push(tube([V(N.x, N.y, 0.15 * side), V(12.3, -0.45, 0.30 * side), V(11.3, -0.80, 0.24 * side), V(9.9, -0.86, 0.26 * side), V(7.3, -0.98, 0.50 * side), V(7.0, -1.02, 0.90 * side), onW(1.45, 0.045, 0, side)], 0.020));
    P.push(rbox(0.12, 0.10, 0.12, 0.02, engP(1.42, 0.22, -0.20, side).x, engP(1.42, 0.22, -0.20, side).y, engP(1.42, 0.22, -0.20, side).z));
  });
  L.push(tube([N, V(13.9, 0.45, 0), V(14.5, 1.2, 0), V(14.92, 2.6, 0), V(14.98, HTY - 0.05, 0)], 0.010));
  L.push(tube([V(N.x, N.y, 0.10), V(12.1, 0.05, 0.10), V(11.5, -0.05, 0.12)], 0.022));
  P.push(cyl(0.040, 0.040, 0.09, 'z', N.x, N.y, 0, 14));
  c.add(merge(L), mD, null, 'Bleed ducts'); c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Bleed valves with precooler, cross-bleed valve');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [8.2, 0.85, 0.3],
  text: 'Cooling works like in a car or a refrigerator: an electric vapour cycle machine in the rear pumps refrigerant between an evaporator in the cabin air and a condenser in the outside air. It also cools on the ground without bleed air. Heat comes from the bleed air and from electric heaters, separately for cockpit and cabin. The bleed air that flows in also builds up the cabin pressure; the outflow valve in the aft pressure bulkhead decides how much may leave. At 45,000 ft the cabin stays at 8,000 ft.',
  facts: [['Cooling', 'electric vapour cycle, approx. 27,000 BTU/h'], ['Heating', 'bleed air, 5 electric heaters'], ['Zones', '2: cockpit and cabin'], ['Differential pressure', 'max. 8.78 psi, relief valve 9.07 psi'], ['Cabin altitude', '8,000 ft at FL450, warning from 9,500 ft']],
  parts: ['Compressor and condenser', 'Evaporator', 'Ceiling ducts', 'Floor ducts', 'Outflow valve', 'Safety valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  U.push(cyl(0.085, 0.085, 0.24, 'x', 11.72, 0.30, 0.22, 18), rbox(0.10, 0.34, 0.44, 0.02, 12.08, 0.50, 0), cyl(0.15, 0.15, 0.05, 'x', 12.18, 0.50, 0, 24), rbox(0.24, 0.20, 0.30, 0.03, 11.00, 0.56, 0.0));
  U.push(tube([V(11.72, 0.36, 0.22), V(11.95, 0.55, 0.2), V(12.05, 0.55, 0.12)], 0.010), tube([V(12.05, 0.42, -0.12), V(11.5, 0.52, -0.12), V(11.1, 0.56, -0.08)], 0.010), tube([V(11.4, 1.02, 0), V(11.9, 0.95, 0), V(12.08, 0.66, 0)], 0.06, { rs: 12 }));
  U.push(cyl(0.065, 0.065, 0.05, 'x', 11.24, 0.10, -0.45, 20), cyl(0.05, 0.05, 0.05, 'x', 11.24, 0.10, 0.45, 20));
  SIDES.forEach(side => {
    L.push(tube([V(11.0, 0.64, 0.12 * side), V(10.5, 0.82, 0.20 * side), V(4.3, 0.82, 0.20 * side)], 0.028, { dens: 2 }));
    [5.3, 6.7, 8.1, 9.5].forEach(x => L.push(tube([V(x, 0.82, 0.20 * side), V(x, 0.76, 0.42 * side), V(x, 0.62, 0.60 * side)], 0.014)));
    L.push(tube([V(11.5, -0.05, 0.12 * side), V(11.1, -0.50, 0.40 * side), V(10.6, -0.62, 0.70 * side), V(4.4, -0.62, 0.70 * side)], 0.020, { dens: 2 }));
  });
  L.push(tube([V(4.3, 0.82, 0.20), V(3.9, 0.78, 0.26), V(3.5, 0.72, 0.30)], 0.020), tube([V(4.4, -0.62, 0.70), V(3.4, -0.62, 0.70), V(2.75, -0.30, 0.62)], 0.016));
  c.add(merge(U), mU, null, 'Vapour cycle machine, evaporator, outflow and safety valve'); c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [4.6, -0.6, -0.6],
  text: 'A small jet needs little water: a tank for the wash basin and a vacuum lavatory at the front of the cabin. The lavatory is emptied and refilled from outside through a service panel, so nobody has to carry anything through the cabin. Heaters protect lines and drains, because outside air at cruise altitude is far below freezing.',
  facts: [['Lavatory', 'vacuum type, serviced from outside'], ['Position', 'front, opposite the passenger door'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Water tank', 'Waste tank', 'Lines', 'Service panel']
});
(function () {
  const yb = FB(4.7);
  c.add(merge([cyl(0.07, 0.07, 0.34, 'x', 5.15, -0.80, -0.20, 18), rbox(0.30, 0.13, 0.28, 0.03, 4.72, -0.80, -0.20), box(0.14, 0.008, 0.12, 4.72, yb + 0.012, -0.12)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Water tank, waste tank, service panel');
  c.add(merge([tube([V(4.98, -0.78, -0.20), V(4.86, -0.72, -0.45), V(4.80, -0.30, -0.70), V(4.80, 0.05, -0.68)], 0.008), tube([V(4.55, -0.35, -0.55), V(4.55, -0.62, -0.50), V(4.66, -0.76, -0.24)], 0.016)]), flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 }), null, 'Water and waste lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [5.4, 0.8, -0.4],
  text: 'If cabin pressure is lost, the pilots put on quick-donning masks with one hand. The passenger masks drop from the ceiling when the cabin altitude climbs to about 12,850 ft. An emergency descent mode of the autopilot can take the aircraft down on its own if the crew does not react. At 45,000 ft the time of useful consciousness is only a few seconds, so the masks come first, before any checklist.',
  facts: [['Cockpit', 'quick-donning masks from a high-pressure cylinder'], ['Passenger masks', 'drop automatically at approx. 12,850 ft cabin altitude'], ['Emergency descent', 'automatic mode of the autopilot']],
  parts: ['Oxygen cylinder', 'Line to the masks', 'Passenger mask boxes']
});
(function () {
  c.add(merge([cyl(0.075, 0.075, 0.36, 'x', 1.55, 0.02, -0.12, 18), sph(0.075, 1.73, 0.02, -0.12), sph(0.075, 1.37, 0.02, -0.12)]), c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), null, 'Oxygen cylinder');
  c.add(merge([tube([V(1.75, 0.02, -0.12), V(2.3, -0.28, -0.52), V(3.2, -0.32, -0.74), V(3.7, 0.3, -0.80), V(4.1, 0.78, -0.36), V(9.6, 0.80, -0.32)], 0.006, { dens: 3 }), tube([V(3.2, -0.32, -0.74), V(3.4, -0.10, -0.78)], 0.006)]), flowMat(c, 0x9be86f, 'oxy'), null, 'Oxygen lines');
  c.add(merge([].concat(...[5.75, 6.9, 7.75, 8.9].map(x => SIDES.map(s => box(0.14, 0.03, 0.12, x, 0.77, 0.34 * s))))), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Passenger mask boxes');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [12.4, 0.3, 0.3],
  text: 'Two detection loops surround each engine. When one overheats, a red light, a message and a voice warning alert the crew. Pressing ENG ISOL closes the fuel and bleed valves of that engine and switches its generator off; FIRE XTING then discharges the extinguisher into the nacelle. The baggage area belongs to the cabin and has a smoke detector; a fire there is fought by hand with a portable extinguisher.',
  facts: [['Detection', '2 loops per engine'], ['Controls', 'ENG ISOL, then FIRE XTING'], ['Baggage area', 'smoke detector, portable extinguisher']],
  parts: ['Extinguisher bottles', 'Extinguishing lines', 'Fire detection loops', 'Smoke detector']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => {
    B.push(sph(0.065, 12.42, 0.12, 0.18 * side)); L.push(tube([V(12.42, 0.12, 0.18 * side)].concat(viaPylon(side, 0.5).reverse(), [engP(1.35, 0.12, -0.31, side), engP(1.25, 0.27, -0.05, side)]), 0.007));
    [1.15, 1.75].forEach(x => { const g = new T.TorusGeometry(0.29, 0.005, 6, 48); g.rotateY(PI / 2); g.translate(XO(XE + x), YE, ZE * side); L.push(g); });
  });
  B.push(cyl(0.04, 0.04, 0.02, 'y', 10.4, 0.84, 0, 16));
  c.add(merge(B), mR, null, 'Extinguisher bottles, smoke detector'); c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines and detection loops');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [6.0, 1.15, 0.05],
  text: 'The weather radar sweeps inside the radome. Pitot-static probes on both sides of the nose measure total and static pressure for the air data computers and the standby instrument. The angle-of-attack vanes feed the stall protection: first the stick shaker, then the stick pusher. Two ice detectors watch for ice on their own. The antennas on top and below serve radio, transponder, TCAS, distance measuring, satellite navigation and the radio altimeter.',
  facts: [['Air data', 'pitot-static probes on both sides'], ['Stall protection', '2 vanes: shaker, pusher'], ['Navigation', 'GPS with SBAS, VOR/ILS, DME, inertial reference'], ['Warnings', 'TCAS II, terrain warning (TAWS)']],
  parts: ['Weather radar', 'Pitot-static probes', 'Angle-of-attack vanes', 'Ice detectors', 'VHF', 'ATC and TCAS', 'DME', 'GPS', 'Radio altimeter']
});
const PROBES = [[2.32, -0.30, 1], [2.32, -0.30, -1]], VANES = [[2.32, -0.09, 1], [2.32, -0.09, -1]];
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.60, -0.55, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.60, 0.55, 0); RADAR.add(ri);
  c.add(merge([cyl(0.15, 0.15, 0.02, 'x', 0.50, -0.55, 0, 32), box(0.10, 0.04, 0.04, 0.56, -0.55, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.08, 0.16, 0.18, 0.66, -0.52, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick, sw) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * (sw || 0.95), h); s.lineTo(len * ((sw || 0.95) - 0.4), h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.018, bevelEnabled: false }); g.translate(-len / 2, -0.015, -(thick || 0.018) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A2 = [];
  [[XO(7.17), top, 0.075, 0.09, 0.012, 1.3], [XO(7.72), top, 0.31, 0.27, 0.022, 1.75], [3.86, bot, 0.31, 0.22, 0.02, 2.3], [4.15, bot, 0.06, 0.12], [11.05, bot, 0.06, 0.12], [11.55, bot, 0.16, 0.18, 0.018, 1.2]].forEach(a => A2.push(blade(a[0], a[1], a[2], a[3], a[4], a[5])));
  c.add(merge(A2), mW, null, 'Antennas (VHF, ATC, TCAS, DME)');
  c.add(merge([sph(0.10, XO(3.99), RF, 0, 1.7, 0.32, 0.9), sph(0.055, XO(4.95), RF, 0, 1.3, 0.45, 1), sph(0.055, XO(5.34), RF, 0, 1.3, 0.45, 1), sph(0.06, XO(6.12), RF, 0, 1.4, 0.4, 1), sph(0.075, XO(8.42), RF, 0, 1.6, 0.4, 0.8), box(0.12, 0.012, 0.09, 12.2, FB(12.2) - 0.003, 0.12), box(0.12, 0.012, 0.09, 12.2, FB(12.2) - 0.003, -0.12)]), mW, null, 'GPS antennas, ELT and radio altimeter antennas');
  const P = [];
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t), e = b.clone().addScaledVector(n, 0.075);
    P.push(rod(b, b.clone().addScaledVector(n, 0.004), 0.040, 20), rod(b.clone().add(V(0.02, 0, 0)), e, 0.011, 8), cyl(0.0075, 0.0095, 0.17, 'x', e.x - 0.075, e.y, e.z, 10));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.001), n = fnorm(q[0], t); P.push(rod(b, b.clone().addScaledVector(n, 0.006), 0.034, 22), rod(b, b.clone().addScaledVector(n, 0.035), 0.006, 8), box(0.075, 0.020, 0.008, b.x + 0.032, b.y + n.y * 0.035, b.z + n.z * 0.035)); });
  SIDES.forEach(s => { const t = tOf(2.82, -0.45, s), b = fv3(2.82, t, 0), n = fnorm(2.82, t); P.push(rod(b, b.clone().addScaledVector(n, 0.055), 0.010, 8), rod(b, b.clone().addScaledVector(n, 0.004), 0.026, 18)); });
  c.add(merge(P), mP, null, 'Pitot-static probes, angle-of-attack vanes, ice detectors');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [9.6, 0.05, 8.3],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights at the wingtips and red beacons on top and bottom make the aircraft visible. Landing and taxi lights shine forward from the wing roots and the gear, logo lights illuminate the fin, and an inspection light lets the crew check the wing leading edge for ice at night.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'white, wingtips'], ['Beacon', '2, red, top and bottom'], ['Landing and taxi lights', '2 landing, 4 taxi'], ['Wing ice light', 'on the leading edge']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights', 'Taxi lights', 'Logo lights', 'Wing ice light']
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
    const r = kind === 'land' ? 0.034 : kind === 'taxi' ? 0.024 : kind === 'beacon' ? 0.030 : 0.014;
    c.add(kind === 'beacon' ? sph(r, p.x, p.y, p.z, 1.7, 0.9, 1, 14, 10) : sph(r, p.x, p.y, p.z, 1.5, 1, 1, 12, 8), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.set(XT(p.x), p.y, p.z); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = V(XO(SD.le(0.35) + 0.03), WL(0.35)[1] + 0.012, (WL(0.35)[0] + 0.012) * side);
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 1.3, side > 0 ? 'Red navigation light' : 'Green navigation light');
    add(tip.clone().add(V(0.10, 0.004, 0.02 * side)), 0xffffff, 'strobe', 3.4, 'Strobe');
    add(sideV(fv(W, 1.50, 0.004, 0), side), 0xfff3d6, 'land', 2.6, 'Landing light');
    add(sideV(fv(W, 1.62, 0.004, 0), side), 0xfff3d6, 'taxi', 1.5, 'Taxi light');
    add(sideV(fv(HT, 0.9, 0.35, -1.0), side), 0xfff3d6, 'logo', 1.1, 'Logo light');
  });
  add(V(6.55, 0.02, halfW(6.55, 0.02) + 0.004), 0xfff3d6, 'scan', 0.9, 'Wing ice light');
  add(V(FLO + 0.045, sec(FLO).yc, 0), 0xffffff, 'nav', 1.1, 'White tail light');
  add(V(XO(9.45), RF + 0.012, 0), 0xff2a1a, 'beacon', 1.8, 'Upper beacon');
  add(V(9.6, bfPt(9.6, -PI / 2)[1] - 0.006, 0), 0xff2a1a, 'beacon', 1.8, 'Lower beacon');
})();
