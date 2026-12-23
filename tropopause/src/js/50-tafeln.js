// Grafiken in der Bildecke und im Menü.
const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
function grid(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = o.L || 60, R = o.R || 16, Tp = o.Tp || 14, B = o.B || 40, fs = o.fs || 19, ink = css('--ar-text'), muted = css('--ar-muted'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp); if (o.under) o.under(g, X, Y); g.font = `600 ${fs}px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = css('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 7, Y(v) + fs * 0.35); } for (const v of o.xt || []) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + fs + 6); } return { g, X, Y, W, H, L, R, Tp, B, ink, muted, fs };
}
function line(A, P, c, w, d) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); g.setLineDash([]); }
function punkt(A, x, y, c, r) { const g = A.g; g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(A.X(x), A.Y(y), r || 9, 0, TAU); g.fill(); g.stroke(); }
const VIO = () => isDark() ? '#b79bff' : '#7c3aed', FH = f => f / TP.FTM / 10, FLT = [0, 100, 200, 300, 400, 500, 600];
const strat = (g, X, Y, z, W) => { g.fillStyle = isDark() ? 'rgba(150,110,255,.16)' : 'rgba(124,58,237,.09)'; g.fillRect(X, Y(19.5), W, Y(z) - Y(19.5)); };
// Temperatur mit der Höhe: Kurve, Tropopause, dazu die Standardatmosphäre
function drawProf(cvs) {
  const P = TP.yearProf(S.m, S.lon, S.lat), [z] = tropAt(S.lon, S.lat), C2 = TP.curve(P), A = grid(cvs, { x0: -92, x1: 38, y0: 0, y1: 19.5, xt: [-80, -40, 0], xf: v => (v < 0 ? '−' : '') + Math.abs(v) + '°', yt: FLT.map(FH), yf: v => Math.round(v * TP.FTM / 10) * 10, L: 56, fs: 21, under(g, X, Y) { strat(g, X(-92), Y, z, X(38) - X(-92)); } });
  line(A, [[15, 0], [-56.5, 11], [-56.5, 19.5]], A.muted, 2.5, [7, 7]); const L = []; for (let h = Math.max(0, C2.h0); h <= 19.5; h += 0.25) L.push([C2.at(h), h]); line(A, L, '#e0364b', 5); line(A, [[-92, z], [38, z]], VIO(), 4); punkt(A, C2.at(z), z, C.mag, 9);
}
// Höhe der Tropopause von Pol zu Pol auf dem Längenkreis des Orts
function drawMerid(cvs) {
  const A = grid(cvs, { x0: -90, x1: 90, y0: 3, y1: 19, xt: [-60, -30, 0, 30, 60], xf: v => v ? Math.abs(v) + (v < 0 ? 'S' : 'N') : '0', yt: [200, 300, 400, 500, 600].map(FH), yf: v => Math.round(v * TP.FTM / 10) * 10, L: 56, fs: 21 }), L = []; for (let la = -88; la <= 88; la += 1) L.push([la, tropAt(S.lon, la)[0]]); line(A, [[-90, FH(390)], [90, FH(390)]], A.muted, 2.5, [8, 7]); line(A, L, VIO(), 5); punkt(A, S.lat, tropAt(S.lon, S.lat)[0], C.mag, 9);
}
function drawSeason(cvs) {
  const L = []; for (let m = 0; m <= 12; m += 0.25) L.push([m, TP.yearAt('zt', m, S.lon, S.lat)]); const v = L.map(p => p[1]), mid = (Math.min(...v) + Math.max(...v)) / 2, y0 = Math.floor(mid - 2.5), A = grid(cvs, { x0: 0, x1: 12, y0, y1: y0 + 5.5, xt: [0.5, 3.5, 6.5, 9.5], xf: x => MN[Math.floor(x)].slice(0, 3), yt: [0, 1, 2, 3, 4, 5].map(i => y0 + i), yf: x => x + ' km', L: 78, fs: 21 }); line(A, L, VIO(), 5); if (S.src === 'year') punkt(A, S.m, TP.yearAt('zt', S.m, S.lon, S.lat), C.mag, 10);
}
function drawStorm(cvs) {
  const s = ST, c = CL || cloudAt(1), z = s.trop, L = s.L, A = grid(cvs, { x0: -92, x1: 40, y0: 0, y1: 19.5, xt: [-80, -40, 0], xf: v => (v < 0 ? '−' : '') + Math.abs(v) + '°', yt: FLT.map(FH), yf: v => Math.round(v * TP.FTM / 10) * 10, L: 56, fs: 21, under(g, X, Y) { strat(g, X(-92), Y, z, X(40) - X(-92)); if (!s.deep) return; g.fillStyle = isDark() ? 'rgba(255,170,60,.32)' : 'rgba(255,160,40,.34)'; g.beginPath(); const Q = L.filter(a => a.h <= s.el); Q.forEach((a, i) => i ? g.lineTo(X(a.T), Y(a.h)) : g.moveTo(X(a.T), Y(a.h))); Q.slice().reverse().forEach(a => g.lineTo(X(a.Te), Y(a.h))); g.fill(); } });
  line(A, [[-92, z], [40, z]], VIO(), 4); if (s.all[1]) line(A, [[-92, s.all[1].h], [40, s.all[1].h]], VIO(), 3, [10, 8]); line(A, L.filter(a => a.h < 19.4).map(a => [a.Te, a.h]), '#e0364b', 5); const to = Math.max(c.top, c.dome); line(A, L.filter(a => a.h <= Math.min(to, 19.4)).map(a => [a.T, a.h]), '#e8890c', 5, [12, 7]);
}
function drawFly(cvs) {
  const W = cvs.width, H = cvs.height, h1 = Math.round(H * 0.6), g = cvs.getContext('2d'), c = drawFly.c || (drawFly.c = document.createElement('canvas')), t = drawFly.t || (drawFly.t = document.createElement('canvas')); c.width = W; c.height = h1; drawCut(c, S.route, S.fld, { fs: 22, dot: uF() }); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(c, 0, 0);
  t.width = W; t.height = H - h1 - 8; const Q = RN.P.filter(a => a.fl >= S.fl - 1), lo = Math.min(...Q.map(a => a.T)) - 3, hi = Math.max(...Q.map(a => a.T)) + 3, yt = [-70, -60, -50, -40, -30].filter(v => v > lo && v < hi), A = grid(t, { x0: 0, x1: 1, y0: lo, y1: hi, yt, yf: v => '−' + -v + '°', L: 58, R: 4, B: 8, fs: 20, under(q, X, Y) { q.fillStyle = isDark() ? 'rgba(150,110,255,.22)' : 'rgba(124,58,237,.13)'; for (let i = 0; i < Q.length - 1; i++) if (Q[i].str) q.fillRect(X(Q[i].u), 0, X(Q[i + 1].u) - X(Q[i].u) + 0.7, H); } }); line(A, Q.filter(a => a.u <= uF()).map(a => [a.u, a.T]), '#e0364b', 4.5); const n = fNow(); if (n.fl >= S.fl - 1) punkt(A, n.u, n.T, C.mag, 8); g.drawImage(t, 0, h1 + 8);
}
