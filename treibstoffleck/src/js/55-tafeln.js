// Anzeigen: Treibstoffseite wie im Airbus (vereinfacht), Tankverlauf, Vergleich Plan und Wirklichkeit. Achsen und Linien aus contrails/src/js/55-tafeln.js.
/*AXES*/
const EC = { g: '#3fe07a', a: '#ffb224', w: '#eef4ff', c: '#4fd4ff', d: '#6b7a90', r: '#ff4d5e' };
// big: grosse Schrift für die schmale Karte am Handy
function drawEcam(c, s, big) {
  const W = 480, H = big ? 420 : 400; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'), tx = (t, x, y, f, col, al) => { g.font = `700 ${f}px ${FONT}`; g.fillStyle = col; g.textAlign = al || 'center'; g.fillText(t, x, y); }; g.fillStyle = '#05080e'; g.fillRect(0, 0, W, H);
  const r10 = n => fmt(Math.round(n / 10) * 10), F0 = big ? 44 : 27, F1 = big ? 30 : 17, X = [96, 384], q = s.ind, low = i => q[i] < FL.AC.low, adv = Math.abs(s.imb) >= FL.AC.adv && performance.now() % 1000 < 550, ln = (a, col, w) => { g.strokeStyle = col; g.lineWidth = w || 4; g.beginPath(); a.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  const yE = big ? 58 : 66, yV = yE + 44, yX = big ? 172 : 170, yP = yX + 46, yT = big ? 318 : 300;
  X.forEach((x, i) => { const on = s.eng[i]; tx(big ? String(i + 1) : 'ENG ' + (i + 1), x, big ? 40 : 28, big ? 36 : 19, on ? EC.w : EC.a); if (!big) tx(r10(s.fu[i]), x, 54, 25, EC.g); ln([[x, yE], [x, yV - 14]], on ? EC.g : EC.d); g.strokeStyle = s.cut[i] ? EC.a : EC.g; g.lineWidth = 4; g.beginPath(); g.arc(x, yV, 14, 0, TAU); g.stroke(); ln(s.cut[i] ? [[x - 14, yV], [x + 14, yV]] : [[x, yV - 14], [x, yV + 14]], s.cut[i] ? EC.a : EC.g); ln([[x, yV + 14], [x, yP]], on || !s.cut[i] ? EC.g : EC.d); const p = s.pump[i]; g.strokeStyle = p ? EC.g : EC.a; g.strokeRect(x - 17, yP, 34, 34); if (p) ln([[x, yP], [x, yP + 34]], EC.g); else tx('OFF', x, yP + 24, big ? 17 : 14, EC.a); ln([[x, yP + 34], [x, yT - F0 - 6]], EC.d); });
  ln([[X[0], yX], [240 - 16, yX]], s.xf ? EC.g : EC.d); ln([[240 + 16, yX], [X[1], yX]], s.xf ? EC.g : EC.d); g.strokeStyle = s.xf ? EC.g : EC.w; g.lineWidth = 4; g.beginPath(); g.arc(240, yX, 16, 0, TAU); g.stroke(); ln(s.xf ? [[224, yX], [256, yX]] : [[240, yX - 16], [240, yX + 16]], s.xf ? EC.g : EC.w); tx('X FEED', 240, yX + (big ? 46 : 38), big ? 25 : 15, s.xf ? EC.g : EC.w);
  if (!big) { tx('F.USED', 240, 30, 17, EC.w); tx(r10(s.used), 240, 58, 25, EC.g); tx('FOB', 240, 104, 17, EC.w); tx(r10(s.fob) + ' kg', 240, 134, 27, EC.g); } else { tx('FOB', 240, 44, 28, EC.w); tx(r10(s.fob), 240, 92, 46, EC.g); }
  X.forEach((x, i) => { g.strokeStyle = EC.w; g.lineWidth = 2; g.strokeRect(x - 82, yT - F0 - 4, 164, F0 + 18); if (!adv || q[i] !== Math.min(...q)) tx(r10(q[i]), x, yT, F0, low(i) ? EC.a : EC.g); tx(low(i) ? 'LO LVL' : i ? 'RIGHT' : 'LEFT', x, yT + (big ? 50 : 38), F1, low(i) ? EC.a : EC.w); });
  g.strokeStyle = EC.w; g.strokeRect(190, yT - F0 - 4, 100, F0 + 18); tx(r10(s.C), 240, yT, big ? 32 : 24, s.C < 20 ? EC.d : EC.g); tx(big ? 'CTR' : 'CENTRE', 240, yT + (big ? 50 : 38), F1, EC.w);
  if (!big) { X.forEach((x, i) => { tx(fmt(Math.round(s.ff[i] / 10) * 10), x, H - 14, 21, EC.g); }); tx('F.FLOW kg/h', 240, H - 14, 15, EC.c); }
}
const css2 = (a, b) => phone() ? b : a;
function chartQ(cvs) {   // Tankinhalt links und rechts über der Zeit
  const h = simTo(F.t).hist, x1 = Math.max(60, Math.ceil(F.t / 30) * 30), A = axes(cvs, { x0: 0, x1, y0: 0, y1: 6500, xt: [0, x1 / 3, x1 * 2 / 3, x1].map(Math.round), xf: v => v + ' min', yt: [0, 2000, 4000, 6000], yf: v => v / 1000 + ' t', L: 48, R: 36 }), all = h.concat([{ t: F.t, L: F.ind[0], R: F.ind[1] }]);
  for (const e of LOG) if (e[0] <= F.t && e[0] > 0) poly(A, [[e[0], 0], [e[0], 6500]], A.grid, 2, [5, 5]); poly(A, all.map(q => [q.t, q.L]), '#e8590c', 4); poly(A, all.map(q => [q.t, q.R]), '#1d6fe0', 4); dot2(A, F.t, F.ind[0], '#e8590c', 7); dot2(A, F.t, F.ind[1], '#1d6fe0', 7);
}
function chartAt(cvs, big) {   // Flug 236: Plan gegen Wirklichkeit
  const A2 = axes(cvs, { x0: 0, x1: 165, y0: 0, y1: 30, xt: big ? [0, 60, 120] : [0, 60, 120, 165], xf: v => FL.utc(v), yt: [0, 10, 20, 30], yf: v => v + ' t', L: big ? 84 : 52, R: 34, fs: big ? 32 : 18, B: big ? 52 : 40 }), P1 = STEP.map(s => [s.t, s.plan]), P2 = STEP.filter(s => s.t <= S.tA).map(s => [s.t, s.fob]).concat([[S.tA, A.fob]]), g = A2.g;
  g.fillStyle = 'rgba(239,51,72,.28)'; g.beginPath(); P2.forEach(([x, y], i) => i ? g.lineTo(A2.X(x), A2.Y(y)) : g.moveTo(A2.X(x), A2.Y(y))); STEP.filter(s => s.t <= S.tA).reverse().forEach(s => g.lineTo(A2.X(s.t), A2.Y(s.plan))); g.closePath(); g.fill(); poly(A2, P1, A2.muted, big ? 5 : 3, [8, 6]); poly(A2, P2, '#e8590c', big ? 7 : 4); dot2(A2, S.tA, A.fob, '#e8590c', big ? 11 : 7);
}
function chartRoll(cvs) {   // Rollausschlag gegen Fahrt bei diesem Unterschied
  const A2 = axes(cvs, { x0: 120, x1: 300, y0: 0, y1: 100, xt: [120, 180, 240, 300], xf: v => v + ' kt', yt: [0, 25, 50, 75, 100], yf: v => v + ' %', L: 58, R: 36 }), p = []; for (let k = 120; k <= 300; k += 4) p.push([k, Math.min(100, Math.abs(FL.roll(S.L, S.R, k).use) * 100)]); poly(A2, p, '#1d6fe0', 4); dot2(A2, S.kt, Math.min(100, Math.abs(FL.roll(S.L, S.R, S.kt).use) * 100), '#e8590c', 8);
}
