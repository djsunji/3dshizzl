/* Piper Seneca V, Teil 30: Flugzeugsysteme. Kraftstoff mit Crossfeed, Einspritzung, Schmierung, Elektrik, Fahrwerkshydraulik, Bremsen, Steuerung, Pitot-Statik,
   Unterdruck mit Enteisungsmatten, Heizung, Lichter und Antennen. Leitungsführung schematisch.
   Strömungspunkte laufen nur, wenn im Zustand E wirklich etwas fliesst. Bei Teilen in ENG bekommt on(e) den jeweiligen Motor (links oder rechts). */
const Wp = (z, xc, k) => wingPt(z, xc, false, k == null ? 0.45 : k);          // Punkt im Flügel, zwischen Sehne und Unterseite
const gp = (px, py) => V(PANEL.x, PANEL.y + PANEL.h / 2 - py / PANEL.cv.height * PANEL.h, -PANEL.w / 2 + px / PANEL.cv.width * PANEL.w);
const GP = { asi: gp(200, 175), ai: gp(380, 175), alt: gp(560, 175), tc: gp(200, 350), dg: gp(380, 350), vsi: gp(560, 350) };
const BUS = V(0.50, 1.06, -0.36), HYD = V(0.98, 0.92, -0.26), BATP = V(1.02, 0.98, 0.27);
const FLR = 0.855;                                       // Leitungshöhe unter dem Kabinenboden

/* ---------- Kraftstoff: je Flügel zwei verbundene Tanks aussen am Motor, Wählventil, elektrische Pumpe, Querleitung ---------- */
const P_TANKS = part('tanks', 'fuel'), P_VENT = part('fuel-vents', 'fuel'), P_FLINE = part('fuel-lines', 'fuel'), P_FVALVE = part('fuel-valves', 'fuel'), P_XFEED = part('crossfeed-line', 'fuel'), P_AUX = part('aux-fuel-pumps', 'fuel'), P_STRAIN = part('fuel-strainers', 'fuel');
const TANKLIQ = {}, FV = s => V(-0.06, Wp(s * 1.30, 0.12).y + 0.02, s * 1.30);
const eng = s => E.e[s < 0 ? 0 : 1], draws = e => e.press && (e.rpm > 60 || e.pump) && e.mix > 0.05;
const fromTank = s => { const o = eng(s), p = eng(-s); return (o.sel === 'ON' && draws(o)) || (p.sel === 'XFEED' && draws(p)); }, frate = e => 0.35 + e.ff / 14;
(function () {
  const ring = (z, k) => { const r = [], n = 6; for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(0.355, 0.05, i / n), true, k)); for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(0.05, 0.355, i / n), false, k)); return r; };
  const shell = M(SYS.fuel, { roughness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
  [1, -1].forEach(s => {
    TANKLIQ[s] = [];
    [[2.44, 3.62], [3.70, 5.10]].forEach(q => {
      P_TANKS.g.add(mesh(loft([ring(s * q[0], 0.88), ring(s * q[1], 0.88)], { capA: true, capB: true }), shell)); const g = loft([ring(s * (q[0] + 0.01), 0.84), ring(s * (q[1] - 0.01), 0.84)], { capA: true, capB: true }); g.computeBoundingBox();
      const m = mesh(g, MAT.tank); m.userData.keep = true; m.userData.y0 = g.boundingBox.min.y; m.renderOrder = 2; P_TANKS.g.add(m); TANKLIQ[s].push(m);
    });
    P_TANKS.g.add(rod(Wp(s * 3.6, 0.2, 0.6), Wp(s * 3.72, 0.2, 0.6), 0.014, MAT.s_fuel, 10)); const cap = wingPt(s * 4.9, 0.2, true, 1); P_TANKS.g.add(rod(cap, cap.clone().add(V(0, 0.012, 0)), 0.042, MAT.red, 18));
    const v = FV(s), out = Wp(s * 2.46, 0.3, 0.6), on = () => fromTank(s), r = () => frate(eng(s).sel === 'ON' ? eng(s) : eng(-s));
    pipe(P_FLINE, [out, Wp(s * 2.2, 0.34, 0.3), Wp(s * 1.6, 0.34, 0.3), Wp(s * 1.42, 0.2, 0.3), v.clone().add(V(0, 0, s * 0.03))], 0.0075, MAT.s_fuel, { rad: 0.05, flow: { col: SYS.fuel, v: 0.5, on: on, rate: r } });
    P_FVALVE.g.add(box(0.07, 0.06, 0.07, MAT.brass, v.x, v.y, v.z), rod(v, v.clone().add(V(0, 0.055, 0)), 0.012, MAT.red, 10));
    /* Ventil → Filter → elektrische Pumpe in der Gondel → Brandschott */
    const st = V(0.0, 0.94, s * 1.62), ax = V(-0.12, 1.02, s * 1.78), fw = V(0.02, 1.06, s * 1.80), feed = () => draws(eng(s)), rr = () => frate(eng(s));
    pipe(P_FLINE, [v.clone().add(V(0.02, 0, s * 0.03)), V(0.01, v.y, s * 1.45), st], 0.0075, MAT.s_fuel, { rad: 0.03, flow: { col: SYS.fuel, v: 0.5, on: feed, rate: rr } }); pipe(P_FLINE, [st, V(-0.10, 0.96, s * 1.66), V(-0.24, 1.02, s * 1.74), ax.clone().add(V(-0.07, 0, 0))], 0.0075, MAT.s_fuel, { rad: 0.03, flow: { col: SYS.fuel, v: 0.5, on: feed, rate: rr } }); pipe(P_FLINE, [ax.clone().add(V(0.07, 0, 0)), fw], 0.0075, MAT.s_fuel, { flow: { col: SYS.fuel, v: 0.5, on: feed, rate: rr } });
    P_STRAIN.g.add(rod(st.clone().add(V(0, 0.03, 0)), st.clone().add(V(0, -0.05, 0)), 0.028, MAT.s_fuel, 16), rod(st.clone().add(V(0, -0.05, 0)), st.clone().add(V(0, -0.075, 0)), 0.006, MAT.brass, 8)); P_AUX.g.add(rod(ax.clone().add(V(-0.075, 0, 0)), ax.clone().add(V(0.045, 0, 0)), 0.032, MAT.dark, 16), rod(ax.clone().add(V(0.045, 0, 0)), ax.clone().add(V(0.075, 0, 0)), 0.026, MAT.s_elec, 14));
    /* Belüftung unter dem Flügel, beheizungsfrei zurückgesetzt */
    const vt = wingPt(s * 5.0, 0.30, false, 1); pipe(P_VENT, [wingPt(s * 5.05, 0.1, true, 0.7), Wp(s * 5.05, 0.3, 0.4), vt, vt.clone().add(V(-0.02, -0.05, 0)), vt.clone().add(V(0.03, -0.06, 0))], 0.005, MAT.s_air, { rad: 0.02 });
    pipe(P_VENT, [wingPt(s * 3.5, 0.08, true, 0.7), wingPt(s * 4.4, 0.08, true, 0.7), wingPt(s * 5.05, 0.1, true, 0.7)], 0.005, MAT.s_air, { rad: 0.05 });
  });
  const a = FV(-1), b = FV(1), P = [a, V(-0.10, a.y, -0.75), V(-0.10, FLR, -0.45), V(-0.10, FLR, 0.45), V(-0.10, b.y, 0.75), b];
  /* zwei Wege in derselben Leitung, je nachdem welcher Motor quer versorgt wird */
  const xf = i => () => E.e[i].sel === 'XFEED' && draws(E.e[i]); pipe(P_XFEED, P, 0.0075, MAT.s_fuel, { rad: 0.06, flow: { col: SYS.fuel, v: 0.5, on: xf(1), rate: () => frate(E.e[1]) } }); flow(rline(P.slice().reverse(), 0.06), { part: P_XFEED, col: SYS.fuel, size: 0.0117, v: 0.5, on: xf(0), rate: () => frate(E.e[0]) });
})();
/* Füllstand zeigen: f von 0 bis 1 */
function setTank(s, f) { TANKLIQ[s].forEach(m => { const k = clamp(f, 0.02, 1); m.scale.y = k; m.position.y = m.userData.y0 * (1 - k); }); }

