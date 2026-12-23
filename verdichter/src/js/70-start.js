// Start: Teil wählen, Verdichter rechnen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, simT = 0; const TR = [];
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { row: makeRow, bld: makeBlade, cell: makeRing, eng: makeEng, rad: makeRadial };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { row: [0, -0.62, 24, 18], bld: [0, -4.4, 16, 14], cell: [0, -5.6, 16, 9], eng: [8.6, -9.2, 42, 20], rad: [0, -4.9, 24, 12] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; buildViews(); slider(); place(0); snap = performance.now() + 600; go(view || VIEWS[m][0][0]); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  row: [['all', 'Whole stage', 'Stage'], ['tri', 'Triangles', 'Arrows'], ['inc', 'On the blade', 'Blade'], ['rot', 'Rotor', 'Rotor'], ['sta', 'Stator', 'Stator'], ['top', 'From above', 'Top']],
  bld: [['all', 'Whole blade', 'Blade'], ['tip', 'From the tip', 'Tip'], ['front', 'From the front', 'Front']],
  cell: [['all', 'Whole ring', 'Ring'], ['close', 'Edge of the cell', 'Close'], ['front', 'Straight on', 'Front']],
  eng: [['hpc', 'High-pressure compressor', 'HPC'], ['front', 'First stages', 'Front'], ['rear', 'Last stages', 'Rear'], ['bleed', 'Bleed valve', 'Bleed'], ['all', 'Whole core', 'Core'], ['surge', 'Whole engine', 'Engine']],
  rad: [['cmp', 'Side by side', 'Both'], ['rad', 'Centrifugal', 'Centr.'], ['cut', 'Diffuser', 'Diffuser'], ['axl', 'Axial', 'Axial'], ['front', 'Frontal area', 'Front']],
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
    row: { all: () => P(0, 0.6, 0.2, 0.0, 1, 0.78, 14.6, 9.6), tri: () => P(-0.1, 1.6, -0.6, 0, 1, 0.5, 11.0, 7.2), inc: () => P(-0.4, 0.8, -0.1, -0.05, 1, 0.42, 7.6, 6.2), rot: () => P(0, 0.7, 0, -0.1, 1, 0.8, 6.8, 5.6), sta: () => P(4.2, 0.7, 0, 0.1, 1, 0.8, 6.8, 5.6), top: () => P(0, 0, 0, 0, 1, 0.02, 14.2, 10.4) },
    bld: { all: () => P(-0.7, 0.3, -0.4, -0.75, 0.42, 1, 8.6, 9.0), tip: () => P(-0.5, 1.6, -0.6, -0.25, 1, 0.42, 7.2, 6.2), front: () => P(-0.5, 0.3, -0.3, -1, 0.16, 0.3, 8.0, 8.8) },
    cell: { all: () => P(0, 0, 0, -0.34, 0.16, 1, 10.6, 10.4), close: () => P(0, 2.2, 0.3, -0.25, 0.45, 1, 6.4, 5.2), front: () => P(0, 0, 0, 0, 0.02, 1, 10.2, 10.2) },
    eng: { hpc: () => P(8.75, 1.15, 0, -0.08, 0.16, 1, 6.2, 6.5), front: () => P(7.75, 1.7, 0, -0.12, 0.2, 1, 3.1, 2.9), rear: () => P(9.8, 1.5, 0, 0.14, 0.2, 1, 3.0, 2.6), bleed: () => P(8.7, 1.8, 0, 0.12, 0.2, 1, 4.8, 3.6), all: () => P(8.6, 0.4, 0, -0.12, 0.16, 1, 21, 9.5), surge: () => P(9.0, 0.2, 0, -0.28, 0.2, 1, 30, 14) },
    rad: { cmp: () => P(-0.15, 0, 0, -0.14, 0.14, 1, 14.8, 8.4), rad: () => P(-4.7, 0, 0, -0.42, 0.14, 1, 8.0, 8.4), cut: () => P(-3.9, 2.4, 0.2, -0.3, 0.3, 1, 4.0, 3.6), axl: () => P(3.9, 0, 0, -0.3, 0.2, 1, 9.0, 4.6), front: () => P(0.2, 0, 0, -1, 0.14, 0.9, 13.0, 8.6) },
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
const E3 = (s, r, h) => { const p = P3(s, r, h).multiplyScalar(KE); return [p.x, p.y, p.z]; }, riding = () => B.row && B.row.ride > 0.98;
L0('row', ['all', 'top', 'tri'], 'Guide vanes', 'stand still', KC.sta, [-4.4, 1.6, -4.0], 2); L0('row', ['all', 'top', 'rot', 'inc', 'tri'], 'Rotor', 'turns', KC.rot, () => S.view === 'all' || S.view === 'top' || S.view === 'tri' ? RL1 : RL2, 2); L0('row', ['all', 'top', 'sta', 'tri'], 'Stator', 'stands still', KC.sta, () => S.view === 'sta' ? RL4 : RL3, 2);
const RL1 = V(0, 1.6, -4.0), RL2 = V(0.6, 1.6, -2.1), RL3 = V(4.2, 1.6, -4.0), RL4 = V(4.2, 1.6, -2.1), LV = V(), mid = k => () => LV.copy(B.row.mid[k] || RL1);
L0('row', ['all', 'top', 'tri'], 'Real path', 'c', KC.c, mid('c1'), 1, () => S.tri); L0('row', ['all', 'top', 'tri'], 'Blade speed', 'u', KC.u, mid('u1'), 1, () => S.tri); L0('row', ['all', 'top', 'tri'], 'Seen by the blade', 'w', KC.w, mid('w1'), 1, () => S.tri); L0('row', ['tri'], 'Real path', 'c, behind the rotor', KC.c, mid('c2'), 3, () => S.tri); L0('row', ['tri'], 'Seen by the blade', 'w, behind the rotor', KC.w, mid('w2'), 3, () => S.tri);
const angL = L0('row', ['inc', 'rot', 'all'], 'Angle at the nose', '', KC.ok, () => B.row.fp, 1, riding); L0('row', ['inc', 'rot', 'all'], 'Separated air', '', KC.bad, () => LV.set(0.35, 1.0, (S.ride ? 1.2 : 0.8)), 2, () => B.row.st.sep > 0.5);
['Hub', 'Middle', 'Tip'].forEach((n, i) => { L0('bld', [], n, '', KC.st, () => LV.copy(B.bld.nose[i]).add(LV2.set(1.7, BY0 + 0.1, 0.3)), 1); }); const LV2 = V();
L0('bld', [], 'Seen by the blade', '', KC.w, () => LV.copy(B.bld.mid[S.view === 'tip' ? 2 : 1].w), 2, () => S.tri); L0('bld', [], 'Blade speed', '', KC.u, () => LV.copy(B.bld.mid[S.view === 'tip' ? 2 : 1].u), 2, () => S.tri); L0('bld', ['tip', 'front'], 'Real path', '', KC.c, () => LV.copy(B.bld.mid[2].c), 3, () => S.tri); L0('bld', [], 'Shock', 'faster than sound', '#ff4fa0', () => B.bld.sp, 1, () => B.bld.shock.visible);
L0('cell', [], 'Stalled part', 'channels blocked', KC.bad, () => B.cell.where, 1, () => B.cell.amp > 1.2); L0('cell', [], 'Rotor', 'first stage, 28 blades', KC.rot, [-2.0, -2.9, 0.8], 2);
L0('eng', ['hpc', 'all', 'surge'], 'High-pressure compressor', 'ten stages', KC.rot, () => LV.set(...(S.view === 'hpc' ? [8.7, -1.75, 0.2] : [8.7, 1.6, 0.2])), 1); L0('eng', ['hpc', 'front', 'rear', 'bleed'], 'Stage by stage', 'red line: stall', KC.st, () => LV.set(S.view === 'front' ? 7.4 : S.view === 'rear' ? 10 : 9.7, 4.35, 0.4), 1); L0('eng', ['hpc', 'rear', 'all', 'surge'], 'Combustor', '', KC.press, [12.0, 1.7, 0], 2); L0('eng', ['front', 'hpc', 'bleed'], 'Variable vanes', 'yellow', '#d9a800', () => LV.set(...E3(1.103, 0.20, 0)), 2); L0('eng', ['bleed', 'hpc'], 'Bleed valve', 'after stage 5', KC.cold, () => B.eng.bp, 1); L0('eng', ['all', 'surge'], 'Booster', '', KC.u, E3(0.55, 0.45, 0), 2); L0('eng', ['all'], 'Low-pressure shaft', 'N1, slow', KC.u, () => LV.set(...E3(2.76, 0.5, 0)), 1, () => S.sp); L0('eng', ['all', 'hpc'], 'High-pressure shaft', 'N2, fast', KC.w, () => LV.set(...E3(1.4, -0.14, 0)), 1, () => S.sp); L0('eng', ['surge'], 'Fan', '', KC.st, E3(0, 0.8, 0), 3); L0('eng', ['surge', 'all'], 'Flames', 'air flows backwards', KC.bad, () => LV.set(S.view === 'all' ? 7 : -2, 2.2, 1), 1, () => E.sur > 0.15);
L0('rad', ['cmp', 'front'], 'Centrifugal', 'one wheel', KC.rot, [-4.6, 3.95, 0], 1); L0('rad', ['cmp', 'axl', 'front'], 'Axial', 'same pressure', KC.sta, [3.6, 1.6, 0], 1); L0('rad', ['rad', 'cut', 'cmp'], 'Impeller', 'turns', KC.rot, () => LV.set(...(S.view === 'cut' ? [-4.35, 1.5, 0.6] : [-4.6, -0.6, 1.2])), 2); L0('rad', ['rad', 'cut', 'cmp'], 'Diffuser', 'stands still', KC.sta, [-4.2, 3.0, 0], 2); L0('rad', ['rad', 'cmp'], 'Air in', '', KC.cold, [-7.4, 0.9, 0.3], 3);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const RAD = () => Object.assign({ u: S.u / 100 }, R.radial(S.u / 100)), stS = () => R.stage(S.u / 100, S.va / 100, { v: S.igv });
let mgK = '', mgV = 0; function marg() { const o = { vsv: S.vsv, bleed: S.bl, wear: S.wear, dist: S.dist ? 0.07 : 0, q: S.q }, k = E.n.toFixed(2) + JSON.stringify(o); if (k !== mgK) { mgK = k; mgV = R.margin(Math.round(E.n * 100) / 100, o); } return mgV; }
const stalled = () => E.stall > 0.35, surging = () => E.bangs > 0 && simT - (E.tb || -9) < 2.4;
function hudHtml() {
  const m = S.mode;
  if (m === 'row') { const s = stS(); return row('Blade speed u', ms(s.U)) + row('Axial speed', ms(s.Va)) + row('Angle at the nose', deg(s.i), s.sep > 0.05 || s.neg > 0.05) + row('Pressure ratio', '× ' + f2(s.pr), s.sep > 0.3); }
  if (m === 'bld') { const u = S.u / 100, h = SEC.map(x => R.span(x, u, 1, S.str)); return '<tr><th></th><th>Hub</th><th>Mid</th><th>Tip</th></tr>' + [['Speed, m/s', x => fmt(x.U), () => 0], ['Angle', x => deg(x.i), x => Math.abs(x.i) > 8], ['Mach', x => f2(x.M), () => 0]].map(([n, f, b]) => `<tr><td>${n}</td>${h.map(x => `<td class="${b(x) ? 'bad' : 'ok'}">${f(x)}</td>`).join('')}</tr>`).join(''); }
  if (m === 'cell') return row('Airflow', pct(S.va)) + row('Angle elsewhere', deg(ringBase), ringBase > 8) + row('Blocked', pct(100 * R.block(RG)), R.block(RG) > 0.02) + row('Cell / rotor speed', R.block(RG) > 0.02 && cellW !== null ? pct(cellW) : 'none');
  if (m === 'eng') { const g = marg(); return row('Speed', pct(E.n * 100)) + row('Airflow', E.m < 0 ? 'BACKWARDS' : pct(E.m * 100), E.m < 0 || stalled()) + row('Pressure ratio', f1(E.p), stalled()) + row('Surge margin', stalled() || g < 0 ? 'none' : pct(g), stalled() || g < 12) + row('EGT', fmt(E.egt / 5) * 1 >= 0 ? fmt(Math.round(E.egt / 5) * 5) + ' °C' : '', E.egt > 1060); }
  const r = RAD(); return row('Tip speed', ms(r.U)) + row('Pressure ratio', f1(r.pr)) + row('Air gets hotter by', fmt(r.dT) + ' °C') + row('Axial stages needed', fmt(B.rad ? B.rad.need : 6));
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const poly = (g, P, c, w, dash) => { if (P.length < 2) return; line(g, P.length - 1, u => P[Math.round(u * (P.length - 1))][0], u => P[Math.round(u * (P.length - 1))][1], c, w, dash); };
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht min…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 50 : 50, Rr = 16, top = small ? 14 : 30, bot = H - (small ? 34 : 34); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), -0.02, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 18); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + g.measureText(t).width / 2, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
/* Kennfeld: Linien gleicher Drehzahl, Abrissgrenze, Betriebslinie, Punkt mit Spur. Die Grenze gilt für den jetzigen Zustand der Schaufeln */
let mapK = '', MAP = null; const flags = () => ({ vsv: S.vsv, bleed: S.bl, wear: S.wear, dist: S.dist ? 0.07 : 0 });
function mapData() { const k = JSON.stringify(flags()); if (k === mapK) return MAP; mapK = k; const L = [], G = [], Wl = []; for (let i = 0; i <= 16; i++) { const n = 0.70 + i * 0.021, l = R.line(n, R.opt(n, flags())); G.push([l.lim.m, l.lim.pr]); const w = R.work0(n); if (w) Wl.push([w.m, w.pr]); } for (const n of [0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1]) { const l = R.line(n, R.opt(n, flags())); L.push({ n, P: l.P.filter(x => x.pr > 1.2).map(x => [x.m, x.pr]) }); } return MAP = { L, G, Wl }; }
function drawMap(cvs, small) {
  const D = mapData(), a = -0.3, b = 1.12, q = axes(cvs, small, 0, 32, [0, 10, 20, 30], small ? [[0.3 / 1.42, '0'], [1.3 / 1.42, 'airflow 100 %']] : [[0.3 / 1.42, '0'], [0.8 / 1.42, '50 %'], [1.3 / 1.42, '100 %']], 'Pressure ratio against airflow'), g = q.g, X = m => q.X(clamp((m - a) / (b - a), 0, 1.02)), pt = p => [X(p[0]), q.Y(p[1])];
  g.save(); g.fillStyle = 'rgba(220,51,64,.10)'; g.beginPath(); D.G.forEach((p, i) => { const [x, y] = pt(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineTo(X(D.G[16][0]), q.top); g.lineTo(X(0), q.top); g.lineTo(X(0), q.Y(D.G[0][1])); g.closePath(); g.fill(); g.restore(); g.strokeStyle = q.grid; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), q.top); g.lineTo(X(0), q.bot); g.stroke();
  for (const l of D.L) { poly(g, l.P.map(pt), q.muted, small ? 1.6 : 1.8); if (!small && l.P.length) { g.fillStyle = q.muted; g.textAlign = 'left'; g.font = `500 14px ${FONT}`; const e = l.P.find(p => p[1] > 1.6 + 0 * l.n) || l.P[0]; if (l.n !== 0.75 && l.n !== 0.85) g.fillText(fmt(l.n * 100), X(e[0]) - 8, q.bot - 6); } }
  poly(g, D.G.map(pt), KC.bad, 4); poly(g, D.Wl.map(pt), KC.c, 3.4); if (!small) { g.font = `600 17px ${FONT}`; g.fillStyle = KC.bad; g.textAlign = 'right'; g.fillText('surge line', X(D.G[10][0]) - 12, q.Y(D.G[10][1]) - 4); g.fillStyle = KC.c; g.textAlign = 'left'; g.fillText('working line', X(D.Wl[7] ? D.Wl[7][0] : 0.5) + 14, q.Y(D.Wl[7] ? D.Wl[7][1] : 8) + 20); }
  if (TR.length > 1) poly(g, TR.map(pt), '#7c3aed', 2.6); dot(g, X(E.m), q.Y(E.p), '#7c3aed', small ? 11 : 9);
}
/* Dreiecke vor und hinter dem Läufer, flach */
function drawTri(cvs, small) {
  const q = chartBase(cvs), { g, W, H, muted } = q, s = stS(), k = Math.min(W * 0.36 / 300, H * (small ? 0.74 : 0.7) / 380), ar = (x, y, dx, dy, c, w) => { const X = x + dx * k, Y = y - dy * k, a = Math.atan2(-dy, dx), h = 15; g.strokeStyle = g.fillStyle = c; g.lineWidth = w || 5; g.beginPath(); g.moveTo(x, y); g.lineTo(X - Math.cos(a) * h * 0.8, Y - Math.sin(a) * h * 0.8); g.stroke(); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - h * Math.cos(a - 0.42), Y - h * Math.sin(a - 0.42)); g.lineTo(X - h * Math.cos(a + 0.42), Y - h * Math.sin(a + 0.42)); g.fill(); return [X, Y]; };
  g.font = `600 ${small ? 21 : 18}px ${FONT}`; g.textAlign = 'center'; [['before the rotor', s.cu1, 0.08], ['behind the rotor', s.cu2, 0.57]].forEach(([t, cu, u]) => { const x = W * u + 6, y0 = H * 0.56 - (s.U / 2 - (s.U - cu)) * k * 1.0 - 0; const yb = clamp(H * 0.86 - 0, 0, H), y = yb - (s.U - cu) * k; const e = ar(x, y, s.Va, cu - s.U, KC.w); ar(e[0], e[1], 0, s.U, KC.u); ar(x, y, s.Va, cu, KC.c); g.fillStyle = muted; g.textAlign = 'left'; g.fillText(t, x - 6, H - 8); });
}
/* Geschwindigkeit und Druck auf dem Weg durch die Stufe */
function drawProf(cvs, small) {
  const s = stS(), q = axes(cvs, small, 0, 100, [], [[0.14, 'vanes'], [0.47, 'rotor'], [0.82, 'stator']], ''), g = q.g, C = [s.Va, s.c1, s.c2, s.c3], pp = [s.p1 + 0.03, s.p1, s.p2, s.p3], xs = [0, 0.3, 0.64, 1], f = (A, u) => { let i = 0; while (i < 2 && u > xs[i + 1]) i++; return lerp(A[i], A[i + 1], smooth(u, xs[i] + 0.02, xs[i + 1] - 0.02)); };
  g.fillStyle = 'rgba(63,156,196,.13)'; g.fillRect(q.X(0.3), q.top, q.X(0.64) - q.X(0.3), q.bot - q.top); line(g, 100, q.X, u => q.Y((f(pp, u) - 0.5) / 1.3 * 100), KC.press, small ? 6 : 5); line(g, 100, q.X, u => q.Y(f(C, u) / 450 * 100), KC.c, small ? 6 : 5); g.font = `600 ${small ? 20 : 18}px ${FONT}`; g.textAlign = 'left'; g.fillStyle = KC.press; g.fillText('pressure', q.X(0.02), q.top + 16); g.fillStyle = KC.c; g.fillText('speed', q.X(small ? 0.02 : 0.2), q.top + (small ? 40 : 16));
}
function drawSpan(cvs, small) { const u = S.u / 100, q = axes(cvs, small, 0, 100, [], small ? [[0, '20°'], [1, 'angle 80°']] : [[0, '20°'], [0.333, '40°'], [0.667, '60°'], [1, '80°']], 'Angle to the axis, from hub (below) to tip'), X = a => q.X(clamp((a - 20) / 60, 0, 1)); line(q.g, 40, h => X(R.span(h, u, 1, S.str).k), h => q.Y(h * 100), q.muted, 5); line(q.g, 40, h => X(R.span(h, u, 1, S.str).b1), h => q.Y(h * 100), KC.w, 5, [12, 8]); q.g.font = `600 ${small ? 20 : 17}px ${FONT}`; q.g.textAlign = 'left'; q.g.fillStyle = q.muted; q.g.fillText('nose of the blade', q.X(0.02), q.top + 18); q.g.fillStyle = KC.w; q.g.fillText('incoming air', q.X(0.02), q.top + (small ? 42 : 42)); }
function drawCell(cvs, small) { const q = axes(cvs, small, -8, 20, [0, 8, 16], [[0.03, small ? '1' : 'blade 1'], [1, small ? '28' : 'blade 28']], 'Angle at the nose of each blade, degrees'), g = q.g, w = (q.X(1) - q.X(0)) / R.NB; for (let j = 0; j < R.NB; j++) { const i = RG.inc[j], b = RG.b[j], y0 = q.Y(0), y = q.Y(clamp(i, -8, 20)); g.fillStyle = b > 0.5 ? KC.bad : i > 5.5 ? KC.warn : KC.rot; g.fillRect(q.X(0) + j * w + 1, Math.min(y, y0), w - 2, Math.max(2, Math.abs(y - y0))); } g.setLineDash([6, 5]); g.strokeStyle = KC.bad; g.lineWidth = 2; g.beginPath(); g.moveTo(q.X(0), q.Y(8)); g.lineTo(q.X(1), q.Y(8)); g.stroke(); g.setLineDash([]); }
function drawRad(cvs, small) { const q = axes(cvs, small, 1, 7, [1, 3, 5, 7], small ? [[0, '40'], [1, '100 % speed']] : [[0, '40'], [0.333, '60'], [0.667, '80'], [1, '100 % speed']], 'Pressure ratio'), p = u => R.radial(lerp(0.4, 1, u)).pr; line(q.g, 60, q.X, u => q.Y(p(u)), KC.rot, 5); const u = (S.u - 40) / 60; dot(q.g, q.X(clamp(u, 0, 1)), q.Y(RAD().pr), KC.press, small ? 11 : 9); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'row') { const s = stS(); h = s.sep > 0.05 ? bad('Stall.') + ` The air meets the rotor ${fmt(s.i)}° too steeply and leaves the back of the blade.` : s.neg > 0.05 ? bad('Choked.') + ' The air comes in far too flat. The blades hardly push.' : s.i > s.is - 3 ? '<b>High load.</b> Much pressure, but close to the stall.' : s.i < -5 ? '<b>Low load.</b> The angle is too flat, the pressure rise is small.' : good('It fits.') + ' The air meets the nose of the blade.'; }
  else if (m === 'bld') { const t = R.span(0.94, S.u / 100, 1, S.str); h = S.str ? bad('Straight blade.') + ` The tip is ${fmt(Math.abs(t.i))}° ${t.i > 0 ? 'too steep' : 'too flat'}, the hub ${fmt(Math.abs(R.span(0.06, S.u / 100, 1, true).i))}° ${R.span(0.06, S.u / 100, 1, true).i > 0 ? 'too steep' : 'too flat'}.` : Math.abs(t.i) > 5 ? '<b>Another speed, another angle.</b> The twist fits only at one ratio of airflow to blade speed.' : good('It fits from hub to tip.'); h += t.M > 1 ? ` At the tip the air arrives at Mach ${f2(t.M)}.` : ''; }
  else if (m === 'cell') { const b = R.block(RG); h = b < 0.02 ? ringBase > 6 ? '<b>Close to the limit.</b> A small disturbance is enough.' : good('Clean flow') + ' in all channels.' : bad(fmt(b * R.NB) + ' channels blocked.') + (cellW !== null ? ` The cell turns at ${pct(cellW)} of the rotor speed.` : ''); }
  else if (m === 'eng') { const g = marg(); h = E.m < 0 || surging() ? bad('Surge.') + ' The air flows backwards in pulses.' : stalled() ? bad('Rotating stall.') + ' Little air, little pressure. The engine hangs.' : S.q > 1.2 ? `<b>Fuel ahead of the speed.</b> Margin left: ${pct(g)}.` : g < 12 ? bad('Small margin:') + ' ' + pct(g) + '.' : good('Stable.') + ` Surge margin ${pct(g)}.`; }
  else { const r = RAD(); h = `One wheel gives <b>${f1(r.pr)} : 1</b>. That takes about <b>${B.rad ? B.rad.need : 6}</b> axial stage${B.rad && B.rad.need === 1 ? '' : 's'} of ${R.lerp(PR1, PR1, 0)} : 1.`; }
  setHtml($('#' + CVB[m] + 'Out'), h);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'row') { const s = B.row.st; c = s.sep > 0.05 ? ['red', 'Rotor', 'Stall'] : s.neg > 0.05 ? ['blue', 'Rotor', 'Choked'] : null; }
  else if (m === 'cell') c = R.block(RG) > 0.02 ? ['red', 'Rotor', 'Rotating stall'] : null;
  else if (m === 'eng') c = E.m < 0 || surging() ? ['red', 'Compressor', 'Surge'] : stalled() ? ['red', 'Compressor', 'Rotating stall'] : marg() < 12 ? ['amber', 'Margin', 'Close to the surge line'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const settle = () => { E = R.core(S.n / 100); TR.length = 0; };
function reset() { S.va = S.u = 100; S.igv = 0; S.shk = true; S.ride = 0; S.tri = true; S.str = false; S.cells = 0; S.n = 100; S.q = 1; S.vsv = S.bl = 'auto'; S.wear = S.dist = S.sp = false; S.ch = 'tri'; S.cs = ''; settle(); RG = R.ring(0); }
const CASES = { ok: { n: 100 }, ok95: { n: 95 }, accel: { n: 100, q: 1.35 }, wear: { n: 100, wear: true }, both: { n: 100, wear: true, q: 1.5 }, dist: { n: 95, dist: true }, distacc: { n: 95, dist: true, q: 1.5 }, jam: { n: 75, vsv: 'open' }, vw: { n: 75 }, rot: { n: 75, vsv: 'open', bl: 'shut' }, surge: { n: 100, q: 2.1 }, back: { n: 86, q: 0.7 }, slow: { n: 100, q: 1.12 } };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (...m) => { if (!m.includes(S.mode)) act('mode:' + m[0]); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); if (v === 'cell') { S.va = 85; S.cells = 1; RG = R.ring(1); } if (v === 'eng') S.ch = 'map'; setMode(v); } }
  else if (k === 'va') { to('row', 'cell'); S.va = +v; } else if (k === 'u') { to('row', 'bld', 'rad'); S.u = +v; } else if (k === 'pair') { to('row'); const p = v.split(':'); S.u = +p[0]; S.va = +p[1]; }
  else if (k === 'ride') { to('row', 'cell'); S.ride = +v; if (S.mode === 'cell' && +v && R.block(RG) < 0.02) { S.cells = 1; if (S.va > 92) S.va = 85; RG = R.ring(1); } } else if (k === 'tri') { to('row'); S.tri = v === '1'; } else if (k === 'igv') { to('row'); S.igv = +v; } else if (k === 'str') { to('bld'); S.str = v === '1'; }
  else if (k === 'cells') { to('cell'); S.cells = +v; RG = R.ring(S.cells); if (S.cells === 3) S.va = Math.min(S.va, 80); if (S.cells && S.va > 92) S.va = 85; if (!S.cells && S.va < 80) S.va = 85; }
  else if (k === 'n') { to('eng'); S.n = +v; S.cs = ''; } else if (k === 'q') { to('eng'); S.q = +v; S.cs = ''; if (+v <= 1 && stalled()) S.rec = true; } else if (k === 'vsv') { to('eng'); S.vsv = v; S.cs = ''; } else if (k === 'bl') { to('eng'); S.bl = v; S.cs = ''; }
  else if (k === 'case') { to('eng'); S.vsv = S.bl = 'auto'; S.wear = S.dist = false; S.q = 1; const n0 = E.n; Object.assign(S, CASES[v]); S.cs = v; if (v !== 'back' && v !== 'slow') settle(); else if (v === 'slow' && n0 > 0.95) { E = R.core(0.86); TR.length = 0; } }
  else if (k === 'ch') { S.ch = v; }
  slider(); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'view': return S.view === v; case 'mode': return S.mode === v; case 'pair': return S.u + ':' + S.va === v; case 'ride': return S.ride === +v; case 'tri': return S.tri === (v === '1'); case 'str': return S.str === (v === '1'); case 'case': return S.cs === v; case 'va': case 'u': case 'igv': case 'cells': case 'n': case 'q': return S[k] === +v; case 'vsv': case 'bl': case 'ch': return S[k] === v; } return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil: Luft, Drehzahl */
