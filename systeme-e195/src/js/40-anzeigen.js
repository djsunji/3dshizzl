// Anzeigen im Menü: Systemseiten wie auf dem Bildschirm im Cockpit (Synoptik, dunkel) und Verläufe über der Zeit.
const SY = { bg: '#05080c', grn: '#3ee07a', amb: '#ffc233', red: '#ff5a5f', wht: '#e8eef7', cy: '#5fd3ff', dim: '#4a5568', mag: '#d68cff' };
function synBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = SY.bg; g.fillRect(0, 0, cvs.width, cvs.height); g.lineJoin = 'round'; g.lineCap = 'round'; return g; }
function txt(g, s, x, y, c, sz, w, al) { g.fillStyle = c; g.font = `${w || 600} ${sz || 13}px ${FONT}`; g.textAlign = al || 'center'; g.fillText(s, x, y); }
function box(g, x, y, w, h, c, fill) { g.lineWidth = 2; g.strokeStyle = c; if (fill) { g.fillStyle = fill; g.fillRect(x - w / 2, y - h / 2, w, h); } g.strokeRect(x - w / 2, y - h / 2, w, h); }
function line(g, pts, c, w) { g.strokeStyle = c; g.lineWidth = w || 2.5; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }

/* ---------- Hydraulik ---------- */
function drawHydSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, xs = [110, 320, 530];
  txt(g, 'HYDRAULIC', 18, 26, SY.cy, 15, 700, 'left');
  const pumps = [['EDP 1', 'ACMP 1'], ['EDP 2', 'ACMP 2'], ['ACMP 3A', 'ACMP 3B']];
  for (let i = 0; i < 3; i++) {
    const x = xs[i], p = s.P[i], q = s.Q[i], ok = p >= R.HYD.use, low = q < R.HYD.low;
    txt(g, 'SYS ' + (i + 1), x, 58, SY.wht, 15, 700);
    txt(g, fmt(Math.round(p / 10) * 10), x, 92, ok ? SY.grn : SY.amb, 28, 700); txt(g, 'PSI', x + 58, 92, SY.cy, 11, 600);
    // Leitung von den Pumpen zum Verteiler
    const on = [i === 2 ? s.acmp[2] : s.edp[i] > 0.05, i === 2 ? s.acmp[3] : s.acmp[i]];
    line(g, [[x, 104], [x, 120]], ok ? SY.grn : SY.dim, 3);
    line(g, [[x - 48, 120], [x + 48, 120]], ok ? SY.grn : SY.dim, 3);
    pumps[i].forEach((n, j) => {
      const px = x + (j ? 48 : -48), c = on[j] ? SY.grn : SY.wht;
      line(g, [[px, 120], [px, 142]], on[j] ? SY.grn : SY.dim, 3);
      box(g, px, 160, 78, 34, c, on[j] ? 'rgba(62,224,122,.12)' : null);
      txt(g, n, px, 165, c, 12.5, 700);
      if (i < 2 && j === 0) txt(g, 'N2 ' + Math.round((i ? s.n2 : s.n1) * 100) + '%', px, 192, SY.cy, 10.5, 600);
    });
    // Behälter mit Menge
    const by = 214, bh = 110, bw = 46;
    g.strokeStyle = SY.wht; g.lineWidth = 2; g.strokeRect(x - bw / 2, by, bw, bh);
    g.fillStyle = low ? SY.amb : SY.grn; g.fillRect(x - bw / 2 + 3, by + bh - 3 - (bh - 6) * clamp(q, 0, 1), bw - 6, (bh - 6) * clamp(q, 0, 1));
    g.strokeStyle = SY.amb; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x - bw / 2 - 6, by + bh - bh * R.HYD.low); g.lineTo(x + bw / 2 + 6, by + bh - bh * R.HYD.low); g.stroke(); g.setLineDash([]);
    txt(g, 'QTY ' + Math.round(q * 100) + '%', x, by + bh + 20, low ? SY.amb : SY.wht, 12.5, 700);
    if (low) txt(g, 'LO QTY', x + 62, by + 60, SY.amb, 12, 700);
  }
  // PTU zwischen 1 und 2
  const c = s.ptu ? SY.grn : SY.wht; box(g, 215, 120, 56, 26, c, s.ptu ? 'rgba(62,224,122,.12)' : null); txt(g, 'PTU', 215, 125, c, 12, 700);
  if (s.ptu) { line(g, [[178, 120], [187, 120]], SY.grn, 3); line(g, [[243, 120], [262, 120]], SY.grn, 3); g.fillStyle = SY.grn; g.beginPath(); g.moveTo(270, 120); g.lineTo(261, 114); g.lineTo(261, 126); g.fill(); }
  if (s.ratOn) txt(g, 'RAT → AC ESS', W - 18, 26, SY.grn, 12, 700, 'right');
  else if (s.rat > 0.05) txt(g, 'RAT DEPLOYING', W - 18, 26, SY.amb, 12, 700, 'right');
}
function hydUsersHtml(s) {
  const ok = s.P.map(p => p >= R.HYD.use);
  return '<tr><th>Users</th><th>Systems</th><th>Now</th></tr>' + R.HYD.users.map(([n, sys]) => {
    const live = sys.filter(i => ok[i - 1]);
    return `<tr><td>${n}</td><td>${sys.map(i => `<span class="sy s${i}${ok[i - 1] ? '' : ' off'}">${i}</span>`).join('')}</td><td class="${live.length ? '' : 'bad'}">${live.length ? (live.length < sys.length ? 'reduced' : 'yes') : 'lost'}</td></tr>`;
  }).join('');
}

