// Die A321neo (Dejans Modell aus a321neo/src) fliegt die Strecke auf der Kugel: auf dem Grosskreis ändert sich der
// Kurs dauernd, auf der Loxodrome bleibt er gleich. Sie ist stark vergrössert (Sinnbild) und fliegt etwas über der Kugel.
// Auf der Karte zeigt ein Punkt dieselbe Stelle.
const AC = group(scene), ACI = group(AC);
let A321 = null;
try {
  A321 = window.makeA321(T, renderer, { srgb: false });
  A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  for (const s of A321.surfs) s.piv.quaternion.identity();
  if (A321.gearN) A321.gearN.grp.rotation.z = 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of A321.braces) b.visible = false;
  const bb = new T.Box3().setFromObject(A321.ROOT), c = bb.getCenter(V(0, 0, 0));
  A321.ROOT.position.sub(c);
  ACI.add(A321.ROOT);
  ACI.scale.setScalar(0.034);
} catch (e) { console.error('A321', e); }
// Ersatz, falls das Modell fehlt: ein Pfeil
if (!A321) mesh(new T.ConeGeometry(0.25, 1, 12), new T.MeshStandardMaterial({ color: new T.Color(C.mag) }), ACI, [0, 0, 0], [0, 0, -Math.PI / 2]);
const dotGeo = new T.SphereGeometry(1, 20, 14);
const acDot = mesh(dotGeo, new T.MeshBasicMaterial({ color: new T.Color(C.mag), depthTest: false, transparent: true }), scene); acDot.renderOrder = 9;
const endDots = [0, 1].map(() => { const m = mesh(dotGeo, new T.MeshBasicMaterial({ color: new T.Color(C.ink) }), scene); m.renderOrder = 8; return m; });
const endDotsG = [0, 1].map(() => { const m = mesh(dotGeo, new T.MeshBasicMaterial({ color: new T.Color(C.ink) }), EARTH); m.renderOrder = 8; return m; });
themeHooks.push(d => { for (const m of [...endDots, ...endDotsG]) m.material.color.set(d ? '#ffffff' : '#0e1b2c'); });
const FLY = { u: 0, T: 14, trk: 0, ll: ZRH.ll };
// Kondensstreifen: die letzten Punkte des Flugs, hinten verblassend
const trail = tubes(3.4); trail.renderOrder = 5; EARTH.add(trail);
const TRAIL = { pts: [], key: '', lastU: 0 };
let trailCol = '#ffffff';
themeHooks.push(d => { trailCol = d ? '#e8f0ff' : '#ffffff'; });
function placeTrail(ll, u, alt) {
  const key = S.route + S.fly;
  if (key !== TRAIL.key || u < TRAIL.lastU) { TRAIL.pts = []; TRAIL.key = key; }
  TRAIL.lastU = u;
  const L = TRAIL.pts, p = L[L.length - 1];
  if (!p || Math.abs(p[0] - ll[0]) + Math.abs(wrap180(p[1] - ll[1])) * Math.cos(ll[0] * RAD) > 0.35) { L.push(ll.slice()); if (L.length > 70) L.shift(); }
  if (L.length < 2) { trail.visible = false; return; }
  trail.visible = true;
  const pts = L.map(q => { const v = llVec(q[0], q[1]); return V(v[0], v[1], v[2]).multiplyScalar(RE * (alt - 0.003)); });
  pts.push(AC.position.clone());
  trail.geometry = tubeGeo([{ p: pts, c: trailCol, a: 0, a1: 0.9 }], trail.geometry);
}
const _f = V(0, 0, 0), _u = V(0, 0, 0), _r = V(0, 0, 0), _m4 = new T.Matrix4(), _q = V(0, 0, 0);
function flyPts() { return !ROUTE ? null : S.fly === 'rl' ? ROUTE.rl.pts : ROUTE.gc.pts; }
function placeAircraft(dt) {
  const pts = flyPts(), on = !!pts && S.fly !== 'off';
  AC.visible = on; acDot.visible = on && SF.s + SF.u1 > -1;
  if (!on) { trail.visible = false; return; }
  if (S.play || S.flyAlways) FLY.u = (FLY.u + dt / FLY.T) % 1.08;
  const u = Math.min(1, FLY.u), x = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), w = x - i;
  const a = pts[i], b = pts[i + 1], ll = [lerp(a[0], b[0], w), a[1] + wrap180(b[1] - a[1]) * w];
  FLY.ll = ll; FLY.trk = trackAt(a, b);
  const p = llVec(ll[0], ll[1]), alt = 1.03;
  AC.position.set(p[0], p[1], p[2]).multiplyScalar(RE * alt);
  _u.set(p[0], p[1], p[2]);
  // Richtung: nach Norden (n) und Osten (e) aus dem Kurs
  const f = ll[0] * RAD, l = ll[1] * RAD, e = V(Math.cos(l), 0, -Math.sin(l)), n = V(-Math.sin(f) * Math.sin(l), Math.cos(f), -Math.sin(f) * Math.cos(l));
  _f.copy(n).multiplyScalar(Math.cos(FLY.trk * RAD)).addScaledVector(e, Math.sin(FLY.trk * RAD)).normalize();
  _r.crossVectors(_f, _u);
  _m4.makeBasis(_f, _u, _r); AC.quaternion.setFromRotationMatrix(_m4);
  placeTrail(ll, u, alt);
  // derselbe Punkt auf der Karte
  const P = SF.P, inside = ll[0] >= P.lat0 && ll[0] <= P.lat1;
  acDot.visible = inside && sLines.visible;
  if (inside) { const xy = P.xy(ll[0], wrap180(ll[1])); surfPosUp(xy[0], xy[1], acDot.position, 0.08); acDot.scale.setScalar(0.22); }
}
function placeEnds() {
  if (!ROUTE) return;
  [ZRH.ll, ROUTE.d.ll].forEach((ll, k) => {
    const v = llVec(ll[0], ll[1]); endDotsG[k].position.set(v[0], v[1], v[2]).multiplyScalar(RE * 1.004); endDotsG[k].scale.setScalar(0.14);
    const xy = SF.P.xy(ll[0], ll[1]); surfPosUp(xy[0], xy[1], endDots[k].position, 0.06); endDots[k].scale.setScalar(0.14); endDots[k].visible = sLines.visible;
  });
}
