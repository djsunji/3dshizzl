// Hubschrauber: R44 und H125 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js), Lage und Rotor aus der Rechnung.
// Der R44 dreht von oben gesehen gegen den Uhrzeigersinn (Heckrotor drückt nach rechts), der H125 im Uhrzeigersinn (nach links).
const HELIS = {}, HG = group(scene);
const HDAT = { r44: { eye: [1.18, 1.52, 0.29], tr: [-5.87, 1.93, -0.3] }, h125: { eye: [1.5, 1.95, 0.36], tr: [-6.05, 1.985, 0.4] } };
function makeHeli(k) { if (HELIS[k]) return HELIS[k]; const M = (k === 'r44' ? window.makeR44 : window.makeH125)(T, { low: COARSE }), g = group(HG), kipp = group(g); kipp.rotation.order = 'YZX'; kipp.add(M.ROOT); return (HELIS[k] = { M, g, kipp }); }
const HP0 = V(0, 0, 0); let rotA = 0, panT = 0; S.h = Object.assign(NEW(), { sl: 0, hk: 1, FL: 0, FR: 0, ph: '' });
const aus = () => S.kind === 'tilt' && !S.hand, lebt = () => !(FL && !S.hand && S.t >= FL.tEnd - 0.02 && ['rolled', 'tail', 'toppled'].includes(FL.end)) && !(S.hand && handOver === 'rolled');
function placeHeli(dt) {
  const h = S.h, H = makeHeli(S.heli), a = ART[S.heli], L = laengs(), an = aus() ? 0 : 1; for (const k in HELIS) HELIS[k].g.visible = k === S.heli;
  wP(h.z, h.y, 0, H.kipp.position); H.kipp.rotation.set(L ? 0 : h.rol, 0, L ? -h.rol : 0, 'YZX'); H.M.ROOT.position.set(0, -a.cg, L ? 0 : -S.zo); HP0.copy(H.kipp.position);
  if (lebt()) rotA += dt * 20 * an; const lift = clamp(h.T / (a.m * G), 0, 1.4), b = aus() ? 0 : h.b1;
  H.M.rotor((a.rot < 0 ? -1 : 1) * (aus() ? 0.4 : rotA), { nr: an * 100, lift, coll: h.coll, lon: L ? b : 0, lat: L ? 0 : b, ped: 0.12 * a.rot, cone: an ? 0.012 + 0.036 * lift : -0.02, blur: !an ? 0 : !lebt() ? 0.12 : S.view === 'pilot' ? 0.45 : 0.8, tt: rotA * 5.7 });
  H.M.lights(performance.now() / 1000, !!an, isDark()); H.g.updateMatrixWorld(true);
  if (H.M.panel && S.view === 'pilot' && performance.now() - panT > 90) { panT = performance.now(); H.M.panel({ eng: an * 100, rot: an * 100, V: 0, h: Math.max(0, h.hk), vs: h.vy, pit: L ? -h.rol / DEG : 0, rol: L ? 0 : h.rol / DEG, map: 12 + 15 * lift, coll: h.coll, lights: true }); }
}
const bodyPt = (p, out) => makeHeli(S.heli).M.ROOT.localToWorld((out || V(0, 0, 0)).set(...p));
const hubP = out => bodyPt([0, ART[S.heli].hub, 0], out);
// Richtung des Rotorschubs im Bild
function discN(out) { const w = S.h.rol + (aus() ? 0 : S.h.b1); return laengs() ? out.set(Math.sin(w), Math.cos(w), 0) : out.set(0, Math.cos(w), Math.sin(w)); }
const cabV = () => S.view === 'pilot', VERK = [];
