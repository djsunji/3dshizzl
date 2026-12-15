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
const GEAR = { MP: V(15.40, -1.50, 2.70), MA: V(15.40, GY + 0.508, 2.615), MR: 90 * D2R, NP: V(4.60, -1.05, 0), NA: V(4.02, GY + 0.305, 0), NR: -72 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Hauptfahrwerk', cat: 'Fahrwerk', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [15.75, -2.5, 3.6],
  text: 'Zwei kurze Hauptfahrwerksbeine mit je zwei Rädern hängen am Fahrwerksträger hinter dem Flügelkasten. Sie schwenken nach innen und legen die Räder flach in den Schacht im Rumpf. Das Besondere der 737: Es gibt keine Hauptfahrwerksklappen. Das äussere Rad liegt eingefahren offen in der Rumpfunterseite, Radkappe und Dichtungen glätten die Strömung. Das spart Gewicht und Wartung. Eine Beinklappe am Federbein deckt den Schlitz im Flügel ab. Ein Öl-Gas-Federbein dämpft die Landung, Stahlbremsen mit Antiblockiersystem bremsen jedes Rad. Für unbefestigte Pisten gab es einen Kiespisten-Satz (Gravel Kit).',
  facts: [['Spurweite', '5,23 m'], ['Radstand', '11,38 m'], ['Reifen', '40 × 14,5-19 (je nach Version)'], ['Bremsen', 'Stahl-Mehrscheibenbremsen mit Anti-Skid'], ['Betätigung', 'Hydraulik A; Notausfahren von Hand über Entriegelungsgriffe'], ['Klappen', 'keine, äusseres Rad liegt offen']],
  parts: ['Federbein', 'Kolbenrohr', 'Drehmomentschere', 'Strebe', 'Stellzylinder', 'Räder und Bremsen', 'Radkappen', 'Beinklappe', 'Fahrwerksschacht']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 }), mB = c.m(0x34373b, { metal: 0.6, rough: 0.55 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const S = [], C = [], H = [];
  S.push(rod(at(-0.12), at(0.62), 0.12, 18), sph(0.125, at(0.62).x, at(0.62).y, at(0.62).z, 1, 0.5, 1));                 // Hauptzylinder
  S.push(cyl(0.10, 0.10, 0.85, 'x', P.x, P.y, P.z, 14), box(0.32, 0.26, 0.28, P.x, P.y - 0.02, P.z));                     // Lagerachse vorn/hinten
  C.push(rod(at(0.56), at(L - 0.06), 0.082, 16));                                                                        // Kolbenrohr
  S.push(rod(V(A.x, A.y, A.z - 0.30), V(A.x, A.y, A.z + 0.30), 0.065, 12), box(0.26, 0.2, 0.3, A.x, A.y + 0.06, A.z));    // Achse und Achskopf
  const t1 = at(0.52).add(V(-0.15, 0, 0)), t2 = at(L - 0.14).add(V(-0.15, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.17, 0, 0));
  S.push(rod(at(0.52), t1, 0.028, 6), rod(t1, tk, 0.032, 6), rod(tk, t2, 0.032, 6), rod(t2, at(L - 0.14), 0.028, 6));       // Drehmomentschere
  /* Strebe nach hinten zur Lagerachse und Bremsleitungen */
  S.push(rod(at(0.42), V(P.x + 0.62, P.y + 0.05, P.z), 0.055, 10), rod(at(0.42), V(P.x - 0.52, P.y + 0.05, P.z), 0.045, 10));
  [-1, 1].forEach(k => H.push(tube([at(0.06).add(V(0.11, 0, 0)), at(0.5).add(V(0.13, 0, 0.02 * k)), at(L - 0.2).add(V(0.11, 0, 0.05 * k)), V(A.x + 0.05, A.y + 0.08, A.z + 0.22 * k)], 0.011, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [];
  [-0.43, 0.43].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1;
    const t = tyreGeo(0.508, 0.368, 0.245); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(0.508, 0.368, 0.245); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; W1.push(cyl(0.011, 0.011, 0.03, 'z', A.x + 0.17 * Math.cos(a), A.y + 0.17 * Math.sin(a), z + o * 0.11, 6)); }
    if (o > 0) W1.push(cyl(0.235, 0.235, 0.02, 'z', A.x, A.y, z + 0.17, 32));                                          // Radkappe aussen
    B1.push(cyl(0.21, 0.21, 0.17, 'z', A.x, A.y, z - o * 0.07, 24));
  });
  /* Beinklappe: deckt im eingefahrenen Zustand den Schlitz in Flügel und Verkleidung */
  const nrm = V(0, d.z, -d.y), LD = gridGeo([-0.19, 0.19], range(0.04, 0.92, 6), (w, k) => { const q = P.clone().addScaledVector(d, k).addScaledVector(nrm, 0.15); return [q.x + w * (1 - 0.1 * k), q.y, q.z]; });
  const mD = c.m(0xe3e6e9, paint({ side: T.DoubleSide, rough: 0.45 }));
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' links' : ' rechts';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Federbein und Streben'); add(C, mC, 'Kolbenrohr'); add(H, mH, 'Bremsleitungen'); add(T1, mT, 'Reifen 40 × 14,5-19'); add(W1, mW, 'Felgen und Radkappe'); add(B1, mB, 'Stahlbremsen');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Beinklappe' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* Einfahrzylinder: Gehäuse fest im Flügel, Kolbenstange am Bein */
    const S1 = sideV(V(15.80, -1.25, 1.75), side), arm = V(0.25, 0, 0);
    const tubeM = stick(mS, 0.07, 12, c.g, 'Einfahrzylinder' + nm), rodM = stick(mC, 0.04, 10, c.g, 'Einfahrzylinder' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.3).add(arm), tubeM, rodM });
  });
  /* Längen des Einfahrzylinders aus den Endlagen */
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.06, 0.2); a.w = w;
  });
  /* 737: keine Hauptfahrwerksklappen, nur dunkle Gummidichtung um die Radmulde */
  if (false) { const tA = bfT(22, MDOOR.z0), tB = bfT(22, MDOOR.z1), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  SIDES.forEach(side => {
    const ts = side > 0 ? range(tA, tB, 10) : range(PI - tB, PI - tA, 10);
    const g = gridGeo(stepsBy(MLG_BAY.x0 + 0.01, MLG_BAY.x1 - 0.01, 0.2), ts, (xx, t) => bfPt(xx, t, 0.006));
    const h0 = bfPt(MLG_BAY.x0, side > 0 ? tA : PI - tA, 0.006), pv = pivot(c.g, V(MLG_BAY.x0, h0[1], h0[2]), V(MLG_BAY.x1, h0[1], h0[2]), side);
    c.add(g, mD, pv.inner, 'Fahrwerksklappe' + (side > 0 ? ' links' : ' rechts')); c.add(g, mI, pv.inner, 'Fahrwerksklappe, Innenseite', { cast: false });
    ANIM.mDoors.push(pv);
  }); }
})();

