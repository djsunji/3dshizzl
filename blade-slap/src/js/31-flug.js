// Hubschrauber stellen: im stetigen Flug aus der Einstellung, im Anflug, in der Kurve und im Überflug aus dem Zeitlauf.
// w: Stellung der Blätter für stellen() aus rotorkoepfe/30-koepfe.js
let PSI = 0.6, W0 = null, XF = 0, H0 = null, CN = null;                                // Drehwinkel, Blattstellung, Weg über Grund, Zustand im Zeitlauf, Rotorzustand im Bild
const HC = V(0, 0, 0), NG = group(scene), ALT = 160;                                  // Nabe im Bild; NG liegt in der Nabe, y = Rotorwelle
function placeAll() {
  for (const k in KOPFE) if (k !== S.head) KOPFE[k].g.visible = false;
  const o = makeKopf(S.head), H = o.H; o.U.uCut.value = 1e6; o.g.visible = true; const cg = o.G.hub - H.h; let x = 0, y = ALT, z = 0, pit = 0, rol = 0, hd = 0;
  if (disc()) { CN = rotorNow(); pit = -(CN.al - CN.a); rol = S.bank * DEG; x = ((XF + 500) % 3200) - 500; H0 = null; }
  else { H0 = stateAt(FL, S.t); CN = zustand(H, { kt: Math.round(H0.V / KTM), fpm: rund(-H0.w * FPM, 10), dec: H0.a / KTM, bank: H0.rol / DEG, T: S.T }); CN.q = H0; CN.u = null; x = H0.x; y = H0.h; z = H0.z; pit = H0.pit; rol = H0.rol; hd = H0.hd; }
  o.g.position.set(x, y, z); o.g.rotation.y = -hd; o.kipp.position.set(0, cg, 0); o.kipp.rotation.set(rol, 0, pit, 'YZX'); o.M.ROOT.position.set(0, -cg, 0); o.M.heck(PSI); o.M.lights(performance.now() / 1000, true);
  const n = H.N, th0 = 0.15 + 0.02 * (CN.n - 1), ts = -0.35 * CN.mu, w = W0 = { psi: PSI, b: [], z: [], th: [], t0: th0, tc: 0.03, ts, droop: 0 }; for (let i = 0; i < n; i++) { const p = PSI + i * TAU / n; w.b[i] = CN.b0; w.z[i] = 0; w.th[i] = th0 + 0.03 * Math.cos(p) + ts * Math.sin(p); }
  o.g.updateMatrixWorld(true); stellen(o, w); o.g.updateMatrixWorld(true); nabe(o, HC);
  NG.position.copy(HC); o.M.ROOT.getWorldQuaternion(NG.quaternion); NG.quaternion.multiply(_qa.setFromAxisAngle(_na.set(0, 0, 1), o.G.tilt)); NG.updateMatrixWorld(true);
}
const ngP = (v, out) => NG.localToWorld((out || V(0, 0, 0)).copy(v));
// Punkt auf der Scheibe im System der Nabe: Azimut p, Radius r (m), Höhe y; Wirbelpunkt aus wirbel()
const azV = (p, r, y) => V(-Math.cos(p) * r, y || 0, HX().dir * Math.sin(p) * r);
const auf = (p, r, dy) => azV(p, r, r * CN.b0 + (dy || 0));
const wV = (q, out) => (out || V(0, 0, 0)).set(-q.X * HX().R, q.Z * HX().R, HX().dir * q.Y * HX().R);
const seite = p => { const s = Math.sin(p); return s > 0 ? (HX().dir > 0 ? 'right' : 'left') : (HX().dir > 0 ? 'left' : 'right'); };
