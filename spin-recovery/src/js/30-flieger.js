// Flugzeuge im Bild: die Cessna 172 aus dem Repo, je Vergleich so viele Kopien wie nötig. Lage direkt aus der Rechnung (Quaternion).
// WQ: Viertelpunkt des Flügels in Flugzeugachsen (km, Bild), damit Kraftpfeile und Anströmung am richtigen Ort sitzen.
const EYE = V(0, 0, 0), OFF = V(0, 0, 0); let C2 = null;
function makeCessna() {
  C2 = makeC172(T); const r = C2.root; r.rotation.z = 0;
  // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
  r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; o.raycast = () => {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
  // Drehpunkt ist der Schwerpunkt: 25 % der Flügeltiefe, knapp unter dem Flügel
  r.scale.setScalar(0.001); r.updateMatrixWorld(true); OFF.set(-0.00105, -0.0001, 0); r.position.sub(OFF); EYE.set(-0.00103, 0.00052, -0.00027).sub(OFF); const g = new T.Group(); g.add(r); return g;
}
const wingAt = y => V((-1.057 + 1.05) / 1000, (0.78 + 0.0302 * Math.abs(y) + 0.1) / 1000, y / 1000);   // Viertellinie, y nach rechts in m
const POOL = [];
function body(i) {
  while (POOL.length <= i) { const g = POOL.length ? POOL[0].clone(true) : makeCessna(), pr = g.getObjectByName('propeller'); g.userData.prop = pr ? pr.children[0] : null; g.visible = false; scene.add(g); POOL.push(g); }
  return POOL[i];
}
hooks.push(() => { POOL.forEach(g => { g.visible = false; }); F.forEach((s, i) => { s.g = body(i); s.g.visible = true; }); placeAll(); });
const _m = new T.Matrix4();
// Werte und Achsen eines Flugzeugs zur Zeit t; Felder heissen wie in kurvenflug/, damit die Instrumente dort weiterlaufen
function readState(s, x) {
  const l = look(x), R = matOf(x.Q); s.x = x; s.l = l; s.ft = l.ft; s.vs = l.vs; s.bank = l.bank; s.pitch = l.pitch; s.hdg = l.hdg; s.rate = l.om; s.n = l.nz; s.y = l.ny;
  s.f = V(R[3], -R[6], -R[0]); s.r = V(R[4], -R[7], -R[1]); s.u = V(-R[5], R[8], R[2]); s.p = V(HOME.x + x.E / 1000, x.h / 1000, HOME.z - x.N / 1000);
}
let MAN = null;
function placeAll() {
  for (const s of F) {
    readState(s, S.man ? MAN : at(s.fl, Math.min(S.t, s.fl.dur))); s.g.position.copy(s.p); s.g.quaternion.setFromRotationMatrix(_m.makeBasis(s.f, s.u, s.r));
  }
}
const iasKt = s => s.l.ias, ballOf = s => -Math.atan2(s.y, Math.max(0.2, s.n)) / DEG;
// Mittlerer Anstellwinkel der beiden Flügelhälften (aussen, bei rund 60 % der Halbspannweite) und ihre Beiwerte
const WOUT = { strips: [] }, AW = { l: null, r: null };
function wings(s) { const o = S.man ? MAN.o : s.fl.P; forces(s.x, s.x.c, { cg: o.cg, flaps: o.flaps }, WOUT); const g = q => { const W = WOUT.strips.filter(a => a.y * q > 2 && a.y * q < 4.8), m = k => W.reduce((z, a) => z + a[k], 0) / W.length; return { a: m('a'), cl: m('cl'), cd: m('cd'), s: m('s') }; }; AW.l = g(-1); AW.r = g(1); return WOUT; }
// Aus der Ferne grösser gezeichnet, nah in echter Grösse
function scaleAll() { for (const s of F) { s.k = near(S.view) || inCab(S.view) ? 1 : KFAR; s.g.scale.setScalar(s.k); } }
let KFAR = 5, surfK = '';
function moveParts(dt) {
  for (const s of F) if (s.g.userData.prop) s.g.userData.prop.rotation.x += dt * (12 + 26 * s.x.c.th); const s = F[0], c = s.x.c, fl = (S.man ? 0 : s.fl.P.flaps) * 30, k = [c.ai.toFixed(2), c.el.toFixed(2), c.ru.toFixed(2), fl].join(); if (k === surfK) return; surfK = k;
  C2.setSurfaces({ flap: fl, roll: c.ai, pitch: c.el, yaw: c.ru, trim: 0, doors: 0, brake: false });
}
