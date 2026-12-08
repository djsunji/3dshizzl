/* ====================== HOCHDRUCKVERDICHTER ====================== */
const HPC = (function () {
  const p = [], base = [], R = [], S = []; let s = 1.12;
  for (let i = 0; i < 10; i++) { const pi = 0.085 * Math.pow(0.94, i); p.push(pi); base.push(s); R.push(s + 0.28 * pi); S.push(s + 0.76 * pi); s += pi; }
  return { p, base, R, S, end: s, igv: 1.103, nR: [28, 32, 38, 44, 50, 56, 62, 68, 74, 78], nS: [38, 44, 52, 60, 68, 76, 84, 90, 96, 100] };
})();
c = comp({
  id: 'hpc', name: 'Hochdruckverdichter', cat: 'Kerntriebwerk', ata: '72-30', color: 0x39bfb4, spool: 2, ex: [0.35, 0, 0], anchor: [1.42, 0.24, 0], lift: 124,
  text: 'Zehn Stufen verdichten die Luft auf rund das 22-Fache. Die Laufräder der Stufen 1 bis 5 sind Blisks, also Scheibe und Schaufeln aus einem Stück, die Stufen 6 bis 10 bilden eine gemeinsame Trommel aus fünf Scheiben. Das Eintrittsleitrad und die Leitschaufeln der ersten vier Stufen sind verstellbar (VSV). Stellringe und Hebel am Gehäuse drehen sie je nach Drehzahl, damit der Verdichter nicht pumpt. Aus der 4., 7. und 10. Stufe wird Zapfluft entnommen.',
  facts: [['Stufen', '10'], ['Druckverhältnis', 'ca. 22 : 1'], ['Blisks', 'Stufen 1 bis 5'], ['Verstellbar', 'Eintrittsleitrad und Stufen 1 bis 4'], ['Welle', 'N2, 100 % = 16 645 min⁻¹'], ['Höchstdrehzahl', '19 391 min⁻¹ (116,5 %)']],
  parts: ['Blisks 1 bis 5', 'Trommel 6 bis 10', 'Verstellleitschaufeln (VSV)', 'Stellringe', 'Gehäuse mit Zapfluftkammern']
});
(function () {
  const mF = c.mr(0x4fb3d1, { metal: 0.85, rough: 0.3 }), mA = c.mr(0xb89a62, { metal: 0.85, rough: 0.34 });
  const mV = c.ms(0xbcc9d1, { metal: 0.8, rough: 0.35 }), mS = c.ms(0x7d8e98, { metal: 0.75, rough: 0.4 });
  const vane = (s, n, ch, stag, cam, variable, ph) => {
    const geo = bladeGeo({ s: variable ? 0 : s, nu: 5, nv: 3, chord: ch, stag, camber: cam, thick: 0.075, rh: x => fHubF(x + (variable ? s : 0)), rt: x => fTipF(x + (variable ? s : 0)), embed: -0.0015, gap: -0.004 });
    const im = ring(c.stat, geo, variable ? mV : mS, n, ph);
    if (variable) VSV.push({ im, s, n, ph });
  };
  vane(HPC.igv, 30, 0.03, [0.08, 0.10], 0.04, true, 0);
  for (let i = 0; i < 10; i++) {
    const pi = HPC.p[i];
    ring(c.rot, bladeGeo({ s: HPC.R[i], nu: 5, nv: i < 4 ? 4 : 3, chord: [0.5 * pi, 0.56 * pi], stag: [-0.5, -0.95], camber: [-0.08, -0.03], thick: [0.075, 0.045], rh: fHubF, rt: fTipF, gap: 0.0015, embed: 0.004 }), i < 5 ? mF : mA, HPC.nR[i]);
    vane(HPC.S[i], HPC.nS[i], 0.40 * pi, [0.45, 0.5], 0.09, i < 4, 0.5);
  }
  /* Rotor: Blisks und Trommel mit Scheiben */
  const rim = sample(fHubF, 1.118, 1.776, 34);
  const discs = HPC.R.map((s, i) => ({ s, bore: lerp(0.058, 0.074, i / 9), web: i < 5 ? 0.007 : 0.006, wb: lerp(0.026, 0.02, i / 9), hb: lerp(0.018, 0.03, i / 9) }));
  const body = revolve(discRotorPts(rim, discs, 0.007, 0.008), { seg: 72 });
  c.add(body, c.mr(0x3d9fb5, { metal: 0.85, rough: 0.36, cut: 0x3d9fb5 }));
  /* Gehäuse mit Flanschen und Zapfluftkammern (4. und 7. Stufe) */
  c.add(revolve(casePts(fTipF, 1.085, 1.78, 0.011, [[1.091, 0.02, 0.012], [1.774, 0.032, 0.012], [1.452, 0.024, 0.05], [1.636, 0.02, 0.04]], 30), {}), c.ms(0x6f8189, { metal: 0.75, rough: 0.42 }));
  /* VSV-Stellringe, Hebel und Zylinder */
  const mR = c.ms(0xd9dee2, { metal: 0.9, rough: 0.28 }), rows = [[HPC.igv, 30]].concat([0, 1, 2, 3].map(i => [HPC.S[i], HPC.nS[i]]));
  const rings = [];
  rows.forEach(r => {
    const s = r[0], rc = fTipF(s) + 0.011;
    rings.push(torusAt(rc + 0.03, 0.0065, s - 0.03, { seg: 72, rs: 6 }));
    const lv = merge([boxAt(0.036, 0.004, 0.009, s - 0.015, rc + 0.03, 0), cylAt(0.0045, 0.034, s, rc + 0.014, 0, { ax: 'r', seg: 6 })]);
    ring(c.stat, lv, mR, r[1], r[0] === HPC.igv ? 0 : 0.5);
  });
  c.add(merge(rings), mR);
  const act = [];
  [2.6, 8.6].forEach(h => { act.push(cylAt(0.017, 0.15, 1.25, 0.335, h), boxAt(0.36, 0.012, 0.014, 1.26, 0.305, h + 0.35)); });
  c.add(merge(act), c.ms(0x9aa4ad, { metal: 0.8, rough: 0.35 }));
})();

