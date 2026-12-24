// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, simT = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden. Bruch und Unwucht teilen sich das Triebwerk ---------- */
const BUILD = { fbo: makeEng, imb: makeEng, wal: makeWall, crk: makeCrack, air: makeAir };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { fbo: [2, -8.6, 30, 24], imb: [6, -7.4, 34, 22], wal: [0.5, -5.2, 20, 14], crk: [0, -4.5, 22, 20], air: [0, -60, 1, 1] };
function setMode(m, view) {
  S.mode = m; const u = part(m); if (ENGU) ENGU.g.visible = false; for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); for (const o of [BENCH, FLOOR.m, FLOOR.s]) o.visible = m !== 'air';
  keyL.target.position.set(f[0], m === 'air' ? 0 : f[1] + 4, 0); if (m === 'fbo') keyL.position.set(-14, 14, 10); else if (m === 'air') keyL.position.set(-16, 40, 26); else keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = m === 'air' ? 12 : Math.max(9, f[2] * 0.5); Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 80 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || VIEWS[m][0][0]; buildViews(); slider(); place(0); snap = performance.now() + 600; go(S.view); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  fbo: [['front', 'From the front', 'Front'], ['near', 'Impact', 'Hit'], ['side', 'From the side', 'Side'], ['nac', 'Whole engine', 'All']],
  wal: [['sec', 'Cut', 'Cut'], ['in', 'From inside', 'Inside'], ['out', 'From outside', 'Outside']],
  imb: [['fan', 'Fan', 'Fan'], ['fuse', 'Front bearing', 'Bearing'], ['oil', 'Way of the oil', 'Oil']],
  crk: [['all', 'Blade and disc', 'All'], ['root', 'Foot', 'Foot'], ['face', 'Cross-section', 'Cut'], ['us', 'Ultrasound', 'Probe']],
  air: [['all', 'Whole aircraft', 'All'], ['front', 'From the front', 'Front'], ['top', 'From above', 'Top'], ['near', 'Engine', 'Near']],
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
    fbo: { front: () => P(1, 0, 0, -1, 0.1, 0.16, 13.6, 13.6), near: () => P(1, 4.0, -0.9, -1, 0.12, 0.1, 8.8, 6.0), side: () => P(1.6, 2.6, -1, -0.42, 0.16, 1, 9.5, 8.5), nac: () => P(3.2, 0, 0, -0.75, 0.22, 1, 19, 17) },
    wal: { sec: () => P(0.2, 0, -0.6, 0.12, 0.14, 1, 9.4, 8.8), in: () => P(-0.2, 0, -1.4, -1, 0.2, 0.75, 8.6, 8.8), out: () => P(0.8, 0, -1.4, 1, 0.24, 0.8, 8.6, 8.8) },
    imb: { fan: () => P(2.2, 0, 0, -0.75, 0.2, 1, 13.4, 13.4), fuse: () => P(3.35, 0.35, -0.4, -0.12, 0.18, 1, 4.6, 4.3), oil: () => P(6.0, 3.2, 0, -0.2, 0.16, 1, 11.6, 12.8) },
    crk: { all: () => P(0, 2.4, 0, 0.55, 0.28, 1, 16.4, 13.8), root: () => P(0, -0.2, 2.5, 0.35, 0.2, 1, 9, 5.6), face: () => P(0.75, 0.3, 3.0, 1, 1.5, 0.12, 4.4, 2.4), us: () => P(0.7, 1.0, 2.9, 1, 0.42, 0.75, 5.8, 5.0) },
    air: { all: () => P(7, 1.2, -5.75, -0.8, 0.5, 0.9, 38, 24), front: () => P(0, 1.6, -5.4, -1, 0.05, 0.02, 32, 15), top: () => P(5, 0, -4.5, -0.12, 1, 0.1, 34, 30), near: () => P(1.6, 0, 0, -0.8, 0.3, 0.9, 11, 8) },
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
const EU = () => B.fbo || B.imb, broke = () => S.ms >= R.T0;
L0('fbo', [], 'Fan blade', '4.2 kg', KC.blade, () => EU().bladeAt(0.72), 1, () => !broke()); L0('fbo', [], 'Broken blade', '', KC.blade, () => EU().bladeAt(0.6), 1, () => broke() && S.ms < 8.2); L0('fbo', [], 'Pull outwards', tons(R.pull(1.01)), KC.blade, () => EU().bladeAt(0.42), 2, () => !broke()); L0('fbo', ['near', 'front'], 'Charge', 'cuts the blade', KC.wall, () => EU().bladeAt(0.31), 1, () => S.src === 'charge' && !broke());
L0('fbo', [], 'Pieces', '', KC.blade, () => { const m = EU().mid; return LV.copy(m[m.length > 2 ? 2 : 0] || LV).multiplyScalar(KE); }, 1, () => S.ms >= 8.2 && S.ms < 34 && EU().mid.length > 1); L0('fbo', [], 'First contact', '', KC.bad, () => LV.copy(E3(FANX, 0.99, EU().hit)), 1, () => broke() && S.ms < 7); L0('fbo', [], 'Next blade', '', KC.st, () => LV.copy(EU().trailAt()), 2, () => S.ms > 6 && S.ms < 9.5); L0('fbo', ['front'], 'Gap', 'blade is missing', KC.st, () => LV.copy(EU().gap()), 3, () => S.ms > 9.5);
L0('fbo', [], 'Fan case', 'woven carbon', KC.wall, () => LV.copy(S.view === 'nac' ? E3(0.3, 1.05, 0.02) : S.view === 'side' ? E3(0.32, 1.03, 0.02) : E3(-0.1, 1.03, 0.62)), 2); L0('fbo', ['front', 'near'], 'Lining', 'soft', KC.ok, () => LV.copy(E3(0.05, 0.99, S.view === 'near' ? 0.25 : 1.1)), 3); L0('fbo', [], 'Wave', '', KC.wave, () => { let b = 0, k = 0; for (let a = 0; a < 6.28; a += 0.15) { const w = R.ringAt(RING.uRc.value, a); if (w > b) { b = w; k = a; } } return LV.copy(E3(-0.1, 1.04, k)); }, 1, () => S.wave && S.ms > 5.4 && S.ms < 40); L0('fbo', ['side', 'nac'], 'Guide vanes', '', KC.st, () => LV.copy(E3(0.95, 0.85, 0.02)), 3); L0('fbo', ['nac'], 'Intake', '', KC.st, () => LV.copy(E3(-0.5, 1.25, 0.02)), 2, () => S.nac); L0('fbo', ['nac'], 'Cowl', 'doors around the case', KC.st, () => LV.copy(E3(0.75, 1.3, 0.02)), 2, () => S.nac);
L0('wal', [], 'Piece of blade', '', KC.blade, () => LV.set(B.wal.fx - 0.9, 0.35, 0), 1); L0('wal', ['sec', 'in'], 'Lining', 'crushed first', KC.ok, () => LV.set(0.05 - 0.55, 3.0, 0), 3); L0('wal', ['sec'], 'Honeycomb', '', KC.wall, () => LV.set(0.28 - 0.3, 2.2, 0), 3); const WLX = y => LV.set(B.wal.D - 0.1 - y * y / 16 + B.wal.w * Math.exp(-y * y / 2), y, 0);
L0('wal', [], 'Metal ring', '', KC.hard, () => WLX(-1.6), 1, () => S.wk === 'hard'); L0('wal', [], 'Aramid belt', '', KC.soft, () => WLX(-1.6), 1, () => S.wk === 'soft'); L0('wal', ['sec'], 'Thin metal shell', '', KC.hard, () => LV.set(0.48 - 0.6, -2.9, 0), 2, () => S.wk === 'soft'); L0('wal', [], 'Woven carbon', '', KC.comp, () => WLX(-1.6), 1, () => S.wk === 'comp'); L0('wal', [], 'Cowl', '', KC.st, [COWL - 0.7, 3.5, 0], 2); L0('wal', ['in', 'out'], 'Wall', '', KC.st, () => WLX(2.6), 3); L0('wal', [], 'Hole', '', KC.bad, () => LV.set(B.wal.D + B.wal.w, 0.9, 0), 1, () => !B.wal.s.holds && S.wm > 0.5);
const IU = () => B.imb.s; L0('imb', ['fan'], 'Fan', '17 blades', KC.st, () => LV.copy(E3(-0.05, 0.75, 0.9)), 2); L0('imb', [], 'Unbalance', '', KC.blade, () => LV.copy(ENGU.heavy).multiplyScalar(0.12 + 0.75 * IU().U / R.pull(1)).add(V(FANX, ENGU.disp.y, ENGU.disp.z)).multiplyScalar(KE), 1, () => S.it >= 0 && S.view === 'fan'); const LF = L0('imb', ['fan'], 'Force on the engine', '', KC.wave, () => LV.copy(ENGU.disp).setX(0).normalize().multiplyScalar(0.44 + 0.75 * IU().F / R.pull(1)).add(V(0.7, 0, 0)).multiplyScalar(KE), 1, () => S.it >= 0);
L0('imb', ['fuse', 'fan'], 'Fuse', '', KC.fuse, () => LV.copy(E3(0.518, 0.21, 0)).add(V(0, 0, 0)), 1, () => S.view === 'fuse'); L0('imb', ['fuse', 'oil'], 'Front bearing', '', KC.wall, () => LV.copy(E3(0.435, 0.13, Math.PI)), 1, () => S.view === 'fuse'); L0('imb', ['fuse'], 'Fan shaft', '', KC.us, () => LV.copy(E3(0.62, 0.08, 0)), 3); L0('imb', ['oil'], 'Oil', 'from the bearing', KC.soft, () => LV.copy(E3(0.62, 0.3, 0)), 1); L0('imb', ['oil'], 'Compressor', '', KC.st, () => LV.copy(E3(1.35, 0.2, Math.PI)), 1); L0('imb', ['oil'], 'Bleed air', 'to the air conditioning', KC.us, () => LV.copy(E3(1.62, 0.95, 0)), 1);
L0('crk', ['all', 'root'], 'Foot of the blade', 'dovetail', KC.st, [0, -1.0, 4.8], 1); L0('crk', ['all', 'root'], 'Disc', '', KC.st, [-4.6, -2.4, 4.8], 1); L0('crk', ['all'], 'Pull outwards', 'once per flight', KC.blade, [0, 9.6, 0], 1, () => S.N < R.NF); L0('crk', ['root', 'all'], 'Contact face', 'coated', KC.wall, [1.15, -0.1, 4.8], 3); L0('crk', [], 'Crack', '', KC.bad, () => S.view === 'face' ? LV.copy(B.crk.p).add(V(-0.62, 0, -0.1)) : LV.copy(B.crk.p), 1, () => B.crk.a > 0.05); L0('crk', ['face'], 'Start of the crack', '', KC.blade, () => LV.copy(B.crk.p).add(V(0.62, 0, 0.1)), 2, () => B.crk.a > 0.05); L0('crk', ['us'], 'Probe', 'ultrasound', KC.us, () => LV.copy(B.crk.p).add(V(0.9, 2.3, 0)), 1); L0('crk', ['face'], 'Rough break', '', KC.st, [0, 0.35, -1.6], 2, () => B.crk.broke);
const LD = L0('air', [], 'Third of a disc', '', KC.bad, () => LV.copy(B.air.at), 1, () => S.fr === 'disc'); L0('air', [], 'Medium piece', '', KC.wall, () => LV.copy(B.air.at), 1, () => S.fr === 'small'); L0('air', [], 'Held by the case', '', KC.ok, () => LV.copy(B.air.dirV(S.dir)).multiplyScalar(1.1).setX(B.air.X()), 1, () => S.fr === 'blade'); L0('air', [], 'Direction', '', KC.st, () => LV.copy(B.air.dirV(S.dir)).multiplyScalar(S.fr === 'blade' ? 5 : 13).setX(B.air.X()), 2); L0('air', [], 'Danger zone', '', KC.st, () => LV.copy(B.air.dirV(330)).multiplyScalar({ blade: 6.5, small: 10.5, disc: 13 }[S.fr]).setX(B.air.X()), 2, () => S.view !== 'near'); const HN = { wing: ['Wing', 'fuel tank inside'], fus: ['Fuselage', ''], eng: ['Other engine', ''] }; const LH = [0, 1, 2].map(i => L0('air', [], 'Struck', '', KC.wall, () => LV.copy(B.air.dirV(S.dir)).multiplyScalar(B.air.hits[i][1]).setX(B.air.X()), 1, () => !!B.air.hits[i])); L0('air', [], 'Hydraulic line', '', KC.us, () => LV.set(10, B.air.HL[1]['at' + S.hyd][1], -B.air.HL[1]['at' + S.hyd][0]), 1, () => S.hyd !== 'off');

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const WN = { hard: 'metal', soft: 'aramid', comp: 'woven carbon' }, HW = { wing: 'wing', fus: 'fuselage', eng: 'other engine' };
const insp = () => R.found(S.meth, S.iv), hitsTxt = () => { const h = B.air.hits; return S.fr === 'blade' ? 'nothing, held' : h.length ? h.map(x => HW[x[0]]).join(', ') : 'nothing'; };
function hudHtml() {
  const m = S.mode;
  if (m === 'fbo') { const n = S.nb / 100, r = relOf(S.nb), k = r.hits.filter(h => h.ms <= S.ms && !h.k).length; return row('Time after the break', S.ms < R.T0 ? 'not yet' : f1(S.ms - R.T0) + ' ms') + row('Fan speed', fmt(Math.min(R.NMAX, S.nb / 100 * R.N100)) + ' /min') + row('Speed of the tip', fmt(R.vtip(n)) + ' m/s') + (broke() ? row('Pieces of the blade', String(1 + r.brk.filter(b => b >= 0 && b <= S.ms).length), true) : row('Pull on the blade', tons(R.pull(n)))) + row('Energy of the blade', kJ(R.energy(n))); }
  if (m === 'wal') { const s = B.wal.s; return row('Energy at the wall', kJ(s.E), !s.holds) + row('Wall can hold', kJ(s.cap)) + row('Way to stop', s.holds ? fmt(s.d * 1000) + ' mm' : 'goes through', !s.holds) + row('Mean force', tons(s.F / 2)) + row('Mass of the ring', fmt(s.m) + ' kg'); }
  if (m === 'imb') { const s = IU(); return row('Time', S.it < 0 ? 'before' : f1(S.it) + ' s') + row('N1', pct(100 * s.n)) + row('Unbalance', tons(s.U)) + row('Force on the engine', tons(s.F), s.F > 2e5) + row('Front bearing', !S.lrd ? 'held tightly' : s.soft ? 'fuse broken' : 'fuse whole', s.soft) + row('Smoke', s.smoke > 0.05 ? 'yes' : 'no', s.smoke > 0.05); }
  if (m === 'crk') { const a = B.crk.a, f = insp(); return row('Flights', fmt(S.N)) + row('Depth of the crack', S.N >= R.NF ? 'broken' : a < 0.05 ? 'none' : f1(a) + ' mm', a > 2) + row('Inspection', { us: 'ultrasound', dye: 'dye', eye: 'by eye' }[S.meth]) + row('Finds it at', f ? fmt(f) : 'too late', !f); }
  return row('Piece', { blade: 'fan blade', small: 'medium', disc: 'third of a disc' }[S.fr]) + row('Spread', '± ' + R.FRAG[S.fr].a + '°') + row('Struck', hitsTxt(), S.fr !== 'blade' && B.air.hits.length > 0) + (S.hyd !== 'off' ? row('Hydraulics left', (3 - B.air.cut.filter(Boolean).length) + ' of 3', B.air.cut.some(Boolean)) : '');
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

/* Stösse auf die Wand über der Zeit: je 0.5 ms zusammengezählt */
function drawForce(cvs, small) {
  if (S.mode === 'imb') return drawShake(cvs, small); const r = relOf(S.nb), n = 40, b = new Array(n).fill(0); r.hits.forEach(h => { if (!h.k) { const i = Math.floor((h.ms - R.T0) / 0.5); if (i >= 0 && i < n) b[i] += h.J / 0.0005; } }); const mx = 260 * 9810 * 10, q = axes(cvs, small, 0, 260, [0, 100, 200], small ? [[0, '0'], [1, '20 ms']] : [[0, '0'], [0.25, '5'], [0.5, '10'], [0.75, '15'], [1, '20 ms']], 'Force on the case, tonnes (mean of 0.5 ms)'), g = q.g, w = q.X(1 / n) - q.X(0);
  b.forEach((F, i) => { const t = i * 0.5 + R.T0, on = t <= S.ms; g.globalAlpha = on ? 1 : 0.25; g.fillStyle = on ? KC.wave : KC.st; const v = Math.min(260, F / 9810); g.fillRect(q.X(i / n) + 1, q.Y(v), w - 2, q.bot - q.Y(v)); }); g.globalAlpha = 1; const u = clamp((S.ms - R.T0) / 20, 0, 1); g.strokeStyle = KC.blade; g.lineWidth = 3; g.beginPath(); g.moveTo(q.X(u), q.top); g.lineTo(q.X(u), q.bot); g.stroke();
}
/* Drei Wände: Energie, die sie halten, gegen die Energie der Schaufel */
function drawWall(cvs, small) {
  const q = axes(cvs, small, 0, 200, [0, 50, 100, 150, 200], [], 'Energy the wall can hold, kJ'), g = q.g, E = R.eWall(S.wn / 100) / 1000; ['hard', 'soft', 'comp'].forEach((k, i) => { const s = R.shot(k, S.wn / 100, S.wt / 100), v = s.cap / 1000, x = q.X((i + 0.16) / 3), w = q.X(0.68 / 3) - q.X(0); g.globalAlpha = k === S.wk ? 1 : 0.35; g.fillStyle = KC[k]; g.fillRect(x, q.Y(v), w, q.bot - q.Y(v)); g.globalAlpha = 1; txt(g, small ? fmt(s.m) + ' kg' : fmt(s.m) + ' kg, ' + fmt(s.F / 2 / 9810) + ' t', x + w / 2, q.bot - 10, k === S.wk ? '#ffffff' : q.ink, 'center', small ? 18 : 15); g.font = `500 ${small ? 18 : 16}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'center'; g.fillText({ hard: 'metal', soft: 'aramid', comp: 'carbon' }[k], x + w / 2, q.bot + 24); });
  g.strokeStyle = KC.blade; g.lineWidth = 4; g.beginPath(); g.moveTo(q.X(0), q.Y(E)); g.lineTo(q.X(1), q.Y(E)); g.stroke(); if (!small) txt(g, 'blade ' + fmt(E) + ' kJ', q.X(0.01), q.Y(158), KC.blade, 'left', 17);
}
const TX = t => t < 2 ? 0.3 * Math.max(0, t) / 2 : 0.3 + 0.7 * (t - 2) / 58, LG = v => Math.log10(Math.max(0.1, v)); // Zeitachse: die ersten 2 s gedehnt
function drawShake(cvs, small) {
  const q = axes(cvs, small, -0.3, 2.1, [], small ? [[0, '0'], [0.3, '2 s'], [1, '60 s']] : [[0, '0'], [0.15, '1'], [0.3, '2 s'], [0.3 + 0.7 * 18 / 58, '20 s'], [0.3 + 0.7 * 38 / 58, '40'], [1, '60 s']], 'Force on the engine, tonnes'), g = q.g; for (const v of [1, 10, 100]) { g.strokeStyle = q.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(q.X(0), q.Y(LG(v))); g.lineTo(q.X(1), q.Y(LG(v))); g.stroke(); g.font = `500 ${small ? 18 : 15}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'right'; g.fillText(String(v), q.X(0) - 5, q.Y(LG(v)) + 6); }
  for (const l of [!S.lrd, S.lrd]) { const P = []; for (let i = 0; i <= 160; i++) { const u = i / 160, t = u < 0.3 ? u / 0.3 * 2 : 2 + (u - 0.3) / 0.7 * 58, s = R.run(t + 0.001, { lrd: l, sec: S.sec, kt: S.kt }); P.push([q.X(u), q.Y(LG(s.F / 9810))]); } g.globalAlpha = l === S.lrd ? 1 : 0.4; poly(g, P, l ? KC.fuse : KC.bad, l === S.lrd ? (small ? 6 : 5) : 3, l === S.lrd ? null : [8, 7]); g.globalAlpha = 1; } txt(g, 'with fuse', q.X(0.97), q.Y(LG(1.5)), KC.fuse, 'right', small ? 19 : 16); txt(g, 'without fuse', q.X(0.4), q.Y(LG(42)), KC.bad, 'left', small ? 19 : 16); const s = IU(); if (S.it >= 0) dot(g, q.X(clamp(TX(S.it), 0, 1)), q.Y(LG(s.F / 9810)), S.lrd ? KC.fuse : KC.bad, small ? 11 : 9);
}
function drawSpeed(cvs, small) {
  const q = axes(cvs, small, 0, 35, [0, 10, 20, 30], small ? [[0, '150'], [1, '340 kt']] : [[0, '150'], [0.263, '200'], [0.526, '250'], [0.789, '300'], [1, '340 kt']], 'Swing of the fan when windmilling, mm'), g = q.g, f = (kt, l) => R.shake(R.wind(kt), l).x * 1000; line(g, 80, q.X, u => q.Y(f(150 + 190 * u, true)), KC.fuse, small ? 6 : 5); line(g, 80, q.X, u => q.Y(f(150 + 190 * u, false)), KC.bad, 3, [8, 7]); const u = (S.kt - 150) / 190; dot(g, q.X(u), q.Y(f(S.kt, S.lrd)), S.lrd ? KC.fuse : KC.bad, small ? 11 : 9); txt(g, 'fuse broken', q.X(0.98), q.Y(22), KC.fuse, 'right', small ? 19 : 16); txt(g, 'held tightly', q.X(0.98), q.Y(2.6), KC.bad, 'right', small ? 19 : 16);
}
/* Anzeigen der beiden Triebwerke, vom Rütteln verwischt */
function drawInst(cvs, small) {
  const q = chartBase(cvs), g = q.g, W = cvs.width, H = cvs.height, s = IU(), on = S.it >= 0, amp = on ? clamp(Math.sqrt(s.F / 9810) * 0.9 + s.x * 90, 0, 9) * W / 640 : 0; g.fillStyle = '#0a0e14'; g.fillRect(0, 0, W, H); const L = s.off, e1 = on ? L ? 180 + 420 * Math.exp(-(S.it - 20) / 12) : 720 + 160 * smooth(S.it, 0, 4) : 700, vib = on ? clamp(10 * s.x * 1000 / 26 * (s.soft ? 1 : 1.6) + 1.2, 0, 10) : 0.4;
  const N = amp > 0.6 ? 4 : 1; for (let k = 0; k < N; k++) { const j = N > 1 ? amp * Math.sin(UT.value * 41 + k * 1.9) : 0, i = N > 1 ? 0.6 * amp * Math.sin(UT.value * 33 + k * 2.6) : 0; g.save(); g.translate(i, j); g.globalAlpha = N > 1 ? 0.42 : 1; const R1 = H * 0.2; [[0.27, 100 * s.n, e1, vib, !on || !L], [0.73, 97, 705, 0.5, true]].forEach(([x, n1, eg, vb, ok]) => { const cx = W * x, cy = H * 0.3, A = v => Math.PI * (0.85 + 1.3 * clamp(v / 110, 0, 1)); g.lineWidth = 4 * W / 640; g.strokeStyle = '#e8edf3'; g.beginPath(); g.arc(cx, cy, R1, A(0), A(101)); g.stroke(); g.strokeStyle = '#ff4a4a'; g.beginPath(); g.arc(cx, cy, R1, A(101), A(110)); g.stroke(); const c = n1 < 80 ? '#ffb020' : '#35e07a'; g.strokeStyle = c; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R1 * 0.95 * Math.cos(A(n1)), cy + R1 * 0.95 * Math.sin(A(n1))); g.stroke(); g.textAlign = 'center'; g.fillStyle = c; g.font = `700 ${H * 0.085}px ${FONT}`; g.fillText(f1(n1), cx, cy + R1 * 0.75); g.font = `600 ${H * 0.075}px ${FONT}`; g.fillStyle = '#35e07a'; g.fillText(fmt(eg), cx, H * 0.7); g.fillStyle = vb > 5 ? '#ffb020' : '#35e07a'; g.fillText(f1(vb), cx, H * 0.86); }); g.fillStyle = '#6fd3ff'; g.textAlign = 'center'; g.font = `600 ${H * 0.06}px ${FONT}`; g.fillText('N1 %', W / 2, H * 0.32); g.fillText('EGT °C', W / 2, H * 0.7); g.fillText('VIB N1', W / 2, H * 0.86); g.fillText('1', W * 0.27, H * 0.08); g.fillText('2', W * 0.73, H * 0.08); g.restore(); } g.globalAlpha = 1;
}
function drawCrack(cvs, small) {
  const q = axes(cvs, small, 0, 12, [0, 4, 8, 12], small ? [[0, '0'], [1, '34,000']] : [[0, '0'], [0.294, '10,000'], [0.588, '20,000'], [0.882, '30,000 flights']], 'Depth of the crack, mm'), g = q.g, X = N => q.X(N / 34000); const a0 = R.ASEE[S.meth]; g.fillStyle = 'rgba(31,168,102,.14)'; g.fillRect(q.X(0), q.top, X(R.NF) - q.X(0), q.Y(a0) - q.top); g.strokeStyle = KC.ok; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(q.X(0), q.Y(a0)); g.lineTo(q.X(1), q.Y(a0)); g.stroke(); g.setLineDash([]); txt(g, 'can be seen', q.X(0.02), q.Y(a0) - 8, KC.ok, 'left', small ? 19 : 16);
  const f = insp(); for (let N = 20000; N <= R.NF; N += S.iv) { g.strokeStyle = N === f ? KC.ok : KC[S.meth]; g.lineWidth = N === f ? 5 : 2; g.globalAlpha = f && N > f ? 0.25 : 1; g.beginPath(); g.moveTo(X(N), q.bot); g.lineTo(X(N), q.bot - (N === f ? 60 : 26)); g.stroke(); } g.globalAlpha = 1; line(g, 160, q.X, u => q.Y(R.crack(Math.min(R.NF - 1, u * 34000))), KC.bad, small ? 6 : 5); dot(g, X(S.N), q.Y(clamp(R.crack(S.N), 0, 12)), KC.bad, small ? 11 : 9);
}
/* Uhr der Richtungen, von vorn gesehen, linkes Triebwerk: der Rumpf liegt links im Bild */
function drawDial(cvs, small) {
  const q = chartBase(cvs), g = q.g, W = cvs.width, H = cvs.height, cx = W * 0.5, cy = H * 0.5, r = H * 0.42; for (let c = 0; c < 360; c += 2) { const h = S.fr === 'blade' ? [] : R.path(c).filter(x => x[0] !== 'wing' || S.sta === 'turb').map(x => x[0]), a0 = (-90 - c - 2) * DEG, a1 = (-90 - c + 0.2) * DEG; g.fillStyle = h.includes('fus') ? KC.bad : h.includes('eng') ? KC.fuse : h.includes('wing') ? KC.warn : S.fr === 'blade' ? KC.ok : q.grid; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.arc(cx, cy, r * 0.62, a1, a0, true); g.fill(); }
  const a = (-90 - S.dir) * DEG; g.strokeStyle = q.ink; g.lineWidth = small ? 7 : 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * 1.04 * Math.cos(a), cy + r * 1.04 * Math.sin(a)); g.stroke(); dot(g, cx, cy, q.ink, small ? 10 : 9); const L = S.fr === 'blade' ? [[KC.ok, 'held']] : [[KC.bad, 'fuselage'], [KC.fuse, 'engine'], [KC.warn, 'wing']].slice(0, S.sta === 'turb' ? 3 : 2); L.forEach(([c, t], i) => { g.fillStyle = c; g.fillRect(10, 14 + i * 28, 16, 16); txt(g, t, 32, 28 + i * 28, q.muted, 'left', small ? 19 : 17); });
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'fbo') h = !broke() ? S.src === 'charge' ? '<b>Test stand.</b> The charge at the foot is ready.' : 'All 18 blades are still in place.' : S.ms < 5.35 ? '<b>The blade is free</b> and flies straight on.' : S.ms < 7.2 ? 'The tip rubs along the case, the foot swings out.' : S.ms < 10 ? bad('The next blade hits it.') + ' It breaks into pieces.' : S.ms < 30 ? 'The pieces run around the case and move <b>back</b> with the air. Some go forwards.' : good('Contained.') + ' Nothing has gone through the wall.';
  else if (m === 'wal') { const s = B.wal.s; h = s.holds ? good('It holds.') + ` ${fmt(100 * s.margin)} % more energy would be possible.` + (S.wk === 'soft' ? ' The belt bulges far out.' : S.wk === 'hard' ? ' The piece bounces back.' : ' The wall is cracked.') : bad('It goes through.') + ` The piece flies on with ${fmt(s.vr)} m/s.`; }
  else if (m === 'imb') { const s = IU(); h = S.it < 0 ? 'Take-off thrust. In a moment a blade breaks.' : s.off ? `Shut down. The airflow turns the fan at <b>${fmt(100 * s.n)} % N1</b>.` + (Math.abs(s.r - 1) < 0.12 && s.soft ? ' ' + bad('Worst airspeed for the vibration.') : '') : s.soft ? good('The fuse is broken.') + ` The engine feels only ${tons(s.F)} instead of ${tons(R.shake(s.n, false).F)}.` : bad('Strong shaking.') + ` ${tons(s.F)} pull on the engine, in a circle.`; if (s.smoke > 0.05) h += ' ' + bad('Smoke in the bleed air.'); }
  else if (m === 'crk') { const f = insp(); h = S.N >= R.NF ? bad('The blade has broken.') : B.crk.a < 0.05 ? 'No crack yet. ' : `The crack is <b>${f1(B.crk.a)} mm</b> deep. ${fmt(R.NF - S.N)} flights are left. `; h += ' ' + (f ? good('This inspection finds it') + ` at ${fmt(f)} flights.` : bad('This inspection finds it too late.')); }
  else { const n = B.air.cut.filter(Boolean).length; h = S.fr === 'blade' ? good('The case holds the blade.') + ' The zone shows where a piece would fly without it.' : B.air.hits.length ? bad('Struck:') + ' ' + hitsTxt() + '.' : good('Nothing struck') + ' in this direction.'; if (S.hyd !== 'off' && S.fr !== 'blade') h += n === 3 ? ' ' + bad('All three hydraulic systems are cut.') : n ? ` ${3 - n} hydraulic systems still work.` : ''; }
  setHtml($('#' + CVB[m] + 'Txt'), h);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'fbo') c = !broke() ? null : S.ms < 7.2 ? ['amber', 'Blade', 'Free'] : S.ms < 12 ? ['red', 'Blade', 'In pieces'] : S.ms > 34 ? ['green', 'Case', 'Contained'] : null;
  else if (m === 'wal') c = S.wm < 0.6 ? null : B.wal.s.holds ? ['green', 'Wall', 'It holds'] : ['red', 'Wall', 'Through'];
  else if (m === 'imb') { const s = IU(); c = S.it < 0 ? null : s.smoke > 0.3 ? ['amber', 'Bleed air', 'Smoke'] : s.F > 3e5 ? ['red', 'Vibration', 'Severe'] : s.soft && S.it < 3 ? ['blue', 'Bearing', 'Fuse broken'] : s.off ? ['grey', 'Fan', 'Windmilling'] : null; }
  else if (m === 'crk') c = S.N >= R.NF ? ['red', 'Blade', 'Broken'] : B.crk.a > 2 ? ['amber', 'Crack', f1(B.crk.a) + ' mm'] : null;
  else c = S.fr === 'blade' ? ['green', 'Fan blade', 'Contained'] : B.air.cut.every(Boolean) ? ['red', 'Hydraulics', 'All three lost'] : B.air.hits.length ? ['amber', 'Struck', HN[B.air.hits[0][0]][0]] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function reset() { Object.assign(S, { ch: '', ms: 3, go: true, nb: 101, nac: false, wave: false, src: 'crack', wk: 'comp', wn: 101, wt: 100, wm: -3, wgo: true, it: -1, igo: true, lrd: true, sec: true, kt: 250, N: 0, meth: 'us', iv: 1600, cgo: false, fr: 'disc', sta: 'turb', dir: 70, hyd: 'off' }); }
