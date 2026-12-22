// Karten auf Leinwand: das Kniebrett unten links (Karte in Flugrichtung, gekoppelter Ort) und die Karte im Menü zum Schieben, Zoomen und
// Antippen (selber navigieren, «Where are you?»). Bild: Luftfahrtkarte ICAO 1:500 000 © swisstopo, 40 Punkte je km.
const CK = 40, CX = -50, CZ = -46;
const plane = (g, x, y, a, c, k) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k || 1, k || 1); g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -9); g.lineTo(1.8, -4); g.lineTo(10, -3); g.lineTo(10, 0); g.lineTo(1.8, 0.5); g.lineTo(1.2, 6); g.lineTo(4, 7.5); g.lineTo(4, 9); g.lineTo(-4, 9); g.lineTo(-4, 7.5); g.lineTo(-1.2, 6); g.lineTo(-1.8, 0.5); g.lineTo(-10, 0); g.lineTo(-10, -3); g.lineTo(-1.8, -4); g.closePath(); g.stroke(); g.fill(); g.restore(); };
// Karte um (cx, cz), k Punkte je km, rot = Drehung; f zeichnet darüber in Kartenlage (X, Z in Punkten)
function paintChart(g, W, H, ox, oy, cx, cz, k, rot, f) {
  g.save(); g.translate(ox, oy); g.rotate(rot); g.fillStyle = '#f3ecd2'; g.fillRect(-2000, -2000, 4000, 4000); const im = IMG.tC, X = x => (x - cx) * k, Z = z => (z - cz) * k;
  if (im) { const r = Math.hypot(W, H) / k * 1.02, a = clamp((cx - r - CX) * CK, 0, im.width - 1), b = clamp((cz - r - CZ) * CK, 0, im.height - 1), c = clamp((cx + r - CX) * CK, a + 1, im.width), d = clamp((cz + r - CZ) * CK, b + 1, im.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, a, b, c - a, d - b, X(a / CK + CX), Z(b / CK + CZ), (c - a) / CK * k, (d - b) / CK * k); }
  const L = (p, q, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X(p.x), Z(p.z)); g.lineTo(X(q.x), Z(q.z)); g.stroke(); };
  if (S.line) { for (const [w, c] of [[5, 'rgba(255,255,255,.75)'], [2.4, '#0a1020']]) { L(DEP, DST, w, c); for (let s = 10; s < LEG; s += 10) L(pt(s, -0.7), pt(s, 0.7), w, c); } }
  if (S.fan) { g.setLineDash([7, 4]); for (const [o, d, c] of [[0, 1, '#e8590c'], [LEG, -1, '#1d6fe0']]) for (const a of [-10, -5, 5, 10]) L(pt(o, 0), pt(o + d * LEG / 2, LEG / 2 * Math.tan(a * DEG)), 1.6, c); g.setLineDash([]); }
  f(X, Z, L); g.restore();
}
const KNEE = (() => {
  const c = $('#knee'), g = c.getContext('2d'); let W = 0, H = 0, last = 0, key = '';
  return { draw(now) {
    const ph = phone(), on = S.knee && S.view !== 'over' && S.view !== 'top' && S.view !== 'spot' && !(S.mode === 'man' && MAN.where); $('#inst').hidden = !on; if (!on) { stage.style.setProperty('--iw', '0px'); return; } const w = ph ? 112 : 206, h = ph ? 138 : 262, r = Math.min(2, devicePixelRatio || 1);
    if (w !== W) { W = w; H = h; c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; } stage.style.setProperty('--iw', ph ? '0px' : w + 'px');
    const k = [S.t.toFixed(0), S.mode, S.pos, S.fan, !!IMG.tC].join(); if (k === key || now - last < 160) return; key = k; last = now; const s = drS(S.t), p = pt(s, 0), z = ph ? 11 : 13; g.setTransform(r, 0, 0, r, 0, 0);
    paintChart(g, W, H, W / 2, H * 0.7, p.x, p.z, z, -(TT - CONV) * DEG, (X, Z) => {
      g.textAlign = 'center'; g.textBaseline = 'middle'; for (let m = 5; m < 45; m += 5) { const q = PLAN.gs * m / 60; if (q > LEG) break; const a = pt(q, -1.15); g.save(); g.translate(X(a.x), Z(a.z)); g.rotate((TT - CONV) * DEG); g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(-11, -8, 22, 16); g.fillStyle = '#0a1020'; g.font = '800 12px Inter,sans-serif'; g.fillText(m, 0, 1); g.restore(); const u = pt(q, 0); g.fillStyle = '#0a1020'; g.beginPath(); g.arc(X(u.x), Z(u.z), 3.4, 0, TAU); g.fill(); }
      g.strokeStyle = '#fff'; g.lineWidth = 5; const q = [0, 120, 240].map(a => [Math.sin(a * DEG + (TT - CONV) * DEG) * 8, -Math.cos(a * DEG + (TT - CONV) * DEG) * 8]); for (const [w, col] of [[5, '#fff'], [2.6, '#1d6fe0']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); g.closePath(); g.stroke(); }
      if (S.pos) plane(g, X(S.ac.x), Z(S.ac.z), (S.ac.hdg - CONV) * DEG, '#e0257a', 0.95);
    });
  } };
})();
/* ---------- Karte im Menü ---------- */
const KARTE = (() => {
  const c = $('#chart'), g = c.getContext('2d'), v = { x: 0, z: 0, k: 6 }; let W = 0, H = 0, need = true, tap = null, marks = () => {};
  texOK.push(k => { if (k === 'tC') need = true; });
  const lim = () => { v.k = clamp(v.k, Math.max(2.4, W / 102), 46); v.x = clamp(v.x, -48, 50); v.z = clamp(v.z, -44, 40); need = true; };
  function draw() {
    W = c.clientWidth; H = c.clientHeight; if (!W) return; const r = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(W * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } g.setTransform(r, 0, 0, r, 0, 0);
    paintChart(g, W, H, W / 2, H / 2, v.x, v.z, v.k, 0, (X, Z, L) => marks(g, X, Z, L));
  }
  const pt2 = new Map(); let mv = 0, d0 = 0; const pos = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }, at = p => ({ x: v.x + (p.x - W / 2) / v.k, z: v.z + (p.y - H / 2) / v.k });
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (x) {} pt2.set(e.pointerId, pos(e)); mv = pt2.size > 1 ? 99 : 0; d0 = 0; });
  c.addEventListener('pointermove', e => { const q = pt2.get(e.pointerId); if (!q) return; const p = pos(e); if (pt2.size === 1) { mv += Math.hypot(p.x - q.x, p.y - q.y); if (mv > 5) { v.x -= (p.x - q.x) / v.k; v.z -= (p.y - q.y) / v.k; } } pt2.set(e.pointerId, p); if (pt2.size === 2) { const [a, b] = [...pt2.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d0) v.k *= d / d0; d0 = d; } lim(); });
  const up = e => { if (!pt2.has(e.pointerId)) return; const p = pos(e); pt2.delete(e.pointerId); if (mv <= 5 && e.type === 'pointerup' && tap) { tap(at(p)); need = true; } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e), a = at(p); v.k *= Math.exp(-e.deltaY * 0.0014); lim(); const b = at(p); v.x += a.x - b.x; v.z += a.z - b.z; lim(); }, { passive: false });
  $$('#chartBox [data-z]').forEach(b => b.addEventListener('click', () => { v.k *= +b.dataset.z; lim(); }));
  return { v, use(host, onTap, m) { $(host).appendChild($('#chartBox')); $('#chartBox').hidden = false; tap = onTap; marks = m; need = true; }, show(x, z, k) { v.x = x; v.z = z; if (k) v.k = k; W = c.clientWidth || W; lim(); }, step() { if (need && c.offsetParent) { need = false; draw(); } }, redraw() { need = true; }, tapAt(x, z) { if (tap) tap({ x, z }); need = true; } };
})();
const cross = (g, x, y, c) => { for (const [w, k] of [[6, '#fff'], [3, c]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y + 8); g.moveTo(x + 8, y - 8); g.lineTo(x - 8, y + 8); g.stroke(); } };
