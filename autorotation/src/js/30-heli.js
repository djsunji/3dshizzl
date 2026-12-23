// Hubschrauber: R44 aus dem Vollmodell des Repos (gemeinsam/heli-auszug.js), Lage, Rotor und Instrumente aus der Rechnung.
// Der Rotor dreht von oben gesehen gegen den Uhrzeigersinn: das Blatt rechts läuft vor.
const HG = group(scene), KIPP = group(HG); KIPP.rotation.order = 'YZX';
const HM = window.makeR44(T, { low: COARSE }); KIPP.add(HM.ROOT);
const HD = { hub: [0, 3.15, 0], tr: [-5.87, 1.93, -0.3], eye: [1.18, 1.52, 0.29] };
const HP0 = V(0, 0, 0);                                                              // Schwerpunkt im Bild
let rotA = 0, panT = 0;
const lebt = () => !(FL && !S.hand && S.t >= FL.tEnd - 0.02 && ['crash', 'stall'].includes(FL.end));   // Aufschlag: Bild steht
function placeHeli(dt) {
  const h = S.h; KIPP.position.set(h.x + OFF[0], h.h + HK.cg, h.z + OFF[1]); KIPP.rotation.set(h.rol, -h.psi, h.pit, 'YZX'); HM.ROOT.position.set(0, -HK.cg, 0); HP0.copy(KIPP.position);
  if (lebt()) rotA += dt * 21 * h.nr / 100;
  const lift = clamp(h.g, 0, 1.6);
  HM.rotor(rotA, { nr: h.nr, lift, coll: h.coll, lon: h.a1, lat: h.b1, ped: h.ped, cone: Math.min(0.3, 0.012 + 0.036 * lift * Math.pow(102 / Math.max(40, h.nr), 2)), blur: !lebt() || h.nr < 55 ? 0.1 : S.disc ? 0.25 : S.view === 'pilot' ? 0.45 : 0.85, tt: rotA * 5.7 });
  HM.lights(performance.now() / 1000, true, isDark()); HG.updateMatrixWorld(true);
  if (HM.panel && S.view === 'pilot' && performance.now() - panT > 90) { panT = performance.now(); HM.panel({ eng: h.ne, rot: h.nr, V: iasKt(h) * KTM, h: h.h, vs: h.vy, pit: h.pit / DEG, rol: h.rol / DEG, map: h.ne > 60 ? 12 + 15 * clamp(h.P / Math.max(1, h.Pm), 0, 1.1) : 29, coll: h.coll, lights: true }); }
}
const bodyPt = (a, out) => HM.ROOT.localToWorld((out || V(0, 0, 0)).set(...a));
const hubP = out => bodyPt(HD.hub, out);
// Richtung des Rotorschubs im Bild (Neigung von Rumpf und Rotorebene)
function discN(out) { const h = S.h, tf = -h.pit + h.a1, tr = h.rol + h.b1, c = Math.cos(h.psi), s = Math.sin(h.psi), f = Math.sin(tf), r = Math.sin(tr); return out.set(f * c - r * s, Math.sqrt(Math.max(0.05, 1 - f * f - r * r)), f * s + r * c).normalize(); }
const cabV = () => S.view === 'pilot';