/* ---------- Einspritzung am Motor ---------- */
const P_THR = epart('throttle-valve', 'fuel', { exHide: true }), P_SERVO = epart('fuel-control-unit', 'fuel', { exHide: true }), P_FDIV = epart('flow-divider', 'fuel', { ex: [0, 0.18, 0] }), P_INJ = epart('injector-lines', 'fuel', { exHide: true }), P_ENGFUEL = epart('engine-fuel-lines', 'fuel', { exHide: true });
const throttlePlate = new T.Group();
(function () {
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.8, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide }), F = o => Object.assign({ col: SYS.fuel, v: 0.5, on: draws, rate: frate }, o || {}), m = MIX0, burn = e => e.ff > 0.3;
  throttlePlate.position.copy(m); throttlePlate.add(mesh(new T.CylinderGeometry(0.029, 0.029, 0.003, 24), MAT.brass)); P_THR.g.add(throttlePlate, rod(V(m.x, m.y, m.z - 0.045), V(m.x, m.y, m.z + 0.045), 0.004, MAT.steel, 6), mesh(revolve([[0.031, -0.045], [0.031, 0.05], [0.037, 0.05], [0.037, -0.045]], { axis: 'x', seg: 24 }), see, m.x, m.y, m.z));
  const fc = V(m.x + 0.01, m.y + 0.065, m.z + 0.03); P_SERVO.g.add(box(0.075, 0.05, 0.05, MAT.alu, fc.x, fc.y, fc.z), rod(fc.clone().add(V(0, 0, 0.025)), fc.clone().add(V(0, 0, 0.045)), 0.02, MAT.alu, 14));
  const D = V(0.61, 0.13, 0); exNode(P_FDIV.g, P_FDIV.ex).add(mesh(revolve([[0, 0.108], [0.026, 0.108], [0.026, 0.138], [0.012, 0.15], [0, 0.15]], { seg: 18 }), MAT.brass, D.x, 0, 0));
  pipe(P_ENGFUEL, [V(-0.13, -0.18, 0.10), V(-0.06, -0.17, 0.02), V(0.08, -0.13, -0.05), V(0.165, -0.11, -0.072)], 0.007, MAT.s_fuel, { rad: 0.04, flow: F() }); pipe(P_ENGFUEL, [V(0.19, -0.11, -0.10), V(0.24, -0.20, -0.14), V(0.27, -0.24, 0.05), V(0.22, -0.12, 0.23), fc], 0.007, MAT.s_fuel, { rad: 0.04, flow: F() });
  pipe(P_ENGFUEL, [fc.clone().add(V(-0.02, 0.02, 0)), V(0.12, 0.06, 0.18), V(0.27, 0.15, 0.10), V(0.5, 0.135, 0.02), D], 0.005, MAT.s_fuel, { rad: 0.05, flow: F({ on: burn }) });
  for (let c = 0; c < EN.n; c++) { const N = cylWorld(c, V(-PORTX, -0.095, 0.312)), sd = EN.side[c], t = cylWorld(c, V(-0.088, 0, 0)).x; pipe(P_INJ, [D, V(t, 0.13, sd * 0.08), V(t, 0.10, sd * 0.24), V(t, -0.05, sd * 0.33), N], 0.0032, MAT.s_fuel, { rad: 0.04, flow: F({ gap: 0.06, on: burn }) }); P_INJ.g.add(rod(N, N.clone().add(V(0, 0.018, 0)), 0.007, MAT.brass, 8)); }
})();

