// Start: Teil wählen, Kameras, Bild im Bild, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden. Triebwerk, Rundgang und Innenansicht teilen sich das LEAP-1A ---------- */
const BUILD = { eng: makeEng, fan: makeEng, ins: makeEng, bld: makeBlade, tip: makeTip };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { eng: [11, -6.4, 42, 20], fan: [6, -9.2, 46, 26], ins: [11, -6.4, 42, 20], bld: [0, -2.55, 16, 12], tip: [-3, -4.2, 34, 16] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; buildViews(); slider(); if (u.show) u.show(); place(0); snap = performance.now() + 600; go(view || VIEWS[m][0][0]); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  eng: [['all', 'Whole core', 'Core'], ['cold', 'Compressor', 'Cold'], ['hot', 'Hot section', 'Hot']],
  fan: [['front', 'From the front', 'Front'], ['nick', 'Fan blade', 'Blade'], ['under', 'Under the cowl', 'Under'], ['tail', 'Tailpipe', 'Tail']],
  ins: [['cam', 'Camera picture', 'Camera'], ['where', 'Where it is', 'Where'], ['turn', 'Turning tool', 'Tool']],
  bld: [['all', 'Whole blade', 'Blade'], ['nick', 'Damage', 'Damage'], ['side', 'From the side', 'Side']],
  tip: [['all', 'Whole tip', 'Tip'], ['head', 'Head', 'Head'], ['joint', 'Joint', 'Joint'], ['meas', 'Measuring', 'Size']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
let fitW = 10, fitH = 8;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), hv = hud ? $('#hud').offsetHeight : 0, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  const size = (w, h) => Math.min(w / fitW, h / fitH), below = Math.ceil((hv + 60) / 20) * 20, under = hud && !ph && size(W - 16, H - below - b) > size(W - 284, H - 52 - b), r = hud && !ph && !under ? 268 : 0, t = ph ? Math.max(44, hud ? hv + 48 : 0) : under ? below : 52;
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2, k: r + '_' + t };
}
const off = { x: null, y: 0, w: 0, h: 0 };
let fitK = '', snap = 0; // direkt nach einem Wechsel des Teils springt die Kamera, statt zu fahren
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (fitK && fitK !== F.k && !moved) { fitK = F.k; const q = performance.now() < snap; go(S.view, q); if (q) { off.x = null; return shift(0); } } fitK = F.k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
let moved = false; controls.addEventListener('start', () => { moved = true; tw = null; });
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const wh = () => { const Q = R.Z[S.zone], s = Q.path[Q.path.length - 1][0] * 6; return S.zone === 'hpt' ? P(12.15, 1.75, -0.2, -0.12, 0.2, 1, 3.8, 3.0) : S.zone === 'comb' ? P(11.7, 1.75, -0.2, -0.1, 0.2, 1, 3.6, 3.0) : S.zone === 'lpt' ? P(s + 0.1, 2.75, -0.2, -0.1, 0.2, 1, 3.4, 2.7) : S.dep < 60 ? P(s, 2.15, -0.2, -0.1, 0.2, 1, 3.2, 4.3) : P(s, 1.55, -0.2, -0.1, 0.2, 1, 3.2, 2.5); };
  return ({
    eng: { all: () => P(11.2, 0.2, 0, -0.12, 0.18, 1, 16.5, 8.4), cold: () => P(8.6, 1.35, -0.2, -0.08, 0.2, 1, 5.6, 3.4), hot: () => P(13.9, 1.9, -0.2, -0.12, 0.2, 1, 7.0, 4.6) },
    fan: { front: () => P(-2, 0, 0, -1, 0.06, 0.36, 15.5, 15.5), nick: () => { const p = part('fan').nickAt(); return P(p.x, p.y, p.z, -1, 0.05, 0.22, 4.6, 3.8); }, under: () => P(9.2, -7.4, 0, -0.5, -0.42, 1, 9, 5), tail: () => P(20.4, -1.6, 0, 1, 0.42, 0.42, 7.2, 6.0) },
    ins: { cam: wh, where: wh, turn: () => P(4.6, -4.4, 4.4, -0.72, 0.05, 1, 8.4, 6.4) },
    bld: { all: () => P(-0.3, 1.75, 0, -0.62, 0.2, 1, 6.8, 9.0), nick: () => { part('bld').upd(0); const p = B.bld.dm; return P(p.x + 0.35, clamp(p.y, 0.6, 5.2), p.z, -0.62, 0.16, 1, 2.9, 2.5); }, side: () => P(0, 2.6, 0, -1, 0.1, 0.12, 5.4, 6.6) },
    tip: { all: () => { const b = S.bend / 160; return P(lerp(-3.4, -6, b), lerp(0, 2.9, b), 0, 0.12, 0.3, 1, lerp(17, 14, b), lerp(6, 11.5, b)); }, head: () => { const h = part('tip').hd, p = h.localToWorld(V(9, S.tp === 'side' ? 2 : 0, 0)); return P(p.x, p.y, p.z, 0.32, 0.34, 1, 6.4, S.tp === 'side' ? 5.4 : 3.6); }, joint: () => P(lerp(-4, -5, S.bend / 160), S.bend / 160 * 1.6, 0, 0.1, 0.25, 1, 8.5, 5.4), meas: () => P((15 + S.dist * 0.5) * TK - 0.6, 0, 0, -0.42, 0.72, 1, 7.4 + S.dist * TK, 7.4) },
  })[S.mode][id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = L[0]; moved = false; S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
const sc = (s, r) => () => LV.set(...E3(s, S.view === 'all' ? r * 1.18 : r));
L0('eng', [], 'Compressor', 'high pressure', KC.cool, sc(1.42, 0.245), 2, () => S.view !== 'hot'); L0('eng', [], 'Combustor', '', KC.hot, sc(1.95, 0.345), 2); L0('eng', [], 'HP turbine', '', KC.bad, sc(2.16, 0.29), 2); L0('eng', ['all', 'hot'], 'LP turbine', '', KC.warn, sc(2.78, 0.53), 2); L0('eng', ['all'], 'Fan', '', KC.st, E3(0.16, 0.8), 3); L0('eng', ['all'], 'Booster', '', KC.st, E3(0.53, 0.44), 3); L0('eng', ['cold', 'all'], 'Port', 'for the borescope', KC.port, () => LV.set(...E3(1.53, 0.27, R.H)), 1, () => S.view === 'cold'); L0('eng', ['hot'], 'Port', 'for the borescope', KC.port, () => LV.set(...E3(2.69, 0.53, R.H)), 3); L0('eng', [], 'Probe', '', KC.probe, () => LV.set(...E3(1.392, S.view === 'all' ? 0.75 : 0.42, R.H)), 1, () => !S.ev && S.view !== 'hot');
L0('fan', ['front', 'nick'], 'Nick', 'in the leading edge', KC.bad, () => part('fan').nickAt(), 1, () => S.wd); L0('fan', ['front'], 'Spinner', '', KC.st, [-2.6, 0.4, 0], 3); L0('fan', ['under'], 'Oil streak', '', KC.bad, [9.6, -7.6, 0.2], 1, () => S.wd); L0('fan', ['tail'], 'Metal specks', '', KC.bad, [21, -2.75, 0.4], 1, () => S.wd); L0('fan', ['tail'], 'Tailpipe', '', KC.st, [21.7, 2.4, 0], 3);
const wh2 = () => S.view === 'where'; L0('ins', ['where'], 'Tip', 'with camera and light', KC.probe, () => ENGINE.tipW, 1); L0('ins', ['where'], 'Port', '', KC.port, () => { const p = R.Z[S.zone].port; return LV.set(...E3(p[0], p[2] + 0.04, R.H)); }, 2); L0('ins', ['where'], 'Probe', '', KC.st, () => { const p = R.Z[S.zone].port; return LV.set(...E3(p[0], p[2] + 0.15, R.H)); }, 3, () => S.dep > 60); L0('ins', ['turn'], 'Turning tool', 'turns the core', KC.warn, () => LV.set(-0.12, 0.2, 0).applyMatrix4(TM.copy(ENGINE.tool.children[0].matrixWorld)), 1, () => S.zone !== 'lpt'); const TM = new T.Matrix4(); L0('ins', ['turn'], 'Accessory gearbox', '', KC.st, E3(0.77, 1.2, 8.1), 2); L0('ins', ['turn'], 'Fan', 'turned by hand', KC.st, E3(-0.02, 0.62, 9), 3, () => S.zone === 'lpt');
for (const z in R.FIND) for (const f of R.FIND[z]) L0('ins', ['cam'], f.t, f.b ? 'blade ' + f.b : '', f.bad > 1 ? KC.bad : f.bad ? KC.warn : KC.ok, () => { const e = zone(z).find.find(q => q.f === f); return e.get(); }, 1, () => S.zone === z && (S.tell || FOUND[z].has(f.k)) && S.dep > 92 && near3(z, f));
const near3 = (z, f) => { const p = zone(z).find.find(q => q.f === f).get(), d = p.distanceTo(scam.position); return d < (z === 'comb' ? 19 : 5) && LV.copy(p).sub(scam.position).dot(POSE.f) > 0; };
L0('ins', ['cam'], 'Rotor blade', '', KC.cool, () => bladeAt(0.25), 3, () => R.Z[S.zone].spool && S.dep > 92 && !S.tell); L0('ins', ['cam'], 'Stator vane', '', KC.st, () => { const t = POSE.p; return LV.copy(t).addScaledVector(POSE.f, 1.5).addScaledVector(eT, -1.15).addScaledVector(eR, 0.8); }, 4, () => S.zone === 'hpc' && S.dep > 92 && !S.tell && Math.abs(S.yaw) < 20); L0('ins', ['cam'], 'Burner', '', KC.hot, () => LV.copy(cmP(188.6, 23, TAU / 19)), 3, () => S.zone === 'comb' && S.dep > 92 && LV.copy(cmP(188.6, 23, TAU / 19)).sub(scam.position).normalize().dot(POSE.f) > 0.5);
const bladeAt = v => { const U = zone(S.zone), i = Math.round(S.turn) + 1, a = (i) / U.n * TAU - U.rg.rotation.x, K = { hpc: [143.8, 16, 21.6], hpt: [212.6, 22.6, 25.8], lpt: [253.8, 38.4, 43] }[S.zone]; return LV.copy(cmP(K[0], lerp(K[1], K[2], v), a)); };
L0('bld', [], 'Nick', '', KC.bad, () => part('bld').dm, 1, () => S.kd === 'nick' && S.d > 0 && !S.fix); L0('bld', [], 'Dent', '', KC.bad, () => part('bld').dm, 1, () => S.kd === 'dent' && S.d > 0 && !S.fix); L0('bld', [], 'Bent tip', '', KC.bad, () => part('bld').dm, 1, () => S.kd === 'curl' && S.d > 0 && !S.fix); L0('bld', [], 'Rough edge', 'erosion', KC.warn, () => part('bld').dm, 1, () => S.kd === 'erosion' && S.d > 0 && !S.fix); L0('bld', [], 'Smooth edge', 'blended', KC.ok, () => part('bld').dm, 1, () => S.fix && S.d > 0); L0('bld', [], 'Crack', '', KC.bad, () => { const U = part('bld'), L = Math.max(S.kd === 'crack' ? S.d / 10 : 0, U.L); return LV.copy(U.at(Math.min(0.8, 0.03 + L / 10 / BLC), S.at / 100)); }, 1, () => (S.kd === 'crack' && S.d > 0 || B.bld.L > 0.3) && !B.bld.broken); L0('bld', ['all', 'side'], 'Root', 'inner third', KC.bad, [-2.35, 0.95, 0.1], 3); L0('bld', ['all', 'side'], 'Middle', '', KC.warn, [-2.35, 2.8, 0.1], 4); L0('bld', ['all', 'side'], 'Tip', 'outer third', KC.ok, [-2.35, 4.7, 0.1], 3);
const hdP = (x, y, z) => () => LV.set(x, y, z).applyMatrix4(part('tip').hd.matrixWorld); L0('tip', ['head', 'all', 'meas'], 'Lens', '', KC.cool, () => S.tp === 'side' ? hdP(11.8, 2.6, 0)() : hdP(14.6, 0.8, S.tp === 'stereo' ? 1 : 0.4)(), 1); L0('tip', ['head'], 'Camera chip', '', '#5b3fa8', hdP(6.7, 0.9, 1), 1); L0('tip', ['head'], 'Lights', '', KC.probe, () => S.tp === 'side' ? hdP(14.1, 2.8, 0.9)() : hdP(15, S.tp === 'stereo' ? 1.9 : -2.0, 1.1)(), 1); L0('tip', ['head'], 'Mirror', 'turns the view', KC.st, hdP(12.4, -0.4, 1.4), 1, () => S.tp === 'side'); L0('tip', ['all', 'joint'], 'Pull wires', 'four of them', KC.bad, () => part('tip').wireW, 1); L0('tip', ['all', 'joint'], 'Joint rings', '', KC.st, () => part('tip').ringW, 2); L0('tip', ['all'], 'Metal braid', '', KC.st, [-11.5, 0.8, 0], 3); L0('tip', ['meas'], 'Nick', '2.0 mm wide', KC.bad, () => part('tip').nick, 1);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), FOUND = { hpc: new Set(), comb: new Set(), hpt: new Set(), lpt: new Set() }, SEEN = { hpc: new Set(), hpt: new Set(), lpt: new Set(), comb: new Set() };
const rowH = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const VT = { ok: 'may stay', blend: 'grind it smooth', fixed: 'may fly', out: 'replace' }, vd = () => R.verdict(S.d / 10, S.at / 100, S.kd, S.fix), hasK = () => S.d > 0, no = () => ((Math.round(S.turn) % R.Z[S.zone].n) + R.Z[S.zone].n) % R.Z[S.zone].n + 1, life = () => S.kd === 'curl' || S.kd === 'erosion' ? Infinity : R.life(S.d / 10, S.at / 100, S.kd, S.fix);
function hudHtml() {
  const m = S.mode;
  if (m === 'eng') { if (S.ev) return rowH('Event', R.EV[S.ev].t) + rowH('Places to look at', R.EV[S.ev].m.length); const t = R.trend(S.fl); return rowH('Flights', fmt(S.fl)) + rowH('EGT margin', fmt(t.margin) + ' °C', R.alarm(S.fl)) + rowH('Expected', fmt(t.exp) + ' °C') + rowH('Vibration N2', f1(t.vib) + ' units', t.vib > 1.2); }
  if (m === 'fan') return rowH('Fan', S.wd ? 'nick' : 'clean', S.wd) + rowH('Under the cowl', S.wd ? 'oil streak' : 'dry', S.wd) + rowH('Tailpipe', S.wd ? 'metal specks' : 'clean', S.wd);
  if (m === 'ins') { const n = R.FIND[S.zone].length, q = R.Z[S.zone]; return rowH('Place', q.name) + (q.spool ? rowH('Blade', no() + ' of ' + q.n) + rowH('Seen', SEEN[S.zone].size + ' of ' + q.n) : rowH('Tip turned', fmt(S.yaw) + '°')) + rowH('Found', FOUND[S.zone].size + ' of ' + n); }
  if (m === 'bld') { const v = vd(), L = life(), own = B.bld ? B.bld.L : 0; return rowH('Depth', hasK() ? mm(S.d / 10) : 'none') + rowH('Limit here', S.kd === 'crack' ? 'no crack' : mm(S.kd === 'curl' ? 1 : R.LIM(S.at / 100) * (S.kd === 'nick' ? 1 : 2))) + rowH('Stress there', '× ' + f1(S.d ? R.kf(S.d / 10, S.kd, S.fix) : 1), S.d && R.peak(S.d / 10, S.at / 100, S.kd, S.fix) > R.TH) + (S.N || own ? rowH('Crack', own >= 25 ? 'broken' : own > 0 ? mm(own) : 'none', own > 0) : '') + rowH('Verdict', VT[v], v === 'out' || v === 'blend'); }
  const st = S.tp === 'stereo'; return S.ms ? rowH('Distance', S.dist + ' mm') + rowH('Width in the picture', fmt(R.px(2, S.dist)) + ' pixels') + rowH('Measured width', st ? '2.0 ± ' + f2(R.err(2, S.dist)) + ' mm' : 'unknown', !st) : rowH('Head', { fwd: 'forward', side: 'sideways', stereo: 'two lenses' }[S.tp]) + rowH('Bend', S.bend + '°') + rowH('Thickness', '6 mm') + rowH('Heat limit', '100 °C');
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const poly = (g, P, c, w, dash) => { if (P.length < 2) return; line(g, P.length - 1, u => P[Math.round(u * (P.length - 1))][0], u => P[Math.round(u * (P.length - 1))][1], c, w, dash); };
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht min…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 64 : 56, Rr = 16, top = small ? 14 : 40, bot = H - (small ? 34 : 34); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), -0.02, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 18); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + g.measureText(t).width / 2, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
const txt = (g, s, x, y, c, a, z) => { g.font = `600 ${z || 17}px ${FONT}`; g.fillStyle = c; g.textAlign = a || 'left'; g.fillText(s, x, y); };
/* Verlauf: EGT-Reserve und Schwingung */
function drawTrend(cvs, small) {
  const q = axes(cvs, small, 0, 100, [0, 25, 50, 75, 100], small ? [[0, '0'], [1, '1,000 flights']] : [[0, '0'], [0.25, '250'], [0.5, '500'], [0.75, '750'], [1, '1,000 flights']], 'EGT margin, °C'), g = q.g, w = small ? 6 : 5, F = S.fl; g.fillStyle = 'rgba(220,51,64,.10)'; g.fillRect(q.X(0.6), q.top, q.X(1) - q.X(0.6), q.bot - q.top); line(g, 1, q.X, u => q.Y(R.trend(u * 1000).exp), KC.met, 3, [9, 7]); const P = [], Q = []; for (let i = 0; i <= 200; i++) { const f = i * 5; if (f > F) break; const t = R.trend(f), z = Math.sin(f * 0.9) * 1.2 + Math.sin(f * 2.3); P.push([q.X(f / 1000), q.Y(t.margin + z)]); Q.push([q.X(f / 1000), q.Y(t.vib * 18 + z * 0.4)]); } poly(g, P, KC.hot, w); poly(g, Q, KC.vib, w); const t = R.trend(F); dot(g, q.X(F / 1000), q.Y(t.margin), KC.hot, small ? 10 : 8); dot(g, q.X(F / 1000), q.Y(t.vib * 18), KC.vib, small ? 10 : 8); txt(g, 'EGT margin', q.X(0.03), q.Y(92), KC.hot, 'left', small ? 20 : 17); txt(g, 'vibration', q.X(0.03), q.Y(19), KC.vib, 'left', small ? 20 : 17); if (!small) txt(g, 'expected', q.X(0.99), q.Y(R.trend(1000).exp) - 9, q.muted, 'right');
}
/* Ring der Schaufeln: gesehen, Befund, vor der Linse */
function drawMap(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), z = S.zone, Q = R.Z[z], cx = W * 0.5, cy = H * 0.5, r = H * 0.40;
  if (z === 'comb') { g.strokeStyle = grid; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); const a0 = (a) => (-90 + a) * DEG; g.fillStyle = 'rgba(255,176,0,.35)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0(S.yaw - 32), a0(S.yaw + 32)); g.fill(); for (const k of SEEN.comb) { g.fillStyle = KC.port; g.beginPath(); g.arc(cx + r * Math.cos(a0(k * 10)), cy + r * Math.sin(a0(k * 10)), 6, 0, TAU); g.fill(); } R.FIND.comb.forEach(f => { if (S.tell || FOUND.comb.has(f.k)) dot(g, cx + r * Math.cos(a0(f.ang)), cy + r * Math.sin(a0(f.ang)), f.bad > 1 ? KC.bad : f.bad ? KC.warn : KC.ok, 11); }); txt(g, 'burners', cx, cy - r + 34, muted, 'center', small ? 20 : 17); txt(g, 'turbine', cx, cy + r - 22, muted, 'center', small ? 20 : 17); txt(g, SEEN.comb.size + ' of 36', cx, cy + 6, ink, 'center', small ? 26 : 24); return; }
  const n = Q.n, L = r * 0.26; for (let i = 0; i < n; i++) { const a = (i - S.turn) / n * TAU - Math.PI / 2, f = R.FIND[z].find(q => q.b === i + 1 && (S.tell || FOUND[z].has(q.k))), c = f ? f.bad > 1 ? KC.bad : f.bad ? KC.warn : KC.ok : SEEN[z].has(i) ? KC.port : grid; g.strokeStyle = c; g.lineWidth = Math.max(2, (f ? 1.5 : 1) * TAU * r / n * 0.55); g.beginPath(); g.moveTo(cx + (r - L) * Math.cos(a), cy + (r - L) * Math.sin(a)); g.lineTo(cx + (r + (f ? 8 : 0)) * Math.cos(a), cy + (r + (f ? 8 : 0)) * Math.sin(a)); g.stroke(); }
  g.fillStyle = KC.probe; g.beginPath(); g.moveTo(cx, cy - r - 4); g.lineTo(cx - 11, cy - r - 22); g.lineTo(cx + 11, cy - r - 22); g.fill(); txt(g, 'Blade ' + no(), cx, cy + (small ? 11 : 2), ink, 'center', small ? 32 : 28); if (!small) txt(g, SEEN[z].size + ' of ' + n + ' seen', cx, cy + 32, muted, 'center', small ? 20 : 17);
}
/* Schaufel: Spannung über der Höhe */
function drawStr(cvs, small) {
  const q = axes(cvs, small, 0, 6, [0, 1, 2, 3, 4, 5, 6].filter(v => !small || v % 2 === 0), small ? [[0.03, 'root'], [1, 'tip']] : [[0.03, 'root'], [0.33, 'one third'], [0.67, 'two thirds'], [1, 'tip']], 'Stress, normal at the root = 1'), g = q.g, d = S.d / 10, v = S.at / 100, k = d ? R.kf(d, S.kd, S.fix) : 1, w = Math.max(0.02, d / 56 * (S.fix ? 5 : 1.5)), f = u => R.nom(u) * (1 + (k - 1) * Math.exp(-Math.pow((u - v) / w, 2))); [[0, 1 / 3, KC.bad], [1 / 3, 2 / 3, KC.warn], [2 / 3, 1, KC.ok]].forEach(([a, b, c]) => { g.globalAlpha = 0.12; g.fillStyle = c; g.fillRect(q.X(a), q.top, q.X(b) - q.X(a), q.bot - q.top); g.globalAlpha = 1; }); line(g, 1, q.X, () => q.Y(R.TH), KC.bad, 2.6, [9, 7]); txt(g, 'cracks start', q.X(0.99), q.Y(R.TH) - 9, KC.bad, 'right', small ? 19 : 16); line(g, 60, q.X, u => q.Y(R.nom(u)), KC.met, 3); line(g, 300, q.X, u => q.Y(f(u)), KC.vib, small ? 5 : 4); dot(g, q.X(v), q.Y(f(v)), KC.vib, small ? 10 : 8);
}
function drawCrk(cvs, small) {
  const L = life(), M = isFinite(L) ? Math.max(500, Math.min(3000, L * 1.25)) : 3000, q = axes(cvs, small, 0, 25, [0, 5, 10, 15, 20, 25].filter(v => !small || v % 10 === 0), [[0, '0'], [1, fmt(M) + ' flights']], 'Crack, mm'), g = q.g, f = u => Math.min(25, R.crack(u * M, S.d / 10, S.at / 100, S.kd, S.fix)), tl = S.kd === 'curl' || S.kd === 'erosion', ff = tl ? () => 0 : f; line(g, 200, q.X, u => q.Y(ff(u)), KC.bad, small ? 6 : 5); if (isFinite(L) && !tl) { const s = L * 0.35 / M, e = L / M, y = q.Y(14); g.strokeStyle = KC.ok; g.lineWidth = 3; g.beginPath(); g.moveTo(q.X(s), y); g.lineTo(q.X(e), y); g.stroke(); txt(g, 'time to find it', q.X((s + e) / 2), y - 10, KC.ok, 'center', small ? 19 : 16); txt(g, 'breaks', q.X(e) - 8, q.Y(22), KC.bad, 'right', small ? 19 : 16); } else txt(g, 'no crack grows here', q.X(0.5), q.Y(12), KC.ok, 'center', small ? 22 : 19); const u = clamp(S.N / M, 0, 1); dot(g, q.X(u), q.Y(ff(u)), KC.bad, small ? 11 : 9);
}
/* Bild der Kamera: Kerbe in einem oder zwei Bildern */
function drawPic(cvs, small) {
  const { g, W, H } = chartBase(cvs), st = S.tp === 'stereo', n = st ? 2 : 1, z = S.dist; for (let i = 0; i < n; i++) { const w = W / n - 8, x0 = i * (W / n) + 4, f = Math.min(w / 700, H / 440) * (st ? 1.0 : 1.35), cx = x0 + w / 2 + (st ? (i ? -1 : 1) * R.disp(z, 2) / 2 * f * 0.9 : 0), cy = H * 0.42, m = R.PX / z * f; g.save(); g.beginPath(); g.rect(x0, 4, w, H - 8); g.clip(); g.fillStyle = '#07090c'; g.fillRect(x0, 4, w, H - 8); const gr = g.createRadialGradient(x0 + w / 2, H * 0.6, 10, x0 + w / 2, H * 0.6, w * 0.62); gr.addColorStop(0, '#c4cad0'); gr.addColorStop(1, '#3d444c'); g.fillStyle = gr; const E = cy - 1.9 * m; g.beginPath(); g.moveTo(cx - 15 * m, E); g.lineTo(cx - m, E); g.lineTo(cx, E + 3.8 * m); g.lineTo(cx + m, E); g.lineTo(cx + 15 * m, E); g.lineTo(cx + 15 * m, E + 19 * m); g.lineTo(cx - 15 * m, E + 19 * m); g.fill(); g.strokeStyle = '#ffb000'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - m, E - 14); g.lineTo(cx + m, E - 14); g.moveTo(cx - m, E - 24); g.lineTo(cx - m, E - 4); g.moveTo(cx + m, E - 24); g.lineTo(cx + m, E - 4); g.stroke(); if (st) { g.strokeStyle = i ? '#46a6ff' : '#ff4a5e'; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(x0 + w / 2, 8); g.lineTo(x0 + w / 2, H - 8); g.stroke(); g.setLineDash([]); } g.restore(); txt(g, st ? (i ? 'right lens' : 'left lens') : fmt(R.px(2, z)) + ' pixels wide', x0 + 14, H - 20, '#fff', 'left', small ? 24 : 20); }
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
let MSG = '';
function outs() {
  const m = S.mode; let h = '';
  if (m === 'eng') h = S.ev ? `<b>${R.EV[S.ev].t}.</b> ${R.EV[S.ev].x}` : R.alarm(S.fl) ? bad('A sudden step.') + ' EGT margin down, vibration up. Look inside.' : good('No sign of damage.') + ' The margin shrinks slowly with age.';
  else if (m === 'fan') h = S.wd ? bad('Three findings.') + ' A nick, an oil streak and metal in the tailpipe. Call maintenance.' : good('Clean.') + ' Nothing to report.';
  else if (m === 'ins') { const n = R.FIND[S.zone].length, f = FOUND[S.zone].size; h = `<b>${R.Z[S.zone].long}.</b> ` + (S.dep < 92 ? 'Push the probe all the way in.' : MSG || (f >= n ? good('All findings marked.') : `${n} places need a closer look. Found: ${f}.`)); }
  else if (m === 'bld') { const v = vd(), z = ['inner', 'middle', 'outer'][R.zoneOf(S.at / 100)]; h = !S.d ? good('A sound blade.') : B.bld && B.bld.broken ? bad('The blade has broken.') + ' The piece flies through all the stages behind it.' : v === 'ok' ? good('May stay.') + ` Within the limit of the ${z} third. Look again later.` : v === 'blend' ? '<b>Too deep to stay.</b> But here it may be ground smooth.' : v === 'fixed' ? good('Blended.') + ' The sharp corner is gone. The blade may fly.' : S.kd === 'crack' ? bad('Replace it.') + ' No crack is allowed on this blade.' : S.fix ? bad('Not allowed.') + ' It is too deep, or too close to the root.' : bad('Replace it.') + ` Too deep for the ${z} third.`; }
  else h = S.ms ? S.tp === 'stereo' ? good('2.0 mm') + `, give or take ${f2(R.err(2, S.dist))} mm. The closer, the better.` : S.tp === 'side' ? '<b>This head looks sideways.</b> It cannot see the nick ahead.' : bad('No distance, no size.') + ` ${fmt(R.px(2, S.dist))} pixels could be 1 mm at ${f1(S.dist / 2)} mm or 4 mm at ${S.dist * 2} mm.` : S.bend > 5 ? `Bent by <b>${S.bend}°</b>. One wire is pulled, the opposite one gives way.` : 'Straight. This is how it goes in and comes out.';
  setHtml($('#' + CVB[m] + 'Txt'), h);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode; if (m === 'eng') c = S.ev ? ['amber', 'Inspect', R.EV[S.ev].t] : R.alarm(S.fl) ? ['amber', 'Trend', 'Sudden step'] : null; else if (m === 'bld' && S.d) { const v = vd(); c = B.bld.broken ? ['red', 'Blade', 'Broken'] : B.bld.L > 0 && S.N ? ['red', 'Crack', mm(B.bld.L)] : [v === 'out' ? 'red' : v === 'blend' ? 'amber' : 'green', 'Verdict', { ok: 'May stay', blend: 'Grind it smooth', fixed: 'May fly', out: 'Replace' }[v]]; } else if (m === 'ins' && CALL && performance.now() < CALL[3]) c = CALL;
  const key = c ? c.slice(0, 3).join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
let CALL = null; const say = (c, a, b, t) => { CALL = [c, a, b, performance.now() + (t || 4500)]; };

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function reset() { Object.assign(S, START, { ch: '', tell: false, flying: false }); MSG = ''; CALL = null; for (const k in FOUND) { FOUND[k].clear(); SEEN[k].clear(); } }
const NUM = { fl: 'eng', ft: 'fan', turn: 'ins', dep: 'ins', yaw: 'ins', pit: 'ins', lit: 'ins', d: 'bld', at: 'bld', N: 'bld', bend: 'tip', dist: 'tip' }, CHS = { trend: 'eng', str: 'bld', crk: 'bld' };
let glide = null; // Läufer und Spitze fahren weich zum Ziel eines Knopfs
function act(c, direct) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) act('mode:' + m); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { const h = S.view; S.view = v; if (ENGINE && ENGINE.show) ENGINE.show(); go(v, S.mode === 'ins' && h === 'cam'); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); if (v === 'tip') S.bend = 40; setMode(v); } }
  else if (k in NUM) { to(NUM[k]); if (k === 'turn') { S.run = false; } if (k !== 'lit' && k !== 'dep' && NUM[k] === 'ins') MSG = ''; if (!direct && ['turn', 'yaw', 'pit', 'dep', 'bend', 'dist'].includes(k)) glide = Object.assign(glide || {}, { [k]: +v }); else { if (glide) delete glide[k]; S[k] = +v; } if (k === 'N' || k === 'd' || k === 'at') S.flying = false; if (k === 'd' || k === 'at') { S.N = 0; if (S.d === 0) S.fix = false; } if (k === 'turn' && !direct && S.dep < 92) glide.dep = 100; }
  else if (k === 'zone') { if (S.mode !== 'ins') act('mode:ins'); const tell = S.tell; if (S.zone !== v) { S.zone = v; glide = null; Object.assign(S, { turn: 0, yaw: 0, pit: 0, dep: 100, run: false }); MSG = ''; } ENGINE.show(); if (S.view !== 'cam') go(S.view); }
  else if (k === 'run') { to('ins'); S.run = v === '1'; if (glide) delete glide.turn; if (S.dep < 92) S.dep = 100; } else if (k === 'mark') mark(); else if (k === 'again') { FOUND[S.zone].clear(); SEEN[S.zone].clear(); MSG = ''; S.tell = false; }
  else if (k === 'ev') { to('eng'); S.ev = v === 'none' ? '' : v; S.fl = 0; ENGINE.show(); } else if (k === 'wd') { to('fan'); S.wd = v === '1'; ENGINE.show(); }
  else if (k === 'kd') { to('bld'); S.kd = v; S.fix = false; S.N = 0; S.flying = false; if (!S.d) S.d = 15; if (S.view === 'nick') { B.bld.upd(0); go('nick'); } } else if (k === 'fix') { to('bld'); S.fix = v === '1'; S.N = 0; S.flying = false; if (!S.d) S.d = 15; } else if (k === 'look') { to('bld'); S.look = v; } else if (k === 'fly') { to('bld'); S.N = 0; S.flying = true; S.ch = 'crk'; if (!S.d) S.d = 15; }
  else if (k === 'tp') { to('tip'); S.tp = v; part('tip').upd(); if (S.view === 'head') go('head'); } else if (k === 'ms') { to('tip'); S.ms = v === '1'; if (S.ms) { S.bend = 0; glide = null; if (S.tp === 'side') S.tp = 'fwd'; S.view = 'meas'; } else if (S.view === 'meas') S.view = 'all'; go(S.view); }
  else if (k === 'ch') { to(CHS[v]); S.ch = v; }
  if (k === 'fl' && S.ev) { S.ev = ''; ENGINE.show(); } if (k === 'dep' && !direct && S.view === 'where') { const h = S.dep; S.dep = Math.min(h, +v); go('where'); S.dep = h; } if (k === 'bend' && !direct && !S.ms && S.view === 'all') { const h = S.bend; S.bend = Math.max(h, +v); go('all'); S.bend = h; } if (k === 'dist' && !direct && S.ms) { const h = S.dist; S.dist = Math.max(h, +v); go('meas'); S.dist = h; } if (k === 'at' && S.view === 'nick') { B.bld.upd(0); go('nick'); } if (k === 'bend' && S.ms) { S.ms = false; S.view = 'all'; go('all'); } if (k === 'dist' && !S.ms) { S.ms = true; S.bend = 0; if (S.tp === 'side') S.tp = 'fwd'; S.view = 'meas'; go('meas'); }
  slider(); changed(); syncUi();
}
function mark() {
  const U = scope(), b = inView(U, 0.75), z = S.zone; S.run = false; if (S.dep < 92) { say('grey', 'Probe', 'Not far enough in'); return; }
  if (!b) { say('grey', 'Checked', 'Nothing here'); MSG = 'Nothing here. This part is healthy. Go on searching.'; return; }
  const f = b.e.f; FOUND[z].add(f.k); say(f.bad > 1 ? 'red' : f.bad ? 'amber' : 'green', f.b ? 'Blade ' + f.b : 'Found', f.t, 6000); MSG = `<b>${f.t}.</b> ${f.x}`;
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'view': case 'mode': case 'zone': case 'look': case 'tp': return S[k] === v; case 'kd': return S.d > 0 && S.kd === v; case 'wd': case 'fix': case 'ms': return S[k] === (v === '1'); case 'run': return S.mode === 'ins' && S.run === (v === '1') ; case 'ev': return S.mode === 'eng' && S.ev === (v === 'none' ? '' : v); case 'ch': return chart() === v; case 'fly': return S.flying; } if (k in NUM) return S.mode === NUM[k] && Math.abs((glide && k in glide ? glide[k] : S[k]) - v) < 0.3; return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil */
const deg = n => fmt(n) + '°', FM = { fl: fmt, ft: pct, turn: () => R.Z[S.zone].n ? 'Blade ' + no() : '', dep: pct, yaw: deg, pit: deg, lit: pct, d: n => mm(n / 10), at: pct, N: fmt, bend: deg, dist: n => fmt(n) + ' mm' };
const sli = () => S.mode === 'eng' ? ['fl', 'Flights', 0, 1000, 1] : S.mode === 'fan' ? ['ft', 'Turn the fan', 0, 100, 0.5] : S.mode === 'ins' ? S.view === 'where' ? ['dep', 'Push in', 0, 100, 1] : S.zone === 'comb' ? ['yaw', 'Turn the tip', -180, 180, 1] : ['turn', 'Turn the blades', 0, R.Z[S.zone].n, 0.05] : S.mode === 'bld' ? ['d', 'Depth', 0, 50, 1] : S.ms ? ['dist', 'Distance', 5, 50, 1] : ['bend', 'Bend', 0, 160, 1];
function slider() { const [k, n, a, b, st] = sli(), e = $('#tSl'), id = [k, b].join(); if (e._k !== id) { e._k = id; e.min = a; e.max = b; e.step = st; e.setAttribute('aria-label', n); setOut('#tNm', n); } if (Math.abs(+e.value - S[k]) > st / 2) e.value = S[k]; setOut('#tOut', FM[k](S[k])); }
$('#tSl').addEventListener('input', e => act(sli()[0] + ':' + e.target.value, true)); const MS = Object.keys(NUM); for (const k of MS) $('#' + k + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value, true));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } else if (S.mode === 'ins' && S.view === 'cam' && /^Arrow/.test(e.key)) { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; steer(d[0], d[1]); e.preventDefault(); } });
/* Im Bild der Kamera lenkt Ziehen die Spitze, das Rad schiebt die Sonde */
const isCam = () => S.mode === 'ins' && S.view === 'cam', maxY = () => S.zone === 'comb' ? 180 : 75;
function steer(dx, dy) { glide = null; let y = S.yaw + dx; if (S.zone === 'comb') { if (y > 180) y -= 360; if (y < -180) y += 360; } S.yaw = clamp(y, -maxY(), maxY()); S.pit = clamp(S.pit + dy, -60, 60); MSG = ''; uiDirty = true; }
let drag = null; cv.addEventListener('pointerdown', e => { if (!isCam()) return; drag = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }); cv.addEventListener('pointermove', e => { if (!drag || !isCam()) return; const k = 84 / stage.clientHeight; steer(-(e.clientX - drag[0]) * k, (e.clientY - drag[1]) * k); drag = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (drag) { drag = null; syncUi(); } }); cv.addEventListener('wheel', e => { if (!isCam()) return; e.preventDefault(); S.dep = clamp(S.dep - Math.sign(e.deltaY) * 2, 0, 100); syncUi(); }, { passive: false });
const pip = $('#pip'), mkB = $('#mk'), mask = $('#mask'); pip.addEventListener('click', () => act('view:' + (S.view === 'cam' ? 'where' : 'cam'))); mkB.addEventListener('click', () => act('mark:1'));
const TITLE = { eng: 'Engine data', fan: 'Walk-around', ins: 'Borescope', bld: 'Compressor blade', tip: 'Probe' }, CVB = { eng: 'e', fan: 'e', ins: 'i', bld: 'b', tip: 't' };
const CHN = { trend: 'EGT margin and vibration', map: 'What you have seen', str: 'Stress along the blade', crk: 'Growth of the crack', pic: 'Picture of the camera' }, DRAW = { trend: drawTrend, map: drawMap, str: drawStr, crk: drawCrk, pic: drawPic };
const CHD = { eng: 'trend', fan: 'trend', ins: 'map', bld: 'str', tip: 'pic' }, chart = () => CHS[S.ch] === S.mode ? S.ch : CHD[S.mode], noCh = () => S.mode === 'fan' || S.mode === 'eng' && !!S.ev || S.mode === 'tip' && !S.ms;
function syncUi() {
  const m = S.mode; $('#engBox').hidden = m !== 'eng'; $('#fanBox').hidden = m !== 'fan'; $('#eChart').hidden = m !== 'eng' || !!S.ev; $('#stBox').hidden = S.ms; $('#msBox').hidden = !S.ms; $('#tH').hidden = $('#tCv').hidden = !S.ms; $('#rotBox').hidden = !R.Z[S.zone].spool; $('#' + CVB[m] + 'H').textContent = CHN[chart()];
  $$('[data-act]').forEach(b => { b.setAttribute('aria-pressed', !!isActive(b.dataset.act)); if (b.dataset.act.startsWith('zone:') && b.closest('.ar-panel').dataset.panel === 'ins') { const z = b.dataset.act.slice(5); setHtml(b, R.Z[z].name + `<small>${FOUND[z].size} of ${R.FIND[z].length} found</small>`); } }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $('#turnSl').max = R.Z[S.zone].n || 50; $('#yawSl').min = -maxY(); $('#yawSl').max = maxY();
  for (const k of MS) { const e = $('#' + k + 'Sl'); if (+e.value !== S[k]) e.value = S[k]; setOut('#' + k + 'Out', FM[k](S[k])); } slider();
  const ins = m === 'ins', cam = isCam(); pip.hidden = !ins || S.view === 'turn' && false; pip.className = cam ? '' : 'cam'; setHtml(pip.firstChild, cam ? 'Where it is' : 'Camera'); mask.hidden = mkB.hidden = !cam; controls.enabled = !cam; setOut('#hint', cam ? 'Drag to look around, scroll to push or pull the probe.' : 'Drag to rotate, scroll or pinch to zoom, right-click to pan.'); hudCv.hidden = noCh();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Thickness of the probe', 'about 6 mm'], ['Bend of the tip', 'up to 160°'], ['Heat the tip stands', '100 °C'], ['Ports', 'one for each stage'], ['Blades, compressor stage 5', '50'], ['Blades, HP turbine stage 1', '62'], ['Time for one engine', 'several hours'], ['Cracks allowed on compressor blades', 'none']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, uT = 0;
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; uT += dt; let mv = false;
  if (glide && dt > 0) { let left = false; for (const k in glide) { const t = glide[k], d = t - S[k], sp = { turn: 7, yaw: 110, pit: 70, dep: 45, bend: 90, dist: 22 }[k] * dt, e = Math.sign(d) * Math.min(Math.abs(d), Math.max(sp * 0.12, Math.min(sp, Math.abs(d) * 5 * dt + sp * 0.12))); S[k] = Math.abs(d) < 0.004 ? t : S[k] + e; if (S[k] === t) delete glide[k]; else left = true; mv = true; } if (!left) glide = null; }
  if (m === 'ins' && S.run && dt > 0.001) { S.turn += dt * (S.zone === 'lpt' ? 1.9 : 1.3); if (S.turn >= R.Z[S.zone].n) S.turn -= R.Z[S.zone].n; mv = true; }
  if (m === 'bld' && S.flying && dt > 0.001) { const L = life(); S.N = Math.min(3000, S.N + dt * (isFinite(L) ? L / 8 : 400)); mv = true; if (S.N >= Math.min(3000, isFinite(L) ? L * 1.12 : 3000)) S.flying = false; }
  if (m === 'ins') { if (S.dep > 92 && Math.abs(S.yaw) < 30 && R.Z[S.zone].spool) SEEN[S.zone].add(no() - 1); if (S.zone === 'comb' && S.dep > 92) for (let i = -2; i <= 2; i++) SEEN.comb.add(((Math.round(S.yaw / 10) + i + 54) % 36) - 18); }
  if (m === 'fan' && S.view === 'nick' && !tw && !moved) { }
  u.upd(dt); if (mv && uT > 0.12) { uT = 0; for (const k of MS) if (NUM[k] === m) { const e = $('#' + k + 'Sl'); e.value = S[k]; setOut('#' + k + 'Out', FM[k](S[k])); } slider(); } if (mv && !glide && !S.run && !S.flying) syncUi();
  if (shT > 0.25 && (mv || m === 'fan' || m === 'bld')) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden && !noCh()) DRAW[chart()](c); $$('#lessons canvas[data-ch]').forEach(x => { if (x.offsetParent && !noCh()) DRAW[chart()](x); }); }
