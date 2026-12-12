/* Cessna 172, Teil 30: Flugzeugsysteme. Kraftstoff (Einspritzung und Vergaser), Ansaugluft, Abgas und Heizung, Schmierung, Elektrik und Zündung,
   Steuerung, Bremsen, Pitot-Statik, Unterdruck, Überziehwarnung, Lichter und Antennen. Leitungsführung schematisch.
   Strömungspunkte laufen nur, wenn im Motorlauf (E) wirklich etwas fliesst. */
const Wp = (z, xc, k) => wingPt(z, xc, false, k == null ? 0.45 : k);          // Punkt im Flügel, zwischen Sehne und Unterseite
const GPS = PANEL.w / 1.04, gp = (y, z) => V(-0.44, PANEL.y + (y - PANEL.y) * GPS, z * GPS);          // Lage der sechs Instrumente auf dem Brett
const GP = { asi: gp(0.152, -0.345), ai: gp(0.152, -0.223), alt: gp(0.152, -0.102), tc: gp(0.029, -0.345), dg: gp(0.029, -0.223), vsi: gp(0.029, -0.102) };
const BUS = V(-0.43, -0.085, -0.3);

/* ---------- Kraftstoff ---------- */
const fuelMove = () => E.ff > 0.15 || (E.sys === 'inj' && E.pump && E.bus && E.supply);
const fuelRate = () => 0.35 + E.ff / 10;
const feeds = s => E.sel === 'BOTH' || E.sel === (s < 0 ? 'LEFT' : 'RIGHT');
const FL = (on, rate) => ({ col: SYS.fuel, v: 0.5, on: on || fuelMove, rate: rate || fuelRate });
const P_TANKS = part('tanks', 'fuel'), P_VENT = part('fuel-vent', 'fuel'), P_FLINE = part('fuel-lines', 'fuel'), P_SEL = part('fuel-selector', 'fuel'), P_DRAIN = part('fuel-drains', 'fuel');
const P_RES = part('fuel-reservoir', 'fuel', { only: 'inj' }), P_AUX = part('aux-fuel-pump', 'fuel', { only: 'inj' }), P_SHUT = part('fuel-shutoff', 'fuel', { only: 'inj' }), P_STRAIN = part('fuel-strainer', 'fuel');
const TANKLIQ = {};
(function () {
  const ring = (z, k) => { const r = [], n = 6; for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(0.56, 0.12, i / n), true, k)); for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(0.12, 0.56, i / n), false, k)); return r; };
  const shell = M(SYS.fuel, { roughness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
  [1, -1].forEach(s => {
    P_TANKS.g.add(mesh(loft([ring(s * 0.72, 0.84), ring(s * 2.0, 0.84)], { capA: true, capB: true }), shell));
    const g = loft([ring(s * 0.73, 0.8), ring(s * 1.99, 0.8)], { capA: true, capB: true }); g.computeBoundingBox();
    const m = mesh(g, MAT.tank); m.userData.keep = true; m.userData.y0 = g.boundingBox.min.y; m.renderOrder = 2; P_TANKS.g.add(m); TANKLIQ[s] = m;
    const cap = wingPt(s * 1.3, 0.3, true, 1); P_TANKS.g.add(rod(cap, cap.clone().add(V(0, 0.012, 0)), 0.04, MAT.red, 16));
    /* Entnahme vorn und hinten, durch die Türpfosten zum Wahlschalter am Boden */
    const on = () => fuelMove() && feeds(s);
    pipe(P_FLINE, [Wp(s * 0.74, 0.16, 0.5), Wp(s * 0.45, 0.11, 0.3), postF(0.585, s), postF(0.25, s), postF(0.15, s), postF(-0.44, s, 0.03), V(-0.72, -0.47, s * 0.3), V(-0.76, -0.47, s * 0.035)], 0.007, MAT.s_fuel, { rad: 0.04, flow: FL(on) });
    pipe(P_FLINE, [Wp(s * 0.74, 0.5, 0.5), Wp(s * 0.45, 0.655, 0.3), postR(0.585, s), postR(-0.44, s, 0.03), V(-1.5, -0.47, s * 0.3), V(-0.8, -0.47, s * 0.035)], 0.007, MAT.s_fuel, { rad: 0.04, flow: FL(on) });
    /* fünf Ablässe unter jedem Tank */
    [[0.8, 0.2], [0.8, 0.5], [1.3, 0.35], [1.9, 0.2], [1.9, 0.5]].forEach(q => { const p = wingPt(s * q[0], q[1], false, 1); P_DRAIN.g.add(rod(p, p.clone().add(V(0, -0.014, 0)), 0.011, MAT.brass, 8)); });
  });
  [V(-0.78, 0, 0), V(-0.58, 0, 0), V(0.065, 0, -0.14)].forEach(p => { p.y = fusUnder(p.x, p.z) + 0.004; P_DRAIN.g.add(rod(p, p.clone().add(V(0, -0.016, 0)), 0.011, MAT.brass, 8)); });
  P_DRAIN.g.add(rod(V(0.065, -0.455, -0.14), V(0.065, fusUnder(0.065, -0.14) + 0.004, -0.14), 0.004, MAT.brass, 6), rod(V(-0.78, -0.5, 0), V(-0.78, fusUnder(-0.78, 0) + 0.004, 0), 0.004, MAT.brass, 6), rod(V(-0.58, -0.56, 0), V(-0.58, fusUnder(-0.58, 0) + 0.004, 0), 0.004, MAT.brass, 6));
  /* Belüftung: Rohr unter dem linken Flügel hinter der Strebe, Ausgleichsleitung zum rechten Tank */
  const v0 = Wp(-1.95, 0.45, 0.6), vout = wingPt(-2.2, 0.42, false, 1);
  pipe(P_VENT, [v0, Wp(-2.2, 0.42, 0.6), vout, vout.clone().add(V(0.03, -0.07, 0)), vout.clone().add(V(0.09, -0.085, 0))], 0.006, MAT.s_air, { rad: 0.02 });
  pipe(P_VENT, [wingPt(-0.75, 0.3, true, 0.8), V(-1.08, 0.735, -0.4), V(-1.08, 0.735, 0.4), wingPt(0.75, 0.3, true, 0.8)], 0.005, MAT.s_air, { rad: 0.05 });
  /* Wahlschalter, Sammelbehälter, elektrische Pumpe, Absperrventil, Filter am Brandschott */
  P_SEL.g.add(rod(V(-0.78, -0.5, 0), V(-0.78, -0.44, 0), 0.035, MAT.brass, 16));
  P_RES.g.add(mesh(revolve([[0, -0.56], [0.05, -0.56], [0.05, -0.47], [0, -0.47]], { seg: 18 }), MAT.s_fuel, -0.58, 0, 0));
  P_AUX.g.add(rod(V(-0.4, -0.5, -0.06), V(-0.29, -0.5, -0.06), 0.03, MAT.dark, 14)); P_AUX.g.add(rod(V(-0.29, -0.5, -0.06), V(-0.27, -0.5, -0.06), 0.022, MAT.s_elec, 12));
  P_SHUT.g.add(box(0.045, 0.04, 0.04, MAT.brass, -0.16, -0.5, -0.1)); P_SHUT.g.add(rod(V(-0.16, -0.48, -0.1), V(-0.3, -0.2, -0.1), 0.004, MAT.red, 6));
  pipe(P_FLINE, [V(-0.78, -0.5, 0), V(-0.58, -0.5, 0), V(-0.4, -0.5, -0.06), V(-0.16, -0.5, -0.1), V(-0.02, -0.44, -0.13), V(0.065, -0.4, -0.14)], 0.007, MAT.s_fuel, { rad: 0.03, flow: FL() });
  P_STRAIN.g.add(mesh(revolve([[0, -0.455], [0.028, -0.455], [0.03, -0.4], [0.022, -0.385], [0, -0.385]], { seg: 16 }), MAT.s_fuel, 0.065, 0, -0.14));
})();
/* Füllstand der Tanks zeigen: f von 0 bis 1 */
function setTank(s, f) { const m = TANKLIQ[s], k = clamp(f, 0.02, 1); m.scale.y = k; m.position.y = m.userData.y0 * (1 - k); }

