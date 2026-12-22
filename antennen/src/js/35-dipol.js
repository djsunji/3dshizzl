// Dipol von innen nach aussen: Stab mit Strom und Spannung, Feldlinien, die sich ablösen, Strahlungskörper; dieselbe Antenne als Viertelwelle über einer Metallfläche.
const DIP = group(scene), DLAM = 3.4, DFL = -3.6;
const DI = (function () {
  const o = {}, N = 80; o.sheet = fieldSheet(DIP, 17, 10); o.sheet.u.uLam.value = DLAM; o.arm = [1, -1].map(s => { const m = mesh(new T.CylinderGeometry(0.06, 0.06, 1, 18), GOLD, DIP); m.castShadow = true; m.userData.s = s; return m; });
  o.hub = mesh(new T.SphereGeometry(0.12, 24, 16), DARK, DIP); o.box = group(DIP); rbox(o.box, 1.9, 1.0, 1.1, GREYB, [0, DFL + 0.5, -1.9], null, 0.1, 0.05); text(o.box, 'TRANSMITTER', 1.6, 0.26, [0, DFL + 0.5, -1.34]); hose(DIP, [[0, 0, -0.08], [0, -0.05, -1.0], [0, -1.2, -1.9], [0, DFL + 0.95, -1.9]], 0.05, MATS.wireK, 0.6);
  o.plate = group(DIP); add(o.plate, rev([[0, -0.06], [2.6, -0.06], [2.64, -0.03], [2.6, 0], [0, 0]], MATS.alu, { seg: 96 })); for (const a of [0.6, 2.2, 4.0, 5.4]) rod(o.plate, [2.2 * Math.cos(a), -0.05, 2.2 * Math.sin(a)], [2.2 * Math.cos(a), DFL, 2.2 * Math.sin(a)], 0.05, DARK);
  o.img = mesh(new T.CylinderGeometry(0.06, 0.06, 1, 18), bas('#d9a83a', { transparent: true, opacity: 0.35, depthWrite: false }), DIP); o.img.renderOrder = 5;
  o.cu = arrows(DIP, 14, 0.1, CI); o.iS = strand(DIP, N, 0.03, mStd(CI, { emissive: CI, emissiveIntensity: 0.4 })); o.uS = strand(DIP, N, 0.03, mStd('#1d9bf0', { emissive: '#1d9bf0', emissiveIntensity: 0.4 })); o.iC = curtain(DIP, N, CI, 0.25); o.uC = curtain(DIP, N, '#1d9bf0', 0.25);
  o.lobe = lobe(DIP, 96, 72); o.N = N; o.key = ''; o.dl = dim(DIP, '#d6246e'); o.P = null; return o;
})();
const dipL = () => S.gnd ? S.L / 2 : S.L;                                                      // S.L: ganzer Dipol; über Metall steht die Hälfte davon
function drawDip(t, dt) {
  const o = DI, l = S.L * DLAM / 2, mt = clamp(isFinite(R.match(S.L)) ? R.match(S.L) : 0, 0, 1), pat = S.show !== 'field', ct = Math.cos(TAU * t), st = Math.sin(TAU * t);
  o.arm.forEach(m => { m.scale.y = Math.max(0.02, l - 0.1); m.position.y = m.userData.s * (0.1 + (l - 0.1) / 2); }); o.arm[1].visible = !S.gnd; o.plate.visible = S.gnd; o.hub.position.y = S.gnd ? 0.05 : 0; o.img.visible = S.gnd; o.img.scale.y = l - 0.1; o.img.position.y = -(0.1 + (l - 0.1) / 2);
  const u = o.sheet.u; u.uL.value = S.L; u.uT.value = t; u.uGnd.value = S.gnd ? 1 : 0; u.uK.value = lerp(0.4, 1, Math.sqrt(mt)); u.uDim.value = S.show === 'both' ? 0.45 : 1; o.sheet.visible = S.show !== 'pat';
  const n = 7; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const y = (k ? -1 : 1) * l * (i + 0.6) / n, a = R.current(S.L, y / DLAM) * ct * (S.L < 0.4 ? lerp(0.35, 1, S.L / 0.4) : 1), h = l / n * 0.95 * a; const hide = S.gnd && k; o.cu.put(k * n + i, 0.17, y - h / 2, 0.06, 0, hide ? 0 : h, 0); } o.cu.visible = !pat || S.iv; o.cu.done();
  for (const m of [o.iS, o.uS, o.iC, o.uC]) m.visible = S.iv; o.dl.visible = S.iv || S.view === 'near';
  if (S.iv) { const y0 = S.gnd ? 0 : -l; for (let i = 0; i <= o.N; i++) { const y = lerp(y0, l, i / o.N), a = R.current(S.L, y / DLAM), q = TAU * (l - Math.abs(y)) / DLAM, v = Math.sign(y || 1) * Math.cos(q), x1 = 0.22 + 0.95 * a * ct, x2 = -0.22 + 0.95 * v * st * smooth(Math.abs(y), 0, 0.1); o.iS.set(i, x1, y, 0.03); o.iC.set(i, 0.22, y, 0.03, x1, y, 0.03); o.uS.set(i, x2, y, 0.03); o.uC.set(i, -0.22, y, 0.03, x2, y, 0.03); } o.iS.done(); o.uS.done(); o.iC.done(); o.uC.done(); }
  { const x = S.iv ? -1.55 : -0.6; o.dl.set(V(x, S.gnd ? 0 : -l, 0.05), V(x, l, 0.05), V(1, 0, 0), 0.02); }
  const key = [S.gnd, S.L].join(); if (o.key !== key) { o.key = key; o.P = R.pattern(S.gnd ? 'mono' : 'dipole', { L: S.gnd ? S.L / 2 : S.L }); o.lobe.build(o.P.e, 'y', 2.9); } o.lobe.visible = pat;
}
