/* ====================== ANBAUGERÄTE UND SYSTEME ======================
   Gesichert sind die Bauteile und ihre Aufgaben (Kennblatt, Baugruppenbeschreibung, Unfallberichte).
   Die genaue Lage der Geräte am Getriebe und der Verlauf der Leitungen sind angenähert. */
c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', ata: '72-60', color: 0x7f8b97, anchor: [0.815, 0.705, 6], lift: 30, label: false,
  text: 'At the front of the high-pressure shaft a bevel gear meshes with the tower shaft. It runs through the lower strut of the intermediate case into the accessory gearbox, which hangs under the engine. There it drives the generator, hydraulic pump, fuel pump with control, the oil pumps and the N2 speed sensor. During the start the power flows the other way: the air starter turns the high-pressure shaft up through gearbox and tower shaft. A second, small drive sits at the front in the hub of the inlet case, on the low-pressure shaft. It drives the N1 speed sensor and the scavenge pump of bearing No. 1.',
  facts: [['Position', 'under the engine, on the intermediate case'], ['Drive', 'high-pressure shaft (N2) through the tower shaft'], ['Starter', '0.597 : 1 to N2'], ['Generator drive', '0.700 : 1'], ['Hydraulic pump', '0.292 : 1'], ['N2-Drehzahlgeber', '0.343 : 1'], ['Front accessory drive', 'N1 speed sensor (0.489 : 1), scavenge pump bearing No. 1'], ['In the model', 'arrangement of the units on the gearbox approximated']],
  parts: ['Bevel gear on the high-pressure shaft', 'Tower shaft', 'Gearbox housing', 'Generator with constant speed drive', 'Hydraulic pump']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(revolve([[0.70, 0.565], [0.92, 0.565], [0.93, 0.575], [0.93, 0.695], [0.92, 0.705], [0.70, 0.705], [0.69, 0.695], [0.69, 0.575]], { a0: 5.1 * H2R, a1: 6.9 * H2R, seg: 14 }), mG);
  /* Aufhängung am Zwischengehäuse und Gehäuse der Königswelle */
  c.add(merge([cylAt(0.036, 0.075, 0.825, 0.532, 6, { ax: 'r', seg: 14 }), boxAt(0.05, 0.075, 0.04, 0.825, 0.532, 5.45), boxAt(0.05, 0.075, 0.04, 0.825, 0.532, 6.55)]), mG);
  c.add(pipeGeo([P3(0.832, 0.118, 6), P3(0.832, 0.57, 6)], 0.011, { seg: 2 }), mSh);
  c.add(cylAt(0.021, 0.03, 0.832, 0.119, 6, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.822, 0.0848], [0.842, 0.0848], [0.842, 0.098], [0.822, 0.108]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Generator mit Konstantdrehzahlantrieb (vorn links) und Hydraulikpumpe (vorn rechts) */
  c.add(latheAt([[-0.43, 0.03], [-0.425, 0.06], [-0.40, 0.078], [-0.26, 0.078], [-0.255, 0.084], [-0.235, 0.084], [-0.23, 0.07], [-0.20, 0.07], [-0.196, 0.086], [-0.05, 0.086], [-0.046, 0.094], [-0.008, 0.094], [-0.004, 0.07], [0, 0.07]], 0.69, 0.645, 6.55), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[-0.20, 0.02], [-0.195, 0.036], [-0.17, 0.04], [-0.14, 0.04], [-0.135, 0.052], [-0.03, 0.052], [-0.026, 0.066], [-0.008, 0.066], [-0.004, 0.045], [0, 0.045]], 0.69, 0.635, 5.45), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Start system', ata: '80', color: 0xf08a3c, anchor: [1.05, 0.725, 5.45], lift: 30, label: false,
  text: 'Compressed air from the APU, the running second engine or a ground cart flows through the starter valve into the air starter on the accessory gearbox. Its turbine turns the high-pressure shaft up through gearbox and tower shaft. At about 20 % N2 the pilot moves the start lever to idle: fuel and ignition come on together. Once the engine sustains itself, the starter is switched off and the starter valve closes.',
  facts: [['Air starter', 'on the accessory gearbox, 0.597 : 1 to N2'], ['Air source', 'APU, other engine or ground cart'], ['Fuel and ignition', 'start lever to idle at about 20 % N2'], ['Starter off', 'in the model at 38 % N2 (approximate)']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[0, 0.06], [0.004, 0.06], [0.008, 0.085], [0.026, 0.085], [0.03, 0.062], [0.05, 0.062], [0.06, 0.078], [0.15, 0.078], [0.16, 0.068], [0.19, 0.068], [0.23, 0.06], [0.235, 0.045]], 0.93, 0.64, 5.45), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[1.64, 0.56, 1.75], [1.56, 0.56, 1.75], [1.45, 0.56, 1.9], [1.33, 0.56, 2.2]].concat(arc(1.26, 0.562, 2.6, 4.4, 6), [[1.21, 0.566, 4.75], [1.14, 0.572, 5.05], [1.10, 0.578, 5.25]]);
  c.add(merge([pipeGeo(path, 0.03, { rs: 10 }), cylAt(0.042, 0.016, 1.633, 0.56, 1.75, { seg: 18 })]), mD);          // Flansch: Anschluss an die Luftleitung des Flugzeugs
  c.add(valveOn(path, 0.5, 0.03, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'fcu', name: 'Fuel control (JFC60)', ata: '73-20', color: 0x8a9a6a, anchor: [1.185, 0.692, 6.55], lift: 30, label: false,
  text: 'The JT8D has no engine computer. A hydromechanical fuel control by Hamilton Standard meters the fuel purely mechanically, with flyweights, pressure bellows and cams. It works with four inputs: thrust lever position, N2 speed, inlet temperature Tt2 and burner pressure. From these it sets the largest and the smallest allowed fuel flow, so that the compressor does not surge during acceleration and the flame does not go out during deceleration. The pilots set the thrust by the EPR gauge and watch the speed and exhaust temperature limits by hand.',
  facts: [['Type', 'hydromechanical, Hamilton Standard JFC60'], ['Inputs', 'thrust lever, N2, Tt2, burner pressure'], ['Tt2 sensor', 'inlet case, 7 o\'clock'], ['Thrust setting', 'by hand, using EPR'], ['In the model', 'position on the gearbox and pipes approximated']],
  parts: ['Control', 'Tt2 line', 'Burner pressure sense line', 'Linkage to the thrust lever']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.55, rough: 0.5 }), mP = c.mp(0xb8c79a, { metal: 0.5, rough: 0.45 });
  c.add(merge([boxAt(0.15, 0.11, 0.13, 1.185, 0.635, 6.55), cylAt(0.036, 0.07, 1.295, 0.635, 6.55, { seg: 14 }), cylAt(0.014, 0.05, 1.17, 0.70, 6.55, { ax: 't', seg: 10 }), boxAt(0.016, 0.05, 0.012, 1.168, 0.72, 6.69)]), mB);
  c.add(merge([
    pipeGeo([[0.03, 0.548, 7.0], [0.15, 0.556, 7.0], [0.46, 0.556, 7.0], [0.70, 0.535, 7.0], [0.95, 0.53, 6.95], [1.10, 0.545, 6.85], [1.16, 0.585, 6.7]], 0.004, { rs: 6 }),
    pipeGeo([[1.50, 0.372, 6.7], [1.50, 0.46, 6.7], [1.49, 0.525, 6.7], [1.44, 0.55, 6.68], [1.34, 0.575, 6.62], [1.27, 0.60, 6.58]], 0.004, { rs: 6 }),
    pipeGeo([[1.165, 0.74, 6.71], [1.13, 0.68, 7.5], [1.10, 0.60, 8.2]].concat(arc(1.08, 0.57, 8.7, 11.0, 6)), 0.006, { rs: 6 })
  ]), mP);
  c.add(merge([boxAt(0.05, 0.014, 0.03, 1.08, 0.572, 11.02), cylAt(0.01, 0.022, 1.08, 0.572, 11.02, { ax: 'r', seg: 10 })]), mB);                    // Umlenkhebel: von hier laufen die Seilzüge in den Flügel
})();

