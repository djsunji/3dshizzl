// Temperatur-Höhen-Diagramm: dasselbe Bild im Menü (Canvas) und als Tafel im 3D-Bild neben dem Gelände.
// Die Höhenachse der Tafel liegt genau auf den Höhen im Bild, damit Luftpaket und Punkt im Diagramm auf einer Linie stehen.
// D: { mode, R (Ergebnis aus 05-rechnen), env, cur (Probe { ft, t, td, sat, te }), tMin, tMax, fMax }
const DC = { env: '#0e1b2c', dry: '#e8590c', sat: '#16a34a', dew: '#1d6fe0', zero: '#0ea5c6', inv: '#f2a516', warm: 'rgba(224,54,75,0.16)', cold: 'rgba(29,111,224,0.13)' };
function diagPal(board) {
  const d = isDark();
  return { bg: board ? (d ? 'rgba(10,18,34,0.97)' : 'rgba(255,255,255,0.97)') : null, ink: d ? '#eaf1fb' : '#0e1b2c', muted: d ? '#9fb0c8' : '#5a6b80', grid: d ? 'rgba(160,185,220,0.16)' : 'rgba(14,27,44,0.09)', env: d ? '#f4f7fb' : '#0e1b2c', dot: d ? '#091327' : '#fff' };
}
// Ränder in Pixeln bei Breite 640 (werden mitskaliert)
const DM = { L: 66, R: 14, T: 14, B: 42 };
function diagFrame(W, H, D) {
  const k = W / 640, L = DM.L * k, R = DM.R * k, Tp = DM.T * k, B = DM.B * k;
  return { k, L, R, Tp, B, X: t => L + (t - D.tMin) / (D.tMax - D.tMin) * (W - L - R), Yp: f => H - B - f / D.fMax * (H - B - Tp) };
}
function drawDiag(g, W, H, D, board) {
  const P = diagPal(board), F = diagFrame(W, H, D), { k, L, R, Tp, B, X, Yp } = F;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (board) { g.fillStyle = P.bg; rrect(g, 0, 0, W, H, 18 * k); g.fill(); }
  g.save(); g.beginPath(); g.rect(L, Tp, W - L - R, H - B - Tp); g.clip();
  const fStep = D.fMax > 25000 ? 5000 : 2000, tStep = D.tMax - D.tMin > 70 ? 10 : 5;
  g.lineWidth = 1 * k; g.strokeStyle = P.grid;
  for (let f = 0; f <= D.fMax; f += fStep) { g.beginPath(); g.moveTo(L, Yp(f)); g.lineTo(W - R, Yp(f)); g.stroke(); }
  for (let t = Math.ceil(D.tMin / tStep) * tStep; t <= D.tMax; t += tStep) { g.beginPath(); g.moveTo(X(t), Tp); g.lineTo(X(t), H - B); g.stroke(); }
  const env = D.env, E = env.E;
  // Inversion als Band
  if (E.inv !== 'off') { g.fillStyle = 'rgba(242,165,22,0.18)'; g.fillRect(L, Yp(E.invBase + E.invDepth), W - L - R, Yp(E.invBase) - Yp(E.invBase + E.invDepth)); }
  // Hilfslinien: Trockenadiabaten (orange) und Feuchtadiabaten (grün), schwach
  g.setLineDash([2 * k, 5 * k]); g.lineWidth = 1.1 * k;
  g.strokeStyle = 'rgba(232,89,12,0.35)';
  for (let t0 = D.tMin; t0 <= D.tMax + D.fMax * 0.003; t0 += 10) { g.beginPath(); g.moveTo(X(t0), Yp(0)); g.lineTo(X(t0 - DALR * D.fMax / 1000), Yp(D.fMax)); g.stroke(); }
  g.strokeStyle = 'rgba(22,163,74,0.4)';
  for (let t0 = -10; t0 <= 35; t0 += 10) { let t = t0; g.beginPath(); g.moveTo(X(t), Yp(0)); for (let f = 0; f < D.fMax; f += 250) { t -= salr(t, f) * 0.25; g.lineTo(X(t), Yp(f + 250)); } g.stroke(); }
  g.setLineDash([]);
  // 0 °C und Tropopause
  if (D.tMin < 0 && D.tMax > 0) { g.strokeStyle = DC.zero; g.lineWidth = 1.6 * k; g.setLineDash([6 * k, 4 * k]); g.beginPath(); g.moveTo(X(0), Tp); g.lineTo(X(0), H - B); g.stroke(); g.setLineDash([]); }
  if (D.fMax > TROPO) { g.strokeStyle = P.muted; g.lineWidth = 1.4 * k; g.setLineDash([8 * k, 5 * k]); g.beginPath(); g.moveTo(L, Yp(TROPO)); g.lineTo(W - R, Yp(TROPO)); g.stroke(); g.setLineDash([]); }
  // Paketweg und Flächen
  const C = D.curves || [];
  for (const c of C) if (c.fill) {
    for (let i = 1; i < c.p.length; i++) {
      const a = c.p[i - 1], b = c.p[i], da = a.t - env.at(a.ft); g.fillStyle = da > 0 ? DC.warm : DC.cold;
      g.beginPath(); g.moveTo(X(a.t), Yp(a.ft)); g.lineTo(X(b.t), Yp(b.ft)); g.lineTo(X(env.at(b.ft)), Yp(b.ft)); g.lineTo(X(env.at(a.ft)), Yp(a.ft)); g.closePath(); g.fill();
    }
  }
  // Umgebung
  g.strokeStyle = P.env; g.lineWidth = 3.4 * k; g.lineJoin = 'round'; g.beginPath();
  for (let f = 0; f <= D.fMax; f += 100) { const x = X(env.at(f)), y = Yp(f); f ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (const c of C) {
    g.lineWidth = (c.w || 3) * k; g.setLineDash(c.dash ? [7 * k, 5 * k] : []);
    let prev = null;
    for (const q of c.p) {
      const col = c.color || (c.dew ? DC.dew : q.sat ? DC.sat : DC.dry), v = c.dew ? q.td : q.t;
      if (prev) { g.strokeStyle = col; g.beginPath(); g.moveTo(X(prev[0]), Yp(prev[1])); g.lineTo(X(v), Yp(q.ft)); g.stroke(); }
      prev = [v, q.ft];
    }
    g.setLineDash([]);
  }
  // Höhenmarken (Wolkenbasis, Kamm, Gipfel)
  g.font = `600 ${12 * k}px ${FONT}`; g.textBaseline = 'bottom';
  for (const m of D.marks || []) {
    if (m.ft == null || m.ft > D.fMax) continue;
    g.strokeStyle = m.c || P.muted; g.lineWidth = 1.4 * k; g.setLineDash([5 * k, 4 * k]); g.beginPath(); g.moveTo(L, Yp(m.ft)); g.lineTo(W - R, Yp(m.ft)); g.stroke(); g.setLineDash([]);
    g.fillStyle = m.c || P.muted; g.textAlign = m.right ? 'right' : 'left'; g.fillText(m.t, m.right ? W - R - 6 * k : L + 6 * k, Yp(m.ft) - 3 * k);
  }
  // jetzt: Paket, Taupunkt, Umgebung in derselben Höhe
  const cu = D.cur;
  if (cu) {
    const y = Yp(cu.ft), te = env.at(cu.ft);
    g.strokeStyle = P.muted; g.lineWidth = 1 * k; g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.stroke();
    const ball = (t, col, r) => { g.fillStyle = col; g.strokeStyle = P.dot; g.lineWidth = 2.5 * k; g.beginPath(); g.arc(X(t), y, r * k, 0, TAU); g.fill(); g.stroke(); };
    if (!cu.sat && cu.td != null) ball(cu.td, DC.dew, 5.5);
    ball(te, P.env, 5.5);
    ball(cu.t, cu.t > te + 0.05 ? '#e0364b' : cu.t < te - 0.05 ? '#1d6fe0' : '#8796ab', 8.5);
  }
  g.restore();
  // Achsen
  g.fillStyle = P.muted; g.font = `500 ${12 * k}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'right';
  for (let f = 0; f <= D.fMax; f += fStep) g.fillText(f ? fmt(f / 1000) + 'k' : '0', L - 7 * k, Yp(f));
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let t = Math.ceil(D.tMin / tStep) * tStep; t <= D.tMax; t += tStep) g.fillText((t < 0 ? '−' : '') + Math.abs(t) + '°', X(t), H - B + 7 * k);
  g.textAlign = 'left'; g.fillText('ft', 6 * k, Tp); g.textAlign = 'right'; g.fillText('°C', W - R, H - B + 24 * k);
  if (D.title) { g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = P.ink; g.font = `700 ${15 * k}px ${FONT}`; g.fillText(D.title, L + 10 * k, Tp + 8 * k); }
  return F;
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- Stockwerke der Wolken (Tafel im Reiter Clouds) ---------- */
function drawEtages(g, W, H, fMax, board) {
  const P = diagPal(board), k = W / 640, L = DM.L * k, R = DM.R * k, Tp = DM.T * k, B = DM.B * k, Yp = f => H - B - f / fMax * (H - B - Tp);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (board) { g.fillStyle = P.bg; rrect(g, 0, 0, W, H, 18 * k); g.fill(); }
  const bands = [['High', 16500, 45000, 'rgba(124,58,237,0.14)', '#7c3aed'], ['Medium', 6500, 23000, 'rgba(29,111,224,0.14)', '#1d6fe0'], ['Low', 0, 6500, 'rgba(22,163,74,0.16)', '#16a34a']];
  const cw = (W - L - R) / 3;
  bands.forEach(([n, a, b, f, c], i) => {
    const x = L + i * cw; g.fillStyle = f; g.fillRect(x + 3 * k, Yp(Math.min(b, fMax)), cw - 6 * k, Yp(a) - Yp(Math.min(b, fMax)));
    g.fillStyle = c; g.font = `800 ${15 * k}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(n, x + cw / 2, Yp(Math.min(b, fMax)) + 6 * k);
    g.font = `500 ${11.5 * k}px ${FONT}`; g.fillText(fmt(a) + '–' + (b >= fMax ? fmt(fMax) + '+' : fmt(b)) + ' ft', x + cw / 2, Yp(Math.min(b, fMax)) + 26 * k);
  });
  // Gattungen als Balken im passenden Stockwerk
  const col = { High: 0, Medium: 1, Low: 2 }, slot = [0, 0, 0];
  for (const G of GENERA) {
    const c = G.k === 'ns' ? 1 : G.k === 'cu' || G.k === 'cb' || G.k === 'sc' || G.k === 'st' ? 2 : G.et === 'High' ? 0 : 1, s = slot[c]++, n = c === 2 ? 4 : 3;
    const x = L + c * cw + 10 * k + s * (cw - 20 * k) / n, w = (cw - 20 * k) / n - 6 * k, on = S.genus === 'all' || S.genus === G.k;
    g.globalAlpha = on ? 1 : 0.35; g.fillStyle = G.c; rrect(g, x, Yp(G.h[1]), w, Math.max(6 * k, Yp(G.h[0]) - Yp(G.h[1])), 5 * k); g.fill();
    g.fillStyle = '#fff'; g.font = `800 ${12 * k}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ym = (Yp(G.h[0]) + Yp(G.h[1])) / 2; if (Yp(G.h[0]) - Yp(G.h[1]) > 16 * k) g.fillText(G.a, x + w / 2, ym); else { g.fillStyle = G.c; g.fillText(G.a, x + w / 2, Yp(G.h[1]) - 9 * k); }
    g.globalAlpha = 1;
  }
  g.strokeStyle = P.muted; g.lineWidth = 1.4 * k; g.setLineDash([8 * k, 5 * k]); g.beginPath(); g.moveTo(L, Yp(TROPO)); g.lineTo(W - R, Yp(TROPO)); g.stroke(); g.setLineDash([]);
  g.fillStyle = P.muted; g.font = `600 ${11.5 * k}px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText('Tropopause (mid-latitudes)', W - R - 4 * k, Yp(TROPO) - 3 * k);
  g.font = `500 ${12 * k}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'right';
  for (let f = 0; f <= fMax; f += 5000) g.fillText(f ? fmt(f / 1000) + 'k' : '0', L - 7 * k, Yp(f));
  g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('ft', 6 * k, Tp);
}

/* ---------- Gradienten im Vergleich (Reiter Stability) ---------- */
// Fächer aus einem Punkt: trocken 3, feucht (bei der eingestellten Temperatur), Umgebung; Bereiche stabil, bedingt labil, labil
function drawFan(cvs, elr, sl) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, P = diagPal(false), k = W / 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const ox = W - 70 * k, oy = H - 40 * k, top = 22 * k, span = 4000, sx = (W - 120 * k) / (4.4 * span / 1000), sy = (oy - top) / span;
  const pt = (lapse, f) => [ox - lapse * f / 1000 * sx, oy - f * sy];
  const zone = (a, b, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(ox, oy); const A = pt(a, span), Bp = pt(b, span); g.lineTo(A[0], A[1]); g.lineTo(Bp[0], Bp[1]); g.closePath(); g.fill(); };
  zone(-1, sl, 'rgba(22,163,74,0.13)'); zone(sl, DALR, 'rgba(242,165,22,0.18)'); zone(DALR, 4.4, 'rgba(224,54,75,0.14)');
  const line = (lapse, c, w, t, dash) => { const e = pt(lapse, span); g.strokeStyle = c; g.lineWidth = w * k; g.setLineDash(dash ? [7 * k, 5 * k] : []); g.beginPath(); g.moveTo(ox, oy); g.lineTo(e[0], e[1]); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 ${12.5 * k}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(t, e[0], e[1] - 3 * k); } };
  line(DALR, DC.dry, 2.6, 'DALR 3.0'); line(sl, DC.sat, 2.6, 'SALR ' + sl.toFixed(1)); line(elr, P.env, 3.6, 'ELR ' + elr.toFixed(1));
  g.font = `600 ${11.5 * k}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'center';
  const lab = (a, b, t, c) => { const m = pt((a + b) / 2, span * 0.62); g.fillStyle = c; g.fillText(t, m[0], m[1]); };
  lab(Math.max(-1, sl - 1.6), sl, 'Absolutely stable', '#15803d'); lab(sl, DALR, 'Conditionally', '#b45309'); lab(DALR, 4.4, 'Absolutely unstable', '#c2253b');
  g.fillStyle = P.muted; g.textAlign = 'left'; g.textBaseline = 'top'; g.font = `500 ${11.5 * k}px ${FONT}`; g.fillText('Cooling per 1000 ft of height', 10 * k, 6 * k);
  g.textAlign = 'right'; g.fillText('colder ←   start   ', ox + 60 * k, oy + 10 * k);
}
