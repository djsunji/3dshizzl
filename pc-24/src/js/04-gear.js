/* ====================== FAHRWERK ====================== */
/* Reifen als Drehkörper (Achse z, Mitte im Ursprung): R Aussenradius, Wd Breite, rr Felgenradius */
function tyreGeo(R, Wd, rr) {
  /* Querschnitt: Wulst an der Felge, gewölbte Flanke, Schulter und eine leicht ballige Lauffläche mit vier Längsrillen */
  const h = Wd / 2, d = R - rr, P = [], flank = [[0, 0.78], [0.10, 0.93], [0.30, 1.0], [0.55, 0.985], [0.78, 0.90], [0.92, 0.74]];
  const crown = z => R * (1 - 0.014 * Math.pow(z / (0.58 * h), 2)), gw = 0.032 * h, gd = 0.013 * R;
  flank.forEach(q => P.push([rr + q[0] * d, -q[1] * h]));
  P.push([crown(-0.58 * h), -0.58 * h]);
  [-0.36, -0.12, 0.12, 0.36].forEach(k => { const z = k * h; P.push([crown(z - gw), z - gw], [crown(z) - gd, z - gw * 0.55], [crown(z) - gd, z + gw * 0.55], [crown(z + gw), z + gw]); });
  P.push([crown(0.58 * h), 0.58 * h]);
  flank.slice().reverse().forEach(q => P.push([rr + q[0] * d, q[1] * h]));
  return lathe(P, 56, 'z');
}
function wheelGeo(R, Wd, rr) {   // Felge mit Felgenhorn, Tiefbett, Radscheibe und Nabenkappe, Aussenseite +z
  const h = Wd / 2;
  return lathe([[0.001, h * 0.80], [rr * 0.16, h * 0.79], [rr * 0.27, h * 0.70], [rr * 0.30, h * 0.52], [rr * 0.44, h * 0.46], [rr * 0.80, h * 0.46], [rr * 0.86, h * 0.56], [rr * 0.93, h * 0.60], [rr * 0.97, h * 0.84], [rr * 1.05, h * 0.90], [rr * 1.06, h * 0.80], [rr, h * 0.74],
    [rr, -h * 0.74], [rr * 1.06, -h * 0.80], [rr * 1.05, -h * 0.90], [rr * 0.95, -h * 0.84], [rr * 0.90, -h * 0.5], [rr * 0.5, -h * 0.4], [0.001, -h * 0.4]], 40, 'z');
}
/* Zubehör der Felge: Zuganker am Rand, Erleichterungsbohrungen (dunkel) in der Radscheibe, Ventil. o = Aussenseite (+1/-1) */
function wheelBits(rr, Wd, x, y, z, o, nB, nH) {
  const h = Wd / 2, bolts = [], holes = [];
  for (let i = 0; i < nB; i++) { const a = i / nB * TAU; bolts.push(cyl(rr * 0.035, rr * 0.035, 0.012, 'z', x + rr * 0.895 * Math.cos(a), y + rr * 0.895 * Math.sin(a), z + o * (h * 0.585 + 0.004), 6)); }
  for (let i = 0; i < nH; i++) { const a = (i + 0.5) / nH * TAU; holes.push(cyl(rr * 0.115, rr * 0.115, 0.004, 'z', x + rr * 0.62 * Math.cos(a), y + rr * 0.62 * Math.sin(a), z + o * (h * 0.46 + 0.0025), 14)); }
  bolts.push(rod([x + rr * 0.97, y, z + o * h * 0.80], [x + rr * 0.93, y, z + o * (h * 0.80 + 0.035)], 0.005, 5));
  return { bolts, holes };
}
/* Stab-Gitter, das zur Laufzeit zwischen zwei Punkten ausgerichtet wird */
const _yA = V(0, 1, 0), _dA = V();
function stick(mat, r, seg, parent, sub) { const g = new T.CylinderGeometry(r, r, 1, seg || 10); g.translate(0, 0.5, 0); const m = new T.Mesh(g, mat); if (sub) m.userData.sub = sub; parent.add(m); m.castShadow = true; return m; }
function aim(m, A, B) { _dA.copy(B).sub(A); const L = _dA.length(); m.position.copy(A); m.quaternion.setFromUnitVectors(_yA, _dA.multiplyScalar(1 / (L || 1))); m.scale.set(1, L || 1e-4, 1); }
/* Knickstrebe: Kniepunkt aus zwei Stablängen a, b zwischen A und B; fd = Richtung, in die das Knie ausweicht */
function knee(A, B, a, b, fd) {
  const d = B.clone().sub(A), L = Math.min(d.length(), a + b - 1e-6), u = d.clone().normalize();
  const k = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - k * k));
  const n = fd.clone().addScaledVector(u, -fd.dot(u)).normalize();
  return A.clone().addScaledVector(u, k).addScaledVector(n, h);
}
const GEAR = { MP: V(8.22, -1.105, 1.62), MA: V(8.68, GY + 0.300, 1.65), MR: 90 * D2R, NP: V(1.90, -0.62, 0), NA: V(1.62, gyAt(1.62) + 0.222, 0), NR: -86 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [9.1, -1.5, 2.0],
  text: 'Each main leg is a trailing link: the wheels hang on a lever behind the leg, and a separate shock strut takes the load. The lever moves up and back over a bump, which makes even grass, gravel and snow bearable. Two wide low-pressure tyres per leg (73 psi) spread the load so that they do not sink in. The gear is not hydraulic: electric actuators with ball screws raise and lower it. In an emergency a lever releases the locks and the actuator brakes, and the legs fall by gravity.',
  facts: [['Design', 'trailing link, twin wheels'], ['Track', '3.30 m'], ['Tyres', '24 × 7.7, 73 psi'], ['Actuation', 'electromechanical, no hydraulics'], ['Brakes', 'hydraulic, steel discs, anti-skid'], ['V_LE | V_LO', '250 kt | 250 kt extend, 200 kt retract']],
  parts: ['Main strut', 'Trailing link', 'Shock strut', 'Electric actuator', 'Wheels and brakes', 'Leg door', 'Gear bay']
});
(function () {
  const mS = c.m(0xe4e7ea, { metal: 0.25, rough: 0.42 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x2d2f32, { metal: 0, rough: 0.9, env: 0.45 }), mW = c.m(0xc9ced3, { metal: 0.55, rough: 0.42 }), mB = c.m(0x2c2e31, { metal: 0.55, rough: 0.6 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, K = V(8.33, GY + 0.40, 1.68);        // K = Drehpunkt der Schwinge am unteren Ende des Beins
  const S = [], C = [], H = [], d = K.clone().sub(P), L = d.length(); d.normalize(); const at = k => P.clone().addScaledVector(d, k);
  /* Bein: Lagerachse, schlanker Hauptträger, Gabel für die Schwinge */
  S.push(cyl(0.045, 0.045, 0.46, 'x', P.x, P.y, P.z, 16)); [-0.21, 0.21].forEach(dx => S.push(cyl(0.062, 0.062, 0.05, 'x', P.x + dx, P.y, P.z, 16)));
  S.push(rod(at(-0.05), at(0.16), 0.070, 20), rod(at(0.12), at(L), 0.056, 20, 0.048), rod(at(0.20), at(0.23), 0.063, 20), rod(at(0.24), V(P.x + 0.18, P.y + 0.01, P.z), 0.024, 10));
  S.push(rod(V(K.x, K.y, K.z - 0.085), V(K.x, K.y, K.z + 0.085), 0.045, 16));
  /* Schwinge: zwei Arme vom Drehpunkt nach hinten zum Achsträger */
  [-0.05, 0.05].forEach(dz => S.push(rod(V(K.x, K.y, K.z + dz), V(A.x, A.y, A.z + dz * 0.8), 0.034, 12, 0.030)));
  S.push(rod(V(A.x, A.y, A.z - 0.07), V(A.x, A.y, A.z + 0.07), 0.052, 18), rod(V(A.x, A.y, A.z - 0.25), V(A.x, A.y, A.z + 0.25), 0.028, 14));
  /* Federbein zwischen Beinkopf (hinten) und Schwinge */
  const F0 = V(P.x + 0.14, P.y - 0.10, P.z - 0.004), F1 = V(lerp(K.x, A.x, 0.74), lerp(K.y, A.y, 0.74) + 0.05, lerp(K.z, A.z, 0.74)), fd = F1.clone().sub(F0);
  S.push(rod(F0, F0.clone().addScaledVector(fd, 0.60), 0.042, 18), rod(F0.clone().addScaledVector(fd, 0.57), F0.clone().addScaledVector(fd, 0.63), 0.047, 18), rod(at(0.09), F0, 0.03, 10));
  S.push(rod(F0.clone().add(V(0, 0, -0.05)), F0.clone().add(V(0, 0, 0.05)), 0.022, 10), rod(F1.clone().add(V(0, 0, -0.06)), F1.clone().add(V(0, 0, 0.06)), 0.020, 10), rod(F1, F1.clone().add(V(0, -0.05, 0)), 0.03, 10));
  C.push(rod(F0.clone().addScaledVector(fd, 0.60), F1, 0.027, 16));
  [-1, 1].forEach(k => H.push(tube([at(0.10).add(V(-0.07, 0, 0.02 * k)), at(L * 0.6).add(V(-0.06, 0, 0.025 * k)), V(K.x - 0.02, K.y + 0.06, K.z + 0.07 * k), V(lerp(K.x, A.x, 0.5), K.y + 0.02, A.z + 0.085 * k), V(A.x - 0.07, A.y + 0.03, A.z + 0.10 * k)], 0.005, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [], R = 0.305, WD = 0.193, RR = 0.137;
  [-0.165, 0.165].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1, t = tyreGeo(R, WD, RR); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(R, WD, RR); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    const wb = wheelBits(RR, WD, A.x, A.y, z, o, 9, 9); W1.push(...wb.bolts); B1.push(...wb.holes);
    B1.push(cyl(0.118, 0.118, 0.085, 'z', A.x, A.y, z - o * 0.045, 28), cyl(0.098, 0.098, 0.022, 'z', A.x, A.y, z - o * 0.096, 24));
    for (let i = 0; i < 5; i++) { const q = (i + 0.5) / 5 * TAU; B1.push(cyl(0.018, 0.018, 0.03, 'z', A.x + 0.078 * Math.cos(q), A.y + 0.078 * Math.sin(q), z - o * 0.108, 10)); }
  });
  /* Beinklappe: Platte aussen am Bein, schliesst den Schacht in der Flügelunterseite */
  const LD = gridGeo(range(-0.20, 0.17, 8), range(-0.13, 0.80, 12), (w, k) => { const q = at(k * L / 0.72), n = 1 - 0.32 * sstep(0.35, 0.8, k); return [q.x + w * n + 0.02, q.y, q.z + 0.175 - 0.25 * w * w]; });
  [0.16, 0.45].forEach(k => S.push(rod(at(k), at(k).add(V(0, 0, 0.155)), 0.012, 6)));
  const mD = c.m(0xb3b9bf, paint({ side: T.DoubleSide, rough: 0.46 }));
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' left' : ' right';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Main strut and trailing link'); add(C, mC, 'Shock strut piston'); add(H, mH, 'Brake lines'); add(T1, mT, 'Tyres 24 × 7.7'); add(W1, mW, 'Rims'); add(B1, mB, 'Brakes');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Leg door' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* elektrischer Stellantrieb (Kugelgewindetrieb): Gehäuse fest im Flügel, Spindel am Bein */
    const S1 = sideV(V(8.40, -1.13, 1.16), side), arm = V(0.05, 0, -0.05);
    const tubeM = stick(mS, 0.030, 12, c.g, 'Electric gear actuator' + nm), rodM = stick(mC, 0.017, 10, c.g, 'Electric gear actuator' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.22).add(arm), tubeM, rodM });
    c.add(cyl(0.04, 0.04, 0.13, 'x', S1.x + 0.06, S1.y + 0.03, S1.z, 14), mH, null, 'Electric motor of the actuator' + nm);
  });
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.03, 0.1); a.w = w;
  });
})();