const NUM = { ms: 'fbo', nb: 'fbo', wn: 'wal', wt: 'wal', wm: 'wal', it: 'imb', kt: 'imb', N: 'crk', iv: 'crk', dir: 'air' }, FLAG = { nac: 'fbo', wave: 'fbo', lrd: 'imb', sec: 'imb' }, WORD = { src: 'fbo', wk: 'wal', meth: 'crk', fr: 'air', sta: 'air', hyd: 'air' }, CHS = { force: 'imb', speed: 'imb', inst: 'imb', crack: 'crk', wall: 'wal' };
const again = () => { S.it = -1; S.igo = true; if (ENGU) ENGU.clearTrail(); }, fire = () => { S.wm = -3; S.wgo = true; };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) act('mode:' + m); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; go(v); changed(); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); setMode(v); } }
  else if (NUM[k]) { to(NUM[k]); S[k] = +v; if (k === 'ms') S.go = false; if (k === 'nb') { S.ms = 3; S.go = true; } if (k === 'wn' || k === 'wt') fire(); if (k === 'wm') S.wgo = false; if (k === 'it') { S.igo = false; ENGU.clearTrail(); } if (k === 'N') S.cgo = false; if (k === 'kt' && S.it < 32) { S.it = 40; S.sec = true; S.igo = false; } }
  else if (FLAG[k]) { to(FLAG[k]); S[k] = v === '1'; if (k === 'nac') { if (S.nac && S.view !== 'nac') { S.view = 'nac'; go('nac'); } else if (!S.nac && S.view === 'nac') { S.view = 'front'; go('front'); } } if (k === 'wave' && S.wave && (S.ms < 5 || S.ms > 30)) { S.ms = 4.8; S.go = true; } if (k === 'lrd') again(); if (k === 'sec') { if (S.it < 20 && S.it > 0) S.igo = true; else again(); } }
  else if (WORD[k]) { to(WORD[k]); S[k] = v; if (k === 'wk') fire(); if (k === 'src') { S.ms = 2.8; S.go = false; } }
  else if (k === 'go') { to('fbo'); S.ms = 3; S.go = true; } else if (k === 'shoot') { to('wal'); fire(); } else if (k === 'again') { to('imb'); again(); } else if (k === 'grow') { to('crk'); S.N = 0; S.cgo = true; }
  else if (k === 'ch') { if (!(v === 'force' && S.mode === 'fbo')) to(CHS[v]); S.ch = v; }
  slider(); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view' || k === 'mode' || WORD[k]) return S[k] === v; if (k === 'ms' || k === 'it') return Math.abs(S[k] - v) < 0.051 && !(k === 'ms' ? S.go : S.igo); if (NUM[k]) return S[k] === +v; if (FLAG[k]) return S[k] === (v === '1'); if (k === 'ch') return chart() === v;
  if (k === 'go') return S.mode === 'fbo' && S.go; if (k === 'shoot') return S.wgo; if (k === 'again') return S.mode === 'imb' && S.igo; if (k === 'grow') return S.cgo; return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil: Zeit, Flüge oder Richtung. Zeit der Unwucht mit gedehnten ersten Sekunden */
