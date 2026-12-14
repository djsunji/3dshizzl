/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
c = comp({
  id: 'agb', name: 'Accessory gearbox with tower shaft', ata: '72-60', color: 0x7f8b97, anchor: [1.145, 0.442, 0], lift: 30, label: false,
  text: 'The accessory gearbox sits on top of the low-pressure compressor case. It is driven by the high-pressure shaft: a pair of bevel gears in front of the impeller turns the tower shaft, which runs upwards through a strut of the intercompressor case, and an angle gearbox turns the drive forwards. The fuel metering unit with the fuel pump, the oil pumps, the starter-generator and the permanent magnet alternator, which powers the engine control, are mounted on it.',
  facts: [['Abbreviation', 'Accessory gearbox (AGB)'], ['Position', 'on top of the low-pressure compressor case'], ['Drive', 'high-pressure shaft through tower shaft and angle gearbox'], ['Teeth', 'spiral bevel gears'], ['Driven units', 'FMU with fuel pump, oil pumps, starter-generator, PMA']],
  parts: ['Bevel gear on the high-pressure shaft', 'Tower shaft', 'Angle gearbox', 'Gearbox housing', 'Permanent magnet alternator (PMA)']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(loftGeo([{ s: 1.07, y0: 0.245, y1: 0.42, w: 0.2 }, { s: 1.085, y0: 0.232, y1: 0.44, w: 0.225 }, { s: 1.205, y0: 0.232, y1: 0.44, w: 0.225 }, { s: 1.22, y0: 0.245, y1: 0.42, w: 0.2 }], 28), mG);
  c.add(merge([boxS(0.07, 0.075, 0.09, 1.432, 0.232, 0), cylS(0.03, 0.02, 1.39, 0.247, 0, 14)]), mG);                                     // Winkelgetriebe
  c.add(merge([pipeGeo([V3(1.432, 0.078, 0), V3(1.432, 0.20, 0)], 0.009, { seg: 2 }), pipeGeo([V3(1.40, 0.247, 0), V3(1.22, 0.30, 0)], 0.015, { seg: 2 })]), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[1.424, 0.046], [1.424, 0.064], [1.436, 0.074], [1.442, 0.074], [1.442, 0.046]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  c.add(latheS([[-0.05, 0.02], [-0.046, 0.042], [-0.004, 0.042], [0, 0.05]], 1.07, 0.345, 0.115, 16), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));   // PMA
})();

