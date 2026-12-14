/* ====================== FAN-MODUL ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const VSV = [];                                    // verstellbare Leitschaufelreihen
const C_STEEL = lin(0xb4bcc4), C_CARBON = lin(0x171b20), C_GLASS = lin(0x262c33);

c = comp({
  id: 'spinner', name: 'Spinner', cat: 'Fan-Modul', ata: '72-21', color: 0x2f363e, spool: 1, ex: [-5, 0, 0], anchor: [-0.33, 0.27, 0], lift: 34,
  text: 'The spinner guides the air smoothly onto the blade roots. Next to the 3.40 m fan it looks small. The white spiral shows the ground crew from far away whether the fan is turning.',
  facts: [['Shaft', 'N1'], ['Marking', 'Spiral as rotation warning'], ['Reference point', 'Its tip is the start of the 5.69 m engine length']]
});
(function () {
  const CW = 1024, CH = 512, cvs = document.createElement('canvas'); cvs.width = CW; cvs.height = CH;
  const x = cvs.getContext('2d'); x.fillStyle = '#2b3138'; x.fillRect(0, 0, CW, CH); x.fillStyle = '#eef1f3';
  const L = -X.spin, r0 = 0.02, r1 = 0.25, TURNS = 1.05;
  for (let y = 0; y < CH; y++) {
    const r = fHubF(X.spin + L * (y / (CH - 1)));
    /* Spirale mit einer guten Umdrehung: der Strich ist aussen breit und läuft zur Spitze hin schmal aus, die halbe Strichbreite hw gilt radial */
    const hw = lerp(0.004, 0.04, Math.pow(clamp((r - r0) / (r1 - r0), 0, 1), 0.9));
    const ta = Math.max(0, (r - hw - r0) / (r1 - r0)), tb = Math.min(1, (r + hw - r0) / (r1 - r0));
    if (tb <= ta) continue;
    const xa = TURNS * ta * CW, w = TURNS * (tb - ta) * CW, x0 = xa % CW;
    x.fillRect(x0, y, w, 1); if (x0 + w > CW) x.fillRect(x0 - CW, y, w, 1);
  }
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = 4;
  const out = sample(fHubF, X.spin, 0, 30), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.013)]);
  inn.push([X.spin + 0.022, 0]);
  m = c.mr(0xffffff, { map: tex, metal: 0.3, rough: 0.4, cut: 0x59626c });
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50, uvFn: (s, r, u) => [u, 1 - (s - X.spin) / L] }), m);
})();

c = comp({
  id: 'fan', name: 'Fan', cat: 'Fan-Modul', ata: '72-21', color: 0x23292f, spool: 1, ex: [-4.7, 0, 0], anchor: [0.27, 1.34, 0], lift: 46,
  text: 'The largest fan of any production engine produces by far the largest part of the thrust. It needs only 16 blades, where the GE90 has 22 and the GEnx 18. The wide, strongly swept fourth-generation blades are made of carbon-fibre composite. Their leading edge is steel instead of titanium and can therefore be thinner; the glass-fibre trailing edge copes better with deformation in a bird strike. The platforms between the blade roots are composite too. At take-off the fan swallows about 1.7 tonnes of air every second.',
  facts: [['Blades', '16, carbon-fibre composite (4th generation)'], ['Leading edge', 'Steel'], ['Trailing edge', 'Glass-fibre composite'], ['Diameter', '3.40 m (134 in)'], ['Airflow at take-off', 'about 1,746 kg/s'], ['Fan-Scheibe', 'by Safran Aero Boosters'], ['Shaft', 'N1, 100 % = 2,355 rpm']],
  parts: ['Fan blades', 'Platforms', 'Fan-Scheibe']
});
m = c.mr(0xffffff, { vc: true, metal: 0.5, rough: 0.33, cut: 0x4a535c });
g = bladeGeo({
  s: X.fanS, nu: 12, nv: 20, embed: 0.022,
  chord: v => lerp(0.47, 0.76, Math.pow(v, 0.72)) - 0.07 * Math.pow(v, 7),
  stag: v => -(0.22 + 0.95 * Math.pow(v, 0.85)),
  camber: v => -lerp(0.105, 0.01, Math.pow(v, 0.7)),
  thick: v => lerp(0.078, 0.016, Math.pow(v, 0.6)),
  rh: fHubF, rt: () => X.RFAN,
  sweep: v => -0.095 * Math.sin(PI * Math.pow(v, 1.3)) + 0.085 * v * v * v,
  lean: v => 0.06 * Math.sin(PI * v),
  colorFn: (x, v) => { const e = x < 0.034 + 0.034 * v || (v > 0.965 && x < 0.3) ? C_STEEL : x > 0.9 ? C_GLASS : C_CARBON; return [e.r, e.g, e.b]; }
});
ring(c.rot, g, m, 16);
c.add(revolve(shellPts(fHubF, 0.0, 0.535, -0.018, 14), { seg: 72 }), c.mr(0x2d343b, { metal: 0.25, rough: 0.5 }));
c.add(revolve([[0.05, 0.402], [0.50, 0.546], [0.50, 0.47], [0.36, 0.40], [0.33, 0.27], [0.40, 0.225], [0.40, 0.165], [0.16, 0.165], [0.16, 0.225], [0.25, 0.27], [0.22, 0.36], [0.05, 0.342]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.85, rough: 0.35 }));