/* ---------- Strömungen von Luft und Abgas ---------- */
(function () {
  const air = e => e.rpm > 150, ar = e => 0.3 + 1.3 * e.map / 38 * e.rpm / 2600 * 1.3, F = (p, P, o) => flow(P, Object.assign({ part: p, col: SYS.air, size: 0.012, gap: 0.08, v: 1.0, on: air, rate: ar }, o || {}));
  F(P_CDUCT, [V(0.30, -0.06, -0.33)].concat(P_CDUCT.a), { gap: 0.09 }); F(P_CDUCT, P_CDUCT.b, { col: SYS.heat }); F(P_IC, [IC.clone().add(V(0, 0, -0.155)), IC.clone().add(V(0, 0, 0.155))], { col: '#a9b6d8' }); F(P_CDUCT, P_CDUCT.c.concat([MIX0.clone()]));
  INTAKE_PATH.forEach((P, c) => F(P_INTAKE, P, { size: 0.010, gap: 0.07, v: 1.4, rate: e => valveLift('in', phaseOf(c, E.th)) / EN.lift * (0.4 + e.map / 38) }));
  STACK_PATH.forEach((P, c) => F(P_STACK, P, { col: SYS.exh, size: 0.011, gap: 0.08, v: 1.6, on: e => e.running, rate: e => valveLift('ex', phaseOf(c, E.th)) / EN.lift * (0.4 + e.map / 38) }));
  const l = P_MUFF.tail[P_MUFF.tail.length - 1]; F(P_MUFF, P_MUFF.tail.concat([l.clone().add(V(-0.4, -0.05, 0)), l.clone().add(V(-0.9, -0.04, 0))]), { col: SYS.exh, size: 0.013, v: 1.4, on: e => e.running }); F(P_WASTE, P_WASTE.path, { col: SYS.exh, v: 1.5, gap: 0.05, on: e => e.running && e.wg < 0.97, rate: e => 0.2 + 1.4 * (1 - e.wg) });
})();

/* ---------- Schmierung: Druckölkreis, Abzweig zu Propellerregler und Turbolader ---------- */
const P_GAL = epart('oil-galleries', 'oil', { exHide: true }), P_OSENS = epart('engine-sensors', 'engine', { exHide: true });
(function () {
  const F = o => Object.assign({ col: SYS.oil, v: 0.45, on: e => e.rpm > 30, rate: e => 0.3 + e.rpm / 2000 }, o || {}), y = 0.088;
  flow(rline([V(0.47, -0.262, 0), V(0.34, -0.25, 0), V(0.275, -0.215, 0), V(0.262, -0.145, 0)], 0.03), F({ part: P_OPUMP })); pipe(P_GAL, [V(0.262, -0.125, 0.02), V(0.24, -0.105, 0.06), V(0.2, -0.105, 0.075)], 0.006, MAT.s_oil, { rad: 0.02, flow: F() }); pipe(P_GAL, [V(0.2, -0.085, 0.075), V(0.26, 0.02, 0.085), V(0.31, y, 0.075)], 0.006, MAT.s_oil, { rad: 0.03, flow: F() });
  [1, -1].forEach(s => { pipe(P_GAL, [V(0.31, y, s * 0.075), V(0.85, y, s * 0.075)], 0.006, MAT.s_oil, { flow: F() }); [0.33, 0.4975, 0.6775, 0.85].forEach(x => pipe(P_GAL, [V(x, y, s * 0.075), V(x, 0.05, s * 0.045), V(x, 0.028, s * 0.012)], 0.004, MAT.s_oil, { rad: 0.02, flow: F({ gap: 0.05 }) })); });
  pipe(P_GAL, [V(0.31, y, 0.075), V(0.31, y, -0.075)], 0.006, MAT.s_oil, { flow: F() });
  /* Regler → hohle Kurbelwelle → Nabe */
  pipe(P_GAL, [V(0.85, y, -0.075), V(0.94, 0.088, -0.08), V(0.985, 0.075, -0.10)], 0.005, MAT.s_oil, { rad: 0.03, flow: F() }); pipe(P_GAL, [V(0.985, 0.06, -0.08), V(1.0, 0.03, -0.035), V(1.02, 0, 0), V(1.20, 0, 0)], 0.005, MAT.s_oil, { rad: 0.02, flow: F({ on: e => e.rpm > 300 && e.beta < 60, gap: 0.05 }) });
  /* Lagerung des Turboladers: Zulauf, Rücklauf zur Ölwanne */
  pipe(P_GAL, [V(0.2, -0.105, 0.075), V(0.14, -0.15, 0.05), V(0.06, -0.21, 0)], 0.004, MAT.s_oil, { rad: 0.03, flow: F() }); pipe(P_GAL, [V(0.055, -0.275, 0), V(0.10, -0.315, 0), V(0.30, -0.29, 0), V(0.38, -0.27, 0)], 0.005, MAT.s_oil, { rad: 0.03, flow: F() });
  P_OSENS.g.add(rod(V(0.26, 0.0, 0.132), V(0.26, 0.0, 0.16), 0.013, MAT.s_elec, 10)); const cht = cylWorld(3, V(0.05, -0.075, 0.302)), tit = V(0.13, -0.262, 0.225); P_OSENS.g.add(rod(cht, cht.clone().add(V(0, -0.03, 0)), 0.006, MAT.s_elec, 8), rod(tit, tit.clone().add(V(0.01, -0.02, 0.03)), 0.005, MAT.s_elec, 8), box(0.05, 0.03, 0.03, MAT.s_elec, -0.08, 0.0, 0.31));
  pipe(P_OSENS, [cht.clone().add(V(0, -0.03, 0)), V(0.36, -0.13, -0.33), V(0.0, -0.02, -0.38), V(-0.125, 0.02, -0.36)], 0.003, MAT.s_elec, { rad: 0.05 }); pipe(P_OSENS, [tit.clone().add(V(0.01, -0.02, 0.03)), V(0.05, -0.12, 0.33), V(-0.08, 0.0, 0.31)], 0.003, MAT.s_elec, { rad: 0.05 });
})();