/* Gemischbildung: Drosselklappe für beide Bauarten, Einspritzung (Regler, Verteiler, Düsen) oder Vergaser */
const MIX0 = V(0.55, -0.29, 0);
const P_THR = epart('throttle-valve', 'fuel', { ex: [0, -0.24, 0] }), P_SERVO = epart('fuel-servo', 'fuel', { only: 'inj', ex: [0, -0.24, 0] }), P_FDIV = epart('flow-divider', 'fuel', { only: 'inj', ex: [0, 0.18, 0] }), P_INJ = epart('injector-lines', 'fuel', { only: 'inj', exHide: true });
const P_CARB = epart('carburettor', 'fuel', { only: 'carb', ex: [0, -0.24, 0] }), P_PRIMER = epart('primer', 'fuel', { only: 'carb', exHide: true }), P_ENGFUEL = epart('engine-fuel-lines', 'fuel', { exHide: true });
const throttlePlate = new T.Group();
(function () {
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.8, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide });
  const tn = exNode(P_THR.g, P_THR.ex);
  throttlePlate.position.set(MIX0.x, -0.262, 0); throttlePlate.add(mesh(new T.CylinderGeometry(0.031, 0.031, 0.003, 24), MAT.brass)); tn.add(throttlePlate);
  tn.add(rod(V(MIX0.x, -0.262, -0.05), V(MIX0.x, -0.262, 0.05), 0.004, MAT.steel, 6));
  const body = revolve([[0.034, -0.34], [0.034, -0.245], [0.04, -0.245], [0.04, -0.34]], { seg: 24 });
  /* Einspritzung */
  const sn = exNode(P_SERVO.g, P_SERVO.ex);
  sn.add(mesh(body, see, MIX0.x, 0, 0)); sn.add(box(0.075, 0.07, 0.055, MAT.alu, MIX0.x - 0.02, -0.295, -0.068)); sn.add(rod(V(MIX0.x - 0.02, -0.295, -0.096), V(MIX0.x - 0.02, -0.295, -0.115), 0.03, MAT.alu, 16));
  exNode(P_FDIV.g, P_FDIV.ex).add(mesh(revolve([[0, 0.158], [0.024, 0.158], [0.024, 0.19], [0.012, 0.2], [0, 0.2]], { seg: 16 }), MAT.brass, 0.55, 0, 0));
  pipe(P_ENGFUEL, [V(0.065, -0.385, -0.14), V(0.1, -0.3, -0.16), V(0.17, -0.12, -0.11), V(0.185, -0.09, -0.072)], 0.007, MAT.s_fuel, { rad: 0.04, flow: Object.assign(FL(), { only: 'inj' }) }).userData.only = 'inj';
  pipe(P_ENGFUEL, [V(0.165, -0.09, -0.072), V(0.16, -0.2, -0.14), V(0.36, -0.29, -0.14), V(MIX0.x - 0.02, -0.295, -0.115)], 0.007, MAT.s_fuel, { rad: 0.04, flow: Object.assign(FL(), { only: 'inj' }) }).userData.only = 'inj';
  pipe(P_INJ, [V(MIX0.x - 0.02, -0.26, -0.068), V(0.51, -0.2, -0.128), V(0.51, 0.1, -0.128), V(0.53, 0.2, -0.05), V(0.55, 0.2, 0)], 0.005, MAT.s_fuel, { rad: 0.04, flow: FL(() => E.ff > 0.15) });
  for (let c = 0; c < 4; c++) { const N = cylWorld(c, V(-EN.vx, 0.097, 0.3)), sd = EN.side[c]; pipe(P_INJ, [V(0.55, 0.2, 0), V(N.x, 0.215, sd * 0.09), V(N.x, 0.19, sd * 0.25), N], 0.0035, MAT.s_fuel, { rad: 0.04, flow: Object.assign(FL(() => E.ff > 0.15), { gap: 0.06 }) }); P_INJ.g.add(rod(N, N.clone().add(V(0, -0.016, 0)), 0.007, MAT.brass, 8)); }
  /* Vergaser: durchsichtiges Gehäuse mit Lufttrichter, Schwimmerkammer, Schwimmer und Düse */
  const cn = exNode(P_CARB.g, P_CARB.ex);
  cn.add(mesh(body, see, MIX0.x, 0, 0));
  cn.add(mesh(revolve([[0.034, -0.338], [0.026, -0.325], [0.02, -0.305], [0.026, -0.285], [0.034, -0.272]], { seg: 24, open: true }), M(SYS.air, { roughness: 0.4, side: T.DoubleSide, transparent: true, opacity: 0.75 }), MIX0.x, 0, 0));
  cn.add(mesh(slab('y', -0.335, -0.262, MIX0.x + 0.042, MIX0.x + 0.125, -0.042, 0.042, 0.012), see));
  cn.add(box(0.07, 0.028, 0.07, M(SYS.fuel, { transparent: true, opacity: 0.55, depthWrite: false }), MIX0.x + 0.083, -0.316, 0));        // Kraftstoff in der Schwimmerkammer
  cn.add(box(0.045, 0.018, 0.05, MAT.brass, MIX0.x + 0.088, -0.298, 0));                                                              // Schwimmer
  cn.add(rod(V(MIX0.x + 0.11, -0.29, 0), V(MIX0.x + 0.11, -0.262, 0), 0.004, MAT.steel, 6));                                          // Nadelventil
  cn.add(rod(V(MIX0.x + 0.045, -0.325, 0), V(MIX0.x, -0.303, 0), 0.0035, MAT.brass, 6));                                              // Hauptdüse mit Austritt im engsten Querschnitt
  pipe(P_ENGFUEL, [V(0.065, -0.385, -0.14), V(0.12, -0.36, -0.16), V(0.45, -0.3, -0.14), V(MIX0.x + 0.11, -0.262, -0.02)], 0.007, MAT.s_fuel, { rad: 0.04, flow: Object.assign(FL(), { only: 'carb' }) }).userData.only = 'carb';
  /* Einspritzpumpe von Hand (Primer): vom Filter zum Knopf am Brett und zu den Einlasskanälen */
  pipe(P_PRIMER, [V(0.065, -0.385, -0.14), V(0.0, -0.3, -0.3), V(-0.3, -0.1, -0.44), V(-0.455, -0.02, -0.44)], 0.004, MAT.copper, { rad: 0.05 });
  P_PRIMER.g.add(rod(V(-0.455, -0.02, -0.44), V(-0.52, -0.02, -0.44), 0.013, MAT.dark, 10));
  pipe(P_PRIMER, [V(-0.455, -0.035, -0.44), V(-0.2, -0.05, -0.4), V(0.02, 0.1, -0.2), V(0.3, 0.2, -0.05), V(0.52, 0.2, 0)], 0.004, MAT.copper, { rad: 0.05 });
  [0, 1, 3].forEach(c => { const N = cylWorld(c, V(-EN.vx, 0.097, 0.3)), sd = EN.side[c]; pipe(P_PRIMER, [V(0.52, 0.2, 0), V(N.x, 0.215, sd * 0.09), V(N.x, 0.19, sd * 0.25), N], 0.003, MAT.copper, { rad: 0.04 }); });
})();

