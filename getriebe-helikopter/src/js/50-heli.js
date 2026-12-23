// Die echten Hubschrauber mit durchsichtiger Haut: UH-60 (Turbinen) und R44 (Kolbenmotor mit Riemen). Ausgeschnitten von antrieb-auszug.js.
function makeHeli(parent, id) {
  const g = group(parent), h = window.ANTRIEB[id](T, {}); g.add(h.ROOT); const U = { g, h, ph: 0, e: [0, 0], fan: 0, L: {} }, q = (p) => V(p[0], p[1], p[2]);
  const pf = (pts, col, n, sz) => flow(g, way(pts.map(p => q(p)), 0.25), { n, size: sz || 0.13, v: 2.6, rad: 0.01, col, even: true });
  if (id === 'uh60') {
    const top = 0.0; U.fE = [-1, 1].map(s => pf([[-1.5, 2.72, s * 0.83], [-0.42, 2.72, s * 0.83], [-0.1, 2.66, s * 0.36], [0, 2.78, s * 0.1]], '#ff8a1f', 9)); U.fR = pf([[0.0, 2.75, 0.13], [0.03, 3.9, 0.13], [0.03, 4.5, 0.13]], '#4aa3ff', 6); const tl = [[-0.3, 2.62, 0], [-3.05, 2.4, 0], [-7.7, 1.6, 0], [-7.95, 1.6, 0.0], [-9.8, 3.5, 0.05]]; U.fT = pf(tl, '#3fd58a', 34); U.fA = pf([[0.03, 4.5, 0.13], [0.03, 3.9, 0.13], [0.0, 2.75, 0.13]], '#8f7bff', 6);
    Object.assign(U.L, { eng: V(-1.1, 2.95, 0.85), mgb: V(0.15, 3.15, 0.2), igb: V(-7.92, 1.62, 0), tgb: V(-9.93, 3.72, 0), sh: V(-4.6, 2.2, 0), tr: V(-9.95, 4.7, 0.3), rot: V(3.4, 3.7, 1.2), fw: V(-0.33, 2.62, 0.72), cool: V(-2.18, 2.85, 0) });
  } else Object.assign(U.L, h.L);
  U.upd = (dt, s, o) => { h.step(U, dt, s, o); if (U.fE) { const act = S.power; U.fE.forEach((f, i) => { f.v = act && s.lock[i] ? 0.6 + 1.2 * s.p[i] : 0; }); const any = s.lock[0] || s.lock[1]; U.fR.v = act && any ? 1 : 0; U.fA.v = act && !any && s.nr > 20 ? s.nr / 100 : 0; U.fT.v = act && s.nr > 15 ? s.nr / 100 : 0; } }; return U;
}