/* ====================== BRENNKAMMER ====================== */
let flame, flameMat;
c = comp({
  id: 'comb', name: 'Brennkammer', cat: 'Kerntriebwerk', ata: '72-40', color: 0xe39a45, ex: [0.95, 0, 0], anchor: [1.95, 0.345, 0], lift: 150,
  text: 'Die Ringbrennkammer arbeitet nach dem TAPS-II-Prinzip (Twin Annular Premixing Swirler): Kraftstoff und Luft werden vor der Flamme mager vorgemischt. Das senkt die Spitzentemperaturen und damit den Stickoxidausstoss. 19 Kraftstoffdüsen mit 3D-gedruckten Spitzen sitzen im Dom, zwei Zündkerzen in den Öffnungen auf 5- und 7-Uhr-Position zünden beim Start.',
  facts: [['Bauart', 'Ringbrennkammer, TAPS II'], ['Kraftstoffdüsen', '19'], ['Zündkerzen', '2 (5 und 7 Uhr)'], ['Luftdruck am Eintritt', 'ca. 40 bar beim Start'], ['Gastemperatur', 'über 1 500 °C']],
  parts: ['Diffusor', 'Aussen- und Innengehäuse', 'Dom mit 19 Drallkörpern', 'Flammrohre', 'Kraftstoffdüsen']
});
(function () {
  const mC = c.ms(0xa8733d, { metal: 0.75, rough: 0.42 }), mL = c.ms(0xdfa052, { metal: 0.7, rough: 0.5 }), mN = c.ms(0xdde2e6, { metal: 0.85, rough: 0.3 });
  const oc = curveFn([[1.78, 0.262], [1.80, 0.268], [1.84, 0.315], [1.88, 0.335], [2.02, 0.335], [2.08, 0.302]], true);
  c.add(revolve(casePts(oc, 1.78, 2.08, 0.011, [[1.786, 0.03, 0.012], [2.074, 0.024, 0.012]], 16), {}), mC);
  /* Diffusor mit Innengehäuse */
  c.add(revolve([[1.78, 0.204], [1.84, 0.214], [1.84, 0.221], [1.801, 0.2145], [1.801, 0.262], [1.789, 0.262], [1.789, 0.2125], [1.78, 0.211]], {}), mC);
  c.add(revolve([[1.78, 0.187], [1.84, 0.176], [1.87, 0.125], [2.02, 0.125], [2.07, 0.175], [2.08, 0.2], [2.08, 0.212], [2.062, 0.184], [2.014, 0.136], [1.876, 0.136], [1.846, 0.168], [1.78, 0.18]], {}), mC);
  /* Flammrohre, Dom und Hauben */
  const lo = sp([[1.872, 0.288], [1.95, 0.292], [2.02, 0.28], [2.076, 0.257]], 12), li = sp([[1.872, 0.172], [1.95, 0.170], [2.02, 0.192], [2.076, 0.224]], 12);
  c.add(revolve(lo.concat(lo.map(p => [p[0], p[1] + 0.004]).reverse()), {}), mL);
  c.add(revolve(li.concat(li.map(p => [p[0], p[1] - 0.004]).reverse()), {}), mL);
  c.add(revolve([[1.868, 0.172], [1.876, 0.172], [1.876, 0.288], [1.868, 0.288]], {}), mL);
  const co = sp([[1.872, 0.292], [1.852, 0.286], [1.836, 0.264]], 6), ci = sp([[1.872, 0.168], [1.852, 0.175], [1.836, 0.197]], 6);
  c.add(revolve(co.concat(co.map(p => [p[0] - 0.003, p[1] + 0.003]).reverse()), {}), mL);
  c.add(revolve(ci.concat(ci.map(p => [p[0] - 0.003, p[1] - 0.003]).reverse()), {}), mL);
  /* 19 Drallkörper und Kraftstoffdüsen */
  const sw = merge([revolve([[1.848, 0.024], [1.894, 0.024], [1.894, 0.031], [1.848, 0.031]], { seg: 18 }), revolve([[1.844, 0.008], [1.884, 0.008], [1.884, 0.013], [1.844, 0.013]], { seg: 12 })]);
  sw.translate(0, 0.23, 0);
  ring(c.stat, sw, c.ms(0xb9bfc4, { metal: 0.85, rough: 0.35 }), 19);
  const nz = merge([cylAt(0.008, 0.125, 1.838, 0.2925, 0, { ax: 'r', seg: 8 }), cylAt(0.022, 0.016, 1.838, 0.352, 0, { ax: 'r', seg: 10 }), cylAt(0.0085, 0.03, 1.85, 0.23, 0, { seg: 8 })]);
  ring(c.stat, nz, mN, 19);
  /* Flamme */
  flameMat = new T.MeshBasicMaterial({ color: 0xff8a22, transparent: true, opacity: 0.0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  flame = new T.Mesh(revolve(sp([[1.895, 0.185], [1.97, 0.186], [2.066, 0.229], [2.066, 0.252], [1.97, 0.276], [1.895, 0.275]], 18), { seg: 72 }), flameMat);
  flame.userData.nopick = true; c.stat.add(flame);
})();

/* ====================== HOCHDRUCKTURBINE ====================== */
c = comp({
  id: 'hpt', name: 'Hochdruckturbine', cat: 'Kerntriebwerk', ata: '72-50', color: 0xe8563f, spool: 2, ex: [1.45, 0, 0], anchor: [2.16, 0.30, 0], lift: 104,
  text: 'Zwei Stufen entziehen dem heissen Gas die Leistung für den Hochdruckverdichter und den Hilfsgeräteträger. Die Schaufeln sind von innen luftgekühlt. Die Mantelringe über der ersten Laufradstufe bestehen aus keramischem Faserverbund (CMC), der leichter ist und weniger Kühlluft braucht als Metall. Ein von aussen mit Fan-Luft gekühltes Gehäuse hält den Spalt an den Schaufelspitzen klein (HPTACC).',
  facts: [['Stufen', '2'], ['Welle', 'N2'], ['Schaufelkühlung', 'intern, Luft aus der 10. HPC-Stufe'], ['Mantelring Stufe 1', 'CMC'], ['Spaltregelung', 'HPTACC mit Fan-Luft']],
  parts: ['Leitrad 1', 'Laufrad 1', 'Leitrad 2', 'Laufrad 2', 'Scheiben', 'CMC-Mantelringe']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.8, rough: 0.33 }), mV = c.ms(0xb24332, { metal: 0.75, rough: 0.42 });
  const ngv = (s, n, ph) => ring(c.stat, bladeGeo({ s, nu: 6, nv: 3, chord: 0.036, stag: 0.62, camber: -0.17, thick: 0.2, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, n, ph);
  const rot = (s, n) => ring(c.rot, bladeGeo({ s, nu: 6, nv: 3, chord: 0.03, stag: -0.45, camber: 0.25, thick: 0.18, rh: fHubT, rt: fTipT, gap: 0.0015, embed: 0.01 }), mB, n);
  ngv(2.098, 38, 0); rot(2.138, 62); ngv(2.178, 46, 0.5); rot(2.216, 66);
  c.add(revolve(discRotorPts([[2.112, 0.216], [2.243, 0.214]], [{ s: 2.138, bore: 0.078, web: 0.014, wb: 0.046, hb: 0.045 }, { s: 2.216, bore: 0.08, web: 0.013, wb: 0.042, hb: 0.045 }], 0.011, 0.012), { seg: 72 }), c.mr(0xc24b38, { metal: 0.85, rough: 0.36 }));
  c.add(revolve([[2.119, fTipT(2.119) + 0.0005], [2.157, fTipT(2.157) + 0.0005], [2.157, fTipT(2.157) + 0.009], [2.119, fTipT(2.119) + 0.009]], {}), c.ms(0xebe4d2, { metal: 0.05, rough: 0.75 }));
  c.add(revolve([[2.198, fTipT(2.198) + 0.0005], [2.234, fTipT(2.234) + 0.0005], [2.234, fTipT(2.234) + 0.009], [2.198, fTipT(2.198) + 0.009]], {}), c.ms(0xa9a39a, { metal: 0.6, rough: 0.5 }));
  c.add(revolve(casePts(s => fTipT(s) + 0.009, 2.08, 2.24, 0.012, [[2.086, 0.026, 0.012], [2.234, 0.024, 0.012]], 8), {}), c.ms(0x9a6558, { metal: 0.75, rough: 0.42 }));
})();

/* ====================== TURBINENZWISCHENGEHÄUSE ====================== */
c = comp({
  id: 'tcf', name: 'Turbinenzwischengehäuse', cat: 'Kerntriebwerk', ata: '72-55', color: 0xa9917c, ex: [1.9, 0, 0], anchor: [2.38, 0.36, 0], lift: 72,
  text: 'Der Übergangskanal (Turbine Center Frame) führt das Gas vom kleinen Durchmesser der Hochdruckturbine steil nach aussen zur Niederdruckturbine. Verkleidete Streben tragen im Inneren die hintere Lagerkammer mit dem Rollenlager Nr. 4 der Hochdruckwelle. Am Austritt messen acht Fühler die Abgastemperatur (EGT, Station 48). Gekühlt wird der Rahmen mit Luft aus der 4. Verdichterstufe.',
  facts: [['Englisch', 'Turbine Center Frame (TCF)'], ['Trägt', 'Lager Nr. 4 (Lagerkammer B)'], ['EGT-Fühler', '8, am Eintritt der Niederdruckturbine'], ['Kühlluft', '4. HPC-Stufe']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 2.24, 2.50, 0.012, [[2.246, 0.024, 0.012], [2.494, 0.022, 0.012]], 14), {}), m);
c.add(revolve(shellPts(fHubT, 2.24, 2.50, -0.01, 14), {}), m);
ring(c.stat, bladeGeo({ s: 2.375, nu: 6, nv: 4, chord: 0.175, stag: -0.06, camber: 0.02, thick: 0.2, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 10, 0.5);

/* ====================== NIEDERDRUCKTURBINE ====================== */
const LPT = (function () {
  const p = [], base = [], V = [], B = []; let s = 2.50;
  for (let i = 0; i < 7; i++) { const pi = 0.0625 * Math.pow(1.06, i); p.push(pi); base.push(s); V.push(s + 0.27 * pi); B.push(s + 0.74 * pi); s += pi; }
  return { p, base, V, B, end: s };
})();
c = comp({
  id: 'lpt', name: 'Niederdruckturbine', cat: 'Niederdruckturbine', ata: '72-56', color: 0xdc9c3a, spool: 1, ex: [2.45, 0, 0], anchor: [2.80, 0.52, 0], lift: 44,
  text: 'Sieben Stufen treiben über die Niederdruckwelle Fan und Booster an. Weil der grosse Fan langsam dreht, braucht die Turbine viele Stufen und einen grossen Durchmesser. Die Schaufeln tragen Deckbänder, die an den Spitzen ineinandergreifen und gegen Wabendichtungen im Gehäuse laufen. Das Gehäuse wird von aussen mit Fan-Luft gekühlt, um die Spalte klein zu halten (LPTACC).',
  facts: [['Stufen', '7'], ['Welle', 'N1'], ['Höchstdrehzahl', '3 894 min⁻¹ (101 %)'], ['Schaufeln', 'mit Deckband'], ['Spaltregelung', 'LPTACC mit Fan-Luft']],
  parts: ['7 Leiträder', '7 Laufräder', 'Scheiben und Wellenkonus', 'Gehäuse']
});
(function () {
  const mB = c.mr(c.color, { metal: 0.82, rough: 0.33 }), mV = c.ms(0xa9772a, { metal: 0.75, rough: 0.42 }), mD = c.mr(0xbd8733, { metal: 0.85, rough: 0.36 });
  const sh = [];
  for (let i = 0; i < 7; i++) {
    const pi = LPT.p[i];
    ring(c.stat, bladeGeo({ s: LPT.V[i], nu: 5, nv: 3, chord: 0.46 * pi, stag: 0.6, camber: -0.2, thick: 0.14, rh: fHubT, rt: fTipT, embed: -0.001, gap: -0.004 }), mV, 66 + i * 4, 0.5);
    ring(c.rot, bladeGeo({ s: LPT.B[i], nu: 5, nv: 3, chord: 0.40 * pi, stag: -0.55, camber: 0.24, thick: 0.13, rh: fHubT, rt: fTipT, gap: 0.006, embed: 0.01 }), mB, 102 + i * 4);
    sh.push(revolve(shellPts(s => fTipT(s) - 0.0015, LPT.B[i] - 0.19 * pi, LPT.B[i] + 0.19 * pi, -0.007, 2), { seg: 72 }));
  }
  c.add(merge(sh), mB);
  const rimF = s => fHubT(s) - 0.011, rim = sample(rimF, 2.532, 3.022, 24);
  const discs = LPT.B.map((s, i) => ({ s, bore: rimF(s) - lerp(0.105, 0.135, i / 6), web: 0.006, wb: 0.018, hb: 0.022 }));
  c.add(revolve(discRotorPts(rim, discs, 0.006, 0.01), { seg: 72 }), mD);
  c.add(revolve([[2.748, 0.314], [2.764, 0.314], [3.0, 0.072], [3.03, 0.072], [3.03, 0.045], [2.985, 0.045]], { seg: 72 }), mD);
  c.add(revolve(casePts(s => fTipT(s) + 0.0045, 2.50, 3.03, 0.009, [[2.506, 0.022, 0.012], [3.024, 0.024, 0.012]], 20), {}), c.ms(0x92836c, { metal: 0.75, rough: 0.45 }));
})();

/* ====================== HINTERES TURBINENGEHÄUSE ====================== */
c = comp({
  id: 'trf', name: 'Hinteres Turbinengehäuse', cat: 'Niederdruckturbine', ata: '72-56', color: 0x8f867a, ex: [3.0, 0, 0], anchor: [3.12, 0.57, 0], lift: 78,
  text: 'Die Streben des Turbine Rear Frame richten den Abgasstrom gerade und tragen die hintere Lagerkammer mit dem Rollenlager Nr. 5 der Niederdruckwelle. Oben auf 12-Uhr-Position greift die hintere Triebwerksaufhängung an. Der hintere Flansch ist das Ende der offiziellen Triebwerkslänge von 3,328 m.',
  facts: [['Englisch', 'Turbine Rear Frame (TRF)'], ['Trägt', 'Lager Nr. 5 (Lagerkammer C)'], ['Aufhängung', 'hinten, 12 Uhr']]
});
m = c.ms(c.color, { metal: 0.75, rough: 0.45 });
c.add(revolve(casePts(fTipT, 3.03, 3.20, 0.014, [[3.036, 0.022, 0.012], [3.194, 0.022, 0.012]], 8), {}), m);
c.add(revolve(shellPts(fHubT, 3.03, 3.20, -0.012, 8), {}), m);
ring(c.stat, bladeGeo({ s: 3.115, nu: 6, nv: 4, chord: 0.125, stag: 0.14, camber: 0.03, thick: 0.11, rh: fHubT, rt: fTipT, embed: 0.003, gap: -0.004 }), m, 14, 0.5);

/* ====================== ABGAS ====================== */
c = comp({
  id: 'nozzle', name: 'Kerndüse und Abgaskonus', cat: 'Niederdruckturbine', ata: '78-11', color: 0x7e7872, ex: [3.6, 0, 0], anchor: [3.55, 0.31, 0], lift: 40,
  text: 'Die Kerndüse beschleunigt das heisse Abgas ein letztes Mal, der Konus in der Mitte formt den Ringquerschnitt. Durch das Entlüftungsrohr in seiner Spitze (Center Vent Tube) entweicht die Luft aus den Lagerkammern. Der Kernstrahl liefert nur noch einen kleinen Teil des Gesamtschubs.',
  facts: [['Englisch', 'Exhaust Nozzle, Exhaust Plug'], ['Im Konus', 'Center Vent Tube'], ['Werkstoff', 'hitzefeste Titan- und Nickellegierungen']],
  parts: ['Kerndüse', 'Abgaskonus', 'Center Vent Tube']
});
m = c.ms(c.color, { metal: 0.7, rough: 0.5 });
c.add(revolve(sample(fNozI, 3.20, 3.62, 10).concat(sample(fByI, 3.20, 3.62, 10).reverse()), {}), m);
(function () {
  const o = sample(fPlug, 3.20, 4.08, 22), i = o.map(p => [p[0] - 0.002, Math.max(0.014, p[1] - 0.007)]).reverse();
  c.add(revolve(o.concat(i), { seg: 72 }), m);
  c.add(revolve([[4.0, 0.014], [4.14, 0.014], [4.14, 0.022], [4.0, 0.022]], { seg: 24 }), c.ms(0x9aa0a5, { metal: 0.8, rough: 0.4 }));
})();
