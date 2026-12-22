// Start: Teil wählen, Zeit, Kameras, Beschriftungen, Anzeigen (Triebwerksanzeige oben rechts und Kurven im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, SIM = null, cur = null, lastMode = '';
const evStr = e => e.map(x => x[0] + '-' + x[1]).join(','), evOf = s => s ? s.split(',').map(x => { const i = x.indexOf('-'); return [+x.slice(0, i), x.slice(i + 1)]; }) : [];
function resim() { SIM = S.mode === 'start' ? R.start(S.f, S.auto, S.ev, { skip: S.skip }) : S.mode === 'fly' ? R.fly(S.ff, S.ev, { ft: S.ft, ias: S.ias }) : R.oil(S.of, S.oth); const m = SIM.T; tSl.max = m; if (S.t > m) S.t = m; cur = SIM.at(S.t); changed(); }
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, SIM.T); cur = SIM.at(S.t); changed(); }
const fmtT = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

/* ---------- Teile und Kameras ---------- */
const VIEWS = {
  start: [['all', 'Whole engine', 'Engine'], ['chain', 'Starter drive', 'Drive'], ['ats', 'Starter cut open', 'Starter'], ['comb', 'Combustor', 'Burner'], ['turb', 'Turbine', 'Turbine'], ['tail', 'From behind', 'Behind']],
  fly: [['all', 'Whole engine', 'Engine'], ['out', 'From outside', 'Outside'], ['comb', 'Combustor', 'Burner'], ['turb', 'Turbine', 'Turbine'], ['fire', 'Fan compartment', 'Fire zone']],
  oil: [['all', 'Whole circuit', 'Circuit'], ['tank', 'Tank and pump', 'Tank'], ['filt', 'Filter', 'Filter'], ['brg', 'Bearing', 'Bearing'], ['cool', 'Cooler', 'Cooler']],
};
const defView = () => ({ start: 'all', fly: S.ff === 'fire' ? 'fire' : S.ff === 'surge' ? 'out' : 'all', oil: 'all' })[S.mode];
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Freie Fläche neben Anzeige, Knöpfen und Zeitleiste; das Bild rückt in ihre Mitte
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), r = ph ? 8 : Math.min(262, W * 0.42), t = ph ? Math.min(H * 0.3, S.mode === 'oil' ? 116 : 88) : 46, b = Math.min(H * 0.34, Math.max(60, H - $('#timebar').offsetTop + 10));
  return { W, H, w: Math.max(120, W - r - 12), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) { const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return; Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H); }
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  if (S.mode === 'oil') return { all: () => P(0.95, -0.25, 0, -0.05, 0.1, 1, 15.2, 9.4), tank: () => P(-4.1, -0.7, 0, 0.12, 0.12, 1, 5.4, 6.6), filt: () => P(0.35, -2.2, 0, 0.06, 0.14, 1, 4.6, 3.9), brg: () => P(4.7, 0.8, 0, -0.16, 0.12, 1, 5.6, 5.2), cool: () => P(-0.7, 2.6, 0, 0.05, 0.14, 1, 5.8, 3.8) }[id]();
  if (id === 'ats') return P(-1.3, 0.15, 0, 0.1, 0.16, 1, 12.6, 5.8);
  return { all: () => P(1.7, -0.02, 0, -0.16, 0.2, 1, 5.5, 3.0), chain: () => P(0.95, -0.2, 0.35, -0.5, -0.02, 1, 2.9, 2.9), comb: () => P(1.96, 0.0, 0.12, -0.12, 0.12, 1, 0.92, 0.86), turb: () => P(2.52, 0, 0.1, 0.2, 0.16, 1, 1.75, 1.3), tail: () => P(3.5, 0.05, 0, 0.9, 0.2, 0.75, 4.4, 3.3), out: () => P(1.5, 0.1, 0, -0.55, 0.16, 1, 7.6, 3.4), fire: () => P(0.95, -0.15, 0.6, -0.35, 0.02, 1, 3.4, 3.2) }[id]();
}
let tw = null, grp = '';
const LIT = { eng: [4.2, -1.62, [1.6, 7, 3.6]], ats: [8, -2.75, [-1.3, 14, 7]], oil: [12.5, OFLOOR, [1, 18, 8]] };
function setGroup() {
  const g = S.mode === 'oil' ? 'oil' : S.view === 'ats' ? 'ats' : 'eng', ch = g !== grp; ENG.visible = g === 'eng'; ATS.visible = g === 'ats'; OILG.visible = g === 'oil'; if (g === 'eng') setDress(S.view);
  if (ch) { const [b, y, c] = LIT[g]; FLOOR.put(c[0], y, 0, c[1], c[2]); keyL.target.position.set(c[0], 0, 0); keyL.position.set(c[0] - 7, 12, 10); keyL.target.updateMatrixWorld(); Object.assign(keyL.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: 40 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = g === 'eng' ? 0.008 : 0.03; }
  grp = g; renderer.shadowMap.needsUpdate = true; return ch;
}
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView(); S.view = id; const fresh = setGroup();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
function setMode(m, view) { S.mode = m; buildViews(); resim(); go(view || defView()); }

/* ---------- Beschriftungen ---------- */
const inV = (...v) => () => S.mode !== 'oil' && v.includes(S.view), oV = (...v) => () => S.mode === 'oil' && v.includes(S.view), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, PP = (s, r, h) => { const p = P3(s, r, h); return () => p; };
label('Fan', 'N1', '#2f7de1', W3(0.02, 0.86, 0.1), inV('all'), 2); label('High-pressure compressor', 'N2', '#1e93a0', W3(1.4, 0.26, 0), inV('all'), 2); label('Combustor', '', '#f08a24', W3(1.95, 0.36, 0), inV('all'), 1); label('Turbines', '', '#d6402c', W3(2.62, 0.5, 0), inV('all'), 2); label('Exhaust', '', '#d6402c', W3(3.6, 0.44, 0), inV('all', 'tail'), 4);
label('Air duct', 'from APU, ground cart or other engine', '#1d8bff', PP(0.27, 1.2, 10), inV('chain'), 2); label('Air starter', '', '#d8761f', PP(0.52, 1.24, 6.9), inV('chain'), 1); label('Accessory gearbox', '', '#6b7784', PP(0.78, 1.24, 8.6), inV('chain', 'fire'), 1); label('Radial shaft', '', '#e09a1c', PP(0.95, 0.66, 7.8), inV('chain'), 1); label('High-pressure rotor', 'N2', '#1e93a0', W3(1.38, 0.24, 0.05), inV('chain'), 2);
label('Start valve', '', '#c99a3c', W3(-4.7, 1.15, 0.2), inV('ats'), 1); label('Starter turbine', '', '#6b7784', W3(-1.5, 1.42, 0), inV('ats'), 1); label('Reduction gear', '', '#c99a3c', W3(0.05, 1.42, 0), inV('ats'), 2); label('Clutch', 'pawls let go when the engine is faster', '#c8282c', W3(1.2, 1.48, 0), inV('ats'), 1); label('Shear point', 'breaks if something jams', '#6b7784', W3(3.05, 0.3, 0.2), inV('ats'), 2); label('To the gearbox', '', '#6b7784', W3(4.6, 2.5, 0), inV('ats'), 3);
label('Igniter plug', 'one of two', '#7c3aed', PP(1.93, 0.4, 7), inV('comb'), 1); label('Fuel nozzles', '19', '#d8b21c', W3(1.84, 0.335, 0.05), inV('comb'), 1); label('Flame', '', '#f08a24', () => V(1.99, 0.2, 0.05), () => inV('comb')() && cur.lit, 2);
label('High-pressure turbine', 'drives N2', '#d6402c', W3(2.16, 0.29, 0.05), inV('turb'), 1); label('EGT probes', 'eight', '#d6246e', W3(2.455, 0.46, 0), inV('turb'), 1); label('Low-pressure turbine', 'drives N1', '#c9791f', W3(2.8, 0.55, 0), inV('turb'), 2);
label('Fire loops', 'A and B', '#e0364b', PP(0.77, 1.24, 9.3), inV('fire'), 1); label('Air starter', '', '#d8761f', PP(0.55, 1.24, 6.9), inV('fire'), 4); label('Fuel pump', '', '#c8282c', PP(0.93, 1.3, 8.5), inV('fire'), 3);
label('Tank', '', O_OIL, W3(-5.4, 3.35, 0), oV('all', 'tank'), 1); label('Pressure pump', '', '#6b7784', W3(-3.3, -1.1, 0.4), oV('all', 'tank'), 1); label('Relief valve', '', '#c99a3c', W3(-3.0, -3.95, 0.3), oV('all', 'tank'), 2); label('Filter', '', '#b08a3c', W3(0, -3.95, 0.4), oV('all', 'filt'), 1); label('Bypass', '', '#c99a3c', W3(0, -0.72, 0.2), oV('all', 'filt'), 2); label('Clogging pin', '', '#c8282c', W3(0.8, -1.35, 0.4), oV('filt'), 3); label('Pressure sensor', '', '#6b7784', W3(2.0, -0.38, 0.2), oV('all', 'filt'), 2);
label('Bearing', '', '#6b7784', W3(4.5, 2.3, 0.2), oV('all', 'brg'), 1); label('Oil jets', '', O_OIL, W3(4.15, 2.05, 0.4), oV('brg'), 3); label('Labyrinth seal', 'air keeps the oil in', '#49b2ff', W3(6.1, 0.35, 0.3), oV('brg'), 1); label('Chip detector', 'magnet', '#c99a3c', W3(3.0, 0.4, 0.2), oV('all', 'brg'), 2); label('Scavenge pump', 'sucks the oil back', '#6b7784', W3(1.3, 1.45, 0.4), oV('all', 'cool'), 1); label('Oil cooler', 'fuel takes the heat', '#d8b21c', W3(-1.65, 3.35, 0.2), oV('all', 'cool'), 1);
label('Leak', '', '#c8282c', W3(7.75, 0.6, 0.3), () => S.mode === 'oil' && S.of === 'leak' && S.t > R.T0, 1);

/* ---------- Triebwerksanzeige ---------- */
const ecCv = $('#ecCv'), ecT = $('#ecT'), GRN = '#3ddc84', AMB = '#ffb224', RD = '#ff5a5f', CY = '#5cc8ff';
function dial(g, x, y, r, v, max, lims, txt, name, unit, col) {
  const a = q => (-1.0 + clamp(q / max, 0, 1.02)) * Math.PI, w = 7; g.lineWidth = w; g.lineCap = 'butt'; g.strokeStyle = '#5b6b7e'; g.beginPath(); g.arc(x, y, r, a(0), a(max)); g.stroke(); for (const [f, t, c] of lims) { g.strokeStyle = c; g.lineWidth = w + 3; g.beginPath(); g.arc(x, y, r, a(f), a(t)); g.stroke(); }
  g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + r * 0.2 * Math.cos(a(v)), y + r * 0.2 * Math.sin(a(v))); g.lineTo(x + (r + 3) * Math.cos(a(v)), y + (r + 3) * Math.sin(a(v))); g.stroke();
  g.textAlign = 'right'; g.fillStyle = col; g.font = `700 32px ${FONT}`; g.fillText(txt, x + r + 6, y + 42); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 21px ${FONT}`; g.fillText(name, x - r - 2, y + 40); g.fillStyle = CY; g.font = `500 16px ${FONT}`; g.fillText(unit, x - r - 2, y + 58);
}
const egtLim = () => S.mode === 'start' ? R.L.egtStart : S.ff === 'flame' && (cur.rel || !cur.lit) ? R.L.egtAir : R.L.egtTo;
function vals() {
  const c = cur, le = egtLim();
  if (S.mode === 'oil') return [['Oil pressure', Math.round(c.ind) + ' psi', c.ind < R.L.oilMin], ['Oil temperature', tC(c.T), c.T > R.L.oilMax], ['Oil quantity', f1(c.q) + ' qt', c.q < 5], ['N2', f1(c.n2) + ' %', 0]];
  return [['N1', f1(c.n1) + ' %', 0], ['EGT', tC(Math.round(c.egt / 5) * 5), c.egt > le], ['N2', f1(c.n2) + ' %', 0], ['Fuel flow', fmt(Math.round(c.ff / 10) * 10) + ' kg/h', 0], ['Oil press.', Math.round(c.oil) + ' psi', c.lit && c.n2 > 60 && c.oil < R.L.oilMin]].concat(S.mode === 'fly' && (S.ff === 'vib' || S.ff === 'seize') || c.vib > 2 ? [['Vibration', f1(c.vib), c.vib > 5]] : []);
}
function drawEc() {
  const g = ecCv.getContext('2d'), c = cur, W = 460; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0f16'; g.fillRect(0, 0, W, 520);
  if (S.mode === 'oil') {
    dial(g, 118, 118, 84, c.ind, 100, [[0, R.L.oilMin, RD], [R.RELIEF, 100, AMB]], String(Math.round(c.ind)), 'PRESS', 'psi', c.ind < R.L.oilMin ? RD : GRN); dial(g, 340, 118, 84, c.T + 40, 220, [[180, 195, AMB], [195, 220, RD]], fmt(c.T), 'TEMP', '°C', c.T > R.L.oilTr ? RD : c.T > R.L.oilMax ? AMB : GRN);
    g.fillStyle = '#fff'; g.font = `700 21px ${FONT}`; g.textAlign = 'left'; g.fillText('QTY', 34, 226); g.strokeStyle = '#5b6b7e'; g.lineWidth = 2; g.strokeRect(96, 208, 220, 20); g.fillStyle = c.q < 5 ? AMB : GRN; g.fillRect(98, 210, 216 * clamp(c.q / 28, 0, 1), 16); g.textAlign = 'right'; g.font = `700 26px ${FONT}`; g.fillText(f1(c.q), 396, 228); g.fillStyle = CY; g.font = `500 16px ${FONT}`; g.fillText('qt', 424, 228);
  } else {
    const le = egtLim(), hot = c.egt > le; dial(g, 118, 118, 84, c.n1, 110, [[101, 110, RD]], f1(c.n1), 'N1', '%', GRN); dial(g, 340, 118, 84, c.egt, 1200, [[le, S.mode === 'start' ? le + 22 : 1200, RD]], fmt(Math.round(c.egt / 5) * 5), 'EGT', '°C', hot ? RD : c.egt > le - 40 ? AMB : GRN);
    const cell = (x, n, v, col) => { g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `600 17px ${FONT}`; g.fillText(n, x, 204); g.fillStyle = col || GRN; g.font = `700 25px ${FONT}`; g.fillText(v, x, 231); }; const lo = c.lit && c.n2 > 60 && c.oil < R.L.oilMin; cell(24, 'N2 %', f1(c.n2)); cell(134, 'FF kg/h', fmt(Math.round(c.ff / 10) * 10)); cell(252, 'OIL psi', String(Math.round(c.oil)), lo ? RD : GRN); cell(362, 'VIB', f1(c.vib), c.vib > 5 ? AMB : GRN);
  }
  // Lämpchen: was gerade offen, an oder am Brennen ist
  const lamp = (i, n, on, col) => { const x = 16 + i * 109; g.fillStyle = on ? col : '#1a222d'; g.beginPath(); g.moveTo(x + 6, 246); g.arcTo(x + 102, 246, x + 102, 278, 7); g.arcTo(x + 102, 278, x, 278, 7); g.arcTo(x, 278, x, 246, 7); g.arcTo(x, 246, x + 102, 246, 7); g.fill(); g.fillStyle = on ? '#07131f' : '#7d8da1'; g.font = `700 15.5px ${FONT}`; g.textAlign = 'center'; g.fillText(n, x + 51, 268); };
  if (S.mode === 'start') { lamp(0, 'START VLV', c.sav, CY); lamp(1, c.igB && c.ign ? 'IGN A+B' : 'IGN', c.ign, '#c9b3ff'); lamp(2, 'FUEL', c.fuel, '#ffe14a'); lamp(3, 'BURNING', c.lit, '#ff9a4a'); }
  else if (S.mode === 'fly') { lamp(0, 'FIRE', c.warn, RD); lamp(1, 'IGN A+B', c.ign, '#c9b3ff'); lamp(2, 'FUEL', c.fuel, '#ffe14a'); lamp(3, 'BURNING', c.lit, '#ff9a4a'); }
  else { lamp(0, 'LO PRESS', c.ind < R.L.oilMin, RD); lamp(1, 'HI TEMP', c.T > R.L.oilMax, AMB); lamp(2, 'CLOG', c.dp > 0.85, AMB); lamp(3, 'CHIPS', c.chip > 0.3, AMB); }
  g.save(); g.translate(0, 290); if (S.mode === 'fly' && S.ff === 'flame' && S.ev.length) envelope(g, W, 230, 1, 1); else curves(g, W, 226, 1); g.restore();
}
const tcol = () => { const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; };
// Kurven über der Zeit: links EGT, rechts Drehzahl; im Öl Druck, Temperatur und Menge
function curves(g, W, H, dark) {
  const th = dark ? { ink: '#fff', muted: '#93a3b6', grid: '#243040' } : tcol(), oil = S.mode === 'oil', Lx = 52, Rr = oil ? 16 : 46, top = 26, bot = H - 26, Tm = SIM.T, X = t => Lx + t / Tm * (W - Lx - Rr), fs = dark ? 15 : 14;
  const mE = S.mode === 'start' ? 1050 : 1200, Y = v => bot - v * (bot - top); g.font = `500 ${fs}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = th.grid; g.fillStyle = th.muted; g.textAlign = 'right';
  const rows = oil ? [0, 50, 100, 150] : S.mode === 'start' ? [0, 250, 500, 750, 1000] : [0, 400, 800, 1200], mx = oil ? 180 : mE; for (const v of rows) { g.beginPath(); g.moveTo(Lx, Y(v / mx)); g.lineTo(W - Rr, Y(v / mx)); g.stroke(); g.fillText(v, Lx - 6, Y(v / mx) + 5); }
  if (!oil) { g.textAlign = 'left'; for (const v of [0, 50, 100]) g.fillText(v, W - Rr + 6, Y(v / 110) + 5); } g.textAlign = 'center'; for (let t = 0; t <= Tm; t += Tm > 100 ? 30 : 20) g.fillText(t + ' s', clamp(X(t), Lx + 8, W - Rr - 10), H - 6);
  const lim = (v, m, c) => { g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(Lx, Y(v / m)); g.lineTo(W - Rr, Y(v / m)); g.stroke(); g.setLineDash([]); }, ln = (f, m, c) => { const tr = SIM.tr, n = tr.length; g.lineJoin = 'round'; for (const past of [0, 1]) { g.strokeStyle = c; g.globalAlpha = past ? 1 : 0.28; g.lineWidth = past ? 3.6 : 2.2; g.beginPath(); let on = false; for (let i = 0; i < n; i += 4) { const a = tr[i]; if (past && a.t > S.t) break; const x = X(a.t), y = Y(clamp(f(a) / m, 0, 1)); on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } g.stroke(); } g.globalAlpha = 1; };
  if (oil) { lim(R.L.oilMax, 180, AMB); lim(R.L.oilMin, 180, RD); ln(a => a.q * 5, 180, '#c99a3c'); ln(a => a.T, 180, '#ff7a3c'); ln(a => a.ind, 180, dark ? GRN : '#16a34a'); } else { lim(egtLim(), mE, RD); ln(a => a.n1, 110, dark ? '#b9a5ff' : '#7c3aed'); ln(a => a.n2, 110, dark ? '#5cb4ff' : '#1d6fe0'); ln(a => a.egt, mE, '#ff7a3c'); }
  g.strokeStyle = th.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), top); g.lineTo(X(S.t), bot); g.stroke();
  if (dark) { g.textAlign = 'left'; g.font = `700 15px ${FONT}`; let x = Lx; for (const [n, c] of oil ? [['Pressure', GRN], ['Temp', '#ff7a3c'], ['Quantity × 5', '#c99a3c']] : [['EGT', '#ff7a3c'], ['N2', '#5cb4ff'], ['N1', '#b9a5ff'], ['Limit', RD]]) { g.fillStyle = c; g.fillText(n, x, 15); x += g.measureText(n).width + 18; } }
}
// Bereich für das Wiederanlassen: Fahrt gegen Höhe
function envelope(g, W, H, dark) {
  const th = dark ? { ink: '#fff', muted: '#93a3b6', grid: '#243040' } : tcol(), Lx = 62, Rr = 14, top = dark ? 24 : 16, bot = H - (dark ? 24 : 36), X = k => Lx + (k - 120) / 260 * (W - Lx - Rr), Y = f => bot - f / 40000 * (bot - top); g.font = `500 14px ${FONT}`; g.strokeStyle = th.grid; g.fillStyle = th.muted; g.lineWidth = 1; g.textAlign = 'right';
  for (const f of [0, 10000, 20000, 30000]) { g.beginPath(); g.moveTo(Lx, Y(f)); g.lineTo(W - Rr, Y(f)); g.stroke(); g.fillText(f ? 'FL' + f / 100 : '0', Lx - 6, Y(f) + 5); } g.textAlign = 'center'; for (const k of [150, 200, 250, 300, 350]) g.fillText(k + (k === 350 ? ' kt' : ''), X(k), bot + 18);
  const po = (p, c, a) => { g.fillStyle = c; g.globalAlpha = a; g.beginPath(); p.forEach(([k, f], i) => i ? g.lineTo(X(k), Y(f)) : g.moveTo(X(k), Y(f))); g.closePath(); g.fill(); g.globalAlpha = 1; }; po([[170, 0], [170, 20000], [264.8, 20000], [250, 0]], '#f2a516', 0.55); po([[250, 0], [270, 27000], [350, 27000], [350, 0]], '#2fbf5b', 0.55);
  g.font = `700 14px ${FONT}`; g.fillStyle = dark ? '#fff' : th.ink; g.fillText('Starter', X(212), Y(9000)); g.fillText('Windmill', X(306), Y(12000)); g.fillStyle = '#fff'; g.strokeStyle = '#e0364b'; g.lineWidth = 5; g.beginPath(); g.arc(X(S.ias), Y(S.ft), 7, 0, TAU); g.fill(); g.stroke();
  if (dark) { g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('Relight envelope: speed and altitude', Lx, 14); }
}

