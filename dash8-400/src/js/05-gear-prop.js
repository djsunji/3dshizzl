/* ====================== FAHRWERK ======================
   Lage nach Seitenfoto: Hauptfahrwerksachse 4,4 m hinter der Propellerebene, Radstand 13,94 m, langes Bein aus der Gondel
   mit schräger Knickstrebe nach vorn oben; kurzes Bugfahrwerk unter dem Cockpit. */
const MG = { x: 15.57, y: YP - 0.53, ax: TILT_X, ay: GY + 0.41, r: 0.41, wz: 0.21, up: 97 * D2R };       // Hauptfahrwerk: Drehpunkt, Achse, Reifenradius
const NG = { x: 1.97, y: -0.93, ax: MG.ax - 13.94, ay: gyAt(MG.ax - 13.94) + 0.26, r: 0.26, wz: 0.175, up: -100 * D2R };          // Bugfahrwerk
function wheel(r, w, x, y, z) {
  /* Reifenquerschnitt als Drehkörper: flache Lauffläche, runde Schultern, eingezogene Flanken */
  const ri = r * 0.56, h = w / 2, pts = [[ri, -h * 0.72], [r * 0.80, -h], [r * 0.93, -h * 0.94], [r * 0.985, -h * 0.70], [r, -h * 0.35], [r, h * 0.35], [r * 0.985, h * 0.70], [r * 0.93, h * 0.94], [r * 0.80, h], [ri, h * 0.72]];
  const tyre = lathe(pts, 40, 'z'); tyre.translate(x, y, z);
  const rim = lathe([[0.02, -h * 0.30], [r * 0.20, -h * 0.34], [r * 0.30, -h * 0.55], [ri + 0.005, -h * 0.70], [ri + 0.005, h * 0.70], [r * 0.30, h * 0.55], [r * 0.20, h * 0.34], [0.02, h * 0.30]], 28, 'z'); rim.translate(x, y, z);
  return [tyre, rim];
}
c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', short: 'Main landing gear', cat: 'Landing gear', ata: '32', color: 0x8f98a2, cast: true, recv: true, anchor: [MG.ax, -1.0, ZN + 0.7],
  text: 'Two main gear legs with two wheels each. They hang in the engine nacelles and retract aft, powered by hydraulic system no. 2. Each leg has an oleo-pneumatic strut, multi-disc brakes with anti-skid (system no. 1) and a drag brace that locks it when extended. If the hydraulics fail, pulling the alternate release handle unlocks the legs; they fall by gravity and air loads, and a hand pump (system no. 4) pushes them into the lock.',
  facts: [['Retraction', 'aft into the nacelle'], ['Track', '8.80 m'], ['Wheelbase', '13.94 m'], ['Brakes', 'Multi-disc brakes, anti-skid'], ['Alternate extension', 'Gravity + hand pump (system 4)']],
  parts: ['Shock strut', 'Drag strut', 'Torque link', 'Wheels and tyres', 'Brakes', 'Axis']
});
(function () {
  const mS = c.m(0xc3c9cf, { metal: 0.75, rough: 0.32 }), mC = c.m(0xeef1f3, { metal: 0.95, rough: 0.10 }), mT = c.m(0x17181a, { metal: 0, rough: 0.88 }), mR = c.m(0xb4bac0, { metal: 0.75, rough: 0.32 }), mD = c.m(0x3c4045, { metal: 0.6, rough: 0.5 });
  SIDES.forEach(side => {
    const z0 = ZN * side, pv = pivot(c.g, V(MG.x, MG.y, z0), V(MG.x, MG.y, z0 + 1));
    const top = V(MG.x, MG.y, z0), ax = V(MG.ax, MG.ay, z0), dir = ax.clone().sub(top).normalize(), at = f => top.clone().lerp(ax, f);
    c.add(rod(top, at(0.60), 0.085, 16), mS, pv.inner, 'Shock strut (cylinder)');
    c.add(rod(at(0.585), at(0.63), 0.095, 16), mS, pv.inner, 'Shock strut (cylinder)');
    c.add(rod(at(0.60), at(0.97), 0.056, 14), mC, pv.inner, 'Shock strut (piston)');
    c.add(rod(at(0.93), at(1.04), 0.085, 14), mS, pv.inner, 'Axle beam');
    c.add(cyl(0.055, 0.055, MG.wz * 2 + 0.16, 'z', ax.x, ax.y, z0, 12), mS, pv.inner, 'Axis');
    c.add(rbox(0.36, 0.22, 0.34, 0.05, MG.x, MG.y + 0.02, z0), mS, pv.inner, 'Pivot');
    /* Joch: das Bein hängt breit an zwei Lagern, zwei schräge Arme laufen zum Federbein */
    c.add(cyl(0.05, 0.05, 0.62, 'z', MG.x, MG.y + 0.02, z0, 12), mS, pv.inner, 'Yoke');
    [-1, 1].forEach(k => c.add(rod(V(MG.x, MG.y + 0.02, z0 + k * 0.29), at(0.30).add(V(0, 0, k * 0.07)), 0.034, 8), mS, pv.inner, 'Yoke'));
    /* Federbeinschere hinter dem Kolben */
    const s1 = at(0.61).add(V(0.10, 0, 0)), s2 = at(0.80).add(V(0.30, 0, 0)), s3 = at(0.97).add(V(0.09, 0, 0));
    [-0.05, 0.05].forEach(dz => { c.add(rod(s1.clone().setZ(z0 + dz), s2.clone().setZ(z0 + dz), 0.02, 6), mS, pv.inner, 'Torque link'); c.add(rod(s2.clone().setZ(z0 + dz), s3.clone().setZ(z0 + dz), 0.02, 6), mS, pv.inner, 'Torque link'); });
    [-1, 1].forEach(k => {
      const w = wheel(MG.r, 0.24, ax.x, ax.y, z0 + k * MG.wz);
      c.add(w[0], mT, pv.inner, 'Tyres'); c.add(w[1], mR, pv.inner, 'Rim with brake');
      c.add(cyl(0.20, 0.20, 0.07, 'z', ax.x, ax.y, z0 + k * (MG.wz - 0.15), 20), mD, pv.inner, 'Multi-disc brake');
      /* Nabenkappe und Felgenschrauben auf der Aussenseite des Rads */
      c.add(cyl(0.062, 0.05, 0.05, 'z', ax.x, ax.y, z0 + k * (MG.wz + 0.095), 14), mS, pv.inner, 'Hub cap');
      c.add(merge(range(0, TAU, 10).slice(1).map(a => cyl(0.012, 0.012, 0.02, 'z', ax.x + 0.135 * Math.cos(a), ax.y + 0.135 * Math.sin(a), z0 + k * (MG.wz + 0.078), 6))), mS, pv.inner, 'Rim with brake');
    });
    /* Knickstrebe: oben fest an der Gondel, unten am Bein; sie folgt dem Bein beim Einfahren (ANIM.links) */
    const b0 = V(MG.x - 1.05, MG.y - 0.34, z0), b1 = at(0.86), lg = new T.Group(); lg.position.copy(b0); c.g.add(lg);
    [-0.07, 0.07].forEach(dz => c.add(rod(V(0, 0, dz * 2.2), V(0, 1, dz), 0.03, 8), mS, lg, 'Drag strut'));
    c.add(rod(b0.clone().setZ(z0 - 0.17), b0.clone().setZ(z0 + 0.17), 0.028, 8), mS, null, 'Drag strut');
    ANIM.links.push({ g: lg, a: b0, o: top, rel: b1.clone().sub(top), ang: () => A.gear * MG.up });
    /* Bremsleitung am Bein */
    c.add(tube([at(0.10).add(V(-0.09, 0, 0.05 * side)), at(0.55).add(V(-0.09, 0, 0.05 * side)), at(0.85).add(V(-0.07, 0, 0.09 * side)), at(0.98).add(V(-0.03, 0, 0.14 * side))], 0.009, { rs: 5 }), mD, pv.inner, 'Brake line');
    ANIM.gearM.push({ p: pv, side });
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32', color: 0xa7b0b9, cast: true, recv: true, clip: false, anchor: [NG.ax, -1.75, 0.45],
  text: 'The nose gear with twin wheels retracts forward into the nose. It is steered hydraulically (system no. 2): with the tiller up to 70° to each side for taxiing on the apron, with the pedals up to 8° during take-off and landing. On hydraulic failure it falls out by gravity after unlocking, and the airflow pushes it into the lock.',
  facts: [['Retraction', 'forwards'], ['Steering', 'Tiller ±70°, pedals ±8°, free castoring ±120°'], ['Wheels', '2'], ['Drive', 'Hydraulics no. 2']],
  parts: ['Shock strut', 'Steering actuator', 'Twin wheels', 'Gear doors']
});
(function () {
  const mS = c.m(0xc3c9cf, { metal: 0.75, rough: 0.32 }), mC = c.m(0xeef1f3, { metal: 0.95, rough: 0.10 }), mT = c.m(0x17181a, { metal: 0, rough: 0.88 }), mR = c.m(0xb4bac0, { metal: 0.75, rough: 0.32 });
  const pv = pivot(c.g, V(NG.x, NG.y, 0), V(NG.x, NG.y, 1));
  const top = V(NG.x, NG.y, 0), ax = V(NG.ax, NG.ay, 0), at = f => top.clone().lerp(ax, f);
  c.add(rod(top, at(0.52), 0.065, 14), mS, pv.inner, 'Shock strut');
  c.add(rbox(0.22, 0.14, 0.24, 0.03, NG.x, NG.y + 0.02, 0), mS, pv.inner, 'Steering actuator');
  { const b0 = V(NG.x + 0.55, NG.y + 0.05, 0), lg = new T.Group(); lg.position.copy(b0); c.g.add(lg);
    c.add(rod(V(0, 0, 0), V(0, 1, 0), 0.025, 8), mS, lg, 'Drag strut');
    ANIM.links.push({ g: lg, a: b0, o: top, rel: at(0.25).sub(top), ang: () => A.gear * NG.up }); }
  /* Lenkteil: dreht um die Beinachse */
  const sp = pivot(pv.inner, at(0.5), ax);
  c.add(rod(at(0.50), at(0.94), 0.045, 12), mC, sp.inner, 'Piston');
  c.add(rod(at(0.88), at(1.05), 0.06, 12), mS, sp.inner, 'Axle beam');
  c.add(cyl(0.04, 0.04, NG.wz * 2 + 0.10, 'z', ax.x, ax.y, 0, 10), mS, sp.inner, 'Axis');
  [-0.04, 0.04].forEach(dz => { const s1 = at(0.52).add(V(0.07, 0, dz)), s2 = at(0.72).add(V(0.20, 0, dz)), s3 = at(0.92).add(V(0.06, 0, dz)); c.add(rod(s1, s2, 0.014, 6), mS, sp.inner, 'Torque link'); c.add(rod(s2, s3, 0.014, 6), mS, sp.inner, 'Torque link'); });
  [-1, 1].forEach(k => { const w = wheel(NG.r, 0.15, ax.x, ax.y, k * NG.wz); c.add(w[0], mT, sp.inner, 'Nose wheel'); c.add(w[1], mR, sp.inner, 'Rim'); });
  c.add(box(0.04, 0.035, 0.14, at(0.35).x - 0.09, at(0.35).y, 0), c.m(0xd4dadf, { glow: 0xffffff, gi: 0 }), pv.inner, 'Taxi lights');
  ANIM.gearN = pv; ANIM.steer = sp;
  /* Bugfahrwerkstüren: das vordere Paar schliesst nach dem Ausfahren wieder (seq), das kurze hintere Paar am Bein bleibt offen.
     Der Schacht ist in der Rumpfhaut ausgeschnitten (Alpha-Maske NGBAY), innen dunkel ausgekleidet. */
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mDi = c.m(0x7b838b, { metal: 0.3, rough: 0.6, side: T.BackSide }), mBay = c.m(0x2a2e33, { metal: 0.2, rough: 0.8 });
  NGBAY.segs.forEach(seg => [1, -1].forEach(ds => {
    const t0 = -PI / 2 + ds * NGBAY.a, h0 = fpt(seg[0], t0), h1 = fpt(seg[1], t0);
    const p = pivot(c.g, V(h0[0], h0[1], h0[2]), V(h1[0], h1[1], h1[2]));
    const g = gridGeo(stepsBy(seg[0] + 0.004, seg[1] - 0.004, 0.1), range(-PI / 2, t0, 5), (x, t) => fpt(x, t, 0.003), { flip: ds > 0, uv: skinUV });
    c.add(g, mO, p.inner, 'Nose gear door'); c.add(g, mDi, p.inner, 'Nose gear door inside', { cast: false });
    ANIM.nDoors.push({ p, ds, seq: seg[2] });
  }));
  { const xs = stepsBy(NGBAY.x0, NGBAY.x1, 0.14), yr = -0.66, zb = x => fpt(x, -PI / 2 + NGBAY.a)[2] + 0.012, yb = x => fpt(x, -PI / 2 + NGBAY.a)[1] - 0.01;
    c.add(gridGeo(xs, [-1, 1], (x, v) => [x, yr, v * zb(x)]), mBay, null, 'Gear bay', { cast: false });
    [1, -1].forEach(k => c.add(gridGeo(xs, [0, 1], (x, v) => [x, lerp(yb(x), yr, v), k * zb(x)]), mBay, null, 'Gear bay', { cast: false }));
    [NGBAY.x0, NGBAY.x1].forEach(x => c.add(gridGeo(range(-1, 1, 6), [0, 1], (u, v) => { const q = fpt(x, -PI / 2 + u * NGBAY.a, -0.006); return [x, lerp(q[1], yr, v), q[2]]; }), mBay, null, 'Gear bay', { cast: false })); }
})();

/* ====================== PROPELLER DOWTY R408 ======================
   Sechs breite, schwarze Verbundblätter mit gepfeilter Spitze und gelbem Warnstreifen, grosser dunkler Spinner. */
const PR_R = 2.055, NBL = 6;
const bChord = pchip([[0.36, 0.15], [0.50, 0.19], [0.75, 0.30], [1.05, 0.385], [1.40, 0.405], [1.70, 0.365], [1.90, 0.285], [2.00, 0.20], [2.055, 0.10]]);
const bSweep = r => r > 1.10 ? 0.34 * Math.pow((r - 1.10) / 0.955, 2) : 0;
const bTwist = r => clamp(24 * (1.45 / r - 1), -8, 26) * D2R;
const bThick = r => r < 0.50 ? lerp(0.95, 0.30, sstep(0.36, 0.50, r)) : lerp(0.30, 0.04, sstep(0.50, 2.055, Math.pow(r, 0.8)));
/* Blatt in lokalen Koordinaten: y = radial, -z = Vorderkante (Drehrichtung), -x = Saugseite (nach vorn) */
function bladeGeo() {
  const rs = uniq([].concat(stepsBy(0.36, 0.5, 0.035), stepsBy(0.5, 1.84, 0.09), [1.87, 1.985], range(1.9, PR_R, 6))), us = range(0, 1, 28);
  return gridGeo(rs, us, (r, u) => {
    const w = Math.abs(2 * u - 1), f = 1 - Math.cos(w * PI / 2), ch = bChord(r), tr = bThick(r), up = u > 0.5;
    const tipK = r > PR_R - 0.06 ? Math.sqrt(Math.max(0.02, (PR_R - r) / 0.06)) : 1;
    let zz = bSweep(r) + (-0.42 + f) * ch, xx = -(camb(f, 0.03 * (1 - tr)) + (up ? 1 : -1) * tr * nacaT(f) * tipK) * ch;
    const a = bTwist(r), ca = Math.cos(a), sa = Math.sin(a);
    return [xx * ca + zz * sa, r, -xx * sa + zz * ca];
  }, { flip: true });
}
c = comp({
  id: 'propeller', name: 'Propeller', short: 'Propeller', cat: 'Engines', ata: '61', color: 0x2a2d31, cast: true, recv: true, anchor: [XP - 0.3, YP + 1.9, ZN],
  text: 'Each Dowty R408 propeller has six composite blades with swept tips and a diameter of 4.11 m. The blade angle is adjusted hydraulically with engine oil and controlled by the propeller electronic control (PEC) so that the speed stays constant (constant speed): 1020 rpm for take-off, 850 rpm in cruise. If an engine fails, feathering turns the blades almost into the wind so that the propeller stops and produces little drag. On the ground the beta and reverse range gives braking thrust. Seen from behind, both propellers turn clockwise.',
  facts: [['Blades', '6, composite, swept tips'], ['Diameter', '4.11 m'], ['Speed', '1020 rpm take-off, 850 rpm cruise'], ['Control', 'PEC + propeller valve module, oil pressure'], ['Feather', 'Autofeather, alternate feather'], ['Anti-ice', 'electric heater mats at the blade roots']],
  parts: ['Spinner', 'Hub', '6 blades', 'Leading edge guard (nickel)', 'Pitch change', 'Heater mats']
});
(function () {
  const bg = bladeGeo(), mB = c.m(0x1b1d20, { metal: 0.05, rough: 0.50, cc: 0.25, ccr: 0.3 }), mTip = c.m(0xe6c417, { metal: 0.05, rough: 0.55 }), mS = c.m(0x1a1c1f, { metal: 0.1, rough: 0.30, cc: 0.6, ccr: 0.12, env: 0.9 }), mH = c.m(0x3d4146, { metal: 0.7, rough: 0.4 });
  /* gelber Warnstreifen kurz vor der Spitze */
  /* Kantenschutz: Nickelblech an der Vorderkante der äusseren Blatthälfte (Reihen um die Vorderkante, 29 Punkte je Schnitt) */
  const pick = fn => { const g = bg.clone(), p = g.attributes.position, idx = [], a = g.index.array; for (let i = 0; i < a.length; i += 3) if (fn(p, a[i], a[i + 1], a[i + 2])) idx.push(a[i], a[i + 1], a[i + 2]); g.setIndex(idx); return g; };
  const isLE = (p, i) => { const j = i % 29; return j >= 12 && j <= 16 && p.getY(i) > 1.02; }, le3 = (p, a, b, cc) => isLE(p, a) && isLE(p, b) && isLE(p, cc);
  const inR = (p, i, r0, r1) => { const y = p.getY(i); return y > r0 - 1e-4 && y < r1 + 1e-4; }, r3 = (p, a, b, cc, r0, r1) => inR(p, a, r0, r1) && inR(p, b, r0, r1) && inR(p, cc, r0, r1);
  const leG = pick(le3), tipG = pick((p, a, b, cc) => !le3(p, a, b, cc) && r3(p, a, b, cc, 1.87, 1.985)), bodyG = pick((p, a, b, cc) => !le3(p, a, b, cc) && !r3(p, a, b, cc, 1.87, 1.985));
  const mLE = c.m(0x8c9197, { metal: 0.9, rough: 0.34 });
  /* Spinner: von der Spitze (x = -0.77) bis zur Rückplatte (x = +0.21) */
  const spin = lathe([[0.001, 0], [0.07, 0.022], [0.15, 0.075], [0.23, 0.17], [0.30, 0.30], [0.36, 0.46], [0.405, 0.64], [0.43, 0.82], [0.435, 0.98]], 44, 'x');
  SIDES.forEach(side => {
    const z0 = ZN * side, g = new T.Group(); g.position.set(XP, YP, z0); c.g.add(g);
    const hub = new T.Group(); g.add(hub);
    const sg = spin.clone(); sg.translate(-0.77, 0, 0); c.add(sg, mS, hub, 'Spinner');
    c.add(cyl(0.28, 0.28, 0.30, 'x', 0.02, 0, 0, 24), mH, hub, 'Hub');
    const blades = [];
    for (let k = 0; k < NBL; k++) {
      const a = new T.Group(); a.rotation.x = k * TAU / NBL; hub.add(a);
      const pb = new T.Group(); a.add(pb);
      c.add(bodyG, mB, pb, 'Propeller blade'); c.add(tipG, mTip, pb, 'Blade tip'); c.add(leG, mLE, pb, 'Leading edge guard (nickel)');
      c.add(cyl(0.070, 0.082, 0.16, 'y', 0, 0.40, 0, 14), mB, pb, 'Blade root with heater mat');
      blades.push(pb);
    }
    /* Propellerkreis: halbdurchsichtige Scheibe, wenn er schnell dreht */
    const dm = new T.MeshBasicMaterial({ color: 0x23262a, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
    const disc = new T.Mesh(new T.RingGeometry(0.45, PR_R, 64, 1).rotateY(PI / 2), dm); disc.userData.noHi = true; disc.visible = false; g.add(disc);
    const tipRing = new T.Mesh(new T.RingGeometry(1.87, 1.985, 64, 1).rotateY(PI / 2), new T.MeshBasicMaterial({ color: 0xe6c417, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); tipRing.visible = false; g.add(tipRing);
    ANIM.props.push({ g, hub, blades, disc, tipRing, side, ang: side * 0.3 });
  });
})();

/* ====================== TRIEBWERK PW150A (Kerntriebwerk in der Gondel) ====================== */
c = comp({
  id: 'triebwerk', name: 'PW150A engine', short: 'PW150A', cat: 'Engines', ata: '72', color: 0xd08a3c, cast: false, recv: true, inner: true, anchor: [XP + 2.9, YP - 0.3, ZN + 0.6],
  text: 'The Pratt & Whitney Canada PW150A is a turboshaft engine with a free power turbine. The gas generator has two shafts: a three-stage axial compressor (low pressure) and a centrifugal compressor (high pressure), plus an annular combustor and one high-pressure and one low-pressure turbine. Behind them, a two-stage power turbine drives the reduction gearbox at the front via a long shaft. Because the power turbine and the gas generator are mechanically separate, the propeller speed can be controlled independently. The exhaust flows through a long jet pipe above the gear well to the end of the nacelle. A FADEC controls power, the PEC the propeller speed.',
  facts: [['Design', 'Turboshaft, free power turbine, 3 shafts'], ['Power', '5071 shp (3781 kW) max. Start, 4580 shp normal'], ['Compressor', '3 Axial + 1 Radial'], ['Turbines', '1 HP, 1 LP, 2 power turbine'], ['Gearbox', 'Reduction approx. 17:1, output higher than the core axis'], ['Control', 'FADEC (power), PEC (propeller)']],
  parts: ['Air inlet (S-duct)', 'Low-pressure compressor', 'High-pressure centrifugal compressor', 'Combustor', 'HP and LP turbine', 'Power turbine', 'Jet pipe', 'Reduction gearbox', 'Accessory gearbox']
});
const YC = YP - 0.32, XC = XP + 1.75;                // Kernachse liegt unter der Propellerachse; XC = Verdichtereintritt
(function () {
  const M = (col, o) => c.m(col, Object.assign({ metal: 0.6, rough: 0.38 }, o || {}));
  const mGB = M(0x8a9097), mIn = M(0x6c7c8c), mLP = M(0x8fb2cf), mHP = M(0x6f98c0), mCb = M(0xd08a3c), mTu = M(0xb05a3a), mPT = M(0x9a4a34), mEx = M(0x50555b), mSh = M(0xd8dde2, { metal: 0.9, rough: 0.2 }), mAcc = M(0x7d8a6a);
  SIDES.forEach(side => {
    const z0 = ZN * side, add = (g, m, sub) => c.add(g, m, null, sub);
    add(rbox(0.78, 0.88, 0.76, 0.16, XP + 0.68, YP - 0.05, z0), mGB, 'Reduction gearbox');
    add(cyl(0.10, 0.10, 0.5, 'x', XP + 0.25, YP, z0, 16), mSh, 'Propeller shaft');
    add(tube([[XP + 0.10, YP - 0.70, z0], [XP + 0.70, YP - 0.73, z0], [XP + 1.30, YP - 0.58, z0], [XC, YC, z0]], 0.15, { rs: 16, dens: 10 }), mIn, 'Air inlet (S-duct)');
    /* Kerntriebwerk als Drehkörper: [Radius, Abstand hinter dem Verdichtereintritt] */
    const prof = [[0.27, 0], [0.31, 0.12], [0.31, 0.55], [0.40, 0.70], [0.43, 0.92], [0.42, 1.05], [0.40, 1.45], [0.35, 1.55], [0.36, 1.95], [0.38, 2.05], [0.36, 2.35]];
    const seg = (a, b, m, sub) => { const pts = prof.filter(p => p[1] >= a - 1e-6 && p[1] <= b + 1e-6).map(p => [p[0], p[1]]); const g = lathe(pts, 32, 'x'); g.translate(XC, YC, z0); add(g, m, sub); };
    seg(0, 0.55, mLP, 'Low-pressure compressor (3 axial stages)'); seg(0.55, 1.05, mHP, 'High-pressure centrifugal compressor'); seg(1.05, 1.45, mCb, 'Annular combustor');
    seg(1.45, 1.95, mTu, 'HP and LP turbine'); seg(1.95, 2.35, mPT, 'Power turbine (2 stages)');
    /* Strahlrohr: über dem Fahrwerksschacht nach hinten zur Düse am Gondelende */
    add(tube([[XC + 2.35, YC, z0], [XP + 4.9, YP + 0.30, z0], [XP + 5.7, YP + 0.42, z0], [XP + 6.5, YP + 0.40, z0], [XP + 7.15, YP + 0.14, z0], [XP + NACL - 0.5, YP - 0.08, z0]], 0.19, { rs: 18, dens: 10 }), mEx, 'Jet pipe');
    /* Arbeitswelle von der Arbeitsturbine nach vorn zum Getriebe */
    add(tube([[XC + 2.1, YC, z0], [XC - 0.05, YC, z0], [XP + 1.05, YP - 0.17, z0]], 0.035, { rs: 8 }), mSh, 'Power shaft');
    add(rbox(0.6, 0.26, 0.42, 0.06, XC + 0.8, YC - 0.37, z0), mAcc, 'Accessory gearbox');
    /* Triebwerksaufhängung zum Flügelholm */
    [[XC + 0.7, 0.42], [XC + 1.7, 0.47]].forEach(q => SIDES.forEach(k => add(rod(V(q[0], YC + 0.3, z0 + k * 0.2), V(q[0] + 0.3, YC + q[1] + 0.25, z0 + k * 0.40), 0.025, 8), mGB, 'Engine mount')));
  });
})();