c = comp({
  id: 'start', name: 'Starter-Generator', ata: '80 / 24', color: 0xf08a3c, anchor: [1.34, 0.435, 0.51], lift: 30, label: false,
  text: 'The engine is started electrically; it does not need an APU for this. The DC starter-generator on the accessory gearbox turns the high-pressure spool up through the tower shaft. The control switches the ignition on and releases fuel. If the mixture does not light within 16 seconds, it aborts the start. At 50 % NH starter and ignition switch off, and the engine accelerates to idle by itself. After that the same unit works as a generator for the DC electrical system.',
  facts: [['Type', 'Gleichstrom-Starter-Generator'], ['Position', 'on the accessory gearbox'], ['Ignition and fuel', 'from 8 % NH'], ['Starter and ignition off', 'at 50 % NH'], ['Start abort', 'no light-up after 16 s'], ['Ground idle', '64.2 % NH (about 20,000 rpm)']],
  parts: ['Starter-Generator', 'Junction box', 'Cables']
});
(function () {
  c.add(merge([latheS([[0, 0.05], [0.004, 0.064], [0.02, 0.064], [0.024, 0.075], [0.21, 0.075], [0.22, 0.066], [0.265, 0.066], [0.275, 0.04]], 1.22, 0.345, -0.115, 24), boxS(0.07, 0.03, 0.06, 1.33, 0.432, -0.115)]), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  c.add(pipeGeo([[1.365, 0.455, 0.49], [1.6, 0.50, 0.6], [2.0, 0.60, 0.7], [2.6, 0.64, 0.7]], 0.011), c.mp(c.color, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'fadec', name: 'Engine control (FADEC)', ata: '73-20', color: 0x45525f, anchor: [0.895, 0.377, 8.3], lift: 34, label: false,
  text: 'The full authority digital engine control has two channels that monitor each other. It turns the power lever position into a shaft power and meters the fuel for it. It runs the start, controls the compressor bleed-off valves and protects the engine against too high speed, torque and temperature. In operation a dedicated permanent magnet alternator on the accessory gearbox powers the computer. It exchanges data with the propeller control all the time.',
  facts: [['Position', 'on the left of the air inlet case'], ['Design', '2 channels'], ['Power supply', 'PMA from about 20 % NH, below that aircraft power'], ['Overspeed protection', 'shutdown at 108 % NH'], ['Power ratings', 'MTOP, NTOP, MCL, MCR']],
  parts: ['Two-channel computer', 'Connectors', 'Wiring harness']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), b = [boxAt(0.22, 0.06, 0.24, 0.895, 0.345, 8.3)], k = [];
  for (let i = -3; i <= 3; i++) b.push(boxAt(0.19, 0.012, 0.012, 0.895, 0.381, 8.3 + i * 0.1));
  for (let i = -1; i <= 1; i++) k.push(cylAt(0.016, 0.03, 0.772, 0.345, 8.3 + i * 0.2));
  c.add(merge(b), mB); c.add(merge(k), c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 }));
  c.add(pipeGeo([[1.008, 0.345, 8.3], [1.2, 0.30, 8.0], [1.45, 0.28, 7.8], [1.6, 0.33, 7.9]], 0.008, { rs: 6 }), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', ata: '79', color: 0xe3b53a, anchor: [1.2, 0.352, 6.6], lift: 30, label: false,
  text: 'A common oil system lubricates and cools the engine bearings, the reduction gearbox and the accessory gearbox. The same oil is also the hydraulic fluid for the propeller pitch change. The oil tank is cast into the bottom of the low-pressure compressor case. The pumps on the accessory gearbox push the oil to the consumers and suck it out of the bearing compartments again. In the heat exchanger on the left of the compressor case the oil gives heat to the fuel. Magnetic chip detectors collect metal particles from the oil; in maintenance they show early whether bearings or gears are being damaged.',
  facts: [['Oil tank', 'at the bottom of the low-pressure compressor case'], ['Total oil quantity', '24.9 litres'], ['Oil type', 'PWA 521 type II'], ['Heat exchanger', 'fuel-oil heat exchanger, on the left of the compressor case'], ['Magnetic chip detector', 'engine, gearbox, AC generator']],
  parts: ['Oil tank', 'Oil pumps', 'Fuel-oil heat exchanger', 'Oil pipes']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[1.10, 0.200], [1.31, 0.200], [1.33, 0.22], [1.33, 0.33], [1.31, 0.35], [1.10, 0.35], [1.08, 0.33], [1.08, 0.22]], { a0: 4.7 * H2R, a1: 7.3 * H2R, seg: 12 }), mT);
  c.add(merge([
    latheAt([[0, 0.02], [0.01, 0.02], [0.012, 0.027], [0.028, 0.027], [0.03, 0.01]], 1.2, 0.349, 7.0, { ax: 'r', seg: 14 }),
    latheAt([[-0.1, 0.02], [-0.095, 0.04], [-0.085, 0.046], [0.085, 0.046], [0.095, 0.04], [0.1, 0.02]], 1.21, 0.255, 8.6),
    latheS([[-0.06, 0.02], [-0.056, 0.045], [-0.004, 0.045], [0, 0.052]], 1.07, 0.345, -0.115, 16)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[1.15, 0.352, 4.85], [1.10, 0.335, 4.0], [1.06, 0.31, 3.0], [1.035, 0.31, 2.0], [1.028, 0.34, 1.2], [1.03, 0.362, 0.75]], 0.012));     // Tank -> Pumpen
  P.push(pipeGeo([[1.02, 0.37, 0.5], [1.03, 0.47, 0.0], [1.05, 0.41, 11.0], [1.08, 0.32, 10.0], [1.11, 0.275, 9.2], [1.12, 0.262, 8.8]], 0.011));       // Pumpen -> Wärmetauscher
  P.push(pipeGeo([[1.31, 0.262, 8.6], [1.40, 0.24, 7.6], [1.455, 0.215, 6.6], [1.43, 0.18, 6.0]], 0.009));                                               // -> Lager 3 und 4
  P.push(pipeGeo([[1.455, 0.215, 6.6], [1.6, 0.30, 6.8], [1.8, 0.385, 6.7], [2.0, 0.385, 6.6], [2.06, 0.33, 6.5], [2.2, 0.33, 6.5], [2.38, 0.33, 6.4], [2.43, 0.318, 6.25]], 0.008));   // -> Lager hinten
  P.push(pipeGeo([[1.11, 0.262, 8.75], [1.08, 0.30, 9.4], [1.0, 0.335, 9.75], [0.85, 0.335, 9.8], [0.77, 0.30, 9.9], [0.75, 0.25, 10.2]], 0.01));        // -> Untersetzungsgetriebe
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', ata: '73', color: 0xd13a3a, anchor: [1.305, 0.432, 11.47], lift: 30, label: false,
  text: 'The fuel metering unit (FMU) on the accessory gearbox contains a two-stage pump and the metering valve controlled by the engine computer. On the way the fuel is warmed by the oil in the heat exchanger and filtered. The flow divider under the gas generator case feeds two manifolds that carry the twelve combustor nozzles. Each nozzle has two circuits: one for the start and a second for high power. At shutdown a small reservoir draws the rest out of the manifolds, so that nothing drips and cokes.',
  facts: [['Fuel metering unit (FMU)', 'on the accessory gearbox, with two-stage pump'], ['Filter', '10 µm'], ['Flow divider', 'under the gas generator case'], ['Manifolds', '2'], ['Nozzles', '12 with two circuits each'], ['Purge reservoir', '33 cm³']],
  parts: ['Fuel metering unit (FMU)', 'Fuel-oil heat exchanger', 'Filter', 'Flow divider', '2 manifolds']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([boxS(0.15, 0.14, 0.13, 1.305, 0.345, 0.115), cylS(0.045, 0.05, 1.405, 0.345, 0.115, 16), boxS(0.05, 0.04, 0.05, 1.30, 0.435, 0.115),
    boxAt(0.10, 0.055, 0.08, 1.87, 0.392, 6), cylAt(0.018, 0.05, 1.87, 0.435, 6, { ax: 'r', seg: 10 })]), mU);
  const P = [];
  P.push(pipeGeo([[2.7, 0.62, 11.3], [2.2, 0.58, 11.3], [1.8, 0.52, 11.25], [1.55, 0.47, 11.2], [1.44, 0.40, 11.35]], 0.014));                  // vom Flugzeug zur FMU
  P.push(pipeGeo([[1.30, 0.325, 10.9], [1.27, 0.285, 10.0], [1.25, 0.268, 9.3], [1.24, 0.262, 8.9]], 0.011));                                    // -> Wärmetauscher
  P.push(pipeGeo([[1.16, 0.262, 8.9], [1.19, 0.285, 9.8], [1.24, 0.315, 10.6], [1.26, 0.33, 10.9]], 0.011));                                     // zurück zur FMU
  P.push(pipeGeo([[1.43, 0.33, 11.0], [1.50, 0.30, 10.3], [1.58, 0.30, 9.3], [1.68, 0.385, 8.3], [1.78, 0.40, 7.2], [1.83, 0.40, 6.4]], 0.011)); // dosierter Kraftstoff zum Verteilventil
  P.push(pipeGeo([[1.92, 0.40, 5.9], [2.0, 0.40, 5.9], [2.045, 0.375, 5.9], [2.052, 0.30, 5.9]], 0.007));
  P.push(pipeGeo([[1.92, 0.40, 6.1], [2.01, 0.405, 6.1], [2.058, 0.385, 6.1], [2.064, 0.313, 6.1]], 0.007));
  P.push(torusAt(0.296, 0.005, 2.052, { seg: 72, rs: 6 }), torusAt(0.309, 0.005, 2.064, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, cylAt(0.0035, 0.036, 2.052, 0.281, 0, { ax: 'r', seg: 6 }), mP, 12);
})();