c = comp({
  id: 'oil', name: 'Oil system', ata: '79', color: 0xe3b53a, anchor: [0.43, 0.79, 7.5], lift: 30, label: false,
  text: 'The pressure pump in the accessory gearbox draws oil from the tank and pushes it through the fuel-oil cooler to the seven main bearings and the gearboxes. Scavenge pumps suck it out of the bearing compartments again: the front one sits in the front accessory drive at bearing No. 1, the rearmost at bearing No. 6. The lines to them run through hollow struts, at the front through the inlet guide vane at 6 o\'clock, in the middle through the diffuser case. In the cooler the hot oil gives its heat to the fuel. That helps twice: the oil stays cool and the fuel is warmed up.',
  facts: [['Oil pressure', '40 to 55 psi (2.8 to 3.8 bar)'], ['Minimum pressure', '35 psi (2.4 bar)'], ['Oil tank', '4.5 US gallons (17 litres)'], ['Scavenge pumps', 'among others at bearings No. 1 and No. 6'], ['Cooling', 'Fuel-oil cooler'], ['In the model', 'position of tank, cooler and lines approximated']],
  parts: ['Oil tank', 'Fuel-oil cooler', 'Line to bearing No. 1', 'Line to bearing No. 4', 'Line to bearing No. 6']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 }), mU = c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 });
  c.add(latheAt([[0, 0.05], [0.012, 0.085], [0.035, 0.11], [0.07, 0.12], [0.31, 0.12], [0.345, 0.11], [0.368, 0.085], [0.38, 0.05]], 0.24, 0.67, 7.5, { seg: 28 }), mT);
  c.add(merge([
    cylAt(0.024, 0.034, 0.50, 0.6816, 7.856, { ax: 't', seg: 12 }),
    latheAt([[0, 0.02], [0.006, 0.045], [0.21, 0.045], [0.216, 0.02]], 1.29, 0.60, 5.3),
    cylAt(0.05, 0.012, 1.33, 0.60, 5.3, { seg: 16 }), cylAt(0.05, 0.012, 1.47, 0.60, 5.3, { seg: 16 })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[0.615, 0.66, 7.5], [0.68, 0.655, 7.42], [0.74, 0.645, 7.2], [0.76, 0.64, 6.88]], 0.012));                                                       // Tank -> Pumpe im Getriebe
  P.push(pipeGeo([[0.93, 0.67, 6.05], [1.05, 0.67, 6.02], [1.18, 0.665, 5.9], [1.25, 0.63, 5.6], [1.29, 0.60, 5.3]], 0.011));                                      // Getriebe -> Kühler
  P.push(pipeGeo([[1.506, 0.60, 5.3], [1.56, 0.575, 5.5], [1.64, 0.548, 5.62], [1.75, 0.538, 5.65], [2.2, 0.538, 5.65], [2.5, 0.538, 5.3], [2.62, 0.538, 4.8], [2.67, 0.536, 4.55], [2.69, 0.52, 4.5], [2.69, 0.40, 4.5], [2.69, 0.25, 4.5], [2.685, 0.14, 4.5], [2.66, 0.095, 4.5]], 0.008));   // Lager Nr. 6
  P.push(pipeGeo([[1.40, 0.56, 5.45], [1.435, 0.535, 5.75], [1.455, 0.515, 5.95], [1.455, 0.42, 6.0], [1.455, 0.30, 6.0], [1.45, 0.19, 6.0]], 0.006));           // Lager Nr. 4 durch die Diffusorstrebe
  P.push(pipeGeo([[0.69, 0.60, 6.12], [0.60, 0.572, 6.1], [0.40, 0.565, 6.06], [0.15, 0.562, 6.03], [0.09, 0.556, 6.0], [0.068, 0.535, 6.0]], 0.008));            // nach vorn zum Eintrittsgehäuse
  P.push(pipeGeo([P3(0.066, 0.54, 6), P3(0.066, 0.17, 6)], 0.0035, { seg: 4, rs: 6 }));                                                                              // durch die Vorleitschaufel auf 6 Uhr
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', ata: '73', color: 0xd13a3a, anchor: [1.60, 0.60, 6], lift: 30, label: false,
  text: 'The fuel comes from the wing tank under boost pressure. A heater uses hot compressor air to melt ice out of the fuel before it can block the filter. The pump on the accessory gearbox pressurises it, the fuel control meters the flow, and the flowmeter measures it for the indication in the cockpit. The pressurising and dump valve splits the fuel into two manifolds: the primary manifold feeds the nozzles from the start, the secondary manifold joins in at higher power. Nine duplex nozzles sit on the diffuser case, one in the dome of each combustion chamber.',
  facts: [['Nozzles', '9 duplex nozzles (primary and secondary flow)'], ['Fuel flow at idle', 'about 500 kg/h (NASA measurement, JT8D-17)'], ['Fuel flow at take-off', 'about 3,750 kg/h (JT8D-9)'], ['Per chamber at take-off', 'about 0.14 kg/s (JT8D-17)'], ['Specific fuel consumption at take-off', '0.57 lb/(lbf·h) (JT8D-9)'], ['In the model', 'position of units and manifolds approximated']],
  parts: ['Supply from the wing', 'Fuel heater', 'Fuel pump', 'Filter', 'Flow meter', 'Pressurising and dump valve', 'Manifolds']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.09, 0.058], [0.095, 0.066], [0.15, 0.066], [0.16, 0.05], [0.17, 0.03]], 0.93, 0.635, 6.55),       // Pumpe
    latheAt([[0, 0.018], [0.008, 0.036], [0.152, 0.036], [0.16, 0.018]], 1.00, 0.635, 7.05),                                                                              // Vorwärmer
    cylAt(0.034, 0.085, 1.02, 0.742, 6.55, { ax: 'r', seg: 14 }),                                                                                                         // Filter
    latheAt([[-0.05, 0.012], [-0.045, 0.024], [-0.03, 0.024], [-0.028, 0.019], [0.028, 0.019], [0.03, 0.024], [0.045, 0.024], [0.05, 0.012]], 1.35, 0.555, 6.2),         // Durchflussmesser
    latheAt([[-0.05, 0.02], [-0.045, 0.034], [0.045, 0.034], [0.05, 0.02]], 1.60, 0.565, 6), cylAt(0.016, 0.03, 1.60, 0.607, 6, { ax: 'r', seg: 10 })                    // Druckhalte- und Ablassventil
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.66, 0.555, 11.0], [1.58, 0.555, 11.0], [1.42, 0.558, 10.6], [1.30, 0.562, 10.1]].concat(arc(1.24, 0.565, 9.6, 7.9, 5), [[1.20, 0.585, 7.6], [1.165, 0.612, 7.3], [1.158, 0.633, 7.07]]), 0.017), cylAt(0.025, 0.014, 1.654, 0.555, 11.0, { seg: 14 }));   // vom Flügel zum Vorwärmer
  P.push(pipeGeo([[1.002, 0.635, 7.05], [0.975, 0.66, 6.95], [0.985, 0.675, 6.68]], 0.014));                                                                             // Vorwärmer -> Pumpe
  P.push(pipeGeo([[1.262, 0.60, 6.5], [1.28, 0.575, 6.3], [1.30, 0.555, 6.2]], 0.011));                                                                                  // Regler -> Durchflussmesser
  P.push(pipeGeo([[1.40, 0.555, 6.2], [1.47, 0.56, 6.1], [1.55, 0.565, 6.0]], 0.011));                                                                                   // -> Druckhalteventil
  P.push(pipeGeo([P3(1.588, 0.538, 5.96), P3(1.588, 0.422, 5.96)], 0.006, { seg: 3 }), pipeGeo([P3(1.608, 0.538, 6.04), P3(1.608, 0.430, 6.04)], 0.006, { seg: 3 }));   // durch den Nebenstromkanal
  P.push(torusAt(0.420, 0.006, 1.588, { seg: 72, rs: 6 }), torusAt(0.428, 0.006, 1.608, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, merge([pipeGeo([P3(1.588, 0.420, 0), P3(1.598, 0.411, 0)], 0.004, { seg: 2, rs: 5 }), pipeGeo([P3(1.608, 0.428, 0), P3(1.600, 0.411, 0)], 0.004, { seg: 2, rs: 5 })]), mP, 9);
})();

