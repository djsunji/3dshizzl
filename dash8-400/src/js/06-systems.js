/* ====================== SYSTEME: LEITUNGEN, BEHÄLTER, GERÄTE ======================
   Leitungen tragen eine Streifentextur, deren Versatz die Strömung zeigt (uv.x = Bogenlänge in m). */
const FLOWS = {};
function flowMat(c, key, col) {
  if (!FLOWS[key]) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, 64, 8); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(0, 0, 26, 8);
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 0.7, 1); t.encoding = T.sRGBEncoding;
    FLOWS[key] = { tex: t, on: false, sp: 1 };
  }
  const m = c.m(col, { metal: 0.2, rough: 0.45, map: FLOWS[key].tex, glow: col, gi: 0.18 });
  return m;
}
const P3 = a => V(a[0], a[1], a[2]);
const WR = f => WLE + f * WCR;                                   // x bei Tiefenanteil f an der Flügelwurzel
const finX = (h, f) => VT.le(h) + f * VT.ch(h);                    // x auf der Seitenflosse in Höhe h
const wpt = (s, f, side, dy) => { const p = foilPt(W, s, f, true, side); const q = foilPt(W, s, f, false, side); return [p[0], (p[1] + q[1]) / 2 + (dy || 0), p[2]]; };

/* ---------- Struktur (nur im Röntgen- und Strukturbild) ---------- */
c = comp({
  id: 'struktur', label: false, name: 'Frames, spars, ribs', short: 'Structure', cat: 'Structure', ata: '53', color: 0x9fb0bf, recv: true, anchor: [8, 1.2, -1.2],
  text: 'Under the skin, ring frames (about every 50 cm) and longitudinal stringers carry the fuselage. The pressure in the cabin is closed off by the forward and aft pressure bulkheads. In the wing, the front and rear spars with the ribs and the skins form a box that takes bending and torsion and also serves as a tank.',
  facts: [['Frame spacing', 'approx. 0.5 m'], ['Pressure bulkheads', 'forward behind the radome, aft behind the baggage compartment'], ['Wing box', 'Front spar approx. 15%, rear spar approx. 62% of chord']],
  parts: ['Ring frames', 'Pressure bulkheads', 'Front spar', 'Rear spar', 'Ribs', 'Cabin floor beams']
});
(function () {
  const m = c.m(0x9fb0bf, { metal: 0.5, rough: 0.5 }), mb = c.m(0x7f8f9e, { metal: 0.4, rough: 0.55, op: 0.55 });
  const frames = [];
  for (let x = 1.592; x < FLEN - 0.4; x += 0.512) frames.push(tube(range(-PI / 2, 3 * PI / 2, 48).map(t => fpt(x, t, -0.03)), 0.022, { rs: 4, tension: 0 }));
  c.add(merge(frames), m, null, 'Ring frame');
  /* Druckwände */
  const bulk = x => { const g = gridGeo(range(0, 1, 6), range(0, TAU, 40), (r, t) => { const p = fpt(x, t - PI / 2, -0.04); return [x, lerp(sec(x).yc, p[1], r), p[2] * r]; }); return g; };
  c.add(bulk(RADX + 0.04), mb, null, 'Forward pressure bulkhead'); c.add(bulk(24.9), mb, null, 'Aft pressure bulkhead');
  SIDES.forEach(side => {
    [0.15, 0.62].forEach(f => c.add(gridGeo(stepsBy(0.2, SR - 0.1, 0.4), [0, 1], (s, v) => { const a = foilPt(W, s, f, false, side), b = foilPt(W, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; }), m, null, f < 0.3 ? 'Front spar' : 'Rear spar'));
    const ribs = []; for (let s = 1.4; s < SR - 0.1; s += 0.55) ribs.push(wingRib(W, s, 0.15, 0.62, side));
    c.add(merge(ribs), m, null, 'Rib');
  });
})();

/* ---------- Kraftstoff ---------- */
const FUEL = { plane: new T.Plane(V(0, -1, 0), 1.75) };
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9f1c, recv: true, anchor: [15.0, 1.75, 8.0],
  text: 'The fuel is in two wing tanks built as integral tanks between the front and rear spars. Each tank has a collector bay inboard at the nacelle, which ejector pumps keep full at all times. From there an electric auxiliary pump feeds the engine, where the engine-driven pump and the FMU meter the quantity. Via the crossfeed line one tank can supply both engines, and a transfer line balances uneven tank contents. Refuelling is by pressure refuelling at the right nacelle.',
  facts: [['Contents', '5318 kg (approx. 6526 l)'], ['Tanks', '2 wing tanks with collector bay'], ['Pumps', 'Ejector pumps, electric auxiliary pumps, engine pump'], ['Crossfeed', 'Crossfeed valve'], ['Refuelling', 'Pressure refuelling right nacelle']],
  parts: ['Wing tank left', 'Wing tank right', 'Collector bays', 'Auxiliary pumps', 'Crossfeed line', 'Lines to the engine']
});
(function () {
  const mF = c.m(0xff9f1c, { metal: 0.1, rough: 0.5, op: 0.55 }); mF.userData.fuel = true; mF.clippingPlanes = [FUEL.plane];
  const mC = c.m(0xffb84d, { metal: 0.1, rough: 0.5, op: 0.7 }); mC.userData.fuel = true; mC.clippingPlanes = [FUEL.plane];
  const mL = flowMat(c, 'fuel', 0xff9f1c);
  const tank = (s0, s1, side, k) => { const g = wingSurf({ le: W.le, ch: W.ch, y: W.y, tw: W.tw, th: s => W.th(s) * k, cam: W.cam, tip: 99 }, s0, s1, 0.60, 0.35, side, 0.17); return merge([g, wingRib(W, s0, 0.17, 0.6, side).scale(1, 1, 1), wingRib(W, s1, 0.17, 0.6, side)]); };
  SIDES.forEach(side => {
    c.add(tank(1.3, 12.6, side, 0.86), mF, null, side > 0 ? 'Wing tank left' : 'Wing tank right');
    c.add(tank(3.85, 5.0, side, 0.9), mC, null, 'Collector bay');
    const pump = wpt(4.4, 0.45, side, -0.12);
    c.add(cyl(0.07, 0.07, 0.18, 'y', pump[0], pump[1], pump[2], 12), c.m(0x6d757d, { metal: 0.7, rough: 0.35 }), null, 'Electric auxiliary pump');
    c.add(tube([pump, [pump[0] - 0.5, YP + 0.38, ZN * side], [XC + 1.0, YC + 0.46, ZN * side + 0.15 * side], [XC + 0.9, YC - 0.22, ZN * side + 0.12 * side]], 0.03, { rs: 6 }), mL, null, 'Line to the engine');
    c.add(tube([wpt(9.5, 0.3, side, -0.05), wpt(6.5, 0.32, side, -0.05), wpt(4.6, 0.35, side, -0.08)], 0.02, { rs: 6 }), mL, null, 'Ejector pump line');
  });
  c.add(tube([wpt(4.3, 0.5, 1, -0.1), wpt(1.2, 0.52, 1, -0.12), wpt(1.2, 0.52, -1, -0.12), wpt(4.3, 0.5, -1, -0.1)], 0.028, { rs: 6 }), mL, null, 'Crossfeed line');
  const cf = wpt(0.1, 0.52, 1, -0.12); c.add(sph(0.07, cf[0], cf[1], 0), c.m(0xe0e4e8, { metal: 0.7, rough: 0.3 }), null, 'Crossfeed valve');
})();