/* ---------- Ansaugluft, Abgas, Heizung ---------- */
const P_FILT = epart('air-filter', 'air', { ex: [0.12, -0.1, 0] }), P_ABOX = epart('air-box', 'air', { ex: [0.04, -0.34, 0] }), P_CHEAT = epart('carb-heat', 'air', { only: 'carb', exHide: true }), P_ALTAIR = epart('alternate-air', 'air', { only: 'inj', ex: [0.04, -0.34, 0] });
const P_CABHEAT = part('cabin-heat', 'air'), P_VENTS = part('fresh-air', 'air');
const heatFlap = new T.Group();
(function () {
  exNode(P_FILT.g, P_FILT.ex).add(box(0.035, 0.075, 0.18, MAT.filt, 0.905, -0.218, 0));
  const an = exNode(P_ABOX.g, P_ABOX.ex), duct = M(0x2b3138, { roughness: 0.6, metalness: 0.2 });
  an.add(mesh(sweep(rline([V(0.888, -0.218, 0), V(0.8, -0.262, 0), V(0.68, -0.345, 0), V(0.61, -0.366, 0)], 0.06, 5), 0.043, 14), duct));
  an.add(mesh(slab('x', 0.485, 0.615, -0.058, 0.058, -0.396, -0.34, 0.015), duct));
  heatFlap.position.set(0.535, -0.367, 0.058); heatFlap.add(box(0.05, 0.045, 0.004, MAT.s_heat, 0.025, 0, 0)); an.add(heatFlap);
  const air = () => E.rpm > 150, arate = () => 0.3 + 1.2 * E.air;
  flow(rline([V(1.12, -0.218, 0), V(0.93, -0.218, 0), V(0.8, -0.262, 0), V(0.68, -0.345, 0), V(0.57, -0.368, 0), V(0.55, -0.34, 0), V(0.55, -0.2, 0)], 0.04, 4), { part: P_ABOX, col: SYS.air, size: 0.013, gap: 0.09, v: 0.9, on: () => air() && !(E.sys === 'carb' && E.heat), rate: arate });
  INTAKE_PATH.forEach((P, c) => flow([V(0.55, -0.2, 0)].concat(P), { part: P_INTAKE, col: SYS.air, size: 0.011, gap: 0.07, v: 1.4, on: air, rate: () => valveLift('in', phaseOf(c, E.th)) / EN.lift * (0.4 + E.air) }));
  STACK_PATH.forEach((P, c) => flow(P, { part: P_STACK, col: SYS.exh, size: 0.011, gap: 0.07, v: 1.6, on: () => E.running, rate: () => valveLift('ex', phaseOf(c, E.th)) / EN.lift * (0.4 + E.air) }));
  const tl = P_MUFF.tail.slice(), last = tl[tl.length - 1]; tl.push(last.clone().add(V(-0.25, -0.2, 0.03)), last.clone().add(V(-0.75, -0.32, 0.08)));
  flow([V(0.3, -0.345, -0.2), V(0.3, -0.345, 0.14)].concat(tl), { part: P_MUFF, col: SYS.exh, size: 0.014, gap: 0.09, v: 1.3, on: () => E.running, rate: arate });
  /* Vergaservorwärmung: Schlauch vom Wärmetauscher am Schalldämpfer zur Klappe im Luftkasten */
  pipe(P_CHEAT, [V(0.33, -0.275, 0.09), V(0.4, -0.3, 0.1), V(0.47, -0.345, 0.09), V(0.535, -0.367, 0.062)], 0.02, MAT.s_heat, { rad: 0.04, seg: 10, flow: { col: SYS.heat, size: 0.013, gap: 0.07, v: 0.8, on: () => E.rpm > 150 && E.heat, rate: arate } });
  exNode(P_ALTAIR.g, P_ALTAIR.ex).add(box(0.05, 0.045, 0.006, MAT.s_air, 0.56, -0.367, 0.061));
  /* Kabinenheizung: Luft um den Schalldämpfer, Ventil am Brandschott, Auslässe am Boden und an der Scheibe */
  const heatOn = () => E.running && E.cabinHeat;
  pipe(P_CABHEAT, [V(0.27, -0.29, -0.1), V(0.14, -0.3, -0.2), V(0.03, -0.33, -0.23)], 0.022, MAT.s_heat, { rad: 0.05, seg: 10, flow: { col: SYS.heat, size: 0.014, v: 0.7, on: heatOn } });
  P_CABHEAT.g.add(box(0.05, 0.07, 0.08, MAT.dark, 0.0, -0.33, -0.23));
  pipe(P_CABHEAT, [V(-0.03, -0.33, -0.23), V(-0.14, -0.41, -0.23), V(-0.2, -0.42, -0.3)], 0.018, MAT.s_heat, { rad: 0.04, seg: 8, flow: { col: SYS.heat, size: 0.012, v: 0.7, on: heatOn } });
  pipe(P_CABHEAT, [V(-0.14, -0.41, -0.23), V(-0.16, -0.42, 0.3), V(-0.2, -0.42, 0.32)], 0.018, MAT.s_heat, { rad: 0.04, seg: 8, flow: { col: SYS.heat, size: 0.012, v: 0.7, on: heatOn } });
  pipe(P_CABHEAT, [V(-0.05, -0.33, -0.2), V(-0.09, 0.1, -0.12), V(-0.12, 0.27, 0)], 0.014, MAT.s_heat, { rad: 0.05, seg: 8, flow: { col: SYS.heat, size: 0.011, v: 0.7, on: heatOn } });
  [1, -1].forEach(s => { const a = wingPt(s * 0.66, 0.02, true, 0.2); P_VENTS.g.add(rod(a.clone().add(V(0.03, 0, 0)), a.clone().add(V(-0.1, -0.02, 0)), 0.022, MAT.dark, 10)); pipe(P_VENTS, [a.clone().add(V(-0.1, -0.02, 0)), V(-0.76, 0.66, s * 0.52), V(-0.8, 0.6, s * 0.46)], 0.016, MAT.s_air, { rad: 0.04 }); });
})();