const SLI = { row: ['va', 'Airflow', 50, 150], bld: ['u', 'Blade speed', 60, 110], cell: ['va', 'Airflow', 70, 115], eng: ['n', 'Speed', 70, 103], rad: ['u', 'Speed', 40, 100] };
function slider() { const [k, n, a, b] = SLI[S.mode], e = $('#tSl'); if (e._k !== S.mode) { e._k = S.mode; e.min = a; e.max = b; e.setAttribute('aria-label', n); setOut('#tNm', n); } if (+e.value !== S[k]) e.value = S[k]; setOut('#tOut', pct(S[k])); }
$('#tSl').addEventListener('input', e => act(SLI[S.mode][0] + ':' + e.target.value)); const MS = [['va', 'va'], ['u', 'u'], ['va2', 'va'], ['n', 'n'], ['u2', 'u']]; for (const [id, k] of MS) $('#' + id + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('dist', v => { S.dist = v; S.cs = ''; }); sw('wear', v => { S.wear = v; S.cs = ''; }); sw('sp', v => { S.sp = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { row: 'One stage', bld: 'One rotor blade', cell: 'First rotor', eng: 'High-pressure compressor', rad: 'Two types' }, CVB = { row: 'g', bld: 'g', cell: 'c', eng: 'e', rad: 'r' };
const CHN = { tri: 'Velocity triangles', prof: 'Speed and pressure', span: 'Angles along the blade', cell: 'Angle at each blade', map: 'Compressor map', rad: 'Pressure ratio' }, DRAW = { tri: drawTri, prof: drawProf, span: drawSpan, cell: drawCell, map: drawMap, rad: drawRad };
const chart = () => ({ bld: 'span', cell: 'cell', eng: 'map', rad: 'rad' })[S.mode] || (S.ch === 'prof' ? 'prof' : 'tri');
function syncUi() {
  const m = S.mode; $('#rowBox').hidden = $('#rowBox2').hidden = m !== 'row'; $('#bldBox').hidden = m !== 'bld'; $('#' + CVB[m] + 'H').textContent = CHN[chart()];
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const [id, k] of MS) { const e = $('#' + id + 'Sl'); if (+e.value !== S[k]) e.value = S[k]; setOut('#' + id + 'Out', id === 'u' && m !== 'rad' ? pct(S.u) + ' · ' + ms(R.D.U * S.u / 100) : pct(S[k])); } slider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['dist', S.dist], ['wear', S.wear], ['sp', S.sp]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Pressure ratio of the ten stages', 'about 22'], ['On average per stage', '1.36'], ['100 % N2', '16,645 per minute'], ['100 % N1', '3,856 per minute'], ['Tip speed, stage 1 at take-off', ms(R.W0 * R.TIP1)], ['Mach number at the tip', f1(R.span(1, 1, 1, false).M)], ['Heating by compression', 'about 600 °C'], ['Variable rows', 'guide vanes + 4']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, trT = 0, cellW = null, cellA = null, cellT = 0;
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; simT += dt;
  if (m === 'eng') { const bn = E.bangs, s = { n: S.n / 100, q: S.q, vsv: S.vsv, bleed: S.bl, wear: S.wear, dist: S.dist ? 0.07 : 0 }, n = Math.max(1, Math.ceil(dt / 0.02)); if (surging() && S.q > 1) s.n = Math.max(0.93, s.n - 0.05); for (let i = 0; i < n; i++) R.step(E, s, dt / n); if (E.bangs > bn) E.tb = simT; trT += dt; if (trT > 0.03) { trT = 0; TR.push([E.m, E.p]); if (TR.length > 70) TR.shift(); } u.upd(E, dt); }
  else if (m === 'rad') { u.upd(RAD(), dt); u.A.visible = S.view !== 'axl'; u.B.visible = !['rad', 'cut'].includes(S.view); } else u.upd(dt);
  // Geschwindigkeit der Zelle, von aussen gesehen, über 1.5 Sekunden gemittelt
  if (m === 'cell') { cellT += dt; const q = S.cells || 1; if (R.block(RG) > 0.02) { let sx = 0, sy = 0; for (let j = 0; j < R.NB; j++) { const a = (j / R.NB * TAU + RG.a) * q; sx += RG.b[j] * Math.cos(a); sy += RG.b[j] * Math.sin(a); } const a = Math.atan2(sy, sx); if (cellA === null) { cellA = [a, 0, a]; cellT = 0; } let d = a - cellA[2]; d = Math.atan2(Math.sin(d), Math.cos(d)); cellA[1] += d; cellA[2] = a; if (cellT > 1.5) { cellW = clamp(100 * cellA[1] / q / cellT / (TAU / R.RINGT), 0, 100); cellA = null; } } else { cellA = null; cellW = null; } }
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()](c); if (S.mode === 'eng') $$('#lessons canvas[data-ch]').forEach(x => drawMap(x)); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()](hudCv, true); if (S.mode === 'row') { const s = B.row.st; setLabel(angL, 'Angle at the nose', deg(s.i)); angL.d.style.setProperty('--c', s.sep > 0.05 || s.neg > 0.05 ? KC.bad : KC.ok); } }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('row', 'all');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { stg: ['row', 'bld'], stl: ['cell'], eng: ['eng'], typ: ['rad'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.COMP3D = { S, R, B, get E() { return E; }, get RG() { return RG; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
