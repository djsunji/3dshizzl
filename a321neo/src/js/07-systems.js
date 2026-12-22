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
const engP = (s, y, z, side) => V(XE + s, YE + y, ZE * side + z);     // Punkt relativ zum Triebwerk
const pylP = (s, y, z, side) => V(XE + PYD + s, YE + y, ZE * side + z);   // Punkt im flügelfesten Teil des Pylons (PYD hinter dem Triebwerk)
const PIPE = { feed: [], hyd: {} };

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [20.6, -0.7, 9.4],
  text: 'The A321 has one tank in each wing plus the centre tank in the centre wing box; vent surge tanks sit outboard at the wing tips. The engines are fed from the wing tanks only: two electric pumps per side feed through the pylons. Jet pumps empty the centre tank into the wing tanks as soon as there is room. A crossfeed valve connects both sides, and the APU draws fuel through its own line in the tail. Pressure refuelling is through a coupling under the right wing. The A321LR and XLR have additional tanks in the aft cargo hold.',
  facts: [['Standard capacity', 'approx. 23,500 L (wing tanks approx. 7,700 L each, centre tank approx. 8,200 L)'], ['A321LR', 'up to approx. 32,900 L with 3 additional tanks'], ['A321XLR', 'fixed tail tank, up to approx. 39,700 L'], ['Pumps', '2 per wing tank, jet pumps in the centre tank'], ['Refuelling', 'Pressure refuelling under the right wing']],
  parts: ['Wing tanks', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Jet pumps', 'Engine feed lines', 'Crossfeed valve', 'APU line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Centre tank'], [SB + 0.03, 15.85, 'Wing tank'], [15.9, 16.45, 'Vent tank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.7), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(2.6, 0.2, -0.75, side);
    PIPE.feed.push(tube([pump, onW(ZE - 0.4, 0.18, -0.7, side), onW(ZE, 0.16, -0.6, side), pylP(2.4, 1.17, 0.11, side), engP(2.4, 1.17, 0.11, side), engP(1.9, 1.19, 0.09, side), engP(1.2, 1.05, 0.22, side)], 0.035));
    P.push(cyl(0.07, 0.07, 0.2, 'x', pump.x, pump.y, pump.z, 12), cyl(0.07, 0.07, 0.2, 'x', pump.x + 0.3, pump.y, pump.z, 12));
    L.push(tube([onW(1.2, 0.2, -0.75, side), onW(2.2, 0.2, -0.75, side)], 0.03));                         // Strahlpumpe Mitteltank -> Flügeltank
  });
  L.push(tube([onW(2.6, 0.2, -0.75, 1).setZ(2.3), V(17.95, -1.55, 0.6), V(17.95, -1.55, -0.6), onW(2.6, 0.2, -0.75, -1).setZ(-2.3)], 0.03));   // Querspeiseleitung
  L.push(tube([V(17.95, -1.55, 0.6), V(18.6, -1.5, 1.05), V(24.5, -1.45, 1.05), V(34.5, -1.1, 0.85), V(38.6, -0.55, 0.6), V(40.9, 0.35, 0.25), V(41.4, 0.55, 0.1)], 0.022));   // APU-Leitung
  const rc = onW(7.8, 0.22, -1, -1);
  L.push(tube([rc, onW(6.4, 0.35, -0.6, -1), onW(2.0, 0.35, -0.6, -1), onW(2.0, 0.35, -0.6, 1), onW(9.0, 0.35, -0.6, 1)], 0.03));                      // Betankungsleitung
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.4, 0.08, 0.3, rc.x, rc.y - 0.03, rc.z), cyl(0.12, 0.12, 0.22, 'z', 17.95, -1.55, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, crossfeed valve, refuelling coupling');
})();

