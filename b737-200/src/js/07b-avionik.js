/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 1 bis 3 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Eis- und Regenschutz', short: 'Eisschutz', cat: 'Systeme', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [15.15, -0.5, 9.2],
  text: 'Heisse Zapfluft hält die Nasen der drei Vorflügel je Seite und die Einlauflippen beider Triebwerke eisfrei; die Krügerklappen werden nicht beheizt. Elektrische Heizungen schützen Frontscheiben, Seitenfenster, Staurohre, statische Anschlüsse und Anstellwinkelgeber. Gegen Regen arbeiten zwei Scheibenwischer, dazu gab es ein Regenabweiser-Spray für die Frontscheiben.',
  facts: [['Flügel', 'Zapfluft, Vorflügel 1 bis 3'], ['Triebwerke', 'Zapfluft an Einlauflippe und Einlaufleitschaufeln'], ['Scheiben', 'Frontscheiben gegen Eis und Beschlag, Seitenfenster gegen Beschlag'], ['Sonden', 'elektrisch'], ['Regen', '2 Wischer, Regenabweiser']],
  parts: ['Piccolo-Rohre', 'Beheizte Vorflügelnasen', 'Einlauflippen', 'Scheibenheizung', 'Sondenheizung', 'Scheibenwischer']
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
      c.add(sideGeo(g, side), mN, p.inner, 'Beheizte Nase Vorflügel ' + (i + 1) + (side > 0 ? ' links' : ' rechts'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Piccolo-Rohr Vorflügel ' + (i + 1));
    });
  });
  /* Zuleitung vom Pylon zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([engP(2.8, 0.68, 0, side), onW(ZE + 0.4, 0.1, 0, side), onW(4.8, 0.07, 0, side), onW(5.3, 0.06, 0, side)], 0.028)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.53, 0.035, 10, 60); g.rotateY(PI / 2); g.translate(XE + 0.035, YE, ZE * side);
    c.add(g, mE, null, 'Einlauflippe Triebwerk ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(2.2, 0.36, 0, side), engP(1.6, 0.6, 0, side), engP(0.8, 0.6, 0, side), engP(0.2, 0.57, 0, side), engP(0.06, 0.54, 0, side)], 0.022));
  });
  c.add(merge(L), mP, null, 'Zapfluftleitungen der Enteisung');
  /* 3 Cockpitscheiben: dünne Heizfolie knapp über dem Glas; Frontscheiben kräftiger (Eis und Beschlag), Seitenfenster schwach (Beschlag) */
  const fan = (Wn, side, off) => {
    const R = cwRing(Wn, side, 0.03, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, pos = [], idx = [], F = 6;
    const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
    for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), off); pos.push(p[0], p[1], p[2]); }
    for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, cc = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n; idx.push(a, cc, d, a, d, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const mWs = glow(0xff9be0, 0.34), mWf = glow(0xffb5ea, 0.2); ICE.heat.push(mWs, mWf);
  c.add(merge(SIDES.map(side => fan(CWIN[0], side, 0.006))), mWs, null, 'Frontscheibenheizung (Eis und Beschlag)', { cast: false });
  c.add(merge([].concat(...SIDES.map(side => CWIN.slice(1).map(Wn => fan(Wn, side, 0.006))))), mWf, null, 'Seitenfensterheizung (Beschlag)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  [[2.75, 0.20, 1], [2.75, 0.20, -1], [2.9, -0.15, 1]].forEach(q => {
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.13);
    S.push(cyl(0.024, 0.024, 0.26, 'x', e.x - 0.11, e.y, e.z, 10));
  });
  SIDES.forEach(side => { const b = fv3(3.35, tOf(3.35, -0.30, side), 0.04); S.push(box(0.15, 0.045, 0.03, b.x, b.y, b.z)); const s2 = fv3(5.25, tOf(5.25, -0.2, side), 0.005); S.push(cyl(0.06, 0.06, 0.012, 'z', s2.x, s2.y, s2.z, 14)); });
  c.add(merge(S), mS, null, 'Sondenheizung (Staurohre, Anstellwinkelgeber, statische Anschlüsse)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionik-Geräte und Flugschreiber', short: 'Avionik', cat: 'Avionik und Licht', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [5.45, -0.8, 0.2],
  text: 'Im Elektronikraum unter dem vorderen Kabinenboden stecken die Geräte als genormte Einschübe (ARINC-Racks). Bei der 737-200 sind es analoge Geräte: Autopilot- und Flugregler-Rechner, Kreisel für Lage und Kurs (Vertical und Directional Gyro, später Kreiselplattform), Funknavigationsempfänger, Transponder, Funkhöhenmesser, Überzieh-Warnrechner, Gierdämpfer und Machtrimm. Der Flugschreiber der ersten Generation ritzte wenige Werte in eine Metallfolie; Flugschreiber und Stimmenrekorder sitzen hinten im Rumpf.',
  facts: [['Autopilot', 'Sperry SP-77, später SP-177'], ['Lage und Kurs', 'Vertical Gyro, Directional Gyro mit Kompasssystem'], ['Navigation', '2 VOR/ILS, ADF, DME, Marker, Funkhöhenmesser'], ['Option', 'Trägheitsnavigation (INS) oder Doppler'], ['Schreiber', 'Folienschreiber, später digitaler FDR; CVR im Heck']],
  parts: ['Autopilot-Rechner', 'Flugregler', 'Kreisel', 'VOR/ILS', 'ADF', 'DME', 'Transponder', 'Funkhöhenmesser', 'Überziehwarnung', 'Gierdämpfer', 'FDR', 'CVR']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fg', 'Autopilot-Rechner A (SP-77)'], ['fg', 'Flugregler (Flight Director) Kapitän'], ['ind', 'Vertical Gyro 1 · Fluglage'], ['ind', 'Directional Gyro 1 · Kurs'], ['nav', 'VOR/ILS 1 · Empfänger'], ['nav', 'Marker-Empfänger']],
    2: [['nav', 'ADF 1 · Funkkompass'], ['nav', 'DME 1 · Entfernungsmessung'], ['nav', 'ATC 1 · Transponder'], ['nav', 'Funkhöhenmesser'], ['com', 'VHF 1 · Sprechfunk'], ['com', 'HF · Kurzwellenfunk']],
    3: [['fc', 'Gierdämpfer-Rechner (Yaw Damper)'], ['fc', 'Machtrimm-Rechner'], ['sys', 'Überzieh-Warnrechner (Stick Shaker)'], ['sys', 'Fahrwerks- und Warnlogik'], ['ind', 'Luftdatenrechner (spätere -200)'], ['sys', 'Reserveplatz']],
    '-1': [['fg', 'Autopilot-Rechner B (SP-77)'], ['fg', 'Flugregler (Flight Director) Copilot'], ['ind', 'Vertical Gyro 2 · Fluglage'], ['ind', 'Directional Gyro 2 · Kurs'], ['nav', 'VOR/ILS 2 · Empfänger'], ['nav', 'INS · Trägheitsnavigation (Option)']],
    '-2': [['nav', 'ADF 2 · Funkkompass'], ['nav', 'DME 2 · Entfernungsmessung'], ['nav', 'ATC 2 · Transponder'], ['nav', 'WXR · Wetterradar-Steuergerät'], ['com', 'VHF 2 · Sprechfunk'], ['com', 'Bordsprechanlage und Kabinenruf']],
    '-3': [['sys', 'Spannungsregler Generator 1'], ['sys', 'Spannungsregler Generator 2'], ['sys', 'Transformator-Gleichrichter 1'], ['sys', 'Transformator-Gleichrichter 2'], ['sys', 'Transformator-Gleichrichter 3'], ['sys', 'Statischer Wechselrichter']]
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
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 22.8, FLOOR - 0.2, 0.42), mO, null, 'FDR · Flugdatenschreiber');
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 22.8, FLOOR - 0.2, -0.42), mO, null, 'CVR · Cockpit-Stimmenrekorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 23.8, FT(23.8) - 0.42, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · Notsender (spätere Nachrüstung)');
})();
