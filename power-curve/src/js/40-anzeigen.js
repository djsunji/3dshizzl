// Anzeigen: kleine Kurve oben rechts (nicht in der Ansicht «Valley», dort ist das Tal selbst die Kurve), darunter Fahrt, Höhe, Schub; Diagramme im Menü.
const crvCv = $('#crvCv');
const PC = { bg: '#0a0e14', grn: '#2fe36a', amb: '#ffb020', red: '#ff6b61', blu: '#7db4ff', txt: '#dfe8f5' };
// Kurve zeichnen: g, Fläche W × H, Umstände c, Hebel lv, Fahrt kt; col Farben
function paintCurve(g, W, H, k, c, lv, kt, mode, o) {
  const A = AC[k], G = GEO[k], L = o.L, R = o.R, Tp = o.T, B = o.B, top = mode === 'P' ? G.pmax : G.ymax / 1000, X = v => L + (v - A.vLo) / (A.vHi - A.vLo) * (W - L - R), f = v => mode === 'P' ? power(c, v) : need(c, v) / 1000, t = v => mode === 'P' ? thrust(c, lv, v) * tasOf(v, c.h) / 1e6 : thrust(c, lv, v) / 1000, Y = y => H - B - clamp(y / top, -0.02, 1.06) * (H - B - Tp), vs = Math.max(A.vLo, vStall(c)), vm = mode === 'P' ? vmp(c) : vmd(c);
  g.font = `500 ${o.fs}px ${FONT}`; g.textBaseline = 'middle'; g.lineWidth = 1; const st = k === 'a321' ? 50 : 20; for (let v = Math.ceil(A.vLo / st) * st; v <= A.vHi; v += st) { if (!o.ax && X(v) > W - 44) break; g.strokeStyle = o.gr; g.beginPath(); g.moveTo(X(v), Tp); g.lineTo(X(v), H - B); g.stroke(); g.fillStyle = o.mu; g.textAlign = 'center'; g.fillText(v, X(v), H - B * 0.45); }
  g.fillStyle = o.mu; g.textAlign = 'left'; g.fillText(o.title || (mode === 'P' ? 'Power (kW)' : 'Thrust (kN)'), L * 0.2 + 2, Tp * 0.45); g.textAlign = 'right'; g.fillText('kt', W - 3, H - B * 0.45);
  if (o.ax) { const n = mode === 'P' ? (k === 'a321' ? 3000 : 25) : k === 'a321' ? 25 : 0.5; for (let y = 0; y <= top; y += n) { g.strokeStyle = o.gr; g.beginPath(); g.moveTo(L, Y(y)); g.lineTo(W - R, Y(y)); g.stroke(); g.fillStyle = o.mu; g.textAlign = 'right'; g.fillText(mode === 'P' ? fmt(y) : +y.toFixed(1), L - 5, Y(y)); } }
  g.fillStyle = 'rgba(229,83,61,.18)'; g.fillRect(X(vs), Tp, X(vm) - X(vs), H - B - Tp);
  const ln = (a, b, fn, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 50; i++) { const v = lerp(a, b, i / 50); if (i) g.lineTo(X(v), Y(fn(v))); else g.moveTo(X(v), Y(fn(v))); } g.stroke(); };
  g.save(); g.beginPath(); g.rect(L, Tp - 2, W - L - R, H - B - Tp + 4); g.clip(); ln(vs, vm, f, o.back, o.w); ln(vm, vEnd(c), f, o.front, o.w); ln(A.vLo, A.vHi, t, o.thr, o.w * 0.85); g.restore();
  const v = clamp(kt, A.vLo, A.vHi), y0 = f(Math.max(v, vs)), y1 = t(v); if (Math.abs(y1 - y0) / top > 0.02) { g.strokeStyle = y1 > y0 ? o.thr : o.back; g.lineWidth = o.w * 1.6; g.beginPath(); g.moveTo(X(v), Y(y0)); g.lineTo(X(v), Y(y1)); g.stroke(); }
  g.fillStyle = '#ffe14a'; g.strokeStyle = '#10161f'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(v), Y(y0), o.dot, 0, TAU); g.fill(); g.stroke();
}
function drawCurvePanel(s) {
  const cw = crvCv.clientWidth; if (!cw) return; const dp = Math.min(2.5, devicePixelRatio || 1), W = 270, H = 168, px = Math.round(cw * dp); if (crvCv.width !== px) { crvCv.width = px; crvCv.height = Math.round(px * H / W); } const g = crvCv.getContext('2d'), z = crvCv.width / W; g.setTransform(z, 0, 0, z, 0, 0); g.fillStyle = PC.bg; g.fillRect(0, 0, W, H);
  paintCurve(g, W, H, s.ac, s.c, s.lv, s.kt, wallMode(), { L: 10, R: 14, T: 32, B: 26, fs: 17, gr: 'rgba(255,255,255,.12)', mu: '#a9b8cc', back: PC.red, front: PC.blu, thr: PC.grn, w: 4, dot: 8, title: wallMode() === 'P' ? 'Power needed, level' : s.c.slope ? 'Thrust needed, 3° path' : 'Thrust needed, level' });
}
const pct = v => Math.round(clamp(v, 0, 9) * 100);
// Tiefster Punkt der gerade gezeigten Kurve: VMD, in der Darstellung als Leistung VMP
const refV = s => wallMode() === 'P' ? vmp(s.c) : vmd(s.c);
function subHtml(s) {
  const c = s.c, v0 = refV(s), vs = vStall(c), n = leverLevel(c, Math.max(s.kt, vs)), back = s.kt < v0 - 0.5, kv = Math.round(s.kt), r = (a, b, col) => `<p><span>${a}</span><b${col ? ` style="color:${col}"` : ''}>${b}</b></p>`, hid = blind(), nm = s.ac === 'a321' ? 'Thrust' : 'Throttle';
  let h = r('Speed', kv + ' kt', s.kt < vs + 1 ? PC.red : ''); if (S.mode === 'fly') h += r('Height', fmt((s.h - s.A.ha) / FT) + ' ft') + r('Climb', fmt(Math.round(s.vv / FT * 60 / 10) * 10) + ' ft/min', s.vv < -2.2 && s.c.slope !== -3 ? PC.amb : '');
  h += r(nm, pct(s.lv) + ' %'); if (S.mode === 'fly' || BAL.lv >= 0) h += r(c.slope ? 'Needed on path' : 'Needed for level', (n > 1.2 ? '>120' : pct(n)) + ' %', n > s.lv + 0.02 ? PC.red : ''); if (!hid) h += `<p class="zone" style="--c:${Math.abs(s.kt - v0) < 1.5 ? PC.grn : back ? PC.red : PC.blu}">${s.kt < vs - 0.4 ? 'Below stall speed' : Math.abs(s.kt - v0) < 1.5 ? (wallMode() === 'P' ? 'At VMP' : 'At VMD') : back ? 'Back side' : 'Front side'}</p>`; return h;
}