c = comp({
  id: 'fancase', name: 'Fan case', cat: 'Fan-Modul', ata: '72-23', color: 0x2c3239, ex: [-3.3, 0, 0], anchor: [0.75, 1.78, 0], lift: 26,
  text: 'The case is made entirely of carbon-fibre composite and safely holds a released fan blade (containment). Safran Aircraft Engines makes the front part from three-dimensionally woven fibres, as known from the LEAP fan. An abradable liner sits over the blade tips; honeycomb panels in front of and behind it absorb fan noise. Composite is much lighter here than a metal case.',
  facts: [['Material', 'Carbon-fibre composite'], ['Front case', '3D-woven, Safran Aircraft Engines'], ['Task', 'Blade containment, noise reduction'], ['Inner diameter', 'just over 3.4 m']],
  parts: ['Containment ring', 'Abradable liner', 'Acoustic panels']
});
c.add(revolve(casePts(fByO, X.fcA, X.fcB, 0.045, [[X.fcA + 0.01, 0.05, 0.02], [X.fcB - 0.01, 0.05, 0.02], [0.27, 0.034, 0.66], [-0.15, 0.022, 0.012], [0.68, 0.026, 0.012], [0.82, 0.026, 0.012], [0.96, 0.026, 0.012], [1.09, 0.026, 0.012]], 16), {}), c.ms(c.color, { metal: 0.25, rough: 0.5 }));
c.add(revolve([[0.03, X.RFAN + 0.003], [0.53, X.RFAN + 0.003], [0.53, 1.7115], [0.03, 1.7115]], {}), c.ms(0xa8c9b2, { metal: 0.05, rough: 0.8 }));
c.add(revolve([[0.58, 1.704], [1.18, fByO(1.18) - 0.004], [1.18, fByO(1.18) + 0.004], [0.58, 1.712]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));
c.add(revolve([[X.fcA + 0.012, fByO(X.fcA + 0.012) - 0.004], [0.0, 1.704], [0.0, 1.712], [X.fcA + 0.012, fByO(X.fcA + 0.012) + 0.004]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));

c = comp({
  id: 'ogv', name: 'Fan frame with outlet guide vanes', cat: 'Fan-Modul', ata: '72-23', color: 0x3a424b, ex: [-1.25, 0, 0], anchor: [1.50, 1.58, 0], lift: 30,
  text: 'The vanes behind the fan (outlet guide vanes) take the swirl out of the bypass flow and straighten it axially. On the GE9X they are, for the first time at GE, made of composite and at the same time load-bearing: they connect the fan case to the hub of the fan frame and carry the loads of the fan into the frame.',
  facts: [['Abbreviation', 'Fan frame, outlet guide vanes'], ['Material', 'Composite, load-bearing'], ['Task', 'Straighten the flow, carry loads'], ['Hub', 'Fan hub frame']]
});
m = c.ms(c.color, { metal: 0.35, rough: 0.45 });
g = bladeGeo({ s: 1.44, nu: 6, nv: 8, chord: [0.30, 0.35], stag: [0.26, 0.2], camber: 0.055, thick: 0.06, rh: fByI, rt: fByO, embed: 0.01, gap: -0.01, sweep: v => 0.15 * v });
ring(c.stat, g, m, 48, 0);
c.add(revolve(casePts(fByO, X.fcB, X.ogv1, 0.05, [[X.fcB + 0.01, 0.045, 0.02], [X.ogv1 - 0.01, 0.05, 0.02]], 8), {}), c.ms(0x9aa7b3, { metal: 0.6, rough: 0.4 }));

/* ====================== BOOSTER ====================== */
const BOO = { V: [0.652, 0.792, 0.932, 1.072], R: [0.722, 0.862, 1.002] };
c = comp({
  id: 'booster', name: 'Low-pressure compressor (booster)', cat: 'Compressor', ata: '72-21', color: 0x5aa6d8, spool: 1, ex: [-1.8, 0, 0], anchor: [0.86, 0.80, 0], lift: 62,
  text: 'Three titanium rotor stages right behind the fan hub pre-compress the core flow, with stator rows in between to straighten it. The booster is bolted to the fan disc and turns with it on the low-pressure shaft. The GE90-115B still needs four stages for this. Booster and fan disc come from Safran Aero Boosters in Belgium.',
  facts: [['Rotor stages', '3, titanium'], ['Shaft', 'N1'], ['Type', 'axial, drum rotor'], ['Manufacturer', 'Safran Aero Boosters']]
});
m = c.mr(c.color, { metal: 0.8, rough: 0.32 }); m2 = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 });
BOO.R.forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.064, stag: [-0.55, -0.80], camber: [-0.075, -0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.003 }), m, 74 + i * 6));
BOO.V.forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: i ? 0.054 : 0.048, stag: i ? [0.42, 0.48] : [0.12, 0.15], camber: i ? 0.085 : 0.045, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0025, gap: -0.006 }), m2, 98 + i * 8, 0.5));
c.add(revolve(shellPts(fHubF, 0.56, 1.105, -0.014, 18), { seg: 72 }), c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 }));
c.add(revolve([[0.50, 0.546], [0.56, fHubF(0.56) - 0.001], [0.56, fHubF(0.56) - 0.02], [0.50, 0.52]], { seg: 72 }), c.mats[c.mats.length - 1]);
c.add(revolve(casePts(fTipF, 0.612, 1.105, 0.016, [[0.622, 0.018, 0.016], [1.094, 0.022, 0.018]], 14), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));