const I2 = { to: t => t < 0 ? 0 : 1000 * TX(t) * 0.98 + 20, from: u => { if (u < 20) return -1; const x = (u - 20) / 980; return x < 0.3 ? x / 0.3 * 2 : 2 + (x - 0.3) / 0.7 * 58; } }, same = { to: x => x, from: x => x }, ten = { to: x => x * 10, from: x => x / 10 }, hund = { to: x => x * 100, from: x => x / 100 };
const FM = { ms: n => f1(Math.abs(n - 5) < 0.05 ? 0 : n - 5) + ' ms', wm: n => f1(n) + ' ms', it: n => n < 0 ? 'before' : n < 10 ? f1(n) + ' s' : fmt(n) + ' s', N: fmt, dir: n => fmt(n) + '°', wn: pct, wt: pct, kt: n => fmt(n) + ' kt' };
const SLI = { fbo: ['ms', 'Time', 0, 600, ten, 'go'], wal: ['wm', 'Time', -300, 400, hund, 'wgo'], imb: ['it', 'Time', 0, 1000, I2, 'igo'], crk: ['N', 'Flights', 0, 33000, same, 'cgo'], air: ['dir', 'Direction', 0, 359, same, ''] };
const ICP = '<path d="M8 5l11 7-11 7z"/>', ICH = '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';
function slider() { const [k, n, a, b, f, gk] = SLI[S.mode], e = $('#tSl'), p = $('#tPl'); if (e._k !== S.mode) { e._k = S.mode; e.min = a; e.max = b; e.step = b > 5000 ? 50 : 1; e.setAttribute('aria-label', n); setOut('#tNm', n); p.hidden = !gk; p.style.display = gk ? '' : 'none'; } const x = Math.round(f.to(S[k])); if (+e.value !== x) e.value = x; setOut('#tOut', FM[k](S[k])); const on = gk && S[gk] && S.play; if (p._on !== on) { p._on = on; p.firstElementChild.innerHTML = on ? ICH : ICP; p.setAttribute('aria-label', on ? 'Pause' : 'Play'); } }
$('#tSl').addEventListener('input', e => { const L = SLI[S.mode]; act(L[0] + ':' + L[4].from(+e.target.value)); });
const ENDS = { fbo: 60, wal: 4, imb: 60, crk: R.NF }, STARTS = { fbo: 3, wal: -3, imb: -1, crk: 0 };
$('#tPl').addEventListener('click', () => { const L = SLI[S.mode], g = L[5]; if (!g) return; if (S[g] && S.play) S[g] = false; else { if (S[L[0]] >= ENDS[S.mode] - 1e-6) { S[L[0]] = STARTS[S.mode]; if (ENGU) ENGU.clearTrail(); } S.play = true; S[g] = true; } slider(); syncUi(); });
const MS = ['wn', 'wt', 'kt', 'N', 'dir']; for (const k of MS) $('#' + k + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { fbo: 'Fan of the LEAP-1A', wal: 'Fan case', imb: 'After the break', crk: 'Foot of the blade', air: 'Airbus A321neo' }, CVB = { fbo: 'b', crk: 'b', wal: 'w', imb: 'i', air: 'a' };
const CHN = { force: 'Force on the engine', speed: 'Vibration and airspeed', inst: 'Engine instruments', crack: 'Growth of the crack', wall: 'Three walls compared', dial: 'What lies in the way', hits: 'Blows against the case' }, DRAW = { force: drawForce, hits: drawForce, speed: drawSpeed, inst: drawInst, crack: drawCrack, wall: drawWall, dial: drawDial };
const CHD = { fbo: 'force', wal: 'wall', imb: 'force', crk: 'crack', air: 'dial' }, chart = () => CHS[S.ch] === S.mode ? S.ch : CHD[S.mode];
function syncUi() {
  const m = S.mode; $('#fboBox').hidden = m !== 'fbo'; $('#crkBox').hidden = m !== 'crk'; $('#' + CVB[m] + 'H').textContent = CHN[m === 'fbo' ? 'hits' : chart()];
  acts(); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const k of MS) { const e = $('#' + k + 'Sl'); if (+e.value !== S[k]) e.value = S[k]; setOut('#' + k + 'Out', FM[k](S[k])); } slider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); $('#hud').classList.toggle('ch', !!S.ch); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function acts() { $$('[data-act]').forEach(b => { const v = String(!!isActive(b.dataset.act)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); }
function buildInfo() {
  const n = 1.01, sp = [['N1 limit of the LEAP-1A', fmt(R.NMAX) + ' per minute'], ['Fan blades', '18, together 76 kg'], ['Speed of the tip', fmt(R.vtip(n)) + ' m/s'], ['Pull on one blade', tons(R.pull(n))], ['Energy of one blade', kJ(R.energy(n))], ['Test: engine left alone', '15 seconds'], ['Third of a disc', '± 3°'], ['Piece of a fan blade', '± 15°']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, cT = 0;
function place(dt) {
  const m = S.mode, u = part(m), L = SLI[m]; shT += dt; simT += dt; cT += dt;
  if (dt > 0.001 && L[5] && S[L[5]]) {
    if (m === 'fbo') S.ms += dt * (S.ms < 9.5 ? 1.15 : S.ms < 16 ? 2 : 4.5); else if (m === 'wal') S.wm += dt * (S.wm < -0.3 ? 2.2 : 0.8); else if (m === 'imb') S.it += dt * (S.it < 0 ? 0.6 : S.it < 0.6 ? 0.22 : S.it < 3 ? 1 : 3); else S.N += dt * (S.N < R.NINI ? 3600 : 2000);
    if (S[L[0]] >= ENDS[m]) { S[L[0]] = ENDS[m]; S[L[5]] = false; syncUi(); } if (cT > 0.1) { cT = 0; slider(); acts(); if (m === 'crk') { $('#NSl').value = S.N; setOut('#NOut', fmt(S.N)); } }
  }
  u.upd(dt); if (m === 'imb') { const s = u.s; setLabel(LF, 'Force on the engine', tons(s.F)); } if (m === 'air') { LH.forEach((l, i) => { const h = u.hits[i]; if (h) setLabel(l, 'Struck', HN[h[0]][0].toLowerCase()); }); }
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > (m === 'fbo' && S.go ? 0.03 : 0.15) && m !== 'air') { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()](c); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()](hudCv, true); }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('fbo', 'front');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { fbo: ['fbo', 'crk'], wal: ['wal'], imb: ['imb'], air: ['air'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.FBO3D = { S, R, B, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
