/* Piper Arrow, Teil 30: Flugzeugsysteme. Kraftstoff mit Einspritzung, Ansaugluft, Abgas und Heizung, Schmierung, Elektrik und Zündung, Steuerung, Bremsen,
   Pitot-Statik, Unterdruck, Überziehwarnung, Lichter und Antennen. Leitungsführung schematisch.
   Strömungspunkte laufen nur, wenn im Motorlauf (E) wirklich etwas fliesst. */
const Wp = (z, xc, k) => wingPt(z, xc, false, k == null ? 0.45 : k);          // Punkt im Flügel, zwischen Sehne und Unterseite
const GPS = PANEL.w / 1.04, PB = PANEL.x + 0.03, gp = (dy, z) => V(PB, PANEL.y + dy * GPS, z * GPS);          // Lage der sechs Instrumente auf dem Brett
const GP = { asi: gp(0.087, -0.345), ai: gp(0.087, -0.223), alt: gp(0.087, -0.102), tc: gp(-0.036, -0.345), dg: gp(-0.036, -0.223), vsi: gp(-0.036, -0.102) };
const BUS = V(PB + 0.01, -0.12, -0.3);

/* ---------- Kraftstoff ---------- */
const fuelMove = () => E.ff > 0.15 || (E.pump && E.bus && E.supply);
const fuelRate = () => 0.35 + E.ff / 10;
const feeds = s => E.sel === (s < 0 ? 'LEFT' : 'RIGHT');
const FL = (on, rate) => ({ col: SYS.fuel, v: 0.5, on: on || fuelMove, rate: rate || fuelRate });
const P_TANKS = part('tanks', 'fuel'), P_VENT = part('fuel-vent', 'fuel'), P_FLINE = part('fuel-lines', 'fuel'), P_SEL = part('fuel-selector', 'fuel'), P_DRAIN = part('fuel-drains', 'fuel');
const P_AUX = part('aux-fuel-pump', 'fuel'), P_STRAIN = part('fuel-strainer', 'fuel');
const TANKLIQ = {}, TK = { z0: 1.95, z1: 3.55, a: 0.02, b: 0.285 };
(function () {
  const ring = (z, k) => { const r = [], n = 8; for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(TK.b, TK.a, Math.sin(i / n * PI / 2)), true, k)); for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(TK.a, TK.b, 1 - Math.cos(i / n * PI / 2)), false, k)); return r; };
  const shell = M(SYS.fuel, { roughness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), selP = wall(-0.66, -0.25, -1, 0.05);
  [1, -1].forEach(s => {
    P_TANKS.g.add(mesh(loft([ring(s * TK.z0, 0.9), ring(s * WING.brk, 0.9), ring(s * TK.z1, 0.9)], { capA: true, capB: true }), shell));
    const g = loft([ring(s * (TK.z0 + 0.01), 0.85), ring(s * WING.brk, 0.85), ring(s * (TK.z1 - 0.01), 0.85)], { capA: true, capB: true }); g.computeBoundingBox();
    const m = mesh(g, MAT.tank); m.userData.keep = true; m.userData.y0 = g.boundingBox.min.y; m.renderOrder = 2; P_TANKS.g.add(m); TANKLIQ[s] = m;
    const cap = wingPt(s * 3.25, 0.17, true, 1); P_TANKS.g.add(rod(cap.clone().add(V(0, -0.002, 0)), cap.clone().add(V(0, 0.005, 0)), 0.04, MAT.alu, 20, 0.036), box(0.05, 0.008, 0.012, MAT.red, cap.x, cap.y + 0.008, cap.z));
    /* Entnahme innen am tiefsten Punkt, vor dem Holm zum Rumpf, zum Wahlschalter an der linken Seitenwand */
    const on = () => fuelMove() && feeds(s), pts = [Wp(s * (TK.z0 + 0.02), 0.22, 0.7), Wp(s * 1.2, 0.24, 0.5), Wp(s * 0.66, 0.24, 0.4), V(-1.36, -0.50, s * 0.5)];
    if (s > 0) pts.push(V(-1.34, -0.505, 0.1), V(-1.28, -0.505, -0.44), V(-0.80, -0.49, -0.47)); else pts.push(V(-1.2, -0.49, -0.5), V(-0.74, -0.47, -0.5));
    pts.push(selP.clone().add(V(s > 0 ? -0.02 : 0.02, -0.03, 0)));
    pipe(P_FLINE, pts, 0.007, MAT.s_fuel, { rad: 0.05, flow: FL(on) });
    const d = wingPt(s * (TK.z0 + 0.05), 0.24, false, 1); P_DRAIN.g.add(rod(d, d.clone().add(V(0, -0.014, 0)), 0.011, MAT.brass, 8));
    const v0 = Wp(s * 3.45, 0.24, 0), vo = wingPt(s * 3.62, 0.27, false, 1);
    pipe(P_VENT, [v0, Wp(s * 3.62, 0.27, 0.3), vo, vo.clone().add(V(0.03, -0.06, 0))], 0.006, MAT.s_air, { rad: 0.02 });
  });
  const st = V(0.06, -0.40, -0.26), ap = V(0.06, -0.32, -0.36);
  P_SEL.g.add(rod(selP.clone().add(V(0, 0, 0.012)), selP.clone().add(V(0, 0, -0.02)), 0.035, MAT.brass, 16));
  pipe(P_FLINE, [selP.clone().add(V(0.03, 0, 0)), V(-0.5, -0.30, -0.49), V(-0.2, -0.36, -0.42), V(-0.02, -0.38, -0.28), st.clone().add(V(0, 0.01, 0))], 0.007, MAT.s_fuel, { rad: 0.04, flow: FL() });
  P_STRAIN.g.add(mesh(revolve([[0, -0.465], [0.028, -0.465], [0.03, -0.41], [0.022, -0.395], [0, -0.395]], { seg: 16 }), MAT.s_fuel, st.x, 0, st.z));
  P_DRAIN.g.add(rod(V(st.x, -0.465, st.z), V(st.x, fusUnder(st.x, st.z) - 0.012, st.z), 0.005, MAT.brass, 6));
  P_AUX.g.add(rod(ap.clone().add(V(0, -0.05, 0)), ap.clone().add(V(0, 0.05, 0)), 0.028, MAT.dark, 14), rod(ap.clone().add(V(0, 0.05, 0)), ap.clone().add(V(0, 0.068, 0)), 0.02, MAT.s_elec, 12));
  pipe(P_FLINE, [st.clone().add(V(0.02, 0, -0.02)), V(0.07, -0.41, -0.33), ap.clone().add(V(0, -0.055, 0))], 0.007, MAT.s_fuel, { rad: 0.02, flow: FL() });
})();
/* Füllstand der Tanks zeigen: f von 0 bis 1 */
function setTank(s, f) { const m = TANKLIQ[s], k = clamp(f, 0.02, 1); m.scale.y = k; m.position.y = m.userData.y0 * (1 - k); }