c = comp({
  id: 'ign', name: 'Ignition system', ata: '74', color: 0xa173e0, anchor: [1.93, 0.40, 7.5], lift: 30, label: false,
  text: 'Two igniter plugs reach into the combustor liner. Each is supplied with high voltage by an exciter through a shielded lead. Ignition is used only during the start: at 50 % NH the control switches it off again, and the flame keeps burning by itself. The position of exciters and plugs is assumed in the model.',
  facts: [['Igniter plugs', '2'], ['Ignition off', 'at 50 % NH'], ['Control', 'by the engine computer']],
  parts: ['Exciters', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const ig = [[-0.05, 0.005], [-0.045, 0.009], [0.012, 0.009], [0.014, 0.016], [0.04, 0.016], [0.042, 0.01], [0.055, 0.01]];
  c.add(merge([boxAt(0.11, 0.05, 0.08, 1.585, 0.264, 7.6), boxAt(0.11, 0.05, 0.08, 1.585, 0.264, 4.4), latheAt(ig, 1.93, 0.345, 7.5, { ax: 'r', seg: 10 }), latheAt(ig, 1.93, 0.345, 4.5, { ax: 'r', seg: 10 })]), c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }));
  c.add(merge([pipeGeo([[1.64, 0.275, 7.6], [1.72, 0.39, 7.55], [1.85, 0.412, 7.5], [1.93, 0.405, 7.5]], 0.007, { rs: 6 }), pipeGeo([[1.64, 0.275, 4.4], [1.72, 0.39, 4.45], [1.85, 0.412, 4.5], [1.93, 0.405, 4.5]], 0.007, { rs: 6 })]), c.mp(c.color, { metal: 0.5, rough: 0.4 }));
})();

