// Anzeigen: PFD oben rechts mit den Zahlen der gewählten Quelle (sie können falsch sein), darunter die drei Fahrten nebeneinander
// und die Wahrheit, dazu das Zeitdiagramm im Menü. Die Fluglage kommt von den Kreiseln und stimmt immer.
const pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
const PC = { sky: '#1f7fd6', gnd: '#7a4a1e', grn: '#2fe36a', amb: '#ffb020', red: '#ff3b3b', yel: '#ffe14a', mag: '#ff6be0', cy: '#4fd8ff', bg: '#0a0e14', tape: '#3a4452' };
function drawPfd(s, now) {
  const cw = pfdCv.clientWidth; if (!cw) return; const dp = Math.min(2.5, devicePixelRatio || 1), W = 300, H = 268, px = Math.round(cw * dp);
  if (pfdCv.width !== px) { pfdCv.width = px; pfdCv.height = Math.round(px * H / W); }
  const y_ = s.air.sys[s.src || 0], vmo = vmoAt(y_.h), g = pfdG, k = pfdCv.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = PC.bg; g.fillRect(0, 0, W, H);
  const cx = 150, cy = 142, R = 76, pd = 2.5, th = s.th / DEG, ph = s.ph, h = y_.h, F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; };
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
  const tt = cy - 82, tb = cy + 82;
  // Fahrtband; unter 30 kt meldet der Rechner keine Fahrt mehr: rotes SPD
  if (y_.flag) { g.strokeStyle = PC.red; g.lineWidth = 1.5; g.strokeRect(8, cy - 82, 44, 164); g.fillStyle = PC.red; F(800, 17); g.textAlign = 'center'; g.fillText('SPD', 30, cy); }
  else {
  const tx = 8, tw = 44, ky = 1.7, vy = v => cy - (v - y_.kt) * ky; g.fillStyle = PC.tape; g.fillRect(tx, tt, tw, tb - tt);
  g.save(); g.beginPath(); g.rect(tx - 2, tt, tw + 20, tb - tt); g.clip(); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 1.2; F(600, 10); g.textAlign = 'right';
  for (let v = Math.max(30, Math.ceil((y_.kt - 50) / 10) * 10); v < y_.kt + 50; v += 10) { g.beginPath(); g.moveTo(tx + tw - 5, vy(v)); g.lineTo(tx + tw, vy(v)); g.stroke(); if (v % 20 === 0) g.fillText(v, tx + tw - 8, vy(v)); }
  const sp = speeds(s.conf, Math.max(0, h), clamp(s.n, 0.3, 2.5)), bx = tx + tw + 1, stripe = (a, b) => { const ya = Math.max(tt, Math.min(a, b)), yb = Math.min(tb, Math.max(a, b)); if (yb <= ya) return; g.fillStyle = '#000'; g.fillRect(bx, ya, 7, yb - ya); g.fillStyle = PC.red; for (let y = Math.floor(ya / 6) * 6; y < yb; y += 6) { const a1 = Math.max(ya, y), b1 = Math.min(yb, y + 3); if (b1 > a1) g.fillRect(bx, a1, 7, b1 - a1); } };
  stripe(vy(vmo), tt - 300); g.strokeStyle = PC.amb; g.lineWidth = 2; if (sp.vls > sp.vsw) { g.beginPath(); g.moveTo(bx + 1, vy(sp.vls)); g.lineTo(bx + 6, vy(sp.vls)); g.lineTo(bx + 6, vy(sp.vsw)); g.stroke(); } stripe(vy(sp.vsw), tb + 300);
  // Fahrttendenz: 10 Sekunden voraus
  const tr = clamp(y_.vd / KT * 10, -46, 46); if (Math.abs(tr) > 3) { const y = cy - tr * ky; g.strokeStyle = PC.yel; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + tw - 1, cy); g.lineTo(tx + tw - 1, y); g.moveTo(tx + tw - 5, y + (tr > 0 ? 6 : -6)); g.lineTo(tx + tw - 1, y); g.lineTo(tx + tw + 3, y + (tr > 0 ? 6 : -6)); g.stroke(); }
  g.restore(); g.fillStyle = PC.yel; g.beginPath(); g.moveTo(tx + tw - 1, cy); g.lineTo(tx + tw + 10, cy - 5); g.lineTo(tx + tw + 10, cy + 5); g.fill();
  g.fillStyle = '#000'; g.fillRect(tx - 5, cy - 9, 38, 18); g.strokeStyle = PC.yel; g.lineWidth = 1.2; g.strokeRect(tx - 5, cy - 9, 38, 18); g.fillStyle = y_.kt > vmo + 3 || y_.kt < sp.vsw ? PC.red : PC.grn; F(700, 12.5); g.textAlign = 'center'; g.fillText(Math.round(y_.kt), tx + 14, cy + 0.5);
  if (y_.M > 0.5) { g.fillStyle = PC.grn; F(700, 11); g.fillText('M .' + String(Math.round(y_.M * 100)).padStart(2, '0'), 32, tb + 13); }
  }
  // Höhenband und Steigrate
  const ax = 244, aw = 42, ft = h / FT; g.fillStyle = PC.tape; g.fillRect(ax, tt, aw, tb - tt); g.save(); g.beginPath(); g.rect(ax, tt, aw, tb - tt); g.clip(); g.strokeStyle = g.fillStyle = '#fff'; F(600, 9.5); g.textAlign = 'left'; g.lineWidth = 1.2;
  for (let a = Math.ceil((ft - 600) / 100) * 100; a < ft + 600; a += 100) { const y = cy - (a - ft) * 0.16; g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + 5, y); g.stroke(); if (a % 500 === 0) g.fillText(String(Math.round(a / 100)).padStart(3, '0'), ax + 9, y); } g.restore();
  g.fillStyle = '#000'; g.fillRect(ax - 6, cy - 9, 58, 18); g.strokeStyle = PC.yel; g.lineWidth = 1.2; g.strokeRect(ax - 6, cy - 9, 56, 18); g.fillStyle = PC.grn; F(700, 11.5); g.textAlign = 'center'; g.fillText(String(Math.round(ft / 10) * 10), ax + 22, cy + 0.5);
  const vs = Math.round(y_.vv / FT * 60 / 100) * 100; F(700, 11); g.fillStyle = Math.abs(vs) > 6000 ? PC.amb : PC.grn; g.textAlign = 'right'; g.fillText((vs > 0 ? '+' : '') + fmt(vs), 292, tb + 13); g.fillStyle = '#9fb0c6'; F(600, 9); g.fillText('ft/min', 292, tb + 25);
  // Kopfzeile: Schub, Quelle, Automatik. Darunter Warnungen
  F(700, 11); g.textAlign = 'center'; g.fillStyle = s.athr ? PC.grn : '#fff'; g.fillText(s.roll ? (s.roll.st === 'stop' ? 'REVERSE' : 'MAN TOGA') : s.athr ? (SCN[s.scn].auto && SCN[s.scn].auto.m === 'climb' ? 'THR CLB' : 'SPEED') : s.lever > 0.95 ? 'MAN TOGA' : s.lever < 0.03 ? 'THR IDLE' : 'MAN THR', 42, 14);
  g.strokeStyle = '#5a6472'; g.lineWidth = 1; g.beginPath(); g.moveTo(84, 4); g.lineTo(84, 24); g.moveTo(216, 4); g.lineTo(216, 24); g.stroke(); g.fillStyle = s.ap ? '#fff' : PC.amb; g.fillText(s.ap ? 'AP1 · A/THR' : 'AP OFF', 258, 14);
  const q = SRC[s.src || 0]; g.fillStyle = q.c; g.beginPath(); g.arc(cx - 47, 14, 4, 0, TAU); g.fill(); g.fillStyle = '#e8eef7'; g.fillText((s.src === 2 ? 'CAPT on ' + q.adr : q.s + ' · ' + q.adr), cx + 5, 14);
  if (s.a > s.cf.sw * DEG && !s.roll && s.law !== 'normal' && (!S.play || now % 700 < 480)) { F(800, 19); const w = 128; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx - w / 2, cy - 46, w, 24); g.fillStyle = PC.red; g.fillText('STALL  STALL', cx, cy - 34); }
  else if (!y_.flag && y_.kt > vmo + 4 && (!S.play || now % 700 < 480)) { F(800, 15); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx - 52, cy - 46, 104, 22); g.fillStyle = PC.red; g.fillText('OVERSPEED', cx, cy - 34); }
  const N = n1Of(s.lever); F(600, 10); g.fillStyle = '#9fb0c6'; g.textAlign = 'left'; g.fillText('PITCH', 80, tb + 14); F(700, 12); g.fillStyle = PC.grn; g.fillText(neg((s.th / DEG).toFixed(1)) + '°', 114, tb + 14); g.fillStyle = '#9fb0c6'; F(600, 10); g.fillText('N1', 164, tb + 14); F(700, 12); g.fillStyle = PC.grn; g.fillText(N.toFixed(0) + ' %', 180, tb + 14);
}
// Unter dem PFD: drei Quellen nebeneinander, dazu die wahre Fahrt, die im Flugzeug niemand sieht
function subHtml(s) {
  const A = s.air, V_ = A.vote, r = SRC.map((q, i) => { const y = A.sys[i], bad = S.truth && Math.abs(y.kt - s.kt) > 14; return `<i style="--c:${q.c}"><small>${q.s}</small><b class="${bad ? 'bad' : ''}">${y.flag ? '---' : Math.round(y.kt)}</b></i>`; }).join('');
  const alt = A.sys.some(y => y.st !== 'ok'), ra = (s.pos[1] - GH) / FT;
  return `<div class="tri3">${r}</div>` + (S.truth ? `<p class="tru"><span>Real speed</span><b>${Math.round(s.kt)} kt</b></p>` : '') + (alt || s.scn === 'static' ? `<p><span>GPS height</span><b>${fmt(Math.round(s.pos[1] / FT / 10) * 10)} ft</b></p>` + (ra < 2500 ? `<p class="rad"><span>Radio altimeter</span><b>${fmt(Math.round(ra / 10) * 10)} ft</b></p>` : '') : '') +
    (V_.dis ? '<small class="ec">NAV ADR DISAGREE</small>' : V_.out >= 0 && s.scn !== 'free' ? `<small class="ec">Computers reject ${SRC[V_.out].adr}</small>` : '');
}

