/* ====================== ANTENNEN, ENTLADER, LUFTEIN- UND AUSLÄSSE ====================== */
/* Kleinteile der Aussenhaut. Lage nach Fotos und den Airbus-Ansichten geschätzt (auf einige Dezimeter genau); Formen vereinfacht. */
c = comp({
  id: 'antennen', name: 'Antennas and static dischargers', short: 'Antennas', cat: 'Avionics and lights', ata: '23', color: 0xf2b45a, cast: true, anchor: [13, 3.5, 0.3],
  text: 'Most antennas sit on the centre line of the fuselage. Blade antennas serve VHF radio (VHF 1 on top, VHF 2 and 3 below), smaller blades below the fuselage serve the transponder and the DME. Flat plates on top and bottom belong to TCAS, small discs on top receive GPS, and the flat fairing on the crown aft of the wing covers the steerable SATCOM antenna. The radio altimeter antennas look down from the aft belly; the HF antenna is built into the leading edge of the fin, the VOR and localizer antennas into fin tip and radome. In flight the airframe charges up by friction with particles (precipitation static). The thin static dischargers at the trailing edges of wing tips, ailerons, elevators and rudder bleed this charge off quietly, so it does not disturb radio reception; strips on the radome lead lightning current around the radar.',
  facts: [['VHF', '3 blade antennas (1 top, 2 bottom)'], ['TCAS', 'directional antennas top and bottom'], ['GPS', '2 antennas on the crown'], ['SATCOM', 'steerable antenna under a flat fairing on the crown'], ['Radio altimeter', 'antennas on the aft belly'], ['HF', 'in the fin leading edge'], ['Static dischargers', 'at the trailing edges of wing tips and control surfaces']],
  parts: ['VHF antennas', 'TCAS antennas', 'GPS antennas', 'SATCOM fairing', 'ATC and DME antennas', 'Radio altimeter antennas', 'Static dischargers', 'Radome lightning strips', 'Drain masts']
});
/* Stabentlader: dünner Stab mit Spitze, zeigt in Strömungsrichtung nach hinten */
function wick(P, dir, len) { const d = dir.clone().normalize(), a = P.clone().addScaledVector(d, 0.03), b = P.clone().addScaledVector(d, len || 0.30); return merge([rod(P.clone().addScaledVector(d, -0.04), a, 0.014, 6), rod(a, b, 0.008, 5, 0.004)]); }
(function () {
  const mW = c.m(0xf4f5f6, paint({ side: T.DoubleSide })), mN = c.m(NIGHT, paint({ side: T.DoubleSide })), mD = c.m(0x15181c, { metal: 0.3, rough: 0.6 }), mG = c.m(0xcfd4d9, { metal: 0.3, rough: 0.5 });
  mD.userData.noHi = true;
  const W_ = [], N_ = [], D_ = [], G_ = [];
  /* Blattantenne auf dem Rumpfscheitel (up = 1) oder am Kiel (up = -1): gepfeilte, zugespitzte Flosse */
  const blade = (x, up, h, ch, sw, th) => {
    const y0 = up > 0 ? FT(x + ch / 2) - 0.02 : FB(x + ch / 2) + 0.02, loop = range(0, TAU, 10);
    return gridGeo(range(0, 1, 4), loop, (v, a) => { const cc = ch * (1 - 0.45 * v), xm = x + ch / 2 + sw * v * h; return [xm - Math.cos(a) * cc / 2, y0 + up * v * (h + 0.02), Math.sin(a) * (th || 0.022) * (1 - 0.5 * v) * (0.55 + 0.45 * Math.cos(a))]; }, { flip: up < 0 });
  };
  /* flache Platte auf der Haut (Scheitel oder Kiel) */
  const plate = (x0, x1, hz, up, off) => gridGeo(stepsBy(x0, x1, 0.15), range(-1, 1, 4), (x, k) => { const z = hz * k * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)), 4)) * 0.6 + 0.4), p = fpt(x, tOfZ(x, z, up), off + 0.6 * off * (1 - k * k)); return p; });
  /* Rumpfscheitel */
  W_.push(blade(12.6, 1, 0.34, 0.34, 0.55));                                    // VHF 1
  W_.push(plate(8.3, 8.75, 0.16, true, 0.03), plate(56.0, 56.3, 0.10, true, 0.02));   // TCAS oben
  [15.2, 16.0].forEach((x, i) => W_.push(lathe([[0.001, 0.035], [0.05, 0.03], [0.075, 0.012], [0.08, 0]], 14).translate(x, yOfZ(x, i ? 0.3 : -0.3, true) - 0.004, i ? 0.3 : -0.3)));   // GPS
  /* SATCOM: flache Haube auf dem Scheitel hinter dem Flügel */
  W_.push(gridGeo(range(0, 1, 18), range(-1, 1, 10), (u, k) => { const x = 44.2 + 2.1 * u, hw = 0.42 * Math.pow(Math.sin(PI * clamp(u, 0.001, 0.999)), 0.45), z = hw * k, hgt = 0.17 * Math.pow(Math.sin(PI * u), 0.6) * Math.pow(Math.max(0, 1 - k * k), 0.6); return fpt(x, tOfZ(x, z, true), hgt - 0.004); }));
  W_.push(blade(52.9, 1, 0.16, 0.42, 1.4, 0.016));                              // Notsender (ELT)
  /* Kiel: vor der Bauchverkleidung weisser, dahinter nachtblauer Lack */
  N_.push(blade(16.9, -1, 0.34, 0.34, 0.55), blade(45.2, -1, 0.34, 0.34, 0.55));   // VHF 2 und 3
  [9.6, 13.9, 19.2, 47.3].forEach(x => N_.push(blade(x, -1, 0.11, 0.16, 0.6, 0.012)));   // ATC, DME
  N_.push(plate(8.2, 8.65, 0.16, false, 0.03));                                 // TCAS unten
  [[50.4, 0.22], [50.4, -0.22], [51.6, 0.22], [51.6, -0.22]].forEach(q => D_.push(gridGeo([q[0] - 0.14, q[0] + 0.14], [q[1] - 0.10, q[1] + 0.10], (x, z) => fpt(x, tOfZ(x, z, false), 0.006))));   // Funkhöhenmesser
  [15.6, 48.6].forEach(x => G_.push(blade(x, -1, 0.24, 0.20, 0.9, 0.018)));        // Ablaufmasten
  /* Blitzableiterstreifen auf dem Radom */
  for (let i = 0; i < 6; i++) { const t = i / 6 * TAU + 0.5; G_.push(gridGeo(stepsBy(0.05, 0.98, 0.06), [-1, 1], (x, k) => fpt(x, t + k * 0.011 / Math.max(0.2, sec(x).w), 0.003))); }
  /* Stauluft der Klimapacks: zwei Einläufe vorn unten in der Bauchverkleidung, Auslässe dahinter; Abluftventile am Rumpf */
  SIDES.forEach(side => {
    D_.push(gridGeo(range(0, 1, 6), range(-1, 1, 4), (u, k) => FAIR.under(22.3 + 1.25 * u, (1.05 + k * (0.10 + 0.20 * u)) * side, 0.006)));
    D_.push(gridGeo(range(0, 1, 4), range(-1, 1, 3), (u, k) => FAIR.under(26.2 + 0.85 * u, (1.75 + k * 0.33) * side, 0.006)));
    for (let i = 0; i < 4; i++) G_.push(gridGeo([0, 1], [-1, 1], (u, k) => FAIR.under(26.32 + 0.2 * i + 0.03 * u, (1.75 + k * 0.33) * side, 0.012 + 0.02 * u)));
  });
  [[9.9, 10.35, -2.35, -1.95, 1], [50.9, 51.35, -1.75, -1.35, -1]].forEach(q => D_.push(gridGeo([q[0], q[1]], range(0, 1, 3), (x, v) => fpt(x, lerp(tOf(x, q[2], q[4]), tOf(x, q[3], q[4]), v), 0.006))));
  c.add(merge(W_), mW, null, 'Antennas on the crown'); c.add(merge(N_), mN, null, 'Antennas below the fuselage'); c.add(merge(D_), mD, null, 'Air inlets, outlets and flush antennas', { cast: false }); c.add(merge(G_), mG, null, 'Drain masts and lightning strips', { cast: false });
  /* Stabentlader an festen Teilen: Flügelspitzen und Flossenspitze */
  const mS = c.m(0x1a1c1f, { metal: 0.2, rough: 0.6 }), S_ = [];
  SIDES.forEach(side => {
    [0.12, 0.30, 0.48, 0.66, 0.84].forEach(u => { const s = lerp(TIPS, TIP, u); S_.push(wick(sideV(fv(W, s, 1, 0), side), V(1, 0, 0))); });
    S_.push(wick(sideV(fv(W, TIP - 0.03, 0.85, 0), side), V(1, 0.25, 0), 0.26));
  });
  S_.push(wick(fv(VT, VT.H - 0.06, 0.97, 0), V(1, 0.1, 0)), wick(fv(VT, VT.H - 0.30, 1, 0), V(1, 0, 0)));
  c.add(merge(S_), mS, null, 'Static dischargers', { cast: false });
  /* Stabentlader an beweglichen Flächen: gehören zu deren Gelenken und schlagen mit aus */
  const mov = (id, parent, G) => { const k = byId[id], m = k.m(0x1a1c1f, { metal: 0.2, rough: 0.6 }); k.add(merge(G), m, parent, 'Static dischargers', { cast: false }); };
  AIL_S.forEach((r, i) => SIDES.forEach((side, j) => mov('querruder', ANIM.ail[i * 2 + j].inner, [0.25, 0.75].map(u => wick(sideV(fv(W, lerp(r[0], r[1], u), 1, 0), side), V(1, 0, 0))))));
  SIDES.forEach((side, j) => mov('hoehenruder', ANIM.elev[j].inner, [3.4, 5.2, 7.0, 8.5].map(s => wick(sideV(fv(HT, s, 1, 0), side), V(1, 0, 0)))));
  mov('seitenruder', ANIM.rud[0].inner, [3.2, 5.0, 6.8, 8.4].map(h => wick(fv(VT, h, 1, 0), V(1, 0, 0))));
  mov('hoehenleitwerk', THS.inner, SIDES.map(side => wick(sideV(fv(HT, HT_TIP - 0.08, 0.9, 0), side), V(1, 0, 0.35 * side))));
})();
