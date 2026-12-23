// Start: Bild wählen, Kameras, Beschriftungen, Werte und Kurven, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const BUILD = { push: makePush, noz: makeNoz, eng: makeEngines, wake: makeWake, size: makeSize, row: makeRow }, B = {};
const part = m => { if (!B[m]) { try { B[m] = BUILD[m](scene); } catch (e) { console.error(m, e); fail('This part could not be built. Please reload the page.'); throw e; } scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { push: [2.4, -0.22, 30, 14], noz: [2, -6.2, 26, 10], eng: [2, -3.4, 24, 8], wake: null, size: [2, -0.03, 1, 1], row: [0.4, -2.75, 28, 9] };
const CH0 = { push: 'en', noz: 'noz', eng: 'eta', wake: 'bar', size: 'fuel', row: 'row' };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; if (u.reset) u.reset(); const f = FLOORS[m]; FLOOR.m.visible = FLOOR.s.visible = BENCH.visible = !!f && m !== 'size'; const q = f || [0, -4, 24, 12]; if (f) FLOOR.put(f[0], f[1], 0, f[2], f[3]); if (m === 'size') FLOOR.s.visible = false;
  keyL.target.position.set(q[0], q[1] + 3, 0); keyL.position.set(q[0] - 7, q[1] + 18, 14); keyL.target.updateMatrixWorld(); const w = m === 'size' ? 22 : q[2] * 0.6; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: 70 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; buildViews(); place(0); snap = performance.now() + 600; go(S.view, true); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  push: [['all', 'Both carts', 'Both'], ['near', 'Front cart', 'Front'], ['tube', 'Energy tubes', 'Energy']],
  noz: [['all', 'Whole nozzle', 'All'], ['exit', 'Exit', 'Exit']],
  eng: [['all', 'Whole stream', 'Stream'], ['core', 'Engine', 'Engine'], ['jet', 'Jet', 'Jet']],
  wake: [['all', 'From the side', 'Side'], ['eng', 'Engine', 'Engine'], ['back', 'From behind', 'Behind']],
  size: [['all', 'At the wing', 'Wing'], ['front', 'From the front', 'Front'], ['side', 'Ground clearance', 'Ground'], ['core', 'Inside', 'Inside']],
  row: [['all', 'Whole row', 'All'], ['small', 'Slim ones', 'Slim'], ['big', 'Big ones', 'Big']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
let fitW = 10, fitH = 8;
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), hv = hud ? $('#hud').offsetHeight : 0, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  const size = (w, h) => Math.min(w / fitW, h / fitH), below = Math.ceil((hv + 60) / 20) * 20, under = hud && !ph && size(W - 16, H - below - b) > size(W - 284, H - 52 - b), r = hud && !ph && !under ? 268 : 0, t = ph ? Math.max(44, hud ? hv + 40 : 0) : under ? below : 52;
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2, k: r + '_' + t };
}
const off = { x: null, y: 0, w: 0, h: 0 }; let fitK = '', snap = 0;
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (fitK && fitK !== F.k && !moved) { fitK = F.k; const q = performance.now() < snap; go(S.view, q); if (q) { off.x = null; return shift(0); } } fitK = F.k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
let moved = false; controls.addEventListener('start', () => { moved = true; tw = null; });
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const G = GEO[S.eng], pr = S.eng === 'prop', r = G.rn, two = S.wk === 'two', L = B.size ? B.size.ZE : 5.75, U = B.wake, w = !two && WK[S.wk].eng[0], fly = S.still ? 0 : -7, K = 0.3;
  return ({
    push: { all: () => P(3.2, 1.2, 0, -0.14, 0.52, 1, 20.5, 11.5), near: () => P(1.2, 1.1, 3.1, -0.4, 0.42, 1, 11.5, 5.6), tube: () => P(5.6, 1.9, 0, 0.2, 0.36, 1, 10.5, 8.4) },
    noz: { all: () => P(2.2, -0.1, 0, -0.18, 0.12, 1, 19.5, 11.4), exit: () => P(4.4, 0.3, 0, -0.12, 0.12, 1, 10.5, 9.6) },
    eng: { all: () => P((G.x0 + G.x1) / 2 + 0.3, S.arr ? -0.7 : 0, 0, -0.32, 0.2, 1, (G.x1 - G.x0) * 0.93, pr ? 6.4 : r * 2 + (S.arr ? 3.2 : 1.5)), core: () => P(G.mid, 0, 0, -0.42, 0.2, 1, pr ? 9.5 : (G.xe - G.xi) + 2.2, r * 2 + 0.8), jet: () => P(G.xe + 2.4, 0, 0, 0.5, 0.2, 1, 8.5, r * 2 + 1.8) },
    wake: { all: () => two ? P(-1, -0.2, 0, -0.1, 0.3, 1, 31, 15) : P(-1, 0, 0, -0.12, 0.26, 1, 32, 11), eng: () => two ? P(fly + 2, -1.6, 5, 0.25, 0.2, 1, 13, 9) : P(fly - w[0] * K + 3, w[1] * K, w[2] * K, 0.3, 0.2, 1, 13, 6.5), back: () => two ? P(3, 0.1, 0, 1, 0.24, 0.62, 21, 13) : P(1, -0.2, 0, 1, 0.3, 0.6, 15, 9) },
    size: { all: () => P(0.8, 1.9, L, -0.72, 0.16, 1, 10.5, 5.6), front: () => P(0, 2.0, L - 1.0, -1, 0.1, 0.12, 9.5, 5.0), side: () => P(0.6, 1.5, L, -0.12, 0.05, 1, 7.6, 4.0), core: () => P(1.0, B.size ? B.size.y : 1.8, L, -0.25, 0.12, 1, 5.6, 3.5) },
    row: { all: () => P(B.row.px / 2 - 5.1, -0.35, 0, -0.1, 0.1, 1, B.row.w + 1.2, 6), small: () => P(-6.4, -1.05, 0, -0.16, 0.12, 1, 9.6, 3.8), big: () => P(B.row.px - 5.6, -0.2, 0, -0.16, 0.1, 1, 12, 5.8) },
  })[S.mode][id]();
}
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all'; moved = false; S.view = id;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const KC = { a: '#1d6fe0', g: '#1fae6a', r: '#e0364b', o: '#f08a1c', st: '#6b7784', w: '#35a8c8' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = () => S.mode === m && (!v.length || v.includes(S.view)); return label(txt, sm, c, Array.isArray(get) ? () => V(...get) : get, cond ? () => a() && cond() : a, pr); };
const QQ = () => B.eng.q, isE = (...k) => () => k.includes(S.eng);
L0('push', [], 'Steel balls', '', KC.st, () => V(4.4, 0.6, 3.1), 3); L0('push', ['all', 'near'], 'Force on the buffer', '20 N on both', KC.a, () => V(-3.9, 3.6, 3.1), 2, () => B.push.x === 0); L0('push', ['all', 'tube'], 'Energy used', 'same time, same push', KC.o, () => V(6.2, 4.5, 1.55), 1);
L0('noz', [], 'Momentum thrust', '', KC.a, () => B.noz.fm.mid().add(V(0, 0.5, 0)), 1); L0('noz', [], 'Pressure thrust', '', KC.o, () => B.noz.fp.mid().add(V(0, 0.45, 0)), 1, () => B.noz.fp.visible); L0('noz', [], 'Shock cells', '', KC.r, () => V(6.2, 1.4, 0), 2, () => B.noz.q && B.noz.q.pe > 1.15);
const lIn = L0('eng', ['all', 'core'], 'Air comes in', '', KC.w, () => V(GEO[S.eng].x0 + 1.9, B.eng.tb.r0 + 0.2, 0), 2), lJet = L0('eng', ['all', 'jet'], 'Jet', '', KC.o, () => V(GEO[S.eng].xe + (S.view === 'jet' ? 2.6 : 3.4), B.eng.tb.rj + 0.2, 0), 2); L0('eng', ['all'], 'Rings', 'one every 0.004 s', KC.st, () => V(GEO[S.eng].x1 - 2.2, -B.eng.tb.rj - 0.1, 0.3), 4, () => !S.arr);
L0('eng', [], 'Gross thrust', '', KC.g, () => B.eng.fg.mid().add(V(0, 0.2, 0)), 1, () => S.arr && B.eng.fg.visible); L0('eng', [], 'Ram drag', '', KC.r, () => B.eng.fr.mid().add(V(0, 0.2, 0)), 1, () => S.arr && B.eng.fr.visible); L0('eng', [], 'Net thrust', '', KC.a, () => B.eng.fn.mid().add(V(0, -0.62, 0)), 1, () => S.arr && B.eng.fn.visible);
const EL = (k, txt, x, r, sm) => L0('eng', ['core', 'all'], txt, sm || '', KC.st, () => V(x, r, 0.05), 5, () => S.eng === k && (S.view === 'core' || k !== 'leap'));
EL('leap', 'Fan', 0.05, 0.9); EL('leap', 'Bypass air', 1.7, 0.86, '11 parts'); EL('leap', 'Core air', 1.35, -0.18, '1 part'); EL('leap', 'Combustor', 1.98, 0.3); EL('leap', 'Low-pressure turbine', 2.75, 0.52, '7 stages'); EL('jt8d', 'Fan', 0.2, 0.45); EL('jt8d', 'Bypass air', 1.5, 0.46, '1 part'); EL('jt8d', 'Core air', 1.1, -0.26, '1 part'); EL('jt8d', 'Combustor', 1.87, 0.3); EL('jt8d', 'Turbine', 2.45, 0.34); EL('oly', 'Compressor', 1.2, 0.52, '7 + 7 stages'); EL('oly', 'Combustor', 2.75, 0.5); EL('oly', 'Turbine', 3.25, 0.44, '1 + 1 stage'); EL('prop', 'Propeller', 0, 2.05, '4.11 m'); EL('prop', 'PW150A', 3.0, 0.7, 'inside the nacelle');
L0('wake', ['all', 'eng'], 'Air at rest', '', KC.w, () => { const x = B.wake.r[0].x; return S.wk === 'two' ? V(x - 6.4, -2.8, 6.9) : V(x - WK[S.wk].eng[0][0] * 0.3 - 5.5, WK[S.wk].eng[0][1] * 0.3 - 0.2, WK[S.wk].eng[0][2] * 0.3); }, 3); L0('wake', [], 'Air left moving', '', KC.o, () => { const x = B.wake.r[0].x; return S.wk === 'two' ? V(x + 7, -2.6, 6.9) : V(x - WK[S.wk].eng[0][0] * 0.3 + 6.5, WK[S.wk].eng[0][1] * 0.3 + 0.5, WK[S.wk].eng[0][2] * 0.3); }, 2);
L0('wake', [], 'A321neo', 'LEAP-1A', KC.a, () => B.wake.at('a321', -5, 1.2), 1, () => S.wk === 'two'); L0('wake', [], '737-200', 'JT8D', KC.r, () => B.wake.at('b732', -3, 1.2), 1, () => S.wk === 'two');
const SZ = (x, r) => () => V(x, B.size.y + r, B.size.ZE); const lClr = L0('size', ['all', 'side', 'front'], 'Ground clearance', '', KC.o, () => V(0.1, B.size.clr * 0.5, B.size.ZE), 1), lFan = L0('size', [], 'Fan', '', KC.st, () => V(-0.6, B.size.y + B.size.D * 0.6, B.size.ZE), 2); L0('size', ['core', 'side', 'all'], 'Core', '', KC.st, SZ(1.3, 0.3), 4); L0('size', ['core', 'side', 'all'], 'Gearbox', '3 : 1', KC.o, SZ(0.3, -0.25), 1, () => S.gear); const lLp = L0('size', ['core', 'side'], 'Low-pressure turbine', '', KC.st, SZ(2.6, -0.5), 3);
R.ROW.forEach((r, i) => L0('row', [], r.n.replace(' propeller', ''), f2(r.D) + ' m · ' + r.ac, r.prop ? KC.g : r.B > 5 ? KC.a : KC.r, () => { const q = B.row.it[i]; return V(q.x, q.y, 0); }, 1 + i)); L0('row', ['all', 'big'], '1.80 m', '', KC.st, () => V(B.row.px, B.row.base + 1.9, 0), 3);
function f2(n) { return n.toFixed(2); }
function names() { if (S.mode === 'eng') { const q = QQ(); setLabel(lIn, 'Air comes in', S.V < 1 ? 'from all around' : ms(S.V)); setLabel(lJet, 'Jet', ms(q.Vj)); } if (S.mode === 'size') { const s = B.size.s; setLabel(lClr, 'Ground clearance', f2(Math.max(0, B.size.clr)) + ' m'); setLabel(lFan, 'Fan', f2(s.D) + ' m'); setLabel(lLp, 'Low-pressure turbine', S.gear ? '3 stages' : '7 stages'); } }

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const two2 = (n, a, b) => `<tr><td>${n}</td><td class="ok">${a}</td><td class="ok">${b}</td></tr>`;
const machOf = q => 'Mach ' + (Math.round(q.M * 100) / 100).toFixed(2);
function hudHtml() {
  const m = S.mode;
  if (m === 'push') { const a = R.cart(1), b = R.cart(S.n); return '<tr><th></th><th>rear</th><th>front</th></tr>' + two2('Balls a second', '1', fmt(S.n)) + two2('Speed', ms(a.v), (b.v % 1 ? f1(b.v) : fmt(b.v)) + ' m/s') + two2('Force', '20 N', '20 N') + two2('Power', fmt(a.P) + ' W', fmt(b.P) + ' W'); }
  if (m === 'noz') { const q = R.nozzle(S.pr); return row('Before the nozzle', f2(q.pr) + ' bar') + row('Exit speed', 'Mach ' + f2(q.M)) + row('Exit pressure', f2(q.pe) + ' bar', q.pe > 1.02) + row('Mass flow', kgs(q.m)) + row('Momentum thrust', kN(q.mom)) + row('Pressure thrust', kN(q.prs)); }
  if (m === 'eng') { const q = QQ(); return row('Air', kgs(q.m)) + row('Speed', S.V < 1 ? '0' : kt(S.V) + ' · M ' + f2(q.M)) + row('Jet', ms(q.Vj)) + (S.arr ? row('Gross thrust', kN(q.gross)) + row('Ram drag', kN(q.ram)) : '') + row('Net thrust', kN(q.F)) + row('Propulsive eff.', pc(q.ep)) + (S.arr ? '' : row('Overall eff.', pc(q.eo)) + row('Bypass ratio', S.eng === 'prop' ? 'propeller' : S.eng === 'oly' ? '0' : S.eng === 'leap' ? '11 : 1' : '1 : 1')); }
  if (m === 'wake') { const r = B.wake.r; if (S.wk === 'two') return '<tr><th></th><th>A321neo</th><th>737-200</th></tr>' + two2('Air left at', ms(r[0].q.rel), ms(r[1].q.rel)) + two2('Air each engine', kgs(r[0].q.m), kgs(r[1].q.m)) + two2('Propulsive eff.', pc(r[0].q.ep), pc(r[1].q.ep)); const q = r[0].q; return row('Speed', ms(q.V) + ' · M ' + f2(q.M)) + row('Air left behind at', ms(q.rel)) + row('Air each engine', kgs(q.m)) + row('Thrust each engine', kN(q.F)) + row('Useful power', MW(q.use)) + row('Left in the air', MW(q.left), true) + row('Propulsive eff.', pc(q.ep)); }
  if (m === 'size') { const s = B.size.s; return row('Bypass ratio', (S.B % 1 ? f1(S.B) : fmt(S.B)) + ' : 1') + row('Fan', f2(s.D) + ' m') + row('Core air at take-off', kgs(s.mc0)) + row('Propulsive eff., cruise', pc(s.ep)) + row('Fuel, engine alone', f1(s.sfc) + ' g/kNs') + row('Fuel with nacelle', f1(s.sfcN) + ' g/kNs') + row('Ground clearance', f2(Math.max(0, B.size.clr)) + ' m', B.size.clr < 0.35); }
  return '<tr><th></th><th>bypass</th><th>thrust</th></tr>' + R.ROW.map(r => two2(r.n.replace(' propeller', ''), r.prop ? 'propeller' : (r.B % 1 ? f1(r.B) : r.B) + ' : 1', r.F ? fmt(r.F) + ' kN' : '–')).join('');
}