/* ---------- Elektrik: Batterie im Bug, zwei Generatoren auf gemeinsame Schiene ---------- */
const P_BAT = part('battery', 'elec'), P_BUSBAR = part('bus-bars', 'elec'), P_VREG = part('voltage-regulators', 'elec'), P_WIRE = part('wiring', 'elec'), P_PLEAD = epart('p-leads', 'ign', { exHide: true }), P_INSTR = part('instruments', 'inst');
(function () {
  P_BAT.g.add(box(0.24, 0.17, 0.17, MAT.black, BATP.x, BATP.y, BATP.z), box(0.235, 0.012, 0.165, MAT.red, BATP.x, BATP.y + 0.09, BATP.z)); [-0.07, 0.07].forEach((d, i) => P_BAT.g.add(rod(V(BATP.x + d, BATP.y + 0.096, BATP.z), V(BATP.x + d, BATP.y + 0.115, BATP.z), 0.011, i ? MAT.dark : MAT.red, 8)));
  P_BUSBAR.g.add(box(0.014, 0.018, 0.30, MAT.brass, BUS.x, BUS.y, BUS.z), box(0.014, 0.018, 0.30, MAT.copper, BUS.x, BUS.y - 0.05, BUS.z)); [-0.06, 0.06].forEach(z => P_VREG.g.add(box(0.05, 0.07, 0.09, MAT.dark, 0.80, 1.22, z), box(0.012, 0.02, 0.05, MAT.s_elec, 0.77, 1.22, z)));
  const W = (pts, r, on, rate) => pipe(P_WIRE, pts, r || 0.004, MAT.s_elec, { rad: 0.05, flow: { col: SYS.elec, size: 0.0085, gap: 0.17, v: 0.9, on: on, rate: rate } }), any = function () { const a = arguments; return () => { if (!E.bus) return false; for (let i = 0; i < a.length; i++) if (E.sw[a[i]]) return true; return false; }; };
  W([BATP.clone().add(V(-0.07, 0.115, 0)), V(0.86, 1.14, 0.16), V(0.74, 1.08, -0.1), BUS.clone().add(V(0, 0, 0.12))], 0.007, () => E.bus && Math.abs(E.amps) > 0.3, () => clamp(Math.abs(E.amps) / 14, 0.3, 2) * (E.amps > 0 ? -1 : 1));
  [-1, 1].forEach((s, i) => {
    const e = () => E.e[i], root0 = wall(0.12, 0.97, s, 0.04), w1 = Wp(s * 0.8, 0.10, 0.2), w2 = Wp(s * 1.5, 0.07, 0.2);
    W([V(1.08, 1.075, s * 1.735), V(0.62, 0.885, s * 1.70), V(0.06, 0.93, s * 1.66), w2, w1, root0, V(0.34, 0.93, s * 0.45), V(0.80, 1.16, s * 0.08)], 0.005, () => e().altOn && e().amps > 0.5, () => clamp(e().amps / 18, 0.4, 2.2)); W([V(0.79, 1.24, s * 0.06), V(0.62, 1.16, -0.18), BUS.clone().add(V(0, 0, 0.05 + i * 0.05))], 0.005, () => e().altOn && e().amps > 0.5, () => clamp(e().amps / 18, 0.4, 2.2));
    W([V(0.95, 1.02, s * 0.28), V(0.36, 0.90, s * 0.47), Wp(s * 0.8, 0.13, 0), Wp(s * 1.55, 0.10, 0), V(0.05, 0.98, s * 2.05), V(0.22, 1.13, s * 2.10)], 0.007, () => e().starter && E.bus, () => 2.5);
    W([BUS.clone().add(V(0, -0.02, 0)), wall(0.30, 0.98, s, 0.05), Wp(s * 0.8, 0.06, 0.3), Wp(s * 2.4, 0.06, 0.3), Wp(s * 5.62, 0.10, 0.3)], 0.004, s < 0 ? any('nav', 'strobe', 'pitot') : any('nav', 'strobe'));
  });
  W([BUS, V(0.55, 1.30, -0.52), wall(0.28, 1.5, -1, 0.03), wall(0.0, 1.78, -1, 0.03), V(-0.10, fusTop(-0.1) - 0.05, -0.1)], 0.005, () => E.bus); W([BUS, V(0.2, 0.90, -0.40), V(-2.4, 0.90, -0.42), V(-3.4, 1.12, -0.25), V(-4.8, 1.42, -0.1), V(-5.6, 1.7, 0), P_FIN.pt(2.98)(0.35, true).setZ(0)], 0.004, any('bcn', 'nav')); W([BUS, V(0.7, 0.98, -0.32), HYD.clone().add(V(-0.05, 0.05, 0))], 0.006, () => E.pumpRun, () => 2.2);
  W([BUS, V(0.66, 0.92, -0.12), V(1.0, 0.92, -0.05), V(1.06, 0.9, 0.0)], 0.0035, any('land'));
  [['L', MAT.ignL], ['R', MAT.ignR]].forEach(q => { const p = MAGPOS[q[0]]; pipe(P_PLEAD, [V(0.14, p.y - 0.035, p.z), V(0.05, 0.03, p.z * 1.6), V(-0.06, 0.03, p.z * 1.2), V(-0.128, 0.0, p.z)], 0.003, q[1], { rad: 0.05 }); });
  Object.keys(GP).forEach(k => P_INSTR.g.add(rod(GP[k].clone().add(V(0.03, 0, 0)), GP[k].clone().add(V(0.13, 0, 0)), 0.048, MAT.dark, 16)));
})();

