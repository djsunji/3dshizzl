// Hubschrauber: R44 und H125 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js), Lage und Rotor aus der Rechnung.
// Der R44 dreht von oben gesehen gegen den Uhrzeigersinn, der H125 im Uhrzeigersinn (gleiche Zahlen, gespiegelt).
const HELIS = {}, HG = group(scene);
const HDAT = { r44: { n: 'R44', hub: [0, 3.15, 0], tr: [-5.87, 1.93, -0.3], R: 5.03, Rt: 0.737, eye: [1.18, 1.52, 0.29] }, h125: { n: 'H125', hub: [0, 3.3, 0], tr: [-6.05, 1.985, 0.4], R: 5.35, Rt: 0.93, eye: [1.5, 1.95, 0.36] } };
function makeHeli(k) {
  if (HELIS[k]) return HELIS[k];
  const M = (k === 'r44' ? window.makeR44 : window.makeH125)(T, { low: COARSE }), g = group(HG), kipp = group(g); kipp.rotation.order = 'YZX'; kipp.add(M.ROOT);
  return (HELIS[k] = { M, g, kipp });
}
const HP0 = V(0, 0, 0), PIV = V(0, 0, 0);                                            // Schwerpunkt im Bild, Drehpunkt beim Überrollen
let rotA = 0, panT = 0;
const lebt = () => !(FL && !S.hand && S.t >= FL.tEnd - 0.02 && ['rolled', 'bump'].includes(FL.end));   // Blätter getroffen: Bild steht
function placeHeli(dt) {
  const h = S.h, H = makeHeli(S.heli), D = HDAT[S.heli], o = off0(); for (const k in HELIS) HELIS[k].g.visible = k === S.heli;
  const roll = S.kind === 'roll' && !S.hand, py = roll ? 0 : HK.cg, pz = roll ? (mir() ? -1 : 1) * HK.spur : 0;
  H.kipp.position.set(h.x + o[0], h.h + py, (roll ? 0 : h.z) + o[1] + pz); H.kipp.rotation.set(h.rol, -h.psi, h.pit, 'YZX'); H.M.ROOT.position.set(0, -py, -pz);
  HP0.set(h.x + o[0], h.h + HK.cg, (roll ? 0 : h.z) + o[1]); PIV.set(H.kipp.position.x, 0, H.kipp.position.z);
  const langsam = S.view === 'hub' ? 0.16 : 1; if (lebt()) rotA += dt * 21 * h.nr / 100 * langsam;
  const lift = clamp(h.g, 0, 1.6), z = { nr: h.nr, lift, coll: h.coll, lon: h.a1, lat: h.b1, ped: mir() ? h.ped : h.ped, cone: 0.012 + 0.036 * lift * Math.pow(102 / Math.max(60, h.nr), 2), blur: S.view === 'hub' || !lebt() ? 0.1 : S.disc ? 0.25 : S.view === 'pilot' ? 0.45 : 0.85, tt: rotA * 5.7 };
  H.M.rotor(mir() ? -rotA : rotA, z); H.M.lights(performance.now() / 1000, true, isDark()); H.g.updateMatrixWorld(true);
  if (H.M.panel && S.view === 'pilot' && performance.now() - panT > 90) { panT = performance.now(); H.M.panel({ eng: h.nr, rot: h.nr, V: iasKt(h) * KTM, h: h.h, vs: h.vy, pit: h.pit / DEG, rol: h.rol / DEG, map: 12 + 15 * clamp(h.P / Math.max(1, h.Pm), 0, 1.1), coll: h.coll, lights: true }); }
}
const _hv = V(0, 0, 0);
const bodyPt = (a, out) => { const H = makeHeli(S.heli); return H.M.ROOT.localToWorld((out || V(0, 0, 0)).set(...a)); };
const hubP = out => bodyPt(HDAT[S.heli].hub, out);
const heliP = () => HP0.clone();
// Richtung des Rotorschubs im Bild (Neigung von Rumpf und Rotorebene)
function discN(out) { const h = S.h, tf = -h.pit + h.a1, tr = h.rol + h.b1, c = Math.cos(h.psi), s = Math.sin(h.psi), f = Math.sin(tf), r = Math.sin(tr); return out.set(f * c - r * s, Math.sqrt(Math.max(0.05, 1 - f * f - r * r)), f * s + r * c).normalize(); }
