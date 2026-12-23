// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, simT = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { eng: makeEng, bld: makeBlade, wal: makeWall, crp: makeCreep, cst: makeCast };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { eng: [12.5, -5.6, 42, 20], bld: [0, -2.7, 15, 12], wal: [4, -5.9, 30, 20], crp: [0, -4.4, 20, 18], cst: [0, -9.2, 18, 14] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; buildViews(); slider(); place(0); snap = performance.now() + 600; go(view || VIEWS[m][0][0]); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  eng: [['hpt', 'High-pressure turbine', 'HPT'], ['path', 'Cooling air', 'Air'], ['egt', 'EGT probes', 'EGT'], ['all', 'Whole core', 'Core']],
  bld: [['all', 'Whole blade', 'Blade'], ['le', 'Leading edge', 'Nose'], ['te', 'Trailing edge', 'Tail'], ['top', 'From above', 'Top'], ['root', 'Foot', 'Foot']],
  wal: [['all', 'Whole piece', 'All'], ['hole', 'Film hole', 'Hole'], ['top', 'From above', 'Top']],
  crp: [['all', 'All three', 'All'], ['brk', 'Weakest zone', 'Zone'], ['tip', 'Tip gap', 'Gap'], ['root', 'Foot', 'Foot']],
  cst: [['all', 'Furnace', 'All'], ['sel', 'Spiral', 'Spiral'], ['frt', 'Solid front', 'Front']],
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
  return ({
    eng: { hpt: () => P(12.8, 1.2, -0.2, -0.1, 0.16, 1, 3.6, 2.7), path: () => P(12.2, 1.05, -0.2, -0.05, 0.14, 1, 4.6, 3.0), egt: () => P(14.1, 1.75, -0.2, -0.1, 0.16, 1, 4.6, 3.4), all: () => P(12.6, 0.2, 0, -0.1, 0.16, 1, 14, 8.2) },
    bld: { all: () => P(0.1, 1.15, 0, -0.35, 0.3, 1, 5.6, 7.6), le: () => P(-0.9, 2.4, 0, -1, 0.3, 0.75, 4.4, 4.6), te: () => P(0.7, 2.4, 0.2, 0.12, 0.22, 1, 4.0, 4.6), top: () => P(0.1, 2.4, 0, -0.15, 1, 0.55, 5.0, 4.4), root: () => P(0.1, -0.6, 0, -0.8, 0.12, 1, 5.0, 4.6) },
    wal: { all: () => P(4.0, -0.9, -1.5, -0.12, 0.42, 1, 17.6, 9.6), hole: () => P(2.6, -0.5, 0, 0.0, 0.26, 1, 10.5, 6.2), top: () => P(4.0, 0, -3, -0.12, 1, 0.55, 15.5, 8.6) },
    crp: { all: () => P(0, 1.7, 0.35, -1, 0.14, 0.42, 14.2, 9.0), brk: () => P(0, 1.9, 0.35, -1, 0.1, 0.38, 13, 5.6), tip: () => P(0, 4.6, 0.1, -1, 0.02, 0.2, 8.6, 3.0), root: () => P(0, -0.7, 0.2, -1, 0.1, 0.3, 13, 5.4) },
    cst: { all: () => P(0, 0.6, 0, -0.12, 0.12, 1, 11.4, 19.6), sel: () => P(0, (part('cst').sel || V(0, 1, 0)).y, 0, -0.2, 0.12, 1, 5.4, 5.0), frt: () => P(0, 0.4, 0, -0.15, 0.2, 1, 7.4, 6.6) },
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
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, LV = V();
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
const opn = () => S.lv && S.cut === 'open', sli = () => S.lv && S.cut === 'slice', inn = () => S.lv && S.cut !== 'closed', cr3 = (k, w) => () => B.crp[w][k];
L0('eng', [], 'High-pressure turbine', 'two stages', KC.bad, () => LV.set(...E3(2.16, S.view === 'all' ? 0.34 : 0.292)), 1); L0('eng', ['hpt', 'path', 'all'], 'Combustor', '', KC.gas, () => LV.set(...E3(1.98, S.view === 'all' ? 0.31 : 0.262)), 2); L0('eng', ['all', 'path'], 'Compressor', 'last stages', '#d9a800', () => LV.set(...E3(S.view === 'all' ? 1.55 : 1.8, 0.225)), 2); L0('eng', ['egt', 'all'], 'Low-pressure turbine', 'drives the fan', '#b49a78', () => LV.set(...E3(2.78, S.view === 'all' ? 0.56 : 0.44)), 2); L0('eng', ['egt', 'all'], 'EGT probes', '', '#e0a800', E3(2.455, 0.47), 1); L0('eng', ['path', 'hpt'], 'Cooling air', 'around the combustor', KC.cool, E3(2.0, 0.166), 1);
L0('bld', [], 'Leading edge', '', KC.st, () => LV.copy(at3(0, 1, -0.1, S.cut === 'slice' ? 0.4 : 0.85)), 2, () => S.view !== 'root'); L0('bld', [], 'Trailing edge', '', KC.st, () => LV.copy(at3(1, 1, -0.1, S.cut === 'slice' ? 0.4 : 0.8)), 3, () => S.view !== 'root'); L0('bld', [], 'Hottest spot', '', KC.bad, () => B.bld.hp || LV.set(0, 2, 0), 1, () => S.lv && !inn() && S.view !== 'root' && (!S.flt || S.flt === 'dust')); const FLAB = [['dust', 'Blocked holes', 'no film here', 0.52, 0.07], ['spall', 'Bare metal', 'ceramic is gone', 0.7, 0.04], ['crack', 'Cracks', 'thermal fatigue', 0.42, 0.1], ['salt', 'Corrosion', 'sulphidation', 0.22, 0.3]]; for (const [f, t, s, h, u] of FLAB) L0('bld', [], t, s, KC.bad, () => LV.copy(at3(u, -1, -0.1, h)), 1, () => S.flt === f && S.view !== 'top' && S.view !== 'root');
L0('bld', ['all', 'le', 'te'], 'Film holes', '', KC.film, () => LV.copy(at3(0.27, -1, -0.1, 0.72)), 3, () => S.lv > 1 && !inn() && !S.flt); L0('bld', [], 'Front channel', '', KC.cool, () => LV.copy(at3(0.228, 0, 0, S.cut === 'slice' ? 0.56 : 0.9)), 2, inn); L0('bld', [], 'Zigzag channel', '', KC.cool, () => LV.copy(at3(0.5, 0, 0, S.cut === 'slice' ? 0.56 : 0.93)), 2, inn); L0('bld', [], 'Ribs', '', KC.met, () => LV.copy(at3(0.58, 0, 0, 0.5)), 2, opn); L0('bld', [], 'Pins', '', KC.met, () => LV.copy(at3(0.82, 0, 0, S.cut === 'slice' ? 0.55 : 0.6)), 2, inn); L0('bld', ['le', 'all', 'top'], 'Impingement holes', '', KC.cool, () => LV.copy(at3(0.14, 0, 0, S.cut === 'slice' ? 0.53 : 0.32)), 2, inn); L0('bld', ['all', 'root'], 'Fir tree root', '', KC.met, [-1.3, -1.7, 0.7], 3); L0('bld', ['root'], 'Platform', '', KC.met, [-1.2, 0, 1.1], 3);
L0('wal', [], 'Hot gas', '1,500 °C', KC.gas, () => LV.set(-3.0, 3.2, 0), 1); L0('wal', [], 'Cooling film', '', KC.film, () => LV.copy(B.wal.peak), 1, () => S.M > 8); L0('wal', ['all', 'hole'], 'Film hole', '', KC.cool, [-1.75, -1.2, 0.05], 1); L0('wal', ['all', 'hole'], 'Cooling air', '650 °C', KC.cool, [6.0, -3.6, 0], 2); L0('wal', ['all', 'hole'], 'Metal', 'about 1 mm', KC.met, [7.2, -1.3, 0.05], 2); L0('wal', ['all', 'hole'], 'Ceramic coat', '0.15 mm', KC.coat, [6.0, -0.1, 0.05], 2, () => S.coat); L0('wal', ['top'], 'Film holes', '', KC.cool, [0, 0, -3], 2);
for (const [k, s] of [['eq', 'cast'], ['ds', 'directional'], ['sx', 'single crystal']]) { const l = L0('crp', ['all', 'brk', 'root'], GN[k], s, KC[k], () => S.view === 'all' ? LV.copy(B.crp.mids[k]) : S.view === 'root' ? LV.copy(B.crp.mids[k]).setY(B.crp.mids[k].y + 0.75) : LV.copy(B.crp.mids[k]).setY(B.crp.mids[k].y + 0.35), 1); (B.lab = B.lab || {})[k] = l; } delete B.lab;
L0('crp', ['all', 'root'], 'Pull outwards', '', '#d6246e', () => LV.copy(B.crp.mids.eq).add(V(-1.7, 3.6, 1.2)), 2, () => !B.crp.brk.eq); L0('crp', ['all', 'tip'], 'Casing', 'stands still', KC.coat, () => LV.set(0, 5.35 + (S.acc ? 0 : 0.4), 4.2), 2); L0('crp', ['tip', 'all'], 'Tip gap', '', KC.bad, () => LV.set(-0.6, 4.85, 2.35), 1, () => S.view === 'tip'); L0('crp', ['tip'], 'Cooling pipes', 'fan air', KC.cool, () => LV.set(-0.9, 5.95, -2.8), 2, () => S.acc); L0('crp', ['brk', 'all'], 'Weakest zone', '', KC.warn, () => LV.set(-0.2, 1.75, 2.4), 2, () => S.view === 'brk'); L0('crp', ['root', 'all'], 'Fir tree root', '', KC.met, [-1.5, -1.4, 0.8], 2, () => S.view === 'root'); L0('crp', ['root', 'all'], 'Disc', '', KC.st, [-1.5, -2.6, -2.6], 2);
L0('cst', ['all', 'sel', 'frt'], 'Selector', 'one grain gets through', KC.sx, () => B.cst.sel, 1, () => S.kind === 'sx'); L0('cst', ['all', 'sel'], 'Starter', 'many grains', KC.ds, () => B.cst.st, 2); L0('cst', ['all', 'frt'], 'Solid front', 'liquid above', KC.gas, () => B.cst.fr, 1, () => S.kind !== 'eq' && S.c > 2 && S.c < 99); L0('cst', ['all', 'frt'], 'Liquid metal', 'about 1,500 °C', KC.gas, () => B.cst.bl, 2, () => S.c < 45); L0('cst', ['all'], 'Furnace', '', KC.gas, [-3.4, 11.4, -0.6], 3); L0('cst', ['all', 'sel'], 'Cold plate', 'copper, water inside', KC.cool, () => LV.set(-1.6, (B.cst.g.children[0].position.y) - 0.35, 1.7), 3);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const BW = () => R.wall(S.tg, TCAIR, S.lv, { air: S.air / 100 }), FL0 = { '': 'none', dust: 'blocked holes', spall: 'lost ceramic', crack: 'cracks', salt: 'corrosion' };
function hudHtml() {
  const m = S.mode;
  if (m === 'eng') return row('Gas at the blades', degC(E.tg, 10)) + row('Metal of the blades', degC(E.tm, 10), E.tm > 1000) + row('EGT', degC(E.egt, 5), E.egt > 1000) + (S.ch === 'egt' ? row('EGT margin at take-off', degC(E.margin, 5), E.margin < 40) : S.ch === 'use' ? row('Use of creep life', E.use < 0.001 ? 'almost none' : '× ' + (E.use < 0.095 ? E.use.toFixed(2) : f1(E.use)), E.use > 1.5) : row('Cooling air', degC(E.tc, 10)));
  if (m === 'bld') { const w = BW(); return row('Gas', degC(S.tg, 10)) + row('Metal, typical', degC(w.tm, 10), w.tm > 1080) + row('Hottest spot', degC(S.lv ? B.bld.hot : S.tg, 10), (S.lv ? B.bld.hot : S.tg) > 1150) + row('Fuel for the cooling', S.lv ? '+' + f1(R.loss(S.air / 100)) + ' %' : 'none', false); }
  if (m === 'wal') { const a = B.wal.at; return row('Gas at the wall', degC(a.taw, 10)) + (S.coat ? row('Ceramic, outside', degC(a.ts, 10)) : '') + row('Metal, outside', degC(a.tm, 10), a.tm > 1100) + row('Metal, inside', degC(a.ti, 10)); }
  if (m === 'crp') { const u = B.crp, n = S.n / 100, L = k => u.D[k] >= 1 ? 'broken' : pct(100 * u.D[k]); return row('Time', hrs(u.h) + ' h') + row('Pull on 60 g', f1(R.load(n) / 9810) + ' t', S.n > 105) + GK.map(k => row(GN[k] + ', used', L(k), u.D[k] > 0.72)).join(''); }
  return row('Method', { sx: 'with spiral', ds: 'no spiral', eq: 'not lowered' }[S.kind]) + row('Solid', pct(S.c)) + row('Result', { sx: 'one crystal', ds: 'long columns', eq: 'many grains' }[S.kind]) + row('Creep life', { sx: 'up to × 9', ds: 'about × 3', eq: '× 1' }[S.kind]);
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
/* Gas auf dem Weg durch das Triebwerk, dazu Metall und Schmelzpunkt */
function drawPath(cvs, small) {
  const q = axes(cvs, small, 0, 1700, [0, 500, 1000, 1500], small ? [[0.14, 'compr.'], [0.5, 'HPT'], [0.86, 'exhaust']] : [[0.12, 'compressor'], [0.36, 'comb.'], [0.52, 'HPT'], [0.74, 'LPT'], [0.94, 'exhaust']], 'Gas temperature, °C'), g = q.g, e = E, P = [[0, 80 + 20 * S.p / 100], [0.27, e.tc], [0.32, e.tc], [0.42, e.tg + 60], [0.46, e.tg], [0.58, e.egt], [0.64, e.egt], [0.88, e.egt * 0.52], [1, e.egt * 0.5]];
  g.fillStyle = 'rgba(220,51,64,.12)'; g.fillRect(q.X(0.45), q.top, q.X(0.59) - q.X(0.45), q.bot - q.top); g.setLineDash([9, 7]); g.strokeStyle = KC.bad; g.lineWidth = small ? 3 : 2.4; g.beginPath(); g.moveTo(q.X(0), q.Y(1300)); g.lineTo(q.X(1), q.Y(1300)); g.stroke(); g.setLineDash([]); poly(g, P.map(p => [q.X(p[0]), q.Y(p[1])]), KC.gas, small ? 6 : 5); txt(g, 'alloy melts', q.X(0.66), q.Y(1300) - 8, KC.bad, 'left', small ? 19 : 16); dot(g, q.X(0.505), q.Y(e.tm), KC.met, small ? 10 : 9); txt(g, 'blade metal', q.X(0.49), q.Y(e.tm) + (small ? 30 : 26), q.ink, 'right', small ? 18 : 16); dot(g, q.X(0.61), q.Y(e.egt), '#e0a800', small ? 10 : 9); txt(g, 'EGT', q.X(0.63), q.Y(e.egt) - 12, q.ink, 'left', small ? 18 : 16);
}
function drawWork(cvs, small) { const q = axes(cvs, small, 0, 600, [0, 200, 400, 600], small ? [[0, '800'], [1, '1,700 °C']] : [[0, '800'], [0.444, '1,200'], [0.777, '1,500'], [1, '1,700 °C']], 'Work left over from 1 kg of air, kJ, against gas temperature'), f = u => R.work(lerp(800, 1700, u)); line(q.g, 60, q.X, u => q.Y(f(u)), KC.gas, small ? 6 : 5); const u = clamp((E.tg - 800) / 900, 0, 1); dot(q.g, q.X(u), q.Y(f(u)), KC.bad, small ? 11 : 9); }
/* Verbrauch an Lebensdauer, logarithmisch */
const lg = v => Math.log10(Math.max(1e-9, v));
function drawUse(cvs, small) {
  const q = axes(cvs, small, -4, 1, [], small ? [[0, '60 %'], [1, '100 % thrust']] : [[0, '60 %'], [0.25, '70 %'], [0.5, '80 %'], [0.75, '90 %'], [1, '100 % thrust']], 'Creep life used per hour, new engine at take-off = 1'), g = q.g; for (const [v, t] of [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']]) { g.strokeStyle = q.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(q.X(0), q.Y(v)); g.lineTo(q.X(1), q.Y(v)); g.stroke(); if (!small || v % 2 === 0) { g.font = `500 ${small ? 18 : 15}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'right'; g.fillText(t, q.X(0) - 5, q.Y(v) + 6); } }
  const f = u => lg(R.use(lerp(0.6, 1, u), S.w / 100)); line(g, 60, q.X, u => q.Y(f(u)), KC.life, small ? 6 : 5); const u = (S.p / 100 - 0.6) / 0.4; if (u >= 0) dot(g, q.X(clamp(u, 0, 1)), q.Y(clamp(f(u), -4, 1)), KC.bad, small ? 11 : 9); else txt(g, 'idle: almost nothing', q.X(0.03), q.bot - 12, q.muted, 'left', small ? 19 : 16);
}
function drawEgt(cvs, small) {
  const q = axes(cvs, small, 850, 1100, [850, 900, 950, 1000, 1050, 1100], small ? [[0, 'new'], [1, 'worn out']] : [[0, 'new'], [0.5, 'used'], [1, 'worn out']], 'EGT at full take-off thrust, °C'), g = q.g, f = u => R.eng(1, u).egt, w = S.w / 100; g.fillStyle = 'rgba(31,168,102,.16)'; g.beginPath(); g.moveTo(q.X(0), q.Y(1060)); g.lineTo(q.X(1), q.Y(1060)); g.lineTo(q.X(1), q.Y(f(1))); g.lineTo(q.X(0), q.Y(f(0))); g.fill(); line(g, 1, q.X, () => q.Y(1060), KC.bad, small ? 5 : 4); line(g, 40, q.X, u => q.Y(f(u)), KC.gas, small ? 6 : 5); g.strokeStyle = KC.ok; g.lineWidth = 4; g.beginPath(); g.moveTo(q.X(w), q.Y(1060)); g.lineTo(q.X(w), q.Y(f(w))); g.stroke(); dot(g, q.X(w), q.Y(f(w)), KC.gas, small ? 11 : 9); txt(g, 'limit 1,060 °C', q.X(0.02), q.Y(1060) - 9, KC.bad, 'left', small ? 19 : 16); const l = w > 0.6; txt(g, 'margin', q.X(w) + (l ? -10 : 10), q.Y((1060 + f(w)) / 2) + 6, KC.ok, l ? 'right' : 'left', small ? 19 : 16);
}
/* Schaufel: vier Stufen als Balken */
function drawSteps(cvs, small) {
  const q = axes(cvs, small, 500, 1700, [500, 900, 1300, 1700], [], 'Metal temperature, °C'), g = q.g, c = new T.Color(), N = small ? ['none', 'inside', 'film', 'ceramic'] : ['no cooling', 'inside', '+ film', '+ ceramic']; for (let i = 0; i < 4; i++) { const t = R.wall(S.tg, TCAIR, i, { air: S.air / 100 }).tm, x = q.X((i + 0.14) / 4), w = q.X(0.72 / 4) - q.X(0); ramp(t, c); g.globalAlpha = i === S.lv ? 1 : 0.38; g.fillStyle = t > 1300 ? '#e2553a' : '#' + c.getHexString(); g.fillRect(x, q.Y(t), w, q.bot - q.Y(t)); g.globalAlpha = 1; if (i === S.lv) { g.strokeStyle = q.ink; g.lineWidth = 3; g.strokeRect(x, q.Y(t), w, q.bot - q.Y(t)); } txt(g, fmt(Math.round(t / 10) * 10), x + w / 2, q.Y(t) - 8, q.ink, 'center', small ? 19 : 16); g.font = `500 ${small ? 18 : 16}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'center'; g.fillText(N[i], x + w / 2, q.bot + 24); }
  g.setLineDash([9, 7]); g.strokeStyle = KC.bad; g.lineWidth = 2.6; g.beginPath(); g.moveTo(q.X(0), q.Y(1300)); g.lineTo(q.X(1), q.Y(1300)); g.stroke(); g.setLineDash([]); txt(g, 'melts', q.X(1), q.Y(1300) - 7, KC.bad, 'right', small ? 19 : 16);
}
function drawPrice(cvs, small) {
  const q = axes(cvs, small, 900, 1150, [900, 1000, 1100], small ? [[0, '50 %'], [1, '150 % air']] : [[0, '50 %'], [0.5, '100 %'], [1, '150 % cooling air']], 'Metal temperature, °C, and extra fuel'), g = q.g, lv = Math.max(1, S.lv), f = u => R.wall(S.tg, TCAIR, lv, { air: 0.5 + u }).tm, k = u => 900 + 250 * R.loss(0.5 + u) / 8, u = (S.air - 50) / 100; line(g, 50, q.X, x => q.Y(f(x)), KC.bad, small ? 6 : 5); line(g, 50, q.X, x => q.Y(k(x)), KC.warn, small ? 6 : 5); dot(g, q.X(u), q.Y(f(u)), KC.bad, small ? 11 : 9); dot(g, q.X(u), q.Y(k(u)), KC.warn, small ? 11 : 9); txt(g, 'metal', q.X(0.04), q.Y(clamp(f(0.04), 900, 1130)) - 12, KC.bad, 'left', small ? 20 : 17); txt(g, 'fuel +' + f1(R.loss(S.air / 100)) + ' %', q.X(0.94), q.Y(k(0.94)) - 14, KC.warn, 'right', small ? 20 : 17);
}
/* Wand: Temperatur vom Gas bis zur Kühlluft */
function drawProf(cvs, small) {
  const q = axes(cvs, small, 600, 1600, [600, 800, 1000, 1200, 1400, 1600], small ? [[0.14, 'gas'], [0.58, 'metal'], [0.9, 'air']] : [[0.13, 'hot gas'], [0.35, S.coat ? 'ceramic' : ''], [0.6, 'metal'], [0.9, 'cooling air']], 'Temperature, °C'), g = q.g, a = B.wal.at, x1 = 0.28, x2 = S.coat ? 0.42 : 0.28, x3 = 0.78, P = []; g.fillStyle = 'rgba(216,180,106,.3)'; g.fillRect(q.X(x1), q.top, q.X(x2) - q.X(x1), q.bot - q.top); g.fillStyle = 'rgba(139,151,165,.28)'; g.fillRect(q.X(x2), q.top, q.X(x3) - q.X(x2), q.bot - q.top);
  const gas = u => 1500 - (1500 - a.taw) * smooth(u, 0.08, 0.2) - (a.taw - a.ts) * Math.pow(smooth(u, 0.14, 0.28), 1.6); for (let i = 0; i <= 40; i++) P.push([x1 * i / 40, gas(x1 * i / 40)]); P.push([x2, a.tm], [x3, a.ti]); for (let i = 1; i <= 20; i++) P.push([x3 + (1 - x3) * i / 20, lerp(a.ti, TCAIR, smooth(i / 20, 0, 0.6))]); poly(g, P.map(p => [q.X(p[0]), q.Y(p[1])]), KC.gas, small ? 6 : 5); dot(g, q.X(x2), q.Y(a.tm), KC.bad, small ? 10 : 8);
}
/* Kriechen: Dehnung über der Zeit */
function drawStrain(cvs, small) {
  const n = S.n / 100, L = R.life(S.tm, n, 'sx'), q = axes(cvs, small, 0, 6, [0, 1, 2, 3, 4, 5, 6].filter(v => !small || v % 2 === 0), [[0, '0'], [1, hrs(L) + ' hours']], 'Stretch, %'), g = q.g; for (const k of GK) { const e = R.GR[k], D = B.crp.D[k], P = [], Q = []; for (let i = 0; i <= 90; i++) { const x = 1 - (1 - i / 90) ** 2, p = [q.X(x * e), q.Y(100 * R.strain(x, k))]; P.push(p); if (x <= D) Q.push(p); } g.globalAlpha = 0.3; poly(g, P, KC[k], 3); g.globalAlpha = 1; Q.push([q.X(D * e), q.Y(100 * R.strain(D, k))]); poly(g, Q, KC[k], small ? 6 : 5); dot(g, q.X(D * e), q.Y(clamp(100 * R.strain(D, k), 0, 6)), KC[k], small ? 9 : 7); } if (!small) { txt(g, 'many grains', q.X(0.135), q.Y(4.6), KC.eq); txt(g, 'columns', q.X(0.36), q.Y(3.6), KC.ds); txt(g, 'one crystal', q.X(0.8), q.Y(2.7), KC.sx, 'right'); }
}
function drawLife(cvs, small) {
  const q = axes(cvs, small, 1, 7, [], small ? [[0, '900'], [1, '1,100 °C']] : [[0, '900'], [0.5, '1,000'], [1, '1,100 °C metal']], 'Creep life, hours'), g = q.g; for (const v of [1, 2, 3, 4, 5, 6]) { g.strokeStyle = q.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(q.X(0), q.Y(v)); g.lineTo(q.X(1), q.Y(v)); g.stroke(); if (!small || v % 2 === 0) { g.font = `500 ${small ? 18 : 14}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'right'; g.fillText(['10', '100', '1,000', '10⁴', '10⁵', '10⁶'][v - 1], q.X(0) - 4, q.Y(v) + 6); } } const n = S.n / 100; for (const k of GK) { const f = u => lg(R.life(lerp(900, 1100, u), n, k)); line(g, 40, q.X, u => q.Y(f(u)), KC[k], small ? 5 : 4); const u = (S.tm - 900) / 200; dot(g, q.X(u), q.Y(f(u)), KC[k], small ? 9 : 7); }
}
function drawSpan(cvs, small) {
  const n = S.n / 100, q = axes(cvs, small, 0, 1, [], [[0.02, small ? 'low' : 'low'], [1, 'high']], 'From root (below) to tip'), g = q.g, sM = R.spanS(0, 1.17), F = [[h => R.spanS(h, n) / sM, '#d6246e', 'load'], [h => clamp((R.spanT(h, S.tm) - 650) / 520, 0, 1), KC.gas, 'heat'], [h => 0.94 * Math.exp(-2.0 * (lg(R.spanL(Math.min(h, 0.96), S.tm, n)) - lg(R.spanL(0.34, S.tm, n)))), KC.life, 'creep']]; g.fillStyle = 'rgba(232,160,19,.2)'; g.fillRect(q.X(0), q.Y(0.44), q.X(1) - q.X(0), q.Y(0.24) - q.Y(0.44)); F.forEach(([f, c, t], i) => { line(g, 60, h => q.X(clamp(f(h), 0, 1)), h => q.Y(h), c, small ? 6 : 5); txt(g, t, q.X([0.8, 0.72, 0.99][i]), q.Y([0.08, 0.72, 0.47][i]), c, i > 1 ? 'right' : 'left', small ? 20 : 17); });
}
function drawGrains(cvs, small) { const q = axes(cvs, small, 0, 10, [0, 3, 6, 9], [], 'Creep life, many grains = 1'), g = q.g; GK.forEach((k, i) => { const v = R.GR[k] * 9, x = q.X((i + 0.15) / 3), w = q.X(0.7 / 3) - q.X(0); g.globalAlpha = k === S.kind ? 1 : 0.35; g.fillStyle = KC[k]; g.fillRect(x, q.Y(v), w, q.bot - q.Y(v)); g.globalAlpha = 1; g.font = `500 ${small ? 18 : 16}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'center'; g.fillText(GN[k].toLowerCase(), x + w / 2, q.bot + 24); }); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'eng') h = E.margin < 40 ? bad('Hardly any EGT margin.') + ' This engine will soon leave the wing.' : S.p < 40 ? good('Easy life.') + ` The metal is at ${degC(E.tm, 10)}. Creep is no topic here.` : `The gas is <b>${degC(E.tg - E.tm, 10)}</b> hotter than the metal of the blades.` + (S.p > 95 ? ' At take-off they use up their life fastest.' : '');
  else if (m === 'bld') { const w = BW(); h = !S.lv ? S.tg > R.MELT ? bad('It melts.') + ' The metal is as hot as the gas.' : '<b>As hot as the gas.</b> Not melting, but soft.' : S.flt === 'dust' ? bad('Hot spot.') + ` Without film ${degC(B.bld.hot, 10)} at the nose.` : S.flt === 'spall' ? bad('Bare metal.') + ` The spot reaches ${degC(B.bld.hot, 10)}.` : S.flt === 'crack' ? bad('Cracks') + ' at both edges, from heating and cooling at every flight.' : S.flt === 'salt' ? bad('Corrosion.') + ' Salt and sulphur attack the metal, mostly low on the blade.' : w.tm > 1080 ? bad('Too hot') + ` for a long life: ${degC(w.tm, 10)}.` : good('It lasts.') + ` The metal is ${degC(S.tg - w.tm, 10)} cooler than the gas.`; }
  else if (m === 'wal') { const l = R.lift(S.M / 100, S.fan); h = S.M < 8 ? bad('No film.') + ' The gas touches the wall.' : l > 0.5 ? bad('The jet has lifted off.') + ' Hot gas gets underneath.' : l > 0.12 ? '<b>The jet begins to lift off.</b> The film gets weaker.' : S.M < 30 ? '<b>A thin film.</b> It fades quickly.' : good('The film lies on the wall.'); }
  else if (m === 'crp') { const n = S.n / 100, d = B.crp.D; h = d.sx >= 1 ? bad('All three are broken.') + ` The single crystal held for ${hrs(R.life(S.tm, n, 'sx'))} hours.` : d.ds >= 1 ? 'Only the <b>single crystal</b> is still in one piece.' : d.eq >= 1 ? bad('The first blade has broken') + ' along its grain borders.' : `Creep life of the single crystal here: <b>${hrs(R.life(S.tm, n, 'sx'))} hours</b>.`; if (B.crp.rub) h += ' A tip rubs on the casing.'; }
  else h = S.c < 1 ? 'The mould is full of <b>liquid metal</b>.' : S.c > 99 ? good('Solid.') + { sx: ' The whole blade is one crystal.', ds: ' The grains run along the blade.', eq: ' Grains in all directions.' }[S.kind] : { sx: S.c < 28 ? 'Many grains grow up from the cold plate.' : S.c < 50 ? 'The spiral lets only <b>one grain</b> through.' : 'This one grain fills the blade.', ds: 'Many grains grow side by side to the top.', eq: 'Grains start everywhere at once.' }[S.kind];
  setHtml($('#' + CVB[m] + 'Txt'), h);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'eng') c = E.margin < 40 && S.ch === 'egt' ? ['amber', 'EGT margin', 'EGT margin almost gone'] : null;
  else if (m === 'bld') c = !S.lv ? S.tg > R.MELT ? ['red', 'Metal', 'Melting'] : null : S.flt === 'dust' || S.flt === 'spall' ? ['red', 'Metal', 'Hot spot'] : null;
  else if (m === 'wal') c = S.M < 8 ? ['red', 'Film', 'No film'] : R.lift(S.M / 100, S.fan) > 0.5 ? ['red', 'Film', 'Lifted off'] : null;
  else if (m === 'crp') { const u = B.crp, n = GK.filter(k => u.D[k] >= 1).length; c = n ? ['red', 'Broken', n + ' of 3 broken'] : u.rub ? ['amber', 'Tip', 'Tip rubs'] : Math.max(u.D.eq, u.D.ds, u.D.sx) > 0.72 ? ['amber', 'Creep', 'Creep phase 3'] : null; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function reset() { Object.assign(S, { p: 100, w: 0, ch: '', tg: 1500, lv: 3, look: 'temp', cut: 'closed', flt: '', air: 100, M: 50, fan: false, coat: true, tm: 970, n: 100, acc: true, run: true, c: 0, kind: 'sx', cgo: false }); E = R.eng(1, 0); }
const NUM = { p: 'eng', w: 'eng', tg: 'bld', lv: 'bld', air: 'bld', M: 'wal', tm: 'crp', n: 'crp', c: 'cst' }, CHS = { path: 'eng', work: 'eng', use: 'eng', egt: 'eng', steps: 'bld', price: 'bld', strain: 'crp', lmp: 'crp', span: 'crp' };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) act('mode:' + m); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); if (v === 'crp') { part('crp').reset(); } if (v === 'cst') S.cgo = true; setMode(v); } }
  else if (k === 'p' || k === 'w' || k === 'tg' || k === 'lv' || k === 'air' || k === 'M' || k === 'tm' || k === 'n' || k === 'c') { to(NUM[k]); const o = S[k]; S[k] = +v; if (k === 'c') S.cgo = false; if ((k === 'tm' || k === 'n') && o !== S[k] && B.crp.D.sx >= 1) { B.crp.reset(); S.run = true; } if (k === 'lv' && !S.lv) S.cut = 'closed'; if (k === 'lv' && S.lv < 3 && S.flt === 'spall') S.flt = ''; if (k === 'lv' && S.lv < 2 && S.flt === 'dust') S.flt = ''; }
  else if (k === 'look') { to('bld'); S.look = v; } else if (k === 'cut') { to('bld'); S.cut = v; if (!S.lv && v !== 'closed') S.lv = 1; if (v === 'slice' && S.view !== 'top') { S.view = 'top'; go('top'); } else if (v !== 'slice' && S.view === 'top') { S.view = 'all'; go('all'); } }
  else if (k === 'flt') { to('bld'); S.flt = v === 'none' ? '' : v; if (S.flt) { S.lv = 3; S.cut = 'closed'; if (S.view === 'top' || S.view === 'root' || S.view === 'te') { S.view = 'all'; go('all'); } } }
  else if (k === 'fan') { to('wal'); S.fan = v === '1'; } else if (k === 'coat') { to('wal'); S.coat = v === '1'; } else if (k === 'acc') { to('crp'); S.acc = v === '1'; }
  else if (k === 'run') { to('crp'); if (v === '0') { const p = S.run; B.crp.reset(); S.run = S.view === 'tip' || S.view === 'root' ? false : true; } else { if (B.crp.D.sx >= 1) B.crp.reset(); S.run = true; } }
  else if (k === 'kind') { to('cst'); S.kind = v; S.c = 0; S.cgo = true; } else if (k === 'go') { to('cst'); S.c = 0; S.cgo = true; }
  else if (k === 'ch') { to(CHS[v]); S.ch = v; }
  slider(); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'view': case 'mode': case 'look': case 'cut': case 'kind': return S[k] === v; case 'p': case 'w': case 'tg': case 'lv': case 'air': case 'M': case 'tm': case 'n': return S[k] === +v; case 'flt': return S.flt === (v === 'none' ? '' : v); case 'fan': case 'coat': case 'acc': return S[k] === (v === '1'); case 'ch': return chart() === v; case 'run': return v === '1' && S.mode === 'crp' && S.run && B.crp.D.sx < 1; } return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil */
const FM = { p: pct, w: pct, tg: n => fmt(n) + ' °C', air: pct, M: n => f2(n / 100), tm: n => fmt(n) + ' °C', n: pct, c: pct };
const SLI = { eng: ['p', 'Thrust', 0, 100], bld: ['tg', 'Gas', 1000, 1700], wal: ['M', 'Film air', 0, 200], crp: ['tm', 'Metal', 900, 1100], cst: ['c', 'Solid', 0, 100] };
function slider() { const [k, n, a, b] = SLI[S.mode], e = $('#tSl'); if (e._k !== S.mode) { e._k = S.mode; e.min = a; e.max = b; e.step = b > 500 ? 5 : 1; e.setAttribute('aria-label', n); setOut('#tNm', n); } if (+e.value !== S[k]) e.value = S[k]; setOut('#tOut', FM[k](S[k])); }
$('#tSl').addEventListener('input', e => act(SLI[S.mode][0] + ':' + e.target.value)); const MS = ['p', 'w', 'tg', 'air', 'M', 'tm', 'n', 'c']; for (const k of MS) $('#' + k + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { eng: 'High-pressure turbine', bld: 'Turbine blade', wal: 'Blade wall', crp: 'Creep test', cst: 'Casting' }, CVB = { eng: 'e', bld: 'b', wal: 'w', crp: 'c', cst: 'c' };
const CHN = { path: 'Temperatures through the engine', work: 'Work of the gas', use: 'Use of creep life', egt: 'EGT margin', steps: 'Metal temperature, step by step', price: 'Price of the cooling air', prof: 'Temperature through the wall', strain: 'Stretch over time', lmp: 'Creep life and temperature', span: 'Load and heat along the blade', grains: 'Creep life compared' }, DRAW = { path: drawPath, work: drawWork, use: drawUse, egt: drawEgt, steps: drawSteps, price: drawPrice, prof: drawProf, strain: drawStrain, lmp: drawLife, span: drawSpan, grains: drawGrains };
const CHD = { eng: 'path', bld: 'steps', wal: 'prof', crp: 'strain', cst: 'grains' }, chart = () => CHS[S.ch] === S.mode ? S.ch : CHD[S.mode];
function syncUi() {
  const m = S.mode; E = R.eng(S.p / 100, S.w / 100); E.use = R.use(S.p / 100, S.w / 100); $('#crpBox').hidden = m !== 'crp'; $('#cstBox').hidden = m !== 'cst'; $('#' + CVB[m] + 'H').textContent = CHN[chart()];
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const k of MS) { const e = $('#' + k + 'Sl'); if (+e.value !== S[k]) e.value = S[k]; setOut('#' + k + 'Out', FM[k](S[k])); } slider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Gas at the first blades, take-off', '1,500 °C'], ['Alloy begins to melt', 'about 1,300 °C'], ['Metal of a cooled blade', 'about 970 °C'], ['Cooling air', 'about 650 °C'], ['100 % N2', '16,645 per minute'], ['Pull on a 60 g blade', f1(R.load(1) / 9810) + ' tonnes'], ['Ceramic coat', '0.1 to 0.2 mm'], ['EGT limit at take-off', '1,060 °C']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, cT = 0;
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; simT += dt;
  if (m === 'cst' && S.cgo && dt > 0.001) { S.c = Math.min(100, S.c + dt * 100 / 16); if (S.c >= 100) S.cgo = false; cT += dt; if (cT > 0.1 || !S.cgo) { cT = 0; slider(); $('#cSl').value = S.c; setOut('#cOut', pct(S.c)); } }
  if (m === 'eng') { E = R.eng(S.p / 100, S.w / 100); E.use = R.use(S.p / 100, S.w / 100); u.upd(E, dt); } else u.upd(dt);
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.2 && (m === 'crp' || m === 'cst' || m === 'eng')) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()](c); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()](hudCv, true);  }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('eng', 'hpt');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { eng: ['eng'], bld: ['bld'], wal: ['wal'], crp: ['crp', 'cst'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.BLADE3D = { S, R, B, get E() { return E; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
