// Hubschrauber stellen: im stetigen Flug aus dem gerechneten Rotor, beim Anfahren und im Anflug aus dem Zeitlauf.
// w: Stellung der Blätter für stellen() aus rotorkoepfe/30-koepfe.js
let PSI = 0.6, W0 = null, XF = 0, H0 = null;                                          // Drehwinkel, Blattstellung, Weg über Grund, Zustand im Zeitlauf
const HC = V(0, 0, 0), NG = group(scene), ALT = 160;                                  // Nabe im Bild; NG liegt in der Nabe, y = Rotorwelle
// Schlagwinkel im Bild: Konus echt, Neigung der Scheibe mit S.ex vergrössert
const betaB = (c, p) => c.b0 + S.ex * (c.bc * Math.cos(p) + c.bs * Math.sin(p));
let CN = null;                                                                       // Rotorzustand, der gerade zu sehen ist
function zeitRotor(h) { const H = HD.r44, V1 = h.ias * KTM, q = V1 / (H.om * H.R), lam = h.vi / (H.om * H.R), d = drees(q, lam); return { H, V: V1, vt: H.om * H.R, mu: q, b0: 0.052 * h.gz, bc: -h.A, bs: h.B, th0: h.coll, tc: 0, ts: 0, vi: h.vi, Vz: 0, kx: d.kx, ky: d.ky, A: h.A, B: h.B, chi: d.chi }; }
function wOf(c) { const n = c.H.N, w = { psi: PSI, b: [], z: [], th: [], t0: c.th0, tc: c.tc, ts: c.ts, droop: 0 }; for (let i = 0; i < n; i++) { const p = PSI + i * TAU / n; w.b[i] = betaB(c, p); w.z[i] = 0; w.th[i] = c.th0 + c.tc * Math.cos(p) + c.ts * Math.sin(p); } return w; }
function placeAll() {
  for (const k in KOPFE) if (k !== S.head) KOPFE[k].g.visible = false;
  const o = makeKopf(S.head), H = o.H; o.U.uCut.value = 1e6; o.g.visible = true; const cg = o.G.hub - H.h; let x = 0, y = ALT, z = 0, pit = 0, rol = 0;
  if (disc()) { CN = rotorNow(); const al = 0.5 * RHO0 * CN.V * CN.V * H.f / CN.W; pit = -Math.min(0.14, al); x = ((XF + 500) % 3200) - 500; H0 = null; }
  else { H0 = stateAt(FL, S.t); CN = zeitRotor(H0); x = H0.x; y = H0.h; z = H0.z; pit = H0.pit; rol = H0.rol; const v = sstep(10, 13, H0.ias) * (1 - sstep(17, 21, H0.ias)); if (S.play && v > 0) { y += 0.012 * v * Math.sin(performance.now() * 0.075); rol += 0.004 * v * Math.sin(performance.now() * 0.061); } }   // Zittern durch die Querströmung
  o.g.position.set(x, y, z); o.kipp.position.set(0, cg, 0); o.kipp.rotation.set(rol, 0, pit, 'YZX'); o.M.ROOT.position.set(0, -cg, 0); o.M.heck(PSI); o.M.lights(performance.now() / 1000, true);
  W0 = wOf(CN); o.g.updateMatrixWorld(true); stellen(o, W0); o.g.updateMatrixWorld(true); nabe(o, HC);
  NG.position.copy(HC); o.M.ROOT.getWorldQuaternion(NG.quaternion); NG.quaternion.multiply(_qa.setFromAxisAngle(_na.set(0, 0, 1), o.G.tilt)); NG.updateMatrixWorld(true);
}
const ngP = (v, out) => NG.localToWorld((out || V(0, 0, 0)).copy(v));
// Punkt auf der Scheibe im System der Nabe: Azimut p, Radius r (m), Höhe y
const azV = (p, r, y) => V(-Math.cos(p) * r, y || 0, HX().dir * Math.sin(p) * r);
const auf = (p, r, dy) => { const b = betaB(CN, p); return azV(p, r * Math.cos(b), r * Math.sin(b) + (dy || 0)); };
const psiFest = () => S.ps === null ? PSI : S.ps;                                     // Azimut für Schnitt und Diagramme
const seite = p => { const s = Math.sin(p); return s > 0 ? (HX().dir > 0 ? 'right' : 'left') : (HX().dir > 0 ? 'left' : 'right'); };