/* ====================== HYDRAULIK ====================== */
/* Stellzylinder-Positionen je Verbraucher und System (0 grün, 1 blau, 2 gelb) */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(0, onW(13.45, 0.72, 0, side)); add(1, onW(15.0, 0.72, 0, side));                                         // Querruder G + B
    [[0, 0], [1, 2], [2, 1], [3, 2], [4, 0]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.03, 0.4), side)); });   // Spoiler 1,5 G; 2,4 Y; 3 B
    const el = side > 0 ? [1, 0] : [2, 1]; add(el[0], sideV(fv(HT, 1.5, 0.66, 0), side)); add(el[1], sideV(fv(HT, 3.2, 0.66, 0), side));   // Höhenruder L: B+G, R: Y+B
  });
  [0, 1, 2].forEach(k => add(k, fv(VT, 0.7 + k * 0.9, 0.66, 0), 'y'));                                              // Seitenruder G, B, Y
})();
const HYD = [
  { id: 'hyd_g', name: 'Green hydraulics', short: 'Green', col: 0x3fbf5f, k: 0, eng: 1,
    text: 'The green system is supplied by the engine-driven pump on engine 1. It operates the landing gear and its doors, the normal brakes, the thrust reverser of engine 1, slats and flaps (with blue and yellow respectively), the trimmable stabilizer, the ailerons, the left elevator, the rudder and spoilers 1 and 5. The power transfer unit (PTU) couples it with the yellow system without exchanging fluid.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pump', 'Engine-driven pump on engine 1'], ['Users', 'Landing gear, normal brakes, flaps, slats, control surfaces, spoilers 1 and 5'], ['Coupling', 'PTU to the yellow system']],
    parts: ['Engine-driven pump', 'Reservoir', 'PTU', 'Lines', 'Actuators'] },
  { id: 'hyd_b', name: 'Blue hydraulics', short: 'Blue', col: 0x4d7dff, k: 1, eng: 0,
    text: 'The blue system has an electric pump and, as emergency supply, the ram air turbine (RAT), which drops out of the lower fuselage if both engines or the electrical supply fail. It supplies the slats, ailerons, both elevators, the rudder and spoiler 3 and drives the emergency generator when needed.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pump', 'electric; in an emergency the ram air turbine'], ['Users', 'Slats, ailerons, elevators, rudder, spoiler 3, emergency generator']],
    parts: ['Electric pump', 'Ram air turbine (RAT)', 'Reservoir', 'Lines', 'Actuators'] },
  { id: 'hyd_y', name: 'Yellow hydraulics', short: 'Yellow', col: 0xffd23f, k: 2, eng: 2,
    text: 'The yellow system is supplied by the engine-driven pump on engine 2 and an electric pump; a hand pump opens the cargo doors on the ground. It operates the flaps (with green), the trimmable stabilizer, the right elevator, the rudder, spoilers 2 and 4, nose wheel steering, the alternate and parking brake and the thrust reverser of engine 2.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'Engine-driven pump on engine 2, electric pump, hand pump'], ['Users', 'Flaps, control surfaces, spoilers 2 and 4, nose wheel steering, parking brake, cargo doors']],
    parts: ['Engine-driven pump', 'Electric pump', 'Hand pump', 'Reservoir', 'Lines', 'Actuators'] }
];
const RAT = { g: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulics ' + h.short.toLowerCase(), cat: 'Systems', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [23.6, -0.75 - h.k * 0.25, -1.6 + h.k * 1.6] });
  const k = h.k, zr = [0.75, 0.25, -0.75][k], res = V(23.55, -1.05, zr), L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  const yk = -1.18 + 0.05 * k, zk = -0.12 + 0.12 * k;                       // Hauptstrang im Rumpf unter dem Boden
  SIDES.forEach(side => {
    const pts = [res, V(23.0, yk, zk * 0.5 + 0.35 * side), onW(2.4, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)];
    stepsBy(3.2, 15.3, 0.9).forEach(s => pts.push(onW(s, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)));
    L.push(tube(pts, 0.026));
  });
  L.push(tube([res, V(24.6, yk, zk), V(35.0, yk + 0.05, zk), V(38.3, -0.15, zk), V(39.8, 0.55, zk * 0.6)], 0.026));             // nach hinten
  SIDES.forEach(side => L.push(tube([V(39.8, 0.55, zk * 0.6), sideV(fv(HT, 1.2, 0.6, 0), side), sideV(fv(HT, 3.4, 0.64, 0), side)], 0.02)));
  L.push(tube([V(39.8, 0.55, zk * 0.6), V(40.3, 1.4, zk * 0.4), fv(VT, 0.6, 0.6, 0.15 * (k - 1)), fv(VT, 0.7 + k * 0.9, 0.62, 0.15 * (k - 1))], 0.02));
  ACT[k].forEach(a => P.push(cyl(0.045, 0.045, 0.34, a.ax, a.p.x - (a.ax === 'x' ? 0.12 : 0), a.p.y, a.p.z, 10)));
  if (k !== 1) {                                                         // Trimmspindel grün + gelb, Klappenantrieb grün + gelb
    P.push(cyl(0.09, 0.09, 0.22, 'x', 40.45, 0.65 + (k ? 0.18 : 0), 0.18 * (k ? -1 : 1), 12));
    const side = h.eng === 1 ? 1 : -1, edp = engP(0.62, -0.62, 1.0, side);
    L.push(tube([edp, engP(0.9, 0.2, 0.75, side), engP(1.7, 1.1, 0.12, side), engP(2.6, 1.26, 0.085, side), pylP(2.6, 1.26, 0.085, side), onW(ZE + 0.1, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)], 0.024));
    P.push(cyl(0.11, 0.11, 0.26, 'x', edp.x, edp.y, edp.z, 12));
  }
  if (k !== 2) P.push(cyl(0.08, 0.08, 0.3, 'y', 21.0, -1.02, 0.25 * (k ? -1 : 1), 12));               // Vorflügelantrieb grün + blau
  if (k === 0) {                                                          // Fahrwerk und Bremsen
    L.push(tube([res, V(22.6, -1.1, 0.9), V(22.3, -1.05, 2.4)], 0.022), tube([res, V(22.6, -1.1, -0.9), V(22.3, -1.05, -2.4)], 0.022));
    L.push(tube([res, V(21.0, yk, 0.3), V(9.0, yk + 0.1, 0.3), V(5.7, -1.2, 0.2)], 0.022));
  }
  if (k === 2) {                                                          // Bugradlenkung, Frachttüren, Park- und Ersatzbremse
    L.push(tube([res, V(21.0, yk, -0.3), V(9.0, yk + 0.12, -0.3), V(5.6, -1.25, -0.15)], 0.022));
    L.push(tube([V(9.0, yk + 0.12, -0.3), V(8.4, -0.95, -1.2), V(8.2, -0.75, -1.65)], 0.018), tube([V(28.0, yk + 0.05, -0.12), V(29.4, -0.95, -1.2), V(29.6, -0.75, -1.65)], 0.018));
    P.push(cyl(0.1, 0.1, 0.3, 'x', 23.9, -1.4, -0.85, 12));
  }
  if (k === 1) {                                                          // Elektropumpe und Stauluftturbine
    P.push(cyl(0.1, 0.1, 0.3, 'x', 23.9, -1.4, 0.85, 12));
    const piv = V(24.35, -1.55, 1.25), rg = pivot(c.g, piv, piv.clone().add(V(0, 0, 1)), 1); RAT.g = rg;
    const tip = V(24.35, -2.85, 1.25);
    c.add(merge([rod(piv, tip, 0.05, 10), cyl(0.1, 0.06, 0.4, 'x', tip.x - 0.05, tip.y, tip.z, 14), sph(0.08, tip.x - 0.27, tip.y, tip.z, 1.4, 1, 1)]), mC, rg.inner, 'Ram air turbine (RAT)');
    const bl = new T.Group(); bl.position.copy(tip).add(V(-0.22, 0, 0)); rg.inner.add(bl); RAT.blades = bl;
    c.add(merge([box(0.03, 0.82, 0.1, 0, 0.41, 0, { ry: 0.3 }), box(0.03, 0.82, 0.1, 0, -0.41, 0, { ry: -0.3 })]), c.m(0x2c3036, { metal: 0.4, rough: 0.5 }), bl, 'RAT propeller');
    L.push(tube([res, V(24.0, -1.4, 1.1), piv], 0.02));
  }
  P.push(cyl(0.2, 0.2, 0.5, 'y', res.x, res.y, res.z, 18));
  if (k === 0) P.push(box(0.36, 0.22, 0.3, 23.0, -1.3, 0.1));             // PTU zwischen grün und gelb
  c.add(merge(L), mL, null, 'Lines');
  c.add(merge(P), mC, null, 'Reservoirs, pumps, actuators');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrics and avionics bay', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [6.3, -0.95, 1.3],
  text: 'One constant-speed generator (IDG) on each engine and one on the APU supply 115 V AC at 400 Hz. Transformer rectifiers turn it into 28 V DC. Two batteries and an emergency generator driven by the blue hydraulic system secure emergency operation. The equipment racks stand in the avionics bay below the cockpit; on the ground, external power is fed in through a receptacle under the nose ahead of the nose gear.',
  facts: [['Generators', '2 × IDG 90 kVA, APU 90 kVA'], ['Alternating current', '115 V, 400 Hz'], ['Direct current', '28 V through 3 transformer rectifiers'], ['Batteries', '2 × 23 Ah'], ['Emergency supply', 'Emergency generator (blue), static inverter']],
  parts: ['Avionics bay', 'Batteries', 'Generator cables', 'Wiring bundles', 'External power receptacle']
});
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  [5.95, 6.6, 7.25].forEach(xx => SIDES.forEach(side => R.push(rbox(0.55, 0.95, 0.5, 0.02, xx, -1.3, 0.75 * side))));
  SIDES.forEach(side => R.push(rbox(1.6, 0.75, 0.32, 0.02, 4.4, -1.35, 0.68 * side)));
  c.add(merge(R), mR, null, 'Equipment racks in the avionics bay');
  c.add(merge([rbox(0.3, 0.24, 0.24, 0.02, 6.0, -1.82, 0.16), rbox(0.3, 0.24, 0.24, 0.02, 6.0, -1.82, -0.16)]), mB, null, 'Batteries');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(0.7, -0.55, 0.9, side), engP(1.2, 0.5, 0.6, side), engP(2.5, 1.265, -0.07, side), pylP(2.75, 1.265, -0.07, side), onW(ZE, 0.2, 0.25, side), onW(2.2, 0.22, 0.3, side), V(17.6, -0.75, 1.5 * side), V(8.0, -0.78, 1.5 * side), V(6.9, -0.9, 0.95 * side)], 0.03));
  });
  L.push(tube([V(41.6, 0.6, -0.2), V(39.5, 0.2, -0.7), V(36.0, -0.75, -1.55), V(18.0, -0.78, -1.6), V(8.0, -0.82, -1.55), V(7.25, -0.95, -1.0)], 0.03));
  L.push(tube([V(2.65, FB(2.65) + 0.06, -0.12), V(3.3, -1.45, -0.55), V(5.7, -1.4, -0.7)], 0.03));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(box(0.3, 0.05, 0.2, 2.65, FB(2.65) + 0.02, -0.12), mB, null, 'External power receptacle');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [18.4, -0.6, 3.4],
  text: 'Hot compressed air is taken from the high-pressure compressor, normally from the intermediate stage, at low thrust from the high-pressure stage. A precooler in the pylon cools it with fan air to about 200 °C, then ducts along the front spar lead to the fuselage. A crossbleed valve connects both sides, and the APU and a ground connection can feed in. The air supplies the air conditioning, wing anti-ice on slats 3 to 5, the engine starters and the pressure in the hydraulic reservoirs.',
  facts: [['Extraction', 'HP compressor, intermediate and high-pressure stage'], ['Temperature', 'approx. 200 °C after the precooler'], ['Pressure', 'regulated approx. 40 psi'], ['Wing anti-ice', 'Slats 3 to 5'], ['Starting', 'from the APU, ground cart or the other engine']],
  parts: ['Precooler', 'Ducts along the front spar', 'Crossbleed valve', 'APU line', 'Anti-ice ducts', 'Ground connection']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const p = [engP(1.5, 0.75, -0.2, side), engP(2.2, 1.08, -0.06, side), engP(2.75, 1.13, -0.04, side), pylP(2.9, 1.13, -0.04, side)];
    stepsBy(ZE - 0.3, 1.3, 0.7).forEach(s => p.push(onW(s, 0.11, 0.1, side)));
    p.push(V(17.7, -1.25, 0.7 * side), V(17.4, -1.55, 0.55 * side));
    L.push(tube(p, 0.06));
    const wai = [onW(ZE - 0.3, 0.11, 0.1, side), onW(ZE + 0.6, 0.11, 0.1, side)]; stepsBy(8.7, 16.1, 0.7).forEach(s => wai.push(onW(s, 0.06, 0, side)));
    L.push(tube(wai, 0.03));
    P.push(rbox(0.45, 0.22, 0.2, 0.03, XE + PYD + 2.45, YE + 1.11, ZE * side - 0.04));
  });
  L.push(tube([V(17.4, -1.55, 0.55), V(17.4, -1.55, -0.55)], 0.06));
  L.push(tube([V(41.3, 0.5, 0.0), V(39.4, -0.1, 0.75), V(35.5, -1.1, 0.95), V(24.6, -1.25, 0.95), V(18.4, -1.45, 0.62), V(17.4, -1.55, 0.55)], 0.05));
  c.add(merge(L), mD, null, 'Bleed ducts');
  P.push(cyl(0.11, 0.11, 0.3, 'z', 17.4, -1.55, 0, 14), box(0.25, 0.16, 0.25, 18.1, -2.2, 0.4));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Precooler, crossbleed valve, ground connection');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [16.2, -2.25, 1.5],
  text: 'Two air conditioning packs at the front of the wing-to-body fairing cool the bleed air with ram air and a cooling turbine. Filtered recirculated air is added in the mixer unit below the cabin floor; risers in the side walls lead the air to the cabin ceiling, and the cockpit has its own duct. The outflow valve at the rear right controls cabin pressure.',
  facts: [['Packs', '2 air cycle machines'], ['Recirculation', 'approx. 40 %, HEPA filters'], ['Cabin altitude', 'max. approx. 2,400 m (8,000 ft)'], ['Pressure controllers', '2 automatic, 1 manual']],
  parts: ['Pack 1 and 2', 'Ram air inlets', 'Mixer unit', 'Recirculation fans', 'Risers', 'Ceiling ducts', 'Outflow valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(1.9, 0.48, 0.7, 0.06, 16.3, -1.9, 0.85 * side), cyl(0.2, 0.2, 0.36, 'z', 15.7, -1.9, 0.85 * side, 16), cyl(0.22, 0.22, 0.3, 'x', 15.2, -1.05, 0.6 * side, 16));
    L.push(tube([V(17.4, -1.55, 0.55 * side), V(16.9, -1.7, 0.85 * side)], 0.07));
    L.push(tube([V(16.3, -1.62, 0.85 * side), V(15.6, -1.25, 0.55 * side), V(15.0, -1.0, 0.25 * side)], 0.09));
    L.push(tube([V(15.0, -1.0, 0), V(15.1, -0.9, 1.25 * side), V(15.2, -0.2, 1.75 * side), V(15.25, 1.0, 1.72 * side), V(15.3, 1.85, 0.6 * side)], 0.09));
    L.push(tube([V(4.6, 1.88, 0.5 * side), V(36.2, 1.88, 0.5 * side)], 0.07, { dens: 0.6 }));
  });
  U.push(cyl(0.34, 0.34, 0.6, 'y', 15.0, -1.0, 0, 20));
  L.push(tube([V(15.0, -1.0, 0), V(9.0, -0.72, -0.15), V(4.2, -0.72, -0.15), V(3.9, 0.1, -0.15)], 0.07));
  const ov = fpt(34.0, tOf(34.0, -1.05, -1), 0.012); U.push(rbox(0.5, 0.3, 0.06, 0.02, ov[0], ov[1], ov[2]));
  c.add(merge(U), mU, null, 'Packs, mixer unit, recirculation fans, outflow valve');
  c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc9b58a, clip: true, anchor: [42.2, 0.95, 0.75],
  text: 'In the tail cone, behind a firewall, sits a small gas turbine (Honeywell 131-9A or Pratt & Whitney Canada APS 3200). On the ground and in an emergency it supplies electricity through its own generator and bleed air for the air conditioning and engine start. Air enters through an inlet flap on the underside of the tail cone, the exhaust leaves at the tip of the tail.',
  facts: [['Type', 'Honeywell 131-9A or P&WC APS 3200'], ['Generator', '90 kVA'], ['Start limit', 'up to approx. 12,000 m (39,000 ft)'], ['Fire protection', 'Firewall, own fire bottle']],
  parts: ['Gas turbine', 'Gearbox', 'Generator', 'Air intake with flap', 'Exhaust pipe', 'Firewall']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const sF = sec(40.6);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(40.6, t, -0.03); return [40.6, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Firewall');
  c.add(merge([cyl(0.3, 0.33, 1.2, 'x', 41.9, 0.72, 0, 24), rbox(0.5, 0.36, 0.48, 0.05, 41.35, 0.45, 0), cyl(0.16, 0.16, 0.36, 'x', 41.15, 0.5, 0.3, 14)]), mA, null, 'Gas turbine, gearbox, generator');
  const end = sec(LEN);
  c.add(merge([tube([V(42.45, 0.74, 0), V(43.5, 0.74, 0), V(LEN - 0.01, end.yc, 0)], 0.15, { rs: 14 }), tube([V(41.25, FB(41.25) + 0.1, -0.05), V(41.4, 0.1, -0.05), V(41.7, 0.42, 0)], 0.13, { rs: 12 })]), mE, null, 'Exhaust pipe and air intake');
  const h0 = V(41.05, FB(41.05) - 0.005, 0), p = pivot(c.g, h0.clone().add(V(0, 0, -0.2)), h0.clone().add(V(0, 0, 0.2)), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(41.05, 41.6, 0.1), [-0.17, 0.17], (x, z) => [x, FB(x) - 0.008, z], { flip: true }), LIVM.apu = c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'Inlet flap');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [34.9, -0.9, 1.2],
  text: 'A potable water tank in the aft lower fuselage supplies the galleys and wash basins; compressed air pushes the water through the lines. The vacuum toilets pull waste into a waste tank next to it, which is emptied on the ground through a service panel.',
  facts: [['Potable water', 'approx. 200 L'], ['Waste water', 'approx. 170 L'], ['Toilets', 'Vacuum system'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Potable water tank', 'Waste tank', 'Lines', 'Service connections']
});
(function () {
  c.add(merge([cyl(0.27, 0.27, 1.1, 'x', 34.95, -1.3, 0.42, 18), cyl(0.25, 0.25, 0.95, 'x', 35.2, -1.0, -0.45, 18)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Potable water and waste tank');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(34.4, -1.2, 0.42), V(20, -0.66, 0.45), V(6.0, -0.66, 0.45), V(4.4, -0.45, 1.05)], 0.02), tube([V(34.4, -1.2, 0.42), V(36.0, -0.6, 0.8), V(37.3, -0.45, 0.6)], 0.02), tube([V(35.8, -0.5, -1.0), V(35.7, -0.8, -0.5)], 0.025), tube([V(4.4, -0.5, 1.0), V(6.8, -0.7, -0.45), V(34.6, -0.95, -0.45)], 0.025)]), mL, null, 'Water and waste lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [7.0, 1.4, -1.2],
  text: 'In an emergency the pilots breathe from quick-donning masks supplied by a high-pressure bottle in the avionics bay. For the cabin, chemical oxygen generators sit above each seat row in the passenger service units; if cabin pressure is lost, the masks drop out, and pulling a mask starts the generator for about 15 minutes. Portable bottles for the crew complete the system.',
  facts: [['Cockpit', 'High-pressure bottle, quick-donning masks'], ['Cabin', 'chemical generators, approx. 15 min'], ['Deployment', 'automatic above approx. 4,300 m cabin altitude']],
  parts: ['Crew bottle', 'Quick-donning masks', 'Chemical generators', 'Portable bottles']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.12, 0.12, 0.75, 'x', 6.6, -1.62, 1.15, 16), sph(0.12, 6.975, -1.62, 1.15), sph(0.12, 6.225, -1.62, 1.15)]), mB, null, 'Crew oxygen bottle');
  c.add(tube([V(6.6, -1.62, 1.15), V(5.4, -1.0, 1.25), V(3.6, -0.35, 1.30), V(2.98, 0.02, 1.28), V(3.62 + CKDX, 0.19, OXB_Z)], 0.015), flowMat(c, 0x9be86f, 'oxy'), null, 'Line to the quick-donning masks');
  for (let r = 0; r < 36; r++) { const x = r < 4 ? 5.75 + r * 0.91 : r < 9 ? 9.6 + (r - 4) * 0.737 : r < 22 ? 14.45 + (r - 9) * 0.737 : 25.3 + (r - 22) * 0.737; SIDES.forEach(s => G.push(box(0.18, 0.05, 0.42, x, 1.09, 1.0 * s))); }
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemical oxygen generators in the service units');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [XE + 2.2, YE + 1.9, ZE + 0.3],
  text: 'Each engine has two fire detection loops and two fire bottles in the pylon; the fire push-button isolates the engine from fuel, hydraulics and bleed air, then the fire is extinguished. The APU has its own bottle in the tail. Smoke detectors monitor the cargo holds, lavatories and the avionics bay; one fire bottle can be discharged into the forward or aft cargo hold.',
  facts: [['Engines', '2 bottles per engine'], ['APU', '1 bottle, extinguishes automatically on the ground'], ['Cargo holds', 'Smoke detectors, 1 fire bottle'], ['Lavatories', 'Smoke detectors, extinguisher in the waste bin']],
  parts: ['Engine fire bottles', 'APU fire bottle', 'Cargo hold fire bottle', 'Smoke detectors', 'Extinguishing lines']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { [2.05, 2.55].forEach(s => B.push(sph(0.14, XE + PYD + s, YE + 0.86, ZE * side))); L.push(tube([V(XE + PYD + 2.55, YE + 0.86, ZE * side), V(XE + PYD + 2.05, YE + 0.86, ZE * side), V(XE + 2.75, YE + 1.12, ZE * side), V(XE + 2.2, YE + 1.24, ZE * side), V(XE + 1.3, YE + 1.22, ZE * side), V(XE + 0.9, YE + 1.0, ZE * side + 0.5)], 0.015)); });
  B.push(sph(0.13, 40.3, 0.2, 0.55), sph(0.17, 22.7, -0.82, -0.9));
  L.push(tube([V(22.7, -0.82, -0.9), V(14.0, -0.68, -0.9), V(9.0, -0.68, -0.9)], 0.015), tube([V(22.7, -0.82, -0.9), V(25.0, -0.68, -0.9), V(31.0, -0.68, -0.9)], 0.015), tube([V(40.3, 0.2, 0.55), V(41.3, 0.55, 0.35)], 0.015));
  [8.5, 11.5, 13.8, 25.0, 28.0, 30.5, 33.0].forEach(x => B.push(box(0.12, 0.05, 0.12, x, FLOOR - 0.28, 0)));
  c.add(merge(B), mR, null, 'Fire bottles and smoke detectors');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [9.4, 2.45, 0.3],
  text: 'The weather radar antenna sweeps inside the radome. At the nose, three pitot probes measure total pressure and static ports the ambient pressure; three angle-of-attack sensors and two temperature probes complete the air data for the three ADIRUs. On the top and bottom of the fuselage sit antennas for radio (VHF), transponder (ATC), collision avoidance (TCAS), distance measuring (DME), GPS and the radio altimeters, and the VOR antennas are in the tip of the fin.',
  facts: [['Air data', '3 pitot, 6 static ports, 3 AoA, 2 TAT'], ['Navigation', '3 ADIRU, GPS, VOR, DME, ILS'], ['Radio', '3 VHF, SATCOM optional'], ['Radar', 'Weather radar with windshear warning']],
  parts: ['Weather radar', 'Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'VHF', 'ATC', 'TCAS', 'DME', 'GPS', 'Radio altimeter', 'VOR']
});
/* Luftdatensonden am Bug, Lage nach dem Airbus-Bild: [x, y, Seite]. Staurohre und Temperaturfühler tief am Bug, Anstellwinkelgeber seitlich
   darüber, Statikplatten vorne unter den Frontscheiben und hinter Tür 1. prb liefert Fusspunkt b, Flächennormale n und Kopfpunkt e. */