c = comp({
  id: 'bleed', name: 'Bleed air and bleed valves', ata: '36 / 75', color: 0x9cc4e4, anchor: [2.0, 0.578, 1.2], lift: 40, label: false,
  text: 'The aircraft takes compressed air for air conditioning, pressurisation and de-icing from the engine. There are two ports for this: one behind the low-pressure compressor (P2.7) and one behind the high-pressure compressor (P3). Both lead into the same duct. At high power the low-pressure port is enough, protected by a check valve. At low power the shut-off valve of the high-pressure port opens. Two bleed-off valves (HBOV) on the low-pressure compressor have a different job: at low power and during rapid power changes they let air escape and so keep the compressor away from the surge line. The position of the valves is assumed in the model.',
  facts: [['Low-pressure port', 'P2.7, with check valve'], ['High-pressure port', 'P3, with shut-off valve'], ['Maximum extraction', '6 % (low pressure), 10 % (high pressure)'], ['Bleed-off valves (HBOV)', 'at stations 2.2 and 2.7'], ['Controlled by', 'Engine control (FADEC)']],
  parts: ['Low-pressure duct with check valve', 'High-pressure duct with shut-off valve', 'Common duct to the aircraft', '2 bleed-off valves']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pLP = [[1.365, 0.178, 1.5], [1.40, 0.27, 1.5], [1.50, 0.37, 1.5], [1.62, 0.44, 1.45]], pHP = [[1.80, 0.353, 1.9], [1.80, 0.42, 1.8], [1.84, 0.485, 1.6], [1.92, 0.535, 1.28]];
  const pC = [[1.62, 0.44, 1.45], [1.75, 0.50, 1.35], [2.0, 0.55, 1.2], [2.4, 0.58, 1.1], [2.72, 0.59, 1.0]];
  c.add(merge([pipeGeo(pLP, 0.024, { rs: 10 }), pipeGeo(pHP, 0.02, { rs: 10 }), pipeGeo(pC, 0.028, { rs: 10 })]), mP);
  const hb = [[0, 0.02], [0.005, 0.031], [0.045, 0.031], [0.05, 0.022], [0.078, 0.022], [0.08, 0.026], [0.086, 0.026]];
  c.add(merge([valveOn(pLP, { s: 1.47 }, 0.024, { dir: 'aft' }), valveOn(pHP, 0.55, 0.02, { dir: 'aft' }),
    latheAt(hb, 1.142, fTipC(1.142) + 0.017, 2.4, { ax: 'r', seg: 14 }), latheAt(hb, 1.354, fTipC(1.354) + 0.009, 2.6, { ax: 'r', seg: 14 })]), mV);
})();

