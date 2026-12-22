/* ====================== FAHRWERK ====================== */
/* Reifen als Drehkörper (Achse z, Mitte im Ursprung): R Aussenradius, Wd Breite, rr Felgenradius */
function tyreGeo(R, Wd, rr) {
  const h = Wd / 2, P = [[rr, -h * 0.86], [rr + (R - rr) * 0.25, -h * 0.99], [rr + (R - rr) * 0.55, -h], [R * 0.955, -h * 0.9], [R * 0.99, -h * 0.66], [R, -h * 0.42], [R, h * 0.42], [R * 0.99, h * 0.66], [R * 0.955, h * 0.9], [rr + (R - rr) * 0.55, h], [rr + (R - rr) * 0.25, h * 0.99], [rr, h * 0.86]];
  return lathe(P, 40, 'z');
}
function wheelGeo(R, Wd, rr) {   // Felge mit Nabe, Aussenseite +z
  const h = Wd / 2;
  return lathe([[0.001, h * 0.55], [rr * 0.35, h * 0.55], [rr * 0.42, h * 0.75], [rr * 0.8, h * 0.62], [rr * 0.93, h * 0.86], [rr * 1.04, h * 0.95], [rr * 1.04, h * 0.84], [rr, h * 0.8], [rr, -h * 0.8], [rr * 1.04, -h * 0.84], [rr * 1.04, -h * 0.95], [rr * 0.9, -h * 0.9], [rr * 0.5, -h * 0.4], [0.001, -h * 0.4]], 32, 'z');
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
const GEAR = { MP: V(19.60, -1.16, 2.06), MA: V(19.60, gyAt(19.60) + 0.457, 2.035), MR: 90 * D2R, NP: V(2.52, -0.98, 0), NA: V(2.30, gyAt(2.30) + 0.26, 0), NR: -84 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [19.9, -2.1, 2.8],
  text: 'Two short legs with two wheels each. Because the engines are not under the wing, the gear can be short and light and the aircraft sits low. The legs swing inwards, and the wheels lie flat in the belly. There are no main wheel doors: brush seals around the wheels close the gap, and a leg door covers the strut. System 3 raises and lowers the gear. If it fails, a handle releases the uplocks, the gear falls by gravity, and system 2 pushes the main legs into the lock.',
  facts: [['Track', '4.07 m'], ['Wheelbase', '17.30 m'], ['Tyres', 'H36 × 12.0-18'], ['Actuation', 'hydraulic system 3'], ['Brakes', 'inboard system 3, outboard system 2, with anti-skid'], ['V_LE | V_LO', '220 kt | 220 kt extend, 200 kt retract']],
  parts: ['Shock strut', 'Piston tube', 'Torque link', 'Side brace', 'Actuators', 'Wheels and brakes', 'Leg door', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 }), mB = c.m(0x34373b, { metal: 0.6, rough: 0.55 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const S = [], C = [], H = [];
  S.push(rod(at(-0.10), at(0.60), 0.095, 18), sph(0.1, at(0.60).x, at(0.60).y, at(0.60).z, 1, 0.5, 1));                 // Hauptzylinder
  S.push(cyl(0.08, 0.08, 0.72, 'x', P.x, P.y, P.z, 14), box(0.26, 0.2, 0.22, P.x, P.y - 0.02, P.z));                     // Lagerachse vorn/hinten
  C.push(rod(at(0.54), at(L - 0.05), 0.064, 16));                                                                        // Kolbenrohr
  S.push(rod(V(A.x, A.y, A.z - 0.20), V(A.x, A.y, A.z + 0.20), 0.05, 12), box(0.2, 0.16, 0.2, A.x, A.y + 0.05, A.z));    // Achse und Achskopf
  const t1 = at(0.52).add(V(-0.15, 0, 0)), t2 = at(L - 0.14).add(V(-0.15, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.17, 0, 0));
  S.push(rod(at(0.52), t1, 0.028, 6), rod(t1, tk, 0.032, 6), rod(tk, t2, 0.032, 6), rod(t2, at(L - 0.14), 0.028, 6));       // Drehmomentschere
  /* Strebe nach hinten zur Lagerachse und Bremsleitungen */
  S.push(rod(at(0.42), V(P.x + 0.34, P.y + 0.03, P.z), 0.04, 10), rod(at(0.42), V(P.x - 0.34, P.y + 0.03, P.z), 0.036, 10));
  [-1, 1].forEach(k => H.push(tube([at(0.06).add(V(0.11, 0, 0)), at(0.5).add(V(0.13, 0, 0.02 * k)), at(L - 0.2).add(V(0.11, 0, 0.05 * k)), V(A.x + 0.05, A.y + 0.08, A.z + 0.16 * k)], 0.009, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [];
  [-0.27, 0.27].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1;
    const t = tyreGeo(0.457, 0.29, 0.235); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(0.457, 0.29, 0.235); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; W1.push(cyl(0.011, 0.011, 0.03, 'z', A.x + 0.16 * Math.cos(a), A.y + 0.16 * Math.sin(a), z + o * 0.09, 6)); }
    B1.push(cyl(0.2, 0.2, 0.15, 'z', A.x, A.y, z - o * 0.06, 24));
  });
  /* Beinklappe: deckt im eingefahrenen Zustand den Schlitz in Flügel und Verkleidung */
  const nrm = V(0, d.z, -d.y), LD = gridGeo([-0.16, 0.16], range(0.02, 0.76, 6), (w, k) => { const q = P.clone().addScaledVector(d, k).addScaledVector(nrm, 0.12); return [q.x + w * (1 - 0.1 * k), q.y, q.z]; });
  const mD = c.m(0xe3e6e9, paint({ side: T.DoubleSide, rough: 0.45 }));
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' left' : ' right';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Shock strut and braces'); add(C, mC, 'Piston tube'); add(H, mH, 'Brake lines'); add(T1, mT, 'Tyres H36 × 12.0-18'); add(W1, mW, 'Rims'); add(B1, mB, 'Brakes');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Leg door' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* Einfahrzylinder: Gehäuse fest im Flügel, Kolbenstange am Bein */
    const S1 = sideV(V(19.88, -1.02, 1.30), side), arm = V(0.20, 0, 0);
    const tubeM = stick(mS, 0.05, 12, c.g, 'Retraction actuator' + nm), rodM = stick(mC, 0.028, 10, c.g, 'Retraction actuator' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.3).add(arm), tubeM, rodM });
  });
  /* Längen des Einfahrzylinders aus den Endlagen */
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.06, 0.2); a.w = w;
  });
  /* keine Hauptradklappen: Bürstendichtungen siehe Verkleidung (02) */
})();