/* ---------- Fahrwerk ---------- */
function drawGearSyn(cvs, s, land) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height;
  if (!land) {
    txt(g, 'LANDING GEAR', 18, 26, SY.cy, 15, 700, 'left');
    // Hebel
    const lx = 90; g.strokeStyle = SY.dim; g.lineWidth = 8; g.beginPath(); g.moveTo(lx, 80); g.lineTo(lx, 250); g.stroke();
    const up = s.lever === 'UP', ky = up ? 96 : 234;
    g.fillStyle = '#d9dee6'; g.beginPath(); g.arc(lx, ky, 22, 0, TAU); g.fill(); txt(g, 'UP', lx + 46, 100, up ? SY.wht : SY.dim, 14, 700); txt(g, 'DN', lx + 46, 240, !up ? SY.wht : SY.dim, 14, 700);
    txt(g, 'LEVER', lx, 290, SY.cy, 12, 600);
    // drei Lampen
    const lamps = [['NOSE', 380, 90], ['LEFT', 300, 200], ['RIGHT', 460, 200]];
    lamps.forEach(([n, x, y], i) => {
      const L = s.L[i], c = L === 'green' ? '#21d66b' : L === 'red' ? '#ff3b30' : '#1a2230';
      g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x - 50, y - 30, 100, 60, 10) : g.rect(x - 50, y - 30, 100, 60); g.fill();
      if (L !== 'off') { g.shadowColor = c; g.shadowBlur = 18; g.fill(); g.shadowBlur = 0; }
      txt(g, L === 'green' ? 'DOWN' : L === 'red' ? 'UNLK' : '', x, y + 6, L === 'off' ? SY.dim : '#05080c', 17, 800);
      txt(g, n, x, y + 48, SY.wht, 12, 600);
    });
    const p = s.p2;
    txt(g, 'HYD 2', W - 60, 260, SY.wht, 12, 600); txt(g, fmt(Math.round(p / 10) * 10), W - 60, 288, p >= 1800 ? SY.grn : SY.amb, 22, 700); txt(g, 'PSI', W - 60, 304, SY.cy, 10.5, 600);
    txt(g, 'DOORS ' + (s.door > 0.95 ? 'OPEN' : s.door > 0.05 ? 'MOVING' : 'CLOSED'), 380, H - 22, s.door > 0.05 ? SY.amb : SY.grn, 13, 700);
    if (s.handle > 0.5) txt(g, 'FREE FALL HANDLE PULLED', 18, H - 22, SY.amb, 12, 700, 'left');
    return;
  }
  // Bremsen: vier Räder mit Temperatur und Druck
  txt(g, 'BRAKES', 18, 26, SY.cy, 15, 700, 'left');
  txt(g, S.as === 'on' ? (S.ab === 'max' ? 'MANUAL' : 'AUTOBRAKE ' + S.ab.toUpperCase()) : 'ANTI-SKID OFF', W - 18, 26, S.as === 'on' ? SY.grn : SY.amb, 13, 700, 'right');
  const xs = [150, 250, 390, 490];
  xs.forEach((x, i) => {
    const tC = s.Tb * (0.96 + 0.04 * ((i * 7) % 3)), hot = tC > 300, pr = s.p * (i === 1 || i === 2 ? 1 : 1);
    g.strokeStyle = SY.wht; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(x - 34, 60, 68, 118, 14) : g.rect(x - 34, 60, 68, 118); g.stroke();
    txt(g, String(i + 1), x, 84, SY.wht, 13, 700);
    txt(g, Math.round(tC / 5) * 5 + '°', x, 120, hot ? SY.amb : SY.grn, 22, 700);
    txt(g, '°C', x, 138, SY.cy, 10, 600);
    const bh = 40 * clamp(pr / 3000, 0, 1); g.fillStyle = s.rel ? SY.amb : SY.cy; g.fillRect(x - 22, 172 - bh, 44, bh);
    if (s.burst && (i === 1 || i === 2)) txt(g, 'BURST', x, 200, SY.red, 12, 800);
  });
  txt(g, 'GS ' + Math.round(s.V) + ' KT', 150, 240, SY.wht, 16, 700, 'left'); txt(g, 'WHEEL ' + Math.round(s.W) + ' KT', 150, 266, SY.cy, 14, 700, 'left');
  txt(g, 'SLIP ' + Math.round(s.s * 100) + ' %', 360, 240, s.s > 0.2 ? SY.amb : SY.wht, 16, 700, 'left'); txt(g, 'DECEL ' + f1(s.a) + ' m/s²', 360, 266, SY.wht, 14, 700, 'left');
  const msg = s.burst ? ['TYRE BURST', SY.red] : s.aqua ? ['AQUAPLANING', SY.amb] : s.locked ? ['WHEEL LOCKED', SY.red] : s.rel ? ['ANTI-SKID RELEASE', SY.amb] : s.V < 0.5 ? ['STOPPED · ' + fmt(s.x) + ' m', SY.grn] : ['', SY.grn];
  txt(g, msg[0], W / 2, H - 22, msg[1], 15, 800);
}

