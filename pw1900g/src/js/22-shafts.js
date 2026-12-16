/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'fanshaft', name: 'Fan shaft', ata: '72-10', color: 0x8fb4d6, spool: 3, anchor: [0.31, 0.105, 0], lift: 26,
  text: 'The short, strong fan shaft carries the fan hub and transmits the torque from the ring gear of the gearbox to the fan. It turns at fan speed, 3.0625 times slower than the low-pressure shaft and in the opposite direction. Two tapered roller bearings in the fan intermediate case guide it and take the thrust of the fan.',
  facts: [['Connects', 'Ring gear of the gearbox with the fan hub'], ['Maximum speed', '3,461 rpm'], ['Bearings', 'No. 1 and no. 1.5, tapered roller bearings (PW1000G family)'], ['Direction', 'opposite to the low-pressure shaft']],
  parts: ['Shaft', 'Bell to the ring gear']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.07, 0.100], [0.085, 0.100], [0.085, 0.118], [0.225, 0.118], [0.235, 0.105], [0.385, 0.105], [0.385, 0.091], [0.07, 0.091]], { seg: 48 }), m);
/* Glocke zum Hohlrad: dreht mit dem Fan, wird aber wie ein Gehäuse aufgeschnitten, damit das Getriebe sichtbar wird */
c.add(revolve([[0.380, 0.100], [0.380, 0.200], [0.404, 0.248], [0.428, 0.248], [0.428, 0.2405], [0.411, 0.2405], [0.390, 0.197], [0.390, 0.100]], { seg: 72 }), c.ms(0x7fa3c4, { metal: 0.85, rough: 0.32, cut: 0x7fa3c4 }), c.spin(3));

c = comp({
  id: 'n1', name: 'Low-pressure shaft (N1)', ata: '72-00', color: 0x4c8fd9, spool: 1, anchor: [1.50, 0.047, 0], lift: 20,
  text: 'The long, thin shaft runs through the whole core and connects the low-pressure turbine with the low-pressure compressor and the sun gear of the fan gearbox. It turns inside the hollow high-pressure shaft without touching it, and in the opposite direction. Its speed is shown in the cockpit as N1; the fan turns slower at a fixed ratio of 3.0625 : 1.',
  facts: [['Connects', 'Low-pressure turbine, low-pressure compressor, sun gear'], ['Maximum speed', '10,600 rpm'], ['Ground idle', 'at least 1,574 rpm'], ['Bearings', 'No. 2 (ball), no. 5 and 6 (roller), PW1000G family'], ['Fan speed', 'N1 divided by 3.0625']]
});
c.add(revolve([[0.63, 0.062], [0.80, 0.062], [0.88, 0.047], [2.618, 0.047], [2.628, 0.054], [2.735, 0.054], [2.745, 0.045], [2.745, 0.034], [0.63, 0.034]], { seg: 40 }), c.mr(c.color, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'High-pressure shaft (N2)', ata: '72-00', color: 0xe27b3b, spool: 2, anchor: [1.76, 0.108, 0], lift: 46,
  text: 'The short, stiff hollow shaft connects the high-pressure turbine with the high-pressure compressor. Together with the combustor they form the core, the gas generator. At the front a bevel gear drives the accessory gearbox through the tower shaft. During start the power flows the other way: the starter turns the high-pressure spool through the same chain of shafts.',
  facts: [['Connects', 'High-pressure turbine with high-pressure compressor'], ['Maximum speed', '24,470 rpm'], ['Ground idle', 'at least 13,264 rpm'], ['Bearings', 'No. 3 (ball) front, no. 4 (roller) rear, PW1000G family'], ['Direction', 'opposite to the low-pressure shaft (PW1000G family)']],
  parts: ['Front shaft', 'Drum under the combustor', 'Rear shaft']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.955, 0.066], [0.955, 0.082], [1.05, 0.082], [1.085, 0.100], [1.118, 0.104], [1.118, 0.092], [1.09, 0.088], [1.055, 0.068], [0.985, 0.066]], { seg: 48 }), m);