/* ---------- Fahrwerkshydraulik: elektrische Umkehrpumpe, drei Zylinder, Entlastungsventil für das Notausfahren ---------- */
const P_HPUMP = part('hydraulic-pump', 'gear'), P_HLINE = part('hydraulic-lines', 'gear'), P_ACT = part('gear-actuators', 'gear'), P_FREE = part('free-fall-valve', 'gear'), P_BLINE = part('brake-lines', 'gear'), P_STEER = part('steering-rods', 'gear'), ACTS = [];
MAT.s_hyd2 = M(0x9b5be0, { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 });
(function () {
  P_HPUMP.g.add(rod(HYD.clone().add(V(-0.02, 0.0, 0)), HYD.clone().add(V(-0.02, 0.13, 0)), 0.05, MAT.black, 18), box(0.12, 0.05, 0.12, MAT.alu, HYD.x, HYD.y - 0.02, HYD.z), rod(HYD.clone().add(V(0.0, -0.045, 0)), HYD.clone().add(V(0, -0.10, 0)), 0.045, MAT.s_hyd, 18));
  const FF = V(0.70, 0.93, -0.22); P_FREE.g.add(box(0.05, 0.05, 0.05, MAT.red, FF.x, FF.y, FF.z)); pipe(P_FREE, [FF, V(0.58, 1.02, -0.21), V(0.46, 1.13, -0.20)], 0.003, MAT.steel, { rad: 0.04 });
  /* Druckseite je nach Drehrichtung der Pumpe: rosa = Leitung «ausfahren», violett = Leitung «einfahren» */
  const dn = () => E.gearMove && E.gearSel === 'DN', up = () => E.gearMove && E.gearSel === 'UP', fall = () => (E.gearKnob || E.hydFail) && E.gear > 0.01 && E.gear < 0.999;
  const two = (pts, off) => { [[MAT.s_hyd, SYS.hyd, 0, 1], [MAT.s_hyd2, '#b98cf0', 1, -1]].forEach(q => { const P = pts.map(p => p.clone().add(off.clone().multiplyScalar(q[2]))); pipe(P_HLINE, P, 0.0045, q[0], { rad: 0.04, flow: { col: q[1], size: 0.009, gap: 0.08, v: 0.8, on: () => dn() || up() || fall(), rate: () => (dn() || fall() ? 1 : -1) * q[3] } }); }); };
  const O = V(0.015, 0.022, 0), J = V(0.60, 0.80, -0.20);
  two([HYD.clone().add(V(-0.06, -0.02, 0)), FF.clone().add(V(0, -0.02, 0)), J], O); two([HYD.clone().add(V(0.06, -0.02, 0)), V(1.2, 0.98, -0.18), V(1.55, 1.13, -0.1), V(1.60, 1.13, 0.10)], O);
  [1, -1].forEach(s => two([J, V(-0.3, 0.80, s * 0.16), V(-0.72, 0.80, s * 0.35), V(-0.78, 0.90, s * 0.70), V(-0.70, Wp(s * 1.13, 0.4, 0.3).y, s * 1.10)], O));
  /* Zylinder: a = fester Punkt, b(k) = Punkt am Bein */
  const cyl = (a, b, r) => { const body = new T.Group(), rodG = new T.Group(); body.add(rod(V(0, 0, 0), V(0, 1, 0), r, MAT.s_hyd, 16)); rodG.add(rod(V(0, 0, 0), V(0, 1, 0), r * 0.5, MAT.chrome, 12)); [body, rodG].forEach(g => g.children.forEach(m => { m.userData.keep = true; })); P_ACT.g.add(body, rodG); ACTS.push({ a: a, b: b, body: body, rod: rodG, L: 0 }); };
  [1, -1].forEach(s => cyl(V(-0.70, Wp(s * 1.13, 0.4, 0.3).y, s * 1.10), k => { const w = s * (1 - k) * 86 * D2R, y = -0.15, z = s * -0.095; return V(WHEEL.mx + 0.05, GPIV.y + y * Math.cos(w) - z * Math.sin(w), s * GPIV.z + y * Math.sin(w) + z * Math.cos(w)); }, 0.024));
  cyl(V(1.62, 1.13, 0.10), k => { const w = (1 - k) * 108 * D2R, x = 0.05, y = -0.17; return V(GPIV.nx + x * Math.cos(w) - y * Math.sin(w), GPIV.ny + x * Math.sin(w) + y * Math.cos(w), 0.06); }, 0.022);
  /* Bremsen: Hauptbremszylinder an den Pedalen, je eine Leitung zum Rad */
  [-1, 1].forEach(s => { P_BLINE.g.add(rod(V(0.74, 0.94, -0.29 + s * 0.09), V(0.80, 1.02, -0.29 + s * 0.09), 0.013, MAT.s_hyd, 10)); pipe(P_BLINE, [V(0.74, 0.94, -0.29 + s * 0.09), V(0.55, FLR, s * 0.05 - 0.1), V(-0.55, FLR, s * 0.3), Wp(s * 0.8, 0.44, 0.2), Wp(s * 1.55, 0.44, 0.2), V(-0.70, 0.93, s * 1.60)], 0.004, MAT.s_ctl, { rad: 0.05, flow: { col: '#ffffff', size: 0.007, gap: 0.1, v: 0.25, on: () => E.brake } }); P_STEER.g.add(rod(V(0.72, 0.93, s * 0.10), V(1.06, 0.92, s * 0.06), 0.006, MAT.steel, 8)); });
  P_STEER.g.add(box(0.02, 0.012, 0.15, MAT.steel, 1.06, 0.92, 0));
})();
const _a = new T.Vector3();
function setActuators(k) { ACTS.forEach(c => { const b = c.b(k), L = c.a.distanceTo(b), Lb = c.L || (c.L = Math.min(c.a.distanceTo(c.b(0)), c.a.distanceTo(c.b(1))) * 0.8); _a.copy(b).sub(c.a).normalize(); c.body.position.copy(c.a); c.rod.position.copy(c.a).addScaledVector(_a, Lb * 0.6); [c.body, c.rod].forEach(g => g.quaternion.setFromUnitVectors(_Y, _a)); c.body.scale.y = Lb; c.rod.scale.y = L - Lb * 0.6; }); }

