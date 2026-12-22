/* ====================== AUSSENTEILE: ENTEISUNG, SONDEN, ANTENNEN, LICHT ======================
   Alles, was man an der echten Dash 8-400 von aussen sieht und nicht zur Zelle selbst gehört. Die Datei gehört zum Aussenmodell
   (auch im Auszug für die anderen Seiten des Repos), deshalb braucht sie nur, was 01-core bis 05-gear-prop bereitstellen.
   Lage der Lichter nach der Systembeschreibung «Lighting» der Q400 (Betriebshandbuch): Anflug- und Abfanglichter in der
   Flügelvorderkante gleich ausserhalb der Gondeln (innen Abfang-, aussen Anfluglicht), rotes Licht oben auf der Rumpfmitte
   knapp vor dem Flügel, weisse Blitzlichter oben auf der Leitwerksverkleidung und unten am Rumpf, weisse Positionslichter am
   Ende der Leitwerksverkleidung, Flügelbeleuchtung aussen an jeder Gondel, Triebwerksbeleuchtung an beiden Rumpfseiten,
   Logolichter unten an den Höhenflossen. Die Lage der Antennen und Sonden ist angenähert. */

/* ---------- Eis- und Regenschutz ---------- */
c = comp({
  id: 'eisschutz', name: 'De-icing and ice protection', short: 'Anti-ice', cat: 'Systems', ata: '30', color: 0x3a3f46, recv: true, anchor: [13.9, 1.9, 11.0],
  text: 'The Dash 8-400 de-ices the wing, tail and engine inlets with pneumatic rubber boots, the black strips on the leading edges. Bleed air inflates their chambers in cycles, accreted ice breaks off and is carried away by the airflow; in between, suction holds the boots flat. The propeller blades are heated electrically at the roots, as are the windscreens, pitot probes and other probes. Two ice detector probes on the nose warn as soon as ice forms.',
  facts: [['Wing and tail', 'pneumatic boots, cyclic (fast/slow)'], ['Engine', 'Inlet lips with boots, inlet door against ice particles'], ['Propeller', 'electric heater mats'], ['Windows and probes', 'electrically heated'], ['Detection', '2 ice detector probes on the nose'], ['Ref Speeds INCR', 'higher minimum speeds and earlier stall warning in icing']],
  parts: ['Inboard wing boots', 'Outboard wing boots', 'Horizontal tail boots', 'Vertical tail boot', 'Ice detector probes']
});
/* Bereich der Scheinwerfer in der Flügelvorderkante (ohne Gummimatte) */
const LLT = { s0: 5.02, s1: 5.92, flare: 5.26, appr: 5.68 };
(function () {
  const mk = () => c.m(0x15171a, { metal: 0, rough: 0.6, cc: 0.15 });
  const bootW = (F, s0, s1, side, nm, ord) => {
    const ss = stepsBy(s0, s1, 0.25), us = range(0, 1, 16), fOf = u => { const w = Math.abs(2 * u - 1); return 0.075 * w * w; };
    const g = gridGeo(ss, us, (s, u) => { const ch = F.ch(s), f = fOf(u), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * (u > 0.5 ? 1 : -1), off = 0.006;
      const nx = f < 0.003 ? -1 : 0; return [F.le(s) + f * ch + nx * off, F.y(s) + ch * (camb(f, F.cam) * k + t) + twY(F, s, f) + (u > 0.5 ? off : -off) * (1 - Math.abs(nx)), s * side]; }, { flip: side < 0 });
    const m = mk(); m.emissive = lin(0x000000); const me = c.add(g, m, null, nm); ANIM.boots.push({ m, ord }); return me;
  };
  SIDES.forEach(side => {
    bootW(W, 1.45, 3.86, side, 'Inboard wing boot', 0); bootW(W, LLT.s1 + 0.03, 9.6, side, 'Outboard wing boot', 1); bootW(W, 9.6, SR - 0.03, side, 'Outboard wing boot', 1);
    bootW(HT, 0.30, HT.tip - HORN - 0.04, side, 'Horizontal tail boot', 2);
  });
  /* Seitenleitwerk: Boot an der Vorderkante */
  const g = gridGeo(stepsBy(1.45, VT.h - 0.3, 0.25), range(0, 1, 14), (h, u) => { const w = 2 * u - 1, f = 0.07 * w * w, ch = VT.ch(h); return [VT.le(h) + f * ch - (f < 0.003 ? 0.006 : 0), VT.base + h, (VT.th * nacaT(f) * ch + 0.006) * Math.sign(w || 1)]; });
  const m = mk(); c.add(g, m, null, 'Vertical tail boot'); ANIM.boots.push({ m, ord: 3 });
  /* Eisdetektoren: zwei kurze Sonden seitlich an der Nase */
  const md = c.m(0x9aa2aa, { metal: 0.8, rough: 0.3 });
  SIDES.forEach(side => { const t = tOf(3.3, -0.35, side), a = fv3(3.3, t, 0), b = fv3(3.3, t, 0.075);
    c.add(rod(a, b, 0.013, 8, 0.008), md, null, 'Ice detector probe', { cast: false }); c.add(sph(0.022, a.x, a.y, a.z, 1.6, 1.6, 0.5, 10, 6), md, null, 'Ice detector probe', { cast: false }); });
})();