/* ---------- Elektrik ---------- */
function drawElecSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height, b = s.b, src = s.src;
  txt(g, 'ELECTRICAL', 18, 22, SY.cy, 15, 700, 'left');
  const SX = { g1: 70, rat: 192, apu: 318, gpu: 444, g2: 570 }, Y1 = 52;
  const name = { g1: 'IDG 1', g2: 'IDG 2', apu: 'APU GEN', gpu: 'GPU', rat: 'RAT' };
  const used = new Set([b.ac1, b.ac2, b.acEss === 'rat' ? 'rat' : null]);
  const bx = { ac1: 92, acEss: 318, ac2: 546 }, Y2 = 150, Y3 = 222, Y4 = 290;
  // Verbindungen zuerst (grau), aktive grün darüber
  const conns = [];
  for (const k of ['g1', 'apu', 'gpu', 'g2']) for (const bus of ['ac1', 'ac2']) { const yy = 88 + { g1: 0, apu: 6, gpu: 12, g2: 18 }[k]; conns.push([[[SX[k], Y1 + 18], [SX[k], yy], [bx[bus] + (bus === 'ac1' ? -14 : 14) + { g1: -12, apu: -4, gpu: 4, g2: 12 }[k], yy], [bx[bus] + (bus === 'ac1' ? -14 : 14) + { g1: -12, apu: -4, gpu: 4, g2: 12 }[k], Y2 - 14]], b[bus] === k]); }
  conns.push([[[SX.rat, Y1 + 18], [SX.rat, 116], [bx.acEss - 30, 116], [bx.acEss - 30, Y2 - 14]], b.acEss === 'rat']);
  conns.push([[[bx.ac1 + 56, Y2], [bx.acEss - 56, Y2]], b.acEss === 'ac1']);
  conns.push([[[bx.ac2 - 56, Y2], [bx.acEss + 56, Y2]], b.acEss === 'ac2']);
  conns.push([[[92, Y2 + 14], [92, Y3 - 14]], b.dc1 === 'tru1' || b.dc2 === 'tru1']);
  conns.push([[[546, Y2 + 14], [546, Y3 - 14]], b.dc2 === 'tru2' || b.dc1 === 'tru2']);
  conns.push([[[bx.acEss - 10, Y2 + 14], [bx.acEss - 10, 186], [250, 186], [250, Y3 - 14]], b.dcEss === 'essTru']);
  conns.push([[[bx.acEss + 10, Y2 + 14], [bx.acEss + 10, 186], [390, 186], [390, Y3 - 14]], b.acStby === 'acEss']);
  conns.push([[[92, Y3 + 14], [92, Y4 - 14]], b.dc1 === 'tru1']);
  conns.push([[[546, Y3 + 14], [546, Y4 - 14]], b.dc2 === 'tru2']);
  conns.push([[[546, Y4 + 14], [546, 326], [92, 326], [92, Y4 + 14]], b.dc1 === 'tru2' || b.dc2 === 'tru1']);
  conns.push([[[250, Y3 + 14], [250, Y4 - 14]], b.dcEss === 'essTru']);
  conns.push([[[318, H - 36], [318, 312], [262, 312], [262, Y4 + 14]], b.dcEss === 'bat' || (b.charge && src.bat)]);
  conns.push([[[318, 312], [390, 312], [390, Y4 + 14]], b.acStby === 'inv']);
  conns.push([[[390, Y4 - 14], [390, Y3 + 14]], b.acStby === 'inv']);
  for (const [p, on] of conns) if (!on) line(g, p, '#1d2733', 2);
  for (const [p, on] of conns) if (on) line(g, p, SY.grn, 3);
  // Quellen
  for (const k in SX) {
    const on = !!src[k], u = used.has(k), x = SX[k], c = u ? SY.grn : on ? SY.wht : SY.dim;
    box(g, x, Y1, 96, 36, c, u ? 'rgba(62,224,122,.1)' : null); txt(g, name[k], x, Y1 - 2, c, 12.5, 700);
    let sub = on ? (k === 'rat' ? '115V' : '115V 400Hz') : 'OFF';
    if (k === 'g1' && s.disc1) sub = 'DISC'; if (k === 'apu' && !on && s.apuN > 0.02) sub = 'START ' + Math.round(s.apuN * 100) + '%'; if (k === 'rat' && !on && s.ratD > 0.02) sub = 'DEPLOYING';
    txt(g, sub, x, Y1 + 13, sub === 'DISC' ? SY.amb : on ? SY.cy : SY.dim, 10.5, 600);
  }
  // Busse
  const bus = (n, x, y, on, wd) => { const c = on ? SY.grn : SY.amb; box(g, x, y, wd || 112, 28, c); txt(g, n, x, y + 5, c, 12.5, 700); };
  bus('AC BUS 1', 92, Y2, b.ac1); bus('AC ESS', 318, Y2, b.acEss); bus('AC BUS 2', 546, Y2, b.ac2);
  const tru = (n, x, on) => { const c = on ? SY.wht : SY.dim; box(g, x, Y3, 96, 28, c); txt(g, n, x, Y3 + 5, c, 12, 700); };
  tru('TRU 1', 92, b.ac1 || b.ac2 ? b.dc1 : false); tru('ESS TRU', 250, b.dcEss === 'essTru'); bus('AC STBY', 390, Y3, b.acStby, 96); tru('TRU 2', 546, b.dc2);
  bus('DC BUS 1', 92, Y4, b.dc1); bus('DC ESS', 250, Y4, b.dcEss, 96); const ic = b.acStby === 'inv' ? SY.grn : SY.dim; box(g, 390, Y4, 70, 28, ic); txt(g, 'INV', 390, Y4 + 5, ic, 12, 700); bus('DC BUS 2', 546, Y4, b.dc2);
  // Batterie
  const bc = !src.bat ? SY.dim : b.charge ? SY.grn : SY.amb; box(g, 318, H - 22, 150, 28, bc); txt(g, 'BATT ' + (src.bat ? f1(s.batV) + 'V ' + (s.batA > 0 ? '+' : s.batA < 0 ? '−' : '') + Math.abs(Math.round(s.batA)) + 'A' : 'OFF'), 318, H - 17, bc, 12, 700);
  if (b.galley !== 'on' && (b.ac1 || b.ac2 || b.acEss)) txt(g, b.galley === 'shed' ? 'GALLEYS SHED' : 'LOAD SHED', W - 18, 22, SY.amb, 12.5, 700, 'right');
}