c = comp({
  id: 'bugfahrwerk', name: 'Bugfahrwerk', cat: 'Fahrwerk', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [3.95, -2.6, 0.6],
  text: 'Das Bugfahrwerk mit zwei kleinen Rädern fährt nach vorn in den Schacht unter dem Cockpit; der Fahrtwind hilft beim Notausfahren. Gelenkt wird hydraulisch (System A) mit dem Handrad (Tiller) links neben dem Kapitän bis rund 78°, mit den Pedalen nur wenige Grad. Die vorderen Klappen schliessen nach dem Ausfahren wieder, die hinteren sind mit dem Bein verbunden. Mit Kiespisten-Satz trug das Bein einen Steinschlag-Abweiser, der Kies von Rumpf und Triebwerken fernhielt.',
  facts: [['Reifen', '24 × 7,7'], ['Lenkung', 'ca. ±78° Handrad, wenige Grad mit den Pedalen'], ['Einfahren', 'nach vorn, Hydraulik A'], ['Lenkhydraulik', 'System A'], ['Kiespisten-Satz', 'Abweiser am Bugrad (Option)']],
  parts: ['Federbein', 'Lenkung', 'Knickstrebe', 'Räder', 'Scheinwerfer', 'Vordere Klappen', 'Hintere Klappen', 'Fahrwerksschacht']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x1b1d20, { metal: 0, rough: 0.88 }), mW = c.m(0xb9bec4, { metal: 0.75, rough: 0.32 });
  const P = GEAR.NP, A = GEAR.NA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.08), at(1.0), 0.09, 16), cyl(0.065, 0.065, 0.6, 'z', P.x, P.y, P.z, 12), box(0.24, 0.22, 0.28, P.x, P.y, 0)];
  S.push(rod(at(0.55).add(V(0, 0, -0.1)), at(0.55).add(V(0, 0, 0.1)), 0.11, 18));                                      // Lenkmanschette
  SIDES.forEach(s => S.push(rod(at(0.45).add(V(0.05, 0, 0.13 * s)), at(0.62).add(V(-0.28, 0, 0.16 * s)), 0.035, 8)));          // Lenkzylinder
  S.push(rod(V(A.x, A.y, -0.12), V(A.x, A.y, 0.12), 0.045, 10), box(0.2, 0.16, 0.16, A.x, A.y + 0.06, 0), box(0.12, 0.06, 0.08, A.x - 0.17, A.y + 0.02, 0));
  const t1 = at(1.0).add(V(-0.13, 0, 0)), t2 = at(L - 0.13).add(V(-0.13, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.16, 0, 0));
  S.push(rod(at(1.0), t1, 0.022, 6), rod(t1, tk, 0.025, 6), rod(tk, t2, 0.025, 6), rod(t2, at(L - 0.13), 0.022, 6));
  const lp = at(0.85).add(V(-0.17, 0, 0)); S.push(box(0.06, 0.06, 0.32, lp.x + 0.03, lp.y, 0));
  c.add(merge(S), mS, pv.inner, 'Federbein, Lenkung und Achse');
  c.add(rod(at(0.98), at(L - 0.06), 0.068, 14), mC, pv.inner, 'Kolbenrohr');
  const T1 = [], W1 = [];
  [-0.17, 0.17].forEach(dz => { const t = tyreGeo(0.305, 0.196, 0.14); t.translate(A.x, A.y, dz); T1.push(t); const w = wheelGeo(0.305, 0.196, 0.14); if (dz < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, dz); W1.push(w); });
  c.add(merge(T1), mT, pv.inner, 'Reifen 24 × 7,7'); c.add(merge(W1), mW, pv.inner, 'Felgen');
  const LT = []; [-0.1, 0.1].forEach(z => LT.push(cyl(0.05, 0.04, 0.09, 'x', lp.x - 0.04, lp.y, z, 14)));
  c.add(merge(LT), c.m(0xf3f0e2, { metal: 0.3, rough: 0.2, glow: 0x6a6658, gi: 0.4 }), pv.inner, 'Rollscheinwerfer');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(3.10, -0.78, 0), loc: at(0.45), a: 0, b: 0, m1: stick(mS, 0.045, 10, c.g, 'Knickstrebe'), m2: stick(mS, 0.045, 10, c.g, 'Knickstrebe') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x3b4249, { metal: 0.3, rough: 0.7 }), Y1 = -0.60, BW = [];
  const yb = x => FB(x) + 0.03;
  BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [-nb.hz, nb.hz], (x, z) => [x, Y1, z]));
  SIDES.forEach(s => BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [0, 1], (x, k) => [x, lerp(yb(x), Y1, k), nb.hz * s])));
  [nb.x0, nb.x1].forEach(x => BW.push(gridGeo([-nb.hz, nb.hz], [0, 1], (z, k) => [x, lerp(yb(x), Y1, k), z])));
  c.add(merge(BW), mBay, null, 'Fahrwerksschacht', { cast: false });
  /* Klappen: vorn schliessen nach dem Fahren, hinten bleiben bei ausgefahrenem Fahrwerk offen */
  const mD = c.m(0xffffff, paint({ map: SKIN.tex, side: T.FrontSide })), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  [[nb.x0 + 0.01, nb.xm - 0.01, ANIM.nDoorsF, 'Vordere Bugfahrwerksklappe'], [nb.xm + 0.01, nb.x1 - 0.01, ANIM.nDoorsA = [], 'Hintere Bugfahrwerksklappe']].forEach(q => SIDES.forEach(side => {
    const tz = x => tOfZ(x, nb.hz - 0.01, false), tt = (x, k) => side > 0 ? lerp(-PI / 2, tz(x), k) : lerp(-PI / 2, -PI - tz(x), k);
    const g = gridGeo(stepsBy(q[0], q[1], 0.15), range(0, 1, 6), (x, k) => fpt(x, tt(x, k), 0.005), { uv: (x, k) => { const t = tt(x, k); return skinUV(x, t < -PI / 2 ? t + TAU : t); }, flip: side < 0 });
    const a = fpt(q[0], tt(q[0], 1), 0.005), b = fpt(q[1], tt(q[1], 1), 0.005), p = pivot(c.g, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), side);
    c.add(g, mD, p.inner, q[3] + (side > 0 ? ' links' : ' rechts')); c.add(g, mI, p.inner, q[3] + ', Innenseite', { cast: false });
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
