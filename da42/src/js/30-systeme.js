/* Diamond DA42, Teil 30: Flugzeugsysteme. Kraftstoff, Fahrwerkshydraulik, Steuerung, Bordnetz, Lichter, Antennen, Sonden, Flüssigkeitsenteisung und Eis.
   Tankgrössen, Leistungen und Schaltung nach Flughandbuch; Leitungswege und Lage der Geräte sind schematisch. */
const Wm = (z, xc) => wingPt(z, xc, true, 0).add(V(0, wingSec(z).c * 0.035, 0));                     // Punkt mitten im Flügel
const liquid = (g, m) => { const q = mesh(g, m); g.computeBoundingBox(); q.userData.keep = true; q.userData.y0 = g.boundingBox.min.y; q.renderOrder = 2; return q; };
const setLevel = (m, f) => { const k = clamp(f, 0.02, 1); m.scale.y = k; m.position.y = m.userData.y0 * (1 - k); };

/* ---------- Kraftstoff ---------- */
const P_MTK = part('main-tanks', 'fuel'), P_ATK = part('aux-tanks', 'fuel'), P_XFP = part('xfer-pumps', 'fuel'), P_FPU = part('fuel-pumps', 'fuel'), P_FLN = part('fuel-lines', 'fuel'), P_FVA = part('fuel-valves', 'fuel');
const LIQ = { main: [], aux: [] };
(function () {
  const shell = M(SYS.fuel, { roughness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
  const ring = (z, k) => { const r = [], n = 6; for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(0.59, 0.33, i / n), true, k)); for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(0.33, 0.59, i / n), false, k)); return r; };
  [-1, 1].forEach((s, i) => {
    const o = 1 - i, feeds = () => E.e[i].run && E.sel[i] === 'ON', cross = () => E.e[i].run && E.sel[i] === 'X', any = () => E.e[i].run && E.sel[i] !== 'OFF', F = (on, m) => ({ rad: 0.05, flow: Object.assign({ col: SYS.fuel, v: 0.5, gap: 0.09, on: on, rate: () => 0.4 + E.e[i].load }, m || {}) }), Z = z => s * z;
    /* Haupttank: drei Kammern zwischen den Holmen, aussen neben der Gondel */
    [[2.20, 2.93], [2.96, 3.68], [3.71, 4.42]].forEach(q => P_MTK.g.add(mesh(loft([ring(Z(q[0]), 0.80), ring(Z(q[1]), 0.80)], { capA: true, capB: true, solid: true }), shell))); const lq = liquid(loft([ring(Z(2.21), 0.76), ring(Z(4.41), 0.76)], { capA: true, capB: true, solid: true }), MAT.tank); P_MTK.g.add(lq); LIQ.main[i] = lq;
    const cp = wingPt(Z(4.25), 0.42, true); P_MTK.g.add(rod(cp, cp.clone().add(V(0, 0.012, 0)), 0.038, MAT.red, 20));
    /* Zusatztank im hinteren Teil der Gondel */
    const bx = k => { const X = [-0.42, -0.50, -1.0, -1.12], w = [0.20, 0.235, 0.235, 0.19]; return loft(X.map((x, q) => { const r = []; for (let j = 0; j < 20; j++) { const u = j / 20 * TAU, c = Math.cos(u), t = Math.sin(u); r.push(V(x, 1.155 - q * 0.012 + Math.sign(t) * Math.pow(Math.abs(t), 0.6) * 0.095 * k, Z(HUB.z) + Math.sign(c) * Math.pow(Math.abs(c), 0.6) * w[q] * k)); } return r; }), { capA: true, capB: true, solid: true }); };
    P_ATK.g.add(mesh(bx(1), shell)); const la = liquid(bx(0.95), MAT.tank); P_ATK.g.add(la); LIQ.aux[i] = la; P_ATK.g.add(rod(V(-0.62, 1.24, Z(HUB.z)), V(-0.62, 1.325, Z(HUB.z)), 0.03, MAT.red, 20));
    /* Umpumpen, Ventil am Holm, Pumpen am Brandschott, Leitung zur Hochdruckpumpe, Rücklauf über den Kühler */
    P_XFP.g.add(rod(V(-0.86, 1.03, Z(1.92)), V(-0.74, 1.03, Z(1.92)), 0.028, MAT.s_elec, 18), rod(V(-0.74, 1.03, Z(1.92)), V(-0.70, 1.03, Z(1.92)), 0.018, MAT.dark, 14)); pipe(P_FLN, [V(-0.90, 1.075, Z(1.85)), V(-0.86, 1.03, Z(1.92)), V(-0.70, 1.03, Z(1.92)), V(-0.62, 1.10, Z(2.08)), Wm(Z(2.22), 0.5)], 0.008, MAT.s_fuel, F(() => E.xfer[i] && E.volts > 18 && E.sa[i] > 0 && E.sm[i] < DA.main - 0.4, { rate: () => 1.2 }));
    const vl = V(-0.17, 1.085, Z(1.98)); P_FVA.g.add(box(0.075, 0.06, 0.065, MAT.brass, vl.x, vl.y, vl.z), rod(vl.clone().add(V(0, 0.03, 0)), vl.clone().add(V(0, 0.055, 0)), 0.012, MAT.red, 12));
    pipe(P_FLN, [Wm(Z(2.22), 0.36), V(-0.36, 1.09, Z(2.10)), vl], 0.009, MAT.s_fuel, F(() => feeds() || (E.e[o].run && E.sel[o] === 'X'))); [0, 1].forEach(k => P_FPU.g.add(rod(V(0.0, 1.02 + k * 0.075, Z(1.90)), V(-0.10, 1.02 + k * 0.075, Z(1.90)), 0.024, MAT.s_elec, 18), rod(V(0.0, 1.02 + k * 0.075, Z(1.90)), V(0.015, 1.02 + k * 0.075, Z(1.90)), 0.012, MAT.brass, 12)));
    pipe(P_FLN, [vl, V(-0.13, 1.03, Z(1.92)), V(0.02, 1.02, Z(1.90)), V(0.28, 1.00, Z(1.93)), V(0.60, 1.10, Z(1.90)), V(0.70, HUB.y + HEADY - 0.05, Z(HUB.z) - MS * 0.105)], 0.008, MAT.s_fuel, F(any));
    pipe(P_FLN, [V(0.66, HUB.y + HEADY - 0.03, Z(HUB.z) - MS * 0.115), V(0.48, 1.32, Z(1.55)), V(0.10, 1.18, Z(1.50)), V(-0.12, 0.94, Z(1.52)), V(-0.30, 0.94, Z(1.60)), V(-0.42, 1.08, Z(1.95)), Wm(Z(2.22), 0.45)], 0.0065, MAT.s_fuel, F(() => E.e[i].run && E.sel[i] !== 'X', { v: 0.35, size: 0.008 })); P_FLN.g.add(box(0.13, 0.03, 0.10, MAT.cooler, -0.21, 0.935, Z(1.56)));
    /* Querleitung zum Haupttank der anderen Seite */
    const y = i ? 1.035 : 1.065, x = i ? -0.215 : -0.185; pipe(P_FLN, [V(vl.x, vl.y, -Z(1.98)), V(x, y, -Z(1.35)), V(x, y - 0.02, -Z(0.5)), V(x, y - 0.02, Z(0.5)), V(x, y, Z(1.35)), vl], 0.0075, MAT.s_fuel, F(cross, { v: 0.9 }));
    pipe(P_FVA, [V(-0.06, 0.985, s * 0.036), V(-0.08, 0.90, s * 0.06), V(-0.12, 1.0, Z(0.7)), V(-0.13, 1.10, Z(1.5)), vl.clone().add(V(0, 0.05, 0))], 0.0035, MAT.red, { rad: 0.06 });
  });
})();
function setFuel(E) { [0, 1].forEach(i => { setLevel(LIQ.main[i], E.sm[i] / DA.main); setLevel(LIQ.aux[i], E.sa[i] / DA.aux); }); }

