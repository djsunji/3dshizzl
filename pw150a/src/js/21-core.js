/* ====================== LUFTEINTRITT DES TRIEBWERKS ====================== */
c = comp({
  id: 'inletcase', name: 'Air inlet case', ata: '72-20', color: 0x8fa0ad, anchor: [0.895, 0.304, 0], lift: 34,
  text: 'The front case of the engine takes the air from the intake duct of the nacelle. Because the drive shaft to the gearbox runs right through the inlet, the air does not come straight from the front but from below into an annular plenum, and flows inwards from all round to the compressor. The engine computer (FADEC) sits on the left of the case; inside, in the model, it carries the front bearings. The shape of the plenum is approximated.',
  facts: [['Abbreviation', 'Air inlet case'], ['Air supply', 'from below, out of the intake duct'], ['Airflow', '14.44 kg/s'], ['Carries', 'engine computer (left), in the model the front bearings']],
  parts: ['Plenum', 'Inlet lip to the compressor', 'Struts', 'Hub with bearing support']
});
(function () {
  const mC = c.ms(c.color, { metal: 0.6, rough: 0.45 });
  c.add(revolve([[0.792, 0.292], [0.998, 0.292], [0.998, 0.30], [0.792, 0.30]], { a0: 7.4 * H2R, a1: 16.6 * H2R }), mC);       // Aussenwand, unten offen zum Einlaufkanal
  c.add(revolve(wallPts(sp(INI, 30), -0.008), {}), mC);                                                                        // Vorderwand und Nabe
  c.add(revolve(wallPts(sp(INO, 20), -0.008), {}), mC);                                                                        // Rückwand mit Einlauflippe
  ring(c.stat, bladeGeo({ s: 1.012, nu: 6, nv: 3, chord: 0.05, stag: 0, camber: 0, thick: 0.2, rh: fInI, rt: () => 0.181, embed: 0.003, gap: -0.003 }), mC, 6, 0.5);
})();

/* ====================== NIEDERDRUCKVERDICHTER ====================== */
c = comp({
  id: 'lpc', name: 'Low-pressure compressor', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [1.165, 0.186, 0], lift: 64,
  text: 'Three axial stages pre-compress the air. Their rotors are blisks, disc and blades in one piece. The low-pressure compressor sits on its own shaft and is driven by the single-stage low-pressure turbine. At low power and during acceleration bleed valves let part of the air escape so that the flow over the blades does not break away. Blade counts and contours are approximated in the model.',
  facts: [['Stages', '3, axial'], ['Rotors', 'Blisks'], ['Shaft', 'NL, 100 % = 27,000 rpm'], ['Maximum speed, short-term', '27,625 rpm'], ['Bleed-off valves (HBOV)', 'at stations 2.2 and 2.7'], ['Drive', 'low-pressure turbine, 1 stage']],
  parts: ['3 rotors (blisks)', '3 stator rows', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.3 }), mV = c.ms(0x86a3b8, { metal: 0.72, rough: 0.4 });
  const R = [1.075, 1.165, 1.245], St = [1.12, 1.205, 1.29], nR = [19, 27, 33], nS = [34, 40, 46], cR = [0.040, 0.033, 0.028], cS = [0.028, 0.025, 0.022];
  /* der Niederdruckläufer dreht gegenläufig: Schaufeln gespiegelt */
  R.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 4, chord: [cR[i], cR[i] * 1.08], stag: [-0.42, -0.95], camber: [-0.09, -0.03], thick: [0.08, 0.04], rh: fHubC, rt: fTipC, gap: 0.0015, embed: 0.004, mir: true }), mB, nR[i]));
  St.forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: cS[i], stag: [0.42, 0.48], camber: 0.09, thick: 0.075, rh: fHubC, rt: fTipC, embed: -0.0015, gap: -0.004, mir: true }), mV, nS[i], 0.5));
  const discs = [{ s: 1.075, bore: 0.040, web: 0.008, wb: 0.03, hb: 0.022 }, { s: 1.165, bore: 0.046, web: 0.007, wb: 0.026, hb: 0.022 }, { s: 1.245, bore: 0.046, web: 0.007, wb: 0.024, hb: 0.022 }];
  c.add(revolve(discRotorPts(sample(fHubC, 1.052, 1.312, 16), discs, 0.007, 0.008), { seg: 72 }), c.mr(0x4f93c2, { metal: 0.85, rough: 0.35 }));
  c.add(revolve(casePts(fTipC, 1.04, 1.33, 0.008, [[1.046, 0.016, 0.01], [1.324, 0.016, 0.01], [1.142, 0.009, 0.03]], 14), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));
})();

