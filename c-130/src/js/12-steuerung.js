/* C-130H Hercules, Teil 12: Ruder und Klappen. Querruder, Höhenruder und Seitenruder, dazu die Fowlerklappen, die zuerst nach hinten fahren und dann nach unten drehen.
   setSurfaces(E): E.ail plus = Rolle nach rechts, E.elv plus = Hinterkante unten, E.rud plus = nach rechts, E.flap 0 bis 1 */
const P_AIL = part('ailerons', 'ctl'), P_FLAP = part('flaps', 'ctl'), P_ELV = part('elevators', 'ctl'), P_RUD = part('rudder', 'ctl'), P_TAB = part('trim-tabs', 'ctl');
const HINGE = { ail: [], flap: [], elv: [], rud: null };
(function () {
  const quer = (s, a, b) => s > 0 ? hinge(a, b, V(1, 0, 0)) : hinge(b, a, V(1, 0, 0)), tab3 = (h, pts, mat) => { const g = new T.Mesh(sweep(pts.concat([pts[0]]), 0.008, 5), mat || MAT.dark); g.geometry.applyMatrix4(h.inv); h.pivot.add(g); };
  [1, -1].forEach(s => {
    /* Klappen: innen und aussen, durch das innere Triebwerk nicht unterbrochen */
    FLAP.z.forEach(q => {
      const dh = z => FLAP.d(z), a = V(X(dh(q[0])), wingY(q[0], dh(q[0])), s * q[0]), b = V(X(dh(q[1])), wingY(q[1], dh(q[1])), s * q[1]), h = quer(s, a, b), zs = span(q[0], q[1], 10), nose = z => { const d = dh(z), r = wingT(z, wingC(z, d)) * 0.9; return r; };
      const R = zs.map(z => { const d0 = dh(z), d1 = WG.te(z), r = nose(z), p = []; for (let k = 0; k <= 16; k++) { const d = lerp(d0 + 0.12, d1, k / 16); p.push(V(X(d), wingY(z, d, 1) - (d < d0 + 0.44 * (d1 - d0) ? 0.012 : 0.001), s * z)); } for (let k = 16; k >= 0; k--) { const d = lerp(d0 + 0.12, d1, k / 16); p.push(V(X(d), wingY(z, d, -1), s * z)); } const y0 = wingY(z, d0 + 0.12); for (let k = 1; k < 8; k++) { const t = -PI / 2 - k / 8 * PI, rr = wingT(z, wingC(z, d0 + 0.12)); p.push(V(X(d0 + 0.12 + 0.12 * Math.cos(t)), y0 + rr * Math.sin(t), s * z)); } return p; });
      const m = new T.Mesh(loft(R, { solid: true, capA: 0, capB: 0, uvf: planUV, mats: (i, j) => j <= 16 ? 0 : 1 }), [MAT.top, MAT.low]); m.geometry.applyMatrix4(h.inv); h.pivot.add(m); P_FLAP.g.add(h.g); HINGE.flap.push(h.pivot);
      /* Kasten hinter dem Hinterholm, in dem die Klappe liegt, mit den Schienen */
      P_WING.g.add(new T.Mesh(surf((u, v) => { const z = lerp(q[0], q[1], u), d = FLAP.d(z) - 0.015; return V(X(d), lerp(wingY(z, d, -1), wingY(z, d, 1), v), s * z); }, 6, 1, { out: V(-1, 0, 0) }), MAT.bay));
      [0.12, 0.38, 0.64, 0.9].forEach(f => { const z = lerp(q[0], q[1], f), d = FLAP.d(z), y = wingY(z, d + 0.1, 1) - 0.05; P_FLAP.g.add(new T.Mesh(sweep([V(X(d - 0.05), y - 0.02, s * z), V(X(d + 0.35), y - 0.03, s * z), V(X(d + 0.72), y - 0.13, s * z)], 0.028, 6), MAT.dark)); });
    });
    /* Querruder */
    { const a = V(X(AIL.d(AIL.z[0]) + 0.08), wingY(AIL.z[0], AIL.d(AIL.z[0]) + 0.08), s * AIL.z[0]), b = V(X(AIL.d(AIL.z[1]) + 0.08), wingY(AIL.z[1], AIL.d(AIL.z[1]) + 0.08), s * AIL.z[1]), h = quer(s, a, b), m = wingSeg(s, span(AIL.z[0] + 0.01, AIL.z[1] - 0.01, 12), z => AIL.d(z) + 0.03, WG.te, 18); m.geometry.applyMatrix4(h.inv); h.pivot.add(m); const r = rod(a, b, 0.10, MAT.grey, 18, 0.06); r.applyMatrix4(h.inv); h.pivot.add(r); P_AIL.g.add(h.g); HINGE.ail.push([h.pivot, s]); }
    /* Höhenruder mit Trimmklappe */
    { const a = V(X(ST.h()), ST.y, s * 1.62), b = V(X(ST.h()), ST.y, s * 7.68), h = quer(s, a, b), m = stSeg(s, span(1.63, 7.67, 10), z => ST.h(z) + 0.03, ST.te); m.geometry.applyMatrix4(h.inv); h.pivot.add(m); const r = rod(a, b, 0.115, MAT.skin, 18, 0.05); r.applyMatrix4(h.inv); h.pivot.add(r); P_ELV.g.add(h.g); HINGE.elv.push(h.pivot); const e = z => ST.te(z) - 0.36; [1, -1].forEach(o => tab3(h, [[2.1, 0.36], [4.3, 0.36], [4.3, 0], [2.1, 0]].map(q => { const d = ST.te(q[0]) - q[1]; return V(X(d), ST.y + o * (stT(q[0], d) + 0.002), s * q[0]); }))); }
  });
  /* Seitenruder in einem Stück, unten mit Trimmklappe */
  { const a = V(X(FIN.h(5.24)), 5.24, 0), b = V(X(FIN.h(11.5)), 11.5, 0), h = hinge(a, b, V(1, 0, 0)), g = finSeg(span(5.26, 11.5, 14), y => FIN.h(y) + 0.03, FIN.te); g.applyMatrix4(h.inv); h.pivot.add(new T.Mesh(g, [MAT.finM])); const r = rod(a, b, 0.14, MAT.skin, 18, 0.06); r.applyMatrix4(h.inv); h.pivot.add(r); P_RUD.g.add(h.g); HINGE.rud = h.pivot; [1, -1].forEach(o => tab3(h, [[5.9, 0.42], [8.0, 0.42], [8.0, 0], [5.9, 0]].map(q => { const d = FIN.te(q[0]) - q[1]; return V(X(d), q[0], o * (finT(q[0], d) + 0.002)); }))); }
  /* Trimmklappen als eigene Fläche zum Antippen */
  [1, -1].forEach(s => { const pv = HINGE.elv[s > 0 ? 0 : 1], h = pv.parent, g = surf((u, v) => { const z = lerp(2.1, 4.3, u), d = ST.te(z) - 0.36 * (1 - v); return V(X(d), ST.y + stT(z, d) + 0.004, s * z); }, 6, 2, { out: V(0, 1, 0) }); h.updateMatrix(); const o = new T.Group(); o.position.copy(h.position); o.quaternion.copy(h.quaternion); const p2 = new T.Group(); o.add(p2); g.applyMatrix4(h.matrix.clone().invert()); p2.add(new T.Mesh(g, MAT.radome)); P_TAB.g.add(o); pv.userData.tab = p2; });
})();
function setSurfaces(E) {
  HINGE.ail.forEach(q => { q[0].rotation.z = -q[1] * E.ail * D2R; }); HINGE.elv.forEach(p => { p.rotation.z = E.elv * D2R; if (p.userData.tab) p.userData.tab.rotation.z = E.elv * D2R; }); HINGE.rud.rotation.z = E.rud * D2R;
  const f = E.flap, a = sstep(0, 0.62, f); HINGE.flap.forEach(p => { p.position.set(-0.62 * a, -0.10 * a - 0.10 * f, 0); p.rotation.z = 36 * D2R * Math.pow(f, 1.25); });
}