c = comp({
  id: 'ign', name: 'Ignition system', ata: '74', color: 0xa173e0, anchor: [1.49, 0.595, 4.6], lift: 30, label: false,
  text: 'Two igniter plugs are enough for nine combustion chambers: they sit in chambers 4 and 7, and from there the flame runs through the crossover tubes into all the others. The exciter charges capacitors and discharges them through the plugs. For engine start it works with the high energy of 20 joules. For take-off, landing and bad weather there is continuous ignition with 4 joules on the plug of chamber 7. It relights at once if the flame goes out.',
  facts: [['Igniter plugs', '2, in combustion chambers 4 and 7'], ['High energy', '20 joules, for engine start'], ['Low energy', '4 joules, continuous ignition, chamber 7'], ['Flame propagation', 'crossover tubes between the chambers'], ['In the model', 'position of the exciter approximated']],
  parts: ['Ignition exciter', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  const plug = h => merge([cylAt(0.007, 0.172, 1.70, 0.441, h, { ax: 'r', seg: 8 }), latheAt([[0, 0.012], [0.004, 0.018], [0.02, 0.018], [0.024, 0.012], [0.04, 0.012], [0.044, 0.008]], 1.70, 0.518, h, { ax: 'r', seg: 10 })]);
  c.add(merge([boxAt(0.15, 0.05, 0.11, 1.49, 0.568, 4.6), plug(4), plug(8)]), mU);
  c.add(merge([
    pipeGeo([[1.565, 0.568, 4.55], [1.64, 0.566, 4.3], [1.70, 0.562, 4.0]], 0.006, { rs: 6 }),
    pipeGeo([[1.565, 0.568, 4.7], [1.66, 0.565, 5.0]].concat(arc(1.70, 0.562, 5.3, 7.7, 8), [[1.70, 0.562, 8.0]]), 0.006, { rs: 6 })
  ]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air and bleed valves', ata: '36 / 75-30', color: 0x9cc4e4, anchor: [1.6, 0.586, 0.9], lift: 40, label: false,
  text: 'The compressor supplies compressed air for the aircraft. Normally it comes from the 8th stage. If that pressure is not enough at low power, 13th-stage air is added, which flows through the hollow struts of the diffuser case into a ring manifold. The ducts run along the top of the engine to the wing. Bleed valves also protect the compressor: at low speed the front stages deliver more air than the rear stages can swallow. The valves then let air escape into the bypass duct. They are controlled by a pressure ratio bleed control that compares the compressor pressure Ps3 with the inlet pressure Pt2. At high power they are closed.',
  facts: [['Bleed air for the aircraft', '8th stage, at low power also 13th stage'], ['13th stage', 'ring manifold on the diffuser case'], ['Bleed valves', 'on the inner duct over the high-pressure compressor, 1 or 3 depending on the version'], ['Control (PRBC)', 'compares Ps3 with Pt2'], ['Pt2 sensor of the control', 'inlet case, 5 o\'clock'], ['In the model', 'Valves open below about 60 % N1 (approximate)']],
  parts: ['8th-stage bleed duct', '13th-stage bleed duct', 'Bleed valves', 'Pressure ratio bleed control (PRBC)', 'Pt2 and Ps3 sense lines']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const p8 = [[1.03, 0.33, 0.35], [1.03, 0.44, 0.35], [1.04, 0.51, 0.35], [1.09, 0.546, 0.33], [1.3, 0.555, 0.3], [1.9, 0.555, 0.2], [2.25, 0.553, 0.15]];
  const p13 = [[1.39, 0.366, 1.0], [1.39, 0.46, 1.0], [1.40, 0.52, 1.0], [1.45, 0.55, 0.98], [1.6, 0.555, 0.9], [1.9, 0.555, 0.65], [2.25, 0.553, 0.55]];
  c.add(merge([pipeGeo(p8, 0.026, { rs: 10 }), pipeGeo(p13, 0.022, { rs: 10 }), cylAt(0.036, 0.016, 2.243, 0.553, 0.15, { seg: 18 }), cylAt(0.032, 0.016, 2.243, 0.553, 0.55, { seg: 16 })]), mP);   // Flansche: Anschluss an die Leitungen im Flügel
  /* Druckverhältnis-Regler mit den Messleitungen Pt2 (vom Eintrittsgehäuse, 5 Uhr) und Ps3 (6. Stufe) */
  c.add(merge([
    pipeGeo([[0.03, 0.548, 5.0], [0.15, 0.556, 5.0], [0.46, 0.556, 4.9], [0.6, 0.535, 4.7], [0.8, 0.53, 4.3], [0.92, 0.538, 4.0]], 0.004, { rs: 6 }),
    pipeGeo([[0.90, 0.49, 3.9], [0.905, 0.52, 3.9], [0.93, 0.538, 3.9]], 0.004, { rs: 6 })
  ]), mP);
  /* Abblaseventile: Gehäuse zwischen Verdichtergehäuse und innerem Kanal, Teller hebt in den Nebenstrom ab */
  const HV = [2.0, 4.5, 8.0], sV = 1.10, body = [boxAt(0.12, 0.06, 0.10, 0.98, 0.545, 3.9), valveOn(p8, { s: 1.5 }, 0.026, { dir: 'tan' }), valveOn(p13, { s: 1.75 }, 0.022, { dir: 'tan' })];
  HV.forEach(h => {
    body.push(cylAt(0.034, 0.052, sV, 0.332, h, { ax: 'r', seg: 16 }), revolve([[-0.004, 0.034], [0.004, 0.034], [0.004, 0.043], [-0.004, 0.043]], { seg: 20 }).rotateZ(PI / 2).translate(sV, fByI(sV) + 0.001, 0).rotateX(-h * H2R));
    const t = new T.Mesh(cylAt(0.032, 0.006, sV, fByI(sV) + 0.004, h, { ax: 'r', seg: 20 }), mV); c.stat.add(t);
    BLV.push({ o: t, d: P3(0, 1, h) });
  });
  c.add(merge(body), mV);
})();

c = comp({
  id: 'ai', name: 'Anti-ice', ata: '30 / 75-10', color: 0x7ed0b8, anchor: [0.45, 0.591, 2.05], lift: 30, label: false,
  text: 'Ice at the engine inlet disturbs the flow and can fall into the compressor in chunks. That is why everything in the airflow in front of the first rotor is heated. Two valves, one left and one right, release hot 8th-stage air. It flows forwards through ducts on the outside of the engine to the connections at 10 and 2 o\'clock, on through the hollow inlet guide vanes and into the nose dome. A third valve leads 13th-stage air into the intake lip. If the Pt2 probe in the nose dome ices up, the cockpit shows too high a pressure ratio and the crew sets too little thrust. In 1982 this contributed to the crash of a Boeing 737-200 in Washington.',
  facts: [['Inlet guide vanes and nose dome', '8th-stage air, 2 valves (left and right)'], ['Connections on the inlet case', '10 and 2 o\'clock'], ['Intake lip', '13th-stage air, 1 valve'], ['Also protects', 'the Pt2 probe and so the EPR indication'], ['Accident', 'Air Florida flight 90, 13 January 1982']],
  parts: ['Anti-ice duct right', 'Anti-ice duct left', 'Anti-ice valves', 'Duct to the intake lip']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const side = k => [[1.03, 0.33, 2.2], [1.03, 0.44, 2.2], [1.02, 0.505, 2.2], [0.98, 0.535, 2.15], [0.80, 0.545, 2.1], [0.55, 0.56, 2.0], [0.30, 0.575, 2.0], [0.12, 0.575, 2.0], [0.075, 0.562, 2.0], [0.066, 0.544, 2.0]].map(p => [p[0], p[1], k > 0 ? p[2] : 12 - p[2]]);
  const pR = side(1), pL = side(-1);
  const pN = [[1.36, 0.366, 1.6], [1.36, 0.46, 1.6], [1.35, 0.52, 1.6], [1.31, 0.55, 1.55], [1.15, 0.565, 1.2], [0.95, 0.572, 0.95], [0.6, 0.575, 0.9], [0.2, 0.58, 0.9], [0.02, 0.585, 0.9]];
  const pNf = [[0.02, 0.585, 0.9], [-0.2, 0.578, 0.9], [-0.5, 0.578, 0.9], [-0.75, 0.575, 0.9], [-0.862, 0.566, 0.9]];
  c.add(merge([pipeGeo(pR, 0.016), pipeGeo(pL, 0.016), pipeGeo(pN, 0.014)]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNf, 0.014), mP), host: 'inlet' }];                                  // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pR, { s: 0.68 }, 0.016, { dir: 'out' }), valveOn(pL, { s: 0.68 }, 0.016, { dir: 'out' }), valveOn(pN, { s: 0.45 }, 0.014, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors and indications', ata: '77', color: 0xff4fa3, anchor: [2.79, 0.40, 1], lift: 34, label: false,
  text: 'Five gauges per engine guide the pilots: EPR, N1, exhaust gas temperature (EGT), N2 and fuel flow. The most important is the engine pressure ratio EPR. It compares the total pressure behind the turbine (Pt7) with the one at the inlet (Pt2) and is a direct measure of thrust. Pt2 is measured by the probe in the tip of the nose dome, Pt7 by probes in the turbine exhaust case. The EGT thermocouples sit there too. The speed sensors are small generators: the one for N1 sits in the front accessory drive, the one for N2 on the accessory gearbox. Two more sensors for the controls sit on the outer ring of the inlet case: Pt2 for the bleed valves and Tt2 for the fuel control.',
  facts: [['EPR', 'Pt7 / Pt2, the thrust-setting parameter'], ['EPR at take-off', 'about 2.0 (JT8D-9, sea level)'], ['EGT limit at take-off', '590 °C (JT8D-9A)'], ['N1', '100 % ≈ 8,590 rpm'], ['N2', '100 % = 12,250 rpm'], ['Speed sensors', 'N1 at 0.489 : 1, N2 at 0.343 : 1'], ['In the model', 'number and position of the Pt7 and EGT probes approximated']],
  parts: ['Pt2 probe in the nose dome', 'Pt2 and Tt2 sensors on the inlet case', 'N1-Drehzahlgeber', 'N2-Drehzahlgeber', 'Pt7-Sonden', 'EGT-Thermoelemente']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const pt2 = c.add(merge([cylAt(0.0045, 0.06, -0.385, 0, 0, { seg: 8 }), cylAt(0.009, 0.014, -0.355, 0, 0, { seg: 10 })]), mS);                // Pt2-Sonde (gehört zur Nasenhaube)
  c.dep = [{ o: pt2, host: 'dome' }];
  const L = [];
  [5, 7].forEach(h => L.push(cylAt(0.005, 0.07, 0.03, 0.493, h, { ax: 'r', seg: 8 }), boxAt(0.03, 0.022, 0.03, 0.03, 0.551, h)));               // Pt2 (5 Uhr), Tt2 (7 Uhr)
  L.push(cylAt(0.016, 0.03, -0.07, 0.04, 0, { seg: 10 }));                                                                                      // N1-Drehzahlgeber im vorderen Hilfsantrieb
  L.push(cylAt(0.022, 0.07, 0.655, 0.665, 6, { seg: 12 }));                                                                                     // N2-Drehzahlgeber am Getriebe
  L.push(boxAt(0.03, 0.03, 0.03, 0.76, 0.72, 5.75), boxAt(0.03, 0.03, 0.03, 0.86, 0.72, 5.75));                                                 // Öldruck und Öltemperatur
  c.add(merge(L), mS);
  /* Abgastemperatur vor den Streben, Pt7 dahinter */
  const eg = merge([cylAt(0.0045, 0.105, 2.582, fTipT(2.582) - 0.043, 0, { ax: 'r', seg: 6 }), boxAt(0.022, 0.012, 0.022, 2.582, fTipT(2.582) + 0.014, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  const pt = merge([cylAt(0.005, 0.15, 2.79, fTipT(2.79) - 0.065, 0, { ax: 'r', seg: 6 }), boxAt(0.024, 0.012, 0.024, 2.79, fTipT(2.79) + 0.014, 0)]);
  ringAt(c.stat, pt, mS, [1, 3, 5, 7, 9, 11]);
  c.add(merge([torusAt(fTipT(2.582) + 0.014, 0.0035, 2.597, { seg: 72, rs: 5 }), torusAt(fTipT(2.79) + 0.014, 0.0035, 2.775, { seg: 72, rs: 5 }),
  pipeGeo([P3(2.775, fTipT(2.79) + 0.014, 5), P3(2.775, 0.535, 5)], 0.004, { seg: 3, rs: 5 }), pipeGeo([P3(2.597, fTipT(2.582) + 0.014, 5.25), P3(2.597, 0.535, 5.25)], 0.004, { seg: 3, rs: 5 })]), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', ata: '26', color: 0xff8c5a, anchor: [1.5, 0.548, 3.4], lift: 30, label: false,
  text: 'Detector loops along the engine watch the temperature under the cowling. If one spot gets too hot, the electrical resistance of the detector falls. The cockpit then first shows the overheat warning, and at a still higher temperature the fire warning. When the pilot pulls the fire handle, fuel, hydraulics and bleed air of the engine are shut off. The crew can then discharge extinguishing agent into the space under the cowling.',
  facts: [['Detectors', 'loops for overheat and fire'], ['Principle', 'resistance falls as temperature rises'], ['Extinguishing agent', '2 bottles, selectable to either engine'], ['In the model', 'routing of the loops approximated']],
  parts: ['Detector loop front', 'Detector loop rear', 'Junction boxes']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(0.50 + d, 0.532, 3.4, 8.6, 20), 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(1.95 + d, 0.562, 3.4, 8.6, 20), 0.0035, { rs: 5 }));
    [3.4, 8.6].forEach(h => P.push(pipeGeo([[0.50 + d, 0.532, h], [0.75, 0.52 + d, h], [1.0, 0.505 + d, h], [1.4, 0.51 + d, h], [1.6, 0.54 + d, h], [1.95 + d, 0.562, h]], 0.0035, { rs: 5 })));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 0.507, 0.536, 3.33), boxAt(0.04, 0.02, 0.03, 1.957, 0.566, 8.67)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', ata: '71-20', color: 0xc9a25a, anchor: [0.825, 0.572, 1.5], lift: 44, label: false,
  text: 'Three cone bolts hold the engine to the wing: two at the front on the intermediate case, one at the rear. The bolts sit in vibration-damping mounts and are designed as fuse pins. In the 1980s rear bolts broke several times through fatigue, and in a few cases the engine came off the wing. The aviation authority therefore required an additional support structure in 1988. A safety cable was already fitted before.',
  facts: [['Attachment', '3 cone bolts: 2 front, 1 rear'], ['Front', 'on the intermediate case'], ['Back-up', 'safety cable, since 1988 an additional support structure'], ['In the model', 'position and shape of the fittings approximated']],
  parts: ['Front mount (2 cone bolts)', 'Rear mount (1 cone bolt)']
});
(function () {
  const mM = c.ms(c.color, { metal: 0.85, rough: 0.35 });
  const cone = (s, y0, z, k) => latheAt([[0, 0.02], [0.012 * k, 0.02], [0.03 * k, 0.012], [0.062 * k, 0.012]], s, y0, 0, { ax: 'r', seg: 12 }).translate(0, 0, z);
  const L = [];
  [1.5, 10.5].forEach(h => { L.push(boxAt(0.07, 0.07, 0.11, 0.825, 0.535, h)); L.push(cone(0.825, 0.412, h < 6 ? -0.375 : 0.375, 1)); });
  L.push(boxAt(0.08, 0.025, 0.16, 2.548, 0.540, 0), cone(2.548, 0.5525, 0, 0.56));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Wing attachment', ata: '54', color: 0xc3cad1, vis: false, anchor: [1.4, 1.06, 0], lift: 30,
  text: 'The Boeing 737-200 carries its engines directly under the wing, without a pylon. The nacelle lies against the underside of the wing; its intake reaches ahead of the leading edge, the tailpipe behind the trailing edge. This kept the landing gear short and the fuselage close to the ground. Fuel, bleed air, hydraulics, wiring and the control cables of the engine run through the attachment. In the model a piece of wing is only suggested as an outline.',
  facts: [['Construction', 'nacelle directly under the wing, no pylon'], ['Feed-throughs', 'fuel, bleed air, hydraulics, electrics, control cables'], ['In the model', 'wing piece only suggested, without sweep']],
  parts: ['Wing piece', 'Attachment fairing']
});
(function () {
  const sh = new T.Shape();
  /* Vorderkante bei s = 0,15, Hinterkante bei 4,15: Die Umkehrklappen liegen ganz hinter dem Flügel */
  sh.moveTo(0.15, 0.80); sh.bezierCurveTo(0.16, 0.98, 0.7, 1.07, 1.5, 1.06); sh.bezierCurveTo(2.6, 1.04, 3.6, 0.80, 4.15, 0.665);
  sh.lineTo(4.15, 0.655); sh.bezierCurveTo(3.7, 0.63, 3.3, 0.615, 2.8, 0.615); sh.lineTo(0.9, 0.615); sh.bezierCurveTo(0.5, 0.615, 0.16, 0.66, 0.15, 0.80);
  const wing = new T.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 20 }); wing.translate(0, 0, -1.2);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(wing, mPy);
  c.add(loftGeo([{ s: -0.30, y0: 0.585, y1: 0.60, w: 0.05 }, { s: -0.1, y0: 0.585, y1: 0.68, w: 0.14 }, { s: 0.15, y0: 0.585, y1: 0.78, w: 0.20 }, { s: 0.4, y0: 0.585, y1: 0.70, w: 0.22 }, { s: 0.8, y0: 0.585, y1: 0.635, w: 0.22 }], 20), mPy);
})();
