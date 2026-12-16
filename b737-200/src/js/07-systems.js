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

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [14.15, -0.9, 6.8],
  text: 'Three tanks: main tank 1 in the left wing, main tank 2 in the right wing and the centre tank in the centre wing box; surge tanks lie near the wingtips. In each tank two electric pumps feed the manifold. Normally each main tank supplies its own engine; centre tank fuel is used first because its pumps deliver higher pressure. A crossfeed valve connects both sides, and the APU draws fuel via a line to the tail. Refuelling is under pressure at a connection under the right wing. The Advanced could be fitted with auxiliary tanks in the cargo hold.',
  facts: [['Capacity Advanced', 'approx. 19,530 L (5,160 US gal), depending on version'], ['Main tanks', 'approx. 5,670 L each'], ['Centre tank', 'approx. 8,190 L'], ['Pumps', '2 per tank, electric'], ['Refuelling', 'Pressure refuelling under the right wing']],
  parts: ['Main tanks 1 and 2', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Engine feed lines', 'Crossfeed valve', 'APU line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Centre tank'], [SB + 0.03, 12.45, 'Main tank'], [12.5, 13.3, 'Vent tank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.6), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(2.4, 0.2, -0.75, side);
    PIPE.feed.push(tube([pump, onW(ZE - 0.4, 0.18, -0.7, side), onW(ZE, 0.16, -0.6, side), engP(2.2, 0.62, 0, side), engP(2.0, 0.3, 0.6, side), engP(1.9, -0.25, 0.55, side), engP(1.95, -0.45, 0.15, side)], 0.03));
    P.push(cyl(0.065, 0.065, 0.18, 'x', pump.x, pump.y, pump.z, 12), cyl(0.065, 0.065, 0.18, 'x', pump.x + 0.3, pump.y, pump.z, 12));
    L.push(tube([onW(1.0, 0.2, -0.75, side), onW(2.1, 0.2, -0.75, side)], 0.028));                    // Mitteltankpumpe -> Sammelleitung
  });
  L.push(tube([onW(2.4, 0.2, -0.75, 1).setZ(1.7), V(12.75, -1.62, 0.55), V(12.75, -1.62, -0.55), onW(2.4, 0.2, -0.75, -1).setZ(-1.7)], 0.028));   // Querspeiseleitung
  L.push(tube([V(12.75, -1.62, 0.55), V(13.55, -1.55, 0.95), V(17.55, -1.45, 0.95), V(22.52, -1.0, 0.8), V(24.58, -0.4, 0.5), V(26.84, 0.25, 0.2), V(27.49, 0.4, 0.1)], 0.02));   // APU-Leitung
  const rc = onW(7.6, 0.22, -1, -1);
  L.push(tube([rc, onW(6.2, 0.35, -0.6, -1), onW(1.6, 0.35, -0.6, -1), onW(1.6, 0.35, -0.6, 1), onW(8.0, 0.35, -0.6, 1)], 0.028));                      // Betankungsleitung
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.36, 0.08, 0.28, rc.x, rc.y - 0.03, rc.z), cyl(0.11, 0.11, 0.2, 'z', 11.2, -1.62, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, crossfeed valve, refuelling coupling');
})();

