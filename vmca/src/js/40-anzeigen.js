// Anzeigen: PFD oben rechts (Fluglage, Fahrtband mit rotem VMCA-Strich und Überziehen, Kugel, Höhe, Kurs), darunter Seitenruder in Prozent und die
// VMCA für die Bedingungen dieses Augenblicks, dazu die zwei Diagramme im Menü.
const pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
const PC = { sky: '#1f7fd6', gnd: '#7a4a1e', grn: '#2fe36a', amb: '#ffb020', red: '#ff3b3b', yel: '#ffe14a', bg: '#0a0e14', tape: '#3a4452' };
function drawPfd(s) {
  const cw = pfdCv.clientWidth; if (!cw) return; const dp = Math.min(2.5, devicePixelRatio || 1), W = 300, H = 262, px = Math.round(cw * dp);
  if (pfdCv.width !== px) { pfdCv.width = px; pfdCv.height = Math.round(px * H / W); }
  const g = pfdG, k = pfdCv.width / W, cx = 150, cy = 124, R = 76, pd = 2.7, th = s.th / DEG, ph = s.ph, h = s.pos[1], F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; }; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = PC.bg; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.moveTo(cx - R, cy - 52); g.quadraticCurveTo(cx, cy - R - 34, cx + R, cy - 52); g.lineTo(cx + R, cy + 52); g.quadraticCurveTo(cx, cy + R + 34, cx - R, cy + 52); g.closePath(); g.clip();
  g.translate(cx, cy); g.rotate(-ph); const y0 = clamp(th, -85, 85) * pd, yh = clamp(y0, -66, 66); g.fillStyle = PC.sky; g.fillRect(-200, -400 + yh, 400, 400); g.fillStyle = PC.gnd; g.fillRect(-200, yh, 400, 400); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-200, yh); g.lineTo(200, yh); g.stroke();
  g.fillStyle = '#fff'; F(700, 9); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let p = -60; p <= 60; p += 5) { if (!p) continue; const y = y0 - p * pd; if (Math.abs(y) > R - 6) continue; const w = p % 10 === 0 ? 20 : 10; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.lineWidth = 1.2; g.stroke(); if (p % 10 === 0) { g.fillText(Math.abs(p), -w - 9, y); g.fillText(Math.abs(p), w + 9, y); } } g.restore();
  g.save(); g.translate(cx, cy); g.strokeStyle = '#fff'; g.lineWidth = 1.5; for (const a of [-45, -30, -20, -10, -5, 0, 5, 10, 20, 30, 45]) { const t = a * DEG, r1 = R + 6, r2 = r1 + (a % 30 === 0 ? 9 : 5); g.beginPath(); g.moveTo(Math.sin(t) * r1, -Math.cos(t) * r1); g.lineTo(Math.sin(t) * r2, -Math.cos(t) * r2); g.stroke(); }
  g.rotate(-ph); g.fillStyle = Math.abs(ph) > 45 * DEG ? PC.amb : PC.yel; g.beginPath(); g.moveTo(0, -R - 5); g.lineTo(-6, -R + 6); g.lineTo(6, -R + 6); g.fill(); g.restore();
  g.fillStyle = '#000'; g.strokeStyle = PC.yel; g.lineWidth = 1.5; const box = (x, y, w, q) => { g.fillRect(x, y, w, q); g.strokeRect(x, y, w, q); }; box(cx - 58, cy - 2.5, 30, 5); box(cx + 28, cy - 2.5, 30, 5); box(cx - 2.5, cy - 2.5, 5, 5);
  // Fahrtband: rot gestreift unter dem Überziehen, roter Strich = veröffentlichte VMCA, blauer Strich = VYSE der DA42
  const tx = 8, tw = 44, tt = cy - 82, tb = cy + 82, ky = 2.1, vy = v => cy - (v - s.kt) * ky; g.fillStyle = PC.tape; g.fillRect(tx, tt, tw, tb - tt); g.save(); g.beginPath(); g.rect(tx - 2, tt, tw + 22, tb - tt); g.clip(); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 1.2; F(600, 10); g.textAlign = 'right';
  for (let v = Math.max(20, Math.ceil((s.kt - 40) / 10) * 10); v < s.kt + 41; v += 10) { g.beginPath(); g.moveTo(tx + tw - 5, vy(v)); g.lineTo(tx + tw, vy(v)); g.stroke(); g.fillText(v, tx + tw - 8, vy(v)); }
  const bx = tx + tw + 1; if (!s.ground) { const ya = Math.max(tt, vy(s.vs)); g.fillStyle = '#000'; g.fillRect(bx, ya, 7, tb - ya); g.fillStyle = PC.red; for (let y = Math.ceil(ya / 6) * 6; y < tb; y += 6) g.fillRect(bx, y, 7, 3); }
  const mk = (v, c, t) => { const y = vy(v); g.fillStyle = c; g.fillRect(tx + tw - 13, y - 1.7, 26, 3.4); }; mk(PUB[s.ac], PC.red); if (s.A.vyse) mk(s.A.vyse, '#4aa3ff');
  g.restore(); g.fillStyle = '#000'; g.fillRect(tx - 5, cy - 9, 38, 18); g.strokeStyle = PC.yel; g.lineWidth = 1.2; g.strokeRect(tx - 5, cy - 9, 38, 18); g.fillStyle = !s.ground && s.kt < PUB[s.ac] ? PC.red : PC.grn; F(700, 12.5); g.textAlign = 'center'; g.fillText(Math.round(s.kt), tx + 14, cy + 0.5);
  // Höhe und Steigrate
  const ax = 244, aw = 42, ft = (h - s.A.ha) / FT; g.fillStyle = PC.tape; g.fillRect(ax, tt, aw, tb - tt); g.save(); g.beginPath(); g.rect(ax, tt, aw, tb - tt); g.clip(); g.strokeStyle = g.fillStyle = '#fff'; F(600, 9.5); g.textAlign = 'left'; g.lineWidth = 1.2;
  for (let a = Math.ceil((ft - 600) / 100) * 100; a < ft + 600; a += 100) { const y = cy - (a - ft) * 0.16; if (a < 0) continue; g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + 5, y); g.stroke(); if (a % 500 === 0) g.fillText(fmt(a), ax + 8, y); } g.restore();
  g.fillStyle = '#000'; g.fillRect(ax - 6, cy - 9, 56, 18); g.strokeRect(ax - 6, cy - 9, 56, 18); g.fillStyle = PC.grn; F(700, 11.5); g.textAlign = 'center'; g.fillText(fmt(Math.max(0, Math.round(ft / 10) * 10)), ax + 22, cy + 0.5);
  if (S.mode === 'fly') { const vs = Math.round(s.vv / FT * 60 / 10) * 10; F(700, 11); g.fillStyle = vs < -500 ? PC.amb : PC.grn; g.textAlign = 'right'; g.fillText((vs > 0 ? '+' : '') + fmt(vs), 292, tb + 13); g.fillStyle = '#9fb0c6'; F(600, 9); g.fillText('ft/min', 292, tb + 25); }
  // Kugel: rutscht zur tieferen Seite, wenn das Gewicht einen Seitenanteil hat, der nicht von der Luft kommt
  const bw = 96, by = H - 17, bl = clamp(-(s.beta0 || 0) / 0.11, -1, 1); g.fillStyle = '#e9edf2'; g.beginPath(); if (g.roundRect) g.roundRect(cx - bw / 2, by - 8, bw, 16, 8); else g.rect(cx - bw / 2, by - 8, bw, 16); g.fill(); g.fillStyle = '#10161f'; g.beginPath(); g.arc(cx + bl * (bw / 2 - 9), by, 6.8, 0, TAU); g.fill(); g.strokeStyle = '#10161f'; g.lineWidth = 1.6; for (const q of [-8.5, 8.5]) { g.beginPath(); g.moveTo(cx + q, by - 8); g.lineTo(cx + q, by + 8); g.stroke(); }
  // Kurs: Abweichung vom alten Kurs
  const off = Math.round(s.psi / DEG); F(700, 11); g.textAlign = 'left'; g.fillStyle = Math.abs(off) > 20 ? PC.red : Math.abs(off) > 6 ? PC.amb : PC.grn; g.fillText('HDG ' + String((270 + off + 720) % 360 || 360).padStart(3, '0'), 8, tb + 13);
  // Triebwerke
  F(700, 9.5); [0, 1].forEach(i => { const x = i ? 214 : 82, y = tb + 24, w = 40, f = clamp(s.thr[i] / Math.max(1, thrOf(s.A, 1, s.V, h)), 0, 1); g.fillStyle = '#26303f'; g.fillRect(x - w / 2, y, w, 6); g.fillStyle = s.dead[i] ? PC.red : PC.grn; g.fillRect(x - w / 2, y, w * f, 6); g.textAlign = 'center'; g.fillText(s.dead[i] ? 'FAIL ' + (i ? 'R' : 'L') : 'ENG ' + (i ? 'R' : 'L'), x, y - 6); });
}
// Unter dem PFD: Ruder und VMCA
let vmcV = 0, vmcT = -1e9, vmcK = '';
function vmcaNow(s, now) { const k = S.mode + S.scn + s.ac + s.dead; if (S.mode === 'bal') { vmcV = s.vmc; vmcK = k; return vmcV; } if (now - vmcT > 90 || k !== vmcK) { const v = s.ground ? 0 : vmcNow(s); vmcV = k !== vmcK || !vmcV || !v ? v : lerp(vmcV, v, 0.35); vmcT = now; vmcK = k; } return vmcV; }
function subHtml(s, now) {
  const u = Math.abs(s.dr) / s.A.drMax, c = u > 0.985 ? '#ff3b47' : u > 0.8 ? '#ffb020' : '#2f8bff', v = vmcaNow(s, now), sg = s.dr < 0 ? 'left' : 'right';
  const bar = `<div class="rub"><u></u><i style="${s.dr < 0 ? 'right' : 'left'}:50%;width:${(u * 50).toFixed(1)}%;background:${c}"></i></div><p><b>Rudder ${Math.round(u * 100)} % ${u > 0.02 ? sg : ''}</b></p>`;
  if (S.mode === 'fly' && S.scn === 'gnd') return bar + `<p><b style="color:${Math.abs(s.pos[2]) > 9.14 ? '#ff8a92' : '#fff'}">Off centreline ${Math.round(Math.abs(s.pos[2]) / FT)} ft</b><small>limit 30 ft</small></p>`;
  if (!v) return bar + '<small>Both engines running</small>'; const bad = s.kt < v - 0.5;
  return bar + `<p class="big"><b style="color:${bad ? '#ff8a92' : '#fff'}">${S.scn === 'ga' && S.mode === 'fly' ? 'VMCL' : 'VMCA'} now ${Math.round(v)} kt</b><small>red line ${PUB[s.ac]} kt</small></p>`;
}

