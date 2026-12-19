// Diagramme: das V-n-Diagramm (für die Tafel im Bild und das Menü), Lastvielfaches über der Querlage, und der g-Messer.
const ZC = { ok: '#16a34a', stall: '#7c3aed', limit: '#e8590c', ult: '#e0364b', vd: '#e0364b', vfe: '#e8590c' };
const ZN = { ok: 'Inside the envelope', stall: 'Stall: the wing cannot give this', limit: 'Over limit load: structural damage', ult: 'Over ultimate load: structural failure', vd: 'Faster than VD', vfe: 'Faster than VFE with flaps' };
const VN_AX = { v0: 0, v1: 200, n0: -3, n1: 7 };
function vnMap(W, H, big) {
  const L = big ? 96 : 52, R = big ? 34 : 14, Tp = big ? 34 : 14, B = big ? 150 : 74;
  const x = v => L + (v - VN_AX.v0) / (VN_AX.v1 - VN_AX.v0) * (W - L - R), y = n => Tp + (VN_AX.n1 - n) / (VN_AX.n1 - VN_AX.n0) * (H - Tp - B);
  const iv = px => VN_AX.v0 + (px - L) / (W - L - R) * (VN_AX.v1 - VN_AX.v0), inn = py => VN_AX.n1 - (py - Tp) / (H - Tp - B) * (VN_AX.n1 - VN_AX.n0);
  return { L, R, Tp, B, x, y, iv, inn };
}
// o: { m, cat, flaps }, cur: { V, n, zone } | null, trail: [[V, n] …], opt: { gust, ude, dark, big }
function drawVn(g, W, H, o, cur, trail, opt) {
  const big = !!opt.big, dark = !!opt.dark, M = vnMap(W, H, big), k = big ? 2 : 1;
  const ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#a8b6ca' : '#5a6b80', grid = dark ? 'rgba(255,255,255,.09)' : 'rgba(14,27,44,.08)';
  g.clearRect(0, 0, W, H);
  if (big) { g.fillStyle = dark ? 'rgba(9,19,39,.86)' : 'rgba(255,255,255,.9)'; rr(g, 0, 0, W, H, 34); g.fill(); }
  const font = (w, s) => `${w} ${s * k}px Inter, system-ui, sans-serif`;
  // Gitter
  g.lineWidth = k; g.strokeStyle = grid;
  for (let n = VN_AX.n0; n <= VN_AX.n1; n++) { g.beginPath(); g.moveTo(M.x(0), M.y(n)); g.lineTo(M.x(VN_AX.v1), M.y(n)); g.stroke(); }
  for (let v = 0; v <= VN_AX.v1; v += 20) { g.beginPath(); g.moveTo(M.x(v), M.y(VN_AX.n0)); g.lineTo(M.x(v), M.y(VN_AX.n1)); g.stroke(); }
  const L = lim(o.cat, o.flaps), env = envelope(o), vA = vs(o.m, o.flaps) * Math.sqrt(L.np), vmax = o.flaps ? AC.vfe : AC.vd;
  // Bereiche jenseits der Grenzlast und der Bruchlast
  g.fillStyle = 'rgba(232,89,12,.10)'; g.fillRect(M.x(vA), M.y(L.np * ULT), M.x(vmax) - M.x(vA), M.y(L.np) - M.y(L.np * ULT));
  g.fillStyle = 'rgba(224,54,75,.10)'; g.fillRect(M.x(vA), M.y(VN_AX.n1), M.x(vmax) - M.x(vA), M.y(L.np * ULT) - M.y(VN_AX.n1));
  if (!o.flaps) {
    const vN = vsNeg(o.m) * Math.sqrt(-L.nn);
    g.fillStyle = 'rgba(232,89,12,.10)'; g.beginPath(); g.moveTo(M.x(vN), M.y(L.nn)); g.lineTo(M.x(AC.vc), M.y(L.nn)); g.lineTo(M.x(AC.vd), M.y(0)); g.lineTo(M.x(AC.vd), M.y(L.nn * ULT)); g.lineTo(M.x(vN), M.y(L.nn * ULT)); g.closePath(); g.fill();
  }
  // Überziehbereich (links der Kurven)
  g.fillStyle = 'rgba(124,58,237,.10)'; g.beginPath(); g.moveTo(M.x(0), M.y(0));
  for (let v = 0; v <= vA; v++) g.lineTo(M.x(v), M.y(Math.min(VN_AX.n1, nMax(v, o.m, o.flaps))));
  g.lineTo(M.x(vA), M.y(VN_AX.n1)); g.lineTo(M.x(0), M.y(VN_AX.n1)); g.closePath(); g.fill();
  if (!o.flaps) { const vN = vsNeg(o.m) * Math.sqrt(-L.nn); g.beginPath(); g.moveTo(M.x(0), M.y(0)); for (let v = 0; v <= vN; v++) g.lineTo(M.x(v), M.y(Math.max(VN_AX.n0, nMin(v, o.m)))); g.lineTo(M.x(vN), M.y(VN_AX.n0)); g.lineTo(M.x(0), M.y(VN_AX.n0)); g.closePath(); g.fill(); }
  // Flugbereich
  g.beginPath(); env.forEach(([v, n], i) => i ? g.lineTo(M.x(v), M.y(n)) : g.moveTo(M.x(v), M.y(n))); g.closePath();
  g.fillStyle = dark ? 'rgba(66,226,131,.11)' : 'rgba(22,163,74,.09)'; g.fill();
  // 1 g
  g.setLineDash([6 * k, 6 * k]); g.strokeStyle = mut; g.lineWidth = k; g.beginPath(); g.moveTo(M.x(0), M.y(1)); g.lineTo(M.x(VN_AX.v1), M.y(1)); g.stroke(); g.setLineDash([]);
  // Böenlinien
  if (opt.gust && !o.flaps) {
    g.strokeStyle = '#d48806'; g.lineWidth = 2 * k; g.setLineDash([9 * k, 6 * k]);
    for (const [ud, v] of [[50, AC.vc], [25, AC.vd]]) for (const s of [1, -1]) { const dn = gust(v, ud, o.m); g.beginPath(); g.moveTo(M.x(0), M.y(1)); g.lineTo(M.x(v), M.y(1 + s * dn)); g.stroke(); }
    if (opt.ude && opt.ude !== 50 && opt.ude !== 25) for (const s of [1, -1]) { const dn = gust(VN_AX.v1, opt.ude, o.m); g.strokeStyle = 'rgba(212,136,6,.55)'; g.beginPath(); g.moveTo(M.x(0), M.y(1)); g.lineTo(M.x(VN_AX.v1), M.y(1 + s * dn)); g.stroke(); }
    g.setLineDash([]);
    g.fillStyle = '#b97305'; g.font = font(700, 12); g.textAlign = 'left';
    const d50 = gust(AC.vc, 50, o.m); g.fillText('50 ft/s', M.x(AC.vc) + 6 * k, M.y(1 + d50) - 4 * k);
    const d25 = gust(AC.vd, 25, o.m); g.fillText('25 ft/s', M.x(AC.vd) - 52 * k, M.y(1 + d25) - 8 * k);
  }
  // Umriss: Überziehkurven violett, Grenzlast rot
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = ZC.stall; g.lineWidth = 3 * k; g.beginPath();
  for (let v = 0; v <= vA; v++) { const n = nMax(v, o.m, o.flaps); v ? g.lineTo(M.x(v), M.y(n)) : g.moveTo(M.x(v), M.y(n)); }
  g.stroke();
  if (!o.flaps) { const vN = vsNeg(o.m) * Math.sqrt(-L.nn); g.beginPath(); for (let v = 0; v <= vN; v++) { const n = nMin(v, o.m); v ? g.lineTo(M.x(v), M.y(n)) : g.moveTo(M.x(v), M.y(n)); } g.stroke(); }
  g.strokeStyle = '#e0364b'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(M.x(vA), M.y(L.np)); g.lineTo(M.x(vmax), M.y(L.np)); g.lineTo(M.x(vmax), M.y(o.flaps ? 0 : 0));
  if (!o.flaps) { const vN = vsNeg(o.m) * Math.sqrt(-L.nn); g.lineTo(M.x(AC.vc), M.y(L.nn)); g.lineTo(M.x(vN), M.y(L.nn)); } else g.lineTo(M.x(vs(o.m, true)), M.y(0));
  g.stroke();
  // Bruchlast
  g.strokeStyle = 'rgba(224,54,75,.6)'; g.lineWidth = 1.5 * k; g.setLineDash([3 * k, 4 * k]); g.beginPath(); g.moveTo(M.x(vA), M.y(L.np * ULT)); g.lineTo(M.x(vmax), M.y(L.np * ULT)); g.stroke(); g.setLineDash([]);
  // Achsen
  g.strokeStyle = ink; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(M.x(0), M.y(VN_AX.n1)); g.lineTo(M.x(0), M.y(VN_AX.n0)); g.moveTo(M.x(0), M.y(0)); g.lineTo(M.x(VN_AX.v1), M.y(0)); g.stroke();
  g.fillStyle = mut; g.font = font(600, 11.5); g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let n = VN_AX.n0; n <= VN_AX.n1; n++) g.fillText((n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n), M.x(0) - 7 * k, M.y(n));
  g.save(); g.translate(M.x(0) - (big ? 62 : 36), M.y((VN_AX.n0 + VN_AX.n1) / 2)); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = ink; g.font = font(700, 12); g.fillText('Load factor n', 0, 0); g.restore();
  // Geschwindigkeitsachse unten mit den Bögen des Fahrtmessers
  const yb = M.y(VN_AX.n0) + 10 * k, bh = 9 * k;
  g.textBaseline = 'top'; g.textAlign = 'center'; g.fillStyle = mut; g.font = font(600, 11.5);
  for (let v = 0; v <= VN_AX.v1; v += 20) g.fillText(v, M.x(v), yb + bh * 2 + 6 * k);
  g.fillStyle = ink; g.font = font(700, 12); g.fillText('Indicated airspeed (kt)', M.x(VN_AX.v1 / 2), yb + bh * 2 + 24 * k);
  const arc = (a, b, c, row) => { g.fillStyle = c; g.fillRect(M.x(a), yb + row * bh, M.x(b) - M.x(a), bh - 2 * k); };
  arc(vs(AC.mMax, true), AC.vfe, dark ? '#e9eef6' : '#ffffff', 0); g.strokeStyle = mut; g.lineWidth = k; g.strokeRect(M.x(vs(AC.mMax, true)), yb, M.x(AC.vfe) - M.x(vs(AC.mMax, true)), bh - 2 * k);
  arc(vs(AC.mMax), AC.vno, '#22a35a', 1); arc(AC.vno, AC.vne, '#f2c014', 1); g.fillStyle = '#e0364b'; g.fillRect(M.x(AC.vne) - 1.5 * k, yb - 2 * k, 3 * k, bh * 2 + 2 * k);
  // Markierte Geschwindigkeiten (oben über dem Diagramm)
  const marks = [['VS', vs(o.m, o.flaps)], ['VA', vA], o.flaps ? ['VFE', AC.vfe] : ['VC', AC.vc], o.flaps ? null : ['VNE', AC.vne], o.flaps ? null : ['VD', AC.vd]].filter(Boolean);
  g.font = font(700, 12); g.textBaseline = 'bottom';
  marks.forEach(([n, v], i) => {
    g.strokeStyle = n === 'VA' ? '#1d6fe0' : mut; g.lineWidth = (n === 'VA' ? 1.6 : 1) * k; g.setLineDash([2 * k, 4 * k]);
    g.beginPath(); g.moveTo(M.x(v), M.y(VN_AX.n1) + 14 * k); g.lineTo(M.x(v), M.y(VN_AX.n0)); g.stroke(); g.setLineDash([]);
    g.fillStyle = n === 'VA' ? '#1d6fe0' : ink; g.textAlign = 'center'; g.fillText(n, M.x(v), M.y(VN_AX.n1) + 13 * k);
  });
  // Namen der Bereiche
  if (big) {
    g.font = font(700, 13); g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillStyle = '#7c3aed'; g.fillText('Stall', M.x(vA * 0.45), M.y(VN_AX.n1 - 1.2));
    g.fillStyle = '#c2410c'; g.fillText('Structural damage', M.x((vA + vmax) / 2), M.y((L.np + L.np * ULT) / 2));
    g.fillStyle = '#c2253b'; g.fillText('Failure', M.x((vA + vmax) / 2), M.y(Math.min(VN_AX.n1 - 0.4, L.np * ULT + 0.5)));
    g.fillStyle = dark ? '#7ee2a6' : '#15803d'; g.fillText('Normal flight', M.x(Math.max(vA * 0.8, 70)), M.y(o.flaps ? 1.4 : 2.2));
  }
  // Spur und Punkt
  if (trail && trail.length > 1) {
    g.strokeStyle = '#d6246e'; g.lineWidth = 2.4 * k; g.beginPath();
    trail.forEach(([v, n], i) => i ? g.lineTo(M.x(v), M.y(clamp(n, VN_AX.n0, VN_AX.n1))) : g.moveTo(M.x(v), M.y(clamp(n, VN_AX.n0, VN_AX.n1)))); g.stroke();
  }
  if (cur) {
    const c = ZC[cur.zone] || ZC.ok, px = M.x(clamp(cur.V, 0, VN_AX.v1)), py = M.y(clamp(cur.n, VN_AX.n0, VN_AX.n1));
    g.fillStyle = c; g.globalAlpha = 0.25; g.beginPath(); g.arc(px, py, 13 * k, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.beginPath(); g.arc(px, py, 6.5 * k, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2 * k; g.stroke();
    if (cur.ghost) { const qx = M.x(cur.ghost[0]), qy = M.y(clamp(cur.ghost[1], VN_AX.n0, VN_AX.n1)); g.strokeStyle = c; g.lineWidth = 2 * k; g.setLineDash([4 * k, 4 * k]); g.beginPath(); g.arc(qx, qy, 7 * k, 0, TAU); g.stroke(); g.setLineDash([]); }
  }
  return M;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- Lastvielfaches über der Querlage ---------- */
function drawTurnChart(g, W, H, bank, Vk, m, cat, dark) {
  const ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#a8b6ca' : '#5a6b80', grid = dark ? 'rgba(255,255,255,.09)' : 'rgba(14,27,44,.08)';
  const L = 52, R = 56, Tp = 16, B = 44, x = b => L + b / 85 * (W - L - R), y = n => Tp + (6 - n) / 6 * (H - Tp - B);
  g.clearRect(0, 0, W, H); g.font = '600 11.5px Inter, system-ui, sans-serif';
  g.strokeStyle = grid; g.lineWidth = 1;
  for (let n = 0; n <= 6; n++) { g.beginPath(); g.moveTo(x(0), y(n)); g.lineTo(x(85), y(n)); g.stroke(); }
  for (let b = 0; b <= 80; b += 10) { g.beginPath(); g.moveTo(x(b), y(0)); g.lineTo(x(b), y(6)); g.stroke(); }
  const nl = lim(cat).np, na = nMax(Vk, m);
  g.fillStyle = 'rgba(224,54,75,.10)'; g.fillRect(x(0), y(6), x(85) - x(0), y(nl) - y(6));
  g.strokeStyle = '#e0364b'; g.setLineDash([6, 5]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x(0), y(nl)); g.lineTo(x(85), y(nl)); g.stroke();
  if (na < 6) { g.strokeStyle = '#7c3aed'; g.beginPath(); g.moveTo(x(0), y(na)); g.lineTo(x(85), y(na)); g.stroke(); }
  g.setLineDash([]);
  g.strokeStyle = '#1d6fe0'; g.lineWidth = 3; g.beginPath();
  for (let b = 0; b <= 84; b += 0.5) { const n = 1 / Math.cos(b * DEG); if (n > 6.2) break; b ? g.lineTo(x(b), y(n)) : g.moveTo(x(b), y(n)); }
  g.stroke();
  g.fillStyle = mut; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let n = 0; n <= 6; n++) g.fillText(n + ' g', x(0) - 6, y(n));
  g.textAlign = 'left';
  for (const n of [1, 2, 3, 4]) g.fillText('×' + Math.sqrt(n).toFixed(2), x(85) + 6, y(n));
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let b = 0; b <= 80; b += 20) g.fillText(b + '°', x(b), y(0) + 6);
  g.fillStyle = ink; g.font = '700 12px Inter, system-ui, sans-serif'; g.fillText('Bank angle', x(42), y(0) + 24);
  g.save(); g.translate(W - 10, y(3)); g.rotate(Math.PI / 2); g.fillStyle = mut; g.font = '600 11px Inter, system-ui, sans-serif'; g.fillText('Stall speed ×', 0, 0); g.restore();
  g.textBaseline = 'bottom'; g.textAlign = 'left'; g.font = '700 11.5px Inter, system-ui, sans-serif';
  g.fillStyle = '#e0364b'; g.fillText('Limit ' + nl.toFixed(1) + ' g', x(2), y(nl) - 3);
  if (na < 6) { g.fillStyle = '#7c3aed'; g.fillText('Most the wing gives at ' + Math.round(Vk) + ' kt', x(2), y(na) - 3); }
  const n = 1 / Math.cos(bank * DEG), c = n > na ? '#7c3aed' : n > nl ? '#e0364b' : '#16a34a';
  g.fillStyle = c; g.beginPath(); g.arc(x(bank), y(Math.min(6, n)), 7, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
}

/* ---------- g-Messer ---------- */
function drawGmeter(g, W, H, n, nHi, nLo, L, dark) {
  const cx = W / 2, cy = H * 0.56, r = Math.min(W, H * 1.6) * 0.42, a0 = Math.PI * 0.85, a1 = Math.PI * 2.15, A = v => a0 + (v + 3) / 10 * (a1 - a0);
  g.clearRect(0, 0, W, H);
  g.lineWidth = 9; g.lineCap = 'butt';
  const band = (a, b, c) => { g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, r, A(a), A(b)); g.stroke(); };
  band(-3, 7, dark ? '#2a3a57' : '#dfe6ef'); band(L.n, L.p, '#22a35a'); band(L.p, Math.min(7, L.p * ULT), '#f2a516'); band(Math.min(7, L.p * ULT), 7, '#e0364b');
  if (L.n < 0) { band(Math.max(-3, L.n * ULT), L.n, '#f2a516'); band(-3, Math.max(-3, L.n * ULT), '#e0364b'); }
  g.fillStyle = dark ? '#a8b6ca' : '#5a6b80'; g.font = '600 10px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let v = -2; v <= 6; v += 2) { const a = A(v); g.fillText(v, cx + Math.cos(a) * (r - 17), cy + Math.sin(a) * (r - 17)); }
  const nd = (v, c, w, l) => { const a = A(clamp(v, -3, 7)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l); g.stroke(); };
  nd(nHi, '#d6246e', 2, 0.86); nd(nLo, '#d6246e', 2, 0.86); nd(n, dark ? '#eaf1fb' : '#0e1b2c', 3.5, 0.9);
  g.fillStyle = dark ? '#eaf1fb' : '#0e1b2c'; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
  g.font = '800 17px Inter, system-ui, sans-serif'; g.fillText(n2(n) + ' g', cx, cy + r * 0.52);
}