/* ---------- Diagramme im Menü ---------- */
function plot(cvs, ratio) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return null; const H = Math.round(W * ratio); if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const cs = getComputedStyle(document.documentElement); return { g, W, H, mu: cs.getPropertyValue('--ar-muted').trim(), gr: cs.getPropertyValue('--ar-border').trim(), tx: cs.getPropertyValue('--ar-text').trim() };
}
function drawBig(cvs, s) { const P = plot(cvs, 0.72); if (!P) return; const d = isDark(); paintCurve(P.g, P.W, P.H, s.ac, s.c, s.lv, s.kt, BAL.y, { L: 44, R: 14, T: 26, B: 24, fs: 11.5, ax: true, gr: P.gr, mu: P.mu, back: d ? '#ff7a6b' : '#d43c28', front: d ? '#7db4ff' : '#1d6fe0', thr: d ? '#42e283' : '#15924a', w: 3, dot: 6.5 }); }
const QTY = { kt: ['Speed', 'kt', h => h.kt, 20], h: ['Height', 'ft', h => h.h, 100], lv: ['Thrust lever', '%', h => h.lv, 100], th: ['Pitch', '°', h => h.th, 15] };
function drawChart(cvs, s, q) {
  const P = plot(cvs, 0.56); if (!P) return; const { g, W, H, mu, gr } = P, D = QTY[q], A = s.hist, t1 = Math.max(20, A.length ? A[A.length - 1].t : 0), v = A.map(D[2]); let lo = Math.min(...v), hi = Math.max(...v); if (q === 'lv') { lo = 0; hi = 100; } if (hi - lo < D[3]) { const m = (hi + lo) / 2; lo = m - D[3] / 2; hi = m + D[3] / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw - 1e-9), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st, L = 46, R = 10, Tp = 24, B = 24, X = t => L + t / t1 * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp);
  g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle'; for (let u = y0; u <= y1 + 1e-6; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(fmt(u), L - 6, Y(u)); }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'center'; const ts = [5, 10, 20, 50, 100].find(x => t1 / x <= 6) || 200; for (let t = 0; t <= t1; t += ts) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  if (q === 'kt') { const y = vmd(s.c); if (y > y0 && y < y1) { g.strokeStyle = '#e0364b'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(L, Y(y)); g.lineTo(W - R, Y(y)); g.stroke(); g.setLineDash([]); g.fillStyle = '#e0364b'; g.textAlign = 'right'; g.fillText('VMD', W - R - 2, Y(y) - 8); } }
  g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = isDark() ? '#6ea8ff' : '#1d6fe0'; g.beginPath(); A.forEach((h, i) => { const x = X(h.t), y = Y(D[2](h)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
}
