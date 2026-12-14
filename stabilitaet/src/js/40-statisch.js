// Statische Stabilität: die A321neo im Schwerpunkt gelagert, um eine Achse drehbar, im Wind (Luftpunkte). Nach der Störung
// zeigen Pfeile die zusätzliche Kraft (Auftrieb am Neutralpunkt, Seitenkraft am Seitenleitwerk und am Rumpf, Auftrieb an der
// tiefen und der hohen Fläche) und das Moment um den Schwerpunkt: grün zurück, rot weiter weg.
let STN = null;
function staticRebuild() { STN = staticSim(cfgNow(), S.axis); }
const _e = new T.Euler(0, 0, 0, 'YZX');
// Lage des Flugzeugs: Euler-Winkel φ (um x), −ψ (um y), θ (um z) in der Reihenfolge Gieren, Nicken, Rollen
function setAttitude(obj, th, ph, ps) { obj.rotation.set(ph, -ps, th, 'YZX'); }
// Punkt im Flugzeug (Schwerpunkt = Ursprung) in die Welt
const _w = V(0, 0, 0);
function body(x, y, z, out) { return (out || V(0, 0, 0)).set(x, y, z).applyEuler(AC_G.rotation).add(AC_G.position); }

/* ---------- Relativer Wind: Stromlinien mit wandernden Punkten (beim Rollen mit dem Schiebewinkel von der Seite) ---------- */
const FLOW_L = [];
for (const y of [-9, 8, 14]) for (const z of [-24, -11, 11, 24]) FLOW_L.push([y, z]);
for (const z of [-31, 31]) FLOW_L.push([1, z]);
const flowPts = flowTubes(2.6, 1.6); flowPts.material.uniforms.uB.value = 0.06; scene.add(flowPts);
let flowB = null;
function placeFlow(dt, beta) {
  flowPts.visible = S.flow && S.mode === 'static';
  if (!flowPts.visible) return;
  flowPts.material.uniforms.uT.value += dt;
  if (flowB !== null && Math.abs(flowB - beta) < 0.002) return; flowB = beta;
  const cb = Math.cos(beta), sb = Math.sin(beta), dk = TH === THEME.dark, c = dk ? '#8fc3ff' : '#2f6fd6';
  // Wind kommt von vorn (+x) und beim Schieben von der Seite: Richtung (−cosβ, 0, −sinβ)
  // je Linie drei Stücke: einblenden, voll, ausblenden; Längen in ganzen Punktabständen, damit die Punkte durchlaufen
  const A = dk ? 0.75 : 0.6, L = [];
  FLOW_L.forEach(([y, z]) => {
    const a = V(70 * cb - z * sb, y, 70 * sb + z * cb), d = V(-cb, 0, -sb), at = s => a.clone().addScaledVector(d, s);
    L.push({ p: seg(at(0), at(35), 4), c, a: 0, a1: A, dash: 4 }, { p: seg(at(35), at(105), 4), c, a: A, dash: 8 }, { p: seg(at(105), at(140), 4), c, a: A, a1: 0, dash: 4 });
  });
  tubeGeo(L, flowPts.geometry);
}
themeHooks.push(() => { flowB = null; });

