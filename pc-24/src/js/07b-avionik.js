/* ====================== EISSCHUTZ (ATA 30) ======================
   Beheizte Flügelnase mit Zapfluft, Einlauflippen der Triebwerke, Gummimatten (Boots) am Höhenleitwerk,
   elektrisch beheizte Frontscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [8.0, -0.6, 4.6],
  text: 'Three methods work side by side. Hot bleed air keeps the wing leading edges and the inlet lips of both engines free of ice: this is anti-icing, ice does not form at all. The stabiliser has rubber boots that are inflated in short pulses and break off the ice that has already formed: this is de-icing. Windshields and probes are heated electrically. Two ice detectors switch the protection on automatically. The fin has no protection.',
  facts: [['Wing', 'bleed air (anti-icing)'], ['Engines', 'bleed air, inlet lips'], ['Stabiliser', 'pneumatic boots (de-icing)'], ['Fin', 'none'], ['Windshield and probes', 'electric'], ['Detection', '2 ice detectors, automatic']],
  parts: ['Piccolo tubes', 'Heated wing leading edge', 'Inlet lips', 'Tail boots', 'Windshield heating', 'Probe heating']
});
const ICE = { wing: [], eng: [], heat: [], boots: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: feste Nase, dahinter das gelochte Piccolo-Rohr */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 }), L = [];
  ICE.wing.push(mN);
  c.add(both(foilGeo(W, stepsBy(SB + 0.05, TIP - 0.05, 0.5), 0, 0.055, { sc: 1.06, nF: 6, caps: false })), mN, null, 'Heated wing leading edge');
  SIDES.forEach(side => L.push(tube(stepsBy(SB + 0.05, TIP - 0.1, 0.5).map(s => onW(s, 0.05, 0, side)), 0.014)));
  /* Gummimatten am Höhenleitwerk: blähen sich in Pulsen (heller = aufgeblasen) */
  const mBt = glow(0xffb35a, 0.5); mBt.emissive = lin(0xff8a20); ICE.boots.push(mBt);
  c.add(both(foilGeo(HT, stepsBy(0.22, HTIP - 0.05, 0.5), 0, 0.075, { sc: 1.09, nF: 7, caps: false })), mBt, null, 'Tail boots');
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.312, 0.018, 10, 60); g.rotateY(PI / 2); g.translate(XO(XE + 0.03), YE, ZE * side);
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.35, 0.25, 0, side), engP(1.25, 0.415, 0, side), engP(0.7, 0.40, 0, side), engP(0.2, 0.345, 0, side), engP(0.04, 0.312, 0, side)], 0.012));
  });
  c.add(merge(L), mP, null, 'Piccolo tubes and anti-ice ducts');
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
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.075);
    S.push(cyl(0.015, 0.015, 0.19, 'x', e.x - 0.075, e.y, e.z, 10));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.035); S.push(box(0.09, 0.03, 0.016, b.x + 0.032, b.y, b.z)); });
  c.add(merge(S), mS, null, 'Probe heating (pitot-static probes, angle-of-attack vanes)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Geräteschränke in der Nase vor dem Cockpit und im hinteren Geräteraum. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics units and flight recorder', short: 'Avionics', cat: 'Avionics and lights', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [1.7, 0.1, 0.3],
  text: 'The electronics sit in the nose ahead of the cockpit and in the rear equipment bay. The Pilatus ACE cockpit is built on the Honeywell Primus Epic 2.0: a few powerful cabinets run many functions, from the autopilot to the displays. The utility management system watches and controls the gear, flaps, fuel, ice protection and air. Each important function exists twice. Voice and data recording share one unit at the rear, where it is most likely to survive an accident.',
  facts: [['System', 'Pilatus ACE, Honeywell Primus Epic 2.0'], ['Autopilot', 'dual channel, with autothrottle'], ['Attitude and heading', 'inertial reference system and AHRS'], ['Navigation', '2 FMS, GPS with SBAS, VOR/ILS, DME'], ['Recorder', 'voice and flight data combined']],
  parts: ['Avionics cabinets', 'Inertial reference', 'VOR/ILS', 'DME', 'Transponder', 'Radio altimeter', 'Stall protection computers', 'Utility management system', 'Recorder']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'Avionics cabinet 1 · autopilot channel A'], ['fg', 'Display computer 1'], ['nav', 'FMS 1'], ['ind', 'Air data computer 1'], ['nav', 'VOR/ILS 1 · receiver'], ['com', 'VHF 1 · voice radio']],
    2: [['ind', 'Inertial reference system'], ['nav', 'DME · distance measuring'], ['nav', 'Transponder 1'], ['nav', 'Radio altimeter'], ['sys', 'Stall protection computer 1 (shaker and pusher)'], ['com', 'Audio unit']],
    3: [['sys', 'Utility management system, channel A'], ['sys', 'Landing gear control unit'], ['sys', 'Flap control unit'], ['sys', 'Spoiler control unit'], ['sys', 'Brake and anti-skid control unit'], ['sys', 'Fuel control unit']],
    '-1': [['fc', 'Avionics cabinet 2 · autopilot channel B'], ['fg', 'Display computer 2'], ['nav', 'FMS 2'], ['ind', 'Air data computer 2'], ['nav', 'VOR/ILS 2 · receiver'], ['com', 'VHF 2 · voice radio']],
    '-2': [['ind', 'Attitude and heading system (AHRS)'], ['nav', 'GPS receiver with SBAS'], ['nav', 'Transponder 2'], ['nav', 'TCAS II computer'], ['sys', 'Stall protection computer 2 (shaker and pusher)'], ['nav', 'TAWS · terrain warning']],
    '-3': [['sys', 'Utility management system, channel B'], ['sys', 'Generator control unit left'], ['sys', 'Generator control unit right'], ['sys', 'Ice protection controller'], ['sys', 'Cabin pressure controller'], ['sys', 'Air conditioning controller']]
  };
  const XR = [RACKX[0], RACKX[1], 11.62], RK = [];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, n = Math.abs(k), x0 = XR[n - 1], zf = n === 3 ? 0.62 : 0.34, y0 = n === 3 ? 0.30 : -0.02;
    RK.push(rbox(0.38, 0.30, 0.12, 0.01, x0, y0 - 0.075, side * (zf - 0.08)));
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.122, y = y0 - row * 0.145;
      c.add(rbox(0.108, 0.13, 0.05, 0.006, x, y, side * zf), G[u[0]], null, u[1]);
    });
  });
  c.add(merge(RK), c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), null, 'Equipment racks');
  /* kombinierter Schreiber im hinteren Geräteraum, Notsender oben im Heck */
  c.add(rbox(0.26, 0.12, 0.13, 0.015, 13.55, 0.0, 0.10), c.m(0xff6a00, { metal: 0.2, rough: 0.5 }), null, 'CVFDR · combined voice and flight data recorder');
  c.add(rbox(0.18, 0.08, 0.10, 0.015, 13.4, 0.62, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter');
})();
