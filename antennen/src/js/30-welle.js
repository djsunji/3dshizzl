// Welle zwischen zwei Dipolen, 1 Einheit = 1 m: elektrisches Feld (orange) und magnetisches Feld (blau) quer zur Ausbreitung (+x), Empfangsantenne drehbar mit Messuhr.
const WAV = group(scene), WX = 5.2, WFL = -2.7;
const WV = (function () {
  const o = {}, N = 260, na = 66; stand(WAV, -WX, 0, WFL, -0.12); stand(WAV, WX, 0, WFL, -0.12);
  const dip = (x) => { const g = group(WAV, [x, 0, 0]), a = [1, -1].map(s => { const m = mesh(new T.CylinderGeometry(0.045, 0.045, 1, 14), GOLD, g); m.castShadow = true; m.userData.s = s; return m; }); mesh(new T.SphereGeometry(0.1, 20, 14), DARK, g); g.arms = a; g.setL = l => a.forEach(m => { m.scale.y = Math.max(0.01, l / 2 - 0.07); m.position.y = m.userData.s * (0.07 + m.scale.y / 2); }); return g; };
  o.tx = dip(-WX); o.tx2 = dip(-WX); o.rx = dip(WX); o.box = rbox(WAV, 1.1, 0.75, 0.8, GREYB, [-WX, WFL + 0.42, 1.0], null, 0.08, 0.04); text(WAV, 'TRANSMITTER', 0.95, 0.17, [-WX, WFL + 0.42, 1.41]); hose(WAV, [[-WX, -0.02, 0.05], [-WX + 0.02, -0.5, 0.3], [-WX, WFL + 1.2, 0.95], [-WX, WFL + 0.75, 1.0]], 0.035, MATS.wireK, 0.3);
  o.met = meter(WAV, [WX, -1.75, 0.75], '%', 100, 20); hose(WAV, [[WX, -0.02, 0.05], [WX, -0.6, 0.35], [WX, -1.35, 0.7]], 0.035, MATS.wireK, 0.3); rod(WAV, [WX, WFL, 0.68], [WX, -1.9, 0.68], 0.05, MATS.plastic);
  o.axis = rod(WAV, [-WX, 0, 0], [WX, 0, 0], 0.014, bas('#8c98a8'));
  o.eC = curtain(WAV, N, CE, 0.2); o.hC = curtain(WAV, N, CH, 0.2); o.eS = strand(WAV, N, 0.034, mStd(CE, { emissive: CE, emissiveIntensity: 0.35 })); o.hS = strand(WAV, N, 0.034, mStd(CH, { emissive: CH, emissiveIntensity: 0.35 }));
  o.eA = arrows(WAV, na, 0.075, CE); o.hA = arrows(WAV, na, 0.075, CH); o.s2 = strand(WAV, N, 0.034, mStd('#16a34a', { emissive: '#16a34a', emissiveIntensity: 0.35 })); o.c2 = curtain(WAV, N, '#16a34a', 0.2);
  o.dl = dim(WAV, '#d6246e'); o.da = dim(WAV, '#16a34a'); o.dp = dim(WAV, '#16a34a'); o.dir = arrow('#8a97a8', 0.05); WAV.add(o.dir); o.dir.set(V(-1, 2.05, 0), V(1, 0, 0), 2.0); o.big = 0;
  // Feld am Ort x (Anteil des Umlaufs t): zirkular rechtsdrehend, von hinten gesehen im Uhrzeigersinn
  o.E = (x, t) => { const a = S.amp * 1.45 * smooth(x + WX, 0, 0.5), p = TAU * (t - (x + WX) / o.lam), c = a * Math.cos(p); return S.pol === 'v' ? [c, 0] : S.pol === 'h' ? [0, c] : [0.75 * c, 0.75 * a * Math.sin(p)]; };   // [y, z]
  o.lam = 3; o.N = N; o.na = na; return o;
})();
function drawWave(t, dt) {
  const o = WV; o.lam = R.lambda(S.f); const L = o.lam / 2; o.tx.setL(L); o.tx2.setL(L); o.rx.setL(L); o.tx.rotation.x = S.pol === 'h' ? Math.PI / 2 : 0; o.tx2.visible = S.pol === 'c'; o.tx2.rotation.x = Math.PI / 2; o.rx.rotation.x = S.tilt * DEG;
  for (let i = 0; i <= o.N; i++) { const x = lerp(-WX, WX, i / o.N), [y, z] = o.E(x, t); o.eS.set(i, x, y, z); o.eC.set(i, x, 0, 0, x, y, z); if (S.hf) { o.hS.set(i, x, -z, y); o.hC.set(i, x, 0, 0, x, -z, y); } if (S.two) { const c = S.amp * 1.45 * smooth(x + WX, 0, 0.5) * Math.cos(TAU * (t - (x + WX) / o.lam) - S.dph * DEG); o.s2.set(i, x, c, 0); o.c2.set(i, x, 0, 0, x, c, 0); } }
  o.eS.done(); o.eC.done(); o.hS.visible = o.hC.visible = o.hA.visible = S.hf && !S.two; if (S.hf) { o.hS.done(); o.hC.done(); } o.s2.visible = o.c2.visible = S.two; if (S.two) { o.s2.done(); o.c2.done(); }
  for (let i = 0; i < o.na; i++) { const x = lerp(-WX + 0.25, WX - 0.1, i / (o.na - 1)), [y, z] = o.E(x, t); o.eA.put(i, x, 0, 0, 0, y, z); if (S.hf) o.hA.put(i, x, 0, 0, 0, -z, y); } o.eA.visible = !S.two; o.eA.done(); o.hA.done();
  const w = clamp(o.lam, 0, 8), y = -1.95, x0 = -w / 2; o.dl.set(V(x0, y, 0), V(x0 + w, y, 0), V(0, 1, 0), 0.022); const ph = S.dph / 360 * o.lam; o.dp.visible = S.two && S.dph > 0; o.dl.visible = !S.two; if (S.two) o.dp.set(V(-ph / 2, y, 0), V(ph / 2, y, 0), V(0, 1, 0), 0.022); o.da.visible = false;
  o.met.set(100 * S.amp * R.receive(S.pol, S.tilt), dt || undefined);
}