/* ---------- Kurven ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = 62, Rr = 18, top = small ? 14 : 30, bot = H - (small ? 34 : 44); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), 0, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 16}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 17); g.textAlign = 'center'; for (const [u, t] of xs) { const w = g.measureText(t).width / 2; g.fillText(t, clamp(q.X(u), L + w - 8, W - w - 4), bot + (small ? 26 : 25)); } return q;
}
const note = (q, small, u, v, t, c, al) => { if (small) return; q.g.fillStyle = c || q.muted; q.g.textAlign = al || 'left'; q.g.fillText(t, q.X(u), q.Y(v) - 8); };
const EC = { prop: '#16a34a', leap: '#1d6fe0', jt8d: '#d98a10', oly: '#d6362c' }, EN = { prop: 'propeller', leap: 'high bypass', jt8d: 'low bypass', oly: 'turbojet' };
const DRAW = {
  en(cvs, s) { const q = axes(cvs, s, 0, 200, [0, 50, 100, 150, 200], [[0, '1'], [1 / 3, '4'], [2 / 3, '7'], [1, s ? '10 a second' : '10 balls a second']], 'Power in watt, always 20 N'), n = u => 1 + 9 * u; line(q.g, 90, q.X, u => q.Y(R.cart(n(u)).P), '#f08a1c', 4); dot(q.g, q.X(0), q.Y(200), '#c23b2e', s ? 10 : 8); dot(q.g, q.X((S.n - 1) / 9), q.Y(R.cart(S.n).P), '#1d6fd0', s ? 10 : 8); note(q, s, 0.03, 186, 'rear cart', '#c23b2e'); },
  noz(cvs, s) { const q = axes(cvs, s, 0, 150, [0, 50, 100, 150], [[0, '1'], [1 / 3, '2'], [2 / 3, '3'], [1, s ? '4 bar' : '4 bar in front']], 'Thrust in kN'), p = u => 1 + 3 * u; line(q.g, 120, q.X, u => q.Y(R.nozzle(p(u)).F / 1e3), q.muted, 4); line(q.g, 120, q.X, u => q.Y(R.nozzle(p(u)).mom / 1e3), '#1d6fe0', 4); line(q.g, 120, q.X, u => q.Y(R.nozzle(p(u)).prs / 1e3), '#f08a1c', 4); const c = (R.CRIT - 1) / 3; line(q.g, 1, () => q.X(c), u => lerp(q.top, q.bot, u), '#d6362c', 2, [5, 5]); note(q, s, c + 0.015, 140, 'choked', '#d6362c'); note(q, s, 0.98, 128, 'total', q.muted, 'right'); note(q, s, 0.98, 76, 'momentum', '#1d6fe0', 'right'); note(q, s, 0.98, 16, 'pressure', '#f08a1c', 'right'); const z = R.nozzle(S.pr), x = q.X((S.pr - 1) / 3); dot(q.g, x, q.Y(z.F / 1e3), q.muted, s ? 9 : 7); dot(q.g, x, q.Y(z.mom / 1e3), '#1d6fe0', s ? 9 : 7); dot(q.g, x, q.Y(z.prs / 1e3), '#f08a1c', s ? 9 : 7); },
  eta(cvs, s) { const q = axes(cvs, s, 0, 100, [0, 25, 50, 75, 100], [[0, '1'], [0.25, '2'], [0.5, '3'], [0.75, '4'], [1, s ? '5' : '5 × airspeed']], 'Propulsive efficiency in %, against jet speed ÷ airspeed'); line(q.g, 90, q.X, u => q.Y(200 / (2 + 4 * u)), '#7c3aed', 4); if (S.mode === 'eng') { const k = QQ(); if (S.V < 1 || k.Vj / S.V > 5) { note(q, s, 0.98, 12, 'jet more than 5 × airspeed', EC[S.eng], 'right'); return; } const x = q.X((k.Vj / S.V - 1) / 4), y = q.Y(R.etaP(S.V, k.Vj) * 100); line(q.g, 1, () => x, u => lerp(y, q.bot, u), EC[S.eng], 2, [4, 5]); dot(q.g, x, y, EC[S.eng], s ? 11 : 9); if (!s) { q.g.fillStyle = EC[S.eng]; q.g.textAlign = 'left'; q.g.fillText(`${EN[S.eng]}: ${f1(k.Vj / S.V)}${S.eng === 'prop' ? ' (without blade losses)' : ''}`, Math.min(x + 14, q.X(0.5)), y - 10); } } },
  // Schub in Prozent des Standschubs auf Meereshöhe
  thr(cvs, s) { const q = axes(cvs, s, 0, 120, [0, 25, 50, 75, 100], [[0, '0'], [0.25, '125'], [0.5, '250'], [0.75, '375'], [1, s ? '500 kt' : '500 kt']], 'Thrust in % of static thrust, sea level'), v = u => u * 500 * R.KT; for (const k of ['oly', 'jt8d', 'leap', 'prop']) { const f0 = R.perf(k, 0, 0).F, on = S.eng === k; const e1 = k === 'prop' ? 0.7 : 1; line(q.g, 60, u => q.X(u * e1), u => q.Y(R.perf(k, v(u * e1), 0).F / f0 * 100), EC[k], on ? 5 : 2.4); if (!s) { const vu = k === 'prop' ? 0.3 : 0.76; note(q, s, vu, R.perf(k, v(vu), 0).F / f0 * 100, EN[k], EC[k]); } } if (S.mode === 'eng' && S.h === 0) { const u = S.V / R.KT / 500; if (u <= 1) dot(q.g, q.X(u), q.Y(QQ().F / R.perf(S.eng, 0, 0).F * 100), EC[S.eng], s ? 10 : 8); } },
  eff(cvs, s) { const h = 35000, a = R.atm(h).a, q = axes(cvs, s, 0, 100, [0, 25, 50, 75, 100], [[0, '0'], [0.227, '0.5'], [0.4545, '1'], [0.682, '1.5'], [0.909, s ? 'M 2' : 'Mach 2']], 'Propulsive efficiency in %'), top = { prop: 0.86, leap: 0.92, jt8d: 0.95, oly: 2.2 }; for (const k of ['oly', 'jt8d', 'leap', 'prop']) { const M1 = top[k]; line(q.g, 90, u => q.X(u * M1 / 2.2), u => q.Y(R.perf(k, Math.max(0.01, u * M1 * a), h).ep * 100), EC[k], S.eng === k ? 5 : 2.6); } note(q, s, 0.04, 92, 'propeller', EC.prop); note(q, s, 0.43, 80, 'high bypass', EC.leap); note(q, s, 0.445, 60, 'low bypass', EC.jt8d); note(q, s, 0.78, 50, 'turbojet', EC.oly); if (S.mode === 'eng') { const k = QQ(); dot(q.g, q.X(clamp(k.M / 2.2, 0, 1)), q.Y(k.ep * 100), EC[S.eng], s ? 10 : 8); } },
  alt(cvs, s) { const e = S.eng, v = S.V, q = axes(cvs, s, 0, 100, [0, 25, 50, 75, 100], [[0, '0'], [0.25, '125'], [0.5, '250'], [0.75, '375'], [1, 'FL500']], '% of the value at sea level'), f0 = R.perf(e, v, 0).F, h = u => u * 50000; line(q.g, 90, q.X, u => q.Y(R.perf(e, v, h(u)).F / f0 * 100), EC[e], 4); line(q.g, 90, q.X, u => q.Y(R.atm(h(u)).rho / 1.225 * 100), q.muted, 3, [7, 5]); const x = q.X(36089 / 50000); line(q.g, 1, () => x, u => lerp(q.top, q.bot, u), q.muted, 1.4, [3, 5]); note(q, s, 0.735, 90, 'tropopause'); note(q, s, 0.3, 80, 'thrust', EC[e]); note(q, s, 0.1, 40, 'air density', q.muted); dot(q.g, q.X(clamp(S.h / 50000, 0, 1)), q.Y(R.perf(e, v, S.h).F / f0 * 100), EC[e], s ? 10 : 8); },
  // Wohin die Energie des Treibstoffs geht
  bar(cvs, s) { const q = chartBase(cvs), { g, W, H } = q, list = S.mode === 'eng' ? [QQ()] : B.wake.r.map(r => r.q), h = list.length > 1 ? 50 : 74, y0 = s ? 30 : 60; g.font = `600 ${s ? 21 : 18}px ${FONT}`; g.textBaseline = 'alphabetic'; if (!s) { g.fillStyle = q.muted; g.textAlign = 'left'; g.fillText('Energy of the fuel = 100 %', 16, 28); } const P = [['useful', '#16a34a', k => k.eo], ['left moving', '#f08a1c', k => jetLoss(k)], ['heat', '#c0453a', k => 1 - k.eo - jetLoss(k)]]; list.forEach((k, i) => { let x = 16; const y = y0 + i * (h + 34), w = W - 32; if (list.length > 1) { g.fillStyle = q.ink; g.textAlign = 'left'; g.fillText(i ? '737-200' : 'A321neo', 16, y - 8); } P.forEach(([, c, f]) => { const d = f(k) * w; g.fillStyle = c; g.fillRect(x, y, Math.max(0, d - 2), h); g.fillStyle = '#fff'; g.textAlign = 'center'; if (d > 44) g.fillText(pc(f(k)), x + d / 2, y + h / 2 + 7); x += d; }); }); let x = 16; const yl = H - (s ? 12 : 26); P.forEach(([n, c]) => { g.fillStyle = c; g.fillRect(x, yl - 15, 16, 16); g.fillStyle = q.ink; g.textAlign = 'left'; g.fillText(n, x + 22, yl); x += g.measureText(n).width + 50; }); },
  fuel(cvs, s) { const q = axes(cvs, s, 12, 24, [12, 15, 18, 21, 24], [[0, '0'], [0.25, '5'], [0.5, '10'], [0.75, '15'], [1, s ? '20' : 'ratio 20']], 'Fuel in g per kN and second, cruise'), b = u => u * 20, f = (g, k) => u => q.Y(R.size(b(u), g)[k]); line(q.g, 80, q.X, f(false, 'sfc'), '#1d6fe0', 2.4, [7, 5]); line(q.g, 80, q.X, f(false, 'sfcN'), '#1d6fe0', 4); line(q.g, 80, q.X, f(true, 'sfcN'), '#d99a10', 4); note(q, s, 0.52, 22.2, 'without gearbox', '#1d6fe0'); note(q, s, 0.52, 20.8, 'with gearbox', '#d99a10'); note(q, s, 0.52, 19.4, '- - engine alone, no gearbox', '#1d6fe0'); dot(q.g, q.X(clamp(S.B / 20, 0, 1)), q.Y(R.size(S.B, S.gear).sfcN), S.gear ? '#d99a10' : '#1d6fe0', s ? 10 : 8); },
  core(cvs, s) { const q = axes(cvs, s, 0, 200, [0, 50, 100, 150, 200], [[0, '0'], [0.25, '5'], [0.5, '10'], [0.75, '15'], [1, s ? '20' : 'ratio 20']], 'Take-off thrust in kN, same core and fuel'); line(q.g, 80, q.X, u => q.Y(R.sameCore(u * 20).F / 1e3), '#16a34a', 4); const v = R.sameCore(S.B).F / 1e3, x = q.X(clamp(S.B / 20, 0, 1)); dot(q.g, x, q.Y(v), '#16a34a', s ? 10 : 8); if (!s) { q.g.fillStyle = '#16a34a'; q.g.textAlign = S.B > 12 ? 'right' : 'left'; q.g.fillText(fmt(v) + ' kN', x + (S.B > 12 ? -14 : 14), q.Y(v) + 22); } },
  row(cvs, s) { const L = R.ROW.filter(r => !r.prop), q = axes(cvs, s, 0, 14, [0, 4, 8, 12], [[0, '1965'], [0.25, '1980'], [0.5, '1995'], [0.75, '2010'], [1, '2025']], 'Bypass ratio and year of first service'); L.forEach(r => { const x = q.X((r.y - 1965) / 60); dot(q.g, x, q.Y(r.B), r.B > 5 ? '#1d6fe0' : '#d6362c', s ? 9 : 7); if (!s) { q.g.fillStyle = q.ink; q.g.textAlign = r.y > 2010 ? 'right' : 'left'; q.g.fillText(r.n, x + (r.y > 2010 ? -12 : 12), q.Y(r.B) + (r.id === 'oly' ? 8 : r.id === 'jt8d' ? -4 : 5)); } }); },
  noise(cvs, s) { const q = axes(cvs, s, 0, 50, [0, 10, 20, 30, 40, 50], [[0, '0'], [0.25, '200'], [0.5, '400'], [0.75, '600'], [1, s ? '800 m/s' : '800 m/s against still air']], 'Jet noise in dB above the LEAP-1A, one engine, 146 kt'), o = R.perf('leap', 75, 0); line(q.g, 80, q.X, u => q.Y(80 * Math.log10(Math.max(1, u * 800) / o.rel)), q.muted, 2.4, [7, 5]); for (const k of ['leap', 'jt8d', 'oly']) { const p = R.perf(k, 75, 0), n = R.noise(p, o), x = q.X(p.rel / 800); dot(q.g, x, q.Y(n), EC[k], s ? 10 : 8); if (!s) { q.g.fillStyle = EC[k]; q.g.textAlign = k === 'oly' ? 'right' : 'left'; q.g.fillText(R.ENG[k].type.split(',')[0], x + (k === 'oly' ? -14 : 14), q.Y(n) + 16); } } note(q, s, 0.02, 45, '- - same jet area', q.muted); },
};
const jetLoss = q => q.eo / Math.max(0.001, q.ep) * (1 - q.ep) * (q.V > 0 ? 1 : 0) + (q.V > 0 ? 0 : q.et);
const CHN = { en: 'Power for the same force', noz: 'Thrust and pressure', eta: 'Propulsive efficiency and jet speed', thr: 'Thrust and speed', eff: 'Efficiency and Mach number', alt: 'Thrust and altitude', bar: 'Where the energy goes', fuel: 'Fuel and bypass ratio', core: 'Thrust from the same core', row: 'Bypass ratio over the years', noise: 'Jet noise and jet speed' };
const CHM = { push: ['en'], noz: ['noz'], eng: ['eta', 'thr', 'eff', 'alt', 'bar'], wake: ['bar', 'noise'], size: ['fuel', 'core'], row: ['row'] };
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const OUTB = { push: 'pOut', noz: 'pOut', eng: 'eOut', wake: 'wOut', size: 'sOut', row: 'sOut' };
function outs() {
  const m = S.mode; let h;
  if (m === 'push') h = S.n === 1 ? 'Both carts do the same: same force, same power.' : `Same force. The front cart needs <b>${fmt(R.cart(S.n).P)} W</b> instead of 200 W.`;
  else if (m === 'noz') { const q = R.nozzle(S.pr); h = q.ch ? bad('Choked.') + ` The gas leaves at Mach 1. ${q.pe > 1.02 ? `Its pressure at the exit is still <b>${f2(q.pe)} bar</b>. That gives <b>${kN(q.prs)}</b> of pressure thrust.` : 'From here on more pressure gives pressure thrust.'}` : good('Not choked.') + ` The gas leaves at Mach ${f2(q.M)}. At the exit it has outside pressure.`; }
  else if (m === 'eng') { const q = QQ(), e = R.ENG[S.eng]; h = `<b>${e.type}</b>. ` + (S.V < 1 ? `${kgs(q.m)} × ${ms(q.Vj)} = <b>${kN(q.F)}</b>. The aircraft stands still: propulsive efficiency 0 %.` : `${kgs(q.m)} × (${fmt(q.Vj)} − ${fmt(S.V)}) m/s = <b>${kN(q.F)}</b>. Of the jet power <b>${pc(q.ep)}</b> push the aircraft${S.eng === 'prop' && q.M > 0.65 ? '. ' + bad('Shocks at the blade tips cost efficiency.') : '.'}`); }
  else if (m === 'wake') { const r = B.wake.r, q = r[0].q; h = S.wk === 'two' ? `The air behind the A321neo moves at ${ms(r[0].q.rel)}, behind the 737-200 at <b>${ms(r[1].q.rel)}</b>.` : `${S.wk === 'conc' ? 'Each engine of Concorde' : 'Each engine of the ' + WK[S.wk].name} leaves <b>${MW(q.left)}</b> in the air to get <b>${MW(q.use)}</b> of useful power.`; }
  else if (m === 'size') { const s = B.size.s; h = `Fan <b>${f2(s.D)} m</b>, propulsive efficiency ${pc(s.ep)}. With weight and drag of the nacelle: <b>${f1(s.sfcN)} g</b> of fuel per kN and second. ` + (B.size.clr < 0.35 ? bad('Hardly any room above the ground.') : S.B < 4 ? 'Small and light, but thirsty.' : ''); }
  else h = 'All fans and the propeller at the same scale.';
  setHtml($('#' + OUTB[m]), h);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  const m = S.mode; let c = null;
  if (m === 'noz' && S.pr >= R.CRIT - 0.01) c = ['red', 'Exit', 'Mach 1, choked']; else if (m === 'eng') { const M = R.perf(S.eng, S.V, S.h).M; c = ['blue', R.ENG[S.eng].name, S.V < 1 ? 'Standing still' : (S.h ? 'FL' + String(Math.round(S.h / 100)).padStart(3, '0') + ' · ' : '') + 'Mach ' + f2(M)]; } else if (m === 'wake') c = ['blue', 'Camera', S.still ? 'Still air' : 'Flying along']; else if (m === 'size') c = B.size.clr < 0.35 ? ['red', 'Nacelle', 'Too close to the ground'] : null; else if (m === 'push' && S.rel) c = ['green', 'Carts', 'Both roll equally fast'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Schieber im Bild: je nach Bild eine andere Grösse ---------- */
