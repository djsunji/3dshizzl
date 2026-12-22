/* F/A-18C, Teil 55: Pfeile und Luft im 3D-Bild (S.ovr): vortex (Wirbel der Strakes), forces (Kräfte im Kurvenflug), roll (Zusatzkräfte beim Rollen),
   mach (Verdichtungsstoss auf dem Flügel, Machkegel), intake (Luft in den Einlauf, Punkte in 25-triebwerk.js), radar (Keule in 30-systeme.js). */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const CG = V(-0.6, 2.1, 0);
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 12), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
(function () {
  const mk = k => { const g = new T.Group(); OV[k] = g; g.visible = false; OVR.add(g); return g; };
  /* Wirbel: Schraubenlinien vom LEX über den Flügel zu den Seitenflossen; vorn eng, nach dem Aufplatzen weit und unruhig */
  const vx = () => S.ovr === 'vortex' && E.fly, axis = (s, d) => { const f = clamp((d - 3.9) / 11.6, 0, 1); return V(X(d), 2.52 + 0.75 * Math.pow(f, 1.25), s * (0.80 + 0.42 * f)); };
  [1, -1].forEach(s => {
    const helix = (d0, d1, r0, r1, ph, w, wob) => { const p = []; for (let i = 0; i <= 70; i++) { const u = i / 70, d = lerp(d0, d1, u), c = axis(s, d), a = ph + w * (d - d0) * TAU, r = lerp(r0, r1, u) * (1 + (wob || 0) * Math.sin(i * 1.7 + ph * 5)); p.push(V(c.x, c.y + r * Math.sin(a), c.z - s * r * Math.cos(a) * 1)); } return p; };
    for (let k = 0; k < 6; k++) {
      const ph = k / 6 * TAU;
      flow(helix(3.9, 9.6, 0.03, 0.27, ph, 0.42), { col: '#bfeaff', v: 5.5, size: 0.014, gap: 0.20, on: () => vx() && E.alpha > 9, rate: () => 0.7 + E.alpha / 45 });
      flow(helix(9.6, 16.5, 0.27, 0.40, ph + 2.39 * TAU, 0.34), { col: '#bfeaff', v: 5.5, size: 0.014, gap: 0.22, on: () => vx() && E.alpha > 9 && E.alpha <= 32, rate: () => 0.7 + E.alpha / 45 });
      flow(helix(9.6, 16.8, 0.3, 1.05, ph + 2.39 * TAU, 0.21, 0.35), { col: '#ffb27a', v: 3.2, size: 0.019, gap: 0.24, on: () => vx() && E.alpha > 32 });
    }
    /* Luft, die von unten um die scharfe Kante strömt */
    [4.3, 5.2, 6.1, 7.0, 8.0].forEach(d => { const e = lerp(0.85, 1.36, (d - 4.3) / 3.7), c = axis(s, d + 0.9); flow(rline([V(X(d - 0.9), 1.75, s * (e + 0.15)), V(X(d), 2.22, s * (e + 0.13)), V(X(d + 0.4), 2.62, s * (e + 0.02)), V(X(d + 0.9), c.y + 0.2, s * (c.z * s - 0.05))], 0.2, 6), { col: '#8fdcff', v: 2.6, size: 0.012, gap: 0.16, on: () => vx() && E.alpha > 9 }); });
  });
  /* gewöhnliche Strömung über den Flügel */
  [1, -1].forEach(s => [2.0, 2.8, 3.6, 4.4, 5.2].forEach(z => { const le = WING.le(z), te = WING.te(z), y = WING.y(z); flow(rline([V(X(le - 2.6), y - 0.05, s * z), V(X(le - 0.2), y + 0.03, s * z), V(X(lerp(le, te, 0.25)), y + 0.17, s * z), V(X(te), y + 0.06, s * z), V(X(te + 2.6), y - 0.22, s * z)], 0.4, 6), { col: '#8fdcff', v: 5, size: 0.013, gap: 0.34, on: () => vx() && E.alpha <= 34 }); }));
  /* Rollen: Zusatzkraft an Querrudern und Höhenleitwerk */
  const ro = mk('roll'); ro.a = []; [0, 1].forEach(i => { const s = i ? 1 : -1; [['ail', V(X(12.1), 1.98, s * 4.6), 0.05], ['stab', V(X(15.9), 1.87, s * 2.2), 0.05]].forEach(q => { const a = arrow('#ffb224', q[2]); ro.add(a); ro.a.push({ a: a, k: q[0], i: i, p: q[1], v: 0 }); }); });
  /* schallnah: senkrechter Verdichtungsstoss auf dem Flügel, dahinter abgelöste Luft; über Mach 1 der Kegel */
  const mc = mk('mach'); mc.sh = [1, -1].map(s => { const m = new T.Mesh(new T.BufferGeometry(), ovMat('#ff8a4a', 0.55)); mc.add(m); return { m: m, s: s }; }); mc.key = '';
  mc.cone = new T.Mesh(new T.ConeGeometry(1, 1, 72, 1, true).translate(0, -0.5, 0).rotateZ(-PI / 2), ovMat('#ffffff', 0.10)); mc.cone.position.set(X(0.0), 1.68, 0); mc.add(mc.cone); mc.rings = [0.25, 0.5, 0.75, 1].map(f => { const m = mesh(new T.TorusGeometry(1, 0.006, 6, 90).rotateY(PI / 2), ovMat('#ffffff', 0.5)); m.f = f; mc.add(m); return m; });
  OVR.traverse(o => { o.raycast = function () {}; o.userData.keep = true; });
  const F = {}; [['lift', '#4aa8ff', 0.1], ['weight', '#ffb224', 0.1], ['vert', '#9fd0ff', 0.05], ['hor', '#3fe08a', 0.07]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } });
})();
const _a = V(0, 0, 0), _d = V(0, 0, 0), _up = V(0, 1, 0);
function updateOvr() {
  for (const k in OV) OV[k].visible = S.ovr === k && E.fly; FORCE.visible = S.ovr === 'forces' && E.fly;
  if (OV.roll.visible) { const m = (E.stab[0] + E.stab[1]) / 2, c = (E.ail[0] + E.ail[1]) / 2; OV.roll.a.forEach(q => { const f = q.k === 'ail' ? (E.ail[q.i] - c) * 0.12 : (E.stab[q.i] - m) * 0.30; q.a.set(q.p, _d.set(0, Math.sign(f) || 1, 0), clamp(Math.abs(f), 0, 2.4)); }); }      // Hinterkante unten = mehr Auftrieb = Pfeil nach oben
  if (FORCE.visible) {
    const F = FORCE.a, u = 1.3, b = E.bank * D2R, c = toWorld(_a.copy(CG)).clone(), L = u * E.gz; F.lift.set(c, _d.set(0, Math.cos(b), Math.sin(b)), L); F.weight.set(c, _d.set(0, -1, 0), u); F.vert.set(c, _d.set(0, 1, 0), Math.max(0, L * Math.cos(b))); F.vert.visible = Math.abs(b) > 0.1; F.hor.set(c, _d.set(0, 0, Math.sign(b) || 1), Math.abs(L * Math.sin(b)));
  }
  if (OV.mach.visible) {
    const g = OV.mach, M = E.M, k = Math.round(M * 100); if (g.key !== k) {
      g.key = k; const on = M > 0.84 && M < 1.12, cs = lerp(0.42, 0.97, sstep(0.84, 1.0, M)), H = lerp(0.25, 1.35, sstep(0.84, 1.0, M));
      g.sh.forEach(q => { q.m.visible = on; if (!on) return; q.m.geometry.dispose(); q.m.geometry = surf((u, v) => { const z = lerp(1.45, 5.5, u), d = lerp(WING.le(z), WING.te(z), cs); return V(X(d), WING.y(z) + 0.03 + v * H * (1 - 0.35 * u), q.s * z); }, 20, 4); q.m.material.opacity = 0.2 + 0.4 * sstep(0.84, 0.95, M); });
      const c = M > 1.02, L = 25; g.cone.visible = c; g.rings.forEach(r => { r.visible = c; }); if (c) { const R = L * Math.tan(Math.asin(1 / M)); g.cone.scale.set(L, R, R); g.rings.forEach(r => { r.position.set(X(0) - L * r.f, 1.68, 0); r.scale.set(1, R * r.f, R * r.f); }); }
    }
  }
}
