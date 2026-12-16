/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
/* Lage und Leitungsführung der Systeme sind für das PW1900G nicht öffentlich belegt. Die Anordnung folgt dem Aufbau der PW1000G-Familie
   (Hilfsgeräteträger am Kern, Regelrechner und Öltank am Fan-Gehäuse) und ist sonst sinnvoll angenähert. */
const S_STRUT = 0.70;   // dicker Steg im Austrittsleitrad auf 6 Uhr: führt Leitungen vom Fan-Gehäuse zum Kern
(function () {
  const o = byId.fegv;
  ringAt(o.stat, bladeGeo({ s: S_STRUT, nu: 8, nv: 6, chord: 0.26, stag: 0, camber: 0, thick: 0.22, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006 }), o.mats[0], [6]);
})();

c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', ata: '72-60', color: 0x7f8b97, anchor: [1.43, 0.51, 6], lift: 30, label: false,
  text: 'A bevel gear sits at the front of the high-pressure shaft. From there the tower shaft runs out through the lower strut of the compressor intermediate case to the angle gearbox, and a layshaft continues into the accessory gearbox (main gearbox). On the PW1900G it hangs under the core, not on the fan case, which keeps the nacelle slim. It drives the generator and the hydraulic pump for the aircraft, plus the fuel pump, the oil pumps and the generator of the control computers. During start the power flows the other way: the air starter turns the high-pressure spool through the same chain of shafts.',
  facts: [['Position', 'under the core (core-mounted)'], ['Drive', 'High-pressure shaft through tower shaft, angle gearbox and layshaft'], ['Aircraft units', 'Generator (IDG), hydraulic pump'], ['Engine units', 'Air starter, fuel pump, oil pumps, generator of the control computers'], ['Arrangement of the units', 'approximated in the model']],
  parts: ['Bevel gear on the high-pressure shaft', 'Tower shaft', 'Angle gearbox', 'Layshaft', 'Accessory gearbox (main gearbox)', 'Generator (IDG)', 'Hydraulic pump', 'Generator of the control computers (PMA)']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  /* Kegelrad an der Hochdruckwelle, Ritzel und Königswelle */
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.957, 0.082], [0.985, 0.082], [0.985, 0.098], [0.957, 0.107]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  c.add(cylAt(0.02, 0.03, 1.0, 0.118, 6, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  c.add(pipeGeo([P3(1.0, 0.13, 6), P3(1.0, 0.36, 6)], 0.011, { seg: 2 }), mSh);
  /* Schutzrohr, Winkelgetriebe, Längswelle im Rohr, Hilfsgeräteträger mit Haltern */
  c.add(merge([cylAt(0.024, 0.085, 1.0, 0.2975, 6, { ax: 'r', seg: 12 }), boxAt(0.13, 0.10, 0.13, 1.02, 0.39, 6), cylAt(0.05, 0.02, 1.02, 0.445, 6, { ax: 'r', seg: 16 }),
    cylAt(0.022, 0.29, 1.228, 0.40, 6, { seg: 12 }), boxAt(0.02, 0.09, 0.03, 1.43, 0.262, 5.0), boxAt(0.02, 0.09, 0.03, 1.43, 0.262, 7.0)]), mG);
  c.add(revolve([[1.375, 0.30], [1.485, 0.30], [1.49, 0.305], [1.49, 0.505], [1.485, 0.51], [1.375, 0.51], [1.37, 0.505], [1.37, 0.305]], { a0: 4.2 * H2R, a1: 7.8 * H2R, seg: 16 }), mG);
  /* Generator (IDG) vorn, Hydraulikpumpe hinten, Generator der Regelrechner (PMA) vorn */
  c.add(latheAt([[-0.25, 0.032], [-0.245, 0.064], [-0.225, 0.08], [-0.09, 0.08], [-0.085, 0.086], [-0.07, 0.086], [-0.065, 0.073], [-0.03, 0.073], [-0.026, 0.09], [-0.008, 0.09], [-0.004, 0.064], [0, 0.064]], 1.37, 0.43, 4.9), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[0, 0.045], [0.004, 0.045], [0.008, 0.066], [0.026, 0.066], [0.03, 0.052], [0.125, 0.052], [0.13, 0.04], [0.16, 0.04], [0.185, 0.036], [0.19, 0.02]], 1.49, 0.44, 6.0), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(latheAt([[-0.07, 0.012], [-0.066, 0.03], [-0.06, 0.04], [-0.02, 0.04], [-0.016, 0.048], [-0.004, 0.048], [0, 0.03]], 1.37, 0.46, 6.45, { seg: 16 }), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Start system', ata: '80', color: 0xf08a3c, anchor: [1.26, 0.585, 9.5], lift: 30, label: false,
  text: 'Compressed air from the APU, from the other engine or from a ground cart flows through the pylon and a duct in the core zone to the starter valve and on into the air starter on the accessory gearbox. Its turbine turns the high-pressure spool through layshaft, angle gearbox and tower shaft. As soon as enough air flows through the core, the control computers switch on ignition and fuel. Once the engine sustains itself, the starter valve closes and the starter disengages.',
  facts: [['Air starter', 'on the accessory gearbox'], ['Starter valve', 'in the supply duct, controlled by the control computers'], ['Air source', 'APU, other engine or ground cart'], ['Limit during start', 'ITT at most 1,054 °C'], ['Sequence in the model', 'thresholds approximated']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[-0.235, 0.045], [-0.23, 0.06], [-0.19, 0.068], [-0.16, 0.068], [-0.15, 0.078], [-0.06, 0.078], [-0.05, 0.062], [-0.03, 0.062], [-0.026, 0.085], [-0.008, 0.085], [-0.004, 0.06], [0, 0.06]], 1.37, 0.43, 7.1), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[1.38, 0.59, 11.72], [1.31, 0.572, 11.45]].concat(arc(1.26, 0.56, 11.1, 8.0, 8), [[1.23, 0.545, 7.6], [1.205, 0.515, 7.32]]);
  c.add(pipeGeo(path, 0.028, { rs: 10 }), mD);
  c.add(valveOn(path, 0.5, 0.028, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'eec', name: 'Engine control (FADEC)', ata: '73-20', color: 0x45525f, anchor: [0.22, 1.057, 2], lift: 34, label: false,
  text: 'The full-authority digital engine control (FADEC) sets the fuel flow, the variable vanes, the bleed valves, the start sequence and the release of the thrust reverser. Its computer (EEC) has two independent channels that monitor each other. While the engine runs, its own generator on the accessory gearbox powers it, so the control does not depend on the aircraft\'s electrical system. In the model the computer sits on the outside of the fan case, where it is cool.',
  facts: [['Computer (EEC)', 'two channels'], ['Power supply', 'own generator on the accessory gearbox, otherwise aircraft power'], ['Controls', 'Fuel, vanes, bleed valves, start'], ['Position in the model', 'right side of the fan case, as on the PW1100G']],
  parts: ['Control computer (EEC)', 'Wiring harness']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const b = [], k = [];
  b.push(boxAt(0.30, 0.07, 0.26, 0.22, 1.02, 2));
  for (let i = -3; i <= 3; i++) b.push(boxAt(0.26, 0.012, 0.012, 0.22, 1.061, 2 + i * 0.032));          // Kühlrippen
  for (let i = -2; i <= 2; i++) k.push(cylAt(0.017, 0.03, 0.385, 1.02, 2 + i * 0.052));
  c.add(merge(b), mB); c.add(merge(k), mC);
  c.add(merge([pipeGeo([[0.40, 1.02, 2.0], [0.44, 1.0, 2.3]].concat(arc(0.52, 0.995, 2.6, 5.6, 8), [[0.56, 1.008, 5.82], [0.598, 1.006, 5.95], [0.602, 0.965, 6.0], [0.602, 0.86, 6.0]]), 0.008, { rs: 6 }), pipeGeo([[0.40, 1.02, 1.9], [0.45, 1.0, 1.6]].concat(arc(0.52, 0.995, 1.3, 0.2, 3)), 0.007, { rs: 6 })]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', ata: '79', color: 0xe3b53a, anchor: [0.43, 1.125, 9], lift: 30, label: false,
  text: 'The oil system lubricates and cools the seven main bearings, the accessory gearbox and above all the fan gearbox. Its gear meshes are very efficient, but with the large power they transmit they still produce a lot of heat. The pump unit on the accessory gearbox pushes the oil from the tank to the consumers and scavenges it back. The oil gives off its heat to the fuel and to the air in heat exchangers.',
  facts: [['Consumers', 'Fan gearbox, 7 main bearings, accessory gearbox'], ['Pumps', 'Pressure and scavenge pumps on the accessory gearbox'], ['Cooling', 'Fuel-oil and air-oil heat exchangers (PW1000G family)'], ['Oil tank in the model', 'left side of the fan case, as on the PW1100G'], ['Pipe routing', 'approximated in the model']],
  parts: ['Oil tank', 'Pump unit', 'Pressure lines to the gearbox and bearings', 'Scavenge line']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[0.32, 0.99], [0.54, 0.99], [0.56, 1.01], [0.56, 1.105], [0.54, 1.125], [0.32, 1.125], [0.30, 1.105], [0.30, 1.01]], { a0: 8.55 * H2R, a1: 9.45 * H2R, seg: 8 }), mT);
  c.add(merge([
    latheAt([[0, 0.022], [0.012, 0.022], [0.014, 0.03], [0.03, 0.03], [0.032, 0.012]], 0.40, 1.123, 9, { ax: 'r', seg: 14 }),
    latheAt([[0, 0.045], [0.004, 0.064], [0.02, 0.064], [0.024, 0.055], [0.13, 0.055], [0.135, 0.06], [0.155, 0.06], [0.16, 0.04], [0.165, 0.02]], 1.49, 0.44, 7.0)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  /* Tank -> Pumpeneinheit: am Fan-Gehäuse nach unten, durch den Steg auf 6 Uhr, durch das Brandschott in die Kernzone */
  P.push(pipeGeo([[0.52, 1.0, 8.6], [0.57, 1.02, 8.3]].concat(arc(0.63, 1.025, 8.0, 6.35, 5), [[0.675, 1.01, 6.12], [0.69, 0.96, 6.0], [0.69, 0.80, 6.0], [0.69, 0.62, 6.0], [0.70, 0.52, 6.03], [0.76, 0.475, 6.2], [0.90, 0.47, 6.45], [1.0, 0.485, 6.7], [1.15, 0.545, 6.95], [1.40, 0.55, 7.0], [1.56, 0.53, 7.0], [1.60, 0.50, 7.0]]), 0.012));
  /* Rücklauf zum Tank */
  P.push(pipeGeo([[1.60, 0.50, 6.75], [1.55, 0.545, 6.7], [1.40, 0.565, 6.65], [1.12, 0.55, 6.55], [1.0, 0.52, 6.4], [0.90, 0.515, 6.25], [0.78, 0.52, 6.12], [0.735, 0.545, 6.03], [0.73, 0.62, 6.0], [0.73, 0.80, 6.0], [0.73, 0.96, 6.0], [0.72, 1.035, 6.2]].concat(arc(0.68, 1.05, 6.5, 8.4, 5), [[0.61, 1.05, 8.75], [0.565, 1.04, 8.95]]), 0.011));
  /* Druckleitung zum Fan-Getriebe und zu den vorderen Lagern, Abzweig zum Lager Nr. 3 */
  P.push(pipeGeo([[1.54, 0.385, 7.3], [1.52, 0.33, 7.6], [1.50, 0.285, 7.9], [1.40, 0.275, 8.0], [1.25, 0.30, 7.9], [1.10, 0.36, 7.5], [0.99, 0.445, 7.1], [0.90, 0.47, 6.9], [0.70, 0.486, 6.8], [0.56, 0.492, 6.75], [0.50, 0.489, 6.75], [0.47, 0.482, 6.75], [0.445, 0.468, 6.75], [0.425, 0.452, 6.75]], 0.009));
  P.push(pipeGeo([[1.10, 0.36, 7.5], [1.04, 0.30, 7.33], [1.01, 0.25, 7.33]], 0.008));
  /* Lager Nr. 4 im Turbinenzwischengehäuse, Lager Nr. 5 und 6 im Turbinenaustrittsgehäuse */
  P.push(pipeGeo([[1.60, 0.41, 7.35], [1.72, 0.44, 7.2], [1.90, 0.43, 6.8], [2.06, 0.37, 6.5], [2.13, 0.315, 6.375]], 0.008));
  P.push(pipeGeo([[1.90, 0.43, 6.8], [2.10, 0.46, 6.85], [2.35, 0.475, 6.8], [2.56, 0.468, 6.7], [2.63, 0.452, 6.6], [2.655, 0.432, 6.6]], 0.008));
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', ata: '73', color: 0xd13a3a, anchor: [1.33, 0.60, 2.8], lift: 30, label: false,
  text: 'The fuel comes through the pylon to the pump and metering unit on the accessory gearbox. On the way it takes heat from the oil in a heat exchanger: this cools the oil and preheats the fuel. The control computers set the quantity, a flow meter measures it, and manifolds distribute the fuel to the combustor nozzles. Pressurised fuel also serves as hydraulic fluid for actuators, for example for the variable vanes and the bleed valve.',
  facts: [['Pump and metering', 'on the accessory gearbox'], ['Heat exchanger', 'Fuel cools the oil'], ['Nozzles in the model', '16, approximated'], ['Actuating fluid', 'Fuel pressure moves vanes and bleed valve (PW1000G family)'], ['Flow in the simulation', 'typical values, not manufacturer data']],
  parts: ['Fuel pump with metering unit', 'Fuel-oil heat exchanger', 'Flow meter', 'Manifolds', 'Lines to the nozzles']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  const sN = CBS(1.838), rN = 0.372, pFM = [[1.50, 0.555, 5.5], [1.465, 0.575, 5.2], [1.49, 0.58, 4.6], [1.55, 0.53, 4.2], [1.60, 0.45, 4.0], [sN - 0.022, rN + 0.012, 4.0]];
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.10, 0.058], [0.105, 0.066], [0.16, 0.066], [0.17, 0.05], [0.175, 0.03]], 1.49, 0.44, 5.0),
    latheAt([[-0.10, 0.02], [-0.095, 0.04], [-0.07, 0.04], [-0.068, 0.045], [-0.06, 0.045], [-0.058, 0.04], [0.058, 0.04], [0.06, 0.045], [0.068, 0.045], [0.07, 0.04], [0.095, 0.04], [0.10, 0.02]], 1.60, 0.555, 5.5),
    valveOn(pFM, 0.55, 0.013, { dir: 'out' })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.38, 0.60, 0.4], [1.345, 0.585, 0.9]].concat(arc(1.33, 0.575, 1.3, 4.3, 7), [[1.34, 0.57, 4.6], [1.42, 0.565, 4.85], [1.53, 0.55, 5.0], [1.57, 0.51, 5.0]]), 0.014));   // vom Pylon zur Pumpe
  P.push(pipeGeo([[1.655, 0.47, 5.2], [1.715, 0.52, 5.35], [1.705, 0.555, 5.5]], 0.011));                                                                                      // Pumpe -> Wärmetauscher
  P.push(pipeGeo(pFM, 0.011));                                                                                                                                                 // Wärmetauscher -> Durchflussmesser -> Ringleitungen
  P.push(torusAt(rN, 0.007, sN - 0.022, { seg: 72, rs: 6 }), torusAt(rN, 0.007, sN + 0.022, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  const rB = byId.comb.nozTop || 0.358;
  ring(c.stat, merge([pipeGeo([P3(sN - 0.022, rN, 0.22), P3(sN - 0.014, rN + 0.016, 0.1), P3(sN - 0.003, rB, 0)], 0.0045, { seg: 6, rs: 5 }), pipeGeo([P3(sN + 0.022, rN, -0.22), P3(sN + 0.014, rN + 0.016, -0.1), P3(sN + 0.003, rB, 0)], 0.0045, { seg: 6, rs: 5 })]), mP, N_NOZ);
})();

