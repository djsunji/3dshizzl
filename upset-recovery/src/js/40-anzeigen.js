// Anzeigen: PFD oben rechts (Fluglage bis Rückenlage, Fahrtband mit Stall-Warnung und VMO, Höhe, Steigrate), darunter der Anstellwinkel
// als Balken oder die Energie, und das Zeitdiagramm im Menü. Alles auf Canvas oder als kleine Balken.
const pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
const PC = { sky: '#1f7fd6', gnd: '#7a4a1e', grn: '#2fe36a', amb: '#ffb020', red: '#ff3b3b', yel: '#ffe14a', mag: '#ff6be0', cy: '#4fd8ff', bg: '#0a0e14', tape: '#3a4452' };
function drawPfd(s, now) {
  const cw = pfdCv.clientWidth; if (!cw) return; const dp = Math.min(2.5, devicePixelRatio || 1), W = 300, H = 268, px = Math.round(cw * dp);
  if (pfdCv.width !== px) { pfdCv.width = px; pfdCv.height = Math.round(px * H / W); }
  const g = pfdG, k = pfdCv.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = PC.bg; g.fillRect(0, 0, W, H);
  const cx = 150, cy = 142, R = 76, pd = 2.5, th = s.th / DEG, ph = s.ph, h = s.pos[1], F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; };
  g.save(); g.beginPath(); g.moveTo(cx - R, cy - 52); g.quadraticCurveTo(cx, cy - R - 34, cx + R, cy - 52); g.lineTo(cx + R, cy + 52); g.quadraticCurveTo(cx, cy + R + 34, cx - R, cy + 52); g.closePath(); g.clip();
  // Bei grossen Winkeln bleibt immer ein Streifen Himmel oder Boden sichtbar
  g.translate(cx, cy); g.rotate(-ph); const y0 = clamp(th, -85, 85) * pd, yh = clamp(y0, -66, 66);
  g.fillStyle = PC.sky; g.fillRect(-200, -400 + yh, 400, 400); g.fillStyle = PC.gnd; g.fillRect(-200, yh, 400, 400); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-200, yh); g.lineTo(200, yh); g.stroke();
  g.fillStyle = '#fff'; F(700, 9); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let p = -80; p <= 80; p += 2.5) { if (!p) continue; const y = y0 - p * pd; if (Math.abs(y) > R) continue; const w = p % 10 === 0 ? 20 : p % 5 === 0 ? 11 : 5; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.lineWidth = 1.2; g.stroke(); if (p % 10 === 0) { g.fillText(Math.abs(p), -w - 9, y); g.fillText(Math.abs(p), w + 9, y); } }
  // Rote Winkel zeigen bei extremer Längslage zum Horizont
  if (th > 27 || th < -14) { const up = th > 0; g.strokeStyle = PC.red; g.lineWidth = 4; g.lineJoin = 'miter'; for (const q of [30, 45, 60]) { const p = up ? q : -q, y = y0 - p * pd; if (Math.abs(y) > R + 8) continue; g.beginPath(); g.moveTo(-15, y - (up ? 11 : -11)); g.lineTo(0, y); g.lineTo(15, y - (up ? 11 : -11)); g.stroke(); } }
  g.restore();
  g.save(); g.translate(cx, cy); g.strokeStyle = '#fff'; g.lineWidth = 1.5;
  for (const a of [-45, -30, -20, -10, 0, 10, 20, 30, 45]) { const t = a * DEG, r1 = R + 6, r2 = r1 + (a % 30 === 0 ? 9 : 5); g.beginPath(); g.moveTo(Math.sin(t) * r1, -Math.cos(t) * r1); g.lineTo(Math.sin(t) * r2, -Math.cos(t) * r2); g.stroke(); }
  g.rotate(-ph); g.fillStyle = Math.abs(ph) > 45 * DEG ? PC.amb : PC.yel; g.beginPath(); g.moveTo(0, -R - 5); g.lineTo(-6, -R + 6); g.lineTo(6, -R + 6); g.fill(); g.fillRect(-7 - clamp(s.b / DEG, -9, 9) * 1.8, -R + 8, 14, 3.5); g.restore();
  g.fillStyle = '#000'; g.strokeStyle = PC.yel; g.lineWidth = 1.5; const box = (x, y, w, q) => { g.fillRect(x, y, w, q); g.strokeRect(x, y, w, q); }; box(cx - 58, cy - 2.5, 30, 5); box(cx + 28, cy - 2.5, 30, 5); box(cx - 2.5, cy - 2.5, 5, 5);
  // Fahrtband
  const tx = 8, tw = 44, tt = cy - 82, tb = cy + 82, ky = 1.7, vy = v => cy - (v - s.kt) * ky; g.fillStyle = PC.tape; g.fillRect(tx, tt, tw, tb - tt);
  g.save(); g.beginPath(); g.rect(tx - 2, tt, tw + 20, tb - tt); g.clip(); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 1.2; F(600, 10); g.textAlign = 'right';
  for (let v = Math.max(30, Math.ceil((s.kt - 50) / 10) * 10); v < s.kt + 50; v += 10) { g.beginPath(); g.moveTo(tx + tw - 5, vy(v)); g.lineTo(tx + tw, vy(v)); g.stroke(); if (v % 20 === 0) g.fillText(v, tx + tw - 8, vy(v)); }
  const sp = speeds(s.conf, h, clamp(s.n, 0.3, 2.5)), bx = tx + tw + 1, stripe = (a, b) => { const ya = Math.max(tt, Math.min(a, b)), yb = Math.min(tb, Math.max(a, b)); if (yb <= ya) return; g.fillStyle = '#000'; g.fillRect(bx, ya, 7, yb - ya); g.fillStyle = PC.red; for (let y = Math.floor(ya / 6) * 6; y < yb; y += 6) { const a1 = Math.max(ya, y), b1 = Math.min(yb, y + 3); if (b1 > a1) g.fillRect(bx, a1, 7, b1 - a1); } };
  stripe(vy(vmoAt(h)), tt - 300); g.strokeStyle = PC.amb; g.lineWidth = 2; if (sp.vls > sp.vsw) { g.beginPath(); g.moveTo(bx + 1, vy(sp.vls)); g.lineTo(bx + 6, vy(sp.vls)); g.lineTo(bx + 6, vy(sp.vsw)); g.stroke(); } stripe(vy(sp.vsw), tb + 300);
  // Fahrttendenz: 10 Sekunden voraus
  const tr = clamp(s.vd / KT * 10, -46, 46); if (Math.abs(tr) > 3) { const y = cy - tr * ky; g.strokeStyle = PC.yel; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + tw - 1, cy); g.lineTo(tx + tw - 1, y); g.moveTo(tx + tw - 5, y + (tr > 0 ? 6 : -6)); g.lineTo(tx + tw - 1, y); g.lineTo(tx + tw + 3, y + (tr > 0 ? 6 : -6)); g.stroke(); }
  g.restore(); g.fillStyle = PC.yel; g.beginPath(); g.moveTo(tx + tw - 1, cy); g.lineTo(tx + tw + 10, cy - 5); g.lineTo(tx + tw + 10, cy + 5); g.fill();
  g.fillStyle = '#000'; g.fillRect(tx - 5, cy - 9, 38, 18); g.strokeStyle = PC.yel; g.lineWidth = 1.2; g.strokeRect(tx - 5, cy - 9, 38, 18); g.fillStyle = s.kt > vmoAt(h) + 3 || s.kt < sp.vsw ? PC.red : PC.grn; F(700, 12.5); g.textAlign = 'center'; g.fillText(Math.round(s.kt), tx + 14, cy + 0.5);
  if (s.M > 0.5) { g.fillStyle = PC.grn; F(700, 11); g.fillText('M .' + String(Math.round(s.M * 100)).padStart(2, '0'), 32, tb + 13); }
  // Höhenband und Steigrate
  const ax = 244, aw = 42, ft = h / FT; g.fillStyle = PC.tape; g.fillRect(ax, tt, aw, tb - tt); g.save(); g.beginPath(); g.rect(ax, tt, aw, tb - tt); g.clip(); g.strokeStyle = g.fillStyle = '#fff'; F(600, 9.5); g.textAlign = 'left'; g.lineWidth = 1.2;
  for (let a = Math.ceil((ft - 600) / 100) * 100; a < ft + 600; a += 100) { const y = cy - (a - ft) * 0.16; g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + 5, y); g.stroke(); if (a % 500 === 0) g.fillText(String(Math.round(a / 100)).padStart(3, '0'), ax + 9, y); } g.restore();
  g.fillStyle = '#000'; g.fillRect(ax - 6, cy - 9, 58, 18); g.strokeStyle = PC.yel; g.lineWidth = 1.2; g.strokeRect(ax - 6, cy - 9, 56, 18); g.fillStyle = PC.grn; F(700, 11.5); g.textAlign = 'center'; g.fillText(String(Math.round(ft / 10) * 10), ax + 22, cy + 0.5);
  const vs = Math.round(s.vv / FT * 60 / 100) * 100; F(700, 11); g.fillStyle = Math.abs(vs) > 6000 ? PC.amb : PC.grn; g.textAlign = 'right'; g.fillText((vs > 0 ? '+' : '') + fmt(vs), 292, tb + 13); g.fillStyle = '#9fb0c6'; F(600, 9); g.fillText('ft/min', 292, tb + 25);
  // Kopfzeile: Schub, Autopilot
  F(700, 11); g.textAlign = 'center'; const thr = s.athr ? 'SPEED' : s.lever > 0.95 ? 'MAN TOGA' : s.lever < 0.03 ? 'THR IDLE' : 'MAN THR'; g.fillStyle = s.athr ? PC.grn : '#fff'; g.fillText(thr, 42, 14); g.strokeStyle = '#5a6472'; g.lineWidth = 1; g.beginPath(); g.moveTo(84, 4); g.lineTo(84, 24); g.moveTo(216, 4); g.lineTo(216, 24); g.stroke();
  g.fillStyle = s.athr ? '#fff' : PC.amb; g.fillText(s.athr ? 'A/THR' : 'A/THR OFF', 258, 14); if (s.sb > 0.1) { g.fillStyle = PC.amb; g.fillText('SPD BRK', 150, 14); } else if (s.law === 'direct') { g.fillStyle = PC.amb; F(700, 9.5); g.fillText('USE MAN PITCH TRIM', 150, 14); }
  if (s.a > s.cf.sw * DEG && (S.phase === 'ask' || !S.play || now % 700 < 480)) { F(800, 19); const w = 128; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx - w / 2, cy - 46, w, 24); g.fillStyle = PC.red; g.fillText('STALL  STALL', cx, cy - 34); }
  F(600, 10); g.fillStyle = '#9fb0c6'; g.textAlign = 'left'; g.fillText('G', 96, tb + 14); F(700, 12); g.fillStyle = s.n > 2.52 || s.n < -1 ? PC.red : s.n > 1.8 || s.n < 0.3 ? PC.amb : PC.grn; g.fillText(neg(s.n.toFixed(1)), 109, tb + 14); g.fillStyle = '#9fb0c6'; F(600, 10); g.fillText('THS', 145, tb + 14); g.fillStyle = s.ih > 4 ? PC.amb : PC.grn; F(700, 12); g.fillText(Math.abs(s.ih).toFixed(1) + (s.ih < -0.05 ? '° DN' : '° UP'), 170, tb + 14);
}
// Unter dem PFD: Anstellwinkel gegen die Stall-Warnung, oder Energie aus Höhe und Fahrt, oder Last am Seitenleitwerk
function subHtml(s) {
  if (S.show === 'energy') {
    const h = s.pos[1] / FT, k = s.V * s.V / 2 / G0 / FT, tot = h + k, mx = Math.max(S.eMax || 0, tot); S.eMax = mx; const w = v => (v / mx * 100).toFixed(1) + '%';
    return `<div class="en"><i style="width:${w(h)};background:#3b82f6"></i><i style="width:${w(k)};background:#f59e0b"></i></div><p><b style="color:#7db4ff">Height ${fmt(Math.round(h / 100) * 100)}</b><b style="color:#ffc35c">Speed ${fmt(Math.round(k / 100) * 100)}</b></p><small>Total energy: ${fmt(Math.round(tot / 100) * 100)} ft</small>`;
  }
  if (S.show === 'fin') { const f = Math.abs(s.fin), mx = Math.max(S.fMax || 0, f); S.fMax = mx; return `<div class="gau"><u style="left:100%"></u><i style="width:${Math.min(100, f * 62).toFixed(0)}%;background:${f > 1 ? SC.warn : f > 0.67 ? SC.up : SC.ok}"></i><u style="left:62%;background:#ff3b47"></u></div><p><b>Fin load ${Math.round(f * 100)} %</b><b>max ${Math.round(mx * 100)} %</b></p><small>100 % = ultimate load in this model</small>`; }
  const a = s.a / DEG, w = s.cf.sw, st = s.cf.st, W = 24, x = v => clamp((v + 2) / W * 100, 0, 100).toFixed(1) + '%', c = a > w ? SC.warn : a > w * 0.8 ? SC.up : SC.ok;
  return `<div class="gau"><i style="width:${x(a)};background:${c}"></i><u style="left:${x(w)};background:#ff3b47"></u></div><p><b>AoA ${degS(s.a, 1)}</b><b style="color:#ff8a92">warning ${w.toFixed(1)}°</b></p>` + (a > st ? '<small style="color:#ff8a92">Stalled: airflow separated</small>' : `<small>Thrust ${clamp(Math.round(s.thr / thrMax(s) * 100), 0, 100)} %${s.sb > 0.1 ? ' · speed brakes out' : ''}</small>`);
}

