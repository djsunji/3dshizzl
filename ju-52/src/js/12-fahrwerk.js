/* Junkers Ju 52/3m, Teil 12: festes Fahrwerk mit Spornrad, Druckluftbremsen. Die Bremsventile sitzen an den Gashebeln: ein Hebel, der über den Leerlauf hinaus
   zurückgezogen wird, lässt Druckluft in die Bremse seiner Seite (Mitte: beide Seiten). */
const WH = { d: 4.62, h: -2.59, z: 2.0, r: 0.54, w: 0.34 }, TWH = { d: 17.68, h: -0.35, r: 0.28, w: 0.15 };
const pMain = part('main-gear', 'gear'), pSpat = part('gear-struts', 'gear'), pBrk = part('wheel-brakes', 'gear'), pTail = part('tailwheel', 'gear'), pBLine = part('brake-lines', 'gear'), pBottle = part('air-bottle', 'gear');
const wheels = [], brakeShoes = [];
function tyre(R, w, rim, tread) {
  const g = new T.Group(); g.add(mesh(revolve([[rim, -w * 0.42], [R * 0.80, -w * 0.5], [R * 0.93, -w * 0.42], [R * 0.99, -w * 0.2], [R, 0], [R * 0.99, w * 0.2], [R * 0.93, w * 0.42], [R * 0.80, w * 0.5], [rim, w * 0.42]], { axis: 'z', seg: 56, crease: 50 }), MAT.rubber));
  if (tread) [-0.24, -0.08, 0.08, 0.24].forEach(k => g.add(mesh(new T.TorusGeometry(R * (0.985 - Math.abs(k) * 0.08), 0.004, 4, 56), MAT.black, 0, 0, k * w)));
  g.add(mesh(revolve([[rim * 0.98, -w * 0.4], [rim * 1.04, -w * 0.43], [rim * 1.04, w * 0.43], [rim * 0.98, w * 0.4], [rim * 0.88, w * 0.18], [rim * 0.3, w * 0.36], [0, w * 0.38], [0, -w * 0.1], [rim * 0.88, -w * 0.1]], { axis: 'z', seg: 40 }), MAT.alu));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.add(rod(V(Math.cos(a) * rim * 0.42, Math.sin(a) * rim * 0.42, w * 0.33), V(Math.cos(a) * rim * 0.42, Math.sin(a) * rim * 0.42, w * 0.375), 0.012, MAT.steel, 6)); }
  fuse(g); return g;
}
(function () {
  [-1, 1].forEach((s, i) => {
    const c = at(WH.d, WH.h, s * WH.z), spin = new T.Group(); spin.position.copy(c); const t = tyre(WH.r, WH.w, 0.265, true); if (s < 0) t.rotation.y = PI; spin.add(t); pMain.g.add(spin); wheels.push(spin);
    const zi = s * (WH.z - 0.24), zo = s * (WH.z + 0.02), ax = V(c.x, c.y, zi); pSpat.g.add(rod(V(c.x, c.y, s * (WH.z - 0.42)), V(c.x, c.y, s * (WH.z + 0.14)), 0.036, MAT.steel, 14)); void zo;
    /* Federbein aussen am Vorderholm, hintere Strebe zum Hinterholm, Schrägstrebe zum Rumpf */
    const top = at(4.42, -1.22, s * 1.66), oil = ax.clone().lerp(top, 0.42);
    pSpat.g.add(rod(ax, oil, 0.036, MAT.chrome, 16), rod(oil, top, 0.062, MAT.kase, 18), rod(oil.clone().lerp(top, 0.02), oil.clone().lerp(top, 0.08), 0.07, MAT.alu, 18));
    pSpat.g.add(rod(ax, at(6.26, -1.34, s * 1.52), 0.034, MAT.kase, 12), rod(V(c.x, c.y, s * (WH.z - 0.40)), at(4.60, -1.40, s * 0.62), 0.032, MAT.kase, 12), rod(at(6.0, -1.45, s * 1.45), at(5.2, -1.38, s * 0.66), 0.02, MAT.kase, 10));
    pSpat.g.add(ball(0.055, MAT.steel, ax.x, ax.y, ax.z, 14));
    /* Bremstrommel und Backen */
    const bg = new T.Group(); bg.position.set(c.x, c.y, s * (WH.z - 0.10)); const dr = mesh(revolve([[0.235, -0.03], [0.25, -0.03], [0.25, 0.05], [0.235, 0.05]], { axis: 'z', seg: 44 }), MAT.steel); bg.add(dr); pBrk.g.add(bg);
    pBrk.g.add(mesh(revolve([[0.05, -0.012], [0.24, -0.012], [0.24, 0.004], [0.05, 0.004]], { axis: 'z', seg: 40 }), MAT.kase, c.x, c.y, s * (WH.z - 0.16)));
    const sh = []; [0, 1].forEach(k => { const h = new T.Group(); h.position.set(c.x, c.y, s * (WH.z - 0.10)); const a0 = (k ? PI : 0) + 0.35, P = range(a0, a0 + PI - 0.7, 18).map(a => V(Math.cos(a) * 0.212, Math.sin(a) * 0.212, 0)); h.add(mesh(sweep(P, 0.017, 6), MAT.seal)); h.userData.dir = k ? -1 : 1; pBrk.g.add(h); sh.push(h); });
    pBrk.g.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.09, 14), MAT.alu, c.x + 0.21, c.y, s * (WH.z - 0.11))); brakeShoes.push(sh);
    pipe(pBLine, [[at(2.44, -0.3, 0).x, H0 - 0.3, s * 0.1], [at(2.6, -0.95, 0).x, H0 - 0.95, s * 0.3], [at(4.3, -1.2, 0).x, H0 - 1.2, s * 0.5], [top.x - 0.05, top.y, top.z], [ax.x + 0.06, ax.y + 0.1, ax.z], [c.x + 0.21, c.y + 0.05, s * (WH.z - 0.15)]], 0.008, MAT.s_pneu, { rad: 0.1, flow: { col: SYS.pneu, v: 0.9, gap: 0.16, on: () => (E.brake || [0, 0])[i] > 0.05 } });
  });
  /* Druckluftflasche im Rumpf */
  const b = at(3.05, -0.95, 0.32); pBottle.g.add(rod(b, b.clone().add(V(-0.55, 0, 0)), 0.075, MAT.s_pneu, 20), ball(0.075, MAT.s_pneu, b.x, b.y, b.z, 16), ball(0.075, MAT.s_pneu, b.x - 0.55, b.y, b.z, 16), rod(b.clone().add(V(0.05, 0, 0)), b.clone().add(V(0.12, 0, 0)), 0.018, MAT.brass, 10));
  pipe(pBLine, [[b.x + 0.12, b.y, b.z], [b.x + 0.42, b.y, b.z], [at(2.44, -0.3, 0).x, H0 - 0.3, 0.1]], 0.008, MAT.s_pneu, { rad: 0.06, flow: { col: SYS.pneu, v: 0.7, gap: 0.14, on: () => { const q = E.brake || [0, 0]; return q[0] + q[1] > 0.05; } } });
  void WH;
})();
/* Spornrad: frei drehbar, gefedert */
const tailSwivel = new T.Group(), tailSpin = new T.Group();
(function () {
  const c = at(TWH.d, TWH.h, 0), top = at(17.42, 0.34, 0); tailSwivel.position.set(top.x, 0, 0); tailSpin.position.set(c.x - top.x, c.y, 0); tailSpin.add(tyre(TWH.r, TWH.w, 0.12)); tailSwivel.add(tailSpin);
  [-1, 1].forEach(s => tailSwivel.add(rod(V(c.x - top.x, c.y, s * 0.105), V(0, top.y - 0.22, s * 0.06), 0.02, MAT.kase, 10))); tailSwivel.add(rod(V(c.x - top.x, c.y, -0.12), V(c.x - top.x, c.y, 0.12), 0.018, MAT.steel, 10), rod(V(0, top.y - 0.26, 0), V(0, top.y - 0.05, 0), 0.05, MAT.kase, 16));
  pTail.g.add(tailSwivel, rod(V(top.x, top.y - 0.05, 0), V(top.x, top.y + 0.22, 0), 0.036, MAT.chrome, 14), rod(V(top.x, top.y - 0.03, 0), at(16.95, 0.02, 0), 0.02, MAT.kase, 10));
})();
function setGear(turn, brake, castor) { wheels.forEach(w => { w.rotation.z = -turn; }); tailSpin.rotation.z = -turn * WH.r / TWH.r; tailSwivel.rotation.y = castor; brakeShoes.forEach((l, i) => l.forEach(h => { h.position.y = at(0, WH.h, 0).y + h.userData.dir * 0.007 * brake[i]; })); }