/* ---------- Hydraulik: Systeme 1, 2 und 3 ---------- */
const HYDC = { h1: 0x3d8bff, h2: 0x2fbf71, h3: 0xb070ff };
function hydComp(id, nm, col, txt, facts, parts, anchor, build) {
  c = comp({ id, name: nm, short: nm.replace('Hydraulics ', 'Hyd '), cat: 'Systems', ata: '29', color: col, recv: true, anchor, text: txt, facts, parts });
  const mL = flowMat(c, id, col), mD = c.m(col, { metal: 0.5, rough: 0.35 }), mG = c.m(0x8c949c, { metal: 0.7, rough: 0.3 });
  build(mL, mD, mG);
}
hydComp('hyd1', 'Hydraulics no. 1', HYDC.h1,
  'System no. 1 is supplied by the pump on the left engine (EDP, 3000 psi, variable delivery). It supplies the flaps, the wheel brakes with anti-skid, the inboard roll spoilers, the lower rudder actuator, the outboard elevator actuators and the power transfer unit (PTU). If the pressure drops below 2100 psi, a priority valve shuts off flaps and PTU so that the control surfaces keep enough pressure. An electric standby pump serves as a backup.',
  [['Pressure', '3000 psi'], ['Pump', 'EDP left engine + AC standby pump'], ['Users', 'Flaps, brakes, inboard spoilers, lower rudder, outboard elevator, PTU'], ['Contents', 'approx. 8 US qt']],
  ['Engine pump left', 'Reservoir', 'Standby pump', 'Priority valve', 'Flap drive'], [XC + 0.8, YC - 0.75, ZN + 0.9],
  (mL, mD, mG) => {
    const z0 = ZN, pump = [XC + 0.78, YC - 0.40, z0 - 0.25], res = [XP + 4.40, YP + 0.42, z0 - 0.22], pdu = [WR(0.78), 1.40, 0];
    c.add(cyl(0.08, 0.08, 0.22, 'x', pump[0], pump[1], pump[2], 14), mD, null, 'Engine-driven pump (EDP) left');
    c.add(rbox(0.36, 0.30, 0.24, 0.06, res[0], res[1], res[2]), mD, null, 'Reservoir system 1');
    c.add(cyl(0.07, 0.07, 0.2, 'x', XP + 4.95, YP - 0.32, z0 - 0.28, 12), mG, null, 'Standby pump');
    c.add(rbox(0.4, 0.22, 0.4, 0.05, pdu[0], pdu[1], 0), mG, null, 'Flap drive (PDU)');
    c.add(tube([pump, [XC + 1.5, YC + 0.46, z0 - 0.30], [XP + 3.6, YP + 0.55, z0 - 0.27], res], 0.025), mL, null, 'Pressure line');
    c.add(tube([res, [res[0] - 0.25, 1.50, z0 - 0.35], [WR(0.74), 1.52, 2.0], [pdu[0], pdu[1], 0.4]], 0.025), mL, null, 'Line to the flap drive');
    SIDES.forEach(side => c.add(tube([[pdu[0], pdu[1], 0.3 * side], wpt(2.5, 0.66, side, 0.0), wpt(8.5, 0.66, side, 0.0)], 0.012, { rs: 5 }), mG, null, 'Flap shaft'));
    c.add(tube([[pdu[0], pdu[1], 0.4], [pdu[0] + 1.6, 1.12, 0.5], [22.0, 1.12, 0.5], [26.2, 1.12, 0.3], [finX(0.6, 0.58), VT.base + 0.6, 0.08], [finX(2.4, 0.58), VT.base + 2.4, 0.06], [finX(4.45, 0.58), VT.base + 4.45, 0.06], [HT.le(1.4) + 0.58 * HT.ch(1.4), HT.y(0), 1.4]], 0.02), mL, null, 'Line to the tail');
    c.add(tube([res, [MG.x + 0.06, MG.y + 0.06, z0 + 0.10], [MG.ax - 0.07, MG.ay + 0.40, z0 + 0.12]], 0.016), mL, null, 'Brake line left');
    c.add(tube([[pdu[0], pdu[1], -0.2], [WR(0.80), 1.48, -2.5], [XP + 4.40, YP + 0.42, -ZN + 0.22], [MG.x + 0.06, MG.y + 0.06, -ZN - 0.10], [MG.ax - 0.07, MG.ay + 0.40, -ZN - 0.12]], 0.016), mL, null, 'Brake line right');
    c.add(tube([wpt(2.6, 0.62, 1, 0.08), wpt(5.6, 0.60, 1, 0.12), wpt(7.2, 0.60, 1, 0.12)], 0.014), mL, null, 'Line to the inboard spoiler');
  });