/* ---------- Zeitdiagramm ---------- */
const QTY = { h: ['Height', 'ft', h => h.p[1] / FT], kt: ['Speed', 'kt', h => h.kt], a: ['Angle of attack', '°', h => h.a], th: ['Pitch', '°', h => h.th], n1: ['N1', '%', h => h.n1] };
function drawChart(cvs, sims, q) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return; const H = Math.round(W * 0.56);
  if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), D = QTY[q], all = sims.map(s => s.hist);
  const t1 = Math.max(20, ...all.map(h => h.length ? h[h.length - 1].t : 0)), v = all.flat().map(D[2]), three = sims.length === 1 && q === 'kt', dash = sims.length === 1 && q === 'h'; if (three) all.flat().forEach(h => h.i.forEach(k => v.push(k))); if (dash) all.flat().forEach(h => v.push(h.ih / FT)); let lo = Math.min(...v), hi = Math.max(...v); const min = { h: 1500, kt: 60, a: 14, th: 20, n1: 60 }[q]; if (hi - lo < min) { const m = (hi + lo) / 2; lo = m - min / 2; hi = m + min / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
  const L = q === 'h' ? 52 : 38, R = 10, Tp = 24, B = 24, X = t => L + t / t1 * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp); g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle';
  for (let u = y0; u <= y1 + 1e-6; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(q === 'h' ? fmt(u) : neg(+u.toFixed(1)), L - 6, Y(u)); }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'center'; const ts = [5, 10, 20, 30, 60, 120, 300].find(k => t1 / k <= 6) || 600; for (let t = 0; t <= t1; t += ts) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  if (three || dash) (three ? [2, 1, 0] : [0]).forEach(i => { g.strokeStyle = SRC[i].c; g.lineWidth = 1.8; g.setLineDash([6, 4]); g.beginPath(); sims[0].hist.forEach((h, j) => { const x = X(h.t), y = Y(three ? h.i[i] : h.ih / FT); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); });
  sims.forEach((s, i) => { g.lineWidth = 2.6; g.lineJoin = 'round'; let pv = null, pc = ''; s.hist.forEach((h, j) => { const u = D[2](h), x = X(h.t), y = Y(u), c = sims.length > 1 ? TCOL[i] : TRUE_C; if (pv) { if (pc !== c || j === 1) { if (pc) g.stroke(); g.strokeStyle = c; g.beginPath(); g.moveTo(pv[0], pv[1]); pc = c; } g.lineTo(x, y); } else if (pc) { g.stroke(); pc = ''; } pv = [x, y, u]; }); if (pc) g.stroke(); });
}
