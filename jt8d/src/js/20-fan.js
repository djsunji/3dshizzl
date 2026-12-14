/* ====================== EINTRITT, FAN UND NIEDERDRUCKVERDICHTER ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const BLV = [];                                    // Teller der Abblaseventile

c = comp({
  id: 'dome', name: 'Nose dome', ata: '72-20', color: 0xd4d6cf, anchor: [-0.21, 0.113, 0], lift: 34,
  text: 'The nose dome leads the air around the hub of the inlet case. Unlike the spinner of a modern fan it does not turn, because a ring of fixed guide vanes still sits in front of the first rotor. The Pt2 probe sits in its tip. It measures the total pressure at the engine inlet, the denominator of the EPR thrust indication. In icing conditions warm air from the 8th compressor stage flows through the guide vanes into the hub and heats the dome from inside. If the probe ices up all the same, the EPR gauge shows too much thrust.',
  facts: [['Abbreviation', 'Nose dome'], ['Rotates', 'no, fixed to the inlet case'], ['In the tip', 'Pt2 probe for the EPR indication'], ['Anti-ice', '8th-stage air, through the inlet guide vanes']],
  parts: ['Dome', 'Pt2-Sonde']
});
(function () {
  const out = sample(fHubF, -0.36, 0.0, 24), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.005)]);
  inn.push([-0.35, 0]);
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50 }), c.ms(c.color, { metal: 0.3, rough: 0.5, cut: 0x8d9189 }));
})();

c = comp({
  id: 'inletcase', name: 'Inlet case with inlet guide vanes', ata: '72-20', color: 0x8f9aa3, anchor: [0.066, 0.36, 0], lift: 44,
  text: 'The fan inlet case lines the air up for the first fan stage and carries the front bearing No. 1 and the front accessory drive in its hub. 19 hollow inlet guide vanes connect the hub with the outer ring. In icing conditions they are heated from inside with air from the 8th compressor stage; the connections for this are at the 10 and 2 o\'clock positions. The vane at 6 o\'clock is the service vane: pressure oil, scavenge oil and the bearing vent, the cable of the N1 sensor and the Pt2 line run through it. Fixed inlet guide vanes are typical of this engine generation; modern fans do without them.',
  facts: [['Abbreviation', 'Fan inlet case, inlet guide vanes'], ['Inlet guide vanes', '19, hollow and heated'], ['Anti-ice connections', '10 and 2 o\'clock'], ['Service vane', '6 o\'clock, five lines'], ['Carries', 'Bearing No. 1, front accessory drive'], ['Sensors on the outer ring', 'Pt2 at 5 o\'clock, Tt2 at 7 o\'clock']],
  parts: ['Outer ring', '19 inlet guide vanes', 'Hub', 'Front accessory drive']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.7, rough: 0.42 }), mV = c.ms(0x5f6b75, { metal: 0.55, rough: 0.5 });
  c.add(revolve(casePts(fFanO, 0, 0.135, 0.006, [[0.006, 0.010, 0.012], [0.129, 0.010, 0.012]], 6), {}), mC);
  /* 19 Vorleitschaufeln, eine davon genau auf 6 Uhr */
  ring(c.stat, bladeGeo({ s: 0.066, nu: 8, nv: 6, chord: [0.104, 0.114], stag: [0.0, 0.06], camber: 0.015, thick: [0.14, 0.085], rh: fHubF, rt: fFanO, embed: 0.004, gap: -0.004 }), mV, 19, 0.5);
  c.add(revolve(shellPts(fHubF, 0.0, 0.14, -0.007, 8), { seg: 72 }), mC);
  /* Stirnwand, Lagerträger Nr. 1 und Gehäuse des vorderen Hilfsantriebs (Magnesiumguss) */
  c.add(merge([
    revolve([[0.0, 0.084], [0.008, 0.084], [0.008, 0.148], [0.0, 0.148]], { seg: 64 }),
    revolve([[0.035, 0.150], [0.047, 0.150], [0.090, 0.111], [0.120, 0.111], [0.120, 0.1015], [0.088, 0.1015], [0.035, 0.141]], { seg: 64 })
  ]), mC);
  c.add(revolve([[-0.055, 0.024], [-0.055, 0.066], [-0.03, 0.084], [0.03, 0.084], [0.046, 0.068], [0.046, 0.024]], { seg: 48 }), c.ms(0x8c907a, { metal: 0.45, rough: 0.55 }));
})();

