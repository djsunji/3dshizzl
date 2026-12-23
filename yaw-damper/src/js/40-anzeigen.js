// Anzeigen oben rechts: 747 mit Horizont, Schiebekugel und den beiden Rudern; 737-200 mit Machmeter, Horizont und Höhenmesser. Darunter
// Zahlen und Balken. Dazu die Diagramme im Menü (Verlauf, Kraft über der Machzahl).
const SC = { ok: '#19b35b', up: '#ffb020', warn: '#ff3b47' };
const pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
function dial(g, x, y, r) { g.fillStyle = '#20262c'; g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.fill(); g.strokeStyle = '#5b6670'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#0a0c0e'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function hand_(g, x, y, a, r, w, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c || '#fff'; g.beginPath(); g.moveTo(-w, 7); g.lineTo(-w * 0.5, -r); g.lineTo(w * 0.5, -r); g.lineTo(w, 7); g.fill(); g.restore(); }
function horizon(g, x, cy, r, th, ph) {
  const F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; }, pd = 1.55, y0 = clamp(th / DEG, -60, 60) * pd; g.save(); g.beginPath(); g.arc(x, cy, r - 1, 0, TAU); g.clip(); g.translate(x, cy); g.rotate(-ph); g.fillStyle = '#2f86d0'; g.fillRect(-2 * r, -3 * r, 4 * r, 6 * r); g.fillStyle = '#7a4a1e'; g.fillRect(-2 * r, y0, 4 * r, 6 * r); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-2 * r, y0); g.lineTo(2 * r, y0); g.stroke();
  F(600, 8); for (let p = -40; p <= 40; p += 5) if (p) { const y = y0 - p * pd, w = p % 10 ? 7 : 14; if (Math.abs(y) > r) continue; g.lineWidth = 1; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); if (p % 10 === 0) g.fillText(Math.abs(p), w + 7, y); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -r + 9); g.lineTo(-4, -r + 17); g.lineTo(4, -r + 17); g.fill(); g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = 1.4; for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) { const t = a * DEG - Math.PI / 2, l = a % 30 === 0 ? 7 : 4; g.beginPath(); g.moveTo(x + Math.cos(t) * r, cy + Math.sin(t) * r); g.lineTo(x + Math.cos(t) * (r - l), cy + Math.sin(t) * (r - l)); g.stroke(); }
  g.strokeStyle = '#ffb21f'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 28, cy); g.lineTo(x - 10, cy); g.lineTo(x - 6, cy + 4); g.moveTo(x + 28, cy); g.lineTo(x + 10, cy); g.lineTo(x + 6, cy + 4); g.stroke(); g.fillStyle = '#ffb21f'; g.fillRect(x - 2, cy - 2, 4, 4);
}
function drawPfd(s) {
  const cw = pfdCv.clientWidth; if (!cw) return; const small = cw < 180, dp = Math.min(2.5, devicePixelRatio || 1), W = small ? 212 : 318, H = 112, px = Math.round(cw * dp);
  if (pfdCv.width !== px || pfdCv._s !== small) { pfdCv._s = small; pfdCv.width = px; pfdCv.height = Math.round(px * H / W); }
  const g = pfdG, k = pfdCv.width / W, cy = 56, R = 44, F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; }; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#39443e'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (s.k === 'yd') {
    // Horizont mit Kugel: die Kugel zeigt die Querbeschleunigung (Schieben), sie rollt zur Seite der scheinbaren Schwere
    const x = small ? 58 : 66, bx = small ? 158 : 212, bw = small ? 78 : 160; dial(g, x, cy, 47); horizon(g, x, cy, 47, s.th, s.ph);
    F(600, 9); g.fillStyle = '#d9e1e6'; g.fillText('SLIP', bx, 20); g.fillStyle = '#0a0c0e'; g.beginPath(); g.roundRect(bx - bw / 2, 28, bw, 20, 10); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(bx + q * 11, 28); g.lineTo(bx + q * 11, 48); g.stroke(); } g.fillStyle = '#f2f4f5'; g.beginPath(); g.arc(bx - clamp(s.ay * 5, -1, 1) * (bw / 2 - 11), 38, 8, 0, TAU); g.fill();
    // Wendezeiger: Gierrate
    F(600, 9); g.fillStyle = '#d9e1e6'; g.fillText('YAW RATE', bx, 63); g.fillStyle = '#0a0c0e'; g.fillRect(bx - bw / 2, 71, bw, 24); g.strokeStyle = '#7f8b93'; g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(bx + i * bw / 5, 89); g.lineTo(bx + i * bw / 5, 95); g.stroke(); } const w = clamp(s.r / DEG / 4, -1, 1) * (bw / 2 - 6); g.fillStyle = '#7dd3fc'; g.fillRect(Math.min(bx, bx + w), 75, Math.abs(w), 10); g.fillRect(bx + w - 2, 72, 4, 20);
    return;
  }
  // Machmeter 0.60 bis 0.95: roter Bogen ab MMO, Strich bei M 0.715 (ab hier arbeitet der Mach trim)
  { const x = 54, a = v => (-140 + (clamp(v, 0.6, 0.95) - 0.6) / 0.35 * 280) * DEG; dial(g, x, cy, R); g.strokeStyle = '#ff3b47'; g.lineWidth = 4; g.beginPath(); g.arc(x, cy, R - 2.5, a(AC7.MMO) - Math.PI / 2, a(0.95) - Math.PI / 2); g.stroke(); g.strokeStyle = '#a78bfa'; g.beginPath(); g.arc(x, cy, R - 2.5, a(MT.ON) - Math.PI / 2, a(AC7.MMO) - Math.PI / 2); g.stroke();
    g.strokeStyle = g.fillStyle = '#eef0ec'; F(600, 9.5); for (let i = 0; i <= 35; i++) { const v = 0.6 + i / 100, t = a(v) - Math.PI / 2, m = i % 5 === 0; g.lineWidth = m ? 1.8 : 0.9; g.beginPath(); g.moveTo(x + Math.cos(t) * R, cy + Math.sin(t) * R); g.lineTo(x + Math.cos(t) * (R - (m ? 8 : 4)), cy + Math.sin(t) * (R - (m ? 8 : 4))); g.stroke(); if (i % 10 === 0) g.fillText('.' + Math.round(v * 100), x + Math.cos(t) * (R - 17), cy + Math.sin(t) * (R - 17)); }
    F(600, 8.5); g.fillStyle = '#aeb8bf'; g.fillText('MACH', x, cy + 21); hand_(g, x, cy, a(s.M), R - 7, 3, s.M > AC7.MMO ? '#ff6b76' : '#fff'); }
  { const x = small ? 158 : 159, r = small ? R : 47; dial(g, x, cy, r); horizon(g, x, cy, r, s.th, 0); }
  if (!small) { const x = 264, ft = s.pos[1] / FT; dial(g, x, cy, R); g.strokeStyle = g.fillStyle = '#eef0ec'; F(600, 10); for (let i = 0; i < 50; i++) { const t = i / 50 * TAU - Math.PI / 2, m = i % 5 === 0; g.lineWidth = m ? 1.7 : 0.8; g.beginPath(); g.moveTo(x + Math.cos(t) * R, cy + Math.sin(t) * R); g.lineTo(x + Math.cos(t) * (R - (m ? 7 : 4)), cy + Math.sin(t) * (R - (m ? 7 : 4))); g.stroke(); if (m) g.fillText(i / 5, x + Math.cos(t) * (R - 14), cy + Math.sin(t) * (R - 14)); } F(600, 8.5); g.fillStyle = '#aeb8bf'; g.fillText('ALT', x, cy + 20); hand_(g, x, cy, (ft % 10000) / 10000 * TAU, R - 22, 4); hand_(g, x, cy, (ft % 1000) / 1000 * TAU, R - 8, 2.4); }
}
const pct = (v, a, b) => clamp((v - a) / (b - a) * 100, 0, 100).toFixed(1) + '%', side_ = v => Math.abs(v) < 0.05 ? '' : v > 0 ? ' right' : ' left';
function subHtml(s) {
  if (s.k === 'yd') {
    // Balken: Hinterkante links = links im Balken (δr + ist Hinterkante links)
    const rud = (n, on, c, d) => { const v = -c / DEG, lim = on && Math.abs(v) > 3.85; return `<div class="row"><span>${n}</span><b style="color:${!on ? '#93a3b8' : lim ? SC.up : '#fff'}">${on ? Math.abs(v).toFixed(1) + '°' + (lim ? ' limit' : side_(v)) : 'OFF'}</b></div><div class="scl${on ? '' : ' off'}"><s style="left:${pct(-4, -5, 5)};width:80%"></s><u style="left:50%"></u><i class="ptr run" style="left:${pct(on ? v : 0, -5, 5)}"></i></div>`; }, be = (s.b + s.gust) / DEG, b = s.ph / DEG;
    return `<p class="nums"><b>Bank ${Math.abs(b).toFixed(0)}°${Math.abs(b) < 0.5 ? '' : b > 0 ? ' R' : ' L'}</b><b>Slip ${Math.abs(be).toFixed(1)}°${Math.abs(be) < 0.05 ? '' : be > 0 ? ' R' : ' L'}</b></p>` + (prBlind() ? '<p class="law bad">Damper display hidden</p>' : rud('UPPER DAMPER', s.up, s.cU, s.dU) + rud('LOWER DAMPER', s.lo, s.cL, s.dL)) + `<div class="row"><span>LAST ROW</span><b>${Math.abs(s.ayT).toFixed(2)} g side</b></div>`;
  }
  const vs = Math.round((s.vv || 0) / FT * 60 / 100) * 100, F = Math.round(Math.abs(s.F)), c = F > 222 ? SC.warn : F > 45 ? SC.up : SC.ok, fx = clamp(s.F / 150, -1, 1), nose = s.mt;
  return `<p class="nums"><b>M ${s.M.toFixed(3).slice(1)}</b><b>${Math.round(s.kt)} kt</b><b>${vs > 0 ? '+' : ''}${fmt(vs)}<small> ft/min</small></b></p>` + `<div class="row"><span>MACH TRIM</span><b style="color:${s.mach ? '#c4a5ff' : '#ff7a85'}">${s.mach ? nose < 0.05 ? 'ON, waiting' : nose.toFixed(1) + '° nose up' : 'OFF'}</b></div><div class="scl${s.mach ? '' : ' off'}"><i class="ptr mt" style="left:${pct(s.mach ? nose : 0, 0, 6)}"></i></div>` +
    `<div class="row"><span>COLUMN ${F < 4 ? '' : s.F > 0 ? 'pull' : 'push'}</span><b style="color:${c}">${F} N</b></div><div class="scl frc"><i style="left:${(fx < 0 ? 50 + fx * 50 : 50).toFixed(1)}%;width:${(Math.abs(fx) * 50).toFixed(1)}%;background:${c}"></i><u style="left:50%"></u></div>`;
}

