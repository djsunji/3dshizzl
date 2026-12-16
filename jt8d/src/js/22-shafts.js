/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'n1', name: 'Low-pressure shaft (N1)', ata: '72-30 / 72-50', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [1.60, 0.0495, 0], lift: 20,
  text: 'The long, thin shaft runs through the middle of the engine and connects the three stages of the low-pressure turbine with the front compressor, that is with fan and low-pressure compressor. It turns inside the hollow high-pressure shaft. Seen from behind, both spools turn clockwise; they are not mechanically linked. Ball bearing No. 2 in the intermediate case takes the thrust of the spool. At the front it runs in bearing No. 1, at the rear in bearing No. 6, and in between the intershaft bearing No. 4½ supports the shaft against the high-pressure shaft.',
  facts: [['Connects', 'Low-pressure turbine with fan and low-pressure compressor'], ['Bearings', 'No. 1, No. 2 (ball, thrust), No. 4½ (roller), No. 6'], ['100 % N1', 'about 8,590 rpm'], ['Maximum speed', '8,600 rpm (JT8D-9A), 8,800 rpm (JT8D-15, -17)'], ['Direction', 'clockwise, seen from behind']],
  parts: ['Front compressor hub', 'Rear compressor hub', 'Turbine shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(merge([
  revolve([[0.085, 0.0665], [0.128, 0.0665], [0.186, 0.1065], [0.236, 0.1065], [0.236, 0.095], [0.19, 0.095], [0.13, 0.054], [0.085, 0.054]], { seg: 48 }),
  revolve([[0.046, 0.018], [0.091, 0.018], [0.091, 0.056], [0.085, 0.056], [0.085, 0.010], [0.046, 0.010]], { seg: 32 }),
  revolve([[0.722, 0.1515], [0.746, 0.1515], [0.786, 0.083], [0.786, 0.0708], [0.815, 0.0708], [0.815, 0.058], [0.776, 0.058], [0.776, 0.079], [0.738, 0.139], [0.722, 0.139]], { seg: 48 })
]), m);
c.add(revolve([[0.80, 0.058], [0.865, 0.058], [0.90, 0.0495], [2.300, 0.0495], [2.335, 0.0865], [2.553, 0.0865], [2.575, 0.0485], [2.66, 0.0485],
  [2.66, 0.036], [2.565, 0.036], [2.545, 0.076], [2.345, 0.076], [2.305, 0.040], [0.80, 0.040]], { seg: 40 }), c.mr(0x3f7fc6, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'High-pressure shaft (N2)', ata: '72-30 / 72-50', color: 0xe27b3b, spool: 2, ex: [0.9, 0, 0], anchor: [1.75, 0.08, 0], lift: 46,
  text: 'The short, stiff hollow shaft connects the high-pressure turbine with the rear compressor. Together with the combustors they form the gas generator of the engine. The bevel gear that drives the accessory gearbox through the tower shaft sits at the front of the compressor hub. During the start the power flows the other way: the starter turns the high-pressure spool up through gearbox and tower shaft. The spool runs in bearing No. 3 in the intermediate case, bearing No. 4 in the diffuser case and bearing No. 5 in the combustor section in front of the turbine.',
  facts: [['Connects', 'High-pressure turbine with compressor stages 7 to 13'], ['Bearings', 'No. 3, No. 4, No. 5'], ['100 % N2', '12,250 rpm'], ['Direction', 'clockwise, seen from behind']],
  parts: ['Front compressor hub', 'Rear compressor hub', 'Turbine shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.820, 0.0848], [0.875, 0.0848], [0.912, 0.1195], [0.940, 0.1195], [0.940, 0.108], [0.916, 0.108], [0.880, 0.073], [0.820, 0.073]], { seg: 48 }), m);
c.add(revolve([[1.289, 0.1265], [1.311, 0.1265], [1.385, 0.0885], [1.425, 0.0885], [1.445, 0.080], [2.13, 0.080], [2.145, 0.0825], [2.185, 0.0825], [2.20, 0.080], [2.245, 0.080], [2.251, 0.088], [2.301, 0.088],
  [2.301, 0.0705], [1.44, 0.0705], [1.38, 0.078], [1.305, 0.115], [1.289, 0.115]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Main bearings', ata: '72 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.800, 0.09, 0], lift: 34,
  text: 'Seven rolling bearings carry the two spools. They are numbered from front to rear: No. 1 to No. 6, with bearing No. 4½ in between. Ball bearings take the axial thrust, roller bearings allow for the thermal growth of the shafts. Bearing No. 4½ is special: it sits between the two shafts and supports the low-pressure shaft inside the high-pressure shaft, so both its inner and outer ring turn. Oil lubricates and cools the bearings; seals and seal air keep it in the bearing compartments.',
  facts: [['No. 1', 'inlet case, low-pressure spool front'], ['No. 2', 'intermediate case, ball bearing, thrust of the low-pressure spool'], ['No. 3', 'intermediate case, high-pressure spool front'], ['No. 4', 'diffuser case, high-pressure spool'], ['No. 4½', 'roller bearing between the two shafts'], ['No. 5', 'combustor section, high-pressure spool rear'], ['No. 6', 'turbine exhaust case, low-pressure spool rear'], ['Note', 'type of bearings No. 1, 3, 4, 5 and 6 assumed in the model']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2);
  bearing(c, g1, 0.105, 0.084, 'R', 0.010, mIn, mOut, mB);          // Nr. 1
  bearing(c, g1, 0.800, 0.090, 'B', 0.011, mIn, mOut, mB);          // Nr. 2
  bearing(c, g2, 0.858, 0.104, 'B', 0.011, mIn, mOut, mB);          // Nr. 3
  bearing(c, g2, 1.405, 0.106, 'R', 0.010, mIn, mOut, mB);          // Nr. 4
  bearing(c, g1, 2.020, 0.060, 'R', 0.006, mIn, mIn, mB, g2);       // Nr. 4½: Aussenring dreht mit N2
  bearing(c, g2, 2.165, 0.100, 'R', 0.010, mIn, mOut, mB);          // Nr. 5
  bearing(c, g1, 2.630, 0.066, 'R', 0.010, mIn, mOut, mB);          // Nr. 6
})();