c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [2.2, -1.9, 0.5],
  text: 'The nose gear with two small wheels retracts forward into the well under the cockpit, against the airflow; when it is released in an emergency, the airflow therefore helps to push it down and locked. It is steered hydraulically with system 3: up to 80° with the hand wheel (tiller) at the left of the captain, up to 8° with the pedals. If steering fails, the wheels caster freely and the crew steers with the brakes and rudder.',
  facts: [['Tyres', 'H20.5 × 6.75-10'], ['Steering', '±80° tiller, ±8° pedals'], ['Retraction', 'forward, hydraulic system 3'], ['Doors', 'forward doors and one aft door on the leg']],
  parts: ['Shock strut', 'Steering', 'Drag strut', 'Wheels', 'Taxi lights', 'Forward doors', 'Aft doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 });
  const P = GEAR.NP, A = GEAR.NA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.08), at(0.62), 0.07, 16), cyl(0.05, 0.05, 0.5, 'z', P.x, P.y, P.z, 12), box(0.18, 0.18, 0.22, P.x, P.y, 0)];
  S.push(rod(at(0.40).add(V(0, 0, -0.08)), at(0.40).add(V(0, 0, 0.08)), 0.085, 18));                                      // Lenkmanschette
  SIDES.forEach(s => S.push(rod(at(0.32).add(V(0.05, 0, 0.1 * s)), at(0.44).add(V(-0.2, 0, 0.12 * s)), 0.026, 8)));          // Lenkzylinder
  S.push(rod(V(A.x, A.y, -0.11), V(A.x, A.y, 0.11), 0.035, 10), box(0.14, 0.13, 0.12, A.x, A.y + 0.05, 0));
  const t1 = at(0.62).add(V(0.10, 0, 0)), t2 = at(L - 0.10).add(V(0.10, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(0.13, 0, 0));
  S.push(rod(at(0.62), t1, 0.018, 6), rod(t1, tk, 0.02, 6), rod(tk, t2, 0.02, 6), rod(t2, at(L - 0.10), 0.018, 6));
  const lp = at(0.56).add(V(-0.13, 0, 0)); S.push(box(0.05, 0.05, 0.28, lp.x + 0.03, lp.y, 0));
  c.add(merge(S), mS, pv.inner, 'Shock strut, steering and axle');
  c.add(rod(at(0.60), at(L - 0.05), 0.05, 14), mC, pv.inner, 'Piston tube');
  const T1 = [], W1 = [];
  [-0.16, 0.16].forEach(dz => { const t = tyreGeo(0.26, 0.165, 0.127); t.translate(A.x, A.y, dz); T1.push(t); const w = wheelGeo(0.26, 0.165, 0.127); if (dz < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, dz); W1.push(w); });
  c.add(merge(T1), mT, pv.inner, 'Tyres H20.5 × 6.75-10'); c.add(merge(W1), mW, pv.inner, 'Rims');
  const LT = []; [-0.1, 0.1].forEach(z => LT.push(cyl(0.05, 0.04, 0.09, 'x', lp.x - 0.04, lp.y, z, 14)));
  c.add(merge(LT), c.m(0xf3f0e2, { metal: 0.3, rough: 0.2, glow: 0x6a6658, gi: 0.4 }), pv.inner, 'Taxi lights');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(1.62, -0.72, 0), loc: at(0.36), a: 0, b: 0, m1: stick(mS, 0.034, 10, c.g, 'Drag strut'), m2: stick(mS, 0.034, 10, c.g, 'Drag strut') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x3b4249, { metal: 0.3, rough: 0.7 }), Y1 = -0.72, BW = [];
  const yb = x => FB(x) + 0.03;
  BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [-nb.hz, nb.hz], (x, z) => [x, Y1, z]));
  SIDES.forEach(s => BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [0, 1], (x, k) => [x, lerp(yb(x), Y1, k), nb.hz * s])));
  [nb.x0, nb.x1].forEach(x => BW.push(gridGeo([-nb.hz, nb.hz], [0, 1], (z, k) => [x, lerp(yb(x), Y1, k), z])));
  c.add(merge(BW), mBay, null, 'Gear bay', { cast: false });
  /* Klappen: vorn schliessen nach dem Fahren, hinten bleiben bei ausgefahrenem Fahrwerk offen */
  const mD = c.m(0xffffff, paint({ map: SKIN.tex, side: T.FrontSide })), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  [[nb.x0 + 0.01, nb.xm - 0.01, ANIM.nDoorsF, 'Forward nose gear door'], [nb.xm + 0.01, nb.x1 - 0.01, ANIM.nDoorsA = [], 'Aft nose gear door']].forEach(q => SIDES.forEach(side => {
    const tz = x => tOfZ(x, nb.hz - 0.01, false), tt = (x, k) => side > 0 ? lerp(-PI / 2, tz(x), k) : lerp(-PI / 2, -PI - tz(x), k);
    const g = gridGeo(stepsBy(q[0], q[1], 0.15), range(0, 1, 6), (x, k) => fpt(x, tt(x, k), 0.005), { uv: (x, k) => { const t = tt(x, k); return skinUV(x, t < -PI / 2 ? t + TAU : t); }, flip: side < 0 });
    const a = fpt(q[0], tt(q[0], 1), 0.005), b = fpt(q[1], tt(q[1], 1), 0.005), p = pivot(c.g, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), side);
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