/* ====================== HYDRAULIK: SYSTEM A, SYSTEM B, STANDBY ====================== */
/* Stellzylinder-Positionen je Verbraucher und System (0 = A, 1 = B, 2 = Standby) */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(0, onW(11.4, 0.70, 0, side)); add(1, onW(12.6, 0.70, 0, side));                                          // Querruder: Kraftsteuereinheiten A und B
    [[0, 0], [1, 0], [2, 0], [3, 1]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.03, 0.4), side)); });   // Spoiler
    add(1, sideV(fv(W, (SLAT_S[0][0] + SLAT_S[0][1]) / 2, 0.08, 0), side)); add(1, sideV(fv(W, (KRUEGER_S[0][0] + KRUEGER_S[0][1]) / 2, 0.1, -0.6), side));   // Vorderkante
  });
  add(0, fv(HT, 0.5, 0.66, 0)); add(1, fv(HT, 0.5, 0.66, 0).add(V(0, 0, -1.0)));                                  // Höhenruder: zwei Einheiten am Drehrohr
  [0, 1, 2].forEach(k => add(k, fv(VT, 1.3 + k * 0.9, 0.66, 0), 'y'));                                            // Seitenruder A, B, Standby
})();
const HYD = [
  { id: 'hyd_g', name: 'Hydraulic system A', short: 'A', col: 0x3fbf5f, k: 0,
    text: 'System A is supplied by two engine-driven pumps, one on each JT8D. It operates the landing gear and nose wheel steering, the ground spoilers and one pair of flight spoilers, together with system B the ailerons, elevators and rudder, plus the thrust reversers and the alternate brakes. If an engine fails, the pump on the other one keeps the system going.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', '2 engine-driven pumps (EDP)'], ['Users', 'Landing gear, nose wheel steering, ground spoilers, flight spoilers, control surfaces, thrust reversers, alternate brakes'], ['Reservoir', 'in the main gear well, pressurised with bleed air']],
    parts: ['Engine-driven pumps', 'Reservoir', 'Lines', 'Power control units'] },
  { id: 'hyd_b', name: 'Hydraulic system B', short: 'B', col: 0x4d7dff, k: 1,
    text: 'System B has two electric pumps, powered by the engine generators or the APU. It supplies the flaps (via a hydraulic motor), Krueger flaps and slats, the second pair of flight spoilers, together with A the ailerons, elevators and rudder, the normal brakes and the autopilot. Because the pumps are electric, system B can be checked on the ground without engines running.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', '2 electric pumps (EMDP)'], ['Users', 'Flaps, leading edges, flight spoilers, control surfaces, normal brakes, autopilot']],
    parts: ['Electric pumps', 'Reservoir', 'Flap drive', 'Lines', 'Power control units'] },
  { id: 'hyd_y', name: 'Standby hydraulics', short: 'Standby', col: 0xffd23f, k: 2,
    text: 'The standby system is the fallback. An electric pump with its own reservoir (topped up from system B) drives the standby unit on the rudder and, when needed, fully extends the leading edge devices; on later -200s it also supplies the thrust reversers. If A and B fail, the pilots fly the ailerons and elevators mechanically via cables (manual reversion), and the rudder via the standby hydraulics.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pump', '1 electric pump'], ['Users', 'Standby rudder, leading edges (extend only), thrust reversers'], ['Switching on', 'STBY RUD or ALTERNATE FLAPS switch']],
    parts: ['Electric pump', 'Reservoir', 'Lines', 'Standby rudder unit'] }
];
const RAT = { g: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulics ' + h.short, cat: 'Systems', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [16.15, -0.85 - h.k * 0.22, -1.3 + h.k * 1.3] });
  const k = h.k, zr = [0.55, 0.12, -0.5][k], res = V(16.15, -1.25, zr), L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  const yk = -1.32 + 0.05 * k, zk = -0.12 + 0.12 * k;                       // Hauptstrang im Rumpf unter dem Boden
  if (k < 2) SIDES.forEach(side => {
    const pts = [res, V(15.95, yk, zk * 0.5 + 0.3 * side), onW(2.3, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)];
    stepsBy(3.0, 12.8, 0.9).forEach(s => pts.push(onW(s, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)));
    L.push(tube(pts, 0.024));
  });
  L.push(tube([res, V(17.15, yk, zk), V(22.52, yk + 0.05, zk), V(24.42, -0.6, zk), V(26.68, 0.2, zk * 0.6)], 0.024));             // nach hinten
  if (k < 2) SIDES.forEach(side => L.push(tube([V(26.68, 0.2, zk * 0.6), sideV(fv(HT, 0.4, 0.6, 0), side), sideV(fv(HT, 1.0, 0.64, 0), side)], 0.018)));
  L.push(tube([V(26.68, 0.2, zk * 0.6), V(27, 0.9, zk * 0.4), fv(VT, 1.0, 0.6, 0.15 * (k - 1)), fv(VT, 1.3 + k * 0.9, 0.62, 0.15 * (k - 1))], 0.018));
  ACT[k].forEach(a => P.push(cyl(0.04, 0.04, 0.3, a.ax, a.p.x - (a.ax === 'x' ? 0.1 : 0), a.p.y, a.p.z, 10)));
  if (k === 0) {                                                          // Triebwerkspumpen beider Triebwerke, Fahrwerk, Bugradlenkung
    SIDES.forEach(side => {
      const edp = engP(1.95, -0.5, -0.22, side);
      L.push(tube([edp, engP(2.3, -0.1, 0.6, side), engP(2.7, 0.6, 0.12, side), onW(ZE + 0.1, 0.66, -0.4, side)], 0.022));
      P.push(cyl(0.09, 0.09, 0.22, 'x', edp.x, edp.y, edp.z, 12));
      L.push(tube([res, V(15.85, -1.3, 0.9 * side), V(15.55, -1.4, 2.2 * side)], 0.02));
    });
    L.push(tube([res, V(14.55, yk, 0.3), V(6.9, yk + 0.12, 0.3), V(GEAR.NP.x + 0.15, -0.95, 0.15)], 0.02));
  }
  if (k === 1) {                                                          // Elektropumpen, Klappenantrieb, Normalbremsen
    P.push(cyl(0.09, 0.09, 0.28, 'x', 14.25, -1.45, 0.38, 12), cyl(0.09, 0.09, 0.28, 'x', 14.25, -1.45, -0.18, 12));
    P.push(cyl(0.08, 0.08, 0.26, 'y', 13.4, -1.0, 0.0, 12));
    SIDES.forEach(side => L.push(tube([res, V(16.05, -1.35, 0.8 * side), V(15.65, -1.5, 2.0 * side)], 0.018)));
  }
  if (k === 2) {                                                          // Standby-Pumpe und eigener Behälter
    P.push(cyl(0.085, 0.085, 0.26, 'x', 15.1, -1.5, -0.75, 12));
    L.push(tube([res, V(16.65, -1.5, -0.75)], 0.018));
    SIDES.forEach(side => L.push(tube([res, V(14.75, -1.2, 0.6 * side), onW(2.3, 0.1, -0.5, side), onW(5.5, 0.06, -0.3, side)], 0.016)));
  }
  P.push(cyl(0.17, 0.17, 0.42, 'y', res.x, res.y, res.z, 18));
  c.add(merge(L), mL, null, 'Lines');
  c.add(merge(P), mC, null, 'Reservoirs, pumps, actuators');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrics and avionics bay', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [5.03, -1.0, 1.1],
  text: 'On each engine a constant speed drive (CSD) drives a generator for 115 V AC at 400 Hz; a third sits on the APU. The two sides run separately (split bus system): each generator feeds its own busbar, and a bus transfer takes over on failure. Transformer rectifiers produce 28 V DC. Battery and static inverter supply the most important instruments in an emergency. The equipment racks stand in the electronics bay under the forward cabin floor, accessible through a hatch behind the nose gear; on the ground an external power receptacle at the lower right of the nose feeds in.',
  facts: [['Generators', '2 × approx. 40 kVA on the engines (CSD), 1 on the APU'], ['Alternating current', '115 V, 400 Hz, separate sides'], ['Direct current', '28 V via transformer rectifiers'], ['Batterie', 'Nickel-Cadmium, 22 Ah'], ['Emergency supply', 'Battery and static inverter']],
  parts: ['Electronics bay', 'Batterie', 'Generator cables', 'Wiring bundles', 'External power receptacle']
});
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  [4.95, 5.45, 5.95].forEach(xx => SIDES.forEach(side => R.push(rbox(0.5, 0.8, 0.42, 0.02, xx, -1.15, 0.62 * side))));
  c.add(merge(R), mR, null, 'Equipment racks in the electronics bay');
  c.add(merge([rbox(0.28, 0.22, 0.22, 0.02, 3.75, -1.62, 0.16), rbox(0.28, 0.2, 0.2, 0.02, 3.75, -1.62, -0.16)]), mB, null, 'Battery and static inverter');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(1.6, -0.55, 0.25, side), engP(1.8, 0.0, 0.62, side), engP(2.4, 0.62, -0.05, side), onW(ZE, 0.2, 0.25, side), onW(2.2, 0.22, 0.3, side), V(11.95, -0.8, 1.45 * side), V(6.9, -0.8, 1.45 * side), V(5.97, -1.0, 0.85 * side)], 0.028));
  });
  L.push(tube([V(28.29, 0.5, -0.15), V(26.84, 0.0, -0.55), V(24.26, -0.7, -1.35), V(12.55, -0.8, -1.5), V(6.9, -0.82, -1.45), V(5.97, -1.0, -0.9)], 0.028));
  L.push(tube([V(2.85, FB(2.85) + 0.06, -0.35), V(3.2, -1.4, -0.55), V(3.6, -1.3, -0.6)], 0.028));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(box(0.26, 0.05, 0.18, 2.85, FB(2.85) + 0.04, -0.35), mB, null, 'External power receptacle');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [13.15, -0.7, 3.0],
  text: 'The JT8D delivers compressed air from the high-pressure compressor, normally from the 8th stage, at low thrust from the 13th stage. Ducts along the front spar lead it into the fuselage. An isolation valve couples both sides; the APU and a ground connection can feed in. The air supplies the two air conditioning packs, the slat anti-ice, the engine starters and the pressurisation of the hydraulic reservoirs.',
  facts: [['Extraction', 'HP compressor, 8th and 13th stage'], ['Users', 'Air conditioning, wing anti-ice, starters, hydraulic reservoirs'], ['Coupling', 'Isolation valve'], ['Supply', 'Engines, APU, ground cart']],
  parts: ['Bleed valves', 'Ducts along the front spar', 'Isolation valve', 'APU line', 'Anti-ice ducts', 'Ground connection']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const p = [engP(2.2, 0.38, -0.25, side), engP(2.6, 0.62, 0, side), engP(2.95, 0.68, 0, side)];
    stepsBy(ZE - 0.3, 1.3, 0.7).forEach(s => p.push(onW(s, 0.11, 0.1, side)));
    p.push(V(11.85, -1.3, 0.7 * side), V(11.75, -1.55, 0.55 * side));
    L.push(tube(p, 0.05));
    const wai = [onW(ZE + 0.6, 0.11, 0.1, side)]; stepsBy(5.0, 13.6, 0.7).forEach(s => wai.push(onW(s, 0.06, 0, side)));
    L.push(tube(wai, 0.026));
    P.push(rbox(0.3, 0.16, 0.22, 0.03, XE + 2.4, YE + 0.5, (ZE - 0.2) * side));
  });
  L.push(tube([V(11.75, -1.55, 0.55), V(11.75, -1.55, -0.55)], 0.05));
  L.push(tube([V(28.13, 0.4, 0.0), V(27, 0.0, 0.7), V(24.18, -0.8, 0.9), V(17.55, -1.25, 0.9), V(12.55, -1.45, 0.62), V(11.75, -1.55, 0.55)], 0.045));
  c.add(merge(L), mD, null, 'Bleed ducts');
  P.push(cyl(0.1, 0.1, 0.26, 'z', 10.2, -1.55, 0, 14), box(0.22, 0.14, 0.22, 11.0, -2.0, 0.4));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Bleed valves, isolation valve, ground connection');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [11.95, -2.1, 1.3],
  text: 'Two air conditioning packs in the air conditioning bay under the centre wing cool the bleed air with ram air and a cooling turbine (air cycle machine). The air goes into a mix chamber, rises in the side walls and flows via the ceiling ducts into the cabin; the cockpit has its own duct. The outflow valve at the rear right controls the cabin pressure; the early -200s had pneumatic-electric pressure control with manual operation as a fallback.',
  facts: [['Packs', '2 air cycle machines'], ['Position', 'Air conditioning bay under the centre wing'], ['Cabin altitude', 'max. approx. 2,400 m (8,000 ft)'], ['Differential pressure', 'up to approx. 7.5 psi']],
  parts: ['Pack left and right', 'Ram air inlets', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(1.3, 0.34, 0.52, 0.05, 10.65, -1.92, 0.95 * side), cyl(0.16, 0.16, 0.3, 'z', 10.2, -1.92, 0.95 * side, 16));
    L.push(tube([V(11.75, -1.55, 0.55 * side), V(12.35, -1.78, 0.95 * side)], 0.06));
    L.push(tube([V(11.6, -1.78, 0.95 * side), V(11.07, -1.45, 0.55 * side), V(10.66, -1.2, 0.25 * side)], 0.08));
    L.push(tube([V(10.66, -1.2, 0), V(10.77, -1.0, 1.15 * side), V(10.89, -0.3, 1.66 * side), V(10.95, 0.9, 1.63 * side), V(11.01, 1.78, 0.6 * side)], 0.08));
    L.push(tube([V(5.4, 1.82, 0.5 * side), V(23.45, 1.82, 0.5 * side)], 0.06, { dens: 0.6 }));
  });
  U.push(cyl(0.28, 0.28, 0.5, 'y', 9.2, -1.2, 0, 20));
  L.push(tube([V(10.66, -1.2, 0), V(6.9, -0.75, -0.15), V(3.0, -0.75, -0.15), V(2.45, -0.1, -0.15)], 0.06));
  const ov = fpt(21.6, tOf(21.6, -1.0, -1), 0.012); U.push(rbox(0.42, 0.26, 0.06, 0.02, ov[0], ov[1], ov[2]));
  c.add(merge(U), mU, null, 'Packs, mix chamber, outflow valve');
  c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc9b58a, clip: true, anchor: [27.97, 0.75, 0.6],
  text: 'In the tail cone, behind a firewall, sits a small AiResearch GTCP85 gas turbine. On the ground it supplies electricity via its own generator and bleed air for air conditioning and engine starting. In flight on the -200 it may usually only supply electricity and may only be started at low altitude. Air enters through an inlet on the tail cone, and the exhaust leaves at the rear.',
  facts: [['Type', 'AiResearch (Garrett) GTCP85-129'], ['Generator', 'approx. 40 kVA'], ['Fire protection', 'Firewall, own fire bottle'], ['Take-off', 'Battery and DC starter']],
  parts: ['Gas turbine', 'Gearbox', 'Generator', 'Air intake with flap', 'Exhaust pipe', 'Firewall']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const XF = 27.16, sF = sec(XF);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(XF, t, -0.03); return [XF, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Firewall');
  c.add(merge([cyl(0.24, 0.27, 1.0, 'x', 28.09, 0.5, 0, 24), rbox(0.42, 0.3, 0.4, 0.05, 27.53, 0.3, 0), cyl(0.13, 0.13, 0.3, 'x', 27.41, 0.32, 0.24, 14)]), mA, null, 'Gas turbine, gearbox, generator');
  const end = sec(FLEN);
  c.add(merge([tube([V(28.49, 0.5, 0), V(29.1, 0.52, 0), V(FLEN - 0.01, end.yc, 0)], 0.12, { rs: 14 }), tube([V(27.65, FB(27.65) + 0.08, -0.05), V(27.69, 0.05, -0.05), V(27.77, 0.3, 0)], 0.11, { rs: 12 })]), mE, null, 'Exhaust pipe and air intake');
  const h0 = V(27.49, FB(27.49) - 0.005, 0), p = pivot(c.g, h0.clone().add(V(0, 0, -0.2)), h0.clone().add(V(0, 0, 0.2)), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(27.49, 27.94, 0.09), [-0.15, 0.15], (x, z) => [x, FB(x) - 0.008, z], { flip: true }), c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'Inlet flap');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [22.08, -0.9, 1.0],
  text: 'A potable water tank at the rear under the cabin floor supplies the galleys and wash basins; compressed air pushes the water through the lines. The lavatories of the 737-200 are recirculating toilets: each has its own tank with chemicals that filters and reuses the flushing water and is emptied on the ground via a connection.',
  facts: [['Potable water', 'approx. 110 L'], ['Toilets', 'Recirculating flush with its own tank'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Potable water tank', 'Toilet tanks', 'Lines', 'Service connections']
});
(function () {
  c.add(merge([cyl(0.24, 0.24, 0.9, 'x', 21.0, -1.25, 0.42, 18), cyl(0.16, 0.16, 0.5, 'x', 21.35, -0.75, -1.0, 14), cyl(0.16, 0.16, 0.5, 'x', 21.35, -0.75, 1.0, 14), cyl(0.16, 0.16, 0.5, 'x', 4.85, -0.75, 1.05, 14)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Potable water tank and toilet tanks');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(21.7, -1.2, 0.42), V(15.55, -0.66, 0.45), V(6.9, -0.66, 0.45), V(5.56, -0.45, -1.05)], 0.018), tube([V(21.7, -1.2, 0.42), V(23.12, -0.6, 0.6), V(23.77, -0.45, 0.3)], 0.018), tube([V(22.26, -1.2, 0.2), V(22.39, -0.6, 1.0)], 0.018)]), mL, null, 'Water lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [5.73, 1.4, -1.1],
  text: 'In an emergency the pilots breathe from masks supplied by a high-pressure cylinder. For the cabin, chemical oxygen generators sit above the seat rows in the service units; if cabin pressure is lost, the masks drop out, and pulling on a mask starts the generator for about 12 minutes. On the first -200s cabin oxygen still came from cylinders via a distribution network. In addition there are portable cylinders for the crew.',
  facts: [['Cockpit', 'High-pressure cylinder, masks'], ['Cabin', 'chemical generators, approx. 12 min'], ['Deployment', 'automatic above approx. 4,300 m cabin altitude']],
  parts: ['Crew bottle', 'Masks', 'Chemical generators', 'Portable bottles']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.11, 0.11, 0.65, 'x', 5.0, -1.45, 1.0, 16), sph(0.11, 5.325, -1.45, 1.0), sph(0.11, 4.675, -1.45, 1.0)]), mB, null, 'Crew oxygen bottle');
  c.add(tube([V(5.73, -1.45, 1.0), V(4.79, -0.9, 1.15), V(2.9, -0.45, 1.0), V(2.4, 0.15, 0.8)], 0.014), flowMat(c, 0x9be86f, 'oxy'), null, 'Line to the masks');
  const rows = []; for (let r = 0; r < 3; r++) rows.push(6.15 + r * 0.97); [[9.15, 4], [12.45, 1], [14.0, 10]].forEach(z => { for (let r = 0; r < z[1]; r++) rows.push(z[0] + r * 0.787); });
  rows.forEach(x => SIDES.forEach(s => G.push(box(0.17, 0.05, 0.4, x, 1.07, 0.96 * s))));
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemical oxygen generators in the service units');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [16.15, -0.6, 1.0],
  text: 'Each engine has a fire detection loop. Two fire extinguisher bottles in the main gear well can be discharged into either the left or the right engine: pulling the fire handle isolates the engine from fuel, hydraulics, bleed air and generator, turning it discharges a bottle, and the second remains ready as a reserve. The APU has its own bottle in the tail. The cargo holds of the -200 were originally sealed compartments without an extinguishing system (class D), in which a fire is starved of oxygen.',
  facts: [['Engines', '2 bottles, either left or right'], ['APU', '1 bottle in the tail'], ['Cargo holds', 'Class D, without extinguishing system (originally)'], ['Controls', 'Fire handles on the pedestal']],
  parts: ['Engine fire bottles', 'APU fire bottle', 'Extinguishing lines', 'Fire detection loops']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { B.push(sph(0.13, 16.35, -1.0, 0.28 * side)); L.push(tube([V(16.35, -1.0, 0.28 * side), V(14.95, -1.05, 1.2 * side), onW(2.4, 0.2, 0.3, side), onW(ZE, 0.18, 0.3, side), engP(2.4, 0.62, 0, side), engP(1.9, 0.35, 0.55, side)], 0.014)); });
  B.push(sph(0.11, 27.0, 0.3, 0.45));
  L.push(tube([V(27, 0.3, 0.45), V(27.73, 0.5, 0.3)], 0.014));
  c.add(merge(B), mR, null, 'Fire extinguisher bottles');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [7.84, 2.35, 0.3],
  text: 'The weather radar antenna sweeps inside the radome. At the nose, pitot probes measure total pressure and static ports the ambient pressure; they feed the airspeed indicators and altimeters directly via lines, on later -200s via an air data computer. Two angle-of-attack vanes control the stall warning with the stick shaker. On the top and bottom are antennas for radio (VHF), transponder (ATC), distance measuring (DME), marker and the radio altimeters, with the VOR antenna in the tip of the fin. GPS and TCAS did not exist originally; they were retrofitted later.',
  facts: [['Air data', 'Pitot and static ports, total temperature'], ['Stall warning', '2 angle-of-attack vanes, stick shaker'], ['Navigation', 'VOR/ILS, ADF, DME, marker; option INS or Doppler'], ['Radio', '2 VHF, HF']],
  parts: ['Weather radar', 'Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'VHF', 'ATC', 'DME', 'ADF', 'Marker', 'Radio altimeter', 'VOR']
});
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.82, -0.3, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.82, 0.3, 0); RADAR.add(ri);
  c.add(merge([cyl(0.29, 0.29, 0.03, 'x', 0.62, -0.3, 0, 32), box(0.2, 0.07, 0.07, 0.72, -0.3, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.12, 0.42, 0.32, 1.31, -0.35, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.82, h); s.lineTo(len * 0.5, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A = [];
  [[5.5, top, 0.07, 0.3], [7.8, top, 0.28, 0.48], [10.4, top, 0.08, 0.25], [21.0, top, 0.28, 0.48], [6.8, bot, 0.08, 0.3], [8.7, bot, 0.28, 0.48], [7.4, bot, 0.12, 0.2], [19.4, bot, 0.12, 0.22], [9.6, bot, 0.08, 0.36]].forEach(a => A.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A), mW, null, 'Antennas (VHF, ATC, DME, ADF, marker)');
  c.add(merge([box(0.3, 0.03, 0.22, 19.0, FB(19.0) - 0.01, 0.32), box(0.3, 0.03, 0.22, 19.0, FB(19.0) - 0.01, -0.32), sph(0.16, 12.45, FT(12.45), 0, 1.6, 0.22, 0.9)]), mA, null, 'Radio altimeter antennas and ADF loop antenna');
  const P = [];
  [[2.75, 0.20, 1], [2.75, 0.20, -1], [2.9, -0.15, 1]].forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t).multiply(V(1, 1, 1));
    const e = b.clone().addScaledVector(n, 0.13);
    P.push(rod(b, e, 0.016, 6), cyl(0.012, 0.012, 0.24, 'x', e.x - 0.11, e.y, e.z, 8));
  });
  SIDES.forEach(side => { const b = fv3(3.35, tOf(3.35, -0.30, side), 0.035); P.push(box(0.12, 0.03, 0.02, b.x, b.y, b.z)); const s2 = fv3(5.25, tOf(5.25, -0.2, side), 0.002); P.push(cyl(0.045, 0.045, 0.01, 'z', s2.x, s2.y, s2.z, 12)); });
  c.add(merge(P), mP, null, 'Pitot probes, angle-of-attack sensors, static ports');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [18.35, 0.5, 14.2],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights at the wingtips and tail and red anti-collision beacons on the top and bottom make the aircraft visible. Landing lights in the wing root leading edge (on many -200s also retractable ones under the fuselage), taxi light on the nose gear, logo lights and wing inspection lights complete the equipment.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'Strobes at tips and tail'], ['Beacon', 'red, top and bottom'], ['Landing light', 'Wing root leading edge, partly retractable']],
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
    add(sideV(fv(W, 2.2, 0.01, -0.2), side), 0xfff3d6, 'land', 4.5, 'Landing lights');
    add(sideV(fv(HT, 1.2, 0.2, 1.1), side), 0xfff3d6, 'logo', 2.0, 'Logo lights');
    add(V(10.77, 0.55, side * (halfW(10.77, 0.55) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Wing inspection light');
  });
  add(V(FLEN + 0.03, sec(FLEN).yc + 0.12, 0), 0xffffff, 'nav', 1.8, 'White tail light');
  add(V(FLEN + 0.03, sec(FLEN).yc - 0.12, 0), 0xffffff, 'strobe', 4.5, 'Tail strobe');
  add(V(14.75, FT(14.75) + 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Upper beacon');
  add(V(18.35, FB(18.35) - 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Lower beacon');
})();
