/* ====================== FAHRWERK ====================== */
/* Boeing 747-8: 18 Räder. Bugfahrwerk mit 2 Rädern (49 × 19.0-20), x 7,74 m. Vier Hauptfahrwerke mit je einem Drehgestell aus 2 Achsen
   und 4 Rädern (52 × 21.0R22): zwei Flügelfahrwerke (x 35,87 m, Spur 10,99 m, schwenken nach innen ein) und zwei Rumpffahrwerke
   (x 38,94 m, Spur 3,83 m, schwenken nach vorn ein, lenken beim Rollen mit). Achsabstand 1,47 m, Radabstand quer 1,12 m (Boeing Bild 2.3.1, 7.2). */
const MG = { x: GEARX.wing, z: 5.50, top: -1.92, R: 0.66, W: 0.53, ax: 1.47, dz: 0.56 }, BG = { x: GEARX.body, z: 1.915, top: -1.80, xt: GEARX.body + 0.15 };
const NG = { x: GEARX.nose, xt: GEARX.nose + 0.30, top: -1.95, R: 0.62, W: 0.45, dz: 0.43 };
const GEAR = { main: [], body: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  const h = W / 2, tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9], [R * 0.99, -h * 0.62], [R, -h * 0.3], [R, h * 0.3], [R * 0.99, h * 0.62], [R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]], 36, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
/* Ein Hauptfahrwerksbein mit Drehgestell (2 Achsen, 4 Räder). xt/zt/top: Lagerpunkt oben, x/z: Mitte des Drehgestells. braces: Streben zum Flugzeug */
function mainLeg(c, mats, o) {
  const { mL, mC, mT, mH, mB } = mats, L = [], CH = [], tires = [], hubs = [], dk = [];
  const T0 = V(o.xt, o.top, o.zt), yB = gnd(o.x) + MG.R + 0.30, B = V(o.x, yB, o.z), M = T0.clone().lerp(B, 0.62);
  L.push(rod(T0, M, 0.27, 20), cyl(0.31, 0.31, 0.16, 'y', M.x, M.y + 0.05, M.z, 20), cyl(0.29, 0.29, 0.12, 'y', lerp(T0.x, M.x, 0.45), lerp(T0.y, M.y, 0.45), lerp(T0.z, M.z, 0.45), 20));
  CH.push(rod(M, B, 0.16, 18));
  const sA = V(o.x, M.y + 0.35, M.z);
  o.braces.forEach(q => { L.push(rod(sA, q, 0.09, 10)); L.push(rod(sA.clone().lerp(q, 0.5), T0.clone().lerp(sA, 0.35), 0.05, 8)); });
  L.push(rod(V(o.x + 0.30, M.y - 0.05, o.z), V(o.x + 0.68, lerp(M.y, yB, 0.5), o.z), 0.06, 8), rod(V(o.x + 0.68, lerp(M.y, yB, 0.5), o.z), V(o.x + 0.28, yB + 0.14, o.z), 0.06, 8));   // Drehmomentschere
  L.push(rod(V(o.x - MG.ax / 2 - 0.22, yB - 0.10, o.z), V(o.x + MG.ax / 2 + 0.22, yB - 0.10, o.z), 0.17, 16), cyl(0.23, 0.23, 0.44, 'z', o.x, yB - 0.06, o.z, 18));   // Drehgestellträger
  L.push(rod(V(o.x - 0.45, yB + 0.08, o.z), V(o.x - 0.22, M.y - 0.1, o.z), 0.07, 8));                                  // Neigungszylinder
  [-0.5, 0.5].forEach(k => {
    const xa = o.x + k * MG.ax, ya = gnd(xa) + MG.R;
    L.push(cyl(0.10, 0.10, MG.dz * 2 + 0.2, 'z', xa, ya, o.z, 14), rod(V(xa, ya, o.z), V(xa, yB - 0.10, o.z), 0.10, 8));
    [-1, 1].forEach(e => { const w = wheelGeo(MG.R, MG.W, xa, ya, o.z + e * MG.dz); tires.push(w.tire); hubs.push(w.hub); dk.push(cyl(MG.R * 0.52, MG.R * 0.52, 0.24, 'z', xa, ya, o.z + e * (MG.dz - 0.28), 18)); });
  });
  c.add(merge(L), mL, o.p.inner, 'Federbein, Streben und Drehgestell'); c.add(merge(CH), mC, o.p.inner, 'Kolbenstange'); c.add(merge(tires), mT, o.p.inner, 'Reifen'); c.add(merge(hubs), mH, o.p.inner, 'Felgen'); c.add(merge(dk), mB, o.p.inner, 'Carbon-Bremsen');
  return M;
}
c = comp({
  id: 'hauptfahrwerk', name: 'Flügelfahrwerk', short: 'Flügelfahrwerk', cat: 'Fahrwerk', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.wing, -4.3, 6.6],
  text: 'Die 747 steht auf vier Hauptfahrwerken mit je vier Rädern; so verteilt sich die Abflugmasse von bis zu 448 t auf 16 Räder und die Piste wird nicht stärker belastet als von kleineren Flugzeugen. Die beiden Flügelfahrwerke sind hinter dem Hinterholm am Flügel gelagert und schwenken zum Einfahren nach innen in Schächte im Rumpfbauch. Jedes Rad hat eine Carbon-Bremse.',
  facts: [['Räder', '8 (2 × 4)'], ['Reifen', '52 × 21.0R22'], ['Spurweite', '10,99 m'], ['Radstand', '30,6 m (Bug bis Flügelfahrwerk)'], ['Einfahren', 'nach innen'], ['Bremsen', 'Carbon, mit Antiblockiersystem']],
  parts: ['Federbein', 'Drehgestell', 'Räder und Bremsen', 'Seitenstreben', 'Federbeinklappe']
});
const GMATS = c => ({ mL: c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC: c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT: c.m(0x17191b, { metal: 0, rough: 0.9 }), mH: c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB: c.m(0x4c535a, { metal: 0.6, rough: 0.5 }) });
(function () {
  const mats = GMATS(c), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const zt = (MG.z - 0.2) * side, p = pivot(c.g, V(MG.x - 1, MG.top, zt), V(MG.x + 1, MG.top, zt), side);
    const M = mainLeg(c, mats, { p, x: MG.x, z: MG.z * side, xt: MG.x, zt, top: MG.top, braces: [V(MG.x - 2.3, MG.top + 0.1, (MG.z - 0.2) * side), V(MG.x + 0.1, MG.top + 0.05, (MG.z - 2.4) * side)] });
    c.add(rod(V(MG.x - 0.9, MG.top + 0.05, zt), V(MG.x + 0.9, MG.top + 0.05, zt), 0.16, 14), mats.mL, p.inner, 'Lagerachse');
    const dz = MG.z * side + 0.30 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.7 + 1.4 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.6, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side < 0 });
    c.add(dg, mD, p.inner, 'Federbeinklappe'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Federbeinklappe');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'rumpffahrwerk', name: 'Rumpffahrwerk', short: 'Rumpffahrwerk', cat: 'Fahrwerk', ata: '32-10', color: 0x8d949c, cast: true, recv: true, anchor: [GEARX.body, -4.5, 2.2],
  text: 'Die beiden Rumpffahrwerke stehen etwas hinter den Flügelfahrwerken nahe der Rumpfmitte und schwenken nach vorn in den Rumpf ein. Beim Rollen in engen Kurven lenken sie gegensinnig zum Bugrad mit (Body Gear Steering, ab rund 20° Bugradeinschlag), damit die Reifen nicht über den Beton radieren. Nach dem Abheben kippt das Drehgestell um 7° nach oben, damit es in den Schacht passt.',
  facts: [['Räder', '8 (2 × 4)'], ['Spurweite', '3,83 m'], ['Lenkung', 'mit dem Bugrad, ab ca. 20° Einschlag'], ['Einfahren', 'nach vorn in den Rumpf']],
  parts: ['Federbein', 'Drehgestell', 'Lenkzylinder', 'Räder und Bremsen']
});
(function () {
  const mats = GMATS(c);
  SIDES.forEach(side => {
    const zt = BG.z * side, p = pivot(c.g, V(BG.xt, BG.top, zt - 0.5), V(BG.xt, BG.top, zt + 0.5), side);
    mainLeg(c, mats, { p, x: BG.x, z: zt, xt: BG.xt, zt, top: BG.top, braces: [V(BG.xt + 2.4, BG.top + 0.1, zt)] });
    c.add(rod(V(BG.xt, BG.top + 0.04, zt - 0.6), V(BG.xt, BG.top + 0.04, zt + 0.6), 0.15, 14), mats.mL, p.inner, 'Lagerachse');
    GEAR.body.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Bugfahrwerk', short: 'Bugfahrwerk', cat: 'Fahrwerk', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.4, 0.8],
  text: 'Das Bugfahrwerk mit zwei Rädern lenkt das Flugzeug am Boden: über das Handrad (Tiller) bis ±70°, über die Pedale wenige Grad. Es fährt nach vorn in den Schacht unter dem Hauptdeck ein, so dass der Fahrtwind es im Notfall in die Verriegelung drückt. Weil die 747 so lang ist, sitzen die Piloten im Oberdeck rund 8,7 m über dem Boden und 2,3 m vor dem Bugrad; beim Abbiegen müssen sie weit über die Mittellinie hinausrollen.',
  facts: [['Räder', '2'], ['Reifen', '49 × 19.0-20'], ['Lenkung', 'Tiller ±70°, Pedale ±7°'], ['Einfahren', 'nach vorn'], ['Augpunkt', '8,7 m über Grund, 2,3 m vor dem Bugrad']],
  parts: ['Federbein', 'Lenkzylinder', 'Räder', 'Klappen']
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
  c.add(merge(L), mL, p.inner, 'Federbein mit Lenkung'); c.add(merge(CH), mC, p.inner, 'Kolbenstange'); c.add(merge(tires), mT, p.inner, 'Reifen'); c.add(merge(hubs), mH, p.inner, 'Felgen');
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Knickstrebe');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 7.0;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
  const mk = (xa, xb) => SIDES.map(side => {
    const yh = yOfZ((xa + xb) / 2, NLG_BAY.hz, false), q = pivot(c.g, V(xa, yh, NLG_BAY.hz * side), V(xb, yh, NLG_BAY.hz * side), side);
    const dg = gridGeo(stepsBy(xa, xb, 0.2), range(0, 1, 4), (x, f) => fpt(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false), 0.004), { flip: side > 0, uv: (x, f) => noseUV(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)), nrm: (x, f) => fnrm(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)) });
    c.add(dg, dm, q.inner, 'Schachtklappe'); c.add(dg, dmI, q.inner, 'Schachtklappe innen', { cast: false });
    return q;
  });
  GEAR.ndoors = mk(NLG_BAY.x0, XS); GEAR.ndoorsAft = mk(XS, NLG_BAY.x1);
})();
function poseGear(k) {
  const e = sstep(0, 1, 1 - k);                 // 0 = ausgefahren, 1 = eingefahren
  GEAR.main.forEach(p => setPivot(p, 1.52 * e * p.side));   // Flügelfahrwerk schwenkt nach innen in den Rumpfbauch
  GEAR.body.forEach(p => setPivot(p, -1.50 * e));            // Rumpffahrwerk schwenkt nach vorn
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
}
