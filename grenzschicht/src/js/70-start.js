// Start: Teil wählen, Kameras, Anzeigen, Diagramme im Menü, Bedienung, hell/dunkel, Grösse, Bildschleife.
const MODE_VIEWS = {
  layer: [['section', 'Section', 'Section'], ['lens', 'Into the layer', 'Layer'], ['above', 'Upper surface', 'Above'], ['tunnel', 'Wind tunnel', 'Tunnel']],
  stall: [['section', 'Section', 'Section'], ['above', 'Upper surface', 'Above'], ['tunnel', 'Wind tunnel', 'Tunnel']],
  wings: [['above', 'From above', 'Above'], ['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['tunnel', 'Wind tunnel', 'Tunnel']],
  tail: [['side', 'From the side', 'Side'], ['quarter', 'Overview', 'All'], ['tail', 'At the tailplane', 'Tail'], ['tunnel', 'Wind tunnel', 'Tunnel']],
};
const BALL_VIEWS = [['section', 'Section', 'Section'], ['tunnel', 'Wind tunnel', 'Tunnel']];
let uiDirty = true, lastPanel = 0, tw = null, tickN = 0;
const views = () => S.mode === 'layer' && S.obj === 'ball' ? BALL_VIEWS : MODE_VIEWS[S.mode];
const runT = () => RUNS[S.run] && RUNS[S.run].mode === S.mode ? RUNS[S.run].T : 0;
function setMode(m, view) {
  if (m && m !== S.mode) { S.mode = m; if (!RUNS[S.run] || RUNS[S.run].mode !== m) S.run = 'free'; }
  const v = view || views()[0][0]; S.view = views().some(x => x[0] === v) ? v : views()[0][0];
  refresh(); buildViews(); go(S.view);
}
const sweepA = () => 24 * clamp(S.t / 18, 0, 1);
function refresh() {
  const sec = S.mode === 'layer' || S.mode === 'stall';
  SEC.visible = sec; WNG.visible = S.mode === 'wings'; TLG.visible = S.mode === 'tail'; TUN1.visible = sec; TUN2.visible = !sec;
  if (S.run === 'slow' && S.mode === 'stall') S.aoa = Math.round(sweepA() * 2) / 2; if (S.run === 'wslow' && S.mode === 'wings') S.wA = Math.round(sweepA() * 4) / 4;
  if (sec) secRebuild(); else if (S.mode === 'wings') wingRebuild(); else tailRebuild();
  $('#legend').hidden = S.view === 'tunnel'; $('#lgL').hidden = $('#lgT').hidden = !sec; $('#lgP').hidden = !(sec && S.press && S.obj !== 'ball');
  changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
let lastKey = '';
function setTime(t) { S.t = clamp(t, 0, runT()); const k = S.mode === 'stall' ? Math.round(sweepA() * 2) : S.mode === 'wings' ? Math.round(sweepA() * 4) : S.t; if (k !== lastKey) { lastKey = k; refresh(); } }
function startRun(r) { const R = RUNS[r]; S.run = r; S.t = 0; S.play = true; lastKey = ''; if (S.mode !== R.mode) setMode(R.mode); else refresh(); syncUi(); }

/* ---------- Kameras ---------- */
function buildViews() {
  const seg = $('#camSeg'), k = S.mode + (S.mode === 'layer' ? S.obj : ''); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = views().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.2 : 1, 1.42 / Math.max(0.5, camera.aspect)), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k ? lerp(1, f, k) : f)) });
  if (S.mode === 'layer' || S.mode === 'stall') {
    if (id === 'lens') { const l = LENS.position, m = V(LW.x + 1.2, LW.y - 1.2, ZF); return { t: m, p: m.clone().add(V(0.15, 0.35, 8.4 * Math.max(1, 1.1 / camera.aspect))) }; }
    if (id === 'above') return far(V(1.0, 0, -0.9), V(-2.4, 9.2, 8.6));
    if (id === 'tunnel') return far(V(4, -2.5, 0), V(-20, 17, 62), 0.7);
    return far(V(1.3, 0.6, 0), V(0.4, 1.7, 16.8));
  }
  if (S.mode === 'wings') {
    if (id === 'behind') return far(V(0.6, 0.2, 0), V(11, 5.6, 5.2));
    if (id === 'side') return far(V(1.2, 0.3, 2), V(-0.6, 2.4, 17));
    if (id === 'tunnel') return far(V(4, -2.5, 0), V(-25, 20, 72), 0.7);
    return far(V(0.1, 0, 0), V(1.6, 18, 0));
  }
  if (id === 'quarter') return far(V(0.2, -0.2, 0), V(-10.5, 6.2, 17.5));
  if (id === 'tail') return far(V(5.4, -0.2, 0), V(14.5, 4.2, 12.5));
  if (id === 'tunnel') return far(V(4, -2.5, 0), V(-25, 20, 72), 0.7);
  return far(V(-0.2, phone() ? 1.5 : 0.2, 0), V(0.3, 1.9, 24));
}
function go(id, instant) {
  S.view = id; const c = camPose(id); $('#legend').hidden = id === 'tunnel';
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (FL && isSec()) placeLens();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; changed();
}
controls.addEventListener('start', () => { tw = null; });

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const reTxt = V => (V / BL.NU / 1e6).toFixed(1) + ' million';
const isStalled = () => FL && FL.o.aoa > BL.polar(FL.o).amax + 0.4;
function hudHtml() {
  if (isBall()) return row('Airspeed', S.V + ' m/s') + row('Boundary layer', BF.turb ? 'turbulent' : 'laminar') + row('Separates at', BF.th + '° from the front') + row('Drag coefficient', BF.cd.toFixed(2), BF.cd > 0.4) + row('Reynolds number', Math.round(BF.Re / 1000) + ' 000', 0, 1);
  if (S.mode === 'layer') return row('Angle of attack', f1(S.aoa) + '°') + row('Airspeed', S.V + ' m/s', 0, 1) + row('Reynolds number', reTxt(S.V)) + row('Transition at', FL.f <= FL.bl.xt ? 'none' : pct(FL.bl.xt) + ' chord') + (FL.f < 0.985 ? row('Separation at', pct(FL.f) + ' chord', 1) : '') + row('Friction drag C<sub>D</sub>', FL.cdf.toFixed(4)) + row('Pressure drag C<sub>D</sub>', FL.cdp.toFixed(4), FL.cdp > 0.02, 1);
  if (S.mode === 'stall') { const p = BL.polar(FL.o); return row('Angle of attack', f1(S.aoa) + '°', isStalled()) + row('Critical angle', p.amax.toFixed(0) + '°') + row('C<sub>L</sub>', f2(FL.cl)) + row('C<sub>Lmax</sub>', f2(p.clmax), 0, 1) + row('C<sub>D</sub>', FL.cd.toFixed(3), FL.cd > 0.05) + row('Separation at', FL.f < 0.985 ? pct(FL.f) + ' chord' : 'none', FL.f < 0.7) + row('Centre of pressure', pct(FL.xcp) + ' chord', 0, 1); }
  if (S.mode === 'wings') { const e = WN.first, w = WN.margin <= 0; return row('Angle of attack', f1(S.wA) + '°') + row('Wing C<sub>L</sub>', f2(WN.CL)) + row('Stalled area', pct(WN.area), WN.area > 0.05) + row(w ? 'Stalls first' : 'Closest to the stall', WN.wide ? 'most of the span' : e < 0.33 ? 'at the root' : e > 0.62 ? 'near the tip' : 'mid-span', w) + row('Ailerons', WN.ail > 0.5 ? 'in stalled air' : WN.ail > 0 ? 'partly stalled' : 'working', WN.ail > 0) + (WN.area > 0.02 ? row('The nose wants to', WN.dCm > 0.012 ? 'pitch up' : 'drop', WN.dCm > 0.012) : ''); }
  return row('Angle of attack', Math.round(S.tA) + '°', S.tA > BL.ASW) + row('Elevator', Math.abs(S.de) < 0.5 ? 'neutral' : Math.abs(Math.round(S.de)) + '° ' + (S.de > 0 ? 'down' : 'up')) + row('Air at tailplane', TN.w > 0.3 ? 'wing wake' : 'clean', TN.w > 0.3) + row('Dynamic pressure there', Math.round((1 - TN.w) * 100) + ' %', TN.w > 0.3) + row('Pitching moment', Math.abs(TN.cm) < 0.012 ? 'balanced' : TN.cm > 0 ? 'nose up' : 'nose down', TN.cm > 0.012 && S.tA > 14);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
const sepE = o => { const p = BL.polar(o); return p.amax; };
function updCall() {
  let c = null;
  if (S.mode === 'stall' && FL) { const a = sepE(FL.o); if (S.aoa > a + 0.4) c = { k: 'red', s: 'Stall', b: 'Beyond the critical angle of attack' }; else if (S.aoa > a - 2.2) c = { k: 'amber', s: 'Close to the stall', b: 'Separation moves forward' }; }
  if (S.mode === 'layer' && S.obj === 'wing' && FL && isStalled()) c = { k: 'red', s: 'Stall', b: 'The layer has left the surface' };
  if (S.mode === 'wings' && WN && WN.margin <= 0) c = WN.wide ? { k: 'red', s: 'Stall', b: 'Most of the span at once' } : WN.ail > 0.5 && WN.first > 0.55 ? { k: 'red', s: 'Tip stall', b: 'Ailerons lose their effect' } : WN.first < 0.4 ? (WN.ail > 0.3 ? { k: 'red', s: 'Stall', b: 'It has reached the ailerons' } : { k: 'amber', s: 'Root stall', b: 'Ailerons still work' }) : { k: 'red', s: 'Stall', b: 'Large part of the span at once' };
  if (S.mode === 'tail' && TN) {
    const run = runT() > 0;
    if (TN.push && S.run === 'pusher') c = { k: 'blue', s: 'Stick pusher', b: 'Pushes the nose down' };
    else if (S.cfg === 'T' && S.tA > 27 && TN.w > 0.25) c = { k: 'red', s: 'Deep stall', b: TN.full > -0.04 ? 'Full push is not enough' : 'Tailplane in the wake' };
    else if (S.tA > BL.ASW) c = { k: 'red', s: 'Stall', b: S.cfg === 'T' ? 'The wake comes up to the tailplane' : 'Tailplane below the wake: the nose drops' };
    else if (S.tA > BL.SHAKE && !(run && S.t > 12)) c = { k: 'amber', s: 'Stick shaker', b: 'Reduce the angle of attack' };
    else if (run && S.run === 'pusher' && S.t > 14) c = { k: 'green', s: 'Recovered', b: 'It never reached the deep stall' };
    else if (run && S.run === 'low' && S.t > 13) c = { k: 'green', s: 'Recovered', b: 'Elevator worked all the time' };
  }
  const key = c ? c.k + c.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Diagramme im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(cvs, o) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = o.L || 62, R = o.R || 18, Tp = o.Tp || 18, B = 52;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 8, Y(v) + 6); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 24); }
  if (o.xl) { g.textAlign = 'right'; g.fillStyle = muted; g.fillText(o.xl, W - R, H - 5); }
  if (o.yl) { g.textAlign = 'left'; g.fillStyle = muted; g.fillText(o.yl, L + 6, Tp + 16); }
  return { g, ink, muted, grid, X, Y, W, H, L, R, Tp, B };
}
const poly = (A, pts, c, w, dash) => { const g = A.g; g.save(); g.beginPath(); g.rect(A.L, A.Tp - 4, A.W - A.L - A.R + 4, A.H - A.B - A.Tp + 8); g.clip(); g.strokeStyle = c; g.lineWidth = w || 4; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => { const px = A.X(x), py = A.Y(y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.restore(); };
const vline = (A, x, c, t, top) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(A.X(x), A.Tp); g.lineTo(A.X(x), A.H - A.B); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 19px ${FONT}`; const r = A.X(x) > A.W - 170; g.textAlign = r ? 'right' : 'left'; g.fillText(t, A.X(x) + (r ? -7 : 7), (top || A.Tp) + 18); } };
const dot = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = TH === THEME.dark ? '#091327' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(A.X(x), clamp(A.Y(y), A.Tp, A.H - A.B), 9, 0, TAU); g.fill(); g.stroke(); };
const txt = (A, x, y, c, t, al) => { A.g.fillStyle = c; A.g.font = `700 19px ${FONT}`; A.g.textAlign = al || 'left'; A.g.fillText(t, x, y); };
function drawVp() {
  if (!PRB) return; const p = PRB, A = axes($('#vpCv'), { x0: -0.3, x1: 1.1, y0: 0, y1: 1.2, yt: [0, 1], yf: v => v ? 'δ' : '0', xt: [0, 0.5, 1], xf: v => pct(v), xl: 'Speed in per cent of the outer flow', yl: 'Height' });
  const L = k => [...Array(41)].map((_, i) => { const e = i / 40 * 1.15; return [k === 'now' ? profU(e, p) : BL.prof(e, k === 'turb'), e]; });
  vline(A, 0, A.muted, ''); if (p.kind !== 'lam') poly(A, L('lam'), COL.lam, 2.5, [8, 7]); if (p.kind !== 'turb') poly(A, L('turb'), COL.turb, 2.5, [8, 7]);
  poly(A, L('now'), COL[p.kind], 6);
  setOut('#vpCap', { lam: `Laminar here: the speed rises evenly with height. The layer is ${mm(p.d)} thick. Dashed: a turbulent profile.`, turb: `Turbulent here: fast air close to the surface, so more friction but also more energy. The layer is ${mm(p.d)} thick. Dashed: a laminar profile.`, sep: 'Separated here: next to the surface the air flows forward. Dashed: attached profiles.' }[p.kind]);
}
function drawCf() {
  const P = FL.bl.p.filter(q => q.x > 0.015 && q.x <= FL.f), A = axes($('#cfCv'), { x0: 0, x1: 1, y0: 0, y1: 0.008, yt: [0, 0.004, 0.008], yf: v => v.toFixed(3), xt: [0, 0.25, 0.5, 0.75, 1], xf: pct, xl: 'Chord' });
  poly(A, P.filter(q => !q.turb).map(q => [q.x, q.cf]), COL.lam, 5); poly(A, P.filter(q => q.turb).map(q => [q.x, q.cf]), COL.turb, 5);
  if (FL.bl.xt < 0.97 && FL.bl.xt < FL.f) vline(A, FL.bl.xt, A.ink, 'Transition'); vline(A, S.probe, A.muted, '');
  setOut('#cfCap', FL.bl.xt < FL.f ? 'At the transition point the friction jumps up: turbulent air rubs harder on the surface.' : 'The layer separates before it becomes turbulent.');
}
function drawCl() {
  const o = FL.o, p = BL.polar(o), cl0 = BL.polar({ foil: S.foil, V: S.V }), dev = S.rough || S.vg || S.slat || S.flap, A = axes($('#clCv'), { x0: -2, x1: 26, y0: 0, y1: 3, yt: [0, 1, 2, 3], xt: [0, 5, 10, 15, 20, 25], xf: v => v + '°', xl: 'Angle of attack', yl: '' });
  if (dev) poly(A, cl0.pts.map(q => [q[0], q[1]]), '#8796ab', 3, [8, 7]);
  poly(A, p.pts.map(q => [q[0], q[2] * 5]), '#e0364b', 4); poly(A, p.pts.map(q => [q[0], q[1]]), '#16a34a', 5); vline(A, p.amax, A.ink, 'Critical angle ' + p.amax.toFixed(0) + '°');
  dot(A, S.aoa, FL.cd * 5, '#e0364b'); dot(A, S.aoa, FL.cl, '#16a34a');
  setOut('#clCap', (S.aoa <= p.amax ? 'Below the critical angle more angle of attack gives more lift.' : 'Beyond the critical angle lift falls and drag rises steeply.') + ' C<sub>D</sub> is drawn 5 times larger.');
}
function drawCp() {
  const P = FL.ys.map((q, i) => [FL.xx[i], 1 - (FL.bl.p[i].U / S.V) ** 2]), k = FL.f < 0.93, i1 = P.reduce((m, q, i) => q[1] < P[m][1] ? i : m, 0), dmp = FL.cl / Math.max(0.2, FL.att.cl), Q = P.map(([x, c]) => { const v = c * (c < 0 ? Math.min(1, dmp * 1.05) : 1); return [x, k && x > FL.f ? P[P.findIndex(q => q[0] >= FL.f)][1] * Math.min(1, dmp) : v]; }), mn = Math.min(...Q.map(q => q[1])), y1 = Math.max(2, Math.ceil(-mn));
  const st = y1 > 6 ? 4 : y1 > 3 ? 2 : 1, yt = []; for (let v = 0; v <= y1; v += st) yt.push(v);
  const A = axes($('#cpCv'), { x0: 0, x1: 1, y0: -1, y1, yt, yf: v => v ? '−' + v : '0', xt: [0, 0.25, 0.5, 0.75, 1], xf: pct, xl: 'Chord', yl: '' }), xm = P[i1][0], g = A.g;
  g.fillStyle = 'rgba(22,163,74,.13)'; g.fillRect(A.L, A.Tp, A.X(xm) - A.L, A.H - A.B - A.Tp); g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(A.X(xm), A.Tp, A.X(1) - A.X(xm), A.H - A.B - A.Tp);
  poly(A, Q.map(([x, c]) => [x, -c]), '#1d6fe0', 5); txt(A, A.X(1) - 8, A.Tp + 20, '#e0364b', 'Adverse: pressure rises', 'right'); if (xm > 0.2) txt(A, A.L + 8, A.H - A.B - 10, '#16a34a', 'Favourable');
  if (k) vline(A, FL.f, '#e0364b', 'Separation', A.Tp + 26);
  setOut('#cpCap', `Pressure coefficient, suction upwards. The lowest pressure is at ${pct(xm)} of the chord. Behind it the air must flow towards higher pressure` + (S.aoa > 9 ? ': at this angle of attack the rise is steep.' : '.'));
}
function drawSp() {
  const s = WN.st, A = axes($('#spCv'), { x0: 0, x1: 1, y0: 0, y1: 2.4, yt: [0, 0.8, 1.6, 2.4], yf: v => v.toFixed(1), xt: [0, 0.25, 0.5, 0.75, 1], xf: v => v === 0 ? 'Root' : v === 1 ? 'Tip' : pct(v), R: 30 }), g = A.g, D = s.map(q => [q.e, 1.45 * (q.ac / 14.6) * (q.ae + 2.1) / (q.ac + 2.1)]), M = s.map(q => [q.e, 1.45 * (q.ac / 14.6)]);
  g.fillStyle = 'rgba(11,87,208,.10)'; g.fillRect(A.X(0.62), A.Tp, A.X(0.94) - A.X(0.62), A.H - A.B - A.Tp); txt(A, A.X(0.78), A.H - A.B - 10, A.muted, 'Aileron', 'center');
  g.fillStyle = 'rgba(224,54,75,.30)'; for (let i = 0; i < s.length - 1; i++) if (D[i][1] > M[i][1]) { g.fillRect(A.X(D[i][0]), Math.max(A.Tp, A.Y(D[i][1])), A.X(D[i + 1][0]) - A.X(D[i][0]) + 1, A.Y(M[i][1]) - Math.max(A.Tp, A.Y(D[i][1]))); }
  poly(A, M, '#e0364b', 3.5, [9, 7]); poly(A, D, '#1d6fe0', 5);
  const st = BL.wingStall({ plan: S.plan, wash: S.wash, strip: S.strip, fence: S.fence, slatO: S.slatO });
  setOut('#spCap', `This wing starts to stall at about ${st.aoa.toFixed(0)}°, ` + (S.plan === 'ell' && !S.wash && !S.strip && !S.slatO ? 'almost everywhere at the same time.' : st.e < 0.33 ? 'at the root.' : st.e > 0.6 ? `near the tip (${pct(st.e)} of the half span).` : `at ${pct(st.e)} of the half span.`));
}
function drawCm() {
  const A = axes($('#cmCv'), { x0: 0, x1: 46, y0: -0.45, y1: 0.45, yt: [-0.4, 0, 0.4], yf: v => v > 0 ? 'Up' : v < 0 ? 'Down' : '0', xt: [0, 10, 20, 30, 40], xf: v => v + '°', xl: 'Angle of attack', L: 74 }), g = A.g, C1 = de => [...Array(93)].map((_, i) => [i / 2, BL.cmOf(S.cfg, i / 2, de)]);
  g.strokeStyle = A.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(A.L, A.Y(0)); g.lineTo(A.W - A.R, A.Y(0)); g.stroke();
  poly(A, C1(20), '#1d6fe0', 5); poly(A, C1(S.de), '#d6246e', 5); dot(A, S.tA, TN.cm, '#d6246e');
  const L = BL.locked(S.cfg);
  setOut('#cmCap', L ? `Between ${L[0]}° and ${L[1]}° even the elevator fully nose-down leaves a nose-up moment. The aircraft settles near ${L[1]}°: the deep stall.` : 'With the low tail of the A321neo the elevator can always push the nose down. There is no deep stall.');
}

/* ---------- Bedienung ---------- */
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const setS = (o, m, view) => { Object.assign(S, o); if (m && S.mode !== m) setMode(m, view); else refresh(); syncUi(); };
const sw = (id, k, m) => $(id).addEventListener('change', e => setS({ [k]: e.target.checked }, m));
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow'); sw('#tuftBtn', 'tufts'); sw('#roughBtn', 'rough', 'layer'); sw('#presBtn', 'press', 'layer'); sw('#rough2Btn', 'rough', 'stall'); sw('#pres2Btn', 'press', 'stall'); sw('#vgBtn', 'vg', 'stall'); sw('#slatBtn', 'slat', 'stall'); sw('#flapBtn', 'flap', 'stall');
sw('#strBtn', 'strip', 'wings'); sw('#fenBtn', 'fence', 'wings'); sw('#sloBtn', 'slatO', 'wings');
let pend = null;
const sld = (id, k, m, free) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (free) S.run = 'free'; if (S.mode !== m) { setMode(m); syncUi(); return; } if (!pend) pend = requestAnimationFrame(() => { pend = null; refresh(); if (k === 'probe' && S.view === 'lens') go('lens', true); syncUi(); }); });
sld('#pbSl', 'probe', 'layer'); sld('#laSl', 'aoa', 'layer'); sld('#lvSl', 'V', 'layer'); sld('#saSl', 'aoa', 'stall', 1); sld('#waSl', 'wA', 'wings', 1); sld('#woSl', 'wash', 'wings'); sld('#taSl', 'tA', 'tail', 1); sld('#teSl', 'de', 'tail', 1);
$$('.foilSeg [data-f]').forEach(b => b.addEventListener('click', () => setS({ foil: b.dataset.f })));
$$('#objSeg [data-o]').forEach(b => b.addEventListener('click', () => { S.obj = b.dataset.o; setMode('layer'); syncUi(); }));
$$('#ballSeg [data-b]').forEach(b => b.addEventListener('click', () => setS({ dimple: b.dataset.b === '1' })));
$$('#planSeg [data-p]').forEach(b => b.addEventListener('click', () => setS({ plan: b.dataset.p })));
$$('#cfgSeg [data-c]').forEach(b => b.addEventListener('click', () => setS({ cfg: b.dataset.c, run: 'free' })));
$$('#runSeg [data-r]').forEach(b => b.addEventListener('click', () => startRun(b.dataset.r)));
$('#slowBtn').addEventListener('click', () => startRun('slow')); $('#wslowBtn').addEventListener('click', () => startRun('wslow'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!runT()) return; if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const chk = { lblBtn: 'labels', flowBtn: 'flow', tuftBtn: 'tufts', roughBtn: 'rough', rough2Btn: 'rough', presBtn: 'press', pres2Btn: 'press', vgBtn: 'vg', slatBtn: 'slat', flapBtn: 'flap', strBtn: 'strip', fenBtn: 'fence', sloBtn: 'slatO' };
  for (const k in chk) $('#' + k).checked = !!S[chk[k]];
  const v = (id, k, t) => { const e = $('#' + id + 'Sl'); if (document.activeElement !== e || +e.value !== S[k]) e.value = S[k]; setOut('#' + id + 'Out', t); };
  v('pb', 'probe', pct(S.probe) + ' of the chord'); v('la', 'aoa', f1(S.aoa) + '°'); v('sa', 'aoa', f1(S.aoa) + '°'); v('lv', 'V', S.V + ' m/s · ' + Math.round(S.V * 1.944) + ' kt'); v('wa', 'wA', f1(S.wA) + '°'); v('wo', 'wash', S.wash ? 'Tip ' + f1(S.wash) + '° less' : 'None'); v('ta', 'tA', Math.round(S.tA) + '°'); v('te', 'de', Math.abs(S.de) < 0.5 ? 'Neutral' : Math.abs(Math.round(S.de)) + '° nose ' + (S.de > 0 ? 'down' : 'up'));
  const pr = (q, k, val) => $$(q).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === String(val)));
  pr('.foilSeg [data-f]', 'f', S.foil); pr('#objSeg [data-o]', 'o', S.obj); pr('#ballSeg [data-b]', 'b', S.dimple ? 1 : 0); pr('#planSeg [data-p]', 'p', S.plan); pr('#cfgSeg [data-c]', 'c', S.cfg); pr('#runSeg [data-r]', 'r', S.run); pr('#camSeg [data-v]', 'v', S.view);
  const w = S.obj === 'wing'; $('#wingCtl').hidden = $('#wingCtl2').hidden = !w; $('#ballCtl').hidden = w;
  $('#timebar').hidden = !runT(); tSl.max = runT() || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'layer' ? (w ? BL.FOILS[S.foil].n : S.dimple ? 'Golf ball' : 'Smooth ball') : S.mode === 'stall' ? BL.FOILS[S.foil].n : S.mode === 'wings' ? BL.PLAN[S.plan].n + ' wing' : runT() ? RUNS[S.run].n : BL.TAILS[S.cfg].n);
  setLabel(lblTail, 'Tailplane', TN && TN.w > 0.3 ? 'in the wake' : 'in clean air'); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  $('#specs').innerHTML = [['Reynolds number', 'Re = V · c ÷ ν'], ['Edge of the layer δ', '99 % of the outer speed'], ['Laminar', 'thin · little friction · separates early'], ['Turbulent', 'thick · more friction · separates late'], ['Stall', 'always at the critical angle of attack'], ['Root stalls first', 'rectangular wing'], ['Tip stalls first', 'swept or strongly tapered wing'], ['Deep stall', 'T-tail in the wake of the wing']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  if (Math.abs(a0 / camera.aspect - 1) > 0.12) go(S.view, !tw); changed();
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (runT() && S.play ? 160 : 500)) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('layer') && S.mode === 'layer' && S.obj === 'wing') { drawVp(); drawCf(); } if (vis('stall') && S.mode === 'stall') { drawCl(); drawCp(); } if (vis('wings') && S.mode === 'wings') drawSp(); if (vis('tail') && S.mode === 'tail') drawCm();
}
function step(dt, now) {
  if (S.play && runT() > 0) { setTime(S.t + dt); if (S.t >= runT()) S.play = false; if (now - lastUi > 150 || !S.play) syncUi(); }
  smokeU.uT.value += dt; lineMats.forEach(m => { if (m.uniforms.uT) m.uniforms.uT.value += dt; }); FANS.forEach(f => { f.rotation.x += dt * (S.mode === 'layer' || S.mode === 'stall' ? S.V : 50) * 0.16; });
  if (S.mode === 'layer' || S.mode === 'stall') secPlace(dt); else if (S.mode === 'wings') wingPlace(dt); else tailPlace(dt);
}
function draw(now) {
  const top = camera.position.y < 4.6; TUN1.userData.top.visible = TUN2.userData.top.visible = top;
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setOut('#hudCap', S.mode === 'layer' && S.obj === 'wing' ? 'Chord 1 m. Layer drawn 5 times thicker.' : S.mode === 'tail' ? (BL.locked(S.cfg) && S.tA > 27 ? 'Fully nose-down elevator: ' + (TN.full > 0.012 ? 'still nose up' : 'balanced') : '') : ''); setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (S.mode === 'tail') setLabel(lblTail, 'Tailplane', TN.w > 0.3 ? 'in the wake' : 'in clean air'); if (document.activeElement !== tSl) tSl.value = S.t; if (FL) setLabel(lblCp, 'Lift', 'centre of pressure at ' + pct(FL.xcp));
  }
  drawPanels(now); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); tickN++;
}
function tick(now) {
  if (!HOLD.on) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  draw(now);
}
const HOLD = { on: false };

/* ---------- Los ---------- */
const TABS = ['layer', 'stall', 'wings', 'tail'];
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (TABS.includes(n) && S.mode !== n) setMode(n); syncUi(); changed(); }, onLayout: resize });
setMode('layer', 'section'); resize(); go('section', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
// Für automatische Prüfungen: Bild von Hand weiterstellen
if (/[?&]debug/.test(location.search)) window.__dbg = { S, BL, go, act, setMode, setTime, HOLD, camera, controls, LB, get FL() { return FL; }, get WN() { return WN; }, get TN() { return TN; }, frame(dt, n) { for (let i = 0; i < (n || 1); i++) step(dt, performance.now()); if (tw) go(S.view, true); lastUi = 0; lastPanel = 0; draw(performance.now()); }, open: k => LES.open(k, 0), items: lessonItems };
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
