// Anzeigen im Menü: Warnkarte (VAG) mit vier Zeitpunkten, Triebwerkswerte während des Flugs, Temperatur gegen Schmelzpunkt.
function chartBase(cvs) {
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); g.textBaseline = 'alphabetic';
  const cs = getComputedStyle(document.documentElement), v = (n, d) => cs.getPropertyValue(n).trim() || d;
  return { g, ink: v('--ar-text', TH.ink), muted: v('--ar-muted', TH.muted), grid: v('--ar-border', TH.line), bg: v('--ar-surface', '#fff') };
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// Volcanic Ash Graphic: Lage und Vorhersage +6, +12, +18 h
function drawVag(cvs, t0) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, w = W / 2 - 6, h = H / 2 - 6, dk = isDark();
  [0, 6, 12, 18].forEach((d, i) => {
    const ox = (i % 2) * (w + 12), oy = Math.floor(i / 2) * (h + 12), t = t0 + d, hd = 34, X = lo => ox + (lo - MAP.lon0) / (MAP.lon1 - MAP.lon0) * w, Y = la => oy + hd + (MAP.lat1 - la) / (MAP.lat1 - MAP.lat0) * (h - hd);
    g.save(); rr(g, ox + 0.5, oy + 0.5, w - 1, h - 1, 10); g.clip(); g.fillStyle = dk ? '#0b1730' : '#dcebf8'; g.fillRect(ox, oy, w, h);
    g.beginPath(); RINGS.forEach(r => { let lx = 1e9, ly = 1e9; r.forEach((p, k) => { const x = X(p[0]), y = Y(p[1]); if (k && k < r.length - 1 && Math.hypot(x - lx, y - ly) < 1.2) return; if (k) g.lineTo(x, y); else g.moveTo(x, y); lx = x; ly = y; }); g.closePath(); }); g.fillStyle = dk ? '#2a3a55' : '#f7f3e9'; g.fill('nonzero'); g.strokeStyle = dk ? '#5a7fae' : '#8fa5bd'; g.lineWidth = 1; g.stroke();
    if (t <= VA.TEND) [0, 1, 2].forEach(b => { const P = t > 0 ? VA.polyAt(t, b) : null; if (!P) return; g.beginPath(); P.forEach((p, k) => k ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.globalAlpha = 0.14; g.fillStyle = BCOL[b]; g.fill(); g.globalAlpha = 1; g.strokeStyle = BCOL[b]; g.lineWidth = 2.6; g.setLineDash([[], [9, 5], [3, 4]][b]); g.stroke(); g.setLineDash([]); });
    g.fillStyle = '#e0364b'; g.beginPath(); const vx = X(VA.VOL.lon), vy = Y(VA.VOL.lat); g.moveTo(vx, vy - 7); g.lineTo(vx + 7, vy + 6); g.lineTo(vx - 7, vy + 6); g.fill();
    g.fillStyle = dk ? '#13213d' : '#ffffff'; g.fillRect(ox, oy, w, hd); g.fillStyle = ink; g.font = `700 17px ${FONT}`; g.textAlign = 'left'; g.fillText(i ? 'FCST +' + d + ' HR' : 'OBS VA CLD', ox + 10, oy + 23); g.textAlign = 'right'; g.font = `600 15px ${FONT}`; g.fillStyle = muted; g.fillText(t <= VA.TEND ? VA.dtg(t) : 'NOT AVBL', ox + w - 10, oy + 23);
    g.restore(); g.strokeStyle = grid; g.lineWidth = 1; rr(g, ox + 0.5, oy + 0.5, w - 1, h - 1, 10); g.stroke();
  });
}
// Verlauf während der Begegnung: drei Spuren über der Zeit
function drawRun(cvs, k, t) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, R = VA.run(k).R, T1 = VA.RUNS[k].T, L = 58, Rr = 10, X = s => L + s / T1 * (W - L - Rr);
  const LN = [['Engine 1 speed and glass on the vanes', 0, 100, [0, 50, 100], '%', [['#2f7de1', r => (0.22 + 0.78 * r.e[0].n1) * (r.e[0].lit || r.e[0].n1 > 0.05 ? 100 : 35)], ['#f0862b', r => r.e[0].g * 100]]], ['Exhaust gas temperature', 0, 1000, [0, 500, 1000], ' °C', [['#e0364b', r => r.e[0].egt]]], ['Altitude', 180, 380, [200, 300], '', [['#16a34a', r => r.ft / 100]]]];
  const lh = (H - 22) / LN.length;
  // Zeit in der Asche hinterlegt
  const a = R.find(r => r.ash > 0.3), b = R.slice().reverse().find(r => r.ash > 0.3); if (a) { g.fillStyle = 'rgba(150,125,95,.20)'; g.fillRect(X(a.t), 4, X(b.t) - X(a.t), H - 26); }
  LN.forEach((ln, i) => { const y0 = 4 + i * lh, y1 = y0 + lh - 12, Y = v => y1 - (clamp(v, ln[1], ln[2]) - ln[1]) / (ln[2] - ln[1]) * (y1 - y0 - 34);
    g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 13px ${FONT}`; g.fillStyle = muted; g.textAlign = 'right'; ln[3].forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText((i === 2 ? 'FL' : '') + v + ln[4], L - 6, Y(v) + 4); });
    g.textAlign = 'left'; g.font = `600 14px ${FONT}`; g.fillText(ln[0], L + 2, y0 + 14); ln[5].forEach(([c, f]) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); for (let q = 0; q < R.length; q += 4) { const x = X(R[q].t), y = Y(f(R[q])); q ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }); });
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), 2); g.lineTo(X(t), H - 20); g.stroke(); g.fillStyle = muted; g.font = `500 13px ${FONT}`; g.textAlign = 'center'; for (let s = 0; s <= T1; s += T1 / 6) g.fillText(Math.round(s) + ' s', clamp(X(s), L + 8, W - 22), H - 4);
}
// Temperatur vor der Turbine gegen den Schmelzpunkt der Asche, über der Leistung
function drawMelt(cvs) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 66, R = 14, Tp = 14, B = 34, X = u => L + u * (W - L - R), Y = v => H - B - (v - 600) / 1000 * (H - Tp - B);
  g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(L, Tp, W - L - R, Y(VA.MELT) - Tp); g.fillStyle = 'rgba(22,163,74,.10)'; g.fillRect(L, Y(VA.MELT), W - L - R, H - B - Y(VA.MELT));
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 14px ${FONT}`; g.fillStyle = muted; g.textAlign = 'right'; [600, 1100, 1600].forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillText(fmt(v) + ' °C', L - 6, Y(v) + 5); });
  g.strokeStyle = '#e0364b'; g.setLineDash([8, 5]); g.lineWidth = 2.4; g.beginPath(); g.moveTo(L, Y(VA.MELT)); g.lineTo(W - R, Y(VA.MELT)); g.stroke(); g.setLineDash([]); g.textAlign = 'right'; g.font = `700 15px ${FONT}`; g.fillStyle = '#e0364b'; g.fillText('Ash melts', W - R - 8, Y(VA.MELT) + 20);
  g.strokeStyle = '#f0862b'; g.lineWidth = 4; g.beginPath(); for (let u = 0; u <= 1.001; u += 0.02) u ? g.lineTo(X(u), Y(VA.t4(u))) : g.moveTo(X(u), Y(VA.t4(u))); g.stroke();
  const x = X(DE.lit ? DE.n1 : 0), y = Y(DE.lit ? clamp(DE.t4 || VA.t4(DE.n1), 600, 1600) : 600); g.fillStyle = '#d6246e'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = muted; g.font = `500 14px ${FONT}`; g.textAlign = 'left'; g.fillText('Idle', L, H - 10); g.textAlign = 'center'; g.fillText('Cruise', X(0.72), H - 10); g.textAlign = 'right'; g.fillText('Climb', W - R, H - 10);
}