/* Gemischbildung: Drosselklappe, Einspritzregler, Verteiler, Düsen */
const MIX0 = V(0.55, -0.29, 0);
const P_THR = epart('throttle-valve', 'fuel', { ex: [0, -0.24, 0] }), P_SERVO = epart('fuel-servo', 'fuel', { ex: [0, -0.24, 0] }), P_FDIV = epart('flow-divider', 'fuel', { ex: [0, 0.18, 0] }), P_INJ = epart('injector-lines', 'fuel', { exHide: true }), P_ENGFUEL = epart('engine-fuel-lines', 'fuel', { exHide: true });
const throttlePlate = new T.Group();
(function () {
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.8, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide });
  const tn = exNode(P_THR.g, P_THR.ex);
  throttlePlate.position.set(MIX0.x, -0.262, 0); throttlePlate.add(mesh(new T.CylinderGeometry(0.031, 0.031, 0.003, 24), MAT.brass)); tn.add(throttlePlate);
  tn.add(rod(V(MIX0.x, -0.262, -0.05), V(MIX0.x, -0.262, 0.05), 0.004, MAT.steel, 6));
  const sn = exNode(P_SERVO.g, P_SERVO.ex);
  sn.add(mesh(revolve([[0.034, -0.34], [0.034, -0.245], [0.04, -0.245], [0.04, -0.34]], { seg: 24 }), see, MIX0.x, 0, 0)); sn.add(box(0.075, 0.07, 0.055, MAT.alu, MIX0.x - 0.02, -0.295, -0.068)); sn.add(rod(V(MIX0.x - 0.02, -0.295, -0.096), V(MIX0.x - 0.02, -0.295, -0.115), 0.03, MAT.alu, 16));
  exNode(P_FDIV.g, P_FDIV.ex).add(mesh(revolve([[0, 0.156], [0.024, 0.156], [0.024, 0.176], [0.012, 0.184], [0, 0.184]], { seg: 16 }), MAT.brass, 0.55, 0, 0));
  pipe(P_ENGFUEL, [V(0.06, -0.25, -0.36), V(0.11, -0.16, -0.28), V(0.165, -0.1, -0.13), V(0.185, -0.09, -0.072)], 0.007, MAT.s_fuel, { rad: 0.05, flow: FL() });
  pipe(P_ENGFUEL, [V(0.165, -0.09, -0.072), V(0.16, -0.2, -0.16), V(0.36, -0.25, -0.17), V(MIX0.x - 0.02, -0.295, -0.115)], 0.007, MAT.s_fuel, { rad: 0.04, flow: FL() });
  const go = () => E.ff > 0.15;
  pipe(P_INJ, [V(MIX0.x - 0.02, -0.26, -0.068), V(0.51, -0.2, -0.128), V(0.51, 0.1, -0.128), V(0.53, 0.172, -0.05), V(0.55, 0.176, 0)], 0.005, MAT.s_fuel, { rad: 0.04, flow: FL(go) });
  for (let c = 0; c < 4; c++) { const N = cylWorld(c, V(-EN.vx, 0.097, 0.3)), sd = EN.side[c]; pipe(P_INJ, [V(0.55, 0.176, 0), V(N.x, 0.176, sd * 0.09), V(N.x, 0.16, sd * 0.25), N], 0.0035, MAT.s_fuel, { rad: 0.04, flow: Object.assign(FL(go), { gap: 0.06 }) }); P_INJ.g.add(rod(N, N.clone().add(V(0, -0.016, 0)), 0.007, MAT.brass, 8)); }
})();