const pipBg = new T.Color('#5f7189'), cc = new T.Color(); let hudH = -1;
function draw() {
  const w = stage.clientWidth, h = stage.clientHeight; renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); if (isCam()) { scam.aspect = w / h; scam.fov = w < h * 1.1 ? 92 : 84; scam.updateProjectionMatrix(); renderer.render(SIN, scam); } else renderer.render(scene, camera);
  if (pip.hidden) return; const H = $('#hud').getBoundingClientRect(), s = stage.getBoundingClientRect(), t = phone() ? 0 : Math.max(52, Math.round(H.height ? H.bottom - s.top + 10 : 52)); if (!phone() && t !== hudH) { hudH = t; pip.style.top = t + 'px'; } const r = pip.getBoundingClientRect(), x = r.left - s.left + 2, y = s.bottom - r.bottom + 2, pw = r.width - 4, ph = r.height - 4; if (pw < 20 || ph < 20) return;
  renderer.setScissorTest(true); renderer.setScissor(x, y, pw, ph); renderer.setViewport(x, y, pw, ph); renderer.autoClear = false; if (!isCam()) { scam.aspect = pw / ph; scam.fov = 84; scam.updateProjectionMatrix(); renderer.clear(); renderer.render(SIN, scam); } else { const v = camera.view ? Object.assign({}, camera.view) : null, a = camera.aspect, p0 = camera.position.clone(), q0 = camera.quaternion.clone(), t0 = ENGINE.tipW; camera.clearViewOffset(); camera.aspect = pw / ph; camera.updateProjectionMatrix(); const k = S.zone === 'comb' ? 3.4 : 3.0; camera.position.set(t0.x - 0.6 * k * 0.3, t0.y + 0.35 + k * 0.5, t0.z + k * 1.6); camera.lookAt(t0.x, t0.y + 0.35, t0.z); renderer.setClearColor(pipBg, 1); renderer.clear(); renderer.setClearColor(0, 0); renderer.render(scene, camera); camera.aspect = a; if (v) camera.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); camera.updateProjectionMatrix(); camera.position.copy(p0); camera.quaternion.copy(q0); camera.updateMatrixWorld(); }
  renderer.autoClear = true; renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
}
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else if (controls.enabled) controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); if (!hudCv.hidden) DRAW[chart()](hudCv, true); }
  camera.updateMatrixWorld(); draw(); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('eng', 'all');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { eng: ['eng', 'fan'], ins: ['ins'], bld: ['bld'], tip: ['tip'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.SCOPE3D = { S, R, B, ZN, FOUND, act, go, setMode, syncUi, camera, scam, controls, LESSONS, scene, SIN, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
