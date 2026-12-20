// Anzeigen: Höhenmesser (Trommel-Zeiger: ein Zeiger für die Hunderter, Zählwerk für die Tausender, Fenster mit der
// Einstellung in hPa), drei Höhenmesser nebeneinander, Schema der Übergangsschicht und Profil des Flugs über die Alpen.
const FNT = w => w + ' Inter, system-ui, sans-serif';
function drawAltimeter(g, cx, cy, r, ind, set, o) {
  o = o || {}; const col = o.c || '#1d6fe0';
  g.save(); g.translate(cx, cy);
  // Gehäuse
  g.fillStyle = '#20262f'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.fillStyle = '#0b0e13'; g.beginPath(); g.arc(0, 0, r * 0.9, 0, TAU); g.fill();
  if (o.ring !== false) { g.strokeStyle = col; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.965, 0, TAU); g.stroke(); }
  // Skala: 0 … 9 (× 100 ft), 50 Striche
  g.strokeStyle = '#e9eef5'; g.fillStyle = '#e9eef5';
  for (let i = 0; i < 50; i++) { const a = i / 50 * TAU - Math.PI / 2, big = i % 5 === 0, r0 = r * (big ? 0.76 : 0.81); g.lineWidth = r * (big ? 0.035 : 0.016); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke(); }
  g.font = FNT('700 ' + Math.round(r * 0.16) + 'px'); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2; g.fillText(i, Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64); }
  // Zählwerk links (Tausender gross, Hunderter klein), Fenster mit der Einstellung rechts
  const v = Math.round(ind / 10) * 10, neg = v < 0, av = Math.abs(v), th = Math.floor(av / 1000), hu = Math.floor((av % 1000) / 100);
  const cx0 = -r * 0.3, bw = r * 0.5, bh = r * 0.22;
  g.fillStyle = '#e9eef5'; g.fillRect(cx0 - bw / 2, -bh / 2, bw, bh);
  g.fillStyle = '#0b0e13'; g.textAlign = 'right'; g.font = FNT('800 ' + Math.round(r * 0.17) + 'px');
  g.fillText((neg ? '−' : '') + String(th).padStart(2, '0'), cx0 + r * 0.02, 1);
  g.textAlign = 'left'; g.font = FNT('700 ' + Math.round(r * 0.12) + 'px'); g.fillText(hu + '00', cx0 + r * 0.035, 2);
  const wx = r * 0.28, ww = r * 0.34, wh = r * 0.2;
  g.fillStyle = '#e9eef5'; g.fillRect(wx - ww / 2, -wh / 2, ww, wh);
  g.fillStyle = '#0b0e13'; g.textAlign = 'center'; g.font = FNT('800 ' + Math.round(r * 0.14) + 'px');
  g.fillText(Math.abs(set - P0) < 0.01 ? '1013' : String(Math.round(set)), wx, 1);
  g.fillStyle = '#9fb0c6'; g.font = FNT('600 ' + Math.round(r * 0.1) + 'px'); g.fillText('hPa', wx, wh * 0.5 + r * 0.08);
  g.fillText('ALT · FT', 0, -r * 0.34);
  // Zeiger (Hunderter)
  const a = ((av % 1000) / 1000) * TAU * (neg ? -1 : 1) - Math.PI / 2;
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.055;
  g.beginPath(); g.moveTo(-Math.cos(a) * r * 0.16, -Math.sin(a) * r * 0.16); g.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r * 0.065, 0, TAU); g.fill();
  if (o.dim) { g.fillStyle = 'rgba(11,14,19,.35)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }
  g.restore();
}
function chartColors(dark) { return { ink: dark ? '#eaf1fb' : '#0e1b2c', mut: dark ? '#8fa0bc' : '#5a6b80', grid: dark ? '#22355a' : '#dce5f0', bg: dark ? '#0c1628' : '#ffffff' }; }
// Einstellungen: drei Höhenmesser
function drawTrio(cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, C = chartColors(isDark());
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  const pa = S.alt + paOf(S.qnh), vals = { qfe: [indOf(pa, qfeOf(S.qnh, ZRH.elev)), qfeOf(S.qnh, ZRH.elev)], qnh: [indOf(pa, S.qnh), S.qnh], std: [indOf(pa, P0), P0] };
  ['qfe', 'qnh', 'std'].forEach((k, i) => {
    const cx = W / 6 * (1 + 2 * i), r = Math.min(W / 6 - 12, H * 0.34), on = S.set === k;
    drawAltimeter(g, cx, 18 + r, r, vals[k][0], vals[k][1], { c: SETS[k].c, dim: !on });
    g.textAlign = 'center'; g.fillStyle = SETS[k].c; g.font = FNT('800 22px'); g.fillText(SETS[k].n, cx, 18 + 2 * r + 30);
    g.fillStyle = C.ink; g.font = FNT('700 19px'); g.fillText(k === 'std' ? flS(vals[k][0] / 100) : ftS(vals[k][0]), cx, 18 + 2 * r + 56);
    g.fillStyle = C.mut; g.font = FNT('500 15px'); g.fillText(k === 'qfe' ? 'height' : k === 'qnh' ? 'altitude' : 'pressure altitude', cx, 18 + 2 * r + 78);
  });
}
// Übergang: Schema der Schichten über Zürich mit dem Flugzeug
function drawLayers(cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, C = chartColors(isDark()), c = sampleAt(S.t);
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  const L = 92, R = 24, Tp = 18, B = 30, top = 12000, yv = ft => Tp + (H - Tp - B) * (1 - ft / top);
  g.font = FNT('600 15px'); g.textAlign = 'right'; g.fillStyle = C.mut; g.strokeStyle = C.grid; g.lineWidth = 1;
  for (let f = 0; f <= top; f += 2000) { const y = yv(f); g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.stroke(); g.fillText(fmt(f) + ' ft', L - 8, y + 5); }
  // Schicht
  const yA = yv(TA), yL = yv(TR.tlAlt);
  g.fillStyle = 'rgba(242,165,22,.22)'; g.fillRect(L, yL, W - L - R, yA - yL);
  g.lineWidth = 3; g.strokeStyle = '#1d6fe0'; g.beginPath(); g.moveTo(L, yA); g.lineTo(W - R, yA); g.stroke();
  g.strokeStyle = '#7c3aed'; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(L, yL); g.lineTo(W - R, yL); g.stroke(); g.setLineDash([]);
  g.textAlign = 'left'; g.font = FNT('700 16px');
  g.fillStyle = '#7c3aed'; g.fillText('Transition level ' + flS(TR.tl) + ' = ' + ftS(TR.tlAlt), L + 10, yL - 8);
  g.fillStyle = '#b45309'; g.fillText('Transition layer ' + ftS(TR.tlAlt - TA), L + 10, (yA + yL) / 2 + 6);
  g.fillStyle = '#1d6fe0'; g.fillText('Transition altitude ' + ftS(TA), L + 10, yA + 20);
  g.fillStyle = C.mut; g.font = FNT('600 15px');
  g.fillText('Flight levels (1013.25)', W - R - 190, Tp + 18); g.fillText('Altitudes (QNH ' + Math.round(TR.q) + ')', W - R - 190, yv(2400));
  // Boden Zürich
  g.fillStyle = isDark() ? '#3b4b39' : '#9fb38a'; g.fillRect(L, yv(ZRH.elev), W - L - R, yv(0) - yv(ZRH.elev));
  // Flugzeug
  if (c) { const x = W - R - 70, y = yv(Math.min(top, c.alt)); g.fillStyle = c.set === P0 ? '#7c3aed' : '#1d6fe0'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.fillStyle = C.ink; g.textAlign = 'right'; g.font = FNT('700 15px'); g.fillText(c.set === P0 ? flS(c.ind / 100) : ftS(c.ind), x - 16, y + 5); }
}
// Fehler: Profil entlang der Strecke
function drawProfile(cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, C = chartColors(isDark()), P = ER.pts;
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  const L = 74, R = 18, Tp = 20, B = 40, x0 = ERX0, x1 = ERX1, top = Math.ceil((Math.max(S.lvl, ...P.map(a => a.tru)) + 1500) / 2000) * 2000, bot = 0;
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Yf = ft => Tp + (H - Tp - B) * (1 - (ft - bot) / (top - bot));
  g.strokeStyle = C.grid; g.lineWidth = 1; g.fillStyle = C.mut; g.font = FNT('600 15px'); g.textAlign = 'right';
  for (let f = bot; f <= top; f += 2000) { const y = Yf(f); g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.stroke(); g.fillText(fmt(f), L - 8, y + 5); }
  g.textAlign = 'center';
  for (let nm = 0; nm <= 130; nm += 20) { const x = X(nm * 1.852); g.fillText(nm + ' NM', x, H - 14); }
  // Gelände
  g.fillStyle = isDark() ? '#56606f' : '#a8a29e'; g.beginPath(); g.moveTo(X(x0), Yf(0)); P.forEach(a => g.lineTo(X(a.x), Yf(a.terr))); g.lineTo(X(x1), Yf(0)); g.fill();
  // angezeigt
  g.strokeStyle = C.ink; g.globalAlpha = 0.7; g.setLineDash([9, 6]); g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(x0), Yf(S.lvl)); g.lineTo(X(x1), Yf(S.lvl)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  // wahr
  g.lineWidth = 3.4; g.strokeStyle = '#1d6fe0'; g.beginPath(); let started = false;
  for (const a of P) { if (ER.hit != null && a.x > ER.hit) break; const px = X(a.x), py = Yf(a.tru); started ? g.lineTo(px, py) : g.moveTo(px, py); started = true; }
  g.stroke();
  if (ER.hit != null) { g.fillStyle = '#e0364b'; g.beginPath(); g.arc(X(ER.hit), Yf(errAt(ER.hit).tru), 8, 0, TAU); g.fill(); }
  const c = sampleAt(S.t); if (c) { g.fillStyle = '#d6246e'; g.beginPath(); g.arc(X(c.x), Yf(c.tru), 7, 0, TAU); g.fill(); }
  g.textAlign = 'left'; g.font = FNT('700 15px'); g.fillStyle = C.ink; g.fillText('Indicated ' + (S.eset === 'std' ? flS(S.lvl / 100) : ftS(S.lvl)), L + 8, Yf(S.lvl) - 8);
  g.fillStyle = '#1d6fe0'; g.fillText('True altitude', X(150), Yf(errAt(150).tru) + 22);
}