const PROBES = {
  pitot: [[2.50, -1.74, 1], [2.50, -1.74, -1], [2.92, -1.66, 1]], aoa: [[3.15, -1.13, 1], [3.15, -1.13, -1], [3.52, -1.24, 1]],
  stat: [[1.84, -0.60, 1], [1.84, -0.60, -1], [5.6, -0.2, 1], [5.6, -0.2, -1]], tat: [[2.14, -1.71, 1], [2.14, -1.71, -1]]
};
const prb = (q, h) => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t); return { t, b, n, e: b.clone().addScaledVector(n, h) }; };
const prbPlate = (q, w, h, off) => { const t = tOf(q[0], q[1], q[2]), r = Math.hypot(q[1] - YCF(q[0]), halfW(q[0], q[1])) || 1, dt = h / 2 / r; return gridGeo(range(q[0] - w / 2, q[0] + w / 2, 3), range(t - dt, t + dt, 3), (x, tt) => fpt(x, tt, off)); };
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  const RY = (FT(0.70) + FB(0.70)) / 2;                                   // Antenne mittig im Radom, Sende-Empfänger vor dem Druckschott
  RADAR.position.set(0.90, RY, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.90, -RY, 0); RADAR.add(ri);
  c.add(merge([cyl(0.34, 0.34, 0.03, 'x', 0.68, RY, 0, 32), box(0.22, 0.08, 0.08, 0.80, RY, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.07, 0.34, 0.36, 0.945, RY, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.82, h); s.lineTo(len * 0.5, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A = [];
  [[6.6, top, 0.07, 0.3], [9.4, top, 0.3, 0.5], [13.2, top, 0.08, 0.25], [30.6, top, 0.3, 0.5], [33.5, top, 0.12, 0.3], [8.3, bot, 0.08, 0.32], [12.2, bot, 0.3, 0.5], [9.1, bot, 0.12, 0.2], [27.2, bot, 0.14, 0.25], [13.9, bot, 0.08, 0.4]].forEach(a => A.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A), mW, null, 'Antennas (VHF, ATC, TCAS, DME, ELT, marker)');
  c.add(merge([sph(0.13, 15.0, FT(15.0), 0, 1, 0.28, 1), sph(0.13, 15.7, FT(15.7), 0, 1, 0.28, 1), box(0.3, 0.03, 0.22, 26.0, FB(26.0) - 0.36, 0.32), box(0.3, 0.03, 0.22, 26.0, FB(26.0) - 0.36, -0.32), box(0.3, 0.03, 0.22, 26.7, FB(26.7) - 0.3, 0)]), mA, null, 'GPS antennas and radio altimeters');
  const P = [];
  PROBES.pitot.forEach(q => { const p = prb(q, 0.075); P.push(rod(p.b, p.e, 0.009, 6), cyl(0.008, 0.008, 0.15, 'x', p.e.x - 0.055, p.e.y, p.e.z, 8)); });
  PROBES.tat.forEach(q => { const p = prb(q, 0.05); P.push(rod(p.b, p.e, 0.011, 6), cyl(0.012, 0.012, 0.05, 'x', p.e.x - 0.012, p.e.y, p.e.z, 8)); });
  PROBES.aoa.forEach(q => { const p = prb(q, 0.022), o = p.b.clone().addScaledVector(p.n, -0.004); P.push(rod(o, p.b.clone().addScaledVector(p.n, 0.005), 0.05, 18), rod(p.b, p.e, 0.011, 8), rod(p.e, p.e.clone().add(V(0.075, 0, 0)), 0.006, 6, 0.002)); });
  PROBES.stat.forEach(q => P.push(prbPlate(q, 0.15, 0.12, 0.002)));
  c.add(merge(P), mP, null, 'Pitot probes, angle-of-attack sensors, static ports');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [26.9, 0.7, 17.4],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights on the wing tips and tail and red beacons on top and bottom make the aircraft visible; the beacon runs as soon as an engine is running. Landing lights under the wing roots, taxi and take-off lights on the nose gear, logo lights on the horizontal stabilizer and wing inspection lights complete the set.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'Double flash approx. 1 Hz'], ['Beacon', 'red, top and bottom'], ['Landing light', 'under the wing roots']],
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
    c.add(sph(kind === 'land' ? 0.08 : 0.05, p.x, p.y, p.z), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(p); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.04, 0.04, 0), side); tip.x -= 0.04;
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 2.2, side > 0 ? 'Red navigation light' : 'Green navigation light');
    add(tip.clone().add(V(0.3, 0.03, 0)), 0xffffff, 'strobe', 6, 'Strobe');
    add(sideV(fv(W, 2.9, 0.16, -1.1), side), 0xfff3d6, 'land', 4.5, 'Landing lights');
    add(sideV(fv(HT, 1.5, 0.2, 1.1), side), 0xfff3d6, 'logo', 2.0, 'Logo lights');
    add(V(15.6, 0.6, side * (halfW(15.6, 0.6) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Wing inspection light');
  });
  add(V(LEN + 0.03, sec(LEN).yc + 0.12, 0), 0xffffff, 'nav', 1.8, 'White tail light');
  add(V(LEN + 0.03, sec(LEN).yc - 0.12, 0), 0xffffff, 'strobe', 4.5, 'Tail strobe');
  add(V(21.0, FT(21.0) + 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Upper beacon');
  add(V(27.6, FB(27.6) - 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Lower beacon');
})();