/* ---------- Ansaugluft, Abgas, Heizung ---------- */
const P_FILT = epart('air-filter', 'air', { ex: [0.12, -0.1, 0] }), P_ABOX = epart('air-box', 'air', { ex: [0.04, -0.34, 0] }), P_ALTAIR = epart('alternate-air', 'air', { ex: [0.04, -0.34, 0] });
const P_CABHEAT = part('cabin-heat', 'air'), P_VENTS = part('fresh-air', 'air');
(function () {
  exNode(P_FILT.g, P_FILT.ex).add(box(0.03, 0.07, 0.13, MAT.filt, 0.912, -0.185, -0.2));
  const an = exNode(P_ABOX.g, P_ABOX.ex), duct = M(0x2b3138, { roughness: 0.6, metalness: 0.2 });
  an.add(mesh(sweep(rline([V(0.897, -0.185, -0.2), V(0.82, -0.235, -0.2), V(0.70, -0.33, -0.13), V(0.66, -0.365, 0), V(0.61, -0.366, 0)], 0.05, 5), 0.036, 14), duct));
  an.add(mesh(slab('x', 0.505, 0.615, -0.058, 0.058, -0.396, -0.34, 0.015), duct));
  const air = () => E.rpm > 150, arate = () => 0.3 + 1.2 * E.air * E.rpm / 2700;
  flow(rline([V(1.12, -0.185, -0.2), V(0.93, -0.185, -0.2), V(0.82, -0.235, -0.2), V(0.70, -0.33, -0.13), V(0.65, -0.365, 0), V(0.57, -0.368, 0), V(0.55, -0.34, 0), V(0.55, -0.2, 0)], 0.04, 4), { part: P_ABOX, col: SYS.air, size: 0.013, gap: 0.09, v: 0.9, on: air, rate: arate });
  INTAKE_PATH.forEach((P, c) => flow([V(0.55, -0.2, 0)].concat(P), { part: P_INTAKE, col: SYS.air, size: 0.011, gap: 0.07, v: 1.4, on: air, rate: () => valveLift('in', phaseOf(c, E.th)) / EN.lift * (0.4 + E.air) }));
  STACK_PATH.forEach((P, c) => flow(P, { part: P_STACK, col: SYS.exh, size: 0.011, gap: 0.07, v: 1.6, on: () => E.running, rate: () => valveLift('ex', phaseOf(c, E.th)) / EN.lift * (0.4 + E.air) }));
  const tl = P_MUFF.tail.slice(), last = tl[tl.length - 1]; tl.push(last.clone().add(V(-0.25, -0.12, 0.02)), last.clone().add(V(-0.75, -0.2, 0.05)));
  flow([V(0.4, -0.33, -0.2), V(0.4, -0.33, 0.14)].concat(tl), { part: P_MUFF, col: SYS.exh, size: 0.014, gap: 0.09, v: 1.3, on: () => E.running, rate: arate });
  exNode(P_ALTAIR.g, P_ALTAIR.ex).add(box(0.05, 0.045, 0.006, MAT.s_air, 0.56, -0.367, 0.061));
  /* Kabinenheizung: Luft um den Schalldämpfer, Ventil am Brandschott, Auslässe am Boden und an der Scheibe */
  const heatOn = () => E.running && E.cabinHeat, F = (size) => ({ col: SYS.heat, size: size, v: 0.7, on: heatOn });
  pipe(P_CABHEAT, [V(0.37, -0.27, -0.1), V(0.2, -0.24, -0.2), V(0.03, -0.24, -0.21)], 0.022, MAT.s_heat, { rad: 0.05, seg: 10, flow: F(0.014) });
  P_CABHEAT.g.add(box(0.05, 0.07, 0.08, MAT.dark, 0.0, -0.24, -0.21));
  pipe(P_CABHEAT, [V(-0.03, -0.24, -0.21), V(-0.12, -0.41, -0.23), V(-0.2, -0.42, -0.3)], 0.018, MAT.s_heat, { rad: 0.04, seg: 8, flow: F(0.012) });
  pipe(P_CABHEAT, [V(-0.12, -0.41, -0.23), V(-0.16, -0.42, 0.3), V(-0.2, -0.42, 0.32)], 0.018, MAT.s_heat, { rad: 0.04, seg: 8, flow: F(0.012) });
  pipe(P_CABHEAT, [V(-0.05, -0.24, -0.2), V(-0.08, 0.05, -0.12), V(-0.1, 0.15, 0)], 0.014, MAT.s_heat, { rad: 0.05, seg: 8, flow: F(0.011) });
  [1, -1].forEach(s => { const a = wingPt(s * 0.74, 0.012, false, 0.2), b = a.clone().add(V(-0.03, 0, 0)); P_VENTS.g.add(rod(a, b, 0.016, MAT.dark, 10)); pipe(P_VENTS, [b, V(-1.0, -0.46, s * 0.5), V(-0.92, -0.44, s * 0.5), V(-0.84, -0.40, s * 0.52), V(-0.84, -0.32, s * 0.53)], 0.016, MAT.s_air, { rad: 0.04 }); });
})();

