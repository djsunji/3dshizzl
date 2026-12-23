// Anzeigen oben rechts: Fahrtmesser, Horizont und Höhenmesser wie in der 737-200, darunter Zahlen, die Trimmanzeige (0 bis 17 Einheiten,
// mit dem Wert, bei dem das Flugzeug jetzt ausgetrimmt wäre) und die Kraft an der Steuersäule. Beim Airbus Flosse, Höhenruder und Flight control law.
const pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
function dial(g, x, y, r) { g.fillStyle = '#20262c'; g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.fill(); g.strokeStyle = '#5b6670'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#0a0c0e'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function hand_(g, x, y, a, r, w, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c || '#fff'; g.beginPath(); g.moveTo(-w, 7); g.lineTo(-w * 0.5, -r); g.lineTo(w * 0.5, -r); g.lineTo(w, 7); g.fill(); g.restore(); }
function drawPfd(s, now) {
  const cw = pfdCv.clientWidth; if (!cw) return; const small = cw < 180, dp = Math.min(2.5, devicePixelRatio || 1), W = small ? 212 : 318, H = 112, px = Math.round(cw * dp);
  if (pfdCv.width !== px || pfdCv._s !== small) { pfdCv._s = small; pfdCv.width = px; pfdCv.height = Math.round(px * H / W); }
  const g = pfdG, k = pfdCv.width / W, h = s.pos[1], ft = h / FT, R = 44, cy = 56, F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; }; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#39443e'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  // Fahrtmesser 60 bis 420 kt, roter Zeiger = Höchstfahrt, gelb = Stall-Warnung
  { const x = 54, a = v => (-150 + (clamp(v, 60, 420) - 60) / 360 * 300) * DEG, vm = vmoAt(s), vs = vswAt(s.A, s.conf, h), arc = (v0, v1, c) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.arc(x, cy, R - 2.5, a(v0) - Math.PI / 2, a(v1) - Math.PI / 2); g.stroke(); }; dial(g, x, cy, R); arc(vm, 420, '#ff3b47'); arc(60, vs, '#ffb020');
    g.strokeStyle = g.fillStyle = '#eef0ec'; F(600, 9.5); for (let v = 60; v <= 420; v += 20) { const t = a(v) - Math.PI / 2, m = v % 100 === 0; g.lineWidth = m ? 1.8 : 1; g.beginPath(); g.moveTo(x + Math.cos(t) * R, cy + Math.sin(t) * R); g.lineTo(x + Math.cos(t) * (R - (m ? 8 : 5)), cy + Math.sin(t) * (R - (m ? 8 : 5))); g.stroke(); if (m) g.fillText(v, x + Math.cos(t) * (R - 17), cy + Math.sin(t) * (R - 17)); }
    F(600, 8.5); g.fillStyle = '#aeb8bf'; g.fillText('KNOTS', x, cy + 21); hand_(g, x, cy, a(s.kt), R - 7, 3); }
  // Horizont
  { const x = small ? 158 : 159, r = small ? R : 47; dial(g, x, cy, r); g.save(); g.beginPath(); g.arc(x, cy, r - 1, 0, TAU); g.clip(); const pd = 1.55, y0 = clamp(s.th / DEG, -60, 60) * pd, yh = clamp(y0, -36, 36); g.fillStyle = '#2f86d0'; g.fillRect(x - r, cy - r, 2 * r, 2 * r); g.fillStyle = '#7a4a1e'; g.fillRect(x - r, cy + yh, 2 * r, 3 * r); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - r, cy + yh); g.lineTo(x + r, cy + yh); g.stroke();
    F(600, 8); for (let p = -60; p <= 60; p += 5) if (p) { const y = cy + y0 - p * pd, w = p % 10 ? 7 : 14; if (Math.abs(y - cy) > r) continue; g.lineWidth = 1; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); if (p % 10 === 0) g.fillText(Math.abs(p), x + w + 7, y); } g.restore();
    g.strokeStyle = '#ffb21f'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 28, cy); g.lineTo(x - 10, cy); g.lineTo(x - 6, cy + 4); g.moveTo(x + 28, cy); g.lineTo(x + 10, cy); g.lineTo(x + 6, cy + 4); g.stroke(); g.fillStyle = '#ffb21f'; g.fillRect(x - 2, cy - 2, 4, 4); }
  // Höhenmesser: ein Umlauf je 1000 ft
  if (!small) { const x = 264; dial(g, x, cy, R); g.strokeStyle = g.fillStyle = '#eef0ec'; F(600, 10); for (let i = 0; i < 50; i++) { const t = i / 50 * TAU - Math.PI / 2, m = i % 5 === 0; g.lineWidth = m ? 1.7 : 0.8; g.beginPath(); g.moveTo(x + Math.cos(t) * R, cy + Math.sin(t) * R); g.lineTo(x + Math.cos(t) * (R - (m ? 7 : 4)), cy + Math.sin(t) * (R - (m ? 7 : 4))); g.stroke(); if (m) g.fillText(i / 5, x + Math.cos(t) * (R - 14), cy + Math.sin(t) * (R - 14)); } F(600, 8.5); g.fillStyle = '#aeb8bf'; g.fillText('ALT', x, cy + 20); hand_(g, x, cy, (ft % 10000) / 10000 * TAU, R - 22, 4); hand_(g, x, cy, (ft % 1000) / 1000 * TAU, R - 8, 2.4); }
  if (s.sw && (!S.play || now % 700 < 480)) { const x = small ? 158 : 159; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(x - 40, cy - 34, 80, 20); g.fillStyle = '#ff3b47'; F(800, 15); g.fillText('STALL', x, cy - 23.5); }
}
let needT = -1, needV = 0;
// Trimmung, bei der das Flugzeug mit dieser Fahrt ohne Kraft waagrecht flöge
function needTu(s, now) { if (now - needT > 220 || now < needT) { needT = now; needV = solve(s.A, { kt: clamp(s.kt, 110, 390), h: s.pos[1], conf: s.conf, cg: s.cg, T: s.thr, noTuck: s.machTrim }).tu; } return needV; }
function subHtml(s, now) {
  const vs = Math.round(s.vv / FT * 60 / 100) * 100, r1 = `<p class="nums"><b>${Math.round(s.kt)} kt</b><b>${fmt(Math.round(s.pos[1] / FT / 10) * 10)} ft</b><b>${vs > 0 ? '+' : ''}${fmt(vs)}<small> ft/min</small></b></p>`;
  if (s.id === 'a321') {
    const x = v => clamp((v + 4) / 17.5 * 100, 0, 100).toFixed(1) + '%', e = clamp((s.de + 17) / 47 * 100, 0, 100).toFixed(1) + '%', dir = s.law === 'direct';
    return r1 + `<div class="row"><span>Stabiliser</span><b>${Math.abs(s.tu).toFixed(1)}° ${s.tu < -0.05 ? 'DN' : 'UP'}</b></div><div class="scl"><i class="ptr" style="left:${x(s.tu)}"></i><u style="left:${x(0)}"></u></div><div class="row"><span>Elevators</span><b>${Math.abs(s.de).toFixed(1)}° ${s.de < -0.05 ? 'down' : 'up'}</b></div><div class="scl"><i class="ptr e" style="left:${e}"></i><u style="left:${(17 / 47 * 100).toFixed(1)}%"></u></div><p class="law ${dir ? 'bad' : ''}">${dir ? 'DIRECT LAW · USE MAN PITCH TRIM' : 'NORMAL LAW · autotrim active'}</p>`;
  }
  const x = v => clamp(v / 17 * 100, 0, 100).toFixed(1) + '%', nd = needTu(s, now) + 4, F = Math.round(Math.abs(s.F)), fx = clamp(s.F / 600, -1, 1), c = F > 334 ? SC.warn : F > 222 ? SC.up : F > 45 ? '#ffd43b' : SC.ok, run = Math.abs(s.rate) > 0.01;
  return r1 + `<div class="row"><span>STAB TRIM${run ? `<em data-a="${s.rate > 0 ? '▶' : '◀'}">${s.rate > 0 ? 'nose up ▶' : '◀ nose down'}</em>` : ''}</span><b>${s.broken ? 'free' : s.units.toFixed(1) + ' units'}</b></div><div class="scl"><s style="left:${x(2)};width:${(6 / 17 * 100).toFixed(1)}%"></s><i class="need" style="left:${x(nd)}"></i><i class="ptr${s.who === 'fault' ? ' run' : ''}" style="left:${x(s.units)}"></i></div><p class="ends"><small>0 nose down</small><small>nose up 17</small></p>` +
    `<div class="row"><span>COLUMN ${F < 8 ? '' : s.F > 0 ? 'pull' : 'push'}</span><b style="color:${c}">${F} N</b></div><div class="scl frc"><i style="left:${(fx < 0 ? 50 + fx * 50 : 50).toFixed(1)}%;width:${(Math.abs(fx) * 50).toFixed(1)}%;background:${c}"></i><u style="left:50%"></u><u class="lim" style="left:${50 + 334 / 12}%"></u><u class="lim" style="left:${50 - 334 / 12}%"></u></div>`;
}

