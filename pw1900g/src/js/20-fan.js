/* ====================== FAN-MODUL ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}: 1 = N1, 2 = N2, 3 = Fan
const VSV = [];                                    // verstellbare Leitschaufelreihen
/* Fan-Getriebe: Zähnezahlen so gewählt, dass 98 : 32 = 3,0625 (Übersetzung laut EASA) und sich fünf Sternräder gleichmässig einbauen lassen.
   Winkel wie rotation.x; das erste Sternrad liegt bei 45° und damit mitten im Längsschnitt */
const GEAR = { zs: 32, zp: 33, zr: 98, n: 5, a0: PI / 4, m: 0.004245, s: 0.4725, w: 0.115, stars: [] };
GEAR.i = GEAR.zr / GEAR.zs; GEAR.cd = (GEAR.zs + GEAR.zp) * GEAR.m / 2;
const C_TI = lin(0xc9d1d8), C_BLADE = lin(0x2b3138);

c = comp({
  id: 'spinner', name: 'Spinner', ata: '72-30', color: 0x30363d, spool: 3, anchor: [-0.24, 0.146, 0], lift: 34,
  text: 'The spinner guides the air smoothly onto the blade roots and covers the fan hub. It turns with the fan, about three times slower than the low-pressure shaft. The white marking shows the ground crew from far away whether the fan is turning.',
  facts: [['Turns with', 'Fan (behind the gearbox)'], ['Marking', 'Rotation warning for the ground crew'], ['Leading edge', 'Reference point of the overall length of 3.184 m']]
});
(function () {
  const S0 = HUBF[0][0], cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 256;
  const x = cvs.getContext('2d'); x.fillStyle = '#262b31'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#eef1f3';
  for (let y = 0; y < 256; y++) {
    const r = fHubF(S0 * (1 - y / 255));
    if (r < 0.07 || r > 0.205) continue;
    const w = 512 * 0.03 / (TAU * r), x0 = ((r / 0.245) * 0.5 * 512) % 512; x.fillRect(x0, y, w, 1); if (x0 + w > 512) x.fillRect(x0 - 512, y, w, 1);
  }
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = 4;
  const out = sample(fHubF, S0, 0, 26), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.008)]);
  inn.push([S0 + 0.014, 0]);
  m = c.mr(0xffffff, { map: tex, metal: 0.35, rough: 0.38, cut: 0x59626c });
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50, uvFn: (s, r, u) => [u, 1 - (s - S0) / -S0] }), m);
})();

c = comp({
  id: 'fan', name: 'Fan', ata: '72-30', color: 0x2b3138, spool: 3, anchor: [0.14, 0.74, 0], lift: 46,
  text: 'The fan produces most of the thrust: for every kilogram of air that flows through the core, about twelve kilograms go through the bypass duct. Because the gearbox decouples it from the turbine, it turns slowly, which makes it quiet and economical. The wide-chord blades are made of a high-strength aluminium alloy with a titanium leading edge against bird strike and erosion. They sit in the fan hub on the fan shaft.',
  facts: [['Diameter', '1.85 m (73 in)'], ['Bypass ratio', '12 : 1'], ['Blades', 'Aluminium alloy, titanium leading edge'], ['Number in the model', '18, as on the fan of the same size of the PW1500G'], ['Maximum speed', '3,461 rpm'], ['Drive', 'Ring gear of the gearbox, 3.0625 times slower than N1'], ['Direction', 'opposite to the low-pressure shaft']],
  parts: ['Fan blades', 'Fan hub']
});
m = c.mr(0xffffff, { vc: true, metal: 0.55, rough: 0.34, cut: 0x4a535c });
g = bladeGeo({
  s: 0.14, nu: 10, nv: 16, embed: 0.014,
  chord: v => lerp(0.27, 0.385, Math.pow(v, 0.8)),
  stag: v => -(0.20 + 0.92 * Math.pow(v, 0.85)),
  camber: v => -lerp(0.10, 0.012, Math.pow(v, 0.7)),
  thick: v => lerp(0.085, 0.022, Math.pow(v, 0.6)),
  rh: fHubF, rt: () => 0.9265,
  sweep: v => -0.045 * Math.sin(PI * Math.pow(v, 1.25)) + 0.03 * v * v * v,
  lean: v => 0.028 * Math.sin(PI * v),
  colorFn: (x, v) => { const e = x < 0.09 + 0.05 * v ? C_TI : C_BLADE; return [e.r, e.g, e.b]; }
});
ring(c.rot, g, m, 18);
c.add(revolve(shellPts(fHubF, 0.0, 0.30, -0.012, 12), { seg: 72 }), c.mr(0x8a96a2, { metal: 0.6, rough: 0.4 }));
c.add(revolve([[0.03, 0.238], [0.27, 0.309], [0.27, 0.272], [0.195, 0.228], [0.18, 0.150], [0.215, 0.128], [0.215, 0.118], [0.09, 0.118], [0.09, 0.128], [0.135, 0.150], [0.12, 0.212], [0.03, 0.200]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.85, rough: 0.35 }));