/* ====================== FAN-HUB-RAHMEN ====================== */
c = comp({
  id: 'fanhub', name: 'Fan hub frame with bleed valves', cat: 'Compressor', ata: '72-23', color: 0x9ca7b0, ex: [0, 0, 0], anchor: [1.50, 0.72, 0], lift: 96,
  text: 'The hub of the fan frame is the load-bearing backbone of the front engine. Its gooseneck duct leads the core flow steeply inwards from the booster to the high-pressure compressor; its struts carry the forward bearing sump. Inside it also sit the gearboxes that take the accessory drive off the high-pressure shaft. Between booster and high-pressure compressor are the variable bleed valves. On the GE9X they have two jobs: at low power they dump surplus booster air into the bypass duct, and they throw sand, hail and water out of the core before it reaches the compressor. At the front sits the flow splitter, which divides the air into core and bypass flow.',
  facts: [['Abbreviation', 'Fan hub frame (FHF)'], ['Variable bleed valves (VBV)', 'between booster and high-pressure compressor'], ['Job of the VBV', 'Unload the compressor, separate debris'], ['In the frame', 'Sump A, inlet gearbox, transfer gearbox'], ['Assembly', 'Avio Aero, Pomigliano']],
  parts: ['Flow splitter', 'Struts', 'Variable bleed valves (VBV)', 'Gooseneck duct']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
const VBV = [], HUBX = { d0: 1.168, d1: 1.262, w0: 1.20, w1: 1.665, strut: 1.47 };
c.add(revolve(shellPts(fByI, X.split, HUBX.w0, -0.012, 18), {}), m);                       // Strömungsteiler
c.add(revolve(shellPts(fByI, HUBX.w0, X.ogv1, -0.018, 12), {}), m);                        // Nabenaussenhaut
[HUBX.w0, HUBX.w1].forEach(s => c.add(revolve([[s, fTipF(s) + 0.016], [s + 0.02, fTipF(s + 0.02) + 0.016], [s + 0.02, fByI(s + 0.02) - 0.015], [s, fByI(s) - 0.015]], {}), m));
c.add(revolve(shellPts(fHubF, X.boo1 + 0.005, X.hpc0, -0.018, 26), {}), m);                // Kanal innen
c.add(revolve(shellPts(fTipF, X.boo1 + 0.005, HUBX.d0 - 0.003, 0.016, 4), {}), m);         // Kanal aussen vorn
c.add(revolve(shellPts(fTipF, HUBX.d1 + 0.003, X.hpc0, 0.016, 20), {}), m);                // Kanal aussen hinten
ring(c.stat, bladeGeo({ s: HUBX.strut, nu: 6, nv: 5, chord: 0.34, stag: 0, camber: 0, thick: 0.14, rh: fHubF, rt: fTipF, embed: 0.006, gap: -0.006 }), m, 12, 0.5);
/* VBV-Band: 12 Klappen + 12 feste Felder */
(function () {
  const NV = 12, door = shellPts(fTipF, HUBX.d0, HUBX.d1, 0.012, 3), half = 9.5 * PI / 180, hy = fTipF(HUBX.d0);
  const md = c.ms(0xd7a23c, { metal: 0.6, rough: 0.4 });
  const fixed = [];
  for (let i = 0; i < NV; i++) {
    const th = i * TAU / NV;                                                           // eine Klappe liegt genau in der Schnittebene
    fixed.push(revolve(shellPts(fTipF, HUBX.d0 - 0.003, HUBX.d1 + 0.003, 0.016, 3), { a0: th + half + 0.01, a1: th + TAU / NV - half - 0.01, seg: 4 }));
    const dg = revolve(door, { a0: -half, a1: half, seg: 8 }); dg.translate(-HUBX.d0, -hy, 0);
    const grp = new T.Group(); grp.rotation.x = -th;
    const piv = new T.Group(); piv.position.set(HUBX.d0, hy, 0); grp.add(piv);
    piv.add(new T.Mesh(dg, md)); c.stat.add(grp); VBV.push(piv);
  }
  c.add(merge(fixed), m);
  /* Austrittsgitter im Nebenstromkanal, Stellring und Zylinder */
  const lou = [], sl = 1.56, slope = Math.atan2(fByI(sl + 0.08) - fByI(sl - 0.08), 0.16);
  for (let i = 0; i < NV; i++) lou.push(boxAt(0.15, 0.008, 0.2, sl, fByI(sl) + 0.001, (i + 0.5) * 12 / NV, { rz: slope }));
  c.add(merge(lou), c.ms(0x30383f, { metal: 0.4, rough: 0.6 }));
  c.add(torusAt(fTipF(1.33) + 0.085, 0.011, 1.33, { seg: 72 }), c.ms(0xc9d0d6, { metal: 0.85, rough: 0.3 }));
  c.add(merge([cylAt(0.026, 0.2, 1.36, 0.86, 3.75), cylAt(0.026, 0.2, 1.36, 0.86, 9.75)]), c.mats[c.mats.length - 1]);
})();
