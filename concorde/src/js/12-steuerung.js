/* Concorde, Teil 12: Steuerflächen. Je Seite drei Elevons (Höhen- und Querruder in einem) und ein Seitenruder aus zwei Teilen; Klappen und Höhenleitwerk fehlen.
   Unter jedem Ruder sitzt sein Stellantrieb in einer Verkleidung. setSurfaces(E): E.elv von links aussen nach rechts aussen, plus = Hinterkante unten; E.rud plus = nach rechts. */
const P_ELI = part('inner-elevons', 'ctl'), P_ELO = part('outer-elevons', 'ctl'), P_RUD = part('rudder', 'ctl'), P_FAIR = part('actuator-fairings', 'ctl');
const HINGE = { elv: [], rud: [] }, ELEV = [[1.40, 4.19, 2], [6.93, 9.27, 1], [9.295, 12.70, 0]];
(function () {
  [1, -1].forEach(s => ELEV.forEach(q => {
    /* Drehachse quer von links nach rechts, damit das Vorzeichen auf beiden Seiten gleich ist */
    const a = V(X(HD), wingY(q[0], HD), s * q[0]), b = V(X(HD), wingY(q[1], HD), s * q[1]), h = s > 0 ? hinge(a, b, V(1, 0, 0)) : hinge(b, a, V(1, 0, 0)), zs = span(q[0], q[1], 10), m = wingSeg(s, zs, () => HD + 0.03, WG.te), P = q[2] === 2 ? P_ELI : P_ELO;
    m.geometry.applyMatrix4(h.inv); h.pivot.add(m); P.g.add(h.g); HINGE.elv.push([h.pivot, s < 0 ? q[2] : 5 - q[2]]); const r = rod(a, b, 0.10, MAT.grey, 18); r.scale.x = r.scale.z = 1; r.applyMatrix4(h.inv); h.pivot.add(r);
    /* Verkleidung des Stellantriebs unter dem Flügel */
    const z = (q[0] + q[1]) / 2, y = d => wingY(z, d, -1); P_FAIR.g.add(new T.Mesh(sweep(span(43.4, 46.0, 18).map(d => V(X(d), y(Math.min(d, 45.6)) + 0.02, s * z)), u => 0.02 + 0.13 * Math.pow(Math.sin(PI * Math.min(1, u * 1.02)), 0.6), 14), MAT.grey));
  }));
  /* Seitenruder: unten und oben, die Achse steht fast senkrecht */
  [[6.66, 9.60], [9.86, 11.97]].forEach(q => { const a = V(X(FIN.h(q[0])), q[0], 0), b = V(X(FIN.h(q[1])), q[1], 0), h = hinge(a, b, V(1, 0, 0)), g = finSeg(span(q[0], q[1], 10), y => FIN.h(y) + 0.03, FIN.te); g.applyMatrix4(h.inv); h.pivot.add(new T.Mesh(g, MAT.finM)); const r = rod(a, b, 0.105, MAT.finM.map ? MAT.blueP = MAT.blueP || M(COL.blue, { roughness: 0.4 }) : MAT.skin, 18, 0.06); r.applyMatrix4(h.inv); h.pivot.add(r); P_RUD.g.add(h.g); HINGE.rud.push(h.pivot); });
})();
function setSurfaces(E) { HINGE.elv.forEach(q => { q[0].rotation.z = E.elv[q[1]] * D2R; }); HINGE.rud.forEach(p => { p.rotation.z = E.rud * D2R; }); }
