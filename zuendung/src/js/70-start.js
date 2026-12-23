// Start: Teil wählen, Bedienung im Bild, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Magnetcheck, Fehlersuche, Bildschleife.
let uiDirty = true, lastPanel = 0, BURN = 0;
const cyO = o => Object.assign({ adv: S.adv, two: S.use === 'both', load: S.load, hot: S.hot, pre: S.pre }, o), wv = () => R.waves({ rpm: S.rpm, e: S.e, off: !S.on, cap: S.cap });
const HIST = []; let histT = 0;                                                  // Verlauf der Drehzahl: { z, rpm, key }
function settle() { E = R.fresh({ lit: S.key !== 'OFF', rpm: 1500, egt: [700, 700, 700, 700] }); for (let i = 0; i < 160; i++) R.step(E, S, 0.1); HIST.length = 0; for (let z = 0; z <= 30; z += 0.5) HIST.push({ z, rpm: E.rpm, key: S.key }); histT = 30; }
/* Alles auf Anfang. o: wie «set» einer Lektion */
function reset(o) {
  o = Object.assign({}, o); if (o.mode === 'imp' && o.rpm !== undefined) { o.irpm = o.rpm; delete o.rpm; } const q = Object.assign({ mode: S.mode, th: 40, slow: 1, rpm: 700, on: true, e: R.EGAP, cap: true, irpm: 120, fit: true, ic: -80, adv: 25, use: 'both', load: 1, hot: false, pre: false, type: 'right', dirt: 'clean', pow: 0.7, key: 'BOTH', thr: 0.6, fault: '', show: true, play: true }, o); if (o.at !== undefined) q.th = o.at;
  for (const k of ['at', 'view', 'case']) delete q[k]; Object.assign(S, q); FA.on = false; SEQ.on = false; Object.assign(CHK, { b: 0, R: 0, L: 0 }); EN.hand = 0; EN.boom.visible = false; BURN = 0; S.kt = 0; settle(); if (S.key !== 'OFF') CHK.b = R.steady('BOTH', S.fault, S.thr);
}
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const GRP = { mag: MAGN, imp: IMPG, cyl: CYC, plug: PLG, eng: ENGI }, defView = () => ({ mag: 'all', imp: 'all', cyl: 'all', plug: 'all', eng: 'back' })[S.mode];
function setMode(m, view) {
  S.mode = m; for (const k in GRP) GRP[k].visible = k === m; const f = { mag: [2, -5.95, -1, 32, 14], imp: [4, -6.25, 0, 28, 12], cyl: [0, -16.2, -2, 16, 9], plug: [0, -4.75, -1, 20, 9], eng: [-1, -11.1, 0, 30, 24] }[m];
  FLOOR.put(...f); keyL.target.position.set(m === 'mag' ? 2 : m === 'imp' ? 4 : 0, m === 'cyl' ? -4 : 0, 0); m === 'eng' ? keyL.position.set(-14, 15, 9) : keyL.position.set(-7, 14, 16); keyL.target.updateMatrixWorld(); controls.maxDistance = 90; controls.minDistance = 2; buildViews(); go(view || defView()); changed();
}
const to = (m, v) => { if (S.mode !== m) { S.play = true; setMode(m, v); } else if (v && S.view !== v) go(v); };