/* ---------- Treibstoff ---------- */
function drawFuelSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height, F = R.FUEL;
  txt(g, 'FUEL', 18, 26, SY.cy, 15, 700, 'left');
  const tank = (sd, q) => {
    const cx = W / 2 + sd * 160, pts = [[W / 2 + sd * 40, 120], [W / 2 + sd * 290, 70], [W / 2 + sd * 300, 96], [W / 2 + sd * 50, 190]];
    g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    const f = clamp(q / F.cap, 0, 1); g.fillStyle = 'rgba(244,194,13,.28)'; g.fillRect(0, 190 - 125 * f, W, 200); g.restore();
    g.strokeStyle = SY.wht; g.lineWidth = 2; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke();
    txt(g, fmt(Math.round(q / 10) * 10), cx, 150, SY.grn, 26, 700); txt(g, 'KG', cx + sd * 70, 150, SY.cy, 11, 600);
  };
  tank(-1, s.L); tank(1, s.R);
  // Pumpen und Leitungen zu den Triebwerken
  const ey = 250;
  for (const sd of [-1, 1]) {
    const x = W / 2 + sd * 90, on = sd < 0 ? s.pumpsL : s.pumpsR, eng = sd < 0 ? s.eng1 : s.eng2;
    for (const o of [-14, 14]) { const c = on ? SY.grn : SY.wht; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x + o, 200, 10, 0, TAU); g.stroke(); if (on) { g.fillStyle = 'rgba(62,224,122,.25)'; g.fill(); } }
    const feed = (sd < 0 ? s.fromL : s.fromR) > 0;
    line(g, [[x, 212], [x, ey - 18]], feed ? SY.grn : SY.dim, 3);
    const ex = x, c = eng ? SY.wht : SY.amb; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(ex, ey, 30, 18, 0, 0, TAU); g.stroke();
    txt(g, 'ENG ' + (sd < 0 ? 1 : 2), ex, ey + 5, c, 12, 700);
    txt(g, eng ? 'FF ' + fmt(sd < 0 ? s.ff1 : s.ff2) : 'SHUT DOWN', ex, ey + 38, eng ? SY.grn : SY.amb, 12, 700);
  }
  // Crossfeed-Ventil
  const xc = W / 2, xy = 230, open = s.xf;
  line(g, [[W / 2 - 90, xy], [xc - 16, xy]], open ? SY.grn : SY.dim, 3); line(g, [[xc + 16, xy], [W / 2 + 90, xy]], open ? SY.grn : SY.dim, 3);
  g.strokeStyle = open ? SY.grn : SY.wht; g.lineWidth = 2.5; g.beginPath(); g.arc(xc, xy, 14, 0, TAU); g.stroke();
  line(g, open ? [[xc - 12, xy], [xc + 12, xy]] : [[xc, xy - 12], [xc, xy + 12]], open ? SY.grn : SY.wht, 3);
  txt(g, 'XFEED', xc, xy - 22, SY.cy, 11, 600);
  if (s.leak) { g.fillStyle = SY.amb; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(W / 2 - 128 + i * 7, ey - 10 + i * 9, 3, 0, TAU); g.fill(); } }
  // Zahlen unten
  const imb = Math.abs(s.imb);
  txt(g, 'FOB ' + fmt(Math.round(s.fob / 10) * 10), 18, H - 46, SY.wht, 14, 700, 'left');
  txt(g, 'USED ' + fmt(Math.round((s.fu1 + s.fu2) / 10) * 10), 18, H - 22, SY.wht, 14, 700, 'left');
  txt(g, 'FOB + USED ' + fmt(Math.round((s.fob + s.fu1 + s.fu2) / 10) * 10), W - 18, H - 46, s.disc > 150 ? SY.amb : SY.wht, 14, 700, 'right');
  txt(g, 'AT DEPARTURE ' + fmt(F.start * 2), W - 18, H - 22, SY.cy, 12.5, 600, 'right');
  if (imb >= F.imb) txt(g, 'FUEL IMBALANCE', W - 18, 26, SY.amb, 13, 700, 'right');
}