hydComp('hyd2', 'Hydraulics no. 2', HYDC.h2,
  'System no. 2 is supplied by the pump on the right engine. It extends and retracts the landing gear, steers the nose wheel, supplies the emergency and parking brake, the outboard roll spoilers, the upper rudder actuator and the middle elevator actuators. If system 2 fails, the PTU uses pressure from system 1 to drive a pump in system 2 so that the landing gear still retracts.',
  [['Pressure', '3000 psi'], ['Pump', 'EDP right engine + PTU'], ['Users', 'Landing gear, nose wheel steering, emergency/parking brake, outboard spoilers, upper rudder, middle elevator'], ['Contents', 'approx. 12 US qt']],
  ['Engine pump right', 'Reservoir', 'PTU', 'Gear valves', 'Nose wheel steering'], [XC + 0.8, YC - 0.75, -ZN - 0.9],
  (mL, mD, mG) => {
    const z0 = -ZN, pump = [XC + 0.78, YC - 0.40, z0 + 0.25], res = [XP + 4.40, YP + 0.42, z0 + 0.22], hub = [WR(0.76), 1.42, -0.5];
    c.add(cyl(0.08, 0.08, 0.22, 'x', pump[0], pump[1], pump[2], 14), mD, null, 'Engine-driven pump (EDP) right');
    c.add(rbox(0.40, 0.32, 0.26, 0.06, res[0], res[1], res[2]), mD, null, 'Reservoir system 2');
    c.add(rbox(0.3, 0.2, 0.2, 0.05, XP + 4.95, YP - 0.30, z0 + 0.28), c.m(0xffb224, { metal: 0.5, rough: 0.4 }), null, 'Power Transfer Unit (PTU)');
    c.add(tube([pump, [XC + 1.5, YC + 0.46, z0 + 0.30], [XP + 3.6, YP + 0.55, z0 + 0.27], res], 0.025), mL, null, 'Pressure line');
    SIDES.forEach(side => c.add(tube([res, [res[0] - 0.25, 1.50, z0 * 0.9], [WR(0.72), 1.52, ZN * side * 0.6], [XP + 3.9, YP + 0.35, ZN * side - 0.25 * side], [MG.x + 0.1, MG.y + 0.12, ZN * side - 0.15 * side]], 0.02), mL, null, 'Line to the landing gear'));
    c.add(tube([hub, [WR(0.25), 0.95, -0.85], [9, -0.92, -0.80], [3.3, -0.98, -0.4], [NG.x + 0.1, NG.y + 0.05, -0.1]], 0.018), mL, null, 'Line to the nose gear');
    c.add(tube([[hub[0], hub[1], -0.6], [hub[0] + 1.6, 1.12, -0.5], [22.0, 1.12, -0.5], [26.2, 1.12, -0.3], [finX(0.6, 0.58), VT.base + 0.6, -0.08], [finX(2.4, 0.58), VT.base + 2.4, -0.06], [finX(4.45, 0.58), VT.base + 4.45, -0.06], [HT.le(1.4) + 0.58 * HT.ch(1.4), HT.y(0), -1.4]], 0.02), mL, null, 'Line to the tail');
    c.add(tube([wpt(5.4, 0.62, -1, 0.08), wpt(8.5, 0.60, -1, 0.12), wpt(10.0, 0.60, -1, 0.12)], 0.014), mL, null, 'Line to the outboard spoiler');
  });
