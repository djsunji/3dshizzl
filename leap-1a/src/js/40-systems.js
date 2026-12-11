/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
const H_AGB = 7.8;   // Uhrposition der Hilfsgeräte-Antriebsgruppe ("8 Uhr")
/* Versorgungsstreben im Fan-Rahmen (6 Uhr und Radialwelle), dicke Strebe für die Radialwelle im Fan Hub */
(function () {
  const o = byId.ogv, h = byId.fanhub;
  ringAt(o.stat, bladeGeo({ s: 0.89, nu: 8, nv: 6, chord: 0.26, stag: 0, camber: 0, thick: 0.34, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.03 * v }), o.mats[0], [6, H_AGB]);
  ringAt(h.stat, bladeGeo({ s: 0.93, nu: 8, nv: 5, chord: 0.2, stag: 0, camber: 0, thick: 0.32, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), h.mats[0], [H_AGB]);
})();

c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', cat: 'Accessories and systems', ata: '72-60', color: 0x7f8b97, ex: [-0.5, -1.0, 1.4], anchor: [0.62, 1.2, 8], lift: 30, label: false,
  text: 'A bevel gearbox (inlet gearbox) sits at the front of the high-pressure shaft. From there the radial drive shaft runs outwards through a strut of the fan frame to the transfer gearbox and on to the accessory gearbox at the 8 o\'clock position. It drives the generator, hydraulic pump, fuel pump, lubrication unit and the alternator of the engine control computers. During start the power flows the other way: the air starter turns the high-pressure rotor through the same chain of shafts.',
  facts: [['Location', 'fan frame, 8 o\'clock (left side)'], ['Front face', 'air starter, generator (IDG), hydraulic pump, hand cranking pad'], ['Rear face', 'fuel pump, lubrication unit, PMA'], ['N2 sensor', 'on the TGB to AGB connecting tube'], ['Drive', 'High-pressure shaft (N2)']],
  parts: ['Inlet gearbox (IGB)', 'Radial drive shaft (RDS)', 'Transfer gearbox (TGB)', 'Accessory gearbox (AGB)', 'Generator (IDG)', 'Hydraulic pump', 'PMA']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(revolve([[0.71, 1.07], [0.83, 1.07], [0.84, 1.08], [0.84, 1.19], [0.83, 1.2], [0.71, 1.2], [0.70, 1.19], [0.70, 1.08]], { a0: 6.85 * H2R, a1: 9.1 * H2R, seg: 14 }), mG);
  c.add(merge([boxAt(0.14, 0.14, 0.16, 0.93, 1.108, H_AGB), cylAt(0.032, 0.06, 0.865, 1.135, H_AGB), cylAt(0.045, 0.02, 0.93, 1.032, H_AGB, { ax: 'r' })]), mG);
  c.add(pipeGeo([P3(0.972, 0.125, H_AGB), P3(0.93, 1.045, H_AGB)], 0.012, { seg: 2 }), mSh);
  c.add(cylAt(0.02, 0.03, 0.972, 0.118, H_AGB, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.955, 0.082], [0.985, 0.082], [0.985, 0.098], [0.955, 0.107]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Generator (IDG), Hydraulikpumpe, PMA und Handkurbelanschluss */
  c.add(latheAt([[-0.25, 0.035], [-0.245, 0.07], [-0.225, 0.088], [-0.09, 0.088], [-0.085, 0.094], [-0.07, 0.094], [-0.065, 0.08], [-0.03, 0.08], [-0.026, 0.098], [-0.008, 0.098], [-0.004, 0.07], [0, 0.07]], 0.70, 1.15, 8.0), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[-0.19, 0.02], [-0.185, 0.036], [-0.16, 0.04], [-0.13, 0.04], [-0.125, 0.052], [-0.03, 0.052], [-0.026, 0.066], [-0.008, 0.066], [-0.004, 0.045], [0, 0.045]], 0.70, 1.14, 8.9), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(merge([latheAt([[0, 0.03], [0.004, 0.048], [0.016, 0.048], [0.02, 0.04], [0.06, 0.04], [0.066, 0.03], [0.07, 0.012]], 0.84, 1.135, 9.0),
  latheAt([[-0.03, 0.012], [-0.028, 0.02], [0, 0.02]], 0.70, 1.135, 7.5, { seg: 12 })]), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Starting system', cat: 'Accessories and systems', ata: '80', color: 0xf08a3c, ex: [-0.5, -1.0, 1.4], anchor: [0.59, 1.2, 7], lift: 30, label: false,
  text: 'Compressed air from the APU, from the other engine or from a ground cart flows through the duct on the left side to the starter valve and on into the air starter. Its turbine turns the high-pressure rotor through the accessory gearbox and the radial drive shaft. In an automatic start the control switches on ignition at 15 % N2 and opens the fuel at 20 % N2. Ignition switches off at 55 % N2, and the starter valve closes at 60 % N2.',
  facts: [['Air turbine starter (ATS)', 'front face of the AGB, 7 o\'clock'], ['Starter air valve (SAV)', 'butterfly valve, electrically controlled, pneumatically operated'], ['Ignition on', '15 % N2'], ['Fuel on', '20 % N2'], ['Ignition off', '55 % N2'], ['Starter valve closed', '60 % N2'], ['Dry motoring', 'limited to 30 % N2']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[-0.235, 0.045], [-0.23, 0.06], [-0.19, 0.068], [-0.16, 0.068], [-0.15, 0.078], [-0.06, 0.078], [-0.05, 0.062], [-0.03, 0.062], [-0.026, 0.085], [-0.008, 0.085], [-0.004, 0.06], [0, 0.06]], 0.70, 1.14, 7.0), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[0.95, 1.19, 11.75], [0.55, 1.17, 11.6], [0.33, 1.16, 11.3]].concat(arc(0.27, 1.16, 11, 7.6, 9), [[0.33, 1.15, 7.25], [0.42, 1.14, 7.05], [0.465, 1.14, 7.0]]);
  c.add(pipeGeo(path, 0.036, { rs: 10 }), mD);
  c.add(valveOn(path, 0.53, 0.036, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'eec', name: 'Engine control (FADEC)', cat: 'Accessories and systems', ata: '73-20', color: 0x45525f, ex: [-0.6, 0.9, -1.4], anchor: [0.52, 1.13, 1.5], lift: 34, label: false,
  text: 'The full authority digital engine control consists of two separate computers, EEC A and EEC B, which monitor each other. They control fuel flow, variable stator vanes, bleed valves, clearance control, start and thrust reverser. The pressure sensor unit (PSS) supplies the pressures, and the data entry plug with the engine\'s thrust rating is also fitted on it. In operation a dedicated alternator on the accessory gearbox powers the computers once N2 is above 8 %.',
  facts: [['EEC A and B', 'right fan case, 1 and 2 o\'clock'], ['Pressure sensor unit (PSS)', '4 o\'clock'], ['Power supply', 'PMA above 8 % N2, below that 28 V aircraft power'], ['Thrust rating', 'data entry plug'], ['Interface to the aircraft', 'engine interface unit in the avionics bay']],
  parts: ['EEC A', 'EEC B', 'Pressure sensor unit (PSS)']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const b = [], k = [];
  [1, 2].forEach(h => {
    b.push(boxAt(0.30, 0.07, 0.24, 0.52, 1.087, h));
    for (let i = -3; i <= 3; i++) b.push(boxAt(0.26, 0.012, 0.012, 0.52, 1.128, h + i * 0.03));          // Kühlrippen
    for (let i = -1; i <= 1; i++) k.push(cylAt(0.018, 0.03, 0.355, 1.087, h + i * 0.065));
  });
  b.push(boxAt(0.18, 0.06, 0.16, 0.55, 1.08, 4)); k.push(cylAt(0.014, 0.03, 0.445, 1.08, 4));
  c.add(merge(b), mB); c.add(merge(k), mC);
  c.add(merge([pipeGeo(arc(0.70, 1.045, 0.85, 4.0, 10), 0.008, { rs: 6 }), pipeGeo([[0.34, 1.087, 1.0], [0.31, 1.07, 1.3], [0.31, 1.07, 1.7], [0.34, 1.087, 2.0]], 0.007, { rs: 6 })]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', cat: 'Accessories and systems', ata: '79', color: 0xe3b53a, ex: [-0.6, -0.9, -1.4], anchor: [0.52, 1.2, 3], lift: 30, label: false,
  text: 'The oil tank sits on the right of the fan case. The lubrication unit on the accessory gearbox contains the pressure pump and the scavenge pumps. It pumps oil to the bearings in the three sumps and to the gearboxes and sucks it back. In the heat exchanger the hot return oil gives its heat to the fuel and preheats it; further coolers sit in the bypass duct. The engine control computers monitor oil pressure, oil temperature and filter clogging.',
  facts: [['Oil tank', 'right fan case, 3 o\'clock'], ['Lubrication unit', 'rear face of the AGB'], ['Oil temperature', 'max. 140 °C, briefly 155 °C'], ['Oil pressure at idle', 'min. 1.2 bar differential pressure'], ['Bearing sumps', 'A (forward), B (TCF), C (TRF)']],
  parts: ['Oil tank', 'Lubrication unit', 'Fuel-oil heat exchanger', 'Oil lines']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[0.38, 1.06], [0.66, 1.06], [0.68, 1.08], [0.68, 1.165], [0.66, 1.185], [0.38, 1.185], [0.36, 1.165], [0.36, 1.08]], { a0: 2.62 * H2R, a1: 3.38 * H2R, seg: 8 }), mT);
  c.add(merge([
    latheAt([[0, 0.022], [0.012, 0.022], [0.014, 0.03], [0.03, 0.03], [0.032, 0.012]], 0.47, 1.183, 3, { ax: 'r', seg: 14 }),
    latheAt([[0, 0.045], [0.004, 0.064], [0.02, 0.064], [0.024, 0.055], [0.13, 0.055], [0.135, 0.06], [0.155, 0.06], [0.16, 0.04], [0.165, 0.02]], 0.84, 1.135, 7.17),
    latheAt([[-0.1, 0.02], [-0.095, 0.045], [-0.085, 0.055], [-0.06, 0.055], [-0.058, 0.06], [-0.05, 0.06], [-0.048, 0.055], [0.048, 0.055], [0.05, 0.06], [0.058, 0.06], [0.06, 0.055], [0.085, 0.055], [0.095, 0.045], [0.1, 0.02]], 0.90, 1.125, 6.3)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[0.60, 1.07, 3.42], [0.66, 1.072, 3.55]].concat(arc(0.69, 1.075, 3.75, 6.5, 8), [[0.76, 1.085, 6.68], [0.87, 1.10, 6.75], [0.92, 1.12, 6.95]]), 0.013));   // Tank -> Schmierstoffeinheit
  P.push(pipeGeo([[0.99, 1.12, 7.0], [1.0, 1.115, 6.6], [0.99, 1.12, 6.38]], 0.012));                                                                                        // -> Wärmetauscher
  P.push(pipeGeo([[0.80, 1.11, 6.25], [0.745, 1.09, 5.9]].concat(arc(0.725, 1.092, 5.6, 3.7, 6), [[0.67, 1.10, 3.45]]), 0.012));                                            // Rücklauf zum Tank
  P.push(pipeGeo([[0.93, 1.075, 7.05], [0.90, 1.06, 6.5], [0.865, 1.0, 6.0], [0.85, 0.80, 6.0], [0.845, 0.62, 6.0], [0.85, 0.50, 6.0], [0.86, 0.40, 6.0]], 0.009));       // Kammer A
  P.push(pipeGeo([[0.97, 1.085, 6.9], [1.0, 1.05, 6.3], [1.005, 0.98, 6.0], [0.99, 0.80, 6.0], [0.985, 0.64, 6.0], [1.02, 0.56, 6.05], [1.15, 0.47, 6.15], [1.40, 0.37, 6.2], [1.80, 0.41, 6.2], [2.10, 0.385, 6.2], [2.30, 0.385, 6.2], [2.35, 0.35, 6.2]], 0.008));   // Kammer B
  P.push(pipeGeo([[2.26, 0.386, 6.2], [2.55, 0.50, 6.2], [2.85, 0.60, 6.2], [3.04, 0.625, 6.2], [3.108, 0.59, 6.2]], 0.008));                                              // Kammer C
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', cat: 'Accessories and systems', ata: '73', color: 0xd13a3a, ex: [0.3, -1.1, 1.3], anchor: [0.93, 1.25, 8.6], lift: 30, label: false,
  text: 'The fuel pump on the accessory gearbox consists of a boost stage and a gear pump. On its way the fuel cools the oil, is filtered and metered in the fuel metering unit (FMU). The flowmeter on the core measures the quantity. The split control unit on the high-pressure compressor divides the fuel between three manifolds that feed the 19 nozzles of the combustor. Pressurised fuel is also used as the actuating fluid for vanes, bleed valves and cooling air valves.',
  facts: [['Pump', 'rear face of the AGB, left in the fan compartment'], ['Fuel metering unit (FMU)', 'metering valve and high-pressure shut-off valve'], ['Split control unit (SCU/SVA)', 'HPC case, 7 o\'clock'], ['Flowmeter', 'core, 5 o\'clock'], ['Manifolds', '3'], ['Nozzles', '19'], ['Idle', 'approx. 227 kg/h']],
  parts: ['Fuel pump', 'Filter', 'Fuel metering unit (FMU)', 'Flowmeter', 'Split control unit (SCU/SVA)', 'Manifolds']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.10, 0.058], [0.105, 0.066], [0.16, 0.066], [0.17, 0.05], [0.175, 0.03]], 0.84, 1.135, 8.58),
    boxAt(0.12, 0.065, 0.12, 0.93, 1.228, 8.58),
    latheAt([[0, 0.03], [0.004, 0.036], [0.10, 0.036], [0.11, 0.03], [0.125, 0.03], [0.13, 0.012]], 0.86, 1.125, 8.22),
    latheAt([[-0.055, 0.014], [-0.05, 0.03], [-0.03, 0.03], [-0.028, 0.024], [0.028, 0.024], [0.03, 0.03], [0.05, 0.03], [0.055, 0.014]], 1.45, 0.33, 5.0),
    boxAt(0.16, 0.08, 0.14, 1.64, 0.305, 7.0), cylAt(0.02, 0.03, 1.64, 0.36, 7.0, { ax: 'r', seg: 10 })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.0, 1.21, 11.8]].concat(arc(0.975, 1.14, 11.6, 9.2, 6), [[0.95, 1.14, 8.9], [0.93, 1.16, 8.7]]), 0.017));                         // vom Pylon zur Pumpe
  P.push(pipeGeo([[0.985, 1.225, 8.5]].concat(arc(1.0, 1.215, 8.3, 6.3, 6), [[0.99, 1.12, 6.1], [0.975, 1.0, 6.0], [0.965, 0.80, 6.0], [0.965, 0.64, 6.0], [1.05, 0.57, 6.0], [1.30, 0.42, 5.6], [1.395, 0.34, 5.1]]), 0.013));   // dosierter Kraftstoff zum Kern
  P.push(pipeGeo([[1.505, 0.33, 5.0], [1.56, 0.335, 5.4], [1.60, 0.335, 6.2], [1.62, 0.32, 6.75]], 0.013));
  P.push(pipeGeo([[1.72, 0.32, 7.1], [1.755, 0.37, 7.15], [1.778, 0.395, 7.2]], 0.009));
  P.push(torusAt(0.392, 0.007, 1.762, { seg: 72, rs: 6 }), torusAt(0.40, 0.007, 1.778, { seg: 72, rs: 6 }), torusAt(0.392, 0.007, 1.794, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, pipeGeo([P3(1.778, 0.394, 0), P3(1.812, 0.398, 0), P3(1.838, 0.366, 0)], 0.0048, { seg: 6, rs: 5 }), mP, 19);
})();