/* ---------- Avionik, Sonden, Antennen ---------- */
c = comp({
  id: 'avionik', name: 'Radar, probes, antennas', short: 'Avionics', cat: 'Avionics and lights', ata: '34', color: 0x7fd3a8, recv: true, anchor: [0.5, -0.45, 0.6],
  text: 'The weather radar antenna sits in the radome. On the side of the nose, heated pitot probes and flush static ports measure the air pressure for the air data computers, and angle-of-attack vanes provide the angle for the stall warning and stick pusher. A total air temperature probe sits under the nose. On top of and under the fuselage there are blade antennas for radio (VHF), transponder and DME, the flat TCAS antennas, GPS antennas and, on the belly, the radio altimeter antennas. The VOR/localizer antennas sit on both sides of the fin. The Thales glass cockpit avionics show everything on five large displays.',
  facts: [['Radar', 'Weather radar in the radome'], ['Air data', '2 ADCs + standby, heated pitot probes'], ['Stall protection', 'Stick shaker and stick pusher'], ['Antennas on top', 'VHF 1, TCAS, GPS, ELT'], ['Antennas below', 'VHF 2, transponder, DME, TCAS, radio altimeter, marker'], ['On the fin', 'VOR/localizer'], ['Screens', '5 LCD (2 PFD, 2 MFD, ED)']],
  parts: ['Radar antenna', 'Pitot probes', 'Angle-of-attack sensors', 'Total air temperature probe', 'VHF antennas', 'Transponder and DME antennas', 'TCAS antennas', 'GPS antennas', 'Radio altimeter antennas', 'VOR/localizer antennas']
});
(function () {
  const m = c.m(0x7fd3a8, { metal: 0.5, rough: 0.4 }), mm = c.m(0xc8ced4, { metal: 0.9, rough: 0.2 }), ma = c.m(0xe9ecef, { metal: 0, rough: 0.45 }), mn = c.m(NIGHT, { metal: 0, rough: 0.45 }), mk = c.m(0x2a2e33, { metal: 0.2, rough: 0.6 });
  const dish = new T.CircleGeometry(0.27, 32); dish.rotateY(-PI / 2 + 0.0); dish.translate(0.66, -0.70, 0);
  c.add(dish, m, null, 'Radar antenna'); c.add(rbox(0.22, 0.26, 0.26, 0.05, 0.84, -0.70, 0), c.m(0x5a6068, { metal: 0.6, rough: 0.4 }), null, 'Radar drive');
  SIDES.forEach(side => {
    /* Staurohr: kurzer Mast senkrecht zur Haut, daran das Rohr nach vorn */
    const tp = tOf(1.62, -0.56, side), p0 = fv3(1.62, tp, 0), p1 = fv3(1.62, tp, 0.075);
    c.add(rod(p0, p1, 0.012, 8, 0.009), mm, null, 'Pitot probe', { cast: false });
    c.add(rod(V(p1.x + 0.03, p1.y, p1.z), V(p1.x - 0.17, p1.y, p1.z), 0.011, 8, 0.006), mm, null, 'Pitot probe', { cast: false });
    /* Anstellwinkelgeber: runde Platte mit Fahne */
    const q = fv3(2.3, tOf(2.3, -0.25, side), 0.004);
    c.add(cyl(0.032, 0.032, 0.012, 'z', q.x, q.y, q.z, 14), mm, null, 'Angle-of-attack sensors', { cast: false }); c.add(box(0.075, 0.012, 0.035, q.x + 0.03, q.y, q.z + 0.02 * side), mm, null, 'Angle-of-attack sensors', { cast: false });
    /* Statikdruck-Öffnungen: bündige Platte seitlich an der Nase */
    const st = fv3(2.75, tOf(2.75, -0.48, side), 0.003);
    c.add(cyl(0.045, 0.045, 0.006, 'z', st.x, st.y, st.z, 14), mm, null, 'Static port', { cast: false });
    /* VOR/LOC-Antennen: kurze Blätter beidseits oben an der Seitenflosse */
    const f = finPt(3.45, 0.30, side);
    c.add(rbox(0.34, 0.03, 0.11, 0.012, f[0], f[1], f[2] + 0.05 * side), mn, null, 'VOR/localizer antenna', { cast: false });
  });
  /* Gesamttemperatur-Sonde unter der Nase */
  { const a = fv3(2.05, tOf(2.05, -0.95, 1), 0), b = fv3(2.05, tOf(2.05, -0.95, 1), 0.06);
    c.add(rod(a, b, 0.016, 8, 0.012), mm, null, 'Total air temperature probe', { cast: false }); c.add(box(0.07, 0.03, 0.03, b.x - 0.01, b.y, b.z), mm, null, 'Total air temperature probe', { cast: false }); }
  /* Blattantenne: flache, nach hinten gepfeilte Finne; up = +1 auf dem Rücken, -1 am Bauch */
  const blade = (x, up, h, c0, c1, z) => { const y = (up > 0 ? yOfZ(x, z || 0, true) : yOfZ(x, z || 0, false)) - up * 0.01;
    return gridGeo(range(0, 1, 4), range(0, TAU, 12), (v, a) => { const cc = lerp(c0, c1, v); return [x + 0.55 * h * v + cc / 2 * Math.cos(a), y + up * (h + 0.01) * v, (z || 0) + 0.013 * lerp(1, 0.55, v) * Math.sin(a)]; }); };
  const top = x => FT(x), bot = x => FB(x);
  c.add(blade(6.75, 1, 0.30, 0.30, 0.13), ma, null, 'VHF 1 antenna', { cast: false });
  c.add(blade(9.35, -1, 0.30, 0.30, 0.13), mn, null, 'VHF 2 antenna', { cast: false });
  [[5.45, 0.30], [6.25, -0.30]].forEach(q => c.add(blade(q[0], -1, 0.10, 0.11, 0.06, q[1]), mn, null, 'Transponder antenna', { cast: false }));
  [[7.4, 0.30], [8.2, -0.30]].forEach(q => c.add(blade(q[0], -1, 0.10, 0.11, 0.06, q[1]), mn, null, 'DME antenna', { cast: false }));
  /* TCAS: flache, tropfenförmige Richtantenne oben, kleine unten */
  c.add(sph(1, 5.35, top(5.35) + 0.004, 0, 0.17, 0.022, 0.10, 16, 8), ma, null, 'TCAS antenna', { cast: false });
  c.add(sph(1, 4.6, bot(4.6) - 0.004, 0, 0.14, 0.02, 0.085, 16, 8), mn, null, 'TCAS antenna', { cast: false });
  /* GPS: zwei kleine runde Antennen nebeneinander auf dem Rücken */
  [-0.16, 0.16].forEach(z => c.add(sph(1, 8.1, yOfZ(8.1, z, true) + 0.004, z, 0.065, 0.018, 0.05, 12, 6), ma, null, 'GPS antenna', { cast: false }));
  /* Notsender (ELT): kurzer Stab auf dem Rücken vor dem Rückengrat */
  c.add(rod(V(15.6, yOfZ(15.6, 0.42, true) - 0.01, 0.42), V(15.78, yOfZ(15.6, 0.42, true) + 0.16, 0.46), 0.008, 6, 0.004), mk, null, 'ELT antenna', { cast: false });
  /* Funkhöhenmesser: zwei bündige Platten am Bauch, davor die Marker-Antenne */
  [19.6, 20.5].forEach(x => c.add(rbox(0.20, 0.012, 0.16, 0.005, x, bot(x) - 0.004, 0), mk, null, 'Radio altimeter antenna', { cast: false }));
  c.add(rbox(0.34, 0.012, 0.09, 0.005, 12.4, bot(12.4) - 0.004, 0), mk, null, 'Marker antenna', { cast: false });
  /* ADF: flache Verkleidung am Bauch */
  c.add(sph(1, 17.6, bot(17.6) - 0.004, 0, 0.30, 0.03, 0.13, 16, 8), mn, null, 'ADF antenna', { cast: false });
})();

