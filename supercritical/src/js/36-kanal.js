// Windkanal: ein Flügelstück, oder zwei übereinander zum Vergleich (oben klassisch, unten überkritisch). Die Nase zeigt nach links, die Luft kommt von links.
const FW = group(scene, [0, 3.5, 0]), CL0 = 2.7, CW0 = 1.9; FW.visible = false;
const A1 = makeFlow(FW, CL0, CW0), B1 = makeFlow(FW, CL0, CW0); let lay = '';
const foilA = () => S.foil === 'own' ? foilOf('own', S.t, S.a, S.b) : foilOf(S.foil, S.t);
function placeTun(dt) {
  const k = String(S.duo); if (lay !== k) { lay = k; const h = 1.02 * CL0; A1.g.position.y = S.duo ? -h / 2 + 0.02 : 0; B1.g.position.y = h / 2 + 0.02; A1.window(S.duo ? -0.34 : -0.62, S.duo ? 0.62 : 0.86); B1.window(-0.34, 0.62); B1.g.visible = S.duo; shadows(); }
  const M = S.M / 100, C1 = S.CL / 100, a = S.duo ? foilOf('s', S.t) : foilA(); A1.setFoil(a); A1.sol.set(a, M, C1); if (S.duo) { const b = foilOf('n', S.t); B1.setFoil(b); B1.sol.set(b, M, C1); }
  const ms = LOW ? 9 : 10; A1.step(S.duo && B1.sol.busy ? ms / 2 : ms, dt); if (S.duo) B1.step(ms / 2, dt);
}
const settleTun = () => { placeTun(0); A1.sol.settle(); A1.step(0, 0); if (S.duo) { B1.sol.settle(); B1.step(0, 0); } };
// kleine Tafel der Ergebnisse (tafel.json): Wellenwiderstand, Mach vor dem Stoss, Ort des Stosses
const TF = /*TAFEL*/null, tfRow = (k, c) => TF.r[k + '12_' + c], tfAt = (k, c, M, j) => SW.tab(TF.M.map((m, i) => [m, tfRow(k, c)[i][j]]), M);
// Widerstandsanstieg: Steigung 0.1 der Kurve, zwischen den Mitten der Tafelschritte gemittelt
const mddOf = (k, c) => { const r = tfRow(k, c), M = TF.M; let a = null; for (let i = 1; i < M.length; i++) { const s = (r[i][0] - r[i - 1][0]) / 1e4 / (M[i] - M[i - 1]), m = (M[i] + M[i - 1]) / 2; if (s > 0.1) return a ? lerp(a[0], m, (0.1 - a[1]) / (s - a[1])) : m; a = [m, s]; } return 0.79; };
// Regel nach Korn für ganze Flügel: M · cos Λ = κ − (t/c) / cos Λ − cl / (10 cos² Λ). κ aus der eigenen Rechnung
const KAP = { n: 0.87, s: 0.92 }, korn = (k, t, sw, cl) => { const c = Math.cos(sw * DEG); return (KAP[k] - t / c - cl / (10 * c * c)) / c; };