c = comp({
  id: 'fancase', name: 'Fan case', ata: '72-70', color: 0x4f5963, anchor: [0.30, 0.966, 0], lift: 26,
  text: 'The fan case surrounds the fan and safely holds a released blade (containment). An abradable liner sits over the blade tips; acoustic panels in front of and behind it absorb fan noise. The front flange carries the air intake and is the reference point of the engine length. In the model the control computers and the oil tank sit on the outside.',
  facts: [['Nominal diameter', '2.006 m'], ['Task', 'Blade containment, noise reduction'], ['Length flange to flange', '3.045 m, from the front flange to the turbine exhaust case']],
  parts: ['Containment ring', 'Abradable liner', 'Acoustic panels']
});
c.add(revolve(casePts(fByO, -0.28, 0.58, 0.030, [[-0.274, 0.044, 0.012], [0.574, 0.032, 0.012], [0.13, 0.02, 0.34], [-0.20, 0.014, 0.008], [0.37, 0.014, 0.008], [0.47, 0.014, 0.008]], 16), {}), c.ms(c.color, { metal: 0.35, rough: 0.5 }));
c.add(revolve([[-0.01, 0.9279], [0.27, 0.9279], [0.27, 0.934], [-0.01, 0.934]], {}), c.ms(0xa8c9b2, { metal: 0.05, rough: 0.8 }));
c.add(revolve(shellPts(s => fByO(s) - 0.0012, 0.30, 0.572, 0.005, 6), {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));
c.add(revolve(shellPts(s => fByO(s) - 0.0012, -0.272, -0.03, 0.005, 6), {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));

c = comp({
  id: 'fegv', name: 'Fan exit guide vanes (FEGV)', ata: '72-70', color: 0x9aa7b3, anchor: [0.745, 0.80, 0], lift: 30,
  text: 'The vanes behind the fan (fan exit guide vanes) take the swirl out of the bypass flow and straighten it. At the same time they are structure: they connect the fan case with the fan intermediate case and carry the loads of the fan module into the core.',
  facts: [['Abbreviation', 'FEGV'], ['Task', 'Straighten the flow, carry loads'], ['Number in the model', '44, approximated'], ['Station', '14 (bypass flow behind the vanes)']]
});
m = c.ms(c.color, { metal: 0.6, rough: 0.4 });
g = bladeGeo({ s: 0.66, nu: 6, nv: 6, chord: [0.15, 0.19], stag: [0.26, 0.2], camber: 0.055, thick: 0.065, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.10 * v });
ring(c.stat, g, m, 44, 0.5);
c.add(revolve(casePts(fByO, 0.58, 0.90, 0.03, [[0.586, 0.032, 0.012], [0.894, 0.03, 0.012]], 8), {}), m);

/* ====================== FAN-ZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'fic', name: 'Fan intermediate case', ata: '72-30', color: 0x9ca7b0, anchor: [0.52, 0.514, 0], lift: 70,
  text: 'The fan intermediate case is the backbone of the fan module. Its flow splitter separates core and bypass flow. Struts in the core duct connect the outer ring with the hub, which carries the two tapered roller bearings of the fan shaft and the fan gearbox. At its rear end sit the variable inlet guide vanes of the low-pressure compressor.',
  facts: [['Abbreviation', 'FIC'], ['Struts in the core duct', '8 (PW1000G family)'], ['Carries', 'Bearings no. 1 and 1.5, fan gearbox'], ['Outside', 'Roots of the outlet guide vanes'], ['Outlet grilles', 'for the bleed air of the low-pressure compressor']],
  parts: ['Flow splitter', 'Struts', 'Hub', 'Outlet grilles']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
c.add(revolve(sample(fByI, 0.331, 0.362, 5).concat([[0.362, fByI(0.362) - 0.008], [0.362, fTipF(0.362) + 0.010]], sample(fTipF, 0.331, 0.362, 4).reverse()), { crease: 50 }), m);   // Nase des Strömungsteilers
c.add(revolve(shellPts(fByI, 0.36, 0.90, -0.008, 26), {}), m);                                   // Aussenhaut bis zur Kernverkleidung
c.add(revolve(casePts(fTipF, 0.36, 0.515, 0.010, [[0.509, 0.012, 0.012]], 8), {}), m);           // Kernkanal aussen
c.add(revolve(shellPts(fHubF, 0.305, 0.515, -0.012, 10), {}), m);                                // Kernkanal innen (Nabe)
c.add(revolve([[0.503, 0.296], [0.515, 0.296], [0.515, 0.342], [0.503, 0.342]], {}), m);         // hinterer Nabenflansch: Getriebeaufhängung und Lagerträger Nr. 2
ring(c.stat, bladeGeo({ s: 0.405, nu: 6, nv: 4, chord: 0.10, stag: 0, camber: 0, thick: 0.15, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, 8, 0.5);
ring(c.stat, bladeGeo({ s: 0.43, nu: 4, nv: 2, chord: 0.10, stag: 0, camber: 0, thick: 0.10, rh: s => fTipF(s) + 0.008, rt: s => fByI(s) - 0.006, embed: 0, gap: 0 }), m, 8, 0.5);
(function () {
  const lou = []; for (let i = 0; i < 8; i++) lou.push(boxAt(0.07, 0.006, 0.11, 0.82, fByI(0.82) + 0.001, (i + 0.5) * 1.5, { rz: Math.atan2(fByI(0.86) - fByI(0.78), 0.08) }));
  c.add(merge(lou), c.ms(0x30383f, { metal: 0.4, rough: 0.6 }));
})();

/* ====================== FAN-GETRIEBE ====================== */
c = comp({
  id: 'fdgs', name: 'Fan gearbox (FDGS)', ata: '72-10', color: 0xd8b25a, spoolTxt: 'Sun gear N1, ring gear fan', anchor: [0.4725, 0.241, 0], lift: 96,
  text: 'The gearbox is what makes a geared turbofan. It lets each part run at its best speed: the fan turns slowly, while the low-pressure compressor and turbine turn fast and therefore need only a few stages. It is an epicyclic gearbox in star arrangement. The sun gear hangs on the low-pressure shaft through a flexible coupling, five star gears run on journal bearings in a fixed carrier, and the ring gear drives the fan shaft. Because the carrier stands still, the fan turns opposite to the low-pressure shaft. The herringbone teeth cancel the axial forces of the helical teeth, and the flexible mounting keeps deflections of the engine away from the gear meshes.',
  facts: [['Abbreviation', 'Fan drive gear system (FDGS)'], ['Type', 'Epicyclic gearbox in star arrangement, fixed carrier'], ['Ratio', '3.0625 : 1'], ['Gears', 'Sun gear, 5 star gears, ring gear'], ['Teeth', 'Herringbone (double helical)'], ['Star gear bearings', 'Journal bearings (PW1000G family)'], ['Tooth counts in the model', '32 / 33 / 98, approximated'], ['Emergency lubrication', 'Auxiliary oil pump on the fan drive in case the fan windmills (PW1000G family)']],
  parts: ['Sun gear', 'Star gears', 'Ring gear', 'Carrier with journal pins', 'Torque frame', 'Flexible mounting', 'Input coupling']
});
(function () {
  const G = GEAR, mSun = c.mr(0x5b9be0, { metal: 0.9, rough: 0.3 }), mStar = c.mr(c.color, { metal: 0.9, rough: 0.3 }), mRing = c.ms(0x9aa6b1, { metal: 0.9, rough: 0.32, cut: 0x9aa6b1 });
  const mCar = c.ms(0x6f7b87, { metal: 0.75, rough: 0.42 }), mPin = c.mr(0xe9edf0, { metal: 0.95, rough: 0.22 }), mFlex = c.ms(0x8b959d, { metal: 0.75, rough: 0.42 });
  /* Sonnenrad und Eingangskupplung auf N1 */
  const g1 = c.spin(1), sun = gearGeo(G.zs, G.m, G.w, { hand: 1, bore: 0.045 }); sun.translate(G.s, 0, 0);
  c.add(sun, mSun, g1);
  c.add(revolve([[0.41, 0.045], [0.545, 0.045], [0.553, 0.084], [0.565, 0.084], [0.573, 0.056], [0.581, 0.056], [0.589, 0.084], [0.601, 0.084], [0.607, 0.064], [0.618, 0.064],
    [0.618, 0.058], [0.602, 0.058], [0.597, 0.078], [0.593, 0.078], [0.585, 0.050], [0.569, 0.050], [0.561, 0.078], [0.557, 0.078], [0.549, 0.039], [0.41, 0.039]], { seg: 48 }), c.mr(0x4c8fd9, { metal: 0.85, rough: 0.3 }), g1);
  /* fünf Sternräder: drehen um feste Zapfen */
  const sg = gearGeo(G.zp, G.m, G.w - 0.006, { hand: -1, bore: 0.0345 }), hrs = [];
  for (let k = 0; k < G.n; k++) {
    const a = G.a0 + k * TAU / G.n, grp = new T.Group();
    grp.position.set(G.s, G.cd * Math.cos(a), G.cd * Math.sin(a));
    grp.userData.ph = a * (1 + G.zs / G.zp) + PI - PI / G.zp;
    grp.add(new T.Mesh(sg, mStar)); c.stat.add(grp); G.stars.push(grp); hrs.push(-a / H2R);
  }
  /* Hohlrad: dreht mit der Fan-Welle, wird vom Längsschnitt geöffnet */
  const g3 = c.spin(3), rg = gearGeo(G.zr, G.m, G.w, { inner: true, hand: -1, rim: 0.240 });
  rg.rotateX(G.a0 * (G.zs + G.zr) / G.zr + PI * (G.zp - 2) / G.zr); rg.translate(G.s, 0, 0);
  c.add(rg, mRing, g3);
  /* Träger: Lagerzapfen, vordere und hintere Platte, Stege zwischen den Rädern */
  ringAt(c.stat, cylAt(0.034, 0.152, 0.472, G.cd, 0, { seg: 24 }), mPin, hrs);
  c.add(revolve([[0.400, 0.105], [0.408, 0.105], [0.408, 0.184], [0.400, 0.184]], { seg: 72 }), mCar);
  c.add(revolve([[0.536, 0.092], [0.546, 0.092], [0.546, 0.186], [0.560, 0.186], [0.560, 0.215], [0.536, 0.215]], { seg: 72 }), mCar);
  ringAt(c.stat, cylAt(0.014, 0.128, 0.472, 0.166, 0, { seg: 12 }), mCar, hrs.map(h => h - 1.2));
  c.add(torusAt(0.166, 0.007, 0.568, { seg: 64, rs: 6 }), c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 }));
  /* Drehmomentrahmen mit biegeweicher Aufhängung am Fan-Zwischengehäuse */
  c.add(revolve([[0.550, 0.213], [0.556, 0.213], [0.556, 0.253], [0.541, 0.270], [0.556, 0.287], [0.530, 0.307], [0.523, 0.307], [0.523, 0.312], [0.515, 0.312], [0.515, 0.297], [0.527, 0.301], [0.547, 0.286], [0.533, 0.270], [0.550, 0.251]], { seg: 72 }), mFlex);
})();

