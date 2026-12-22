// Höhenprofil unten links im Bild: Gelände unter dem Flugweg, geflogene Höhe, Marke am Pass (+1,000 ft), Ort der Cessna.
const PROF = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let bg = null, key = '', W = 0, H = 0, D = [], tot = 1, lo = 0, hi = 1;
  function size() { const ph = matchMedia('(max-width:820px)').matches, w = ph ? 176 : 300, h = ph ? 74 : 118; if (w === W) return; W = w; H = h; const r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; stage.style.setProperty('--iw', ph ? '0px' : w + 'px'); }
  function base() {
    const R = FL, n = R.X.length, r = c.width / W; D = [0]; for (let i = 1; i < n; i++) D.push(D[i - 1] + Math.hypot(R.X[i] - R.X[i - 1], R.Z[i] - R.Z[i - 1])); tot = D[n - 1] || 1; lo = 1e9; hi = 0; for (let i = 0; i < n; i++) { lo = Math.min(lo, R.G[i]); hi = Math.max(hi, R.FT[i], R.G[i]); } if (S.mode !== 'leve' && S.mode !== 'dead') hi = Math.max(hi, PASS.ft + 1100); lo -= 200; hi += 350;
    const b = bg = document.createElement('canvas'); b.width = c.width; b.height = c.height; const q = b.getContext('2d'); q.scale(r, r); q.fillStyle = 'rgba(8,14,26,.86)'; q.fillRect(0, 0, W, H);
    const X = i => 4 + D[i] / tot * (W - 8), Yp = f => H - 3 - (f - lo) / (hi - lo) * (H - 8), st = Math.max(1, Math.floor(n / 400));
    q.beginPath(); q.moveTo(X(0), H); for (let i = 0; i < n; i += st) q.lineTo(X(i), Yp(R.G[i])); q.lineTo(X(n - 1), Yp(R.G[n - 1])); q.lineTo(X(n - 1), H); q.closePath(); q.fillStyle = '#6d7a63'; q.fill(); q.strokeStyle = '#c9d3bb'; q.lineWidth = 1; q.stroke();
    const line = (f, col, t) => { q.setLineDash([4, 4]); q.strokeStyle = col; q.beginPath(); q.moveTo(4, Yp(f)); q.lineTo(W - 4, Yp(f)); q.stroke(); q.setLineDash([]); q.fillStyle = col; q.font = '600 10px Inter, system-ui, sans-serif'; q.fillText(t, 7, Yp(f) - 3); };
    if (S.mode === 'pass' || S.mode === 'ambri') line(PASS.ft + 1000, '#3ddc7f', 'Pass +1,000 ft');
    q.lineWidth = 2; let col = ''; for (let i = 0; i < n; i += st) { const k = R.PH[i] === 'rev' || R.PH[i] === 'back' ? AMB : '#ff5fa2'; if (k !== col) { if (col) { q.lineTo(X(i), Yp(R.FT[i])); q.stroke(); } col = k; q.strokeStyle = k; q.beginPath(); q.moveTo(X(i), Yp(R.FT[i])); } else q.lineTo(X(i), Yp(R.FT[i])); } q.stroke();
    if (R.hit >= 0) { q.strokeStyle = '#ff3b4a'; q.lineWidth = 2.5; const x = X(n - 1) - 2, y = Yp(R.FT[n - 1]); q.beginPath(); q.moveTo(x - 5, y - 5); q.lineTo(x + 5, y + 5); q.moveTo(x + 5, y - 5); q.lineTo(x - 5, y + 5); q.stroke(); }
  }
  return { draw() {
    size(); if (FL_KEY !== key) { key = FL_KEY; base(); } const r = c.width / W, i = clamp(S.ac.i, 0, D.length - 1), x = 4 + D[i] / tot * (W - 8), y = H - 3 - (S.ac.ft - lo) / (hi - lo) * (H - 8);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.scale(r, r); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, H - 3 - (S.ac.g - lo) / (hi - lo) * (H - 8)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill();
  } };
})();
