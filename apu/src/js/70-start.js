// Start: Betriebsart, Zeit, Kameras, Beschriftungen, Anzeige der APU oben rechts, Kurven im Menü, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, SIM = null, cur = null, HRS = 60;
const evStr = e => e.map(x => x[0] + '-' + x[1]).join(','), evOf = s => s ? s.split(',').map(x => { const i = x.indexOf('-'); return [+x.slice(0, i), x.slice(i + 1)]; }) : [];
/* Dauerbetrieb in der gleichen Form wie ein Zeitpunkt des Anlassens */
function steady(o, off) { const w = R.load(o); return off ? { n: 0, egt: 25, flap: 0, igv: 22, scv: 0, kva: 0, psi: 0, ff: 0, m: 0, oil: 0, w, fault: '' } : { n: 100, egt: w.egt, flap: 1, ms: true, av: true, lit: true, fuel: true, bl: w.m > 0, igv: w.igv, scv: w.scv, kva: o.kva, psi: w.psi, ff: w.ff, m: w.m, oil: 66, bt: w.bt, w, fault: '' }; }
const loadO = () => ({ kva: S.kva, use: S.use, ft: S.ft, dT: S.dT }), acO = () => { const c = R.AC[S.ac]; return { kva: c.kva, use: c.use, ft: c.ft, dT: 0 }; };
function calc() { cur = S.mode === 'start' ? SIM.at(S.t) : S.mode === 'load' ? steady(loadO()) : steady(acO(), R.AC[S.ac].off); }
function resim() { if (S.mode === 'start') { SIM = R.start(S.f, S.ev); tSl.max = SIM.T; if (S.t > SIM.T) S.t = SIM.T; } calc(); changed(); }
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, SIM.T); calc(); changed(); }
const fmtT = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