/* ---------- Ansage oben links und Texte ---------- */
const callEl = $('#call');
function state() {                                                           // [Farbe, klein, gross]
  const c = cur, t = S.t;
  if (S.mode === 'start') {
    if (S.mys && !S.mys.ans) return ['blue', 'Mystery start', 'What is wrong?'];
    if (S.f === 'tail') return c.tail > 0.05 ? (c.pb ? ['red', 'FADEC without power', 'Cannot dry crank'] : c.sav ? ['amber', 'Dry crank', 'Air blows the fire out'] : ['red', 'EGT rises, no fire warning', 'Tailpipe fire']) : c.lit ? ['green', 'Before shutdown', 'Idle'] : c.sav ? ['green', 'Fire out', 'Keep cranking'] : ['grey', 'Master switch off', 'Running down'];
    if (c.egt > R.L.egtStart && !c.dmg) return ['red', 'EGT over ' + R.L.egtStart + ' °C', 'Hot start']; if (c.dmg && c.lit && S.f === 'hot') return ['red', 'Limit exceeded too long', 'Turbine damaged'];
    if (c.ph === 'abort') return ['red', 'FADEC stops the start', c.why]; if (c.ph === 'fault') return ['red', 'Start fault', 'Call maintenance']; if (c.ph === 'dry') return ['blue', S.f === 'bow' && c.bow > 0.12 ? 'Straightens the rotor' : 'No fuel, no spark', 'Dry crank']; if (c.ph === 'off') return ['grey', 'Master switch off', 'Start stopped'];
    if (S.f === 'bow' && c.vib > 2) return ['amber', 'Bent rotor', 'Vibration']; if (S.f === 'sav' && c.n2 > R.L.sav + 1) return c.air ? ['amber', 'Start valve still open', 'Starter overspeeds'] : ['green', 'Air supply off', 'Starter stops'];
    if (S.f === 'noil' && c.n2 > 58) return ['red', 'Idle reached', 'No oil pressure']; if (S.f === 'n1' && c.n2 > 34) return ['amber', 'N2 turns', 'N1 stands still']; if (S.f === 'hung' && c.lit && t > 28) return ['amber', 'N2 stops at 34 %', 'Hung start'];
    if (S.f === 'wet' && c.ph === 'fuel' && c.pud > 0.25 && c.try === 1) return ['amber', 'Fuel flows, EGT stays low', 'No light-up']; if (c.ph === 'crank') return ['blue', c.ign ? 'Ignition on' : 'Starter turns N2', c.try > 1 ? 'Attempt ' + c.try : 'Cranking']; if (c.ph === 'fuel') return ['blue', 'Fuel on', 'Waiting for light-up'];
    if (c.ph === 'accel') return c.n2 < 28 ? ['amber', 'EGT rises', 'Light-up'] : c.n2 < 46 ? ['blue', 'Turbine and starter push', 'Accelerating'] : c.sav ? ['blue', 'Turbine could do it alone', 'Self-sustaining'] : ['green', 'Starter is out', 'Runs alone']; return ['green', 'Start complete', 'Idle'];
  }
  if (S.mode === 'fly') {
    const f = S.ff; if (!c.on) return ['green', f === 'flame' ? 'FL' + Math.round(S.ft / 100) : 'Take-off thrust', 'All normal'];
    if (f === 'surge') return c.dmg && !c.clear ? ['red', 'EGT far too high', 'Turbine damaged'] : c.clear ? (c.cmd > 50 ? ['green', 'Thrust comes back', 'Surge gone'] : ['green', 'Thrust lever at idle', 'Surge stopped']) : c.cmd < 30 ? ['blue', 'Thrust lever back', 'Air flow recovers'] : ['red', 'Bangs, yaw, EGT rises', 'Compressor surge'];
    if (f === 'flame') return c.back ? ['green', 'Engine runs again', 'Idle'] : c.fail ? ['red', S.ft > 27000 ? 'Too high' : c.tOff < 28 ? 'Not ventilated for 30 s' : 'Outside the envelope', 'No relight'] : c.rel ? (c.lit ? ['amber', 'EGT rises', 'Light-up'] : ['blue', c.sav ? 'With starter air' : 'Windmilling', 'Relight attempt']) : c.off ? ['blue', 'Master off, ' + Math.min(30, Math.round(c.tOff)) + ' of 30 s', 'Ventilating'] : ['red', 'N1, N2 and EGT fall', 'Flame-out'];
    if (f === 'egt') return c.egt > R.L.egtTo ? ['red', 'Limit ' + fmt(R.L.egtTo) + ' °C', c.dmg ? 'Turbine damaged' : 'EGT over limit'] : c.cmd < 80 ? ['green', 'Thrust reduced', 'EGT in limits'] : ['amber', 'Worn turbine', 'EGT rises'];
    if (f === 'vib') return c.vib > 5 ? ['amber', 'Damaged fan blade', 'High vibration'] : ['green', 'Thrust reduced', 'Vibration falls'];
    if (f === 'seize') return c.stuck ? ['red', 'N2 at zero', 'Engine seized'] : c.off ? ['green', 'Shut down in time', 'Windmilling'] : c.oil < R.L.oilMin ? ['red', 'Oil pressure gone, oil hot', 'Bearing fails'] : ['amber', 'Oil pressure falls', 'Bearing trouble'];
    if (c.out) return ['green', 'Warning goes out', 'Fire out']; if ((c.ag1 || c.ag2) && c.agT < 5) return c.agOk ? ['blue', 'Agent discharged', 'Extinguishing'] : ['amber', 'Too much air flow', 'Agent blown away']; if (c.pb) return ['amber', c.n1 < 24 ? 'N1 low enough' : 'Let N1 run down', 'Engine isolated']; if (c.warn) return ['red', 'Loops A and B', 'Engine fire']; return ['amber', 'One loop only', 'Heat detected'];
  }
  const k = t > R.T0 + 1.5; if (S.of === 'cold') return c.rel > 0.15 ? ['blue', 'Thick oil at ' + tC(c.T), 'Relief valve open'] : ['green', c.T < 19 ? 'Below 19 °C: no take-off' : 'Warm enough for take-off', 'Oil warms up']; if (!k || S.of === 'ok') return ['green', 'Oil system', 'Normal'];
  return { pump: c.ind < R.L.oilMin ? ['red', 'Pressure pump failed', 'Low oil pressure'] : ['amber', 'Pressure pump', 'Pressure falls'], leak: c.ind < R.L.oilMin ? ['red', 'Tank empty', 'Low oil pressure'] : ['amber', 'Leak', 'Quantity falls'], clog: c.by > 0.3 ? ['amber', 'Bypass open', 'Unfiltered oil'] : ['amber', 'Filter', 'Clogging up'], brg: c.T > R.L.oilMax ? ['red', 'Bearing fails', 'Oil too hot'] : ['amber', 'Bearing', 'Temperature rises'], cool: c.T > R.L.oilMax ? ['red', 'Cooler', 'Oil too hot'] : ['amber', 'Cooler bypassed', 'Temperature rises'], fuel: ['amber', 'Fuel in the oil', 'Quantity rises'], gauge: ['amber', 'Other values normal', 'Only the sensor'] }[S.of];
}
function updCall() { const c = state(), key = c.join('|'); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`; }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const NOTE = { fuel: 'Fuel on', light: 'Light-up', ignoff: 'Ignition off', cut: 'Start valve closes', idle: 'Idle', abort: 'FADEC cuts fuel and spark', retry: 'Next attempt', fault: 'Start fault', off: 'Master switch off', crank: 'Dry crank', nocrank: 'Dry crank not possible', pb: 'Fire pushbutton', bleed: 'Starter air off', out: 'Fire out', over: 'EGT limit exceeded', bowok: 'Rotor straight', up: 'Thrust lever forward', red: 'Thrust reduced', clear: 'Surge stopped', relight: 'Relight attempt', back: 'Engine at idle', norelight: 'No relight', stuck: 'Engine seized', ag1: 'Agent 1', ag2: 'Agent 2' };
function outs() {
  const c = cur, m = S.mode; if (m === 'oil') { const o = S.of; setHtml($('#oiOut'), { ok: `${Math.round(c.ind)} psi, ${tC(c.T)}. ${good('All in the green.')}`, cold: 'Cold oil is thick. The pump builds up a high pressure and the relief valve lets part of it back.', pump: 'Pressure at zero, quantity unchanged. The bearings get no oil.', leak: 'Quantity first, then pressure, then temperature.', clog: 'The filter is full of dirt. The bypass opens: dirty oil is better than none.', brg: 'Hot oil, chips on the magnet. Pressure still in limits.', cool: 'The oil is no longer cooled. No chips, quantity normal.', fuel: 'Fuel leaks into the oil inside the cooler. Quantity rises, the oil gets thin.', gauge: 'Pressure reads zero, but temperature and quantity do not move. Look at both before you decide.' }[o]); }
  if (m !== 'oil') setHtml($(m === 'start' ? '#stLog' : '#flLog'), S.mys && !S.mys.ans ? '' : SIM.notes.filter(n => n[0] <= S.t + 0.01 && (NOTE[n[1]] || n[1] === 'fault')).map(n => `<button type="button" class="ev" data-jump="${n[0]}"><span>${fmtT(n[0])}</span><b>${n[1] === 'fault' && m === 'fly' ? 'Failure begins' : n[1] === 'idle' && m === 'fly' ? 'Thrust lever idle' : NOTE[n[1]]}</b>${n[2] && (n[1] === 'abort' || n[1] === 'retry') ? `<small>${n[1] === 'retry' ? 'Attempt ' + n[2] : n[2]}</small>` : n[2] === 'blown' ? '<small>Blown away: N1 still too high</small>' : ''}</button>`).join('') || '<p class="scrcap">Nothing has happened yet.</p>');
  if (m === 'start') setHtml($('#stOut'), S.mys && !S.mys.ans ? 'Read the gauges. Watch N2, N1, EGT and oil pressure.' : { ok: 'N2 rises, light-up, EGT peaks and falls again.', hot: S.auto ? 'Too much fuel. The FADEC stops before the limit and tries again.' : 'Too much fuel. EGT shoots up. Nobody but you can stop it.', hung: 'Weak starter air. N2 stops far below idle while EGT stays high.', wet: S.auto ? 'Igniter A does not spark. The FADEC dries the engine and uses both.' : 'No spark. Fuel collects in the engine.', n1: 'N2 rises, but the low-pressure rotor does not turn.', sav: 'The start valve does not close. The engine runs, the starter spins too fast.', noil: 'Everything looks normal, but the oil pressure stays at zero.', tail: 'After shutdown, leftover fuel burns in the exhaust.', bow: S.skip ? 'Started at once with a bent rotor.' : 'Restart soon after landing. The FADEC cranks the engine first.' }[S.f]);
  if (m === 'fly') setHtml($('#flOut'), { ok: 'Take-off thrust, all normal.', surge: c.clear ? good('Surge stopped.') + ' Move the lever forward slowly.' : 'The flow in the compressor breaks down again and again.', flame: `FL${Math.round(S.ft / 100)}, ${Math.round(S.ias)} kt: ` + ({ wind: good('windmill relight possible'), star: 'only with the starter', '': bad('outside the envelope') })[R.relight(S.ft, S.ias)] + '.', egt: 'A worn turbine needs more fuel for the same thrust.', vib: 'A bird has bent a fan blade.', seize: 'A bearing runs dry.', fire: c.pb && !c.ag1 && !c.out ? (c.n1 < 24 ? 'N1 has run down. Now the agent stays in the compartment.' : 'Wait about 10 seconds, so that N1 runs down.') : 'Lever idle, master off, fire pushbutton, agent.' }[S.ff]);
}
function panels(now) { if (now - lastPanel < 220) return; lastPanel = now; outs(); const vis = n => !$('[data-panel=' + n + ']').hidden, big = (id, f) => { const cvs = $(id), g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); f(g, cvs.width, cvs.height); }; if ($('#leCv')) big('#leCv', (g, w, h) => { g.fillStyle = '#0a0f16'; g.fillRect(0, 0, w, h); g.translate(0, 6); if (S.mode === 'fly' && S.ff === 'flame' && S.ev.length) envelope(g, w, h - 8, 1, 1); else curves(g, w, h - 8, 1); }); if (vis('start') && S.mode === 'start') big('#stCv', curves); if (vis('oil') && S.mode === 'oil') big('#oiCv', curves); if (vis('fly') && S.mode === 'fly') { big('#flCv', curves); if (S.ff === 'flame') big('#enCv', envelope); } }

/* ---------- Handeln ---------- */
function evNow(a) { S.ev = S.ev.filter(e => e[0] < S.t).concat([[+(S.t + 0.05).toFixed(2), a]]); resim(); S.play = true; }
function runStart(f, auto, ev, skip) { S.f = f; S.auto = auto; S.ev = ev || []; S.skip = !!skip; S.mys = null; S.k = 2; S.t = 0; S.play = true; if (S.mode !== 'start') setMode('start'); else resim(); }
function runFly(f, ev) { const v = S.view, was = S.mode; S.ff = f; S.ev = ev || []; S.t = 0; S.k = f === 'flame' ? 3 : 1; S.play = true; S.mode = 'fly'; if (was !== 'fly') setMode('fly'); else { resim(); if (f === 'fire' || v === 'fire') go(defView()); } }
function runOil(f, th) { S.of = f; if (th !== undefined) S.oth = th; if (f === 'cold') S.oth = 0; S.t = 0; S.k = 2; S.play = true; if (S.mode !== 'oil') setMode('oil'); else resim(); }
const MYS = ['hot', 'hung', 'wet', 'n1', 'noil', 'sav', 'ok'];
function act(c) {
  const p = c.split(':'), k = p[0], v = p[1];
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = +v === 0; }
  else if (k === 'start') runStart(v, p[2] !== '0', evOf(p[3]), p[4]);
  else if (k === 'fly') runFly(v, evOf(p[2]));
  else if (k === 'rel') { S.ft = +v; S.ias = +p[2]; runFly('flame', evOf('12-off,43-' + (p[3] || 'wind'))); }
  else if (k === 'env') { S.ft = +v; S.ias = +p[2]; if (S.mode !== 'fly' || S.ff !== 'flame') runFly('flame', []); else resim(); }
  else if (k === 'oil') runOil(v, p[2] === undefined ? undefined : +p[2]);
  else if (k === 'auto') { S.auto = v === '1'; if (S.mode === 'start') runStart(S.f, S.auto, []); }
  else if (k === 'ev') evNow(v);
  else if (k === 'mys') { const last = S.mys && S.mys.f; let f; do f = MYS[Math.floor(Math.random() * MYS.length)]; while (f === last); runStart(f, false, []); S.mys = { f, ans: '' }; }
  else if (k === 'ans' && S.mys) { S.mys.ans = v; }
  changed(); syncUi();
}
function isActive(c) {
  const p = c.split(':'), k = p[0], v = p[1], evs = (S.ev || []).map(e => e[1]).join(), e2 = s => evOf(s).map(e => e[1]).join();
  switch (k) {
    case 'view': return S.view === v; case 'start': return S.mode === 'start' && !S.mys && S.f === v && (S.f === 'tail' || S.f === 'bow' || S.auto === (p[2] !== '0')) && evs === e2(p[3]) && S.skip === !!p[4]; case 'fly': return S.mode === 'fly' && S.ff === v && evs === e2(p[2]);
    case 'rel': return S.mode === 'fly' && S.ff === 'flame' && S.ft === +v && S.ias === +p[2] && evs === 'off,' + (p[3] || 'wind'); case 'env': return S.ft === +v && S.ias === +p[2]; case 'oil': return S.mode === 'oil' && S.of === v && (p[2] === undefined || Math.abs(S.oth - p[2]) < 0.01); case 'auto': return S.auto === (v === '1'); case 'ev': return evs.split(',').includes(v); case 'ans': return !!S.mys && S.mys.ans === v; case 'mys': return !!S.mys && !S.mys.ans;
  }
  return false;
}
const FN = { hot: 'Hot start', hung: 'Hung start', wet: 'No light-up', n1: 'No N1 rotation', noil: 'No oil pressure', sav: 'Start valve open', ok: 'Normal start' }, WHY = { hot: 'EGT shot past 750 °C right after light-up.', hung: 'Light-up came, but N2 stopped near 34 % and EGT stayed high.', wet: 'Fuel flowed, but EGT never rose.', n1: 'N2 and EGT rose, N1 stayed at zero.', noil: 'The engine reached idle with zero oil pressure.', sav: 'The START VLV light stayed on above 63 % N2.', ok: 'All values followed the normal order.' };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
document.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) { S.play = false; setTime(+b.dataset.jump); syncUi(); } });
const slide = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#thSl', v => { S.oth = v / 100; if (S.mode === 'oil') resim(); }); slide('#ftSl', v => act('env:' + v + ':' + S.ias)); slide('#iaSl', v => act('env:' + S.ft + ':' + v));
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
const toggle = () => { if (S.t >= SIM.T - 0.01 && !S.play) setTime(0); S.play = !S.play; syncUi(); };
$('#playBtn').addEventListener('click', toggle); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); }); $('#spBtn').addEventListener('click', () => { S.k = { 1: 2, 2: 4, 3: 1, 4: 1 }[S.k]; syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; }); document.addEventListener('keydown', e => { if (e.target.matches('input,textarea,button')) return; if (e.key === ' ') { e.preventDefault(); toggle(); } });
cv.addEventListener('pointerdown', () => { tw = null; $('#hint').classList.add('gone'); }); cv.addEventListener('wheel', () => { tw = null; }, { passive: true });
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function syncUi() {
  $$('[data-act]').forEach(b => { b.setAttribute('aria-pressed', isActive(b.dataset.act) ? 'true' : 'false'); }); const pb = $('#playBtn'); setHtml(pb, S.play ? PAUSE : PLAY); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spBtn').textContent = S.k + '×';
  const st = S.mode === 'start', fl = S.mode === 'fly', dis = (s, d) => $$(s).forEach(b => { b.disabled = d; }); $('#thSl').value = S.oth * 100; $('#thOut').textContent = S.oth < 0.02 ? 'Idle' : S.oth > 0.98 ? 'Take-off' : Math.round(S.oth * 100) + ' %'; $('#thSl').disabled = S.of === 'cold'; $('#ftSl').value = S.ft; $('#iaSl').value = S.ias; $('#ftOut').textContent = 'FL' + Math.round(S.ft / 100); $('#iaOut').textContent = Math.round(S.ias) + ' kt'; $('#reBox').hidden = S.ff !== 'flame'; $('#autoRow').hidden = S.f === 'tail' || S.f === 'bow'; $$('#stAct [data-act="ev:bleed"]').forEach(b => { b.hidden = S.f !== 'sav' || !!S.mys; }); $$('#stAct [data-act="ev:pb"]').forEach(b => { b.hidden = S.f !== 'tail'; });
  const F = { surge: ['idle', 'up', 'off'], flame: ['off', 'wind', 'star'], egt: ['red', 'idle'], vib: ['idle', 'off'], seize: ['idle', 'off'], fire: ['idle', 'off', 'pb', 'ag1', 'ag2'], ok: ['idle', 'up'] }[S.ff]; $$('#flAct [data-act]').forEach(b => { b.hidden = !F.includes(b.dataset.act.slice(3)); });
  const mq = $('#myBox'); mq.hidden = !S.mys; $('#stTell').hidden = !!S.mys && !S.mys.ans; if (S.mys) { dis('#myBox [data-act]', !!S.mys.ans); setHtml($('#myOut'), S.mys.ans ? (S.mys.ans === S.mys.f ? good('Right: ' + FN[S.mys.f] + '.') : bad('No, it was: ' + FN[S.mys.f] + '.')) + ' ' + WHY[S.mys.f] : 'Which start is this?'); }
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['EGT limit, ground start', '750 °C'], ['EGT limit, start in flight', '875 °C'], ['EGT limit, take-off', '1,060 °C'], ['Ignition off', '55 % N2'], ['Start valve closes', '63 % N2'], ['Dry cranking up to', '30 % N2'], ['No light-up: stop after', '15 s'], ['Oil pressure at idle', 'min. 17.4 psi'], ['Oil temperature', 'max. 140 °C'], ['Starter', '3 cycles, then 15 min']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && SIM) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let wall = 0, shT = 0, lastUi = 0, hold = false, last = performance.now();
function frame(now, dt) {
  if (S.play) { S.t += dt * S.k; if (S.t >= SIM.T) { S.t = SIM.T; S.play = false; syncUi(); } } cur = SIM.at(S.t); const run = S.play ? dt : 0; wall += dt; shT += dt;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); if (grp === 'oil') placeOil(cur, S.of, run); else if (grp === 'ats') placeStarter(cur, run); else { placeEngine(cur, run, S.play ? wall : 0); placeFlames(cur); }
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, run); camera.updateMatrixWorld(); if (grp === 'eng') stepVols(wall);
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; if (phone()) setHtml(ecT, vals().map(([n, v, b]) => `<tr><td>${n}</td><td class="${b ? 'bad' : ''}">${v}</td></tr>`).join('')); else drawEc(); const o = fmtT(S.t); if ($('#tOut').textContent !== o) $('#tOut').textContent = o; if (document.activeElement !== tSl) tSl.value = S.t; }
  if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; } renderer.render(scene, camera); updLabels(); updCall(); panels(now);
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
if (phone()) for (const id of ['#stCv', '#oiCv', '#flCv', '#enCv']) { const c = $(id); c.width = 430; c.height = 260; } // Schrift am Handy lesbar
buildLessons(); buildInfo(); applyTheme(); setMode('start', 'all'); S.play = true;
Rahmen.init({ onTab: n => { if (n === 'start' && S.mode !== 'start') runStart(S.f, S.auto, []); else if (n === 'oil' && S.mode !== 'oil') runOil(S.of); else if (n === 'fly' && S.mode !== 'fly') runFly(S.ff, []); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 7000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.START3D = { S, R, act, go, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, state, get cur() { return cur; }, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
