/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = (1.325 - 0.908) / 7, R = [], S = [];
  for (let i = 0; i < 7; i++) { R.push(0.908 + (i + 0.30) * p); S.push(0.908 + (i + 0.77) * p); }
  return { p, R, S, n: [60, 58, 60, 64, 70, 80, 74] };
})();
c = comp({
  id: 'hpc', name: 'High-pressure compressor (stages 7 to 13)', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.10, 0.275, 0], lift: 132,
  text: 'Seven stages on the high-pressure shaft bring the air to its final pressure, at take-off about 16 times the inlet pressure. The rear compressor is driven by the single-stage high-pressure turbine and turns at up to 12,250 revolutions per minute. The 7th-stage blades are pinned to the disc so that they can pivot; all others sit in dovetail slots. Bleed air is taken from the 8th and the 13th stage. The stator of the last stage already belongs to the diffuser case.',
  facts: [['Stages', '7 (stages 7 to 13)'], ['Blades', '60, 58, 60, 64, 70, 80 and 74'], ['Overall pressure ratio', '15.9 : 1 (JT8D-9), 16.9 : 1 (JT8D-17)'], ['Air at the exit', 'about 440 °C at take-off (JT8D-17)'], ['Shaft', 'N2, 100 % = 12,250 rpm'], ['Variable stator vanes', 'keine'], ['Bleed air', '8th and 13th stage']],
  parts: ['7 rotors', '6 stator rings', 'Discs', 'Case with bleed manifold']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  for (let i = 0; i < 7; i++) {
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 3 ? 4 : 3, chord: [0.5 * HPC.p, 0.54 * HPC.p], stag: [-0.5, -0.9], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), mB, HPC.n[i]);
    if (i < 6) ring(c.stat, bladeGeo({ s: HPC.S[i], nu: 5, nv: 3, chord: 0.38 * HPC.p, stag: [0.45, 0.5], camber: 0.09, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 76 + i * 8, 0.5);
  }
  const rim = sample(fHubF, 0.912, 1.322, 22);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.118, 0.125, i / 6), web: 0.007, wb: lerp(0.028, 0.022, i / 6), hb: 0.028 }));
  c.add(revolve(discRotorPts(rim, discs, 0.007, 0.008), { seg: 72 }), c.mr(0x2f9f95, { metal: 0.85, rough: 0.36 }));
  /* Gehäuse mit Ringkammer für die Zapfluft der 8. Stufe */
  c.add(revolve(casePts(fTipF, 0.867, 1.325, 0.007, [[0.873, 0.012, 0.012], [1.319, 0.012, 0.012], [1.030, 0.020, 0.05]], 20), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== DIFFUSORGEHÄUSE ====================== */
const fDiffO = curveFn([[1.325, 0.280], [1.35, 0.286], [1.38, 0.305], [1.41, 0.336], [1.44, 0.358], [1.48, 0.367], [1.54, 0.375], [1.578, 0.391]], true);
const fDiffI = curveFn([[1.325, 0.255], [1.345, 0.252], [1.37, 0.238], [1.40, 0.214], [1.44, 0.186], [1.50, 0.171], [1.578, 0.166]], true);
c = comp({
  id: 'diffuser', name: 'Diffuser case', ata: '72-40', color: 0xb5a68a, anchor: [1.47, 0.37, 0], lift: 150,
  text: 'In the diffuser case the duct behind the compressor widens. The air slows down, its pressure rises once more, and it spreads to the nine combustion chambers. The case is also a load-bearing part: nine hollow struts connect inner and outer wall, and bearing No. 4 of the high-pressure spool sits in the hub. Through openings in the struts 13th-stage air reaches a ring manifold on the outside of the case, from where it leaves as bleed air. The oil lines of the bearing also run in the struts. The nine fuel nozzles and the combustion chambers are fastened to the rear side; at the front the case carries the stator of the 13th stage.',
  facts: [['Abbreviation', 'Diffuser case'], ['Struts', '9, hollow, between the fuel nozzles'], ['Carries', 'Bearing No. 4, fuel nozzles, combustion chambers'], ['13th-stage bleed air', 'through the struts into a ring manifold'], ['Air pressure', 'about 17.6 bar at take-off (JT8D-17)'], ['In the case', 'Stator of the 13th stage']],
  parts: ['Outer wall', 'Inner wall', '9 struts', '13th-stage manifold', 'Bearing No. 4 support', 'Stator stage 13']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.42 });
  c.add(revolve(casePts(fDiffO, 1.325, 1.578, 0.007, [[1.331, 0.012, 0.012], [1.572, 0.014, 0.012]], 20), {}), mC);
  c.add(revolve(shellPts(fDiffI, 1.325, 1.578, -0.006, 18), {}), mC);
  ring(c.stat, bladeGeo({ s: 1.455, nu: 7, nv: 4, chord: 0.072, stag: 0, camber: 0, thick: 0.3, rh: fDiffI, rt: fDiffO, embed: 0.004, gap: -0.004 }), mC, 9, 0.5);
  ring(c.stat, bladeGeo({ s: 1.338, nu: 5, nv: 2, chord: 0.02, stag: [0.3, 0.34], camber: 0.1, thick: 0.08, rh: fDiffI, rt: fDiffO, embed: -0.001, gap: -0.003 }), c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 }), 92, 0.5);
  /* Ringkammer der 13. Stufe und Träger des Lagers Nr. 4 */
  c.add(merge([
    revolve([[1.340, 0.291], [1.340, 0.3655], [1.437, 0.3655], [1.437, 0.3615], [1.344, 0.3615], [1.344, 0.291]], {}),
    revolve([[1.392, 0.1235], [1.418, 0.1235], [1.418, 0.134], [1.458, 0.166], [1.458, 0.176], [1.446, 0.176], [1.407, 0.146], [1.392, 0.136]], { seg: 64 })
  ]), mC);
})();

