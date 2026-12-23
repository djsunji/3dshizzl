// Verlauf unten links: Flughöhe, Kabinenhöhe und Mindesthöhe über der Zeit, darunter der Sauerstoff der Fluggäste. Antippen springt an die Stelle.
const VERL = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let bg = null, key = '', W = 0, H = 0, i1 = 1; const L0 = 27, R0 = 8, B0_ = 26, TOP = 42000;
  function size() { const ph = phone(), w = ph ? 200 : 380, h = ph ? 96 : 166; if (w === W) return; W = w; H = h; const r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; stage.style.setProperty('--iw', ph ? '0px' : w + 'px'); }
  const X = t => L0 + t / i1 * (W - L0 - R0), Yp = f => H - B0_ - f / TOP * (H - B0_ - 6);
  const line = (q, A, a, b, col, w, ds) => { const st = Math.max(1, Math.floor((b - a) / 300)); q.strokeStyle = col; q.lineWidth = w; q.setLineDash(ds || []); q.beginPath(); for (let i = a; i <= b; i += st) q[i === a ? 'moveTo' : 'lineTo'](X(i), Yp(A[i])); q.stroke(); q.setLineDash([]); };
  const caLine = (q, A, a, b, w) => { let s = a; const k = v => v > CAB.drop ? COL.red : v > CAB.warn + 150 ? COL.mid : COL.ok; for (let i = a + 1; i <= b; i++) if (i === b || k(A[i]) !== k(A[s])) { line(q, A, s, i, k(A[s]), w); s = i; } };
  function base() {
    const r = c.width / W, q = (bg = document.createElement('canvas'), bg.width = c.width, bg.height = c.height, bg.getContext('2d')), live = S.mode === 'game' && !GAME.over; i1 = live ? 480 : Math.min(FL.n - 1, Math.max(300, shownEnd(FL) + 20)); q.scale(r, r); q.fillStyle = 'rgba(8,14,26,.9)'; q.fillRect(0, 0, W, H);
    q.font = '600 9px Inter, system-ui, sans-serif'; q.textBaseline = 'middle'; q.textAlign = 'right';
    for (const [f, n, col] of [[10000, '10k', COL.mid], [14000, '14k', COL.red], [25000, '25k', ''], [39000, '39k', '']]) { q.globalAlpha = col ? 0.75 : 0.25; q.strokeStyle = col || '#fff'; q.setLineDash([2, 3]); q.lineWidth = 1; q.beginPath(); q.moveTo(L0, Yp(f)); q.lineTo(W - R0, Yp(f)); q.stroke(); q.globalAlpha = 1; q.fillStyle = '#c3cede'; if (H > 120 || f !== 14000) q.fillText(n, L0 - 4, Yp(f)); } q.setLineDash([]);
    q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.fillStyle = '#c3cede'; const st = i1 > 1200 ? 600 : i1 > 500 ? 300 : W < 250 ? 120 : 60; for (let t = TEV; t < i1 - 8; t += st) q.fillText((t - TEV) / 60 + (t === TEV ? ' min' : ''), X(t) + (t === TEV ? 8 : 0), H - 3);
    if (!live) { q.globalAlpha = 0.45; line(q, FL.A.floor, 0, i1, COL.floor, 1.6); line(q, FL.A.h, 0, i1, '#ffffff', 1.4); caLine(q, FL.A.ca, 0, i1, 1.6); q.globalAlpha = 1; }
  }
  c.addEventListener('pointerdown', e => { const b = c.getBoundingClientRect(), t = (e.clientX - b.left - L0) / (b.width - L0 - R0) * i1; if (S.mode === 'game' && !GAME.over) return; S.t = clamp(t, 0, flEnd()); S.wait = 0; seen(); acUpdate(); placeAc(-1); dirty = true; e.preventDefault(); });
  return { draw() {
    size(); const k = [FL_KEY, S.mode, S.mode === 'game' ? GAME.n + '' + GAME.over : ''].join('|'); if (k !== key) { key = k; base(); } const r = c.width / W, a = S.ac, i = Math.min(i1, Math.floor(S.t)); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(bg, 0, 0); g.scale(r, r);
    if (i > 0) { line(g, FL.A.floor, 0, i, COL.floor, 1.8); line(g, FL.A.h, 0, i, '#ffffff', 2.2); caLine(g, FL.A.ca, 0, i, 2.6); }
    const y = H - 20, w = W - L0 - R0, u = a.o2 / (FL.o.oxy * 60); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(L0, y, w, 5); g.fillStyle = a.drop ? (u < 0.2 ? COL.red : '#ffe14a') : '#8fa0bc'; g.fillRect(L0, y, w * u, 5); g.fillStyle = '#ffe14a'; g.font = '700 8px Inter, system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('O₂', L0 - 4, y + 3);
    if (S.t <= i1) { const x = X(S.t); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, y - 2); g.stroke(); for (const [f, col] of [[a.h, '#fff'], [a.ca, caCss(a.ca)]]) { g.fillStyle = col; g.beginPath(); g.arc(x, Yp(f), 3.4, 0, TAU); g.fill(); } }
  } };
})();
const caCss = v => v > CAB.drop ? COL.red : v > CAB.warn + 150 ? COL.mid : COL.ok;
