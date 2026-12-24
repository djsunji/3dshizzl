// Tafel im Menü und in der Lektion: Höhenschnitt entlang der Route mit den Untergrenzen der Staaten.
const inkC = () => isDark() ? ['#eaf1fb', '#9fb0c9', '#0f1b31', '#22355a'] : ['#0e1b2c', '#5a6b80', '#eef4fb', '#d5dfeb'];
function drawSect(c) {
  const o = S.show === 'awy' ? AWY : FRE; if (!o) return; const g = c.getContext('2d'), W = c.width, H = c.height, I = inkC(), x0 = 74, x1 = W - 14, y0 = H - 58, y1 = 14, X = d => lerp(x0, x1, d / o.T), Y = f => lerp(y0, y1, f / 450), F = (z, b) => { g.font = `${b || 600} ${z}px Inter, system-ui, sans-serif`; };
  g.fillStyle = I[2]; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; const B = []; for (const q of o.R) { const k = q.k, l = B[B.length - 1]; if (l && l.k === k) l.b = q.d; else { if (l) l.b = q.d; B.push({ k, a: q.d, b: q.d }); } }
  for (const b of B) { if (!FR.C[b.k]) continue; const f = FR.floorOf(b.k), cl = FR.GRP[FR.C[b.k][1]][1], w = X(b.b) - X(b.a); g.globalAlpha = 0.24; g.fillStyle = cl; g.fillRect(X(b.a), y1, w, Y(f) - y1); g.globalAlpha = 1; g.strokeStyle = cl; g.lineWidth = 4; g.setLineDash(FR.C[b.k][2] ? [] : [8, 8]); g.beginPath(); g.moveTo(X(b.a), Y(f)); g.lineTo(X(b.b), Y(f)); g.stroke(); g.setLineDash([]); g.strokeStyle = I[3]; g.lineWidth = 2; g.beginPath(); g.moveTo(X(b.b), y1); g.lineTo(X(b.b), y0); g.stroke(); if (w > 30) { F(20, 800); g.textAlign = 'center'; g.fillStyle = I[0]; g.fillText(b.k, (X(b.a) + X(b.b)) / 2, y0 + 16); } }
  F(18); g.textAlign = 'right'; for (let f = 100; f <= 400; f += 100) { g.strokeStyle = I[3]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, Y(f)); g.lineTo(x1, Y(f)); g.stroke(); g.fillStyle = I[1]; g.fillText('FL' + f, x0 - 8, Y(f)); }
  for (const t of FR.TRA.filter(q => traOn().includes(q.id))) { const L = o.R.filter(q => FR.inPoly(t.P, q.p[0], q.p[1])); if (L.length) { g.globalAlpha = 0.35; g.fillStyle = COL.tra; g.fillRect(X(L[0].d), Y(Math.min(450, t.t)), Math.max(5, X(L[L.length - 1].d) - X(L[0].d)), Y(t.b) - Y(Math.min(450, t.t))); g.globalAlpha = 1; } }
  g.beginPath(); o.R.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q.d), Y(q.fl))); g.strokeStyle = S.show === 'awy' ? COL.awy : COL.fra; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke();
  const p = FR.posAt(o, S.t); g.beginPath(); g.arc(X(p.d), Y(p.fl), 9, 0, TAU); g.fillStyle = COL.plan; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
  F(17); g.fillStyle = I[1]; g.textAlign = 'center'; g.fillText(fmt(o.nm) + ' NM · thick line: floor (dashed: drawn at FL245)', (x0 + x1) / 2, H - 14);
}
const LCV = { sect: drawSect };