hydComp('hyd3', 'Hydraulics no. 3', HYDC.h3,
  'System no. 3 is a small backup system in the tail. An electric DC motor pump (DCMP) keeps an accumulator between 2600 and 3250 psi. It supplies only the inboard elevator actuators, so that pitch control remains even if system 1 or 2 or both engines fail. In addition there is system no. 4: a hand pump behind the first officer that pushes the main gear into the lock during alternate extension.',
  [['Pressure', '2600 to 3250 psi (accumulator)'], ['Pump', 'electric DC pump (DCMP)'], ['Users', 'inboard elevator actuators'], ['System 4', 'Hand pump for alternate extension']],
  ['DC motor pump', 'Accumulator', 'Isolation valve'], [26.2, 0.9, 0.8],
  (mL, mD, mG) => {
    c.add(cyl(0.08, 0.08, 0.24, 'x', 26.0, 0.72, 0.38, 12), mD, null, 'DC motor pump (DCMP)');
    c.add(sph(0.13, 26.5, 0.78, -0.28, 1.6, 1, 1), mD, null, 'Accumulator');
    c.add(tube([[26.0, 0.72, 0.38], [26.9, 1.05, 0.12], [finX(0.6, 0.60), VT.base + 0.6, 0.0], [finX(2.4, 0.60), VT.base + 2.4, 0.0], [finX(4.45, 0.60), VT.base + 4.45, 0.0], [HT.le(0.6) + 0.58 * HT.ch(0.6), HT.y(0), 0.6]], 0.018), mL, null, 'Line to the elevator');
  });