/* ====================== BRENNKAMMERN ====================== */
let flame, flameMat;
const CAN_R = 0.278, CAN_RAD = 0.0835;
c = comp({
  id: 'comb', name: 'Combustion chambers', ata: '72-40', color: 0xe39a45, anchor: [1.87, 0.362, 0], lift: 112,
  text: 'Nine separate can combustors stand in a circle around the engine axis. This design is called can-annular; today the annular combustor has replaced it. Each chamber consists of a cast dome with swirl vanes and eleven sheet-metal rings fitted into each other, between which cooling air flows along the wall as a film. The fuel nozzle sits in the middle of the dome. Short crossover tubes connect neighbouring chambers: ignition takes place only in chambers 4 and 7, and from there the flame spreads to the others. At the rear, transition ducts lead the gas from the round cross-section into the annular duct of the turbine. The one-piece outer case holds the full compressor pressure and is also the inner wall of the bypass duct.',
  facts: [['Type', '9 cans in a ring (can-annular)'], ['Design', 'Dome with swirl vanes, 11 sheet-metal rings'], ['Fuel nozzles', '9 duplex nozzles, one in each dome'], ['Igniter plugs', '2, in chambers 4 and 7'], ['Gas temperature at the exit', 'on average about 1,075 °C at take-off (JT8D-17)'], ['Outer case', 'one piece, designed as a pressure vessel']],
  parts: ['Outer case', 'Inner case', '9 liners', 'Crossover tubes', 'Transition ducts', 'Fuel nozzles']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  c.add(revolve(casePts(() => 0.391, 1.578, 2.196, 0.008, [[1.584, 0.014, 0.012], [2.190, 0.014, 0.012]], 8), {}), mC);
  /* Innengehäuse mit Träger des Lagers Nr. 5 */
  c.add(merge([
    revolve([[1.578, 0.166], [2.118, 0.166], [2.190, 0.236], [2.190, 0.228], [2.116, 0.160], [1.578, 0.160]], {}),
    revolve([[2.085, 0.160], [2.097, 0.160], [2.146, 0.130], [2.178, 0.130], [2.178, 0.1175], [2.152, 0.1175], [2.144, 0.121], [2.085, 0.152]], { seg: 64 })
  ]), mC);
  /* Flammrohr: Dom und elf geschuppte Blechringe, um die eigene Achse gedreht und auf den Teilkreis gesetzt */
  const prof = [[1.622, 0.030], [1.628, 0.052], [1.645, 0.070], [1.668, 0.0805]];
  for (let i = 0; i < 11; i++) { const x = 1.668 + i * 0.0335; prof.push([x + 0.0005, CAN_RAD], [x + 0.0335, 0.0805]); }
  const inner = prof.map((p, i) => [p[0] + (i < 3 ? 0.002 : 0), p[1] - 0.0022]).reverse();
  const can = merge([revolve(prof.concat(inner), { seg: 24, crease: 50 }), revolve([[1.614, 0.012], [1.626, 0.012], [1.626, 0.030], [1.614, 0.030]], { seg: 16 })]);
  can.translate(0, CAN_R, 0);
  ring(c.stat, can, mL, 9);
  /* Übergangsstück: vom Kreis auf einen Ausschnitt des Turbinenringkanals */
  const rings = [], NP = 28, half = 19.2 * PI / 180, r0 = fHubT(2.196) + 0.0015, r1 = fTipT(2.196) - 0.0015, yc = (r0 + r1) / 2;
  const inside = (y, z) => { const r = Math.hypot(y, z), th = Math.atan2(z, y); return r >= r0 && r <= r1 && Math.abs(th) <= half; };
  for (let j = 0; j <= 8; j++) {
    const k = sstep(0, 1, j / 8), s = 2.0365 + 0.1595 * j / 8, R = [];
    for (let q = 0; q < NP; q++) {
      const a = q / NP * TAU, cs = Math.cos(a), sn = Math.sin(a);
      let lo = 0, hi = 0.3; for (let it = 0; it < 22; it++) { const mid = (lo + hi) / 2; if (inside(yc + mid * cs, mid * sn)) lo = mid; else hi = mid; }
      R.push(new T.Vector3(s, lerp(CAN_R + 0.0805 * cs, yc + lo * cs, k), lerp(0.0805 * sn, lo * sn, k)));
    }
    rings.push(R);
  }
  ring(c.stat, shellLoft(rings, 0.0022), mL, 9);
  /* Überströmrohre zwischen den Kammern (dritter Blechring) */
  ring(c.stat, cylAt(0.014, 0.04, 1.752, CAN_R * Math.cos(PI / 9), 0, { ax: 't', seg: 10 }), mL, 9, 0.5);
  /* Kraftstoffdüsen mit Trägern am Diffusorgehäuse */
  ring(c.stat, merge([cylAt(0.011, 0.03, 1.607, CAN_R, 0, { seg: 10 }), cylAt(0.0085, 0.118, 1.598, 0.337, 0, { ax: 'r', seg: 8 }), cylAt(0.02, 0.012, 1.598, 0.405, 0, { ax: 'r', seg: 10 })]), mN, 9);
  /* Flammen in den neun Kammern */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const fg = revolve([[1.652, 0], [1.66, 0.022], [1.70, 0.05], [1.80, 0.064], [1.95, 0.062], [2.03, 0.052], [2.05, 0]], { seg: 16, crease: 60 });
  fg.translate(0, CAN_R, 0);
  flame = ring(c.stat, fg, flameMat, 9); flame.userData.nopick = true;
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
c = comp({
  id: 'hpt', name: 'High-pressure turbine (stage 1)', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [2.276, 0.30, 0], lift: 96,
  text: 'The first turbine stage drives the rear compressor and the accessory gearbox through the high-pressure shaft. The turbine nozzle sits in front of the rotor. It accelerates the gas, which comes from the transition ducts of the combustors at over 1,000 °C, and turns it in the direction of rotation onto the blades. The highest temperatures and centrifugal forces of the whole engine are found here. That is why the exhaust gas temperature is measured further aft, where the probes last longer.',
  facts: [['Stages', '1 (turbine stage 1)'], ['Abbreviation', 'Rear compressor drive turbine'], ['Shaft', 'N2, up to 12,250 rpm'], ['Drives', 'compressor stages 7 to 13 and the accessory gearbox']],
  parts: ['Turbine nozzle', 'Rotor', 'Disc', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  ring(c.stat, bladeGeo({ s: 2.215, nu: 6, nv: 3, chord: 0.046, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 54, 0.5);
  ring(c.rot, bladeGeo({ s: 2.276, nu: 6, nv: 4, chord: 0.032, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0015, embed: 0.01 }), mB, 78);
  c.add(revolve(discRotorPts([[2.258, 0.233], [2.294, 0.231]], [{ s: 2.276, bore: 0.0865, web: 0.016, wb: 0.05, hb: 0.05 }], 0.012, 0.012), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve([[2.258, fTipT(2.258) + 0.0005], [2.294, fTipT(2.294) + 0.0005], [2.294, fTipT(2.294) + 0.008], [2.258, fTipT(2.258) + 0.008]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.008, 2.196, 2.305, 0.008, [[2.202, 0.014, 0.012], [2.299, 0.012, 0.012]], 6), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = { V: [2.314, 2.398, 2.489], B: [2.3555, 2.442, 2.5315], ax: [0.037, 0.042, 0.033] };
c = comp({
  id: 'lpt', name: 'Low-pressure turbine (stages 2 to 4)', ata: '72-50', color: 0xdc9c3a, spool: 1, anchor: [2.442, 0.345, 0], lift: 70,
  text: 'Turbine stages 2 to 4 drive the front compressor through the long low-pressure shaft, that is the fan and the four stages of the low-pressure compressor. From stage to stage the gas expands and cools, the blades get longer and the duct widens. Because the fan is small and may turn fast, three stages are enough. A modern engine with a large, slow fan needs seven for this.',
  facts: [['Stages', '3 (turbine stages 2 to 4)'], ['Abbreviation', 'Front compressor drive turbine'], ['Shaft', 'N1, up to 8,600 rpm (JT8D-9A)'], ['Drives', 'fan and low-pressure compressor (stages 1 to 6)'], ['Exhaust behind it', 'max. 590 °C at take-off (JT8D-9A)']],
  parts: ['3 nozzle rings', '3 rotors', 'Discs', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 3; i++) {
    const ax = LPT.ax[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.036 + 0.005 * i, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 62 + i * 6, 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 4, chord: ax / Math.cos(0.55), stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 88 - i * 6);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0015, LPT.B[i] - 0.46 * ax, LPT.B[i] + 0.46 * ax, -0.006, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.011, rim = sample(rimF, 2.325, 2.552, 14);
  c.add(revolve(discRotorPts(rim, LPT.B.map(s => ({ s, bore: 0.0865, web: 0.008, wb: 0.03, hb: 0.03 })), 0.007, 0.01), { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.006, 2.305, 2.548, 0.008, [[2.311, 0.012, 0.012], [2.542, 0.012, 0.012]], 12), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== TURBINENAUSTRITTSGEHÄUSE UND KONUS ====================== */
c = comp({
  id: 'exhcase', name: 'Turbine exhaust case', ata: '72-50', color: 0x8f867a, anchor: [2.69, 0.385, 0], lift: 54,
  text: 'The turbine exhaust case carries the rear bearing No. 6 of the low-pressure shaft with its scavenge pump in its hub. Struts connect the hub with the outer wall and straighten the exhaust flow. This is where the crew\'s thrust-setting values are measured: probes pick up the total pressure Pt7 behind the turbine for the EPR indication, and thermocouples the exhaust gas temperature (EGT). The engine ends at the rear flange; behind it begins the tailpipe of the aircraft.',
  facts: [['Abbreviation', 'Turbine exhaust case'], ['Carries', 'Bearing No. 6 with scavenge pump'], ['Measuring points', 'Pt7 probes, EGT thermocouples'], ['EGT limit at take-off', '590 °C (JT8D-9A), 650 °C (JT8D-17)']],
  parts: ['Outer wall', 'Struts', 'Hub', 'Bearing No. 6 support']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.45 });
  c.add(revolve(casePts(fTipT, 2.548, 2.822, 0.008, [[2.554, 0.012, 0.012], [2.816, 0.010, 0.012]], 10), {}), mC);
  c.add(revolve(shellPts(fHubT, 2.548, 2.822, -0.008, 10), {}), mC);
  ring(c.stat, bladeGeo({ s: 2.69, nu: 7, nv: 4, chord: 0.16, stag: 0.05, camber: 0.02, thick: 0.13, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), mC, 4, 0.5);
  c.add(merge([
    revolve([[2.617, 0.0835], [2.643, 0.0835], [2.643, 0.094], [2.638, 0.099], [2.636, 0.166], [2.626, 0.168], [2.622, 0.099], [2.617, 0.094]], { seg: 64 }),
    revolve([[2.70, 0.150], [2.71, 0.152], [2.752, 0.062], [2.752, 0], [2.742, 0], [2.742, 0.058], [2.702, 0.143]], { seg: 48 })
  ]), mC);
})();

c = comp({
  id: 'cone', name: 'Exhaust cone', ata: '78-10', color: 0x7e7872, anchor: [2.98, 0.10, 0], lift: 40,
  text: 'The cone behind the turbine hub lets the annular exhaust flow merge evenly into a full jet. In the model the engine length of 3.14 m ends at its tip. Around the cone the hot exhaust meets the cold fan air from the bypass duct. Both flows mix in the tailpipe and leave it through a common nozzle.',
  facts: [['Abbreviation', 'Exhaust cone, tail cone'], ['Engine length', '3.138 m (123.56 in) per type certificate']],
  parts: ['Cone']
});
(function () {
  const o = sample(fPlug, 2.822, 3.138, 18), i = o.filter(p => p[1] > 0.012).map(p => [p[0] - 0.002, p[1] - 0.005]).reverse();
  c.add(revolve(o.concat(i), { seg: 64, crease: 50 }), c.ms(c.color, { metal: 0.7, rough: 0.5 }));
})();

/* ====================== NEBENSTROMKANAL ====================== */
c = comp({
  id: 'ductout', name: 'Outer bypass duct', ata: '72-70', color: 0xb9c2ca, anchor: [1.80, 0.515, 0], lift: 40,
  text: 'On the JT8D the bypass flow runs in an annular duct around the whole core engine to the rear flange. The outer fan ducts are therefore also the visible outer skin of the engine. Pipes, cables and bleed ducts are attached to them. The cold fan air washes around the core engine and damps the noise of the hot core jet. The full-length duct has a price: the JT8D cannot be split into modules like later engines, and the core can only be reached through borescope ports or after removing the duct segments. Cold and hot flow meet only behind the turbine.',
  facts: [['Abbreviation', 'Outer fan ducts'], ['Routing', 'from the fan exit to the rear flange'], ['Largest diameter', '1.08 m (42.5 in)'], ['Consequence', 'no modular design as on later engines']],
  parts: ['Duct at the low-pressure compressor', 'Duct at the high-pressure compressor', 'Duct at the diffuser', 'Duct at the combustors', 'Duct at the turbine', 'Rear flange']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.82, rough: 0.34 });
  c.add(revolve(casePts(fByO, 0.535, 0.783, 0.005, [[0.541, 0.012, 0.012], [0.777, 0.014, 0.012], [0.66, 0.006, 0.006]], 10), {}), mD);
  c.add(revolve(casePts(fByO, 0.867, 2.822, 0.005, [[0.873, 0.014, 0.012], [1.10, 0.010, 0.022], [1.335, 0.012, 0.024], [1.578, 0.012, 0.024], [1.89, 0.010, 0.022], [2.196, 0.012, 0.024], [2.548, 0.012, 0.024], [2.816, 0.025, 0.012]], 56), {}), mD);
  /* Längsflansche der geteilten Kanalsegmente */
  const L = [];
  [[0.885, 1.089], [1.111, 1.323], [1.347, 1.566], [1.590, 1.879], [1.901, 2.184], [2.208, 2.536], [2.560, 2.810]].forEach(q => {
    const sm = (q[0] + q[1]) / 2, r = fByO(sm) + 0.005 + 0.004;
    [3, 9].forEach(h => L.push(boxAt(q[1] - q[0], 0.012, 0.016, sm, r, h, { rz: Math.atan2(fByO(q[1]) - fByO(q[0]), q[1] - q[0]) })));
  });
  c.add(merge(L), mD);
})();

c = comp({
  id: 'ductin', name: 'Inner bypass duct', ata: '72-70', color: 0x8fa0ad, anchor: [1.20, 0.365, 0], lift: 176,
  text: 'The inner fan ducts form the inner wall of the bypass duct and cover the compressor and turbine cases. Around the combustors their outer case does this job itself. The bleed valves sit on the inner duct over the high-pressure compressor, together with connections for 6th- and 8th-stage air. The wall ends behind the turbine, where core flow and bypass flow meet.',
  facts: [['Abbreviation', 'Inner fan ducts'], ['Connections', '6th stage (Ps3 sensing), 8th stage (anti-ice)'], ['On the duct', 'Bleed valves'], ['End', 'rear flange, start of the tailpipe']],
  parts: ['Duct at the low-pressure compressor', 'Duct at the high-pressure compressor', 'Duct at the turbine']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.7, rough: 0.42 });
  c.add(merge([
    revolve(shellPts(fByI, 0.535, 0.783, -0.004, 10), {}),
    revolve(shellPts(fByI, 0.867, 1.578, -0.004, 24), {}),
    revolve(shellPts(fByI, 2.196, 2.74, -0.004, 18), {}),
    revolve([[2.74, fByI(2.74) - 0.004], [2.74, fByI(2.74)], [2.80, 0.4105], [2.817, 0.403], [2.822, 0.396], [2.816, 0.3915], [2.80, 0.3905], [2.76, 0.3905]], { crease: 50 })
  ]), mD);
})();
