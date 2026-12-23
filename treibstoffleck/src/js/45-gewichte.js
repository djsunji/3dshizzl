// Reiter Balance: Gewicht der Füllung je Flügel als Pfeil an ihrem Schwerpunkt, Kraft der Querruder als Pfeile an den Flügelspitzen.
const BAL = new T.Group(); BAL.visible = false; ACG.add(BAL);
const wA = [0, 1].map(() => { const a = arrow('#ff9f1a', 0.17); BAL.add(a); return a; }), aA = [0, 1].map(() => { const a = arrow('#36d0ff', 0.13); BAL.add(a); return a; });
let bank = 0, RB = null;
function placeBalance(dt) {
  RB = FL.roll(S.L, S.R, S.kt); const u = clamp(RB.use, -1, 1);
  if (S.hands) bank += (Math.abs(RB.use) > 1 ? 40 * Math.sign(-RB.use) - bank : -bank) * Math.min(1, dt * 1.4); else bank = clamp(bank - RB.use * 13 * dt, -38, 38);
  ACG.rotation.x = bank * DEG; ACG.updateMatrixWorld(true);                                              // + = rechter Flügel nach unten
  [[S.L, RB.armL, -1], [S.R, RB.armR, 1]].forEach(([q, a, sd], i) => { const p = E.wm(E.W[sd], a, 0.35).sub(REF); wA[i].set(p.add(V(0, 0.2, 0)), V(0, -1, 0), 0.6 + q / 1000 * 1.05); wA[i].visible = q > 40; });
  [-1, 1].forEach((sd, i) => { const f = -u * sd * (S.hands ? 1 : 0), p = E.wm(E.W[sd], 14.4, 0.75).sub(REF); aA[i].visible = Math.abs(f) > 0.015; if (aA[i].visible) aA[i].set(p.add(V(0, 0.25 * Math.sign(f), 0)), V(0, Math.sign(f), 0), 0.9 + 5.2 * Math.abs(f)); });
  return u;
}
