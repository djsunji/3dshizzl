// Start: Teil wählen, Wetter und Hebel, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Fehlersuche, Bildschleife.
let uiDirty = true, lastPanel = 0;
const HIST = []; let histT = 0, histLast = -9;                                   // Verlauf: { z, rpm, mp, h }
const wT = () => S.mode === 'fly' ? S.T + 1.98 * (S.alt - E.h) / 1000 : S.T, wTd = () => S.mode === 'fly' ? Math.min(wT(), S.Td + 0.5 * (S.alt - E.h) / 1000) : Math.min(S.T, S.Td);
const FLOORFT = 600, ctl = () => ({ thr: S.thr, mix: S.mix, heat: S.heat, T: wT(), Td: wTd(), ft: S.ft, v: S.gnd ? 0 : 50, cs: S.cs, wet: S.wet, fly: S.mode === 'fly' ? (S.des ? 'des' : 'lvl') : undefined, alt: S.alt, kt: S.kt, floor: FLOORFT });
/* Motor in den eingeschwungenen Zustand bringen; das Eis bleibt, wie es ist */
function settle(o) {
  E = R.fresh(Object.assign({ h: S.mode === 'fly' ? S.alt : 0 }, o)); const c = ctl(), ice = E.ice, imp = E.imp, h = E.h; for (let i = 0; i < 260; i++) { R.step(E, c, 0.25, 5); E.ice = ice; E.imp = imp; E.h = h; E.low = false; } R.step(E, c, 0.001, 1); E.x = 0; HIST.length = 0; histT = 0; histLast = -9;
}
/* Hebel für ein gewünschtes Gemisch im jetzigen Zustand */
const PHI = { rop: R.PB, peak: 1, lop: 0.76 };
function leanTo(k) { if (k === 'rich') return 1; const c = ctl(); return R.mixFor(PHI[k], { thr: c.thr, ft: S.mode === 'fly' ? E.h : c.ft, T: c.T, Td: c.Td, heat: c.heat, rise: E.muff, ice: E.ice, imp: E.imp, v: S.mode === 'fly' ? E.v : c.v, cs: c.cs }); }
/* Alles auf Anfang. o: wie «set» einer Lektion */
const SCN = {
  cruise: { thr: 0.6, mix: 0.8, heat: 0, T: 9, Td: 7, alt: 4500, des: false }, idle: { thr: 0.08, mix: 1, heat: 0, T: 12, Td: 9, alt: 4500, des: true, kt: 75, ice: 0.5 }, idleh: { thr: 0.08, mix: 1, heat: 1, T: 12, Td: 9, alt: 4500, des: true, kt: 75 },
  high: { thr: 0.85, mix: 1, heat: 0, T: -3, Td: -22, alt: 9500, des: false }, snow: { thr: 0.65, mix: 0.9, heat: 0, T: -2, Td: -2, alt: 3500, des: false, wet: 1, imp: 0.75 },
};
const DRY = -12;                                                                  // trockener Tag: kein Eis, solange die Lektion nichts anderes will
function reset(o) {
  o = o || {}; const f = o.scn ? SCN[o.scn] : null, q = Object.assign({ thr: 0.55, mix: 1, heat: 0, T: 15, Td: DRY, ft: 2000, alt: 4500, kt: 90 }, f, f ? null : o);
  Object.assign(S, { thr: q.thr, mix: q.mix, heat: q.heat, T: q.T, Td: q.Td, ft: q.gnd ? 0 : q.ft, wet: !!q.wet, gnd: !!q.gnd, cs: !!q.cs, fast: o.fast || 1, alt: q.alt, des: !!q.des, kt: q.kt, knock: !!q.knock, scn: o.scn || '', th: 0, slow: o.slow || 1, play: true, cut: false });
  if (o.mode) S.mode = o.mode; settle({ ice: q.ice || 0, imp: q.imp || 0 }); if (o.lean) { S.mix = leanTo(o.lean); settle({ ice: q.ice || 0 }); } lastThr = S.thr; mixG = S.mix; flapG = S.heat; pumpJet = 0; FA.on = false;
}
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
function setMode(m, view) {
  S.mode = m; const fl = m === 'fly'; CARB.visible = AIR.visible = m === 'carb' || fl; ENGI.visible = m === 'eng'; CYC.visible = m === 'cyl'; if (fl) enterFly();
  const f = { carb: [2, -15.2, 0, 44, 22], fly: [2, -15.2, 0, 44, 22], eng: [0, -11.1, 0, 27, 24], cyl: [0, -16.2, -2, 16, 9] }[m]; FLOOR.put(...f); keyL.target.position.set(m === 'eng' || m === 'cyl' ? 0 : 3, m === 'cyl' ? -4 : -2, 0); keyL.position.set(-9, 15, 15); keyL.target.updateMatrixWorld();
  camera.near = fl ? 0.5 : 0.1; camera.far = fl ? 60000 : 300; controls.maxDistance = fl ? 140 : 110; controls.minDistance = fl ? 7 : 2; controls.enablePan = !fl; camera.updateProjectionMatrix(); BENCH.visible = true;
  buildViews(); go(view || defView()); changed();
}
const defView = () => ({ carb: 'all', eng: 'all', cyl: 'all', fly: 'chase' })[S.mode];
const to = m => { const a = [].concat(m); if (!a.includes(S.mode)) { const fly = S.mode === 'fly'; S.mode = a[0]; if (fly) { S.ft = Math.round(E.h / 500) * 500; S.fast = 1; S.des = false; settle({ ice: E.ice }); } setMode(a[0]); } };

