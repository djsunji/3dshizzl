// Hubschrauber aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js): R44, H125, H145, UH-60L. Lage aus der Zeitreihe von 05-rechnen.js.
const MAKE = { r44: () => window.makeR44, h125: () => window.makeH125, h145: () => window.makeH145, uh60: () => window.makeUH60 };
const EYE = { r44: [1.18, 1.52, 0.29], h125: [1.5, 1.95, 0.36], h145: [1.62, 1.84, 0.42], uh60: [3.75, 2.05, 0.5] };
// Mitte der Länge D (Rotorspitze vorn bis Heckrotor hinten) gegenüber dem Rotormast: so weit wird das Modell nach vorn geschoben
const HELIS = {}, HG = group(scene);
function makeHeli(k) {
  if (HELIS[k]) return HELIS[k];
  const M = MAKE[k]()(T, { low: COARSE }), g = group(HG), kipp = group(g, [0, 1.5, 0]); M.ROOT.position.set(HELI[k].D / 2 - HELI[k].RD / 2, -1.5, 0); kipp.add(M.ROOT); return (HELIS[k] = { M, g, kipp });
}
let rotA = 0;
function placeHeli(dt) {
  const h = S.st, H = makeHeli(S.heli); for (const k in HELIS) HELIS[k].g.visible = k === S.heli && S.kind !== 'none' && !inCab(S.view);   // im Pilotenbild ohne Kabine: Instrumentenbrett und Türpfosten verdecken sonst Platz und Lichter
  H.g.position.set(h.x, h.h, h.z); H.g.rotation.set(0, -h.psi, 0); H.kipp.rotation.set(h.rol, 0, h.pt);
  rotA += dt * 21 * h.nr / 100; const air = h.h > 0.05, lift = air ? 1 : 0.15; H.M.rotor(rotA, { nr: h.nr, lift, coll: air ? 0.55 : 0.12, lon: clamp(-h.pt * 1.5, -0.8, 0.8), lat: 0, cone: 0.045 * lift, blur: 0.6 });
  H.M.lights(performance.now() / 1000, h.nr > 5, isDark());
}
const heliP = () => V(S.st.x, S.st.h + 1.8, S.st.z);