/* ---------- Elektrik ---------- */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xf5e04a, recv: true, anchor: [3.4, -0.9, -1.1],
  text: 'The Dash 8-400 has two separate networks. Direct current (28 V DC) comes from two starter-generators on the engines\' accessory gearbox; they also start the engines. In addition there are main, auxiliary and standby batteries and two transformer rectifiers. Variable frequency alternating current (115 V, approx. 360 to 500 Hz) comes from two generators on the propeller gearbox and mainly feeds heaters and de-icing. Fixed frequency AC (400 Hz) for instruments is produced by static inverters from the DC network.',
  facts: [['DC', '2 starter-generators 28 V, 400 A each'], ['Batteries', 'Main, auxiliary and standby battery (NiCd)'], ['AC wild', '2 generators 115 V, variable frequency, on the propeller gearbox'], ['AC fest', 'static inverters 115/26 V, 400 Hz'], ['External power', 'DC and AC receptacle']],
  parts: ['DC starter-generators', 'AC generators', 'Batteries', 'Transformer rectifiers', 'Inverters', 'Distribution']
});
(function () {
  const mL = flowMat(c, 'elec', 0xf5e04a), mD = c.m(0xd8c23a, { metal: 0.5, rough: 0.4 }), mB = c.m(0x3a4048, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => {
    const z0 = ZN * side, dc = [XC + 0.55, YC - 0.40, z0 + 0.28 * side], ac = [XP + 0.75, YP + 0.42, z0 - 0.18 * side];
    c.add(cyl(0.10, 0.10, 0.26, 'x', dc[0], dc[1], dc[2], 14), mD, null, 'DC-Starter-Generator');
    c.add(cyl(0.11, 0.11, 0.22, 'x', ac[0], ac[1], ac[2], 14), c.m(0xe8a33a, { metal: 0.5, rough: 0.4 }), null, 'AC generator (variable frequency)');
    c.add(tube([dc, [XC + 1.5, YC + 0.50, z0 + 0.3 * side], [XP + 2.9, YP + 0.62, z0], wpt(2.0, 0.18, side, -0.02), [WR(0.15), 1.38, 0.5 * side], [12.4, 1.0, 0.78 * side], [6.0, 1.0, 0.78 * side], [3.6, -0.72, 0.6 * side]], 0.02), mL, null, 'Main feeder');
    c.add(tube([ac, [XP + 1.6, YP + 0.64, z0], [XP + 2.4, YP + 0.74, z0 - 0.2 * side], wpt(1.5, 0.12, side, 0.0)], 0.018), mL, null, 'AC feeder');
  });
  /* Elektronikraum unter dem Cockpitboden */
  c.add(rbox(1.2, 0.20, 0.80, 0.04, 3.35, -0.97, 0), mB, null, 'Distribution (DC/AC power)');
  c.add(rbox(0.32, 0.22, 0.26, 0.03, 2.85, -0.74, 0.36), mD, null, 'Main battery');
  c.add(rbox(0.26, 0.22, 0.22, 0.03, 2.85, -0.74, -0.05), mD, null, 'Auxiliary battery');
  c.add(rbox(0.26, 0.22, 0.22, 0.03, 2.85, -0.74, -0.40), mD, null, 'Standby battery');
  [0.45, -0.45].forEach(z => c.add(rbox(0.3, 0.2, 0.25, 0.03, 3.8, -0.74, z), mB, null, 'Transformer rectifier (TRU)'));
  c.add(rbox(0.25, 0.16, 0.2, 0.03, 4.4, -0.92, 0), mB, null, 'Static inverter');
})();

