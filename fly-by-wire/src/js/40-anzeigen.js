// Anzeigen: PFD mit Schutzgrenzen (grün «=» oder bernstein «×»), Fahrtband mit VLS, α prot, α max oder VSW, Trimmhinweis,
// ECAM-Zeilen, und das Zeitdiagramm im Menü. Alles auf Canvas.
const pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
const PC = { sky: '#1f7fd6', gnd: '#7a4a1e', grn: '#2fe36a', amb: '#ffb020', red: '#ff3b3b', yel: '#ffe14a', mag: '#ff6be0', cy: '#4fd8ff', bg: '#0a0e14', tape: '#3a4452' };
function drawPfd(s) {
  const cw = pfdCv.clientWidth; if (!cw) return; const dp = Math.min(2.5, devicePixelRatio || 1), W = 300, H = 268, px = Math.round(cw * dp);
  if (pfdCv.width !== px) { pfdCv.width = px; pfdCv.height = Math.round(px * H / W); }
  const g = pfdG, k = pfdCv.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = PC.bg; g.fillRect(0, 0, W, H);
  const L = s.L || lawNow(s), nor = L === 'normal', cx = 150, cy = 142, R = 76, pd = 2.5, th = s.th / DEG, ph = s.ph;
  const F = (w, z) => { g.font = `${w} ${z}px ${FONT}`; };
  g.save(); g.beginPath(); g.moveTo(cx - R, cy - 52); g.quadraticCurveTo(cx, cy - R - 34, cx + R, cy - 52); g.lineTo(cx + R, cy + 52); g.quadraticCurveTo(cx, cy + R + 34, cx - R, cy + 52); g.closePath(); g.clip();
  g.translate(cx, cy); g.rotate(-ph); const y0 = clamp(th, -70, 70) * pd;
  g.fillStyle = PC.sky; g.fillRect(-200, -400 + y0, 400, 400); g.fillStyle = PC.gnd; g.fillRect(-200, y0, 400, 400); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-200, y0); g.lineTo(200, y0); g.stroke();
  g.fillStyle = '#fff'; F(700, 9); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let p = -80; p <= 80; p += 2.5) { if (!p) continue; const y = y0 - p * pd; if (Math.abs(y) > R) continue; const w = p % 10 === 0 ? 20 : p % 5 === 0 ? 11 : 5; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.lineWidth = 1.2; g.stroke(); if (p % 10 === 0) { g.fillText(Math.abs(p), -w - 9, y); g.fillText(Math.abs(p), w + 9, y); } }
  // Pitch-Grenzen +30° und −15°
  const mark = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a || 0); g.lineWidth = 2; if (nor) { g.strokeStyle = PC.grn; g.beginPath(); g.moveTo(-7, -2.2); g.lineTo(7, -2.2); g.moveTo(-7, 2.2); g.lineTo(7, 2.2); g.stroke(); } else { g.strokeStyle = PC.amb; g.beginPath(); g.moveTo(-4.5, -4.5); g.lineTo(4.5, 4.5); g.moveTo(4.5, -4.5); g.lineTo(-4.5, 4.5); g.stroke(); } g.restore(); };
  const thU = CF[s.conf].th; for (const p of [thU, -15]) for (const x of [-38, 38]) mark(x, y0 - p * pd);
  g.restore();
  // Querlage: Skala, Zeiger, Grenzen bei 67°
  g.save(); g.translate(cx, cy); g.strokeStyle = '#fff'; g.lineWidth = 1.5;
  for (const a of [-45, -30, -20, -10, 0, 10, 20, 30, 45]) { const t = a * DEG, r1 = R + 6, r2 = r1 + (a % 30 === 0 ? 9 : 5); g.beginPath(); g.moveTo(Math.sin(t) * r1, -Math.cos(t) * r1); g.lineTo(Math.sin(t) * r2, -Math.cos(t) * r2); g.stroke(); }
  for (const a of [-67, 67]) { const t = a * DEG; mark(Math.sin(t) * (R + 10), -Math.cos(t) * (R + 10), t + Math.PI / 2); }
  g.rotate(-ph); g.fillStyle = PC.yel; g.beginPath(); g.moveTo(0, -R - 5); g.lineTo(-6, -R + 6); g.lineTo(6, -R + 6); g.fill(); const sl = clamp(s.b / DEG, -9, 9); g.fillRect(-7 - sl * 1.8, -R + 8, 14, 3.5); g.restore();
  // Flugzeugsymbol
  g.fillStyle = '#000'; g.strokeStyle = PC.yel; g.lineWidth = 1.5; const box = (x, y, w, h) => { g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); }; box(cx - 58, cy - 2.5, 30, 5); box(cx + 28, cy - 2.5, 30, 5); box(cx - 2.5, cy - 2.5, 5, 5);
  // Fahrtband
  const tx = 8, tw = 44, tt = cy - 82, tb = cy + 82, ky = 1.7, vy = v => cy - (v - s.kt) * ky; g.fillStyle = PC.tape; g.fillRect(tx, tt, tw, tb - tt);
  g.save(); g.beginPath(); g.rect(tx - 2, tt, tw + 20, tb - tt); g.clip(); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 1.2; F(600, 10); g.textAlign = 'right';
  for (let v = Math.max(30, Math.ceil((s.kt - 50) / 10) * 10); v < s.kt + 50; v += 10) { g.beginPath(); g.moveTo(tx + tw - 5, vy(v)); g.lineTo(tx + tw, vy(v)); g.stroke(); if (v % 20 === 0) g.fillText(v, tx + tw - 8, vy(v)); }
  const sp = speeds(CF[s.conf]), nf = Math.sqrt(clamp(s.ground ? 1 : s.n, 0.8, 2.4)), bx = tx + tw + 1, stripe = (a, b, c1, c2) => { const ya = Math.max(tt, Math.min(a, b)), yb = Math.min(tb, Math.max(a, b)); if (yb <= ya) return; g.fillStyle = c2; g.fillRect(bx, ya, 7, yb - ya); g.fillStyle = c1; for (let y = Math.floor(ya / 6) * 6; y < yb; y += 6) { const a1 = Math.max(ya, y), b1 = Math.min(yb, y + 3); if (b1 > a1) g.fillRect(bx, a1, 7, b1 - a1); } };
  const vm = s.conf === 5 ? 186 : s.conf === 2 ? 215 : s.gear ? 280 : AF.VMO; stripe(vy(vm), tt - 200, PC.red, '#000');
  g.strokeStyle = PC.amb; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 1, vy(sp.vls)); g.lineTo(bx + 6, vy(sp.vls)); g.lineTo(bx + 6, vy(nor ? sp.vprot * nf : sp.vsw * nf)); g.stroke();
  if (nor) { stripe(vy(sp.vprot * nf), vy(sp.vmax * nf), PC.amb, '#000'); const y = vy(sp.vmax * nf); g.fillStyle = PC.red; if (y < tb) g.fillRect(bx, y, 7, tb - y); }
  else if (L !== 'mech') stripe(vy(sp.vsw * nf), tb + 200, PC.red, '#000');
  if (nor && !s.ground) { g.strokeStyle = PC.grn; g.lineWidth = 2; const y = vy(vm + 6); g.beginPath(); g.moveTo(bx - 3, y - 2); g.lineTo(bx + 9, y - 2); g.moveTo(bx - 3, y + 2); g.lineTo(bx + 9, y + 2); g.stroke(); }
  g.restore(); g.fillStyle = PC.yel; g.beginPath(); g.moveTo(tx + tw - 1, cy); g.lineTo(tx + tw + 10, cy - 5); g.lineTo(tx + tw + 10, cy + 5); g.fill();
  // Höhenband
  const ax = 244, aw = 42, ft = s.pos[1] / FT - (s.elev ? s.elev / FT : 0); g.fillStyle = PC.tape; g.fillRect(ax, tt, aw, tb - tt); g.save(); g.beginPath(); g.rect(ax, tt, aw, tb - tt); g.clip(); g.strokeStyle = g.fillStyle = '#fff'; F(600, 9.5); g.textAlign = 'left'; g.lineWidth = 1.2;
  for (let a = Math.ceil((ft - 600) / 100) * 100; a < ft + 600; a += 100) { const y = cy - (a - ft) * 0.16; g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + 5, y); g.stroke(); if (a % 500 === 0) g.fillText(String(Math.round(a / 100)).padStart(3, '0'), ax + 9, y); } g.restore();
  g.fillStyle = '#000'; g.fillRect(ax - 6, cy - 9, 58, 18); g.strokeStyle = PC.yel; g.lineWidth = 1.2; g.strokeRect(ax - 6, cy - 9, 56, 18); g.fillStyle = PC.grn; F(700, 11.5); g.textAlign = 'center'; g.fillText(fmt(Math.max(0, ft / 10)) .replace(',', '') * 10 , ax + 22, cy + 0.5);
  // Zeile oben: Schub, darunter Hinweise zum Gesetz
  F(700, 11); g.textBaseline = 'middle'; g.textAlign = 'center';
  const thr = s.afloor ? 'A.FLOOR' : s.ground ? 'IDLE' : s.thrMode === 'auto' ? 'SPEED' : s.thrMode === 'idle' ? 'THR IDLE' : s.thrMode === 'toga' ? 'MAN TOGA' : 'MAN THR';
  g.fillStyle = s.afloor || /MAN/.test(thr) ? '#fff' : PC.grn; g.fillText(thr, 42, 14); if (s.afloor) { g.strokeStyle = PC.amb; g.lineWidth = 1.5; g.strokeRect(10, 5, 64, 18); }
  g.strokeStyle = '#5a6472'; g.lineWidth = 1; g.beginPath(); g.moveTo(84, 4); g.lineTo(84, 24); g.stroke();
  if (L === 'direct' || L === 'abn') { g.fillStyle = PC.amb; F(800, 12.5); g.fillText('USE MAN PITCH TRIM', 188, 14); } else if (L === 'mech') { g.fillStyle = PC.red; F(800, 12.5); g.fillText('MAN PITCH TRIM ONLY', 188, 14); }
  if (s.sw && (Date.now() % 700 < 480)) { g.fillStyle = PC.red; F(800, 19); g.fillText('STALL  STALL', cx, cy - 34); }
  // unten: Lastvielfaches, Anstellwinkel, Trimmung
  F(600, 10); g.fillStyle = '#9fb0c6'; g.textAlign = 'left'; const y1 = 257; g.fillText('G', 12, y1); g.fillText('AoA', 94, y1); g.fillText('THS', 196, y1);
  const nn = s.ground ? 1 : s.n; F(700, 12); g.fillStyle = nn > 2.55 || nn < -1.05 ? PC.red : nn > 1.4 || nn < 0.7 ? PC.amb : PC.grn; g.fillText(neg(nn.toFixed(1)), 25, y1); const cf = CF[s.conf]; g.fillStyle = s.a > cf.st * DEG ? PC.red : s.a > (nor ? cf.prot - 0.3 : cf.sw) * DEG ? PC.amb : PC.grn; g.fillText(degS(s.a, 1), 119, y1);
  g.fillStyle = L === 'direct' || L === 'mech' ? PC.amb : PC.grn; g.fillText(Math.abs(s.ih).toFixed(1) + '° ' + (s.ih < -0.05 ? 'DN' : 'UP'), 221, y1);
}
// ECAM: Zeilen je nach Gesetz
function ecamHtml(s) {
  const L = s.L || lawNow(s), a = t => `<i class="a">${t}</i>`, b = t => `<i class="c">${t}</i>`;
  if (s.sw) { /* Stall-Warnung hat Vorrang im PFD */ }
  if (L === 'normal') return `<i class="g">F/CTL NORMAL LAW</i>`;
  if (L === 'mech') return a('F/CTL L+R ELEV FAULT') + `<i class="r">MAN PITCH TRIM ONLY</i>`;
  if (L === 'direct') return a('F/CTL DIRECT LAW') + a('(PROT LOST)') + b('−MAX SPEED … 320/.77') + b('−MAN PITCH TRIM … USE');
  if (L === 'abn') return a('F/CTL DIRECT LAW') + a('(PROT LOST)') + b('−MAN PITCH TRIM … USE');
  return a('F/CTL ALTN LAW') + a('(PROT LOST)') + b('−MAX SPEED … 320 KT');
}

