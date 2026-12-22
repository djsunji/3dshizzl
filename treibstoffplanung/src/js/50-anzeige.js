// Karte oben rechts, Tabellen und Grafiken in den Reitern und Lektionen.
function setOut(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.textContent = v; } }
function setHtml(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const PHASE = { taxi: 'Taxi', climb: 'Climb', cruise: 'Cruise', descent: 'Descent', hold: 'Holding near Porto', app: 'Approach to Porto', toalt: 'On the way to the alternate', last: 'Holding at 1,500 ft', back: 'On the way back' };
const TEXT = {
  taxi: ['Taxi fuel', 'Engine start, APU and taxi until take-off. Local conditions count: a long way to the runway or a de-icing queue needs more.'],
  trip: ['Trip fuel', 'From take-off (brake release) to landing in Porto: climb, cruise with the planned wind and level, descent, approach.'],
  cont: ['Contingency fuel', 'For what nobody can plan exactly: stronger headwind, a lower level, small detours. May be used from take-off on.'],
  alt: ['Destination alternate fuel', 'Missed approach at Porto, climb, cruise, descent, approach and landing at the alternate.'],
  frf: ['Final reserve fuel', '30 minutes in the hold at 1,500 ft above the aerodrome (45 minutes with piston engines). It should still be in the tank after landing.'],
  extra: ['Extra fuel', 'For delays you already expect: holding on arrival, weather, de-icing. The planning adds it.'],
  disc: ['Discretionary fuel', 'What the commander wants on top. Only the commander decides.'],
  add: ['Additional fuel', 'Only if the other amounts are not enough for an engine failure or loss of cabin pressure at the worst point of the route.'],
};
const altName = () => P.p.alt === 'none' ? 'no alternate' : AD[P.p.alt][2];
const layAt = kg => { const y = kg / TK.cap * TK.h; return LAYS.find(q => y <= q.y1 + 1e-6 && y > q.y0) || (kg <= 1 ? null : LAYS[LAYS.length - 1]); };
// Lage beim Flug: q = at(F, t)
function status(q) {
  const div = S.act.end === 'divert' || S.act.end === 'altn';
  if (div && (q.s.id === 'toalt' || S.act.end === 'divert')) return Object.assign({ e: F.land, where: AD[F.alt][2] }, judge(F.land, 0, P.L.frf, true));
  return Object.assign({ e: q.efob, where: 'Porto' }, judge(q.efob, P.p.alt === 'none' ? 0 : P.L.alt, P.L.frf, S.com));
}
function updHud() {
  const dot = c => $('#hudDot').style.setProperty('--c', c);
  if (S.scene === 'isl') {
    const q = atI(I, S.t), d = I.I.pnr - q.d; dot(q.back ? '#8b5cf6' : d > 0 ? '#16a34a' : '#f97316');
    setOut('#hudT', S.t >= I.end ? 'Landed' : q.back ? 'Back to Santiago' : d > 0 ? 'Both ways are open' : 'Easter Island only'); setHtml('#hudBody', `<div class="big">${(q.fob / 1000).toFixed(1)}<small>t on board</small></div>` + (q.back || S.t >= I.end ? '' : `<dl><dt>To go back</dt><dd class="${q.fob >= I.I.homeNeed(q.d) ? 'no' : 'yes'}">${(I.I.homeNeed(q.d) / 1000).toFixed(1)} t</dd><dt>To continue</dt><dd class="${q.fob >= I.I.goNeed(q.d) - 1 ? 'no' : 'yes'}">${(I.I.goNeed(q.d) / 1000).toFixed(1)} t</dd></dl>`));
    setOut('#hudCap', q.back || S.t >= I.end ? '' : d > 0 ? `${fmt(d)} NM to the point of no return` : 'Past the point of no return'); return;
  }
  const q = at(F, S.t), done = S.t >= F.end - 0.01;
  if (S.mode === 'plan') {
    const l = layAt(q.fob), n = l ? TEXT[l.k][0] : 'Tanks empty'; dot(l ? l.c : '#e11d2e'); setOut('#hudT', n); setHtml('#hudBody', `<div class="big">${kg10(q.fob)}<small>kg on board</small></div>`); setOut('#hudCap', done ? 'Everything in the plan is used up.' : PHASE[q.s.id]); return;
  }
  const st = status(q), quiz = S.case >= 0 && S.pick < 0, atA = st.where !== 'Porto'; dot(quiz ? '#2f7de1' : st.c); setOut('#hudT', quiz ? 'What do you do?' : done ? (S.act.end === 'dest2' ? 'Landed in Bilbao' : 'Landed in ' + (F.a.end === 'dest' ? 'Porto' : AD[F.alt][2])) : st.t);
  const rows = [['On board', q.fob]]; if (!done && S.act.end !== 'dest2') { rows.push(['Final reserve', P.L.frf]); if (!S.com && !atA && P.p.alt !== 'none') rows.push(['+ alternate', P.L.alt + P.L.frf]); }
  setHtml('#hudBody', `<div class="big">${kg10(done ? q.fob : st.e)}<small>${done ? 'kg left' : 'kg at ' + st.where}</small></div><dl>` + rows.slice(done ? 1 : 0).map(r => `<dt>${r[0]}</dt><dd>${kg10(r[1])} kg</dd>`).join('') + '</dl>');
  const left = Math.floor((q.efob - P.L.frf - (S.com ? 0 : P.L.alt)) / NEO.hold + 1e-6);
  setOut('#hudCap', quiz ? '' : done ? (q.fob >= P.L.frf - 1 ? 'Final reserve is untouched.' : 'Final reserve was used.') : q.s.id === 'hold' && !atA ? (left > 0 ? `${left} min of holding left` : st.call) : st.k === 'ok' ? PHASE[q.s.id] : st.call);
}

/* ---------- Grafiken ---------- */
function chartBase(cvs) {
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d;
  return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.line) };
}
function axes(b, x, y, xl) {   // x, y: { a, b, ticks, f }
  const { g, W, H, muted, grid } = b, L = 78, R = W - 18, U = 20, B = H - 58, X = v => L + (R - L) * (v - x.a) / (x.b - x.a), Y = v => B - (B - U) * (v - y.a) / (y.b - y.a);
  g.font = '600 18px ' + FONT; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1.5; g.textBaseline = 'middle'; g.textAlign = 'right';
  y.ticks.forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillText(y.f(v), L - 8, Y(v)); }); g.textAlign = 'center'; x.ticks.forEach(v => g.fillText(x.f(v), X(v), B + 18)); g.fillText(xl, (L + R) / 2, H - 12);
  return { X, Y, L, R, U, B };
}
const line = (g, A, pts, c, w, dash) => { g.strokeStyle = c; g.lineWidth = w || 4; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](A.X(p[0]), A.Y(p[1]))); g.stroke(); g.setLineDash([]); };
const put = (b, s, x, y, c, al) => { const g = b.g; g.font = '700 18px ' + FONT; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ar-bg').trim() || '#fff'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
const CHART = {
  // Contingency nach Methode und Trip fuel
  con(cvs) { const b = chartBase(cvs), A = axes(b, { a: 0, b: 20000, ticks: [0, 5000, 10000, 15000, 20000], f: v => v / 1000 + ' t' }, { a: 0, b: 1000, ticks: [0, 250, 500, 750, 1000], f: v => fmt(v) }, 'Trip fuel'), f = 190, g = b.g, m = P.p.con;
    line(g, A, [[0, f], [f / 0.05, f], [20000, 1000]], '#2f7de1', m === 'five' ? 6 : 3.5); line(g, A, [[0, f], [f / 0.03, f], [20000, 600]], '#16a34a', m === 'three' ? 6 : 3.5); line(g, A, [[0, f], [20000, f]], b.muted, 2, [8, 6]);
    put(b, '5 %', A.X(15600), A.Y(780) - 26, '#2f7de1', 'right'); put(b, '3 % with ERA', A.X(19600), A.Y(588) + 30, '#16a34a', 'right'); put(b, '5 minutes of holding', A.R - 6, A.Y(f) + 18, b.muted, 'right');
    const x = P.L.trip, y = Math.max(f, (m === 'three' ? 0.03 : 0.05) * x); g.fillStyle = '#f5b301'; g.beginPath(); g.arc(A.X(x), A.Y(y), 9, 0, TAU); g.fill(); g.strokeStyle = b.ink; g.lineWidth = 2; g.stroke(); put(b, 'Our flight', A.X(x) - 4, A.Y(y) - 24, b.ink, 'center'); },
  // Treibstoff an Bord über der Zeit: Plan und Wirklichkeit
  fuel(cvs) { const b = chartBase(cvs), g = b.g, R = S.mode === 'fly' ? F : fly(P, {}), pl = fly(P, {}), xe = Math.max(R.end, pl.end, 150), st = xe > 200 ? 60 : 30, tk = []; for (let v = 0; v <= xe; v += st) tk.push(v); const ym = 2000 * Math.ceil(P.block / 2000), A = axes(b, { a: 0, b: xe, ticks: tk, f: clock }, { a: 0, b: ym, ticks: Array.from({ length: ym / 2000 + 1 }, (_, i) => i * 2000), f: v => v / 1000 + (v ? ' t' : '') }, 'Time since start-up');
    const band = (a, z, c, s) => { g.globalAlpha = 0.24; g.fillStyle = c; g.fillRect(A.L, A.Y(z), A.R - A.L, A.Y(a) - A.Y(z)); g.globalAlpha = 1; put(b, s, A.L + 8, (A.Y(a) + A.Y(z)) / 2, b.ink); }; band(0, P.L.frf, LAY.frf[1], 'Final reserve'); if (P.L.alt > 100) band(P.L.frf, P.L.frf + P.L.alt, LAY.alt[1], 'Alternate');
    line(g, A, [[0, P.block]].concat(pl.seg.map(s => [s.t1, P.block - s.u1])), b.muted, 3, [9, 7]); const pts = [[0, P.block]]; R.seg.forEach(s => { if (s.t1 <= S.t) pts.push([s.t1, P.block - s.u1]); }); const q = at(R, S.t); pts.push([q.t, q.fob]); line(g, A, pts, '#2f7de1', 5); g.fillStyle = '#2f7de1'; g.beginPath(); g.arc(A.X(q.t), A.Y(q.fob), 8, 0, TAU); g.fill();
    put(b, 'Plan', A.X(34), A.Y(P.block * 0.93) - 4, b.muted); },
  // Insel: an Bord, nötig zurück, nötig weiter
  pnr(cvs) { const b = chartBase(cvs), g = b.g, Q = I.I, A = axes(b, { a: 0, b: 2100, ticks: [0, 500, 1000, 1500, 2000], f: v => fmt(v) }, { a: 0, b: 45000, ticks: [0, 10000, 20000, 30000, 40000], f: v => v / 1000 + (v ? ' t' : '') }, 'NM from Santiago'), s = f => { const p = []; for (let d = 150; d <= DI; d += 40) p.push([d, f(d)]); return p; };
    line(g, A, s(Q.homeNeed), '#8b5cf6', 4); line(g, A, s(Q.goNeed), '#f97316', 4, [10, 7]); line(g, A, s(Q.fob), '#2f7de1', 5); g.strokeStyle = b.ink; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(A.X(Q.pnr), A.U); g.lineTo(A.X(Q.pnr), A.B); g.stroke(); g.setLineDash([]);
    put(b, 'On board', A.X(560), A.Y(Q.fob(560)) - 22, '#2f7de1'); put(b, 'Needed to continue', A.X(120), A.Y(Q.goNeed(120)) + 66, '#f97316'); put(b, 'Needed to go home', A.X(420), A.Y(Q.homeNeed(420)) + 26, '#8b5cf6'); put(b, 'PNR', A.X(Q.pnr) + 6, A.U + 12, b.ink);
    if (S.scene === 'isl') { const q = atI(I, S.t); g.fillStyle = q.back ? '#8b5cf6' : '#2f7de1'; g.beginPath(); g.arc(A.X(Math.max(0, q.d)), A.Y(q.fob), 8, 0, TAU); g.fill(); } },
};
const CAP = { con: 'Contingency fuel in kg. The dashed line is the minimum of five minutes.', fuel: 'Blue: our flight. Dashed: the plan.', pnr: 'Home is possible as long as blue is above violet.' };
const chartTag = k => `<canvas class="chart" data-ch="${k}" width="640" height="${k === 'pnr' ? 380 : 340}" aria-label="${CAP[k]}"></canvas><p class="scrcap">${CAP[k]}</p>`;