/* ---------- Fahrwerkshydraulik ---------- */
const P_GPU = part('gear-pump', 'gear'), P_GLN = part('gear-lines', 'gear');
(function () {
  const c = V(-0.62, 0.99, 0.22), F = (d) => ({ rad: 0.05, flow: { col: SYS.hyd, v: 0.7, gap: 0.10, on: () => E.gpump || (E.emg && E.gear < 1), rate: () => (E.gearTo ? -1 : 1) * d } });
  P_GPU.g.add(box(0.16, 0.09, 0.12, MAT.s_hyd, c.x, c.y, c.z), rod(c.clone().add(V(-0.08, 0, 0)), c.clone().add(V(-0.20, 0, 0)), 0.043, MAT.dark, 22), rod(c.clone().add(V(0.01, 0.045, 0)), c.clone().add(V(0.01, 0.10, 0)), 0.036, M(SYS.hyd, { transparent: true, opacity: 0.6, roughness: 0.3 }), 20), rod(c.clone().add(V(0.01, 0.10, 0)), c.clone().add(V(0.01, 0.112, 0)), 0.02, MAT.black, 14));
  [1, -1].forEach(s => { pipe(P_GLN, [c.clone().add(V(0.08, 0, s * 0.03)), V(-0.42, 0.95, s * 0.30), V(-0.42, 1.0, s * 0.72), GEAR.act[s > 0 ? 0 : 1].a], 0.006, MAT.s_hyd, F(1)); pipe(P_GLN, [c.clone().add(V(0.08, -0.02, s * 0.03)), V(-0.46, 0.93, s * 0.30), V(-0.46, 0.985, s * 0.9), V(-0.36, 1.02, s * 1.10)], 0.0045, MAT.s_hyd, F(-1)); });
  pipe(P_GLN, [c.clone().add(V(0.08, 0.02, 0)), V(-0.40, 0.88, 0.12), V(0.9, 0.88, 0.12), V(1.6, 0.98, 0.10), GEAR.act[2].a], 0.006, MAT.s_hyd, F(1)); pipe(P_GLN, [V(0.36, 1.04, -0.03), V(0.2, 0.89, -0.05), V(-0.40, 0.87, 0.02), c.clone().add(V(0.0, -0.045, -0.03))], 0.0035, MAT.red, { rad: 0.06 });
})();