c = comp({
  id: 'propctl', name: 'Propeller control', ata: '61-20', color: 0x58c4dc, anchor: [1.035, 0.661, 0.68], lift: 30, label: false,
  text: 'The propeller electronic control (PEC) is a computer of its own. It commands the propeller control unit (PCU) on the gearbox, which meters the oil pressure for pitch change in the hub. In flight it holds the selected speed to within one revolution per minute and synchronises the blade positions of both propellers, which lowers the noise in the cabin. There is no mechanical link to the cockpit. An independent overspeed governor steps in if the propeller turns too fast. If an engine fails during take-off, the automatic system feathers the propeller; an electric auxiliary pump is also available for this.',
  facts: [['Propeller electronic control (PEC)', 'electronic, position assumed in the model'], ['Propeller control unit (PCU)', 'hydromechanical, driven by the gearbox'], ['Speed governing', 'to within ± 1 rpm'], ['Synchrophasing', 'to within ± 1°'], ['Overspeed governor', 'with flyweights, acts at about 105 %'], ['Auxiliary feathering pump', 'electric, 28 V DC, behind the gearbox'], ['Selectable speeds', '1,020, 900 and 850 rpm']],
  parts: ['Propeller electronic control (PEC)', 'Propeller control unit (PCU)', 'Overspeed governor', 'Auxiliary pump']
});
(function () {
  const mU = c.ms(0x3d95aa, { metal: 0.6, rough: 0.42 });
  c.add(merge([boxS(0.17, 0.10, 0.20, 1.035, 0.57, -0.23), cylS(0.014, 0.03, 0.936, 0.57, -0.18, 10), cylS(0.014, 0.03, 0.936, 0.57, -0.28, 10)]), c.ms(0x2f5f6b, { metal: 0.5, rough: 0.5 }));
  c.add(merge([
    latheS([[0, 0.05], [0.018, 0.05], [0.022, 0.043], [0.095, 0.043], [0.105, 0.03], [0.13, 0.03]], 0.747, HP, 0),
    latheS([[0, 0.036], [0.07, 0.036], [0.08, 0.025], [0.095, 0.025]], 0.767, HP - 0.02, 0.215, 16),
    latheS([[0, 0.034], [0.05, 0.034], [0.054, 0.04], [0.12, 0.04], [0.13, 0.025]], 0.767, HP - 0.02, -0.215, 16)
  ]), mU);
  c.add(merge([pipeGeo([V3(0.95, 0.55, -0.16), V3(0.91, 0.47, -0.07), V3(0.875, 0.41, -0.02)], 0.006, { rs: 6 }), pipeGeo([V3(0.95, 0.53, -0.26), V3(0.92, 0.42, -0.25), V3(0.895, 0.37, -0.225)], 0.006, { rs: 6 })]), c.mp(c.color, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'rgbacc', name: 'AC generator and hydraulic pump', ata: '24 / 29', color: 0x5d7fa8, anchor: [0.89, 0.616, 11.47], lift: 30, label: false,
  text: 'Two aircraft units are driven not by the gas generator but by the reduction gearbox, so they turn with the propeller: the AC generator and the hydraulic pump. The generator supplies alternating current whose frequency varies with propeller speed. The pump supplies one of the hydraulic systems of the aircraft.',
  facts: [['Position', 'rear face of the reduction gearbox'], ['Drive', 'gearbox, turns with the propeller'], ['AC generator', 'own magnetic chip detector in the oil']],
  parts: ['AC generator', 'Hydraulic pump', 'Hydraulic lines']
});
(function () {
  c.add(latheS([[0, 0.045], [0.004, 0.062], [0.02, 0.062], [0.024, 0.072], [0.20, 0.072], [0.21, 0.06], [0.245, 0.06], [0.255, 0.035]], 0.767, HP + 0.14, 0.17, 24), c.ms(c.color, { metal: 0.6, rough: 0.4 }));
  c.add(latheS([[0, 0.04], [0.004, 0.052], [0.018, 0.052], [0.022, 0.046], [0.11, 0.046], [0.12, 0.032], [0.15, 0.032]], 0.767, HP + 0.14, -0.17, 20), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(merge([pipeGeo([V3(0.905, 0.50, -0.2), V3(1.0, 0.46, -0.36), V3(1.3, 0.50, -0.43), V3(1.8, 0.57, -0.45)], 0.01), pipeGeo([V3(0.905, 0.535, -0.2), V3(1.0, 0.50, -0.375), V3(1.3, 0.54, -0.44), V3(1.8, 0.61, -0.455)], 0.008)]), c.mp(0x8a8f96, { metal: 0.6, rough: 0.4 }));
})();

c = comp({
  id: 'sens', name: 'Sensors', ata: '77 / 73-21', color: 0xff4fa3, anchor: [2.09, 0.305, 0.75], lift: 34, label: false,
  text: 'For each engine the cockpit shows torque (TRQ), propeller speed (NP), inter-turbine temperature (ITT), the speeds NH and NL and the fuel flow. The most important values are measured twice. The temperature is not measured at the combustor exit, where it would be too hot, but further aft between the turbines. In the model the ring of probes sits in the transition duct in front of the power turbine. The T1.8 sensor in the intake gives the engine computer the air temperature from which it calculates the allowed power. The position of most sensors is assumed in the model.',
  facts: [['T1.8', 'intake, dual resistance sensor'], ['NH-Geber', '2, magnetic'], ['ITT-Grenze', '880 °C, short-term 920 °C'], ['Take-off torque limit', '106 %'], ['Others', 'NL, P3, oil temperature, chip detectors']],
  parts: ['T1.8', 'NH-Geber', 'NL-Geber', 'Torque sensor', 'ITT probes', 'P3-Geber']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t18 = c.add(merge([boxS(0.03, 0.055, 0.012, 0.55, -0.232, 0.08), boxS(0.035, 0.025, 0.035, 0.55, -0.188, 0.08)]), mS);          // T1.8 (sitzt im Einlaufkanal)
  c.dep = [{ o: t18, host: 'intake' }];
  const L = [];
  L.push(boxS(0.03, 0.03, 0.03, 1.13, 0.455, 0.05), boxS(0.03, 0.03, 0.03, 1.13, 0.455, -0.05));                                         // NH A und B
  L.push(cylAt(0.007, 0.05, 1.075, 0.212, 10.6, { ax: 'r', seg: 8 }), boxAt(0.03, 0.026, 0.03, 1.075, 0.248, 10.6));                    // NL
  [4.4, 7.6].forEach(h => L.push(cylAt(0.007, 0.075, 0.7185, 0.087, h, { ax: 'r', seg: 8 }), boxAt(0.03, 0.026, 0.03, 0.7185, 0.136, h)));   // Drehmoment A und B
  L.push(cylAt(0.012, 0.03, 1.86, 0.37, 1.0, { ax: 'r', seg: 8 }));                                                                      // P3
  L.push(boxAt(0.03, 0.026, 0.03, 1.33, 0.262, 8.6));                                                                                    // Öltemperatur
  L.push(cylAt(0.01, 0.03, 0.52, 0.108, 6, { ax: 'r', seg: 8 }), cylAt(0.01, 0.03, 1.2, 0.36, 5.2, { ax: 'r', seg: 8 }));               // Magnetstopfen
  c.add(merge(L), mS);
  const rT = fTipT(2.09);
  ringAt(c.stat, merge([cylAt(0.005, 0.07, 2.09, rT - 0.012, 0, { ax: 'r', seg: 6 }), boxAt(0.02, 0.022, 0.026, 2.09, rT + 0.032, 0)]), mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(rT + 0.044, 0.004, 2.094, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', ata: '26', color: 0xff8c5a, anchor: [1.98, 0.42, 9], lift: 30, label: false,
  text: 'Thin helium-filled detector tubes watch the fire zones of the nacelle. If one spot gets too hot, the pressure in the tube rises and triggers the fire warning in the cockpit. Each engine has three loops: one for the engine zone, one for the wing leading edge zone and one for the landing gear bay. Two bottles in the left wing root are ready for extinguishing and can be discharged into either engine. The routing of the loops is assumed in the model.',
  facts: [['Detector loops', '3 per engine'], ['Zones', 'engine, wing leading edge, landing gear bay'], ['Principle', 'helium-filled detector tube with pressure switch'], ['Extinguisher bottles', '2, in the left wing root']],
  parts: ['Detector loops in the engine bay', 'Connections']
});
(function () {
  const P = [pipeGeo(arc(1.98, 0.42, 7.2, 16.8, 34), 0.0035, { rs: 5 })];
  [5.35, 6.65].forEach(h => P.push(pipeGeo([[1.12, 0.385, h], [1.5, 0.42, h], [1.9, 0.455, h], [2.25, 0.42, h]], 0.0035, { rs: 5 })));
  c.add(merge(P), c.mp(c.color, { metal: 0.4, rough: 0.4 }));
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.98, 0.42, 7.15), boxAt(0.04, 0.02, 0.03, 1.10, 0.385, 5.35), boxAt(0.04, 0.02, 0.03, 1.10, 0.385, 6.65)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();
