// Anzeigen oben rechts: Zahlen, Längsneigung und die Momente um den Schwerpunkt (Änderung seit dem ausgetrimmten Zustand). Dazu das Zeitdiagramm.
const mom = (s, v) => { const k = Math.abs(v) / 1000; return s.id === 'a321' ? Math.round(k) + ' kNm' : k < 0.995 ? Math.round(k * 100) * 10 + ' Nm' : k.toFixed(1) + ' kNm'; };
// Anteile: Schublinie, Strahl am Leitwerk, Höhenruder und Trimmung, Rest (Stabilität, Rate). Massstab: Ruderwirkung je Grad
function parts(s) { const f = s.f, g = s.f0 || f, A = s.A, dE = (s.de - (s.de0 || 0)) + (s.tu - (s.tu0 === undefined ? s.tu : s.tu0)) / A.tau, E = dE * f.B, L = f.MT - g.MT, W = f.MS - g.MS, N = f.Mo - g.Mo; return { L, W, E, R: N - L - W - E, N, dE }; }
const bar = (n, v, k, c, t) => { const x = clamp(v / k, -1, 1) * 50; return `<div class="row"><span>${n}</span><b>${t}</b></div><div class="scl mo"><i style="left:${(x < 0 ? 50 + x : 50).toFixed(1)}%;width:${Math.abs(x).toFixed(1)}%;background:${c}"></i><u style="left:50%"></u></div>`; };
function hudHtml(s) {
  const vs = Math.round(s.vv / FT * 60 / 100) * 100, p = parts(s), k = s.f.B * 7, up = v => v > 0 ? SC.up : SC.dn, sg = v => Math.abs(v) < k * 0.012 ? '0' : (v > 0 ? '▲ ' : '▼ ') + mom(s, v), A = s.A, prop = !!A.Ad;
  const mx = s.de < 0 ? elDn(A, s.tu) : elUp(A, s.tu), use = clamp(Math.abs(s.de) / mx, 0, 1), blind = prBlind();
  return `<p class="who">${A.n}${s.straight ? '<em>nozzle straight</em>' : ''}</p><p class="nums"><b>${Math.round(s.kt)} kt</b><b>${fmt(Math.round(s.pos[1] / FT / 10) * 10)} ft</b>${S.mode === 'lab' ? '' : `<b>${vs > 0 ? '+' : ''}${fmt(vs)}<small> ft/min</small></b>`}</p><p class="big"><span><small>Pitch</small><b>${blind ? '?' : degS(s.th / DEG)}</b></span><span><small>Thrust</small><b>${Math.round(clamp(s.thr / s.f.Tm, 0, 1) * 100)} %</b></span></p>` + (blind ? '' :
    `<p class="hd"><span>▼ nose down</span><span>nose up ▲</span></p>` + bar('Thrust line', p.L, k, up(p.L), sg(p.L)) + (prop ? bar('Slipstream on the tail', p.W, k, up(p.W), sg(p.W)) : '') + bar('Elevator and trim', p.E, k, SC.tail, sg(p.E)) + '<div class="rest">' + bar('Rest: stability', p.R, k, '#8ea0b8', sg(p.R)) + '</div>' +
    `<div class="row us"><span>Elevator used</span><b class="${use > 0.98 ? 'red' : ''}">${use > 0.98 ? 'at the stop' : Math.round(use * 100) + ' %'}</b></div><div class="scl us"><i style="width:${(use * 100).toFixed(1)}%;background:${use > 0.98 ? SC.warn : use > 0.6 ? '#ffb020' : SC.tail}"></i></div>`);
}

/* ---------- Zeitdiagramm ---------- */
const QTY = { th: ['Pitch', '°', h => h.th], h: ['Height', 'ft', h => h.p[1] / FT], kt: ['Speed', 'kt', h => h.kt], de: ['Elevator, up is +', '°', h => h.de], a: ['Angle of attack', '°', h => h.a], lv: ['Thrust', '%', h => h.lv * 100] };
function drawChart(cvs, sims, q) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return; const H = Math.round(W * 0.56);
  if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), D = QTY[q], all = sims.map(s => s.hist);
  const t1 = Math.max(10, ...all.map(h => h.length ? h[h.length - 1].t : 0)), v = all.flat().map(D[2]); let lo = Math.min(...v), hi = Math.max(...v); const min = { h: 200, kt: 20, th: 10, de: 8, a: 8, lv: 100 }[q]; if (q === 'lv') { lo = 0; hi = 100; } if (hi - lo < min) { const m = (hi + lo) / 2; lo = m - min / 2; hi = m + min / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
  const L = q === 'h' ? 52 : 38, R = 10, Tp = 24, B = 24, X = t => L + t / t1 * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp); g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle';
  for (let u = y0; u <= y1 + 1e-6; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(q === 'h' ? fmt(u) : neg(+u.toFixed(1)), L - 6, Y(u)); }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'center'; const ts = [2, 5, 10, 20, 30, 60].find(k => t1 / k <= 6) || 60; for (let t = 0; t <= t1; t += ts) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  sims.forEach((s, i) => { g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = sims.length > 1 ? TCOL[i] : isDark() ? '#6ea8ff' : '#1d6fe0'; g.beginPath(); s.hist.forEach((h, j) => { const x = X(h.t), y = Y(D[2](h)); if (j) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); });
}
