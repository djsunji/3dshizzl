// Diagramme im Menü: Druck im Rohr, Druck über die Sehne, Auftriebskurve, Zirkulation, Anstellwinkel im Horizontalflug.
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(cvs, o) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = o.L || 62, R = o.R || 18, Tp = o.Tp || 18, B = 52;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 8, Y(v) + 6); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 24); }
  if (o.xl) { g.textAlign = 'right'; g.fillStyle = muted; g.fillText(o.xl, W - R, H - 5); }
  return { g, ink, muted, grid, X, Y, W, H, L, R, Tp, B };
}
const poly = (A, pts, c, w, dash) => { const g = A.g; g.save(); g.beginPath(); g.rect(A.L, A.Tp - 4, A.W - A.L - A.R + 4, A.H - A.B - A.Tp + 8); g.clip(); g.strokeStyle = c; g.lineWidth = w || 4; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => { const px = A.X(x), py = A.Y(y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.restore(); };
const fillP = (A, pts, c) => { const g = A.g; g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.fill(); };
const vline = (A, x, c, t, top) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(A.X(x), A.Tp); g.lineTo(A.X(x), A.H - A.B); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 19px ${FONT}`; const r = A.X(x) > A.W - 190; g.textAlign = r ? 'right' : 'left'; g.fillText(t, A.X(x) + (r ? -7 : 7), (top || A.Tp) + 18); } };
const dot = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = TH === THEME.dark ? '#091327' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(clamp(A.X(x), A.L, A.W - A.R), clamp(A.Y(y), A.Tp, A.H - A.B), 9, 0, TAU); g.fill(); g.stroke(); };
const txt = (A, x, y, c, t, al) => { A.g.fillStyle = c; A.g.font = `700 19px ${FONT}`; A.g.textAlign = al || 'left'; A.g.fillText(t, x, y); };
const zero = A => { A.g.strokeStyle = A.ink; A.g.lineWidth = 2; A.g.beginPath(); A.g.moveTo(A.L, A.Y(0)); A.g.lineTo(A.W - A.R, A.Y(0)); A.g.stroke(); };
function drawBn() {
  const qt = TB.at(AU.TUBE.throat).q, top = Math.max(600, qt * 1.25), st = top > 3000 ? 2000 : top > 1200 ? 500 : 200, yt = []; for (let v = 0; v <= top; v += st) yt.push(-v);
  const A = axes($('#bnCv'), { x0: 0, x1: 2.6, y0: -top, y1: top * 0.1, yt, yf: v => v ? '−' + sp(-v) : '0', xt: [0.3, 1.2, 2.4], xf: v => ({ 0.3: 'Inlet', 1.2: 'Throat', 2.4: 'Outlet' })[v], xl: 'Pa', L: 82 }), P = [...Array(79)].map((_, i) => [i / 30, -TB.at(i / 30).q]);
  fillP(A, [...P, [2.6, -top], [0, -top]], 'rgba(29,111,224,.22)'); fillP(A, [...P, [2.6, 0], [0, 0]], 'rgba(242,165,22,.30)'); poly(A, P, '#1d6fe0', 5); poly(A, [[0, 0], [2.6, 0]], '#d6246e', 5);
  setOut('#bnCap', S.k > 0.97 ? 'A tube of constant width: the speed and both pressures stay the same.' : `Compared with the room, the static pressure is ${sp(TB.at(0.3).q)} Pa lower at the inlet and ${sp(qt)} Pa lower in the throat. Dynamic pressure fills the gap, so the total stays the same.`);
}
function drawCp() {
  const mn = Math.min(...FL.cp), y1 = Math.max(2, Math.ceil(-mn)), st = y1 > 6 ? 4 : y1 > 3 ? 2 : 1, yt = []; for (let v = -1; v <= y1; v++) if (v === -1 || v % st === 0) yt.push(v);
  const A = axes($('#cpCv'), { x0: 0, x1: 1, y0: -1.1, y1, yt, yf: v => v > 0 ? '−' + v : v < 0 ? '+1' : '0', xt: [0, 0.25, 0.5, 0.75, 1], xf: pct, xl: 'Chord' }), U = FL.up.map(q => [q[0], -q[1]]), L = FL.lo.map(q => [q[0], -q[1]]);
  fillP(A, [...U, ...L.slice().reverse()], 'rgba(22,163,74,.14)'); zero(A); poly(A, L, '#e8590c', 5); poly(A, U, '#1d6fe0', 5); if (S.res === 'cp' && FL.xcp > 0 && FL.xcp < 1) vline(A, FL.xcp, '#16a34a', 'CP'); if (S.res === 'ac') vline(A, 0.25, '#7c3aed', 'AC');
  setOut('#cpCap', `Pressure coefficient, low pressure upwards. The green area between the curves is the lift. Lowest pressure at ${pct(FL.xMin)} of the chord.`);
}
function drawCl() {
  const A = axes($('#clCv'), { x0: -9, x1: 18, y0: -1, y1: 2.2, yt: [-1, 0, 1, 2], yf: v => v < 0 ? '−1' : v, xt: [-8, -4, 0, 4, 8, 12, 16], xf: v => (v < 0 ? '−' + -v : v) + '°', xl: 'Angle of attack' }), ln = (f, a, b) => { const q = AU.liftLine(f); return [[a, q.s * (a - q.a0)], [b, q.s * (b - q.a0)]]; }, a0 = AU.liftLine(S.foil).a0;
  zero(A); for (const f of ['s0', 'c2', 'c4', 'inv']) if (f !== S.foil && (f !== 'inv')) poly(A, ln(f, -8, 12), A.muted, 2, [8, 7]); poly(A, ln(S.foil, -8, 12), '#16a34a', 5); vline(A, 16, '#e0364b', 'Real stall'); dot(A, S.aoa, FL.cl, '#16a34a');
  setOut('#clCap', `This section has no lift at ${f1(a0)}°. Each degree adds about 0.12 to C<sub>L</sub>. Dashed: the other sections. More camber moves the line up, but the slope stays the same.`);
}
function drawVx() {
  if (isTank()) {
    const W = Math.PI * Math.sin(AU.TANK.alpha * DEG), A = axes($('#vxCv'), { x0: 0, x1: 12, y0: 0, y1: 1.1, yt: [0, 0.5, 1], yf: pct, xt: [0, 3, 6, 9, 12], xf: v => v + ' s', L: 82 }), P = TK ? TK.out.map(q => [q.t, Math.max(0, q.gam / W)]) : []; poly(A, [[0, 1], [12, 1]], A.muted, 2, [8, 7]); poly(A, P, '#22c7b8', 5); vline(A, AU.TANK.dist, A.muted, 'Wing stops'); if (TK) { const q = TK.at(S.t).a; dot(A, S.t, q.gam / W, '#22c7b8'); }
    setOut('#vxCap', 'Circulation around the wing, compared with its final value (dashed). It builds up while the starting vortex is left behind. When the wing stops, it goes into the water.'); return;
  }
  if (isCyl()) { const A = axes($('#vxCv'), { x0: 0, x1: 2.4, y0: 0, y1: 16, yt: [0, 5, 10, 15], xt: [0, 0.5, 1, 1.5, 2], xf: v => v + ' V', xl: 'Speed of the surface' }); poly(A, [[0, 0], [2.4, 2.4 * TAU]], '#16a34a', 5); dot(A, S.spin, FL.cl, '#16a34a'); txt(A, A.L + 8, A.Tp + 18, A.muted, 'CL'); setOut('#vxCap', 'Lift coefficient in ideal air, based on the diameter. Lift grows in step with the circulation. In real air it is much lower, but still higher than on a wing.'); return; }
  const c = AU.flow({ foil: S.foil, aoa: S.aoa }).cl, y1 = Math.max(1, Math.ceil(Math.abs(c) * 1.5)), k = S.part === 'stream' ? 0 : S.part === 'swirl' ? 1 : S.kc, A = axes($('#vxCv'), { x0: 0, x1: 1.5, y0: Math.min(0, -y1 * (c < 0)), y1, yt: [0, y1 / 2, y1], xt: [0, 0.5, 1, 1.5], xf: pct, xl: 'Circulation' }); poly(A, [[0, 0], [1.5, c * 1.5]], '#16a34a', 5); vline(A, 1, '#22c7b8', 'Kutta condition'); dot(A, k, c * k, '#16a34a'); txt(A, A.L + 8, A.Tp + 18, A.muted, 'CL');
  setOut('#vxCap', 'Lift is proportional to the circulation. Only at 100 % does the air leave the trailing edge smoothly.');
}
function drawLv() {
  const A = axes($('#lvCv'), { x0: 45, x1: 128, y0: 0, y1: 20, yt: [0, 5, 10, 15, 20], yf: v => v + '°', xt: [50, 60, 80, 100, 120], xl: 'IAS in kt', L: 70 }), P = []; for (let k = Math.max(46, LV.vs); k <= 126; k++) P.push([k, AU.level({ kt: k, ft: S.ft, kg: S.kg }).aoa]);
  const g = A.g; g.fillStyle = 'rgba(224,54,75,.14)'; g.fillRect(A.L, A.Tp, A.X(LV.vs) - A.L, A.H - A.B - A.Tp); vline(A, LV.vs, '#e0364b', 'Stall ' + Math.round(LV.vs) + ' kt'); poly(A, P, '#1d6fe0', 5); dot(A, S.kt, LV.aoa, '#1d6fe0');
  setOut('#lvCap', 'Slower flight needs a larger angle of attack. The curve depends on the indicated airspeed and the mass, not on the altitude.');
  const h = [['½ · ρ · V² (dynamic pressure)', sp(LV.q) + ' Pa'], ['S (wing area)', '16.2 m²'], ['C<sub>L</sub> (needed)', f2(LV.cl)], ['Lift = weight', sp(LV.W) + ' N']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''); setOut('#lfTab', h);
}
