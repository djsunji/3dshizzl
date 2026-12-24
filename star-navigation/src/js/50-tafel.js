// Grafik im Menü: Fehler des Standorts über die Flugzeit, mit und ohne Sterne. Sterntabelle, Rechentafeln.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = 74, R = 18, Tp = 16, B = 40; g.clearRect(0, 0, W, H);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp), ink = css('--ar-text'), muted = css('--ar-muted'); g.font = `500 18px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'alphabetic';
  for (const v of o.yt) { g.strokeStyle = css('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf(v), L - 7, Y(v) + 6); }
  for (const v of o.xt) { g.textAlign = 'center'; g.fillStyle = muted; g.fillText(o.xf(v), X(v), H - B + 25); } return { g, X, Y, ink, muted };
}
function poly(A, P, c, w) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); }
function drawFl() {
  const A = axes($('#flCv'), { x0: 0, x1: 8, y0: 0, y1: 130, xt: [0, 2, 4, 6, 8], xf: v => v + ' h', yt: [0, 25, 50, 75, 100, 125], yf: v => v + ' NM' });
  FR.forEach((r, i) => { const on = (S.fixes ? 1 : 0) === i; A.g.globalAlpha = on ? 1 : 0.35; poly(A, r.R.filter((_, j) => j % 3 === 0 || r.F.some(f => Math.abs(f.h * 60 - j) < 2)).map(q => [q.h, q.off]), i ? '#0c9b5a' : '#e06a00', on ? 5 : 3); }); A.g.globalAlpha = 1; if (cur.fl) { const g = A.g; g.fillStyle = S.fixes ? '#0c9b5a' : '#e06a00'; g.strokeStyle = A.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(S.fh), A.Y(cur.fl.off), 8, 0, TAU); g.fill(); g.stroke(); }
}