c = comp({
  id: 'ign', name: 'Ignition system', cat: 'Accessories and systems', ata: '74', color: 0xa173e0, ex: [0.9, -1.0, 0.6], anchor: [1.93, 0.42, 7], lift: 30, label: false,
  text: 'Two independent ignition circuits: each consists of an ignition exciter low on the high-pressure compressor, a shielded ignition lead and an igniter plug in the combustor. Circuit A is supplied from the emergency busbar, circuit B from the normal busbar. On the ground the control alternates between the two circuits for each start. If it detects a flame-out, it switches both on automatically.',
  facts: [['Igniter plugs', '2, combustor 5 and 7 o\'clock'], ['Ignition exciters', '2, HPC case 6 o\'clock'], ['Supply', '115 V AC'], ['Ignition during start', '15 % to 55 % N2']],
  parts: ['Ignition exciters', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  c.add(merge([boxAt(0.13, 0.06, 0.09, 1.33, 0.31, 5.75), boxAt(0.13, 0.06, 0.09, 1.33, 0.31, 6.25),
  latheAt([[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]], 1.93, 0.345, 5, { ax: 'r', seg: 10 }),
  latheAt([[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]], 1.93, 0.345, 7, { ax: 'r', seg: 10 })]), mU);
  c.add(merge([pipeGeo([[1.39, 0.33, 5.7], [1.5, 0.37, 5.5], [1.75, 0.415, 5.15], [1.93, 0.41, 5.0]], 0.007, { rs: 6 }),
  pipeGeo([[1.39, 0.33, 6.3], [1.5, 0.37, 6.5], [1.75, 0.415, 6.85], [1.93, 0.41, 7.0]], 0.007, { rs: 6 })]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air and compressor control', cat: 'Accessories and systems', ata: '36 / 75 / 30', color: 0x9cc4e4, ex: [0.5, 1.1, -1.2], anchor: [1.55, 0.5, 0.6], lift: 40, label: false,
  text: 'Air is taken from the high-pressure compressor for several tasks. Bleed air for air conditioning, pressurisation and wing anti-ice normally comes from stage 4, at low power from stage 10, and flows through the pylon to the precooler. The transient bleed valve (TBV) dumps stage 10 air into the exhaust stream and so relieves the compressor during acceleration and deceleration. The start bleed and booster anti-ice valve (SB/BAIV) uses stage 7 air: it relieves the compressor during start and heats the flow splitter. A further duct leads hot air through the fan compartment at the 4 o\'clock position to the intake lip.',
  facts: [['Cabin bleed air', 'stage 4 (normal), stage 10 (low power)'], ['Transient bleed valve (TBV)', 'stage 10'], ['SB/BAIV', 'stage 7'], ['Intake anti-ice', '2 control valves, duct at 4 o\'clock'], ['TCF cooling', 'stage 4'], ['HPT cooling', 'stages 7 and 10']],
  parts: ['Bleed ducts to the pylon', 'Transient bleed valve (TBV)', 'SB/BAI valve', 'Intake anti-ice duct']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pIP = [[1.452, 0.262, 1.0], [1.47, 0.36, 0.9], [1.50, 0.44, 0.75], [1.56, 0.55, 0.5], [1.66, 0.635, 0.25], [1.72, 0.662, 0.15]];
  const pHP = [[1.775, 0.262, 1.6], [1.74, 0.37, 1.4], [1.68, 0.48, 1.0], [1.60, 0.58, 0.5]];
  const pTBV = [[1.775, 0.262, 2.6], [1.86, 0.42, 2.6], [2.10, 0.47, 2.6], [2.36, 0.50, 2.6], [2.49, 0.475, 2.6]];
  const pSB = [[1.636, 0.245, 2.2], [1.55, 0.36, 2.2], [1.30, 0.44, 2.3], [1.08, 0.52, 2.3], [0.95, 0.50, 2.3], [0.75, 0.49, 2.3], [0.55, 0.482, 2.3], [0.47, 0.474, 2.3]];
  const pNAI = [[1.636, 0.245, 4.4], [1.60, 0.38, 4.6], [1.45, 0.50, 5.2], [1.25, 0.565, 5.7], [1.06, 0.57, 5.95], [0.95, 0.56, 6.0], [0.905, 0.66, 6.0], [0.915, 0.85, 6.0], [0.925, 1.0, 6.0], [0.93, 1.08, 5.95], [0.92, 1.14, 5.7]]
    .concat(arc(0.88, 1.17, 5.4, 4.5, 3), [[0.80, 1.195, 4.15], [0.70, 1.2, 4.0], [0.5, 1.2, 4.0], [0.2, 1.2, 4.0], [0.0, 1.2, 4.0], [-0.125, 1.192, 4.0]]);
  const pNAIf = [[-0.125, 1.192, 4.0], [-0.25, 1.182, 4.0], [-0.4, 1.165, 4.0], [-0.55, 1.135, 4.0], [-0.66, 1.10, 4.0], [-0.722, 1.07, 4.0]];
  c.add(merge([pipeGeo(pIP, 0.034, { rs: 10 }), pipeGeo(pHP, 0.028, { rs: 10 }), pipeGeo(pTBV, 0.026, { rs: 10 }), pipeGeo(pSB, 0.016), pipeGeo(pNAI, 0.027, { rs: 10 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.027, { rs: 10 }), mP), host: 'inlet' }];          // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pIP, { s: 1.50 }, 0.034, { dir: 'aft' }), valveOn(pHP, { s: 1.735 }, 0.028, { dir: 'aft' }), valveOn(pTBV, { s: 1.98 }, 0.026, { dir: 'tan' }), valveOn(pSB, { s: 1.42 }, 0.016, { dir: 'out' }),
  valveOn(pNAI, { s: 0.62 }, 0.027, { dir: 'tan' }), valveOn(pNAI, { s: 0.32 }, 0.027, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Clearance control and turbine cooling', cat: 'Accessories and systems', ata: '75-20', color: 0x7ed0b8, ex: [1.9, -1.0, 0.9], anchor: [2.76, 0.54, 8.5], lift: 30, label: false,
  text: 'Turbine cases expand when hot, the gap above the blade tips grows and efficiency is lost. Active clearance control therefore blows cool fan air onto the outside of the high- and low-pressure turbine cases (HPTACC, LPTACC), so that in cruise they close in tightly around the rotors. Two identical butterfly valves meter the air. In addition, two valves control the cooling air for the blades of the first high-pressure turbine stage (modulated turbine cooling).',
  facts: [['HPTACC', 'fan air onto the HPT case'], ['LPTACC', 'fan air through spray tubes onto the LPT case'], ['Valves', '2 identical butterfly valves, operated by fuel pressure'], ['MTC', '2 valves, stage 10 air for the HPT blades']],
  parts: ['HPTACC valve and manifold', 'LPTACC valve and spray tubes', 'MTC valves']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const pH = [[1.55, 0.652, 3.5], [1.75, 0.52, 3.5], [1.95, 0.42, 3.5], [2.08, 0.345, 3.5], [2.13, 0.32, 3.5]];
  const pL = [[1.90, 0.675, 8.5], [2.10, 0.58, 8.5], [2.35, 0.52, 8.5], [2.52, 0.485, 8.5], [2.75, 0.545, 8.5], [3.0, 0.618, 8.5]];
  const P = [pipeGeo(pH, 0.028, { rs: 10 }), pipeGeo(pL, 0.026, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(fTipT(s) + 0.0295, 0.008, s, { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  c.add(revolve([[2.10, 0.298], [2.222, 0.306], [2.222, 0.318], [2.10, 0.31]], {}), mP);
  c.add(merge([valveOn(pH, { s: 1.74 }, 0.028, { dir: 'tan' }), valveOn(pL, { s: 2.12 }, 0.026, { dir: 'tan' }),
  latheAt([[-0.035, 0.012], [-0.03, 0.022], [0.03, 0.022], [0.035, 0.012]], 2.02, 0.385, 3.2, { ax: 'r', seg: 12 }), latheAt([[-0.035, 0.012], [-0.03, 0.022], [0.03, 0.022], [0.035, 0.012]], 2.02, 0.385, 9.2, { ax: 'r', seg: 12 })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors', cat: 'Accessories and systems', ata: '77 / 73-21', color: 0xff4fa3, ex: [0, 0, 0], anchor: [2.455, 0.47, 0.75], lift: 34, label: false,
  text: 'The engine control computers need speeds, temperatures and pressures along the whole engine, most of them measured twice. The cockpit shows N1, exhaust gas temperature (EGT), N2 and fuel flow. EGT is not measured at the combustor exit, where it would be too hot, but by eight probes at the inlet of the low-pressure turbine (station 48). Two vibration sensors monitor the rotor unbalance.',
  facts: [['T12', 'intake, 1 o\'clock'], ['T25', 'fan hub, 3 o\'clock (HPC inlet)'], ['T3', 'HPC exit, 8 o\'clock'], ['T48 (EGT)', '8 probes at the low-pressure turbine inlet'], ['EGT limit at take-off', '1 060 °C'], ['N1 sensor', 'in a strut of the fan frame'], ['N2 sensor', 'on the TGB to AGB connecting tube'], ['Vibration', 'bearing No. 1 and TCF']],
  parts: ['T12', 'T25', 'T3', 'EGT probes (T48)', 'N1 sensor', 'N2 sensor', 'Vibration sensors']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t12 = c.add(merge([boxAt(0.05, 0.065, 0.012, -0.30, fByO(-0.30) - 0.03, 1), boxAt(0.05, 0.03, 0.04, -0.30, fByO(-0.30) + 0.02, 1)]), mS);          // T12 (gehört zum Einlauf)
  c.dep = [{ o: t12, host: 'inlet' }];
  const L = [];
  L.push(cylAt(0.007, 0.13, 0.99, 0.29, 3, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 0.99, 0.365, 3));                        // T25
  L.push(cylAt(0.007, 0.12, 1.815, 0.275, 8, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 1.815, 0.345, 8));                     // T3
  L.push(cylAt(0.006, 0.44, 0.915, 0.345, 4.2, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 0.915, 0.565, 4.2));                 // N1
  L.push(cylAt(0.012, 0.05, 0.865, 1.19, H_AGB, { ax: 'r', seg: 8 }));                                                              // N2
  L.push(boxAt(0.035, 0.022, 0.035, 0.47, 0.172, 1), boxAt(0.04, 0.025, 0.04, 2.36, 0.385, 1));                                     // Schwingung
  L.push(cylAt(0.012, 0.03, 1.87, 0.36, 2, { ax: 'r', seg: 8 }));                                                                   // PS3
  c.add(merge(L), mS);
  const eg = merge([cylAt(0.0055, 0.11, 2.455, fTipT(2.455) - 0.02, 0, { ax: 'r', seg: 6 }), boxAt(0.03, 0.028, 0.03, 2.455, fTipT(2.455) + 0.045, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(fTipT(2.455) + 0.06, 0.005, 2.44, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', cat: 'Accessories and systems', ata: '26', color: 0xff8c5a, ex: [0.9, -1.0, -0.6], anchor: [2.0, 0.44, 4], lift: 30, label: false,
  text: 'Two parallel detection loops (A and B) monitor the engine fire zones: the fan compartment with the accessory gearbox, the core compartment and the pylon area. The thin, gas-filled sensing tubes react to heat: the internal pressure rises and operates a pressure switch. If both loops detect fire, the fire warning is triggered in the cockpit. The two extinguisher bottles for the engine sit in the pylon.',
  facts: [['Loops', '2 (A and B), routed in parallel'], ['Monitored zones', 'fan compartment, core compartment, pylon'], ['Principle', 'gas-filled sensing tube with pressure switch'], ['Extinguisher bottles', '2, in the pylon']],
  parts: ['Detection loops in the fan compartment', 'Detection loops in the core compartment']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(2.0 + d, 0.44, 1.6, 10.4, 30), 0.0035, { rs: 5 }));
    P.push(pipeGeo([[2.0 + d, 0.44, 1.6], [1.8, 0.40 + d, 1.5], [1.4, 0.36 + d, 1.5], [1.25, 0.36 + d, 1.5]], 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(0.765 + d, 1.212, 6.7, 9.3, 10), 0.0035, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.24, 0.367, 1.5), boxAt(0.04, 0.02, 0.03, 2.007, 0.44, 10.45), boxAt(0.04, 0.02, 0.03, 0.772, 1.212, 9.35)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', cat: 'Nacelle', ata: '71-20', color: 0xc9a25a, ex: [0, 1.6, 0], anchor: [1.22, 0.9, 0], lift: 44, label: false,
  text: 'Two mounts connect the engine to the pylon. The forward mount attaches at the top of the fan frame hub: a clevis at the 12 o\'clock position, the forward mount beam, a whiffletree and two thrust links that transmit the thrust from both sides of the hub. The aft mount hangs the turbine rear frame on two links and a fail-safe point. Each beam is attached to the pylon with four tension bolts and shear pins.',
  facts: [['Forward', 'fan hub, 12 o\'clock: mount beam, whiffletree, 2 thrust links'], ['Aft', 'TRF, 12 o\'clock: 2 links, 1 fail-safe point'], ['On the pylon', '4 tension bolts and shear pins each']],
  parts: ['Forward mount', 'Thrust links', 'Aft mount']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [];
  /* vorn: Lagerbock auf der Nabe, Hauptträger, Ausgleichsbalken, zwei Schubstreben */
  L.push(boxAt(0.10, 0.08, 0.20, 1.10, 0.665, 0), boxAt(0.16, 0.08, 0.26, 1.22, 0.86, 0), boxAt(0.05, 0.045, 0.30, 1.36, 0.60, 0));
  L.push(pipeGeo([P3(1.10, 0.70, 0), P3(1.19, 0.82, 0)], 0.022, { seg: 2 }), pipeGeo([P3(1.36, 0.62, 0), P3(1.27, 0.83, 0)], 0.018, { seg: 2 }));
  L.push(pipeGeo([P3(1.06, 0.55, 1.6), P3(1.36, 0.60, 0.42)], 0.017, { seg: 2 }), pipeGeo([P3(1.06, 0.55, -1.6), P3(1.36, 0.60, -0.42)], 0.017, { seg: 2 }));
  L.push(boxAt(0.05, 0.05, 0.06, 1.045, 0.55, 1.6), boxAt(0.05, 0.05, 0.06, 1.045, 0.55, -1.6));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 1.22, 0.92, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  /* hinten: zwei Lenker und Sicherungspunkt am hinteren Turbinengehäuse */
  const rT = fTipT(3.115) + 0.014;
  L.push(boxAt(0.05, 0.05, 0.05, 3.115, rT + 0.02, 0.28), boxAt(0.05, 0.05, 0.05, 3.115, rT + 0.02, -0.28), boxAt(0.05, 0.06, 0.05, 3.115, rT + 0.025, 0));
  L.push(pipeGeo([P3(3.115, rT + 0.03, 0.28), P3(3.115, 0.77, 0.12)], 0.016, { seg: 2 }), pipeGeo([P3(3.115, rT + 0.03, -0.28), P3(3.115, 0.77, -0.12)], 0.016, { seg: 2 }));
  L.push(boxAt(0.16, 0.07, 0.26, 3.115, 0.80, 0));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 3.115, 0.85, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', cat: 'Nacelle', ata: '54', color: 0xc3cad1, vis: false, ex: [0, 2.2, 0], anchor: [2.2, 1.6, 0], lift: 30,
  text: 'The pylon connects the engine to the wing and transmits thrust, weight and torque. Fuel, bleed air, hydraulics and wiring run through it. Its lower part, the upper bifurcation, divides the bypass duct between the two halves of the aft nacelle. In the model it is shown as a stub ending just below the wing.',
  facts: [['Carries', 'fan cowls and nacelle halves (hinges)'], ['Lines', 'fuel, bleed air, hydraulics, electrics'], ['In the pylon', 'bleed air precooler, extinguisher bottles']],
  parts: ['Pylon body', 'Upper bifurcation', 'Bleed duct to the precooler']
});
(function () {
  const top = curveFn([[0.30, 1.285], [0.5, 1.385], [0.8, 1.485], [1.2, 1.555], [1.8, 1.60], [2.6, 1.60], [3.3, 1.575], [3.7, 1.50], [3.95, 1.40]]);
  const wid = curveFn([[0.30, 0.03], [0.45, 0.09], [0.8, 0.15], [1.4, 0.19], [2.6, 0.19], [3.3, 0.15], [3.7, 0.10], [3.95, 0.05]], true);
  const bot = s => s <= 2.45 ? fNaO(s) - 0.04 : s <= 3.2 ? fByI(s) + 0.004 : lerp(0.602, 1.34, sstep(3.2, 3.95, s) * 0.5 + 0.5 * (s - 3.2) / 0.75);
  const S = []; for (let i = 0; i <= 26; i++) S.push(0.30 + 2.149 * i / 26); S.push(2.451); for (let i = 1; i <= 18; i++) S.push(2.451 + 1.499 * i / 18);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.02), w: wid(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(merge([bifurcation(0.15, 0.42, 0.60, 0, 1.28)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
  c.add(pipeGeo([[1.72, 0.662, 0.15], [1.80, 0.85, 0.05], [1.92, 1.1, 0], [2.1, 1.3, 0]], 0.034, { rs: 10 }), c.mp(0x9cc4e4, { metal: 0.8, rough: 0.3 }));
})();
