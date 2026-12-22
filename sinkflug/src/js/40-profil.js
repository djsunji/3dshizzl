// Höhenprofil unten im Bild: Gelände unter der Strecke, Sollprofil (grün), geflogener Weg, Höhenfenster und Mindesthöhen. Rechts die Piste.
const PROF = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let bg = null, key = '', W = 0, H = 0; const memo = {};
  function size() { const ph = phone(), w = ph ? 196 : 372, h = ph ? 88 : 142; if (w === W) return; W = w; H = h; const r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; key = ''; stage.style.setProperty('--iw', ph ? '0px' : w + 'px'); }
  const ter = id => memo[id] || (memo[id] = [...Array(Math.floor(RT[id].L) + 1)].map((_, d) => { const p = RT[id].at(RT[id].L - d); return gFt(p.x, p.z); }));
  let X = null, Yp = null, dm = 130;
  function base() {
    const id = FL.o.rt, K = ter(id), r = c.width / W, b = bg = document.createElement('canvas'), geo = S.mode === 'geo' || S.mode === 'vs'; b.width = c.width; b.height = c.height; const q = b.getContext('2d'); q.scale(r, r); q.fillStyle = 'rgba(8,14,26,.88)'; q.fillRect(0, 0, W, H);
    dm = Math.min(RT[id].L - 1, S.view === 'final' ? 20 : S.view === 'mid' ? 72 : FL.d0); const top = (S.view === 'final' ? 7000 : S.view === 'mid' ? 23000 : FL.pr.top + 3500), L0 = 24; X = d => L0 + (dm - d) / dm * (W - L0 - 8); Yp = f => H - 14 - f / top * (H - 20);
    q.save(); q.beginPath(); q.rect(L0, 0, W - L0, H); q.clip();
    const st = top > 24000 ? 10000 : top > 9000 ? 5000 : 2000; q.strokeStyle = 'rgba(255,255,255,.12)'; q.lineWidth = 1; for (let f = st; f < top; f += st) { q.beginPath(); q.moveTo(L0, Yp(f)); q.lineTo(W, Yp(f)); q.stroke(); }
    q.beginPath(); q.moveTo(X(dm), H); for (let d = Math.floor(dm); d >= 0; d--) q.lineTo(X(d), Yp(K[Math.min(K.length - 1, d)])); q.lineTo(W, Yp(K[0])); q.lineTo(W, H); q.closePath(); q.fillStyle = '#6d7c64'; q.fill();
    if (S.min) { q.strokeStyle = COL.min; q.lineWidth = 1.8; q.beginPath(); const R = RT[id]; R.min.forEach(m => { if (m.a > R.L - 17) return; q.lineTo(X(R.L - m.a), Yp(m.alt)); q.lineTo(X(Math.max(16, R.L - m.b)), Yp(m.alt)); }); q.stroke(); }
    if (S.gpv) { q.fillStyle = 'rgba(154,208,255,.3)'; q.beginPath(); q.moveTo(X(0), Yp(ELEV)); q.lineTo(X(14), Yp(ELEV + 14 * ftNm(2.3))); q.lineTo(X(14), Yp(ELEV + 14 * ftNm(3.7))); q.closePath(); q.fill(); }
    const line = (pts, col, w, ds) => { q.strokeStyle = col; q.lineWidth = w; q.setLineDash(ds || []); q.beginPath(); pts.forEach(([d, f], i) => q[i ? 'lineTo' : 'moveTo'](X(d), Yp(f))); q.stroke(); q.setLineDash([]); };
    if (showPlan()) { const p = []; for (let d = dm; d >= (geo ? FL.o.at : 0); d -= 0.5) p.push([d, FL.pr.h(d)]); line(p, COL.plan, 2); }
    const Lr = RT[id].L; if (S.mode !== 'game') { const p = []; for (let i = 0; i < FL.n; i += 5) p.push([Lr - FL.A.s[i], FL.A.h[i]]); line(p, 'rgba(255,79,160,.55)', 1.4, [4, 3]); }
    for (const w of WINS) if (S.wins) { q.fillStyle = 'rgba(255,59,74,.55)'; const y = Yp(w.h), h = 18; q.fillRect(X(w.d) - 2.5, w.op === '<' ? y - h : y, 5, h); q.fillStyle = '#fff'; q.fillRect(X(w.d) - 6, y - 1, 12, 2); } q.restore();
    q.fillStyle = '#c3cede'; q.font = '600 9px Inter, system-ui, sans-serif'; q.textAlign = 'right'; q.textBaseline = 'middle'; for (let f = st; f < top - 800; f += st) q.fillText(f / 1000 + 'k', L0 - 4, Yp(f)); q.textAlign = 'center'; q.textBaseline = 'alphabetic'; const s2 = dm > 90 ? (W < 250 ? 40 : 20) : dm > 40 ? 20 : 5; for (let d = 0; d < dm - s2 * 0.3; d += s2) q.fillText(d ? d : 'RWY', d ? X(d) : W - 13, H - 3); q.fillStyle = 'rgba(8,14,26,.0)';
  }
  return { draw() {
    size(); const k = [FL_KEY, S.mode, S.wins, S.min, S.gpv, S.view === 'final' ? 'f' : S.view === 'mid' ? 'm' : '', showPlan(), GAME.n].join('|'); if (k !== key) { key = k; base(); } const r = c.width / W, a = S.ac; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.scale(r, r);
    const Lr = rtNow().L, i1 = Math.floor(S.t); g.save(); g.beginPath(); g.rect(24, 0, W, H); g.clip(); g.strokeStyle = COL.own; g.lineWidth = 2.2; g.beginPath(); let go = 0; for (let i = 0; i <= i1; i += 6) { const d = Lr - FL.A.s[i]; if (d > dm + 1) continue; g[go++ ? 'lineTo' : 'moveTo'](X(d), Yp(FL.A.h[i])); } g.lineTo(X(Lr - a.s), Yp(a.h)); g.stroke();
    const x = X(Lr - a.s), y = Math.max(4, Yp(a.h)); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, Yp(a.g)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill(); g.restore();
  } };
})();