/* ---------- Steuerung: Stangen für Quer- und Höhenruder, Seile für das Seitenruder ---------- */
const P_RODS = part('rods', 'ctl'), P_CBL = part('cables', 'ctl'), P_ESTOP = part('elevator-stop', 'ctl');
const ROD = { ail: [], elev: new T.Group(), arm: null };
(function () {
  const w = MAT.s_ctl, J = p => { P_RODS.g.add(ball(0.017, MAT.steel, p.x, p.y, p.z, 12)); };
  P_RODS.g.add(rod(V(0.18, 0.905, -0.275), V(0.18, 0.905, 0.275), 0.012, w, 12));
  [1, -1].forEach(s => { const g = new T.Group(); P_RODS.g.add(g); ROD.ail.push({ g: g, s: s }); const P = [V(0.18, 0.905, s * 0.06), V(-0.62, 0.93, s * 0.10), Wm(s * 1.0, 0.70), Wm(s * 2.2, 0.69), Wm(s * 4.0, 0.69), Wm(s * 5.6, 0.69)]; for (let i = 1; i < P.length; i++) { g.add(rod(P[i - 1], P[i], 0.0105, w, 10)); J(P[i]); } const e = P[P.length - 1]; g.add(rod(e, wingPt(s * 5.6, AIL[2] + 0.02, false, 0.5), 0.008, w, 10));
    /* Klappenmotor und Klappenwelle */
    P_FLAPS.g.add(rod(V(-0.80, 0.99, s * 0.10), Wm(s * 0.66, 0.67), 0.010, MAT.s_drive, 10), rod(Wm(s * 0.66, 0.67), Wm(s * 2.2, 0.67), 0.010, MAT.s_drive, 10), rod(Wm(s * 2.2, 0.67), Wm(s * 4.6, 0.67), 0.008, MAT.s_drive, 10)); });
  P_FLAPS.g.add(rod(V(-0.80, 0.99, -0.07), V(-0.80, 0.99, 0.07), 0.035, MAT.s_elec, 20));
  P_RODS.g.add(ROD.elev); const Q = [V(0.18, 0.905, 0), V(-0.9, 0.92, 0), V(-1.9, 1.05, 0), V(-3.1, 1.19, 0.03), V(-4.1, 1.20, 0.028), V(-5.0, 1.21, 0.018), V(-5.36, 2.32, 0.0)]; for (let i = 1; i < Q.length; i++) { ROD.elev.add(rod(Q[i - 1], Q[i], 0.011, w, 10)); J(Q[i]); } P_RODS.g.add(rod(Q[6], V(-5.44, 2.40, 0), 0.010, w, 10));
  [1, -1].forEach(s => { pipe(P_CBL, [V(0.70, 0.945, s * 0.30), V(0.45, 0.895, s * 0.10), V(-1.6, 0.915, s * 0.085), V(-3.0, 1.16, s * 0.075), V(-4.6, 1.18, s * 0.05), V(-5.10, 1.12, s * 0.055)], 0.0035, MAT.s_ctl, { rad: 0.15 }); [[-1.6, 0.915, 0.085], [-3.0, 1.16, 0.075]].forEach(q => P_CBL.g.add(rod(V(q[0], q[1], s * q[2] - 0.008), V(q[0], q[1], s * q[2] + 0.008), 0.026, MAT.brass, 20))); }); P_CBL.g.add(rod(V(-5.13, 1.12, -0.06), V(-5.13, 1.12, 0.06), 0.008, MAT.steel, 10));
  /* Verstellbarer Höhenruderanschlag: Stellmotor an der Stange hinter der Kabine */
  P_ESTOP.g.add(box(0.13, 0.07, 0.07, MAT.s_elec, -1.98, 1.13, 0.06), rod(V(-1.92, 1.13, 0.06), V(-1.84, 1.11, 0.03), 0.012, MAT.chrome, 12)); const a = new T.Group(); a.position.set(-1.84, 1.10, 0.02); a.add(box(0.03, 0.09, 0.02, MAT.red, 0, 0, 0)); a.userData.keep = true; P_ESTOP.g.add(a); ROD.arm = a;
})();
function setRods(E) { ROD.ail.forEach(q => { q.g.position.z = E.ail / 20 * 0.02; }); ROD.elev.position.x = -E.elev / 15.5 * 0.03; ROD.arm.rotation.z = (E.stopLim ? -0.6 : 0.25); }