c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [1.95, -1.45, 0.35],
  text: 'The nose gear has a single wheel in a fork. Its tyre carries a chine: a rubber lip that throws water and slush sideways, away from the engine intakes. The pedals steer the wheel up to about 16° either way; for tighter turns the pilots brake one side, and the wheel then casters freely up to about 60°. That is enough for a U-turn on a strip about 15 m wide. An electric actuator folds the gear forward into the nose, so in an emergency the airflow helps to push it down.',
  facts: [['Tyre', '450 × 190-5 with chine, 58 psi'], ['Steering', '±16° with the pedals, castering to 60°'], ['Turn on the runway', 'approx. 15 m width for 180°'], ['Retraction', 'forward, electric actuator']],
  parts: ['Shock strut', 'Fork', 'Steering', 'Drag strut', 'Wheel with chine tyre', 'Doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xe4e7ea, { metal: 0.25, rough: 0.42 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x2d2f32, { metal: 0, rough: 0.9, env: 0.45 }), mW = c.m(0xc9ced3, { metal: 0.55, rough: 0.42 }), mH = c.m(0x2c2e31, { metal: 0.55, rough: 0.6 });
  const P = GEAR.NP, A = GEAR.NA, F = V(1.745, gyAt(1.70) + 0.50, 0), d = F.clone().sub(P), L = d.length(); d.normalize(); const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.05), at(0.10), 0.055, 18), rod(at(0.06), at(0.56), 0.043, 18), rod(at(0.53), at(0.58), 0.050, 18), cyl(0.032, 0.032, 0.30, 'z', P.x, P.y, P.z, 12)];
  SIDES.forEach(s => S.push(cyl(0.044, 0.044, 0.03, 'z', P.x, P.y, 0.135 * s, 14)));
  S.push(rod(at(0.38).add(V(0, 0, -0.05)), at(0.38).add(V(0, 0, 0.05)), 0.054, 18));
  SIDES.forEach(s => S.push(rod(at(0.30).add(V(0.03, 0, 0.06 * s)), at(0.40).add(V(-0.13, 0, 0.075 * s)), 0.016, 8)));
  /* Gabel: Kopf oben, zwei Arme schräg nach vorn unten zur Achse */
  S.push(rod(at(L - 0.03), at(L + 0.02), 0.052, 16), rod(V(F.x, F.y, -0.125), V(F.x, F.y, 0.125), 0.030, 12), rod(V(A.x, A.y, -0.15), V(A.x, A.y, 0.15), 0.022, 12));
  SIDES.forEach(s => S.push(rod(V(F.x, F.y, 0.125 * s), V(A.x, A.y, 0.128 * s), 0.030, 12, 0.026), sph(0.032, F.x, F.y, 0.125 * s), cyl(0.036, 0.036, 0.02, 'z', A.x, A.y, 0.142 * s, 14)));
  /* Drehmomentschere hinten */
  const t1 = at(0.56).add(V(0.065, 0, 0)), t2 = at(L).add(V(0.065, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(0.10, 0, 0));
  S.push(rod(at(0.56), t1, 0.012, 6), rod(at(L), t2, 0.012, 6));
  [-0.022, 0.022].forEach(dz => { const o = V(0, 0, dz); S.push(rod(t1.clone().add(o), tk.clone().add(o), 0.008, 6), rod(t2.clone().add(o), tk.clone().add(o), 0.008, 6)); });
  c.add(merge(S), mS, pv.inner, 'Shock strut, fork and steering'); c.add(rod(at(0.55), at(L), 0.032, 14), mC, pv.inner, 'Piston tube');
  /* Reifen mit Schmutzlippe (Chine) */
  const R = 0.225, WD = 0.185, RR = 0.088, t = tyreGeo(R, WD, RR); t.translate(A.x, A.y, 0);
  const ch = SIDES.map(s => { const g = lathe([[0.150, 0.088], [0.188, 0.118], [0.200, 0.118], [0.196, 0.078]], 48, 'z'); if (s < 0) { const m = mirrorZ(g); m.translate(A.x, A.y, 0); return m; } g.translate(A.x, A.y, 0); return g; });
  c.add(merge([t].concat(ch)), mT, pv.inner, 'Tyre 450 × 190-5 with chine');
  const w1 = wheelGeo(R, WD, RR), w2 = mirrorZ(w1); [w1, w2].forEach(g => g.translate(A.x, A.y, 0)); c.add(merge([w1, w2]), mW, pv.inner, 'Rim');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(1.36, -0.52, 0), loc: at(0.30), a: 0, b: 0, m1: stick(mS, 0.020, 10, c.g, 'Drag strut'), m2: stick(mS, 0.020, 10, c.g, 'Drag strut') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x8d969e, { metal: 0.3, rough: 0.7 }), Y1 = -0.44, BW = [], yb = x => FB(x) + 0.02, X = uniq(stepsBy(nb.x0, nb.x1, 0.12));
  BW.push(gridGeo(X, [-nb.hz, nb.hz], (x, z) => [x, Y1, z]));
  SIDES.forEach(s => BW.push(gridGeo(X, [0, 1], (x, k) => [x, lerp(yb(x), Y1, k), nb.hz * s])));
  [nb.x0, nb.x1].forEach(x => BW.push(gridGeo([-nb.hz, nb.hz], [0, 1], (z, k) => [x, lerp(yb(x), Y1, k), z])));
  c.add(merge(BW), mBay, null, 'Gear bay', { cast: false });
  /* Klappen: vorn ein Paar, das nach dem Fahren schliesst; hinten eine Klappe, die mit dem Bein offen bleibt */
  const mD = c.m(0xffffff, paint({ map: SKIN.tex, side: T.FrontSide })), mI = c.m(0xd6dade, { metal: 0.1, rough: 0.6, side: T.BackSide });
  [[nb.x0 + 0.006, nb.xm - 0.006, ANIM.nDoorsF, 'Forward nose gear door'], [nb.xm + 0.006, nb.x1 - 0.006, ANIM.nDoorsA = [], 'Aft nose gear door']].forEach(q => SIDES.forEach(side => {
    const tz = x => tOfZ(x, nb.hz - 0.006, false), tt = (x, k) => side > 0 ? lerp(-PI / 2, tz(x), k) : lerp(-PI / 2, -PI - tz(x), k);
    const g = gridGeo(stepsBy(q[0], q[1], 0.08), range(0, 1, 6), (x, k) => fpt(x, tt(x, k), 0.004), { uv: (x, k) => { const t = tt(x, k); return skinUV(x, t < -PI / 2 ? t + TAU : t); }, flip: side < 0 });
    const a = fpt(q[0], tt(q[0], 1), 0.004), b = fpt(q[1], tt(q[1], 1), 0.004), p = pivot(c.g, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), side);
    c.add(g, mD, p.inner, q[3] + (side > 0 ? ' left' : ' right')); c.add(g, mI, p.inner, q[3] + ', inside', { cast: false });
    q[2].push(p);
  }));
})();

