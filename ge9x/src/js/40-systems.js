/* ====================== ANBAUGERÄTE UND SYSTEME ======================
   Lage der Geräte und Verlauf der Leitungen sind angenommen: Geräteträger unter dem Kerntriebwerk, Regelrechner und Öltank am Fan-Gehäuse,
   Leitungen zwischen Fan-Gehäuse und Kern durch die dicke Strebe auf 6 Uhr, Leitungen zum Flugzeug durch die obere Trennwand */
const AGB = { s0: 2.36, s1: 2.62, r0: 0.60, r1: 0.84, rm: 0.72, h0: 4.2, h1: 7.8 };
const STRUT = { s: 1.47, sw: 0.15 };
/* Achslage in der gepfeilten Versorgungsstrebe beim Radius r, d = Versatz in Sehnenrichtung */
const sStrut = (r, d) => STRUT.s + STRUT.sw * clamp((r - fByI(1.5)) / (fByO(1.6) - fByI(1.5)), 0, 1.1) + (d || 0);
const strutRun = (d, h, up) => { const q = [1.2, 1.5, 1.8].map(r => [sStrut(r, d), r, h]); return up ? q : q.reverse(); };
(function () {
  const o = byId.ogv, h = byId.fanhub;
  ringAt(o.stat, bladeGeo({ s: STRUT.s, nu: 8, nv: 6, chord: 0.44, stag: 0, camber: 0, thick: 0.34, rh: fByI, rt: fByO, embed: 0.01, gap: -0.01, sweep: v => STRUT.sw * v }), o.mats[0], [0, 6]);
  ringAt(h.stat, bladeGeo({ s: 1.49, nu: 8, nv: 5, chord: 0.32, stag: 0, camber: 0, thick: 0.34, rh: fHubF, rt: fTipF, embed: 0.006, gap: -0.006 }), h.mats[0], [6]);
})();