/* ---------- Diagramme ---------- */
function plot(cvs, ratio) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return null; const H = Math.round(W * ratio); if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const cs = getComputedStyle(document.documentElement); return { g, W, H, mu: cs.getPropertyValue('--ar-muted').trim(), gr: cs.getPropertyValue('--ar-border').trim(), tx: cs.getPropertyValue('--ar-text').trim() };
}
const QTY = { kt: ['Speed', 'kt', h => h.kt, 40], psi: ['Heading change', '°', h => h.psi, 30], ph: ['Bank', '°', h => h.ph, 20], ped: ['Rudder', '%', h => h.ped, 100], h: ['Height', 'ft', h => h.h, 300] };
function axes(P, L, R, Tp, B, y0, y1, st, Y, f) { const { g, W, mu, gr } = P; g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle'; for (let u = y0; u <= y1 + 1e-6; u += st) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(u)); g.lineTo(W - R, Y(u)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(f ? f(u) : neg(+u.toFixed(1)), L - 6, Y(u)); } }
function drawChart(cvs, s, q) {
  const P = plot(cvs, 0.56); if (!P) return; const { g, W, H, mu } = P, D = QTY[q], A = s.hist, t1 = Math.max(20, A.length ? A[A.length - 1].t : 0), v = A.map(D[2]); let lo = Math.min(...v), hi = Math.max(...v); if (q === 'ped') { lo = Math.min(lo, 0); hi = Math.max(hi, 0); } if (hi - lo < D[3]) { const m = (hi + lo) / 2; lo = m - D[3] / 2; hi = m + D[3] / 2; }
  const raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st, L = 46, R = 10, Tp = 24, B = 24, X = t => L + t / t1 * (W - L - R), Y = u => H - B - (u - y0) / (y1 - y0) * (H - B - Tp); axes(P, L, R, Tp, B, y0, y1, st, Y, u => fmt(u));
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'center'; for (let t = 0; t <= t1; t += t1 > 42 ? 10 : 5) g.fillText(t + ' s', clamp(X(t), L + 6, W - 16), H - 9);
  const ln = (y, c) => { if (y < y0 || y > y1) return; g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(L, Y(y)); g.lineTo(W - R, Y(y)); g.stroke(); g.setLineDash([]); }; if (q === 'kt') ln(PUB[s.ac], '#e0364b');
  g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = isDark() ? '#6ea8ff' : '#1d6fe0'; g.beginPath(); A.forEach((h, i) => { const x = X(h.t), y = Y(D[2](h)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
}
// VMCA und Überziehfahrt über einer Bedingung; rot die Fläche, in der volles Ruder nicht reicht
const XV = { bank: ['Bank', '°', -5, 5, 1], h: ['Altitude', 'ft', 0, 20000, 5000], lv: ['Thrust', '%', 0.3, 1, 0.1], cg: ['Centre of gravity', '', -1, 1, 1], m: ['Mass', 't', 0, 1, 0.25] };
function drawVmc(cvs) {
  const P = plot(cvs, 0.7); if (!P) return; const { g, W, H, mu, tx } = P, A = AC[BAL.ac], D = XV[BAL.x], rx = BAL.x === 'm' ? [A.m0, A.m1] : [D[2], D[3]], N = 24, L = 38, R = 10, Tp = 24, B = 26, c0 = balCfg(), pts = [...Array(N + 1)].map((_, i) => { const x = lerp(rx[0], rx[1], i / N), c = Object.assign({}, c0, { [BAL.x]: x }); return { x, v: vmc(c), s: vStall(A, c.conf, c.m, 1 / Math.cos(c.bank * DEG)) }; }), jet = A.jet, y0 = jet ? 60 : 40, y1 = jet ? 160 : 110, X = x => L + (x - rx[0]) / (rx[1] - rx[0]) * (W - L - R), Y = u => H - B - (clamp(u, y0, y1) - y0) / (y1 - y0) * (H - B - Tp);
  axes(P, L, R, Tp, B, y0, y1, jet ? 20 : 10, Y); g.fillStyle = mu; g.textAlign = 'left'; g.fillText('Speed (kt)', 6, 10); g.textAlign = 'center';
  const f = { bank: x => neg(Math.round(x)) + '°', h: x => fmt(x), lv: x => Math.round(x * 100) + ' %', cg: x => x < -0.5 ? 'forward' : x > 0.5 ? 'aft' : 'mid', m: x => jet ? Math.round(x / 1000) + ' t' : fmt(Math.round(x / 10) * 10) + ' kg' }[BAL.x], nT = BAL.x === 'cg' ? 2 : BAL.x === 'bank' ? 5 : 4; for (let i = 0; i <= nT; i++) { const x = lerp(rx[0], rx[1], i / nT); if (BAL.x === 'bank') { const b = -5 + i * 2; g.fillText(neg(b) + '°', X(b), H - 10); } else g.fillText(f(x), clamp(X(x), L + 14, W - 26), H - 10); }
  g.fillStyle = 'rgba(224,54,75,.16)'; g.beginPath(); g.moveTo(X(rx[0]), Y(y0)); pts.forEach(p => g.lineTo(X(p.x), Y(p.v))); g.lineTo(X(rx[1]), Y(y0)); g.fill();
  const ln = (k, c, d) => { g.strokeStyle = c; g.lineWidth = 2.8; g.setLineDash(d || []); g.beginPath(); pts.forEach((p, i) => { if (i) g.lineTo(X(p.x), Y(p[k])); else g.moveTo(X(p.x), Y(p[k])); }); g.stroke(); g.setLineDash([]); }; ln('v', '#e0364b'); ln('s', isDark() ? '#b9c6d8' : '#5a6b80', [6, 5]);
  const px = X(clamp(BAL[BAL.x], rx[0], rx[1])), py = Y(BAL.kt); g.fillStyle = isDark() ? '#6ea8ff' : '#1d6fe0'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 6.5, 0, TAU); g.fill(); g.stroke();
}