/* ---------- Steuerung: Seile, Umlenkhebel, Trimmung, Klappenantrieb ---------- */
const P_ACAB = part('aileron-cables', 'ctl'), P_ECAB = part('stabilator-cables', 'ctl'), P_RCAB = part('rudder-cables', 'ctl'), P_TRIM = part('trim-system', 'ctl'), P_FDRIVE = part('flap-drive', 'ctl'), P_ECTL = part('engine-control-cables', 'engine');
(function () {
  const cab = (p, pts, r, m) => pipe(p, pts, r || 0.0032, m || MAT.s_ctl, { rad: 0.04 }), xh = HT.le - HT.c * HT.piv, COL = V(0.52, 1.18, 0);
  P_ACAB.g.add(rod(V(0.51, 1.235, -0.29), V(0.51, 1.235, 0.29), 0.013, MAT.chrome, 10), rod(V(0.51, 1.235, 0), V(0.53, 0.93, 0), 0.015, MAT.steel, 10));
  [1, -1].forEach(s => {
    const bc = Wp(s * 4.2, 0.62, 0.2), hp = wingPt(s * 4.2, WING.ail[2] + 0.03, false, 0.6); cab(P_ACAB, [COL, V(0.50, 0.90, s * 0.05), V(-0.95, FLR, s * 0.12), V(-1.0, FLR + 0.03, s * 0.45), Wp(s * 0.75, 0.60, 0.2), Wp(s * 2.2, 0.60, 0.2), bc]); P_ACAB.g.add(box(0.07, 0.01, 0.08, MAT.steel, bc.x, bc.y, bc.z), rod(bc, hp, 0.006, MAT.steel, 8));
    cab(P_RCAB, [V(0.72, 0.93, s * 0.12), V(0.4, FLR, s * 0.2), V(-2.4, FLR, s * 0.2), V(-3.4, 1.05, s * 0.18), V(-5.2, 1.37, s * 0.10), V(-6.09, 1.56, s * 0.075)]); cab(P_ECAB, [V(0.53, 0.93, 0), V(0.4, FLR - 0.02, s * 0.03), V(-2.4, FLR - 0.02, s * 0.03), V(-3.4, 1.02, s * 0.03), V(-5.0, 1.30 + s * 0.03, s * 0.02), V(-5.42, 1.44 + s * 0.09, 0)]);
  });
  cab(P_ACAB, [Wp(-4.2, 0.64, 0.2), Wp(-0.75, 0.635, 0.2), V(-1.05, FLR + 0.04, 0), Wp(0.75, 0.635, 0.2), Wp(4.2, 0.64, 0.2)]);
  /* Waagbalken mit Ausgleichsgewicht vor der Drehachse des Pendelruders */
  P_ECAB.g.add(rod(V(-5.42, 1.35, 0), V(-5.42, 1.53, 0), 0.010, MAT.steel, 8), rod(V(-5.42, HT.y, 0), V(xh, HT.y, 0), 0.014, MAT.steel, 8), rod(V(-5.35, HT.y - 0.0, -0.04), V(-5.35, HT.y, 0.04), 0.036, MAT.dark, 16)); P_RCAB.g.add(box(0.03, 0.012, 0.18, MAT.steel, -6.10, 1.56, 0));
  cab(P_TRIM, [V(-0.05, 0.90, 0.02), V(-0.2, FLR - 0.03, 0.08), V(-2.4, FLR - 0.01, 0.08), V(-3.4, 1.0, 0.08), V(-5.3, 1.36, 0.05), V(-5.95, HT.y - 0.03, 0.04)]); P_TRIM.g.add(rod(V(-5.95, HT.y - 0.03, 0.04), V(-6.06, HT.y - 0.03, 0.04), 0.016, MAT.brass, 12), rod(V(-6.06, HT.y - 0.03, 0.04), V(HT.le - HT.c * 0.87, HT.y - 0.012, 0.12), 0.005, MAT.steel, 6));
  /* Klappen: Elektromotor im Rumpfboden, Welle quer, Stangen zu beiden Klappen */
  P_FDRIVE.g.add(rod(V(-1.18, 0.81, -0.12), V(-1.18, 0.81, 0.02), 0.035, MAT.dark, 16), rod(V(-1.18, 0.81, 0.02), V(-1.18, 0.81, 0.05), 0.026, MAT.s_elec, 14), rod(V(-1.18, 0.83, -0.60), V(-1.18, 0.83, 0.60), 0.012, MAT.steel, 10)); [1, -1].forEach(s => P_FDRIVE.g.add(rod(V(-1.18, 0.83, s * 0.60), V(-1.18, 0.78, s * 0.60), 0.010, MAT.steel, 8), rod(V(-1.18, 0.78, s * 0.62), wingPt(s * 0.74, WING.flap[2] + 0.05, false, 0.5), 0.007, MAT.brass, 8)));
  /* Züge für Gas, Propeller und Gemisch vom Hebelblock durch die Flügelnasen zu beiden Motoren */
  [['thr', MAT.black, 0], ['prop', M(0x2456c8), 1], ['mix', MAT.red, 2]].forEach(q => [-1, 1].forEach(s => { const o = q[2] * 0.012; cab(P_ECTL, [V(0.34, 1.06, s * 0.03 + (q[2] - 1) * 0.1), V(0.34, 0.90 - o, s * 0.2), wall(0.26 - o, 0.96, s, 0.06), Wp(s * 0.8, 0.035 + o, 0), Wp(s * 1.45, 0.03 + o, 0), V(0.10, 1.12 + o, s * 1.62), q[2] === 1 ? V(0.6, 1.33, s * 1.66) : V(0.22, 1.10 + o, s * 1.70), q[2] === 1 ? V(1.12, 1.38, s * 1.75) : V(0.30, 1.09 + o, s * 1.72)], 0.0035, q[1]); }));
})();

