/* ====================== FAHRWERK ====================== */
/* Airbus A380: 22 Räder. Bugfahrwerk mit 2 Rädern (1270 × 455 R22), Federbein x 4,97 m, Achse 5,12 m. Zwei Flügelfahrwerke mit je 4 Rädern
   (2 Achsen, x 33,58 m, Spur 12,46 m, schwenken nach innen ein) und zwei Rumpffahrwerke mit je 6 Rädern (3 Achsen, x 36,85 m, Spur 5,26 m,
   schwenken nach hinten ein, hintere Achse lenkt). Hauptreifen 1400 × 530 R23. Achs- und Radabstände aus Seiten- und Vorderansicht (AC Bild 2-2-0). */
const MG = { x: GEARX.wing, z: 6.23, top: -2.85, R: 0.70, W: 0.53, ax: 1.65, dz: 0.65, nAx: 2 }, BG = { x: GEARX.body, z: 2.63, top: -3.05, xt: GEARX.body - 0.9, R: 0.70, W: 0.53, ax: 1.60, dz: 0.78, nAx: 3 };
const NG = { x: GEARX.nose, xt: 4.97, top: FB(4.97) + 1.0, R: 0.635, W: 0.455, dz: 0.40 };
const GEAR = { main: [], body: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  /* Lauffläche mit vier Längsrillen, wie bei Flugzeugreifen üblich */
  const h = W / 2, tr = [], gr = [-0.36, -0.12, 0.12, 0.36];
  for (let i = -10; i <= 10; i++) { const q = i / 10 * 0.62, d = Math.min.apply(null, gr.map(g => Math.abs(q - g))), cr = 1 - 0.012 * q * q / 0.3844; tr.push([R * (cr - (d < 0.03 ? 0.016 : 0)), h * q]); }
  const tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9]].concat(tr, [[R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]]), 40, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
/* Ein Hauptfahrwerksbein mit Drehgestell (G.nAx Achsen). xt/zt/top: Lagerpunkt oben, x/z: Mitte des Drehgestells. braces: Streben zum Flugzeug.
   brk(i): Achse i gebremst; die hintere Achse der Rumpffahrwerke ist ungebremst und lenkt. */
