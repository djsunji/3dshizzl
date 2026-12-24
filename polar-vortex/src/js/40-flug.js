// Reiter Flight: der Grosskreis London – New York im Strahlstrom, mit dem A321neo (stark vergrössert).
const ROUTE = tubes(3.4); gG.add(ROUTE); ROUTE.renderOrder = 8; const FKM = 10.8; let routeK = 0; const rtP = u => P3(...PV.gc(PV.LHR, PV.JFK, u), FKM);
function drawRoute() { if (routeK) return; routeK = 1; const p = [...Array(81)].map((_, i) => rtP(i / 80)); tubeGeo([{ p, c: '#ffffff', a: 0.95 }, { p: [P3(...PV.LHR, 0), p[0]], c: '#ffffff', a: 0.6 }, { p: [P3(...PV.JFK, 0), p[80]], c: '#ffffff', a: 0.6 }], ROUTE.geometry); }
const gPL = new T.Group(); gG.add(gPL); const _bx = new T.Matrix4();
// Flugzeug auf der Strecke (Flight) oder am Höhenmast (Vortex)
function placePlane(at, dt, now) {
  const P = plane('a321'); if (P.g.parent !== gPL) gPL.add(P.g); P.g.visible = true; P.g.position.set(0, 0, 0); P.g.rotation.set(0, 0, 0); let p, x; if (at === 'mast') { p = P3(MLON, MLAT, 11); x = V(0, 0, 0).crossVectors(northV(MLON, MLAT), p).normalize(); p.addScaledVector(x, 5); P.g.scale.setScalar(5 / P.len); } else { const w = S.dir === 'west', u = w ? at : 1 - at, e = w ? 0.004 : -0.004; p = rtP(clamp(u, 0.005, 0.995)); x = rtP(clamp(u, 0.005, 0.995) + e).sub(p); P.g.scale.setScalar(5.6 / P.len); }
  const up = p.clone().normalize(); x.addScaledVector(up, -x.dot(up)).normalize(); const z = V(0, 0, 0).crossVectors(x, up).normalize(); gPL.position.copy(p).addScaledVector(up, 0.8); gPL.quaternion.setFromRotationMatrix(_bx.makeBasis(x, up, z)); planeLife(P, dt, now);
}