/* ---------- Schmierung: Druckölkreis ---------- */
const P_GAL = epart('oil-galleries', 'oil', { exHide: true }), P_OSENS = epart('engine-sensors', 'engine', { exHide: true });
(function () {
  const on = () => E.oilP > 3, rate = () => 0.3 + E.rpm / 2000, F = o => Object.assign({ col: SYS.oil, v: 0.45, on: on, rate: rate }, o || {});
  flow(rline([V(0.47, -0.222, 0), V(0.34, -0.205, 0), V(0.262, -0.15, 0), V(0.262, -0.092, 0)], 0.03), F({ part: P_OPUMP }));
  pipe(P_GAL, [V(0.262, -0.07, 0.02), V(0.25, -0.082, 0.07), V(0.2, -0.082, 0.07)], 0.006, MAT.s_oil, { rad: 0.02, flow: F() });
  pipe(P_GAL, [V(0.2, -0.06, 0.07), V(0.26, 0.05, 0.085), V(0.31, 0.137, 0.082)], 0.006, MAT.s_oil, { rad: 0.03, flow: F() });
  [1, -1].forEach(s => {
    pipe(P_GAL, [V(0.31, 0.137, s * 0.082), V(0.745, 0.137, s * 0.082)], 0.006, MAT.s_oil, { flow: F() });
    [0.345, 0.535, 0.745].forEach(x => pipe(P_GAL, [V(x, 0.137, s * 0.082), V(x, 0.06, s * 0.05), V(x, 0.03, s * 0.012)], 0.004, MAT.s_oil, { rad: 0.02, flow: F({ gap: 0.05 }) }));
  });
  pipe(P_GAL, [V(0.31, 0.137, 0.082), V(0.31, 0.14, -0.082)], 0.006, MAT.s_oil, { flow: F() });
  /* Geber: Öldruck, Öltemperatur, Zylinderkopftemperatur, Abgastemperatur, Ladedruck; Leitungen zum Instrumentenbrett */
  P_OSENS.g.add(rod(V(0.26, 0.0, 0.135), V(0.26, 0.0, 0.165), 0.014, MAT.s_elec, 10), rod(V(0.215, -0.04, 0.105), V(0.19, -0.04, 0.105), 0.008, MAT.s_elec, 8));
  const cht = cylWorld(2, V(0.05, -0.07, 0.31)), egt = STACK_PATH[2][3]; P_OSENS.g.add(rod(cht, cht.clone().add(V(0, -0.03, 0)), 0.006, MAT.s_elec, 8), rod(egt, egt.clone().add(V(0.02, 0, 0.035)), 0.005, MAT.s_elec, 8));
  pipe(P_OSENS, [V(0.26, 0.0, 0.165), V(0.15, 0.03, 0.25), V(0.02, 0.05, 0.28), V(-0.2, 0.04, 0.3), V(PB, -0.05, 0.3)], 0.004, MAT.s_elec, { rad: 0.05 });
  pipe(P_OSENS, [cht.clone().add(V(0, -0.03, 0)), V(0.3, -0.2, 0.36), V(0.1, -0.08, 0.33), V(0.02, 0.05, 0.28)], 0.003, MAT.s_elec, { rad: 0.05 });
  pipe(P_OSENS, [INTAKE_PATH[3][0].clone(), V(0.3, -0.1, -0.22), V(0.02, 0.08, -0.12), V(-0.3, 0.06, 0.02), V(PB, 0.1, 0.05)], 0.0035, MAT.s_vac, { rad: 0.05 });          // Ladedruckleitung vom Ansaugrohr zum Instrument
})();