/* ====================== NIEDERDRUCKVERDICHTER ====================== */
const LPCS = { igv: 0.495, R: [0.535, 0.612, 0.688], S: [0.573, 0.650, 0.728] };
c = comp({
  id: 'lpc', name: 'Low-pressure compressor', ata: '72-30', color: 0x5aa6d8, spool: 1, anchor: [0.612, 0.42, 0], lift: 58,
  text: 'Three stages pre-compress the core flow. Unlike in an engine without a gearbox, the low-pressure compressor does not turn with the fan but with the fast low-pressure shaft, up to 10,600 rpm. That is why three stages are enough. The inlet guide vanes are variable and adapt the inflow to the speed.',
  facts: [['Stages', '3'], ['Shaft', 'N1, up to 10,600 rpm'], ['Direction', 'opposite to the fan'], ['Inlet guide vanes', 'variable (PW1000G family)'], ['Type', 'axial, drum rotor']],
  parts: ['Inlet guide vanes', '3 rotor stages', '3 stator rows', 'Drum with hub', 'Case']
});
(function () {
  const mR = c.mr(c.color, { metal: 0.8, rough: 0.32 }), mS = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 }), mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 });
  /* die Niederdruckwelle dreht entgegen dem Fan: Schaufeln gespiegelt */
  LPCS.R.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.031, stag: [0.55, 0.80], camber: [0.075, 0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.002 }), mR, 56 + i * 6));
  LPCS.S.forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: 0.027, stag: [-0.42, -0.48], camber: -0.085, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), mS, 78 + i * 6, 0.5));
  const s0 = LPCS.igv, im = ring(c.stat, bladeGeo({ s: 0, nu: 5, nv: 3, chord: 0.028, stag: [-0.10, -0.14], camber: -0.045, thick: 0.075, rh: x => fHubF(x + s0), rt: x => fTipF(x + s0), embed: -0.0015, gap: -0.004 }), mV, 60, 0);
  VSV.push({ im, s: s0, n: 60, ph: 0 });
  /* Trommel, Nabenscheibe und Wellenstummel */
  const mD = c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 });
  c.add(revolve(shellPts(fHubF, 0.518, 0.742, -0.009, 12), { seg: 72 }), mD);
  c.add(revolve([[0.700, 0.349], [0.714, 0.349], [0.720, 0.105], [0.762, 0.078], [0.762, 0.062], [0.615, 0.062], [0.615, 0.078], [0.697, 0.078], [0.704, 0.105]], { seg: 72 }), mD);
  c.add(revolve(casePts(fTipF, 0.518, 0.745, 0.010, [[0.524, 0.012, 0.01], [0.739, 0.014, 0.012]], 10), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));
  /* Stellring und Hebel des Eintrittsleitrads */
  const mL = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rc = fTipF(s0) + 0.010;
  c.add(torusAt(rc + 0.024, 0.005, s0 - 0.028, { seg: 72, rs: 6 }), mL);
  ring(c.stat, merge([boxAt(0.034, 0.004, 0.008, s0 - 0.014, rc + 0.024, 0), cylAt(0.004, 0.028, s0, rc + 0.011, 0, { ax: 'r', seg: 6 })]), mL, 60, 0);
})();

