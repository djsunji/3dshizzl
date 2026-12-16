/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'n1', name: 'Low-pressure shaft (N1)', cat: 'Shafts and bearings', ata: '72-00', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [2.6, 0.077, 0], lift: 20,
  text: 'The long, thin shaft runs through the whole engine and connects the low-pressure turbine with fan and booster. At the front it sits in the fan shaft with a spline. It turns inside the hollow high-pressure shaft without touching it. At 100 % N1 it makes 2,355 revolutions per minute; the fan blade tips then move at about 420 m/s, faster than sound. The shaft between fan and turbine (fan mid shaft) is supplied by IHI from Japan.',
  facts: [['Connects', 'Low-pressure turbine with fan and booster'], ['100 % N1', '2,355 rpm'], ['Maximum speed', '2,510 rpm (106.6 %), GE figure'], ['Fan blade tips', 'about 420 m/s at 100 % N1'], ['Fan mid shaft', 'by IHI'], ['Bearings', 'assumed in the model']],
  parts: ['Fan shaft', 'Low-pressure shaft (fan mid shaft)']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.40, 0.215], [0.50, 0.215], [0.57, 0.18], [0.67, 0.18], [0.90, 0.155], [1.07, 0.14], [1.17, 0.14], [1.30, 0.108], [1.50, 0.10],
  [1.50, 0.08], [1.30, 0.088], [1.17, 0.12], [1.07, 0.12], [0.90, 0.135], [0.67, 0.16], [0.57, 0.16], [0.50, 0.195], [0.40, 0.195]], { seg: 48 }), m);
c.add(revolve([[1.38, 0.077], [4.955, 0.077], [4.965, 0.09], [5.05, 0.09], [5.06, 0.077], [5.06, 0.058], [1.38, 0.058]], { seg: 40 }), c.mr(0x3f7fc6, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'High-pressure shaft (N2)', cat: 'Shafts and bearings', ata: '72-00', color: 0xe27b3b, spool: 2, ex: [0.75, 0, 0], anchor: [3.15, 0.205, 0], lift: 46,
  text: 'The short, stiff hollow shaft connects the high-pressure turbine with the high-pressure compressor. Together with the combustor they form the core engine, the gas generator. At the front sits the bevel gear of the inlet gearbox, which drives the accessories through the radial shaft and, during the start, turns the spool up in the opposite direction. At 100 % N2 the shaft turns at 9,561 revolutions per minute, about four times as fast as the fan.',
  facts: [['Connects', 'High-pressure turbine with high-pressure compressor'], ['100 % N2', '9,561 rpm'], ['Maximum speed', '11,119 rpm (116.3 %), GE figure'], ['Bearings', 'assumed in the model']],
  parts: ['Front shaft', 'Seal drum', 'Rear shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[1.53, 0.108], [1.53, 0.1335], [1.67, 0.1335], [1.772, 0.198], [1.772, 0.18], [1.68, 0.112], [1.55, 0.108]], { seg: 48 }), m);
c.add(revolve([[2.884, 0.292], [2.915, 0.292], [3.02, 0.205], [3.30, 0.205], [3.443, 0.31], [3.443, 0.285], [3.31, 0.185], [3.01, 0.185], [2.905, 0.274], [2.884, 0.274]], { seg: 48 }), m);
c.add(revolve([[3.586, 0.25], [3.61, 0.25], [3.72, 0.1265], [3.86, 0.1265], [3.86, 0.105], [3.705, 0.105], [3.586, 0.225]], { seg: 48 }), m);

/* Lager: [Welle, s, mittlerer Radius, Art, Grösse] */
const BRG = [[1, 0.62, 0.215, 'B', 0.02], [1, 1.12, 0.175, 'R', 0.02], [2, 1.57, 0.165, 'B', 0.018], [2, 1.63, 0.165, 'R', 0.018], [2, 3.80, 0.158, 'R', 0.018], [1, 4.995, 0.125, 'R', 0.02]];
c = comp({
  id: 'brg', name: 'Main bearings and sumps', cat: 'Shafts and bearings', ata: '72-00 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.62, 0.25, 0], lift: 34,
  text: 'Rolling bearings carry the two spools: ball bearings take the axial thrust, roller bearings allow for the thermal growth of the shafts. The bearings sit in sealed sumps. Oil lubricates and cools them, and seal air keeps it in the sumps. The model shows a layout that is usual for large two-spool engines: two bearings on the fan shaft, a ball and a roller bearing at the front of the high-pressure shaft and one roller bearing at the rear of each shaft. The exact bearing layout of the GE9X is assumed here.',
  facts: [['Ball bearings', 'take the axial thrust'], ['Roller bearings', 'allow for thermal growth'], ['Sumps', 'front in the fan hub frame, rear in the turbine frames'], ['Lubrication', 'pressure oil, sealed with seal air'], ['Layout', 'assumed in the model']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2);
  BRG.forEach(b => bearing(c, b[0] === 1 ? g1 : g2, b[1], b[2], b[3], b[4], mIn, mOut, mB));
  /* Lagerträger: Konus und Stege zu den Rahmen */
  const mS = c.ms(0x8b959d, { metal: 0.7, rough: 0.45 });
  const parts = [
    [[0.595, 0.25], [0.645, 0.25], [1.14, 0.598], [1.14, 0.62], [1.12, 0.62], [0.64, 0.27], [0.595, 0.27]],
    [[1.095, 0.21], [1.145, 0.21], [1.145, 0.23], [1.20, 0.60], [1.18, 0.604], [1.125, 0.23], [1.095, 0.23]],
    [[1.545, 0.1965], [1.66, 0.1965], [1.66, 0.212], [1.545, 0.212]],
    [[1.585, 0.212], [1.605, 0.212], [1.60, 0.262], [1.58, 0.275]],
    [[3.77, 0.1895], [3.83, 0.1895], [3.83, 0.21], [3.812, 0.21], [3.83, 0.52], [3.81, 0.503], [3.79, 0.21], [3.77, 0.21]],
    [[4.965, 0.16], [5.025, 0.16], [5.025, 0.182], [5.008, 0.182], [5.045, 0.735], [5.025, 0.735], [4.985, 0.182], [4.965, 0.182]]
  ];
  c.add(merge(parts.map(p => revolve(p, { seg: 64 }))), mS);
})();
