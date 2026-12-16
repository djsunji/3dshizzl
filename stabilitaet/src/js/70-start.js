// Start: Teil wählen, Kameras, Anzeigen (oben rechts, Diagramme im Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  static: [['side', 'From the side', 'Side'], ['front', 'From ahead', 'Ahead'], ['above', 'From above', 'Above'], ['cg', 'CG and neutral point', 'CG']],
  modes: [['chase', 'Chase', 'Chase'], ['side', 'From the side', 'Side'], ['behind', 'From behind', 'Behind'], ['above', 'From above', 'Above']],
};
const AXIS_VIEW = { pitch: 'side', yaw: 'above', roll: 'front' };
const RUN_VIEW = { phugoid: 'side', short: 'side', roll: 'behind', spiral: 'chase', dutch: 'chase' };
let uiDirty = true, lastPanel = 0;
const runT = () => S.mode === 'static' ? (STN ? (STN.stop || STATIC[S.axis].T) : 1) : (SIM ? (SIM.stop || RUNS[S.run].T) : 1);
const rateNow = () => (S.mode === 'static' ? STATIC[S.axis].rate : RUNS[S.run].rate) * (S.speed || 1);
function setMode(m, view) {
  S.mode = m || S.mode;
  rebuild(true);
  const L = MODE_VIEWS[S.mode], def = S.mode === 'static' ? AXIS_VIEW[S.axis] : RUN_VIEW[S.run];
  S.view = view && L.some(x => x[0] === view) ? view : def;
  buildViews(); go(S.view);
}
// Auslegung oder Vorführung geändert: neu rechnen und von vorn
function rebuild(keepView) {
  applyShape(); placeMarks();
  if (S.mode === 'static') staticRebuild(); else modesRebuild();
  S.t = 0; S.play = true;
  visibility(); changed();
  if (!keepView && S.mode === 'modes') camFollow();
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function visibility() {
  const st = S.mode === 'static';
  STING.visible = st; ARR.visible = st; MARK.visible = st && S.axis === 'pitch'; MODEG.visible = !st;
  flowPts.visible = st && S.flow;
  $('#legend').hidden = st; if (!st) $('#legend').innerHTML = trailLegend();
  $('#boxPitch').hidden = S.axis !== 'pitch'; $('#boxYaw').hidden = S.axis !== 'yaw'; $('#boxRoll').hidden = S.axis !== 'roll';
  if (st) placeSting(S.axis);
}

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const trailLen = () => SIM ? DISP[S.run].sV * SIM.D.V * RUNS[S.run].keep : 200;
function camPose(id) {
  const f = phone() ? 1.3 : 1, far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'static') {
    if (id === 'side') return far(V(-3, 1, 0), V(-3, 5, 74));
    if (id === 'front') return far(V(0, 1, 0), V(86, 9, 0.01));
    if (id === 'above') return far(V(-3, 0, 0), V(-3, 100, 0.01));
    if (id === 'cg') return far(V(-0.6, 3.0, 0), V(-0.6, 6.5, 30));
    return far(V(-3, 0, 0), V(58, 34, 72));
  }
  const ac = AC_G.position.clone(), L = trailLen(), fit = (L + 90) / (2 * Math.tan(camera.fov * DEG / 2) * Math.max(0.6, camera.aspect));
  if (id === 'side') { const t = ac.clone().add(V(-L / 2 + 22, 0, 0)); return far(t, t.clone().add(V(0, fit * 0.08, fit))); }
  if (id === 'above') { const t = ac.clone().add(V(-L / 2 + 22, 0, 0)); return far(t, t.clone().add(V(0, fit, 0.01))); }
  if (id === 'behind') return far(ac.clone().add(V(-L * 0.15, 0, 0)), ac.clone().add(V(-L * 0.15 - 75, 13, 0)));
  // Verfolger: Flugzeug links unter der Mitte, frei von der Tafel oben rechts; der Pfad läuft nach links hinten
  const d = (L * 0.38 + 55) * Math.max(1, 1.2 / Math.max(0.5, camera.aspect)), t = ac.clone().add(V(-L * 0.08, d * 0.06, -d * 0.12));
  return far(t, t.clone().add(V(-0.62, 0.42, 0.66).normalize().multiplyScalar(d)));
}
let tw = null;
const lastAc = V(0, 0, 0);
function camFollow() { lastAc.copy(AC_G.position); }
function go(id, instant) {
  S.view = id; visibility();
  if (S.mode === 'modes') { modesPlace(); camFollow(); }
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed();
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const CLS = { stable: 'Moment back', neutral: 'No moment', unstable: 'Moment away' };
const pctMac = v => Math.round(v) + ' % MAC';
function periodTxt(o) {
  if (!o) return '—';
  if (o.osc) return f1(o.period) + ' s';
  if (!isFinite(o.tau) || Math.abs(o.tau) > 300) return 'nearly neutral';
  return (o.tau < 0 ? 'diverges, τ ' : 'τ ') + f1(Math.abs(o.tau)) + ' s';
}
const zetaTxt = o => o && o.osc ? f2(o.zeta) : '—';
const halfTxt = o => !o || !isFinite(o.t2) || o.t2 > 300 ? '—' : (o.re > 0 ? 'doubles ' : 'halves ') + (o.t2 < 10 ? f1(o.t2) : fmt(o.t2)) + ' s';
function hudHtml() {
  if (S.mode === 'static' && STN) {
    const a = sampleArr(STN, STN.ang, S.t), c = coeffs(cfgNow()), cls = STN.cls;
    let h = row(STATIC[S.axis].n + ' now', deg(a, 1)) + row('Reaction', CLS[cls], cls === 'unstable');
    if (S.axis === 'pitch') h += row('Centre of gravity', pctMac(S.cg), S.cg < AC.CG_FWD || S.cg > AC.CG_AFT, 1) + row('Neutral point', pctMac(neutralPt(S.tail)), 0, 1) + row('Static margin', (c.sm * 100 >= 0 ? '' : '−') + Math.abs(Math.round(c.sm * 100)) + ' % MAC', c.sm <= 0);
    if (S.axis === 'yaw') h += row('Fin size', S.fin + ' %', 0, 1) + row('C<sub>nβ</sub> (per rad)', (c.Cnb >= 0 ? '+' : '−') + Math.abs(c.Cnb).toFixed(3), c.Cnb <= 0);
    if (S.axis === 'roll') h += row('Sideslip', deg(sampleArr(STN, STN.slip, S.t), 1)) + row('C<sub>lβ</sub> (per rad)', (c.Clb >= 0 ? '+' : '−') + Math.abs(c.Clb).toFixed(3), c.Clb >= 0);
    return h;
  }
  if (S.mode === 'modes' && SIM && MD) {
    const X = sample(SIM, Math.min(S.t, SIM.t[SIM.t.length - 1])), o = MD[S.run], D = SIM.D;
    const n = sampleArr({ h: SIM.h }, SIM.n, S.t);
    let h = row(o.osc ? 'Period · ζ' : 'Time constant', o.osc ? f1(o.period) + ' s · ' + f2(o.zeta) : periodTxt(o), o.re > 0.003);
    const spd = X[IX.u] / KTMS, hgt = X[IX.h] / FTM;
    const r = {
      speed: () => row('Speed', sgn(spd, 1) + ' kt'), height: () => row('Height', sgn(hgt, 0) + ' ft'), aoa: () => row('Angle of attack', deg(X[IX.a], 1)),
      pitch: () => row('Pitch attitude', deg(X[IX.th], 1)), bank: () => row('Bank', deg(X[IX.ph], 1)), hdg: () => row('Heading', deg(X[IX.ps], 1)),
      slip: () => row('Sideslip', deg(X[IX.b], 1)), p: () => row('Roll rate', sgn(X[IX.p] / DEG, 1) + '°/s'), n: () => row('Load factor', f2(n) + ' g'),
    };
    const L = { phugoid: ['speed', 'height', 'pitch', 'aoa'], short: ['aoa', 'pitch', 'n', 'speed'], roll: ['p', 'bank', 'hdg', 'slip'], spiral: ['bank', 'hdg', 'height', 'speed'], dutch: ['slip', 'hdg', 'bank', 'p'] }[S.run];
    L.forEach((k, i) => { h += r[k]().replace('<tr>', i > 1 ? '<tr class="mi">' : '<tr>'); });
    void D;
    return h;
  }
  return '';
}

/* ---------- Diagramme im Menü ---------- */
// Diagramme in echter Grösse zeichnen: Breite wie im Menü, Höhe im Verhältnis der Vorgabe, scharf auf Retina
function chartBase(cv) {
  if (!cv._r) cv._r = cv.height / cv.width;
  const dpr = Math.min(2.5, devicePixelRatio || 1), W = Math.round(cv.clientWidth || cv._W || 380), H = Math.round(Math.max(150, W * cv._r * (W < 420 ? 1.12 : 1)));
  if (cv._W !== W || cv._H !== H || cv._d !== dpr) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv._W = W; cv._H = H; cv._d = dpr; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const cs = getComputedStyle(document.documentElement); return { g, W, H, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid };
}
function axes(cvs, o) {
  const { g, ink, muted, grid, W, H } = chartBase(cvs), L = o.L || 52, R = o.R || 16, Tp = Math.max(o.Tp || 14, o.yl ? 30 : 0), B = 40;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  g.font = `500 12px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 6, Y(v) + 4); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 18); }
  if (o.xl) { g.textAlign = 'right'; g.fillStyle = muted; g.fillText(o.xl, W - R, H - 4); }
  if (o.yl) { g.textAlign = 'left'; g.fillStyle = muted; g.fillText(o.yl, 6, 14); }
  return { g, ink, muted, grid, X, Y, W, H, L, R, Tp, B };
}
const poly = (A, pts, c, w, dash, alpha) => { const g = A.g; g.globalAlpha = alpha === undefined ? 1 : alpha; g.strokeStyle = c; g.lineWidth = w || 2.6; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => { const px = A.X(x), py = A.Y(y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; };
const vline = (A, x, c, t, dash) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 1.6; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(A.X(x), A.Tp); g.lineTo(A.X(x), A.H - A.B); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 12px ${FONT}`; g.textAlign = A.X(x) > A.W - 90 ? 'right' : 'left'; g.fillText(t, A.X(x) + (A.X(x) > A.W - 90 ? -5 : 5), A.Tp + 12); } };
const dot = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = TH === THEME.dark ? '#091327' : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); };
const ALPHA_TRIM = 2;                // Anstellwinkel im Trimm (°), nur für die Achse des Diagramms
function drawCm() {
  const A = axes($('#cmCv'), { x0: -4, x1: 10, y0: -0.6, y1: 0.6, yt: [-0.6, -0.3, 0, 0.3, 0.6], yf: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1), xt: [-4, -2, 0, 2, 4, 6, 8, 10], xf: v => v + '°', xl: 'Angle of attack', yl: 'Cₘ (nose up +)' });
  const line = cg => { const sm = (neutralPt(S.tail) - cg) / 100; return [[-4, -AC.CLa * sm * (-4 - ALPHA_TRIM) * DEG], [10, -AC.CLa * sm * (10 - ALPHA_TRIM) * DEG]]; };
  const g = A.g; g.strokeStyle = A.muted; g.lineWidth = 1.4; g.beginPath(); g.moveTo(A.L, A.Y(0)); g.lineTo(A.W - A.R, A.Y(0)); g.stroke();
  vline(A, ALPHA_TRIM, A.muted, 'Trim', [3, 4]);
  poly(A, line(neutralPt(S.tail)), C.violet, 2.2, [7, 5]); poly(A, line(AC.CG_FWD), C.green, 2.2); poly(A, line(AC.CG_AFT), C.orange, 2.2); poly(A, line(S.cg), C.mag, 3.4);
  if (S.mode === 'static' && S.axis === 'pitch' && STN) { const a = ALPHA_TRIM + sampleArr(STN, STN.ang, S.t) / DEG, sm = coeffs(cfgNow()).sm; dot(A, clamp(a, -4, 10), clamp(-AC.CLa * sm * (a - ALPHA_TRIM) * DEG, -0.6, 0.6), C.mag); }
  const sm = coeffs(cfgNow()).sm;
  setOut('#cmCap', sm > 0.005 ? `The line slopes down: stable. Static margin ${Math.round(sm * 100)} % MAC, the neutral point is at ${Math.round(neutralPt(S.tail))} % MAC.` : sm > -0.005 ? 'The line is flat: the CG is on the neutral point. No moment brings the aircraft back.' : `The line slopes up: the CG is ${Math.round(-sm * 100)} % MAC behind the neutral point. Unstable.`);
}
// Balken der Beiträge: positiv = stabilisierend (rechts, grün), negativ = destabilisierend (links, rot)
function drawBars(cvs, parts, unit) {
  const { g, ink, muted, grid, W, H } = chartBase(cvs), rows = parts.length + 1, top = 12, rh = (H - top - 28) / rows, L = Math.min(150, W * 0.34), R = 58;
  const mx = Math.max(0.06, ...parts.map(p => Math.abs(p[1])), Math.abs(sum(parts))) * 1.08, X = v => L + (v + mx) / (2 * mx) * (W - L - R);
  g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(X(0), top - 6); g.lineTo(X(0), H - 24); g.stroke();
  g.font = `600 13px ${FONT}`;
  [...parts, ['Total', sum(parts)]].forEach(([n, v], i) => {
    const y = top + i * rh, tot = i === parts.length, h = Math.min(26, rh * 0.62);
    if (tot) { g.strokeStyle = grid; g.beginPath(); g.moveTo(10, y - 4); g.lineTo(W - 10, y - 4); g.stroke(); }
    g.fillStyle = v >= 0 ? (TH === THEME.dark ? '#3ddc97' : '#16a34a') : (TH === THEME.dark ? '#ff8a80' : '#e0364b');
    g.globalAlpha = tot ? 1 : 0.8; g.fillRect(Math.min(X(0), X(v)), y + (rh - h) / 2, Math.abs(X(v) - X(0)), h); g.globalAlpha = 1;
    g.fillStyle = tot ? ink : muted; g.textAlign = 'left'; g.font = `${tot ? 700 : 600} 13px ${FONT}`; g.fillText(n, 10, y + rh / 2 + 4);
    g.textAlign = 'right'; g.fillStyle = ink; g.font = `600 12.5px ${FONT}`; g.fillText((v >= 0 ? '+' : '−') + Math.abs(v).toFixed(3), W - 8, y + rh / 2 + 4);
  });
  g.fillStyle = muted; g.font = `500 12px ${FONT}`; g.textAlign = 'left'; g.fillText('← destabilising', L, H - 8); g.textAlign = 'right'; g.fillText('stabilising →', W - R, H - 8);
  void unit;
}
function drawCn() {
  const p = cnbParts(cfgNow()), tot = sum(p);
  drawBars($('#cnCv'), p);
  setOut('#cnCap', `C<sub>nβ</sub> = ${(tot >= 0 ? '+' : '−') + Math.abs(tot).toFixed(3)} per radian: ` + (tot > 0.002 ? 'the nose turns into the relative wind (stable).' : tot > -0.002 ? 'almost no yawing moment (neutral).' : 'the fuselage wins, the nose turns further away (unstable).'));
}
function drawCl() {
  const fl = flight(S.fc), p = clbParts(cfgNow(), fl.CL).map(([n, v]) => [n, -v]), tot = sum(p);
  drawBars($('#clCv'), p);
  setOut('#clCap', `Dihedral effect −C<sub>lβ</sub> = ${(tot >= 0 ? '+' : '−') + Math.abs(tot).toFixed(3)} per radian: ` + (tot > 0.002 ? 'a sideslip rolls the low wing back up (stable).' : tot > -0.002 ? 'a sideslip makes almost no rolling moment.' : 'a sideslip rolls the aircraft further (unstable).'));
}
// Skizze von vorn: Rumpf, Flügel mit V-Stellung und Lage, Seitenleitwerk
function drawFront() {
  const cvs = $('#frCv'), { g, ink, muted, W, H } = chartBase(cvs), k = Math.min(1, W / 560), cx = W / 2, cy = H * 0.58, R = 34 * k, span = 250 * k;
  const wy = S.wing === 'high' ? cy - R * 0.8 : S.wing === 'mid' ? cy : cy + R * 0.72, a = S.dih * DEG;
  const fc = TH === THEME.dark ? '#c9d4e4' : '#9aa8bb';
  g.strokeStyle = fc; g.lineWidth = 9 * k; g.lineCap = 'round';
  for (const sd of [1, -1]) { g.beginPath(); g.moveTo(cx + sd * R * 0.6, wy); g.lineTo(cx + sd * (R * 0.6 + span * Math.cos(a)), wy - span * Math.sin(a)); g.stroke(); }
  const fh = 78 * k * Math.sqrt(S.fin / 100);
  g.lineWidth = 7 * k; g.beginPath(); g.moveTo(cx, cy - R + 2); g.lineTo(cx, cy - R - fh); g.stroke();
  g.lineWidth = 5 * k; g.beginPath(); g.moveTo(cx - 70 * k * Math.sqrt(S.tail / 100), cy - R * 0.3); g.lineTo(cx + 70 * k * Math.sqrt(S.tail / 100), cy - R * 0.3); g.stroke();
  g.fillStyle = TH === THEME.dark ? '#22355a' : '#e9eef5'; g.strokeStyle = fc; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.stroke();
  g.lineCap = 'butt';
  // Winkel anschreiben
  g.strokeStyle = muted; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(cx + R, wy); g.lineTo(cx + R + span, wy); g.stroke(); g.setLineDash([]);
  g.fillStyle = ink; g.font = `700 15px ${FONT}`; g.textAlign = 'right';
  g.fillText((S.dih > 0 ? 'Dihedral ' : S.dih < 0 ? 'Anhedral ' : 'Straight ') + Math.abs(S.dih) + '°', W - 12, wy - span * Math.sin(a) - 12 > 20 ? Math.min(H - 10, wy - span * Math.sin(a) - 12) : 22);
  g.textAlign = 'left'; g.font = `600 13px ${FONT}`; g.fillStyle = muted;
  g.fillText({ low: 'Low wing', mid: 'Mid wing', high: 'High wing' }[S.wing] + ' · sweep ' + S.sweep + '°', 12, 22);
  g.fillText('Seen from ahead', 12, H - 10);
}
// Ausschlag über der Zeit (statisch)
function drawSt() {
  if (!STN) return;
  const T1 = STATIC[S.axis].T, mxa = Math.max(STATIC[S.axis].d0 / DEG * 1.3, 4), lim = S.axis === 'roll' ? 70 : 30;
  const A = axes($('#stCv'), { x0: 0, x1: T1, y0: -mxa, y1: mxa, yt: [-mxa, -mxa / 2, 0, mxa / 2, mxa].map(v => Math.round(v)), yf: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '°', xt: [0, T1 / 4, T1 / 2, 3 * T1 / 4, T1].map(v => Math.round(v)), xf: v => v + ' s', xl: '', L: 50 });
  const pts = STN.t.map((t, i) => [t, clamp(STN.ang[i] / DEG, -mxa * 1.05, mxa * 1.05)]).filter((_, i) => i % 4 === 0);
  const col = STN.cls === 'stable' ? C.green : STN.cls === 'neutral' ? C.amber : C.red;
  poly(A, pts, col, 2.4, null, 0.3); poly(A, pts.filter(p => p[0] <= S.t), col, 3.2);
  dot(A, Math.min(S.t, T1), clamp(sampleArr(STN, STN.ang, S.t) / DEG, -mxa * 1.05, mxa * 1.05), col);
  setOut('#stCap', { stable: 'The moment turns the aircraft back: statically stable. Whether it swings past and how quickly it settles is its dynamic behaviour.', neutral: 'No moment: the aircraft stays where the disturbance left it (neutral).', unstable: 'The moment turns the aircraft further away: statically unstable' + (STN.stop ? `; after ${f1(STN.stop)} s it has gone past ${lim}°.` : '.') }[STN.cls]);
}
// Verlauf der Eigenform: jede Grösse auf ihren grössten Wert bezogen, Legende mit dem Ausschlag
const TS = {
  phugoid: [['Speed', C.blue, X => X[IX.u] / KTMS, 'kt'], ['Height', C.green, X => X[IX.h] / FTM, 'ft'], ['Pitch', C.mag, X => X[IX.th] / DEG, '°'], ['Angle of attack', C.orange, X => X[IX.a] / DEG, '°', [6, 4]]],
  short: [['Angle of attack', C.orange, X => X[IX.a] / DEG, '°'], ['Pitch', C.mag, X => X[IX.th] / DEG, '°'], ['Speed', C.blue, X => X[IX.u] / KTMS, 'kt', [6, 4]]],
  roll: [['Roll rate', C.blue, X => X[IX.p] / DEG, '°/s'], ['Bank', C.mag, X => X[IX.ph] / DEG, '°'], ['Sideslip', C.orange, X => X[IX.b] / DEG, '°', [6, 4]]],
  spiral: [['Bank', C.mag, X => X[IX.ph] / DEG, '°'], ['Heading', C.blue, X => X[IX.ps] / DEG, '°'], ['Height', C.green, X => X[IX.h] / FTM, 'ft', [6, 4]]],
  dutch: [['Sideslip', C.orange, X => X[IX.b] / DEG, '°'], ['Heading', C.blue, X => X[IX.ps] / DEG, '°'], ['Bank', C.mag, X => X[IX.ph] / DEG, '°']],
};
function drawTs() {
  if (!SIM) return;
  const T1 = RUNS[S.run].T, L = TS[S.run], step = Math.max(1, Math.floor(SIM.X.length / 400));
  const A = axes($('#tsCv'), { x0: 0, x1: T1, y0: -1.1, y1: 1.1, yt: [-1, 0, 1], yf: v => v === 0 ? '0' : v > 0 ? 'max' : '−max', xt: [0, T1 / 4, T1 / 2, 3 * T1 / 4, T1].map(v => Math.round(v)), xf: v => v + ' s', xl: '', L: 46 });
  let leg = '';
  for (const [n, c, f, u, dash] of L) {
    const vals = []; for (let i = 0; i < SIM.X.length; i += step) vals.push([SIM.t[i], f(SIM.X[i])]);
    const mx = Math.max(1e-6, ...vals.map(v => Math.abs(v[1])));
    const pts = vals.map(([t, v]) => [t, v / mx]);
    poly(A, pts, c, 2.2, dash, 0.28); poly(A, pts.filter(p => p[0] <= S.t), c, 3, dash);
    leg += `<span><i style="--c:${c}"${dash ? ' class="th"' : ''}></i>${n} ±${mx < 10 ? f1(mx) : fmt(mx)} ${u}</span>`;
  }
  vline(A, Math.min(S.t, T1), A.muted, '', [2, 3]);
  if (SIM.stop) vline(A, SIM.stop, C.red, 'Pilot takes over', [2, 0]);
  setOut('#tsLeg', leg);
  const o = MD[S.run], tx = {
    phugoid: 'Speed and height swap with a long period; the angle of attack hardly changes.',
    short: o.osc ? 'Angle of attack and pitch settle within seconds; the speed hardly changes.' : o.re > 0 ? 'The angle of attack keeps growing: the CG is behind the neutral point.' : 'No oscillation: the angle of attack creeps back.',
    roll: 'The roll rate builds up and stays constant while the ailerons are deflected; then it stops. The bank stays.',
    spiral: MD.spiral.re > 0.003 ? 'The bank and the turn keep increasing: spiral divergence.' : MD.spiral.re < -0.003 ? 'The wings slowly come back level: spirally stable.' : 'The bank hardly changes: nearly neutral spiral mode.',
    dutch: 'Sideslip, heading and bank swing together; the bank lags behind the yaw.',
  }[S.run];
  setOut('#tsCap', tx + ' Each line is scaled to its largest value.');
  setOut('#tsH', RUNS[S.run].n + ' · ' + RUNS[S.run].s);
}
function modeTable() {
  if (!MD) return;
  const L = [['phugoid', 'Phugoid'], ['short', 'Short period'], ['roll', 'Roll'], ['spiral', 'Spiral'], ['dutch', 'Dutch roll']];
  $('#modeTbl').innerHTML = '<tr><th>Mode</th><th>Period or τ</th><th>ζ</th><th>Half or double</th></tr>' + L.map(([k, n]) => {
    const o = MD[k], bad = o.re > 0.003;
    return `<tr${k === S.run ? ' class="on"' : ''}><td>${n}</td><td${bad ? ' class="bad"' : ''}>${periodTxt(o)}</td><td${bad && o.osc ? ' class="bad"' : ''}>${zetaTxt(o)}</td><td${bad ? ' class="bad"' : ''}>${halfTxt(o)}</td></tr>`;
  }).join('');
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'static' && STN) c = { stable: { k: 'green', s: 'Statically stable', b: 'Moment back' }, neutral: { k: 'amber', s: 'Neutral', b: 'No moment: it stays' }, unstable: { k: 'red', s: 'Statically unstable', b: 'Moment further away' } }[STN.cls];
  if (S.mode === 'modes' && SIM && MD) {
    const o = MD[S.run];
    if (SIM.stop && S.t >= SIM.stop - 0.05) c = { k: 'red', s: 'Limit of the model', b: 'Here the pilot has to take over' };
    else if (o.re > 0.003) c = { k: 'red', s: RUNS[S.run].n, b: o.osc ? 'Divergent oscillation' : 'Divergence: the motion grows' };
    else if (S.run === 'roll') { const k = RUNS.roll.ctl(S.t); c = k.da ? { k: 'blue', s: 'Roll', b: 'Ailerons 3°: the roll rate builds up' } : S.t > 3.5 ? { k: 'blue', s: 'Roll', b: 'Ailerons neutral: the roll stops, the bank stays' } : null; }
    else if (S.run === 'dutch' && S.yd) c = { k: 'green', s: 'Yaw damper', b: 'Rudder against the yaw rate' };
    else if (o.osc) c = { k: 'blue', s: RUNS[S.run].n, b: 'Period ' + f1(o.period) + ' s · damping ζ ' + f2(o.zeta) };
  }
  const key = c ? c.k + c.s + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Beschriftungen im Bild ---------- */