c = comp({
  id: 'fan', name: 'Fan (stages 1 and 2)', ata: '72-30', color: 0xb7c4cf, spool: 1, anchor: [0.211, 0.44, 0], lift: 62,
  text: 'The first two compressor stages are larger than all the following ones and form the fan. They compress all the air drawn in to about twice its pressure. Behind them the flow splits: just over half flows as cold bypass air around the outside of the core, the rest flows into the low-pressure compressor. With a bypass ratio of about 1 : 1 the JT8D belongs to the first generation of turbofans. A fixed stator ring sits between the two rotors.',
  facts: [['Stages', '2 (stages 1 and 2 of the front compressor)'], ['Blades stage 1', '27 (JT8D-7: 30)'], ['Blades stage 2', '40 (JT8D-7: 42)'], ['Diameter', 'about 1.03 m (40.5 in)'], ['Pressure ratio', 'about 2 : 1'], ['Airflow', 'about 145 kg/s at take-off (JT8D-9)'], ['Shaft', 'N1, 100 % ≈ 8,590 rpm']],
  parts: ['Blade row 1', 'Vane 1', 'Blade row 2', 'Discs']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mS = c.ms(0x7f8e9a, { metal: 0.7, rough: 0.4 }), mD = c.mr(0x8796a3, { metal: 0.85, rough: 0.36 });
  ring(c.rot, bladeGeo({
    s: 0.211, nu: 8, nv: 10, embed: 0.01, gap: 0.002,
    chord: v => lerp(0.094, 0.104, v), stag: v => -(0.30 + 0.62 * Math.pow(v, 0.9)), camber: v => -lerp(0.09, 0.015, Math.pow(v, 0.7)), thick: v => lerp(0.08, 0.028, Math.pow(v, 0.6)),
    rh: fHubF, rt: fFanO
  }), mB, 27);
  ring(c.stat, bladeGeo({ s: 0.308, nu: 6, nv: 5, chord: 0.046, stag: [0.30, 0.40], camber: 0.075, thick: 0.08, rh: fHubF, rt: fFanO, embed: -0.0015, gap: -0.004 }), mS, 56, 0.5);
  ring(c.rot, bladeGeo({
    s: 0.392, nu: 7, nv: 8, embed: 0.008, gap: 0.002,
    chord: v => lerp(0.072, 0.062, v), stag: v => -(0.36 + 0.52 * v), camber: v => -lerp(0.085, 0.02, v), thick: v => lerp(0.08, 0.03, v),
    rh: fHubF, rt: fFanO
  }), mB, 40);
  const rim = sample(fHubF, 0.150, 0.452, 16);
  c.add(revolve(discRotorPts(rim, [{ s: 0.211, bore: 0.105, web: 0.012, wb: 0.05, hb: 0.04 }, { s: 0.392, bore: 0.118, web: 0.010, wb: 0.04, hb: 0.035 }], 0.008, 0.012), { seg: 72 }), mD);
})();

c = comp({
  id: 'fancase', name: 'Fan case', ata: '72-30', color: 0xaab3bb, anchor: [0.24, 0.522, 0], lift: 26,
  text: 'The front and rear fan cases enclose the two fan stages. They are designed to hold a released fan blade (containment). Inside they carry the stator ring between the rotors. Unlike on modern engines, the nacelle does not form the bypass duct: this case and the duct segments behind it belong to the engine and form its outer skin.',
  facts: [['Abbreviation', 'Fan front case, fan rear case'], ['Task', 'Blade containment'], ['Front', 'Flange to the inlet case']],
  parts: ['Fan front case', 'Fan rear case']
});
c.add(revolve(casePts(fFanO, 0.135, 0.459, 0.009, [[0.141, 0.009, 0.012], [0.297, 0.009, 0.024], [0.453, 0.009, 0.012], [0.185, 0.006, 0.006], [0.232, 0.006, 0.006], [0.345, 0.006, 0.006], [0.398, 0.006, 0.006]], 14), {}), c.ms(c.color, { metal: 0.8, rough: 0.36 }));