/* ---------- Bild der statischen Vorführung zur Zeit S.t ---------- */
const SMOM = 6;                       // Radius des Momentenbogens
function staticPlace(dt) {
  if (!STN) return;
  const a = sampleArr(STN, STN.ang, S.t), m = sampleArr(STN, STN.mom, S.t), b = S.axis === 'roll' ? sampleArr(STN, STN.slip, S.t) : 0;
  AC_G.position.set(0, 0, 0);
  if (S.axis === 'pitch') setAttitude(AC_G, a, 0, 0); else if (S.axis === 'yaw') setAttitude(AC_G, 0, 0, a); else setAttitude(AC_G, 0, a, 0);
  AC_G.updateMatrixWorld(true);
  placeFlow(dt, b);
  hideArrows();
  if (!S.arrows) return;
  // Moment: Farbe nach Richtung gegenüber dem Ausschlag (zurück = grün)
  const back = Math.sign(m) === -Math.sign(a) && Math.abs(m) > 1e-4, none = Math.abs(m) < 1e-3 || Math.abs(a) < 0.2 * DEG;
  const col = none ? C.grey : back ? C.green : C.red, size = clamp(Math.abs(m) * 7, 0.3, 1.6) * (none ? 0 : 1), dir = Math.sign(m) || 1;
  const k = clamp(Math.abs(a) / (5 * DEG), 0, 2.2);           // Grösse der Kräfte nach dem Ausschlag
  if (S.axis === 'pitch') {
    // zusätzlicher Auftrieb am Neutralpunkt (senkrecht zum Wind, also senkrecht in der Welt)
    // am Flügel auf der Seite der Kamera, auf der Höhe des Neutralpunkts
    const xn = xOfMac(neutralPt(S.tail)) - cgX(), L = 6 * k, up = Math.sign(a), p = body(xn, (A321 ? A321.WY0 : 2.27) + 0.35 - Y_AX + (up < 0 ? L : 0), 4.5);
    if (L > 0.15) aMain.set(p, V(0, up, 0), L);
    if (size > 0) arcAround(V(0, 0, 0), V(0, 0, 1), V(0, 1, 0), SMOM, -dir * size / 2, dir * size, col);
  } else if (S.axis === 'yaw') {
    // Seitenkraft am Seitenleitwerk (zurück) und am Rumpf vorne (weiter weg)
    const fin = cnbParts(cfgNow());
    const fF = fin[1][1] / 0.21, fN = 0.07 / 0.21, side = V(0, 0, Math.sign(a));
    const fs = Math.sqrt(S.fin / 100), pf = body(stn(40.3) - cgX(), 5.4 + 3.2 * fs - Y_AX, 0), pn = body(stn(5) - cgX(), 2.4, 0);
    if (k * fF > 0.03) aMain.set(pf, side, 6 * k * fF);
    if (k > 0.03) aSecond.set(pn, side, 6 * k * fN);
    if (size > 0) arcAround(V(0, 0, 0), V(0, -1, 0), V(1, 0, 0), SMOM + 10, -dir * size / 2, dir * size, col);
  } else {
    // Schiebewinkel: Wind von der Seite der tiefen Fläche; zusätzlicher Auftrieb an der tiefen, weniger an der hohen Fläche
    const sd = Math.sign(a) || 1, tipL = tipPos(sd, V(0, 0, 0)), tipH = tipPos(-sd, V(0, 0, 0));
    const pl = body(tipL.x + 2, tipL.y, tipL.z * 0.8), ph = body(tipH.x + 2, tipH.y, tipH.z * 0.8);
    const kb = clamp(Math.abs(b) / (4 * DEG), 0, 2.2), up = V(0, 1, 0).applyEuler(AC_G.rotation);
    const dl = -coeffs(cfgNow()).Clb / 0.1 * Math.sign(b) * sd;   // > 0: die tiefe Fläche bekommt mehr Auftrieb
    if (kb > 0.04) {
      aWind.set(V(14, 6, sd * 30), V(-0.45, 0, -sd).normalize(), 9 * clamp(kb, 0.5, 1.3));
      if (Math.abs(dl) > 0.05) { aMain.set(pl, up.clone().multiplyScalar(Math.sign(dl)), 4 * kb * Math.min(2, Math.abs(dl))); aSecond.set(ph, up.clone().multiplyScalar(-Math.sign(dl)), 3 * kb * Math.min(2, Math.abs(dl))); }
    }
    if (size > 0) arcAround(V(6, 0, 0), V(1, 0, 0), V(0, 1, 0), SMOM + 1, -dir * size / 2, dir * size, col);
  }
}