const lblCg = label('Centre of gravity', '', C.ink, () => cgBall.getWorldPosition(V(0, 0, 0)).add(V(0, 0.7, 0)), () => S.mode === 'static' && S.axis === 'pitch', 2);
const lblNp = label('Neutral point', '', C.violet, () => npMark.getWorldPosition(V(0, 0, 0)).add(V(0, 0.6, 0)), () => S.mode === 'static' && S.axis === 'pitch', 2);
const lblSm = label('Static margin', '', C.green, () => body((xOfMac(neutralPt(S.tail)) - cgX()) / 2, markY + 1.3, 0), () => S.mode === 'static' && S.axis === 'pitch' && Math.abs(coeffs(cfgNow()).sm) > 0.02, 3);
const lblLift = label('Extra lift', 'acts at the neutral point', C.green, () => aMain.position.clone().add(V(0, Math.sign(sampleArr(STN, STN.ang, S.t)) * 6.5, 0)), () => S.mode === 'static' && S.axis === 'pitch' && aMain.visible && S.arrows, 4);
const lblFin = label('Fin side force', 'turns the nose back', C.green, () => aMain.position.clone(), () => S.mode === 'static' && S.axis === 'yaw' && aMain.visible && S.arrows, 4);
const lblFus = label('Fuselage', 'turns the nose away', C.orange, () => aSecond.position.clone(), () => S.mode === 'static' && S.axis === 'yaw' && aSecond.visible && S.arrows, 5);
const lblWind = label('Relative wind', 'from the low side', '#5a8fd8', () => aWind.position.clone(), () => S.mode === 'static' && S.axis === 'roll' && aWind.visible && S.arrows, 4);
const lblLow = label('More lift', 'low wing', C.green, () => aMain.position.clone(), () => S.mode === 'static' && S.axis === 'roll' && aMain.visible && S.arrows, 5);
const lblAx = label('Pitch axis', '', C.amber, () => V(0, -1.5, S.axis === 'pitch' ? 3.6 : 0).add(S.axis === 'roll' ? V(-27, 0, 0) : S.axis === 'yaw' ? V(0, 5.6, 0) : V(0, 0, 0)), () => S.mode === 'static', 6);

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); visibility(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#arrBtn', 'arrows'); sw('#flowBtn', 'flow'); sw('#ydBtn', 'yd', () => rebuild());
const slider = (id, k, m) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (m && S.mode !== m) setMode(m); else rebuild(); syncUi(); });
slider('#cgSl', 'cg', 'static'); slider('#tailSl', 'tail', 'static'); slider('#finSl', 'fin', 'static'); slider('#dihSl', 'dih', 'static');
slider('#cgSl2', 'cg', 'modes'); slider('#finSl2', 'fin', 'modes'); slider('#dihSl2', 'dih', 'modes');
$$('#axSeg [data-a]').forEach(b => b.addEventListener('click', () => act('axis:' + b.dataset.a)));
$$('#modeSeg [data-m]').forEach(b => b.addEventListener('click', () => act('run:' + b.dataset.m)));
$$('#swSeg [data-s], #swSeg2 [data-s]').forEach(b => b.addEventListener('click', () => { S.sweep = +b.dataset.s; if (S.mode !== 'static') setMode('static'); else rebuild(); syncUi(); }));
$$('#wingSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.wing = b.dataset.w; if (S.mode !== 'static') setMode('static'); else rebuild(); syncUi(); }));
$$('#fcSeg [data-f]').forEach(b => b.addEventListener('click', () => { S.fc = b.dataset.f; if (S.mode !== 'modes') setMode('modes'); else rebuild(); syncUi(); }));
$('#kickBtn').addEventListener('click', () => { if (S.mode !== 'static') setMode('static'); act('kick'); });
$('#againBtn').addEventListener('click', () => { if (S.mode !== 'modes') setMode('modes'); act('kick'); });
$('#resetBtn').addEventListener('click', () => { for (const n of CFG_KEYS) S[n] = CFG0[n]; rebuild(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
const SPEEDS = [0.5, 1, 2, 4];
function setSpeed(v) { S.speed = v; $('#spdBtn').textContent = (v === 0.5 ? '½' : v) + '×'; uiDirty = true; }
$('#spdBtn').addEventListener('click', () => setSpeed(SPEEDS[(SPEEDS.indexOf(S.speed || 1) + 1) % SPEEDS.length]));
// Tasten: Leertaste spielen/anhalten, D neu stören, R von vorn, Pfeile eine Sekunde, S Tempo
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
  else if (k === 'd') (S.mode === 'modes' ? $('#againBtn') : $('#kickBtn')).click();
  else if (k === 'r') $('#restartBtn').click();
  else if (k === 's') $('#spdBtn').click();
  else if ((k === 'arrowleft' || k === 'arrowright') && e.target.tagName !== 'BUTTON') { S.play = false; setTime(clamp(S.t + (k === 'arrowright' ? 1 : -1) * Math.max(0.2, runT() / 60), 0, runT())); syncUi(); e.preventDefault(); }
});
function setOut(id, v) { const e = $(id); if (e.innerHTML !== v) e.innerHTML = v; }
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#arrBtn').checked = S.arrows; $('#flowBtn').checked = S.flow; $('#ydBtn').checked = S.yd;
  $$('#axSeg [data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === S.axis));
  $$('#modeSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'modes' && b.dataset.m === S.run));
  $$('#swSeg [data-s], #swSeg2 [data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === S.sweep));
  $$('#wingSeg [data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === S.wing));
  $$('#fcSeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.fc));
  const cgT = S.cg + ' % MAC' + (S.cg < AC.CG_FWD ? ' · ahead of the limit' : S.cg > AC.CG_AFT ? ' · behind the limit' : '');
  for (const s of ['', '2']) { $('#cgSl' + s).value = S.cg; setOut('#cgOut' + s, cgT); $('#finSl' + s).value = S.fin; setOut('#finOut' + s, S.fin + ' %'); $('#dihSl' + s).value = S.dih; setOut('#dihOut' + s, (S.dih > 0 ? '+' : S.dih < 0 ? '−' : '') + Math.abs(S.dih) + '°' + (S.dih === CFG0.dih ? ' (E2)' : '')); }
  $('#tailSl').value = S.tail; setOut('#tailOut', S.tail + ' %' + (S.tail === 100 ? ' (E2)' : '') + ' · neutral point ' + Math.round(neutralPt(S.tail)) + ' % MAC');
  const np = neutralPt(S.tail), pos = v => ((v - 5) / 50 * 100) + '%';
  $('#cgTicks').innerHTML = `<span style="left:${pos(AC.CG_FWD)}">Fwd limit</span><span style="left:${pos(AC.CG_AFT)}">Aft limit</span>` + (np >= 5 && np <= 55 ? `<span style="left:${pos(np)};color:${C.violet}">NP</span>` : '');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = runT(); tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'static' ? STATIC[S.axis].n + ' · held at the centre of gravity' : RUNS[S.run].n + ' · ' + FC[S.fc].n);
  const st = STN ? STN.cls : 'stable', big = $('#stBig');
  big.className = 'big ' + (st === 'stable' ? 'good' : st === 'neutral' ? 'neu' : 'bad');
  big.querySelector('b').textContent = st === 'stable' ? 'Stable' : st === 'neutral' ? 'Neutral' : 'Unstable';
  big.querySelector('span').textContent = { pitch: 'about the lateral axis (pitch)', yaw: 'about the normal axis (yaw): directional', roll: 'about the longitudinal axis (roll): lateral' }[S.axis];
  setLabel(lblAx, { pitch: 'Pitch axis', yaw: 'Yaw axis', roll: 'Roll axis' }[S.axis], 'free to turn');
  visibility(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['A321neo in this model', '75 t · S 122.6 m² · b 35.8 m'], ['Mean aerodynamic chord', '4.19 m'], ['Neutral point (stick-fixed)', '46 % MAC'], ['CG limits (teaching values)', '10 – 37 % MAC'],
    ['Static margin', 'neutral point − CG'], ['Stable in pitch', 'dC<sub>m</sub>/dα < 0'], ['Stable in yaw', 'C<sub>nβ</sub> > 0'], ['Stable in roll', 'C<sub>lβ</sub> < 0'],
    ['Phugoid period', 'T ≈ 0.45 × TAS (m/s)'], ['Short period', 'a few seconds'], ['Spiral vs Dutch roll', 'fin ↔ dihedral effect'], ['Yaw damper', 'rudder ∝ yaw rate, washout']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, cOff = 0;
function placeAll(dtReal, dtSim) {
  if (S.mode === 'static') { staticPlace(dtReal); setRudders(0, 0); clouds.position.y = -320; skyU.uHigh.value = S.fc === 'cruise' ? 0.85 : 0.3; cOff += dtReal * 6; }
  else { modesPlace(); clouds.position.y = AC_G.position.y - (S.fc === 'cruise' ? 900 : 360); skyU.uHigh.value = S.fc === 'cruise' ? 0.85 : 0.3; cOff += dtSim * (SIM ? SIM.D.V * DISP[S.run].sV : 0) * 2; }
  cloudU.uOff.value.set(cOff, 0);
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 140 : 400)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('static')) { if (S.axis === 'pitch') drawCm(); if (S.axis === 'yaw') drawCn(); if (S.axis === 'roll') { drawFront(); drawCl(); } drawSt(); }
  if (vis('modes')) { drawTs(); modeTable(); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  let dtSim = 0;
  if (S.play) { const T1 = runT(); dtSim = dt * rateNow(); S.t = Math.min(T1, S.t + dtSim); if (S.t >= T1) { S.play = false; syncUi(); } uiDirty = true; }
  placeAll(dt, dtSim); dirty = true;
  if (S.mode === 'modes') {
    const d = AC_G.position.clone().sub(lastAc); lastAc.copy(AC_G.position);
    if (d.lengthSq() > 0) { camera.position.add(d); controls.target.add(d); if (tw) { tw.p0.add(d); tw.t0.add(d); tw.p1.add(d); tw.t1.add(d); } }
  }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    const r = rateNow();
    setOut('#hudCap', (r > 1 ? 'Replay ' + r + '× faster than real time' : r < 1 ? 'Slow motion: ' + (1 / r).toFixed(1).replace('.0', '') + '× slower than real time' : 'Real time') + (S.mode === 'modes' ? ' · hands off' : ''));
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    if (S.mode === 'static' && S.axis === 'pitch') { setLabel(lblCg, 'Centre of gravity', S.cg + ' % MAC'); setLabel(lblNp, 'Neutral point', Math.round(neutralPt(S.tail)) + ' % MAC'); const sm = coeffs(cfgNow()).sm; setLabel(lblSm, sm > 0 ? 'Static margin' : 'CG behind the neutral point', Math.abs(Math.round(sm * 100)) + ' % MAC'); }
  }
  drawPanels(now);
  if (A321 && A321.fanSeen && A321.fanSeen()) dirty = true;   // Fans drehen: weiter zeichnen, solange sie im Bild zu sehen sind
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { static: 'static', modes: 'modes' };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) setMode(TAB_MODE[n]); syncUi(); changed(); }, onLayout: resize });
setMode('static', 'side'); go('side', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