c = comp({
  id: 'ign', name: 'Ignition system', ata: '74', color: 0xa173e0, anchor: [1.40, 0.596, 5.4], lift: 30, label: false,
  text: 'Two independent ignition circuits: the exciter charges capacitors and discharges them through shielded ignition leads into the two igniter plugs of the combustor. Ignition is used during start and when needed in flight, for example when the control detects a flame-out. In normal operation the flame keeps burning by itself.',
  facts: [['Igniter plugs', '2'], ['Ignition circuits', '2, independent'], ['Exciter in the model', 'on the fan case, as on the PW1100G'], ['Position of the plugs', 'approximated in the model']],
  parts: ['Ignition exciter', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  const sI = CBS(1.93), rI = 0.338, plug = [[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]];
  c.add(merge([boxAt(0.16, 0.06, 0.12, 0.42, 1.002, 4.5), latheAt(plug, sI, rI, 5, { ax: 'r', seg: 10 }), latheAt(plug, sI, rI, 7, { ax: 'r', seg: 10 })]), mU);
  const head = [[0.50, 1.02, 4.55], [0.55, 1.04, 4.75], [0.61, 1.04, 5.05]].concat(arc(0.67, 1.035, 5.3, 5.85, 2), [[0.745, 1.0, 5.97], [0.765, 0.95, 6.0], [0.765, 0.80, 6.0], [0.765, 0.62, 6.0]]);
  c.add(merge([
    pipeGeo(head.concat([[0.78, 0.548, 5.95], [0.92, 0.553, 5.9], [1.03, 0.557, 5.8], [1.12, 0.578, 5.7], [1.40, 0.59, 5.4], [1.60, 0.585, 5.15], [1.70, 0.50, 5.0], [sI, rI + 0.068, 5.0]]), 0.006, { rs: 6 }),
    pipeGeo([[0.775, 0.62, 6.02], [0.78, 0.553, 6.08], [0.92, 0.553, 6.4], [1.03, 0.557, 6.75], [1.12, 0.59, 7.0], [1.40, 0.60, 7.5], [1.62, 0.56, 7.4], [1.70, 0.50, 7.1], [sI, rI + 0.068, 7.0]], 0.006, { rs: 6 })
  ]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air', ata: '36 / 75', color: 0x9cc4e4, anchor: [1.58, 0.50, 0.5], lift: 40, label: false,
  text: 'Air for the aircraft is taken from the high-pressure compressor: for air conditioning, pressurisation and ice protection. At high power a middle stage is enough; at low power the system switches to a port with higher pressure at the compressor exit. The ducts rise through the core zone into the pylon. In the model another duct leads warm air through the lower bifurcation and the space under the fan cowl to the intake lip. Bleed stages and routing are not publicly documented for the PW1900G and are approximated here.',
  facts: [['Consumers', 'Air conditioning, pressurisation, ice protection'], ['Ports', 'two pressure levels on the high-pressure compressor'], ['Route', 'through the core zone into the pylon'], ['Stages and routing', 'approximated in the model']],
  parts: ['Bleed ducts to the pylon', 'Regulating and shut-off valves', 'Duct to the intake lip']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pIP = [[1.44, 0.235, 1.0], [1.455, 0.33, 0.9], [1.50, 0.42, 0.75], [1.58, 0.50, 0.5], [1.68, 0.555, 0.25], [1.74, 0.585, 0.15]];
  const pHP = [[1.60, 0.275, 1.7], [1.585, 0.36, 1.45], [1.585, 0.44, 1.0], [1.60, 0.49, 0.6]];
  const pNAI = [[1.44, 0.235, 3.6], [1.40, 0.34, 3.6], [1.30, 0.47, 3.7], [1.15, 0.535, 4.0], [1.05, 0.54, 4.8], [0.99, 0.53, 5.5], [0.95, 0.52, 5.7], [0.85, 0.50, 5.75], [0.72, 0.495, 5.85], [0.655, 0.52, 5.97], [0.64, 0.62, 6.0], [0.64, 0.80, 6.0], [0.64, 0.95, 6.0], [0.63, 1.02, 5.92], [0.59, 1.05, 5.7]]
    .concat(arc(0.52, 1.055, 5.45, 5.1, 2), [[0.30, 1.055, 5.0], [0.0, 1.055, 5.0], [-0.275, 1.05, 5.0]]);
  const pNAIf = [[-0.275, 1.05, 5.0], [-0.45, 1.045, 5.0], [-0.62, 1.02, 5.0], [-0.765, 0.985, 5.0]];
  c.add(merge([pipeGeo(pIP, 0.03, { rs: 10 }), pipeGeo(pHP, 0.025, { rs: 10 }), pipeGeo(pNAI, 0.02, { rs: 8 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.02, { rs: 8 }), mP), host: 'inlet' }];          // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pIP, { s: 1.52 }, 0.03, { dir: 'aft' }), valveOn(pHP, 0.5, 0.025, { dir: 'aft' }), valveOn(pNAI, { s: 1.22 }, 0.02, { dir: 'out' }), valveOn(pNAI, { s: 0.2, last: true }, 0.02, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Turbine clearance control', ata: '75-20', color: 0x7ed0b8, anchor: [1.70, 0.52, 9.2], lift: 30, label: false,
  text: 'Turbine cases expand when hot, the gap over the blade tips grows and efficiency is lost. Active clearance control therefore blows cool bypass air onto the outside of the turbine cases so that they shrink tightly around the rotors in cruise. Valves meter the air depending on the flight phase. Ducts and manifolds are approximated in the model.',
  facts: [['Abbreviation', 'Active clearance control (ACC)'], ['Cooling air', 'from the bypass duct'], ['Effect', 'smaller gaps at the blade tips, lower fuel burn'], ['Pipe routing', 'approximated in the model']],
  parts: ['Air scoop in the bypass duct', 'Valves', 'Manifolds on the high- and low-pressure turbines']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const rR = s => fTipT(s) + 0.0295;
  const pH = [[1.52, 0.60, 9.2], [1.70, 0.52, 9.2], [1.88, 0.40, 9.2], [1.955, 0.325, 9.2]];
  const hL = 10.5, pL = [[1.80, 0.59, hL], [2.0, 0.53, hL], [2.16, 0.475, hL], [LPT.V[0], rR(LPT.V[0]) + 0.026, hL], [LPT.V[1], rR(LPT.V[1]) + 0.026, hL], [LPT.V[2], rR(LPT.V[2]) + 0.026, hL]];
  const P = [pipeGeo(pH, 0.024, { rs: 10 }), pipeGeo(pL, 0.022, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(rR(s), 0.008, s, { seg: 72, rs: 6 })));
  P.push(torusAt(0.307, 0.008, 1.935, { seg: 72, rs: 6 }), torusAt(0.311, 0.008, 1.975, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  c.add(merge([valveOn(pH, { s: 1.66 }, 0.024, { dir: 'tan' }), valveOn(pL, { s: 1.95 }, 0.022, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors', ata: '77 / 73-20', color: 0xff4fa3, anchor: [2.225, 0.382, 0.75], lift: 34, label: false,
  text: 'The control computers need speeds, temperatures and pressures along the whole engine; the most important are measured twice. The cockpit shows the low-pressure shaft speed N1, the turbine temperature ITT, the high-pressure shaft speed N2 and the fuel flow. ITT is the main limit of the engine: it must not exceed 1,054 °C at take-off and 1,017 °C in continuous operation. Vibration pick-ups monitor the unbalance of the rotors. The positions of the probes are approximated in the model.',
  facts: [['Cockpit indications', 'N1, ITT, N2, fuel flow'], ['ITT limit at take-off', '1,054 °C'], ['ITT limit, maximum continuous', '1,017 °C'], ['N1 limit', '10,600 rpm'], ['N2 limit', '24,470 rpm'], ['Position of the probes', 'approximated in the model']],
  parts: ['Probe in the intake', 'Speed sensors N1 and N2', 'Pressure and temperature probes at the compressor exit', 'Temperature probes behind the high-pressure turbine', 'Vibration pick-ups']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t2 = c.add(merge([boxAt(0.05, 0.065, 0.012, -0.45, fByO(-0.45) - 0.03, 1), boxAt(0.05, 0.03, 0.04, -0.45, fByO(-0.45) + 0.02, 1)]), mS);          // Fühler im Einlauf (gehört zum Einlauf)
  c.dep = [{ o: t2, host: 'inlet' }];
  const L = [], sT = 2.225, rT = fTipT(sT);
  L.push(cylAt(0.006, 0.07, 0.715, fTipF(0.715) + 0.04, 4, { ax: 'r', seg: 8 }), boxAt(0.032, 0.028, 0.032, 0.715, fTipF(0.715) + 0.085, 4));        // N1-Geber am Niederdruckverdichter
  L.push(cylAt(0.011, 0.05, 1.06, 0.455, 6.25, { ax: 'r', seg: 8 }));                                                                                // N2-Geber am Winkelgetriebe
  L.push(cylAt(0.007, 0.10, 1.065, fTipF(1.065) + 0.03, 3, { ax: 'r', seg: 8 }), boxAt(0.032, 0.028, 0.032, 1.065, fTipF(1.065) + 0.09, 3));         // Temperatur am Eintritt des Hochdruckverdichters
  L.push(cylAt(0.007, 0.09, 1.62, 0.30, 2.5, { ax: 'r', seg: 8 }), boxAt(0.032, 0.028, 0.032, 1.62, 0.355, 2.5));                                    // Druck und Temperatur am Verdichteraustritt
  L.push(boxAt(0.035, 0.022, 0.035, 0.44, fTipF(0.44) + 0.022, 1), boxAt(0.04, 0.025, 0.04, 2.60, fTipT(2.60) + 0.03, 1));                           // Schwingungsaufnehmer
  c.add(merge(L), mS);
  const eg = merge([cylAt(0.0055, 0.10, sT, rT - 0.012, 0, { ax: 'r', seg: 6 }), boxAt(0.028, 0.026, 0.028, sT, rT + 0.045, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(rT + 0.06, 0.005, sT - 0.012, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', ata: '26', color: 0xff8c5a, anchor: [1.80, 0.52, 4], lift: 30, label: false,
  text: 'Detector loops watch the fire zones of the engine: the core zone with the accessory gearbox and the space under the fan cowl. When they sense heat, a fire warning sounds in the cockpit. The crew then shuts the engine down, closes fuel, bleed air and hydraulics and discharges the extinguishing agent. The routing of the loops is approximated in the model.',
  facts: [['Monitored zones', 'Core zone, space under the fan cowl'], ['Design', 'Detector loops along the fire zones'], ['Routing', 'approximated in the model']],
  parts: ['Detector loops in the core zone', 'Detector loop at the accessory gearbox', 'Detector loop at the fan case']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(1.80 + d, 0.52, 1.7, 10.3, 30), 0.0035, { rs: 5 }));
    const dh = d * 3.2;      // zweite Schleife daneben statt darüber: unter der Kernverkleidung ist radial kein Platz
    P.push(pipeGeo([[1.80 + d, 0.52, 1.7], [1.5, 0.598, 1.9 + dh], [1.2, 0.598, 2.2 + dh], [1.08, 0.575, 2.3 + dh]], 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(1.33 - d, 0.52, 4.1, 7.9, 12), 0.0035, { rs: 5 }));      // vor der Stirnseite des Hilfsgeräteträgers, frei von Geräten und Leitungen
    P.push(pipeGeo(arc(0.10 + d, 1.135, 3.6, 8.4, 14), 0.0035, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.07, 0.577, 2.32), boxAt(0.04, 0.02, 0.03, 1.807, 0.52, 10.35), boxAt(0.04, 0.02, 0.03, 1.323, 0.52, 7.95), boxAt(0.04, 0.02, 0.03, 0.107, 1.135, 8.45)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', ata: '71-20', color: 0xc9a25a, anchor: [1.06, 0.772, 0], lift: 44, label: false,
  text: 'Two mounts connect the engine with the pylon. The front mount attaches at the top of the compressor intermediate case, the rear mount at the top of the turbine exhaust case. Two thrust links lead the thrust from both sides of the compressor intermediate case back into the rear mount. This keeps bending out of the core and the gaps at the blade tips small. The shape of the fittings is approximated in the model.',
  facts: [['Front', 'Compressor intermediate case, 12 o\'clock (PW1000G family)'], ['Rear', 'Turbine exhaust case, 12 o\'clock (PW1000G family)'], ['Thrust links', 'from the compressor intermediate case to the rear mount'], ['Shape of the fittings', 'approximated in the model']],
  parts: ['Front mount', 'Thrust links', 'Rear mount']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [];
  /* vorn: Lagerbock auf dem Aussenring des Verdichter-Zwischengehäuses, Lenker und Träger */
  L.push(boxAt(0.10, 0.07, 0.20, 0.97, 0.60, 0), boxAt(0.16, 0.07, 0.26, 1.06, 0.735, 0));
  L.push(pipeGeo([P3(0.955, 0.63, 0.25), P3(1.03, 0.71, 0.2)], 0.02, { seg: 2 }), pipeGeo([P3(0.955, 0.63, -0.25), P3(1.03, 0.71, -0.2)], 0.02, { seg: 2 }));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 1.06, 0.79, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  /* Schubstreben mit Joch */
  L.push(pipeGeo([P3(1.04, 0.50, 1.5), P3(2.45, 0.482, 0.5)], 0.015, { seg: 2 }), pipeGeo([P3(1.04, 0.50, -1.5), P3(2.45, 0.482, -0.5)], 0.015, { seg: 2 }));
  L.push(boxAt(0.05, 0.07, 0.06, 1.025, 0.525, 1.5), boxAt(0.05, 0.07, 0.06, 1.025, 0.525, -1.5), boxAt(0.05, 0.035, 0.26, 2.47, 0.47, 0));
  L.push(pipeGeo([P3(2.485, 0.48, 0), P3(2.60, 0.575, 0)], 0.016, { seg: 2 }));
  /* hinten: zwei Lenker am Turbinenaustrittsgehäuse und Träger */
  const rT = fTipT(2.65) + 0.014;
  L.push(boxAt(0.05, 0.05, 0.05, 2.65, rT + 0.02, 0.3), boxAt(0.05, 0.05, 0.05, 2.65, rT + 0.02, -0.3), boxAt(0.05, 0.06, 0.05, 2.65, rT + 0.025, 0));
  L.push(pipeGeo([P3(2.65, rT + 0.03, 0.3), P3(2.65, 0.57, 0.12)], 0.015, { seg: 2 }), pipeGeo([P3(2.65, rT + 0.03, -0.3), P3(2.65, 0.57, -0.12)], 0.015, { seg: 2 }));
  L.push(boxAt(0.16, 0.07, 0.26, 2.65, 0.60, 0));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 2.65, 0.65, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', ata: '54', color: 0xc3cad1, vis: false, anchor: [1.8, 1.47, 0], lift: 30,
  text: 'The pylon connects the engine with the wing of the Embraer E190-E2 or E195-E2 and carries thrust, weight and torque. Fuel, bleed air, hydraulics and wiring run through it. Its lower part divides the bypass duct as the upper bifurcation between the two halves of the rear nacelle. In the model it is shown as a stub ending just below the wing.',
  facts: [['Aircraft', 'Embraer E190-E2 and E195-E2'], ['Carries', 'both mounts, hinges of the nacelle doors'], ['Lines', 'Fuel, bleed air, hydraulics, electrics']],
  parts: ['Pylon body', 'Upper bifurcation', 'Bleed duct']
});
(function () {
  const top = curveFn([[0.15, 1.172], [0.35, 1.26], [0.65, 1.36], [1.05, 1.43], [1.6, 1.47], [2.4, 1.47], [3.0, 1.445], [3.3, 1.38], [3.5, 1.30]]);
  const wid = curveFn([[0.15, 0.03], [0.3, 0.08], [0.65, 0.14], [1.2, 0.175], [2.4, 0.175], [3.0, 0.14], [3.3, 0.09], [3.5, 0.05]], true);
  /* über der Kernverkleidung taucht der Pylon 2 cm in die Haut ein und ist unten kantiger: so deckt sein Fuss die hintere Aufhängung ganz ab */
  const bot = s => s <= 2.08 ? fNaO(s) - 0.04 : s <= 2.765 ? fByI(s) - 0.02 : lerp(fByI(2.765) - 0.02, 1.24, sstep(2.765, 3.5, s) * 0.5 + 0.5 * (s - 2.765) / 0.735);
  const ebF = s => s <= 2.08 ? 0 : lerp(0.22, 0.42, sstep(2.765, 3.2, s));
  const S = []; for (let i = 0; i <= 24; i++) S.push(0.15 + 1.929 * i / 24); S.push(2.081); for (let i = 1; i <= 18; i++) S.push(2.081 + 1.419 * i / 18);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.02), w: wid(s), eb: ebF(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(merge([bifurcation(0.13, 0.39, 0.575, 0, 0.93, 1.14, 1.75, 1.95)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
  c.add(pipeGeo([[1.74, 0.585, 0.15], [1.82, 0.75, 0.05], [1.92, 0.95, 0], [2.05, 1.12, 0]], 0.03, { rs: 10 }), c.mp(0x9cc4e4, { metal: 0.8, rough: 0.3 }));
})();
