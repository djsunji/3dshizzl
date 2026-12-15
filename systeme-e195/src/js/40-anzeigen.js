// Anzeigen im Menü: Systemseiten wie auf dem Bildschirm im Cockpit (Synoptik, dunkel) und Verläufe über der Zeit.
const SY = { bg: '#05080c', grn: '#3ee07a', amb: '#ffc233', red: '#ff5a5f', wht: '#e8eef7', cy: '#5fd3ff', dim: '#4a5568', mag: '#d68cff' };
function synBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = SY.bg; g.fillRect(0, 0, cvs.width, cvs.height); g.lineJoin = 'round'; g.lineCap = 'round'; return g; }
function txt(g, s, x, y, c, sz, w, al) { g.fillStyle = c; g.font = `${w || 600} ${sz || 13}px ${FONT}`; g.textAlign = al || 'center'; g.fillText(s, x, y); }
function box(g, x, y, w, h, c, fill) { g.lineWidth = 2; g.strokeStyle = c; if (fill) { g.fillStyle = fill; g.fillRect(x - w / 2, y - h / 2, w, h); } g.strokeRect(x - w / 2, y - h / 2, w, h); }
function line(g, pts, c, w) { g.strokeStyle = c; g.lineWidth = w || 2.5; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }

/* ---------- Hydraulik ---------- */
// Seite wie die HYD-Seite des ECAM: Grün, Blau, Gelb nebeneinander, oben der Druck, darunter die Pumpen, unten die Behälter
const HYCS = ['#3ee07a', '#5aa2ff', '#ffd23f'];
function drawHydSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, xs = [110, 320, 530];
  txt(g, 'HYD', 18, 26, SY.wht, 15, 700, 'left');
  const pumps = [[['ENG 1', s.edp[0] > 0.05, 'N2 ' + Math.round(s.n1 * 100) + '%']], [['ELEC', s.epB, ''], ['RAT', s.ratOn, s.rat > 0.05 && !s.ratOn ? 'DEPLOYING' : '']], [['ENG 2', s.edp[1] > 0.05, 'N2 ' + Math.round(s.n2 * 100) + '%'], ['ELEC', s.epY, '']]];
  for (let i = 0; i < 3; i++) {
    const x = xs[i], p = s.P[i], q = s.Q[i], ok = p >= R.HYD.use, low = q < R.HYD.low;
    txt(g, R.HYD.N[i].toUpperCase(), x, 58, HYCS[i], 15, 700);
    txt(g, fmt(Math.round(p / 10) * 10), x, 92, ok ? SY.grn : SY.amb, 28, 700); txt(g, 'PSI', x + 58, 92, SY.cy, 11, 600);
    // Leitung von den Pumpen zum Verteiler
    const L = pumps[i], off = L.length > 1 ? 48 : 0;
    line(g, [[x, 104], [x, 120]], ok ? SY.grn : SY.dim, 3);
    if (off) line(g, [[x - off, 120], [x + off, 120]], ok ? SY.grn : SY.dim, 3);
    L.forEach(([n, on, sub], j) => {
      const px = x + (L.length > 1 ? (j ? off : -off) : 0), c = on ? SY.grn : n === 'RAT' ? SY.dim : SY.wht;
      line(g, [[px, 120], [px, 142]], on ? SY.grn : SY.dim, 3);
      box(g, px, 160, 78, 34, c, on ? 'rgba(62,224,122,.12)' : null);
      txt(g, n, px, 165, c, 12.5, 700);
      if (sub) txt(g, sub, px, 192, sub === 'DEPLOYING' ? SY.amb : SY.cy, 10.5, 600);
    });
    // Behälter mit Menge
    const by = 228, bh = 98, bw = 46;
    g.strokeStyle = SY.wht; g.lineWidth = 2; g.strokeRect(x - bw / 2, by, bw, bh);
    g.fillStyle = low ? SY.amb : SY.grn; g.fillRect(x - bw / 2 + 3, by + bh - 3 - (bh - 6) * clamp(q, 0, 1), bw - 6, (bh - 6) * clamp(q, 0, 1));
    g.strokeStyle = SY.amb; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x - bw / 2 - 6, by + bh - bh * R.HYD.low); g.lineTo(x + bw / 2 + 6, by + bh - bh * R.HYD.low); g.stroke(); g.setLineDash([]);
    txt(g, 'QTY ' + Math.round(q * 100) + '%', x, by + bh + 20, low ? SY.amb : SY.wht, 12.5, 700);
    if (low) txt(g, 'LO LVL', x + 62, by + 56, SY.amb, 12, 700);
  }
  // PTU zwischen Grün und Gelb, gezeichnet quer unter den Druckwerten: der Pfeil zeigt, wohin die Leistung geht
  const on = !!s.ptu, c = on ? SY.grn : SY.wht, py = 208;
  line(g, [[xs[0] + 84, py], [xs[2] - 84, py]], on ? SY.grn : SY.dim, on ? 3 : 2);
  box(g, 320, py, 56, 22, c, SY.bg); if (on) box(g, 320, py, 56, 22, c, 'rgba(62,224,122,.12)'); txt(g, 'PTU', 320, py + 4.5, c, 12, 700);
  if (on) { const d = s.ptu > 0 ? -1 : 1, ax = d < 0 ? xs[0] + 84 : xs[2] - 84; g.fillStyle = SY.grn; g.beginPath(); g.moveTo(ax + d * 2, py); g.lineTo(ax - d * 9, py - 6); g.lineTo(ax - d * 9, py + 6); g.fill(); }
  if (s.emerGen) txt(g, 'EMER GEN', W - 18, 26, SY.grn, 12, 700, 'right');
  else if (s.crewOff) txt(g, 'PTU OFF', W - 18, 26, SY.amb, 12, 700, 'right');
}
function hydUsersHtml(s) {
  const ok = s.P.map(p => p >= R.HYD.use);
  return '<tr><th>Users</th><th>Systems</th><th>Now</th></tr>' + R.HYD.users.map(([n, sys]) => {
    const live = sys.filter(i => ok[i]);
    return `<tr><td>${n}</td><td>${sys.map(i => `<span class="sy s${i + 1}${ok[i] ? '' : ' off'}">${R.HYD.L[i]}</span>`).join('')}</td><td class="${live.length ? '' : 'bad'}">${live.length ? (live.length < sys.length ? 'reduced' : 'yes') : 'lost'}</td></tr>`;
  }).join('');
}

