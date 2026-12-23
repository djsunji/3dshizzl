// Grafiken: Diagramm von Schmidt und Appleman, Strahlung über den Tag, Antrieb der Luftfahrt, hundert Flüge, Profil der Strecke. Gleiche Zeichner für Panel und Bildecke.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = o.L || 60, R = o.R || 16, Tp = o.Tp || 16, B = o.B || 40, ink = css('--ar-text'), muted = css('--ar-muted'), grid = css('--ar-border'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const fs = o.fs || 18;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp); g.font = `500 ${fs}px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 7, Y(v) + 6); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + fs + 6); } return { g, X, Y, W, H, L, R, Tp, B, ink, muted, fs };
}
function poly(A, pts, c, w, dash) { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); g.setLineDash([]); }
function dot2(A, x, y, c, r) { const g = A.g; g.fillStyle = c; g.strokeStyle = A.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), r || 7, 0, TAU); g.fill(); g.stroke(); }
function txt(A, x, y, t, c, al, w) { A.g.fillStyle = c; A.g.font = `${w || 700} ${A.fs}px ${FONT}`; A.g.textAlign = al || 'left'; A.g.fillText(t, A.X(x), A.Y(y)); }
const KC = { none: '#8796ab', short: '#1d6fe0', long: '#e0364b' };
function drawSac(cvs) {
  calc(); const A = axes(cvs, { x0: -66, x1: -24, y0: 0, y1: 42, xt: [-60, -50, -40, -30], xf: v => '−' + -v + '°', yt: [0, 10, 20, 30, 40], yf: v => v || '0', L: 50 }), g = A.g, W = [], I = []; for (let t = -66; t <= -24; t++) { W.push([t, CT.eW(t)]); I.push([t, CT.eI(t)]); }
  g.save(); g.beginPath(); g.rect(A.L, A.Tp, A.W - A.L - A.R, A.H - A.Tp - A.B); g.clip(); g.beginPath(); W.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.lineTo(A.X(-66), A.Y(60)); g.closePath(); g.fillStyle = 'rgba(51,190,240,.16)'; g.fill(); poly(A, W, '#1d6fe0', 4); poly(A, I, '#13a7a0', 3, [8, 6]);
  const mixL = (st, c, w, d) => { const p = []; for (let x = 0; x <= 60; x += 2) p.push([st.t + x, st.e + st.G * x]); poly(A, p, c, w, d); }; if (S.duo) mixL(ST2, '#d9822b', 3, [4, 5]); mixL(ST, KC[ST.kind] === '#8796ab' ? '#d6246e' : '#d6246e', 4);
  if (ST.forms) { const d = ST.dOn; dot2(A, ST.t + d, ST.e + ST.G * d, '#33d6ff', 5); } const q = CT.parcel(S.mode === 'form' && S.view !== 'ground' ? parcelAge() : 30, ST); if (S.mode === 'form' && q.t < 20) dot2(A, q.t, q.e, '#ff8a3d', 8); g.restore();
  dot2(A, ST.t, ST.e, '#ffffff', 7); txt(A, -63.8, 38.4, 'Droplets', css('--ar-primary')); g.save(); g.translate(A.X(-29.6), A.Y(31)); g.fillStyle = '#13a7a0'; g.font = `700 ${A.fs}px ${FONT}`; g.textAlign = 'right'; g.fillText('Ice', A.X(-26) - A.X(-29.6), 26); g.restore(); txt(A, -65.4, A.fs > 18 ? 34 : 34.8, 'form here', css('--ar-primary'), 'left', 500);
}
function drawDay(cvs) {
  const A = axes(cvs, { x0: 0, x1: 24, y0: -40, y1: 40, xt: [0, 6, 12, 18, 24], xf: v => v + ' h', yt: [-40, -20, 0, 20, 40], yf: v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v), R: 30 }), sw = [], lw = [], n = []; for (let h = 0; h <= 24; h += 0.25) { const f = CT.forcing(h, S.gnd, S.tau); sw.push([h, f.sw]); lw.push([h, f.lw]); n.push([h, f.net]); }
  const g = A.g; for (let i = 1; i < n.length; i++) { g.fillStyle = n[i][1] > 0 ? 'rgba(224,54,75,.22)' : 'rgba(29,111,224,.25)'; const y = A.Y(n[i][1]), z = A.Y(0); g.fillRect(A.X(n[i - 1][0]), Math.min(y, z), A.X(n[i][0]) - A.X(n[i - 1][0]) + 0.6, Math.abs(z - y)); } poly(A, lw, '#ff5a3c', 3, [7, 5]); poly(A, sw, '#d9a400', 3, [7, 5]); poly(A, n, A.ink, 4); const h = hourNow(), f = CT.forcing(h, S.gnd, S.tau); dot2(A, h, f.net, f.net > 0 ? '#e0364b' : '#1d6fe0', 8);
}
function bars(cvs, L, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, ink = css('--ar-text'), mu = css('--ar-muted'), n = L.length, rh = (H - (o.top || 8)) / n, mx = o.max; g.clearRect(0, 0, W, H);
  L.forEach(([t, v, c, u], i) => { const y = (o.top || 8) + i * rh; g.font = `600 ${o.fs || 19}px ${FONT}`; g.textAlign = 'left'; g.fillStyle = ink; g.fillText(t, 4, y + 20); g.textAlign = 'right'; g.fillStyle = mu; g.fillText(u, W - 4, y + 20); g.fillStyle = css('--ar-border'); g.fillRect(4, y + 28, W - 8, 16); g.fillStyle = c; g.fillRect(4, y + 28, Math.max(2, (W - 8) * clamp(v / mx, 0, 1)), 16); });
}
const drawErf = cvs => bars(cvs, [['Contrail cirrus', 57.4, '#e0364b', '57.4'], ['CO₂ since the start of aviation', 34.3, '#5a6b80', '34.3'], ['Nitrogen oxides', 17.5, '#d9822b', '17.5']], { max: 62, fs: 18 });
function drawFew(cvs) {   // hundert Flüge: 24 mit bleibendem Streifen, 3 davon machen 80 % der Wirkung
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, s = Math.min(W / 10, H / 10); g.clearRect(0, 0, W, H); const x0 = (W - s * 10) / 2; for (let i = 0; i < 100; i++) { const x = x0 + (i % 10 + 0.5) * s, y = (Math.floor(i / 10) + 0.5) * s, k = i < 3 ? 2 : i < 24 ? 1 : 0; g.save(); g.translate(x, y); g.fillStyle = ['#a9b6c6', '#4a90e8', '#e0364b'][k]; g.scale(s / 26, s / 26); g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(2, -9, 1.8, -3.5); g.lineTo(11, 3.2); g.lineTo(11, 5); g.lineTo(1.8, 2.4); g.lineTo(1.2, 8); g.lineTo(4, 10); g.lineTo(4, 11); g.lineTo(-4, 11); g.lineTo(-4, 10); g.lineTo(-1.2, 8); g.lineTo(-1.8, 2.4); g.lineTo(-11, 5); g.lineTo(-11, 3.2); g.lineTo(-1.8, -3.5); g.quadraticCurveTo(-2, -9, 0, -11); g.fill(); g.restore(); }
}
const TJ = v => (v < 0 ? '−' : '') + f1(Math.abs(v) / 1e12) + ' TJ';
function drawAv(cvs) { buildAv(); const L = [['This flight: CO₂', PLN.eCo2, '#5a6b80', TJ(PLN.eCo2)], ['This flight: contrail', Math.max(0, PLN.eCon), '#e0364b', TJ(PLN.eCon)]]; if (S.lv.join() !== PLAN0.join() || S.fuel !== 'jet') L.push(['Planned FL 360: contrail', Math.max(0, PL0.eCon), '#f0a0aa', TJ(PL0.eCon)]); bars(cvs, L, { max: 30e12, fs: 18 }); }
const CARDS = { sac: [drawSac, 480, 400, 'Water vapour (Pa) against temperature'], day: [drawDay, 480, 330, 'W/m² over 24 hours: heat trapped, sunlight reflected, net'], erf: [drawErf, 480, 190, 'Warming effect of aviation 2018, mW/m²'], few: [drawFew, 480, 480, '100 flights: 24 leave lasting trails, 3 of them cause 80 % of the warming'], av: [drawAv, 480, 190, 'Heat added to the Earth, rough estimate'] };