/* ---------- Schmierung: Druckölkreis ---------- */
const P_GAL = epart('oil-galleries', 'oil', { exHide: true }), P_OSENS = epart('engine-sensors', 'engine', { exHide: true });
(function () {
  const on = () => E.rpm > 30, rate = () => 0.3 + E.rpm / 2000, F = o => Object.assign({ col: SYS.oil, v: 0.45, on: on, rate: rate }, o || {});
  flow(rline([V(0.47, -0.222, 0), V(0.34, -0.205, 0), V(0.262, -0.15, 0), V(0.262, -0.092, 0)], 0.03), F({ part: P_OPUMP }));
  pipe(P_GAL, [V(0.262, -0.07, 0.02), V(0.25, -0.082, 0.07), V(0.2, -0.082, 0.07)], 0.006, MAT.s_oil, { rad: 0.02, flow: F() });
  pipe(P_GAL, [V(0.2, -0.06, 0.07), V(0.26, 0.05, 0.085), V(0.31, 0.137, 0.082)], 0.006, MAT.s_oil, { rad: 0.03, flow: F() });
  [1, -1].forEach(s => {
    pipe(P_GAL, [V(0.31, 0.137, s * 0.082), V(0.745, 0.137, s * 0.082)], 0.006, MAT.s_oil, { flow: F() });
    [0.345, 0.535, 0.745].forEach(x => pipe(P_GAL, [V(x, 0.137, s * 0.082), V(x, 0.06, s * 0.05), V(x, 0.03, s * 0.012)], 0.004, MAT.s_oil, { rad: 0.02, flow: F({ gap: 0.05 }) }));
  });
  pipe(P_GAL, [V(0.31, 0.137, 0.082), V(0.31, 0.14, -0.082)], 0.006, MAT.s_oil, { flow: F() });
  /* Geber: Öldruck, Öltemperatur, Zylinderkopftemperatur, Abgastemperatur; Kabel zum Instrumentenbrett */
  P_OSENS.g.add(rod(V(0.26, 0.0, 0.135), V(0.26, 0.0, 0.165), 0.014, MAT.s_elec, 10), rod(V(0.215, -0.04, 0.105), V(0.19, -0.04, 0.105), 0.008, MAT.s_elec, 8));
  const cht = cylWorld(2, V(0.05, -0.07, 0.31)), egt = STACK_PATH[2][3]; P_OSENS.g.add(rod(cht, cht.clone().add(V(0, -0.03, 0)), 0.006, MAT.s_elec, 8), rod(egt, egt.clone().add(V(0.02, 0, 0.035)), 0.005, MAT.s_elec, 8));
  pipe(P_OSENS, [V(0.26, 0.0, 0.165), V(0.15, 0.05, 0.25), V(0.02, 0.08, 0.3), V(-0.2, 0.05, 0.3), V(-0.43, -0.02, 0.3)], 0.004, MAT.s_elec, { rad: 0.05 });
  pipe(P_OSENS, [cht.clone().add(V(0, -0.03, 0)), V(0.3, -0.2, 0.36), V(0.1, -0.05, 0.33), V(0.02, 0.08, 0.3)], 0.003, MAT.s_elec, { rad: 0.05 });
})();

