/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = [], base = [], R = [], S = []; let s = 1.768;
  for (let i = 0; i < 11; i++) { const pi = 0.149 * Math.pow(0.92, i); p.push(pi); base.push(s); R.push(s + 0.28 * pi); S.push(s + 0.76 * pi); s += pi; }
  /* nVar: verstellbare Leitradstufen hinter dem Eintrittsleitrad (Annahme); bl: Zapfluftkammern am Gehäuse (Annahme) */
  return { p, base, R, S, end: s, igv: 1.745, nIgv: 34, nVar: 5, nR: [28, 32, 36, 42, 48, 54, 60, 64, 68, 72, 76], nS: [38, 44, 50, 56, 62, 68, 76, 84, 90, 96, 100], bl: [2.455, 2.69] };
})();
c = comp({
  id: 'hpc', name: 'High-pressure compressor', cat: 'Core engine', ata: '72-30', color: 0x39bfb4, spool: 2, ex: [0.75, 0, 0], anchor: [2.25, 0.34, 0], lift: 124,
  text: 'Eleven stages compress the air 27 times. Together with fan and booster this gives an overall pressure ratio of 60 : 1. The rotors of the first five stages are blisks, disc and blades in one piece. At the end of the compressor the blades are only about 25 mm tall. The rear stages are made of a powder-metallurgy nickel alloy, because the air there is already several hundred degrees hot. The inlet guide vanes and the vanes of the front stages are variable (VSV): actuation rings and levers on the case turn them with speed so that the compressor does not surge. How many rows are variable is assumed in the model.',
  facts: [['Stages', '11'], ['Pressure ratio', '27 : 1'], ['Blisks', 'Stages 1 to 5'], ['Rear stages', 'Powder-metal nickel alloy'], ['Blade height at the exit', 'about 25 mm'], ['Variable stator vanes', 'Inlet guide vanes and front stages'], ['Shaft', 'N2, 100 % = 9,561 rpm'], ['Maximum speed', '11,119 rpm (116.3 %), GE figure']],
  parts: ['Blisks 1 to 5', 'Rotors 6 to 11', 'Variable stator vanes (VSV)', 'Actuation rings', 'Case with bleed manifolds']
});
(function () {
  const mF = c.mr(0x4fb3d1, { metal: 0.85, rough: 0.3 }), mA = c.mr(0xb89a62, { metal: 0.85, rough: 0.34 });
  const mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  const vane = (s, n, ch, stag, cam, variable, ph) => {
    const geo = bladeGeo({ s: variable ? 0 : s, nu: 5, nv: 3, chord: ch, stag, camber: cam, thick: 0.075, rh: x => fHubF(x + (variable ? s : 0)), rt: x => fTipF(x + (variable ? s : 0)), embed: -0.0025, gap: -0.006 });
    const im = ring(c.stat, geo, variable ? mV : mS, n, ph);
    if (variable) VSV.push({ im, s, n, ph });
  };
  vane(HPC.igv, HPC.nIgv, 0.046, [0.08, 0.10], 0.04, true, 0);
  for (let i = 0; i < 11; i++) {
    const pi = HPC.p[i];
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 4 ? 4 : 3, chord: [0.5 * pi, 0.56 * pi], stag: [-0.5, -0.95], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0025, embed: 0.006 }), i < 5 ? mF : mA, HPC.nR[i]);
    vane(HPC.S[i], HPC.nS[i], 0.40 * pi, [0.45, 0.5], 0.09, i < HPC.nVar, 0.5);
  }
  /* Rotor: Blisks vorn, Scheiben hinten */
  const rim = sample(fHubF, 1.772, 2.884, 44);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.105, 0.135, i / 10), web: i < 5 ? 0.012 : 0.010, wb: lerp(0.046, 0.034, i / 10), hb: lerp(0.03, 0.05, i / 10) }));
  c.add(revolve(discRotorPts(rim, discs, 0.012, 0.014), { seg: 72 }), c.mr(0x3d9fb5, { metal: 0.85, rough: 0.36, cut: 0x3d9fb5 }));
  /* Gehäuse mit Flanschen und zwei Zapfluftkammern */
  c.add(revolve(casePts(fTipF, X.hpc0, 2.899, 0.018, [[1.731, 0.034, 0.02], [2.889, 0.07, 0.02], [HPC.bl[0], 0.04, 0.085], [HPC.bl[1], 0.034, 0.065]], 40), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
  /* VSV-Stellringe, Hebel, Verbindungsbalken und Stellzylinder */
  const mR = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rows = [[HPC.igv, HPC.nIgv]];
  for (let i = 0; i < HPC.nVar; i++) rows.push([HPC.S[i], HPC.nS[i]]);
  const rings = [];
  rows.forEach(r => {
    const s = r[0], rc = fTipF(s) + 0.018;
    rings.push(torusAt(rc + 0.05, 0.011, s - 0.04, { seg: 72, rs: 6 }));
    const lv = merge([boxAt(0.05, 0.007, 0.015, s - 0.02, rc + 0.05, 0), cylAt(0.0075, 0.056, s, rc + 0.024, 0, { ax: 'r', seg: 6 })]);
    ring(c.stat, lv, mR, r[1], r[0] === HPC.igv ? 0 : 0.5);
  });
  c.add(merge(rings), mR);
  const act = [], sA = HPC.igv - 0.04, sB = HPC.S[HPC.nVar - 1], rB = fTipF((sA + sB) / 2) + 0.018 + 0.078;
  [2.6, 8.6].forEach(h => { act.push(cylAt(0.028, 0.26, 1.99, rB + 0.052, h), boxAt(sB - sA + 0.06, 0.02, 0.024, (sA + sB) / 2, rB, h + 0.22, { rz: Math.atan2(fTipF(sB) - fTipF(sA), sB - sA) })); });
  c.add(merge(act), c.ms(0x9aa4ad, { metal: 0.8, rough: 0.35 }));
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
const COMB = { dome: 0.4125, nz: 28, sN: 3.02 };      // Dommitte (Radius), Zahl der Düsen, Achsposition der Düsenschäfte
/* Innenkontur des Brennkammer-Aussengehäuses */
const fCombO = curveFn([[2.90, 0.43], [2.93, 0.44], [3.0, 0.53], [3.065, 0.568], [3.27, 0.568], [3.38, 0.47]], true);
c = comp({
  id: 'comb', name: 'Combustor', cat: 'Core engine', ata: '72-40', color: 0xe39a45, ex: [1.5, 0, 0], anchor: [3.2, 0.42, 0], lift: 150,
  text: 'The annular combustor of the third TAPS generation (twin annular premixing swirler) premixes fuel and air lean before the flame. This lowers the peak temperatures and so the nitrogen oxide emissions. 28 fuel nozzles sit in the dome; their tips are additively manufactured, built up from metal powder. The inner and outer liners are made of ceramic matrix composite (CMC). It withstands higher temperatures than metal and so needs less cooling air, which is then available for combustion.',
  facts: [['Type', 'Annular combustor, TAPS III'], ['Fuel nozzles', '28, tips additively manufactured'], ['Liners', 'inner and outer made of CMC'], ['Principle', 'lean premixing'], ['Benefit', 'less nitrogen oxides']],
  parts: ['Diffuser', 'Outer and inner case', 'Dome with 28 swirlers', 'CMC liners', 'Fuel nozzles']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = fCombO;
  c.add(revolve(casePts(oc, 2.90, 3.38, 0.016, [[2.911, 0.012, 0.022], [3.368, 0.036, 0.02]], 18), {}), mC);
  /* Diffusor: Aussenwand mit Steg zum Gehäuse, Innenwand mit Innengehäuse */
  c.add(revolve([[2.90, 0.345], [3.0, 0.378], [3.0, 0.39], [2.922, 0.3645], [2.922, oc(2.922)], [2.90, oc(2.90)]], {}), mC);
  c.add(revolve([[2.90, 0.32], [3.0, 0.316], [3.008, 0.305], [3.062, 0.247], [3.262, 0.247], [3.345, 0.36], [3.38, 0.394], [3.38, 0.376], [3.356, 0.352], [3.27, 0.234], [3.056, 0.234], [2.997, 0.298], [2.90, 0.308]], {}), mC);
  /* Flammrohre, Dom und Hauben */
  const lo = sp([[3.072, 0.515], [3.20, 0.52], [3.30, 0.495], [3.376, 0.444]], 14), li = sp([[3.072, 0.31], [3.20, 0.305], [3.30, 0.345], [3.376, 0.388]], 14);
  c.add(revolve(lo.concat(lo.map(p => [p[0], p[1] + 0.006]).reverse()), {}), mL);
  c.add(revolve(li.concat(li.map(p => [p[0], p[1] - 0.006]).reverse()), {}), mL);
  c.add(revolve([[3.066, 0.31], [3.078, 0.31], [3.078, 0.515], [3.066, 0.515]], {}), mL);
  const co = sp([[3.072, 0.521], [3.04, 0.51], [3.012, 0.474]], 6), ci = sp([[3.072, 0.304], [3.04, 0.315], [3.012, 0.351]], 6);
  c.add(revolve(co.concat(co.map(p => [p[0] - 0.005, p[1] + 0.005]).reverse()), {}), mL);
  c.add(revolve(ci.concat(ci.map(p => [p[0] - 0.005, p[1] - 0.005]).reverse()), {}), mL);
  /* 28 Drallkörper und Kraftstoffdüsen */
  const sw = merge([revolve([[3.034, 0.036], [3.106, 0.036], [3.106, 0.046], [3.034, 0.046]], { seg: 18 }), revolve([[3.026, 0.012], [3.09, 0.012], [3.09, 0.02], [3.026, 0.02]], { seg: 12 })]);
  sw.translate(0, COMB.dome, 0);
  ring(c.stat, sw, c.ms(0xb9bfc4, { metal: 0.85, rough: 0.35 }), COMB.nz);
  const rN = oc(COMB.sN) + 0.016;
  const nz = merge([cylAt(0.012, rN + 0.02 - COMB.dome, COMB.sN, (rN + 0.02 + COMB.dome) / 2, 0, { ax: 'r', seg: 8 }), cylAt(0.034, 0.026, COMB.sN, rN + 0.016, 0, { ax: 'r', seg: 10 }), cylAt(0.0135, 0.052, COMB.sN + 0.022, COMB.dome, 0, { seg: 8 })]);
  ring(c.stat, nz, mN, COMB.nz);
  /* Flamme */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp([[3.112, 0.335], [3.21, 0.333], [3.364, 0.398], [3.364, 0.432], [3.21, 0.498], [3.112, 0.494]], 18), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
const HPT = { V: [3.405, 3.515], B: [3.455, 3.575], rc: s => fTipT(s) + 0.016 + 0.018 };     // rc: Aussenradius des Gehäuses
c = comp({
  id: 'hpt', name: 'High-pressure turbine', cat: 'Core engine', ata: '72-50', color: 0xe8563f, spool: 2, ex: [2.25, 0, 0], anchor: [3.52, 0.42, 0], lift: 104,
  text: 'Two stages take the power for the high-pressure compressor and the accessories out of the hot gas. The nozzle guide vanes of both stages and the shrouds over the first rotor are made of ceramic matrix composite (CMC). It weighs only about a third of a nickel alloy and stands more heat, so it needs less cooling air. The rotor blades are air-cooled from the inside. Additively manufactured separators keep sand and dust out of this cooling air, and the control adapts the amount of cooling air to the flight phase.',
  facts: [['Stages', '2'], ['Shaft', 'N2'], ['Nozzle guide vanes stage 1 and 2', 'CMC'], ['Shroud stage 1', 'CMC'], ['Particle separators', 'additively manufactured'], ['Cooling air', 'metered by the control']],
  parts: ['Vane 1', 'Blade row 1', 'Vane 2', 'Blade row 2', 'Discs', 'CMC-Mantelringe']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  const ngv = (s, n, ph) => ring(c.stat, bladeGeo({ s, nu: 6, nv: 3, chord: 0.06, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.0015, gap: -0.006 }), mV, n, ph);
  const rot = (s, n) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 3, chord: 0.05, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0025, embed: 0.012 }), mB, n);
  ngv(HPT.V[0], 40, 0); rot(HPT.B[0], 64); ngv(HPT.V[1], 48, 0.5); rot(HPT.B[1], 68);
  c.add(revolve(discRotorPts([[3.418, 0.388], [3.612, 0.388]], [{ s: HPT.B[0], bore: 0.125, web: 0.024, wb: 0.085, hb: 0.07 }, { s: HPT.B[1], bore: 0.13, web: 0.022, wb: 0.075, hb: 0.07 }], 0.018, 0.02), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  const shroud = (s, w) => [[s - w, fTipT(s - w) + 0.0008], [s + w, fTipT(s + w) + 0.0008], [s + w, fTipT(s + w) + 0.016], [s - w, fTipT(s - w) + 0.016]];
  c.add(revolve(shroud(HPT.B[0], 0.031), {}), c.ms(0xebe4d2, { metal: 0.05, rough: 0.75 }));
  c.add(revolve(shroud(HPT.B[1], 0.03), {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.016, 3.38, 3.64, 0.018, [[3.392, 0.04, 0.02], [3.628, 0.036, 0.02]], 10), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== TURBINENZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'tcf', name: 'Turbine intermediate case', cat: 'Core engine', ata: '72-55', color: 0xa9917c, ex: [2.9, 0, 0], anchor: [3.83, 0.59, 0], lift: 72,
  text: 'The transition duct (turbine center frame) leads the gas steeply outwards from the small diameter of the high-pressure turbine to the low-pressure turbine. Faired struts carry the bearing support inside and lead oil and air lines through the hot gas. The frame is developed and built by MTU Aero Engines, which holds four per cent of the GE9X programme with it.',
  facts: [['Abbreviation', 'Turbine center frame (TCF)'], ['Manufacturer', 'MTU Aero Engines'], ['MTU programme share', '4 %'], ['Carries in the model', 'rear bearing of the high-pressure shaft']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 3.64, 4.02, 0.02, [[3.652, 0.04, 0.02], [4.009, 0.036, 0.02]], 16), {}), m);
c.add(revolve(shellPts(fHubT, 3.64, 4.02, -0.016, 16), {}), m);
ring(c.stat, bladeGeo({ s: 3.83, nu: 6, nv: 5, chord: 0.28, stag: -0.06, camber: 0.02, thick: 0.2, rh: fHubT, rt: fTipT, embed: 0.006, gap: -0.008 }), m, 12, 0.5);

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = (function () {
  const p = [], base = [], V = [], B = []; let s = X.lpt0;
  for (let i = 0; i < 6; i++) { const pi = 0.1176 * Math.pow(1.05, i); p.push(pi); base.push(s); V.push(s + 0.27 * pi); B.push(s + 0.74 * pi); s += pi; }
  /* Schaufelzahlen angenähert; fest steht nur: Stufe 5 und 6 haben zusammen 228 Laufschaufeln */
  return { p, base, V, B, end: s, nV: [80, 84, 88, 92, 96, 100], nB: [92, 98, 104, 108, 112, 116], rc: s => fTipT(s) + 0.008 + 0.015 };
})();
c = comp({
  id: 'lpt', name: 'Low-pressure turbine', cat: 'Low-pressure turbine', ata: '72-56', color: 0xdc9c3a, spool: 1, ex: [3.65, 0, 0], anchor: [4.4, 0.82, 0], lift: 44,
  text: 'Six stages drive fan and booster through the low-pressure shaft. Because the huge fan turns slowly, the turbine needs many stages and a large diameter. The blades of stages 5 and 6 are made of titanium aluminide (TiAl), only half as heavy as the usual nickel alloys. They are additively manufactured, built up layer by layer from metal powder, 228 of them in all. The turbine is assembled by Avio Aero in Pomigliano near Naples; IHI from Japan supplies further parts.',
  facts: [['Stages', '6'], ['Shaft', 'N1, 100 % = 2,355 rpm'], ['Blades stage 5 and 6', 'Titanium aluminide, additively manufactured'], ['Number in stages 5 and 6', '228 in all'], ['Case', 'one piece, by Avio Aero, Brindisi'], ['Assembly', 'Avio Aero, Pomigliano'], ['Parts', 'also by IHI']],
  parts: ['6 stator rows', '6 rotor stages', 'Discs and shaft cone', 'Case']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 6; i++) {
    const pi = LPT.p[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.46 * pi, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.0015, gap: -0.006 }), mV, LPT.nV[i], 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 3, chord: 0.40 * pi, stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.01, embed: 0.019 }), mB, LPT.nB[i]);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0025, LPT.B[i] - 0.19 * pi, LPT.B[i] + 0.19 * pi, -0.012, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.018, rim = sample(rimF, 4.07, 4.812, 26);
  const discs = LPT.B.map((s, i) => ({ s, bore: rimF(s) - lerp(0.17, 0.22, i / 5), web: 0.01, wb: 0.03, hb: 0.036 }));
  c.add(revolve(discRotorPts(rim, discs, 0.01, 0.016), { seg: 72 }), mD);
  /* Wellenkonus von der vierten Scheibe zur Niederdruckwelle */
  const d4 = discs[3];
  c.add(revolve([[d4.s - 0.012, d4.bore + 0.006], [d4.s + 0.014, d4.bore + 0.006], [4.905, 0.118], [4.95, 0.118], [4.95, 0.077], [4.885, 0.077]], { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.008, X.lpt0, X.lpt1, 0.015, [[4.031, 0.036, 0.02], [4.809, 0.04, 0.02]], 22), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== HINTERES TURBINENGEHÄUSE ====================== */
c = comp({
  id: 'trf', name: 'Turbine rear frame', cat: 'Low-pressure turbine', ata: '72-56', color: 0x8f867a, ex: [4.5, 0, 0], anchor: [4.955, 0.86, 0], lift: 78,
  text: 'The struts of the turbine rear frame straighten the exhaust flow and carry the rear bearing of the low-pressure shaft. In the model the aft engine mount attaches here at the top. The aft flange is the end of the official engine length of 5.69 m. The frame is built by Safran Aircraft Engines.',
  facts: [['Abbreviation', 'Turbine rear frame (TRF)'], ['Manufacturer', 'Safran Aircraft Engines'], ['Reference point', 'aft flange, end of the engine length'], ['Carries in the model', 'rear bearing of the low-pressure shaft']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, X.lpt1, X.trf1, 0.022, [[4.831, 0.036, 0.02], [5.079, 0.02, 0.02]], 8), {}), m);
c.add(revolve(shellPts(fHubT, X.lpt1, X.trf1, -0.02, 8), {}), m);
ring(c.stat, bladeGeo({ s: 4.955, nu: 6, nv: 5, chord: 0.2, stag: 0.14, camber: 0.03, thick: 0.11, rh: fHubT, rt: fTipT, embed: 0.006, gap: -0.008 }), m, 14, 0.5);

/* ====================== ABGAS ====================== */
c = comp({
  id: 'nozzle', name: 'Core nozzle and exhaust cone', cat: 'Low-pressure turbine', ata: '78-11', color: 0x7e7872, ex: [5.3, 0, 0], anchor: [6.0, 0.52, 0], lift: 40,
  text: 'The core nozzle accelerates the hot exhaust one last time; the long centre body shapes the annular cross-section. The exhaust system is made of titanium, is 2.2 m long and comes from Safran Nacelles. Its walls are acoustically treated. A vent tube ends in the tip of the centre body. The core jet gives only a small part of the total thrust; the cold bypass flow makes the rest.',
  facts: [['Abbreviation', 'Exhaust nozzle, centre body'], ['Manufacturer', 'Safran Nacelles'], ['Material', 'Titanium'], ['Length', '2.2 m'], ['Diameter', '1.4 m'], ['Design', 'acoustically treated']],
  parts: ['Core nozzle', 'Exhaust cone', 'Vent tube']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(sample(fNozI, X.trf1, X.noz, 14).concat(sample(fByI, X.trf1, X.noz, 14).reverse()), {}), m);
(function () {
  const o = sample(fPlug, X.trf1, X.plug, 30), i = o.map(p => [p[0] - 0.003, Math.max(0.03, p[1] - 0.012)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), c.ms(0xb4b6b8, { metal: 0.92, rough: 0.3, cut: 0x8d8f92 }));
  c.add(revolve([[7.14, 0.03], [7.36, 0.03], [7.36, 0.043], [7.14, 0.043]], { seg: 24 }), c.ms(0x9aa0a5, { metal: 0.8, rough: 0.4 }));
})();