/* ---------- Elektrik: 14 Volt ---------- */
const P_BAT = part('battery', 'elec'), P_JBOX = part('junction-box', 'elec'), P_BUSBAR = part('bus-bars', 'elec'), P_WIRE = part('wiring', 'elec'), P_PLEAD = epart('p-leads', 'ign', { exHide: true }), P_ELT = part('elt', 'elec');
const P_INSTR = part('instruments', 'inst');
const BATP = V(-3.35, -0.42, 0.13);
(function () {
  P_BAT.g.add(box(0.2, 0.18, 0.17, MAT.black, BATP.x, BATP.y, BATP.z), box(0.195, 0.012, 0.165, MAT.red, BATP.x, BATP.y + 0.095, BATP.z));
  [-0.06, 0.06].forEach((x, i) => P_BAT.g.add(rod(V(BATP.x + x, BATP.y + 0.1, BATP.z), V(BATP.x + x, BATP.y + 0.12, BATP.z), 0.011, i ? MAT.red : MAT.dark, 8)));
  P_JBOX.g.add(box(0.06, 0.09, 0.16, MAT.dark, 0.04, 0.09, -0.3)); [-0.35, -0.3, -0.25].forEach(z => P_JBOX.g.add(rod(V(0.07, 0.09, z), V(0.085, 0.09, z), 0.016, MAT.s_elec, 10)));
  P_BUSBAR.g.add(box(0.012, 0.016, 0.4, MAT.brass, BUS.x, BUS.y, -0.25), box(0.012, 0.016, 0.3, MAT.copper, BUS.x, BUS.y, 0.25), rod(V(BUS.x, BUS.y, -0.05), V(BUS.x, BUS.y, 0.1), 0.004, MAT.s_elec, 6));
  const W = (pts, r, on, rate, rev) => pipe(P_WIRE, pts, r || 0.004, MAT.s_elec, { rad: 0.04, rev: rev, flow: { col: SYS.elec, size: 0.0075, gap: 0.17, v: 0.9, on: on, rate: rate } });
  const any = function () { const a = arguments; return () => { if (!E.bus) return false; for (let i = 0; i < a.length; i++) if (E.sw[a[i]]) return true; return false; }; };
  /* Batterie hinter dem Gepäckraum: dickes Kabel unter dem Boden nach vorn */
  W([V(BATP.x + 0.06, BATP.y + 0.12, BATP.z), V(-3.1, -0.47, 0.36), V(-2.4, -0.49, 0.42), V(-0.3, -0.48, 0.42), V(-0.05, -0.2, 0.4), V(-0.02, 0.12, 0.2), V(0.05, 0.13, -0.24)], 0.006, () => E.bus && Math.abs(E.amps) > 0.3, () => clamp(Math.abs(E.amps) / 12, 0.3, 2) * (E.amps > 0 ? -1 : 1));
  W([V(0.07, 0.05, -0.3), V(0.2, -0.24, -0.3), V(0.6, -0.31, -0.22), V(0.78, -0.064, -0.113)], 0.006, () => E.starter && E.bus, () => 2.5);
  W([V(0.8, -0.135, 0.19), V(0.5, -0.29, 0.25), V(0.14, -0.24, 0.2), V(0.03, 0.0, 0.0), V(0.05, 0.1, -0.23)], 0.005, () => E.altOn, () => clamp(E.load / 15, 0.4, 2.2));
  W([V(0.02, 0.09, -0.3), V(-0.2, 0.04, -0.34), V(BUS.x, BUS.y, -0.32)], 0.005, () => E.bus && E.load > 0, () => clamp(E.load / 15, 0.4, 2.2));
  /* Kabelbäume: beide Flügel (Positionslicht, Blitz, links Pitotheizung), Heck (Beacon, Hecklicht, Hydraulikpumpe), Bug (Landescheinwerfer) */
  const run = s => [V(BUS.x, BUS.y, s * 0.42), V(-0.7, -0.44, s * 0.5), V(-1.44, -0.5, s * 0.5), Wp(s * 0.75, 0.29, 0.5), Wp(s * 1.9, 0.29, 0.5), Wp(s * 3.6, 0.30, 0.5), Wp(s * 5.1, 0.3, 0.3), wingPt(s * 5.34, 0.3, true, 0.3)];
  W(run(-1), 0.004, any('nav', 'strobe', 'pitot')); W(run(1), 0.004, any('nav', 'strobe'));
  W([V(BUS.x, BUS.y, -0.2), V(-0.68, -0.46, -0.3), V(-2.4, -0.47, -0.3), V(-3.2, -0.42, -0.26), V(-4.5, -0.2, -0.1), V(-5.3, 0.0, 0), vtPt(0.5, 0.35, 1).setZ(0), vtPt(1.17, 0.3, 1).setZ(0)], 0.004, any('bcn', 'nav'));
  W([V(BUS.x, BUS.y, -0.16), V(-0.66, -0.47, -0.22), V(-2.4, -0.485, -0.22), V(-3.1, -0.45, -0.2), V(-3.28, -0.36, -0.14)], 0.005, () => E.bus && !!E.hpump, () => 2);
  W([V(0.07, 0.07, -0.26), V(0.2, -0.05, -0.36), V(0.7, -0.05, -0.40), V(0.88, -0.17, -0.1), NOSELT.clone().add(V(-0.06, 0, 0))], 0.0035, any('land'));
  W([V(BUS.x, BUS.y, -0.36), V(-0.2, -0.22, -0.42), V(0.06, -0.25, -0.36)], 0.0035, () => E.bus && E.pump);
  W([V(BUS.x, BUS.y, -0.38), GP.tc.clone().add(V(0.08, 0, 0))], 0.003, () => E.bus);
  /* Kurzschlussleitungen (P-Leads) von den Magneten zum Zündschalter */
  [['L', MAT.ignL], ['R', MAT.ignR]].forEach(q => { const p = MAGPOS[q[0]]; pipe(P_PLEAD, [V(0.14, p.y - 0.04, p.z), V(0.08, 0.0, p.z * 1.6), V(0.01, 0.0, -0.22), V(-0.2, -0.08, -0.4), V(PB, -0.115, -0.44)], 0.003, q[1], { rad: 0.05 }); });
  P_PLEAD.g.add(rod(V(PB, -0.115, -0.44), V(PANEL.x - 0.03, -0.115, -0.44), 0.018, MAT.dark, 12));
  P_ELT.g.add(box(0.2, 0.08, 0.09, MAT.filt, -3.95, -0.18, 0.16));
  Object.keys(GP).forEach(k => P_INSTR.g.add(rod(GP[k], GP[k].clone().add(V(0.085, 0, 0)), 0.04 * GPS, MAT.dark, 16)));
})();

