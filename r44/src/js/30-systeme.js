/* Robinson R44, Teil 30: Kraftstoff, Hydraulik, Steuerung, Elektrik, Lichter und das Bild der Instrumentenkonsole.
   Tanks: Haupttank links, Zusatztank rechts und etwas höher, beide neben dem Getriebe. Leitungswege sind sinngemäss gelegt. */
const P_MT = part('main-tank', 'fuel'), P_AT = part('aux-tank', 'fuel'), P_FV = part('fuel-valve', 'fuel'), P_GAS = part('gascolator', 'fuel'), P_AFP = part('aux-fuel-pump', 'fuel'), P_EFP = part('engine-fuel-pump', 'fuel'), P_INJ = part('fuel-injection', 'fuel'), P_FL = part('fuel-lines', 'fuel');
const P_HP = part('hyd-pump', 'hyd'), P_SRV = part('servos', 'hyd'), P_HR = part('hyd-reservoir', 'hyd'), P_HL = part('hyd-lines', 'hyd');
const P_CYC = part('cyclic', 'ctl'), P_COL = part('collective', 'ctl'), P_PED = part('pedals', 'ctl'), P_RODS = part('control-rods', 'ctl'), P_TROD = part('tail-control-rod', 'ctl'), P_GOV = part('governor', 'ctl');
const P_BAT = part('battery', 'elec'), P_ALT = part('alternator', 'elec'), P_STA = part('starter', 'elec'), P_WIRE = part('wiring', 'elec'), P_NAV = part('nav-lights', 'elec'), P_STR = part('strobe', 'elec'), P_LL = part('landing-lights', 'elec'), P_ANT = part('antennas', 'elec');

