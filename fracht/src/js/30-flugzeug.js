// Die Boeing 777-9 (b777-9/src, über gemeinsam/flugzeug-auszug.js) am Stand, vorderes Frachttor offen. Im Bild «Cut» fehlt links ein Kasten
// aus der Haut, damit man in den vorderen Frachtraum sieht; linker Flügel und linkes Triebwerk sind dann ganz weg.
let E;
try { E = window.makeB7779(T, renderer); } catch (e) { console.error('777-9', e); fail('The aircraft could not be built.'); throw e; }
const ACF = new T.Group(); scene.add(ACF); ACF.add(E.ROOT);
const NX = 21;                                                                // Radomspitze bei x = NX
E.ROOT.position.x = NX; if (E.poseGear) E.poseGear(1); E.spin(0.4);
const CF0 = -2.46, FL0Y = -0.56;                                              // Frachtraumboden und Kabinenboden, von der Rumpfmitte aus
{ ACF.updateMatrixWorld(true); const g = E.comps.filter(c => /fahrwerk/i.test(c.id)), b = new T.Box3(); g.forEach(c => b.expandByObject(c.g)); E.ROOT.position.y = -b.min.y; }
const LIFT = E.ROOT.position.y, CFY = LIFT + CF0, CABY = LIFT + FL0Y;          // Welt: Oberkante Frachtraumboden, Kabinenboden
const HX0 = 8.75, wx = X => NX - X, hx = d => NX - HX0 - d;                    // d: Abstand von der Vorderwand des Frachtraums
ACF.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
if (E.ANIM && E.setPivot) E.setPivot(E.ANIM.cargo[0], -1.9);
/* ---------- Schnitt ---------- */
const PL = (x, y, z, d) => new T.Plane(V(x, y, z), d);
const BOX = [PL(0, 0, 1, 0), PL(1, 0, 0, -(hx(0) + 0.12)), PL(-1, 0, 0, hx(CL.LIM.len) - 0.12), PL(0, 1, 0, -(CABY - 0.12))], WING = [PL(0, 0, 1, 0.5)], HEAD = [];
const AMAT = { body: new Set(), wing: new Set() };
E.comps.forEach(c => c.g.traverse(o => { if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { const k = /rumpf|verkleid|radom|tuer/.test(c.id) ? 'body' : /fluegel|winglet|klappen|flaperon|querruder|spoiler|gondel|triebwerk|pylone/.test(c.id) ? 'wing' : ''; if (k) AMAT[k].add(m); }); }));
AMAT.body.forEach(m => AMAT.wing.delete(m));
let cutK = null;
function setCut(on) {
  if (cutK === on) return; cutK = on;
  AMAT.body.forEach(m => { m.clippingPlanes = on ? BOX : HEAD; m.clipIntersection = !!on; m.needsUpdate = true; });
  AMAT.wing.forEach(m => { m.clippingPlanes = on ? WING : HEAD; m.clipIntersection = false; m.needsUpdate = true; });
}
