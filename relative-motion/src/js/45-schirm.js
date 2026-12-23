// Anzeige unten links: auf einer Linie der Weg über der Zeit (wo sich die Linien schneiden, trefft ihr euch), beim Kreuzen ein Bild wie auf
// dem Verkehrsschirm: du in der Mitte, der andere mit Spur, wie er sich zu dir bewegt.
const SCREEN = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let key = '', W = 0, H = 0;
  const nice = r => [1, 2, 3, 5, 10, 20, 30, 40, 60, 80, 120].find(q => q >= r) || 160;
  function graph(w, h, ph) {
    const F = FL, vt = F.k === 'vert', f = vt ? p => p.h / 1000 : p => p.al, all = [...F.P, ...F.Q].map(f), lo = vt ? Math.floor(Math.min(...all) - 0.5) : 0, hi = vt ? Math.ceil(Math.max(...all) + 0.5) : Math.max(...all) * 1.04, L = ph ? 26 : 38, To = ph ? 8 : 26, Bo = ph ? 15 : 28, X = t => L + t / F.T * (w - L - 12), Yy = v => h - Bo - (v - lo) / (hi - lo) * (h - To - Bo);
    g.font = `600 ${ph ? 9 : 10.5}px Inter, system-ui, sans-serif`; const st = [1, 2, 5, 10, 20, 50, 100].find(s => (hi - lo) / s <= (ph ? 3 : 4.5)) || 100; g.textAlign = 'right'; g.textBaseline = 'middle'; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Yy(v)); g.lineTo(w - 12, Yy(v)); g.stroke(); g.fillStyle = '#c3cede'; g.fillText(v, L - 5, Yy(v)); }
    const M = F.T / 60, ts = [0.5, 1, 2, 5, 10, 20].find(s => M / s <= (ph ? 4 : 6)) || 20; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (let m = 0; m <= M; m += ts) { g.fillStyle = '#c3cede'; if (X(m * 60) < w - (ph ? 24 : 50)) g.fillText(N1(m), X(m * 60), h - (ph ? 4 : 12)); } g.textAlign = 'right'; g.fillText('min', w - 10, h - (ph ? 4 : 12));
    for (const [P, col] of [[F.Q, F.ghost ? COL.plan : COL.oth], [F.P, COL.own]]) for (const u of [0, 1]) { g.globalAlpha = u ? 1 : 0.4; g.setLineDash(u ? [] : [4, 4]); g.strokeStyle = col; g.lineWidth = u ? 3 : 1.6; g.beginPath(); const n = 80, e = u ? S.t : F.T; for (let i = 0; i <= n; i++) { const p = at(P, e * i / n); g[i ? 'lineTo' : 'moveTo'](X(p.t), Yy(f(p))); } g.stroke(); } g.globalAlpha = 1; g.setLineDash([]);
    const tm = vt ? F.tv : F.k === 'opp' || F.k === 'same' ? F.tm : NaN; if (tm <= F.T) { const p = at(F.P, tm); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(X(tm), Yy(f(p)), ph ? 5 : 7, 0, TAU); g.stroke(); }
    for (const [P, col] of [[F.Q, F.ghost ? COL.plan : COL.oth], [F.P, COL.own]]) { const p = at(P, S.t); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(S.t), Yy(f(p)), ph ? 3.2 : 4.4, 0, TAU); g.fill(); g.stroke(); }
    if (!ph) { g.textAlign = 'left'; g.fillStyle = '#e8eef7'; g.font = '700 11.5px Inter, system-ui, sans-serif'; g.fillText(vt ? 'Altitude, 1,000 ft' : 'Distance along the track, NM', 10, 16); }
  }
  function scope(w, h, ph) {
    const F = FL, R = nice(Math.max(rel(F, 0).d, F.cell ? 30 : 0) * 1.02), cx = w / 2, cy = h * (ph ? 0.66 : 0.68), k = (cy - (ph ? 8 : 26)) / R, hd = NOW.a.trk * DEG, to = t => { const q = rel(F, t), a = q.tb * DEG - hd; return [cx + Math.sin(a) * q.d * k, cy - Math.cos(a) * q.d * k]; };
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.font = `600 ${ph ? 8.5 : 10}px Inter, system-ui, sans-serif`; for (const u of [0.5, 1]) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R * u * k, 0, TAU); g.stroke(); g.fillStyle = '#c3cede'; g.textAlign = 'left'; g.fillText(N1(R * u) + (u === 1 ? ' NM' : ''), cx + 4, cy - R * u * k + (ph ? 9 : 12)); }
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - R * k); g.stroke();
    const [x, y] = to(S.t); if (F.cell) { g.fillStyle = 'rgba(224,54,75,.75)'; g.beginPath(); g.arc(x, y, F.R * k * 0.55, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,194,51,.45)'; g.beginPath(); g.arc(x, y, F.R * k, 0, TAU); g.fill(); g.strokeStyle = COL.red; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, y, 20 * k, 0, TAU); g.stroke(); g.setLineDash([]); }
    if (!S.blind) { g.strokeStyle = COL.rel; g.lineWidth = 1.6; g.setLineDash([4, 4]); g.beginPath(); for (let i = 0; i <= 40; i++) g[i ? 'lineTo' : 'moveTo'](...to(lerp(S.t, F.T, i / 40))); g.stroke(); g.setLineDash([]); }
    for (let i = 0; i < RN; i++) { const t = rungT(i); if (t < S.t - 1e-6) { const p = to(t); g.fillStyle = COL.rel; g.globalAlpha = 0.4 + 0.6 * i / RN; g.beginPath(); g.arc(p[0], p[1], ph ? 1.7 : 2.4, 0, TAU); g.fill(); } } g.globalAlpha = 1;
    if (!F.cell) { const s = ph ? 4.5 : 6; g.fillStyle = COL.oth; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke(); }
    g.strokeStyle = COL.own; g.lineWidth = ph ? 2.2 : 3; const q = ph ? 6 : 9; g.beginPath(); g.moveTo(cx, cy - q); g.lineTo(cx, cy + q); g.moveTo(cx - q, cy - 1); g.lineTo(cx + q, cy - 1); g.moveTo(cx - q * 0.45, cy + q * 0.8); g.lineTo(cx + q * 0.45, cy + q * 0.8); g.stroke(); g.restore();
    if (!ph) { g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#e8eef7'; g.font = '700 11.5px Inter, system-ui, sans-serif'; g.fillText('Traffic display', 10, 16); }
  }
  return { draw() {
    const show = !S.blind && !(phone() && stage.clientHeight < 230); /* am Handy während der Frage ist das Bild zu klein dafür */ $('#inst').hidden = !show; if (!show) return; const ph = phone(), cr = FL.g === 'cross', w = cr ? (ph ? 104 : 186) : ph ? 150 : 270, h = cr ? (ph ? 96 : 176) : ph ? 84 : 148, k = [FL_KEY, S.t.toFixed(1), w].join(); if (k === key) return; key = k; const q = Math.min(2, devicePixelRatio || 1);
    if (W !== w || H !== h) { W = w; H = h; c.width = w * q; c.height = h * q; c.style.width = w + 'px'; c.style.height = h + 'px'; } g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,14,26,.88)'; g.fillRect(0, 0, w, h); (cr ? scope : graph)(w, h, ph);
  } };
})();
