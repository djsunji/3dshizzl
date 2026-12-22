/* ====================== FAHRWERK ====================== */
/* Hauptfahrwerk: je Seite ein Drehgestell mit 2 Achsen und 4 Rädern (1400 × 530R23), Spurweite 10,60 m (Aussenkante Reifen 12,87 m),
   Radabstand quer 1,735 m, Achsabstand 2,04 m, Radstand 28,665 m (Airbus Bild 2-2-0 und 7-2). Bugfahrwerk: 2 Räder (1050 × 395R16) im
   Abstand 0,748 m, fährt nach vorn ein. */
const MG = { x: GEARX.main, z: 5.30, top: -1.30, R: 0.70, W: 0.53, ax: 1.02, dz: 0.8675 }, NG = { x: GEARX.nose, xt: GEARX.nose + 0.30, top: -2.20, R: 0.525, W: 0.40, dz: 0.374 };
const GEAR = { main: [], nose: null, steer: [], mdoors: [] };
/* Rad um die z-Achse: Radialreifen mit vier Längsrillen und gewölbter Flanke, Felge mit Tiefbett, Schraubenkranz und Kühlöffnungen.
   out: +1/-1 = Seite mit der offenen Felge, 0 = beide (Bugrad). Auf der anderen Seite sitzt beim Hauptrad die Bremse. */