c = comp({
  id: 'fanexit', name: 'Fan exit case with flow splitter', ata: '72-30', color: 0x9aa7b3, anchor: [0.497, 0.44, 0], lift: 84,
  text: 'Behind the second fan stage the lip of the flow splitter divides the air: inside into the low-pressure compressor, outside into the bypass duct. The exit guide vanes in the bypass flow take the swirl out of the fan air and straighten it axially. The case is split lengthwise and can be removed in two halves.',
  facts: [['Abbreviation', 'Fan exit case'], ['Construction', 'two halves, split lengthwise'], ['Bypass ratio', 'about 1.04 : 1 (JT8D-9)']],
  parts: ['Outer case', 'Exit guide vanes', 'Flow splitter']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.4 });
  c.add(revolve(casePts(fByO, 0.459, 0.535, 0.008, [[0.465, 0.010, 0.012], [0.529, 0.010, 0.012]], 5), {}), mC);
  ring(c.stat, bladeGeo({ s: 0.497, nu: 6, nv: 5, chord: 0.05, stag: [0.30, 0.24], camber: 0.07, thick: 0.08, rh: fByI, rt: fByO, embed: 0.003, gap: -0.004 }), mC, 62, 0.5);
  const o = sample(fByI, 0.4595, 0.535, 7), i2 = sample(fTipF, 0.4595, 0.535, 7).reverse();
  c.add(revolve([[0.4545, 0.363]].concat(o, i2), { crease: 40 }), mC);
})();

/* ====================== NIEDERDRUCKVERDICHTER ====================== */
c = comp({
  id: 'lpc', name: 'Low-pressure compressor (stages 3 to 6)', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [0.635, 0.30, 0], lift: 96,
  text: 'Four more stages on the fan shaft pre-compress the core flow. Fan and low-pressure compressor together form the six-stage front compressor, driven by the three stages of the low-pressure turbine. Twelve long tie rods clamp the discs and the spacers between them together. The JT8D has no variable stator vanes. To keep the compressor from surging during start and at low power, bleed valves on the high-pressure compressor dump air into the bypass duct.',
  facts: [['Stages', '4 (stages 3 to 6)'], ['Blades', '64, 62, 64 and 62'], ['Shaft', 'N1'], ['Tie rods', '12, through discs and spacers'], ['Exit pressure', 'about 3.4 times the inlet pressure at take-off']],
  parts: ['4 rotors', 'Stator rings', 'Discs with tie rods', 'Case']
});
const LPCR = [0.521, 0.598, 0.671, 0.734];
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.32 }), mS = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 }), mD = c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 });
  const N = [64, 62, 64, 62];
  LPCR.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 4, chord: 0.031, stag: [-0.5, -0.82], camber: [-0.075, -0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), mB, N[i]));
  [0.482, 0.560, 0.636, 0.704].forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: 0.027, stag: [0.42, 0.48], camber: 0.085, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 70 + i * 6, 0.5));
  const rim = sample(fHubF, 0.495, 0.760, 14);
  c.add(revolve(discRotorPts(rim, LPCR.map(s => ({ s, bore: 0.150, web: 0.008, wb: 0.026, hb: 0.03 })), 0.007, 0.01), { seg: 72 }), mD);
  ring(c.rot, cylAt(0.0045, 0.262, 0.6275, 0.205, 0, { seg: 6 }), c.mr(0xd7dde2, { metal: 0.9, rough: 0.3 }), 12);
  c.add(revolve(casePts(fTipF, 0.535, 0.783, 0.006, [[0.541, 0.010, 0.010], [0.777, 0.010, 0.010]], 12), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));
})();