/* ---------- Fahrwerk ---------- */
function drawGearSyn(cvs, s, land) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height;
  if (!land) {
    txt(g, 'LDG GEAR', 18, 26, SY.wht, 15, 700, 'left');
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
      txt(g, L === 'green' ? '▼' : L === 'red' ? 'UNLK' : '', x, y + 6, L === 'off' ? SY.dim : '#05080c', 17, 800);
      txt(g, n, x, y + 48, SY.wht, 12, 600);
    });
    const p = s.p2;
    txt(g, 'HYD GREEN', W - 60, 260, SY.wht, 12, 600); txt(g, fmt(Math.round(p / 10) * 10), W - 60, 288, p >= R.HYD.use ? SY.grn : SY.amb, 22, 700); txt(g, 'PSI', W - 60, 304, SY.cy, 10.5, 600);
    txt(g, 'DOORS ' + (s.door > 0.95 ? 'OPEN' : s.door > 0.05 ? 'MOVING' : 'CLOSED'), 380, H - 22, s.door > 0.05 ? SY.amb : SY.grn, 13, 700);
    if (s.handle > 0.5) txt(g, 'GRAVITY EXTN', 18, H - 22, SY.amb, 12, 700, 'left');
    return;
  }
  // Bremsen: vier Räder mit Temperatur und Druck
  txt(g, 'WHEEL', 18, 26, SY.wht, 15, 700, 'left');
  txt(g, S.as === 'on' ? (S.ab === 'max' ? 'MANUAL' : 'AUTO BRK ' + S.ab.toUpperCase()) : 'A/SKID OFF', W - 18, 26, S.as === 'on' ? SY.grn : SY.amb, 13, 700, 'right');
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
// Aufbau wie beim Airbus: oben die Quellen, dann AC BUS 1, AC ESS, AC BUS 2; darunter TR 1, ESS TR, der Bus des statischen
// Wechselrichters und TR 2; dann DC BUS 1, DC ESS, Wechselrichter, DC BUS 2; unten DC BAT und die Batterien.
function drawElecSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height, b = s.b, src = s.src;
  txt(g, 'ELEC', 18, 22, SY.wht, 15, 700, 'left');
  const SX = { g1: 70, rat: 192, apu: 318, gpu: 444, g2: 570 }, Y1 = 52;
  const name = { g1: 'GEN 1', g2: 'GEN 2', apu: 'APU GEN', gpu: 'EXT PWR', rat: 'EMER GEN' };
  const used = new Set([b.ac1, b.ac2, b.acEss === 'rat' ? 'rat' : null]);
  const bx = { ac1: 92, acEss: 318, ac2: 546 }, Y2 = 150, Y3 = 222, Y4 = 286, Y5 = 326, YB = H - 20;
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
  conns.push([[[92, Y4 + 14], [92, Y5], [270, Y5]], b.dcBat === 'dc1']);
  conns.push([[[546, Y4 + 14], [546, Y5], [366, Y5]], b.dcBat === 'dc2' || b.dc1 === 'tru2' || b.dc2 === 'tru1']);
  conns.push([[[250, Y3 + 14], [250, Y4 - 14]], b.dcEss === 'essTru']);
  conns.push([[[290, Y5 - 12], [290, Y4 + 14]], b.dcEss === 'dcBat']);
  conns.push([[[318, YB - 14], [318, Y5 + 12]], b.charge && src.bat]);
  conns.push([[[243, YB], [214, YB], [214, Y4 + 14]], b.dcEss === 'bat']);
  conns.push([[[393, YB], [410, YB], [410, Y4 + 14]], b.acStby === 'inv']);
  conns.push([[[390, Y4 - 14], [390, Y3 + 14]], b.acStby === 'inv']);
  for (const [p, on] of conns) if (!on) line(g, p, '#1d2733', 2);
  for (const [p, on] of conns) if (on) line(g, p, SY.grn, 3);
  // Quellen
  for (const k in SX) {
    const on = !!src[k], u = used.has(k), x = SX[k], c = u ? SY.grn : on ? SY.wht : SY.dim;
    box(g, x, Y1, 96, 36, c, u ? 'rgba(62,224,122,.1)' : null); txt(g, name[k], x, Y1 - 2, c, 12.5, 700);
    let sub = on ? (k === 'rat' ? '115V' : '115V 400Hz') : 'OFF';
    if (k === 'g1' && s.disc1) sub = 'IDG DISC'; if (k === 'apu' && !on && s.apuN > 0.02) sub = 'START ' + Math.round(s.apuN * 100) + '%'; if (k === 'rat' && !on && s.ratD > 0.02) sub = 'RAT OUT';
    txt(g, sub, x, Y1 + 13, sub === 'IDG DISC' ? SY.amb : on ? SY.cy : SY.dim, 10.5, 600);
  }
  // Busse
  const bus = (n, x, y, on, wd, h) => { const c = on ? SY.grn : SY.amb; box(g, x, y, wd || 112, h || 28, c, SY.bg); txt(g, n, x, y + 5, c, 12.5, 700); };
  bus('AC BUS 1', 92, Y2, b.ac1); bus('AC ESS', 318, Y2, b.acEss); bus('AC BUS 2', 546, Y2, b.ac2);
  const tru = (n, x, on) => { const c = on ? SY.wht : SY.dim; box(g, x, Y3, 96, 28, c, SY.bg); txt(g, n, x, Y3 + 5, c, 12, 700); };
  tru('TR 1', 92, b.ac1 || b.ac2 ? b.dc1 : false); tru('ESS TR', 250, b.dcEss === 'essTru'); bus('STAT INV BUS', 390, Y3, b.acStby, 108); tru('TR 2', 546, b.dc2);
  bus('DC BUS 1', 92, Y4, b.dc1); bus('DC ESS', 250, Y4, b.dcEss, 96); const ic = b.acStby === 'inv' ? SY.grn : SY.dim; box(g, 390, Y4, 70, 28, ic, SY.bg); txt(g, 'INV', 390, Y4 + 5, ic, 12, 700); bus('DC BUS 2', 546, Y4, b.dc2);
  bus('DC BAT', 318, Y5, b.dcBat, 96, 24);
  // Batterien
  const bc = !src.bat ? SY.dim : b.charge ? SY.grn : SY.amb; box(g, 318, YB, 150, 26, bc, SY.bg); txt(g, 'BAT ' + (src.bat ? f1(s.batV) + 'V ' + (s.batA > 0 ? '+' : s.batA < 0 ? '−' : '') + Math.abs(Math.round(s.batA)) + 'A' : 'OFF'), 318, YB + 5, bc, 12, 700);
  if (b.galley !== 'on' && (b.ac1 || b.ac2 || b.acEss)) txt(g, b.galley === 'shed' ? 'GALLEY SHED' : 'EMER ELEC', W - 18, 22, SY.amb, 12.5, 700, 'right');
}