/* ---------- Pitot-Statik, Unterdruck, Enteisung, Heizung, Überziehwarnung ---------- */
const P_PITOT = part('pitot-head', 'inst'), P_PLINE = part('pitot-line', 'inst'), P_STATIC = part('static-system', 'inst'), P_VACSYS = part('vacuum-system', 'inst'), P_BOOT = part('de-ice-boots', 'inst'), P_BLINES = part('boot-lines', 'inst'), P_STALL = part('stall-warning', 'inst'), P_HEATER = part('cabin-heater', 'air');
const bootTubes = [];
(function () {
  const p0 = wingPt(-3.3, 0.30, false, 1), p1 = p0.clone().add(V(0.02, -0.13, 0)); P_PITOT.g.add(mesh(loft([[p0, 0.09], [p1, 0.06]].map(q => { const r = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; r.push(q[0].clone().add(V(Math.cos(a) * q[1] / 2, 0, Math.sin(a) * 0.011))); } return r; }), { capA: true, capB: true }), MAT.white), rod(p1.clone().add(V(-0.05, 0, 0)), p1.clone().add(V(0.11, 0, 0)), 0.013, MAT.alu, 14), rod(p1.clone().add(V(0.105, 0, 0)), p1.clone().add(V(0.112, 0, 0)), 0.006, MAT.black, 10));
  pipe(P_PLINE, [p0, Wp(-3.3, 0.16), Wp(-0.75, 0.16, 0.3), wall(0.14, 0.98, -1, 0.06), V(0.50, 1.02, -0.48), V(0.60, 1.40, -0.48), GP.asi.clone().add(V(0.13, 0, -0.02))], 0.0045, MAT.s_pitot, { rad: 0.05 });
  const j = V(0.60, 1.33, -0.27); [1, -1].forEach(s => { const q = wall(-3.6, 1.35, s, -0.001); P_STATIC.g.add(rod(q, q.clone().add(V(0, 0, s * 0.004)), 0.022, MAT.chrome, 16), rod(q, q.clone().add(V(0, 0, s * 0.005)), 0.005, MAT.black, 8)); pipe(P_STATIC, [q, V(-3.5, 1.34, 0)], 0.0045, MAT.s_stat); });
  pipe(P_STATIC, [V(-3.5, 1.34, 0), V(-3.3, 1.2, -0.1), V(-2.5, 0.91, -0.38), V(0.2, 0.91, -0.46), V(0.60, 1.05, -0.42), j], 0.0045, MAT.s_stat, { rad: 0.06 }); [GP.asi, GP.alt, GP.vsi].forEach(g => pipe(P_STATIC, [j, V(0.60, g.y - 0.04, g.z), g.clone().add(V(0.13, -0.03, 0))], 0.0045, MAT.s_stat, { rad: 0.02 })); pipe(P_STATIC, [j, V(0.56, 1.12, -0.42), V(0.44, 1.115, -0.42)], 0.0045, MAT.s_stat, { rad: 0.03 }); P_STATIC.g.add(rod(V(0.44, 1.115, -0.42), V(0.40, 1.115, -0.42), 0.011, MAT.red, 10));
  /* Unterdruck: Kabinenluft → Filter → Kreisel → Regler → Rückschlagventil → beide Pumpen */
  const suck = () => E.suction > 0.5, F = (on, x) => Object.assign({ col: SYS.vac, size: 0.010, gap: 0.09, v: 0.6, on: on || suck, rate: () => 0.2 + E.suction / 5 }, x || {}), M0 = V(0.70, 1.20, -0.20);
  P_VACSYS.g.add(rod(V(0.68, 1.45, -0.05), V(0.68, 1.45, 0.02), 0.035, MAT.ceramic, 16), box(0.05, 0.05, 0.09, MAT.s_vac, M0.x, M0.y, M0.z)); [GP.ai, GP.dg].forEach(g => { pipe(P_VACSYS, [V(0.68, 1.45, -0.05), V(0.66, g.y + 0.03, -0.2), g.clone().add(V(0.13, 0.03, 0))], 0.006, MAT.s_vac, { rad: 0.03, flow: F() }); pipe(P_VACSYS, [g.clone().add(V(0.13, -0.03, 0)), V(0.64, g.y - 0.06, -0.25), M0], 0.006, MAT.s_vac, { rad: 0.03, flow: F() }); });
  [-1, 1].forEach((s, i) => { const on = () => { const e = E.e[i]; return !e.vacFail && e.rpm > 200; }; pipe(P_VACSYS, [M0.clone().add(V(0, 0, s * 0.04)), V(0.62, 0.94, s * 0.35), wall(0.22, 0.95, s, 0.05), Wp(s * 0.8, 0.085, 0.1), Wp(s * 1.5, 0.085, 0.1), V(0.10, 1.16, s * 1.78), V(0.27, 1.23, s * 1.90)], 0.007, MAT.s_vac, { rad: 0.05, flow: F(on) }); });
  /* Enteisungsmatten an Flügel, Höhenruder und Seitenflosse: Haut plus Luftkammern, die sich aufblähen */
  const bm = M(0x1b1d20, { roughness: 0.9, side: T.DoubleSide }), skin = (rings) => P_BOOT.g.add(mesh(loft(rings, { open: true }), bm)), nose = (P, k) => { const r = []; for (let i = 6; i >= 0; i--) r.push(P(k * i * i / 36, true)); for (let i = 1; i <= 6; i++) r.push(P(k * i * i / 36, false)); return r; }, out = (pt, c, d) => pt.clone().add(pt.clone().sub(c).setZ(0).normalize().multiplyScalar(d));
  const lift = (r, c, d) => r.map(p => out(p, c, d));
  [1, -1].forEach(s => { skin([2.42, 3.5, 4.5, 5.58].map(z => lift(nose((x, u) => wingPt(s * z, x, u), 0.07), wingPt(s * z, 0.3, true, 0), 0.0025)).concat()); skin([0.16, 1.0, 1.96].map(z => lift(nose(htPt(s * z), 0.08), V(HT.le - 0.3, HT.y, 0), 0.0025)));
    [0.003, 0.02, 0.045].forEach((x, i) => (i ? [true, false] : [true]).forEach(u => { const P = [2.46, 3.5, 4.5, 5.54].map(z => out(wingPt(s * z, x, u), wingPt(s * z, 0.3, true, 0), 0.004)); const m = mesh(sweep(P, 0.013, 8), bm); m.userData.keep = true; P_BOOT.g.add(m); bootTubes.push(m); })); [0.003, 0.03].forEach((x, i) => (i ? [true, false] : [true]).forEach(u => { const m = mesh(sweep([0.2, 1.0, 1.92].map(z => out(htPt(s * z)(x, u), V(HT.le - 0.3, HT.y, 0), 0.003)), 0.009, 8), bm); m.userData.keep = true; P_BOOT.g.add(m); bootTubes.push(m); })); });
  const fr = y => { const r = nose(P_FIN.pt(y), 0.07), c = P_FIN.pt(y)(0.3, true).setZ(0); return r.map(p => p.clone().add(p.clone().sub(c).setY(0).normalize().multiplyScalar(0.0025))); }; skin([1.72, 2.2, 2.6, 2.94].map(fr));
  const bon = () => E.bootP > 0.05, BF = { col: SYS.air, size: 0.009, gap: 0.1, v: 0.9, on: bon }; [1, -1].forEach(s => pipe(P_BLINES, [M0, V(0.60, 0.90, s * 0.2), wall(0.18, 0.92, s, 0.05), Wp(s * 0.8, 0.055, 0.3), Wp(s * 2.45, 0.045, 0.3)], 0.006, MAT.s_air, { rad: 0.05, flow: BF })); pipe(P_BLINES, [M0, V(0.55, 0.90, -0.1), V(-2.4, 0.90, -0.12), V(-3.4, 1.10, -0.1), V(-5.0, 1.42, 0), V(-5.42, HT.y, 0.05), htPt(0.25)(0.1, true).setY(HT.y)], 0.006, MAT.s_air, { rad: 0.06, flow: BF });
  /* zwei Fühler der Überziehwarnung an der linken Flügelnase */
  [-2.0 - 0.36, -2.40].forEach((z, i) => { const w = wingPt(i ? -5.60 : -1.32, 0.004, false); P_STALL.g.add(box(0.05, 0.004, 0.018, MAT.chrome, w.x + 0.012, w.y - 0.004, w.z), box(0.012, 0.03, 0.06, MAT.dark, w.x + 0.002, w.y, w.z)); });
  /* Verbrennungsheizung im Bug */
  const H = V(0.86, 0.80, 0.18), hot = () => E.cabinHeat && E.bus; P_HEATER.g.add(rod(H.clone().add(V(-0.13, 0, 0)), H.clone().add(V(0.14, 0, 0)), 0.065, M(0xb9854f, { roughness: 0.4, metalness: 0.6 }), 24), rod(H.clone().add(V(0.14, 0, 0)), H.clone().add(V(0.18, 0, 0)), 0.045, MAT.dark, 18), rod(H.clone().add(V(0.03, -0.05, 0)), H.clone().add(V(0.0, -0.15, 0)), 0.018, MAT.rust, 12)); [-0.34, 0.34].forEach(z => pipe(P_HEATER, [H.clone().add(V(-0.13, 0, 0)), V(0.62, 0.84, z * 0.6), V(0.4, FLR, z), V(-1.9, FLR + 0.02, z), V(-1.95, 0.93, z)], 0.018, MAT.s_heat, { rad: 0.06, seg: 10, flow: { col: SYS.heat, size: 0.013, v: 0.7, on: hot } }));
})();
/* Matten aufblähen: 0 anliegend, 1 voll. Die Kammern liegen in der Haut und treten erst beim Füllen hervor. */
function setBoots(p) { bootTubes.forEach(m => { m.visible = p > 0.03; }); if (p > 0.03) bootTubes.forEach(m => { m.scale.set(1, 1, 1); m.position.set(0.010 * (p - 1), 0, 0); }); }

