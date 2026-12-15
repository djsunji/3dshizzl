// Anzeigen im Menü und oben rechts: Bewegungen am Drehkreuz je Stunde, Netzrechnung, Sitzplan des A321neo, Ablauf der
// Bodenabfertigung (Gantt) und das Schema der Freiheiten der Luft. Alles auf Leinwänden, Farben aus dem Rahmen.
function chartBase(cvs) {
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height);
  const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.line, bg: cs.getPropertyValue('--ar-surface').trim() || '#fff' };
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- Oben rechts: Starts und Landungen je Stunde am Drehkreuz (Karte) oder Fortschritt (Vorfeld) ---------- */
function drawHudBars(cvs, vals, t, col, top) {
  const { g, muted, grid } = chartBase(cvs), W = cvs.width, Hh = cvs.height, x0 = 6, x1 = W - 6, y0 = 8, y1 = Hh - 20;
  const mx = top || Math.max(4, ...vals), bw = (x1 - x0) / 24;
  g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1 + 0.5); g.lineTo(x1, y1 + 0.5); g.stroke();
  if (top) { g.setLineDash([2, 3]); g.beginPath(); g.moveTo(x0, y0 + 0.5); g.lineTo(x1, y0 + 0.5); g.stroke(); g.setLineDash([]); }
  vals.forEach((v, h) => { const bh = (y1 - y0) * v / mx, on = Math.floor(t / 60) === h; g.fillStyle = col; g.globalAlpha = on ? 1 : 0.55; rr(g, x0 + h * bw + 1.5, y1 - bh, bw - 3, Math.max(bh, 0.5), 2); g.fill(); });
  g.globalAlpha = 1;
  const cx = x0 + (x1 - x0) * clamp(t / 1440, 0, 1); g.strokeStyle = muted; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(cx, y0 - 4); g.lineTo(cx, y1); g.stroke(); g.setLineDash([]);
  g.fillStyle = muted; g.font = '600 11px ' + FONT; g.textAlign = 'center';
  [0, 6, 12, 18, 24].forEach(h => g.fillText(String(h).padStart(2, '0'), clamp(x0 + h * bw, x0 + 7, x1 - 7), Hh - 5));
}

/* ---------- Netzrechnung: Strecken für n Städte ---------- */
function drawNetMath(cvs, n) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, Hh = cvs.height;
  // links: jede mit jeder, rechts: Stern um das Drehkreuz
  const draw = (cx, cy, R, star, col) => {
    const P = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * TAU; P.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
    g.strokeStyle = col; g.lineWidth = 1.6; g.globalAlpha = 0.7;
    if (star) P.forEach(p => { g.beginPath(); g.moveTo(cx, cy); g.lineTo(p[0], p[1]); g.stroke(); });
    else for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[j][0], P[j][1]); g.stroke(); }
    g.globalAlpha = 1;
    P.forEach(p => { g.fillStyle = ink; g.beginPath(); g.arc(p[0], p[1], 5, 0, TAU); g.fill(); });
    if (star) { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, 9, 0, TAU); g.fill(); }
  };
  const R = Math.min(W / 4 - 30, Hh / 2 - 46);
  draw(W * 0.25, Hh / 2 - 8, R, false, MODELS.lcc.c); draw(W * 0.75, Hh / 2 - 8, R, true, MODELS.fsc.c);
  const m = netMath(n);
  g.fillStyle = ink; g.font = '700 26px ' + FONT; g.textAlign = 'center';
  g.fillText(m.p2p + ' routes', W * 0.25, Hh - 14); g.fillText(m.hub + ' routes', W * 0.75, Hh - 14);
  g.strokeStyle = grid; g.beginPath(); g.moveTo(W / 2, 20); g.lineTo(W / 2, Hh - 20); g.stroke();
  void muted;
}

