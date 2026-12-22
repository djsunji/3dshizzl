// Höhenprofil unten im Bild: Gelände unter der Strecke und höchster Punkt im 5-NM-Korridor, MOCA, MEA, MORA als Stufen, Flugweg.
const PROF = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let bg = null, key = '', W = 0, H = 0; const memo = {};
  function size() { const ph = phone(), w = ph ? 190 : 330, h = ph ? 84 : 132; if (w === W) return; W = w; H = h; const r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; stage.style.setProperty('--iw', ph ? '0px' : w + 'px'); }
  function cols(id) {   // je halbe NM: Gelände in der Mitte, höchster Punkt im Korridor
    if (memo[id]) return memo[id]; const a = id === 'direct' ? P[DIRECT.a] : null, L = id === 'direct' ? nm(P[DIRECT.a], P[DIRECT.b]) : RT[id].L, n = Math.round(L), out = [];
    for (let i = 0; i <= n; i++) { const d = L * i / n, q = a ? { ...lin(P[DIRECT.a], P[DIRECT.b], i / n), s: null } : RT[id].at(d), s = a ? { a: P[DIRECT.a], b: P[DIRECT.b] } : RT[id].seg[q.i], h = Math.atan2(s.b.z - s.a.z, s.b.x - s.a.x) + Math.PI / 2; let m = 0; for (let w = -5; w <= 5; w += 0.25) for (const e of [-0.33, 0, 0.33]) m = Math.max(m, gFt(q.x + Math.cos(h) * w * NMK + Math.sin(h) * e * NMK, q.z + Math.sin(h) * w * NMK - Math.cos(h) * e * NMK)); out.push([d, gFt(q.x, q.z), m]); }
    return memo[id] = { L, out };
  }
  let X = null, Yp = null;
  function base() {
    const id = FL.r || 'direct', K = cols(id), r = c.width / W, b = bg = document.createElement('canvas'); b.width = c.width; b.height = c.height; const q = b.getContext('2d'); q.scale(r, r); q.fillStyle = 'rgba(8,14,26,.88)'; q.fillRect(0, 0, W, H);
    const top = Math.max(S.mode === 'dep' ? 24000 : 18500, Math.min(24000, S.alt + 1500)); X = d => 5 + d / K.L * (W - 10); Yp = f => H - 13 - f / top * (H - 20);
    const area = (k, col) => { q.beginPath(); q.moveTo(X(0), H); for (const o of K.out) q.lineTo(X(o[0]), Yp(o[k])); q.lineTo(X(K.L), H); q.closePath(); q.fillStyle = col; q.fill(); }; area(2, '#4a5768'); area(1, '#7f8f6d');
    const step = (vals, col, w, ds) => { q.strokeStyle = col; q.lineWidth = w; q.setLineDash(ds || []); q.beginPath(); vals.forEach(([d0, d1, f], i) => { q[i ? 'lineTo' : 'moveTo'](X(d0), Yp(f)); q.lineTo(X(d1), Yp(f)); }); q.stroke(); q.setLineDash([]); };
    if (id !== 'direct') { const R = RT[id], S0 = k => R.seg.map((s, i) => [R.d[i], R.d[i + 1], s[k]]); if (has('mora')) step(S0('mora'), COL.mora, 1.8); if (has('moca') || (!has('mea') && !has('mora') && !has('grid'))) step(S0('moca'), COL.moca, 1.8); if (has('mea')) step(S0('mea'), COL.mea, 1.8, has('moca') ? [5, 3] : 0); }
    if (has('grid')) { const v = []; for (const o of K.out) { const p = id === 'direct' ? lin(P[DIRECT.a], P[DIRECT.b], o[0] / K.L) : RT[id].at(o[0]), a = (cellAt(p.x, p.z) || { alt: 0 }).alt, l = v[v.length - 1]; if (l && l[2] === a) l[1] = o[0]; else v.push([l ? l[1] : 0, o[0], a]); } step(v, COL.grid, 1.8); }
    q.fillStyle = '#c3cede'; q.font = '600 9px Inter, system-ui, sans-serif'; q.textAlign = 'center'; const names = id === 'direct' ? [[0, DIRECT.a], [K.L, DIRECT.b]] : RT[id].fx.map((f, i) => [RT[id].d[i], f]); let lx = -99; for (const [d, n] of names) { const x = clamp(X(d), 14, W - 14); if (x - lx < (n.length > 3 ? 33 : 26) && d < K.L) continue; if (d < K.L && X(K.L) - x < 32) continue; lx = x; q.fillText(n, x, H - 3); q.fillRect(X(d) - 0.5, H - 13, 1, 3); }
    q.strokeStyle = COL.own; q.lineWidth = 2; q.beginPath(); for (let i = 0; i < FL.n; i++) q[i ? 'lineTo' : 'moveTo'](X(FL.D[i]), Math.max(2, Yp(FL.TRUE[i]))); if (S.fly) q.stroke();
  }
  return { draw() {
    size(); const k = FL_KEY + S.L + S.fly; if (k !== key) { key = k; base(); } const r = c.width / W, a = S.ac; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.scale(r, r); if (!S.fly) return; const x = X(a.d), y = Math.max(4, Yp(a.ft));
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, Yp(a.g)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill();
  } };
})();
