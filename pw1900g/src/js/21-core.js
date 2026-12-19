/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = [], base = [], R = [], S = []; let s = 1.11;
  for (let i = 0; i < 8; i++) { const pi = 0.076 * Math.pow(0.93, i); p.push(pi); base.push(s); R.push(s + 0.28 * pi); S.push(s + 0.76 * pi); s += pi; }
  return { p, base, R, S, end: s, igv: 1.095, nR: [30, 36, 42, 48, 54, 60, 66, 70], nS: [40, 48, 56, 64, 72, 80, 88, 94] };
})();
c = comp({
  id: 'hpc', name: 'High-pressure compressor', ata: '72-30', color: 0x39bfb4, spool: 2, anchor: [1.36, 0.206, 0], lift: 124,
  text: 'Eight stages compress the air to its final pressure before it enters the combustor. The rotor turns at up to 24,470 rpm. The inlet guide vanes and the stator vanes of the first three stages are variable: actuation rings and levers on the case turn them with speed so that the compressor does not surge. The first four stages come from MTU Aero Engines. Bleed air for the aircraft and cooling air for the turbine are taken from the compressor.',
  facts: [['Stages', '8'], ['Shaft', 'N2, up to 24,470 rpm'], ['Variable', 'Inlet guide vanes and stators 1 to 3 (PW1000G family)'], ['Stages 1 to 4', 'MTU Aero Engines'], ['Direction', 'like the fan, opposite to the low-pressure shaft (PW1000G family)'], ['Ground idle', 'at least 13,264 rpm']],
  parts: ['Rotor with 8 stages', 'Variable stator vanes', 'Actuation rings', 'Case']
});
(function () {
  const mF = c.mr(0x4fb3d1, { metal: 0.85, rough: 0.3 }), mA = c.mr(0xb89a62, { metal: 0.85, rough: 0.34 });
  const mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  const vane = (s, n, ch, stag, cam, variable, ph) => {
    const geo = bladeGeo({ s: variable ? 0 : s, nu: 5, nv: 3, chord: ch, stag, camber: cam, thick: 0.075, rh: x => fHubF(x + (variable ? s : 0)), rt: x => fTipF(x + (variable ? s : 0)), embed: -0.0015, gap: -0.004 });
    const im = ring(c.stat, geo, variable ? mV : mS, n, ph);
    if (variable) VSV.push({ im, s, n, ph });
  };
  vane(HPC.igv, 32, 0.026, [0.08, 0.10], 0.04, true, 0);
  for (let i = 0; i < 8; i++) {
    const pi = HPC.p[i];
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 4 ? 4 : 3, chord: [0.5 * pi, 0.56 * pi], stag: [-0.5, -0.95], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), i < 4 ? mF : mA, HPC.nR[i]);
    vane(HPC.S[i], HPC.nS[i], 0.40 * pi, [0.45, 0.5], 0.09, i < 3, 0.5);
  }
  /* Läufer: Scheiben mit gemeinsamer Trommel */
  const rim = sample(fHubF, 1.118, 1.586, 30);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.056, 0.072, i / 7), web: i < 4 ? 0.007 : 0.006, wb: lerp(0.026, 0.02, i / 7), hb: lerp(0.018, 0.03, i / 7) }));
  c.add(revolve(discRotorPts(rim, discs, 0.007, 0.008), { seg: 72 }), c.mr(0x3d9fb5, { metal: 0.85, rough: 0.36, cut: 0x3d9fb5 }));
  /* Gehäuse mit Flanschen und Zapfluftkammer */
  c.add(revolve(casePts(fTipF, 1.085, 1.588, 0.011, [[1.091, 0.02, 0.012], [1.582, 0.03, 0.012], [1.345, 0.012, 0.012], [1.44, 0.022, 0.045]], 28), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
  /* Stellringe, Hebel und Stellzylinder der Verstellleitschaufeln */
  const mR = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rows = [[HPC.igv, 32]].concat([0, 1, 2].map(i => [HPC.S[i], HPC.nS[i]]));
  const rings = [];
  rows.forEach(r => {
    const s = r[0], rc = fTipF(s) + 0.011;
    rings.push(torusAt(rc + 0.03, 0.0062, s - 0.028, { seg: 72, rs: 6 }));
    const lv = merge([boxAt(0.034, 0.004, 0.009, s - 0.014, rc + 0.03, 0), cylAt(0.0045, 0.034, s, rc + 0.014, 0, { ax: 'r', seg: 6 })]);
    ring(c.stat, lv, mR, r[1], r[0] === HPC.igv ? 0 : 0.5);
  });
  c.add(merge(rings), mR);
  const act = [];
  [2.6, 8.6].forEach(h => { act.push(cylAt(0.016, 0.14, 1.20, 0.31, h), boxAt(0.25, 0.012, 0.014, 1.21, 0.28, h + 0.35)); });
  c.add(merge(act), c.ms(0x9aa4ad, { metal: 0.8, rough: 0.35 }));
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
/* Kontur einer Ringbrennkammer, auf die Länge 1,588 bis 1,875 und die Radien dieses Kerns gestreckt */
const CBS = s => 1.588 + (s - 1.78) * 0.9567, CBR = (s, r) => r - 0.012 + 0.010 * clamp((s - 1.78) / 0.30, 0, 1), cbm = pts => pts.map(p => [CBS(p[0]), CBR(p[0], p[1])]);
const N_NOZ = 16;
c = comp({
  id: 'comb', name: 'Combustor', ata: '72-40', color: 0xe39a45, anchor: [1.755, 0.34, 0], lift: 150,
  text: 'The TALON X annular combustor burns the fuel in three steps: at the front the mixture burns rich, with too little air; then air jets from the liner walls mix in air very quickly, and behind that the gas burns out lean. The gas stays only briefly in the hottest zone, so little nitrogen oxide forms. The fuel nozzles with their swirlers sit in the dome; two igniter plugs light the mixture during start.',
  facts: [['Type', 'Annular combustor, TALON X'], ['Principle', 'rich burn, quick quench, lean burn'], ['Fuel nozzles in the model', '16, approximated'], ['Igniter plugs', '2'], ['Stations', '3 at the inlet, 4 at the exit']],
  parts: ['Diffuser', 'Outer and inner case', 'Dome with swirlers', 'Liners with dilution holes', 'Fuel nozzles']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = curveFn(cbm([[1.78, 0.262], [1.80, 0.268], [1.84, 0.315], [1.88, 0.335], [2.02, 0.335], [2.08, 0.302]]), true);
  c.add(revolve(casePts(oc, 1.588, 1.875, 0.011, [[1.594, 0.03, 0.012], [1.869, 0.024, 0.012]], 16), {}), mC);
  /* Diffusor mit Innengehäuse */
  c.add(revolve(cbm([[1.78, 0.204], [1.84, 0.214], [1.84, 0.221], [1.801, 0.2145], [1.801, 0.262], [1.789, 0.262], [1.789, 0.2125], [1.78, 0.211]]), {}), mC);
  c.add(revolve(cbm([[1.78, 0.187], [1.84, 0.176], [1.87, 0.125], [2.02, 0.125], [2.07, 0.175], [2.08, 0.2], [2.08, 0.212], [2.062, 0.184], [2.014, 0.136], [1.876, 0.136], [1.846, 0.168], [1.78, 0.18]]), {}), mC);
  /* Flammrohre, Dom und Hauben */
  const lo = sp(cbm([[1.872, 0.288], [1.95, 0.292], [2.02, 0.28], [2.076, 0.257]]), 12), li = sp(cbm([[1.872, 0.172], [1.95, 0.170], [2.02, 0.192], [2.076, 0.224]]), 12);
  c.add(revolve(lo.concat(lo.map(p => [p[0], p[1] + 0.004]).reverse()), {}), mL);
  c.add(revolve(li.concat(li.map(p => [p[0], p[1] - 0.004]).reverse()), {}), mL);
  c.add(revolve(cbm([[1.868, 0.172], [1.876, 0.172], [1.876, 0.288], [1.868, 0.288]]), {}), mL);
  const co = sp(cbm([[1.872, 0.292], [1.852, 0.286], [1.836, 0.264]]), 6), ci = sp(cbm([[1.872, 0.168], [1.852, 0.175], [1.836, 0.197]]), 6);
  c.add(revolve(co.concat(co.map(p => [p[0] - 0.003, p[1] + 0.003]).reverse()), {}), mL);
  c.add(revolve(ci.concat(ci.map(p => [p[0] - 0.003, p[1] - 0.003]).reverse()), {}), mL);
  /* Mischluftlöcher der Abmischzone */
  const mH = c.ms(0x3a2a18, { metal: 0.3, rough: 0.7 }), sQ = CBS(1.965), fo = curveFn(lo, true), fi = curveFn(li, true);
  ring(c.stat, cylAt(0.0065, 0.008, sQ, fo(sQ) + 0.002, 0, { ax: 'r', seg: 8 }), mH, 2 * N_NOZ, 0.5);
  ring(c.stat, cylAt(0.0055, 0.008, sQ, fi(sQ) - 0.002, 0, { ax: 'r', seg: 8 }), mH, 2 * N_NOZ, 0.5);
  /* Drallkörper und Kraftstoffdüsen */
  const rS = CBR(1.87, 0.23), sA = CBS(1.848), sB = CBS(1.894), sN = CBS(1.838), rO = oc(sN) + 0.011;
  const sw = merge([revolve([[sA, 0.022], [sB, 0.022], [sB, 0.029], [sA, 0.029]], { seg: 18 }), revolve([[sA - 0.004, 0.008], [sB - 0.01, 0.008], [sB - 0.01, 0.013], [sA - 0.004, 0.013]], { seg: 12 })]);
  sw.translate(0, rS, 0);
  ring(c.stat, sw, c.ms(0xb9bfc4, { metal: 0.85, rough: 0.35 }), N_NOZ);
  const nz = merge([cylAt(0.008, rO + 0.03 - rS, sN, (rO + 0.03 + rS) / 2, 0, { ax: 'r', seg: 8 }), cylAt(0.021, 0.016, sN, rO + 0.036, 0, { ax: 'r', seg: 10 }), cylAt(0.0085, 0.03, sN + 0.012, rS, 0, { seg: 8 })]);
  ring(c.stat, nz, mN, N_NOZ);
  /* Flamme */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp(cbm([[1.895, 0.185], [1.97, 0.186], [2.066, 0.229], [2.066, 0.252], [1.97, 0.276], [1.895, 0.275]]), 18), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
c = comp({
  id: 'hpt', name: 'High-pressure turbine', ata: '72-50', color: 0xe8563f, spool: 2, anchor: [1.955, 0.285, 0], lift: 104,
  text: 'Two stages take the power for the high-pressure compressor out of the hot gas and, through the tower shaft, the power for the accessory gearbox. The highest temperatures in the engine are here, so vanes and blades are cooled from inside with compressor air. The high-pressure turbine turns opposite to the low-pressure turbine.',
  facts: [['Stages', '2'], ['Shaft', 'N2, up to 24,470 rpm'], ['Blade cooling', 'internal, with compressor air'], ['Direction', 'opposite to the low-pressure turbine (PW1000G family)'], ['Station', '4 at the inlet']],
  parts: ['Vane 1', 'Blade row 1', 'Vane 2', 'Blade row 2', 'Discs', 'Shroud rings']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  const ngv = (s, n, ph) => ring(c.stat, bladeGeo({ s, nu: 6, nv: 3, chord: 0.036, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, n, ph);
  const rot = (s, n) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 3, chord: 0.03, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0015, embed: 0.01 }), mB, n);
  ngv(1.895, 34, 0); rot(1.935, 58); ngv(1.975, 42, 0.5); rot(2.012, 62);
  c.add(revolve(discRotorPts([[1.912, 0.214], [2.034, 0.212]], [{ s: 1.935, bore: 0.076, web: 0.014, wb: 0.046, hb: 0.045 }, { s: 2.012, bore: 0.078, web: 0.013, wb: 0.042, hb: 0.045 }], 0.011, 0.012), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve([[1.916, fTipT(1.916) + 0.0005], [1.954, fTipT(1.954) + 0.0005], [1.954, fTipT(1.954) + 0.009], [1.916, fTipT(1.916) + 0.009]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve([[1.994, fTipT(1.994) + 0.0005], [2.03, fTipT(2.03) + 0.0005], [2.03, fTipT(2.03) + 0.009], [1.994, fTipT(1.994) + 0.009]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.009, 1.875, 2.03, 0.012, [[1.881, 0.026, 0.012], [2.024, 0.024, 0.012]], 8), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== TURBINENZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'tic', name: 'Turbine intermediate case', ata: '72-50', color: 0xa9917c, anchor: [2.14, 0.312, 0], lift: 72,
  text: 'The turbine intermediate case leads the gas from the high-pressure turbine outwards to the low-pressure turbine. Its struts, faired like vanes, support the bearing chamber in the middle with roller bearing no. 4, which carries the rear end of the high-pressure shaft.',
  facts: [['Abbreviation', 'TIC'], ['Carries', 'Bearing no. 4, roller bearing (PW1000G family)'], ['Station', '4.5 at the exit (low-pressure turbine inlet)']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 2.03, 2.25, 0.012, [[2.036, 0.024, 0.012], [2.244, 0.022, 0.012]], 14), {}), m);
c.add(revolve(shellPts(fHubT, 2.03, 2.25, -0.01, 14), {}), m);
ring(c.stat, bladeGeo({ s: 2.14, nu: 6, nv: 4, chord: 0.15, stag: 0.06, camber: -0.02, thick: 0.2, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 16, 0.5);

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = (function () {
  const p = [], base = [], V = [], B = []; let s = 2.25;
  for (let i = 0; i < 3; i++) { const pi = 0.093; p.push(pi); base.push(s); V.push(s + 0.27 * pi); B.push(s + 0.74 * pi); s += pi; }
  return { p, base, V, B, end: s };
})();
c = comp({
  id: 'lpt', name: 'Low-pressure turbine', ata: '72-50', color: 0xdc9c3a, spool: 1, anchor: [2.39, 0.41, 0], lift: 44,
  text: 'Three stages drive the low-pressure compressor through the low-pressure shaft and, through the gearbox, the fan. Because the gearbox decouples the turbine from the slow fan, it may turn very fast: up to 10,600 rpm. A fast turbine extracts more work from the gas per stage. That is why three stages are enough, where an engine without a gearbox and a similar bypass ratio needs up to seven. It is developed and built by MTU Aero Engines.',
  facts: [['Stages', '3'], ['Shaft', 'N1, up to 10,600 rpm'], ['Type', 'high-speed low-pressure turbine'], ['Manufacturer', 'MTU Aero Engines'], ['Direction', 'opposite to the high-pressure turbine (PW1000G family)']],
  parts: ['3 stator rows', '3 rotor stages', 'Discs and shaft cone', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 3; i++) {
    const pi = LPT.p[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.46 * pi, stag: -0.6, camber: 0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 52 + i * 4, 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 4, chord: 0.40 * pi, stag: 0.55, camber: -0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 68 + i * 4);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0015, LPT.B[i] - 0.19 * pi, LPT.B[i] + 0.19 * pi, -0.007, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.011, rim = sample(rimF, 2.275, 2.527, 14);
  const discs = LPT.B.map((s, i) => ({ s, bore: rimF(s) - lerp(0.105, 0.125, i / 2), web: 0.007, wb: 0.022, hb: 0.024 }));
  c.add(revolve(discRotorPts(rim, discs, 0.006, 0.01), { seg: 72 }), mD);
  c.add(revolve([[2.502, 0.20], [2.516, 0.20], [2.59, 0.087], [2.612, 0.087], [2.612, 0.047], [2.57, 0.047], [2.57, 0.074]], { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.0045, 2.25, 2.53, 0.009, [[2.256, 0.022, 0.012], [2.524, 0.024, 0.012]], 14), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== TURBINENAUSTRITTSGEHÄUSE ====================== */
c = comp({
  id: 'tec', name: 'Turbine exhaust case', ata: '72-50', color: 0x8f867a, anchor: [2.65, 0.425, 0], lift: 78,
  text: 'The struts of the turbine exhaust case straighten the exhaust flow, and its hub carries the two rear roller bearings of the low-pressure shaft. The rear engine mount attaches at the top, at 12 o\'clock. Its rear flange is the end of the engine length.',
  facts: [['Abbreviation', 'TEC'], ['Carries', 'Bearings no. 5 and 6, roller bearings (PW1000G family)'], ['Mount', 'rear, 12 o\'clock'], ['Station', '5 (low-pressure turbine exit)'], ['Length up to here', '3.045 m from the fan case flange, 3.184 m from the spinner']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 2.53, 2.765, 0.014, [[2.536, 0.022, 0.012], [2.759, 0.022, 0.012]], 8), {}), m);
c.add(revolve(shellPts(fHubT, 2.53, 2.765, -0.012, 8), {}), m);
ring(c.stat, bladeGeo({ s: 2.65, nu: 6, nv: 4, chord: 0.125, stag: -0.14, camber: -0.03, thick: 0.11, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 10, 0.5);

/* ====================== ABGAS ====================== */
c = comp({
  id: 'nozzle', name: 'Core nozzle and exhaust cone', ata: '78-10', color: 0x7e7872, anchor: [2.98, 0.385, 0], lift: 40,
  text: 'The core nozzle accelerates the hot exhaust one last time; the exhaust cone in the middle shapes the annular cross-section. The core jet gives only a small part of the total thrust; the fan does most of the work. Like the whole nacelle, nozzle and cone are not part of the engine itself: the nacelle comes from Collins Aerospace.',
  facts: [['Abbreviation', 'Exhaust nozzle, aft centerbody'], ['Supplier', 'Collins Aerospace (nacelle)'], ['Material', 'heat-resistant alloys']],
  parts: ['Core nozzle', 'Exhaust cone']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(sample(fNozI, 2.765, 3.12, 10).concat(sample(fByI, 2.765, 3.12, 10).reverse()), {}), m);
(function () {
  const o = sample(fPlug, 2.765, 3.45, 22), i = o.map(p => [p[0] - 0.002, Math.max(0.006, p[1] - 0.007)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), m);
})();