/* ---------- Treibstoff ---------- */
function drawFuelSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height, F = R.FUEL;
  txt(g, 'FUEL', 18, 26, SY.wht, 15, 700, 'left');
  const tank = (sd, q) => {
    const cx = W / 2 + sd * 190, pts = [[W / 2 + sd * 78, 116], [W / 2 + sd * 300, 70], [W / 2 + sd * 308, 96], [W / 2 + sd * 78, 190]];
    g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    const f = clamp(q / F.cap, 0, 1); g.fillStyle = 'rgba(244,194,13,.28)'; g.fillRect(0, 190 - 125 * f, W, 200); g.restore();
    g.strokeStyle = SY.wht; g.lineWidth = 2; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke();
    txt(g, fmt(Math.round(q / 10) * 10), cx, 150, SY.grn, 24, 700); txt(g, 'KG', cx + sd * 62, 150, SY.cy, 11, 600);
  };
  tank(-1, s.L); tank(1, s.R);
  // Mitteltank mit den beiden Ventilen zu den Flügeltanks (Strahlpumpen)
  { const x0 = W / 2 - 68, y0 = 112, w = 136, h = 78, f = clamp(s.C / F.capC, 0, 1);
    g.fillStyle = 'rgba(244,194,13,.28)'; g.fillRect(x0, y0 + h * (1 - f), w, h * f); g.strokeStyle = SY.wht; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
    txt(g, 'CTR', W / 2, y0 + 20, SY.wht, 11, 600); txt(g, fmt(Math.round(s.C / 10) * 10), W / 2, y0 + 52, s.C > 1 ? SY.grn : SY.dim, 22, 700);
    for (const sd of [-1, 1]) { const on = sd < 0 ? s.xL : s.xR, x = W / 2 + sd * 73, c = on ? SY.grn : SY.wht; g.fillStyle = SY.bg; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x, y0 + 60, 8, 0, TAU); g.fill(); g.stroke(); line(g, on ? [[x - 7, y0 + 60], [x + 7, y0 + 60]] : [[x, y0 + 53], [x, y0 + 67]], c, 2.5); }
  }
  // Pumpen und Leitungen zu den Triebwerken
  const ey = 262;
  for (const sd of [-1, 1]) {
    const x = W / 2 + sd * 130, on = sd < 0 ? s.pumpsL : s.pumpsR, eng = sd < 0 ? s.eng1 : s.eng2;
    for (const o of [-14, 14]) { const c = on ? SY.grn : SY.wht; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x + o, 204, 10, 0, TAU); g.stroke(); if (on) { g.fillStyle = 'rgba(62,224,122,.25)'; g.fill(); } }
    const feed = (sd < 0 ? s.fromL : s.fromR) > 0;
    line(g, [[x, 216], [x, ey - 18]], feed || (s.xf && eng) ? SY.grn : SY.dim, 3);
    const c = eng ? SY.wht : SY.amb; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, ey, 30, 18, 0, 0, TAU); g.stroke();
    txt(g, 'ENG ' + (sd < 0 ? 1 : 2), x, ey + 5, c, 12, 700);
    txt(g, eng ? 'FF ' + fmt(sd < 0 ? s.ff1 : s.ff2) : 'SHUT DOWN', x, ey + 38, eng ? SY.grn : SY.amb, 12, 700);
  }
  // Crossfeed-Ventil
  const xc = W / 2, xy = 232, open = s.xf;
  line(g, [[W / 2 - 130, xy], [xc - 16, xy]], open ? SY.grn : SY.dim, 3); line(g, [[xc + 16, xy], [W / 2 + 130, xy]], open ? SY.grn : SY.dim, 3);
  g.strokeStyle = open ? SY.grn : SY.wht; g.lineWidth = 2.5; g.beginPath(); g.arc(xc, xy, 14, 0, TAU); g.stroke();
  line(g, open ? [[xc - 12, xy], [xc + 12, xy]] : [[xc, xy - 12], [xc, xy + 12]], open ? SY.grn : SY.wht, 3);
  txt(g, 'X FEED', xc, xy - 22, SY.cy, 11, 600);
  if (s.leak) { g.fillStyle = SY.amb; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(W / 2 - 168 + i * 7, ey - 14 + i * 9, 3, 0, TAU); g.fill(); } }
  // Zahlen unten
  const imb = Math.abs(s.imb);
  txt(g, 'FOB ' + fmt(Math.round(s.fob / 10) * 10), 18, H - 46, SY.wht, 14, 700, 'left');
  txt(g, 'F.USED ' + fmt(Math.round((s.fu1 + s.fu2) / 10) * 10), 18, H - 22, SY.wht, 14, 700, 'left');
  txt(g, 'FOB + USED ' + fmt(Math.round((s.fob + s.fu1 + s.fu2) / 10) * 10), W - 18, H - 46, s.disc > 150 ? SY.amb : SY.wht, 14, 700, 'right');
  txt(g, 'AT DEPARTURE ' + fmt(s.dep), W - 18, H - 22, SY.cy, 12.5, 600, 'right');
  if (imb >= F.imb) txt(g, 'WING IMBALANCE', W - 18, 26, SY.amb, 13, 700, 'right');
  else if (s.xL || s.xR) txt(g, 'CTR TK XFR', W - 18, 26, SY.grn, 13, 700, 'right');
}

