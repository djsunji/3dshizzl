/* ====================== ANTENNEN, ABLEITER, ABLAUFMASTEN ======================
   Kleinteile der Aussenhaut, die auf jedem Foto einer 747-8 zu sehen sind. Lage nach Fotos der 747-8 Intercontinental geschätzt
   (Boeing nennt dafür im Flughafenhandbuch keine Masse): Schwertantennen für Sprechfunk oben und unten auf der Rumpfmitte,
   flache Haube der Satellitenantenne auf dem Buckel, kurze Schwerter für Transponder und DME unter dem Bug, Ablaufmasten unter
   dem Bauch und Entladerstäbe (static dischargers) an den festen Hinterkanten von Flügelspitze, Höhen- und Seitenleitwerk. */
c = comp({
  id: 'antennen', name: 'Antennas and static dischargers', short: 'Antennas', cat: 'Avionics and lights', ata: '23', color: 0xf0c674, cast: true, anchor: [20.8, 4.75, 0],
  text: 'Blade antennas on the top and bottom of the fuselage serve the three VHF radios; the lower ones keep contact on the ground, the upper ones are free of shadowing in flight. The flat fairing on the hump covers the satellite antenna (SATCOM) for voice and data over the oceans. Short blades under the nose belong to the transponders, TCAS and DME. Static dischargers on the trailing edges of the wingtips and the tail bleed off the charge the airframe picks up in precipitation, so that it does not disturb the radios. Drain masts under the belly let waste water from the galleys and washbasins run off; they are heated.',
  facts: [['VHF', '3 radios, blade antennas top and bottom'], ['SATCOM', 'flat antenna on the upper deck'], ['Transponder, TCAS, DME', 'short blades and plates, top and bottom'], ['Static dischargers', 'on wingtips, stabilizer and fin'], ['Drain masts', '2, electrically heated']],
  parts: ['VHF blade antennas', 'SATCOM antenna fairing', 'Transponder and DME antennas', 'TCAS antennas', 'Static dischargers', 'Drain masts']
});
(function () {
  const mW = c.m(0xf2f3f4, paint({ side: T.DoubleSide })), mN = c.m(NIGHT, paint({ side: T.DoubleSide })), mD = c.m(0x1c1e21, { metal: 0.2, rough: 0.7 }), mG = c.m(0xb9bec3, { metal: 0.6, rough: 0.4 });
  /* Schwert auf der Rumpfmitte: x = Vorderkante am Fuss, up = +1 oben, -1 unten; h Höhe, ch Tiefe am Fuss, sw Pfeilung der Spitze nach hinten */
  function blade(x, up, h, ch, sw, th) {
    const yb = (up > 0 ? FT(x + ch / 2) : FB(x + ch / 2)) - up * 0.03;
    return gridGeo(range(0, 1, 6), range(0, 1, 12), (v, a) => {
      const u = 0.5 * (1 - Math.cos(TAU * a)), k = 1 - 0.45 * v, top = v > 0.999 ? 0 : 1;
      return [x + sw * v + u * ch * k, yb + up * (0.03 + h) * v, (th || 0.018) * Math.sin(TAU * a) * k * top];
    }, { flip: up < 0 });
  }
  const top = [], bot = [];
  [[14.2, 1], [31.5, 1]].forEach(q => top.push(blade(q[0], 1, 0.36, 0.34, 0.22)));
  [[21.5, -1], [47.6, -1]].forEach(q => bot.push(blade(q[0], -1, 0.36, 0.34, 0.22)));
  c.add(merge(top), mW, null, 'VHF blade antennas'); c.add(merge(bot), mN, null, 'VHF blade antennas');
  /* Transponder und DME: kurze Schwerter unter dem Bug, links und rechts der Mitte */
  const small = [];
  [[8.9, 0.35], [8.9, -0.35], [10.3, 0.3], [10.3, -0.3]].forEach(q => { const g = blade(q[0], -1, 0.10, 0.12, 0.04, 0.008); g.translate(0, yOfZ(q[0], q[1], false) - FB(q[0] + 0.06), q[1]); small.push(g); });
  c.add(merge(small), mN, null, 'Transponder and DME antennas');
  /* TCAS: flache Platten oben auf dem Buckel und unter dem Bug */
  c.add(merge([rbox(0.34, 0.03, 0.22, 0.012, 9.2, FT(9.2) + 0.005, 0), rbox(0.34, 0.03, 0.22, 0.012, 12.2, FB(12.2) - 0.005, 0)]), mD, null, 'TCAS antennas', { cast: false });
  /* SATCOM: flache, lange Haube auf dem Scheitel des Buckels */
  { const X0 = 19.6, L = 2.3, g = gridGeo(range(0, 1, 24), range(-1, 1, 12), (u, v) => { const x = X0 + u * L, e = Math.pow(Math.sin(PI * u), 0.55), z = v * 0.36 * e, h = 0.13 * e * Math.pow(Math.max(0, 1 - v * v), 0.6); return [x, yOfZ(x, z, true) - 0.01 + h, z]; }, { flip: true });
    c.add(g, mW, null, 'SATCOM antenna fairing'); }
  /* Ablaufmasten unter dem Bauch (vorn und hinten), schräg nach hinten */
  c.add(merge([[17.6, 0.5], [56.9, -0.4]].map(q => { const g = blade(q[0], -1, 0.24, 0.16, 0.16, 0.014); g.translate(0, yOfZ(q[0], q[1], false) - FB(q[0] + 0.08), q[1]); return g; })), mG, null, 'Drain masts');
  /* Entladerstäbe: dünne Stäbe an den festen Hinterkanten, zeigen nach hinten */
  const wick = (p, L) => rod(p, V(p.x + L, p.y - 0.01, p.z), 0.006, 5, 0.003);
  const WK = [], HK = [], VK = [];
  SIDES.forEach(side => {
    [RAKE + 0.5, RAKE + 1.1, RAKE + 1.7, TIP - 0.25].forEach(s => WK.push(wick(sideV(fv(W, s, 0.995, 0), side), 0.24)));
    WK.push(wick(sideV(fv(W, TIP - 0.01, 0.9, 0), side), 0.22));
    [HT_TIP - 0.05, HT_TIP - 0.3].forEach((s, i) => HK.push(wick(sideV(fv(HT, s, i ? 0.999 : 0.85, 0), side), 0.22)));
  });
  [VT.H - 0.08, VT.H - 0.3].forEach(h => { const p = foilPt(VT, h, 0.999, 0); VK.push(wick(V(p[0], p[1], p[2]), 0.22)); });
  c.add(merge(WK.concat(VK)), mD, null, 'Static dischargers', { cast: false });
  /* die Stäbe am Höhenleitwerk trimmen mit: eigene Gruppe am Leitwerk, sichtbar wie dieses Bauteil */
  const hg = new T.Group(), own = c.g; Object.defineProperty(hg, 'visible', { get: () => own.visible, set: () => {} }); THS.inner.add(hg);
  c.add(merge(HK), mD, hg, 'Static dischargers', { cast: false });
})();