/* ---------- Zeitdiagramm ---------- */
const QTY = { h: ['Height', 'ft', h => h.p[1] / FT], kt: ['Speed', 'kt', h => h.kt], F: ['Column force, pull is +', 'N', h => h.F], tu: ['Stabiliser', 'units', h => h.tu + 4], n: ['Load factor', 'g', h => h.n], th: ['Pitch', '°', h => h.th] };
function drawChart(cvs, sims, q) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return; const H = Math.round(W * 0.56);
  if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), D = QTY[q], all = sims.map(s => s.hist);
  const t1 = Math.max(20, ...all.map(h => h.length ? h[h.length - 1].t : 0)), v = all.flat().map(D[2]); let lo = Math.min(...v), hi = Math.max(...v); const min = { h: 1000, kt: 40, n: 1, F: 200, tu: 2, th: 12 }[q]; if (hi - lo < min) { const m = (hi + lo) / 2; lo = m - min / 2; hi = m + min / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
  const L = q === 'h' ? 52 : 38, R = 10, Tp = 24, B = 24, X = t => L + t / t1 * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp); g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle';
  for (let u = y0; u <= y1 + 1e-6; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(q === 'h' ? fmt(u) : neg(+u.toFixed(1)), L - 6, Y(u)); }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'center'; const ts = t1 > 42 ? 10 : 5; for (let t = 0; t <= t1; t += ts) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  sims.forEach((s, i) => { g.lineWidth = 2.6; g.lineJoin = 'round'; let pv = null, pc = ''; s.hist.forEach((h, j) => { const u = D[2](h), x = X(h.t), y = Y(u), c = sims.length > 1 ? TCOL[i] : isDark() ? '#6ea8ff' : '#1d6fe0'; if (pv && true) { if (pc !== c || j === 1) { if (pc) g.stroke(); g.strokeStyle = c; g.beginPath(); g.moveTo(pv[0], pv[1]); pc = c; } g.lineTo(x, y); } else if (pc) { g.stroke(); pc = ''; } pv = [x, y, u]; }); if (pc) g.stroke(); });
}