/* ---------- Aussenlicht ---------- */
c = comp({
  id: 'licht', label: false, name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff4040, recv: true, anchor: [14.9, 2.1, 0.3],
  text: 'The white anti-collision strobe lights sit on top of the fin bullet fairing and under the centre fuselage; a red anti-collision light sits on top of the fuselage just forward of the wing. Position lights: red in the left wing tip, green in the right, white at the aft end of the bullet fairing. In each wing leading edge, just outboard of the nacelle, there are two landing lights: the inboard flare light points down, the outboard approach light points ahead and inward. The taxi light sits on the steerable part of the nose gear. Wing inspection lights on the outboard side of each nacelle illuminate the de-icing boots, engine inspection lights on the fuselage sides illuminate the engines, and logo lights under the stabilisers light the fin.',
  facts: [['Anti-collision, white', 'top of the fin bullet fairing, bottom of the centre fuselage'], ['Anti-collision, red', 'top of the fuselage, just forward of the wing'], ['Position lights', 'wing tips red/green, bullet fairing white (each doubled)'], ['Landing lights', 'flare (inboard) and approach (outboard) in the wing leading edge'], ['Taxi light', 'on the nose gear, steers with it'], ['Wing inspection', 'outboard side of each nacelle'], ['Logo lights', 'under the horizontal stabilisers']],
  parts: ['Anti-collision lights', 'Position lights', 'Approach lights', 'Flare lights', 'Wing inspection lights', 'Engine inspection lights', 'Logo lights']
});
const LIGHTS = [];
(function () {
  const lm = (col, nm, g) => { const m = c.m(col, { glow: col, gi: 0, rough: 0.3 }); c.add(g, m, null, nm, { cast: false }); LIGHTS.push({ m, col, nm }); return m; };
  const mBase = c.m(0x3a3f45, { metal: 0.6, rough: 0.4 }), mLens = c.m(0x1b2229, { metal: 0.85, rough: 0.08, env: 1.1 });
  /* rotes Licht oben, knapp vor dem Flügel; weisse Blitzlichter oben auf der Leitwerksverkleidung und unten am Rumpf */
  c.add(cyl(0.05, 0.06, 0.02, 'y', 11.9, FT(11.9) + 0.006, 0, 14), mBase, null, 'Anti-collision light, red', { cast: false });
  lm(0xff2a20, 'Beacon red (top of fuselage)', sph(0.045, 11.9, FT(11.9) + 0.04, 0, 1.0, 1.0, 1.0));
  lm(0xffffff, 'Strobe upper (bullet fairing)', sph(0.04, 30.5, HT.y(0) + 0.305, 0, 1.5, 0.7, 1));
  c.add(cyl(0.05, 0.06, 0.02, 'y', 15.0, FB(15.0) - 0.006, 0, 14), mBase, null, 'Anti-collision light, lower', { cast: false });
  lm(0xffffff, 'Strobe lower (belly)', sph(0.04, 15.0, FB(15.0) - 0.035, 0, 1.2, 0.8, 1.2));
  /* weisses Positionslicht am Ende der Leitwerksverkleidung */
  lm(0xffffff, 'Position light tail', sph(0.035, LEN - 0.02, HT.y(0), 0, 0.8, 1, 1));
  SIDES.forEach(side => {
    /* Scheinwerfer in der Flügelvorderkante: dunkle Abdeckscheibe, dahinter zwei Lampen */
    const us = range(0, 1, 12), fOf = u => { const w = Math.abs(2 * u - 1); return 0.05 * w * w; };
    c.add(gridGeo(stepsBy(LLT.s0, LLT.s1, 0.15), us, (s, u) => { const f = fOf(u), p = foilPt(W, s, f, u > 0.5, side); return [p[0] - (f < 0.002 ? 0.004 : 0), p[1] + (u > 0.5 ? 0.004 : -0.004) * (f < 0.002 ? 0 : 1), p[2]]; }, { flip: side < 0 }), mLens, null, 'Landing light cover', { cast: false });
    [[LLT.flare, 'Flare lights'], [LLT.appr, 'Approach lights']].forEach(q => { const p = foilPt(W, q[0], 0, true, side); lm(0xfff4d8, q[1], sph(0.075, p[0] + 0.045, p[1] - 0.004, p[2], 0.75, 0.80, 1.25, 16, 10)); });
    /* Flügelbeleuchtung aussen an der Gondel, Triebwerksbeleuchtung an der Rumpfseite */
    { const p = nacPt(XP + 1.05, side > 0 ? 0.42 : PI - 0.42, ZN * side, 0.004); lm(0xe8f4ff, 'Wing inspection lights', sph(0.04, p[0], p[1], p[2], 1.2, 1, 0.35)); }
    { const p = fv3(10.45, tOf(10.45, 0.78, side), 0.004); lm(0xe8f4ff, 'Engine inspection lights', sph(0.035, p.x, p.y, p.z, 1.2, 1, 0.4)); }
    /* Logolichter bündig unten an der Höhenflosse */
    { const p = foilPt(HT, 0.95, 0.32, false, side); lm(0xffffff, 'Logo lights', sph(0.045, p[0], p[1] - 0.002, p[2], 1.3, 0.25, 1)); }
  });
})();