/* ---------- Tanks: folgen der Haut; der Inhalt wird als eigener Körper bis zum Stand gezeichnet ---------- */
const TANK = { main: { s: -1, x0: 0.06, x1: -0.62, y0: 1.23, y1: 1.56, p: P_MT, full: 29.5 }, aux: { s: 1, x0: 0.06, x1: -0.46, y0: 1.31, y1: 1.61, p: P_AT, full: 17.0 } };
function tankGeo(k, f, sh) {
  const t = TANK[k], top = lerp(t.y0, t.y1, f), xs = xRange(t.x0, t.x1, 0.085);
  return loft(xs.map((x, i) => {
    const e = i === 0 || i === xs.length - 1 ? 0.025 : 0, yc = y => { const w = fusHalf(x, y) - 0.045; return Math.max(w, 0.24); }, ty = Math.min(top, fusAt(x)[2] - 0.07), r = [];
    for (let j = 0; j <= 6; j++) { const y = lerp(t.y0 + e, ty - (f > 0.99 ? e : 0), j / 6); r.push(KV(x, y, t.s * (yc(y) - e) * sh)); }
    r.push(KV(x, ty - (f > 0.99 ? e : 0), t.s * (0.205 + (1 - sh)))); r.push(KV(x, t.y0 + e, t.s * (0.205 + (1 - sh)))); return r;
  }), { capA: true, capB: true, solid: true });
}
Object.keys(TANK).forEach(k => {
  const t = TANK[k]; t.p.g.add(mesh(tankGeo(k, 1, 1), MAT.tank)); t.liq = mesh(tankGeo(k, 0.8, 0.985), M(0x2f7fe6, { roughness: 0.25, transparent: true, opacity: 0.75 })); t.liq.userData.keep = true; t.p.g.add(t.liq); t.now = 0.8;
  const x = -0.12, y = fusAt(x)[2] - 0.045 - (k === 'main' ? 0.02 : 0), z = t.s * 0.33; t.p.g.add(rod(KV(x, 1.5, z), KV(x, 1.6, z), 0.034, MAT.alu, 18), rod(KV(x, 1.6, z), KV(x, 1.625, z), 0.045, MAT.red, 18));                        // Einfüllstutzen
});
function setFuel(main, aux) { [['main', main], ['aux', aux]].forEach(q => { const t = TANK[q[0]], f = Math.round(clamp(q[1] / t.full, 0, 1) * 100) / 100; if (Math.abs(f - t.now) < 0.005) return; t.now = f; t.liq.visible = f > 0.01; if (f > 0.01) { t.liq.geometry.dispose(); t.liq.geometry = tankGeo(q[0], f, 0.985); } }); }
const fuelOn = () => E.mix && E.running;
(function () {
  const F = o => ({ rad: 0.04, flow: Object.assign({ col: SYS.fuel, v: 0.35, on: fuelOn }, o || {}) }), m = MAT.s_fuel;
  /* Zusatztank läuft durch Schwerkraft in den Haupttank, dieser zum Ventil, Filter, Zusatzpumpe, Motorpumpe, Einspritzung */
  pipe(P_FL, [KV(-0.34, 1.33, 0.26), KV(-0.34, 1.215, 0.22), KV(-0.34, 1.215, -0.22), KV(-0.34, 1.25, -0.26)], 0.009, m, F({ on: () => fuelOn() && E.aux > 0.05 }));
  pipe(P_FL, [KV(-0.05, 1.24, -0.3), KV(-0.03, 1.1, -0.33), KV(0.04, 1.0, -0.34)], 0.009, m, F());
  P_FV.g.add(rod(KV(0.04, 1.0, -0.37), KV(0.04, 1.0, -0.31), 0.026, MAT.brass, 16), rod(KV(0.04, 1.03, -0.34), KV(0.04, 0.96, -0.34), 0.017, MAT.brass, 12)); pipe(P_FV, [KV(0.07, 1.0, -0.34), KV(0.16, 0.6, -0.1), KV(0.95, 0.6, 0.0), KV(0.99, 0.84, 0)], 0.005, MAT.dark, { rad: 0.1, n: 6 });
  P_FV.g.add(rod(KV(0.99, 0.84, 0), KV(0.99, 0.9, 0), 0.012, MAT.dark, 10), rod(KV(0.99, 0.905, -0.035), KV(0.99, 0.905, 0.035), 0.011, MAT.red, 10));                                    // roter Knebel zwischen den Vordersitzen
  pipe(P_FL, [KV(0.04, 0.96, -0.34), KV(0.03, 0.75, -0.34), KV(-0.03, 0.67, -0.32)], 0.008, m, F());
  P_GAS.g.add(rod(KV(-0.03, 0.665, -0.3), KV(-0.03, 0.61, -0.3), 0.03, MAT.alu, 18), rod(KV(-0.03, 0.61, -0.3), KV(-0.03, 0.55, -0.3), 0.026, MAT.tank, 18), rod(KV(-0.03, 0.55, -0.3), KV(-0.03, 0.52, -0.3), 0.007, MAT.brass, 8));
  pipe(P_FL, [KV(-0.03, 0.64, -0.27), KV(-0.03, 0.6, -0.12), KV(-0.03, 0.6, 0.04)], 0.008, m, F());
  P_AFP.g.add(rod(KV(-0.03, 0.6, 0.04), KV(-0.03, 0.6, 0.15), 0.025, MAT.s_elec, 18), rod(KV(-0.03, 0.6, 0.15), KV(-0.03, 0.6, 0.17), 0.012, MAT.brass, 10));
  pipe(P_FL, [KV(-0.03, 0.6, 0.17), KV(-0.05, 0.62, 0.2), KV(-0.1, 0.74, 0.15)], 0.008, m, F());
  P_EFP.g.add(rod(KV(-0.12, 0.76, 0.13), KV(-0.055, 0.76, 0.13), 0.036, MAT.kase, 20), rod(KV(-0.07, 0.72, 0.13), KV(-0.07, 0.8, 0.13), 0.022, MAT.kase, 14));
  pipe(P_FL, [KV(-0.08, 0.72, 0.13), KV(-0.2, 0.6, 0.12), KV(-0.38, 0.6, 0.06)], 0.007, m, F());
  P_INJ.g.add(box(0.075, 0.075, 0.085, MAT.brass, KX(-0.42), KY(0.6), 0)); pipe(P_FL, [KV(-0.42, 0.64, 0.03), KV(-0.5, 0.75, 0.13), KV(-0.55, 1.0, 0.1)], 0.006, m, F());
  P_INJ.g.add(rod(KV(-0.55, 0.99, 0.04), KV(-0.55, 1.04, 0.04), 0.036, MAT.brass, 18)); [1, -1].forEach(s => [-0.36, -0.545, -0.73].forEach((x, i) => { const X = x - (s < 0 ? 0.045 : 0); pipe(P_INJ, [KV(-0.55, 1.03, 0.04), KV(lerp(-0.55, X, 0.5), 1.05, s * 0.14), KV(X + 0.03, 1.0, s * 0.27), KV(X + 0.03, 0.9, s * 0.33)], 0.0032, MAT.chrome, { rad: 0.05, flow: { col: SYS.fuel, v: 0.3, size: 0.0075, gap: 0.09, on: fuelOn } }); }));
})();