/* ---------- Sitzplan des A321neo von oben ---------- */
const CABIN = {
  fsc: { rows: [[5, 'J', 34, 'Euro business (middle seat free)'], [28, 'Y', 30, 'Economy']], seats: 200, pitch: '30–34 in' },
  lcc: { rows: [[40, 'Y', 28.5, 'One class, high density']], seats: 239, pitch: '28–29 in' },
  lei: { rows: [[3, 'P', 33, 'Extra legroom'], [35, 'Y', 29, 'Economy']], seats: 220, pitch: '29–33 in' },
  reg: { rows: [[19, 'Y', 30, 'Dash 8-400, 2-2']], seats: 76, pitch: '30 in', prop: true },
  frt: { rows: [], seats: 0, pitch: '—', freight: true },
  ally: { rows: [[5, 'J', 34, 'Business'], [28, 'Y', 30, 'Economy']], seats: 200, pitch: '30–34 in' },
};
function drawSeats(cvs, m) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, Hh = cvs.height, C = CABIN[m], col = MODELS[m].c;
  const fx0 = 70, fx1 = W - 50, fy = Hh / 2, fw = 92;
  // Rumpf von oben
  g.fillStyle = grid; g.globalAlpha = 0.45; rr(g, fx0, fy - fw / 2, fx1 - fx0, fw, fw / 2); g.fill(); g.globalAlpha = 1;
  g.beginPath(); g.moveTo(fx0 + 10, fy - fw / 2 + 6); g.quadraticCurveTo(fx0 - 40, fy, fx0 + 10, fy + fw / 2 - 6); g.fillStyle = grid; g.fill();
  if (C.freight) {
    for (let i = 0; i < 11; i++) { g.fillStyle = col; g.globalAlpha = 0.85; rr(g, fx0 + 30 + i * ((fx1 - fx0 - 60) / 11), fy - 32, (fx1 - fx0 - 60) / 11 - 6, 64, 5); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = muted; g.font = '600 19px ' + FONT; g.textAlign = 'center'; g.fillText('Main deck: pallets and containers', W / 2, 28); return;
  }
  const total = C.rows.reduce((s, r) => s + r[0], 0), usable = fx1 - fx0 - 70, galley = 24;
  let x = fx0 + 34;
  const across = C.prop ? 4 : 6, sz = C.prop ? 13 : 11.5;
  C.rows.forEach(([nr, cls, pitch], ri) => {
    const step = (usable - galley * (C.rows.length - 1)) * (nr * pitch) / C.rows.reduce((s, r) => s + r[0] * r[2], 0) / nr;
    for (let r = 0; r < nr; r++) {
      for (let s = 0; s < across; s++) {
        const half = across / 2, yy = fy + (s < half ? -1 : 1) * (8 + (s < half ? half - 1 - s : s - half) * (sz + 1.5)) - sz / 2;
        const blocked = cls === 'J' && (s === 1 || s === 4);
        g.fillStyle = blocked ? grid : cls === 'Y' ? col : ink; g.globalAlpha = blocked ? 0.9 : cls === 'Y' ? 0.75 : 0.9;
        rr(g, x, yy, Math.min(step - 2, sz), sz, 3); g.fill();
      }
      x += step;
    }
    g.globalAlpha = 1; if (ri < C.rows.length - 1) x += galley;
  });
  g.fillStyle = ink; g.font = '700 22px ' + FONT; g.textAlign = 'left'; g.fillText(C.seats + ' seats', fx0, 28);
  g.fillStyle = muted; g.font = '500 19px ' + FONT; g.textAlign = 'right'; g.fillText('Seat pitch ' + C.pitch, fx1, 28);
  void total;
}

/* ---------- Ablauf der Bodenabfertigung ---------- */
function drawGantt(cvs, m, t) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, tk = TURN[m].tasks, TT = 52;
  const x0 = 290, x1 = W - 22, y0 = 40, rh = 40, X = v => x0 + (x1 - x0) * v / TT;
  cvs.height = y0 + tk.length * rh + 40; const { g: g2 } = chartBase(cvs); void g;
  g2.font = '600 17px ' + FONT; g2.fillStyle = muted; g2.textAlign = 'center';
  for (let v = 0; v <= 50; v += 10) { g2.strokeStyle = grid; g2.beginPath(); g2.moveTo(X(v), y0 - 6); g2.lineTo(X(v), y0 + tk.length * rh); g2.stroke(); g2.fillText(v + (v ? '' : ' min'), X(v), y0 - 14); }
  const crit = CRIT[m];
  tk.forEach((x, i) => {
    const y = y0 + i * rh, on = t >= x[2] && t <= x[3], done = t > x[3];
    g2.fillStyle = on ? ink : muted; g2.font = (on ? '700 ' : '500 ') + '18px ' + FONT; g2.textAlign = 'right';
    let lab = x[1]; while (g2.measureText(lab).width > x0 - 14 && lab.length > 6) lab = lab.slice(0, -2); if (lab !== x[1]) lab += '…';
    g2.fillText(lab, x0 - 10, y + rh / 2 + 4);
    g2.fillStyle = x[4]; g2.globalAlpha = done ? 0.5 : on ? 1 : 0.8; rr(g2, X(x[2]), y + 7, Math.max(6, X(x[3]) - X(x[2])), rh - 14, 7); g2.fill(); g2.globalAlpha = 1;
    if (crit.includes(x[0])) { g2.strokeStyle = ink; g2.lineWidth = 2.6; rr(g2, X(x[2]) - 2, y + 5, Math.max(8, X(x[3]) - X(x[2]) + 4), rh - 10, 8); g2.stroke(); }
  });
  const cx = X(clamp(t, 0, TT)); g2.strokeStyle = '#d6246e'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(cx, y0 - 6); g2.lineTo(cx, y0 + tk.length * rh + 4); g2.stroke();
  g2.fillStyle = '#d6246e'; g2.font = '700 18px ' + FONT; g2.textAlign = 'center'; g2.fillText(mmss(t), clamp(cx, x0 + 24, x1 - 24), y0 + tk.length * rh + 28);
}