/* ---------- Kameras ---------- */
const VIEWS = {
  carb: [['all', 'Way of the air', 'All'], ['carb', 'Carburettor', 'Carb'], ['throat', 'Venturi', 'Venturi'], ['plate', 'Throttle valve', 'Throttle'], ['temp', 'Temperatures', 'Temp'], ['bowl', 'Float chamber', 'Float'], ['box', 'Air box', 'Box']],
  eng: [['all', 'Whole engine', 'Engine'], ['ex', 'Exhaust side', 'Exhaust'], ['in', 'Intake pipes', 'Intake']],
  cyl: [['all', 'Whole cylinder', 'All'], ['head', 'Flame', 'Flame']],
  fly: [['chase', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['front', 'From the front', 'Front']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte, Hebeln und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), wide = !ph && W > 760, r = wide && hud ? 262 : 0, l = wide ? 80 : 0, t = ph ? 104 : wide ? 12 : hud ? 190 : 46, b = ph ? 50 : wide ? 66 : 190;
  if (S.mode === 'fly') return { W, H, w: Math.max(120, W * (ph ? 0.9 : 0.6)), h: Math.max(90, H * 0.6), x: !ph && hud ? Math.min(130, W * 0.2) : 0, y: ph ? -H * 0.06 : 0 };
  return { W, H, w: Math.max(120, W - r - l - 12), h: Math.max(90, H - t - b), x: (r - l) / 2, y: (b - t) / 2 };
}
// Hebel über die Ansichtsknöpfe setzen, auch wenn diese zweizeilig sind
const seat = () => { $('#levers').style.bottom = phone() ? '' : $('#camSeg').offsetHeight + 28 + 'px'; };
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  if (off.x === null || off.h !== F.H || off.w !== F.W) seat(); Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const m = S.mode, ph = phone();
  if (m === 'carb') return { all: () => P(1.8, -2.2, 0, -0.14, 0.14, 1, ph ? 28 : 31, 26), carb: () => P(3.0, 0, 0, -0.1, 0.1, 1, 14, 14), throat: () => P(0.2, 0.4, 0, -0.06, 0.14, 1, 7, 9.4), plate: () => P(0.2, 3.7, 0, -0.1, 0.26, 1, 6.4, 6.2), temp: () => P(0.2, -0.6, 0, -0.08, 0.1, 1, 8, 16.5), bowl: () => P(5.9, -1.2, 0, 0.06, 0.16, 1, 8.6, 9), box: () => P(ph ? 0 : 1, -9.8, 0, -0.2, 0.16, 1, 19, 9.5) }[id]();
  if (m === 'eng') return { all: () => P(0, -2.6, 0, 0.62, 0.3, 1, 21, 19), ex: () => P(0, -2.2, 5, 0.1, 0.02, 1, 13, 11.5), in: () => P(0.4, -4.2, 0, 0.45, -0.32, 1, 18, 13) }[id]();
  if (m === 'cyl') return { all: () => P(0, -4.0, 0, 0.05, 0.1, 1, 14, 24.5), head: () => P(0, -0.7, 0, 0.05, 0.12, 1, 8.2, 11) }[id]();
  return { chase: () => P(0, 0.2, 0, -1, 0.17, 0.62, 12.5, 6), side: () => P(0, 0, 0, 0.16, 0.12, 1, 11.5, 5), front: () => P(0, 0.1, 0, 1, 0.16, 0.7, 12.5, 6) }[id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView();
  S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true; seat();
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, cb = (...v) => at('carb', ...v);
label('Venturi', 'narrow: fast air, low pressure', C.air, W3(-1.5, -0.6, -0.3), cb('throat', 'carb'), 1); label('Main nozzle', '', '#b8860b', W3(0.35, -0.75, 0), cb('throat', 'carb', 'plate'), 2);
label('Throttle valve', '', '#a8743c', () => V(-1.0 * Math.cos(plateA(S.thr)), YT + 1.0 * Math.sin(plateA(S.thr)), 0), () => cb('throat', 'plate', 'carb')() && !(S.view === 'plate' && E.ice > 1.5 && S.th < 0), 2);
label('Float chamber', 'under outside air pressure', '#b8860b', W3(8.0, 1.25, -0.4), cb('throat', 'bowl', 'carb'), 3); label('Float', '', '#a8743c', W3(5.75, -0.1, -0.2), cb('bowl', 'carb'), 1); label('Needle valve', '', '#6b7784', W3(5.6, 1.9, 0), cb('bowl', 'carb'), 2); label('Main jet', '', '#a8743c', W3(3.7, -4.2, 0), cb('bowl', 'carb'), 3);
label('Mixture valve', 'moved by the red lever', '#c62228', () => V(4.05, 4.0 + CB.mixV.position.y, 0), cb('carb', 'bowl'), 1); label('Accelerator pump', '', '#6b7784', () => V(7.9, -1.9 + CB.pump.position.y, 0), cb('carb', 'bowl'), 3); label('Idle holes', '', '#b8860b', W3(2.1, 3.75, 0), cb('plate', 'carb'), 1);
label('Ice', '', '#2f86d8', W3(-1.8, 4.9, -0.3), () => cb('plate', 'throat')() && E.ice > 1.2, 1); label('Air bleed', 'mixes air into the fuel', C.air, W3(3.42, 0.6, 0), cb('throat'), 5);
label('Air filter', '', '#c98a2c', W3(-6.7, -8.0, -0.3), cb('all', 'box'), 1); label('Carb heat flap', '', '#26303f', () => V(-Math.sin(AB.flap.rotation.z) * 4.6, -13.4 + Math.cos(AB.flap.rotation.z) * 4.6, 0), cb('all', 'box'), 1); label('Heat muff', 'air is warmed at the exhaust', '#e8590c', W3(12.2, 3.2, 0), cb('all'), 1); label('Exhaust pipe', '', '#e8590c', W3(14.2, 6.2, 0), cb('all'), 2); label('Hot air hose', '', '#e8590c', W3(8.6, -9.2, 0), cb('all', 'box'), 2);
label('To the cylinders', '', C.air, W3(0, 9.0, 0), cb('all', 'temp'), 3); label('Carburettor', '', '#6b7784', W3(6.8, 2.0, 0), cb('all'), 3);
const TL = [label('Outside air', '', C.air, () => S.view === 'all' || S.view === 'box' ? V(-11, -9.0, 0) : V(-1.4, -6.6, 0), cb('all', 'box', 'temp'), 2), label('In the venturi', '', C.air, W3(-1.7, -0.5, 0), cb('temp'), 1), label('At the throttle', '', '#5b2fd0', W3(-1.6, 5.3, 0), cb('temp', 'plate'), 1), label('Hot air', '', '#e8590c', W3(3.6, -9.6, 0), () => cb('box', 'all')() && S.heat > 0.05, 2)];
const CYLN = [0, 1, 2, 3].map(i => label('Cylinder ' + (i + 1), '', '#6b7784', () => V(ECX[i][0] * 2.4, 2.9, ECX[i][1] * 6.6), at('eng', 'all', 'in', 'ex'), 2)); CYLN.forEach((o, i) => { const g = o.show; o.show = () => g() && !(S.view === 'ex' && ECX[i][1] < 0); });
label('Exhaust', 'glows with the EGT', '#e8590c', W3((1.35 - 0.45) * 2.4, -5.6, 3.0 * 2.4), at('eng', 'all', 'ex'), 1); label('EGT probe', '', '#a8743c', W3((1.35 - 0.12) * 2.4, -3.72, 3.4 * 2.4), at('eng', 'ex'), 2); label('Intake pipe', '', C.air, W3(1.71 * 2.4, -3.9, 2.3 * 2.4), at('eng', 'all', 'in'), 2); label('Carburettor', '', '#4d6078', W3(0.24, -6.2, 0.9), at('eng', 'all', 'in'), 1); label('Oil sump', '', '#6b7784', W3(-2.8, -4.2, 2.2), at('eng', 'in'), 4);
label('Fuel left over', '', '#d99a00', () => V(1.6, -2.6, 0), () => S.mode === 'cyl' && CY.now && CY.now.cy.fire && CY.now.q > 440 && CY.now.q < 640 && E.a.phi > 1.1, 1); label('Air left over', '', C.air, () => V(1.6, -2.6, 0), () => S.mode === 'cyl' && CY.now && CY.now.cy.fire && CY.now.q > 440 && CY.now.q < 640 && E.a.phi < 0.93, 1); label('Mixture in', '', C.air, W3(-6.6, 4.2, 0), at('cyl', 'all'), 2); label('Exhaust', '', '#e8590c', W3(6.6, 4.2, 0), at('cyl', 'all'), 2); label('Spark plug', '', '#6b7784', W3(0, 6.2, 0), at('cyl', 'all'), 3);
function updTags() {
  const p = E.tp; setLabel(TL[0], 'Outside air ' + degC(wT())); setLabel(TL[1], 'In the venturi ' + degC(p.ven)); setLabel(TL[2], 'At the throttle ' + degC(p.cold)); setLabel(TL[3], 'Hot air ' + degC(wT() + E.muff));
  CYLN.forEach((o, i) => setLabel(o, 'Cylinder ' + (i + 1) + ': ' + (!E.lit || E.a.pf[i] < 0.02 ? 'does not fire' : r10(E.egt4[i]) + ' °C')));
}

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const rpmTxt = () => r10(E.rpm) + ' rpm', perf = () => S.mode === 'cyl' || S.mode === 'eng';
function hudHtml() {
  const a = E.a, m = S.mode;
  if (m === 'carb') { const ice = E.blk, f = E.imp; return row('Rpm', rpmTxt(), E.rpm < 500) + (S.cs ? row('Manifold pressure', f1(a.inHg) + ' inHg') : '') + row('Air / dew point', fmt(S.T) + ' / ' + degC(Math.min(S.T, S.Td))) + row('At the throttle', degC(E.tp.cold), E.tp.cold < 0) + (f > 0.03 ? row('Filter blocked', pc(f), f > 0.5) : row('Closed by ice', pc(ice), ice > 0.25)) + row('Fuel flow', f1(a.fuel / 0.72) + ' l/h', 0, 1); }
  if (m === 'eng') return row('Altitude', fmt(S.ft) + ' ft') + row('Rpm', rpmTxt()) + row('Power', pc(E.lit ? a.load : 0)) + row('Air : fuel', ratio(a.afr)) + row('EGT', E.lit ? r10(E.egt) + ' °C' : 'cold') + row('CHT', r10(E.cht) + ' °C', E.cht > 244) + row('Fuel flow', f1(a.fuel / 0.72) + ' l/h', 0, 1);
  if (m === 'cyl') { const n = CY.now || { p: 1, t: 0, cy: {} }; const s = R.stroke(S.th); return row('Air : fuel', ratio(a.afr)) + row('Stroke', s[0].toUpperCase() + s.slice(1)) + row('Pressure', (n.p < 10 ? f1(n.p) : fmt(n.p)) + ' bar') + row('Gas', r10(n.t) + ' °C') + row('Burn time', n.cy.fire ? fmt(n.cy.dur) + '° crank' : 'does not burn', !n.cy.fire); }
  return row('Altitude', fmt(Math.round(E.h / 20) * 20) + ' ft') + row('Speed', fmt(E.v / R.KT * Math.sqrt(R.isa(E.h).rho / 1.225)) + ' kt', E.v < 36) + row('Vertical', fmt(Math.round(E.vs / 50) * 50) + ' ft/min', !S.des && E.vs < -150) + row('Rpm', rpmTxt(), E.rpm < 900 && !S.des) + row('EGT', E.lit ? r10(E.egt) + ' °C' : 'cold') + row('Air / dew point', fmt(wT()) + ' / ' + degC(wTd()));
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Temperatur auf dem Weg durch den Vergaser
function drawTemp(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 50 : 56, Rr = 14, top = 14, bot = H - (small ? 34 : 46), p = E.tp, N = ['Outside', 'Air box', 'Venturi', 'Fuel', 'Throttle'], v = [S.T, p.in, p.ven, p.mix, p.cold], hi = Math.max(30, Math.ceil((Math.max(...v) + 4) / 10) * 10), lo = Math.min(-30, Math.floor((Math.min(...v) - 2) / 10) * 10), X = i => L + 24 + i / 4 * (W - L - Rr - 56), Y = t => bot - (t - lo) / (hi - lo) * (bot - top), td = Math.min(S.T, S.Td);
  g.fillStyle = 'rgba(47,134,216,.12)'; g.fillRect(L, Y(0), W - L - Rr, bot - Y(0)); g.font = `500 ${small ? 18 : 14}px ${FONT}`; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (let t = lo; t <= hi; t += small ? 30 : 10) { g.strokeStyle = t ? grid : '#7f8ea3'; g.lineWidth = t ? 1 : 2; g.beginPath(); g.moveTo(L, Y(t)); g.lineTo(W - Rr, Y(t)); g.stroke(); g.fillText(fmt(t) + '°', L - 6, Y(t) + 5); }
  g.textAlign = 'center'; N.forEach((n, i) => { if (!small || i % 2 === 0) g.fillText(n, X(i), bot + (small ? 25 : 22)); }); line(g, 1, u => L + u * (W - L - Rr), () => Y(td), '#16a34a', 2, [7, 5]); line(g, 4, u => X(u * 4), u => Y(v[Math.round(u * 4)]), '#1d6fe0', small ? 4 : 4); v.forEach((t, i) => { dot(g, X(i), Y(t), hx(t), small ? 8 : 8); if (!small) { g.fillStyle = ink; g.font = `700 14px ${FONT}`; g.fillText(degC(t), X(i), Y(t) - 14); } });
}
// Vereisungsdiagramm (gerechnet in 05-rechnen.js), einmal gemalt
const ZC = { 4: '#d6362c', 3: '#ee8a2c', 2: '#f3cf55', 1: '#9cc7ee', 0: null }; let zoneImg = null; const IC = { L: 58, R: 14, T: 14, B: 48, t0: -20, t1: 40, d0: -25, d1: 30 };
function drawIce(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), c = small ? { L: 46, R: 10, T: 8, B: 28, t0: -20, t1: 40, d0: -25, d1: 30 } : IC, X = t => c.L + (t - c.t0) / (c.t1 - c.t0) * (W - c.L - c.R), Y = d => H - c.B - (d - c.d0) / (c.d1 - c.d0) * (H - c.T - c.B);
  if (!zoneImg) { const nx = 121, ny = 111, k = document.createElement('canvas'); k.width = nx; k.height = ny; const q = k.getContext('2d'), I = q.createImageData(nx, ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const z = R.zone(-20 + i / 2, 30 - j / 2), col = ZC[z]; if (!col) continue; const n = parseInt(col.slice(1), 16), o = (j * nx + i) * 4; I.data[o] = n >> 16; I.data[o + 1] = n >> 8 & 255; I.data[o + 2] = n & 255; I.data[o + 3] = 235; } q.putImageData(I, 0, 0); zoneImg = k; }
  g.imageSmoothingEnabled = true; g.save(); g.beginPath(); g.moveTo(X(-20), Y(-20)); g.lineTo(X(30), Y(30)); g.lineTo(X(40), Y(30)); g.lineTo(X(40), Y(-25)); g.lineTo(X(-20), Y(-25)); g.closePath(); g.clip(); g.drawImage(zoneImg, X(-20.25), Y(30.25), X(40.25) - X(-20.25), Y(-25.25) - Y(30.25)); g.restore();
  g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.lineWidth = 1; g.fillStyle = muted; g.strokeStyle = grid; g.textAlign = 'center'; for (let t = -20; t <= 40; t += small ? 20 : 10) { g.beginPath(); g.moveTo(X(t), Y(c.d0)); g.lineTo(X(t), Y(Math.min(t, 30))); g.stroke(); g.fillText(fmt(t) + '°', clamp(X(t), c.L + 8, W - 22), H - c.B + (small ? 21 : 20)); } g.textAlign = 'right'; for (let d = -20; d <= 30; d += small ? 20 : 10) { g.beginPath(); g.moveTo(X(Math.max(d, -20)), Y(d)); g.lineTo(X(40), Y(d)); g.stroke(); g.fillText(fmt(d) + '°', c.L - 6, Y(d) + 5); }
  if (!small) { g.textAlign = 'center'; g.fillText('Outside air temperature', (c.L + W) / 2, H - 8); g.save(); g.translate(15, (H - c.B) / 2); g.rotate(-Math.PI / 2); g.fillText('Dew point', 0, 0); g.restore(); } g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(-20), Y(-20)); g.lineTo(X(30), Y(30)); g.stroke(); if (!small) { g.save(); g.translate(X(3), Y(3) - 9); g.rotate(-Math.atan2(Y(0) - Y(10), X(10) - X(0))); g.fillStyle = ink; g.fillText('100 % humidity', 0, 0); g.restore(); } dot(g, X(S.T), Y(Math.min(S.T, S.Td)), '#1d5fd1', small ? 9 : 9);
}
$('#icCv').addEventListener('pointerdown', e => { const b = e.target.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 640, y = (e.clientY - b.top) / b.height * 560, c = IC, t = Math.round(c.t0 + (x - c.L) / (640 - c.L - c.R) * (c.t1 - c.t0)), d = Math.round(c.d0 + (560 - c.B - y) / (560 - c.T - c.B) * (c.d1 - c.d0)); if (t < -20 || t > 40 || d < -25 || d > 30) return; act('wx:' + t + ':' + Math.min(t, d)); });
// Drehzahl oder Ladedruck über der Zeit
function drawTrace(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), mp = S.cs && S.mode !== 'fly', L = small ? 62 : 58, Rr = 12, top = 12, bot = H - (small ? 32 : 40), span = S.fast > 5 ? 900 : S.fast > 1 ? 300 : 120, end = Math.max(span, histT), X = z => L + (z - end + span) / span * (W - L - Rr), lo = mp ? 10 : 500, hi = mp ? 30 : 2700, Y = v => bot - (clamp(v, lo, hi) - lo) / (hi - lo) * (bot - top), D = HIST.filter(h => h.z >= end - span);
  g.font = `500 ${small ? 18 : 14}px ${FONT}`; g.fillStyle = 'rgba(238,138,44,.28)'; for (let i = 1; i < D.length; i++) if (D[i].h > 0.5) g.fillRect(X(D[i - 1].z), top, X(D[i].z) - X(D[i - 1].z) + 0.6, bot - top);
  g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of mp ? [10, 20, 30] : [1000, 1500, 2000, 2500]) { if (small && v % 1000 && !mp) continue; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, Y(v) + 5); }
  g.textAlign = 'left'; g.fillText(mp ? 'Manifold pressure, inHg' : 'Rpm', L + 4, H - (small ? 9 : 14)); g.textAlign = 'right'; g.fillText('last ' + span / 60 + ' min', W - Rr, H - (small ? 9 : 14)); if (D.length > 1) { const n = D.length - 1; line(g, n, u => X(D[Math.round(u * n)].z), u => Y(mp ? D[Math.round(u * n)].mp : D[Math.round(u * n)].rpm), '#1d6fe0', small ? 4 : 3.4); const e = D[n]; dot(g, X(e.z), Y(mp ? e.mp : e.rpm), '#1d6fe0', small ? 8 : 7); }
}
// Leistung, EGT, CHT und Verbrauch über dem Gemisch, fett links
const CK = { p: '#16a34a', e: '#e8590c', c: '#7c3aed', f: '#1d6fe0' };
function drawMix(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 12 : 16, Rr = 12, top = 16, bot = H - (small ? 32 : 46), D = R.curve, f0 = D[0][0], f1_ = D[D.length - 1][0], X = f => L + (f0 - f) / (f0 - f1_) * (W - L - Rr), Y = v => bot - v * (bot - top) * 0.95, n = D.length - 1, m = Math.max(...D.map(d => d[4])), F = { p: d => (d[1] - 0.5) / 0.5, e: d => 1 + d[2] / 330, c: d => 1 - (1 - d[3]) / 0.32, f: d => 1 - (m / Math.max(0.2, d[4]) - 1) / 0.9 };
  F.f = d => clamp((m / Math.max(0.25, d[4]) - 1) / 0.9, 0, 1) * 0.9 + 0.05; g.font = `500 ${small ? 18 : 14}px ${FONT}`; for (const [f, t] of [[14.7 / 12.7, 'best power'], [1, 'peak EGT']]) { g.strokeStyle = grid; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(X(f), top); g.lineTo(X(f), bot); g.stroke(); g.setLineDash([]); if (!small) { g.fillStyle = muted; g.textAlign = f > 1.05 ? 'right' : 'left'; g.fillText(t, X(f) + (f > 1.05 ? -6 : 6), bot - 8); } }
  g.save(); g.beginPath(); g.rect(L, top - 6, W - L - Rr, bot - top + 6); g.clip(); for (const k of small ? ['p', 'e'] : ['f', 'c', 'p', 'e']) line(g, n, u => X(D[Math.round(u * n)][0]), u => Y(F[k](D[Math.round(u * n)])), CK[k], small ? 4 : k === 'f' || k === 'c' ? 2.4 : 3.6, k === 'f' ? [7, 5] : null); g.restore();
  g.fillStyle = muted; g.textAlign = 'left'; g.fillText('rich', L, bot + 24); g.textAlign = 'right'; g.fillText('lean', W - Rr, bot + 24); g.textAlign = 'center'; if (!small) for (const a of [10, 12, 15, 18, 20]) { const f = 14.7 / a; if (X(f) > L + 40 && X(f) < W - 50) g.fillText(a + ' : 1', X(f), bot + 24); }
  const f = E.a.phi; if (f > 0.05) { const q = clamp(f, f1_, f0), d = [q, R.powF(q), -R.egtDrop(q), R.chtF(q), R.powF(q) / q]; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(q), top - 4); g.lineTo(X(q), bot); g.stroke(); for (const k of small ? ['p', 'e'] : ['p', 'e', 'c']) { const y = Y(F[k](d)); if (y < bot) dot(g, X(q), y, CK[k], 8); } }
}
function drawBars(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 58, Rr = 14, top = 26, bot = H - 40, lo = 400, hi = 900, Y = t => bot - (clamp(t, lo, hi) - lo) / (hi - lo) * (bot - top); g.font = `500 14px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (let t = 400; t <= 900; t += 100) { g.beginPath(); g.moveTo(L, Y(t)); g.lineTo(W - Rr, Y(t)); g.stroke(); g.fillText(t + '°', L - 6, Y(t) + 5); }
  const w = (W - L - Rr) / 4; E.egt4.forEach((t, i) => { const x = L + w * (i + 0.5), on = E.lit && E.a.pf[i] > 0.02, f = E.a.c[i]; g.fillStyle = on ? '#e8590c' : grid; g.beginPath(); const y = on ? Y(t) : bot - 4; if (g.roundRect) g.roundRect(x - w * 0.27, y, w * 0.54, bot - y, [6, 6, 0, 0]); else g.rect(x - w * 0.27, y, w * 0.54, bot - y); g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x - w * 0.36, Y(E.egtPk)); g.lineTo(x + w * 0.36, Y(E.egtPk)); g.stroke(); g.setLineDash([]); g.fillStyle = ink; g.textAlign = 'center'; g.font = `700 14px ${FONT}`; g.fillText(on ? r10(t) + ' °C' : 'out', x, y - 8 < Y(E.egtPk) + 4 && y > Y(E.egtPk) - 4 ? Y(E.egtPk) - 8 : y - 8); g.font = `500 14px ${FONT}`; g.fillStyle = muted; g.fillText(i + 1 + (on ? f > 1.02 ? ' · rich' : f < 0.98 ? ' · lean' : ' · peak' : ''), x, bot + 22); });
}
const kn = () => S.mode === 'cyl' && E.lit && (E.deto > 0.45 || S.knock && E.a.load > 0.7);
const cyL = () => ({ f: Math.max(0.02, Math.round(E.a.phi * 50) / 50), l: Math.round(clamp(E.a.load, 0.05, 1) * 10) / 10 });
function drawP(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 40 : 50, Rr = 12, top = small ? 10 : 16, bot = H - (small ? 28 : 40), a0 = small ? 180 : 0, a1 = small ? 540 : 720, X = q => L + (q - a0) / (a1 - a0) * (W - L - Rr), Y = v => bot - v / 95 * (bot - top), q0 = cyL(), G = R.cycle(q0.l, q0.f, kn());
  g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of [0, 40, 80]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v, L - 6, Y(v) + 5); } g.textAlign = 'left'; g.fillText('bar', L + 4, top + 8);
  g.textAlign = 'center'; ['intake', 'compression', 'power', 'exhaust'].forEach((s, i) => { if (i * 180 < a0 || i * 180 >= a1) return; g.fillText(s, X(i * 180 + 90), bot + 20); if (i * 180 > a0) { g.beginPath(); g.moveTo(X(i * 180), top); g.lineTo(X(i * 180), bot); g.stroke(); } });
  const n = a1 - a0, B = R.cycle(q0.l, 1.16, false); line(g, n, u => X(a0 + u * n), u => Y(B.p[Math.round(a0 + u * n)]), '#7f8ea3', 2, [6, 5]); line(g, n, u => X(a0 + u * n), u => Y(Math.min(95, G.p[Math.round(a0 + u * n)])), kn() ? '#d6362c' : '#e08a1c', 3.4); if (S.th >= a0 && S.th <= a1) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.th), top); g.lineTo(X(S.th), bot); g.stroke(); }
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`, ZT = ['No icing expected.', 'Light icing at any power.', 'Serious icing at descent power.', 'Moderate icing at cruise power, serious icing at descent power.', 'Serious icing at any power.'];
function mixTxt() { const f = E.a.phi; return f < 0.05 ? bad('Idle cut-off.') + ' No fuel, the engine stops.' : !E.lit ? bad('The engine does not fire.') : f > 1.42 ? bad('Far too rich.') + ' Lost power, fouled spark plugs.' : f > 1.24 ? 'Rich. The extra fuel cools the engine.' : f > 1.09 ? good('Best power') + ', on the rich side of the peak.' : f > 0.95 ? good('Around peak EGT:') + ' best economy.' + (E.a.load > 0.76 ? ' ' + bad('But too lean for this power.') : '') : f > 0.82 ? 'Lean of peak. The first cylinder begins to miss.' : bad('Too lean.') + ' Rough running, power is lost.'; }
function outs() {
  const m = S.mode, a = E.a;
  if (m === 'carb') {
    setHtml($('#caOut'), !E.lit ? a.phi < 0.05 ? 'No fuel leaves the nozzle. ' + bad('The engine stops.') : bad('The engine has stopped.') : S.thr < 0.09 ? 'The fuel comes only from the <b>idle hole</b> at the edge of the valve.' : S.thr < 0.22 ? 'Both <b>idle holes</b> and a first trickle from the main nozzle.' : S.thr < 0.88 ? 'The <b>main nozzle</b> works. The air in the venturi flows at about <b>' + r10(a.vv) + ' m/s</b>.' : 'Full throttle: <b>extra fuel</b> cools the engine. The air in the venturi flows at about <b>' + r10(a.vv) + ' m/s</b>.');
    const z = R.zone(S.T, Math.min(S.T, S.Td)), c = E.tp.cold, lv = E.ir.grow > 0.0008; setHtml($('#icOut'), (z > 1 ? bad(ZT[z]) : `<b>${ZT[Math.max(0, z)]}</b>`) + ` Relative humidity ${pc(R.rh(S.T, Math.min(S.T, S.Td)))}.<br>At the throttle valve now: <b>${degC(c)}</b>. ` + (!E.lit ? bad('The engine has stopped.') : S.wet && E.imp > 0.05 && S.heat < 0.5 ? 'Wet snow closes the air filter.' : c > 0 ? E.ice > 0.2 ? 'The ice melts.' : 'Too warm for ice.' : lv ? 'Ice grows.' : 'Hardly any ice forms.'));
  }
  setHtml($('#mxTx'), mixTxt() + (E.lit ? ` <br>Air to fuel <b>${ratio(a.afr)}</b>, power <b>${pc(a.load)}</b>, fuel flow <b>${f1(a.fuel / 0.72)} l/h</b>.` : ''));
  if (m === 'fly') { const lost = E.blk; setHtml($('#flOut'), FA.on && !FA.done ? 'A case is running. Decide below.' : !E.lit ? bad('The engine has stopped.') + ' The propeller turns in the wind.' : E.imp > 0.3 ? bad('The filter is blocked by snow.') + ' Carb heat lets air in around it.' : E.ir.melt > 0 && E.ice > 0.1 ? 'The ice melts and runs through the engine as water.' : lost > 0.12 ? bad(`Ice closes ${pc(lost)} of the passage`) + ' at the throttle valve.' : S.des && S.thr < 0.3 && S.heat > 0.5 ? good('Heat on:') + ' the throttle valve stays free. Open the throttle now and then to keep the exhaust warm.' : a.phi > 1.45 ? 'The mixture is too rich for this height. Lean it.' : a.phi < 0.9 ? 'The mixture is too lean. Enrich it.' : E.ir.grow > 0.0008 ? 'Ice is starting to form.' : good('No ice.') + (S.heat > 0.5 ? ' Carb heat is on and costs power.' : '')); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode, a = E.a, quiz = FA.on && !FA.done;
  if (m === 'cyl') { const q = S.th; if (kn() && q > 350 && q < 390) c = ['red', 'Detonation', 'Detonation: the rest explodes']; else if (!E.lit || CY.now && !CY.now.cy.fire) c = ['red', 'No combustion', a.phi < 0.05 ? 'No fuel' : 'Mixture does not burn']; else if (q >= 333 && q < 346) c = ['blue', 'Spark', 'Before top dead centre']; else { const s = R.stroke(q); c = [{ intake: 'blue', compression: 'blue', power: 'amber', exhaust: 'grey' }[s], 'Stroke ' + (Math.floor(q / 180) % 4 + 1), s[0].toUpperCase() + s.slice(1)]; } }
  else if (quiz) c = ['amber', 'Find the fault', 'What is wrong?'];
  else if (!E.lit) c = ['red', 'Engine stopped', a.phi < 0.05 ? 'Engine stopped: no fuel' : 'Engine stopped: ' + (E.imp > 0.6 ? 'filter blocked' : E.blk > 0.4 ? 'iced up' : a.phi < 0.7 ? 'too lean' : 'too rich')];
  else if (E.imp > 0.12 && S.heat < 0.5) c = ['red', 'Impact ice', 'Filter ' + pc(E.imp) + ' blocked']; else if (E.ice > 0.12 && E.ir.melt > 0) c = ['amber', 'Ice melts', E.rough > 0.1 ? 'Ice melts, water in the engine' : 'Ice melts']; else if (E.blk > 0.08) c = [E.blk > 0.3 ? 'red' : 'amber', 'Throttle ice', 'Ice: ' + pc(E.blk) + ' closed'];
  else if (m === 'eng' && E.deto > 0.4) c = ['red', 'Too lean', 'Too lean: detonation']; else if (a.phi > 1.45 && S.thr > 0.25 && m !== 'carb') c = ['amber', 'Mixture', 'Mixture too rich']; else if (a.phi < 0.9) c = ['amber', 'Mixture', 'Mixture too lean']; else if (m === 'fly' && S.des && E.h < 900 && S.thr < 0.4) c = ['amber', 'Low', 'Go around: full throttle']; else if (S.heat > 0.97 && m !== 'eng') c = ['blue', 'Carb heat', 'Hot, unfiltered air']; else if (S.heat > 0.05 && m !== 'eng') c = ['amber', 'Carb heat', 'Carb heat only partly on'];
  if (!c && m === 'fly') c = ['green', 'Cessna 172', 'Engine normal']; const nr = E.lit && (m === 'fly' || m === 'carb' && c && !/Idle/.test(c[2])) ? ' · ' + (S.cs && m === 'carb' ? f1(a.inHg) + ' inHg' : rpmTxt()) : ''; if (c && nr) c = [c[0], c[1], c[2] + nr];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Fehlersuche ---------- */
const FA = { on: false, done: false, k: '', n: 0, ok: 0, last: '' };
const FANS = [['ice', 'Carburettor ice', 'Carb heat fully on'], ['rich', 'Mixture too rich', 'Lean it'], ['lean', 'Mixture too lean', 'Enrich it'], ['heat', 'Carb heat left on', 'Set it to COLD'], ['snow', 'Filter blocked by snow', 'Heat or alternate air']];
const FCASE = {
  ice: { set: () => ({ thr: 0.55, mix: 0.78, T: 8 + (FA.n % 3) * 3, Td: 6 + (FA.n % 3) * 3, alt: 3500, ice: 8 }), q: 'Cruise at 3,500 ft, clouds just above. The rpm has been falling slowly for ten minutes.', why: 'Moist air, a small spread and a slow loss of rpm: ice at the throttle valve. With heat the rpm first drops, then rises above the old value.' },
  rich: { set: () => ({ thr: 0.85, mix: 1, T: -4, Td: -24, alt: 10000, ice: 0 }), q: 'You have climbed to 10,000 ft. The engine runs without full power and smokes darkly.', why: 'The lever is still fully in. The thin air gets too much fuel. Lean until the rpm is highest.' },
  lean: { set: () => ({ thr: 0.6, mix: 0.36, T: 16, Td: -2, alt: 2000, ice: 0 }), q: 'You have descended from 9,000 ft to 2,000 ft. Now the engine runs roughly.', why: 'The lever is still set for high altitude. The dense air down here needs more fuel.' },
  heat: { set: () => ({ thr: 1, mix: 1, heat: 1, T: 27, Td: 6, alt: 3500, ice: 0, h: 1200, climb: 1 }), q: 'After a go-around the aircraft climbs badly, although the throttle is fully open.', why: 'The carb heat lever is still on HOT. Thin hot air costs power at every throttle setting.' },
  snow: { set: () => ({ thr: 0.65, mix: 0.9, T: -2, Td: -2, alt: 3500, wet: 1, imp: 0.93, ice: 0 }), q: 'Flight through wet snow at −2 °C. The power falls quickly.', why: 'Wet snow sticks to the air filter. Warm air from the muff goes around the filter. An injected engine would use alternate air.' },
};
function newCase(k) {
  const L = Object.keys(FCASE).filter(x => x !== FA.last); k = k && FCASE[k] ? k : L[Math.floor(Math.random() * L.length)]; const c = FCASE[k].set(); Object.assign(S, { mode: 'fly', thr: c.thr, mix: c.mix, heat: c.heat || 0, T: c.T, Td: c.Td, alt: c.alt, des: false, kt: 90, wet: !!c.wet, cs: false, gnd: false, fast: 1, scn: '', play: true }); settle({ ice: c.ice, imp: c.imp || 0 }); if (c.h) { E.h = c.h; E.v = 41; } E.low = false; lastThr = S.thr; mixG = S.mix; flapG = S.heat;
  Object.assign(FA, { on: true, done: false, k, last: k }); if (lastMode !== 'fly') setMode('fly', 'chase'); $('#faQ').textContent = FCASE[k].q; $('#faRes').hidden = true; $('#faBox').hidden = false;
  $('#faAns').innerHTML = FANS.map(([a, t, s]) => `<button type="button" data-a="${a}"${a === 'snow' ? ' class="wide"' : ''}>${t}<small>${s}</small></button>`).join(''); $$('#faAns button').forEach(b => b.addEventListener('click', () => answer(b.dataset.a))); changed(); syncUi();
}
function answer(a) {
  if (!FA.on || FA.done) return; FA.done = true; FA.n++; const ok = a === FA.k; if (ok) FA.ok++;
  $$('#faAns button').forEach(b => { b.disabled = true; b.classList.toggle('right', b.dataset.a === FA.k); b.classList.toggle('wrong', b.dataset.a === a && !ok); });
  if (FA.k === 'ice' || FA.k === 'snow') { S.heat = 1; S.fast = 5; } else if (FA.k === 'rich') S.mix = leanTo('rop'); else if (FA.k === 'lean') S.mix = 0.8; else S.heat = 0;
  const r = $('#faRes'); r.hidden = false; setHtml(r, (ok ? good('Right.') : bad('No:') + ` it was <b>${FANS.find(f => f[0] === FA.k)[1].toLowerCase()}</b>.`) + ' ' + FCASE[FA.k].why + ' Watch the rpm recover.'); $('#faScore').textContent = `${FA.ok} of ${FA.n} right`; changed(); syncUi();
}
$('#faBtn').addEventListener('click', () => newCase());

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const PRE = { idle: { thr: 0.02, gnd: true, view: 'plate' }, prog: { thr: 0.13, gnd: true, view: 'plate' }, cruise: { thr: 0.55, gnd: false, view: 'throat' }, full: { thr: 1, gnd: false, view: 'throat' }, cruise2: { thr: 0.46, gnd: false }, desc: { thr: 0.1, gnd: false } };

function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }

  if (k === 'thr') S.thr = n;
  else if (k === 'heat') S.heat = n;
  else if (k === 'mix') { S.mix = n; }
  else if (k === 'restart') { S.mix = 1; settle({ ice: E.ice }); }
  else if (k === 'lean') { if (!E.lit) settle({ ice: E.ice }); S.mix = leanTo(v); S.knock = false; if (S.mode === 'cyl') S.play = true; }
  else if (k === 'pre') { to('carb'); const p = PRE[v]; S.thr = p.thr; S.gnd = p.gnd; if (S.mix < 0.3) S.mix = 1; if (!E.lit || p.view) settle({ ice: p.view ? 0 : E.ice > 10 ? 0 : E.ice }); if (p.view) go(p.view); }
  else if (k === 'pump') { to('carb'); if (!E.lit || S.mix < 0.3) { S.mix = 1; settle({}); } S.thr = 0.95; lastThr = 0.12; pumpJet = 0; if (S.view !== 'carb') go('carb'); }
  else if (k === 'wx') { const q = v.split(':'); to('carb'); S.T = +q[0]; S.Td = +q[1]; S.wet = q[2] === 'wet'; S.fast = 30; if (S.thr > 0.8 || S.thr < 0.06) S.thr = 0.46; S.gnd = false; settle({}); if (S.wet) { if (S.view !== 'box' && S.view !== 'all') go('box'); } else if (S.view === 'box' || S.view === 'all' || S.view === 'bowl') go('plate'); }
  else if (k === 'clear') { S.heat = 0; settle({}); } else if (k === 'iced') { S.heat = 0; settle({ ice: n }); }
  else if (k === 'fast') S.fast = n; else if (k === 'cs') { S.cs = v === '1'; settle({ ice: E.ice }); }
  else if (k === 'mode') { to(v); if (v === 'cyl') S.play = true; } else if (k === 'alt') { S.ft = n; S.T = Math.round(15 - 1.98 * n / 1000); S.Td = S.T - 18; }
  else if (k === 'scn') { FA.on = false; const f = v === 'cruise' ? 30 : v === 'snow' ? 10 : v === 'high' ? 1 : 4; reset({ scn: v, fast: f, mode: 'fly' }); if (lastMode !== 'fly') setMode('fly', 'chase'); }
  else if (k === 'knock') { to('cyl'); S.knock = v === '1'; S.thr = 1; S.ft = 0; S.mix = 1; settle({}); if (S.knock) S.mix = leanTo('peak'); S.th = 322; S.play = true; } else if (k === 'ev') { to('cyl'); S.play = false; S.th = n; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011;
  switch (k) {
    case 'view': return S.view === v; case 'thr': return eq(S.thr, +v); case 'heat': return eq(S.heat, +v); case 'mix': return eq(S.mix, +v); case 'fast': return S.fast === +v; case 'cs': return S.cs === (v === '1'); case 'mode': return S.mode === v; case 'alt': return S.ft === +v; case 'scn': return S.mode === 'fly' && !FA.on && S.scn === v;
    case 'lean': { const f = E.a.phi; return v === 'rich' ? S.mix > 0.99 : Math.abs(f - PHI[v]) < 0.03 && S.mix < 0.99; } case 'pre': return S.mode === 'carb' && eq(S.thr, PRE[v].thr) && S.gnd === PRE[v].gnd;
    case 'wx': { const q = v.split(':'); return S.mode === 'carb' && S.T === +q[0] && S.Td === +q[1] && S.wet === (q[2] === 'wet'); } case 'knock': return kn() === (v === '1'); case 'ev': return !S.play && eq(S.th, +v);
  }
  return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#th', v => { S.thr = v / 100; }); slide('#mx', v => { if (S.mix < 0.08 && v >= 8 && !E.lit && S.mode !== 'fly') { S.mix = v / 100; settle({ ice: E.ice }); } S.mix = v / 100; S.knock = false; }); slide('#to', v => { S.T = v; S.Td = Math.min(S.Td, v); S.wet = false; }); slide('#td', v => { S.Td = v; S.T = Math.max(S.T, v); S.wet = false; }); slide('#hp', v => { S.heat = v / 100; }); slide('#ft', v => { S.ft = v; S.T = Math.round(15 - 1.98 * v / 1000); S.Td = S.T - 18; });
$('#htBtn').addEventListener('click', () => { S.heat = S.heat > 0.5 ? 0 : 1; changed(); syncUi(); });
const swi = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
swi('#lblBtn', v => { S.labels = v; }); swi('#csBtn', v => act('cs:' + (v ? 1 : 0))); swi('#knBtn', v => act('knock:' + (v ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const togglePlay = () => { if (S.mode !== 'cyl') return; S.play = !S.play; syncUi(); }; $('#playBtn').addEventListener('click', togglePlay);
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.th = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || S.mode !== 'cyl') return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.play = false; S.th = (S.th + (e.key === 'ArrowRight' ? 5 : 715)) % 720; syncUi(); e.preventDefault(); }
});
function syncUi() {
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act)));
  $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); };
  sl('#th', Math.round(S.thr * 100), S.thr < 0.04 ? 'idle' : S.thr > 0.98 ? 'full' : pc(S.thr)); sl('#mx', Math.round(S.mix * 100), S.mix < 0.08 ? 'off' : S.mix > 0.98 ? 'rich' : pc(S.mix)); sl('#to', S.T, degC(S.T)); sl('#td', S.Td, degC(S.Td)); sl('#hp', Math.round(S.heat * 100), S.heat < 0.02 ? 'COLD' : S.heat > 0.98 ? 'HOT' : pc(S.heat)); sl('#ft', S.ft, S.ft ? fmt(S.ft) + ' ft' : 'sea level');
  $('#htBtn').setAttribute('aria-pressed', S.heat > 0.5); setOut('#htOut', S.heat < 0.02 ? 'COLD' : S.heat > 0.98 ? 'HOT' : pc(S.heat)); $('#lblBtn').checked = S.labels; $('#csBtn').checked = S.cs; $('#knBtn').checked = S.knock;
  $('#baBox').hidden = S.mode === 'cyl'; $('#prBox').hidden = S.mode !== 'cyl'; setOut('#trNm', S.cs ? 'Manifold pressure' : 'Rpm');
  const cy = S.mode === 'cyl', fl = S.mode === 'fly'; $('#timebar').hidden = !cy; $('#inset').hidden = !fl || FA.on && !FA.done; if (!FA.on) $('#faBox').hidden = true; tSl.value = S.th; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { carb: 'Carburettor' + (S.fast > 1 ? ' · ' + S.fast + ' × faster' : ''), eng: 'Lycoming O-320', cyl: 'One cylinder', fly: 'Cessna 172' + (S.fast > 1 ? ' · ' + S.fast + ' × faster' : '') }[S.mode]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Chemically correct', '15 : 1'], ['Best power', '12.5 : 1'], ['Burns from', '8 : 1 to 20 : 1'], ['Cooling in the carburettor', 'more than 30 °C'], ['Icing up to', '25 °C and more'], ['Ground check', '75–100 rpm drop'], ['Heat for the check', 'at least 15 s'], ['Check in cruise', 'every 10 min'], ['Leaning in climb', 'above 3,000 ft'], ['Lycoming O-320', '160 hp, 2,700 rpm']];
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
  const m = S.mode; UT.value += dt; shT += dt; if (dt) R.step(E, ctl(), dt, m === 'cyl' || m === 'eng' ? 1 : S.fast); if (!E.a) R.step(E, ctl(), 0.001, 1);
  histT += dt * S.fast; if (histT - histLast >= Math.max(0.5, S.fast * 0.12)) { histLast = histT; HIST.push({ z: histT, rpm: E.rpm, mp: E.a.inHg, h: S.heat }); if (HIST.length > 2600) HIST.shift(); }
  const w = { thr: S.thr, mix: S.mix, heat: S.heat, T: wT(), Td: wTd(), wet: S.wet, des: S.des };
  if (m === 'carb' || m === 'fly' && !insEl.hidden) { setCarb(E, w, dt); setAir(E, w, dt); } if (m === 'fly') setFly(E, w, dt); if (m === 'eng') setEng(E, w, dt);
  if (m === 'cyl') { if (S.play) S.th = (S.th + dt * (S.th > 325 && S.th < 420 ? 34 : 120) * S.slow) % 720; camera.updateMatrixWorld(); const q = cyL(); setCyl(S.th, q.f, q.l, kn(), UT.value); }
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, m === 'cyl' && !S.play ? 0 : dt); updTags(); if (shT > 0.12 && m !== 'fly') { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) {
  if (now - lastPanel < 220) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs(); if (vis('carb') && S.mode === 'carb') drawTemp($('#tpCv')); if (vis('ice') && S.mode === 'carb') { drawIce($('#icCv')); drawTrace($('#trCv')); } if (vis('fly') && S.mode === 'fly') drawTrace($('#t2Cv')); if (vis('mix') && perf()) { drawMix($('#cuCv')); if (S.mode === 'eng') drawBars($('#baCv')); else drawP($('#prCv')); }
}
const hudChart = () => S.mode === 'eng' ? drawMix : S.mode === 'cyl' ? drawP : S.mode === 'fly' ? drawTrace : S.view === 'temp' ? drawTemp : drawTrace;
function render() {
  renderer.setViewport(0, 0, stage.clientWidth, stage.clientHeight); renderer.render(S.mode === 'fly' ? FLS : scene, camera); if (S.mode === 'fly') drawInset();
}
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); place(dt); if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); hudChart()(hudCv, true); setOut('#tOut', Math.round(S.th) + '°'); if (document.activeElement !== tSl) tSl.value = S.th; }
  render(); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); reset({ mode: 'carb' }); setMode('carb', 'all');
Rahmen.init({ onTab: n => { if (n === 'carb' && S.mode !== 'carb' || n === 'ice' && S.mode !== 'carb') { to('carb'); } if (n === 'ice'  && S.Td === DRY) act('wx:12:11'); if (n === 'ice' && S.view === 'all') go('plate'); else if (n === 'mix' && !perf()) { const fl = S.mode === 'fly'; if (!fl) { S.ft = 6000; S.T = 3; S.Td = -15; S.thr = clamp(S.thr, 0.5, 0.8); S.mix = 1; S.heat = 0; S.wet = false; S.gnd = false; E.ice = 0; } to('eng'); settle({}); } else if (n === 'fly' && S.mode !== 'fly') { act('scn:cruise'); S.fast = 10; } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.CARB3D = { S, R, FA, HIST, get E() { return E; }, act, go, reset, setMode, syncUi, newCase, answer, camera, controls, LESSONS, scene, FLS, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