/* ---------- Elektrik ---------- */
const P_BAT = part('battery', 'elec'), P_JBOX = part('junction-box', 'elec'), P_BUSBAR = part('bus-bars', 'elec'), P_WIRE = part('wiring', 'elec'), P_PLEAD = epart('p-leads', 'ign', { exHide: true }), P_ELT = part('elt', 'elec');
const P_INSTR = part('instruments', 'inst');
(function () {
  P_BAT.g.add(box(0.13, 0.15, 0.19, MAT.black, 0.078, -0.03, -0.34), box(0.125, 0.012, 0.185, MAT.red, 0.078, 0.05, -0.34));
  [-0.4, -0.28].forEach((z, i) => P_BAT.g.add(rod(V(0.078, 0.056, z), V(0.078, 0.075, z), 0.011, i ? MAT.dark : MAT.red, 8)));
  P_JBOX.g.add(box(0.06, 0.11, 0.17, MAT.dark, 0.04, 0.17, -0.2)); [-0.25, -0.2, -0.15].forEach(z => P_JBOX.g.add(rod(V(0.07, 0.17, z), V(0.085, 0.17, z), 0.017, MAT.s_elec, 10)));
  P_BUSBAR.g.add(box(0.012, 0.016, 0.4, MAT.brass, BUS.x, BUS.y, -0.25), box(0.012, 0.016, 0.3, MAT.copper, BUS.x, BUS.y, 0.25), rod(V(BUS.x, BUS.y, -0.05), V(BUS.x, BUS.y, 0.1), 0.004, MAT.s_elec, 6));
  const W = (pts, r, on, rate, rev) => pipe(P_WIRE, pts, r || 0.004, MAT.s_elec, { rad: 0.04, rev: rev, flow: { col: SYS.elec, size: 0.0075, gap: 0.17, v: 0.9, on: on, rate: rate } });
  const any = function () { const a = arguments; return () => { if (!E.bus) return false; for (let i = 0; i < a.length; i++) if (E.sw[a[i]]) return true; return false; }; };
  W([V(0.078, 0.075, -0.4), V(0.078, 0.14, -0.33), V(0.05, 0.17, -0.285)], 0.006, () => E.bus && Math.abs(E.amps) > 0.3, () => clamp(Math.abs(E.amps) / 12, 0.3, 2) * (E.amps > 0 ? -1 : 1));
  W([V(0.07, 0.12, -0.2), V(0.2, -0.2, -0.24), V(0.6, -0.31, -0.2), V(0.78, -0.095, -0.142)], 0.006, () => E.starter && E.bus, () => 2.5);
  W([V(0.8, -0.135, 0.19), V(0.5, -0.31, 0.25), V(0.14, -0.27, 0.22), V(0.03, 0.02, 0.0), V(0.05, 0.2, -0.14)], 0.005, () => E.altOn, () => clamp(E.load / 15, 0.4, 2.2));
  W([V(0.02, 0.17, -0.2), V(-0.2, 0.08, -0.32), V(BUS.x, BUS.y, -0.32)], 0.005, () => E.bus && E.load > 0, () => clamp(E.load / 15, 0.4, 2.2));
  /* Kabelbäume: linker Flügel (Positionslicht, Blitz, Lande- und Rolllicht, Pitotheizung), rechter Flügel (Lichter, Klappenmotor), Heck (Beacon, Hecklicht) */
  const run = s => [V(BUS.x, BUS.y, s * 0.42), wall(-0.45, 0.12, s, 0.03), postF(0.24, s, 0.03), postF(0.585, s, 0.03), Wp(s * 0.45, 0.12, 0.3), Wp(s * 0.75, 0.3), Wp(s * 2.55, 0.3), Wp(s * 5.22, 0.3), wingPt(s * 5.44, 0.2, true, 0.3)];
  W(run(-1), 0.004, any('nav', 'strobe', 'land', 'taxi', 'pitot')); W(run(1), 0.004, () => E.bus && (E.sw.nav || E.sw.strobe || E.flapMoving));
  W([V(BUS.x, BUS.y, -0.2), V(-0.5, -0.46, -0.3), V(-2.2, -0.47, -0.3), V(-2.9, -0.36, -0.28), V(-4.5, -0.1, -0.1), V(-5.3, 0.2, 0), vtPt(0.62, 0.3, 1).setZ(0), vtPt(1.72, 0.2, 1).setZ(0)], 0.004, any('bcn', 'nav'));
  W([V(BUS.x, BUS.y, -0.1), V(-0.4, -0.3, -0.1), V(-0.34, -0.5, -0.06)], 0.0035, () => E.bus && E.pump && E.sys === 'inj').userData.only = 'inj';
  W([V(BUS.x, BUS.y, -0.38), GP.tc.clone().add(V(0.08, 0, 0))], 0.003, () => E.bus);
  /* Kurzschlussleitungen (P-Leads) von den Magneten zum Zündschalter */
  [['L', MAT.ignL], ['R', MAT.ignR]].forEach(q => { const p = MAGPOS[q[0]]; pipe(P_PLEAD, [V(0.14, p.y - 0.04, p.z), V(0.08, 0.0, p.z * 1.6), V(0.01, 0.05, -0.3), V(-0.2, -0.05, -0.4), V(-0.455, -0.11, -0.44)], 0.003, q[1], { rad: 0.05 }); });
  P_PLEAD.g.add(rod(V(-0.455, -0.11, -0.44), V(-0.5, -0.11, -0.44), 0.018, MAT.dark, 12));
  P_ELT.g.add(box(0.2, 0.08, 0.09, MAT.filt, -3.3, 0.0, 0.2));
  Object.keys(GP).forEach(k => P_INSTR.g.add(rod(GP[k], GP[k].clone().add(V(0.085, 0, 0)), 0.04 * GPS, MAT.dark, 16)));
})();