/* ---------- Feuer ---------- */
function drawFireSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height;
  txt(g, 'FIRE PROTECTION', 18, 26, SY.cy, 15, 700, 'left');
  if (S.fire === 'cargo') {
    const sm = s.warn;
    const btn = (n, x, y, on, c) => { g.fillStyle = on ? c : '#1a2230'; g.beginPath(); g.roundRect ? g.roundRect(x - 70, y - 26, 140, 52, 8) : g.rect(x - 70, y - 26, 140, 52); g.fill(); txt(g, n, x, y + 5, on ? '#05080c' : SY.dim, 13, 800); };
    btn('FWD SMOKE', 170, 90, false, '#ff3b30'); btn('AFT SMOKE', 470, 90, sm, '#ff3b30');
    btn('HIGH RATE', 170, 180, s.hi, SY.amb); btn('LOW RATE', 470, 180, s.lo, SY.amb);
    txt(g, 'AGENT IN AFT HOLD', 170, 250, SY.wht, 13, 600); txt(g, f1(s.conc) + ' %', 170, 282, s.conc >= 3 ? SY.grn : s.hi ? SY.amb : SY.dim, 28, 700);
    txt(g, 'VENTILATION', 470, 250, SY.wht, 13, 600); txt(g, s.vent ? 'ON' : 'OFF', 470, 282, s.vent ? SY.grn : SY.amb, 24, 700);
    if (s.land) txt(g, 'LANDED', W / 2, H - 18, SY.grn, 14, 700);
    return;
  }
  const eng = S.fire === 'eng';
  // Feuergriffe: ENG 1, APU, ENG 2
  const handle = (n, x, lit, pulled) => {
    const y = 110 + pulled * 26, c = lit ? '#ff3b30' : '#2a3442';
    g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x - 64, y - 26, 128, 52, 10) : g.rect(x - 64, y - 26, 128, 52); g.fill();
    if (lit) { g.shadowColor = '#ff3b30'; g.shadowBlur = 20; g.fill(); g.shadowBlur = 0; }
    txt(g, n, x, y + 6, lit ? '#fff' : SY.dim, 15, 800);
    if (pulled > 0.5) txt(g, 'PULLED', x, y + 44, SY.amb, 11.5, 700);
  };
  handle('ENG 1', 120, eng && s.warn, eng ? s.handle : 0); handle('APU', 320, !eng && s.warn, 0); handle('ENG 2', 520, false, 0);
  // Flaschen
  const bot = (n, x, used, armed) => { const c = used ? SY.amb : armed ? SY.grn : SY.wht; g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, 236, 22, 30, 0, 0, TAU); g.stroke(); txt(g, n, x, 241, c, 12.5, 700); txt(g, used ? 'DISCH' : armed ? 'ARMED' : '', x, 286, c, 11, 700); };
  if (eng) { bot('A', 250, s.botA, s.handle > 0.5); bot('B', 390, s.botB, s.handle > 0.5); }
  else bot('APU', 320, s.botA, s.shut);
  // Schleifen
  const lp = (n, y, on) => txt(g, n + (on ? ' FIRE' : ' NORMAL'), 18, y, on ? SY.red : SY.grn, 12.5, 700, 'left');
  lp('LOOP A', H - 40, s.detA); lp('LOOP B', H - 18, s.detB);
  const st = [];
  if (eng && s.idle) st.push('THR 1 IDLE'); if (s.shut) st.push(eng ? 'ENG 1 OFF' : 'APU OFF'); if (eng && s.handle > 0.5) st.push('FUEL · HYD · BLEED SHUT', 'IDG 1 OFF'); if (s.auto) st.push('AUTO DISCHARGE');
  st.forEach((m, i) => txt(g, m, W - 18, H - 18 - (st.length - 1 - i) * 22, SY.cy, 12, 700, 'right'));
}

