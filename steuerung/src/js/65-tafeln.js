// Grafiken im Menü und die kleine Anzeige oben rechts (Steuerhorn und Kugel, Rollbefehl, Schwingungsverlauf).
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(b, o) {                                                 // o: { x0, x1, y0, y1, xt:[[v, text]], yt, L, R, T, B, xl, yl }
  const { g, W, H } = b, L = o.L || 58, Rr = o.R || 14, top = o.T || 16, bot = H - (o.B || 46);
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - Rr), Y = v => bot - (v - o.y0) / (o.y1 - o.y0) * (bot - top);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted;
  g.textAlign = 'right'; for (const [v, t] of o.yt) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 7, Y(v) + 6); }
  g.textAlign = 'center'; for (const [v, t] of o.xt) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(t, X(v), bot + 21); }
  if (o.xl) g.fillText(o.xl, (L + W - Rr) / 2, H - 4); if (o.yl) { g.textAlign = 'left'; g.fillText(o.yl, L + 6, top + 16); }
  return { X, Y, L, Rr, top, bot };
}
function curve(g, pts, c, w, dash) { g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function dot(g, x, y, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); }
const RED = '#e0364b', BLU = '#1d6fe0', AMB = '#e09a1c', GRN = '#16a34a';
const MAGC = '#d6246e';
function drawForce() {                                                 // Knüppelkraft über der Geschwindigkeit, blosses Ruder zum Vergleich
  const b = chartBase($('#fcCv')), g = b.g, e = S.el || 10, V0 = span(20, 160, 40), P = k => V0.map(kt => R.stick({ kind: k, kt, e, trim: S.tab, back: S.back }).P * (e < 0 ? -1 : 1));
  const a = axes(b, { x0: 20, x1: 160, y0: -100, y1: 400, xt: [[40, '40'], [80, '80'], [120, '120'], [160, '160 kt']], yt: [[-100, '−100'], [0, '0'], [100, '100'], [200, '200'], [300, '300'], [400, '400']], yl: 'Stick force, N', xl: 'Airspeed' });
  const L = k => P(k).map((p, i) => [a.X(V0[i]), a.Y(clamp(p, -100, 400))]);
  g.strokeStyle = b.muted; g.lineWidth = 2; g.beginPath(); g.moveTo(a.X(20), a.Y(0)); g.lineTo(a.X(160), a.Y(0)); g.stroke();
  curve(g, L('plain'), b.muted, 2.5, [8, 6]); if (S.kind !== 'plain') curve(g, L(S.kind), MAGC, 4); const p = R.stick({ kind: S.kind, kt: S.kt, e, trim: S.tab, back: S.back }).P * (e < 0 ? -1 : 1); dot(g, a.X(S.kt), a.Y(clamp(p, -100, 400)), S.kind === 'plain' ? b.muted : MAGC);
}
function drawEff() {                                                    // Rest der Rollwirkung über der Geschwindigkeit
  const b = chartBase($('#efCv')), g = b.g, a = axes(b, { x0: 100, x1: 480, y0: -50, y1: 100, xt: [[100, '100'], [200, '200'], [300, '300'], [400, '400 kt']], yt: [[-50, '−50'], [0, '0'], [50, '50'], [100, '100 %']], yl: 'Aileron effect left', xl: 'Airspeed' }), V0 = span(100, 480, 40);
  g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(a.L, a.Y(0), b.W - a.L - a.Rr, a.bot - a.Y(0));
  curve(g, V0.map(v => [a.X(v), a.Y(R.eff(v, R.JET.vrIn) * 100)]), '#d9a800', 4); curve(g, V0.map(v => [a.X(v), a.Y(Math.max(-50, R.eff(v, R.JET.vrOut) * 100))]), '#e8730c', 4);
  dot(g, a.X(S.jkt), a.Y(R.eff(S.jkt, R.JET.vrOut) * 100), RED); if (S.inn) dot(g, a.X(S.jkt), a.Y(R.eff(S.jkt, R.JET.vrIn) * 100), '#d9a800');
}
let dampK = '', dampD = null;
function drawDamp() {                                                   // kleinste Dämpfung über der Geschwindigkeit; unter null: Flattern
  const jet = S.place === 'jet', key = jet ? [S.stiff, S.cg].join() : ['c', S.bal, S.play, S.ice].join(), x0 = jet ? 150 : 60, x1 = jet ? 650 : 240, p = jet ? R.wingPar(S) : R.ailPar(S), sc = jet ? 1 : 0.12;
  if (dampK !== key) { dampK = key; dampD = span(x0, x1, 70).map(v => [v, Math.min(...R.modes(p, v).filter(m => m.w > 0.5).map(m => m.g).concat([9]))]); }
  const b = chartBase($('#dpCv')), g = b.g, y = v => clamp(v * 100 * sc, -10, 10), a = axes(b, { x0, x1, y0: -10, y1: 10, xt: (jet ? [200, 300, 400, 500, 600] : [80, 120, 160, 200]).map((v, i, q) => [v, v + (i === q.length - 1 ? ' kt' : '')]), yt: [[0, '0']], yl: 'Damping', xl: 'Airspeed' });
  g.fillStyle = 'rgba(224,54,75,.13)'; g.fillRect(a.L, a.Y(0), b.W - a.L - a.Rr, a.bot - a.Y(0)); g.fillStyle = RED; g.font = `600 19px ${FONT}`; g.textAlign = 'left'; g.fillText('Flutter', a.L + 8, a.bot - 10); g.fillStyle = b.muted; g.fillText('Dies out', a.L + 8, a.Y(0) - 10);
  const vl = (v, t, c, dy) => { if (v > x1) return; curve(g, [[a.X(v), a.top], [a.X(v), a.bot]], c, 2.5, [7, 6]); g.fillStyle = c; g.textAlign = 'right'; g.fillText(t, a.X(v) - 6, a.top + dy); }; if (jet) { vl(445, 'VD', AMB, 16); vl(512, '1.15 VD', RED, 40); } else vl(163, 'VNE', RED, 16);
  curve(g, dampD.map(d => [a.X(d[0]), a.Y(y(d[1]))]), BLU, 4); const v = jet ? S.wkt : S.fkt, m = R.modes(p, v).filter(m => m.w > 0.5).map(m => m.g); dot(g, a.X(clamp(v, x0, x1)), a.Y(y(Math.min(9, ...m))), BLU);
}
function drawTrace() {
  const c = $('#trace'), g = c.getContext('2d'), W = c.width, H = c.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(11,18,32,.88)'; g.fillRect(0, 0, W, H); const mode = traceMode(); g.textAlign = 'center'; g.font = `600 20px ${FONT}`;
  const wheel = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#eaf1fb'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, 0.15, Math.PI - 0.15); g.stroke(); g.beginPath(); g.moveTo(-r, -4); g.lineTo(-r, -r * 0.55); g.moveTo(r, -4); g.lineTo(r, -r * 0.55); g.moveTo(-r, 4); g.lineTo(r, 4); g.stroke(); g.restore(); };
  if (mode === 'ball') {
    wheel(W * 0.2, 78, 42, CS.u.a * 1.1); const x = W * 0.66, r = 20, bx = clamp(-CS.s.ps / 6, -1, 1) * 92; g.strokeStyle = '#9db0cc'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 124, 58, 248, 48, 24); g.stroke(); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x + s * 26, 58); g.lineTo(x + s * 26, 106); } g.stroke(); g.fillStyle = Math.abs(bx) > 24 ? '#ff6072' : '#fff'; g.beginPath(); g.arc(x + bx, 82, r, 0, TAU); g.fill();
    g.fillStyle = '#9db0cc'; g.fillText('Control wheel', W * 0.2, 160); g.fillText(Math.abs(bx) > 24 ? 'Slip or skid' : 'Coordinated', x, 160);
  } else if (mode === 'roll') {
    wheel(W * 0.25, 82, 42, JS.a * 1.1); const x = W * 0.72, p = clamp(JS.p / 14, -1, 1), bad = !JS.r.locked && !S.inn && !S.spo && JS.r.eta < 0 && Math.abs(JS.a) > 0.4 && Math.abs(p) > 0.04 && Math.sign(p) !== Math.sign(JS.a); g.strokeStyle = bad ? '#ff6072' : '#4ade80'; g.lineWidth = 10; g.lineCap = 'butt'; g.fillStyle = g.strokeStyle;
    if (Math.abs(p) > 0.04) { const a0 = -Math.PI / 2, a1 = a0 + p * 1.7; g.beginPath(); g.arc(x, 100, 52, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); const s = Math.sign(p), tx = x + Math.cos(a1) * 52, ty = 100 + Math.sin(a1) * 52; g.save(); g.translate(tx, ty); g.rotate(a1 + (s > 0 ? Math.PI / 2 : -Math.PI / 2)); g.beginPath(); g.moveTo(24, 0); g.lineTo(-4, -16); g.lineTo(-4, 16); g.fill(); g.restore(); } else { g.fillStyle = '#9db0cc'; g.fillText('none', x, 100); }
    g.fillStyle = '#9db0cc'; g.fillText('Pilot commands', W * 0.25, 164); g.fillStyle = bad ? '#ff8a97' : '#9db0cc'; g.fillText(bad ? 'Rolls the wrong way' : 'Aircraft rolls', x, 164);
  } else if (mode === 'flut') {
    const P = (A, c) => curve(g, A.map((v, i) => [12 + i / 199 * (W - 24), 86 - clamp(v, -1, 1) * 62]), c, 4); g.strokeStyle = 'rgba(157,176,204,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 86); g.lineTo(W - 12, 86); g.stroke(); if (FTR.y.length > 1) { P(FTR.y, '#5bb8ff'); P(FTR.a, '#ffb03a'); } g.textAlign = 'left'; g.fillStyle = '#5bb8ff'; g.fillText('Bending', 14, 176); g.fillStyle = '#ffb03a'; g.fillText(S.place === 'jet' ? 'Twist' : 'Aileron', 120, 176);
  }
}
const traceMode = () => S.place === 'c172' ? S.cm === 'fly' ? S.view === 'tab' ? '' : 'ball' : S.cm === 'flut' ? 'flut' : '' : S.place === 'jet' ? S.jm === 'roll' ? 'roll' : S.jm === 'flut' ? 'flut' : '' : '';
