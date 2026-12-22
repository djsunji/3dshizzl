/* ====================== ANTENNEN, ENTLADER, DRAINMASTEN ====================== */
/* Lage nach Airbus «Antennas and Probes – Location» (AC A380, Bild 2-11-0), aus der Seitenansicht abgegriffen (8,7 Pixel je Meter bei
   110 dpi, also auf rund ±0,3 m): oben GPS 1/2, TCAS 1/2, VHF 1, SATCOM, ADF 1/2, VHF 3 und ELT; unten TCAS 1/2, DME 1/2, Marker, VHF 2
   und die Radarhöhenmesser hinter der Bauchverkleidung. HF sitzt in der Vorderkante der Seitenflosse, VOR in ihrer Spitze, Localizer und
   Gleitweg hinter dem Radom: von aussen sieht man davon nichts. */
c = comp({
  id: 'antennen', name: 'Antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '23/34', color: 0x7ee0c2, cast: true, anchor: [15.4, 4.75, 0.1],
  text: 'The antennas sit along the top and bottom of the fuselage. Blade antennas serve the three VHF radios: VHF 1 and VHF 3 on top, VHF 2 below, so that at least one always has a clear view of the ground station. The flat SATCOM antenna on top points at the satellites; GPS antennas need a clear view upwards too. TCAS has one directional antenna on top and one below. DME, marker and radio altimeter antennas look down and therefore sit on the belly. The HF antenna is built into the leading edge of the fin, the VOR antenna into its tip; localizer and glide slope antennas sit behind the radome.',
  facts: [['VHF', '3 blade antennas: 2 on top, 1 below'], ['HF', 'in the fin leading edge'], ['SATCOM', 'flat antenna on top of the fuselage'], ['GPS', '2 antennas on top'], ['TCAS', 'top and bottom, 2 each'], ['Radio altimeters', '3, antennas under the aft fuselage'], ['VOR / LOC / glide slope', 'fin tip / behind the radome']],
  parts: ['VHF blade antennas', 'SATCOM antenna', 'GPS and TCAS antennas', 'ADF antennas', 'DME and marker antennas', 'Radio altimeter antennas', 'ELT antenna', 'Drain masts']
});
(function () {
  const mW = c.m(0xf1f2f3, paint({ side: T.DoubleSide })), mG = c.m(0xb9bfc5, { metal: 0.3, rough: 0.5 }), mD = c.m(NIGHT, paint({ side: T.DoubleSide }));
  const yTop = x => FT(x), yBot = x => FB(x);
  /* Schwertantenne: gepfeiltes, dünnes Blatt; up = +1 auf dem Rücken, -1 am Bauch */
  const blade = (x, up, h, ch) => {
    const secs = range(0, 1, 10).map(u => { const k = Math.pow(Math.sin(PI * Math.min(1, 0.04 + u * 0.96) * 0.5 + (u > 0.5 ? (u - 0.5) * PI : 0) * 0), 0.6) * (1 - 0.82 * Math.pow(Math.max(0, u - 0.25) / 0.75, 1.6));
      const xx = x + ch * (u - 0.3), base = (up > 0 ? yTop(xx) : yBot(xx)) - up * 0.02, tip = base + up * (0.02 + h * clamp(k, 0.02, 1));
      return { x: xx, y0: Math.min(base, tip), y1: Math.max(base, tip), w: 0.008 + 0.022 * Math.sin(PI * clamp(u, 0.02, 0.98)) }; });
    return loft(secs, 2.2, 10);
  };
  const puck = (x, up, r, h, z) => { const zz = z || 0, y = up > 0 ? yOfZ(x, zz, true) : yOfZ(x, zz, false); return cyl(r * 0.8, r, h, 'y', x, y + up * (h / 2 - 0.01), zz, 20); };
  const plate = (x, up, l, w, h) => rbox(l, h, w, h * 0.45, x, (up > 0 ? yTop(x) : yBot(x)) + up * (h / 2 - 0.012), 0);
  const hump = (x, l, w, h) => loft(range(0, 1, 14).map(u => { const k = Math.pow(Math.sin(PI * clamp(u, 0.01, 0.99)), 0.55), xx = x + l * (u - 0.5); return { x: xx, y0: yTop(xx) - 0.03, y1: yTop(xx) + h * k, w: 0.02 + w * k }; }), 2.6, 16);
  c.add(merge([blade(15.4, 1, 0.40, 0.50), blade(31.3, 1, 0.40, 0.50)]), mW, null, 'VHF blade antennas'); c.add(blade(16.6, -1, 0.40, 0.50), mD, null, 'VHF blade antennas');
  c.add(hump(17.9, 1.9, 0.42, 0.16), mW, null, 'SATCOM antenna');
  c.add(merge([puck(8.5, 1, 0.07, 0.035), puck(9.1, 1, 0.07, 0.035), plate(11.4, 1, 0.34, 0.20, 0.035), plate(13.2, 1, 0.34, 0.20, 0.035)]), mG, null, 'GPS and TCAS antennas'); c.add(merge([plate(9.2, -1, 0.34, 0.20, 0.035), plate(11.4, -1, 0.34, 0.20, 0.035)]), mD, null, 'GPS and TCAS antennas');
  c.add(merge([plate(28.8, 1, 0.62, 0.30, 0.04), plate(30.2, 1, 0.62, 0.30, 0.04)]), mW, null, 'ADF antennas');
  c.add(merge([blade(10.1, -1, 0.13, 0.22), blade(12.5, -1, 0.13, 0.22), plate(15.9, -1, 0.5, 0.16, 0.03)]), mD, null, 'DME and marker antennas');
  c.add(merge([48.3, 48.8, 49.6, 50.1, 50.9, 51.4].map(x => plate(x, -1, 0.26, 0.20, 0.022))), mG, null, 'Radio altimeter antennas');
  c.add(blade(52.8, 1, 0.16, 0.24), mD, null, 'ELT antenna');
  c.add(merge([blade(14.6, -1, 0.24, 0.30), blade(55.4, -1, 0.24, 0.30)]), mD, null, 'Drain masts');
})();
/* Statische Entlader: dünne Stäbe an den Hinterkanten von Querrudern, Flügelspitzen, Höhen- und Seitenruder. Sie geben die elektrische
   Aufladung des Flugzeugs still an die Luft ab, damit der Funk nicht gestört wird. Sie hängen an den Rudern und schlagen mit aus. */
