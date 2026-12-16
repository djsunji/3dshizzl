/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 1 bis 3 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice and rain protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [15.15, -0.5, 9.2],
  text: 'Hot bleed air keeps the noses of the three slats per side and the inlet lips of both engines free of ice; the Krueger flaps are not heated. Electric heaters protect windscreens, side windows, pitot probes, static ports and angle-of-attack vanes. Against rain there are two windscreen wipers, plus a rain repellent spray for the windscreens.',
  facts: [['Wing', 'Bleed air, slats 1 to 3'], ['Engines', 'Bleed air at inlet lip and inlet guide vanes'], ['Windows', 'Windshields against ice and fogging, side windows against fogging'], ['Probes', 'electric'], ['Rain', '2 wipers, rain repellent']],
  parts: ['Piccolo tubes', 'Heated slat leading edges', 'Intake lips', 'Windshield heating', 'Probe heating', 'Windshield wipers']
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
      c.add(sideGeo(g, side), mN, p.inner, 'Heated slat leading edge ' + (i + 1) + (side > 0 ? ' links' : ' rechts'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Slat piccolo tube ' + (i + 1));
    });
  });
  /* Zuleitung vom Pylon zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([engP(2.8, 0.68, 0, side), onW(ZE + 0.4, 0.1, 0, side), onW(4.8, 0.07, 0, side), onW(5.3, 0.06, 0, side)], 0.028)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.53, 0.035, 10, 60); g.rotateY(PI / 2); g.translate(XE + 0.035, YE, ZE * side);
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(2.2, 0.36, 0, side), engP(1.6, 0.6, 0, side), engP(0.8, 0.6, 0, side), engP(0.2, 0.57, 0, side), engP(0.06, 0.54, 0, side)], 0.022));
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
  [[2.75, 0.20, 1], [2.75, 0.20, -1], [2.9, -0.15, 1]].forEach(q => {
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.13);
    S.push(cyl(0.024, 0.024, 0.26, 'x', e.x - 0.11, e.y, e.z, 10));
  });
  SIDES.forEach(side => { const b = fv3(3.35, tOf(3.35, -0.30, side), 0.04); S.push(box(0.15, 0.045, 0.03, b.x, b.y, b.z)); const s2 = fv3(5.25, tOf(5.25, -0.2, side), 0.005); S.push(cyl(0.06, 0.06, 0.012, 'z', s2.x, s2.y, s2.z, 14)); });
  c.add(merge(S), mS, null, 'Probe heating (pitot probes, angle-of-attack sensors, static ports)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics units and flight recorder', short: 'Avionics', cat: 'Avionics and lights', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [5.45, -0.8, 0.2],
  text: 'In the electronics bay under the forward cabin floor the units sit as standardised plug-in boxes (ARINC racks). On the 737-200 they are analogue units: autopilot and flight director computers, gyros for attitude and heading (vertical and directional gyro, later an inertial platform), radio navigation receivers, transponder, radio altimeter, stall warning computer, yaw damper and Mach trim. The first-generation flight recorder scratched a few values into a metal foil; flight recorder and voice recorder sit at the rear of the fuselage.',
  facts: [['Autopilot', 'Sperry SP-77, later SP-177'], ['Attitude and heading', 'Vertical gyro, directional gyro with compass system'], ['Navigation', '2 VOR/ILS, ADF, DME, marker, radio altimeter'], ['Option', 'Inertial navigation (INS) or Doppler'], ['Recorders', 'Foil recorder, later digital FDR; CVR in the tail']],
  parts: ['Autopilot computer', 'Flight director', 'Gyros', 'VOR/ILS', 'ADF', 'DME', 'Transponder', 'Radio altimeter', 'Stall warning', 'Yaw damper', 'FDR', 'CVR']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fg', 'Autopilot computer A (SP-77)'], ['fg', 'Flight director captain'], ['ind', 'Vertical gyro 1 · attitude'], ['ind', 'Directional gyro 1 · heading'], ['nav', 'VOR/ILS 1 · receiver'], ['nav', 'Marker receiver']],
    2: [['nav', 'ADF 1 · radio compass'], ['nav', 'DME 1 · distance measuring'], ['nav', 'ATC 1 · Transponder'], ['nav', 'Radio altimeter'], ['com', 'VHF 1 · voice radio'], ['com', 'HF · high frequency radio']],
    3: [['fc', 'Yaw damper computer'], ['fc', 'Mach trim computer'], ['sys', 'Stall warning computer (stick shaker)'], ['sys', 'Landing gear and warning logic'], ['ind', 'Air data computer (later -200s)'], ['sys', 'Spare slot']],
    '-1': [['fg', 'Autopilot computer B (SP-77)'], ['fg', 'Flight director first officer'], ['ind', 'Vertical gyro 2 · attitude'], ['ind', 'Directional gyro 2 · heading'], ['nav', 'VOR/ILS 2 · receiver'], ['nav', 'INS · inertial navigation (option)']],
    '-2': [['nav', 'ADF 2 · radio compass'], ['nav', 'DME 2 · distance measuring'], ['nav', 'ATC 2 · Transponder'], ['nav', 'WXR · weather radar control unit'], ['com', 'VHF 2 · voice radio'], ['com', 'Interphone and cabin call']],
    '-3': [['sys', 'Voltage regulator generator 1'], ['sys', 'Voltage regulator generator 2'], ['sys', 'Transformer rectifier 1'], ['sys', 'Transformer rectifier 2'], ['sys', 'Transformer rectifier 3'], ['sys', 'Static inverter']]
  };
  const XR = [4.95, 5.45, 5.95];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.15, y = -0.92 - row * 0.3;
      c.add(rbox(0.13, 0.25, 0.06, 0.008, x, y, side * 0.38), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 22.8, FLOOR - 0.2, 0.42), mO, null, 'FDR · flight data recorder');
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 22.8, FLOOR - 0.2, -0.42), mO, null, 'CVR · cockpit voice recorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 23.8, FT(23.8) - 0.42, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter (later retrofit)');
})();