/* ====================== VERDICHTER-ZWISCHENGEHÄUSE ====================== */
const BLD = { ring: null, d: 0.034 };
c = comp({
  id: 'cic', name: 'Compressor intermediate case', ata: '72-30', color: 0x9aa3ab, anchor: [0.90, 0.33, 0], lift: 100,
  text: 'The compressor intermediate case connects the low- and high-pressure compressors. Its gooseneck duct leads the core flow from the large diameter of the low-pressure compressor inwards to the high-pressure compressor. At its inlet sits the annular bleed valve (2.5 bleed): at low power it slides open and lets part of the pre-compressed air escape into the bypass duct so that the low-pressure compressor does not surge. The tower shaft to the accessory gearbox runs through the strut at 6 o\'clock. The case carries bearing no. 3 of the high-pressure shaft and the front engine mount.',
  facts: [['Abbreviation', 'CIC'], ['Struts', '9 (PW1000G family)'], ['Bleed valve', 'Annular «2.5 bleed» valve with actuator'], ['Carries', 'Bearing no. 3, front mount, thrust links'], ['Station', '2.5 (high-pressure compressor inlet)']],
  parts: ['Gooseneck duct', 'Struts', 'Bleed valve (2.5 bleed)', 'Firewall', 'Outer ring']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
c.add(revolve(shellPts(fHubF, 0.745, 1.085, -0.012, 24), {}), m);                                // Kanal innen
c.add(revolve(casePts(fTipF, 0.745, 0.765, 0.011, [[0.751, 0.014, 0.012]], 2), {}), m);          // Kanal aussen vor dem Abblasespalt
c.add(revolve(casePts(fTipF, 0.795, 1.085, 0.011, [[1.079, 0.02, 0.012]], 20), {}), m);          // Kanal aussen hinter dem Spalt
ring(c.stat, bladeGeo({ s: 0.97, nu: 6, nv: 5, chord: 0.17, stag: 0, camber: 0, thick: 0.12, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, 9, 0.5);
ringAt(c.stat, bladeGeo({ s: 0.985, nu: 8, nv: 5, chord: 0.16, stag: 0, camber: 0, thick: 0.34, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, [6]);   // dicke Strebe für die Königswelle
c.add(revolve([[0.938, fTipF(0.938) + 0.010], [0.946, fTipF(0.946) + 0.010], [0.946, fByI(0.946) - 0.026], [0.938, fByI(0.938) - 0.026]], {}), c.ms(0x848f99, { metal: 0.6, rough: 0.5 }));   // Brandschott
c.add(revolve(shellPts(s => fByI(s) - 0.014, 0.905, 1.03, -0.012, 4), {}), m);                   // Aussenring unter der Kernverkleidung
(function () {
  const r0 = fTipF(0.765) + 0.0125, md = c.ms(0xd7a23c, { metal: 0.6, rough: 0.4 });
  BLD.ring = c.add(revolve([[0.757, r0], [0.803, r0 - 0.004], [0.803, r0 + 0.005], [0.757, r0 + 0.009]], {}), md);
  c.add(merge([cylAt(0.013, 0.085, 0.885, 0.432, 2.5), cylAt(0.005, 0.07, 0.832, 0.42, 2.5, { seg: 8 }), cylAt(0.013, 0.085, 0.885, 0.432, 8.5), cylAt(0.005, 0.07, 0.832, 0.42, 8.5, { seg: 8 })]), c.ms(0xc9d0d6, { metal: 0.85, rough: 0.3 }));
})();
/* Stellung der 2.5-Abblasung: k = 0 (zu) .. 1 (offen) */
function setBleed(k) { BLD.ring.position.x = BLD.d * k; }
