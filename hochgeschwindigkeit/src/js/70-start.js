// Start: Teil wählen, Kameras, Anzeigen (oben rechts, Diagramme im Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  mach: [['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['above', 'From above', 'Above'], ['nose', 'At the nose', 'Nose']],
  shock: [['section', 'Section', 'Section'], ['wing', 'Over the wing', 'Wing'], ['aircraft', 'Aircraft: Mach tuck', 'Aircraft']],
  sweep: [['all', 'Overview', 'All'], ['above', 'From above', 'Above'], ['front', 'From ahead', 'Ahead']],
  buffet: [['all', 'Overview', 'All'], ['corner', 'Coffin corner', 'Corner'], ['aircraft', 'Behind the aircraft', 'Aircraft']],
};
let uiDirty = true, lastPanel = 0, MS = null;
const runT = () => S.mode === 'mach' && RUNS[S.run] ? RUNS[S.run].T : 0;
function setMode(m, view) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode || S.run !== 'free') S.t = 0;
  const v = view || MODE_VIEWS[S.mode][0][0];
  S.view = MODE_VIEWS[S.mode].some(x => x[0] === v) ? v : MODE_VIEWS[S.mode][0][0];
  refresh(); buildViews(); go(S.view);
}
function visibility() {
  const air = S.mode === 'mach' || S.mode === 'buffet' || (S.mode === 'shock' && S.view === 'aircraft');
  AC_G.visible = air; SEC.visible = S.mode === 'shock' && S.view !== 'aircraft'; SWP.visible = S.mode === 'sweep'; BUFG.visible = S.mode === 'buffet';
  WAVE_H.visible = WAVE_V.visible = S.mode === 'mach' && S.waves === 'flat';
  if (!(S.mode === 'mach' && S.waves === 'sph')) placeShells(0, S.M, false);
  if (S.mode !== 'mach' && !(S.mode === 'shock' && S.view === 'aircraft')) placeTrails(0, S.M, 0, false);
  WDEC.meshes.forEach(m => { m.visible = S.mode === 'mach' || (S.mode === 'shock' && S.view === 'aircraft'); });
  TUCK.visible = S.mode === 'shock' && S.view === 'aircraft';
  fldMesh.material.opacity = S.view === 'wing' ? 0.3 : 1;
  clouds.visible = S.mode !== 'buffet';
  $('#legend').hidden = !(S.mode === 'shock' || (S.mode === 'sweep' && !S.lowspd) || S.mode === 'mach');
  if (S.mode !== 'buffet') { AC_G.scale.setScalar(1); AC_G.rotation.set(0, 0, 0); AC_G.position.set(0, 0, 0); ACF.position.set(0, 0, 0); ACF.rotation.set(0, 0, 0); }
}
function machCompute() {
  const r = RUNS[S.run];
  if (r) { const u = smooth(S.t / r.T, 0, 1); S.ft = lerp(r.f0, r.f1, u); S.M = schedM(S.ft, r.cas, r.M); S.dT = 0; }
  const sp = speeds(S.ft, S.dT, S.M);
  MS = { sp, sec: section(Math.min(S.M, 1.3), 4.3, 'super'), cross: r ? crossoverFt(r.cas, r.M) : null };
  waveU.uM.value = S.M;
  return MS;
}
// alles für den Teil neu rechnen
function refresh() {
  if (S.mode === 'mach') { machCompute(); paintWing(MS.sec); }
  else if (S.mode === 'shock') secRebuild();
  else if (S.mode === 'sweep') sweepRebuild();
  else if (S.mode === 'buffet') bufRebuild();
  visibility(); changed();
}
function setTime(t) { S.t = clamp(t, 0, runT()); refresh(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.35 : 1, 1.3 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'mach') {
    if (id === 'side') return far(V(-30, 0, 0), V(-30, 6, 150));
    if (id === 'above') return far(V(-60, 0, 0), V(-60, 230, 8));
    if (id === 'nose') return far(V(14, 0, 0), V(40, 12, 34));
    return far(V(-18, -1, 0), V(52, 34, 108));
  }
  if (S.mode === 'shock') {
    if (id === 'aircraft') return far(V(-2, 1, 0), V(-2, 8, 72));
    if (id === 'wing') return far(V(0.4, 0.3, -0.6), V(-4.5, 9.5, 13.5));
    return far(V(0.5, 0.7, 0), V(0.5, 1.4, 15.5));
  }
  if (S.mode === 'sweep') {
    if (id === 'above') return far(V(-1, 0, 0), V(-1.6, 80, 0));
    if (id === 'front') return far(V(0, 0.3, 0), V(54, 7, 0));
    return far(V(-2, -0.5, 0), V(-2, -0.5, 0).add(V(-37, 37, -2).multiplyScalar(phone() ? 1.08 : 1)));
  }
  // Buffet-Tafel
  const ac = V(DX(S.bM), DY(S.bft / 100), 14);
  if (id === 'corner') { const tp = BN && BN.top ? V(DX(BN.top[0]), DY(Math.min(DG.f1, BN.top[1])), 0) : ac; const c = tp.clone().lerp(ac, 0.35); return far(c, c.clone().add(V(40, 25, 190))); }
  if (id === 'aircraft') return far(ac.clone().add(V(2, 0, 10)), ac.clone().add(V(-72, 20, 118)));
  return far(V(44, DH / 2 - 6, 0), V(86, DH / 2 + 30, 560));
}
let tw = null;
function go(id, instant) {
  S.view = id; visibility(); if (S.mode === 'shock') secRebuild();
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed();
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'mach' && MS) {
    const s = MS.sp;
    return row('Mach', f2(S.M), S.M > AC.MMO) + row('TAS', fmt(s.tas) + ' kt') + row('IAS (CAS)', fmt(s.cas) + ' kt') + row('Level', fl(S.ft), 0, 1) + row('Outside air (SAT)', tC(s.sat), 0, 1) + row('Speed of sound', fmt(s.at.aKt) + ' kt') + (S.M > 1 ? row('Mach angle', Math.round(machAngle(S.M)) + '°', 0, 1) : '');
  }
  if (S.mode === 'shock' && SECN) {
    const s = SECN, sh = shockOf(s.U.M1), on = s.M < 1 && s.U.M1 > 1.005;
    if (S.view === 'aircraft') { const tk = Math.max(0, s.xcp - (s.foil === 'super' ? 0.34 : 0.27)); return row('Mach', f2(s.M), s.M > AC.MMO) + row('M<sub>crit</sub>', f2(s.mc)) + row('Centre of pressure', Math.round(s.xcp * 100) + ' % chord') + row('Pitching moment', tk < 0.004 ? 'normal' : S.trim ? 'trimmed nose-up' : 'nose down', tk >= 0.004 && !S.trim) + row('Mach trim', S.trim ? 'on' : 'off', !S.trim, 1); }
    return row('Mach', f2(s.M)) + row('M<sub>crit</sub> · M<sub>DD</sub>', f2(s.mc) + ' · ' + f2(s.mdd), 0, 1) + (on ? row('Ahead of shock', 'M ' + f2(s.U.M1)) + row('Behind shock', 'M ' + f2(sh.M2)) + row('Static pressure', '× ' + sh.p.toFixed(2), 0, 1) + row('Total pressure', '−' + (100 * (1 - sh.p0)).toFixed(1) + ' %', 0, 1) : row('Shock', s.M >= 1 ? 'bow wave' : 'none')) +
      row('C<sub>L</sub>', f2(s.CL), 0, 1) + row('Flow', s.sep && s.M < 1 ? 'separated: buffet' : 'attached', s.sep && s.M < 1);
  }
  if (S.mode === 'sweep' && SWN) {
    return row('Flight Mach', f2(S.wM)) + row('Sweep', S.lam + '°') + row('Swept wing feels', 'M ' + f2(sweepEff(S.wM, S.lam))) + row('M<sub>crit</sub> straight', f2(SWN.str.mc), 0, 1) + row('M<sub>crit</sub> swept', f2(mcritSwept(SWN.str.mc, S.lam)), 0, 1) + row('t/c along the flow', (tcStream(12, S.lam)).toFixed(1) + ' %', 0, 1);
  }
  if (S.mode === 'buffet' && BN) {
    const b = BN;
    return row('Level · Mach', fl(S.bft) + ' · ' + f2(S.bM), S.bft > AC.FLMAX * 100 || S.bM > AC.MMO) + row('Load factor', b.n.toFixed(2) + ' g', b.n > 1.02) + row('C<sub>L</sub> needed', f2(b.cl), b.out) + row('C<sub>L</sub> buffet', f2(b.clb), 0, 1) +
      row('Buffet-free', b.rng ? 'M ' + f2(b.rng[0]) + '–' + f2(b.rng[1]) : 'none', !b.rng) + row('Margin', b.nb >= 1 ? (b.nb.toFixed(2) + ' g') : 'in buffet', b.nb < 1.3, 1);
  }
  return '';
}

