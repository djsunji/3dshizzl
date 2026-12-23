// A321neo (aus ihrer eigenen Seite) und Cessna 172 (erst beim ersten Gebrauch). Nase nach +x, Räder auf y = 0, Ursprung wie im A321-Modell (x = 21 − Station).
let E;
try { E = window.makeA321(T, renderer, { low: TOUCH, spin: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const tidy = r => r.traverse(o => { if (o.isSprite || o.userData && o.userData.kind === 'beam') o.visible = false; if (o.isMesh) { o.raycast = () => {}; o.castShadow = !(o.material && o.material.transparent); o.receiveShadow = true; } });
E.pose({ gear: 1, conf: 0 }); tidy(E.ROOT);
const ACF = group(scene); ACF.add(E.ROOT); ACF.updateMatrixWorld(true);
const L2W = (g, x, y, z) => V(x, y, z).applyEuler(g.rotation).add(g.position);
// Zweites Flugzeug: wartet vorn in der Schlange, gleiche Geometrien
const NB = group(scene); { const keep = []; E.ROOT.traverse(o => { keep.push([o, o.userData]); o.userData = {}; }); const c = E.ROOT.clone(true); keep.forEach(([o, u]) => { o.userData = u; }); c.traverse(o => { o.raycast = () => {}; }); NB.add(c); NB.visible = false; }
let fanA = 0; const fans = (v, dt) => { if (!v || !dt) return; fanA += Math.min(0.17, dt * 15 * v); E.fans.forEach(f => f.set(fanA)); };
// Cessna 172: Höhe der Flügeloberseite wird mit Strahlen abgetastet, daraus entsteht die Fläche für den Film
let CES = null;
function cessna() {
  if (CES) return CES; const g = group(scene), A = makeC172(T), r = A.root; g.add(r); g.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(r); r.position.x += 2.9 - b.max.x; r.position.y -= b.min.y; r.position.z -= (b.min.z + b.max.z) / 2; g.updateMatrixWorld(true);
  const L = []; r.traverseVisible(o => { if (o.isMesh && !(o.material && o.material.transparent)) L.push(o); }); const rc = new T.Raycaster(), D = V(0, -1, 0), top = (x, z) => { rc.set(V(x, 6, z), D); const h = rc.intersectObjects(L, false)[0]; return h && h.point.y > 1.75 ? h.point : null; };
  const st = {}; for (const sd of [-1, 1]) st[sd] = [0.8, 2.4, 4.0, 5.1].map(z => { const X = []; for (let x = -1.6; x <= 1.9; x += 0.07) { const p = top(x, sd * z); if (p) X.push(p); } return X.length > 4 ? { z, x0: X[0].x, x1: X[X.length - 1].x, P: X } : null; }).filter(Boolean);
  tidy(g); g.visible = false; const hy = (q, f) => { const x = lerp(q.x1, q.x0, f); let k = 0; while (k < q.P.length - 2 && q.P[k + 1].x < x) k++; const a = q.P[k], c = q.P[k + 1]; return V(x, lerp(a.y, c.y, clamp((x - a.x) / (c.x - a.x), 0, 1)), 0); };
  g.pt = (sd, s, f) => { const Q = st[sd]; let k = 0; while (k < Q.length - 2 && Q[k + 1].z < s) k++; const a = Q[k], c = Q[k + 1], u = clamp((s - a.z) / (c.z - a.z), 0, 1), p = hy(a, f), q = hy(c, f); return V(lerp(p.x, q.x, u), lerp(p.y, q.y, u), sd * s); }; g.ok = st[1].length > 1 && st[-1].length > 1;
  return CES = g;
}
