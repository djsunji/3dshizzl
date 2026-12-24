// Fenster «Side view» im Bild: der Anflug von der Seite. Gelände (höchster Punkt im Schutzraum), Mindesthöhen der Karte (blau), der Flug nach
// Höhenmesser (blau gestrichelt) und in Wahrheit (grün, gelb, rot). Antippen springt an die Stelle. Höhen stark überhöht. Die Piste liegt links wie im Bild (Blick von Süden).
const KARTE = (() => {
  const el = $('#karte'), c = $('#kcv'), g = c.getContext('2d'); let W = 0, H = 0, key = '';
  const isPhone = () => matchMedia('(max-width:820px)').matches;
  function size() { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return false; if (Math.abs(w - W) > 0.5 || Math.abs(h - H) > 0.5) { W = w; H = h; c.width = Math.round(w * r); c.height = Math.round(h * r); key = ''; } return true; }
  const dom = () => S.zoom ? [9.6, 3.6, 900, 2500] : S.end === 'ga' ? [14, -5, 0, 4900] : [14, -1, 0, 4900];
  let D = null; const px = s => 34 + (s - D[1]) / (D[0] - D[1]) * (W - 42), py = ft => H - 20 - (ft - D[2]) / (D[3] - D[2]) * (H - 30), sx = x => D[1] + (x - 34) / (W - 42) * (D[0] - D[1]);
  function draw() {
    if (S.chart === 'off' || !size()) return; const a = S.ac, k = [FL_KEY, a.s.toFixed(2), S.zoom, W, H, document.documentElement.dataset.theme, S.show.includes('gp')].join(); if (k === key) return; key = k; D = dom();
    const cs = getComputedStyle(document.body), ink = cs.getPropertyValue('--ar-text') || '#0e1b2c', mut = cs.getPropertyValue('--ar-muted') || '#5a6b80', r = c.width / W; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(34, 0, W - 34, H - 18); g.clip();
    const step = S.zoom ? 500 : 1000; g.lineWidth = 1; g.strokeStyle = 'rgba(128,145,170,.28)'; for (let f = 0; f <= 5000; f += step) { g.beginPath(); g.moveTo(34, py(f)); g.lineTo(W, py(f)); g.stroke(); }
    const area = (A, col) => { g.beginPath(); g.moveTo(px(D[0]), H); for (let s = D[0]; s >= D[1]; s -= 0.05) g.lineTo(px(s), py(A(s))); g.lineTo(px(D[1]), H); g.closePath(); g.fillStyle = col; g.fill(); };
    area(topAt, '#b9c4d3'); area(midAt, '#8d9bb0');
    if (!S.zoom) { g.fillStyle = '#22324a'; g.fillRect(px(-1.54), py(PR.el) - 2, px(0) - px(-1.54), 4); }
    g.lineWidth = 2.6; g.strokeStyle = BLU; for (const f of FX.slice(0, 4)) { g.beginPath(); g.moveTo(px(Math.min(f.a, 14)), py(f.ft)); g.lineTo(px(f.b), py(f.ft)); g.stroke(); }
    if (S.app !== 'lnav') { g.lineWidth = 1.6; g.strokeStyle = GRN; g.beginPath(); g.moveTo(px(6.9), py(gpAlt(6.9))); g.lineTo(px(0), py(gpAlt(0))); g.stroke(); }
    const line = (Q, col, w, dash) => { g.lineWidth = w; g.setLineDash(dash || []); let last = null; g.beginPath(); for (let i = 0; i < FL.S.length; i += 3) { const s = FL.S[i], x = px(s), y = py(Q[i]), cc = col || (s < -0.2 ? GRN : clrCol(Q[i], s)); if (last && cc !== last) { g.lineTo(x, y); g.strokeStyle = last; g.stroke(); g.beginPath(); g.moveTo(x, y); } else if (!last) g.moveTo(x, y); else g.lineTo(x, y); last = cc; } g.strokeStyle = last; g.stroke(); g.setLineDash([]); };
    line(FL.IND, BLU, 1.6, [5, 4]); line(FL.FT, null, 3);
    if (Math.abs(a.ind - a.ft) > 20) { g.strokeStyle = 'rgba(47,141,255,.8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px(a.s), py(a.ind)); g.lineTo(px(a.s), py(a.ft)); g.stroke(); g.beginPath(); g.arc(px(a.s), py(a.ind), 4, 0, TAU); g.fillStyle = BLU; g.fill(); }
    g.beginPath(); g.arc(px(a.s), py(a.ft), 6, 0, TAU); g.fillStyle = a.s < 0 ? GRN : clrCol(a.ft, a.s); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    g.fillStyle = mut; g.font = '500 10px Inter, system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; for (let f = Math.ceil(D[2] / step) * step; f <= D[3]; f += step) if (py(f) > 6 && py(f) < H - 22) g.fillText(fmt(f), 31, py(f)); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (const [s, n] of [[PR.ifx, 'D12'], [PR.faf, 'D9'], [PR.sdf, 'D4.5'], [0, 'RWY']]) if (s < D[0] && s > D[1]) { g.fillStyle = mut; g.fillText(n, px(s), H - 6); g.strokeStyle = 'rgba(128,145,170,.35)'; g.lineWidth = 1; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(px(s), 4); g.lineTo(px(s), H - 18); g.stroke(); g.setLineDash([]); }
    g.font = '700 10.5px Inter, system-ui, sans-serif'; g.fillStyle = cs.getPropertyValue('--ar-primary').trim() || '#1767c9'; for (const f of FX.slice(0, 4)) { const m = clamp((Math.min(f.a, D[0]) + Math.max(f.b, D[1])) / 2, D[1], D[0]); if (f.a > D[1] && f.b < D[0] && f.ft < D[3] && px(Math.min(f.a, D[0])) - px(Math.max(f.b, D[1])) > 34) g.fillText(fmt(f.ft), f.k === 'sdf' ? px(S.zoom ? 5.2 : 5.4) : px(m), py(f.ft) + 12); }
  }
  let down = false; const jump = e => { if (!D) return; const r = c.getBoundingClientRect(), s = clamp(sx(e.clientX - r.left), D[1], D[0]); S.t = tOfS(s); S.said = {}; acUpdate(); if (follows(S.view)) go(S.view, true); changed(); };
  c.addEventListener('pointerdown', e => { down = true; try { c.setPointerCapture(e.pointerId); } catch (x) {} jump(e); }); c.addEventListener('pointermove', e => { if (down) jump(e); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { down = false; });
  function mode(m) { S.chart = m; stage.dataset.chart = m; $('#kopen').hidden = m !== 'off'; key = ''; W = 0; dirty = true; }
  $('#kbar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z !== undefined) { S.zoom = !S.zoom; syncUi(); } else { S.wantOff = true; mode('off'); refit(); } });
  $('#kopen').addEventListener('click', () => { S.wantOff = false; mode('card'); refit(); });
  function inset() { if (S.chart === 'off' || !isPhone()) return [0, 0]; const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [0, r.bottom - s.top]; }   // am Computer liegt das Fenster unten links über dem Vordergrund
  return { draw, mode, inset, get rect() { return el.getBoundingClientRect(); } };
})();