/* ---------- Hydraulik: Pumpe am Hauptgetriebe, Behälter, drei Servos unter den Stossstangen ---------- */
const servoRod = [];
(function () {
  const on = () => E.hyd && E.rot > 25, F = o => ({ rad: 0.04, flow: Object.assign({ col: SYS.hyd, v: 0.45, size: 0.009, gap: 0.08, on: on }, o || {}) }), m = MAT.s_hyd;
  P_HP.g.add(rod(KV(-0.09, 1.52, -0.11), KV(-0.09, 1.6, -0.13), 0.034, MAT.s_hyd, 20), rod(KV(-0.09, 1.49, -0.1), KV(-0.09, 1.52, -0.11), 0.045, MAT.kase, 20));
  P_HR.g.add(rod(KV(-0.215, 1.68, 0), KV(-0.215, 1.86, 0), 0.045, MAT.s_hyd, 24), rod(KV(-0.215, 1.86, 0), KV(-0.215, 1.88, 0), 0.026, MAT.dark, 16), rod(KV(-0.215, 1.73, 0.036), KV(-0.215, 1.73, 0.05), 0.016, MAT.oilLiq, 14));
  TUBEP.forEach((q, i) => {
    P_SRV.g.add(rod(V(q[0], KY(1.7), q[1]), V(q[0], KY(1.865), q[1]), 0.027, MAT.s_hyd, 20), rod(V(q[0], KY(1.865), q[1]), V(q[0], KY(1.885), q[1]), 0.031, MAT.dark, 20), rod(V(q[0], KY(1.66), q[1]), V(q[0], KY(1.7), q[1]), 0.014, MAT.steel, 12));
    const n = q[0] < 0 ? 0.037 : -0.037; P_SRV.g.add(box(0.026, 0.075, 0.032, MAT.kase, q[0] - n, KY(1.77), q[1]));                         // Steuerventil am Servo
    const r = mesh(new T.CylinderGeometry(0.0095, 0.0095, 1, 12), MAT.chrome); r.userData.keep = true; P_SRV.g.add(r); servoRod.push(r);
    pipe(P_HL, [KV(-0.09, 1.6, -0.13), KV(-0.09, 1.63, -0.12), V(q[0] - n * 2.2, KY(1.68), q[1] * 0.9), V(q[0] - n * 1.35, KY(1.76), q[1])], 0.005, m, F());
    pipe(P_HL, [V(q[0] - n * 1.35, KY(1.8), q[1]), V(q[0] - n * 2.4, KY(1.845), q[1] * 0.7), KV(-0.215, 1.85, 0)], 0.005, MAT.alu, F({ v: 0.3 }));
  });
  pipe(P_HL, [KV(-0.215, 1.68, 0), KV(-0.21, 1.63, -0.06), KV(-0.12, 1.545, -0.13)], 0.007, MAT.alu, F({ v: 0.3 }));
})();
function setServos() { TUBEP.forEach((q, i) => { stretch(servoRod[i], V(q[0], KY(1.86), q[1]), V(q[0], KY(1.985) + servoRise[i], q[1])); rodRise[i].position.y = servoRise[i]; }); }

