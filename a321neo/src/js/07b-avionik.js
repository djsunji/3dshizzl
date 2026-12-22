/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 3 bis 5 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice and rain protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [21.6, -0.55, 11.4],
  text: 'Hot bleed air keeps the leading edges of the three outer slats and the intake lips of both engines free of ice. Electric heaters protect the windshields, side windows, pitot probes, static ports, angle-of-attack sensors and temperature probes. Two wipers deal with rain.',
  facts: [['Wing', 'Bleed air, slats 3 to 5'], ['Engines', 'own high-pressure bleed air for each intake lip'], ['Windows', 'Windshields against ice and fogging, side windows against fogging'], ['Probes', 'electric, automatic with an engine running'], ['Rain', '2 wipers, 2 speeds']],
  parts: ['Piccolo tubes', 'Heated slat leading edges', 'Intake lips', 'Windshield heating', 'Probe heating', 'Windshield wipers']
});
const ICE = { wing: [], eng: [], heat: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: eigene Gelenke mit derselben Achse wie die Vorflügel 3 bis 5, damit die Heizzone mitfährt */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 });
  ICE.wing.push(mN);
  [2, 3, 4].forEach(i => {
    const r = SLAT_S[i], g = foilGeo(W, stepsBy(r[0] + 0.05, r[1] - 0.05, 0.6), 0, 0.055, { sc: 1.07, nF: 6, caps: false });
    SIDES.forEach(side => {
      const sp = ANIM.slats[i * 2 + (side > 0 ? 0 : 1)], p = pivot(c.g, sp.A, sp.A.clone().add(sp.ax), sp.side); ANIM.slats.push(p);
      c.add(sideGeo(g, side), mN, p.inner, 'Heated slat leading edge ' + (i + 1) + (side > 0 ? ' left' : ' right'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Slat piccolo tube ' + (i + 1));
    });
  });
  /* Zuleitung aus der Zapfluftleitung in der Flügelnase zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([onW(ZE - 0.3, 0.11, 0.1, side), onW(ZE + 0.5, 0.1, 0, side), onW(8.0, 0.07, 0, side), onW(8.75, 0.06, 0, side)], 0.032)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(1.02, 0.045, 10, 72); g.rotateY(PI / 2); g.rotateZ(0.087); g.translate(XE - 0.63, YE, ZE * side);   // Ringkanal in der Lippe, mit dem schräg angeschnittenen Einlauf geneigt
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.75, 0.5, 0, side), engP(1.2, 0.95, 0, side), engP(0.4, 1.12, 0, side), engP(-0.40, 1.1, 0, side), engP(-0.60, 1.03, 0, side)], 0.028));
  });
  c.add(merge(L), mP, null, 'Anti-ice bleed ducts');
  /* 3 Cockpitscheiben: dünne Heizfolie knapp über dem Glas; Frontscheiben kräftiger (Eis und Beschlag), Seitenfenster schwach (Beschlag) */
  const fan = (Wn, side, off) => {
    const R = cwRing(Wn, side, 0.03, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, pos = [], idx = [], F = 6;
    const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
    for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), off); pos.push(p[0], p[1], p[2]); }
    for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, cc = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n; idx.push(a, cc, d, a, d, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const mWs = glow(0xff9be0, 0.34), mWf = glow(0xffb5ea, 0.2); ICE.heat.push(mWs, mWf);
  c.add(merge(SIDES.map(side => fan(CWIN[0], side, 0.006))), mWs, null, 'Windshield heating (ice and fogging)', { cast: false });
  c.add(merge([].concat(...SIDES.map(side => [fan(CWIN[1], side, 0.006), fan(CWIN[2], side, 0.006)]))), mWf, null, 'Side window heating (fogging)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  PROBES.pitot.forEach(q => { const p = prb(q, 0.075); S.push(cyl(0.02, 0.02, 0.18, 'x', p.e.x - 0.055, p.e.y, p.e.z, 10)); });
  PROBES.tat.forEach(q => { const p = prb(q, 0.05); S.push(cyl(0.024, 0.024, 0.07, 'x', p.e.x - 0.012, p.e.y, p.e.z, 10)); });
  PROBES.aoa.forEach(q => { const p = prb(q, 0.022); S.push(rod(p.b.clone().addScaledVector(p.n, 0.004), p.b.clone().addScaledVector(p.n, 0.03), 0.062, 16)); });
  PROBES.stat.forEach(q => S.push(prbPlate(q, 0.19, 0.16, 0.006)));
  c.add(merge(S), mS, null, 'Probe heating (pitot probes, angle-of-attack sensors, static ports)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics computers and flight recorders', short: 'Computers', cat: 'Avionics and lights', ata: '22 27 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [6.6, -0.75, 0.2],
  text: 'In the avionics bay below the cockpit, the computers sit as standard plug-in units in the equipment racks: flight controls (ELAC, SEC, FAC, SFCC), flight guidance (FMGC), air data and inertial navigation (ADIRU), radio navigation, display and warning computers (DMC, FWC, SDAC) and system computers. The flight data recorder and cockpit voice recorder sit far aft in the fuselage, where they are most likely to survive an impact.',
  facts: [['Flight controls', '2 ELAC, 3 SEC, 2 FAC, 2 SFCC'], ['Flight guidance', '2 FMGC'], ['Navigation', '3 ADIRU, 2 MMR (ILS, GPS), VOR, DME, radio altimeters'], ['Displays', '3 DMC, 2 FWC, 2 SDAC'], ['Recorders', 'FDR and CVR in the tail, orange']],
  parts: ['ELAC', 'SEC', 'FAC', 'SFCC', 'FMGC', 'ADIRU', 'MMR', 'DMC', 'FWC', 'SDAC', 'LGCIU', 'BSCU', 'FDR', 'CVR', 'ELT']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'ELAC 1 · elevator and aileron computer'], ['fc', 'SEC 1 · spoiler and elevator computer'], ['fc', 'FAC 1 · rudder, yaw damper, flight envelope'],
        ['fg', 'FMGC 1 · flight management and guidance'], ['nav', 'ADIRU 1 · air data and inertial reference'], ['ind', 'DMC 1 · display computer'],
        ['ind', 'FWC 1 · flight warning computer'], ['ind', 'SDAC 1 · system data acquisition'], ['sys', 'LGCIU 1 · landing gear computer']],
    2: [['nav', 'ADIRU 3 · air data and inertial reference (standby)'], ['ind', 'DMC 3 · display computer (standby)'], ['fc', 'SEC 3 · spoiler computer'],
        ['nav', 'MMR 1 · ILS and GPS receiver'], ['nav', 'VOR 1 · VOR receiver'], ['nav', 'DME 1 · distance measuring'],
        ['nav', 'ATC 1 · Transponder Mode S'], ['nav', 'RA 1 · radio altimeter'], ['com', 'VHF 1 · voice radio']],
    3: [['fc', 'SFCC 1 · slat and flap computer'], ['sys', 'BSCU · brake and steering computer'], ['com', 'CIDS 1 · cabin communication'],
        ['sys', 'BMC 1 · bleed computer'], ['fc', 'FCDC 1 · flight control data concentrator'], ['sys', 'EIU 1 · engine interface'],
        ['sys', 'ACSC 1 · air conditioning computer'], ['sys', 'FQIC · fuel quantity computer'], ['ind', 'CFDIU · maintenance computer']],
    '-1': [['fc', 'ELAC 2 · elevator and aileron computer'], ['fc', 'SEC 2 · spoiler and elevator computer'], ['fc', 'FAC 2 · rudder, yaw damper, flight envelope'],
        ['fg', 'FMGC 2 · flight management and guidance'], ['nav', 'ADIRU 2 · air data and inertial reference'], ['ind', 'DMC 2 · display computer'],
        ['ind', 'FWC 2 · flight warning computer'], ['ind', 'SDAC 2 · system data acquisition'], ['sys', 'LGCIU 2 · landing gear computer']],
    '-2': [['nav', 'MMR 2 · ILS and GPS receiver'], ['nav', 'VOR 2 · VOR receiver'], ['nav', 'DME 2 · distance measuring'],
        ['nav', 'ATC 2 · Transponder Mode S'], ['nav', 'RA 2 · radio altimeter'], ['nav', 'TCAS · collision avoidance'],
        ['nav', 'WXR · weather radar computer'], ['nav', 'EGPWS · ground proximity warning'], ['com', 'VHF 2 · voice radio']],
    '-3': [['fc', 'SFCC 2 · slat and flap computer'], ['com', 'CIDS 2 · cabin communication'], ['sys', 'BMC 2 · bleed computer'],
        ['fc', 'FCDC 2 · flight control data concentrator'], ['sys', 'EIU 2 · engine interface'], ['sys', 'ACSC 2 · air conditioning computer'],
        ['com', 'VHF 3 · data link'], ['com', 'ATSU · data link (ACARS, CPDLC)'], ['sys', 'Spare slot']]
  };
  const XR = [5.95, 6.6, 7.25];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.17, y = -1.0 - row * 0.3;
      c.add(rbox(0.15, 0.25, 0.06, 0.008, x, y, side * 0.485), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 35.4, FLOOR - 0.2, 0.42), mO, null, 'FDR · flight data recorder');
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 35.4, FLOOR - 0.2, -0.42), mO, null, 'CVR · cockpit voice recorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 37.0, FT(37.0) - 0.42, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter (406 and 121.5 MHz)');
})();