/* ---------- Kameras ---------- */
const CUTV = [['all', 'APU cut open', 'APU'], ['inlet', 'Air inlet', 'Inlet'], ['lc', 'Load compressor', 'Load comp.'], ['hot', 'Combustor and turbine', 'Turbine'], ['gear', 'Gearbox and generator', 'Gearbox'], ['tail', 'In the tail', 'Tail']];
const VIEWS = { start: CUTV, load: CUTV, air: [['ac', 'Whole aircraft', 'Aircraft'], ['mid', 'Packs and engines', 'Packs'], ['tail', 'In the tail', 'Tail'], ['all', 'APU cut open', 'APU']] };
const defView = () => S.mode === 'air' ? 'ac' : 'all', phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche neben Anzeige, Knöpfen und Zeitleiste; das Bild rückt in ihre Mitte
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), r = ph ? 8 : Math.min(262, W * 0.42), t = ph ? Math.min(H * 0.3, 88) : 50, tb = $('#timebar'), b = Math.min(H * 0.34, Math.max(60, H - (tb.hidden || ph ? $('#camSeg').offsetTop : tb.offsetTop) + 10));
  return { W, H, w: Math.max(120, W - r - 12), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) { const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.y === null || off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return; Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H); }
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  return { all: () => P(-0.5, -1.3, 0, -0.14, 0.12, 1, 20.8, 16.4), inlet: () => P(-1.9, -5.0, 0, -0.1, 0.06, 1, 9.5, 13.6), lc: () => P(-2.4, 1.9, 0, 0.3, 0.12, 1, 11.4, 10.4), hot: () => P(3.3, 0, 0, 0.2, 0.14, 1, 8.6, 7.4), gear: () => P(-6.6, -0.3, 0, -0.3, 0.16, 1, 9.4, 9.2), tail: () => P(6, 1, 0, -0.36, 0.16, 1, 46, 27), ac: () => P(-206, -4, 0, -0.62, 0.42, 1, 465, 190), mid: () => P(-232, -28, 0, -0.5, 0.5, 1, 176, 110) }[id]();
}
let tw = null, grp = '';
const isAc = v => v === 'ac' || v === 'mid';
/* Was sichtbar ist und wie das Licht steht */
function setGroup() {
  const v = S.view, g = isAc(v) ? 'ac' : v === 'tail' ? 'tail' : 'apu', ch = g !== grp; ACW.visible = g !== 'apu'; AP.bottle.visible = g === 'tail'; ACI.children.forEach(o => { if (o !== E.ROOT) o.visible = g === 'ac' || o === NW.apu.d; }); NW.apu.f.size = g === 'tail' ? 0.045 : 0.3; if (g === 'ac') acK = '';
  if (ch) {
    skin(g === 'tail' ? 1 : 0.3, g === 'tail'); const [b, c, d] = { apu: [13, V(0, 0, 0), 30], tail: [34, V(0, 0, 0), 80], ac: [260, V(-200, -20, 0), 500] }[g]; keyL.target.position.copy(c); keyL.position.set(c.x - d * 0.35, c.y + d * 0.75, c.z + d * 0.65); keyL.target.updateMatrixWorld(); Object.assign(keyL.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: d * 3 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = b / 400;
    camera.near = g === 'ac' ? 8 : g === 'tail' ? 3 : 0.5; camera.far = g === 'ac' ? 6000 : 1500; camera.updateProjectionMatrix(); controls.minDistance = g === 'ac' ? 40 : 2.5; controls.maxDistance = g === 'ac' ? 2400 : g === 'tail' ? 420 : 90;
  }
  const gnd = S.mode !== 'air' || !!R.AC[S.ac].gnd; if (g === 'ac') FLOOR.put(-200, GROUND, 0, 560, 420); else FLOOR.put(-1, -11.3, -0.5, 26, 14); FLOOR.m.visible = FLOOR.s.visible = g === 'apu' || g === 'ac' && gnd; FLOOR.s.scale.setScalar(g === 'ac' ? 20 : 1); stage.classList.toggle('sky', g !== 'apu' && !gnd);
  grp = g; renderer.shadowMap.needsUpdate = true; return ch;
}
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView(); S.view = id; const fresh = setGroup();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
function setMode(m, view) { S.mode = m; $('#timebar').hidden = m !== 'start'; if (m !== 'start') S.play = false; buildViews(); resim(); go(view || defView()); }

/* ---------- Beschriftungen ---------- */
const inV = (...v) => () => v.includes(S.view), W3 = (x, y, z) => { const p = V(x, y, z || 0); return () => p; }, wA3 = (x, y, z) => { const p = W2(x, y, z); return () => p; }, GR = '#6b7784', HOT = '#d6402c', BLU = '#1d8bff', GLD = '#c98a12';
label('Inlet flap', '', BLU, W3(-2.6, -8.3, 0.2), inV('all', 'inlet'), 1); label('Air inlet', 'one inlet for both compressors', BLU, W3(-1.05, -2.9, 0), inV('all', 'inlet'), 2); label('Load compressor', 'only makes bleed air', '#2f7de1', () => V(-2.75, S.view === 'lc' ? -0.6 : 1.55, S.view === 'lc' ? 1.2 : 0.2), inV('all', 'inlet', 'lc'), 1); label('Guide vanes', 'let in more or less air', GLD, W3(-1.48, 2.15, 0), inV('lc'), 1); label('Compressor', 'feeds the turbine', '#1e93a0', W3(0.75, 1.5, 0.2), inV('all', 'inlet', 'lc'), 2);
label('Combustor', 'reverse flow', '#f08a24', W3(4.4, 2.62, 0), inV('all', 'hot'), 1); label('Turbine', 'two stages', HOT, W3(3.7, 1.5, 0.3), inV('all', 'hot'), 2); label('Fuel nozzles', '', '#b99b1e', W3(6.5, 2.4, 0), inV('hot'), 3); label('Igniter', '', '#7c3aed', W3(2.75, 4.1, -0.4), inV('hot'), 3); label('Turning duct', 'gas turns by 180°', '#f08a24', W3(1.8, -1.75, 0), inV('hot'), 2); label('Exhaust', '', HOT, W3(8.2, 0.2, 0), inV('all', 'hot'), 4);
label('Gearbox', '', GR, W3(-5.05, 2.4, 0), inV('all', 'gear'), 2); label('Generator', '24,000 rpm, 400 Hz', '#3f6f9e', W3(-7.9, 2.4, 0), inV('all', 'gear'), 1); label('Starter', 'electric motor', GR, W3(-7.1, -1.75, 0.3), inV('all', 'gear'), 1); label('Fuel control unit', '', '#b99b1e', W3(-5.2, -4.3, 0), inV('gear'), 2); label('Oil sump', '', '#e09a1c', W3(-5.05, -3.0, 0), inV('gear'), 3);
label('Bleed valve', 'to the aircraft', '#e8590c', W3(-6.6, 6.5, 0), inV('all', 'lc'), 1); label('Surge control valve', 'spare air to the exhaust', '#e8590c', W3(1.6, 6.3, 0), inV('all', 'lc'), 1); label('Check valve', '', GR, W3(-8.6, 5.7, 0), () => S.view === 'all' && S.f === 'rev' && S.mode === 'start', 1);
label('APU', 'behind the firewall', HOT, W3(-1, 3.4, 0), inV('tail'), 1); label('Firewall', '', GR, W3(-10, 7.5, 0), inV('tail'), 1); label('Fire bottle', 'one', '#c8282c', W3(-13.2, -0.7, -1), inV('tail'), 2); label('Inlet flap', '', BLU, W3(-2.6, -8.6, 1.6), inV('tail'), 1); label('Exhaust', 'at the tip of the tail', HOT, W3(28.5, 0, 0), inV('tail'), 2);
label('APU', '', HOT, wA3(41.6, 2.2, 0), inV('ac'), 1); label('Bleed duct', '', '#e8590c', wA3(30, -1.1, 0.95), inV('ac'), 2); label('Electrical distribution', '', '#7c5cff', wA3(6.6, -0.8, 0.8), inV('ac'), 2); label('Packs', 'air conditioning', '#1e93a0', wA3(15.7, -1.4, 1.4), inV('ac', 'mid'), 1); label('Crossbleed valve', '', '#e8590c', wA3(17.4, -1.1, 0), inV('mid'), 2);
label('Starter, engine 2', '', '#d8761f', () => W2v(NW.st[1]), () => isAc(S.view) && !!R.AC[S.ac].st, 1); label('Ground power', '', GLD, () => W2v(NW.gpu, 2.4), () => isAc(S.view) && R.AC[S.ac].e === 'gpu', 1); label('Air start unit', '', GLD, () => W2v(NW.cart, 2.4), () => isAc(S.view) && R.AC[S.ac].a === 'cart' && S.ac !== 'gpu', 1); label('Ground air unit', '', GLD, () => W2v(NW.cart, 2.4), () => isAc(S.view) && S.ac === 'gpu', 1);
const _w = V(0, 0, 0); function W2v(o, h) { o.updateWorldMatrix(true, false); _w.setFromMatrixPosition(o.matrixWorld); _w.y += (h || 0.6) * 10; return _w; }

/* ---------- Anzeige der APU ---------- */
const ecCv = $('#ecCv'), ecT = $('#ecT'), GRN = '#3ddc84', AMB = '#ffb224', RD = '#ff5a5f', CY = '#5cc8ff';
const eLim = () => cur.n > 95 ? R.L.egtRun : R.L.egtStart;
function dial(g, x, y, r, v, max, lims, txt, name, unit, col) {
  const a = q => (-1.0 + clamp(q / max, 0, 1.02)) * Math.PI, w = 7; g.lineWidth = w; g.lineCap = 'butt'; g.strokeStyle = '#5b6b7e'; g.beginPath(); g.arc(x, y, r, a(0), a(max)); g.stroke(); for (const [f, t, c] of lims) { g.strokeStyle = c; g.lineWidth = w + 3; g.beginPath(); g.arc(x, y, r, a(f), a(t)); g.stroke(); }
  g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + r * 0.2 * Math.cos(a(v)), y + r * 0.2 * Math.sin(a(v))); g.lineTo(x + (r + 3) * Math.cos(a(v)), y + (r + 3) * Math.sin(a(v))); g.stroke();
  g.textAlign = 'right'; g.fillStyle = col; g.font = `700 32px ${FONT}`; g.fillText(txt, x + r + 6, y + 42); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 21px ${FONT}`; g.fillText(name, x - r - 2, y + 40); g.fillStyle = CY; g.font = `500 16px ${FONT}`; g.fillText(unit, x - r - 2, y + 58);
}
const flapT = () => cur.flap > 0.99 ? 'open' : cur.flap < 0.01 ? 'closed' : 'moving';
const genOn = () => cur.av && cur.kva > 0;
function vals() {
  const c = cur; return [['N', Math.round(c.n) + ' %', c.n > R.L.over - 1], ['EGT', tC(Math.round(c.egt / 5) * 5), c.egt > eLim()], ['Generator', Math.round(c.av ? c.kva : 0) + ' kVA', 0], ['Bleed air', Math.round(c.psi) + ' psi', 0], ['Fuel flow', fmt(Math.round(c.ff / 5) * 5) + ' kg/h', 0]];
}
function drawEc() {
  const g = ecCv.getContext('2d'), c = cur, W = 460; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0f16'; g.fillRect(0, 0, W, 520); const le = eLim(), hot = c.egt > le;
  dial(g, 118, 118, 84, c.n, 120, [[R.L.over, 120, RD]], String(Math.round(c.n)), 'N', '%', c.n >= R.L.over - 0.5 ? RD : GRN); dial(g, 340, 118, 84, c.egt, 1200, [[le, 1200, RD]], fmt(Math.round(c.egt / 5) * 5), 'EGT', '°C', hot ? RD : c.egt > le - 33 ? AMB : GRN);
  const cell = (x, n, v, col) => { g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `600 16px ${FONT}`; g.fillText(n, x, 204); g.fillStyle = col || GRN; g.font = `700 25px ${FONT}`; g.fillText(v, x, 231); }, DIM = '#7d8da1', go2 = genOn(); cell(20, 'GEN kVA', String(Math.round(go2 ? c.kva : 0)), go2 ? GRN : DIM); cell(110, 'GEN Hz', c.av ? '400' : '0', c.av ? GRN : DIM); cell(190, 'BLEED psi', String(Math.round(c.psi)), c.bl ? GRN : DIM); cell(286, 'FUEL kg/h', fmt(Math.round(c.ff / 5) * 5), c.ff > 1 ? GRN : DIM); cell(388, 'VANE', Math.round(c.igv) + '°');
  const lamp = (i, n, on, col) => { const x = 16 + i * 109; g.fillStyle = on ? col : '#1a222d'; g.beginPath(); g.moveTo(x + 6, 246); g.arcTo(x + 102, 246, x + 102, 278, 7); g.arcTo(x + 102, 278, x, 278, 7); g.arcTo(x, 278, x, 246, 7); g.arcTo(x, 246, x + 102, 246, 7); g.fill(); g.fillStyle = on ? '#07131f' : '#7d8da1'; g.font = `700 15px ${FONT}`; g.textAlign = 'center'; g.fillText(n, x + 51, 268); };
  if (c.fault) lamp(0, 'FAULT', 1, AMB); else lamp(0, 'MASTER ON', c.ms, CY); lamp(1, 'START ON', c.sta, CY); lamp(2, 'AVAIL', c.av && c.ms, GRN); lamp(3, c.flap > 0.01 && c.flap < 0.99 ? 'FLAP …' : 'FLAP OPEN', c.flap > 0.99, GRN);
  g.save(); g.translate(0, 290); if (S.mode === 'start') curves(g, W, 226, 1); else if (S.mode === 'load') power(g, W, 226, 1); else who(g); g.restore();
}
const tcol = () => { const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; };
const thm = dark => dark ? { ink: '#fff', muted: '#93a3b6', grid: '#243040' } : tcol();
function curves(g, W, H, dark) {
  const th = thm(dark), Lx = 56, Rr = 46, top = 26, bot = H - 26, Tm = SIM.T, X = t => Lx + t / Tm * (W - Lx - Rr), mE = 1200, Y = v => bot - v * (bot - top); g.font = `500 ${dark ? 15 : 14}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = th.grid; g.fillStyle = th.muted; g.textAlign = 'right';
  for (const v of [0, 400, 800, 1200]) { g.beginPath(); g.moveTo(Lx, Y(v / mE)); g.lineTo(W - Rr, Y(v / mE)); g.stroke(); g.fillText(fmt(v), Lx - 6, Y(v / mE) + 5); } g.textAlign = 'left'; for (const v of [0, 50, 100]) g.fillText(v, W - Rr + 6, Y(v / 120) + 5); g.textAlign = 'center'; for (let t = 0; t <= Tm; t += Tm > 100 ? 30 : 20) g.fillText(t + ' s', clamp(X(t), Lx + 8, W - Rr - 10), H - 6);
  const tr = SIM.tr, ln = (f, m, c) => { g.lineJoin = 'round'; for (const past of [0, 1]) { g.strokeStyle = c; g.globalAlpha = past ? 1 : 0.28; g.lineWidth = past ? 3.6 : 2.2; g.beginPath(); let on = false; for (let i = 0; i < tr.length; i += 6) { const a = tr[i]; if (past && a.t > S.t) break; const x = X(a.t), y = Y(clamp(f(a) / m, 0, 1)); on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } g.stroke(); } g.globalAlpha = 1; };
  // Grenze: beim Anlassen höher als im Betrieb
  g.strokeStyle = RD; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); let py = null; for (let i = 0; i < tr.length; i += 6) { const y = Y((tr[i].n > 95 ? R.L.egtRun : R.L.egtStart) / mE), x = X(tr[i].t); if (py === null) g.moveTo(x, y); else if (y !== py) { g.lineTo(x, py); g.lineTo(x, y); } py = y; } g.lineTo(W - Rr, py); g.stroke(); g.setLineDash([]);
  ln(a => a.n, 120, dark ? '#5cb4ff' : '#1d6fe0'); ln(a => a.egt, mE, '#ff7a3c'); g.strokeStyle = th.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), top); g.lineTo(X(S.t), bot); g.stroke();
  if (dark) { g.textAlign = 'left'; g.font = `700 15px ${FONT}`; let x = Lx; for (const [n, c] of [['EGT °C', '#ff7a3c'], ['N %', '#5cb4ff'], ['EGT limit', RD]]) { g.fillStyle = c; g.fillText(n, x, 15); x += g.measureText(n).width + 18; } }
}
// Leistung: Strom unten, Luft darüber, dazu die Grenze der Turbine
function power(g, W, H, dark) {
  const th = thm(dark), w = cur.w, mx = 420, Lx = 20, Rr = 20, X = v => Lx + v / mx * (W - Lx - Rr), y = dark ? 58 : 66, h = dark ? 46 : 60, fs = dark ? 15 : 16; g.fillStyle = th.grid; g.fillRect(Lx, y, W - Lx - Rr, h); g.fillStyle = '#e3b515'; g.fillRect(X(0), y, X(w.pG) - X(0), h); g.fillStyle = '#ff7a3c'; g.fillRect(X(w.pG), y, X(w.pG + w.pA) - X(w.pG), h);
  g.strokeStyle = RD; g.lineWidth = 4; g.beginPath(); g.moveTo(X(w.pM), y - 12); g.lineTo(X(w.pM), y + h + 12); g.stroke(); g.font = `700 ${fs}px ${FONT}`; g.fillStyle = dark ? RD : '#c8233a'; g.textAlign = X(w.pM) > W * 0.6 ? 'right' : 'left'; g.fillText('EGT limit: ' + Math.round(w.pM) + ' kW', X(w.pM) + (g.textAlign === 'right' ? 4 : -4), y - 20);
  g.textAlign = 'left'; const row = (yy, c, n, v) => { g.fillStyle = c; g.fillRect(Lx, yy - 12, 14, 14); g.fillStyle = th.ink; g.font = `700 ${fs}px ${FONT}`; g.fillText(n, Lx + 22, yy); g.textAlign = 'right'; g.fillText(v, W - Rr, yy); g.textAlign = 'left'; }; const y0 = y + h + 40; row(y0, '#e3b515', 'Generator', Math.round(w.pG) + ' kW'); row(y0 + 27, '#ff7a3c', 'Load compressor', Math.round(w.pA) + ' kW'); if (dark) row(y0 + 54, '#0a0f16', 'Bleed air to the aircraft', w.m.toFixed(2) + ' kg/s'); else row(y0 + 54, 'rgba(0,0,0,0)', 'Bleed air to the aircraft', w.m.toFixed(2) + ' kg/s');
}
// Höhen: Säulen bis zur Grenze, dazu die gewählte Höhe
function alts(g, W, H, dark) {
  const th = thm(dark), Lx = 66, Rr = 12, top = 14, bot = H - (dark ? 40 : 48), Y = f => bot - f / 42000 * (bot - top), B = [['Electricity', R.L.ceil, '#e3b515'], ['One pack', R.L.one, '#ff9a5c'], ['Engine start', R.L.mes, '#e8590c'], ['Two packs', R.L.two, '#ff7a3c']]; g.font = `500 14px ${FONT}`; g.lineWidth = 1; g.strokeStyle = th.grid; g.fillStyle = th.muted; g.textAlign = 'right'; for (const f of [0, 10000, 20000, 30000, 40000]) { g.beginPath(); g.moveTo(Lx, Y(f)); g.lineTo(W - Rr, Y(f)); g.stroke(); g.fillText(fmt(f), Lx - 6, Y(f) + 5); }
  const w = (W - Lx - Rr) / 4, sel = { one: 1, mes: 2, two: 3 }[S.use]; B.forEach(([n, f, c], i) => { const x = Lx + w * i + w * 0.16; g.globalAlpha = i === 0 || sel === i ? 1 : 0.5; g.fillStyle = c; g.fillRect(x, Y(f), w * 0.68, bot - Y(f)); g.globalAlpha = 1; g.fillStyle = th.ink; g.textAlign = 'center'; g.font = `700 14px ${FONT}`; g.fillText(fmt(f), x + w * 0.34, Y(f) - 5); g.font = `600 ${W < 500 ? 12 : 14}px ${FONT}`; g.fillText(n, x + w * 0.34, bot + 20); });
  g.strokeStyle = '#1d6fe0'; g.lineWidth = 3; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(Lx, Y(S.ft)); g.lineTo(W - Rr, Y(S.ft)); g.stroke(); g.setLineDash([]); if (!dark) { g.textAlign = 'left'; g.fillStyle = th.muted; g.font = `500 13px ${FONT}`; g.fillText('ft; dashed line: your altitude', Lx, H - 5); }
}
const SRC = { apu: 'APU', eng: 'Engines', gpu: 'Ground power', cart: 'Air start unit', mix: 'Engine 2 and APU' };
function who(g) { const c = R.AC[S.ac], row = (y, n, v, col) => { g.textAlign = 'left'; g.fillStyle = '#93a3b6'; g.font = `600 17px ${FONT}`; g.fillText(n, 20, y); g.fillStyle = col; g.font = `700 25px ${FONT}`; g.fillText(v, 20, y + 30); }; row(34, 'Electricity comes from', SRC[c.e], '#ffd84a'); row(104, 'Compressed air comes from', S.ac === 'gpu' ? 'Ground air unit' : SRC[c.a], '#ff9a5c'); row(174, 'Packs running', c.st ? 'None during engine start' : c.use === 'one' ? 'One' : 'Two', '#5cc8ff'); }