/* ====================== ZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'intcase', name: 'Intermediate case', ata: '72-30', color: 0x9ca7b0, anchor: [0.825, 0.41, 0], lift: 70,
  text: 'The compressor intermediate case is the load-bearing backbone of the front half of the engine. Its struts reach through bypass and core flow to the hub. There sit ball bearing No. 2, which takes the thrust of the low-pressure spool, and bearing No. 3 of the high-pressure spool. The front engine mount attaches on the outside, and the accessory gearbox hangs underneath. The tower shaft from the high-pressure spool to the gearbox runs through the lower strut. In the core flow the case carries the stator of the 6th stage.',
  facts: [['Abbreviation', 'Compressor intermediate case'], ['Carries', 'Bearings No. 2 and No. 3'], ['Outside', 'front mount, accessory gearbox'], ['Tower shaft', 'from the high-pressure spool down to the gearbox'], ['In the core flow', 'Stator of the 6th stage'], ['Inspection', 'Borescope ports for stages 6 and 7']],
  parts: ['Outer ring', 'Struts in the bypass flow', 'Struts in the core flow', 'Hub with bearing supports', 'Stator stage 6']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.75, rough: 0.42 }), mS = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 });
  c.add(revolve(casePts(fByO, 0.783, 0.867, 0.012, [[0.789, 0.022, 0.012], [0.861, 0.022, 0.012]], 4), {}), mC);
  /* Streben im Nebenstrom: acht schlanke und die dicke Strebe der Königswelle auf 6 Uhr */
  ring(c.stat, bladeGeo({ s: 0.825, nu: 7, nv: 4, chord: 0.072, stag: 0, camber: 0, thick: 0.24, rh: fByI, rt: fByO, embed: 0.004, gap: -0.004 }), mC, 8, 0.5);
  ringAt(c.stat, bladeGeo({ s: 0.827, nu: 8, nv: 4, chord: 0.078, stag: 0, camber: 0, thick: 0.52, rh: fByI, rt: fByO, embed: 0.004, gap: -0.004 }), mC, [6]);
  /* Ring zwischen Kernstrom und Nebenstrom (hohl) */
  c.add(merge([
    revolve([[0.783, fTipF(0.783)], [0.867, fTipF(0.867)], [0.867, fByI(0.867)], [0.783, fByI(0.783)]], {}),
    revolve([[0.793, fTipF(0.793) + 0.008], [0.857, fTipF(0.857) + 0.008], [0.857, fByI(0.857) - 0.007], [0.793, fByI(0.793) - 0.007]], { inv: true })
  ]), mC);
  /* Streben im Kernstrom und Leitrad der 6. Stufe */
  ring(c.stat, bladeGeo({ s: 0.829, nu: 6, nv: 3, chord: 0.056, stag: 0, camber: 0, thick: 0.2, rh: fHubF, rt: fTipF, embed: 0.003, gap: -0.003 }), mC, 8, 0.5);
  ringAt(c.stat, bladeGeo({ s: 0.829, nu: 8, nv: 3, chord: 0.062, stag: 0, camber: 0, thick: 0.46, rh: fHubF, rt: fTipF, embed: 0.003, gap: -0.003 }), mC, [6]);
  ring(c.stat, bladeGeo({ s: 0.769, nu: 5, nv: 3, chord: 0.025, stag: [0.36, 0.42], camber: 0.09, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 86, 0.5);
  /* Nabe mit den Trägern der Lager Nr. 2 und Nr. 3 */
  c.add(merge([
    revolve(shellPts(fHubF, 0.783, 0.867, -0.008, 4), { seg: 72 }),
    revolve([[0.789, 0.1095], [0.811, 0.1095], [0.811, 0.122], [0.806, 0.127], [0.803, 0.241], [0.795, 0.241], [0.794, 0.127], [0.789, 0.122]], { seg: 64 }),
    revolve([[0.847, 0.1235], [0.869, 0.1235], [0.869, 0.136], [0.864, 0.141], [0.862, 0.241], [0.854, 0.241], [0.852, 0.141], [0.847, 0.136]], { seg: 64 })
  ]), mC);
})();