/* ====================== ZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'icc', name: 'Compressor intermediate case', ata: '72-30', color: 0x9ca7b0, anchor: [1.40, 0.166, 0], lift: 96,
  text: 'The intercompressor case leads the air in a gooseneck duct inwards from the low-pressure compressor to the impeller of the high-pressure compressor. Inside are the two ball bearings that take the axial thrust of the low- and high-pressure shafts. The tower shaft runs upwards through one of the struts: it transmits the rotation of the high-pressure shaft to the accessory gearbox on top of the compressor case. Low-pressure bleed air is also taken here, at the exit of the low-pressure compressor.',
  facts: [['Abbreviation', 'Intercompressor case'], ['Bearings inside', 'No. 3 (NL) and No. 4 (NH), both ball bearings'], ['Tower shaft', 'through a strut to the accessory gearbox'], ['Bleed air', 'Low-pressure port (P2.7)']],
  parts: ['Gooseneck duct', 'Struts', 'Bearing support', 'Tower shaft passage']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.45 });
c.add(revolve(casePts(fTipC, 1.33, 1.52, 0.009, [[1.336, 0.016, 0.01]], 14), {}), m);
c.add(revolve(shellPts(fHubC, 1.33, 1.52, -0.007, 14), {}), m);
c.add(revolve([[1.497, 0.128], [1.497, 0.207], [1.507, 0.207], [1.507, 0.128]], {}), m);
ringAt(c.stat, bladeGeo({ s: 1.425, nu: 6, nv: 4, chord: 0.085, stag: 0, camber: 0, thick: 0.2, rh: fHubC, rt: fTipC, embed: 0.004, gap: -0.004 }), m, [2, 4, 6, 8, 10]);
ringAt(c.stat, bladeGeo({ s: 1.428, nu: 8, nv: 4, chord: 0.095, stag: 0, camber: 0, thick: 0.36, rh: fHubC, rt: fTipC, embed: 0.004, gap: -0.004 }), m, [0]);

/* ====================== HOCHDRUCKVERDICHTER ====================== */
c = comp({
  id: 'hpc', name: 'High-pressure compressor (impeller)', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.585, 0.134, 0], lift: 120,
  text: 'A single centrifugal impeller does the second half of the compression. The air enters near the axis, is flung outwards by the vanes and leaves the impeller at its rim at high speed. In the diffuser behind it, speed becomes pressure. Centrifugal compressors are short and robust; Pratt & Whitney Canada uses them in all engines of the PW100 family. Together with the low-pressure compressor this gives an overall pressure ratio of about 18 : 1. The diffuser is shown in the model as a ring of pipes; blade counts are approximated.',
  facts: [['Type', '1 centrifugal stage'], ['Shaft', 'NH, 100 % = 31,150 rpm'], ['Maximum speed, short-term', '31,525 rpm'], ['Overall pressure ratio', '17.97 : 1'], ['Drive', 'high-pressure turbine, 1 stage'], ['Bleed air', 'High-pressure port (P3)']],
  parts: ['Impeller', 'Shroud', 'Diffuser']
});
(function () {
  const hub = sp(IMPH, 14), shr = sp(IMPS, 14), shr2 = shr.map((p, i) => [lerp(hub[i][0], p[0], 0.97), lerp(hub[i][1], p[1], 0.97)]);
  const mI = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mS = c.ms(0x6f9a96, { metal: 0.7, rough: 0.42 });
  const wrap = u => -(0.85 * u + 0.35 * u * u);
  ring(c.rot, impBladeGeo(hub, shr2, wrap, 0.004, 0), mI, 14);
  ring(c.rot, impBladeGeo(hub, shr2, wrap, 0.004, 0.36), mI, 14, 0.5);
  c.add(revolve(hub.concat([[1.676, 0.200], [1.678, 0.125], [1.702, 0.078], [1.702, 0.046], [1.52, 0.046]]), { seg: 72 }), c.mr(0x2fa39a, { metal: 0.85, rough: 0.35 }));
  c.add(revolve(wallPts(shr, 0.008), {}), mS);
  c.add(merge([revolve([[1.643, 0.2035], [1.643, 0.264], [1.651, 0.264], [1.651, 0.2035]], {}), revolve([[1.666, 0.2035], [1.666, 0.264], [1.674, 0.264], [1.674, 0.2035]], {})]), mS);
  ring(c.stat, pipeGeo([[1.6585, 0.214, 0], [1.6585, 0.244, 0.5], [1.662, 0.282, 0.95], [1.686, 0.312, 1.25], [1.742, 0.322, 1.42]], 0.0105), c.ms(0x8fb5b0, { metal: 0.75, rough: 0.38 }), 24);
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
c = comp({
  id: 'comb', name: 'Combustor with gas generator case', ata: '72-40', color: 0xe39a45, anchor: [1.86, 0.354, 0], lift: 130,
  text: 'The annular combustor works with reverse flow: the compressed air flows aft along the outside of the liner, enters at the rear and burns with the fuel while flowing forwards. In front of the impeller the gas is turned 180° inwards and flows aft again through the turbines. This puts the turbines inside the combustor, saving space and keeping the engine short. Twelve fuel nozzles reach into the dome from the rear, and two igniter plugs light the mixture during start. The liner walls are cooled through many fine holes.',
  facts: [['Type', 'Reverse-flow annular combustor'], ['Fuel nozzles', '12, two circuits each'], ['Igniter plugs', '2'], ['Wall cooling', 'Effusion cooling'], ['Gas temperature before the HP turbine', 'at most 1,477 °C']],
  parts: ['Gas generator case', 'Liner', 'Dome with 12 nozzles', 'Turning duct to the turbine']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = curveFn([[1.50, 0.19], [1.56, 0.205], [1.62, 0.26], [1.66, 0.32], [1.70, 0.342], [1.80, 0.345], [2.04, 0.345]]);
  c.add(revolve(casePts(oc, 1.50, 2.028, 0.008, [[1.506, 0.014, 0.01], [2.02, 0.018, 0.014]], 34), {}), mC);
  c.add(revolve(wallPts([[1.684, 0.2035], [1.69, 0.16], [1.715, 0.105], [1.745, 0.0855]], 0.005), {}), mC);        // Innenwand hinter dem Radialrad
  c.add(revolve(wallPts(sp(LINER, 72), 0.0032), {}), mL);
  ring(c.stat, merge([cylAt(0.0065, 0.085, 2.0, 0.266, 0, { seg: 8 }), cylAt(0.016, 0.012, 1.981, 0.266, 0, { seg: 12 }), cylAt(0.012, 0.018, 2.049, 0.266, 0, { seg: 10 })]), mN, 12);
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp([[1.972, 0.242], [1.90, 0.229], [1.82, 0.229], [1.78, 0.244], [1.766, 0.266], [1.78, 0.289], [1.82, 0.303], [1.90, 0.303], [1.972, 0.290]], 20), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== TURBINEN ====================== */
c = comp({
  id: 'hpt', name: 'High-pressure turbine', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [1.828, 0.181, 0], lift: 100,
  text: 'The single-stage high-pressure turbine sits directly behind the turning duct of the combustor and drives the impeller and the accessory gearbox through the high-pressure shaft. The gas is hottest here. The blades are cast as a single crystal and air-cooled from inside. The cooling air is blown onto the disc in the direction of rotation through pre-swirl nozzles (TOBI).',
  facts: [['Stages', '1'], ['Shaft', 'NH, 100 % = 31,150 rpm'], ['Blades', 'single crystal, internally cooled'], ['Gas temperature at the inlet', 'at most 1,477 °C'], ['Cooling air', 'through TOBI nozzles onto disc and blades'], ['Drives', 'impeller and accessory gearbox']],
  parts: ['Nozzle guide vanes', 'Rotor', 'Disc', 'Shroud ring']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  ring(c.stat, bladeGeo({ s: 1.790, nu: 6, nv: 3, chord: 0.03, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 20, 0.5);
  ring(c.rot, bladeGeo({ s: 1.828, nu: 6, nv: 3, chord: 0.026, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0012, embed: 0.008 }), mB, 43);
  c.add(revolve(discRotorPts([[1.812, fHubT(1.812)], [1.846, fHubT(1.846)]], [{ s: 1.828, bore: 0.046, web: 0.012, wb: 0.036, hb: 0.04 }], 0.01, 0.01), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.0012, 1.772, 1.857, 0.008, [], 6), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
  c.add(revolve(shellPts(fHubT, 1.772, 1.808, -0.006, 3), {}), mV);
})();

c = comp({
  id: 'lpt', name: 'Low-pressure turbine', ata: '72-50', color: 0xea8a3a, spool: 1, anchor: [1.922, 0.196, 0], lift: 70,
  text: 'The second turbine stage drives the three-stage low-pressure compressor through the low-pressure shaft. Its blades are single crystals too. High- and low-pressure spools are not mechanically linked; each turns at the speed that suits its load. Together they form the gas generator, which delivers the hot gas for the power turbine. Brush seals between the turbine stages throttle and distribute the cooling air.',
  facts: [['Stages', '1'], ['Shaft', 'NL, 100 % = 27,000 rpm'], ['Blades', 'Single crystal'], ['Drives', 'Low-pressure compressor']],
  parts: ['Nozzle guide vanes', 'Rotor', 'Disc']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb2672c, { metal: 0.75, rough: 0.42 });
  ring(c.stat, bladeGeo({ s: 1.878, nu: 6, nv: 3, chord: 0.03, stag: 0.6, camber: -0.18, thick: 0.18, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004, mir: true }), mV, 22, 0.5);
  ring(c.rot, bladeGeo({ s: 1.922, nu: 6, nv: 3, chord: 0.028, stag: -0.5, camber: 0.25, thick: 0.16, rh: fHubT, rt: fTipT, gap: 0.0012, embed: 0.008, mir: true }), mB, 51);
  c.add(revolve(discRotorPts([[1.906, fHubT(1.906)], [1.94, fHubT(1.94)]], [{ s: 1.922, bore: 0.040, web: 0.011, wb: 0.034, hb: 0.036 }], 0.009, 0.01), { seg: 72 }), c.mr(0xc46f2c, { metal: 0.85, rough: 0.36 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.0012, 1.857, 1.962, 0.008, [], 6), {}), c.ms(0x9a7358, { metal: 0.75, rough: 0.42 }));
  c.add(revolve(shellPts(fHubT, 1.86, 1.90, -0.006, 3), {}), mV);
})();

c = comp({
  id: 'tsc', name: 'Turbine support case', ata: '72-50', color: 0xa9917c, anchor: [2.035, 0.238, 0], lift: 150,
  text: 'The turbine support case closes off the gas generator case at the rear and leads the gas in a transition duct from the small diameter of the gas generator to the larger one of the power turbine. The twelve fuel nozzles, which reach into the combustor from the rear, sit on its front face. Struts carry the bearing compartment with roller bearings No. 6 and No. 6.5 inside. Here, between gas generator and power turbine, the model places the probes for the inter-turbine temperature (ITT) shown in the cockpit.',
  facts: [['Abbreviation', 'Turbine support case'], ['Carries', 'bearings No. 6 and 6.5, 12 fuel nozzles'], ['ITT-Grenze', '880 °C'], ['ITT short-term and during start', '920 °C (20 s)']],
  parts: ['Transition duct', 'Struts', 'Bearing support', 'Nozzle flange']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 1.962, 2.10, 0.008, [[2.094, 0.016, 0.01]], 12), {}), m);
c.add(revolve(shellPts(fHubT, 1.962, 2.10, -0.007, 10), {}), m);
c.add(revolve([[2.028, fTipT(2.028) + 0.008], [2.028, 0.367], [2.04, 0.367], [2.04, fTipT(2.04) + 0.008]], {}), m);
ring(c.stat, bladeGeo({ s: 2.035, nu: 6, nv: 4, chord: 0.075, stag: 0, camber: 0, thick: 0.22, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 8, 0.5);

c = comp({
  id: 'pt', name: 'Power turbine', ata: '72-50', color: 0xdc9c3a, spool: 3, anchor: [2.20, 0.288, 0], lift: 56,
  text: 'The two-stage power turbine is a free turbine: it is connected to the gas generator only through the gas flow. Its shaft runs forwards inside both gas generator shafts to the reduction gearbox and drives the propeller. Because it turns freely, propeller speed can be chosen independently of gas generator speed, for example 1,020 rpm for take-off and landing and 850 rpm in cruise. The blades have tip shrouds.',
  facts: [['Stages', '2'], ['Type', 'free turbine, shrouded blades'], ['Shaft', 'NPT, about 17,500 rpm at 100 % (calculated)'], ['Shaft power', '3,781 kW (5,071 shp) at take-off'], ['Drives', 'gearbox and propeller']],
  parts: ['2 nozzle rings', '2 rotors', 'Discs', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  [2.118, 2.200].forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: 0.03, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 44 + i * 6, 0.5));
  [2.158, 2.243].forEach((s, i) => {
    ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.028, stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 62 - i * 4);
    sh.push(revolve(shellPts(x => fTipT(x) - 0.0015, s - 0.012, s + 0.012, -0.006, 2), { seg: 72 }));
  });
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.009;
  c.add(revolve(discRotorPts(sample(rimF, 2.14, 2.262, 8), [{ s: 2.158, bore: 0.03, web: 0.008, wb: 0.026, hb: 0.03 }, { s: 2.243, bore: 0.03, web: 0.008, wb: 0.026, hb: 0.03 }], 0.006, 0.01), { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.0045, 2.10, 2.28, 0.008, [[2.106, 0.016, 0.01], [2.274, 0.016, 0.01]], 10), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== ABGAS ====================== */
c = comp({
  id: 'exh', name: 'Exhaust case', ata: '72-50 / 78', color: 0x8f867a, anchor: [2.45, 0.303, 0], lift: 40,
  text: 'Behind the power turbine the annular duct widens, the gas slows down and the struts straighten its remaining swirl. In the hub the struts carry the rear roller bearing No. 7 of the turbine shaft. The engine ends at the rear flange, where the exhaust duct of the aircraft joins. On a turboprop almost all the power is in the shaft; the exhaust jet gives only a little thrust.',
  facts: [['Carries', 'Bearing No. 7'], ['Residual thrust of the exhaust jet', '3,750 N at take-off'], ['Rear flange', 'end of the 2.42 m engine length']],
  parts: ['Outer case', 'Struts', 'Hub with exhaust cone']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(casePts(fTipT, 2.28, 2.62, 0.007, [[2.286, 0.016, 0.01], [2.612, 0.018, 0.012]], 14), {}), m);
(function () {
  const o = sample(fHubT, 2.28, 2.62, 14).concat([[2.70, 0.052], [2.755, 0.022], [2.78, 0]]), i = o.map(p => [p[0] - 0.003, Math.max(0, p[1] - 0.006)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), m);
})();
ring(c.stat, bladeGeo({ s: 2.43, nu: 6, nv: 4, chord: 0.12, stag: 0.1, camber: 0.02, thick: 0.13, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 6, 0.5);