/* ---------- Lichter und Antennen ---------- */
const P_NAV = part('nav-lights', 'light'), P_STROBE = part('strobes', 'light'), P_BEACON = part('beacon', 'light'), P_LAND = part('landing-lights', 'light'), P_ANT = part('antennas', 'light');
const LIGHTS = { nav: [], strobe: [], bcn: [], land: [], taxi: [] };
(function () {
  const lens = (p, pos, col, r, key, size) => { p.g.add(ball(r, M(col, { roughness: 0.2, emissive: lin(col), emissiveIntensity: 0.15 }), pos.x, pos.y, pos.z, 10)); const g = glow(col, size); g.position.copy(pos); g.visible = false; p.g.add(g); LIGHTS[key].push(g); return g; };
  lens(P_NAV, wingPt(-5.49, 0.12, true, 0.3), 0xff2a2a, 0.028, 'nav', 0.36); lens(P_NAV, wingPt(5.49, 0.12, true, 0.3), 0x22e06a, 0.028, 'nav', 0.36); lens(P_NAV, V(-6.285, 0.095, 0), 0xffffff, 0.02, 'nav', 0.3);
  [1, -1].forEach(s => lens(P_STROBE, wingPt(s * 5.5, 0.4, true, 0.2), 0xffffff, 0.024, 'strobe', 1.0));
  const bp = vtPt(VT.y1, 0.2, 1).setZ(0).add(V(0, 0.03, 0)); P_BEACON.g.add(rod(bp.clone().add(V(0, -0.035, 0)), bp.clone().add(V(0, -0.012, 0)), 0.022, MAT.dark, 10)); lens(P_BEACON, bp, 0xff2a2a, 0.026, 'bcn', 0.9);
  [[-2.95, 'land'], [-3.14, 'taxi']].forEach(q => {
    const p = wingPt(q[0], 0.012, true, 0.1); P_LAND.g.add(rod(p.clone().add(V(-0.03, 0, 0)), p.clone().add(V(0.012, 0, 0)), 0.045, MAT.chrome, 16));
    lens(P_LAND, p.clone().add(V(0.02, 0, 0)), 0xfff4d6, 0.03, q[1], 0.55);
    const beam = mesh(new T.ConeGeometry(q[1] === 'land' ? 0.9 : 1.5, 6, 20, 1, true), new T.MeshBasicMaterial({ color: lin(0xfff4d6), transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    beam.geometry.translate(0, -3, 0); beam.rotation.z = PI / 2 - (q[1] === 'land' ? 0.1 : 0.2); beam.position.copy(p); beam.visible = false; beam.raycast = function () {}; beam.userData.keep = true; P_LAND.g.add(beam); LIGHTS[q[1]].push(beam);
  });
  const wm = M(0xf1f3f5, { roughness: 0.4 });
  [[-1.25, 0.2], [-1.95, -0.2]].forEach(q => P_ANT.g.add(rod(V(q[0], fusTop(q[0]) - 0.01, q[1]), V(q[0] - 0.2, fusTop(q[0]) + 0.36, q[1]), 0.008, wm, 8, 0.004)));
  const vp = vtPt(1.6, 0.22, 1).setZ(0); [1, -1].forEach(s => P_ANT.g.add(rod(vp, vp.clone().add(V(-0.28, 0.02, s * 0.3)), 0.005, MAT.chrome, 6)));
  P_ANT.g.add(box(0.1, 0.07, 0.006, wm, -1.1, fusBot(-1.1) - 0.03, 0.12), rod(V(-0.92, fusTop(-0.92) - 0.004, 0), V(-0.92, fusTop(-0.92) + 0.016, 0), 0.045, wm, 16), rod(V(-3.13, fusTop(-3.13) - 0.01, 0), V(-3.37, fusTop(-3.13) + 0.31, 0), 0.006, wm, 6, 0.003));
})();
/* Lichter schalten: t = Zeit in Sekunden für Beacon und Blitzlichter */
function setLights(t) {
  const b = !!E.bus, sp = t % 1.3, want = { nav: b && E.sw.nav, bcn: b && E.sw.bcn && (t % 1.15) < 0.13, strobe: b && E.sw.strobe && (sp < 0.05 || (sp > 0.15 && sp < 0.2)), land: b && E.sw.land, taxi: b && E.sw.taxi };
  let ch = false;                     // nur echte Wahrheitswerte: three.js zeichnet ein Objekt mit visible = undefined
  for (const k in want) LIGHTS[k].forEach(g => { const v = !!want[k]; if (g.visible !== v) { g.visible = v; ch = true; } });
  return ch;                          // geändert: das Bild muss neu gezeichnet werden, auch wenn sich sonst nichts bewegt
}

/* ---------- Steuerung: Seile, Stangen, Trimmung, Klappenantrieb ---------- */
const P_ACAB = part('aileron-cables', 'ctl'), P_ECAB = part('elevator-cables', 'ctl'), P_RCAB = part('rudder-cables', 'ctl'), P_STEER = part('steering-rods', 'gear'), P_TRIM = part('trim-system', 'ctl'), P_FDRIVE = part('flap-drive', 'ctl'), P_ECTL = epart('engine-control-cables', 'engine', { exHide: true });
(function () {
  const cab = (p, pts, r) => pipe(p, pts, r || 0.003, MAT.s_ctl, { rad: 0.035 }), COL = V(-0.38, -0.4, 0), RUDBAR = V(vtHinge(0.44) + 0.005, 0.44, 0);          // Ruderhebel unten am Seitenruder, ragt wie beim Vorbild seitlich aus dem Rumpfende
  /* Steuersäule hinter dem Brett */
  P_ACAB.g.add(rod(V(PANEL.x + 0.03, 0.0, -0.27), V(PANEL.x + 0.03, 0.0, 0.27), 0.012, MAT.chrome, 8), rod(V(PANEL.x + 0.03, 0.0, 0), COL, 0.014, MAT.steel, 8));
  [1, -1].forEach(s => {
    const bc = Wp(s * 3.4, 0.66), hingeP = wingPt(s * 3.4, WING.ail[2] + 0.03, false, 0.6);
    cab(P_ACAB, [COL, V(-0.6, -0.47, s * 0.3), V(-1.55, -0.47, s * 0.42), postR(-0.44, s, 0.035), postR(0.585, s, 0.035), Wp(s * 0.44, 0.665, 0.3), Wp(s * 0.75, 0.64), Wp(s * 2.55, 0.64), bc]);
    P_ACAB.g.add(box(0.07, 0.01, 0.07, MAT.steel, bc.x, bc.y, bc.z), rod(bc, hingeP, 0.006, MAT.steel, 6));
    cab(P_RCAB, [V(-0.2, -0.42, s * 0.2), V(-0.5, -0.46, s * 0.25), V(-2.2, -0.47, s * 0.24), V(-2.9, -0.36, s * 0.22), V(-4.6, -0.1, s * 0.1), V(-5.6, 0.2, s * 0.07), V(RUDBAR.x + 0.012, RUDBAR.y, s * 0.07)]);
    P_STEER.g.add(rod(V(-0.2, -0.42, s * 0.2), V(0.079, -0.525, s * 0.045), 0.006, MAT.steel, 6));
    cab(P_ECAB, [COL, V(-0.6, -0.46, s * 0.04), V(-2.2, -0.47, s * 0.04), V(-2.9, -0.37, s * 0.04), V(-4.6, -0.1, s * 0.03), V(-5.45, 0.1 + s * 0.035, s * 0.02)]);
  });
  cab(P_ACAB, [Wp(-3.4, 0.68), Wp(-0.75, 0.68), V(-1.6, 0.735, 0), Wp(0.75, 0.68), Wp(3.4, 0.68)]);                     // Ausgleichsseil zwischen den Querrudern
  P_ECAB.g.add(box(0.012, 0.13, 0.03, MAT.steel, -5.45, 0.1, 0), rod(V(-5.45, 0.14, 0), V(HT.xh - 0.03, HT.y - 0.05, 0), 0.007, MAT.steel, 6));
  P_RCAB.g.add(box(0.03, 0.012, 0.17, MAT.steel, RUDBAR.x, RUDBAR.y, 0), rod(RUDBAR, V(vtHinge(0.52), 0.52, 0), 0.008, MAT.steel, 6));
  /* Trimmung: Rad, Kette und Seile zur Spindel im rechten Höhenleitwerk, Stange zur Trimmklappe */
  cab(P_TRIM, [V(-0.62, -0.3, 0.03), V(-0.7, -0.45, 0.1), V(-2.2, -0.47, 0.12), V(-2.9, -0.36, 0.12), V(-4.6, -0.08, 0.06), V(-5.4, 0.18, 0.1), V(-5.72, HT.y, 0.55)]);
  P_TRIM.g.add(rod(V(-5.72, HT.y, 0.55), V(-5.84, HT.y, 0.55), 0.014, MAT.brass, 10), rod(V(-5.84, HT.y, 0.55), htPt(0.55, 0.88, false), 0.005, MAT.steel, 6));
  /* Klappen: Elektromotor mit Spindel im rechten Flügel, Stange zur rechten Klappe, Seile zur linken */
  const m0 = Wp(1.15, 0.5), m1 = Wp(1.15, 0.66);
  P_FDRIVE.g.add(rod(m0, Wp(1.15, 0.58), 0.032, MAT.dark, 14), rod(Wp(1.15, 0.58), m1, 0.009, MAT.brass, 8), rod(m0.clone().add(V(0.035, 0, 0)), m0, 0.024, MAT.s_elec, 12));
  [1, -1].forEach(s => { const a = Wp(s * 1.15, 0.66); P_FDRIVE.g.add(box(0.06, 0.01, 0.06, MAT.steel, a.x, a.y, a.z), rod(a, wingPt(s * 1.15, WING.flap[2] + 0.03, false, 0.6), 0.006, MAT.steel, 6)); });
  cab(P_FDRIVE, [Wp(1.15, 0.66), Wp(0.75, 0.66), V(-1.72, 0.735, 0), Wp(-0.75, 0.66), Wp(-1.15, 0.66)]);
  /* Bowdenzüge für Gas, Gemisch und Vergaservorwärmung */
  const bw = (z, to) => pipe(P_ECTL, [V(PANEL.x + 0.04, -0.105, z), V(-0.15, -0.16, z), V(0.02, -0.2, z * 0.8 + 0.05), V(0.3, -0.3, 0.16), to], 0.0035, MAT.black, { rad: 0.06 });
  bw(0.0, V(MIX0.x, -0.262, 0.05)); bw(0.085, V(MIX0.x + 0.02, -0.3, 0.06)); bw(-0.085, V(0.535, -0.367, 0.062)).userData.only = 'carb';
})();

/* ---------- Bremsen ---------- */
const P_BLINE = part('brake-lines', 'gear');
(function () {
  [-0.36, -0.18].forEach((z, i) => {
    const s = i ? 1 : -1, c = MAINW[i ? 0 : 1];
    P_BLINE.g.add(rod(V(-0.19, -0.33, z), V(-0.15, -0.42, z), 0.012, MAT.s_hyd, 8));                                       // Hauptbremszylinder an den Pedalen des Piloten
    pipe(P_BLINE, [V(-0.15, -0.42, z), V(-0.3, -0.47, z), V(-1.3, -0.47, s * 0.3), V(-1.47, -0.56, s * 0.44), V(-1.475, c.y + 0.07, s * (WHEEL.mz - 0.2)), V(c.x - 0.085, c.y + 0.045, s * (WHEEL.mz - 0.107))], 0.0045, MAT.s_hyd, { rad: 0.04, flow: { col: SYS.hyd, size: 0.008, gap: 0.08, v: 0.25, on: () => E.brake } });
  });
})();

/* ---------- Pitot-Statik, Unterdruck, Überziehwarnung ---------- */
const P_PITOT = part('pitot-tube', 'inst'), P_PLINE = part('pitot-line', 'inst'), P_STATIC = part('static-system', 'inst'), P_VACSYS = part('vacuum-system', 'inst'), P_STALL = part('stall-warning', 'inst');
(function () {
  const p0 = wingPt(-2.8, 0.32, false, 1), p1 = p0.clone().add(V(0.02, -0.1, 0));
  P_PITOT.g.add(mesh(sweep(rline([p0, p1, p1.clone().add(V(0.2, 0, 0))], 0.025, 4), 0.0085, 8), MAT.chrome));
  pipe(P_PLINE, [p0, Wp(-2.8, 0.3), Wp(-0.75, 0.3), Wp(-0.44, 0.13, 0.3), postF(0.585, -1, 0.045), postF(0.24, -1, 0.045), wall(-0.45, 0.16, -1, 0.045), V(-0.4, 0.152, -0.45), GP.asi.clone().add(V(0.085, 0, -0.02))], 0.0045, MAT.s_pitot, { rad: 0.04 });
  /* Statikdruck: Öffnung links vorn am Rumpf, Leitung zu Fahrtmesser, Höhenmesser und Variometer, Notventil unter dem Brett */
  const sp = V(-0.2, -0.02, -fusHalf(-0.2, -0.02) - 0.002);
  P_STATIC.g.add(rod(sp, sp.clone().add(V(0, 0, -0.004)), 0.022, MAT.chrome, 16), rod(sp, sp.clone().add(V(0, 0, -0.005)), 0.005, MAT.black, 8));
  const j = V(-0.355, 0.09, -0.2);
  pipe(P_STATIC, [sp, V(-0.25, -0.02, -0.5), V(-0.34, 0.05, -0.45), j], 0.0045, MAT.s_stat, { rad: 0.04 });
  [GP.asi, GP.alt, GP.vsi].forEach(g => pipe(P_STATIC, [j, V(-0.355, g.y - 0.045, g.z), g.clone().add(V(0.085, -0.03, 0))], 0.0045, MAT.s_stat, { rad: 0.02 }));
  pipe(P_STATIC, [j, V(-0.4, -0.1, -0.2), V(-0.455, -0.14, -0.2)], 0.0045, MAT.s_stat, { rad: 0.02 }); P_STATIC.g.add(rod(V(-0.455, -0.14, -0.2), V(-0.5, -0.14, -0.2), 0.011, MAT.red, 10));
  /* Unterdruck: Kabinenluft, Filter, Kreisel (Horizont und Kurskreisel), Regelventil, Pumpe am Motor, ins Freie */
  const on = () => E.rpm > 100, rate = () => 0.2 + E.suction / 4, F = { col: SYS.vac, size: 0.009, gap: 0.08, v: 0.5, on: on, rate: rate };
  P_VACSYS.g.add(rod(V(-0.36, 0.2, 0.1), V(-0.36, 0.2, 0.17), 0.035, MAT.ceramic, 14), box(0.04, 0.04, 0.04, MAT.s_vac, -0.3, 0.06, -0.02));
  pipe(P_VACSYS, [V(-0.36, 0.2, 0.1), V(-0.34, 0.2, -0.1), GP.ai.clone().add(V(0.085, 0.03, 0))], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [V(-0.34, 0.2, -0.1), V(-0.33, 0.1, -0.16), GP.dg.clone().add(V(0.085, 0.03, 0))], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [GP.ai.clone().add(V(0.085, -0.03, 0)), V(-0.31, 0.1, -0.2), V(-0.3, 0.06, -0.04)], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [GP.dg.clone().add(V(0.085, -0.03, 0)), V(-0.31, 0.0, -0.16), V(-0.3, 0.04, -0.03)], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [V(-0.28, 0.06, -0.02), V(-0.1, 0.08, 0), V(0.04, 0.03, 0), V(0.125, 0.012, 0)], 0.007, MAT.s_vac, { rad: 0.04, flow: F });
  pipe(P_VACSYS, [V(0.17, -0.028, 0), V(0.16, -0.2, -0.03), V(0.13, -0.4, -0.04)], 0.007, MAT.s_vac, { rad: 0.04, flow: F });
  /* Überziehwarnung: Öffnung in der linken Flügelnase, Schlauch zum Horn an der Kabinendecke */
  const w0 = wingPt(-1.9, 0.02, false, 1); P_STALL.g.add(box(0.012, 0.012, 0.06, MAT.black, w0.x + 0.004, w0.y, w0.z));
  pipe(P_STALL, [w0, Wp(-1.9, 0.12), Wp(-0.75, 0.12), V(-0.68, 0.7, -0.46)], 0.005, M(0xd9c26a, { roughness: 0.6 }), { rad: 0.04 });
  P_STALL.g.add(rod(V(-0.68, 0.7, -0.46), V(-0.72, 0.68, -0.44), 0.018, MAT.dark, 10));
})();