/* ---------- Verläufe ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: isDark() ? '#22355a' : '#dce5f0' }; }
// o: { yL:[min,max,step,fmt], yR:[...]?, series:[[fn(s), colour, width, 'R'?, dash?]], lines:[[v, colour, 'R'?]], tfmt }
function tChart(cvs, run, T, mark, o) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 58, Rr = o.yR ? 52 : 14, top = 14, bot = H - 30;
  const X = t => L + t / T * (W - L - Rr), Y = (v, ax) => { const a = ax === 'R' ? o.yR : o.yL; return bot - (clamp(v, a[0], a[1]) - a[0]) / (a[1] - a[0]) * (bot - top); };
  g.font = `500 11px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
  for (let v = o.yL[0]; v <= o.yL[1] + 1e-9; v += o.yL[2]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(o.yL[3](v), L - 6, Y(v) + 4); }
  if (o.yR) { g.textAlign = 'left'; g.fillStyle = o.yR[4] || muted; for (let v = o.yR[0]; v <= o.yR[1] + 1e-9; v += o.yR[2]) g.fillText(o.yR[3](v), W - Rr + 6, Y(v, 'R') + 4); }
  for (const [v, c, ax] of (o.lines || [])) { g.strokeStyle = c; g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, Y(v, ax)); g.lineTo(W - Rr, Y(v, ax)); g.stroke(); g.setLineDash([]); }
  const step = Math.max(1, Math.floor(run.length / 700));
  for (const [fn, c, w, ax, dash] of o.series) {
    g.strokeStyle = c; g.lineWidth = w; if (dash) g.setLineDash(dash); g.beginPath();
    for (let i = 0; i < run.length; i += step) { const p = run[i], x = X(p.t), y = Y(fn(p), ax); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.setLineDash([]);
  }
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(mark), top - 4); g.lineTo(X(mark), bot); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center';
  const st = T > 3000 ? 600 : T > 1200 ? 300 : T > 150 ? 30 : T > 40 ? 10 : 5;
  for (let t = 0; t <= T + 1e-6; t += st) g.fillText(mmss(t), X(t), H - 10);
}
const HYC = ['#22b573', '#2f7bf6', '#f08c00'];
function drawHydChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 3000, 1000, v => fmt(v)], yR: [0, 100, 25, v => v + ' %', '#7c8aa0'], lines: [[1800, '#f2a516']], series: [[s => s.P[0], HYC[0], 2.6], [s => s.P[1], HYC[1], 2.6], [s => s.P[2], HYC[2], 2.2], [s => s.Q[0] * 100, HYC[0], 1.4, 'R', [3, 3]], [s => s.Q[1] * 100, HYC[1], 1.4, 'R', [3, 3]]] }); }
function drawLandChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 140, 20, v => v + ' kt'], yR: [0, 3000, 1000, v => fmt(v), '#d6246e'], series: [[s => s.p, '#d6246e', 1.2, 'R'], [s => s.V, '#1d6fe0', 2.6], [s => s.W, '#16a34a', 1.8]], lines: r.stop.vsp && S.rwy === 'flood' ? [[r.stop.vsp, '#f2a516']] : [] }); }
function drawFuelChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 5000, 1000, v => fmt(v / 1000) + 't'], series: [[s => s.L, '#d6246e', 2.6], [s => s.R, '#1d6fe0', 2.6], [s => s.fob / 2 + (s.fu1 + s.fu2) / 2, '#8b96a8', 1.4, null, [4, 4]]] }); }
function drawFireChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 8, 2, v => v + ' %'], lines: [[5, '#f2a516'], [3, '#e0364b']], series: [[s => s.conc, '#1d6fe0', 2.6], [s => s.smoke * 6, '#8b96a8', 1.6, null, [4, 4]]] }); }
