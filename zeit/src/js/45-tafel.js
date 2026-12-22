// Grafiken im Menü: Jahresbild von Tag und Dämmerung, Zeitgleichung, Deklination, Sonnenhöhe im Flug.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = 66, R = 18, Tp = 16, B = 40; g.clearRect(0, 0, W, H);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp), ink = css('--ar-text'), muted = css('--ar-muted'); g.font = `500 17px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'alphabetic';
  for (const v of o.yt) { g.strokeStyle = css('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 7, Y(v) + 6); }
  for (const v of o.xt) { g.textAlign = 'center'; g.fillStyle = muted; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 24); } return { g, X, Y, W, H, L, R, Tp, B, ink, muted };
}
function poly(A, P, c, w, dash, wrap) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.beginPath(); P.forEach(([x, y], i) => i && !(wrap && Math.abs(y - P[i - 1][1]) > 180) ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); g.setLineDash([]); }
function dot2(A, x, y, c) { const g = A.g; g.fillStyle = c; g.strokeStyle = A.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); }
const mStart = [...Array(12)].map((_, i) => dayNo(1, i + 1)), mF = v => MON[dt(v).m].slice(0, 1);
let yrImg = null, yrKey = '';
function drawYear() {
  const c = $('#yrCv'), A = axes(c, { x0: 1, x1: 366, y0: 0, y1: 24, xt: [], yt: [0, 6, 12, 18, 24], yf: v => String(v).padStart(2, '0') + ':00' }), k = S.lat + '|' + S.lon + '|' + S.place, W = 183, H = 144;
  if (k !== yrKey) { // Höhe der Sonne je Tag und Uhrzeit am Ort, als Bild
    yrKey = k; yrImg = document.createElement('canvas'); yrImg.width = W; yrImg.height = H; const g = yrImg.getContext('2d'), im = g.createImageData(W, H), C = [[255, 226, 122], [255, 157, 60], [160, 92, 240], [62, 98, 214], [22, 32, 62]], z = zoneOf(), sl = sinD(S.lat), cl0 = cosD(S.lat);
    for (let i = 0; i < W; i++) { const d = 1 + i * 2, s = sunAt((d - 1) * 24 + 12), o = (z ? offMin(z, (d - 1) * 24 + 12) : seaZone(S.lon) * 60) / 60; for (let j = 0; j < H; j++) { const u = (1 - (j + 0.5) / H) * 24 - o, hA = 15 * (u - 12) + s.eot / 4 + S.lon, a = Math.asin(clamp(sl * sinD(s.dec) + cl0 * cosD(s.dec) * cosD(hA), -1, 1)) / RAD, q = C[a > -5 / 6 ? 0 : a > -6 ? 1 : a > -12 ? 2 : a > -18 ? 3 : 4], n = (j * W + i) * 4; im.data[n] = q[0]; im.data[n + 1] = q[1]; im.data[n + 2] = q[2]; im.data[n + 3] = 255; } } g.putImageData(im, 0, 0);
  }
  const g = A.g; g.imageSmoothingEnabled = false; g.drawImage(yrImg, A.X(1), A.Y(24), A.X(366) - A.X(1), A.Y(0) - A.Y(24)); g.strokeStyle = 'rgba(255,255,255,.35)'; for (const h of [6, 12, 18]) { g.beginPath(); g.moveTo(A.X(1), A.Y(h)); g.lineTo(A.X(366), A.Y(h)); g.stroke(); } g.fillStyle = A.muted; g.textAlign = 'center'; mStart.forEach(m => g.fillText(mF(m), A.X(m + 15), A.H - A.B + 24));
  const h = mod(S.t + cur.off / 60, 24), d = day(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(A.X(d), A.Y(24)); g.lineTo(A.X(d), A.Y(0)); g.stroke(); g.strokeStyle = '#e0364b'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#e0364b'; g.strokeStyle = '#fff'; g.beginPath(); g.arc(A.X(d), A.Y(h), 9, 0, TAU); g.fill(); g.stroke();
}
const yrS = [...Array(74)].map((_, i) => { const d = Math.min(365, 1 + i * 5), s = sunAt((d - 1) * 24 + 12); return [d, s.eot, s.dec]; });
function drawEot() { const A = axes($('#eotCv'), { x0: 1, x1: 366, y0: -20, y1: 20, xt: mStart.map(m => m + 15), xf: mF, yt: [-20, -10, 0, 10, 20], yf: v => String(v).replace('-', '−') + ' min' }); poly(A, [[1, 0], [366, 0]], A.muted, 1.5); poly(A, yrS.map(r => [r[0], r[1]]), '#d98200', 4.5); dot2(A, day(), cur.s.eot, '#d98200'); }
function drawDec() { const A = axes($('#decCv'), { x0: 1, x1: 366, y0: -30, y1: 30, xt: mStart.map(m => m + 15), xf: mF, yt: [-23.4, 0, 23.4], yf: v => v === 0 ? '0°' : '23.4°' + (v > 0 ? 'N' : 'S') }); poly(A, yrS.map(r => [r[0], r[2]]), '#2f7dff', 4.5); dot2(A, day(), cur.s.dec, '#2f7dff'); }
const flMemo = {}; const flLine = k => flMemo[k] || (flMemo[k] = [...Array(181)].map((_, i) => flAt(k, FL[k].T * i / 180)));
function drawFl() {
  const f = FLT(), L = flLine(S.route), lo = Math.min(-10, Math.floor(Math.min(...L.map(x => x.alt)) / 10) * 10), hi = Math.max(10, Math.ceil(Math.max(...L.map(x => x.alt)) / 10) * 10), yt = []; for (let y = lo; y <= hi; y += hi - lo > 60 ? 20 : 10) yt.push(y); const A = axes($('#flCv'), { x0: 0, x1: f.T, y0: lo, y1: hi, xt: [...Array(Math.floor(f.T) + 1)].map((_, i) => i), xf: v => v + ' h', yt, yf: v => String(v).replace('-', '−') + '°' }), g = A.g;
  [[0, -6, 'rgba(255,157,60,.35)'], [-6, -12, 'rgba(160,92,240,.3)'], [-12, -18, 'rgba(62,98,214,.3)'], [-18, lo, 'rgba(22,32,62,.45)']].forEach(([a, b, c]) => { b = Math.max(b, lo); if (a <= b) return; g.fillStyle = c; g.fillRect(A.L, A.Y(a), A.W - A.L - A.R, A.Y(b) - A.Y(a)); });
  poly(A, L.map(x => [x.h, -5 / 6 - x.dip]), A.ink, 2.5, [9, 6]); poly(A, L.map(x => [x.h, x.alt]), '#b8860b', 7); poly(A, L.map(x => [x.h, x.alt]), '#ffd34d', 4); if (S.mode === 'flight') dot2(A, S.fh, cur.alt, '#ffd34d');
}