const SLD = {
  push: { l: 'Balls a second', a: 1, b: 10, st: 1, get: () => S.n, set: v => { S.n = v; if (B.push) B.push.reset(); }, f: v => fmt(v) }, noz: { l: 'Pressure', a: 1, b: 4, st: 0.05, get: () => S.pr, set: v => { S.pr = v; }, f: v => f2(v) + ' bar' },
  eng: { l: 'Speed', a: 0, b: 280, st: 1, max: () => Math.round(R.vlim(S.eng, S.h)), get: () => S.V, set: v => { S.V = v; }, f: v => kt(v) }, size: { l: 'Bypass ratio', a: 0, b: 20, st: 0.5, get: () => S.B, set: v => { S.B = v; }, f: v => (v % 1 ? f1(v) : fmt(v)) + ' : 1' },
};
const tSl = $('#tSl');
function syncSlider() { const d = SLD[S.mode], b = $('#timebar'); b.hidden = !d; if (!d) return; $('#tLab').textContent = d.l; tSl.setAttribute('aria-label', d.l); tSl.min = d.a; tSl.max = d.max ? d.max() : d.b; tSl.step = d.st; if (+tSl.value !== d.get()) tSl.value = d.get(); setOut('#tOut', d.f(d.get())); }

/* ---------- Handeln ---------- */
function reset() { S.n = 4; S.rel = false; S.pr = 1.5; S.eng = 'leap'; S.V = 231; S.h = 35000; S.arr = false; S.wk = 'a321'; S.still = true; S.B = 11; S.gear = false; }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) { S.ch = CH0[m]; setMode(m, 'all'); } };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') to(v);
  else if (k === 'n') { to('push'); S.n = +v; S.rel = false; B.push.reset(); } else if (k === 'rel') { to('push'); if (v === '1' && !S.rel) B.push.reset(); S.rel = v === '1'; if (v === '0') B.push.reset(); }
  else if (k === 'pr') { to('noz'); S.pr = +v; }
  else if (k === 'eng') { to('eng'); S.eng = v; S.V = R.ENG[v].V; S.h = R.ENG[v].h; if (S.ch === 'alt' && v === 'prop') S.ch = 'eta'; go(S.view, true); }
  else if (k === 'at') { to('eng'); const q = v.split(','), was = S.eng; S.V = +q[0]; S.h = +q[1]; if (q[2]) S.eng = q[2]; if (was !== S.eng) go(S.view, true); }
  else if (k === 'V') { to('eng'); S.V = Math.min(+v, R.vlim(S.eng, S.h)); } else if (k === 'h') { to('eng'); S.h = Math.min(+v, R.ENG[S.eng].hmax); S.V = Math.min(S.V, R.vlim(S.eng, S.h)); } else if (k === 'arr') { to('eng'); S.arr = v === '1'; go(S.view); }
  else if (k === 'wk') { to('wake'); S.wk = v; B.wake.reset(); place(0); go(S.view, true); } else if (k === 'still') { to('wake'); S.still = v === '1'; B.wake.reset(); place(0); go(S.view, true); }
  else if (k === 'B') { to('size'); S.B = +v; } else if (k === 'gear') { to('size'); S.gear = v === '1'; }
  else if (k === 'ch') { const m = Object.keys(CHM).find(x => CHM[x].includes(v) && x === S.mode) || Object.keys(CHM).find(x => CHM[x].includes(v)); to(m); S.ch = v; if (v === 'thr') { S.h = 0; S.V = Math.min(S.V, R.vlim(S.eng, 0)); } }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), on = v === '1', near = (a, b) => Math.abs(a - b) < 0.01;
  switch (k) { case 'view': return S.view === v; case 'mode': return S.mode === v; case 'n': return S.n === +v; case 'rel': return S.rel === on; case 'pr': return near(S.pr, +v); case 'eng': return S.eng === v; case 'at': { const q = v.split(','); return S.mode === 'eng' && near(S.V, +q[0]) && S.h === +q[1] && (!q[2] || S.eng === q[2]); } case 'V': return near(S.V, +v); case 'h': return S.h === +v; case 'arr': return S.arr === on; case 'wk': return S.wk === v; case 'still': return S.still === on; case 'B': return near(S.B, +v); case 'gear': return S.gear === on; case 'ch': return S.ch === v; }
  return false;
}
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
tSl.addEventListener('input', e => { const d = SLD[S.mode]; if (!d) return; d.set(+e.target.value); S.play = true; changed(); syncUi(); });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); }); sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('arr', v => act('arr:' + (v ? 1 : 0)));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { push: 'Two carts, same push', noz: 'Convergent nozzle', eng: 'Air through the engine', wake: 'What stays behind', size: 'Fan and bypass ratio', row: 'Real engines to scale' }, CVB = { push: 'p', noz: 'p', eng: 'e', wake: 'w', size: 's', row: 's' };
function syncUi() {
  const m = S.mode; if (!CHM[m].includes(S.ch)) S.ch = CH0[m]; $$('#hPick button').forEach(b => { b.hidden = +b.dataset.act.slice(2) > R.ENG[S.eng].hmax; }); for (const k of ['push', 'noz', 'size']) $('#' + k + 'Box').hidden = m !== k; $('#' + CVB[m] + 'H').textContent = CHN[S.ch]; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); syncSlider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['arr', S.arr]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const L = R.perf('leap', 231, 35000), J = R.perf('jt8d', 231, 35000), O = R.perf('oly', 590, 53000), P = R.perf('prop', 185, 25000), sp = [['Propulsive efficiency', '2 ÷ (1 + Vj ÷ V)'], ['Turboprop, Mach 0.6', pc(P.ep)], ['LEAP-1A, Mach 0.78', pc(L.ep)], ['JT8D, Mach 0.78', pc(J.ep)], ['Olympus 593, Mach 2', pc(O.ep)], ['Choked nozzle', 'from about 1.85 × outside pressure'], ['Bypass ratio of the LEAP-1A', '11 : 1'], ['Fan of the GE9X', '3.40 m']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
let ready = false;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); PXS.value = renderer.getPixelRatio() * h / 2 / Math.tan(camera.fov / 2 * DEG); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && ready) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0;
function place(dt) { const u = part(S.mode); shT += dt; u.upd(dt); names(); if (shT > 0.15) { shT = 0; if (S.mode === 'push' || S.mode === 'size') renderer.shadowMap.needsUpdate = true; } }
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 250) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[S.ch](c); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[S.ch](hudCv, true); }
  camera.updateMatrixWorld(); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); resize(); setMode('eng', 'all'); ready = true;
const TABS = { push: ['push', 'noz'], eng: ['eng'], wake: ['wake'], size: ['size', 'row'] };
// Am Handy ist das Bild während einer Frage klein. Wer dann den Reiter wechselt, bekommt es wieder gross
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.THRUST3D = { S, R, B, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