/* ---------- Kameras ---------- */
const VIEWS = {
  mag: [['all', 'All', 'All'], ['circuit', 'Circuit', 'Circuit'], ['field', 'Magnet', 'Magnet'], ['points', 'Points', 'Points'], ['dist', 'Distributor', 'Distrib.'], ['case', 'Closed', 'Closed']],
  imp: [['all', 'Coupling and piston', 'All'], ['coup', 'Impulse coupling', 'Coupling']],
  cyl: [['all', 'Whole cylinder', 'All'], ['head', 'Flame', 'Flame']],
  plug: [['all', 'Whole plug', 'Plug'], ['tip', 'Electrodes', 'Tip']],
  eng: [['back', 'From the cockpit', 'Back'], ['all', 'Whole engine', 'Engine'], ['low', 'Lower plugs', 'Below'], ['key', 'Ignition key', 'Key']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte, Bedienung und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), wide = !ph && W > 760, r = wide && hud ? 262 : 0, t = ph ? 112 : wide ? 50 : hud ? 196 : 46, b = ph ? S.mode === 'mag' ? 88 : 46 : wide ? 128 : 190;
  return { W, H, w: Math.max(120, W - r - 20), h: Math.max(90, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const seat = () => { const c = $('#camSeg'), t = $('#timebar'), ph = phone(); $('#levers').style.bottom = ph ? '' : c.offsetHeight + 28 + 'px'; t.style.bottom = c.offsetWidth + t.offsetWidth + (ph ? 20 : 44) > stage.clientWidth ? c.offsetHeight + (ph ? 14 : 28) + 'px' : ''; };   // zu schmal für eine Zeile: Zeitleiste eine Reihe höher
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  if (off.x === null || off.h !== F.H || off.w !== F.W) seat(); Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, m = S.mode;
  if (m === 'mag') return { all: () => P(2.2, 0.7, 0, -0.06, 0.12, 1, 22, 13), circuit: () => P(-2.4, 0.4, 0, -0.08, 0.1, 1, 13.4, 13), field: () => P(0, 2.4, 0, 0.1, 0.14, 1, 7, 9.2), points: () => P(0.1, -2.2, 1.6, 0.05, 0.16, 1, 7, 5.4), dist: () => P(XD, 0.4, -0.5, 0.22, 0.12, 1, 9.6, 9.6), case: () => P(-1.0, -0.6, 0, -0.75, 0.4, 1, 12.5, 8.5) }[id]();
  if (m === 'imp') return { all: () => P(3.0, -0.1, 0, -0.04, 0.08, 1, 18, 12.4), coup: () => P(0, 0, 0, 0.16, 0.12, 1, 11.6, 11.6) }[id]();
  if (m === 'cyl') return { all: () => P(0, -4.6, 0, 0.05, 0.1, 1, 16, 23.5), head: () => P(0, 0.4, 0, 0.05, 0.12, 1, 13.5, 9.6) }[id]();
  if (m === 'plug') return { all: () => P(0, 6.0, 0, 0.16, 0.12, 1, 12, 20.5), tip: () => P(0, 2.0, 0, 0.1, -0.06, 1, 8.4, 6.6) }[id]();
  return { back: () => P(-9.2, -1.5, 0, -1, 0.46, 0.4, 18.5, 13), all: () => P(-1, -1.2, 0, -0.5, 0.42, 1, 23, 18), low: () => P(-3.6, -2.4, 0, -0.75, -0.1, 1, 17, 13), key: () => P(-17.6, -0.8, 0, -1, 0.12, 0.22, 6.4, 6.4) }[id]();
}
let tw = null, lastMode = '', posed = '', own = false;
const sizeKey = () => { const F = free(); return [F.w, F.h].map(v => Math.round(v / 8)).join(); };
controls.addEventListener('start', () => { own = true; tw = null; });               // ab jetzt gehört die Kamera der Person, bis sie eine Ansicht wählt
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView();
  S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); posed = sizeKey(); own = false; renderer.shadowMap.needsUpdate = true; seat();
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, mg = (...v) => at('mag', ...v), EV = (x, y, z) => { const p = V(x, y, z).multiplyScalar(2.4); return () => p; };
label('Turning magnet', '', '#d23a3f', W3(0, 1.0, 1), mg('field', 'circuit', 'all'), 1); label('Pole shoe', '', '#6b7784', W3(2.1, -0.7, 1), mg('field'), 3); label('Iron core', '', '#6b7784', W3(-2.15, 2.9, 1), mg('field', 'circuit'), 2);
label('Primary winding', 'thick wire, about 180 turns', '#c8743a', W3(0.4, 4.6, 1.5), mg('circuit', 'field'), 2); label('Secondary winding', 'thin wire, about 13,000 turns', '#b9702f', W3(-0.5, 6.35, 0.6), mg('circuit', 'field', 'all'), 2);
const PTL = label('Breaker points', '', '#6b7784', W3(1.8, -2.1, 2.1), mg('circuit', 'points', 'all'), 1); label('Cam', '', '#b8860b', W3(-0.3, 0.3, 2.2), mg('circuit', 'points'), 3); label('Capacitor', '', '#6b7784', W3(-0.3, -3.45, 1.9), mg('circuit', 'points'), 2);
label('P-lead', 'wire to the switch', '#b3262e', W3(-4.9, -2.0, 1.6), mg('circuit', 'all'), 1); const SWL = label('Ignition switch', '', '#26303f', W3(XS, -0.95, 1.6), mg('circuit', 'all'), 1); label('Earth', 'metal of the engine', '#b8860b', W3(-5.6, BAR + 0.1, 1.6), mg('circuit'), 2);
label('Distributor finger', '', '#7a4a24', () => { const a = MG.g2.rotation.z; return V(XD + 1.6 * Math.cos(a), 1.6 * Math.sin(a) + 0.2, -1.2); }, mg('all', 'dist'), 1); label('Carbon brush', 'high voltage comes in here', '#26303f', W3(XD, 0.1, -0.2), mg('dist', 'all'), 3); label('Large gear', 'turns half as fast', '#7a4a24', W3(XD + 1.2, -3.3, -2.2), mg('dist', 'all'), 3); label('Small gear', '', '#6b7784', W3(1.5, -1.0, -2.2), mg('dist'), 4);
for (const c of [1, 2, 3, 4]) { label('Cylinder ' + c, '', '#e87f14', () => { const p = MG.plug[c].position; return V(p.x - 0.7, p.y + 0.5, 0.3); }, mg('all'), 2); label('To cylinder ' + c, '', '#e87f14', () => { const p = MG.post[R.ORDER.indexOf(c)]; return V(p.x, p.y + 0.3, 0); }, mg('dist'), 2); }
label('Drive end', 'with impulse coupling', '#4a4f55', W3(3.0, 0.7, 0.2), mg('case'), 1); label('Leads to the spark plugs', 'one for each cylinder', '#e87f14', W3(-5.0, 1.2, 0.8), mg('case'), 1); label('P-lead terminal', 'wire to the ignition switch', '#b8860b', W3(-3.6, -1.3, 0.9), mg('case'), 2);
const ip = (...v) => at('imp', ...v), rad = (a, r, z) => V(r * Math.sin(a * DEG), r * Math.cos(a * DEG), z || 0);
label('Engine side', 'yellow mark', '#b8860b', () => rad(S.ic, 4.4, 0.2), ip(), 2); label('Magnet side', 'red mark', '#d23a3f', () => rad(IM.r ? IM.r.a : 0, 1.5, 0.7), ip(), 2); label('Flyweight', '', '#7a4fb8', () => { const a = (IM.r ? IM.r.a : 0) + (R.mod(IM.r ? IM.r.a + 90 : 0, 360) > 180 ? 180 : 0); return rad(a - 28, 2.4, 0.9); }, ip(), 1); label('Stop pin', '', '#c8282c', () => IM.pin, ip(), 1); label('Spring', '', '#5f8fd0', W3(-1.6, -2.1, -0.1), ip(), 2);
const PSL = label('Piston', '', '#6b7784', () => V(9.6, 0.6 + IM.pis.position.y - 0.9, 1.9), ip('all'), 2);
label('Left plug', 'left magneto', SIDEC.L, W3(-5.2, 1.7, 0.4), at('cyl'), 1); label('Right plug', 'right magneto', SIDEC.R, W3(5.2, 1.7, 0.4), at('cyl'), 1); label('Piston', '', '#6b7784', () => V(0, CY.P.position.y * 5.2 - 2.2, 0.3), at('cyl'), 3); label('End gas', 'explodes by itself', '#d6362c', W3(0, -0.1, 0.2), () => S.mode === 'cyl' && CY.now && CY.now.cy.knock && CY.now.q > 340 && CY.now.q < 385, 1); label('Hot spot', '', '#e8590c', W3(2.1, 0.3, 0.3), () => S.mode === 'cyl' && S.pre, 1); label('Exhaust', '', '#e8590c', W3(6.6, 4.2, 0), at('cyl', 'all'), 2); label('Mixture in', '', C.air, W3(-6.6, 4.2, 0), at('cyl', 'all'), 3);
const pl = (...v) => at('plug', ...v), ST = () => PG.t[S.type].seat;
label('Centre electrode', '', '#7d858e', W3(0.1, -0.05, 0.1), pl(), 1); label('Earth electrode', '', '#4a4f55', W3(1.15, 0.0, 0.2), pl(), 2); label('Insulator', 'ceramic', '#8d99a8', W3(-1.0, 6.0, 0), pl('all'), 1); label('Resistor', '', '#4a3b32', W3(0.1, 5.5, 0.1), pl('all'), 2); label('Metal shell', 'shields the radio', '#6b7784', W3(1.65, 9.0, 0), pl('all'), 1); label('Lead from the magneto', '', SIDEC.L, W3(0.2, 15.0, 0.2), pl('all'), 1); label('Cylinder head', '', '#6b7784', W3(4.6, 3.4, 0), pl(), 2);
const NOL = label('Insulator nose', '', '#e8590c', () => V(-0.7, Math.max(0.6, ST() * 0.55), 0.1), pl('tip'), 1); label('Insulator seat', 'heat leaves here', '#2f7de0', () => V(1.35, ST() + 0.1, 0.1), pl('tip'), 1);
const en = (...v) => at('eng', ...v); label('Left magneto', '', SIDEC.L, EV(-3.2, 1.1, -0.72), en('back', 'all', 'low'), 1); label('Right magneto', '', SIDEC.R, EV(-3.2, 1.1, 0.72), en('back', 'all', 'low'), 1); label('Ignition key', '', '#26303f', EV(-7.5, 0.95, 0), en('back', 'all', 'key'), 1); label('P-leads', 'to the ignition key', '#26303f', EV(-5.0, -0.7, 0.68), en('back', 'low'), 3); label('Propeller', '', '#4a4f55', EV(3.7, 5.0, 0), en('all', 'back'), 3);
for (const k of ['L', 'R']) label('Broken P-lead', '', '#e0364b', () => EN.pw[k].at.clone().multiplyScalar(2.4), () => S.mode === 'eng' && S.show && S.fault === 'hot' + k, 1);
label('Fouled plug', 'no spark', '#e0364b', () => { const p = EN.pl.find(q => q.c === 2 && !q.top).p; return V(p.x * 2.4, p.y * 2.4, p.z * 2.4 + 0.3); }, () => S.mode === 'eng' && S.show && S.fault === 'foul', 1); [0, 1, 2, 3].forEach(i => label('Cylinder ' + (i + 1), '', '#6b7784', EV(ECX[i][0], 0.95, ECX[i][1] * 2.6), en('all'), 4));
function updTags() { if (S.mode === 'mag') { setLabel(PTL, 'Breaker points ' + (MG.n && MG.n.open || R.isOpen(S.th, S.e) ? 'open' : 'closed')); setLabel(SWL, 'Ignition switch ' + (S.on ? 'ON' : 'OFF')); } if (S.mode === 'plug') setLabel(NOL, 'Insulator nose ' + r10(R.tip(S.type, S.pow)) + ' °C'); }

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, btdc = a => a > 0.5 ? fmt(a) + '° before TDC' : a > -0.5 ? 'at TDC' : fmt(-a) + '° after TDC';
const cyc = () => R.cycle(cyO()), TD = { foul: 'too cool', ok: 'good', glow: 'too hot' };
function hudHtml() {
  const m = S.mode;
  if (m === 'mag') { const w = wv(), n = R.now(w, S.th); return row('Engine', fmt(S.rpm) + ' rpm') + row('Points', R.isOpen(S.th, S.e) ? 'open' : 'closed') + row('Primary current', pc(Math.min(1, Math.abs(n.i) / 1.35))) + row('Spark voltage', S.on ? kvT(w.kv) : 'earthed', !w.ok) + row('Needed at the plug', kvT(w.need), 0, 1); }
  if (m === 'imp') { const f = R.fireAt(S.irpm, S.fit), kv = R.startKv(S.irpm, S.fit); return row('Engine', fmt(S.irpm) + ' rpm') + row('Coupling', !S.fit ? 'rigid drive' : R.engaged(S.irpm) ? 'works' : 'disengaged') + row('Spring wound', fmt(IM.r ? IM.r.wind : 0) + '°') + row('Spark', btdc(-f), -f > 5 && S.irpm < 420) + row('Voltage', kvT(kv), kv < R.NEED); }
  if (m === 'cyl') { const c = cyc(), n = CY.now || { p: 1 }; return row('Spark', btdc(S.adv)) + row('Pressure now', (n.p < 10 ? f1(n.p) : fmt(n.p)) + ' bar') + row('Highest pressure', fmt(c.pk) + ' bar', c.pk > 58) + row('Power', pc(R.power(cyO())), R.power(cyO()) < 0.9) + row('CHT', r10(R.cht(cyO())) + ' °C', R.cht(cyO()) > 240) + row('EGT', r10(R.egt(cyO())) + ' °C', R.egt(cyO()) > 825, 1); }
  if (m === 'plug') { const t = R.tip(S.type, S.pow), s = R.plugState(S.type, S.pow), d = R.DIRT[S.dirt], kv = R.sparkKv(S.dirt, 1800); return row('Insulator tip', r10(t) + ' °C', s !== 'ok') + row('Heat range', TD[s], s !== 'ok') + row('Voltage left', kvT(kv), kv < d.need) + row('Needed at the gap', kvT(d.need)) + row('Spark', kv >= d.need ? 'jumps the gap' : 'none', kv < d.need); }
  const rd = k => CHK[k] ? k === 'b' ? fmt(CHK[k]) + ' rpm' : CHK[k] < 200 ? 'stops' : (CHK.b - CHK[k] < 0 ? '0' : '−' + fmt(CHK.b - CHK[k])) + ' rpm' : '–'; return row('Key', S.key) + row('Rpm', r10(E.rpm)) + row('On R', rd('R'), CHK.R && bad1('R')) + row('On L', rd('L'), CHK.L && bad1('L')) + row('Runs', !E.lit ? E.rpm > 40 ? 'starter' : 'stopped' : E.rough > 0.2 ? 'rough' : 'smoothly', E.rough > 0.2 && E.lit);
}
const bad1 = k => { const d = CHK.b - CHK[k]; return CHK[k] < 200 || d > R.LIM.drop || d < 12; };
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Fluss, Primärstrom und Hochspannung über eine Umdrehung
function drawWave(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), w = wv(), L = small ? 10 : 14, Rr = 10, bot = H - (small ? 28 : 34), rows = small ? 2 : 3, h = (bot - 8) / rows, X = a => L + a / 360 * (W - L - Rr), th = R.mod(S.th, 360); g.font = `500 ${small ? 17 : 14}px ${FONT}`;
  g.fillStyle = 'rgba(224,54,75,.13)'; let a0 = -1; for (let q = 0; q <= 720; q++) { const o = R.isOpen(q / 2, S.e); if (o && a0 < 0) a0 = q; if ((!o || q === 720) && a0 >= 0) { g.fillRect(X(a0 / 2), 8, X(q / 2) - X(a0 / 2), bot - 8); a0 = -1; } }
  g.strokeStyle = grid; g.lineWidth = 1; for (let i = 0; i < rows; i++) { const y = 8 + h * (i + 0.5); g.beginPath(); g.moveTo(L, y); g.lineTo(W - Rr, y); g.stroke(); } for (const a of [90, 270]) { g.setLineDash([4, 5]); g.beginPath(); g.moveTo(X(a), 8); g.lineTo(X(a), bot); g.stroke(); g.setLineDash([]); }
  const Y = (i, v) => 8 + h * (i + 0.5) - v * h * 0.42, P = (D, i, k, c, wd, dash) => line(g, 720, u => X(u * 360), u => Y(i, D[Math.round(u * 720)] * k), c, wd, dash); P(w.fs, 0, 0.9, '#7f8ea3', 2, [6, 5]); P(w.f, 0, 0.62, '#0b9c88', 3.4); P(w.i, 1, 0.66, '#e58900', 3.4); if (rows > 2) P(w.v, 2, w.kv / 27, '#7c3aed', 2.6);
  g.fillStyle = muted; g.textAlign = 'center'; for (const a of [0, 90, 180, 270, 360]) g.fillText(a + '°', clamp(X(a), 18, W - 20), H - 8); g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(th), 6); g.lineTo(X(th), bot); g.stroke();
}
// Spannung je nach Öffnungspunkt
function drawGap(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 52, Rr = 14, top = 14, bot = H - 40, X = e => L + (e + 20) / 70 * (W - L - Rr), Y = v => bot - v / 28 * (bot - top); g.font = `500 14px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right'; for (const v of [0, 10, 20]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v + ' kV', L - 6, Y(v) + 5); } g.textAlign = 'center'; for (const e of [-20, 0, 10, 20, 40]) g.fillText(fmt(e) + '°', X(e), bot + 20); g.fillText('Points open, degrees after neutral', (L + W) / 2, H - 4);
  line(g, 1, u => L + u * (W - L - Rr), () => Y(R.NEED), '#d6362c', 2, [6, 5]); const kv = e => R.waves({ rpm: S.rpm, e }).kv; line(g, 35, u => X(-20 + Math.round(u * 35) * 2), u => Y(kv(-20 + Math.round(u * 35) * 2)), '#7c3aed', 3.4); dot(g, X(S.e), Y(kv(S.e)), '#7c3aed', 8);
}
// Start: Spannung über der Drehzahl, mit und ohne Kupplung
function drawStart(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 50 : 56, Rr = 14, top = 12, bot = H - (small ? 30 : 40), X = r => L + (r - 60) / 740 * (W - L - Rr), Y = v => bot - v / 26 * (bot - top); g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right'; for (const v of [0, 10, 20]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v + ' kV', L - 5, Y(v) + 5); } g.textAlign = 'center'; for (const r of [200, 400, 600, 800]) g.fillText(r, clamp(X(r), 0, W - 24), bot + 20); if (!small) g.fillText('Engine rpm', (L + W) / 2, H - 4);
  line(g, 1, u => L + u * (W - L - Rr), () => Y(R.NEED), '#d6362c', 2, [6, 5]); line(g, 60, u => X(60 + u * 740), u => Y(R.startKv(60 + u * 740, false)), '#7f8ea3', 2.6, [6, 5]); line(g, 148, u => X(60 + u * 740), u => Y(R.startKv(60 + u * 740, true)), '#7a4fb8', 3.4); dot(g, X(S.irpm), Y(R.startKv(S.irpm, S.fit)), '#7a4fb8', 8);
}
// Druck im Zylinder
function drawP(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 40 : 50, Rr = 12, top = small ? 10 : 16, bot = H - (small ? 28 : 40), a0 = 270, a1 = 480, X = q => L + (q - a0) / (a1 - a0) * (W - L - Rr), G = cyc(), mx = 85, Y = v => bot - v / mx * (bot - top);
  g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of [0, 40, 80]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v, L - 6, Y(v) + 5); } g.textAlign = 'left'; g.fillText('bar', L + 4, top + 8); g.textAlign = 'center'; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(X(360), top); g.lineTo(X(360), bot); g.stroke(); g.setLineDash([]); g.fillText('TDC', X(360), bot + 20); for (const [q, t] of [[300, '−60°'], [420, '60°']]) g.fillText(t, X(q), bot + 20);
  const n = a1 - a0, N = R.cycle({ adv: 25, two: true, load: S.load }), B = R.cycle({ adv: 25, two: true, load: S.load, none: true }); line(g, n, u => X(a0 + u * n), u => Y(B.p[Math.round(a0 + u * n)]), grid, 2); line(g, n, u => X(a0 + u * n), u => Y(N.p[Math.round(a0 + u * n)]), '#7f8ea3', 2, [6, 5]); line(g, n, u => X(a0 + u * n), u => Y(Math.min(mx, G.p[Math.round(a0 + u * n)])), G.knock || G.pre ? '#d6362c' : '#e08a1c', 3.4);
  const s = 360 - S.adv; dot(g, X(s), Y(G.p[s]), '#1d6fe0', small ? 7 : 8); if (S.th >= a0 && S.th <= a1) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.th), top); g.lineTo(X(S.th), bot); g.stroke(); }
}
// Leistung über dem Zündzeitpunkt
function drawAdv(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 56, Rr = 14, top = 14, bot = H - 40, X = a => W - Rr - a / 50 * (W - L - Rr), Y = v => bot - (clamp(v, 0.7, 1.02) - 0.7) / 0.32 * (bot - top); g.font = `500 14px ${FONT}`; g.lineWidth = 1; for (let a = 0; a <= 50; a++) if (R.knocks(a, S.load, S.hot)) { g.fillStyle = 'rgba(214,54,44,.14)'; g.fillRect(X(50), top, X(a) - X(50), bot - top); break; }
  g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right'; for (const v of [0.7, 0.8, 0.9, 1]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(pc(v), L - 6, Y(v) + 5); } g.textAlign = 'center'; for (const a of [0, 10, 20, 30, 40, 50]) g.fillText(a + '°', clamp(X(a), L + 8, W - 20), bot + 20); g.fillText('Spark, degrees before top dead centre', (L + W) / 2, H - 4);
  for (const [two, c, d] of [[false, '#7f8ea3', [6, 5]], [true, '#16a34a', null]]) line(g, 50, u => X(Math.round(u * 50)), u => Y(R.power({ adv: Math.round(u * 50), two, load: S.load })), c, 3.4, d); dot(g, X(S.adv), Y(R.power(cyO({ hot: false, pre: false }))), '#1d6fe0', 8);
}
// Temperatur der Isolatorspitze über der Leistung
function drawTip(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 58 : 62, Rr = 12, top = 10, bot = H - (small ? 30 : 40), X = u => L + u * (W - L - Rr), Y = t => bot - (t - 250) / 800 * (bot - top); g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.fillStyle = 'rgba(60,64,72,.16)'; g.fillRect(L, Y(R.FOUL), W - L - Rr, bot - Y(R.FOUL)); g.fillStyle = 'rgba(214,54,44,.16)'; g.fillRect(L, top, W - L - Rr, Y(R.GLOW) - top);
  g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const t of [400, 600, 800, 1000]) { g.beginPath(); g.moveTo(L, Y(t)); g.lineTo(W - Rr, Y(t)); g.stroke(); g.fillText(t + '°', L - 6, Y(t) + 5); } g.textAlign = 'left'; if (!small) { g.fillText('fouls', L + 8, bot - 8); g.fillText('pre-ignition', L + 8, top + 18); } g.fillText('idle', L, bot + 21); g.textAlign = 'right'; g.fillText('full power', W - Rr, bot + 21); const TC = { cold: '#2f7de0', right: '#16a34a', hot: '#e8590c' }; for (const k in TC) line(g, 30, u => X(u), u => Y(R.tip(k, u)), TC[k], k === S.type ? 4 : 2, k === S.type ? null : [6, 5]); dot(g, X(S.pow), Y(R.tip(S.type, S.pow)), TC[S.type], 8);
}
// Drehzahl der letzten Sekunden, mit der Stellung des Schlüssels
function drawRpm(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 58 : 58, Rr = 12, top = 12, bot = H - (small ? 32 : 40), span = 30, end = Math.max(span, histT), X = z => L + (z - end + span) / span * (W - L - Rr), pk = R.full(S.thr), lo = small ? 0 : Math.max(0, pk - 500), hi = small ? 2400 : pk + 100, Y = v => bot - (clamp(v, lo, hi) - lo) / (hi - lo) * (bot - top), D = HIST.filter(h => h.z >= end - span), KC = { L: 'rgba(255,143,31,.22)', R: 'rgba(63,174,73,.22)', OFF: 'rgba(120,130,145,.25)' };
  g.font = `500 ${small ? 17 : 14}px ${FONT}`; for (let i = 1; i < D.length; i++) if (KC[D[i].key]) { g.fillStyle = KC[D[i].key]; g.fillRect(X(D[i - 1].z), top, X(D[i].z) - X(D[i - 1].z) + 0.6, bot - top); } g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; const st = small ? 1000 : 100; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, Y(v) + 5); }
  g.fillText('last 30 s', W - Rr, H - (small ? 9 : 12)); g.textAlign = 'left'; g.fillText('Rpm', L + 2, H - (small ? 9 : 12)); if (!small && CHK.b) line(g, 1, u => L + u * (W - L - Rr), () => Y(CHK.b - R.LIM.drop), '#d6362c', 2, [6, 5]); if (D.length > 1) { const n = D.length - 1; line(g, n, u => X(D[Math.round(u * n)].z), u => Y(D[Math.round(u * n)].rpm), '#1d6fe0', 3.4); dot(g, X(D[n].z), Y(D[n].rpm), '#1d6fe0', 7); }
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode;
  if (m === 'mag') { const w = wv(), b = R.waves({ rpm: S.rpm }).kv; setHtml($('#mgOut'), !S.on ? bad('Ignition OFF.') + ' When the points open, the current goes on through the switch to earth. No spark.' : !S.cap ? bad('Defective capacitor.') + ` The current arcs across the points. Only <b>${kvT(w.kv)}</b> are left.` : !w.ok ? bad(kvT(w.kv) + ' are not enough.') + ' The spark needs ' + kvT(w.need) + '. ' + (S.rpm < 300 ? 'The magnet turns too slowly.' : 'The points open at the wrong moment.') : (w.kv > b * 0.93 ? good('Strong spark:') : '<b>Weaker spark:</b>') + ` up to <b>${kvT(w.kv)}</b> at ${fmt(S.rpm)} rpm.`); }
  if (m === 'plug') { const s = R.plugState(S.type, S.pow), sp = R.sparks(S.dirt, 1800); setHtml($('#plOut'), (sp ? good('The spark jumps.') : bad('No spark:') + ' the voltage leaks away along the dirty insulator.') + ` The tip is at <b>${r10(R.tip(S.type, S.pow))} °C</b>. ` + (s === 'foul' ? 'Too cool: deposits do not burn off.' : s === 'glow' ? bad('It glows') + ' and can light the mixture too early.' : 'Hot enough to stay clean, cool enough not to glow.') + (S.dirt === 'worn' ? ' The wide gap needs almost twice the voltage.' : '')); }
  if (m === 'imp') { const kv = R.startKv(S.irpm, S.fit), f = -R.fireAt(S.irpm, S.fit), en = S.fit && R.engaged(S.irpm); setHtml($('#stOut'), (kv >= R.NEED ? good('Spark:') : bad('No spark:')) + ` ${kvT(kv)}, ${btdc(f)}. ` + (en ? 'The spring flicks the magnet forward at about <b>' + r10(R.snapRpm(S.irpm)) + ' rpm</b>.' : S.fit ? 'The flyweights have swung out. The coupling turns as one piece.' : S.irpm < 420 ? 'Without the coupling the magnet is too slow, and the timing is far too early for starting.' : 'Fast enough: the magneto works without help.')); }
  if (m === 'cyl') { const c = cyc(), p = R.power(cyO()); setHtml($('#tiOut'), (c.pre ? bad('Pre-ignition.') + ' A hot spot lights the mixture about ' + R.HOT + '° before top dead centre.' : c.knock ? bad('Detonation.') + ' The last part of the mixture explodes.' : S.use !== 'both' ? '<b>One plug:</b> the flame has twice the way.' : S.adv > 34 ? bad('Too early.') + ' The pressure brakes the rising piston.' : S.adv < 17 ? bad('Too late.') + ' Much heat leaves through the exhaust.' : good('Good timing.')) + ` Highest pressure <b>${fmt(c.pk)} bar</b>, ${fmt(Math.abs(c.at))}° ${c.at < 0 ? 'before' : 'after'} top dead centre. Power <b>${pc(p)}</b>.`); }
  if (m === 'eng') setHtml($('#ckOut'), SEQ.on ? '<b>' + SEQ.txt + '</b>' : !E.lit ? E.rpm > 40 ? 'The starter turns the engine.' : 'The engine is <b>stopped</b>. Set the key to START.' : S.key === 'BOTH' ? CHK.R && CHK.L ? summary() : 'Turn the key to R, back to BOTH, then to L.' : S.key === 'START' ? 'The engine runs. Release the key to BOTH.' : `Only the ${S.key === 'R' ? 'right' : 'left'} magneto should work. The rpm fell by <b>${fmt(Math.max(0, CHK.b - E.rpm))}</b>.` + (E.rough > 0.2 ? ' ' + bad('The engine shakes.') : ''));
}
function summary() { const v = R.verdict(CHK.b, CHK.R, CHK.L), d = k => fmt(Math.max(0, CHK.b - CHK[k])); return `R: <b>−${d('R')}</b>, L: <b>−${d('L')}</b> rpm. ` + (FA.on && !FA.done ? 'What do you conclude?' : v === 'ok' ? good('Within the limits.') : v === 'live' ? bad('No drop on one side: a magneto is still live.') : v === 'dead' ? bad('The engine stops on one side: that magneto is dead.') : bad('Outside the limits.')); }

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'mag') { const w = wv(), s = MG.s; if (S.view !== 'case') c = !S.on ? ['grey', 'Ignition off', 'Current goes to earth, no spark'] : s && s.u < 16 ? w.ok ? ['blue', 'Points open', 'Spark in cylinder ' + s.cyl] : ['red', 'Points open', 'Too weak: ' + kvT(w.kv)] : R.isOpen(S.th, S.e) ? ['grey', 'Points open', 'Waiting for the cam'] : ['amber', 'Points closed', 'Primary current builds up']; }
  if (m === 'imp') { const r = IM.r, u = IM.u, f = R.fireAt(S.irpm, S.fit); if (r) c = u >= f && u < f + 26 ? IM.ok ? ['green', 'Spark', 'Spark ' + btdc(-f)] : ['red', 'No spark', 'No spark: ' + kvT(IM.kv)] : r.held ? ['amber', 'Magnet held', 'Magnet held, spring wound ' + fmt(r.wind) + '°'] : r.snap ? ['green', 'Snap', 'The magnet jumps forward'] : S.fit && !R.engaged(S.irpm) ? ['blue', 'Running', 'Coupling disengaged'] : ['grey', 'Turning', 'Turning at ' + fmt(S.irpm) + ' rpm']; }
  if (m === 'cyl') { const y = cyc(), q = S.th; c = y.pre && q > y.st && q < 360 ? ['red', 'Pre-ignition', q < 360 - S.adv ? 'It burns before the spark' : 'It is already burning'] : y.knock && q > y.st + 0.6 * y.dur && q < y.st + 0.9 * y.dur + 8 ? ['red', 'Detonation', 'The rest explodes'] : q >= 360 - S.adv - 1 && q < 372 - S.adv ? ['blue', 'Spark', 'Spark ' + btdc(S.adv)] : q > y.st && q < y.st + y.dur ? ['amber', 'Burning', pc(y.b[q | 0]) + ' burnt'] : ['grey', 'Stroke', (t => t[0].toUpperCase() + t.slice(1) + ' stroke')(R.stroke(q))]; }
  if (m === 'plug') c = BURN > 0 ? ['amber', 'Burning off', 'The heat burns the soot off'] : S.dirt === 'worn' ? ['amber', 'Worn', 'Wide gap: needs ' + kvT(R.DIRT.worn.need)] : R.sparks(S.dirt, 1800) ? R.plugState(S.type, S.pow) === 'glow' ? ['red', 'Too hot', 'The tip glows'] : R.plugState(S.type, S.pow) === 'foul' ? ['amber', 'Too cool', 'The plug will foul'] : ['green', 'Spark', 'The plug works'] : ['red', 'Fouled', 'The current leaks away'];
  if (m === 'eng') c = SEQ.on ? ['blue', 'Magneto check', SEQ.txt] : EN.boom.visible || EN.hand > 0 && EN.fired ? ['red', 'Danger', 'The engine fires with the key OFF'] : EN.hand > 0 ? ['green', 'Key OFF', 'No spark, the propeller just turns'] : !E.lit ? E.rpm > 40 ? ['amber', 'Start', 'The starter turns'] : ['grey', 'Engine', 'Stopped'] : E.rough > 0.2 ? ['red', 'Rough', r10(E.rpm) + ' rpm'] : S.key === 'R' || S.key === 'L' ? [CHK.b && CHK.b - E.rpm < 12 && S.kt > 2 ? 'red' : 'amber', 'Key on ' + S.key, r10(E.rpm) + ' rpm'] : S.key === 'OFF' ? E.rpm > 900 && S.kt > 1.5 ? ['red', 'Danger', 'Key OFF, but the engine runs'] : ['grey', 'Key OFF', r10(E.rpm) + ' rpm'] : ['green', 'Key on ' + S.key, r10(E.rpm) + ' rpm'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Magnetcheck und Fehlersuche ---------- */
const CHK = { b: 0, R: 0, L: 0 }, SEQ = { on: false, t: 0, txt: '' }, STEPS = [[0, 'BOTH', 'About 1,800 rpm on BOTH'], [2.4, 'R', 'Key to R'], [6.4, 'BOTH', 'Back to BOTH'], [9.4, 'L', 'Key to L'], [13.4, 'BOTH', 'Back to BOTH'], [16, '', '']];
S.kt = 0;
function setKey(k) { if (S.key !== k) { S.key = k; S.kt = 0; } }
function startSeq() { to('eng', S.view === 'key' ? 'key' : 'back'); S.thr = 0.6; if (!E.lit) { S.key = 'BOTH'; settle(); } Object.assign(CHK, { b: 0, R: 0, L: 0 }); Object.assign(SEQ, { on: true, t: 0, k: -1 }); }
function runEng(dt) {
  if (SEQ.on) { SEQ.t += dt; let k = 0; while (k < STEPS.length - 1 && SEQ.t >= STEPS[k + 1][0]) k++; if (k !== SEQ.k) { SEQ.k = k; if (!STEPS[k][1]) SEQ.on = false; else { if (STEPS[k][1] === 'BOTH' && !E.lit) { E.lit = true; } setKey(STEPS[k][1]); SEQ.txt = STEPS[k][2]; } syncUi(); } }
  S.kt += dt; R.step(E, S, dt); if (S.key === 'START' && E.lit && S.kt > 2.2) { setKey('BOTH'); syncUi(); }
  // Ablesen: Grundwert auf BOTH, danach der tiefste ruhige Wert auf R und L
  if (S.key === 'BOTH' && E.lit && S.kt > 1.6) CHK.b = E.rpm; if ((S.key === 'R' || S.key === 'L') && CHK.b && S.kt > 0.4) CHK[S.key] = Math.max(1, E.rpm);
  histT += dt; const h = HIST[HIST.length - 1]; if (!h || histT - h.z > 0.12) { HIST.push({ z: histT, rpm: E.rpm, key: S.key }); if (HIST.length > 700) HIST.shift(); }
}
const FA = { on: false, done: false, k: '', n: 0, ok: 0, last: '' };
const FANS = [['', 'All in order', 'Ready for take-off'], ['hot', 'Live magneto', 'Broken P-lead'], ['foul', 'Fouled plug', 'One cylinder misses'], ['ret', 'Timing too late', 'On one magneto'], ['rich', 'Mixture too rich', 'Lean it, check again'], ['dead', 'Dead magneto', 'It gives no spark']];
const FWHY = { '': 'Both drops are small and smooth, and nearly equal.', hotL: 'On R nothing changed: the left magneto was not earthed.', hotR: 'On L nothing changed: the right magneto was not earthed.', foul: 'On R the engine shook and one exhaust pipe stayed dark: the lower plug of cylinder 3 does not fire.', retR: 'On R the drop was large but smooth: the right magneto fires too late.', rich: 'The drop was large on both sides, but smooth: too much fuel.', deadL: 'On L the engine died: the left magneto gives no spark.', deadR: 'On R the engine died: the right magneto gives no spark.' }, fam = f => f.replace(/[LR]$/, '');
function newCase(k) {
  const L = Object.keys(FWHY).filter(x => x !== FA.last); S.fault = k !== undefined && FWHY[k] !== undefined ? k : L[Math.floor(Math.random() * L.length)]; S.show = false; S.thr = 0.6; S.key = 'BOTH'; SEQ.on = false; Object.assign(CHK, { b: 0, R: 0, L: 0 }); Object.assign(FA, { on: true, done: false, k: S.fault, last: S.fault }); settle(); to('eng', 'back');
  $('#faBox').hidden = false; $('#faRes').hidden = true; $('#faAns').innerHTML = FANS.map(([a, t, s]) => `<button type="button" data-a="${a}">${t}<small>${s}</small></button>`).join(''); $$('#faAns button').forEach(b => b.addEventListener('click', () => answer(b.dataset.a))); changed(); syncUi();
}
function answer(a) {
  if (!FA.on || FA.done) return; FA.done = true; FA.n++; S.show = true; const f = fam(FA.k), ok = a === f; if (ok) FA.ok++; $$('#faAns button').forEach(b => { b.disabled = true; b.classList.toggle('right', b.dataset.a === f); b.classList.toggle('wrong', b.dataset.a === a && !ok); });
  const r = $('#faRes'); r.hidden = false; setHtml(r, (ok ? good('Right.') : bad('No:') + ` it was <b>${FANS.find(q => q[0] === f)[1].toLowerCase()}</b>.`) + ' ' + FWHY[FA.k]); $('#faScore').textContent = `${FA.ok} of ${FA.n} right`; changed(); syncUi();
}
$('#faBtn').addEventListener('click', () => newCase());

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') to(v);
  else if (k === 'at') { to('mag'); S.play = false; S.th = n; } else if (k === 'on') { to('mag'); S.on = n === 1; } else if (k === 'e') { to('mag'); S.e = n; S.play = false; S.th = 90 + n + 2; if (S.view === 'case') go('field'); } else if (k === 'cap') { to('mag'); S.cap = n === 1; S.play = true; } else if (k === 'slow') S.slow = n; else if (k === 'rpm') { to('mag'); S.rpm = n; }
  else if (k === 'play') S.play = n === 1;
  else if (k === 'fit') { to('imp'); S.fit = n === 1; S.play = true; } else if (k === 'irpm') { to('imp'); S.irpm = n; S.play = true; } else if (k === 'ic') { to('imp'); S.fit = true; if (!R.engaged(S.irpm)) S.irpm = 120; S.play = false; S.ic = n; }
  else if (k === 'use') { to('cyl'); S.use = v; S.play = true; S.th = 325; } else if (k === 'adv') { to('cyl'); S.adv = n; S.pre = S.hot = false; S.play = true; S.th = 300; } else if (k === 'load') { to('cyl'); S.load = n; } else if (k === 'ev') { to('cyl'); S.play = false; S.th = n; } else if (k === 'bang') { to('cyl'); S.pre = false; S.hot = true; S.adv = 40; S.load = 1; S.play = false; S.th = n; } else if (k === 'glow') { to('cyl'); S.hot = false; S.pre = true; S.play = false; S.th = n; } else if (k === 'knock') { to('cyl'); S.pre = false; S.hot = n === 1; S.adv = n === 1 ? 40 : 25; if (n === 1) S.load = 1; S.play = true; S.th = 318; } else if (k === 'pre') { to('cyl'); S.hot = false; S.pre = n === 1; S.play = true; S.th = 280; }
  else if (k === 'type') { to('plug'); S.type = v; } else if (k === 'dirt') { to('plug'); S.dirt = v; } else if (k === 'pow') { to('plug'); S.pow = n; } else if (k === 'burn') { to('plug'); if (S.dirt === 'carbon' || S.dirt === 'clean') { S.dirt = 'carbon'; S.pow = 0.85; BURN = 3.2; } }
  else if (k === 'key') { to('eng', 'back'); SEQ.on = false; setKey(v); } else if (k === 'restart') { to('eng', 'back'); SEQ.on = false; if (S.fault === 'deadL' || S.fault === 'deadR') S.fault = ''; setKey('START'); }
  else if (k === 'fault') { to('eng'); FA.on = false; SEQ.on = false; S.show = true; S.fault = v; S.thr = 0.6; const kk = v === 'hotR' || v === 'deadL' ? 'L' : v ? 'R' : 'BOTH'; S.key = 'BOTH'; settle(); CHK.b = E.rpm; CHK.R = CHK.L = 0; setKey(kk); }
  else if (k === 'seq') startSeq(); else if (k === 'case') newCase(); else if (k === 'hand') { to('eng', 'all'); SEQ.on = false; setKey('OFF'); E.lit = false; E.rpm = 0; handProp(S.fault); if (S.view !== 'all') go('all'); }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011;
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'at': return S.mode === 'mag' && !S.play && eq(S.th, +v); case 'play': return S.play === (v === '1'); case 'on': return S.on === (v === '1'); case 'cap': return S.cap === (v === '1'); case 'e': return S.e === +v; case 'slow': return S.slow === +v; case 'rpm': return S.rpm === +v;
    case 'fit': return S.fit === (v === '1'); case 'irpm': return S.irpm === +v; case 'ic': return !S.play && eq(S.ic, +v); case 'use': return S.use === v; case 'adv': return S.adv === +v && !S.pre; case 'load': return eq(S.load, +v); case 'bang': case 'glow': case 'ev': return S.mode === 'cyl' && !S.play && eq(S.th, +v); case 'knock': return cyc().knock === (v === '1'); case 'pre': return S.pre === (v === '1');
    case 'type': return S.type === v; case 'dirt': return S.dirt === v; case 'pow': return eq(S.pow, +v); case 'burn': return BURN > 0; case 'key': return S.mode === 'eng' && S.key === v; case 'fault': return S.mode === 'eng' && S.show && S.fault === v; case 'seq': return SEQ.on;
  }
  return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = {
  rp: [() => S.rpm, v => { S.rpm = v; }, v => fmt(v) + ' rpm'], ir: [() => S.irpm, v => { S.irpm = v; }, v => fmt(v) + ' rpm'], ad: [() => S.adv, v => { S.adv = v; }, v => v + '°'], ld: [() => Math.round(S.load * 100), v => { S.load = v / 100; }, v => v + ' %'], pw: [() => Math.round(S.pow * 100), v => { S.pow = v / 100; BURN = 0; }, v => v < 8 ? 'idle' : v + ' %'], th: [() => Math.round(S.thr * 100), v => { S.thr = v / 100; SEQ.on = false; CHK.b = CHK.R = CHK.L = 0; S.kt = 0; }, v => v < 4 ? 'idle' : v > 98 ? 'full' : v + ' %'], eg: [() => S.e, v => { S.e = v; }, v => fmt(v) + '°'],
};
for (const k in SL) $('#' + k + 'Sl').addEventListener('input', e => { SL[k][1](+e.target.value); changed(); syncUi(); });
const swi = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
swi('#lblBtn', v => { S.labels = v; }); swi('#htBtn', v => { S.hot = v; S.pre = false; }); swi('#prBtn', v => { S.pre = v; if (v) S.hot = false; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', TB = { mag: ['th', 0, 720, 'Magnet angle'], imp: ['ic', -90, 270, 'Crank angle'], cyl: ['th', 0, 720, 'Crank angle'] };
const togglePlay = () => { if (!TB[S.mode]) return; S.play = !S.play; syncUi(); }; $('#playBtn').addEventListener('click', togglePlay);
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S[TB[S.mode][0]] = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || !TB[S.mode]) return; const b = TB[S.mode];
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.play = false; S[b[0]] = b[1] + R.mod(S[b[0]] - b[1] + (e.key === 'ArrowRight' ? 2 : -2), b[2] - b[1]); syncUi(); e.preventDefault(); }
});
const tNow = () => { const b = TB[S.mode]; return b ? S[b[0]] : 0; }, tTxt = () => { const v = tNow(); return S.mode === 'imp' ? (u => u < 0 ? fmt(-u) + '° before' : fmt(u) + '° after')(Math.round(R.mod(v + 90, 180) - 90)) : Math.round(v) + '°'; };
function syncUi() {
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); for (const k in SL) { const v = SL[k][0](), e = $('#' + k + 'Sl'); if (+e.value !== v) e.value = v; setOut('#' + k + 'Out', SL[k][2](v)); }
  $$('#levers [data-m]').forEach(e => { e.hidden = e.dataset.m !== S.mode; }); $('#lblBtn').checked = S.labels; $('#htBtn').checked = S.hot; $('#prBtn').checked = S.pre; $('#mgBox').hidden = S.mode !== 'mag'; $('#plBox').hidden = S.mode !== 'plug'; if (!FA.on) $('#faBox').hidden = true;
  const b = TB[S.mode]; $('#timebar').hidden = !b; if (b) { tSl.min = b[1]; tSl.max = b[2]; tSl.value = tNow(); tSl.setAttribute('aria-label', b[3]); } const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { mag: 'Magneto', imp: 'Impulse coupling', cyl: 'One cylinder', plug: 'Spark plug', eng: 'Magneto check' }[S.mode]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0; off.x = off.x === null ? null : off.x; seat();
}
function buildInfo() {
  const sp = [['Magnetos per engine', '2'], ['Spark plugs per cylinder', '2'], ['Voltage', 'up to 20,000 V'], ['Points open', '10° after neutral'], ['Spark, O-320', '25° before TDC'], ['Distributor', '½ crankshaft speed'], ['Firing order', '1-3-2-4'], ['Check, Cessna 172', '1,800 rpm'], ['Largest drop', '150 rpm'], ['Largest difference', '50 rpm']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0;
function place(dt) {
  const m = S.mode; UT.value += dt; shT += dt;
  if (m === 'mag') { const cas = S.view === 'case'; MG.open.visible = !cas; MG.case.visible = cas; if (S.play) { const s = R.sparkAt(S.th, S.e).u; S.th = (S.th + dt * (s < 14 ? 11 : 52) * S.slow) % 720; } setMag(S.th, wv(), S.on, S.e, S.cap, dt); }
  if (m === 'imp') { if (S.play) { const u = R.mod(S.ic + 90, 180) - 90, en = S.fit && R.engaged(S.irpm), f = R.fireAt(S.irpm, S.fit), k = en && u > R.TRIP - 1 && u < R.TRIP + R.SNAP + 1 ? 5 : u > f && u < f + 9 ? 14 : en ? 34 : 34 + 40 * R.weights(S.irpm); S.ic += dt * k; if (S.ic >= 270) S.ic -= 360; } setImp(S.ic, S.irpm, S.fit, dt); }
  if (m === 'cyl') { const y = cyc(); if (S.play) S.th = (S.th + dt * (S.th > y.st - 8 && S.th < 415 ? 24 : 120) * S.slow) % 720; camera.updateMatrixWorld(); setCyl(S.th, y, S.use, S.load, UT.value); }
  if (m === 'plug') { if (BURN > 0) { BURN -= dt; if (BURN <= 0) { S.dirt = 'clean'; syncUi(); } } setPlug(S.type, S.dirt, S.pow, UT.value); }
  if (m === 'eng') { runEng(dt); setEng(E, S.key, S.fault, dt); }
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, TB[m] && !S.play && m === 'cyl' ? 0 : dt); updTags(); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 220) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden, m = S.mode; outs(); if (vis('mag') && m === 'mag') { drawWave($('#wvCv')); drawGap($('#egCv')); } if (vis('mag') && m === 'plug') drawTip($('#tpCv')); if (vis('start') && m === 'imp') drawStart($('#stCv')); if (vis('time') && m === 'cyl') { drawP($('#prCv')); drawAdv($('#adCv')); } if (vis('check') && m === 'eng') drawRpm($('#ckCv')); }
const hudChart = () => ({ mag: drawWave, imp: drawStart, cyl: drawP, plug: drawTip, eng: drawRpm })[S.mode];
function frame(now, dt) {
  if (!own && sizeKey() !== posed) go(S.view, !tw);                                  // Wertekarte auf oder zu, Fenster geändert: neu einpassen
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); place(dt); if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); hudChart()(hudCv, true); setOut('#tOut', tTxt()); if (document.activeElement !== tSl) tSl.value = tNow(); }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); reset({ mode: 'mag' }); setMode('mag', 'all');
Rahmen.init({ onTab: n => { if (n === 'mag' && S.mode !== 'mag' && S.mode !== 'plug') to('mag'); else if (n === 'start') to('imp'); else if (n === 'time') to('cyl'); else if (n === 'check') to('eng'); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) rechnet und zeichnet ein Bild
window.IGN3D = { S, R, CHK, SEQ, FA, EN, MG, IM, get E() { return E; }, act, go, reset, setMode, syncUi, newCase, answer, camera, controls, LESSONS, VIEWS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, run: (dt, n) => { for (let i = 0; i < n; i++) place(dt); }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
