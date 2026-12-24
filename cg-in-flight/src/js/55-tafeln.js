// Diagramme: Hüllkurve mit dem Weg des Schwerpunkts, Verlauf über die Zeit, Mehrverbrauch, Nickschwingung. Achsen und Linien aus contrails/src/js/55-tafeln.js.
/*AXES*/
const EX = { x0: 26, x1: 48, y0: 320, y1: 570 };
function drawEnv(cvs, big) {
  const A = axes(cvs, { x0: EX.x0, x1: EX.x1, y0: EX.y0, y1: EX.y1, xt: big ? [30, 40] : [30, 35, 40, 45], xf: v => v + ' %', yt: big ? [350, 450, 550] : [350, 400, 450, 500, 550], yf: v => v + ' t', L: big ? 92 : 66, R: 14, fs: big ? 30 : 18, B: big ? 48 : 40 }), g = A.g, w = big ? 1.6 : 1, F0 = CG.LIM.fwd, A0 = CG.LIM.aft, mm = [320, 340, 400, 440, 480, 520, 560];
  g.beginPath(); mm.forEach((m, i) => { const x = CG.limits(m).fwd; i ? g.lineTo(A.X(x), A.Y(m)) : g.moveTo(A.X(x), A.Y(m)); }); mm.slice().reverse().forEach(m => g.lineTo(A.X(CG.limits(m).aft), A.Y(m))); g.closePath(); g.fillStyle = 'rgba(24,180,91,.16)'; g.fill();
  poly(A, mm.map(m => [CG.limits(m).fwd, m]), '#ef3348', 4 * w); poly(A, mm.map(m => [CG.limits(m).aft, m]), '#ef3348', 4 * w); poly(A, [[CG.limits(560).fwd, 560], [CG.limits(560).aft, 560]], '#ef3348', 4 * w); poly(A, mm.map(m => [CG.target(m), m]), '#1d6fe0', 2.5 * w, [8, 6]);
  if (S.mode === 'bal') { dot2(A, S.p, S.m, '#ffd400', 9 * w); return; }
  const i = Math.floor(S.t), pts = H.map(h => [h.p, h.m]); poly(A, pts.slice(i), 'rgba(135,150,171,.75)', 2.5 * w); if (S.t > 0) poly(A, pts.slice(0, i + 1).concat([[F.p, F.m]]), '#e8590c', 5 * w);
  const q = H[H.length - 1]; dot2(A, H[0].p, H[0].m, '#8796ab', 6 * w); dot2(A, q.p, q.m, '#8796ab', 6 * w); dot2(A, F.p, F.m, '#ffd400', 9 * w);
}
function drawTime(cvs) {
  const n = CFG.dur, A = axes(cvs, { x0: 0, x1: n, y0: 28, y1: 48, xt: [0, 180, 360, 540, 720].filter(v => v <= n), xf: v => v / 60 + ' h', yt: [30, 35, 40, 45], yf: v => v + ' %', L: 58, R: 22 }), st = H.filter((h, i) => i % 5 === 0 || i === n);
  poly(A, st.map(h => [h.t, h.aft]), '#ef3348', 3); poly(A, st.map(h => [h.t, h.fwd]), '#ef3348', 3); poly(A, st.map(h => [h.t, h.tg]), '#1d6fe0', 2.5, [8, 6]); poly(A, H.map(h => [h.t, h.p]), '#e8590c', 4); dot2(A, S.t, F.p, '#ffd400', 8);
}
function drawPen(cvs) {
  const A = axes(cvs, { x0: 26, x1: 50, y0: -0.6, y1: 3, xt: [30, 35, 40, 45], xf: v => v + ' %', yt: [0, 1, 2, 3], yf: v => (v > 0 ? '+' : '') + v + ' %', L: 66, R: 14 }), l = CG.limits(S.m), g = A.g, p = []; for (let x = 26; x <= 50; x += 0.5) p.push([x, CG.penalty(S.m, x, CG.target(S.m))]);
  g.fillStyle = 'rgba(24,180,91,.16)'; g.fillRect(A.X(l.fwd), A.Tp, A.X(l.aft) - A.X(l.fwd), A.H - A.Tp - A.B); poly(A, p, '#1d6fe0', 4); dot2(A, clamp(S.p, 26, 50), clamp(CG.penalty(S.m, S.p, CG.target(S.m)), -0.6, 3), '#ffd400', 9);
}
function drawGust(cvs, big) {   // Nase nach einem Stoss: gewählter Schwerpunkt, dazu blass vorne (30 %) und hinten (44 %)
  const A = axes(cvs, { x0: 0, x1: 16, y0: -4, y1: 8, xt: [0, 5, 10, 15], xf: v => v + ' s', yt: [-4, 0, 4, 8], yf: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '°', L: big ? 84 : 56, R: 24, fs: big ? 30 : 18, B: big ? 48 : 40 }), cu = p => { const o = []; for (let t = 0; t <= 16; t += 0.4) { const a = CG.gust(p, t); o.push([t, Math.min(8.4, a)]); if (a > 8.4) break; } return o; };
  poly(A, cu(30), 'rgba(29,111,224,.45)', 3, [6, 6]); poly(A, cu(44), 'rgba(232,89,12,.5)', 3, [6, 6]); poly(A, cu(S.p), '#e8590c', big ? 7 : 4); if (S.gust > 0) dot2(A, Math.min(16, S.gust), Math.min(8, CG.gust(S.p, S.gust)), '#ffd400', big ? 12 : 8);
}