/* ---------- Bordnetz ---------- */
const P_BAT = part('battery', 'elec'), P_EBAT = part('ecu-batteries', 'elec'), P_BUS = part('buses', 'elec'), P_NAV = part('nav-lights', 'elec'), P_LLT = part('landing-lights', 'elec'), P_ANT = part('antennas', 'elec'), P_PITOT = part('pitot', 'elec'), P_STALL = part('stall', 'elec');
const LAMP = {};
(function () {
  const m = MAT.s_elec, F = (on, o, rate) => ({ rad: 0.06, rev: o && o.rev, flow: Object.assign({ col: SYS.elec, v: 0.8, size: 0.0085, gap: 0.12, on: on, rate: rate }, o || {}) }), live = () => E.volts > 18;
  const bat = V(-2.02, 1.03, 0), bx = V(0.86, 1.08, 0); P_BAT.g.add(box(0.17, 0.15, 0.17, MAT.black, bat.x, bat.y, bat.z), box(0.17, 0.02, 0.17, m, bat.x, bat.y + 0.075, bat.z), rod(V(bat.x + 0.05, bat.y + 0.08, 0.05), V(bat.x + 0.05, bat.y + 0.11, 0.05), 0.012, MAT.red, 10), rod(V(bat.x + 0.05, bat.y + 0.08, -0.05), V(bat.x + 0.05, bat.y + 0.11, -0.05), 0.012, MAT.dark, 10));
  P_EBAT.g.add(box(0.10, 0.07, 0.08, MAT.black, -2.24, 1.09, 0.055), box(0.10, 0.07, 0.08, MAT.black, -2.24, 1.09, -0.055), box(0.102, 0.012, 0.19, MAT.s_air, -2.24, 1.13, 0));
  /* Sammelschienen vor dem Instrumentenbrett: links, rechts und die Batterieschiene dazwischen */
  P_BUS.g.add(box(0.014, 0.022, 0.34, MAT.copper, bx.x, bx.y + 0.10, -0.24), box(0.014, 0.022, 0.34, MAT.copper, bx.x, bx.y + 0.10, 0.24), box(0.014, 0.022, 0.62, MAT.brass, bx.x + 0.02, bx.y, 0)); [-0.12, 0.12].forEach(z => P_BUS.g.add(rod(V(bx.x + 0.02, bx.y, z), V(bx.x, bx.y + 0.10, z), 0.008, m, 10), box(0.03, 0.03, 0.04, MAT.dark, bx.x + 0.01, bx.y + 0.05, z)));
  const nG = () => E.gen ? E.gen[0] + E.gen[1] : 0; pipe(P_BUS, [V(bat.x + 0.05, bat.y + 0.11, 0.05), V(-1.75, 0.90, 0.13), V(0.5, 0.90, 0.16), V(bx.x + 0.02, bx.y - 0.01, 0.10)], 0.008, m, F(live, { gap: 0.10 }, () => nG() ? -0.35 : 1.3));
  [-1, 1].forEach((s, i) => { const Z = z => s * z, alt = V(HUB.x - 0.45, HUB.y + CRY + 0.06, Z(HUB.z) - MS * 0.15), gen = () => E.gen && E.gen[i] && E.volts > 18;
    pipe(P_BUS, [alt, V(0.45, 0.92, Z(1.50)), V(0.06, 0.96, Z(1.46)), V(0.02, 1.0, Z(0.75)), V(0.10, 0.90, Z(0.50)), V(0.70, 0.93, Z(0.40)), V(bx.x, bx.y + 0.09, Z(0.38))], 0.0075, m, F(gen, null, () => 0.4 + E.amps[i] / 45));
    pipe(P_BUS, [V(bx.x, bx.y + 0.11, Z(0.20)), V(0.72, 1.22, Z(0.18)), V(0.50, 1.27, Z(0.14))], 0.005, m, F(() => live() && (i === 0 || E.avio), { gap: 0.07 }));
    /* Versorgung der Motorsteuergeräte vom Bordnetz, in Not aus den Pufferbatterien */
    const ec = [V(-0.05, 1.245, Z(1.70)), V(-0.10, 1.13, Z(1.52)), V(-0.10, 1.05, Z(0.85)), V(-0.14, 0.93, Z(0.48))]; pipe(P_BUS, [V(bx.x, bx.y + 0.09, Z(0.30)), V(0.62, 0.92, Z(0.33)), V(0.10, 0.92, Z(0.44))].concat(ec.slice().reverse()), 0.0045, m, F(() => live() && E.e[i].master, { gap: 0.10 })); pipe(P_EBAT, [V(-2.19, 1.09, Z(0.055)), V(-1.75, 0.94, Z(0.25)), V(-0.4, 0.93, Z(0.46))].concat(ec.slice().reverse()), 0.0045, MAT.s_air, F(() => !live() && E.bkp > 0 && E.e[i].master, { col: '#7fe0ff' }));
    pipe(P_BUS, [V(-0.05, 1.10, Z(1.60)), Wm(Z(2.0), 0.12), Wm(Z(4.2), 0.13), Wm(Z(6.35), 0.14)], 0.004, m, F(() => live() && E.lights)); });
  pipe(P_BUS, [V(-1.75, 0.92, 0.12), V(-3.0, 1.13, -0.02), V(-5.0, 1.15, 0), V(-5.55, 1.22, 0)], 0.004, m, F(() => live() && E.lights)); pipe(P_BUS, [V(0.4, 0.90, 0.16), V(-0.50, 0.92, 0.18), V(-0.78, 0.97, 0.22)], 0.006, m, F(() => live() && E.gpump, { v: 1.4 })); pipe(P_BUS, [V(-1.9, 0.94, 0.12), V(-1.98, 1.09, 0.08)], 0.004, m, F(() => E.stopLim));
  /* Lichter: Positions- und Blitzlichter an den Randbögen und am Heck, Lande- und Rolllicht in der linken Flügelnase */
  const lamp = (p, k, c, pos, size, r) => { const mt = M(c, { roughness: 0.2, emissive: lin(c), emissiveIntensity: 0.05 }), b = mesh(new T.SphereGeometry(r || 0.018, 14, 10), mt, pos.x, pos.y, pos.z); b.userData.keep = true; p.g.add(b); const s = glow(c, size); s.position.copy(pos); s.visible = false; p.g.add(s); (LAMP[k] || (LAMP[k] = [])).push({ m: mt, s: s, size: size }); };
  const ty = wingSec(WTIP).y + 0.05; lamp(P_NAV, 'nav', 0xff3020, V(-0.42, ty, -6.61), 0.5); lamp(P_NAV, 'nav', 0x25e070, V(-0.42, ty, 6.61), 0.5); lamp(P_NAV, 'strobe', 0xffffff, V(-0.50, ty, -6.62), 1.1, 0.014); lamp(P_NAV, 'strobe', 0xffffff, V(-0.50, ty, 6.62), 1.1, 0.014); lamp(P_NAV, 'nav', 0xffffff, V(-5.70, 1.23, 0), 0.4);
  [3.30, 3.46].forEach(z => { const p = wingPt(-z, 0.0, true, 0), q = p.clone().add(V(-0.045, 0.004, 0)); P_LLT.g.add(rod(q, p.clone().add(V(-0.012, 0.002, 0)), 0.048, MAT.chrome, 24)); lamp(P_LLT, 'land', 0xfff2d0, p.clone().add(V(0.004, 0.002, 0)), 0.9, 0.03); });
  /* Antennen, Staurohr, Überziehwarnung */
  const fin = (x, y0, h, c, t) => { const g = loft([[0, 1], [1, 0.55]].map(q => { const r = [], y = y0 + q[0] * h; for (let j = 0; j < 14; j++) { const u = j / 14 * TAU; r.push(V(x - q[0] * h * 0.45 + Math.cos(u) * c * q[1], y, Math.sin(u) * t)); } return r; }), { capA: true, capB: true, solid: true }); P_ANT.g.add(mesh(g, MAT.white2)); }; fin(-1.55, 1.84, 0.26, 0.09, 0.012); fin(-2.45, 1.56, 0.24, 0.08, 0.011); fin(-0.9, 0.62, 0.15, 0.06, 0.01); P_ANT.g.add(mesh(new T.SphereGeometry(0.06, 24, 12), MAT.white2, -1.02, 1.945, 0)); P_ANT.g.children[P_ANT.g.children.length - 1].scale.y = 0.35;
  /* dazu zwei flache GPS-Antennen auf dem Dach, die Peitsche des Notsenders auf dem Rumpfrücken und die Transponderantenne am Bauch */
  [-1, 1].forEach(q => { const m = mesh(new T.SphereGeometry(0.045, 20, 10), MAT.white2, -0.55, fusTop(-0.55) - 0.004, q * 0.13); m.scale.set(1.25, 0.3, 1); P_ANT.g.add(m); }); P_ANT.g.add(rod(V(-2.95, fusTop(-2.95) - 0.01, 0), V(-3.22, fusTop(-2.95) + 0.36, 0), 0.0035, MAT.black, 8), rod(V(-2.95, fusTop(-2.95) - 0.01, 0), V(-2.965, fusTop(-2.95) + 0.02, 0), 0.012, MAT.black, 10), rod(V(-1.9, fusBot(-1.9) + 0.01, 0.1), V(-1.93, fusBot(-1.9) - 0.075, 0.1), 0.006, MAT.white2, 10), ball(0.011, MAT.white2, -1.93, fusBot(-1.9) - 0.075, 0.1));
  const pt = wingPt(-2.75, 0.30, false); P_PITOT.g.add(rod(pt.clone().add(V(0, 0.02, 0)), pt.clone().add(V(0.02, -0.15, 0)), 0.011, MAT.white2, 12), rod(pt.clone().add(V(-0.02, -0.15, 0)), pt.clone().add(V(0.13, -0.15, 0)), 0.011, MAT.steel, 14)); const sw = wingPt(-3.05, 0.006, false); P_STALL.g.add(box(0.02, 0.018, 0.07, MAT.black, sw.x - 0.004, sw.y, sw.z), box(0.03, 0.004, 0.10, MAT.red, sw.x - 0.012, sw.y - 0.012, sw.z));
})();
function setLights(t) {
  const m = E.volts > 18, set = (k, on, f) => LAMP[k].forEach(l => { l.s.visible = on; l.m.emissiveIntensity = on ? 2.4 * f : 0.05; l.s.material.opacity = f; l.s.scale.setScalar(l.size * (0.6 + 0.4 * f)); });
  set('nav', m && E.lights, 0.9); set('strobe', m && E.lights && mod(t, 1.2) < 0.1, 1); set('land', m && E.land, 1); return m && (E.lights || E.land);
}