/* ---------- Lichter und Antennen ---------- */
const P_NAV = part('nav-lights', 'light'), P_STROBE = part('strobes', 'light'), P_BEACON = part('beacon', 'light'), P_LAND = part('landing-lights', 'light'), P_ANT = part('antennas', 'light'), LIGHTS = { nav: [], strobe: [], bcn: [], land: [] }, landG = new T.Group();
(function () {
  const lens = (p, pos, col, r, key, size) => { p.add(ball(r, M(col, { roughness: 0.2, emissive: lin(col), emissiveIntensity: 0.15 }), pos.x, pos.y, pos.z, 12)); const g = glow(col, size); g.position.copy(pos); g.visible = false; p.add(g); LIGHTS[key].push(g); };
  const tp = s => { const p = wingPt(s * 5.83, 0.10, true, 0.2); p.x = lerp(p.x, -0.8, 0.09); return p; }; lens(P_NAV.g, tp(-1), 0xff2a2a, 0.026, 'nav', 0.4); lens(P_NAV.g, tp(1), 0x22e06a, 0.026, 'nav', 0.4); lens(P_NAV.g, V(-6.58, 1.60, 0), 0xffffff, 0.018, 'nav', 0.3); [1, -1].forEach(s => lens(P_STROBE.g, tp(s).add(V(-0.10, 0, s * 0.012)), 0xffffff, 0.022, 'strobe', 1.1));
  const bp = V(P_FIN.pt(3.0)(0.35, true).x, 3.05, 0); P_BEACON.g.add(rod(bp.clone().add(V(0, -0.04, 0)), bp.clone().add(V(0, -0.012, 0)), 0.024, MAT.dark, 12)); lens(P_BEACON.g, bp, 0xff2a2a, 0.028, 'bcn', 1.0);
  /* Lande- und Rollscheinwerfer am Bugfahrwerksbein: nur bei ausgefahrenem Fahrwerk wirksam */
  landG.position.copy(gearP.nose.position); P_LAND.g.add(landG); [-0.05, 0.05].forEach(z => { const p = V(0.13, -0.22, z); landG.add(rod(p.clone().add(V(-0.03, 0, 0)), p.clone().add(V(0.012, 0, 0)), 0.044, MAT.chrome, 18)); lens(landG, p.clone().add(V(0.018, 0, 0)), 0xfff4d6, 0.03, 'land', 0.6); });
  const beam = mesh(new T.ConeGeometry(1.2, 8, 24, 1, true), new T.MeshBasicMaterial({ color: lin(0xfff4d6), transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.geometry.translate(0, -4, 0); beam.rotation.z = PI / 2 - 0.06; beam.position.set(0.14, -0.22, 0); beam.visible = false; beam.raycast = function () {}; beam.userData.keep = true; landG.add(beam); LIGHTS.land.push(beam);
  const wm = M(0xf1f3f5, { roughness: 0.4 }), blade = (x, z, h, c) => P_ANT.g.add(mesh(loft([[0, c], [h, c * 0.55]].map(q => { const r = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; r.push(V(x - q[0] * 0.5 + Math.cos(a) * q[1] / 2, fusTop(x) - 0.008 + q[0], z + Math.sin(a) * 0.008)); } return r; }), { capA: true, capB: true }), wm)); blade(-0.9, 0, 0.26, 0.14); blade(-2.3, 0, 0.26, 0.14);
  P_ANT.g.add(rod(V(-0.45, fusTop(-0.45) - 0.004, 0), V(-0.45, fusTop(-0.45) + 0.018, 0), 0.05, wm, 18), box(0.09, 0.07, 0.006, wm, -0.5, fusBot(-0.5) - 0.03, 0.1)); const vp = V(-5.75, 2.75, 0); [1, -1].forEach(s => P_ANT.g.add(rod(vp, vp.clone().add(V(-0.32, 0.02, s * 0.34)), 0.005, MAT.chrome, 8)));
})();
/* Lichter schalten: t = Zeit in Sekunden für Beacon und Blitzlichter */
function setLights(t) {
  const b = !!E.bus, sp = t % 1.3, want = { nav: b && E.sw.nav, bcn: b && E.sw.bcn && (t % 1.15) < 0.13, strobe: b && E.sw.strobe && (sp < 0.05 || (sp > 0.15 && sp < 0.2)), land: b && E.sw.land && E.gear > 0.97 }; let ch = false;
  for (const k in want) LIGHTS[k].forEach(g => { const v = !!want[k]; if (g.visible !== v) { g.visible = v; ch = true; } });
  return ch;
}