function wheelGeo(R, W, x, y, z, out) {
  const h = W / 2, gr = [], gv = [0.16, 0.44];
  const tr = [[R * 0.615, -h * 0.88], [R * 0.66, -h * 0.97], [R * 0.76, -h], [R * 0.86, -h * 0.97], [R * 0.93, -h * 0.88], [R * 0.972, -h * 0.74], [R * 0.99, -h * 0.60]];
  const tread = [-gv[1], -gv[0], gv[0], gv[1]].reduce((P, g) => P.concat([[R, (g - 0.035) * W], [R - 0.012, (g - 0.02) * W], [R - 0.012, (g + 0.02) * W], [R, (g + 0.035) * W]]), []);
  const prof = tr.concat([[R * 0.998, -h * 0.50]], tread, [[R * 0.998, h * 0.50]], tr.slice().reverse().map(q => [q[0], -q[1]]));
  const tire = lathe(prof, 44, 'z'); tire.translate(x, y, z);
  const rim = [], dark = [];
  const face = sg => {
    rim.push(lathe([[0.001, h * 0.50 * sg], [R * 0.085, h * 0.50 * sg], [R * 0.11, h * 0.44 * sg], [R * 0.19, h * 0.44 * sg], [R * 0.215, h * 0.30 * sg], [R * 0.30, h * 0.24 * sg], [R * 0.47, h * 0.30 * sg], [R * 0.545, h * 0.52 * sg], [R * 0.575, h * 0.80 * sg], [R * 0.60, h * 0.90 * sg], [R * 0.635, h * 0.90 * sg], [R * 0.63, h * 0.80 * sg]], 36, 'z').translate(x, y, z));
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2; dark.push(cyl(R * 0.058, R * 0.058, 0.012, 'z', x + R * 0.385 * Math.cos(a), y + R * 0.385 * Math.sin(a), z + (h * 0.275 + 0.008) * sg, 10)); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rim.push(cyl(R * 0.018, R * 0.018, 0.03, 'z', x + R * 0.15 * Math.cos(a), y + R * 0.15 * Math.sin(a), z + h * 0.45 * sg, 6)); }
  };
  const brake = sg => {
    dark.push(cyl(R * 0.50, R * 0.50, h * 0.62, 'z', x, y, z + h * 0.56 * sg, 28), lathe([[R * 0.50, h * 0.86 * sg], [R * 0.60, h * 0.86 * sg], [R * 0.60, h * 0.80 * sg]], 28, 'z').translate(x, y, z));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rim.push(cyl(R * 0.065, R * 0.065, 0.10, 'z', x + R * 0.36 * Math.cos(a), y + R * 0.36 * Math.sin(a), z + (h * 0.88 + 0.04) * sg, 10)); }   // Bremskolben
    rim.push(lathe([[R * 0.22, (h * 0.87 + 0.02) * sg], [R * 0.46, (h * 0.87 + 0.02) * sg], [R * 0.46, (h * 0.87 + 0.055) * sg], [R * 0.22, (h * 0.87 + 0.055) * sg]], 28, 'z').translate(x, y, z));   // Bremsträger
  };
  if (out === 0) { face(1); face(-1); } else { face(out); brake(-out); }
  return { tire, hub: merge(rim), dark: merge(dark) };
}
c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', short: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.main, -4.2, 6.4],
  text: 'Two main gears, each with a four-wheel bogie, carry over 90 % of the mass. Each leg hangs on the rear spar of the CFRP wing and on a gear beam behind it; two folding side stays, one forward and one aft, spread the loads so that the composite wing is not loaded at a single point. To retract, the leg swings inwards into the bay under the belly fairing. The large bay doors on the belly open only while the gear is moving and close again afterwards; a narrow door fixed to the leg closes the slot in the wing root. Each wheel has a carbon brake, electrically controlled and hydraulically operated, with anti-skid and autobrake. The A350 is certified for up to 283 t take-off mass.',
  facts: [['Wheels', '8 (2 × 4)'], ['Tyres', '1400 × 530R23'], ['Track', '10.60 m (outer edge of tyres 12.87 m)'], ['Wheelbase', '28.67 m'], ['Axle spacing', '2.04 m'], ['Side stays', '2 per leg (double side stay)'], ['Bay doors', 'closed on the ground and in flight, open only in transit'], ['Brakes', 'Carbon, with anti-skid and autobrake']],
  parts: ['Shock strut', 'Bogie', 'Wheels and brakes', 'Side stays', 'Leg door', 'Bay doors']
});
(function () {
  const mL = c.m(0xd9dcdf, { metal: 0.35, rough: 0.42 }), mC = c.m(0xeef0f2, { metal: 1.0, rough: 0.10 }), mT = c.m(0x141516, { metal: 0, rough: 0.92 }), mH = c.m(0xd2d6da, { metal: 0.55, rough: 0.38 }), mB = c.m(0x2f3338, { metal: 0.5, rough: 0.6 }), mD = c.m(NIGHT, paint()), mDI = c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), mHose = c.m(0x1c1e21, { metal: 0.1, rough: 0.7 });
  SIDES.forEach(side => {
    const z0 = MG.z * side, zT = (MG.z - 0.25) * side, T0 = V(MG.x, MG.top, zT);
    const p = pivot(c.g, V(MG.x - 1, MG.top, T0.z), V(MG.x + 1, MG.top, T0.z), side);
    const yA = gnd(MG.x) + MG.R, yB = yA + 0.20, B = V(MG.x, yB, z0), M = T0.clone().lerp(B, 0.60), L = [], CH = [], HO = [], tires = [], hubs = [], dk = [];
    const on = k => T0.clone().lerp(B, k);
    /* Federbein: Hauptzylinder mit Kragen und Stopfbuchse, oben in zwei Arme zur Lagerachse gegabelt */
    L.push(rod(on(0.10), M, 0.205, 22), cyl(0.235, 0.235, 0.13, 'y', M.x, M.y + 0.03, M.z, 22), cyl(0.225, 0.215, 0.10, 'y', on(0.34).x, on(0.34).y, on(0.34).z, 22));
    L.push(rod(on(0.24), V(MG.x - 0.88, MG.top, zT), 0.13, 12, 0.10), rod(on(0.24), V(MG.x + 0.88, MG.top, zT), 0.13, 12, 0.10), rod(on(0.0), on(0.12), 0.17, 14));
    L.push(rod(V(MG.x - 1.0, MG.top, zT), V(MG.x + 1.0, MG.top, zT), 0.115, 14), cyl(0.15, 0.15, 0.14, 'x', MG.x - 0.93, MG.top, zT, 14), cyl(0.15, 0.15, 0.14, 'x', MG.x + 0.93, MG.top, zT, 14));   // Lagerachse mit Lageraugen
    CH.push(rod(M, B.clone().lerp(M, 0.12), 0.135, 20));                                                              // verchromter Kolben
    /* Gabel am Kolbenfuss und Drehgestellträger auf Achshöhe */
    L.push(rod(B.clone().lerp(M, 0.14), V(MG.x, yA + 0.02, z0), 0.17, 16, 0.19), cyl(0.21, 0.21, 0.46, 'z', MG.x, yA + 0.03, z0, 20));
    L.push(rod(V(MG.x - MG.ax - 0.10, yA, z0), V(MG.x - 0.15, yA + 0.02, z0), 0.15, 16, 0.17), rod(V(MG.x + MG.ax + 0.10, yA, z0), V(MG.x + 0.15, yA + 0.02, z0), 0.15, 16, 0.17));
    /* zwei Knickstreben nach innen (eine nach vorn, eine nach hinten) mit Verriegelungsgliedern, dazu der Einfahrzylinder */
    const sA = on(0.36).add(V(0, 0, -0.16 * side));
    [-1, 1].forEach(k => {
      const up = V(MG.x + k * 1.55, MG.top + 0.22, (MG.z - 2.75) * side), a = sA.clone().add(V(k * 0.16, 0, 0)), mid = a.clone().lerp(up, 0.52);
      L.push(rod(a, mid, 0.075, 10), rod(mid, up, 0.065, 10), sph(0.10, mid.x, mid.y, mid.z, 1, 1, 1, 10, 8), sph(0.10, a.x, a.y, a.z, 1, 1, 1, 10, 8));
      const lk = on(0.12).add(V(k * 0.35, 0, -0.1 * side)); L.push(rod(mid, mid.clone().lerp(lk, 0.5).add(V(0, 0.10, 0)), 0.035, 6), rod(mid.clone().lerp(lk, 0.5).add(V(0, 0.10, 0)), lk, 0.035, 6));
    });
    { const a = on(0.20).add(V(0.26, 0, -0.1 * side)), b = V(MG.x + 0.45, MG.top + 0.25, (MG.z - 1.7) * side), m = a.clone().lerp(b, 0.55); L.push(rod(b, m, 0.085, 10)); CH.push(rod(m, a, 0.045, 8)); }
    /* Drehmomentschere hinten, Neigungszylinder des Drehgestells vorn */
    { const u = M.clone().add(V(0.22, -0.02, 0)), l = V(MG.x + 0.24, yA + 0.20, z0), k = V(MG.x + 0.78, (u.y + l.y) / 2, z0);
      [-0.09, 0.09].forEach(d => L.push(rod(u.clone().add(V(0, 0, d)), k.clone().add(V(0, 0, d * 0.4)), 0.045, 6), rod(k.clone().add(V(0, 0, d * 0.4)), l.clone().add(V(0, 0, d)), 0.045, 6)));
      L.push(cyl(0.055, 0.055, 0.16, 'z', k.x, k.y, k.z, 8)); }
    { const a = V(MG.x - 0.62, yA + 0.10, z0), b = M.clone().add(V(-0.20, -0.10, 0)), m = a.clone().lerp(b, 0.5); L.push(rod(a, m, 0.065, 8)); CH.push(rod(m, b, 0.035, 8)); }
    /* Hydraulik- und Kabelleitungen am Bein hinunter zu den Bremsen */
    [-1, 1].forEach(k => HO.push(tube([on(0.08).add(V(k * 0.19, 0, 0.1 * side)), on(0.45).add(V(k * 0.22, 0, 0.08 * side)), M.clone().add(V(k * 0.25, 0.0, 0.05 * side)), V(MG.x + k * 0.45, yA + 0.55, z0), V(MG.x + k * 0.75, yA + 0.19, z0), V(MG.x + k * (MG.ax - 0.08), yA + 0.17, z0)], 0.016, { rs: 5, dens: 8 })));
    [-1, 1].forEach(k => {
      const xa = MG.x + k * MG.ax;
      L.push(cyl(0.095, 0.095, MG.dz * 2 + MG.W + 0.06, 'z', xa, yA, z0, 16));
      [-1, 1].forEach(e => { const w = wheelGeo(MG.R, MG.W, xa, yA, z0 + e * MG.dz, e); tires.push(w.tire); hubs.push(w.hub); dk.push(w.dark);
        HO.push(tube([V(xa - k * 0.08, yA + 0.17, z0), V(xa, yA + 0.30, z0 + e * 0.2), V(xa, yA + 0.24, z0 + e * (MG.dz - MG.W / 2 - 0.07))], 0.013, { rs: 5, dens: 10 })); });
      L.push(rod(V(xa, yA + 0.26, z0 - (MG.dz - 0.36)), V(xa, yA + 0.26, z0 + (MG.dz - 0.36)), 0.025, 6));          // Bremsstange
    });
    /* Beinklappe: schmale, am Bein befestigte Klappe aussen; sie schliesst im Flug den Schlitz in der Flügelwurzel */
    const dz = zT + 0.30 * side, dg = gridGeo(range(0, 1, 4), range(0, 1, 6), (u, v) => { const wv = lerp(0.62, 0.36, v); return [MG.x + (u - 0.5) * 2 * wv, lerp(MG.top - 0.45, M.y - 0.30, v), dz + (0.20 * v + 0.06 * Math.pow(Math.abs(u - 0.5) * 2, 2)) * side * 0.5 + (z0 - zT) * 0.62 * v]; }, { flip: side < 0 });
    L.push(rod(on(0.20).add(V(0, 0, 0.18 * side)), V(MG.x, on(0.20).y, dz + 0.02 * side), 0.03, 6), rod(on(0.50).add(V(0, 0, 0.18 * side)), V(MG.x, on(0.50).y, dz + 0.14 * side), 0.03, 6));
    c.add(merge(L), mL, p.inner, 'Shock strut, side stays and bogie'); c.add(merge(CH), mC, p.inner, 'Piston rods'); c.add(merge(HO), mHose, p.inner, 'Brake lines', { cast: false });
    c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims and brake carriers'); c.add(merge(dk), mB, p.inner, 'Carbon brakes');
    c.add(dg, mD, p.inner, 'Leg door'); c.add(dg, mDI, p.inner, 'Leg door');
    GEAR.main.push(p);
    /* Schachtklappe am Bauch: an der Rumpfmitte angeschlagen, nur während des Ein- und Ausfahrens offen */
    const zi = 0.22, zo = 2.72, xa = MLG_BAY.x0 + 0.25, xb = MLG_BAY.x1 - 0.05, H0 = FAIR.under(xa, zi * side, 0.006), H1 = FAIR.under(xb, zi * side, 0.006);
    const q = pivot(c.g, V(H0[0], H0[1], H0[2]), V(H1[0], H1[1], H1[2]), side);
    const mg = gridGeo(stepsBy(xa, xb, 0.3), range(0, 1, 8), (x, f) => FAIR.under(x, lerp(zi, zo, f) * side, 0.006), { flip: side < 0 });
    c.add(mg, mD, q.inner, 'Main gear bay door'); c.add(mg, mDI, q.inner, 'Main gear bay door, inside', { cast: false });
    GEAR.mdoors.push(q);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.4, 0.8],
  text: 'The two-wheel nose gear steers the aircraft on the ground: up to ±70° with the two tillers on the side consoles, a few degrees with the rudder pedals. It retracts forwards into the bay below the cockpit, so in a gravity extension the airflow pushes it into the lock. For towing, the steering is disconnected.',
  facts: [['Wheels', '2, 0.75 m apart'], ['Tyres', '1050 × 395R16'], ['Steering', 'Tiller ±70°, pedals ±6°'], ['Retraction', 'forwards'], ['Position', '4.63 m behind the nose']],
  parts: ['Shock strut', 'Steering actuators', 'Wheels', 'Taxi and take-off lights', 'Bay doors']
});
(function () {
  const mL = c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC = c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT = c.m(0x17191b, { metal: 0, rough: 0.9 }), mH = c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 });
  const p = pivot(c.g, V(NG.xt, NG.top, -1), V(NG.xt, NG.top, 1), 1);
  const mHose = c.m(0x1c1e21, { metal: 0.1, rough: 0.7 }), mGl = c.m(0xdfe7ee, { metal: 0.2, rough: 0.15, glow: 0xfff3d0, gi: 0.05 });
  const ya = gnd(NG.x) + NG.R, T0 = V(NG.xt, NG.top, 0), B = V(NG.x, ya + 0.02, 0), M = T0.clone().lerp(B, 0.60), L = [], CH = [], HO = [], LG = [];
  const on = k => T0.clone().lerp(B, k);
  L.push(rod(T0, M, 0.125, 18), cyl(0.155, 0.155, 0.20, 'y', M.x, M.y + 0.10, M.z, 18), cyl(0.145, 0.145, 0.07, 'y', on(0.30).x, on(0.30).y, on(0.30).z, 18), rod(V(NG.xt, NG.top, -0.42), V(NG.xt, NG.top, 0.42), 0.075, 12));
  SIDES.forEach(e => L.push(rod(on(0.16), V(NG.xt, NG.top, 0.40 * e), 0.06, 8, 0.05)));                                  // Arme zur Lagerachse
  CH.push(rod(M, B.clone().lerp(M, 0.1), 0.078, 16));
  L.push(rod(B.clone().lerp(M, 0.12), B, 0.10, 12), cyl(0.07, 0.07, NG.dz * 2 + NG.W + 0.05, 'z', NG.x, ya, 0, 14), cyl(0.12, 0.12, 0.26, 'z', NG.x, ya, 0, 14));
  SIDES.forEach(e => {
    L.push(cyl(0.042, 0.042, 0.36, 'x', M.x + 0.02, M.y + 0.14, 0.215 * e, 10));                                        // Lenkzylinder am Lenkkragen
    CH.push(cyl(0.022, 0.022, 0.16, 'x', M.x + 0.24, M.y + 0.14, 0.215 * e, 8));
  });
  /* Drehmomentschere vorn, Schleppöse, Roll- und Startscheinwerfer am Bein */
  { const u = M.clone().add(V(-0.13, -0.02, 0)), l = V(B.x - 0.11, ya + 0.15, 0), k = V(M.x - 0.44, (u.y + l.y) / 2, 0);
    [-0.06, 0.06].forEach(d => L.push(rod(u.clone().add(V(0, 0, d)), k.clone().add(V(0, 0, d * 0.4)), 0.03, 6), rod(k.clone().add(V(0, 0, d * 0.4)), l.clone().add(V(0, 0, d)), 0.03, 6))); }
  L.push(rod(V(B.x - 0.10, ya + 0.02, 0), V(B.x - 0.30, ya - 0.02, 0), 0.03, 6), cyl(0.045, 0.045, 0.10, 'z', B.x - 0.31, ya - 0.02, 0, 8));
  SIDES.forEach(e => { const q = on(0.36).add(V(-0.17, 0, 0.17 * e)); L.push(cyl(0.085, 0.075, 0.10, 'x', q.x + 0.03, q.y, q.z, 14), rod(on(0.36), q, 0.025, 6)); LG.push(cyl(0.078, 0.078, 0.012, 'x', q.x - 0.026, q.y, q.z, 14)); });
  { const q = on(0.47).add(V(-0.16, 0, 0)); L.push(cyl(0.07, 0.06, 0.09, 'x', q.x + 0.03, q.y, q.z, 12)); LG.push(cyl(0.063, 0.063, 0.012, 'x', q.x - 0.02, q.y, q.z, 12)); }
  HO.push(tube([on(0.05).add(V(0.13, 0, 0.05)), on(0.4).add(V(0.14, 0, 0.06)), M.clone().add(V(0.17, 0.05, 0.1))], 0.012, { rs: 5, dens: 8 }));
  const tires = [], hubs = [], dk = [];
  SIDES.forEach(e => { const w = wheelGeo(NG.R, NG.W, NG.x, ya, e * NG.dz, 0); tires.push(w.tire); hubs.push(w.hub); dk.push(w.dark); });
  c.add(merge(L), mL, p.inner, 'Shock strut with steering'); c.add(merge(CH), mC, p.inner, 'Piston rod'); c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims');
  c.add(merge(dk), c.m(0x2f3338, { metal: 0.5, rough: 0.6 }), p.inner, 'Rims'); c.add(merge(HO), mHose, p.inner, 'Lines', { cast: false }); c.add(merge(LG), mGl, p.inner, 'Taxi and take-off lights', { cast: false });
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Drag strut');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 4.80;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
  const mk = (xa, xb) => SIDES.map(side => {
    const yh = yOfZ((xa + xb) / 2, NLG_BAY.hz, false), q = pivot(c.g, V(xa, yh, NLG_BAY.hz * side), V(xb, yh, NLG_BAY.hz * side), side);
    const dg = gridGeo(stepsBy(xa, xb, 0.2), range(0, 1, 4), (x, f) => fpt(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false), 0.004), { flip: side > 0, uv: (x, f) => noseUV(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)), nrm: (x, f) => fnrm(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)) });
    c.add(dg, dm, q.inner, 'Gear bay door'); c.add(dg, dmI, q.inner, 'Gear bay door, inside', { cast: false });
    return q;
  });
  GEAR.ndoors = mk(NLG_BAY.x0, XS); GEAR.ndoorsAft = mk(XS, NLG_BAY.x1);
})();
function poseGear(k) {
  const e = sstep(0, 1, 1 - k);                 // 0 = ausgefahren, 1 = eingefahren
  GEAR.main.forEach(p => setPivot(p, 1.50 * e * p.side));   // Lagerachse liegt im Flügel hinter dem Hinterholm; das Bein schwenkt in Flügelwurzel und Rumpf
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
  GEAR.mdoors.forEach(q => setPivot(q, 1.25 * d * q.side));
}