function mainLeg(c, mats, o, G) {
  const { mL, mC, mT, mH, mB } = mats, L = [], CH = [], tires = [], hubs = [], dk = [];
  const T0 = V(o.xt, o.top, o.zt), yB = gnd(o.x) + G.R + 0.32, B = V(o.x, yB, o.z), M = T0.clone().lerp(B, 0.62), span = G.ax * (G.nAx - 1);
  L.push(rod(T0, M, 0.30, 20), cyl(0.34, 0.34, 0.16, 'y', M.x, M.y + 0.05, M.z, 20), cyl(0.32, 0.32, 0.12, 'y', lerp(T0.x, M.x, 0.45), lerp(T0.y, M.y, 0.45), lerp(T0.z, M.z, 0.45), 20));
  CH.push(rod(M, B, 0.18, 18));
  const sA = V(lerp(o.xt, o.x, 0.6), M.y + 0.35, M.z);
  o.braces.forEach(q => { L.push(rod(sA, q, 0.10, 10)); L.push(rod(sA.clone().lerp(q, 0.5), T0.clone().lerp(sA, 0.35), 0.055, 8)); });
  L.push(rod(V(o.x + 0.30, M.y - 0.05, o.z), V(o.x + 0.70, lerp(M.y, yB, 0.5), o.z), 0.06, 8), rod(V(o.x + 0.70, lerp(M.y, yB, 0.5), o.z), V(o.x + 0.28, yB + 0.14, o.z), 0.06, 8));   // Drehmomentschere
  L.push(rod(V(o.x - span / 2 - 0.25, yB - 0.10, o.z), V(o.x + span / 2 + 0.25, yB - 0.10, o.z), 0.19, 16), cyl(0.25, 0.25, 0.46, 'z', o.x, yB - 0.06, o.z, 18));   // Drehgestellträger
  L.push(rod(V(o.x - 0.5, yB + 0.08, o.z), V(o.x - 0.24, M.y - 0.1, o.z), 0.07, 8));                                  // Neigungszylinder
  for (let i = 0; i < G.nAx; i++) {
    const xa = o.x - span / 2 + i * G.ax, ya = gnd(xa) + G.R, braked = !(G.nAx === 3 && i === G.nAx - 1);
    L.push(cyl(0.11, 0.11, G.dz * 2 + 0.2, 'z', xa, ya, o.z, 14), rod(V(xa, ya, o.z), V(xa, yB - 0.10, o.z), 0.11, 8));
    [-1, 1].forEach(e => { const w = wheelGeo(G.R, G.W, xa, ya, o.z + e * G.dz); tires.push(w.tire); hubs.push(w.hub); if (braked) dk.push(cyl(G.R * 0.52, G.R * 0.52, 0.24, 'z', xa, ya, o.z + e * (G.dz - 0.28), 18)); });
  }
  c.add(merge(L), mL, o.p.inner, 'Shock strut, braces and bogie'); c.add(merge(CH), mC, o.p.inner, 'Piston rod'); c.add(merge(tires), mT, o.p.inner, 'Tyres'); c.add(merge(hubs), mH, o.p.inner, 'Rims'); c.add(merge(dk), mB, o.p.inner, 'Carbon brakes');
  return M;
}
c = comp({
  id: 'hauptfahrwerk', name: 'Wing gear', short: 'Wing gear', cat: 'Landing gear', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.wing, -4.6, 7.2],
  text: 'The A380 stands on four main gears with 20 wheels in all; this spreads the take-off mass of up to 575 t over so many tyres that the runway is not loaded more than by a 747. The two four-wheel wing gears are mounted on the wing behind the rear spar and swing inwards into the fuselage belly to retract. All four wheels have carbon brakes.',
  facts: [['Wheels', '8 (2 × 4)'], ['Tyres', '1400 × 530 R23'], ['Track', '12.46 m'], ['Wheelbase', '28.5 m (nose to wing gear)'], ['Retraction', 'inwards'], ['Brakes', 'Carbon, with anti-skid']],
  parts: ['Shock strut', 'Bogie', 'Wheels and brakes', 'Side braces', 'Shock strut door']
});
const GMATS = c => ({ mL: c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC: c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT: c.m(0x17191b, { metal: 0, rough: 0.9 }), mH: c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB: c.m(0x4c535a, { metal: 0.6, rough: 0.5 }) });
(function () {
  const mats = GMATS(c), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const zt = (MG.z - 0.2) * side, p = pivot(c.g, V(MG.x - 1, MG.top, zt), V(MG.x + 1, MG.top, zt), side);
    const M = mainLeg(c, mats, { p, x: MG.x, z: MG.z * side, xt: MG.x, zt, top: MG.top, braces: [V(MG.x - 2.3, MG.top + 0.1, (MG.z - 0.2) * side), V(MG.x + 0.1, MG.top + 0.05, (MG.z - 2.4) * side)] }, MG);
    c.add(rod(V(MG.x - 0.9, MG.top + 0.05, zt), V(MG.x + 0.9, MG.top + 0.05, zt), 0.16, 14), mats.mL, p.inner, 'Hinge axis');
    const dz = MG.z * side + 0.30 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.7 + 1.4 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.6, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side > 0 });   // Aussenseite in Bauchfarbe, Innenseite grau
    c.add(dg, mD, p.inner, 'Shock strut door'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Shock strut door');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'rumpffahrwerk', name: 'Body gear', short: 'Body gear', cat: 'Landing gear', ata: '32-10', color: 0x8d949c, cast: true, recv: true, anchor: [GEARX.body, -4.8, 2.6],
  text: 'The two body gears stand behind the wing gears near the middle of the fuselage. Each has a bogie with three axles and six wheels; the front four are braked, the rear axle is unbraked and steers in the opposite direction in tight turns while taxiing (body wheel steering), so the tyres do not scrub over the concrete. To retract, the legs swing rearwards into the fuselage.',
  facts: [['Wheels', '12 (2 × 6)'], ['Track', '5.26 m'], ['Braked', '4 of 6 wheels per leg'], ['Steering', 'rear axle, depending on nose wheel angle'], ['Retraction', 'rearwards into the fuselage']],
  parts: ['Shock strut', 'Bogie', 'Steering actuator', 'Wheels and brakes']
});
(function () {
  const mats = GMATS(c);
  SIDES.forEach(side => {
    const zt = BG.z * side, p = pivot(c.g, V(BG.xt, BG.top, zt - 0.5), V(BG.xt, BG.top, zt + 0.5), side);
    mainLeg(c, mats, { p, x: BG.x, z: zt, xt: BG.xt, zt, top: BG.top, braces: [V(BG.xt - 2.4, BG.top + 0.1, zt)] }, BG);
    c.add(rod(V(BG.xt, BG.top + 0.04, zt - 0.6), V(BG.xt, BG.top + 0.04, zt + 0.6), 0.15, 14), mats.mL, p.inner, 'Hinge axis');
    GEAR.body.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.6, 0.8],
  text: 'The two-wheel nose gear steers the aircraft on the ground: up to ±70° with the tiller, a few degrees with the pedals. It retracts forwards into the bay below the cockpit, so in an emergency the airflow pushes it into the lock. The pilots sit about 7.1 m above the ground, about 2.5 m ahead of the nose wheel. A camera in the fin and one under the fuselage show the wheels on the screen while taxiing.',
  facts: [['Wheels', '2'], ['Tyres', '1270 × 455 R22'], ['Steering', 'Tiller ±70°, pedals ±6°'], ['Retraction', 'forwards'], ['Taxi cameras', 'in the fin and under the fuselage']],
  parts: ['Shock strut', 'Steering actuator', 'Wheels', 'Flaps']
});
(function () {
  const mL = c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC = c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT = c.m(0x17191b, { metal: 0, rough: 0.9 }), mH = c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 });
  const p = pivot(c.g, V(NG.xt, NG.top, -1), V(NG.xt, NG.top, 1), 1);
  const ya = gnd(NG.x) + NG.R, T0 = V(NG.xt, NG.top, 0), B = V(NG.x, ya + 0.02, 0), M = T0.clone().lerp(B, 0.60), L = [], CH = [];
  L.push(rod(T0, M, 0.155, 16), cyl(0.19, 0.19, 0.22, 'y', M.x, M.y + 0.12, M.z, 16), rod(V(NG.xt, NG.top, -0.42), V(NG.xt, NG.top, 0.42), 0.09, 10));
  CH.push(rod(M, B, 0.095, 14));
  L.push(cyl(0.085, 0.085, NG.dz * 2 + 0.16, 'z', NG.x, ya, 0, 12));
  SIDES.forEach(e => {
    L.push(cyl(0.045, 0.045, 0.34, 'x', M.x + 0.02, M.y + 0.16, 0.24 * e, 8));                                         // Lenkzylinder
  });
  L.push(rod(V(M.x - 0.14, M.y - 0.02, 0), V(M.x - 0.40, lerp(M.y, ya, 0.5), 0), 0.035, 6), rod(V(M.x - 0.40, lerp(M.y, ya, 0.5), 0), V(B.x - 0.12, ya + 0.14, 0), 0.035, 6));   // Drehmomentschere vorn
  const tires = [], hubs = [];
  SIDES.forEach(e => { const w = wheelGeo(NG.R, NG.W, NG.x, ya, e * NG.dz); tires.push(w.tire); hubs.push(w.hub); });
  c.add(merge(L), mL, p.inner, 'Shock strut with steering'); c.add(merge(CH), mC, p.inner, 'Piston rod'); c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims');
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Drag strut');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 7.0;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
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
  /* Flügelfahrwerk schwenkt nach innen in den Rumpfbauch. Das Lager sitzt im Modell höher und weiter aussen als am Flugzeug; darum
     wandert das Bein beim Einfahren nach unten und innen, sonst stünden die Räder über dem Flügel aus der Rumpfseite. */
  GEAR.main.forEach(p => setPivot(p, 1.52 * e * p.side, V(0, -0.78 * e, -0.95 * e * p.side)));
  GEAR.body.forEach(p => setPivot(p, 1.50 * e, V(0, -0.5 * e, -0.45 * e * p.side)));   // Rumpffahrwerk schwenkt nach hinten
  /* Eingefahren liegen die Hauptfahrwerke hinter geschlossenen Klappen: Das Modell hat dort die geschlossene Bauchverkleidung, also
     werden die Beine ausgeblendet. Ohne das ragten Räder durch Rumpfseite und Verkleidung, auch in den Lektions-Apps im Flug. */
  GEAR.main.concat(GEAR.body).forEach(p => { p.g.visible = e < 0.985; });
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
}