/* ---------- Steuerung ---------- */
const cycStick = new T.Group(), colLev = [], pedals = [], rodRise = [];
(function () {
  const w = MAT.s_ctl, grip = (g, x, y, z) => { g.add(mesh(sweep(rline([V(x, y, z), V(x + 0.012, y - 0.05, z), V(x - 0.006, y - 0.13, z)], 0.04, 4), 0.019, 12), MAT.black)); g.add(ball(0.023, MAT.black, x + 0.002, y + 0.008, z, 12)); g.add(rod(V(x + 0.018, y + 0.006, z), V(x + 0.026, y + 0.006, z), 0.008, MAT.red, 10)); };
  /* Zyklik: Mittelstab mit Querarm und zwei Griffen, der Querarm wippt */
  cycStick.position.copy(KV(1.5, 0.585, 0)); P_CYC.g.add(cycStick); const tee = V(KX(-0.1), 0.52, 0);
  cycStick.add(rod(V(0, 0, 0), tee, 0.019, MAT.dark, 14), ball(0.032, MAT.steel, 0, 0, 0)); cycStick.add(rod(tee.clone().add(V(0, 0, -0.29)), tee.clone().add(V(0, 0, 0.29)), 0.012, MAT.dark, 12), rod(tee.clone().add(V(-0.03, 0, 0)), tee.clone().add(V(0.03, 0, 0)), 0.02, MAT.steel, 14));
  [1, -1].forEach(s => { const h = tee.clone().add(V(0, 0, s * 0.29)); cycStick.add(rod(h, h.clone().add(V(-0.03, -0.05, 0)), 0.012, MAT.dark, 10)); grip(cycStick, h.x - 0.03, h.y - 0.045, h.z); });
  /* Blatthebel links neben jedem Sitz, mit Drehgriff für das Gas */
  [0.045, -0.545].forEach(z => { const g = new T.Group(); g.position.copy(KV(0.86, 0.74, z)); P_COL.g.add(g); g.add(rod(V(0, 0, 0), V(0.36, 0.02, 0), 0.014, MAT.dark, 12), rod(V(0.33, 0.018, 0), V(0.47, 0.026, 0), 0.02, MAT.rubber, 16), rod(V(0.47, 0.026, 0), V(0.5, 0.028, 0), 0.017, MAT.dark, 14)); colLev.push(g); });
  P_COL.g.add(rod(KV(0.86, 0.74, -0.56), KV(0.86, 0.74, 0.06), 0.016, w, 14));
  /* Pedale */
  [1, -1].forEach(s => [1, -1].forEach(k => { const g = new T.Group(); g.position.copy(KV(1.95, 0.585, s * 0.29 + k * 0.085)); P_PED.g.add(g); g.add(rod(V(0, 0, 0), V(0.05, 0.13, 0), 0.01, MAT.dark, 10), rod(V(0.05, 0.13, -0.045), V(0.05, 0.13, 0.045), 0.013, MAT.rubber, 12)); pedals.push({ g: g, k: k }); }));
  P_PED.g.add(rod(KV(1.95, 0.585, -0.39), KV(1.95, 0.585, 0.39), 0.011, w, 12));
  /* Stossstangen: unter dem Kabinenboden nach hinten, vor dem Brandschott hinauf, zu den Servos */
  TUBEP.forEach((q, i) => {
    const z = (i - 1) * 0.045, a = KV(1.46 - i * 0.1, 0.53, z), b = KV(0.2, 0.53, z), c = KV(0.19, 1.66, z), d = V(q[0], KY(1.665), q[1]);
    P_RODS.g.add(rod(a, b, 0.0105, w, 10)); [b, c].forEach(p => P_RODS.g.add(ball(0.021, MAT.steel, p.x, p.y, p.z, 12), rod(p.clone().add(V(0, 0, -0.02)), p.clone().add(V(0, 0, 0.02)), 0.012, MAT.dark, 10)));
    const g = new T.Group(); g.add(rod(b, c, 0.0105, w, 10), rod(c, d, 0.0095, w, 10), ball(0.017, MAT.steel, d.x, d.y, d.z, 10)); P_RODS.g.add(g); rodRise.push(g);
  });
  /* Stange der Heckrotorsteuerung, im Heckausleger oben durch Führungen */
  const t1 = boomAt(0.02), t2 = boomAt(0.985), P = [KV(1.95, 0.55, 0.09), KV(0.15, 0.54, 0.1), KV(0.08, 0.6, 0.16), KV(0.06, 1.15, 0.18), KV(-0.3, 1.215, 0.18), KV(-0.75, 1.42, 0.1), V(t1.x - 0.35, t1.y + 0.1, 0.07), V(t2.x, t2.y + 0.035, 0.03)];
  pipe(P_TROD, P, 0.0095, w, { rad: 0.05 }); [0.2, 0.35, 0.5, 0.65, 0.8].forEach(t => { const c = boomAt(t); P_TROD.g.add(rod(V(c.x - 0.012, c.y + lerp(0.09, 0.04, t), lerp(0.065, 0.035, t)), V(c.x + 0.012, c.y + lerp(0.09, 0.04, t), lerp(0.065, 0.035, t)), 0.02, MAT.dark, 14)); });
  P_TROD.g.add(rod(V(t2.x, t2.y + 0.035, 0.03), V(TRH.x + 0.03, TRH.y + 0.035, 0.03), 0.009, w, 10), rod(V(TRH.x + 0.03, TRH.y + 0.035, 0.05), V(TRH.x + 0.012, TRH.y + 0.02, TRH.z + 0.075), 0.007, w, 10));
  /* Drehzahlregler: Steuergerät hinter der linken Rücksitzlehne, Stellmotor am Gasgestänge */
  P_GOV.g.add(box(0.05, 0.13, 0.15, MAT.black, KX(0.18), KY(1.24), -0.34), box(0.1, 0.07, 0.07, MAT.s_elec, KX(0.6), KY(0.7), -0.035), rod(KV(0.65, 0.7, -0.035), KV(0.84, 0.735, -0.035), 0.007, MAT.steel, 10)); pipe(P_GOV, [KV(0.18, 1.17, -0.34), KV(0.2, 0.62, -0.32), KV(0.58, 0.62, -0.06), KV(0.6, 0.67, -0.04)], 0.004, MAT.s_elec, { rad: 0.06 });
})();
/* Stellung der Hebel: lon + = vorwärts, lat + = rechts, ped + = rechts */
function setLevers(c) { cycStick.rotation.set(c.lat * 0.2, 0, -c.lon * 0.2); colLev.forEach(g => { g.rotation.z = (0.02 + c.coll * 0.46); }); pedals.forEach(p => { p.g.rotation.z = -p.k * c.ped * 0.3; }); setServos(); }