/* ---------- Ansage oben links und Texte ---------- */
const callEl = $('#call');
function state() {
  const c = cur, t = S.t;
  if (S.mode === 'start') {
    if (c.warn) return ['red', 'ECB shuts down by itself', 'APU fire']; if (c.fault === R.REST.fire && c.agT < 7) return ['blue', 'Bottle discharged', 'Extinguishing']; if (c.fault) return ['red', c.n > 7 ? 'Automatic shutdown' : 'APU stopped, FAULT', c.fault]; if (c.pb) return ['red', 'No cool-down', 'Emergency shutdown']; if (c.off) return ['grey', c.flap > 0.01 ? c.n > 7 ? 'Fuel off' : 'Flap closes at 7 %' : 'Flap closed', c.n > 1 ? 'Running down' : 'APU off']; if (c.cool > 0) return ['blue', Math.ceil(c.cool) + ' s left, no bleed air', 'Cooling down'];
    if (c.rev) return ['red', 'Air flows the wrong way', 'Reverse flow']; if (c.av && c.n > 101) return ['red', 'N rises', 'Overspeed']; if (c.av && c.oil < 55) return ['red', 'Oil pressure falls', 'Oil pressure']; if (c.fire > 0.02) return ['amber', 'Heat near the APU', 'Fire starts']; if (c.av) return ['green', c.bl ? 'Generator and bleed air' : c.kva ? 'Generator on' : 'Ready for loads', 'AVAIL'];
    if (!c.ms) return ['grey', 'Master switch off', 'APU off']; if (c.flap < 1) return ['blue', S.f === 'flap' && t > 7 ? 'Starter is blocked' : 'Master switch on', S.f === 'flap' && t > 7 ? 'Flap stuck' : 'Inlet flap opens']; if (c.egt > R.L.egtStart - 160) return ['amber', 'Too much fuel', 'EGT too high']; if (c.lit) return c.st ? ['blue', 'Starter and turbine push', S.f === 'slow' && c.n > 30 ? 'Too slow' : 'Accelerating'] : ['blue', 'Starter is out', 'Runs alone']; if (c.fuel) return S.f === 'nof' ? ['amber', 'Fuel flows, EGT stays low', 'No flame'] : ['blue', 'Fuel on', 'Light-up']; return ['blue', c.ign || c.n > 5 ? 'Ignition on' : 'Starter on', 'Cranking'];
  }
  if (S.mode === 'load') { const w = c.w; if (w.lack) return ['red', 'More than the APU can give', 'Overload']; if (!w.ok) return ['amber', 'Above ' + fmt(R.USE[S.use].max) + ' ft', 'No bleed air']; if (w.trim) return ['amber', 'EGT near limit: vanes close', 'Electricity first']; return S.use === 'none' ? ['green', 'Vanes at 22°', 'Electricity only'] : ['green', 'Vanes at ' + Math.round(w.igv) + '°', S.use === 'mes' ? 'Engine start' : S.use === 'one' ? 'One pack' : 'Two packs']; }
  return { gate: ['green', 'Electricity and air from the APU', 'At the gate'], gpu: ['green', 'APU off', 'Ground supply'], mes: ['blue', 'APU air turns N2, packs off', 'Start engine 2'], inop: ['amber', 'Needs an air start unit', 'APU out of order'], toff: ['green', 'Engines keep their bleed air', 'Take-off'], cruise: ['green', 'Engines supply everything', 'Cruise, APU off'], gen: ['amber', 'APU generator takes over', 'Generator 1 failed'], both: ['red', 'APU supplies electricity and air', 'Both engines failed'] }[S.ac];
}
function updCall() { const c = state(), key = c.join('|'); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`; }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const NOTE = { ms: 'Master switch on', start: 'START pressed', flap: 'Inlet flap open', crank: 'Starter turns the shaft', ign: 'Ignition on', fuel: 'Fuel on', light: 'Light-up', cutout: 'Starter and ignition off', avail: 'AVAIL', gen: 'Generator supplies the aircraft', bon: 'Bleed air on', boff: 'Bleed air off', off: 'Master switch off', cool: 'Cool-down begins', cut: 'Fuel off', shut: 'Inlet flap closes', pb: 'Fire pushbutton', fire: 'Fire warning', agent: 'Bottle discharges by itself', out: 'Fire out' };
const ABOUT = { ok: 'Master switch, then START. Everything else is automatic.', stop: 'Bleed air was in use: the APU first runs on without load.', stop0: 'No bleed air was in use: the fuel goes off at once.', hot: 'Too much fuel. The ECB stops the start at the EGT limit.', slow: 'The starter is weak. N climbs too slowly.', nof: 'Fuel flows, but there is no spark.', flap: 'The flap is not fully open, so the starter gets no power.', over: 'At 1:02 the fuel valve sticks open.', oil: 'At 1:02 the oil pressure drops.', rev: 'At 1:02 high-pressure air flows back into the APU.', fire: 'At 1:02 a fire starts near the APU.' };
const WHOT = { gate: 'The APU feeds both packs and the whole electrical system, about 120 kg of fuel per hour.', gpu: 'Ground power and a ground air unit do the work, usually at lower cost. The APU stays off.', mes: 'The packs close. All the air goes to the starter of engine 2.', inop: 'Ground power feeds the aircraft and an air start unit starts the first engine. The second can then start with air from the first.', toff: 'The packs run on APU air. The engines give no bleed air and have more margin for take-off.', cruise: 'Generators and bleed air of the engines do everything. The APU is dead weight, but ready.', gen: 'The APU generator takes over the side that failed. Bleed air is not needed from it.', both: 'Below 20,000 ft the APU can also give air for an engine start. Electricity comes back as soon as it is running.' };
function outs() {
  const c = cur, m = S.mode;
  if (m === 'start') { setHtml($('#stOut'), ABOUT[S.f]); setHtml($('#stLog'), SIM.notes.filter(n => n[0] <= S.t + 0.01).map(n => `<button type="button" class="ev" data-jump="${n[0]}"><span>${fmtT(n[0])}</span><b>${n[1] === 'fault' ? 'Automatic shutdown' : NOTE[n[1]]}</b>${n[2] ? `<small>${n[2]}</small>` : ''}</button>`).join('') || '<p class="scrcap">Nothing has happened yet.</p>'); }
  if (m === 'load') { const w = c.w; setHtml($('#ldOut'), `EGT <b>${tC(Math.round(w.egt / 5) * 5)}</b>, fuel <b>${Math.round(w.ff / 5) * 5} kg/h</b>, vanes <b>${Math.round(w.igv)}°</b>. ` + (w.lack ? bad('The generator alone needs more than the turbine can give here.') : !w.ok ? bad(`Too high: ${S.use === 'mes' ? 'engine start with APU air' : S.use === 'one' ? 'one pack' : 'two packs'} only up to ${fmt(R.USE[S.use].max)} ft.`) : w.trim ? 'The ECB closes the vanes a little: ' + bad('less air, but full electricity.') : w.scv > 0.02 ? 'The surge control valve sends ' + Math.round(w.scv * 100) + ' % of the air to the exhaust.' : 'All the air goes to the aircraft.')); }
  if (m === 'air') { setHtml($('#acOut'), WHOT[S.ac]); }
  const w = R.load({ kva: 45, use: 'two', ft: 0 }), kg = w.ff * HRS / 60; setHtml($('#fuOut'), `<b>${Math.round(kg / 5) * 5} kg</b> of fuel, about ${Math.round(kg * 3.16 / 10) * 10} kg of CO₂. With ground power and air instead: none from the APU.`); $('#hrOut').textContent = HRS + ' min';
}
function panels(now) { if (now - lastPanel < 220) return; lastPanel = now; outs(); const vis = n => !$('[data-panel=' + n + ']').hidden, big = (id, f) => { const cvs = $(id), g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); f(g, cvs.width, cvs.height); }; if ($('#leCv')) big('#leCv', (g, w, h) => { g.fillStyle = '#0a0f16'; g.fillRect(0, 0, w, h); g.translate(0, 6); if (S.mode === 'start') curves(g, w, h - 8, 1); else if (S.mode === 'load') power(g, w, h - 8, 1); else who(g); }); if (vis('start') && S.mode === 'start') big('#stCv', curves); if (vis('load') && S.mode === 'load') { big('#pwCv', power); big('#alCv', alts); } }

/* ---------- Handeln ---------- */
function runStart(f, ev) { S.f = f; S.ev = ev || []; S.k = 2; S.t = 0; S.play = true; if (S.mode !== 'start') setMode('start'); else resim(); }
function runLoad(o) { Object.assign(S, o); if (S.mode !== 'load') setMode('load', VIEWS.load.some(v => v[0] === S.view) ? S.view : 'all'); else resim(); }
function runAc(k) { S.ac = k; if (S.mode !== 'air') setMode('air'); else { resim(); setGroup(); } }
function act(c) {
  const p = c.split(':'), k = p[0], v = p[1];
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = +v === 0; }
  else if (k === 'start') runStart(v, evOf(p[2]));
  else if (k === 'ev') { S.ev = S.ev.filter(e => e[0] < S.t).concat([[+(S.t + 0.05).toFixed(2), v]]); resim(); S.play = true; }
  else if (k === 'load') runLoad({ use: v, kva: +p[2], ft: +(p[3] || 0), dT: +(p[4] || 0) });
  else if (k === 'use') runLoad({ use: v });
  else if (k === 'ac') runAc(v);
  changed(); syncUi();
}
function isActive(c) {
  const p = c.split(':'), k = p[0], v = p[1];
  switch (k) { case 'view': return S.view === v; case 'start': return S.mode === 'start' && S.f === v && evStr(S.ev) === (p[2] || ''); case 'ev': return S.ev.some(e => e[1] === v); case 'load': return S.mode === 'load' && S.use === v && S.kva === +p[2] && S.ft === +(p[3] || 0) && S.dT === +(p[4] || 0); case 'use': return S.mode === 'load' && S.use === v; case 'ac': return S.mode === 'air' && S.ac === v; }
  return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
document.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) { S.play = false; setTime(+b.dataset.jump); syncUi(); } });
const slide = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); if (S.mode === 'load') resim(); changed(); syncUi(); });
slide('#kvSl', v => { S.kva = v; }); slide('#ftSl', v => { S.ft = v; }); slide('#dtSl', v => { S.dT = v; }); slide('#hrSl', v => { HRS = v; });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
const toggle = () => { if (S.mode !== 'start') return; if (S.t >= SIM.T - 0.01 && !S.play) setTime(0); S.play = !S.play; syncUi(); };
$('#playBtn').addEventListener('click', toggle); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); }); $('#spBtn').addEventListener('click', () => { S.k = { 1: 2, 2: 4, 4: 1 }[S.k]; syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; }); document.addEventListener('keydown', e => { if (e.target.matches('input,textarea,button')) return; if (e.key === ' ') { e.preventDefault(); toggle(); } });
cv.addEventListener('pointerdown', () => { tw = null; $('#hint').classList.add('gone'); }); cv.addEventListener('wheel', () => { tw = null; }, { passive: true });
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function syncUi() {
  $$('[data-act]').forEach(b => { b.setAttribute('aria-pressed', isActive(b.dataset.act) ? 'true' : 'false'); }); const pb = $('#playBtn'); setHtml(pb, S.play ? PAUSE : PLAY); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spBtn').textContent = S.k + '×';
  $('#kvSl').value = S.kva; $('#kvOut').textContent = S.kva + ' kVA'; $('#ftSl').value = S.ft; $('#ftOut').textContent = fmt(S.ft) + ' ft'; $('#dtSl').value = S.dT; $('#dtOut').textContent = tC(R.air(S.ft, S.dT).t) + (S.dT ? ' (ISA ' + (S.dT > 0 ? '+' : '−') + Math.abs(S.dT) + ')' : ' (ISA)');
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Shaft speed at 100 %', '48,800 rpm'], ['Generator', '90 kVA, 400 Hz'], ['Fuel on', '7 % N'], ['Starter off', '60 % N'], ['AVAIL', '95 % N + 2 s'], ['EGT limit, start', '1,090 °C'], ['EGT limit, running', '675 °C'], ['Overspeed shutdown', '107 % N'], ['Bleed air, one pack', 'up to 22,500 ft'], ['Bleed air, two packs', 'up to 15,000 ft'], ['Engine start with APU air', 'up to 20,000 ft'], ['Cool-down after bleed use', '60 to 120 s'], ['Start attempts', '3, then wait 60 min']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && cur) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let wall = 0, shT = 0, lastUi = 0, hold = false, last = performance.now(); const sm = { igv: 22, scv: 0 };
function frame(now, dt) {
  if (S.play) { S.t += dt * S.k; if (S.t >= SIM.T) { S.t = SIM.T; S.play = false; syncUi(); } } if (S.mode === 'start') calc(); const run = S.mode === 'start' ? S.play ? dt : 0 : dt; wall += dt; shT += dt;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); const k = S.mode === 'start' || dt > 0.5 ? 1 : 1 - Math.exp(-dt / 0.35); sm.igv += (cur.igv - sm.igv) * k; sm.scv += (cur.scv - sm.scv) * k; const q = Object.assign({}, cur, { igv: sm.igv, scv: sm.scv }); APUG.visible = grp !== 'ac'; if (grp !== 'ac') placeApu(q, run, wall); if (grp === 'ac') { placeAc(S.mode === 'air' ? S.ac : 'gate', '', dt); for (const v of VALVES) v.upd(dt || 1); } else if (grp === 'tail') NW.apu.set(cur.bl ? 1 : 0, '#ff6a2e');
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, run); camera.updateMatrixWorld(); if (grp !== 'ac') stepVols(wall);
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; if (phone()) setHtml(ecT, vals().map(([n, v, b]) => `<tr><td>${n}</td><td class="${b ? 'bad' : ''}">${v}</td></tr>`).join('')); else drawEc(); const o = fmtT(S.t); if ($('#tOut').textContent !== o) $('#tOut').textContent = o; if (document.activeElement !== tSl) tSl.value = S.t; }
  if (shT > 0.12) { shT = 0; if (grp === 'apu') renderer.shadowMap.needsUpdate = true; } renderer.render(scene, camera); updLabels(); updCall(); panels(now);
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
if (phone()) for (const [id, h] of [['#stCv', 260], ['#pwCv', 215], ['#alCv', 280]]) { const c = $(id); c.width = 430; c.height = h; } // Schrift am Handy lesbar
buildLessons(); buildInfo(); applyTheme(); SIM = R.start('ok', []); setMode('start', 'all'); S.play = true;
Rahmen.init({ onTab: n => { if (n === 'start' && S.mode !== 'start') runStart(S.f, []); else if (n === 'load' && S.mode !== 'load') runLoad({}); else if (n === 'air' && S.mode !== 'air') runAc(S.ac); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 5000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.APU3D = { S, R, act, go, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, state, AP, NW, E, isActive, get cur() { return cur; }, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