/* ---------- Zeitdiagramm ---------- */
const QTY = { h: ['Height', 'ft', h => h.p[1] / FT], kt: ['Speed', 'kt', h => h.kt], n: ['Load factor', 'g', h => h.n], a: ['Angle of attack', '°', h => h.a], th: ['Pitch', '°', h => h.th], ph: ['Bank', '°', h => h.ph] };
function drawChart(cvs, sims, q) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return; const H = Math.round(W * 0.56);
  if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), D = QTY[q], all = sims.map(s => s.hist);
  const t1 = Math.max(20, ...all.map(h => h.length ? h[h.length - 1].t : 0)), v = all.flat().map(D[2]); let lo = Math.min(...v), hi = Math.max(...v); const min = { h: 1500, kt: 60, n: 2, a: 14, th: 30, ph: 60 }[q]; if (hi - lo < min) { const m = (hi + lo) / 2; lo = m - min / 2; hi = m + min / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
  const L = q === 'h' ? 52 : 38, R = 10, Tp = 24, B = 24, X = t => L + t / t1 * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp); g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle';
  for (let u = y0; u <= y1 + 1e-6; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(q === 'h' ? fmt(u) : neg(+u.toFixed(1)), L - 6, Y(u)); }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'center'; const ts = t1 > 42 ? 10 : 5; for (let t = 0; t <= t1; t += ts) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  sims.forEach((s, i) => { g.lineWidth = 2.6; g.lineJoin = 'round'; let pv = null, pc = ''; s.hist.forEach((h, j) => { const u = D[2](h), x = X(h.t), y = Y(u), c = sims.length > 1 ? TCOL[i] : isDark() ? '#6ea8ff' : '#1d6fe0'; if (pv && !(q === 'ph' && Math.abs(u - pv[2]) > 180)) { if (pc !== c || j === 1) { if (pc) g.stroke(); g.strokeStyle = c; g.beginPath(); g.moveTo(pv[0], pv[1]); pc = c; } g.lineTo(x, y); } else if (pc) { g.stroke(); pc = ''; } pv = [x, y, u]; }); if (pc) g.stroke(); });
}
