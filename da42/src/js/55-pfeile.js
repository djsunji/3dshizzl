/* Diamond DA42, Teil 55: Kraftpfeile im 3D-Bild (S.vec): asym (Schub und Widerstand der beiden Motoren), arm (Hebelarme), yaw (Gieren), rud (Kraft am Seitenruder), bank (Seitenkraft aus der Querlage).
   Die Längen folgen der Rechnung und ändern sich mit Leistung, Fahrt und Querlage. */
const VEC = {}, _va = V(0, 0, 0), _vd = V(0, 0, 0);
const vMat = c => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false });
function arrow(col, r) { const g = new T.Group(), m = vMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 14), m), h = mesh(new T.ConeGeometry(r * 2.6, r * 6.5, 20), m); g.add(s, h); g.set = (a, d, len) => { g.visible = len > 0.06; const L = Math.max(0.001, len - r * 6.5), q = Math.min(1, len / (r * 6.5)); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.scale.setScalar(q); h.position.y = L + r * 3.25 * q; }; return g; }
(function () {
  const G = k => { const g = new T.Group(); g.visible = false; root.add(g); VEC[k] = g; return g; };
  const as = G('asym'); as.t = [arrow('#35c46a', 0.06), arrow('#35c46a', 0.06)]; as.d = [arrow('#f0563c', 0.06), arrow('#f0563c', 0.06)]; as.add(as.t[0], as.t[1], as.d[0], as.d[1]);
  const ru = G('rud'); ru.a = arrow('#2f9bff', 0.06); ru.add(ru.a); const ba = G('bank'); ba.a = arrow('#a98bf0', 0.07); ba.add(ba.a);
  const y = G('yaw'); y.a = new T.Mesh(new T.BufferGeometry(), vMat('#ffb224')); y.h = mesh(new T.ConeGeometry(0.14, 0.34, 20), y.a.material); y.add(y.a, y.h); y.last = 9;
  const ar = G('arm'), bar = (z0, z1, x, c) => { const h = 1.95, m = vMat(c); ar.add(rod(V(x, h, z0), V(x, h, z1), 0.028, m, 10), rod(V(x - 0.13, h, z1), V(x + 0.13, h, z1), 0.028, m, 10), rod(V(x - 0.13, h, z0), V(x + 0.13, h, z0), 0.028, m, 10)); }; bar(0, DA.zE + DA.pf, 1.05, '#f0563c'); bar(0, -(DA.zE - DA.pf), 1.05, '#35c46a');
  root.traverse(o => { if (Object.values(VEC).some(g => { let q = o; while (q) { if (q === g) return true; q = q.parent; } return false; })) { o.raycast = function () {}; o.userData.keep = true; } });
})();
function setVec() {
  for (const k in VEC) VEC[k].visible = S.vec.indexOf(k) >= 0 && E.mode !== 'ground'; if (!S.vec.length || E.mode === 'ground') return;
  const V0 = Math.max(E.V, 20), sc = 1 / 950, asym = VEC.asym; const thr = E.e.map(g => thrust(g.P, V0)), dg = E.e.map((g, i) => g.run && g.P > 4 ? 0 : qOf(V0) * deadArea(E, i));
  [0, 1].forEach(i => { const z = (i ? 1 : -1) * DA.zE; asym.t[i].set(_va.set(1.35, HUB.y, z + DA.pf), _vd.set(1, 0, 0), clamp(thr[i] * sc, 0, 2.6)); asym.d[i].set(_va.set(0.9, HUB.y + 0.5, z), _vd.set(-1, 0, 0), clamp(dg[i] * sc, 0, 2.2)); });
  const f = E.rud * qOf(V0) / qOf(85 * KT) / 29, s = Math.sign(f) || 1; VEC.rud.a.set(_va.set(-5.5, 1.62, -s * 0.12), _vd.set(0, 0, -s), clamp(Math.abs(f) * 1.9, 0, 2.3)); SPOTS.rudF.a[2] = -s * (0.15 + clamp(Math.abs(f) * 1.9, 0, 2.3)); // Ruder rechts drückt das Heck nach links
  const b = Math.sin(E.phi * D2R); VEC.bank.a.set(_va.set(-0.1, 2.25, 0), _vd.set(0, 0, Math.sign(b) || 1), clamp(Math.abs(b) * 17, 0, 2.6)); SPOTS.bankF.a[1] = 2.28; SPOTS.bankF.a[2] = Math.sign(b) * clamp(Math.abs(b) * 17, 0, 2.6);
  const N = yawMoment(V0, E.e.map(g => g.P), [deadArea(E, 0), deadArea(E, 1)]), a = clamp(N / 4600, -1.3, 1.3), yw = VEC.yaw; yw.visible = yw.visible && Math.abs(a) > 0.08; const k = Math.round(a * 25) / 25;
  if (yw.visible && k !== yw.last) { yw.last = k; const P = [], R = 2.55, n = 30, pt = q => V(Math.cos(q) * R, 2.35, Math.sin(q) * R); for (let i = 0; i <= n; i++) P.push(pt(k * i / n)); yw.a.geometry.dispose(); yw.a.geometry = sweep(P, 0.05, 10); const d = V(-Math.sin(k), 0, Math.cos(k)).multiplyScalar(Math.sign(k)); yw.h.position.copy(P[n]).addScaledVector(d, 0.15); yw.h.quaternion.setFromUnitVectors(_Y, d); SPOTS.yaw.a = [P[n].x, 2.4, P[n].z]; }
  const dead = E.e.findIndex(g => !g.run), live = dead === 0 ? 1 : 0; SPOTS.thrustR.a = [1.35 + clamp(thr[live] * sc, 0, 2.6), HUB.y, (live ? 1 : -1) * DA.zE + DA.pf]; SPOTS.dragL.a = [0.9 - clamp(dg[1 - live] * sc, 0, 2.2), HUB.y + 0.5, (live ? -1 : 1) * DA.zE];
}
