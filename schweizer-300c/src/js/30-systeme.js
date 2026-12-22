/* Schweizer 300C, Teil 30: Kraftstoff, Einspritzung, Ansaugung, Ölkanäle, Zündleitungen, Batterie und Lichter, Steuerung, Konsole mit Instrumenten. */
const FL = on => ({ col: SYS.fuel, v: 0.32, gap: 0.1, on: on || (() => E.press && E.ff > 0.1), rate: () => 0.4 + E.ff / 12 });
/* ---------- Tanks: Haupttank rechts, Zusatztank links hinter der Kabine ---------- */
const P_TANKS = part('tanks', 'fuel'), P_LEVEL = part('fuel-level', 'fuel'), P_FLINE = part('fuel-lines', 'fuel'), P_FVALVE = part('fuel-valve', 'fuel'), P_FPUMP = part('boost-pump', 'fuel');
const TK = { x: -0.235, y: 1.52, a: 0.305, b: 0.335 }, TLIQ = {};
(function () {
  const out = (u, v, k) => { const e = 2.7, q = 2 / e, c = Math.cos(u), s = Math.sin(u); return [Math.sign(c) * Math.pow(Math.abs(c), q) * TK.a * k * (s < 0 ? 0.97 : 1), Math.sign(s) * Math.pow(Math.abs(s), q) * TK.b * k]; };
  const shell = (s, z0, z1, k) => { const R = [], D = [[0, 0.02], [0, 0.72], [0.02, 0.93], [0.06, 1], [0.5, 1], [0.8, 0.985], [0.9, 0.93], [0.965, 0.8], [0.99, 0.55], [1, 0.02]]; D.forEach(d => { const r = []; for (let j = 0; j < 44; j++) { const p = out(j / 44 * TAU, 0, d[1] * k); r.push(V(TK.x + p[0], TK.y + p[1], s * lerp(z0, z1, d[0]))); } R.push(r); }); return loft(R, { solid: true }); };
  const lt = canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = COL.blue; g.font = 'italic 800 78px Inter, Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('300C', W / 2, H * 0.46); g.fillStyle = COL.sky; g.fillRect(W * 0.16, H * 0.62, W * 0.68, 8); });
  MAT.decal2 = new T.MeshStandardMaterial({ map: lt, transparent: true, depthWrite: false, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  MAT.tankskin = M(0xf4f5f4, { roughness: 0.32, metalness: 0.03, side: T.DoubleSide });
  [1, -1].forEach(s => {
    P_TANKS.g.add(mesh(shell(s, 0.16, 0.635, 1), MAT.tankskin));
    const d = mesh(new T.PlaneGeometry(0.4, 0.4), MAT.decal2, TK.x, TK.y, s * 0.643); if (s < 0) d.rotation.y = PI; d.renderOrder = 3; d.userData.keep = true; P_TANKS.g.add(d);
    P_TANKS.g.add(rod(V(TK.x + 0.08, TK.y + 0.3, s * 0.42), V(TK.x + 0.08, TK.y + 0.365, s * 0.43), 0.034, MAT.red, 18));                               // Tankdeckel
    [-0.17, 0.17].forEach(dx => P_TANKS.g.add(mesh(sweep([-1, -0.6, -0.2, 0.2, 0.6, 1].map(k => V(TK.x + dx, TK.y + k * 0.30, s * (0.16 + 0.0))), 0.008, 6), MAT.dark)));
    const lm = mesh(shell(s, 0.17, 0.625, 0.96), MAT.tank); lm.userData.keep = true; P_LEVEL.g.add(lm); TLIQ[s] = { m: lm, y: Float32Array.from(lm.geometry.attributes.position.array), k: -1 };
    pipe(P_FLINE, [V(TK.x + 0.02, TK.y - TK.b + 0.01, s * 0.3), V(TK.x + 0.06, 1.08, s * 0.33), V(0.02, 0.95, s * 0.43), V(0.12, 0.62, s * 0.43), V(0.2, 0.5, s * 0.2), V(0.24, 0.5, 0.1)], 0.0075, MAT.s_fuel, { rad: 0.05, flow: FL() });
  });
  pipe(P_FLINE, [V(TK.x, TK.y + 0.31, -0.3), V(TK.x, TK.y + 0.40, -0.2), V(TK.x, TK.y + 0.40, 0.2), V(TK.x, TK.y + 0.31, 0.3)], 0.006, MAT.s_fuel, { rad: 0.05 });           // Entlüftung
  P_FVALVE.g.add(rod(V(0.24, 0.47, 0.1), V(0.24, 0.55, 0.1), 0.026, MAT.brass, 14), box(0.05, 0.012, 0.014, MAT.red, 0.26, 0.557, 0.1));
  P_FPUMP.g.add(rod(V(0.38, 0.5, 0.1), V(0.5, 0.5, 0.1), 0.034, MAT.s_fuel, 18), rod(V(0.36, 0.5, 0.1), V(0.52, 0.5, 0.1), 0.016, MAT.steel, 12));
  pipe(P_FLINE, [V(0.24, 0.5, 0.1), V(0.36, 0.5, 0.1)], 0.0075, MAT.s_fuel, { flow: FL() }); pipe(P_FLINE, [V(0.52, 0.5, 0.1), V(0.56, 0.56, 0.12), V(0.47, 0.68, 0.075)], 0.0075, MAT.s_fuel, { rad: 0.04, flow: FL() });
})();
/* Füllstand: alle Punkte über dem Spiegel werden auf den Spiegel gelegt */
function setTanks(m, a) {
  [[1, m / TANKS.main], [-1, a / TANKS.aux]].forEach(q => {
    const L = TLIQ[q[0]], k = clamp(q[1], 0.01, 1); if (Math.abs(k - L.k) < 0.004) return; L.k = k;
    const p = L.m.geometry.attributes.position, lv = TK.y - TK.b * 0.96 + k * TK.b * 1.92; for (let i = 0; i < p.count; i++) p.setY(i, Math.min(L.y[i * 3 + 1], lv)); p.needsUpdate = true; L.m.geometry.computeVertexNormals();
  });
}

/* ---------- Einspritzung, Luftfilter, Ölkanäle, Geber (im Motorsystem, von der Cessna 172 übernommen) ---------- */
const MIX0 = V(0.55, -0.29, 0);
const P_THR = epart('throttle-valve', 'fuel', { ex: [0, -0.24, 0] }), P_SERVO = epart('fuel-servo', 'fuel', { ex: [0, -0.24, 0] }), P_FDIV = epart('flow-divider', 'fuel', { ex: [0, 0.18, 0] }), P_INJ = epart('injector-lines', 'fuel', { exHide: true }), P_ENGFUEL = epart('engine-fuel-lines', 'fuel', { exHide: true });
const P_ABOX = epart('air-filter', 'air', { ex: [0, -0.34, 0] }), P_GAL = epart('oil-galleries', 'oil', { exHide: true }), P_PLEAD = epart('p-leads', 'ign', { exHide: true });
const throttlePlate = new T.Group();
(function () {
  const see = M(0xc9ced4, { roughness: 0.3, metalness: 0.8, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide });
  const tn = exNode(P_THR.g, P_THR.ex); throttlePlate.position.set(MIX0.x, -0.262, 0); throttlePlate.add(mesh(new T.CylinderGeometry(0.031, 0.031, 0.003, 24), MAT.brass)); tn.add(throttlePlate, rod(V(MIX0.x, -0.262, -0.05), V(MIX0.x, -0.262, 0.05), 0.004, MAT.steel, 6));
  const sn = exNode(P_SERVO.g, P_SERVO.ex);
  sn.add(mesh(revolve([[0.034, -0.3], [0.034, -0.245], [0.04, -0.245], [0.04, -0.3]], { seg: 24 }), see, MIX0.x, 0, 0), box(0.075, 0.05, 0.055, MAT.alu, MIX0.x - 0.02, -0.27, -0.068), rod(V(MIX0.x - 0.02, -0.27, -0.096), V(MIX0.x - 0.02, -0.27, -0.115), 0.024, MAT.alu, 16));
  exNode(P_FDIV.g, P_FDIV.ex).add(mesh(revolve([[0, 0.158], [0.024, 0.158], [0.024, 0.19], [0.012, 0.2], [0, 0.2]], { seg: 16 }), MAT.brass, 0.55, 0, 0));
  pipe(P_ENGFUEL, [V(0.165, -0.09, -0.072), V(0.16, -0.2, -0.14), V(0.36, -0.27, -0.14), V(MIX0.x - 0.02, -0.27, -0.115)], 0.007, MAT.s_fuel, { rad: 0.04, flow: FL() });
  pipe(P_INJ, [V(MIX0.x - 0.02, -0.245, -0.068), V(0.51, -0.2, -0.128), V(0.51, 0.1, -0.128), V(0.53, 0.2, -0.05), V(0.55, 0.2, 0)], 0.005, MAT.s_fuel, { rad: 0.04, flow: FL(() => E.ff > 0.15) });
  for (let c = 0; c < 4; c++) { const N = cylWorld(c, V(-EN.vx, 0.097, 0.3)), sd = EN.side[c]; pipe(P_INJ, [V(0.55, 0.2, 0), V(N.x, 0.215, sd * 0.09), V(N.x, 0.19, sd * 0.25), N], 0.0035, MAT.s_fuel, { rad: 0.04, flow: Object.assign(FL(() => E.ff > 0.15), { gap: 0.06 }) }); P_INJ.g.add(rod(N, N.clone().add(V(0, -0.016, 0)), 0.007, MAT.brass, 8)); }
  /* Luftfilter vorn, Schlauch zum Einspritzregler */
  const an = exNode(P_ABOX.g, P_ABOX.ex); an.add(rod(V(0.1, -0.2, -0.24), V(0.26, -0.2, -0.24), 0.075, MAT.filt, 24), rod(V(0.09, -0.2, -0.24), V(0.1, -0.2, -0.24), 0.08, MAT.dark, 24), rod(V(0.26, -0.2, -0.24), V(0.27, -0.2, -0.24), 0.08, MAT.dark, 24));
  const hs = rline([V(0.27, -0.2, -0.24), V(0.37, -0.22, -0.23), V(0.52, -0.33, -0.16), V(MIX0.x, -0.335, -0.02), V(MIX0.x, -0.3, 0)], 0.07, 6); an.add(mesh(sweep(hs, 0.033, 14), MAT.hose)); flow(hs, { part: P_ABOX, col: SYS.air, size: 0.026, gap: 0.1, v: 0.7, on: () => E.running, rate: () => 0.3 + E.air });
  const on = () => E.rpm > 30, rate = () => 0.3 + E.rpm / 2000, F = o => Object.assign({ col: SYS.oil, v: 0.45, on: on, rate: rate }, o || {});
  pipe(P_GAL, [V(0.2, -0.06, 0.07), V(0.26, 0.05, 0.085), V(0.31, 0.137, 0.082)], 0.006, MAT.s_oil, { rad: 0.03, flow: F() });
  [1, -1].forEach(s => { pipe(P_GAL, [V(0.31, 0.137, s * 0.082), V(0.745, 0.137, s * 0.082)], 0.006, MAT.s_oil, { flow: F() }); [0.345, 0.535, 0.745].forEach(x => pipe(P_GAL, [V(x, 0.137, s * 0.082), V(x, 0.06, s * 0.05), V(x, 0.03, s * 0.012)], 0.004, MAT.s_oil, { rad: 0.02, flow: F({ gap: 0.05 }) })); });
  pipe(P_GAL, [V(0.31, 0.137, 0.082), V(0.31, 0.14, -0.082)], 0.006, MAT.s_oil, { flow: F() });
  [1, -1].forEach(s => pipe(P_PLEAD, [V(0.1, 0.0925, s * 0.1103), V(0.02, 0.06, s * 0.2), V(-0.1, 0.0, s * 0.18), V(-0.4, 0.05, 0.04)], 0.0035, MAT.s_ign, { rad: 0.05 }));
  /* Abgas und Ansaugströmung */
  STACK_PATH.forEach(p => flow(p, { part: P_STACK, col: SYS.exh, size: 0.016, gap: 0.1, v: 0.9, on: () => E.running, rate: () => 0.3 + E.ne }));
  const T0 = P_MUFF.tail, e = T0[T0.length - 1]; flow([V(1.25, -0.26, 0)].concat(T0, [e.clone().add(V(0.02, 0.35, 0))]), { part: P_MUFF, col: SYS.exh, size: 0.02, gap: 0.12, v: 1.1, on: () => E.running, rate: () => 0.3 + E.ne });
  INTAKE_PATH.forEach(p => flow(p, { part: P_INTAKE, col: SYS.air, size: 0.024, gap: 0.09, v: 0.8, on: () => E.running, rate: () => 0.3 + E.air }));
})();

/* ---------- Elektrik und Lichter ---------- */
const P_BAT = part('battery', 'elec'), P_WIRE = part('wiring', 'elec'), P_NAV = part('nav-lights', 'elec'), P_BEACON = part('beacon', 'elec'), P_LAND = part('landing-light', 'elec');
const LAMPS = {};
(function () {
  P_BAT.g.add(box(0.225, 0.155, 0.13, MAT.batt, -0.37, 0.565, -0.41), box(0.23, 0.012, 0.135, MAT.batt, -0.37, 0.645, -0.41), box(0.27, 0.014, 0.16, MAT.frame, -0.37, 0.478, -0.41), box(0.10, 0.045, 0.05, MAT.dark, -0.36, 0.455, -0.47));          // Batterie links hinten, darunter die Aussenbordsteckdose
  const W = (p, on) => pipe(P_WIRE, p, 0.0045, MAT.s_elec, { rad: 0.05, flow: { col: SYS.elec, size: 0.012, gap: 0.14, v: 0.7, on: on || (() => E.bus), rate: () => E.amps < 0 ? 1 : 0.6 } });
  W([V(-0.3, 0.63, -0.37), V(-0.05, 0.50, -0.38), V(0.45, 0.52, -0.38), V(0.66, 0.62, -0.2), V(0.98, 0.66, -0.05), V(1.16, 0.70, 0), V(1.18, 0.9, 0)]);
  W([crankP(0.84, -0.17, -0.19), V(-0.32, 0.52, -0.3), V(-0.37, 0.52, -0.35)], () => E.bus && E.alt && E.running);
  W([V(-0.44, 0.63, -0.37), V(-0.62, 0.9, -0.2), V(-0.86, 1.28, -0.06), V(-2.2, LINE.at(-2.2) + 0.06, 0), V(-4.45, LINE.at(-4.45) + 0.04, 0)], () => E.bus && (E.sw.nav || E.sw.bcn));
  const lamp = (id, p, x, y, z, col, r) => { const m = M(col, { roughness: 0.15, transparent: true, opacity: 0.9, emissive: lin(col), emissiveIntensity: 0 }); p.g.add(ball(r || 0.022, m, x, y, z, 14)); const g = glow(col, 0.55); g.position.set(x, y, z); g.visible = false; p.g.add(g); LAMPS[id] = LAMPS[id] || []; LAMPS[id].push({ m: m, g: g }); };
  lamp('nav', P_NAV, 0.72, 0.415, -0.485, 0xff2a22); lamp('nav', P_NAV, 0.72, 0.415, 0.485, 0x25e06a); lamp('nav', P_NAV, -4.66, TRY + 0.075, 0.03, 0xffffff, 0.016);
  [-1, 1].forEach(s => P_NAV.g.add(rod(V(0.66, 0.415, s * 0.47), V(0.71, 0.415, s * 0.485), 0.02, MAT.skid, 12)));
  lamp('bcn', P_BEACON, -2.45, LINE.at(-2.45) + 0.118, 0, 0xff2a22, 0.03); P_BEACON.g.add(rod(V(-2.45, LINE.at(-2.45) + 0.07, 0), V(-2.45, LINE.at(-2.45) + 0.105, 0), 0.032, MAT.dark, 16));
  P_LAND.g.add(rod(V(1.02, 0.44, 0), V(1.08, 0.42, 0), 0.055, MAT.chrome, 22, 0.062), rod(V(1.08, 0.42, 0), V(1.084, 0.4185, 0), 0.058, MAT.lens, 22), rod(V(1.03, 0.43, 0), V(1.03, 0.52, 0), 0.012, MAT.dark, 8)); lamp('land', P_LAND, 1.075, 0.42, 0, 0xfff3d8, 0.03);
})();
let litKey = '';
function setLights(t) {
  const b = E.bus, on = { nav: b && E.sw.nav, bcn: b && E.sw.bcn && (t % 1.1) < 0.16, land: b && E.sw.land }, k = JSON.stringify(on); if (k === litKey) return false; litKey = k;
  for (const id in LAMPS) LAMPS[id].forEach(l => { l.m.emissiveIntensity = on[id] ? 2.2 : 0; l.g.visible = !!on[id]; }); return true;
}

/* ---------- Steuerung: Steuerknüppel (cyclic), Blattverstellhebel (collective), Pedale, Gestänge, Heckrotorseile ---------- */
const P_CYC = part('cyclic', 'ctl'), P_COL = part('collective', 'ctl'), P_PED = part('pedals', 'ctl'), P_CROD = part('control-rods', 'ctl'), P_TCAB = part('tail-cables', 'ctl');
const cycG = [], colG = [], pedG = [], grips = [];
(function () {
  [-0.385, 0.385].forEach(z => {
    const g = new T.Group(); g.position.set(0.80, FLOORY + 0.02, z); P_CYC.g.add(g); cycG.push(g);
    g.add(mesh(sweep(rline([V(0, 0, 0), V(0.075, 0.13, 0), V(0.115, 0.34, 0), V(0.05, 0.475, 0), V(0.0, 0.5, 0)], 0.09, 7), 0.0145, 12), MAT.black), rod(V(0.0, 0.5, 0), V(-0.012, 0.61, 0), 0.0195, MAT.rubber, 14, 0.022), ball(0.025, MAT.rubber, -0.013, 0.618, 0, 12), rod(V(-0.02, 0.632, 0.006), V(-0.022, 0.65, 0.006), 0.006, MAT.red, 8), ball(0.024, MAT.rubber, 0, 0.0, 0, 12));
    /* Blattverstellhebel links neben jedem Sitz, mit Drehgriff für die Drosselklappe */
    const c = new T.Group(); c.position.set(0.29, 1.05, z - 0.165); P_COL.g.add(c); colG.push(c);
    c.add(rod(V(0, 0, 0), V(0.36, 0.115, 0), 0.0135, MAT.steel, 12)); const gr = new T.Group(); gr.position.set(0.36, 0.115, 0); gr.rotation.z = 0.309; gr.add(rod(V(0, 0, 0), V(0.115, 0, 0), 0.0205, MAT.rubber, 16)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gr.add(rod(V(0.008, Math.cos(a) * 0.0205, Math.sin(a) * 0.0205), V(0.107, Math.cos(a) * 0.0205, Math.sin(a) * 0.0205), 0.0024, i ? MAT.black : MAT.tip, 5)); } c.add(gr); grips.push(gr); c.add(box(0.05, 0.035, 0.04, MAT.dark, 0.50, 0.16, 0));
    [-1, 1].forEach(s => { const p = new T.Group(); p.position.set(1.18, FLOORY + 0.02, z + s * 0.085); P_PED.g.add(p); pedG.push({ g: p, s: s }); p.add(rod(V(0, 0, 0), V(0.02, 0.13, 0), 0.0085, MAT.steel, 8), box(0.018, 0.10, 0.075, MAT.black, 0.015, 0.155, 0)); p.children[1].rotation.z = -0.35; });
  });
  P_CYC.g.add(rod(V(0.80, FLOORY + 0.02, -0.385), V(0.80, FLOORY + 0.02, 0.385), 0.013, MAT.s_pitot, 10));
  P_COL.g.add(rod(V(0.29, 1.05, -0.55), V(0.29, 1.05, 0.3), 0.015, MAT.steel, 10));
  /* Stossstangen hinter der Rückwand zum Mast und hinauf zur Taumelscheibe */
  const s = MAT.s_pitot, R = (a, b) => P_CROD.g.add(rod(a, b, 0.0075, s, 8), ball(0.011, s, a.x, a.y, a.z, 8), ball(0.011, s, b.x, b.y, b.z, 8));
  [[0.02, 0.0], [-0.055, 0.075], [-0.055, -0.075]].forEach((q, i) => { const lo = V(0.03 - i * 0.02, 1.05, (i - 1) * 0.23), mid = V(q[0] - 0.045, 1.42, q[1] * 1.3), a = PI + (i - 1) * 1.05, up = V(Math.cos(a) * 0.14, SWY - 0.02, Math.sin(a) * 0.14); R(V(0.62 - i * 0.03, FLOORY + 0.03, (i - 1) * 0.2), lo); R(lo, mid); R(mid, V(up.x * 0.9 - 0.02, 1.95, up.z)); R(V(up.x * 0.9 - 0.02, 1.95, up.z), up); });
  R(V(0.80, FLOORY + 0.02, -0.02), V(0.62, FLOORY + 0.03, 0.0));
  [1, -1].forEach(k => pipe(P_TCAB, [V(1.16, FLOORY - 0.02, k * 0.05), V(0.7, FLOORY - 0.06, k * 0.05), V(0.56, 0.62, k * 0.32), V(-0.4, 0.60, k * 0.36), V(-0.82, 1.2, k * 0.12), V(-1.0, LINE.at(-1.0) - 0.055, k * 0.035), V(-4.5, LINE.at(-4.5) - 0.04, k * 0.03), V(-4.62, LINE.at(-4.62) - 0.02, -0.03)], 0.0035, MAT.s_ctl, { rad: 0.04 }));
})();
function setControls(cx, cy, col, ped, thr) {
  cycG.forEach(g => { g.rotation.set(cx * 0.2, 0, -cy * 0.2); }); colG.forEach(g => { g.rotation.z = -0.10 + col * 0.36; }); grips.forEach(g => { g.rotation.x = -thr * 1.8; });
  pedG.forEach(p => { p.g.rotation.z = -p.s * ped * 0.32; });                                              // linkes Pedal nach vorn = Nase nach links
}

/* ---------- Konsole in der Mitte mit Instrumentenbrett ---------- */
const P_CONS = part('console', 'cabin'), P_INSTR = part('instruments', 'cabin');
const PANEL = { x: 1.045, y0: 0.985, y1: 1.505, w: 0.40, cv: document.createElement('canvas') };
(function () {
  PANEL.cv.width = 960; PANEL.cv.height = 1248; PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
  const hw = PANEL.w / 2, sec = (x, y0, y1, w) => { const r = [], rr = 0.045, C = [[y1 - rr, w - rr, 0], [y1 - rr, -w + rr, 1], [y0 + rr, -w + rr, 2], [y0 + rr, w - rr, 3]]; C.forEach(c => { for (let i = 0; i <= 5; i++) { const a = (c[2] + i / 5) * PI / 2; r.push(V(x, c[0] + Math.sin(a) * rr, c[1] + Math.cos(a) * rr)); } }); return r; };
  P_CONS.g.add(mesh(loft([sec(PANEL.x - 0.004, 0.975, 1.515, hw + 0.012), sec(PANEL.x + 0.10, 0.975, 1.515, hw + 0.012), sec(PANEL.x + 0.20, 0.985, 1.49, hw - 0.005), sec(PANEL.x + 0.27, 1.0, 1.42, hw - 0.045), sec(PANEL.x + 0.30, 1.05, 1.34, hw - 0.09)], { capB: true, solid: true }), MAT.panel));
  P_CONS.g.add(mesh(loft([V(1.06, 0, 0), V(1.30, 0, 0)].map((q, i) => [V(q.x, FLOORY, 0.115), V(q.x, 0.98, 0.15), V(q.x, 0.98, -0.15), V(q.x, FLOORY, -0.115)]), { capA: true, capB: true, solid: true }), MAT.panel));
  const f = mesh(new T.PlaneGeometry(PANEL.w, 0.52), new T.MeshStandardMaterial({ map: PANEL.tex, roughness: 0.55, emissive: 0xffffff, emissiveMap: PANEL.tex, emissiveIntensity: 0.28 }), PANEL.x - 0.006, 1.245, 0); f.rotation.y = -PI / 2; f.userData.keep = true; P_INSTR.g.add(f);
  P_CONS.g.add(rod(V(PANEL.x + 0.05, 1.50, 0.0), V(PANEL.x + 0.05, 1.535, 0), 0.02, MAT.black, 12), ball(0.034, MAT.black, PANEL.x + 0.05, 1.56, 0, 16));                          // Magnetkompass
})();
/* ---------- Anzeigen auf dem Brett ---------- */
let panelT = 0, panelKey = '';
function dualTach(x, cx, cy, r, big) {
  const D = D2R, sc = r / 100, eA = v => (150 + 240 * clamp(v / 3500, 0, 1)) * D, rA = v => (150 + 240 * clamp(v / 515, 0, 1)) * D;
  x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = '#4a525b'; x.lineWidth = 4 * sc; x.stroke(); x.lineCap = 'butt';
  const arc = (q, a, b, c, w) => { x.strokeStyle = c; x.lineWidth = w * sc; x.beginPath(); x.arc(cx, cy, r * q, a, b); x.stroke(); }, tick = (q, a, c) => { x.strokeStyle = c; x.lineWidth = 3.5 * sc; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * (q - 0.07), cy + Math.sin(a) * r * (q - 0.07)); x.lineTo(cx + Math.cos(a) * r * (q + 0.07), cy + Math.sin(a) * r * (q + 0.07)); x.stroke(); };
  arc(0.88, eA(3000), eA(3200), '#35c46a', 8); tick(0.88, eA(3200), '#ff4a3c'); tick(0.88, eA(3000), '#ff4a3c'); arc(0.54, rA(390), rA(504), '#35c46a', 7); tick(0.54, rA(390), '#ff4a3c'); tick(0.54, rA(504), '#ff4a3c');
  x.fillStyle = '#e9edf1'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 ' + 13 * sc + 'px Inter, Arial, sans-serif'; for (let v = 0; v <= 35; v += 5) { const a = eA(v * 100); x.fillText(v, cx + Math.cos(a) * r * 0.73, cy + Math.sin(a) * r * 0.73); }
  x.font = '600 ' + 10.5 * sc + 'px Inter, Arial, sans-serif'; [1, 2, 3, 4, 5].forEach(v => { const a = rA(v * 100); x.fillText(v, cx + Math.cos(a) * r * 0.40, cy + Math.sin(a) * r * 0.40); });
  x.fillStyle = '#aeb6be'; x.font = '600 ' + 10 * sc + 'px Inter, Arial, sans-serif'; x.fillText('RPM × 100', cx, cy + r * 0.60);
  const nd = (a, L, c, w, t) => { x.strokeStyle = x.fillStyle = c; x.lineWidth = w * sc; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(a) * r * 0.12, cy - Math.sin(a) * r * 0.12); x.lineTo(cx + Math.cos(a) * L * r, cy + Math.sin(a) * L * r); x.stroke(); const p = [cx + Math.cos(a) * L * r * 0.72, cy + Math.sin(a) * L * r * 0.72]; if (big) { x.beginPath(); x.arc(p[0], p[1], 9 * sc, 0, TAU); x.fill(); x.fillStyle = '#0b0d0f'; x.font = '800 ' + 12 * sc + 'px Inter, Arial, sans-serif'; x.fillText(t, p[0], p[1] + sc); } };
  nd(eA(E.rpm), 0.82, '#ffb224', 4.5, 'E'); nd(rA(E.nrRpm), 0.52, '#6cc4ff', 4.5, 'R'); x.fillStyle = '#d0d5da'; x.beginPath(); x.arc(cx, cy, 6 * sc, 0, TAU); x.fill();
}
function drawPanel(force) {
  const now = performance.now(); if (!force && now - panelT < 200) return;
  const map = E.map * 29.53, key = [Math.round(E.rpm / 8), Math.round(E.nrRpm), Math.round(map * 4), Math.round(E.V), Math.round(E.h * 3), Math.round(E.fuelM + E.fuelA), Math.round(E.oilP), Math.round(E.oilT), Math.round(E.cht / 2), Math.round(E.amps), E.clutch > 0.9, E.master, JSON.stringify(E.sw), E.key, E.pump, Math.round(E.psi * 30)].join();
  if (!force && key === panelKey) return; panelKey = key; panelT = now;
  const x = PANEL.cv.getContext('2d'), W = 960, H = 1248, F = (s, w) => { x.font = (w || '600') + ' ' + s + 'px Inter, "Segoe UI", system-ui, sans-serif'; };
  const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  x.fillStyle = '#17191c'; x.fillRect(0, 0, W, H); x.fillStyle = '#4d6580'; rr(22, 22, W - 44, H - 44, 60); x.fill();
  x.textBaseline = 'middle'; x.textAlign = 'center';
  const ang = f => (135 + 270 * clamp(f, 0, 1)) * D2R, G = '#35c46a', Rd = '#ff4a3c', Yl = '#f1c232', Wt = '#e9edf1';
  const face = (cx, cy, r) => { x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = '#2b3036'; x.lineWidth = 7; x.stroke(); [45, 135, 225, 315].forEach(a => { x.fillStyle = '#20252a'; x.beginPath(); x.arc(cx + Math.cos(a * D2R) * (r + 14), cy + Math.sin(a * D2R) * (r + 14), 7, 0, TAU); x.fill(); }); };
  const needle = (cx, cy, L, a, c, w) => { x.strokeStyle = c || Wt; x.lineWidth = w || 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(a) * L * 0.15, cy - Math.sin(a) * L * 0.15); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke(); x.fillStyle = '#d0d5da'; x.beginPath(); x.arc(cx, cy, 8, 0, TAU); x.fill(); };
  const dial = (cx, cy, r, lab, max, step, arcs, v, div) => { face(cx, cy, r); (arcs || []).forEach(a => { x.strokeStyle = a[2]; x.lineWidth = r * 0.08; x.lineCap = 'butt'; x.beginPath(); x.arc(cx, cy, r * 0.9, ang(a[0] / max), ang(a[1] / max)); x.stroke(); }); x.fillStyle = Wt; F(r * 0.17); for (let k = 0; k <= max + 0.01; k += step) { const a = ang(k / max); x.fillText(Math.round(k / (div || 1)), cx + Math.cos(a) * r * 0.70, cy + Math.sin(a) * r * 0.70); x.strokeStyle = Wt; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); x.lineTo(cx + Math.cos(a) * r * 0.94, cy + Math.sin(a) * r * 0.94); x.stroke(); } x.fillStyle = '#aeb6be'; F(r * 0.14); x.fillText(lab, cx, cy + r * 0.42); needle(cx, cy, r * 0.78, ang(v / max)); };
  /* Warnleuchten: oben */
  [['CLUTCH', E.bus && E.clutch < 0.97, Rd], ['XMSN', E.bus && E.nr < 0.15, Rd], ['FUEL LOW', E.bus && E.fuelM + E.fuelA < 6, Yl], ['CHIPS', false, Yl], ['LOW V', E.lowVolts, Yl]].forEach((q, i) => { x.fillStyle = q[1] ? q[2] : '#2a3038'; rr(178 + i * 124, 52, 112, 44, 8); x.fill(); x.fillStyle = q[1] ? '#fff' : '#7f8b98'; F(19, '700'); x.fillText(q[0], 234 + i * 124, 75); });
  dial(300, 236, 112, 'KNOTS', 140, 20, [[0, 95, G], [95, 98, Rd]], E.V);
  face(560, 236, 112); x.fillStyle = Wt; F(20); for (let k = 0; k < 10; k++) { const a = (k * 36 - 90) * D2R; x.fillText(k, 560 + Math.cos(a) * 82, 236 + Math.sin(a) * 82); } x.fillStyle = '#aeb6be'; F(16); x.fillText('ALT', 560, 200); const ft = E.h * 3.281; needle(560, 236, 52, (ft / 10000 * 360 - 90) * D2R, '#c5ccd3', 9); needle(560, 236, 88, (ft / 1000 * 360 - 90) * D2R);
  dualTach(x, 560, 500, 128);
  dial(812, 236, 84, 'CHT °C', 300, 100, [[110, 232, G], [232, 260, Yl], [260, 264, Rd]], E.cht);
  dial(812, 500, 100, 'MAP inHg', 35, 5, [[18, 26, G], [26, 26.6, Rd]], map);
  /* Libelle und Kompass */
  x.fillStyle = '#0b0d0f'; rr(205, 420, 190, 60, 26); x.fill(); x.fillStyle = '#dfe6c8'; rr(222, 434, 156, 26, 13); x.fill(); x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(300 + clamp((E.roll + 2) * 4, -50, 50), 447, 11, 0, TAU); x.fill(); x.lineWidth = 3; x.strokeStyle = '#0b0d0f'; x.beginPath(); x.moveTo(284, 434); x.lineTo(284, 460); x.moveTo(316, 434); x.lineTo(316, 460); x.stroke();
  x.fillStyle = '#0b0d0f'; rr(205, 510, 190, 74, 10); x.fill(); x.fillStyle = Wt; F(30, '700'); x.fillText(String(Math.round(mod(280 - E.psi / D2R, 360))).padStart(3, '0') + '°', 300, 548);
  /* Funkgerät und Transponder */
  x.fillStyle = '#14171a'; rr(70, 660, 380, 250, 12); x.fill(); const rad = (y, h, a, b) => { x.fillStyle = '#22272d'; rr(82, y, 356, h, 6); x.fill(); x.fillStyle = E.bus ? '#1b2a14' : '#0d0f10'; rr(104, y + 12, 250, h - 24, 4); x.fill(); if (E.bus) { x.fillStyle = '#ffb648'; F(34, '700'); x.fillText(a, 170, y + h / 2 + 1); F(22); x.fillText(b, 290, y + h / 2 + 1); } x.fillStyle = '#464d55'; x.beginPath(); x.arc(400, y + h / 2, 22, 0, TAU); x.fill(); }; rad(672, 110, '118.10', '121.50'); rad(794, 104, '7000', 'ALT');
  /* kleine Anzeigen */
  const small = (cx, lab, f, arcs) => { x.fillStyle = '#0b0d0f'; rr(cx - 62, 690, 124, 100, 10); x.fill(); (arcs || []).forEach(a => { x.strokeStyle = a[2]; x.lineWidth = 8; x.lineCap = 'butt'; x.beginPath(); x.arc(cx, 770, 54, (200 + 140 * a[0]) * D2R, (200 + 140 * a[1]) * D2R); x.stroke(); }); needle(cx, 770, 46, (200 + 140 * clamp(f, 0, 1)) * D2R, Wt, 5); x.fillStyle = Wt; F(17); x.fillText(lab, cx, 812); };
  small(545, 'FUEL', (E.fuelM + E.fuelA) / 184, [[0.05, 1, G], [0, 0.05, Rd]]); small(680, 'OIL PSI', E.oilP / 120, [[55 / 120, 95 / 120, G], [0, 0.42, Rd]]); small(815, 'OIL °C', E.oilT / 140, [[38 / 140, 121 / 140, G], [0.88, 0.92, Rd]]); x.fillStyle = '#0b0d0f'; rr(485, 850, 390, 56, 10); x.fill(); x.fillStyle = Wt; F(22); x.fillText('AMP  ' + (E.bus ? (E.amps > 0 ? '+' : '') + Math.round(E.amps) : '0') + '     HOBBS 1847.3', 680, 879);
  /* Schalter: Batterie, Generator, Kupplung, Lichter, Pumpe */
  [['BATT', E.master], ['ALT', E.alt], ['PUMP', E.pump], ['BCN', E.sw.bcn], ['NAV', E.sw.nav], ['LAND', E.sw.land]].forEach((q, i) => { const sx = 120 + i * 92; x.fillStyle = '#20252a'; x.beginPath(); x.arc(sx, 1010, 22, 0, TAU); x.fill(); x.fillStyle = '#d9dee3'; rr(sx - 8, q[1] ? 976 : 1006, 16, 38, 8); x.fill(); x.fillStyle = Wt; F(18); x.fillText(q[0], sx, 1058); });
  x.fillStyle = '#b3261e'; rr(690, 955, 190, 116, 12); x.fill(); x.fillStyle = '#d9dee3'; rr(776, E.cl > 0.5 ? 970 : 1000, 18, 44, 9); x.fill(); x.fillStyle = '#fff'; F(18, '700'); x.fillText('CLUTCH', 785, 1056);
  face(150, 1150, 38); x.fillStyle = Wt; F(16); x.fillText('OFF R L BOTH', 150, 1097); needle(150, 1150, 32, { OFF: -140, R: -110, L: -80, BOTH: -50, START: -25 }[E.key] * D2R, Yl, 6);
  for (let i = 0; i < 9; i++) { x.fillStyle = '#14171a'; x.beginPath(); x.arc(330 + i * 60, 1150, 19, 0, TAU); x.fill(); x.fillStyle = '#c3cad2'; F(15); x.fillText(['5', '5', '10', '5', '10', '5', '5', '10', '5'][i], 330 + i * 60, 1150); }
  PANEL.tex.needsUpdate = true;
}
