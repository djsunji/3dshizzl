// Dejans Cessna 172 (aus cessna-172/src/js, siehe instrumente/src/c172-auszug.js) mit Auftrieb je Flügel, Gewicht,
// Anströmung im Trudeln und der Spur der Flugbahn.
const ACG = group(scene);                    // Ort (Schwerpunkt), dreht nicht
const ATT = group(ACG);                      // Lage: Kurs, Längsneigung, Querlage (Reihenfolge YZX)
ATT.rotation.order = 'YZX';
let C1 = null, PROP = null;
const CG = V(-1.0, 0.45, 0);                 // Schwerpunkt im Modell (x vorn ab Brandschott, y oben, z rechts)
try {
  C1 = makeC172(T);
  const r = C1.root; r.rotation.set(0, 0, 0);
  r.traverse(o => { if (o.isMesh) o.castShadow = false; if (o.userData && o.userData.part) o.userData = {}; });
  const seats = r.getObjectByName('seats'); if (seats) seats.visible = true;
  r.position.copy(CG).negate();
  ATT.add(r);
  const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null;
} catch (e) { console.error('C172', e); }
function surfaces(c) { if (C1 && C1.setSurfaces) try { C1.setSurfaces(Object.assign({ flap: 0, roll: 0, pitch: 0, yaw: 0, trim: 0, doors: 0 }, c)); } catch (e) { console.warn(e); } }

/* ---------- Kräfte: Auftrieb je Flügel (1 g = halbes Gewicht je Flügel), Gewicht ---------- */
const LW = 2.3;                              // Länge für 1 g je Flügel (m)
const WING_AT = z => V(-1.06 - CG.x, 1.02 - CG.y, z);
const liftL = arrow('#1d6fe0', 0.07), liftR = arrow('#1d6fe0', 0.07);
ATT.add(liftL); ATT.add(liftR);
const weightA = arrow('#334155', 0.08); ACG.add(weightA);
// Anströmung im Trudeln: an jeder Flügelspitze ein Pfeil im Anstellwinkel des Flügels
const windL = arrow('#e8590c', 0.09), windR = arrow('#e8590c', 0.09);
ATT.add(windL); ATT.add(windR);
const UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const liftCol = new T.Color();
function setForces(p) {
  const show = S.mode !== 'spin', n = p.n;
  for (const [a, z] of [[liftL, -2.7], [liftR, 2.7]]) {
    const base = WING_AT(z);
    a.set(base, n >= 0 ? UP : DOWN, Math.max(0.02, Math.abs(n) * LW));
    a.visible = show && Math.abs(n) > 0.03;
  }
  const col = p.warn === 'ult' || p.warn === 'limit' ? '#e0364b' : p.warn === 'stall' ? '#7c3aed' : '#1d6fe0';
  liftCol.set(col); for (const a of [liftL, liftR]) { a.userData.mat.color.copy(liftCol); a.userData.mat.emissive.copy(liftCol); }
  weightA.set(V(0, 0, 0), DOWN, LW * 2); weightA.visible = show;
  // Im Trudeln (nach links) hat der abwärts gehende linke Flügel den grösseren Anstellwinkel
  const spin = S.mode === 'spin' && !F.spiral && p.t > 4.6 && p.t < 19.4;
  windL.visible = windR.visible = spin;
  if (spin) {
    const d = 9 * clamp(-p.om / 2.1, 0, 1);
    for (const [a, z, s] of [[windL, -4.6, 1], [windR, 4.6, -1]]) {
      const al = (p.aoa + s * d) * DEG, dir = V(-Math.cos(al), Math.sin(al), 0), le = V(-0.65 - CG.x + 0.1, 0.95 - CG.y, z);
      a.set(le.clone().addScaledVector(dir, -5.4), dir, 5.0);
    }
  }
}

/* ---------- Spur: ganze Bahn blass, geflogener Teil kräftig ---------- */
const PATH_ALL = tubes(1.6), PATH_DONE = tubes(3.2);
scene.add(PATH_ALL); scene.add(PATH_DONE);
function buildPath(F) {
  const P = F.pts.filter((_, i) => i % 3 === 0).map(p => V(p.x, p.y, p.z));
  tubeGeo([{ p: P, c: TH === THEME.dark ? '#9fb8dc' : '#ffffff', a: 0.55 }], PATH_ALL.geometry);
  PATH_DONE.geometry.setDrawRange(0, 0);
}
let pathT = -1;
function updPath(F, t) {
  if (Math.abs(t - pathT) < 0.08) return; pathT = t;
  const k = Math.floor(t / DT), P = [];
  for (let i = 0; i <= k && i < F.pts.length; i += 3) { const p = F.pts[i]; P.push(V(p.x, p.y, p.z)); }
  const c = at(F, t); P.push(V(c.x, c.y, c.z));
  if (P.length < 2) { PATH_DONE.visible = false; return; }
  PATH_DONE.visible = true;
  tubeGeo([{ p: P, c: '#d6246e', a: 0.15, a1: 0.95 }], PATH_DONE.geometry);
}

/* ---------- Flugzeug an den Ort und in die Lage der Bahn setzen ---------- */
let propA = 0;
function placeAC(p, dt) {
  ACG.position.set(p.x, p.y, p.z);
  ATT.rotation.set(p.ph, -p.psi, p.th);
  setForces(p);
  // Ruder: Höhenruder folgt dem Lastvielfachen, im Trudeln die Ausschläge der Lehrbuch-Technik
  let pitch = clamp((p.n - 1) / 3, -0.8, 1), roll = 0, yaw = 0;
  if (S.mode === 'turn') roll = p.t > 1.2 && p.t < 3.5 ? 0.35 : 0;
  if (S.mode === 'spin' && !F.spiral) {
    if (p.t < 4.2) pitch = lerp(0.2, 0.8, p.t / 4.2);
    else if (p.t < 17) { pitch = 1; yaw = -1; }
    else if (p.t < 17.5) { pitch = 1; yaw = 1; }
    else if (p.t < 19.6) { pitch = -0.4; yaw = 1; }
    else { pitch = clamp((p.n - 1) / 2.5, 0, 1); yaw = 0; }
  }
  if (S.mode === 'spin' && F.spiral) { roll = p.t > 14 && p.t < 16.3 ? -0.6 : 0; pitch = p.t > 16.5 ? clamp((p.n - 1) / 2.5, 0, 1) : 0.15; }
  surfaces({ flap: S.flaps && S.mode === 'vn' ? 30 : 0, pitch, roll, yaw });
  const idle = S.mode === 'spin' && !F.spiral ? p.t > 3 : S.mode === 'spin' ? p.t > 14 : false;
  propA += dt * (idle ? 28 : 70); if (PROP) PROP.rotation.x = propA;
}