/* ---------- Diagramme im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
// Achsen: x von x0 bis x1, y von y0 bis y1; Rückgabe Umrechner
function axes(cvs, o) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = o.L || 58, R = o.R || 16, Tp = o.Tp || 14, B = 40;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  g.font = `500 12px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 6, Y(v) + 4); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 18); }
  if (o.xl) { g.textAlign = 'right'; g.fillStyle = muted; g.fillText(o.xl, W - R, H - 6); }
  return { g, ink, muted, grid, X, Y, W, H, L, R, Tp, B };
}
const poly = (A, pts, c, w, dash) => { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 2.6; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => { const px = A.X(x), py = A.Y(y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.setLineDash([]); };
const vline = (A, x, c, t, dash, top) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 1.6; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(A.X(x), A.Tp); g.lineTo(A.X(x), A.H - A.B); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 12px ${FONT}`; g.textAlign = A.X(x) > A.W - 90 ? 'right' : 'left'; g.fillText(t, A.X(x) + (A.X(x) > A.W - 90 ? -5 : 5), (top || A.Tp) + 12); } };
const dot = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = TH === THEME.dark ? '#091327' : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); };
function drawA() {
  const A = axes($('#aCv'), { x0: 0, x1: 45000, y0: 540, y1: 700, yt: [560, 600, 640, 680], yf: v => v + ' kt', xt: [0, 10000, 20000, 30000, 40000], xf: v => v ? 'FL ' + v / 100 : '0', xl: '' });
  const pts = d => { const a = []; for (let f = 0; f <= 45000; f += 500) a.push([f, isa(f, d).aKt]); return a; };
  vline(A, 36089, A.muted, 'Tropopause');
  poly(A, pts(0), '#1d6fe0', 2.6); if (S.dT) poly(A, pts(S.dT), '#e8590c', 2.6);
  dot(A, S.ft, isa(S.ft, S.dT).aKt, S.dT ? '#e8590c' : '#1d6fe0');
}
function drawClimb() {
  const r = RUNS[S.run] || RUNS.climb, cvs = $('#climbCv');
  const A = axes(cvs, { x0: 10000, x1: 41000, y0: 200, y1: 520, yt: [250, 300, 350, 400, 450, 500], yf: v => v + ' kt', xt: [10000, 20000, 30000, 40000], xf: v => 'FL ' + v / 100, R: 52 });
  const ias = [], tas = [], mach = [];
  for (let f = 10000; f <= 41000; f += 250) { const m = schedM(f, r.cas, r.M), s = speeds(f, 0, m); ias.push([f, s.cas]); tas.push([f, s.tas]); mach.push([f, m]); }
  const cx = crossoverFt(r.cas, r.M), MY = m => 200 + (m - 0.4) / 0.5 * 320;
  vline(A, cx, '#7c3aed', 'Crossover ' + fl(cx)); vline(A, 36089, A.muted, 'Tropopause', [3, 5], 30);
  poly(A, ias, '#1d6fe0'); poly(A, tas, '#16a34a'); poly(A, mach.map(([f, m]) => [f, MY(m)]), '#d6246e');
  const g = A.g; g.fillStyle = '#d6246e'; g.font = `500 12px ${FONT}`; g.textAlign = 'left'; [0.5, 0.6, 0.7, 0.8].forEach(m => g.fillText('M ' + m.toFixed(1), A.W - A.R + 6, A.Y(MY(m)) + 4));
  if (S.ft >= 10000) { const s = MS.sp; dot(A, S.ft, s.cas, '#1d6fe0'); dot(A, S.ft, s.tas, '#16a34a'); dot(A, S.ft, MY(S.M), '#d6246e'); }
  setOut('#climbCap', S.run === 'free' ? 'The plan of a typical climb: 290 kt IAS up to the crossover altitude, then M 0.78. Choose Climb or Descent above to fly it.' : S.ft < cx ? `Below the crossover: ${S.run === 'climb' ? 'constant IAS, Mach rises' : 'constant IAS, Mach falls'}.` : `Above the crossover: constant Mach, IAS ${S.run === 'climb' ? 'falls' : 'rises'}${S.ft > 36089 ? ', TAS constant above the tropopause' : ''}.`);
}
function drawMl() {
  const s = SECN, A = axes($('#mlCv'), { x0: 0, x1: 1, y0: 0, y1: Math.max(1.6, Math.ceil((Math.max(...s.U.ml) + 0.1) * 5) / 5), yt: [0, 0.5, 1, 1.5, 2].filter(v => v <= 2.2), yf: v => v.toFixed(1), xt: [0, 0.25, 0.5, 0.75, 1], xf: v => Math.round(v * 100) + ' %', xl: '' });
  const g = A.g; g.fillStyle = 'rgba(242,165,22,0.12)'; g.fillRect(A.L, A.Tp, A.W - A.L - A.R, A.Y(1) - A.Tp);
  g.strokeStyle = '#f2a516'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(A.L, A.Y(1)); g.lineTo(A.W - A.R, A.Y(1)); g.stroke(); g.fillStyle = '#c98500'; g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillText('M 1: supersonic above', A.L + 6, A.Y(1) - 6);
  const pts = side => XS_F.map((x, i) => [x, side.ml[i]]);
  poly(A, pts(s.Lo), '#1d6fe0', 2.4, [7, 5]); poly(A, pts(s.U), '#e8590c', 3);
  if (s.M < 1 && s.U.xs !== null && s.U.M1 > 1.005) vline(A, s.U.xs, '#d6246e', 'Shock', [2, 0]);
  g.fillStyle = A.muted; g.font = `500 12px ${FONT}`; g.textAlign = 'center'; g.fillText('Leading edge', A.X(0.06), A.H - 4); g.fillText('Trailing edge', A.X(0.93), A.H - 4);
}
function drawCd() {
  const s = SECN, xs = []; for (let m = 0.5; m <= 1.3 + 1e-9; m += 0.005) xs.push(m);
  const secs = xs.map(m => section(m, S.aoa, S.foil)), cdMax = Math.max(...secs.map(q => q.cd)), clMax = Math.max(...secs.map(q => q.CL));
  const A = axes($('#cdCv'), { x0: 0.5, x1: 1.3, y0: 0, y1: 1, yt: [0, 0.25, 0.5, 0.75, 1], yf: v => '', xt: [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3], xf: v => v.toFixed(1), L: 20 });
  const ky = cdMax * 1.08, kl = clMax * 1.15;
  vline(A, s.mc, '#7c3aed', 'Mcrit'); vline(A, s.mdd, '#e0364b', 'MDD', null, 30); vline(A, 1, A.muted, '');
  poly(A, secs.map(q => [q.M, q.CL / kl]), '#16a34a', 2.4); poly(A, secs.map(q => [q.M, q.cd / ky]), '#e8590c', 3);
  dot(A, s.M, s.cd / ky, '#e8590c'); dot(A, s.M, s.CL / kl, '#16a34a');
  setOut('#cdCap', `At ${S.aoa.toFixed(1)}° angle of attack: M<sub>crit</sub> ${f2(s.mc)}, drag divergence M<sub>DD</sub> ${f2(s.mdd)}. ` + (s.M < s.mc ? 'Below M<sub>crit</sub> the drag coefficient hardly changes.' : s.M < s.mdd ? 'Drag creep: weak shocks, small rise.' : s.M < 1 ? (s.sep ? 'Steep drag rise with shock-induced separation; C<sub>L</sub> falls (shock stall).' : 'Beyond M<sub>DD</sub>: steep rise of the wave drag.') : 'Supersonic: drag lower again after the peak near M 1, C<sub>L</sub> falls with Mach.'));
  $('#cdCap').innerHTML = $('#cdCap').textContent.replace(/M<sub>/g, 'M<sub>');
}
function drawSw() {
  const mc0 = SWN.str.mc, A = axes($('#swCv'), { x0: 0, x1: 45, y0: 0.6, y1: 1.05, yt: [0.6, 0.7, 0.8, 0.9, 1.0], yf: v => v.toFixed(1), xt: [0, 10, 20, 30, 40], xf: v => v + '°', xl: 'Sweep angle' });
  const th = [], real = []; for (let l = 0; l <= 45; l += 1) { th.push([l, Math.min(1.05, mcritSwept(mc0, l))]); real.push([l, mc0 + (mcritSwept(mc0, l) - mc0) * 0.55]); }
  poly(A, real, A.muted, 2.2, [6, 5]); poly(A, th, '#d6246e', 3);
  const g = A.g; g.strokeStyle = '#1d6fe0'; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(A.L, A.Y(S.wM)); g.lineTo(A.W - A.R, A.Y(S.wM)); g.stroke(); g.setLineDash([]); g.fillStyle = '#1d6fe0'; g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillText('Flight Mach ' + f2(S.wM), A.L + 6, A.Y(S.wM) - 6);
  dot(A, S.lam, Math.min(1.05, mcritSwept(mc0, S.lam)), '#d6246e');
  setOut('#swCap', `Same section, straight: M<sub>crit</sub> ${f2(mc0)}. Swept ${S.lam}°: ${f2(mcritSwept(mc0, S.lam))} by simple theory. The swept wing feels M ${f2(sweepEff(S.wM, S.lam))}${sweepEff(S.wM, S.lam) < mc0 ? ': no shock.' : ': it has a shock too.'}`);
  $('#swCap').innerHTML = $('#swCap').textContent;
}
function drawCl() {
  const b = BN, A = axes($('#clCv'), { x0: 0.5, x1: 0.9, y0: 0, y1: 1.4, yt: [0, 0.4, 0.8, 1.2], yf: v => v.toFixed(1), xt: [0.5, 0.6, 0.7, 0.8, 0.9], xf: v => v.toFixed(1), xl: '' });
  const req = n => { const a = []; for (let m = 0.5; m <= 0.9; m += 0.005) a.push([m, Math.min(1.4, clReq(S.bft, S.mass, n, m, S.cg))]); return a; };
  const bc = []; for (let m = 0.5; m <= 0.9; m += 0.005) bc.push([m, tab(BUF, m)]);
  const g = A.g; g.fillStyle = 'rgba(22,163,74,0.12)';
  if (b.rng) { g.fillRect(A.X(b.rng[0]), A.Tp, A.X(b.rng[1]) - A.X(b.rng[0]), A.H - A.B - A.Tp); }
  vline(A, AC.MMO, '#e0364b', 'MMO', [3, 4]);
  poly(A, req(1.3), A.muted, 2, [6, 5]); poly(A, bc, '#d6246e', 3); poly(A, req(b.n), '#1d6fe0', 3);
  dot(A, S.bM, Math.min(1.4, b.cl), b.out ? '#e0364b' : '#1d6fe0');
  setOut('#clCap', b.rng ? `Where the blue curve is below the magenta one the wing has lift to spare: buffet-free from M ${f2(b.rng[0])} to ${f2(b.rng[1])} (green).` : 'The blue curve is above the buffet curve everywhere: no buffet-free Mach number at this level, mass and load factor.');
  const c = b.ceil, c13 = b.c13;
  $('#bufTbl').innerHTML = [['Required C<sub>L</sub> = n·W ÷ (0.7·p·M²·S)', f2(b.cl)], ['Load factor to buffet onset', b.nb >= 1 ? b.nb.toFixed(2) + ' g' : '—'], ['Bank angle to buffet onset (level turn)', b.nb > 1 ? Math.round(b.bankBuf) + '°' : '—'],
    ['Aerodynamic ceiling (1 g)', fl(c.ft) + ' at M ' + f2(c.M)], ['1.3 g buffet margin altitude', fl(c13.ft)], ['Static pressure here', fmt(isa(S.bft).p) + ' Pa'], ['TAS', fmt(b.at.tas) + ' kt']].map(([a, v]) => `<tr><td>${a}</td><td>${v}</td></tr>`).join('');
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'mach') {
    if (S.M > 1) c = { k: 'blue', s: 'Supersonic', b: 'Mach cone ' + Math.round(machAngle(S.M)) + '°: concept only, the A321neo is limited to M 0.82' };
    else if (S.M > AC.MMO) c = { k: 'red', s: 'Overspeed', b: 'Above MMO 0.82' };
    else if (RUNS[S.run] && MS) { const cx = MS.cross; if (Math.abs(S.ft - cx) < 1200) c = { k: 'amber', s: 'Crossover', b: S.run === 'climb' ? 'Now hold M 0.78' : 'Now hold 290 kt' }; }
  }
  if (S.mode === 'shock' && SECN) {
    if (S.view === 'aircraft') { const tk = SECN.xcp - (SECN.foil === 'super' ? 0.34 : 0.27); if (tk > 0.004) c = S.trim ? { k: 'green', s: 'Mach trim', b: 'Elevator trims nose-up' } : { k: 'red', s: 'Mach tuck', b: 'CP moves aft: the nose drops' }; }
    else if (SECN.buffet) c = { k: 'red', s: 'Shock-induced separation', b: 'High-speed buffet' };
    else if (SECN.M >= 1) c = { k: 'blue', s: 'Supersonic', b: 'Bow wave ahead of the leading edge' };
    else if (SECN.U.M1 > 1.005) c = { k: 'amber', s: 'Above M<sub>crit</sub>', b: 'Supersonic region and shock' };
  }
  if (S.mode === 'sweep' && SWN && !S.lowspd) { if (SWN.str.U.M1 > 1.005 && SWN.swp.U.M1 <= 1.005) c = { k: 'green', s: 'Sweep', b: 'Only the straight wing has a shock' }; }
  if (S.mode === 'buffet' && BN) {
    if (S.gust >= 0) c = { k: 'amber', s: 'Gust', b: 'Load factor ' + BN.n.toFixed(2) + ' g' };
    if (BN.out) c = { k: 'red', s: BN.hi ? 'High-speed buffet' : BN.lo ? 'Low-speed buffet' : 'Buffet', b: BN.hi ? 'Shock-induced separation' : 'Approaching the stall' };
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, m) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (m && S.mode !== m) setMode(m, k === 'trim' ? 'aircraft' : undefined); else refresh(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow'); sw('#pressBtn', 'press', 'shock'); sw('#vgBtn', 'vg', 'shock'); sw('#trimBtn', 'trim', 'shock');
$('#lowBtn').addEventListener('change', e => { act('lowspd:' + (e.target.checked ? 1 : 0)); });
const slider = (id, k, m, fn) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (fn) fn(); if (S.mode !== m) setMode(m); else refresh(); syncUi(); });
slider('#mSl', 'M', 'mach', () => { S.run = 'free'; }); slider('#ftSl', 'ft', 'mach', () => { S.run = 'free'; }); slider('#dtSl', 'dT', 'mach', () => { S.run = 'free'; });
slider('#smSl', 'sM', 'shock'); slider('#aoaSl', 'aoa', 'shock');
slider('#wmSl', 'wM', 'sweep'); slider('#lamSl', 'lam', 'sweep');
slider('#bmSl', 'bM', 'buffet'); slider('#bftSl', 'bft', 'buffet'); slider('#massSl', 'mass', 'buffet'); slider('#bankSl', 'bank', 'buffet'); slider('#cgSl', 'cg', 'buffet');
$$('#runSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.run = b.dataset.r; S.t = 0; if (S.run === 'free') { S.M = 0.78; S.ft = 37000; } setMode('mach', S.mode === 'mach' ? S.view : 'side'); S.play = true; syncUi(); }));
$$('#wavSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.waves = b.dataset.w; if (S.mode !== 'mach') setMode('mach'); visibility(); changed(); syncUi(); }));
$$('#foilSeg [data-f]').forEach(b => b.addEventListener('click', () => act('foil:' + b.dataset.f)));
$('#e2Btn').addEventListener('click', () => { S.lam = E2_SWEEP; if (S.mode !== 'sweep') setMode('sweep'); else refresh(); syncUi(); });
$('#gustBtn').addEventListener('click', () => act('gust:1'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.innerHTML !== v) e.innerHTML = v; }
// Pfeilung der A321neo an der 25-%-Linie, aus Dejans Modell (zwischen Knick und Spitze)
const E2_SWEEP = (() => { if (!A321) return 23; const a = A321.W[1].pl(5.5), b = A321.W[1].pl(16.3); return Math.round(Math.atan(((b.xle + 0.25 * b.c) - (a.xle + 0.25 * a.c)) / (16.3 - 5.5)) / DEG); })();
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#pressBtn').checked = S.press; $('#vgBtn').checked = S.vg; $('#trimBtn').checked = S.trim; $('#lowBtn').checked = S.lowspd;
  $$('#runSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === S.run));
  $$('#wavSeg [data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === S.waves));
  $$('#foilSeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.foil));
  $('#mSl').value = S.M; setOut('#mOut', 'M ' + f2(S.M)); $('#ftSl').value = S.ft; setOut('#ftOut', S.ft < 500 ? 'Sea level' : fl(S.ft)); $('#dtSl').value = S.dT; setOut('#dtOut', S.dT === 0 ? 'ISA' : 'ISA ' + (S.dT > 0 ? '+' : '−') + Math.abs(S.dT) + ' °C');
  $('#smSl').value = S.sM; setOut('#smOut', 'M ' + f2(S.sM)); $('#aoaSl').value = S.aoa; setOut('#aoaOut', S.aoa.toFixed(1) + '°');
  $('#wmSl').value = S.wM; setOut('#wmOut', 'M ' + f2(S.wM)); $('#lamSl').value = S.lam; setOut('#lamOut', S.lam + '°');
  $('#bmSl').value = S.bM; setOut('#bmOut', 'M ' + f2(S.bM)); $('#bftSl').value = S.bft; setOut('#bftOut', fl(S.bft)); $('#massSl').value = S.mass; setOut('#massOut', S.mass.toFixed(1) + ' t');
  $('#bankSl').value = S.bank; setOut('#bankOut', S.bank + '° · ' + (1 / Math.cos(S.bank * DEG)).toFixed(2) + ' g'); $('#cgSl').value = S.cg; setOut('#cgOut', S.cg + ' % MAC');
  $('#e2Btn').textContent = 'Sweep like the A321neo wing (' + E2_SWEEP + '°)';
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = !runT(); tSl.max = runT() || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'mach' ? (RUNS[S.run] ? RUNS[S.run].n + ' · ' + RUNS[S.run].s : 'A321neo in the cruise') : S.mode === 'shock' ? (S.view === 'aircraft' ? 'Mach tuck' : (S.foil === 'super' ? 'Supercritical' : 'Conventional') + ' section') : S.mode === 'sweep' ? 'Straight and swept wing' : 'Buffet limits · ' + S.mass.toFixed(1) + ' t');
  visibility(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Speed of sound', 'a = 38.95 √T kt (T in K)'], ['ISA sea level · tropopause', '661 kt · 573 kt'], ['Mach number', 'M = TAS ÷ a'], ['Mach angle', 'sin μ = 1 ÷ M'],
    ['Normal shock', 'flow behind always subsonic'], ['Across the shock', 'p, ρ, T up · total pressure down'], ['Drag divergence', 'M<sub>DD</sub> > M<sub>crit</sub>'], ['Swept wing', 'effective M = M · cos Λ'],
    ['Required lift coefficient', 'C<sub>L</sub> = n·W ÷ (0.7·p·M²·S)'], ['A321neo', 'S = 122.6 m² · MMO 0.82 · FL 391'], ['1.3 g buffet margin', 'level turn at 40° bank']];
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
new MutationObserver(() => { applyTheme(); refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, wT = 0, cOff = 0;
function placeAll(dt) {
  if (S.mode === 'mach' && MS) {
    wT += dt; waveU.uT.value = wT; placeShells(wT, S.M, S.waves === 'sph'); placeTrails(wT, S.M, MS.sp.sat, true);
    const r = RUNS[S.run], pitch = r ? (S.run === 'climb' ? 4.5 : -2) * (S.t < r.T - 0.05 ? 1 : 0.2) : 2.2;
    ACF.rotation.set(0, 0, pitch * DEG);
    // Höhe: Wolken tiefer, Himmel dunkler blau; Wolken ziehen mit der TAS vorbei
    clouds.position.y = -260 - S.ft * 0.04; skyU.uHigh.value = clamp(S.ft / 41000, 0, 1);
    cOff += dt * MS.sp.tas * 0.9; cloudU.uOff.value.set(cOff, 0);
  } else if (S.mode === 'shock') {
    secPlace(dt);
    if (S.view === 'aircraft' && SECN) {
      const tk = placeTuck(SECN, S.trim);
      ACF.rotation.z = (2 - (S.trim ? 0 : tk * 45)) * DEG; setElev(S.trim ? tk * 60 : 0);
      clouds.position.y = -1700; skyU.uHigh.value = 0.9; cOff += dt * 450; cloudU.uOff.value.set(cOff, 0);
      wT += dt; placeTrails(wT, SECN.M, -56, true);
    }
  } else if (S.mode === 'sweep') { sweepPlace(dt); clouds.position.y = -1400; skyU.uHigh.value = 0.8; }
  else if (S.mode === 'buffet') { bufPlace(dt); skyU.uHigh.value = 1; }
  if (S.mode !== 'shock' || S.view !== 'aircraft') setElev(0);
}
function drawPanels(now) {
  if (now - lastPanel < (S.play || S.gust >= 0 ? 160 : 400)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('mach') && MS) { drawA(); drawClimb(); }
  if (vis('shock') && SECN) { drawMl(); drawCd(); }
  if (vis('sweep') && SWN) drawSw();
  if (vis('buffet') && BN) drawCl();
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt); machCompute(); paintWingThrottled(now); if (S.t >= runT()) { S.play = false; syncUi(); } uiDirty = true; }
  placeAll(dt); dirty = true;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    setOut('#hudCap', S.mode === 'shock' && S.view !== 'aircraft' ? 'Free stream ' + f2(S.sM) + ', angle of attack ' + S.aoa.toFixed(1) + '°' : S.mode === 'buffet' ? fmt(S.mass * 1000) + ' kg, CG ' + S.cg + ' % MAC' : '');
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    // Texte im Bild
    if (S.mode === 'sweep' && SWN) { setLabel(lblStrM, SWN.str.U.M1 > 1.005 ? 'Shock' : 'No shock', 'feels M ' + f2(S.wM)); setLabel(lblSwM, SWN.swp.U.M1 > 1.005 ? 'Shock' : 'No shock', 'feels M ' + f2(sweepEff(S.wM, S.lam))); setLabel(lblSw, 'Swept wing', S.lam + '° at the quarter chord'); }
    if (S.mode === 'buffet' && BN && BN.rng) setLabel(lblBand, 'Buffet-free', 'M ' + f2(BN.rng[0]) + ' – ' + f2(BN.rng[1]));
    if (S.mode === 'shock' && SECN) setLabel(lblCp, 'Centre of pressure', Math.round(SECN.xcp * 100) + ' % of the chord');
  }
  drawPanels(now);
  if (A321 && A321.fanSeen && A321.fanSeen()) dirty = true;   // Fans drehen: weiter zeichnen, solange sie im Bild zu sehen sind
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}
let lastWP = 0;
function paintWingThrottled(now) { if (now - lastWP > 120) { lastWP = now; paintWing(MS.sec); } }

/* ---------- Los ---------- */
const TAB_MODE = { mach: 'mach', shock: 'shock', sweep: 'sweep', buffet: 'buffet' };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n]); S.play = true; } syncUi(); changed(); }, onLayout: resize });
setMode('mach', 'all'); go('all', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
