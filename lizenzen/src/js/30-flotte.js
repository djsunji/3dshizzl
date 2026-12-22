// Echte Muster aus ihren Seiten: Cessna 172, DA42, Dash 8-400, A321neo und 777-9. Jedes wird beim ersten Gebrauch gebaut.
// Ergebnis: Gruppe mit Nase nach +x, Räder auf y = 0, Nasenspitze bei x = 0.
const MAKE = {
  c172() { const A = makeC172(T); return A.root; },
  da42() { const A = makeDA42(T); return A.ROOT; },
  dash() { const A = window.makeDash8(T, renderer, { low: true, spin: false }); if (A.poseGear) A.poseGear(1); return A.ROOT; },
  a321() { const A = window.makeA321(T, renderer, { low: TOUCH }); A.pose({ gear: 1, conf: 0 }); return A.ROOT; },
  b777() { const A = window.makeB7779(T, renderer, { low: true, spin: false }); if (A.poseGear) A.poseGear(1); return A.ROOT; },
};
const FLEET = {};
function craft(k) {
  if (FLEET[k]) return FLEET[k]; const out = new T.Group(); let r;
  try { r = MAKE[k](); } catch (e) { console.error('Flugzeug ' + k, e); r = new T.Group(); }
  r.traverse(o => { if (o.isSprite || o.userData && o.userData.kind === 'beam') o.visible = false; if (o.isMesh) { o.raycast = () => {}; o.castShadow = !(o.material && o.material.transparent); o.receiveShadow = true; } });
  out.add(r); out.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); r.traverseVisible(o => { if (o.isMesh && o.geometry && !o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(q.min.x)) b.union(q); } });
  if (!b.isEmpty()) { r.position.x -= b.max.x; r.position.y -= b.min.y; } out.userData.size = b.isEmpty() ? V(1, 1, 1) : b.getSize(V(0, 0, 0)); FLEET[k] = out; return out;
}
// Zweites Exemplar mit denselben Geometrien
function twin(k) { const src = craft(k), keep = []; src.traverse(o => { keep.push([o, o.userData]); o.userData = {}; }); const c = src.clone(true); keep.forEach(([o, u]) => { o.userData = u; }); c.traverse(o => { o.raycast = () => {}; }); return c; }