/* ---------- Flüssigkeitsenteisung und Eis ---------- */
const P_TKSP = part('tks-panels', 'ice'), P_SLING = part('tks-slinger', 'ice'), P_TKST = part('tks-tank', 'ice');
const ICE = { m: M(0xb4d8f2, { roughness: 0.22, metalness: 0, side: T.DoubleSide }), g: new T.Group(), wet: [], sets: [] };
(function () {
  root.add(ICE.g); const film = new T.MeshBasicMaterial({ color: lin(SYS.tks), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }); ICE.film = film;
  /* Streifen um die Nase eines Profils: pt(z, xc, oben), Tiefe b, Abstand d vom Blech; rauh = unregelmässig */
  const strip = (pt, zs, b, d, bump) => loft(zs.map((z, zi) => { const c = pt(z, b * 1.4 + 0.02, true).lerp(pt(z, b * 1.4 + 0.02, false), 0.5), r = [], n = 9; for (let i = 0; i <= 2 * n; i++) { const k = (n - i) / n, x = b * k * k, p = pt(z, x, k >= 0), v = p.clone().sub(c).normalize(); r.push(p.addScaledVector(v, d * (bump ? Math.pow(1 - Math.abs(k), 0.6) * (0.75 + 0.25 * Math.sin(zi * 2.3 + i * 0.9) * Math.cos(zi * 5.1)) + 0.0008 : 1))); } return r; }), { open: true });
  const add = (pt, z0, z1, b) => { const n = Math.max(2, Math.round(Math.abs(z1 - z0) / 0.7)), zs = [], zf = []; for (let i = 0; i <= n; i++) zs.push(lerp(z0, z1, i / n)); const nf = Math.max(8, Math.round(Math.abs(z1 - z0) / 0.05)); for (let i = 0; i <= nf; i++) zf.push(lerp(z0, z1, i / nf)); P_TKSP.g.add(mesh(strip(pt, zs, b, 0.0025), MAT.titan)); const w = mesh(strip(pt, zs, b * 5, 0.004), film); w.raycast = function () {}; w.userData.keep = true; w.renderOrder = 2; P_TKSP.g.add(w); const ic = mesh(strip(pt, zf, b * 1.7, 0.045, 1), ICE.m); ic.raycast = function () {}; ICE.g.add(ic); ICE.sets.push({ m: ic, full: Float32Array.from(ic.geometry.attributes.position.array), base: strip(pt, zf, b * 1.7, 0.0005).attributes.position.array }); };
  [1, -1].forEach(s => { add(wingPt, s * 0.68, s * 1.38, 0.07); add(wingPt, s * 2.12, s * 6.40, 0.08); add(htPt, s * 0.10, s * 1.38, 0.08); }); add((y, x, u) => { const L = vLE(y), c = L - vTE(y), k = Math.min(1, 1.0 / c); return V(L - c * x, y, foilY(SYM, x, u) * c * k); }, 1.72, 2.34, 0.08);
  [1, -1].forEach(s => { P_SLING.g.add(mesh(new T.TorusGeometry(0.128, 0.008, 10, 48).rotateY(PI / 2), MAT.s_tks, HUB.x - 0.082, HUB.y, s * HUB.z)); });
  const c = V(1.36, 1.22, 0); P_TKST.g.add(mesh(prismY(0.36, 0.20, 0.42, 0.05), M(SYS.tks, { roughness: 0.4, transparent: true, opacity: 0.34, depthWrite: false }), c.x, c.y, c.z)); const fl = mesh(prismY(0.33, 0.17, 0.39, 0.045), M(SYS.tks, { roughness: 0.3, transparent: true, opacity: 0.6, depthWrite: false })); fl.geometry.translate(c.x, c.y, c.z); fl.geometry.computeBoundingBox(); fl.userData.keep = true; fl.userData.y0 = fl.geometry.boundingBox.min.y; P_TKST.g.add(fl); ICE.tank = fl; [0.10, -0.10].forEach(z => P_TKST.g.add(rod(V(1.13, 1.16, z), V(1.02, 1.16, z), 0.03, MAT.s_elec, 18)));
  const on = () => E.tks !== 'off' && E.volts > 18 && E.tksF > 0, F = { rad: 0.06, flow: { col: SYS.tks, v: 0.5, gap: 0.10, on: on, rate: () => ({ norm: 0.5, high: 1, max: 1.8 }[E.tks] || 0) } };
  [1, -1].forEach(s => { pipe(P_TKST, [V(1.02, 1.16, s * 0.10), V(0.5, 0.94, s * 0.44), V(0.24, 1.0, s * 0.66), wingPt(s * 1.36, 0.05, true, 0), wingPt(s * 2.2, 0.05, true, 0), wingPt(s * 4.3, 0.05, true, 0), wingPt(s * 6.3, 0.05, true, 0)], 0.0055, MAT.s_tks, F); pipe(P_TKST, [V(0.04, 1.06, s * 1.40), V(0.45, 1.02, s * 1.42), V(0.92, 1.15, s * 1.60), V(HUB.x - 0.085, HUB.y - 0.125, s * HUB.z)], 0.004, MAT.s_tks, F); });
  pipe(P_TKST, [V(1.02, 1.16, -0.10), V(0.5, 0.92, -0.20), V(-1.6, 0.93, -0.14), V(-3.1, 1.24, -0.05), V(-4.9, 1.24, 0), V(-5.0, 2.40, 0)], 0.0055, MAT.s_tks, F);
})();
let iceNow = -1;
function setIce(E) {
  ICE.film.opacity = appr(ICE.film.opacity, E.tks !== 'off' && E.volts > 18 && E.tksF > 0 ? (E.wet ? 0.42 : 0.24) : 0, 0.2, 1); if (ICE.tank) setLevel(ICE.tank, E.tksF / 30); const k = Math.round(E.ice * 40) / 40; ICE.g.visible = k > 0.01; if (k === iceNow) return; iceNow = k; if (k <= 0.01) return;
  ICE.sets.forEach(q => { const a = q.m.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) a[i] = lerp(q.base[i], q.full[i], k); q.m.geometry.attributes.position.needsUpdate = true; if (k > 0.1) q.m.geometry.computeVertexNormals(); });
}
