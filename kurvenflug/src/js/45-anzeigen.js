// Anzeigen im Bild (Wendezeiger mit Kugel, Fahrt mit Überziehgeschwindigkeit, Lastvielfaches) und das Diagramm «Drehrate über Fahrt».
const GAUGE = (() => {
  const c = $('#dials'), g = c.getContext('2d'); let Z = 0, W = 0, H = 0; const r = Math.min(2, devicePixelRatio || 1);
  function size() { const z = phone() ? 78 : 116; if (z === Z) return; Z = z; W = z * 3 + 12; H = z; c.width = W * r; c.height = H * r; c.style.width = W + 'px'; c.style.height = H + 'px'; }
  const dial = (cx, title, lo, hi, v, txt, f, red) => { const R = Z / 2; g.save(); g.translate(cx, R); g.scale(R / 122, R / 122); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.fill(); const A = q => (135 + clamp((q - lo) / (hi - lo), 0, 1) * 270) * DEG; f((a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w || 14; g.beginPath(); g.arc(0, 0, 104, A(a), A(b)); g.stroke(); }, A);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b9c6d6'; g.font = '700 21px Inter,sans-serif'; g.fillText(title, 0, 88); g.save(); g.rotate(A(v)); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(90, 0); g.lineTo(-14, 6); g.fill(); g.restore(); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.fill(); g.fillStyle = red ? '#ff7a85' : '#fff'; g.font = '800 40px Inter,sans-serif'; g.fillText(txt, 0, 2); g.restore(); };
  return { draw() {
    if (!c.offsetParent) return; size(); const s = F[0], T0 = s.T, ias = iasKt(s), vs = vStall(T0, s.n, s.ft), lo = T0.vmin - (s.type === 'c172' ? 10 : 30), hi = T0.vmax; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    g.save(); g.translate(Z / 2, Z / 2); TCI(g, s, Z / 2); g.restore();
    dial(Z * 1.5 + 6, 'KIAS', lo, hi, ias, Math.round(ias), arc => { arc(lo, hi, '#2b3442'); arc(vs, hi, '#2fbf5b'); arc(lo, vs, '#ff3b4a'); }, ias < vs * 1.05);
    dial(Z * 2.5 + 12, 'LOAD g', 0, Math.max(4, T0.nmax * 1.15), s.n, s.n.toFixed(1), arc => { const m = Math.max(4, T0.nmax * 1.15); arc(0, m, '#2b3442'); arc(1, T0.nmax, '#2fbf5b'); arc(T0.nmax, m, '#ff3b4a'); }, s.n > T0.nmax * 0.98);
  } };
})();
/* ---------- Diagramm ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartGeo(c) { const T0 = TYPES[S.cmp ? 'c172' : S.type], w = c.clientWidth || 320, h = w / 1.45, M = { l: 34, r: 10, t: 12, b: 30 }, v0 = T0.vmin - 10, v1 = T0.vmax, ft = S.ft; let top = 0; for (let v = v0; v <= v1; v += 2) { const t = tasOf(v, ft); top = Math.max(top, rateOf(t, bankOf(Math.max(1, nTop(T0, t * KTM, ft))))); } top *= 1.1; return { T0, w, h, M, v0, v1, ft, top, X: v => M.l + (v - v0) / (v1 - v0) * (w - M.l - M.r), Yc: q => h - M.b - q / top * (h - M.t - M.b) }; }
function drawChart(c) {
  if (!c.clientWidth) return; const G = chartGeo(c), { T0, w, h, M, v0, v1, ft, top, X, Yc } = G, s = F[0], r = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
  const ink = css('--ar-text'), mu = css('--ar-muted'), bo = css('--ar-border'), rt = (v, n) => rateOf(tasOf(v, ft), bankOf(Math.max(1, n))), nT = v => nTop(T0, tasOf(v, ft) * KTM, ft), V0 = vStall(T0, 1, ft), VC = vCorner(T0, ft);
  g.font = '600 10.5px Inter,sans-serif'; g.strokeStyle = bo; g.fillStyle = mu; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; const st = top > 40 ? 10 : top > 20 ? 5 : 2; for (let q = 0; q <= top; q += st) { g.beginPath(); g.moveTo(M.l, Yc(q)); g.lineTo(w - M.r, Yc(q)); g.stroke(); g.fillText(q, M.l - 5, Yc(q)); } g.textAlign = 'center'; g.textBaseline = 'top'; const sv = v1 - v0 > 250 ? 100 : v1 - v0 > 150 ? 50 : 20; for (let v = Math.ceil(v0 / sv) * sv; v <= v1; v += sv) g.fillText(v, X(v), h - M.b + 5); g.fillText('KIAS', w - 24, h - 13); g.textAlign = 'left'; g.fillText('°/s', 4, 1);
  g.save(); g.beginPath(); g.moveTo(X(V0), Yc(0)); for (let v = V0; v <= v1; v += 1) g.lineTo(X(v), Yc(rt(v, nT(v)))); g.lineTo(X(v1), Yc(0)); g.closePath(); g.fillStyle = 'rgba(47,191,91,.13)'; g.fill(); g.clip(); g.strokeStyle = mu; g.globalAlpha = 0.55; g.setLineDash([2, 3]);
  for (const b of [30, 45, 60]) { g.beginPath(); for (let v = v0; v <= v1; v += 4) g.lineTo(X(v), Yc(rateOf(tasOf(v, ft), b))); g.stroke(); } g.restore(); g.fillStyle = mu; g.textAlign = 'right'; g.textBaseline = 'bottom'; for (const b of [30, 45, 60]) if (nOf(b) < nT(v1 - 4)) g.fillText(b + '°', w - M.r - 2, Yc(rateOf(tasOf(v1 - 2, ft), b)) - 1);
  const line = (a, b, f, col, d) => { g.strokeStyle = col; g.lineWidth = 2.6; g.setLineDash(d || []); g.beginPath(); for (let v = a; v <= b; v += 1) g.lineTo(X(v), Yc(f(v))); g.stroke(); g.setLineDash([]); };
  line(V0, VC, v => rt(v, nT(v)), '#e0364b'); line(VC, v1, v => rt(v, nT(v)), '#8b5cf6'); line(V0 + 1, v1, v => rt(v, nSust(T0, tasOf(v, ft) * KTM, ft)), '#16a34a', [6, 4]);
  g.fillStyle = ink; g.font = '700 11px Inter,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('smallest, fastest turn', Math.min(X(VC) + 6, w - 128), Yc(rt(VC, nT(VC))) + 1);
  if (!S.cmp && !S.man) { const x = X(clamp(iasKt(s), v0, v1)), y = Yc(clamp(Math.abs(s.rate), 0, top)); g.fillStyle = '#e0257a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.stroke(); }
}
function chartTap(e) {
  const c = e.currentTarget, q = c.getBoundingClientRect(), G = chartGeo(c), v = clamp(G.v0 + (e.clientX - q.left - G.M.l) / (G.w - G.M.l - G.M.r) * (G.v1 - G.v0), vStall(G.T0, 1.02, S.ft), G.v1), rt = clamp((G.h - G.M.b - (e.clientY - q.top)) / (G.h - G.M.t - G.M.b) * G.top, 0, G.top), t = tasOf(v, S.ft), n = Math.min(nOf(Math.min(84, bankFor(t, rt))), nTop(G.T0, t * KTM, S.ft) * 0.985);
  set({ cmp: '', ias: Math.round(v), bank: Math.max(0, Math.floor(bankOf(Math.max(1, n)))) }, true);
}
const charts = () => $$('[data-chart]').forEach(c => { if (!c._on) { c._on = 1; c.addEventListener('click', chartTap); } drawChart(c); });