/* ---------- Elektrik ---------- */
const LAMP = {};
(function () {
  const on = () => E.master, F = o => ({ rad: 0.05, flow: Object.assign({ col: SYS.elec, v: 0.6, size: 0.008, gap: 0.12, on: on }, o || {}) }), m = MAT.s_elec;
  P_BAT.g.add(box(0.2, 0.17, 0.15, MAT.black, KX(1.12), KY(0.665), -0.3), box(0.2, 0.03, 0.15, MAT.s_elec, KX(1.12), KY(0.765), -0.3), rod(KV(1.17, 0.78, -0.26), KV(1.17, 0.81, -0.26), 0.012, MAT.red, 10), rod(KV(1.07, 0.78, -0.26), KV(1.07, 0.81, -0.26), 0.012, MAT.dark, 10));
  P_ALT.g.add(rod(KV(-0.88, 0.655, 0.17), KV(-0.76, 0.655, 0.17), 0.055, MAT.s_elec, 22), rod(KV(-0.9, 0.655, 0.17), KV(-0.88, 0.655, 0.17), 0.04, MAT.dark, 20));
  P_STA.g.add(rod(KV(-0.88, 0.66, -0.17), KV(-0.72, 0.66, -0.17), 0.042, MAT.s_elec, 20), rod(KV(-0.92, 0.66, -0.17), KV(-0.88, 0.66, -0.17), 0.026, MAT.steel, 14));
  pipe(P_WIRE, [KV(1.17, 0.81, -0.26), KV(1.3, 0.535, -0.2), KV(1.93, 0.535, -0.08), KV(1.96, 0.95, -0.06)], 0.007, m, F());                                                    // Batterie zur Konsole
  pipe(P_WIRE, [KV(1.17, 0.81, -0.26), KV(0.95, 0.535, -0.24), KV(0.14, 0.535, -0.24), KV(-0.2, 0.52, -0.24), KV(-0.72, 0.62, -0.2)], 0.009, m, F({ v: 1.1, gap: 0.09, on: () => E.starter }));      // dickes Kabel zum Anlasser
  pipe(P_WIRE, [KV(-0.76, 0.655, 0.17), KV(-0.4, 0.5, 0.22), KV(0.14, 0.535, 0.2), KV(1.93, 0.535, 0.1), KV(1.96, 0.95, 0.06)], 0.007, m, F({ on: () => E.master && E.alt && E.eng > 50 }));
  pipe(P_WIRE, [KV(0.14, 0.535, 0.2), KV(0.1, 1.2, 0.22), KV(-0.45, 1.235, 0.16), KV(-0.75, 1.46, 0.03), boomAt(0.12).add(V(0, 0.13, 0)), boomAt(0.74).add(V(0, 0.075, 0)), boomAt(0.99).add(V(0, 0.04, 0))], 0.005, m, F({ on: () => E.master && E.lights }));
  pipe(P_WIRE, [KV(1.96, 0.95, 0), KV(2.08, 0.85, 0), KV(2.33, 0.8, 0)], 0.006, m, F({ on: () => E.master && E.land }));
  const lamp = (p, k, c, pos, size) => { const mt = M(c, { roughness: 0.2, emissive: lin(c), emissiveIntensity: 0.05 }), b = mesh(new T.SphereGeometry(0.02, 14, 10), mt, pos.x, pos.y, pos.z); b.userData.keep = true; p.g.add(b); const s = glow(c, size); s.position.copy(pos); s.visible = false; p.g.add(s); (LAMP[k] || (LAMP[k] = [])).push({ m: mt, s: s, size: size }); };
  const nz = fusHalf(1.42, 0.62); lamp(P_NAV, 'nav', 0xff3020, KV(1.42, 0.62, -nz - 0.008), 0.34); lamp(P_NAV, 'nav', 0x25e070, KV(1.42, 0.62, nz + 0.008), 0.34); lamp(P_NAV, 'nav', 0xffffff, KV(-6.43, 1.95, 0.035), 0.3);
  const sp = boomAt(boomT(KX(-4.53))); P_STR.g.add(rod(V(sp.x, sp.y + 0.08, 0), V(sp.x, sp.y + 0.12, 0), 0.034, MAT.dark, 18)); lamp(P_STR, 'strobe', 0xff2a1a, V(sp.x, sp.y + 0.14, 0), 0.8);
  [0.078, -0.078].forEach(z => { const x = noseX(0.8, z), p = KV(x, 0.8, z); P_LL.g.add(rod(p.clone().add(V(-0.03, 0, 0)), p.clone().add(V(0.012, 0, 0)), 0.062, MAT.chrome, 26)); lamp(P_LL, 'land', 0xfff2d0, p.clone().add(V(0.012, 0, 0)), 0.75); });
  /* Antennen: zwei Stäbe auf dem Ausleger, einer auf dem Kabinendach hinten, eine Platte unten */
  const an = (a, b, r) => P_ANT.g.add(rod(KV(a[0], a[1], 0), KV(b[0], b[1], 0), r, MAT.white, 8, r * 0.35), rod(KV(a[0], a[1] - 0.02, 0), KV(a[0], a[1] + 0.015, 0), r * 2.6, MAT.dark, 12)); an([-2.65, 1.79], [-3.0, 2.25], 0.009); an([-1.45, 1.74], [-1.8, 2.2], 0.009); P_ANT.g.add(box(0.12, 0.05, 0.012, MAT.white, KX(0.2), KY(0.4), 0));
})();
function setLights(t) {
  const m = E.master, set = (k, on, f) => LAMP[k].forEach(l => { l.s.visible = on; l.m.emissiveIntensity = on ? 2.4 * f : 0.05; l.s.material.opacity = f; l.s.scale.setScalar(l.size * (0.6 + 0.4 * f)); });
  const s = mod(t, 1.1) < 0.12; set('nav', m && E.lights, 0.9); set('strobe', m && E.lights && s, 1); set('land', m && E.land && E.clutch, 1); return m && (E.lights || E.land);
}
