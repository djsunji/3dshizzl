/* F-22A, Teil 55: Pfeile und Luft im 3D-Bild (S.ovr): vortex (Wirbel an Rumpfkante und Flügel), forces (Kräfte im Kurvenflug), roll (Zusatzkräfte beim Rollen), stab (Auftrieb und Schwerpunkt),
   mach (Verdichtungsstoss auf dem Flügel, Machkegel), intake (Stösse am Einlauf, Luft als Punkte in 25-triebwerk.js), waves (Radarwellen, die zur Seite geworfen werden), radar (Keule in 30-systeme.js). */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const CG = V(-1.0, 2.2, 0);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 12), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; };
  /* Wirbel: Schraubenlinien von der Schulter des Einlaufs über den Flügel zu den Seitenflossen; vorn eng, nach dem Aufplatzen weit und unruhig. Dazu ein kleiner Wirbel an der Rumpfkante */
  const vx = () => S.ovr === 'vortex' && E.fly, axis = (s, d) => { const f = clamp((d - 5.3) / 11.6, 0, 1); return V(X(d), 2.72 + 0.62 * Math.pow(f, 1.2), s * (1.88 + 1.25 * f)); }, rim = (s, d) => { const c = bodyC(d); return V(X(d), c[1] + 0.20, s * (c[3] + 0.02)); };
  [1, -1].forEach(s => {
    const helix = (ax, d0, d1, r0, r1, ph, w, wob) => { const p = []; for (let i = 0; i <= 70; i++) { const u = i / 70, d = lerp(d0, d1, u), c = ax(s, d), a = ph + w * (d - d0) * TAU, r = lerp(r0, r1, u) * (1 + (wob || 0) * Math.sin(i * 1.7 + ph * 5)); p.push(V(c.x, c.y + r * Math.sin(a), c.z - s * r * Math.cos(a))); } return p; };
    for (let k = 0; k < 6; k++) {
      const ph = k / 6 * TAU;
      flow(helix(axis, 5.4, 11.0, 0.03, 0.31, ph, 0.42), { col: '#bfeaff', v: 5.5, size: 0.016, gap: 0.22, on: () => vx() && E.alpha > 9, rate: () => 0.7 + E.alpha / 60 });
      flow(helix(axis, 11.0, 18.6, 0.31, 0.46, ph + 2.352 * TAU, 0.34), { col: '#bfeaff', v: 5.5, size: 0.016, gap: 0.24, on: () => vx() && E.alpha > 9 && E.alpha <= 38, rate: () => 0.7 + E.alpha / 60 });
      flow(helix(axis, 11.0, 18.6, 0.34, 1.25, ph + 2.352 * TAU, 0.21, 0.35), { col: '#ffb27a', v: 3.2, size: 0.021, gap: 0.26, on: () => vx() && E.alpha > 38 });
      if (k < 4) flow(helix(rim, 1.6, 7.0, 0.02, 0.16, ph, 0.6), { col: '#bfeaff', v: 4.5, size: 0.012, gap: 0.2, on: () => vx() && E.alpha > 13 });
    }
    /* Luft, die von unten um die scharfe Kante strömt */
    [8.6, 9.5, 10.4, 11.3].forEach(d => { const z = (d - 6.5) / 0.9004, c = axis(s, d + 0.7); flow(rline([V(X(d - 0.9), 1.85, s * (z - 0.1)), V(X(d - 0.12), 2.28, s * (z + 0.12)), V(X(d + 0.15), 2.66, s * (z + 0.02)), V(X(d + 0.9), 2.95, s * Math.max(Math.abs(c.z) + 0.1, z - 0.5))], 0.2, 6), { col: '#8fdcff', v: 2.6, size: 0.013, gap: 0.17, on: () => vx() && E.alpha > 9 }); });
  });
  /* gewöhnliche Strömung über den Flügel */
  [1, -1].forEach(s => [2.6, 3.5, 4.4, 5.3, 6.1].forEach(z => { const le = WING.le(z), te = WING.te(z), y = WING.y(z); flow(rline([V(X(le - 2.6), y - 0.05, s * z), V(X(le - 0.2), y + 0.03, s * z), V(X(lerp(le, te, 0.25)), y + 0.17, s * z), V(X(te), y + 0.06, s * z), V(X(te + 2.6), y - 0.22, s * z)], 0.4, 6), { col: '#8fdcff', v: 5, size: 0.013, gap: 0.34, on: () => vx() && E.alpha <= 38 }); }));
  /* Radarwellen von vorn: An der 42° gepfeilten Vorderkante werden sie um 96° umgelenkt, also fast genau zur Seite. Von der Seite: an Flanke und Flosse nach unten */
  [1, -1].forEach(s => {
    const wv = () => S.ovr === 'waves' && E.fly, w = (p, col) => flow(rline(p, 0.02, 2), { col: col, v: 7, size: 0.022, gap: 0.42, on: wv }), th = 84 * D2R;
    [2.7, 3.5, 4.3, 5.1, 5.9].forEach(z => { const d = WING.le(z) - 0.03, y = WING.y(z), p = V(X(d), y, s * z); w([V(p.x + 13, y, p.z), p], '#ffd23c'); w([p, V(p.x + 11 * Math.cos(th), y, p.z + s * 11 * Math.sin(th))], '#ff7a5a'); });
    [[8.6, 1.95], [9.6, 1.95]].forEach(q => { const p = V(X(q[0]), q[1], s * (sideAt(wideC, q[0], q[1]) + 0.02)); w([V(p.x, p.y, p.z + s * 11), p], '#ffd23c'); w([p, V(p.x, p.y - 7, p.z + s * 7)], '#ff7a5a'); });
    { const p = finP(s, 0.55, 0.4, s); w([V(p.x, p.y, p.z + s * 11), p], '#ffd23c'); w([p, V(p.x, p.y - 9 * Math.sin(56 * D2R), p.z + s * 9 * Math.cos(56 * D2R))], '#ff7a5a'); }
  });
  /* Rollen: Zusatzkraft an Querrudern, Flaperons und Höhenleitwerk */
  const ro = mk('roll'); ro.a = []; [0, 1].forEach(i => { const s = i ? 1 : -1; [['ail', 5.4], ['fla', 3.5]].forEach(q => { const a = arrow('#ffb224', 0.055); ro.add(a); ro.a.push({ a: a, k: q[0], i: i, p: V(X(WING.te(q[1]) - 0.4), WING.y(q[1]) + 0.05, s * q[1]) }); }); const a = arrow('#ffb224', 0.055); ro.add(a); ro.a.push({ a: a, k: 'stab', i: i, p: V(X(17.1), 2.25, s * 3.0) }); });
  /* Stabilität: Auftrieb im Neutralpunkt, Gewicht im Schwerpunkt */
  const st = mk('stab'); st.L = arrow('#4aa8ff', 0.1); st.W = arrow('#ffb224', 0.1); st.C = mesh(new T.SphereGeometry(0.17, 24, 16), ovMat('#ffb224', 0.95), CG.x, CG.y, 0); [st.L, st.W, st.C].forEach(o => st.add(o)); st.traverse(o => { if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } }); st.x = 0.9;
  /* Einlauf: Schrägstoss an den Lippen, dahinter der senkrechte Stoss; unter Mach 1,42 steht nur ein senkrechter vor dem Einlauf */
  const it = mk('intake'); it.ob = []; it.no = []; [1, -1].forEach(s => { const sheet = (P, col, o) => { const m = new T.Mesh(surf(P, 4, 4), ovMat(col, o)); it.add(m); return m; }, pt = (u, v, k) => { const p = V(X(LIPD), lerp(2.49, 1.35, u), s * lerp(lerp(1.14, 0.78, u), lerp(2.04, 1.50, u), v)); if (k) skew(p); return p; };
    it.ob.push(sheet((u, v) => pt(u, v, 1), '#ff8a4a', 0.5)); it.no.push(sheet((u, v) => { const p = pt(u, v, 0); p.x = 0; return p; }, '#ff4a3c', 0.45)); });
  /* schallnah: senkrechter Verdichtungsstoss auf dem Flügel, dahinter abgelöste Luft; über Mach 1 der Kegel */
  const mc = mk('mach'); mc.sh = [1, -1].map(s => { const m = new T.Mesh(new T.BufferGeometry(), ovMat('#ff8a4a', 0.55)); mc.add(m); return { m: m, s: s }; }); mc.key = '';
  mc.cone = new T.Mesh(new T.ConeGeometry(1, 1, 72, 1, true).translate(0, -0.5, 0).rotateZ(-PI / 2), ovMat('#ffffff', 0.10)); mc.cone.position.set(X(0.0), 2.14, 0); mc.add(mc.cone); mc.rings = [0.25, 0.5, 0.75, 1].map(f => { const m = mesh(new T.TorusGeometry(1, 0.006, 6, 90).rotateY(PI / 2), ovMat('#ffffff', 0.5)); m.f = f; mc.add(m); return m; });
  OVR.traverse(o => { o.raycast = function () {}; o.userData.keep = true; });
  const F = {}; [['lift', '#4aa8ff', 0.1], ['weight', '#ffb224', 0.1], ['vert', '#9fd0ff', 0.05], ['hor', '#3fe08a', 0.07]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } });
})();
const _a = V(0, 0, 0), _d = V(0, 0, 0), _up = V(0, 1, 0);
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k && E.fly; FORCE.visible = S.ovr === 'forces' && E.fly;
  if (OV.roll.visible) { const m = k => (E[k][0] + E[k][1]) / 2; OV.roll.a.forEach(q => { const f = (E[q.k][q.i] - m(q.k)) * (q.k === 'stab' ? 0.34 : q.k === 'fla' ? 0.16 : 0.10); q.a.set(q.p, _d.set(0, Math.sign(f) || 1, 0), Math.abs(f) < 0.02 ? 0 : clamp(1.5 * Math.sqrt(Math.abs(f)), 0.35, 2.6)); }); }      // Hinterkante unten = mehr Auftrieb = Pfeil nach oben
  if (OV.stab.visible) { const g = OV.stab, x = lerp(0.95, -1.35, sstep(0.92, 1.15, E.M)); g.x += (x - g.x) * 0.12; if (Math.abs(x - g.x) > 0.002) dirty = true; g.L.set(_a.set(CG.x + g.x, CG.y, 0), _d.set(0, 1, 0), 3.4); g.W.set(CG, _d.set(0, -1, 0), 3.4); }
  if (OV.intake.visible) { const M = E.M, ob = M > CARET_M, f = 1 - sstep(CARET_M, 1.9, M); OV.intake.ob.forEach(m => { m.visible = ob; m.position.x = 0.10 + 0.35 * f; }); OV.intake.no.forEach(m => { m.visible = M > 1; m.position.x = ob ? X(7.1) : X(LIPD) + 0.35; m.scale.set(1, ob ? 0.9 : 1.05, 1); m.position.y = ob ? 0.17 : -0.1; m.position.z = 0; }); }
  if (FORCE.visible) {
    const F = FORCE.a, u = 1.3, b = E.bank * D2R, c = toWorld(_a.copy(CG)).clone(), L = u * E.gz; F.lift.set(c, _d.set(0, Math.cos(b), Math.sin(b)), L); F.weight.set(c, _d.set(0, -1, 0), u); F.vert.set(c, _d.set(0, 1, 0), Math.max(0, L * Math.cos(b))); F.vert.visible = Math.abs(b) > 0.1; F.hor.set(c, _d.set(0, 0, Math.sign(b) || 1), Math.abs(L * Math.sin(b)));
  }
  if (OV.mach.visible) {
    const g = OV.mach, M = E.M, k = Math.round(M * 100); if (g.key !== k) {
      g.key = k; const on = M > 0.84 && M < 1.12, cs = lerp(0.42, 0.97, sstep(0.84, 1.0, M)), H = lerp(0.25, 1.35, sstep(0.84, 1.0, M));
      g.sh.forEach(q => { q.m.visible = on; if (!on) return; q.m.geometry.dispose(); q.m.geometry = surf((u, v) => { const z = lerp(2.45, 6.3, u), d = lerp(WING.le(z), WING.te(z), cs); return V(X(d), WING.y(z) + 0.03 + v * H * (1 - 0.35 * u), q.s * z); }, 20, 4); q.m.material.opacity = 0.2 + 0.4 * sstep(0.84, 0.95, M); });
      const c = M > 1.02, L = 27; g.cone.visible = c; g.rings.forEach(r => { r.visible = c; }); if (c) { const R = L * Math.tan(Math.asin(1 / M)); g.cone.scale.set(L, R, R); g.rings.forEach(r => { r.position.set(X(0) - L * r.f, 2.14, 0); r.scale.set(1, R * r.f, R * r.f); }); }
    }
  }
}