c = comp({
  id: 'agb', name: 'Accessory gearbox and drive', cat: 'Accessories and systems', ata: '72-60', color: 0x7f8b97, ex: [1.5, -4.8, 0], anchor: [2.49, 0.84, 6.9], lift: 30, label: false,
  text: 'At the front of the high-pressure shaft sits a bevel gearbox (inlet gearbox). From there the radial shaft runs outwards through a strut to the transfer gearbox. Both gearboxes sit in the middle of the fan hub frame. Another shaft drives the accessory gearbox. Its maker Avio Aero calls it the largest and at the same time most compact accessory gearbox the company has ever built: ten drive pads serve nine accessories, where the GE90 has eleven pads for eight. As usual it drives generators, hydraulic pumps, fuel and oil pumps. During the start the power flows the other way: the air starter turns the high-pressure spool up through the same chain of shafts. In the model the gearbox hangs below the core engine; its position and the units on it are assumed.',
  facts: [['Manufacturer', 'Avio Aero, Rivalta di Torino'], ['Drive pads', '10'], ['Accessories', '9'], ['Drive', 'High-pressure shaft (N2)'], ['Inlet and transfer gearbox', 'in the middle of the fan hub frame'], ['Position of the gearbox', 'assumed in the model']],
  parts: ['Inlet gearbox (IGB)', 'Radial shaft', 'Transfer gearbox (TGB)', 'Drive shaft', 'Accessory gearbox (AGB)', 'Generators', 'Hydraulic pumps']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 }), A = AGB;
  c.add(revolve([[A.s0 + 0.02, A.r0], [A.s1 - 0.02, A.r0], [A.s1, A.r0 + 0.02], [A.s1, A.r1 - 0.02], [A.s1 - 0.02, A.r1], [A.s0 + 0.02, A.r1], [A.s0, A.r1 - 0.02], [A.s0, A.r0 + 0.02]], { a0: A.h0 * H2R, a1: A.h1 * H2R, seg: 22 }), mG);
  /* Transfer Gearbox im Fan Hub Frame, Halter des Geräteträgers am Verdichtergehäuse */
  const fix = [boxAt(0.2, 0.2, 0.22, 1.50, A.rm, 6), cylAt(0.06, 0.03, 1.50, A.rm - 0.115, 6, { ax: 'r' }), cylAt(0.045, 0.06, 1.63, A.rm, 6)];
  [4.5, 6, 7.5].forEach(h => fix.push(pipeGeo([P3(2.49, A.r0 + 0.005, h), P3(2.49, fTipF(2.49) + 0.018, h)], 0.012, { seg: 2 })));
  c.add(merge(fix), mG);
  /* Radialwelle und Antriebswelle zum Geräteträger, Ritzel und Kegelrad des Inlet Gearbox */
  c.add(merge([pipeGeo([P3(1.505, 0.19, 6), P3(1.50, A.rm - 0.13, 6)], 0.018, { seg: 2 }), pipeGeo([P3(1.66, A.rm, 6), P3(A.s0, A.rm, 6)], 0.022, { seg: 2 }),
    cylAt(0.034, 0.05, 1.505, 0.19, 6, { ax: 'r', r2: 0.02, seg: 12 })]), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[1.48, 0.137], [1.53, 0.137], [1.53, 0.165], [1.48, 0.182]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Stromerzeuger vorn und hinten, Hydraulikpumpen, Generator der Regelung */
  const gen = [[-0.42, 0.06], [-0.41, 0.095], [-0.37, 0.105], [-0.15, 0.105], [-0.14, 0.115], [-0.115, 0.115], [-0.105, 0.095], [-0.05, 0.095], [-0.044, 0.118], [-0.014, 0.118], [-0.007, 0.085], [0, 0.085]];
  const hyd = [[-0.30, 0.03], [-0.29, 0.055], [-0.25, 0.062], [-0.20, 0.062], [-0.19, 0.078], [-0.05, 0.078], [-0.044, 0.095], [-0.014, 0.095], [-0.007, 0.065], [0, 0.065]];
  const aft = p => p.map(q => [-q[0], q[1]]).reverse();
  c.add(merge([latheAt(gen, A.s0, A.rm, 4.6), latheAt(aft(gen), A.s1, A.rm, 7.3)]), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(merge([latheAt(hyd, A.s0, A.rm, 5.3), latheAt(aft(hyd), A.s1, A.rm, 4.6)]), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(latheAt([[-0.13, 0.03], [-0.12, 0.06], [-0.03, 0.06], [-0.024, 0.075], [-0.008, 0.075], [-0.004, 0.05], [0, 0.05]], A.s0, A.rm, 6.65), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Start system', cat: 'Accessories and systems', ata: '80', color: 0xf08a3c, ex: [1.5, -4.8, 0], anchor: [2.2, 0.84, 7.35], lift: 30, label: false,
  text: 'Compressed air from the APU, the other engine or a ground cart flows through the pylon to the starter air valve and on into the air starter. Its turbine turns the high-pressure spool up through the accessory gearbox and the radial shaft until combustion accelerates the engine by itself. Then the valve closes and the starter disengages. Honeywell supplies the air starter and the starter valve. The sequence in the model follows the usual pattern; the switching points are approximate.',
  facts: [['Air starter', 'Air turbine starter by Honeywell'], ['Starter valve', 'Starter air valve by Honeywell'], ['Air sources', 'APU, other engine, ground cart'], ['Switching points in the model', 'approximate'], ['Position', 'assumed in the model']],
  parts: ['Air starter', 'Starter valve', 'Starter air duct']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 }), A = AGB, hS = 7.35;
  c.add(latheAt([[-0.40, 0.07], [-0.39, 0.095], [-0.32, 0.105], [-0.27, 0.105], [-0.255, 0.12], [-0.10, 0.12], [-0.085, 0.095], [-0.05, 0.095], [-0.044, 0.13], [-0.014, 0.13], [-0.007, 0.09], [0, 0.09]], A.s0, A.rm, hS), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[2.2, 1.09, 11.75], [2.16, 1.08, 11.3]].concat(arc(2.12, 1.07, 10.8, 8.5, 8), [[2.09, 1.0, 8.0], [2.02, 0.87, 7.6], [1.955, 0.77, 7.4], [1.95, A.rm + 0.01, hS]]);
  c.add(pipeGeo(path, 0.055, { rs: 10 }), mD);
  c.add(valveOn(path, 0.62, 0.055, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
  c.dep = [{ o: c.add(pipeGeo([[2.2, 1.09, 11.75], [2.21, 1.3, 11.85], [2.24, 1.52, 11.92], [2.3, 1.72, 11.96]], 0.055, { rs: 10 }), mD), host: 'pylon' }];   // Stück in der oberen Trennwand
})();

c = comp({
  id: 'eec', name: 'Engine control (FADEC)', cat: 'Accessories and systems', ata: '73-20', color: 0x45525f, ex: [1.5, -4.8, 0], anchor: [0.92, 1.92, 1.5], lift: 34, label: false,
  text: 'The full authority digital engine control (FADEC) has two separate channels that monitor each other. It controls fuel flow, variable stator vanes, bleed valves, turbine cooling air, start and thrust reverse. It is developed by FADEC Alliance, a joint venture of GE Aerospace and FADEC International, which is owned by Safran and BAE Systems. In the model the computer sits on the fan case, where it is cool and vibration is low. Its position is assumed.',
  facts: [['Type', 'Two-channel FADEC'], ['Manufacturer', 'FADEC Alliance'], ['Controls', 'fuel, vanes, valves, cooling air, start, reverser'], ['Position', 'assumed in the model']],
  parts: ['Control unit', 'Connectors channel A and B', 'Harnesses']
});
const EEC = { s: 0.92, h: 1.5, r: fByO(0.92) + 0.045 + 0.03 + 0.065 };
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const sE = EEC.s, rE = EEC.r, hE = EEC.h, b = [], k = [];
  b.push(boxAt(0.52, 0.13, 0.46, sE, rE, hE));
  for (let i = -4; i <= 4; i++) b.push(boxAt(0.46, 0.02, 0.02, sE, rE + 0.075, hE + i * 0.026));                                  // Kühlrippen
  [-0.2, 0.2].forEach(d => [-0.07, 0.07].forEach(hd => b.push(boxAt(0.06, 0.04, 0.06, sE + d, rE - 0.085, hE + hd))));             // Halter mit Schwingungsdämpfern
  [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) k.push(cylAt(0.028, 0.05, sE - 0.285, rE, hE + sd * (0.03 + 0.034 * i))); });  // Stecker Kanal A und B
  c.add(merge(b), mB); c.add(merge(k), mC);
  /* Kabelbäume: am Fan-Gehäuse entlang zur Strebe auf 12 Uhr und um das Gehäuse herum */
  c.add(merge([
    pipeGeo([[sE - 0.31, rE, hE - 0.09], [sE - 0.38, rE - 0.03, hE - 0.3]].concat(arc(sE - 0.42, rE - 0.05, 1.0, 0.25, 4), [[0.75, rE - 0.05, 0.1], [1.3, 1.81, 0.05], [1.6, 1.81, 0.04]]), 0.014, { rs: 6 }),
    pipeGeo([[sE - 0.31, rE, hE + 0.09], [sE - 0.40, rE - 0.03, hE + 0.3]].concat(arc(sE - 0.46, rE - 0.05, 2.0, 4.7, 8)), 0.012, { rs: 6 })
  ]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Oil system', cat: 'Accessories and systems', ata: '79', color: 0xe3b53a, ex: [1.5, -4.8, 0], anchor: [0.92, 1.985, 7.9], lift: 30, label: false,
  text: 'The pressure pump delivers oil from the tank to the bearings in the sumps and to the gearboxes; scavenge pumps suck it out again. The hot return oil gives its heat to the fuel and warms it up. One of the GE9X heat exchangers is additively manufactured, printed in one piece. Avio Aero supplies the oil tank. In the model the tank sits on the fan case and the pump unit on the accessory gearbox; the pipes run through the lower strut of the fan frame. Positions and routing are assumed.',
  facts: [['Oil tank', 'by Avio Aero'], ['Heat exchanger', 'additively manufactured'], ['Tasks', 'lubricate and cool bearings and gearboxes'], ['Heat rejection', 'to the fuel'], ['Position of the parts', 'assumed in the model']],
  parts: ['Oil tank', 'Pump unit', 'Fuel-oil heat exchanger', 'Oil pipes']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 }), A = AGB, rc = s => LPT.rc(s) + 0.064;
  /* Satteltank, dem Fan-Gehäuse nachgeformt, mit zwei Spannbändern */
  c.add(revolve([[0.76, 1.80], [1.08, 1.80], [1.13, 1.84], [1.13, 1.94], [1.08, 1.985], [0.76, 1.985], [0.71, 1.94], [0.71, 1.84]], { a0: 7.45 * H2R, a1: 8.35 * H2R, seg: 14 }), mT);
  c.add(merge([
    latheAt([[0, 0.035], [0.02, 0.035], [0.024, 0.05], [0.05, 0.05], [0.054, 0.02]], 0.92, 1.983, 7.9, { ax: 'r', seg: 14 }),                                                             // Einfüllstutzen
    revolve([[0.80, 1.796], [0.83, 1.796], [0.83, 1.991], [0.80, 1.991]], { a0: 7.42 * H2R, a1: 8.38 * H2R, seg: 14 }), revolve([[1.01, 1.796], [1.04, 1.796], [1.04, 1.991], [1.01, 1.991]], { a0: 7.42 * H2R, a1: 8.38 * H2R, seg: 14 }),   // Spannbänder
    latheAt([[0, 0.07], [0.006, 0.095], [0.03, 0.095], [0.036, 0.082], [0.20, 0.082], [0.21, 0.09], [0.24, 0.09], [0.25, 0.06], [0.26, 0.03]], A.s1, A.rm, 5.3),                           // Pumpeneinheit
    latheAt([[-0.15, 0.03], [-0.142, 0.07], [-0.12, 0.085], [-0.09, 0.085], [-0.086, 0.093], [-0.074, 0.093], [-0.07, 0.085], [0.07, 0.085], [0.074, 0.093], [0.086, 0.093], [0.09, 0.085], [0.12, 0.085], [0.142, 0.07], [0.15, 0.03]], 3.08, 0.80, 5.3)   // Wärmetauscher
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[1.13, 1.87, 7.7], [1.25, 1.84, 7.5], [1.42, 1.83, 7.0], [1.52, 1.83, 6.4]].concat(strutRun(-0.11, 6.02), [[1.37, 1.0, 6.02], [1.45, 0.94, 5.95], [1.68, 0.93, 5.8], [2.1, 0.93, 5.6], [2.5, 0.93, 5.45], [2.75, 0.9, 5.38], [2.82, 0.81, 5.33]]), 0.02));   // Tank -> Pumpe
  P.push(pipeGeo([[3.2, 0.9, 5.5], [3.12, 1.02, 5.8], [2.85, 1.08, 6.15], [2.3, 1.06, 6.3], [1.75, 1.0, 6.2], [1.5, 0.98, 6.1], [1.43, 1.02, 6.0]].concat(strutRun(0.06, 5.98, true), [[1.71, 1.86, 6.3], [1.6, 1.87, 7.0], [1.3, 1.88, 7.7], [1.13, 1.9, 8.05]]), 0.02));   // Wärmetauscher -> Tank
  P.push(pipeGeo([[2.75, 0.82, 5.1], [2.6, 0.9, 4.95], [2.2, 0.92, 4.9], [1.72, 0.9, 5.0], [1.55, 0.8, 5.25], [1.5, 0.62, 5.5], [1.5, 0.585, 5.5]], 0.013));                               // vordere Lagerkammer
  P.push(pipeGeo([[2.86, 0.8, 5.0], [2.95, 0.86, 4.8], [3.3, 0.8, 4.6], [3.6, 0.7, 4.6], [3.8, 0.665, 4.6]], 0.013));                                                                    // Lager im Turbinenzwischengehäuse
  P.push(pipeGeo([[2.84, 0.8, 5.55], [2.95, 0.9, 5.65], [3.3, 0.9, 5.7], [3.9, 0.89, 5.7], [4.1, rc(4.1), 5.7], [4.3, rc(4.3), 5.7], [4.5, rc(4.5), 5.7], [4.7, rc(4.7), 5.7], [4.86, 1.045, 5.7], [4.93, 1.032, 5.7]], 0.013));   // Lager im hinteren Turbinengehäuse
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Fuel system', cat: 'Accessories and systems', ata: '73', color: 0xd13a3a, ex: [1.5, -4.8, 0], anchor: [2.77, 0.94, 6.2], lift: 30, label: false,
  text: 'The fuel pump on the accessory gearbox pressurises the fuel. On the way it takes heat from the oil, is filtered and metered in the fuel metering unit. Manifolds on the combustor case distribute it to the 28 nozzles. Their tips are additively manufactured: printed in one piece, they contain fine passages that could hardly be made any other way. On engines of this kind, fuel under pressure also serves as hydraulic fluid for actuators such as the variable stator vanes. Positions of the units and routing of the pipes are assumed in the model.',
  facts: [['Nozzles', '28'], ['Nozzle tips', 'additively manufactured'], ['Combustion', 'TAPS III, lean premixing'], ['Supply', 'from the aircraft through the pylon'], ['Position and routing', 'assumed in the model']],
  parts: ['Fuel pump', 'Fuel metering unit', 'Flow meter', 'Manifolds', 'Lines to the nozzles']
});
const FUELR = [[2.968, 0.638], [2.996, 0.652]];      // Ringleitungen [s, r]
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 }), A = AGB;
  c.add(merge([
    latheAt([[0, 0.08], [0.006, 0.11], [0.03, 0.11], [0.036, 0.092], [0.16, 0.092], [0.17, 0.105], [0.26, 0.105], [0.275, 0.08], [0.285, 0.05]], A.s1, A.rm, 6.2),                         // Pumpe
    boxAt(0.2, 0.11, 0.2, 2.77, 0.885, 6.2),                                                                                                                                            // Zumesseinheit
    latheAt([[-0.09, 0.022], [-0.082, 0.048], [-0.05, 0.048], [-0.046, 0.038], [0.046, 0.038], [0.05, 0.048], [0.082, 0.048], [0.09, 0.022]], 3.07, 0.78, 7.0)                             // Durchflussmesser
  ]), mU);
  const P = [];
  P.push(pipeGeo([[2.60, 1.10, 0.25]].concat(arc(2.78, 1.09, 0.6, 4.9, 8), [[2.85, 1.0, 5.4], [2.93, 0.95, 5.9], [2.96, 0.86, 6.15], [2.93, 0.76, 6.2], [2.905, 0.73, 6.2]]), 0.026));     // vom Pylon zur Pumpe
  P.push(pipeGeo([[2.87, 0.9, 6.3], [2.93, 0.9, 6.55], [2.96, 0.84, 6.85], [2.98, 0.78, 7.0]], 0.02));                                                                                     // dosierter Kraftstoff
  P.push(pipeGeo([[3.16, 0.78, 7.0], [3.2, 0.76, 7.15], [3.15, 0.72, 7.3], [3.03, 0.685, 7.35], [FUELR[1][0], FUELR[1][1], 7.35]], 0.02));
  P.push(pipeGeo([[FUELR[1][0], FUELR[1][1], 7.35], [FUELR[0][0], FUELR[0][1], 7.42]], 0.014, { seg: 2 }));
  FUELR.forEach(q => P.push(torusAt(q[1], 0.011, q[0], { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  const rN = fCombO(COMB.sN) + 0.016 + 0.03;
  ring(c.stat, pipeGeo([P3(FUELR[1][0], FUELR[1][1], 0), P3(COMB.sN - 0.005, FUELR[1][1] - 0.012, 0), P3(COMB.sN, rN, 0)], 0.0075, { seg: 6, rs: 5 }), mP, COMB.nz);
  c.dep = [{ o: c.add(pipeGeo([[2.60, 1.10, 0.25], [2.6, 1.3, 0.18], [2.62, 1.52, 0.12], [2.66, 1.72, 0.08]], 0.026), mP), host: 'pylon' }];
})();

c = comp({
  id: 'ign', name: 'Ignition system', cat: 'Accessories and systems', ata: '74', color: 0xa173e0, ex: [1.5, -4.8, 0], anchor: [2.76, 0.482, 8.6], lift: 30, label: false,
  text: 'The ignition system has two independent circuits, as usual on airliners: each with an exciter, a shielded ignition lead and an igniter plug in the combustor. The igniters light the mixture during the start; after that the flame keeps burning by itself. If the control detects a flameout, it switches the ignition on again. Positions of the parts and switching points are assumed in the model.',
  facts: [['Ignition circuits', '2, independent of each other'], ['Per circuit', 'exciter, ignition lead, igniter plug'], ['Positions and switching points', 'assumed in the model']],
  parts: ['Exciters', 'Ignition leads', 'Igniter plugs']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  const plug = [[-0.1, 0.01], [-0.092, 0.018], [0.03, 0.018], [0.034, 0.032], [0.08, 0.032], [0.084, 0.02], [0.105, 0.02]], sX = 2.76, rX = fTipF(sX) + 0.018 + 0.065, sI = 3.14;
  c.add(merge([boxAt(0.22, 0.09, 0.15, sX, rX, 3.4), boxAt(0.22, 0.09, 0.15, sX, rX, 8.6), latheAt(plug, sI, 0.58, 4.4, { ax: 'r', seg: 10 }), latheAt(plug, sI, 0.58, 7.6, { ax: 'r', seg: 10 })]), mU);
  c.add(merge([pipeGeo([[sX + 0.11, rX, 3.4], [2.98, 0.585, 3.7], [3.08, 0.65, 4.1], [sI, 0.68, 4.4]], 0.011, { rs: 6 }),
    pipeGeo([[sX + 0.11, rX, 8.6], [2.98, 0.585, 8.3], [3.08, 0.65, 7.9], [sI, 0.68, 7.6]], 0.011, { rs: 6 })]), mP);
})();

c = comp({
  id: 'bleed', name: 'Bleed air and anti-ice', cat: 'Accessories and systems', ata: '36 / 30', color: 0x9cc4e4, ex: [1.5, -4.8, 0], anchor: [2.5, 0.85, 0.4], lift: 40, label: false,
  text: 'Air for the aircraft is taken from the high-pressure compressor: for air conditioning, pressurisation and anti-ice. The ducts lead through the pylon to the aircraft. Like its predecessor, the 777X uses bleed air from the engines. Another duct takes hot air to the intake lip and keeps it free of ice. The stages the air is taken from and the routing of the ducts are assumed in the model.',
  facts: [['Use', 'Air conditioning, pressurisation, ice protection'], ['Route to the aircraft', 'through the pylon'], ['Intake anti-ice', 'hot air in the lip'], ['Bleed stages and routing', 'assumed in the model']],
  parts: ['Bleed ducts to the pylon', 'Control valves', 'Intake anti-ice duct']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const r1 = fTipF(HPC.bl[0]) + 0.018 + 0.04, r2 = fTipF(HPC.bl[1]) + 0.018 + 0.034;
  const pIP = [[HPC.bl[0], r1, 0.7], [2.47, 0.62, 0.6], [2.5, 0.85, 0.4], [2.55, 1.0, 0.25], [2.6, 1.1, 0.15]];
  const pHP = [[HPC.bl[1], r2, 1.7], [2.67, 0.58, 1.5], [2.62, 0.75, 1.1], [2.56, 0.9, 0.55]];
  const pNAI = [[HPC.bl[0], r1, 3.6], [2.44, 0.62, 3.6], [2.38, 0.85, 3.7], [2.2, 0.99, 4.0], [1.9, 1.0, 4.8], [1.75, 0.99, 5.3], [1.6, 0.98, 5.75], [1.5, 1.0, 5.95]]
    .concat(strutRun(-0.02, 6.0, true), [[1.58, 1.87, 5.7], [1.4, 1.88, 5.3], [1.1, 1.88, 5.05], [0.6, 1.88, 5.0], [0.2, 1.88, 5.0], [X.fcA, 1.87, 5.0]]);
  const pNAIf = [[X.fcA, 1.87, 5.0], [-0.5, 1.86, 5.0], [-0.9, 1.80, 5.0], [-1.12, 1.74, 5.0], [INL.sL - 0.005, 1.725, 5.0]];
  c.add(merge([pipeGeo(pIP, 0.06, { rs: 10 }), pipeGeo(pHP, 0.045, { rs: 10 }), pipeGeo(pNAI, 0.035, { rs: 10 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.035, { rs: 10 }), mP), host: 'inlet' },                                                         // Stück im Einlauf, nur mit dem Einlauf sichtbar
    { o: c.add(pipeGeo([[2.6, 1.1, 0.15], [2.63, 1.3, 0.1], [2.68, 1.5, 0.06], [2.75, 1.72, 0.03]], 0.06, { rs: 10 }), mP), host: 'pylon' }];   // Stück in der oberen Trennwand
  c.add(merge([valveOn(pIP, 0.55, 0.06, { dir: 'aft' }), valveOn(pHP, 0.5, 0.045, { dir: 'aft' }), valveOn(pNAI, { s: 0.85 }, 0.035, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Clearance control and turbine cooling', cat: 'Accessories and systems', ata: '75-20', color: 0x7ed0b8, ex: [1.5, -4.8, 0], anchor: [4.4, LPT.rc(4.4) + 0.077, 8.5], lift: 30, label: false,
  text: 'Turbine cases expand when hot, the gap over the blade tips grows and efficiency is lost. So the model shows active clearance control, as is usual on large turbofans: cool fan air is blown onto the outside of the high- and low-pressure turbine cases so that they close tightly around the rotors in cruise. What is documented for the GE9X is that the control meters the cooling air of the high-pressure turbine according to the flight phase. In cruise the turbine needs less cooling air than at take-off, which saves fuel.',
  facts: [['High-pressure turbine cooling air', 'metered by the control'], ['Clearance control', 'usual pattern, in the model'], ['Coolant', 'fan air from the bypass duct'], ['Routing', 'assumed in the model']],
  parts: ['Air duct and manifold on the high-pressure turbine', 'Spray rings on the low-pressure turbine', 'Control valves']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 }), rc = s => LPT.rc(s) + 0.045;
  const pH = [[3.05, 1.13, 2.5], [3.12, 0.95, 2.5], [3.25, 0.75, 2.5], [3.4, 0.6, 2.5], [3.46, HPT.rc(3.46) + 0.04, 2.5]];
  const pL = [[3.3, 1.14, 8.5], [3.5, 1.0, 8.5], [3.8, 0.9, 8.5], [4.0, 0.9, 8.5], [4.1, rc(4.1), 8.5], [4.4, rc(4.4), 8.5], [4.72, rc(4.72), 8.5]];
  const P = [pipeGeo(pH, 0.045, { rs: 10 }), pipeGeo(pL, 0.032, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(LPT.rc(s) + 0.03, 0.011, s, { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  c.add(revolve([[3.41, HPT.rc(3.41) + 0.01], [3.61, HPT.rc(3.61) + 0.01], [3.61, HPT.rc(3.61) + 0.03], [3.41, HPT.rc(3.41) + 0.03]], {}), mP);
  const vb = [[-0.06, 0.02], [-0.05, 0.036], [0.05, 0.036], [0.06, 0.02]], rV = fCombO(3.3) + 0.016 + 0.05;
  c.add(merge([valveOn(pH, 0.3, 0.045, { dir: 'tan' }), valveOn(pL, { s: 3.65 }, 0.032, { dir: 'tan' }), latheAt(vb, 3.3, rV, 2.0, { ax: 'r', seg: 12 }), latheAt(vb, 3.3, rV, 8.0, { ax: 'r', seg: 12 })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensors', cat: 'Accessories and systems', ata: '77 / 73-21', color: 0xff4fa3, ex: [1.5, -4.8, 0], anchor: [3.975, 0.85, 0.75], lift: 34, label: false,
  text: 'The control needs speeds, temperatures and pressures along the whole engine, the most important ones measured twice. In the cockpit the crew mainly sees N1, exhaust gas temperature (EGT), N2 and fuel flow. The exhaust gas temperature is not measured at the combustor exit, where it would be too hot, but further aft in the turbine. On the GE9X the T25 sensor at the high-pressure compressor inlet is additively manufactured. Number and position of the sensors are assumed in the model.',
  facts: [['T12', 'Air temperature in the intake'], ['T25', 'High-pressure compressor inlet, additively manufactured'], ['T3', 'HP compressor exit'], ['EGT', 'Exhaust gas temperature, measured in the turbine'], ['N1 and N2', 'Speeds of the two shafts'], ['Number and position', 'assumed in the model']],
  parts: ['T12', 'T25', 'T3', 'EGT probes', 'N1-Geber', 'N2-Geber', 'Vibration pick-ups']
});
const EGT = { s: 3.975, h: [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25] };
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t12 = c.add(merge([boxAt(0.085, 0.11, 0.02, -0.6, fByO(-0.6) - 0.05, 1), boxAt(0.085, 0.05, 0.07, -0.6, fByO(-0.6) + 0.03, 1)]), mS);          // T12 (gehört zum Einlauf)
  c.dep = [{ o: t12, host: 'inlet' }];
  const L = [];
  L.push(cylAt(0.012, 0.13, 1.64, fTipF(1.64) - 0.02, 3, { ax: 'r', seg: 8 }), boxAt(0.06, 0.05, 0.06, 1.64, fTipF(1.64) + 0.065, 3));                 // T25
  L.push(cylAt(0.012, 0.16, 2.96, 0.45, 8, { ax: 'r', seg: 8 }), boxAt(0.06, 0.05, 0.06, 2.96, 0.555, 8));                                              // T3
  L.push(cylAt(0.01, 0.52, 1.36, 0.46, 4.5, { ax: 'r', seg: 8 }), boxAt(0.06, 0.05, 0.06, 1.36, 0.735, 4.5));                                          // N1
  L.push(cylAt(0.02, 0.08, 2.49, AGB.r1 + 0.03, 6.9, { ax: 'r', seg: 8 }));                                                                             // N2
  L.push(boxAt(0.06, 0.04, 0.06, 0.70, 0.33, 1), boxAt(0.07, 0.045, 0.07, 3.83, fTipT(3.83) + 0.02 + 0.024, 1));                                        // Schwingung
  L.push(cylAt(0.02, 0.05, 3.2, fCombO(3.2) + 0.016 + 0.02, 1.3, { ax: 'r', seg: 8 }));                                                                 // Brennkammerdruck
  c.add(merge(L), mS);
  const rT = fTipT(EGT.s);
  ringAt(c.stat, merge([cylAt(0.0095, 0.19, EGT.s, rT - 0.008, 0, { ax: 'r', seg: 6 }), boxAt(0.05, 0.046, 0.05, EGT.s, rT + 0.066, 0)]), mS, EGT.h);
  c.add(torusAt(rT + 0.078, 0.008, EGT.s - 0.035, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Fire detection', cat: 'Accessories and systems', ata: '26', color: 0xff8c5a, ex: [1.5, -4.8, 0], anchor: [3.33, 0.74, 4], lift: 30, label: false,
  text: 'Detector loops watch the fire zones of the engine, above all the core zone with the hot cases and the area around the accessory gearbox. Two loops laid in parallel are usual, so that a single fault does not trigger a false alarm. If both report fire, the fire warning comes on in the cockpit. The crew can then shut the engine down and discharge extinguishing agent. The routing of the loops is assumed in the model.',
  facts: [['Loops', 'usually 2, laid in parallel'], ['Watches', 'core zone and accessories'], ['Routing', 'assumed in the model']],
  parts: ['Detector loops in the core zone', 'Detector loops at the gearbox']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.024].forEach(d => {
    P.push(pipeGeo(arc(3.33 + d, 0.74, 1.2, 10.8, 30), 0.006, { rs: 5 }));
    P.push(pipeGeo([[3.33 + d, 0.74, 1.2], [2.9, 0.62 + d, 1.15], [2.3, 0.57 + d, 1.15], [2.0, 0.57 + d, 1.15]], 0.006, { rs: 5 }));
    P.push(pipeGeo(arc(2.33 + d, 0.88, 4.4, 7.9, 12), 0.006, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.07, 0.035, 0.05, 1.98, 0.582, 1.15), boxAt(0.07, 0.035, 0.05, 3.342, 0.74, 10.86), boxAt(0.07, 0.035, 0.05, 2.342, 0.88, 7.96)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Engine mounts', cat: 'Nacelle', ata: '71-20', color: 0xc9a25a, ex: [1.5, -4.8, 0], anchor: [1.95, 1.515, 0], lift: 44, label: false,
  text: 'Two mounts connect the engine to the pylon: the forward one attaches at the top behind the fan frame, the aft one at the turbine rear frame. In the model two long thrust links carry the thrust from the hub of the fan frame back to the aft mount. Together the mounts carry over 9.6 tonnes of engine and, at take-off, a thrust equal to the weight of about 50 tonnes. The detailed layout is assumed.',
  facts: [['Front', 'behind the fan frame, 12 o\'clock'], ['Rear', 'turbine rear frame, 12 o\'clock'], ['Engine mass', '9,630 kg'], ['Take-off thrust', '489 kN'], ['Layout', 'assumed in the model']],
  parts: ['Front mount', 'Thrust links', 'Rear mount']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [], bolt4 = (s, r, k) => [-0.22, -0.08, 0.08, 0.22].forEach(z => L.push(cylAt(0.018, 0.09, s, r, 0, { ax: 'r', seg: 8 }).translate(0, 0, z * k)));
  /* vorn: Lagerbock hinter dem Fan-Rahmen, Hauptträger, zwei Lenker. Alles bleibt schmal genug für die obere Trennwand */
  L.push(boxAt(0.12, 0.1, 0.2, 1.75, fByI(1.75) + 0.045, 0), boxAt(0.3, 0.13, 0.34, 1.96, 1.45, 0));
  [0.2, -0.2].forEach(h => L.push(pipeGeo([P3(1.75, fByI(1.75) + 0.08, h), P3(1.92, 1.4, h * 0.7)], 0.035, { seg: 2 })));
  bolt4(1.96, 1.54, 0.55);
  /* zwei Schubstreben von der Nabe des Fan-Rahmens zur hinteren Aufhängung, hinten treten sie oben durch die Kernverkleidung in den Pylon */
  [1, -1].forEach(sd => {
    L.push(pipeGeo([P3(1.70, 0.95, 1.2 * sd), P3(4.80, 1.13, 0.2 * sd)], 0.03, { seg: 2 }));
    L.push(boxAt(0.09, 0.08, 0.1, 1.675, 0.95, 1.2 * sd));
  });
  L.push(boxAt(0.08, 0.07, 0.32, 4.80, 1.15, 0));
  /* hinten: zwei Lenker und Sicherungspunkt am hinteren Turbinengehäuse, Träger */
  const sT = 4.955, rT = fTipT(sT) + 0.022;
  L.push(boxAt(0.09, 0.09, 0.09, sT, rT + 0.035, 0.3), boxAt(0.09, 0.09, 0.09, sT, rT + 0.035, -0.3), boxAt(0.09, 0.1, 0.09, sT, rT + 0.04, 0));
  [0.3, -0.3].forEach(h => L.push(pipeGeo([P3(sT, rT + 0.05, h), P3(sT, 1.26, h * 0.45)], 0.028, { seg: 2 })));
  L.push(boxAt(0.3, 0.12, 0.5, sT, 1.31, 0), boxAt(0.1, 0.2, 0.1, 4.83, 1.22, 0));
  bolt4(sT, 1.39, 1);
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', cat: 'Nacelle', ata: '54', color: 0xc3cad1, vis: false, ex: [0.3, 7.8, 0], anchor: [3.6, 2.86, 0], lift: 30,
  text: 'The pylon connects the engine to the wing and carries thrust, weight and torque. Fuel, bleed air, hydraulics and wiring run through it. Its lower part divides the bypass duct as the upper bifurcation. In the model it is shown as a stub up to just below the wing; its shape is approximate.',
  facts: [['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['Upper bifurcation', 'divides the bypass duct'], ['Shown', 'as a stub, shape approximate']],
  parts: ['Pylon body', 'Upper bifurcation']
});
(function () {
  const top = curveFn([[0.5, 2.317], [0.85, 2.49], [1.4, 2.66], [2.1, 2.78], [3.1, 2.86], [4.5, 2.86], [5.6, 2.81], [6.3, 2.69], [6.7, 2.51]]);
  const wid = curveFn([[0.5, 0.05], [0.8, 0.15], [1.4, 0.26], [2.4, 0.33], [4.5, 0.33], [5.6, 0.26], [6.3, 0.17], [6.7, 0.08]], true);
  /* hinter der Nebenstromdüse taucht die Unterseite etwas in die Kernverkleidung ein und deckt die hintere Aufhängung ab */
  const sN = X.fnz, sR = 5.4, bR = fByI(sR) - 0.05;
  const bot = s => s <= sN ? fNaO(s) - 0.06 : s <= sR ? fByI(s) - 0.05 : lerp(bR, 2.37, sstep(sR, 6.7, s) * 0.5 + 0.5 * (s - sR) / (6.7 - sR));
  const S = []; for (let i = 0; i <= 28; i++) S.push(0.5 + (sN - 0.001 - 0.5) * i / 28); S.push(sN + 0.001); for (let i = 1; i <= 20; i++) S.push(sN + 0.001 + (6.7 - sN - 0.001) * i / 20);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.03), w: wid(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(bifurcation(0.22, 0, Object.assign({}, BIF, { s0: 1.62, n: 2.1 })), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
