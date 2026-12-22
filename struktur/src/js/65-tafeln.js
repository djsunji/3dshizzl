// Grafiken im Menü und die kleine Kurve oben rechts.
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(b, o) {                                                 // o: { x0, x1, y0, y1, xt:[[v, text]], yt, L, R, T, B, xl, yl }
  const { g, W, H } = b, L = o.L || 58, Rr = o.R || 14, top = o.T || 16, bot = H - (o.B || 46);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - Rr), Y = v => bot - (v - o.y0) / (o.y1 - o.y0) * (bot - top);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted;
  g.textAlign = 'right'; for (const [v, t] of o.yt) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 7, Y(v) + 6); }
  g.textAlign = 'center'; for (const [v, t] of o.xt) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(t, X(v), bot + 21); }
  if (o.xl) g.fillText(o.xl, (L + W - Rr) / 2, H - 4); if (o.yl) { g.textAlign = 'left'; g.fillText(o.yl, L + 6, top + 16); }
  return { X, Y, L, Rr, top, bot };
}
function curve(g, pts, c, w, dash) { g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function dot(g, x, y, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); }
const RED = '#e0364b', BLU = '#1d6fe0', AMB = '#e09a1c', GRN = '#16a34a';
function drawBM() {
  const b = chartBase($('#bmCv')), g = b.g, a = axes(b, { x0: 0, x1: 18, y0: -3, y1: 8, xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15 m']], yt: [[-2, '−2'], [0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8']], yl: 'Bending moment, MNm', xl: 'Distance from the fuselage centre' });
  const L = k => R.S0.map((s, i) => [a.X(s), a.Y(R.LIMIT[i] / 1000 * k)]).filter((_, i) => R.S0[i] >= R.ROOT);
  curve(g, L(1), AMB, 2.5, [8, 6]); curve(g, L(1.5), RED, 2.5, [8, 6]);
  const p = R.S0.map((s, i) => [a.X(s), a.Y(clamp(AC.M[i] / 1000, -3, 8))]).filter((_, i) => R.S0[i] >= R.ROOT);
  g.fillStyle = 'rgba(29,111,224,.16)'; g.beginPath(); g.moveTo(p[0][0], a.Y(0)); p.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(p[p.length - 1][0], a.Y(0)); g.fill(); curve(g, p, BLU, 4); dot(g, p[0][0], p[0][1], BLU);
}
function drawSS() {
  const b = chartBase($('#ssCv')), g = b.g, a = axes(b, { x0: 0, x1: 20, y0: 0, y1: 520, xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20 %']], yt: [[0, '0'], [200, '200'], [400, '400']], yl: 'Stress, MPa', xl: 'Strain' });
  g.fillStyle = 'rgba(22,163,74,.13)'; g.fillRect(a.X(0), a.top, a.X(0.47) - a.X(0) + 3, a.bot - a.top); g.fillStyle = 'rgba(224,154,28,.10)'; g.fillRect(a.X(0.47) + 3, a.top, a.X(18) - a.X(0.47) - 3, a.bot - a.top);
  const p = []; for (let e = 0; e < 18; e += 0.05) p.push([a.X(e), a.Y(R.sigma(e))]); curve(g, p, BLU, 4);
  const s = R.setOf(S.eps); if (S.eps > 0.5 && S.eps < 18) curve(g, [[a.X(S.eps), a.Y(R.sigma(S.eps))], [a.X(s), a.Y(0)]], b.muted, 2, [6, 5]);
  dot(g, a.X(S.eps), a.Y(R.sigma(Math.min(S.eps, 17.99))), RED);
}
function drawSN() {
  const b = chartBase($('#snCv')), g = b.g, lx = n => Math.log10(n), a = axes(b, { x0: 3, x1: 8, y0: 0, y1: 1000, xt: [[3, '10³'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶'], [7, '10⁷'], [8, '10⁸']], yt: [[0, '0'], [250, '250'], [500, '500'], [750, '750']], yl: 'Highest stress, MPa', xl: 'Cycles to failure' });
  for (const k of ['al', 'st']) { const p = []; for (let u = 3; u <= 8; u += 0.05) p.push([a.X(u), a.Y(Math.min(1000, R.snS(Math.pow(10, u), k)))]); curve(g, p, R.MATS[k].c, S.mat === k ? 5 : 2.5); }
  const n = clamp(lx(Math.min(snNow(), R.snN(S.sn, S.mat))), 3, 8); curve(g, [[a.X(3), a.Y(S.sn)], [a.X(n), a.Y(S.sn)]], RED, 3); dot(g, a.X(n), a.Y(S.sn), RED);
}
function drawFlight() {
  const b = chartBase($('#flCv')), g = b.g, a = axes(b, { x0: 0, x1: 120, y0: 0, y1: 10, xt: [[0, '0'], [30, '30'], [60, '60'], [90, '90'], [120, '120 min']], yt: [[0, '0'], [4, '4'], [8, '8']], yl: 'Pressure difference, psi' });
  const p = []; for (let t = 0; t <= 120; t++) p.push([a.X(t), a.Y(R.flight(t).dp)]); curve(g, p, BLU, 4); if (S.fus === 'flight') dot(g, a.X(S.t), a.Y(R.flight(S.t).dp), RED);
}
function drawCrack() {
  const b = chartBase($('#crCv')), g = b.g, dp = S.dp, pl = R.plan(dp, S.insp), nc = pl.nc, mx = nc * 1.12, ac = R.aCrit(dp) * 200, y1 = Math.ceil(ac * 1.15 / 10) * 10, st = mx > 120000 ? 50000 : mx > 60000 ? 20000 : 10000, xt = []; for (let n = 0; n <= mx; n += st) xt.push([n, n ? n / 1000 + 'k' : '0']);
  const a = axes(b, { x0: 0, x1: mx, y0: 0, y1, xt, yt: [0, 1, 2, 3, 4].map(i => { const v = i * Math.ceil(y1 / 40) * 10; return [v, String(v)]; }).filter(v => v[0] <= y1), yl: 'Crack length, cm', xl: 'Flight cycles' });
  g.fillStyle = 'rgba(22,163,74,.16)'; g.fillRect(a.X(pl.nd), a.top, a.X(nc) - a.X(pl.nd), a.bot - a.top);
  curve(g, [[a.L, a.Y(ac)], [a.X(mx), a.Y(ac)]], RED, 2, [7, 6]);
  const p = []; for (let i = 0; i <= 200; i++) { const n = nc * i / 200; p.push([a.X(n), a.Y(R.aOf(n * 0.99999, dp) * 200)]); } curve(g, p, BLU, 4);
  for (let n = pl.nd; n < nc - 10; n += pl.step) { g.strokeStyle = GRN; g.lineWidth = 3; g.beginPath(); g.moveTo(a.X(n), a.top); g.lineTo(a.X(n), a.bot); g.stroke(); }
  if (S.fus === 'crack' || S.fus === 'msd') dot(g, a.X(Math.min(S.N, mx)), a.Y(Math.min(y1, R.aOf(S.N, dp) * 200)), RED);
}
// Verlauf der Spannung an der Flügelwurzel (oben rechts)
const TRACE = [];
function drawTrace() {
  const c = $('#trace'), g = c.getContext('2d'), W = c.width, H = c.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
  const Y = v => H - 16 - clamp((v + 20) / 130, 0, 1) * (H - 34); g.font = `600 17px ${FONT}`; g.textAlign = 'left';
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); g.setLineDash([8, 7]); g.strokeStyle = '#ffc233'; g.beginPath(); g.moveTo(0, Y(100)); g.lineTo(W, Y(100)); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffc233'; g.fillText('Limit', 8, Y(100) + 20); g.fillStyle = '#b6c3d4'; g.fillText('Stress at the wing root', 8, H - 8);
  if (TRACE.length > 1) curve(g, TRACE.map((v, i) => [W - (TRACE.length - i) * W / 160, Y(v)]), '#ff7a85', 3.5);
}