/* ---------- Zapfluft und Klimaanlage ---------- */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xf0663c, recv: true, anchor: [15.0, 1.2, 2.6],
  text: 'Each engine delivers compressed hot air from the low-pressure or high-pressure compressor. It is used for air conditioning and cabin pressurisation, the pneumatic de-icing boots and return cooling. Depending on power, valves select the low-pressure or high-pressure stage so that pressure and temperature are right. The ducts run through the wing and at the rear of the fuselage to the two air conditioning packs.',
  facts: [['Sources', 'LP and HP compressor per engine, APU (option)'], ['Users', 'Air conditioning, pressurisation, de-icing boots'], ['Valves', 'HP valve, bleed shutoff valve'], ['Monitoring', 'Leak and overheat warning']],
  parts: ['HP-Ventil', 'Bleed shutoff valve', 'Ducts in the wing', 'Crossover duct in the fuselage']
});
(function () {
  const mL = flowMat(c, 'bleed', 0xf0663c), mV = c.m(0xd04a24, { metal: 0.6, rough: 0.35 });
  SIDES.forEach(side => {
    const z0 = ZN * side;
    c.add(sph(0.08, XC + 0.75, YC + 0.50, z0 - 0.25 * side), mV, null, 'Bleed shutoff valve');
    c.add(tube([[XC + 0.8, YC + 0.30, z0 - 0.15 * side], [XC + 0.75, YC + 0.50, z0 - 0.25 * side], [XP + 2.6, YP + 0.64, z0 - 0.4 * side], wpt(2.2, 0.10, side, 0.0), [WR(0.10), 1.38, 0.8 * side], [WR(1.0) + 0.5, 1.0, 0.80 * side], [23.0, 0.30, 0.95 * side], [25.2, 0.12, 0.55 * side]], 0.045, { rs: 8 }), mL, null, 'Bleed duct');
  });
  c.add(tube([[24.6, 0.1, 0.7], [24.9, 0.0, 0], [24.6, 0.1, -0.7]], 0.04, { rs: 8 }), mL, null, 'Crossfeed line');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, recv: true, anchor: [25.8, 0.1, -1.1],
  text: 'Two air conditioning packs in the tail cool the bleed air, each with an air cycle machine (compressor and turbine on one shaft) and a shared dual heat exchanger. The conditioned air flows forward via ducts at the cabin ceiling, about a quarter into the cockpit and three quarters into the cabin. An outflow valve on the aft pressure bulkhead controls the cabin pressure. Without bleed air in flight, ram air ventilates via an inlet in the dorsal fin.',
  facts: [['Packs', '2 air cycle machines in the tail'], ['Split', 'approx. 25% cockpit, 75% cabin'], ['Differential pressure', 'max. approx. 5.5 psi'], ['Cabin altitude', 'approx. 8000 ft at 25,000 ft flight altitude'], ['Emergency ventilation', 'Ram air via the dorsal fin']],
  parts: ['Air conditioning pack 1', 'Air conditioning pack 2', 'Heat exchanger', 'Distribution ducts', 'Outflow valve', 'Ram air inlet']
});
(function () {
  const mL = flowMat(c, 'pack', 0x56c2f0), mP = c.m(0x3b8fb5, { metal: 0.5, rough: 0.4 }), mH = c.m(0x8fa7b5, { metal: 0.6, rough: 0.35 });
  [0.42, -0.42].forEach((z, i) => c.add(rbox(0.9, 0.40, 0.38, 0.08, 25.65, 0.10, z * 0.93), mP, null, 'Air conditioning pack ' + (i + 1) + ' (Air Cycle Machine)'));
  c.add(rbox(0.35, 0.44, 0.90, 0.05, 26.6, 0.34, 0), mH, null, 'Dual heat exchanger');
  SIDES.forEach(side => c.add(tube([[25.3, 0.15, 0.42 * side], [24.6, 0.75, 0.85 * side], [22.8, 1.08, 0.62 * side], [6.0, 1.08, 0.62 * side], [4.0, 1.0, 0.42 * side], [3.2, 0.86, 0.32 * side]], 0.06, { rs: 8 }), mL, null, 'Ceiling distribution duct'));
  c.add(cyl(0.13, 0.13, 0.06, 'x', 24.95, -0.35, 0.4, 16), c.m(0xe0e4e8, { metal: 0.7, rough: 0.3 }), null, 'Outflow valve');
  c.add(rbox(0.55, 0.13, 0.17, 0.03, 23.5, FT(23.5) + 0.20, 0), mH, null, 'Ram air inlet in the dorsal fin');
})();