/* ---------- Diagramme ---------- */
const QTY = { ph: ['Bank, right is +', '°', h => h.ph / DEG, 10], b: ['Sideslip', '°', h => h.b, 4], r: ['Yaw rate', '°/s', h => h.r, 4], d: ['Rudder', '°', h => h.d, 4], ay: ['Sideways g, last row', 'g', h => h.ay, 0.2], M: ['Mach', '', h => h.M, 0.06], h: ['Height', 'ft', h => h.p[1] / FT, 1000], F: ['Column force, pull is +', 'N', h => h.F, 40], mt: ['Mach trim, elevator up', '°', h => h.mt, 2], th: ['Pitch', '°', h => h.th / DEG, 10] };
function prep(cvs, k) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return null; const H = Math.round(W * k); if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'), cs = getComputedStyle(document.documentElement); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.font = `500 11.5px ${FONT}`; g.textBaseline = 'middle'; return { g, W, H, mu: cs.getPropertyValue('--ar-muted').trim(), gr: cs.getPropertyValue('--ar-border').trim() };
}
function drawChart(cvs, sims, q) {
  const o = prep(cvs, 0.56); if (!o) return; const { g, W, H, mu, gr } = o, D = QTY[q], yd = sims[0].k === 'yd', tN = Math.max(...sims.map(s => s.hist.length ? s.hist[s.hist.length - 1].t : 0)), span = yd ? 40 : Math.max(40, tN), t0 = Math.max(0, tN - span), t1 = t0 + span, all = sims.map(s => s.hist.filter(h => h.t >= t0)), v = all.flat().map(D[2]); if (!v.length) return;
  let lo = Math.min(...v), hi = Math.max(...v); if (yd) { hi = Math.max(D[3] / 2, Math.abs(lo), Math.abs(hi)); lo = -hi; } else if (hi - lo < D[3]) { const m = (hi + lo) / 2; lo = m - D[3] / 2; hi = m + D[3] / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw * 0.999), y0 = Math.floor(lo / st + 1e-6) * st, y1 = Math.ceil(hi / st - 1e-6) * st, dg = st < 0.1 ? 2 : st < 1 ? 1 : 0, L = q === 'h' ? 52 : 40, R = 10, Tp = 24, B = 24, X = t => L + (t - t0) / span * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp);
  g.lineWidth = 1; for (let u = y0; u <= y1 + st * 1e-3; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(q === 'h' ? fmt(u) : neg((Math.abs(u) < 1e-9 ? 0 : u).toFixed(dg)), L - 6, Y(u)); }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + (D[1] ? ' (' + D[1] + ')' : ''), 6, 10); g.textAlign = 'center'; const ts = span > 80 ? 20 : 10; for (let t = Math.ceil(t0 / ts) * ts; t <= t1; t += ts) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  g.save(); g.beginPath(); g.rect(L, 0, W - L, H); g.clip(); g.lineWidth = 2.6; g.lineJoin = 'round'; all.forEach((h, i) => { g.strokeStyle = sims.length > 1 ? TC(i) : isDark() ? '#6ea8ff' : '#1d6fe0'; g.beginPath(); h.forEach((r, j) => { const x = X(r.t), y = Y(D[2](r)); if (j) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }); g.restore();
}
// Kraft am Horn über der Machzahl: getrimmt bei M 0.74, mit und ohne Mach trim
const LVC = (() => { const h = 33000 * FT, C = {}; return on => { if (!C[on]) { const t = newMach({ M: 0.74, mach: on }).tu, P = []; for (let M = 0.70; M <= 0.8601; M += 0.005) P.push([M, level(M, h, { tu: t, mt: on ? mtWant(M) : 0 }).F]); C[on] = { t, P }; } return C[on]; }; })();
function drawForce(cvs) {
  const o = prep(cvs, 0.66); if (!o) return; const { g, W, H, mu, gr } = o, X = m => 42 + (m - 0.70) / 0.16 * (W - 54), Y = f => 26 + (100 - f) / 220 * (H - 52); g.lineWidth = 1; for (let f = -100; f <= 100; f += 50) { g.strokeStyle = f ? gr : mu; g.beginPath(); g.moveTo(42, Y(f)); g.lineTo(W - 12, Y(f)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(neg(f), 36, Y(f)); }
  g.textAlign = 'left'; g.fillText('Column force (N), pull is +', 6, 11); g.textAlign = 'center'; for (let m = 70; m <= 86; m += 4) g.fillText('M .' + m, clamp(X(m / 100), 52, W - 24), H - 9);
  g.strokeStyle = mu; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(0.74), 26); g.lineTo(X(0.74), H - 26); g.stroke(); g.setLineDash([]); g.lineJoin = 'round';
  g.save(); g.beginPath(); g.rect(42, 20, W - 54, H - 44); g.clip(); for (const on of [false, true]) { const sel = on === LV.mach; g.strokeStyle = on ? '#16a34a' : '#e0364b'; g.globalAlpha = sel ? 1 : 0.45; g.lineWidth = sel ? 3.2 : 2; g.beginPath(); LVC(on).P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); } g.restore(); g.globalAlpha = 1;
  if (S.mode === 'lvl') { const s = SIMS[0]; g.fillStyle = LV.mach ? '#16a34a' : '#e0364b'; g.beginPath(); g.arc(X(s.M), Y(clamp(s.F, -118, 98)), 6, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
}
