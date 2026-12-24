// Übernommen aus anflugkarte/src/js/44-fenster.js; neu: Zeilen und Spalten des Streckenteils, Flugzeug am Rand der Zeilen.
// Fenster mit dem Plan im Bild: «card» (links, am Handy oben), «half» (halbe Bühne), «big» (ganze Bühne), «off». Der Ausschnitt
// fährt weich zur gewählten Angabe. Ein Finger verschiebt, zwei Finger oder das Rad zoomen, Antippen wählt eine Angabe.
const KARTE = (() => {
  const el = $('#karte'), c = $('#kcv'), g = c.getContext('2d'), cap = $('#kcap'), v = { x: 0, y: 0, w: KW }, q = { x: 0, y: 0, w: KW }; let W = 0, H = 0, need = true, key = '', free = false, onPick = null, mark = null;
  const isPhone = () => matchMedia('(max-width:820px)').matches;
  function size() { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return false; if (Math.abs(w - W) > 0.5 || Math.abs(h - H) > 0.5) { W = w; H = h; c.width = Math.round(w * r); c.height = Math.round(h * r); need = true; aim(true); } return true; }
  const lim = o => { const a = H / W; o.w = clamp(o.w, 130, Math.max(KW, KH / a)); const h = o.w * a; o.x = o.w >= KW ? (KW - o.w) / 2 : clamp(o.x, 0, KW - o.w); o.y = h >= KH ? (KH - h) / 2 : clamp(o.y, 0, KH - h); };
  // Ausschnitt: das Zeichen mit Rand, aber nie so nah, dass der Zusammenhang fehlt
  function aim(now) { S.whole = false; if (!W) return; const it = ITEM[S.item], a = H / W; if (!it || S.quiz && S.quiz.find) { q.w = Math.max(KW, KH / a); q.x = (KW - q.w) / 2; q.y = (KH - q.w * a) / 2; if (isPhone() && S.chart === 'card') { q.w = KW; q.x = 0; q.y = 0; } } else { const r = rectOf(it), m = 46, w = Math.max(r[2] + m, it.col && S.row < 0 ? 0 : (r[3] + m) / a, isPhone() ? 400 : S.chart === 'card' ? 500 : 760); q.w = w; q.x = r[0] + r[2] / 2 - w / 2; q.y = r[1] + r[3] / 2 - w * a / 2; } lim(q); free = false; if (now) Object.assign(v, q); need = true; }
  // Flugzeug neben der Zeile, in der wir gerade fliegen
  function plane(y) { g.save(); g.translate(5, y); g.beginPath(); g.moveTo(0, -11); g.lineTo(15, 0); g.lineTo(0, 11); g.closePath(); g.fillStyle = '#e0257a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fill(); g.restore(); }
  const rowY = () => { const r = RUN(), i = nowRow(), n = Math.min(ROWS.length - 1, i + 1), u = n > i ? clamp((S.t - r.x[i].t) / Math.max(0.01, r.x[n].t - r.x[i].t), 0, 1) : 0; return NAV0 + (i + u) * ROWH + 20; };
  function draw(dt) {
    if (S.chart === 'off' || !size()) return; const u = 1 - Math.exp(-(dt || 0.016) * 6); let mv = 0; if (!free) for (const k of ['x', 'y', 'w']) { const d = q[k] - v[k]; mv = Math.max(mv, Math.abs(d)); v[k] += Math.abs(d) < 0.4 ? d : d * u; }
    if (PAPER.update()) need = true; const kk = [S.t.toFixed(1), S.day, S.item, S.row, S.chart, mark ? mark.k + mark.ok : ''].join(); if (kk !== key) { key = kk; need = true; } if (mv > 0.01) need = true; if (!need) return; need = false;
    const r = c.width / W, k = W / v.w; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8b95a3'; g.fillRect(0, 0, c.width, c.height); g.setTransform(r * k, 0, 0, r * k, -v.x * r * k, -v.y * r * k); g.imageSmoothingQuality = 'high'; g.drawImage(PAPER.c, 0, 0, KW, KH);
    const it = ITEM[S.item], hl = ([x, y, w, h], col, fill, lw) => { g.beginPath(); if (g.roundRect) g.roundRect(x + 1, y + 1, w - 2, h - 2, 6); else g.rect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw / k; g.strokeStyle = col; g.stroke(); } };
    if (it && !(S.quiz && !S.quiz.done)) { if (it.col && S.row >= 0) { (CELL[it.k] || []).forEach(q => hl(q, '', 'rgba(255,214,0,.12)')); hl([0, NAV0 + S.row * ROWH - 1, KW, ROWH], '', 'rgba(255,214,0,.13)'); hl(rectOf(it), '#e0257a', 'rgba(255,214,0,.28)', 3); } else if (it.col) (CELL[it.k] || []).forEach(q => hl(q, '', 'rgba(255,214,0,.28)')); else (CELL[it.k] || []).forEach(q => hl(q, '#e0257a', 'rgba(255,214,0,.2)', 3)); if (it.col && S.row < 0) hl(rectOf(it), '#e0257a', 'rgba(0,0,0,0)', 3); }
    if (mark) { if (!mark.ok) hl(mark.it, '#e0364b', 'rgba(224,54,75,.18)', 3); hl(mark.good, '#16a34a', 'rgba(22,163,74,.2)', 3); }
    if (!S.quiz) plane(rowY());
  }
  // Angabe unter dem Finger: { k, row }, row −1 ausserhalb des Streckenteils oder im Spaltenkopf
  function hit(x, y) {
    if (y > NAVY + 4 && y < NAV0 - 2) { for (const c in NX) if (x >= NX[c][0] && x < NX[c][1]) return { k: c === 'fl' && y > NAVY + 29 ? 'mora' : c === 'wind' && y > NAVY + 29 ? (x < 255 ? 'comp' : 'sr') : c, row: -1 }; }
    let b = null, m = 1e12; for (const k in CELL) for (const [a, d, w, h] of CELL[k]) { if (!ITEM[k] || x < a || x > a + w || y < d || y > d + h) continue; const A = w * h; if (A < m) { m = A; b = k; } } if (!b) return null; const i = Math.floor((y - NAV0 + 1) / ROWH); return { k: b, row: ITEM[b].col && i >= 0 && i < ROWS.length ? i : -1 };
  }
  const pt = new Map(); let mv = 0, d0 = 0; const pos = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const zoom = (f, x, y) => { const k = v.w / W, X = v.x + x * k, Y0 = v.y + y * k; v.w = clamp(v.w / f, 130, Math.max(KW, KH / (H / W))); const n = v.w / W; v.x = X - x * n; v.y = Y0 - y * n; lim(v); free = true; need = true; };
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (x) {} pt.set(e.pointerId, pos(e)); mv = pt.size > 1 ? 99 : 0; d0 = 0; });
  c.addEventListener('pointermove', e => { const o = pt.get(e.pointerId); if (!o) return; const p = pos(e); if (pt.size === 1) { mv += Math.hypot(p.x - o.x, p.y - o.y); if (mv > 5) { v.x -= (p.x - o.x) * v.w / W; v.y -= (p.y - o.y) * v.w / W; lim(v); free = true; need = true; } } pt.set(e.pointerId, p); if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d0) zoom(d / d0, (a.x + b.x) / 2, (a.y + b.y) / 2); d0 = d; } });
  const up = e => { if (!pt.has(e.pointerId)) return; const p = pos(e); pt.delete(e.pointerId); if (mv < 6 && e.type === 'pointerup') { const i = hit(v.x + p.x * v.w / W, v.y + p.y * v.w / W); if (S.quiz && S.quiz.find) { if (i && onPick) onPick(i); } else if (i && !S.quiz) { pickItem(i.k, i.row); const l = $(`#items [data-i=${i.k}]`); if (l && l.offsetParent) l.scrollIntoView({ block: 'nearest' }); } } };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e); zoom(Math.exp(-e.deltaY * 0.0014), p.x, p.y); }, { passive: false });
  function mode(m) { S.chart = m; stage.dataset.chart = m; $$('#kbar [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); $('#kopen').hidden = m !== 'off'; W = 0; size(); caption(); need = true; dirty = true; }
  function caption() { const it = ITEM[S.item], sh = it && !(S.quiz) && S.capOn; cap.hidden = !sh; if (sh) cap.innerHTML = `<b>${it.n}${it.col && S.row >= 0 ? ' · ' + ROWS[S.row].n : ''}</b><span>${txt(it)}</span>`; }
  $('#kbar').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { mode(b.dataset.m === S.chart ? 'card' : b.dataset.m); refit(); } const z = e.target.closest('[data-z]'); if (z) { if (z.dataset.z === '0') { S.whole = !S.whole; if (S.whole) { const a = H / W; q.w = Math.max(KW, KH / a); lim(q); free = false; need = true; } else aim(); } } });
  $('#kopen').addEventListener('click', () => { mode('card'); refit(); });
  // Rand, den das Fenster der Bühne wegnimmt (Pixel): links, oben
  function inset() { if (S.chart === 'off' || S.chart === 'big') return [0, 0]; const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return isPhone() ? [0, r.bottom - s.top] : [r.right - s.left, 0]; }
  return { draw, aim, mode, caption, inset, hit, set pick(f) { onPick = f; }, set mark(m) { mark = m; need = true; }, get v() { return v; }, touch() { need = true; }, px(k) { const r = rectOf(ITEM[k]), s = W / v.w; return { x: (r[0] + r[2] / 2 - v.x) * s, y: (r[1] + r[3] / 2 - v.y) * s }; } };
})();