/* ---------- Lichter und Antennen ---------- */
const P_NAV = part('nav-lights', 'light'), P_STROBE = part('strobes', 'light'), P_BEACON = part('beacon', 'light'), P_LAND = part('landing-lights', 'light'), P_ANT = part('antennas', 'light');
const LIGHTS = { nav: [], strobe: [], bcn: [], land: [] };
(function () {
  const lens = (p, pos, col, r, key, size) => { p.g.add(ball(r, M(col, { roughness: 0.2, emissive: lin(col), emissiveIntensity: 0.15 }), pos.x, pos.y, pos.z, 10)); const g = glow(col, size); g.position.copy(pos); g.visible = false; p.g.add(g); LIGHTS[key].push(g); return g; };
  const tip = (s, d) => { const q = wingPt(s * 5.34, 0.10, true, 0.2); return V(q.x - 0.06 - d, q.y + 0.012, q.z); };
  lens(P_NAV, tip(-1, 0), 0xff2a2a, 0.026, 'nav', 0.36); lens(P_NAV, tip(1, 0), 0x22e06a, 0.026, 'nav', 0.36); lens(P_NAV, V(-5.845, -0.215, 0), 0xffffff, 0.02, 'nav', 0.3);
  [1, -1].forEach(s => lens(P_STROBE, tip(s, 0.12).add(V(0, 0.006, s * 0.02)), 0xffffff, 0.022, 'strobe', 1.0));
  [1, -1].forEach(s => { const c = ball(0.05, MAT.glass, 0, 0, 0, 14); c.scale.set(2.3, 0.62, 0.7); c.position.copy(tip(s, 0.06)); c.raycast = function () {}; c.userData.keep = true; P_NAV.g.add(c); });          // Klarsichthaube über Positions- und Blitzlicht
  const bp = V(-5.80, 1.232, 0); P_BEACON.g.add(rod(V(-5.80, 1.17, 0), V(-5.80, 1.21, 0), 0.024, MAT.dark, 12)); lens(P_BEACON, bp, 0xff2a2a, 0.028, 'bcn', 0.9);
  P_LAND.g.add(rod(NOSELT.clone().add(V(-0.045, 0, 0)), NOSELT.clone().add(V(-0.01, 0, 0)), 0.052, MAT.chrome, 20, 0.06)); lens(P_LAND, NOSELT.clone().add(V(-0.03, 0, 0)), 0xfff4d6, 0.032, 'land', 0.6);
  const beam = mesh(new T.ConeGeometry(1.0, 6, 24, 1, true), new T.MeshBasicMaterial({ color: lin(0xfff4d6), transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
  beam.geometry.translate(0, -3, 0); beam.rotation.z = PI / 2 - 0.08; beam.position.copy(NOSELT); beam.visible = false; beam.raycast = function () {}; beam.userData.keep = true; P_LAND.g.add(beam); LIGHTS.land.push(beam);
  const wm = M(0xf1f3f5, { roughness: 0.4 });
  [[-2.75, 0], [-3.35, 0]].forEach(q => P_ANT.g.add(rod(V(q[0], fusTop(q[0]) - 0.01, q[1]), V(q[0] - 0.24, fusTop(q[0]) + 0.29, q[1]), 0.008, wm, 8, 0.004)));
  const vp = vtPt(1.08, 0.72, 1).setZ(0); [1, -1].forEach(s => P_ANT.g.add(rod(vp, vp.clone().add(V(-0.28, 0.02, s * 0.3)), 0.005, MAT.chrome, 6)));
  P_ANT.g.add(box(0.1, 0.07, 0.006, wm, -2.3, fusBot(-2.3) - 0.03, 0.1), rod(V(-1.25, fusTop(-1.25) - 0.004, 0), V(-1.25, fusTop(-1.25) + 0.016, 0), 0.045, wm, 16), rod(V(-3.85, fusTop(-3.85) - 0.01, 0), V(-4.05, fusTop(-3.85) + 0.24, 0), 0.006, wm, 6, 0.003));
})();
/* Lichter schalten: t = Zeit in Sekunden für Beacon und Blitzlichter */
function setLights(t) {
  const b = !!E.bus, sp = t % 1.3, want = { nav: b && E.sw.nav, bcn: b && E.sw.bcn && (t % 1.15) < 0.13, strobe: b && E.sw.strobe && (sp < 0.05 || (sp > 0.15 && sp < 0.2)), land: b && E.sw.land };
  let ch = false;                     // nur echte Wahrheitswerte: three.js zeichnet ein Objekt mit visible = undefined
  for (const k in want) LIGHTS[k].forEach(g => { const v = !!want[k]; if (g.visible !== v) { g.visible = v; ch = true; } });
  return ch;                          // geändert: das Bild muss neu gezeichnet werden, auch wenn sich sonst nichts bewegt
}

/* ---------- Steuerung: Seile, Stangen, Trimmung, Klappengestänge ---------- */
const P_ACAB = part('aileron-cables', 'ctl'), P_SCAB = part('stabilator-cables', 'ctl'), P_BALW = part('balance-weight', 'ctl'), P_RCAB = part('rudder-cables', 'ctl'), P_STEER = part('steering-rods', 'gear'), P_TRIM = part('trim-system', 'ctl'), P_FDRIVE = part('flap-linkage', 'ctl'), P_ECTL = epart('engine-control-cables', 'engine', { exHide: true });
const torque = new T.Group();
(function () {
  const cab = (p, pts, r) => pipe(p, pts, r || 0.003, MAT.s_ctl, { rad: 0.035 }), CX = PANEL.x + 0.05, CY = -0.075, COL = V(CX, -0.47, 0);
  P_ACAB.g.add(rod(V(CX, CY, -0.265), V(CX, CY, 0.265), 0.012, MAT.chrome, 8), rod(V(CX, CY, 0), COL, 0.014, MAT.steel, 8));
  [1, -1].forEach(s => {
    const bc = Wp(s * 3.6, 0.66), hg = wingPt(s * 3.6, WING.ail[2] + 0.03, false, 0.6);
    cab(P_ACAB, [COL, V(-0.75, -0.50, s * 0.12), V(-1.9, -0.50, s * 0.16), V(-2.06, -0.51, s * 0.42), Wp(s * 0.7, 0.67, 0.2), Wp(s * 2.0, 0.66), bc]);
    P_ACAB.g.add(box(0.07, 0.01, 0.07, MAT.steel, bc.x, bc.y, bc.z), rod(bc, hg, 0.006, MAT.steel, 6));
    cab(P_RCAB, [V(-0.24, -0.42, s * 0.2), V(-0.5, -0.47, s * 0.24), V(-2.4, -0.48, s * 0.24), V(-3.2, -0.44, s * 0.2), V(-4.6, -0.32, s * 0.1), V(-5.45, -0.12, s * 0.055)]);
    P_STEER.g.add(rod(V(-0.24, -0.42, s * 0.2), V(0.0, -0.45, s * 0.15), 0.006, MAT.steel, 6), rod(V(0.0, -0.45, s * 0.15), V(0.60, -0.572, s * 0.09), 0.006, MAT.steel, 6), rod(V(0.12, -0.474, s * 0.138), V(0.24, -0.4985, s * 0.126), 0.012, MAT.spring, 8));
    cab(P_SCAB, [COL.clone().add(V(0, s * 0.03 + 0.02, 0)), V(-0.8, -0.47 + s * 0.012, 0.05), V(-2.4, -0.48 + s * 0.012, 0.05), V(-3.2, -0.44 + s * 0.012, 0.05), V(-4.6, -0.30 + s * 0.04, 0.02), V(-5.30, -0.19 + s * 0.09, 0)]);
  });
  cab(P_ACAB, [Wp(-3.6, 0.69), Wp(-0.7, 0.7, 0.2), V(-2.1, -0.53, 0), Wp(0.7, 0.7, 0.2), Wp(3.6, 0.69)]);                     // Ausgleichsseil zwischen den Querrudern
  P_RCAB.g.add(box(0.03, 0.012, 0.14, MAT.steel, vtHinge(-0.1) + 0.02, -0.1, 0), rod(V(vtHinge(-0.1), -0.1, 0), V(vtHinge(0), 0, 0), 0.009, MAT.steel, 8));
  /* Ausgleichsgewicht: Arm nach vorn in den Heckkonus, bewegt sich mit dem Pendelleitwerk */
  const hE = P_STAB.hinge, bw = [rod(V(HT.xh, HT.y, 0), V(-5.12, HT.y - 0.005, 0), 0.014, MAT.steel, 8), box(0.10, 0.09, 0.06, MAT.dark, -5.07, HT.y - 0.005, 0), box(0.02, 0.18, 0.012, MAT.steel, -5.30, HT.y, 0)];
  bw.forEach(m => { m.updateMatrix(); m.applyMatrix4(hE.inv); P_BALW.g.add(m); }); hE.pivot.add(P_BALW.g);
  /* Trimmung: Handrad zwischen den Sitzen, Seile zur Spindel im Heck, Stange zur Klappe an der Hinterkante */
  cab(P_TRIM, [V(-1.13, -0.42, 0.06), V(-1.3, -0.485, 0.09), V(-2.4, -0.485, 0.1), V(-3.2, -0.45, 0.1), V(-4.6, -0.3, 0.06), V(-5.60, -0.25, 0.02)]);
  P_TRIM.g.add(rod(V(-5.60, -0.25, 0.02), V(-5.74, -0.24, 0.015), 0.014, MAT.brass, 10), rod(V(-5.74, -0.24, 0.015), htPt(0.03, 0.83, false), 0.005, MAT.steel, 6));
  /* Klappen: Handhebel, Zugseil, Drehwelle quer unter der Rücksitzbank, Stossstangen zu beiden Klappen */
  const tx = -2.16, ty = -0.535; torque.position.set(tx, ty, 0); P_FDRIVE.g.add(torque);
  torque.add(rod(V(0, 0, -0.68), V(0, 0, 0.68), 0.016, MAT.steel, 12)); [0, 0.66, -0.66].forEach(z => torque.add(box(0.014, 0.07, 0.014, MAT.steel, 0, z ? -0.03 : 0.035, z)));
  cab(P_FDRIVE, [V(-1.35, -0.45, 0), V(-1.6, -0.475, 0), V(tx, ty + 0.065, 0)], 0.004);
  [1, -1].forEach(s => P_FDRIVE.g.add(rod(V(tx, ty - 0.06, s * 0.66), wingPt(s * 0.66, WING.flap[2] + 0.05, false, 0.8), 0.007, MAT.steel, 8)));
  /* Bowdenzüge für Gas und Gemisch (der Zug des Propellerhebels steht in 27-regler.js) */
  const bw2 = (id, to) => pipe(P_ECTL, [V(QUAD.x + 0.05, QUAD.y - 0.05, QUAD.z[id]), V(-0.2, -0.2, QUAD.z[id] + 0.05), V(0.02, -0.2, 0.17), V(0.24, -0.24, 0.2), to], 0.0035, MAT.black, { rad: 0.06 });
  bw2('thr', V(MIX0.x, -0.262, 0.05)); bw2('mix', V(MIX0.x + 0.02, -0.3, 0.06));
})();

/* ---------- Bremsen ---------- */
const P_BLINE = part('brake-lines', 'gear');
(function () {
  const fl = { col: SYS.hyd, size: 0.008, gap: 0.08, v: 0.25, on: () => E.brake };
  [-1, 1].forEach(s => {
    const z = -0.265 + s * 0.09, pv = GEAR.legs[s].g.position, L = GEAR.piv.y - WHEEL.my, off = -s * (GEAR.piv.z - WHEEL.mz);
    P_BLINE.g.add(rod(V(-0.23, -0.33, z), V(-0.18, -0.42, z), 0.012, MAT.s_hyd, 8));                                       // Hauptbremszylinder an den Pedalen des Piloten
    pipe(P_BLINE, [V(-0.18, -0.42, z), V(-0.4, -0.475, z), V(-1.95, -0.49, s * 0.33), V(-2.02, -0.51, s * 0.48), Wp(s * 0.8, 0.635, 0.4), Wp(s * 1.6, 0.6, 0.2), V(pv.x - 0.1, pv.y + 0.01, s * 1.66)], 0.0045, MAT.s_hyd, { rad: 0.04, flow: fl });
    const g = onLeg(P_BLINE, GEAR.legs[s]); pipe(g, [V(-0.1, 0.01, 0), V(-0.05, -0.08, 0), V(-0.05, -L * 0.7, off * 0.2), V(-0.082, -L + 0.06, off + s * 0.073)], 0.0045, MAT.s_hyd, { rad: 0.03 });
  });
})();

/* ---------- Pitot-Statik, Unterdruck, Überziehwarnung ---------- */
const P_PITOT = part('pitot-tube', 'inst'), P_PLINE = part('pitot-line', 'inst'), P_STATIC = part('static-system', 'inst'), P_VACSYS = part('vacuum-system', 'inst'), P_STALL = part('stall-warning', 'inst');
(function () {
  /* Staudruck und Statikdruck aus demselben Mast unter dem linken Flügel */
  const pz = -2.75, p0 = wingPt(pz, 0.36, false, 1), W = d => [Wp(pz, 0.36 + d, 0.4), Wp(-2.0, 0.60 + d, 0.4), Wp(-0.75, 0.66 + d, 0.3), V(-2.08 + d, -0.5, -0.47), V(-1.9, -0.47 - d, -0.51 + d * 0.5), V(-0.68, -0.44 - d, -0.51 + d * 0.5), V(-0.56 + d, -0.1, -0.50)];
  const ms = [[-0.07, 0], [0.055, 0], [0.09, -0.13], [-0.03, -0.14]].map(q => [p0.x + q[0], p0.y + q[1] + 0.01]);
  P_PITOT.g.add(mesh(loft([-0.012, 0.012].map(z => ms.map(q => V(q[0], q[1], p0.z + z))), { capA: true, capB: true }), MAT.alu), rod(V(p0.x + 0.09, p0.y - 0.115, p0.z), V(p0.x + 0.095, p0.y - 0.116, p0.z), 0.006, MAT.black, 8));
  pipe(P_PLINE, W(0).concat([GP.asi.clone().add(V(0.085, 0, -0.02))]), 0.0045, MAT.s_pitot, { rad: 0.04 });
  const j = V(-0.43, GP.vsi.y + 0.06, -0.2);
  pipe(P_STATIC, W(0.022).concat([j]), 0.0045, MAT.s_stat, { rad: 0.04 });
  [GP.asi, GP.alt, GP.vsi].forEach(g => pipe(P_STATIC, [j, V(-0.43, g.y - 0.045, g.z), g.clone().add(V(0.085, -0.03, 0))], 0.0045, MAT.s_stat, { rad: 0.02 }));
  pipe(P_STATIC, [j, V(-0.47, -0.13, -0.2), V(PB, -0.18, -0.2)], 0.0045, MAT.s_stat, { rad: 0.02 }); P_STATIC.g.add(rod(V(PB, -0.18, -0.2), V(PANEL.x - 0.03, -0.18, -0.2), 0.011, MAT.red, 10));
  /* Unterdruck: Kabinenluft, Filter, Kreisel (Horizont und Kurskreisel), Regelventil, Pumpe am Motor, ins Freie */
  const on = () => E.rpm > 100, rate = () => 0.2 + E.suction / 4, F = { col: SYS.vac, size: 0.009, gap: 0.08, v: 0.5, on: on, rate: rate }, y = GP.ai.y, d = GP.dg.y;
  P_VACSYS.g.add(rod(V(-0.42, y + 0.03, 0.08), V(-0.42, y + 0.03, 0.15), 0.035, MAT.ceramic, 14), box(0.04, 0.04, 0.04, MAT.s_vac, -0.34, 0.03, -0.02));
  pipe(P_VACSYS, [V(-0.42, y + 0.03, 0.08), V(-0.40, y + 0.045, -0.1), GP.ai.clone().add(V(0.085, 0.03, 0))], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [V(-0.40, y + 0.045, -0.1), V(-0.39, 0.08, -0.16), GP.dg.clone().add(V(0.085, 0.03, 0))], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [GP.ai.clone().add(V(0.085, -0.03, 0)), V(-0.36, 0.07, -0.2), V(-0.34, 0.035, -0.04)], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [GP.dg.clone().add(V(0.085, -0.03, 0)), V(-0.36, d - 0.03, -0.16), V(-0.34, 0.01, -0.03)], 0.006, MAT.s_vac, { rad: 0.03, flow: F });
  pipe(P_VACSYS, [V(-0.32, 0.03, -0.02), V(-0.1, 0.05, 0), V(0.04, 0.03, 0), V(0.125, 0.012, 0)], 0.007, MAT.s_vac, { rad: 0.04, flow: F });
  pipe(P_VACSYS, [V(0.17, -0.028, 0), V(0.16, -0.16, -0.05), V(0.13, -0.27, -0.14)], 0.007, MAT.s_vac, { rad: 0.04, flow: F });
  /* Überziehwarnung: elektrischer Fahnenschalter in der linken Flügelnase, Horn hinter dem Brett */
  const w0 = wingPt(-3.75, 0.008, false, 1); P_STALL.g.add(box(0.012, 0.03, 0.05, MAT.dark, w0.x - 0.004, w0.y, w0.z), box(0.035, 0.003, 0.028, MAT.chrome, w0.x + 0.018, w0.y - 0.002, w0.z));
  pipe(P_STALL, [w0, Wp(-3.7, 0.30, 0.3), Wp(-0.75, 0.30, 0.3), V(-1.42, -0.49, -0.49), V(-0.7, -0.42, -0.48), V(-0.47, 0.0, -0.42)], 0.004, M(0xd9c26a, { roughness: 0.6 }), { rad: 0.04 });
  P_STALL.g.add(rod(V(-0.47, 0.0, -0.42), V(-0.51, 0.0, -0.42), 0.024, MAT.dark, 14));
})();
