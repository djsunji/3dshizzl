/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 1 bis 3 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice and rain protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [18.9, -0.6, 7.6],
  text: 'Hot bleed air keeps the wing leading edges with their slats and the inlet lips of both engines free of ice. Two ice detectors warn the crew. Clean wings matter a lot here: the CRJ wing is very sensitive to roughness on the leading edge, and even a thin layer of frost can cost much of the maximum lift. The horizontal tail has no ice protection. Windshields, side windows and probes are heated electrically; two wipers remove rain.',
  facts: [['Wing', 'bleed air, all slats'], ['Engines', 'bleed air, inlet lips'], ['Tail', 'not heated'], ['Windows', 'electric, against ice and fogging'], ['Probes', 'electric'], ['Before take-off', 'wing free of ice, snow and frost']],
  parts: ['Piccolo tubes', 'Heated slat leading edges', 'Inlet lips', 'Windshield heating', 'Probe heating', 'Windshield wipers']
});
const ICE = { wing: [], eng: [], heat: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: eigene Gelenke mit derselben Achse wie die Vorflügel 3 bis 5, damit die Heizzone mitfährt */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 });
  ICE.wing.push(mN);
  [0, 1, 2].forEach(i => {
    const r = SLAT_S[i], g = foilGeo(W, stepsBy(r[0] + 0.05, r[1] - 0.05, 0.6), 0, 0.055, { sc: 1.07, nF: 6, caps: false });
    SIDES.forEach(side => {
      const sp = ANIM.slats[i * 2 + (side > 0 ? 0 : 1)], p = pivot(c.g, sp.A, sp.A.clone().add(sp.ax), sp.side); ANIM.slats.push(p);
      c.add(sideGeo(g, side), mN, p.inner, 'Heated slat leading edge ' + (i + 1) + (side > 0 ? ' left' : ' right'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Slat piccolo tube ' + (i + 1));
    });
  });
  /* Zuleitung vom Pylon zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([V(15.4, -0.88, 0.92 * side), onW(1.9, 0.07, 0, side), onW(2.3, 0.06, 0, side)], 0.026)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.565, 0.03, 10, 60); g.rotateY(PI / 2); g.translate(XE + 0.035, YE, ZE * side);
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.55, 0.28, 0, side), engP(1.45, 0.66, 0, side), engP(0.8, 0.68, 0, side), engP(0.25, 0.60, 0, side), engP(0.06, 0.565, 0, side)], 0.022));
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
  c.add(merge([].concat(...SIDES.map(side => CWIN.slice(1).map(Wn => fan(Wn, side, 0.006))))), mWf, null, 'Side window heating (fogging)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.10);
    S.push(cyl(0.024, 0.024, 0.26, 'x', e.x - 0.11, e.y, e.z, 10));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.05); S.push(box(0.13, 0.045, 0.03, b.x + 0.04, b.y, b.z)); });
  c.add(merge(S), mS, null, 'Probe heating (pitot-static probes, angle-of-attack vanes)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics units and flight recorder', short: 'Avionics', cat: 'Avionics and lights', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [5.35, -0.9, 0.15],
  text: 'Under the forward cabin floor the computers sit in racks. The Collins Pro Line 4 system puts many functions together in an integrated avionics cabinet: flight control computers for autopilot and flight director, display and warning processing, radios and navigation receivers. Separate units handle stall protection, slats and flaps, spoilers and stabiliser trim. Each important function exists twice. The flight data and voice recorders sit at the tail, where they are most likely to survive an accident.',
  facts: [['System', 'Collins Pro Line 4'], ['Autopilot', '2 flight control computers'], ['Attitude and heading', '2 systems (AHRS) or inertial reference'], ['Navigation', '2 FMS, VOR/ILS, DME, ADF, GPS'], ['Recorders', 'flight data and cockpit voice recorder at the tail']],
  parts: ['Flight control computers', 'EICAS data units', 'Attitude and heading', 'VOR/ILS', 'DME', 'Transponder', 'Radio altimeter', 'Stall protection computer', 'Spoiler and stabiliser control units', 'Slat and flap control unit', 'Recorders']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'Flight control computer 1 (autopilot)'], ['fg', 'EICAS data concentrator 1'], ['ind', 'Attitude and heading computer 1'], ['ind', 'Air data computer 1'], ['nav', 'VOR/ILS 1 · receiver'], ['nav', 'FMS computer 1']],
    2: [['nav', 'ADF receiver'], ['nav', 'DME 1 · distance measuring'], ['nav', 'ATC 1 · transponder'], ['nav', 'Radio altimeter'], ['com', 'VHF 1 · voice radio'], ['com', 'Audio and interphone unit']],
    3: [['sys', 'Stall protection computer (shaker and pusher)'], ['sys', 'Spoiler and stabiliser control unit 1'], ['sys', 'Slat and flap electronic control unit'], ['sys', 'Proximity sensor unit (gear and doors)'], ['sys', 'Anti-skid and brake control unit'], ['sys', 'Steering control unit']],
    '-1': [['fc', 'Flight control computer 2 (autopilot)'], ['fg', 'EICAS data concentrator 2'], ['ind', 'Attitude and heading computer 2'], ['ind', 'Air data computer 2'], ['nav', 'VOR/ILS 2 · receiver'], ['nav', 'FMS computer 2']],
    '-2': [['nav', 'GPS receiver'], ['nav', 'DME 2 · distance measuring'], ['nav', 'ATC 2 · transponder'], ['nav', 'TCAS computer'], ['com', 'VHF 2 · voice radio'], ['nav', 'EGPWS · terrain warning']],
    '-3': [['sys', 'Generator control unit 1'], ['sys', 'Generator control unit 2'], ['sys', 'Generator control unit APU'], ['sys', 'Spoiler and stabiliser control unit 2'], ['sys', 'Anti-ice and leak detection controller'], ['sys', 'Cabin pressure controller']]
  };
  const XR = RACKX;
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.165, y = -0.855 - row * 0.20;
      c.add(rbox(0.145, 0.18, 0.06, 0.008, x, y, side * 0.25), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.30, 0.14, 0.16, 0.02, 30.4, 0.10, 0.25), mO, null, 'FDR · flight data recorder');
  c.add(rbox(0.30, 0.14, 0.16, 0.02, 30.4, 0.10, -0.25), mO, null, 'CVR · cockpit voice recorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 28.6, 0.85, 0.12), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter');
})();
