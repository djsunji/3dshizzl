// Instrumente und Grafiken: drei Kursrosen (TRUE, GRID, MAG) in der Wertekarte, Kurse und Horizontalkraft längs des Fluges, Kreiselfehler.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK = { t: () => dark() ? '#3ddc97' : '#117d4a', g: () => dark() ? '#ff7cc0' : '#c2186a', m: () => dark() ? '#ffb04d' : '#b35c00' };
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
function drawDials() {
  const c = $('#dials'), g = c.getContext('2d'), W = c.width, R = W / 6 - 8; g.clearRect(0, 0, W, c.height); const h = cur.f.h;
  [['TRUE', cur.tt, '#37d67a', INK.t()], ['GRID', cur.gt, '#ff4fae', INK.g()], ['MAG', n360(cur.mh - AC.wob), '#ffa02e', INK.m()]].forEach(([n, v, col, ink], i) => {
    const x = W / 6 + i * W / 3, y = R + 16; g.fillStyle = '#0d1728'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); g.save(); g.translate(x, y); g.rotate(-v * DEG);
    for (let a = 0; a < 360; a += 10) { g.save(); g.rotate(a * DEG); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = a % 30 ? 1.5 : 3; g.beginPath(); g.moveTo(0, -R + 3); g.lineTo(0, -R + (a % 30 ? 9 : 14)); g.stroke(); if (a % 90 === 0) { g.fillStyle = a ? '#fff' : col; g.font = `800 ${Math.round(R * 0.32)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NESW'[a / 90], 0, -R + 30); } g.restore(); }
    g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - R + 8); g.lineTo(x - 8, y - R - 9); g.lineTo(x + 8, y - R - 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x, y + 14); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.moveTo(x - 6, y + 12); g.lineTo(x + 6, y + 12); g.stroke();
    const out = i === 2 && h < 2000; if (out) { g.strokeStyle = '#ff4d5e'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - R * 0.68, y - R * 0.68); g.lineTo(x + R * 0.68, y + R * 0.68); g.moveTo(x + R * 0.68, y - R * 0.68); g.lineTo(x - R * 0.68, y + R * 0.68); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = ink; g.font = `700 21px ${FONT}`; g.fillText(n, x, y + R + 27); g.fillStyle = out ? '#e0364b' : css('--ar-text'); g.font = `800 28px ${FONT}`; g.fillText(out ? 'unusable' : p3(v), x, y + R + 57, R * 2.1);
  });
}
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = 66, R = 18, Tp = 16, B = 40; g.clearRect(0, 0, W, H);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp), ink = css('--ar-text'), muted = css('--ar-muted'); g.font = `500 17px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'alphabetic';
  for (const v of o.yt) { g.strokeStyle = css('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 7, Y(v) + 6); }
  for (const v of o.xt) { g.textAlign = 'center'; g.fillStyle = muted; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 24); } return { g, X, Y, W, H, L, R, Tp, B, ink, muted };
}
function poly(A, P, c, w, dash, wrap) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.beginPath(); P.forEach(([x, y], i) => i && !(wrap && Math.abs(y - P[i - 1][1]) > 180) ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); g.setLineDash([]); }
function dot2(A, x, y, c) { const g = A.g; g.fillStyle = c; g.strokeStyle = A.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); }
const CHN = 240, chart = {}; const chartOf = k => chart[k] || (chart[k] = [...Array(CHN + 1)].map((_, i) => stateAt(k, ROUTES[k].T * i / CHN)));
const hrs = T0 => [...Array(Math.floor(T0 / 2) + 1)].map((_, i) => i * 2);
function drawTracks() {
  const T0 = ROUTES[S.route].T, A = axes($('#trkCv'), { x0: 0, x1: T0, y0: 0, y1: 360, xt: hrs(T0), xf: v => v + ' h', yt: [0, 90, 180, 270, 360], yf: v => String(v).padStart(3, '0') + '°' }), L = chartOf(S.route), d = S.hemi * S.lon0;
  poly(A, L.map(s => [s.h, n360(s.mh)]), INK.m(), 2, [5, 5], 1); poly(A, L.map(s => [s.h, s.tt]), INK.t(), 3.5, [], 1); poly(A, L.map(s => [s.h, n360(s.gt + d)]), INK.g(), 4.5, [], 1); if (S.mode === 'flight') { dot2(A, nowH(), cur.tt, INK.t()); dot2(A, nowH(), cur.gt, INK.g()); }
}
function drawForce() {
  const T0 = ROUTES[S.route].T, A = axes($('#hCv'), { x0: 0, x1: T0, y0: 0, y1: 30, xt: hrs(T0), xf: v => v + ' h', yt: [0, 10, 20, 30] }), g = A.g, L = chartOf(S.route); g.fillStyle = 'rgba(242,165,22,.22)'; g.fillRect(A.L, A.Y(6), A.W - A.L - A.R, A.Y(2) - A.Y(6)); g.fillStyle = 'rgba(224,54,75,.42)'; g.fillRect(A.L, A.Y(2), A.W - A.L - A.R, A.Y(0) - A.Y(2));
  poly(A, L.map(s => [s.h, Math.min(30, s.f.h / 1000)]), INK.m(), 4); if (S.mode === 'flight') dot2(A, nowH(), Math.min(30, cur.f.h / 1000), cur.f.h < 2000 ? '#e0364b' : INK.m());
}
function drawGyro() {
  if (!G) return; const mE = Math.max(5, ...G.L.map(x => Math.abs(x.e))), ym = mE > 20 ? 40 : mE > 10 ? 20 : 10, A = axes($('#gyCv'), { x0: 0, x1: G.T, y0: -ym, y1: ym, xt: [0, 0.5, 1, 1.5, 2], xf: v => v * 60 + ' min', yt: [-ym, -ym / 2, 0, ym / 2, ym], yf: v => f1(v).replace('.0', '') + '°' });
  poly(A, G.L.map(x => [x.h, x.e]), '#e0364b', 4); if (S.mode === 'gyro') dot2(A, nowH(), cur.g.e, '#e0364b');
}