/* ---------- APU ---------- */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0x9a7bd8, recv: true, anchor: [30.2, 1.20, 0.5],
  text: 'The Dash 8-400 can carry a small auxiliary turbine in the tail cone (option). On the ground it supplies DC power and bleed air for the air conditioning without an engine having to run. Without an APU many operators use hotel mode: the right engine runs while the propeller brake holds the propeller. The engines themselves are started by the DC starter-generators; battery or ground power is enough.',
  facts: [['Installation', 'Option, in the tail cone'], ['Supplies', 'DC power and bleed air on the ground'], ['Alternative', 'Hotel mode with propeller brake (right engine)']],
  parts: ['Gas turbine', 'Generator', 'Air inlet', 'Exhaust pipe']
});
(function () {
  const m = c.m(0x9a7bd8, { metal: 0.5, rough: 0.4 }), mx = c.m(0x50555b, { metal: 0.7, rough: 0.4 });
  c.add(cyl(0.16, 0.19, 0.7, 'x', 29.75, 0.80, 0, 20), m, null, 'Gas turbine');
  c.add(cyl(0.11, 0.11, 0.36, 'x', 29.2, 0.77, 0, 14), c.m(0xf5e04a, { metal: 0.5, rough: 0.4 }), null, 'Generator');
  c.add(tube([[30.1, 0.82, 0], [30.7, 0.84, 0], [FLEN + 0.09, sec(FLEN).yc, 0]], 0.05, { rs: 10 }), mx, null, 'Exhaust pipe');
  c.add(tube([[29.6, 0.87, 0.05], [29.7, 0.97, 0.20]], 0.06, { rs: 10 }), mx, null, 'Air inlet');
})();

/* Enteisung, Avionik (Sonden, Antennen) und Aussenlicht sind Aussenteile: siehe 05c-aussenteile.js */