(function () {
  const wick = p => rod(V(p[0] - 0.03, p[1], p[2]), V(p[0] + 0.24, p[1] - 0.012, p[2]), 0.006, 5, 0.003);
  const mk = cc => cc.m(0x23272c, { metal: 0.3, rough: 0.6 });
  { const cc = byId.querruder, m = mk(cc);
    AIL_S.forEach((r, i) => SIDES.forEach((side, k) => { const ss = stepsBy(r[0] + 0.5, r[1] - 0.4, 1.3), g = merge(ss.map(s => wick(foilPt(W, s, 1, 0)))); cc.add(sideGeo(g, side), m, ANIM.ail[i * 2 + k].inner, 'Static dischargers', { cast: false }); })); }
  { const cc = byId.fluegelspitze, m = mk(cc), y0 = W.yr(TIP), g = merge([[52.05, y0 + 0.30, TIP], [51.2, y0 + 1.2, TIP], [51.72, y0 - 0.25, TIP], [51.25, y0 - 1.03, TIP]].map(wick));
    SIDES.forEach(side => cc.add(sideGeo(g, side), m, null, 'Static dischargers', { cast: false })); }
  { const cc = byId.hoehenruder, m = mk(cc);
    [[2.4, 3.5, 4.6], [6.5, 8.2, 9.9, 11.6, 13.3, 14.3]].forEach((ss, i) => SIDES.forEach((side, k) => cc.add(sideGeo(merge(ss.map(s => wick(foilPt(HT, s, 1, 0)))), side), m, ANIM.elev[i * 2 + k].inner, 'Static dischargers', { cast: false }))); }
  { const cc = byId.seitenruder, m = mk(cc);
    [[1.6, 3.4, 5.2, 6.8], [8.2, 10.0, 11.8, 13.4]].forEach((hs, i) => cc.add(merge(hs.map(h => wick(foilPt(VT, h, 1, 0)))), m, ANIM.rud[i].inner, 'Static dischargers', { cast: false })); }
})();
