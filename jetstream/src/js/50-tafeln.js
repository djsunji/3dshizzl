// Grafiken in der Bildecke und im Menü: Schnitt, Richardson-Karte, Last am Flugzeug, Weg durch den Schnitt mit Temperatur.
function grid(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = o.L || 60, R = o.R || 16, Tp = o.Tp || 14, B = o.B || 40, fs = o.fs || 19, ink = css('--ar-text'), muted = css('--ar-muted'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp); if (o.under) o.under(g, X, Y); g.font = `600 ${fs}px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = css('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 7, Y(v) + fs * 0.35); } for (const v of o.xt || []) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + fs + 6); } return { g, X, Y, W, H, L, R, Tp, B, ink, muted, fs };
}
function line(A, P, c, w, d) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); g.setLineDash([]); }
function punkt(A, x, y, c, r) { const g = A.g; g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(A.X(x), A.Y(y), r || 9, 0, TAU); g.fill(); g.stroke(); }
// Scherung gegen Temperaturänderung: links der Linie Ri = 0.25 hält die Schichtung, rechts brechen Wellen
function drawRi(cvs) {
  const lp = [-2.8, 1], cr = l => JS.layer(20, l).crit, dark = isDark();
  const A = grid(cvs, { x0: 0, x1: 40, y0: lp[0], y1: lp[1], xt: [0, 10, 20, 30, 40], yt: [-2, -1, 0, 1], yf: v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v), L: 48, fs: 20, under(g, X, Y) { g.fillStyle = dark ? 'rgba(70,190,120,.20)' : 'rgba(30,160,90,.14)'; g.fillRect(X(0), Y(1), X(40) - X(0), Y(lp[0]) - Y(1)); g.fillStyle = dark ? 'rgba(255,90,90,.34)' : 'rgba(224,54,75,.24)'; g.beginPath(); g.moveTo(X(40), Y(lp[0])); for (let l = lp[0]; l <= 1.001; l += 0.1) g.lineTo(X(Math.min(40, cr(l))), Y(l)); g.lineTo(X(40), Y(1)); g.closePath(); g.fill(); } });
  const P = []; for (let l = lp[0]; l <= 1.001; l += 0.1) P.push([Math.min(40, cr(l)), l]); line(A, P, '#e0364b', 3.5); A.g.font = `700 ${A.fs}px ${FONT}`; A.g.textAlign = 'left'; A.g.fillStyle = css('--ar-good'); A.g.fillText('Smooth', A.X(1.2), A.Y(0.55)); A.g.fillStyle = css('--ar-bad'); A.g.textAlign = 'right'; A.g.fillText('Waves break', A.X(39.2), A.Y(-1.55)); punkt(A, S.shear, S.lapse, C.mag, 10);
}
function drawTrace(cvs) {
  const N = 300, A = grid(cvs, { x0: 0, x1: N, y0: -0.6, y1: 2.6, yt: [0, 1, 2], yf: v => v + ' g', L: 56, B: 12, fs: 20, under(g, X, Y) { for (const [a, b, c] of [[0.5, 1.5, 'rgba(30,160,90,.15)'], [1.5, 2, 'rgba(242,165,22,.20)'], [0, 0.5, 'rgba(242,165,22,.20)'], [2, 2.6, 'rgba(224,54,75,.22)'], [-0.6, 0, 'rgba(224,54,75,.22)']]) { g.fillStyle = c; g.fillRect(X(0), Y(b), X(N) - X(0), Y(a) - Y(b)); } } });
  const T2 = trace.slice(-N); if (T2.length > 1) line(A, T2.map((t, i) => [N - T2.length + i, clamp(t[0], -0.6, 2.6)]), A.ink, 3);
}
function drawRide(cvs) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, h1 = Math.round(H * 0.66), p = rNow(), i1 = Math.max(1, Math.round(S.tt.ride / 100 * (RD.P.length - 1))), done = RD.P.slice(0, i1 + 1), al = RD.o.kind === 'along';
  const c = drawRide.c || (drawRide.c = document.createElement('canvas')); c.width = W; c.height = h1; const shown = S.way !== 'ask' || asking(); drawSec(c, RD.F, { fs: 20, kind: 'kt', cat: shown, ends: true, route: done.length > 1 ? done.filter((q, i) => i % 4 === 0 || i === done.length - 1).map(q => [q.s, q.z]) : null, dots: [[p.s, p.z, C.mag, 0.62]], core: false });
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(c, 0, 0);
  const t = drawRide.t || (drawRide.t = document.createElement('canvas')); t.width = W; t.height = H - h1 - 8; const Ts = RD.P.map(q => q.T), lo = Math.min(...Ts) - 1.5, hi = Math.max(...Ts) + 1.5, st = hi - lo > 14 ? 10 : 5, yt = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) yt.push(v); const A = grid(t, { x0: 0, x1: 1, y0: lo, y1: hi, yt, yf: v => (v < 0 ? '−' : '') + Math.abs(v) + '°', L: 58, B: 8, fs: 19 }); line(A, done.map(q => [q.u, q.T]), '#e0364b', 4.5); punkt(A, p.u, p.T, C.mag, 8); g.drawImage(t, 0, h1 + 8);
}
const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
