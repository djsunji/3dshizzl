/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'nl', name: 'Low-pressure shaft (NL)', ata: '72-00', color: 0x4c8fd9, spool: 1, anchor: [1.62, 0.033, 0], lift: 22,
  text: 'The low-pressure shaft connects the low-pressure turbine with the three-stage low-pressure compressor. It is hollow: the power turbine shaft runs forwards inside it, and the high-pressure shaft turns around the outside. The three shafts do not touch and turn independently of each other. In the model the low-pressure spool turns against the other two. Ball bearing No. 3 takes the axial thrust.',
  facts: [['Connects', 'Low-pressure turbine with low-pressure compressor'], ['100 % NL', '27,000 rpm'], ['Maximum speed, short-term', '27,625 rpm'], ['Thrust bearing', 'No. 3 (ball)']]
});
c.add(revolve([[1.035, 0.040], [1.10, 0.040], [1.11, 0.033], [1.365, 0.033], [1.372, 0.040], [1.40, 0.040], [1.408, 0.033], [1.90, 0.033], [1.905, 0.040], [1.94, 0.040], [1.948, 0.033], [2.012, 0.033], [2.012, 0.026], [1.035, 0.026]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'nh', name: 'High-pressure shaft (NH)', ata: '72-00', color: 0xe27b3b, spool: 2, anchor: [1.76, 0.046, 0], lift: 44,
  text: 'The short high-pressure shaft connects the high-pressure turbine with the impeller. At the front it carries the bevel gear that drives the accessory gearbox through the tower shaft. During the start the power flows the other way: the starter-generator turns the high-pressure spool up through the same gears. Ball bearing No. 4 sits in front of the impeller, roller bearing No. 5 in front of the high-pressure turbine inside the combustor. The speed NH is the main control parameter of the gas generator.',
  facts: [['Connects', 'High-pressure turbine with impeller'], ['100 % NH', '31,150 rpm'], ['Maximum speed, short-term', '31,525 rpm'], ['Ground idle', '64.2 % NH'], ['Bearings', 'No. 4 (ball), No. 5 (roller)'], ['Speed sensors', '2']]
});
c.add(revolve([[1.418, 0.038], [1.418, 0.046], [1.845, 0.046], [1.845, 0.038]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'npt', name: 'Power turbine shaft (NPT)', ata: '72-00', color: 0x62c98f, spool: 3, anchor: [2.10, 0.021, 0], lift: 22,
  text: 'The innermost and longest of the three shafts. It runs from the power turbine at the rear through the hollow low-pressure shaft to in front of the compressor and hands the power over to the gearbox drive shaft there. Ball bearing No. 1 at the front locates it axially; roller bearings support it at the rear. Its speed is in a fixed ratio to propeller speed.',
  facts: [['Connects', 'Power turbine with gearbox'], ['Speed at 100 %', 'about 17,500 rpm (calculated)'], ['Ratio to the propeller', '17.16 : 1'], ['Thrust bearing', 'No. 1 (ball)']]
});
c.add(revolve([[0.945, 0.012], [0.945, 0.021], [2.14, 0.021], [2.16, 0.030], [2.30, 0.030], [2.31, 0.021], [2.345, 0.021], [2.345, 0.012]], { seg: 32 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'brg', name: 'Main bearings and sumps', ata: '72-00 / 79', color: 0xf3c44f, anchor: [1.385, 0.075, 0], lift: 30,
  text: 'Nine rolling bearings carry the three spools. The three ball bearings take the axial thrust, one per shaft. The six roller bearings allow for thermal growth of the shafts. The bearings sit in sealed compartments that are lubricated and cooled with oil. Carbon seals keep the oil in the compartments. Which shaft bearings No. 2, 2.5, 6 and 6.5 carry is assumed in the model.',
  facts: [['Ball bearings', 'No. 1 (power turbine), No. 3 (NL), No. 4 (NH)'], ['Roller bearings', 'No. 2, 2.5, 5, 6, 6.5 and 7'], ['Sumps', '2 and 2.5 · 3 and 4 · 5 · 6 and 6.5 · 7'], ['Seals', 'carbon seals: compartments 3 and 4 double, compartment 5 single'], ['No. 5', 'in front of the high-pressure turbine, inside the combustor']],
  parts: ['3 ball bearings', '6 roller bearings', 'Bearing support']
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2), g3 = c.spin(3), k = 1.75;
  bearing(c, g3, 0.972, 0.021 + 0.010 * k, 'B', 0.010, mIn, mOut, mB);      // Nr. 1
  bearing(c, g3, 1.012, 0.021 + 0.010 * k, 'R', 0.010, mIn, mOut, mB);      // Nr. 2
  bearing(c, g1, 1.050, 0.040 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 2.5
  bearing(c, g1, 1.386, 0.040 + 0.010 * k, 'B', 0.010, mIn, mOut, mB);      // Nr. 3
  bearing(c, g2, 1.455, 0.046 + 0.009 * k, 'B', 0.009, mIn, mOut, mB);      // Nr. 4
  bearing(c, g2, 1.745, 0.046 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 5
  bearing(c, g1, 1.995, 0.033 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 6
  bearing(c, g3, 2.065, 0.021 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 6.5
  bearing(c, g3, 2.330, 0.021 + 0.009 * k, 'R', 0.009, mIn, mOut, mB);      // Nr. 7
  const parts = [
    [[0.96, 0.056], [1.026, 0.056], [1.026, 0.064], [1.0, 0.064], [0.992, 0.088], [0.982, 0.088], [0.974, 0.064], [0.96, 0.064]],
    [[1.038, 0.0715], [1.062, 0.0715], [1.062, 0.079], [1.038, 0.079]],
    [[1.374, 0.075], [1.398, 0.075], [1.398, 0.083], [1.443, 0.083], [1.443, 0.0775], [1.467, 0.0775], [1.467, 0.0855], [1.41, 0.092], [1.397, 0.118], [1.386, 0.118], [1.386, 0.083], [1.374, 0.083]],
    [[1.733, 0.0775], [1.757, 0.0775], [1.757, 0.0855], [1.733, 0.0855]],
    [[1.983, 0.0645], [2.007, 0.0645], [2.007, 0.072], [2.053, 0.060], [2.053, 0.0525], [2.077, 0.0525], [2.077, 0.062], [2.042, 0.076], [2.046, 0.146], [2.034, 0.146], [2.03, 0.079], [1.983, 0.072]],
    [[2.318, 0.0525], [2.342, 0.0525], [2.342, 0.06], [2.337, 0.06], [2.352, 0.158], [2.34, 0.158], [2.325, 0.06], [2.318, 0.06]]
  ];
  c.add(merge(parts.map(p => revolve(p, { seg: 64 }))), c.ms(0x8b959d, { metal: 0.7, rough: 0.45 }));
})();