/* ---------- Zeitdiagramm: Verlauf der letzten 20 Sekunden (Fly) oder seit dem Start (Vergleich) ---------- */
const QTY = { n: ['Load factor', 'g', h => h.n, [-2, 4], [-2, -1, 0, 1, 2, 3, 4]], a: ['Angle of attack', '°', h => h.a, [-8, 24], [-8, 0, 8, 16, 24]], th: ['Pitch', '°', h => h.th, [-45, 60], [-45, -15, 0, 30, 60]], ph: ['Bank', '°', h => h.ph, [-90, 90], [-90, -67, -33, 0, 33, 67, 90]], kt: ['Airspeed', 'kt', h => h.kt, null, null] };
const QLIM = { n: [2.5, -1], a: [11], th: [30, -15], ph: [67, 33, -33, -67], kt: [350] };
function drawChart(cvs, sims, q) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = cvs.clientWidth; if (!W) return; const H = Math.round(W * 0.58);
  if (cvs.width !== Math.round(W * dpr)) { cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px'; }
  const g = cvs.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), gr = cs.getPropertyValue('--ar-border').trim(), D = QTY[q];
  const all = sims.map(s => s.hist), t1 = Math.max(20, ...all.map(h => h.length ? h[h.length - 1].t : 0)), t0 = t1 - 20;
  let [y0, y1] = D[3] || [0, 1], yt = D[4]; if (!D[3]) { const v = all.flat().filter(h => h.t >= t0).map(D[2]); y0 = Math.floor((Math.min(200, ...v) - 8) / 20) * 20; y1 = Math.ceil((Math.max(260, ...v) + 8) / 20) * 20; const st = y1 - y0 > 160 ? 40 : 20; yt = []; for (let v2 = y0; v2 <= y1; v2 += st) yt.push(v2); }
  const L = 40, R = 10, Tp = 24, B = 24, X = t => L + (t - t0) / 20 * (W - L - R), Y = v => H - B - (clamp(v, y0, y1) - y0) / (y1 - y0) * (H - B - Tp);
  g.font = `500 11.5px ${FONT}`; g.lineWidth = 1; g.textBaseline = 'middle';
  for (const v of yt) { g.strokeStyle = gr; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = mu; g.textAlign = 'right'; g.fillText(neg(v), L - 6, Y(v)); }
  for (const v of QLIM[q]) if (v > y0 && v < y1) { g.strokeStyle = '#16a34a'; g.globalAlpha = 0.75; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  g.fillStyle = mu; g.textAlign = 'left'; g.fillText(D[0] + ' (' + D[1] + ')', 6, 10); g.textAlign = 'right'; g.fillText('green: limits of normal law', W - R, 10); g.textAlign = 'center'; for (let t = Math.ceil(t0 / 5) * 5; t <= t1; t += 5) g.fillText(Math.round(t) + ' s', clamp(X(t), L + 8, W - 16), H - 9);
  sims.forEach(s => { const c = LAWC[s.law === 'altnp' ? 'alt' : s.law]; g.strokeStyle = c; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); let on = false, pv = 0; s.hist.forEach(h => { if (h.t < t0) return; const v = D[2](h); if (on && !(q === 'ph' && Math.abs(v - pv) > 180)) g.lineTo(X(h.t), Y(v)); else g.moveTo(X(h.t), Y(v)); on = true; pv = v; }); g.stroke(); });
}