/* ---------- Freiheiten: Schema mit Staaten A, B, C ---------- */
function drawFreedom(cvs, n) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, Hh = cvs.height, F = FREEDOMS[n - 1];
  // Staaten im Schema: A links, B Mitte oder rechts, C rechts
  const roles = Object.values(F.st), hasC = roles.includes('other'), cyY = Hh / 2 + 6;
  const pos = { A: [W * 0.16, cyY], B: [hasC ? W * 0.52 : W * 0.78, cyY], C: [W * 0.85, cyY] };
  const letterOf = id => ({ home: 'A', grant: 'B', other: 'C', over: 'B' })[F.st[id]];
  const ap = { ZRH: 'CH', MAD: 'ES', LIS: 'PT', VIE: 'AT', LYS: 'FR', BCN: 'ES' };
  const circle = (L, c, label) => { const [x, y] = pos[L]; g.fillStyle = c; g.globalAlpha = 0.16; g.beginPath(); g.arc(x, y, 52, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 2; g.stroke(); g.fillStyle = c; g.font = '800 30px ' + FONT; g.textAlign = 'center'; g.fillText(L, x, y - 62); g.fillStyle = muted; g.font = '500 18px ' + FONT; g.fillText(label, x, y + 80); };
  const ROLEC = { A: ROLE.home, B: ROLE.grant, C: ROLE.other };
  const name = { CH: 'Home state', FR: 'France', ES: 'Spain', PT: 'Portugal', AT: 'Austria' };
  const letters = {}; for (const id in F.st) letters[letterOf(id)] = id;
  ['A', 'B', 'C'].forEach(L => { if (letters[L]) circle(L, ROLEC[L], L === 'A' ? 'Home state' : name[letters[L]]); });
  // Punkte für die Städte im Schema; zwei Städte im selben Staat nebeneinander
  const cityAt = {}, used = {};
  F.legs.forEach(l => [l[0], l[1]].forEach(c => { if (cityAt[c]) return; const L = letterOf(ap[c]) || 'B'; const k = used[L] = (used[L] || 0) + 1; cityAt[c] = [pos[L][0] + (k - 1) * 30 - (k > 1 ? 15 : 0), pos[L][1] + (k > 1 ? 20 : 0)]; }));
  F.legs.forEach((l, i) => {
    const a = cityAt[l[0]], b = cityAt[l[1]], c = l[2] === 'rev' ? '#16a34a' : l[2] === 'tech' ? '#9aa7b8' : ink;
    const bend = -34 - i * 6, mxp = (a[0] + b[0]) / 2, myp = (a[1] + b[1]) / 2 + bend;
    g.strokeStyle = c; g.lineWidth = l[2] === 'rev' ? 4 : 2.4; if (l[2] === 'tech') g.setLineDash([7, 6]);
    g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mxp, myp, b[0], b[1]); g.stroke(); g.setLineDash([]);
    // Pfeilspitze
    const tx = b[0] - mxp, ty = b[1] - myp, L = Math.hypot(tx, ty), ux = tx / L, uy = ty / L, hx = b[0] - ux * 8, hy = b[1] - uy * 8;
    g.fillStyle = c; g.beginPath(); g.moveTo(hx + ux * 6, hy + uy * 6); g.lineTo(hx - ux * 8 - uy * 6, hy - uy * 8 + ux * 6); g.lineTo(hx - ux * 8 + uy * 6, hy - uy * 8 - ux * 6); g.closePath(); g.fill();
  });
  Object.entries(cityAt).forEach(([c, p]) => { g.fillStyle = ink; g.beginPath(); g.arc(p[0], p[1], 5, 0, TAU); g.fill(); g.fillStyle = ink; g.font = '700 16px ' + FONT; g.textAlign = 'center'; g.fillText(c, p[0], p[1] + 24); });
  g.strokeStyle = grid; void grid;
}