/* Fahrwerk in Stellung g (1 = ausgefahren und verriegelt, 0 = eingefahren). Klappen öffnen nur während der Bewegung */
const _xA = V(1, 0, 0), _zA = V(0, 0, 1);
function poseGear(g) {
  const r = sstep(0.15, 0.85, g), door = sstep(0, 0.15, g) * (1 - sstep(0.85, 1, g)), ang = 1 - r;
  ANIM.gearM.forEach(p => setPivot(p, GEAR.MR * ang * p.side));
  if (ANIM.gearN) setPivot(ANIM.gearN, GEAR.NR * ang);
  ANIM.mDoors.forEach(p => setPivot(p, 88 * D2R * door * p.side));
  ANIM.nDoorsF.forEach(p => setPivot(p, -88 * D2R * door * p.side));
  (ANIM.nDoorsA || []).forEach(p => setPivot(p, -84 * D2R * sstep(0.1, 0.45, g) * p.side));
  GEAR.act.forEach(a => {
    const S2 = a.w(GEAR.MR * ang), dir = S2.clone().sub(a.S1).normalize();
    aim(a.tubeM, a.S1, a.S1.clone().addScaledVector(dir, a.Lt)); aim(a.rodM, S2, S2.clone().addScaledVector(dir, -a.Lr));
  });
  const B = GEAR.brace;
  if (B) { const S2 = B.loc.clone().sub(GEAR.NP).applyAxisAngle(_zA, GEAR.NR * ang).add(GEAR.NP), K = knee(B.S1, S2, B.a, B.b, V(-0.3, -1, 0)); aim(B.m1, B.S1, K); aim(B.m2, K, S2); }
}
