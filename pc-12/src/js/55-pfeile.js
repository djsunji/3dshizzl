/* PC-12, Teil 55: Pfeile und Luft im Flug. Nachlauf des Propellers mit Drall, Luft über den Flügel (anliegend oder abgelöst), Randwirbel, Kräfte. */
const OVR = new T.Group(), OV = {}; root.add(OVR);
const FORCE = new T.Group(); scene.add(FORCE);                                                // hängt an der Szene: Gewicht zeigt immer nach unten
const ovMat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o == null ? 0.95 : o, side: T.DoubleSide, depthWrite: o == null });
function arrow(col, r) { const g = new T.Group(), m = ovMat(col), s = mesh(new T.CylinderGeometry(r, r, 1, 12), m), h = mesh(new T.ConeGeometry(r * 2.8, r * 7, 16), m); g.add(s); g.add(h); g.set = (a, d, len) => { g.visible = len > 0.03; const L = Math.max(0.001, len - r * 7); g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, d); s.scale.y = L; s.position.y = L / 2; h.position.y = L + Math.min(len, r * 7) / 2; h.scale.y = Math.min(1, len / (r * 7)); }; g.mat = m; return g; }
(function () {
  const on = k => () => S.ovr === k && E.fly && !inCockpit;
  /* Nachlauf mit Drall: von hinten gesehen im Uhrzeigersinn um den Rumpf, trifft die linke Seite der Seitenflosse */
  for (let k = 0; k < 7; k++) { const p = [], a0 = k / 7 * TAU; for (let i = 0; i <= 110; i++) { const u = i / 110, x = 6.05 - u * 14.6, a = a0 + u * 3.4, w = sstep(0, 0.16, u), r = lerp(1.0, 1.16, w) + (k % 2) * 0.1, cy = lerp(AXIS, 1.95, sstep(0.05, 0.7, u)); p.push(V(x, cy + r * Math.cos(a), r * Math.sin(a) * (1 - 0.1 * w))); } flow(p, { col: '#8fdcff', v: 6, size: 0.02, gap: 0.3, on: on('slip'), rate: () => 0.35 + 0.8 * clamp(E.e.p / 1200, 0, 1) }); }
  /* Luft über den Flügel: anliegend, bei grossem Anstellwinkel löst sie sich hinten ab */
  const bad = () => E.stall || E.alpha > 13.5;
  [1, -1].forEach(s => [1.5, 2.7, 3.9, 5.1, 6.3].forEach((z, n) => {
    const le = WING.le(z), te = WING.te(z), y = WING.y(z), c = te - le, sep = n < 3;
    flow(rline([V(X(le - 2.6), y - 0.12, s * z), V(X(le - 0.2), y + 0.0, s * z), V(X(le + 0.28 * c), y + 0.25, s * z), V(X(te), y + 0.06, s * z), V(X(te + 3), y - 0.32, s * z)], 0.4, 6), { col: '#8fdcff', v: 5, size: 0.017, gap: 0.34, on: () => on('air')() && !(sep && bad()) });
    if (!sep) return;
    flow(rline([V(X(le - 2.6), y - 0.3, s * z), V(X(le - 0.2), y - 0.02, s * z), V(X(le + 0.2 * c), y + 0.27, s * z), V(X(le + 0.4 * c), y + 0.36, s * z)], 0.3, 6), { col: '#8fdcff', v: 4, size: 0.017, gap: 0.34, on: () => on('air')() && bad() });
    for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i <= 40; i++) { const u = i / 40; p.push(V(X(le + 0.4 * c + u * 3.4), y + 0.34 + 0.25 * u + (0.08 + 0.26 * u) * Math.sin(u * 23 + k * 2 + z), s * (z + (0.1 + 0.3 * u) * Math.cos(u * 19 + k * 2.4 + z)))); } flow(p, { col: '#ffb27a', v: 3, size: 0.021, gap: 0.26, on: () => on('air')() && bad() }); }
  }));
  /* Randwirbel hinter den Winglets */
  [1, -1].forEach(s => { for (let k = 0; k < 5; k++) { const p = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = k / 5 * TAU + u * 4.6 * TAU, r = 0.06 + 0.62 * Math.pow(u, 0.6); p.push(V(X(6.7) - u * 13, 2.05 - 0.7 * u + r * Math.sin(a), s * (7.9 - 0.35 * u) - s * r * Math.cos(a))); } flow(p, { col: '#bfeaff', v: 6, size: 0.018, gap: 0.3, on: on('wake'), rate: () => 0.5 + E.cl * 0.6 }); } });
  /* Kräfte: Auftrieb, Gewicht, Vortrieb, Widerstand */
  const F = {}; [['lift', '#4aa8ff', 0.09], ['weight', '#ffb224', 0.09], ['thrust', '#3fe08a', 0.075], ['drag', '#ff6a4a', 0.075]].forEach(q => { const a = arrow(q[1], q[2]); F[q[0]] = a; FORCE.add(a); }); FORCE.a = F; FORCE.visible = false; FORCE.traverse(o => { o.raycast = function () {}; if (o.isMesh) { o.material.depthTest = false; o.renderOrder = 9; } });
})();
const _a = V(0, 0, 0), _d = V(0, 0, 0);
function updateOvr() {
  FORCE.visible = S.ovr === 'forces' && E.fly && !inCockpit; if (!FORCE.visible) return;
  const F = FORCE.a, W = massOf(E) * G0, u = 3.6 / W, b = E.bank * D2R, g = E.gam, c = toWorld(_a.copy(CG)).clone(), k = 5;          // Schub und Widerstand fünfmal so lang gezeichnet
  F.lift.set(c, _d.set(-Math.sin(g), Math.cos(b) * Math.cos(g), Math.sin(b)).normalize(), u * (E.L || W)); F.weight.set(c, _d.set(0, -1, 0), u * W); F.thrust.set(toWorld(V(X(0.3), AXIS, 0)), _d.set(1, 0, 0).applyQuaternion(root.quaternion), Math.max(0, u * E.Tn * k)); F.drag.set(toWorld(V(X(8.6), 2.0, 0)), _d.set(-Math.cos(g), -Math.sin(g), 0), u * E.D * k);
}