c.add(revolve([[1.586, 0.170], [1.606, 0.170], [1.66, 0.108], [1.86, 0.108], [1.928, 0.17], [1.928, 0.154], [1.864, 0.096], [1.656, 0.096], [1.602, 0.158], [1.586, 0.158]], { seg: 48 }), m);
c.add(revolve([[2.018, 0.14], [2.03, 0.14], [2.09, 0.076], [2.165, 0.076], [2.165, 0.062], [2.083, 0.062], [2.018, 0.126]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Main bearings and supports', ata: '72-00 / 79', color: 0xf3c44f, anchor: [0.29, 0.155, 0], lift: 34,
  text: 'Seven rolling bearings carry the three rotors. The fan shaft runs in two tapered roller bearings that also take the fan thrust. The low-pressure shaft is held axially by a ball bearing at the front and guided by two roller bearings at the rear; the high-pressure shaft by a ball bearing at the front and a roller bearing at the rear. Ball bearings take the axial thrust, roller bearings allow for the thermal growth of the shafts. Oil lubricates and cools the bearings; seals and buffer air keep it inside the bearing chambers. The numbering follows the documents of the PW1000G family.',
  facts: [['No. 1 and 1.5', 'Tapered roller bearings, fan shaft (fan intermediate case)'], ['No. 2', 'Ball bearing, front of the low-pressure shaft'], ['No. 3', 'Ball bearing, front of the high-pressure shaft (compressor intermediate case)'], ['No. 4', 'Roller bearing, rear of the high-pressure shaft (turbine intermediate case)'], ['No. 5 and 6', 'Roller bearings, rear of the low-pressure shaft (turbine exhaust case)']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2), g3 = c.spin(3);
  bearing(c, g3, 0.29, 0.130, 'T', 0.012, mIn, mOut, mB, 1);
  bearing(c, g3, 0.345, 0.130, 'T', 0.012, mIn, mOut, mB, -1);
  bearing(c, g1, 0.645, 0.0972, 'B', 0.011, mIn, mOut, mB);
  bearing(c, g2, 1.04, 0.0985, 'B', 0.0105, mIn, mOut, mB);
  bearing(c, g2, 2.14, 0.0945, 'R', 0.0105, mIn, mOut, mB);
  bearing(c, g1, 2.66, 0.0735, 'R', 0.011, mIn, mOut, mB);
  bearing(c, g1, 2.715, 0.0735, 'R', 0.011, mIn, mOut, mB);
  const mS = c.ms(0x8b959d, { metal: 0.7, rough: 0.45 });
  const parts = [
    [[0.266, 0.1555], [0.372, 0.1555], [0.372, 0.167], [0.346, 0.167], [0.362, 0.334], [0.349, 0.334], [0.332, 0.167], [0.266, 0.167]],
    [[0.515, 0.320], [0.515, 0.334], [0.527, 0.334], [0.588, 0.304], [0.640, 0.166], [0.640, 0.129], [0.663, 0.129], [0.663, 0.117], [0.628, 0.117], [0.628, 0.160], [0.577, 0.295], [0.527, 0.320]],
    [[1.022, 0.1175], [1.058, 0.1175], [1.058, 0.127], [1.046, 0.127], [1.046, 0.134], [1.034, 0.134], [1.034, 0.127], [1.022, 0.127]],
    [[2.122, 0.1135], [2.158, 0.1135], [2.158, 0.1255], [2.147, 0.1255], [2.155, 0.214], [2.143, 0.214], [2.135, 0.1255], [2.122, 0.1255]],
    [[2.642, 0.0935], [2.733, 0.0935], [2.733, 0.106], [2.70, 0.106], [2.69, 0.242], [2.676, 0.242], [2.686, 0.106], [2.642, 0.106]]
  ];
  /* jeder Lagerträger sitzt in einem Gehäuse und ist nur zusammen mit ihm zu sehen (oder wenn die Lager freigestellt sind) */
  const hosts = ['fic', 'fic', 'cic', 'tic', 'tec'];
  c.dep = parts.map((p, i) => ({ o: c.add(revolve(p, { seg: 64 }), mS), host: hosts[i] }));
})();