/* ---------- Feuer ---------- */
function drawFireSyn(cvs, s) {
  const g = synBase(cvs), W = cvs.width, H = cvs.height;
  txt(g, 'FIRE', 18, 26, SY.wht, 15, 700, 'left');
  if (S.fire === 'cargo') {
    const sm = s.warn;
    const btn = (n, x, y, on, c) => { g.fillStyle = on ? c : '#1a2230'; g.beginPath(); g.roundRect ? g.roundRect(x - 70, y - 26, 140, 52, 8) : g.rect(x - 70, y - 26, 140, 52); g.fill(); txt(g, n, x, y + 5, on ? '#05080c' : SY.dim, 13, 800); };
    btn('FWD SMOKE', 170, 90, false, '#ff3b30'); btn('AFT SMOKE', 470, 90, sm, '#ff3b30');
    btn('BOTTLE 1 DISCH', 170, 180, s.hi, SY.amb); btn('BOTTLE 2 DISCH', 470, 180, s.lo, SY.amb);
    txt(g, 'AGENT IN AFT HOLD', 170, 250, SY.wht, 13, 600); txt(g, f1(s.conc) + ' %', 170, 282, s.conc >= 3 ? SY.grn : s.hi ? SY.amb : SY.dim, 28, 700);
    txt(g, 'ISOLATION VALVES', 470, 250, SY.wht, 13, 600); txt(g, s.warn || s.hi ? 'CLOSED' : 'OPEN', 470, 282, s.warn || s.hi ? SY.amb : SY.grn, 24, 700);
    if (s.land) txt(g, 'LANDED', W / 2, H - 18, SY.grn, 14, 700);
    return;
  }
  const eng = S.fire === 'eng';
  // Feuerknöpfe mit Schutzklappe: ENG 1, APU, ENG 2 (gedrückt und losgelassen steht der Knopf heraus)
  const handle = (n, x, lit, pulled) => {
    const y = 104 + pulled * 10, c = lit ? '#ff3b30' : '#2a3442';
    g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x - 64, y - 26, 128, 52, 10) : g.rect(x - 64, y - 26, 128, 52); g.fill();
    if (lit) { g.shadowColor = '#ff3b30'; g.shadowBlur = 20; g.fill(); g.shadowBlur = 0; }
    txt(g, n, x, y + 6, lit ? '#fff' : SY.dim, 15, 800);
    if (pulled > 0.5) txt(g, 'PUSHED', x, y + 44, SY.amb, 11.5, 700);
  };
  handle('ENG 1 FIRE', 120, eng && s.warn, eng ? s.handle : 0); handle('APU FIRE', 320, !eng && s.warn, 0); handle('ENG 2 FIRE', 520, false, 0);
  // Flaschen
  const bot = (n, x, used, armed) => { const c = used ? SY.amb : armed ? SY.grn : SY.wht; g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, 236, 22, 30, 0, 0, TAU); g.stroke(); txt(g, n, x, 241, c, 12.5, 700); txt(g, used ? 'DISCH' : armed ? 'ARMED' : '', x, 286, c, 11, 700); };
  if (eng) { bot('1', 90, s.botA, s.handle > 0.5); bot('2', 150, s.botB, s.handle > 0.5); txt(g, 'AGENT', 120, 196, SY.wht, 11, 600); }
  else { bot('1', 320, s.botA, s.shut); txt(g, 'AGENT', 320, 196, SY.wht, 11, 600); }
  // Schleifen
  const lp = (n, y, on) => txt(g, n + (on ? ' FIRE' : ' NORMAL'), 18, y, on ? SY.red : SY.grn, 12.5, 700, 'left');
  lp('LOOP A', H - 40, s.detA); lp('LOOP B', H - 18, s.detB);
  const st = [];
  if (eng && s.idle) st.push('THR LEVER 1 IDLE'); if (s.shut) st.push(eng ? 'ENG MASTER 1 OFF' : 'APU AUTO SHUT DOWN'); if (eng && s.handle > 0.5) st.push('FUEL · HYD · BLEED SHUT', 'GEN 1 OFF'); if (s.auto) st.push('AUTO DISCHARGE');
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
function drawHydChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 3000, 1000, v => fmt(v)], yR: [0, 100, 25, v => v + ' %', '#7c8aa0'], lines: [[R.HYD.use, '#f2a516']], series: [[s => s.P[0], HYC[0], 2.6], [s => s.P[1], HYC[1], 2.2], [s => s.P[2], HYC[2], 2.6], [s => s.Q[0] * 100, HYC[0], 1.4, 'R', [3, 3]]] }); }
function drawLandChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 160, 20, v => v + ' kt'], yR: [0, 3000, 1000, v => fmt(v), '#d6246e'], series: [[s => s.p, '#d6246e', 1.2, 'R'], [s => s.V, '#1d6fe0', 2.6], [s => s.W, '#16a34a', 1.8]], lines: r.stop.vsp && S.rwy === 'flood' ? [[r.stop.vsp, '#f2a516']] : [] }); }
function drawFuelChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 7000, 1000, v => fmt(v / 1000) + ' t'], series: [[s => s.C, '#e08a00', 2.2], [s => s.L, '#d6246e', 2.6], [s => s.R, '#1d6fe0', 2.6], [s => (s.fob + s.fu1 + s.fu2) / 2, '#8b96a8', 1.4, null, [4, 4]]] }); }
function drawFireChart(cvs, r, t) { tChart(cvs, r.run, r.T, t, { yL: [0, 8, 2, v => v + ' %'], lines: [[5, '#f2a516'], [3, '#e0364b']], series: [[s => s.conc, '#1d6fe0', 2.6], [s => s.smoke * 6, '#8b96a8', 1.6, null, [4, 4]]] }); }
