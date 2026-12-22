/* U-2A, Teil 55: Pfeile und Luft im 3D-Bild (S.ovr): wake (Randwirbel), buffet (Ablösung oder Verdichtungsstoss auf dem Flügel), forces (Kräfte in der Kurve), span (Auftrieb entlang der Spannweite),
   camera (Blickfächer der Kamera zum Boden), drift (Kurs, Wind und Weg über Grund). */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 12), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
(function () {
  const mk = (k, host) => { const g = new T.Group(); OV[k] = g; g.visible = false; (host || OVR).add(g); return g; };
  /* Randwirbel: Schraubenlinien hinter den Flügelspitzen; im Bodeneffekt schwächer */
  const on = k => () => S.ovr === k && E.fly;
  [1, -1].forEach(s => { const zt = s * (WING.z1 - 0.25), y0 = WING.y(WING.z1);
    for (let k = 0; k < 6; k++) { const p = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = k / 6 * TAU + u * 5.2 * TAU, r = 0.1 + 0.95 * Math.pow(u, 0.6); p.push(V(X(WING.le(WING.z1)) - 0.6 - u * 17, y0 - 0.9 * u + r * Math.sin(a), zt - s * 0.5 * u - s * r * Math.cos(a))); } flow(p, { col: '#bfeaff', v: 7, size: 0.02, gap: 0.34, bend: true, on: () => on('wake')() && (E.scene !== 'runway' || groundEff(E.h + 1.6) > (k % 3 + 1) * 0.27), rate: () => 0.5 + E.cl * 0.6 }); }
    /* Luft über den Flügel */
    [2, 4, 6, 8, 10].forEach(z => { const le = WING.le(z), te = WING.te(z), y = WING.y(z), c = te - le;
      flow(rline([V(X(le - 3), y - 0.05, s * z), V(X(le - 0.2), y + 0.03, s * z), V(X(le + 0.3 * c), y + 0.2, s * z), V(X(te), y + 0.05, s * z), V(X(te + 3.4), y - 0.3, s * z)], 0.4, 6), { col: '#8fdcff', v: 5, size: 0.017, gap: 0.4, bend: true, on: () => (on('wake')() || on('buffet')()) && !E.lim });
      flow(rline([V(X(le - 3), y - 0.05, s * z), V(X(le - 0.2), y + 0.03, s * z), V(X(le + 0.3 * c), y + 0.22, s * z), V(X(le + 0.52 * c), y + 0.24, s * z)], 0.3, 6), { col: '#8fdcff', v: 5, size: 0.017, gap: 0.4, bend: true, on: () => on('buffet')() && !!E.lim });
      /* abgelöste, verwirbelte Luft */
      for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i <= 40; i++) { const u = i / 40; p.push(V(X(le + 0.5 * c + u * 4.6), y + 0.26 + 0.35 * u + (0.08 + 0.3 * u) * Math.sin(u * 23 + k * 2 + z), s * (z + (0.1 + 0.35 * u) * Math.cos(u * 19 + k * 2.4 + z)))); } flow(p, { col: '#ffb27a', v: 3.4, size: 0.021, gap: 0.3, bend: true, on: () => on('buffet')() && !!E.lim }); } }); });
  /* Verdichtungsstoss auf der Oberseite */
  const bu = mk('buffet'); bu.sh = [1, -1].map(s => { const m = new T.Mesh(surf((u, v) => { const z = lerp(1.0, 11.2, u), d = lerp(WING.le(z), WING.te(z), 0.5); return V(X(d), WING.y(z) + 0.05 + v * 0.75 * (1 - 0.35 * u), s * z); }, 30, 4), ovMat('#ff8a4a', 0.5)); bu.add(m); return m; });
  /* Auftrieb entlang der Spannweite: Pfeile und Hüllkurve */
  const sp = mk('span'); sp.a = []; for (let i = -10; i <= 10; i++) { if (!i) continue; const z = i * 1.13, a = arrow('#4aa8ff', 0.035); a.z = z; sp.add(a); sp.a.push(a); }
  sp.line = [1, -1].map(s => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(33 * 3), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: lin('#ffd34a'), toneMapped: false })); l.frustumCulled = false; l.s = s; sp.add(l); return l; });
  /* Kamera: sieben Blickrichtungen quer zum Flugweg, die gewählte ist gefüllt */
  const ca = mk('camera'); ca.f = CAMDIR.map(a => { const q = a * D2R, L = 31 / Math.max(0.42, Math.cos(q)), w = 0.19, dir = (b, c) => V(c * 0.16 * L, -Math.cos(q + b) * L, Math.sin(q + b) * L), o = V(0, 0, 0), P = [dir(-w, 1), dir(w, 1), dir(w, -1), dir(-w, -1)], g = new T.BufferGeometry(), pos = []; for (let k = 0; k < 4; k++) [o, P[k], P[(k + 1) % 4]].forEach(p => pos.push(p.x, p.y, p.z)); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const m = new T.Mesh(g, ovMat('#ffe08a', 0.2)), lg = new T.BufferGeometry().setFromPoints([o, P[0], P[1], o, P[2], P[3], o, P[1], P[2], P[3], P[0]]), l = new T.Line(lg, new T.LineBasicMaterial({ color: lin('#ffe9ad'), transparent: true, opacity: 0.5, toneMapped: false })); ca.add(m); ca.add(l); return { m: m, l: l }; }); ca.position.set(QBAY.x, QBAY.y0, 0);
  /* Drift: Kurs weiss, Wind gelb, Weg über Grund grün, in der Ebene unter dem Flugzeug */
  const dr = mk('drift', scene); dr.a = { hdg: arrow('#ffffff', 0.07), wind: arrow('#ffb224', 0.07), trk: arrow('#3fe08a', 0.09) }; for (const k in dr.a) { dr.add(dr.a[k]); dr.a[k].traverse(o => { if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } }); }
  [OVR, dr].forEach(g => g.traverse(o => { o.raycast = function () {}; o.userData.keep = true; }));
  const F = {}; [['lift', '#4aa8ff', 0.1], ['weight', '#ffb224', 0.1], ['hor', '#3fe08a', 0.07]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } });
})();
const _a = V(0, 0, 0), _d = V(0, 0, 0), _up = V(0, 1, 0);
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k && E.fly && !inCockpit; FORCE.visible = S.ovr === 'forces' && E.fly && !inCockpit;
  if (OV.buffet.visible) OV.buffet.sh.forEach(m => { m.visible = E.M > 0.69 && E.scene === 'air'; m.material.opacity = E.lim === 'mach' ? 0.6 : 0.6 * sstep(0.69, 0.78, E.M) + 0.12; });
  if (OV.span.visible) { const f = y => 2.2 * E.gz * lerp(loadN(y), loadG(y), E.gust); OV.span.a.forEach(a => { const z = a.z, w = bendAt(z); a.set(_a.set(X(WING.le(Math.abs(z)) + 0.8), WING.y(Math.abs(z)) + w + 0.06, z), _up, Math.max(0, f(Math.abs(z) / WING.z1))); }); OV.span.line.forEach(l => { const p = l.geometry.attributes.position; for (let i = 0; i < 33; i++) { const z = i / 32 * WING.z1; p.setXYZ(i, X(WING.le(z) + 0.8), WING.y(z) + bendAt(z) + 0.06 + Math.max(0, f(z / WING.z1)), l.s * z); } p.needsUpdate = true; }); }
  if (OV.camera.visible) OV.camera.f.forEach((q, i) => { q.m.material.opacity = i === E.cam && E.camOn ? 0.42 - 0.2 * E.camT : 0.07; q.l.material.opacity = i === E.cam && E.camOn ? 1 : 0.3; });
  if (OV.drift.visible) { const A = OV.drift.a, L = 11, w = L * E.wind / 200, c = _a.set(0, 0.2, 0); A.hdg.set(c, _d.set(1, 0, 0), L); A.wind.set(V(L, 0.2, 0), _d.set(0, 0, 1), w); A.trk.set(c, _d.set(L, 0, w).normalize(), Math.hypot(L, w)); }
  if (FORCE.visible) { const F = FORCE.a, u = 4, b = E.bank * D2R, c = toWorld(_a.copy(CG)).clone(), L = u * E.gz; F.lift.set(c, _d.set(0, Math.cos(b), Math.sin(b)), L); F.weight.set(c, _d.set(0, -1, 0), u); F.hor.set(c, _d.set(0, 0, Math.sign(b) || 1), Math.abs(L * Math.sin(b))); }
}
