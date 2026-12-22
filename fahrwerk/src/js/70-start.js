// Start: Teil wählen, Zeit, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, cur = {};
const sm = { st: 0, gap: 0.2, lift: 0, p: 0, wear: 0, ex: 0, def: 0.93, w: 2.6, spool: 0, tw: 0, slip: 0 };       // gezeigte Werte laufen den gewählten nach
let snapNext = true; const snap = () => { snapNext = true; };
const heatO = () => ({ fan: S.fan, worn: S.worn }), asOn = () => S.as ? 1 : 0, ea = () => S.early ? 1 : 0;
const manual = () => S.mode === 'skid' && S.slip !== null;
const runT = () => ({ leg: R.DROP_T, lock: LOCK_T, heat: R.HEAT_T, skid: S.slip === null ? Math.min(30, R.stop(S.surf, asOn(), ea()).T) : 0, nose: S.ns === 'shim' ? 6 : 0, loop: R.LOOP_T })[S.mode] || 0;
const speed = () => S.mode === 'leg' ? (S.t < 1.3 ? 0.22 : 0.6) : S.mode === 'heat' ? (S.t < 1 ? 0.35 : 2.2) : 1;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
function setTime(t) { S.t = clamp(t, 0, runT() || 0); changed(); }
const G0 = { leg: [LG, PAD], lock: [LG], wheel: [WG, FP.g], brake: [WG], heat: [WG, HT.g], skid: [WG, SK.g], nose: [NG], fleet: [FT.g], loop: [LP.g] }, ALLG = [...new Set(Object.values(G0).flat())];
const legIdle = { zb: 0, zw: 0, s: 0, v: 0, p: R.L.p0 };
function setMode(m, t, view) {
  S.mode = m; ALLG.forEach(g => { g.visible = G0[m].includes(g); }); const fl = { leg: [0, -0.82, 0, 44, 36], lock: [0, -30, 0, 1, 1], wheel: [0, 0, 0, 20, 14], brake: [0, 0, 0, 1, 1], heat: [0, 0, 0, 22, 18], skid: [0, -0.02, 0, 1, 1], nose: [0, 0, 0, 26, 20], fleet: [0, 0, 0, 30, 30], loop: [0, -0.02, 0, 1, 1] }[m]; FLOOR.put(...fl); FLOOR.m.visible = fl[3] > 1; FLOOR.s.visible = fl[3] > 1 || m === 'loop';
  const kc = { leg: [0, 11, 16], lock: [0, 14, 16], skid: [0, 7, 14], fleet: [0, 3, 16], nose: [0, 6, 13] }[m] || [0, 5, 13]; keyL.target.position.set(0, kc[1] * 0.6, 0); keyL.position.set(9, kc[1] + 14, 9); Object.assign(keyL.shadow.camera, { left: -kc[2], right: kc[2], top: kc[2], bottom: -kc[2], far: 60 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.target.updateMatrixWorld();
  if (m === 'fleet') showAc(S.ac); buildViews(); setTime(t || 0); snap(); lastY = m; if (m === 'heat') { const h = R.heatAt(S.stop, heatO(), S.t); WG.position.y = WR.R - (h.melt ? 2.62 : 0.93); } go(view || defView()); changed();
}
const defView = () => ({ leg: 'strut', lock: 'all', wheel: 'cut', brake: 'cut', heat: 'cut', skid: 'all', nose: 'all', fleet: 'all', loop: 'all' })[S.mode];

/* ---------- Kameras ---------- */
const VIEWS = {
  leg: [['all', 'Whole leg', 'Leg'], ['strut', 'Inside the strut', 'Strut'], ['head', 'Oil valve', 'Valve'], ['link', 'Torque links', 'Links']],
  lock: [['all', 'Whole leg', 'Leg'], ['stay', 'Side stay and lock', 'Lock']],
  wheel: [['cut', 'Wheel, cut open', 'Wheel'], ['tyre', 'Tyre section', 'Tyre'], ['side', 'Sidewall', 'Side'], ['rim', 'Rim halves', 'Rim'], ['foot', 'On the ground', 'Ground']],
  brake: [['cut', 'Brake, cut open', 'Cut'], ['ex', 'Pulled apart', 'Apart'], ['pist', 'Piston side', 'Pistons'], ['pin', 'Wear pin', 'Pin']],
  heat: [['cut', 'Wheel, cut open', 'Wheel'], ['fuse', 'Fuse plug', 'Plug'], ['zone', 'Danger zones', 'Zones']],
  skid: [['all', 'Wheel and valve', 'All'], ['tyre', 'Tyre on the runway', 'Tyre'], ['valve', 'Anti-skid valve', 'Valve']],
  nose: [['all', 'Whole nose gear', 'Gear'], ['rack', 'Steering', 'Steering'], ['side', 'From the side', 'Side'], ['cam', 'Centring cams', 'Cams']],
  fleet: [['all', 'Whole aircraft', 'Aircraft'], ['main', 'Main gear', 'Main'], ['nose', 'Nose gear', 'Nose']],
  loop: [['all', 'From above', 'Above'], ['low', 'From behind', 'Behind']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud ? (ph ? 0 : 268) : 0, t = ph ? 46 : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// x, y, z: Ziel, dx, dy, dz: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen (dm)
const RP = (x, y, z) => FT.ac[S.ac].h.localToWorld(V(x, y, z));
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, m = S.mode, Y = WR.R - 0.93, y0 = WG.position.y;                  // Radmitte über dem Boden
  if (m === 'leg') return { all: () => P(0, 12.2, -2.2, 1, 0.12, 0.32, 21, 27), strut: () => P(0, 14.2, 0, 1, 0.05, 0.1, 8, 16.5), head: () => P(0, headY(), 0, 1, 0.08, 0.1, 5, 6.2), link: () => P(-1.4, 9.6, 0, -0.75, 0.16, 0.8, 12, 13) }[id]();
  if (m === 'lock') return { all: () => P(0, 14, -5.5, 1, 0.02, 0.12, 27, 31), stay: () => P(0, 23.6, -5.2, 1, 0.06, 0.06, 14, 11) }[id]();
  if (m === 'wheel') return { cut: () => P(0, Y, 0, 1, 0.5, 0.72, 13.4, 13.8), tyre: () => P(-1.2, Y + 4.3, 0.2, 0.8, 0.5, 0.42, 8.4, 6.6), side: () => P(0, Y, 2, 0.16, 0.06, 1, 13.4, 13.4), rim: () => P(0, Y + 1.9, 0, 1, 0.22, 0.3, 6.6, 5.4), foot: () => P(4.6, phone() ? 2.4 : 3.3, 0, 1, 0.42, 0.42, 16, phone() ? 19.5 : 17.5) }[id]();
  if (m === 'brake') return { cut: () => P(0.2, 0.7, -0.9, 1, 0.42, 0.34, 7.6, 7.0), ex: () => P(0, 0, 4.6, 1, 0.3, 0.42, 21, 9.5), pist: () => P(0, 0.2, -2.4, 0.45, 0.28, -1, 7.4, 6.8), pin: () => P(-0.7, 1.3, -2.9, -0.42, 0.3, -1, 2.8, 2.6) }[id]();
  if (m === 'heat') return { cut: () => P(0, Y - 0.3, 0, 1, 0.46, 0.55, 13.4, 14.2), fuse: () => P(0, y0 + 2.6, -0.6, 1, 0.16, 0.1, 5.4, 4.0), zone: () => P(0, Y - 4, 0, 0.75, 1, 0.55, 32, 26) }[id]();
  if (m === 'skid') return { all: () => phone() ? P(1, 9.2, 0, 0.1, 0.14, 1, 22, 24) : P(1.2, 9.2, 0, 0.16, 0.14, 1, 24, 22), tyre: () => P(0, 5.2, 0, 0.3, 0.22, 1, 16, 13), valve: () => P(-1.4, 16, -2, 0.08, 0.06, 1, 16, 9) }[id]();
  if (m === 'nose') return { all: () => P(0.6, 8.4, 0, 0.9, 0.22, 0.75, 17, 20), rack: () => P(0.6, 11.2, 0, 1, 0.55, 0.4, 13.5, 8.0), side: () => P(0.8, 7.4, 0, 0.08, 0.07, 1, 13, 17.5), cam: () => P(-0.5, S.air ? 12.4 : 9.6, 0, 0.12, 0.12, 1, 4.6, 5.6) }[id]();
  if (m === 'fleet') { const a = FT.ac[S.ac], s = a.size, g = GP[S.ac], mn = RP(...g.main), ns = RP(...g.nose), q = FT.k; return { all: () => P(0, s.y * 0.34, 0, 0.75, 0.3, 0.8, Math.max(s.x, s.z) * 0.86, s.y * 1.25), main: () => P(mn.x, mn.y, mn.z, S.ac === 'c172' ? 1.6 : -0.3, 0.03, 0.95, g.w * q, g.h * q), nose: () => P(ns.x, ns.y, ns.z, 0.8, 0.02, 0.75, g.nw * q, g.nh * q) }[id](); }
  return { all: () => P(-2, 0, 0, -0.25, 1, 0.42, 24, 15), low: () => P(-1, 1, 0, -1, 0.36, 0.3, 14, 10) }[id]();
}
let lastY = '', tw = null, lastMode = '', fitW = 0;
// Wertekarte auf oder zu: neu einpassen, solange niemand selbst gedreht hat
function refit() { if (Math.abs(free().w - fitW) < 40 || !lastMode) return; if (moved) { fitW = free().w; return; } go(S.view); }
let moved = false; controls.addEventListener('start', () => { moved = true; });
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView();
  S.view = id; fitW = free().w; if (S.mode === 'leg' && (id === 'strut' || id === 'head')) S.link = true; moved = false; const fresh = lastMode !== S.mode; lastMode = S.mode; if (S.mode === 'brake') S.ex = id === 'ex' ? 1 : 0;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  LEGCUT.set(!(S.mode === 'lock' || S.mode === 'leg' && id === 'link')); WCUT.set(!(S.mode === 'skid' || S.mode === 'wheel' && (id === 'side' || id === 'foot') || S.mode === 'brake' && id !== 'cut' || S.mode === 'heat' && id === 'zone')); NCUT.set(S.mode === 'nose' && id === 'cam');
  controls.maxDistance = S.mode === 'fleet' ? 90 : 70; const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
const headY = () => LE.pis.getWorldPosition(V(0, 0, 0)).y + 10.6;                    // Höhe des Ventils
const GP = { c172: { main: [-1.1, -0.75, 1.0], nose: [0.3, -0.75, 0], w: 5, h: 2.2, nw: 3, nh: 2 }, a321: { main: [-1, 1.6, 3.8], nose: [15.9, 1.3, 0], w: 6, h: 4.2, nw: 4.2, nh: 3.2 }, b787: { main: [-31.2, -2.9, 4.9], nose: [-5.4, -3, 0], w: 8, h: 5.4, nw: 5, nh: 4 }, b777: { main: [-38.2, -3.2, 5.4], nose: [-5.9, -3.4, 0], w: 9.5, h: 5.8, nw: 5, nh: 4 } };

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => (Array.isArray(m) ? m.includes(S.mode) : S.mode === m) && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, lo = (o, x, y, z) => { const p = V(0, 0, 0); return () => o.localToWorld(p.set(x, y, z)); };
const LEGM = ['leg', 'lock'];
label('Nitrogen', 'the spring', '#2f8fe0', () => LE.pis.localToWorld(V(0, LE.gas.position.y, 0.78)), at('leg', 'all', 'strut'), 1); label('Oil', 'the damper', C.oil, () => LE.cyl.localToWorld(V(0, 7.9, 1.0)), at('leg', 'all', 'strut', 'head'), 1);
label('Separator piston', '', '#41526b', () => LE.pis.localToWorld(V(0, LE.sep.position.y + 0.2, -0.78)), at('leg', 'strut'), 3); label('Valve with orifice', '', '#c99a3c', lo(LE.pis, 0, 10.5, -1.0), at('leg', 'strut', 'head'), 2); label('Flutter plate', 'opens and closes the ports', '#6b7784', () => LE.pis.localToWorld(V(0, 9.95 - (LE.fl || 0), 0.6)), at('leg', 'head'), 2);
label('Shock strut', '', '#6b7784', lo(LE.cyl, 0, 9.8, 1.33), at(LEGM, 'all'), 2); label('Sliding tube', '', '#6b7784', () => LE.cyl.localToWorld(V(0, Math.min(-0.8, LE.pis.position.y / 2 + 0.6), 0.95)), at('leg', 'all', 'strut', 'link'), 3); label('Seals', '', '#d6246e', lo(LE.cyl, 0, 0.5, 1.5), at('leg', 'strut'), 4);
label('Torque links', 'keep the wheels straight', '#6b7784', () => LE.cyl.localToWorld(LE.pinT.position.clone()), at('leg', 'link'), 1); label('Axle', '', '#6b7784', lo(LE.axg, 0.6, 0, 1.9), at('leg', 'all', 'link'), 4);
label('Side stay', 'two parts, folds', '#6b7784', () => LE.root.localToWorld(LE.s2.position.clone().lerp(LE.pins[1].position, 0.45)), at(LEGM, 'all', 'stay'), 1); label('Lock links', '', '#ff8a1f', () => LE.root.localToWorld(LE.M.clone()), at(LEGM, 'all', 'stay'), 1); label('Spring', 'pulls into the lock', '#1f9d57', () => LE.root.localToWorld(LE.spr.position.clone().lerp(LE.M, 0.4)), at('lock', 'stay'), 3); label('Retraction actuator', '', '#1f9d57', () => LE.a1.position.clone().applyMatrix4(LE.act.matrixWorld), at('lock', 'all', 'stay'), 4);
const wl = (a, r, z) => () => W1.g.localToWorld(V(r * Math.cos(a * DEG), r * Math.sin(a * DEG), z)), rad = () => S.ply === 'radial';
label('Tread', 'grooves drain water', '#5a616c', wl(157, 6.2, 1.4), at('wheel', 'tyre', 'cut'), 2); label('Belt plies', '', '#e0a81e', wl(136, 5.98, -0.1), () => at('wheel', 'tyre')() && rad(), 1); label('Carcass plies', '', '#23988f', wl(107, 5.05, 1.95), at('wheel', 'tyre', 'cut'), 1); label('Inner liner', 'holds the gas', '#b9a77b', wl(92, 5.35, -0.9), at('wheel', 'tyre'), 3); label('Bead', 'steel wires', '#8c9cab', wl(90, 3.04, 1.7), at('wheel', 'tyre'), 1);
const RD = ['wheel']; label('Inner half', '', '#e27f22', wl(90, 2.6, -1.4), at(RD, 'rim', 'cut'), 1); label('Outer half', '', '#d99a35', wl(90, 2.6, 1.4), at(RD, 'rim', 'cut'), 1); label('Tie bolts', '', '#6b7784', wl(97, 2.16, 0.95), at(RD, 'rim'), 2); label('O-ring seal', '', '#d6246e', wl(90, 2.52, 0.45), at(RD, 'rim', 'tyre'), 2); label('Fuse plug', '', '#ff2f6d', wl(90, 2.55, -0.35), () => at(['wheel', 'heat', 'brake'], 'rim', 'cut', 'fuse')() && !(S.mode === 'heat' && cur.melt), 1); label('Bearings', '', '#6b7784', wl(90, 0.7, 1.14), at(RD, 'rim'), 4); label('Contact area', 'dashed: correct pressure', '#1d6fe0', W3(8.6 + 2.6, 0.05, 0), at('wheel', 'foot'), 1);
label('Slippage marks', 'tyre and rim', '#d8262e', () => W1.creepR.localToWorld(V(0, 3.3, 2.3)), () => at('wheel', 'side')() && W1.creepR.visible, 1);
const dz = i => W1.brake.discs[i].h.position.z, BM = ['brake'];
label('Rotors', 'turn with the wheel', '#d2452f', () => W1.g.localToWorld(V(0, 2.2, dz(3))), at(BM, 'cut', 'ex'), 1); label('Stators', 'stand still', '#4d7fd6', () => W1.g.localToWorld(V(0, 1.2 + (S.ex ? 0.9 : 0), dz(4))), at(BM, 'cut', 'ex'), 1); label('Pressure plate', '', '#4d7fd6', () => W1.g.localToWorld(V(S.view === 'ex' ? 1.4 : 0, S.view === 'ex' ? -1.5 : 1.7, dz(0))), at(BM, 'cut', 'ex'), 3); label('Pistons', '', '#1f9d57', () => W1.g.localToWorld(V(1.84 * Math.cos(S.view === 'pist' ? 1.9 : 0.55), 1.84 * Math.sin(S.view === 'pist' ? 1.9 : 0.55), S.view === 'pist' ? -3.3 : -2.3)), at(BM, 'cut', 'pist', 'ex'), 2); label('Torque tube', 'holds the stators', '#2f5fae', wl(90, 1.0, 0.1), at(BM, 'cut', 'ex'), 3);
label('Drive keys', 'on the rim', '#6b7784', () => W1.rim.localToWorld(V(2.29 * Math.cos(1.178), 2.29 * Math.sin(1.178), -1.9)), at(BM, 'ex', 'cut'), 4); label('Wear pin', '', '#ff8a1f', () => W1.g.localToWorld(V(1.42 * Math.cos(118 * DEG), 1.42 * Math.sin(118 * DEG), -3.5)), at(BM, 'pin', 'pist'), 1); label('Two hydraulic systems', 'green and yellow', '#1f9d57', () => W1.g.localToWorld(V(-0.9, 3.5, -4.3)), at(BM, 'pist'), 3);
label('Carbon discs', '', '#d2452f', wl(90, 1.8, -0.9), at('heat', 'cut', 'fuse'), 1); const FL1 = label('Fuse plug melted', 'gas escapes', '#ff2f6d', wl(90, 2.55, -0.35), () => at('heat', 'cut', 'fuse')() && cur.melt, 0); label('Come from front or behind', '', '#16a34a', W3(11, 0.1, 0), at('heat', 'zone'), 1); label('Never from the side', 'parts can fly out along the axle', '#d6362c', W3(0, 0.1, 11), at('heat', 'zone'), 1);
label('Speed sensor', 'in the axle', '#d6246e', wl(90, 0.3, 1.9), at('skid', 'all', 'tyre'), 1); label('Anti-skid valve', '', '#6b7784', lo(SK.valve, -1.0, 1.75, 0), at('skid', 'all'), 1); label('Pressure in', '3,000 psi', '#e5484d', lo(SK.valve, -5.2, 3.3, 0), at('skid', 'valve'), 2); label('To the brake', '', '#e39a1c', lo(SK.valve, 0, -2.6, 0), at('skid', 'valve'), 2); label('Return', '', '#3f7fd6', lo(SK.valve, 5.2, 3.3, 0), at('skid', 'valve'), 2); label('Coil', 'moves the slide', '#c27a48', lo(SK.valve, -5.5, 1.0, 0), at('skid', 'valve'), 3); label('Computer', '', '#1d6fe0', lo(SK.box, 0, 1.75, 0), at('skid', 'all'), 2);
const nl = (o, x, y, z) => lo(o, x, y, z); label('Rack and pinion', 'yellow hydraulics', '#ff8a1f', nl(NN.rack, 0.3, 0.4, 0), at('nose', 'all', 'rack'), 1); label('Steering sleeve', '', '#1f9d57', nl(NN.sl, -0.9, -0.6, 0.9), at('nose', 'all', 'rack'), 2); label('Torque links', '', '#6b7784', () => NN.st.localToWorld(NN.pin.position.clone()), at('nose', 'all', 'side'), 3);
label('Steering axis', 'leans 9°', '#d6246e', () => NN.ax.localToWorld(V(0, 2.4 + 9.6, 0)), () => at('nose', 'side')() && S.ns === 'trail', 1); label('Trail', 'about 11 cm', '#e8590c', () => NN.A ? NN.A.clone().lerp(NN.C, 0.5).setY(-1.3) : V(0, 0, 0), () => at('nose', 'side')() && S.ns === 'trail', 1); label('Shimmy damper', '', '#a8743c', nl(NN.damp, -0.2, 0.3, 1.2), () => S.mode === 'nose' && S.damp && S.ns === 'shim', 1); label('Upper cam', 'on the sliding tube', '#ff8a1f', nl(NN.pi, 0.69, 7.9, 0), at('nose', 'cam'), 1); label('Lower cam', 'on the cylinder', '#a8743c', nl(NN.camF, 0.69, -0.5, 0), at('nose', 'cam'), 1); label('Bypass pin', 'cuts the steering off', '#d8262e', nl(NN.bp, 0, -1.1, 1.8), () => S.mode === 'nose' && S.tow, 1); label('Tow bar', '', '#a8842a', nl(NN.tb, 5, 0.2, 0), () => S.mode === 'nose' && S.tow, 2);
label('Centre of gravity', '', '#c79a12', W3(0, 2.35, 0), at('loop'), 1); label('Inertia', 'wants straight on', '#d6246e', () => LP.inr.localToWorld(V(0, 3.4, 0)), () => S.mode === 'loop' && LP.inr.visible, 1); label('Main wheels', '', '#1d6fe0', () => { const u = S.lay === 'tail' ? LP.tail : LP.nose; return u.G.localToWorld(V(u.a * LP.k, 1.4, 1.25 * LP.k)); }, at('loop'), 2);
label('Main gear', '', '#1d6fe0', () => RP(...GP[S.ac].main), () => S.mode === 'fleet' && S.view === 'all' && !!FT.ac[S.ac], 1); label('Nose gear', '', '#6b7784', () => RP(...GP[S.ac].nose), () => S.mode === 'fleet' && S.view === 'all' && !!FT.ac[S.ac], 2);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), kt = v => Math.round(v / R.KT) + ' kt';
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const tonne = n => (n / 1000).toFixed(n < 2000 ? 2 : 1) + ' t', psiT = p => fmt(Math.round(p / 10) * 10) + ' psi';
const cm2 = a => fmt(Math.round(a * 1000) * 10) + ' cm²', m10 = x => fmt(Math.round(x / 10) * 10) + ' m';
const travel = s => pc(clamp(s / R.L.stroke, 0, 1));
const tyreNow = () => R.tyre(R.TY.load, S.psi);
function hudHtml() {
  const m = S.mode, c = cur;
  if (m === 'leg') return S.view === 'link' || !S.link ? row('Torque links', S.link ? 'connected' : 'disconnected', !S.link) + row('Wheels turned', Math.round(Math.abs(sm.tw)) + '°', Math.abs(sm.tw) > 3) : row('Sink rate', fmt(S.fpm) + ' ft/min') + row('Strut travel', travel(c.s), c.s > R.L.stroke * 0.97) + row('Nitrogen', psiT(c.p / 6895)) + row('Highest load', f1(c.sum.n) + ' ×', c.sum.n > 2.5);
  if (m === 'lock') return row('Leg', lockPhi(S.t) < 0.5 ? 'down' : lockPhi(S.t) > 85.5 ? 'up' : 'moving') + row('Lock links', lockU(S.t) < 0.5 ? 'over centre' : 'folded') + row('Side stay', lockPhi(S.t) < 0.5 ? 'straight' : 'folding');
  if (m === 'wheel') { const t = tyreNow(); return row('Tyre pressure', fmt(S.psi) + ' psi', S.psi < 209 || S.psi > 235) + row('Load on the wheel', tonne(R.TY.load)) + row('Contact area', cm2(t.area)) + row('Tyre sinks in', f1(t.d * 100) + ' cm', t.d > 0.11); }
  if (m === 'brake') return row('Pressure', fmt(S.ped * 30) + ' psi') + row('System', { g: 'green (normal)', y: 'yellow (alternate)' }[S.sys]) + row('Heat pack', S.wear > 0.985 ? 'fully worn' : S.wear < 0.01 ? 'new' : pc(S.wear) + ' worn', S.wear > 0.9) + row('Wear pin', S.wear > 0.985 ? 'flush' : Math.round((1 - S.wear) * 58) + ' mm', S.wear > 0.985);
  if (m === 'heat') return row('Time', Math.floor(S.t) + ' min') + row('Discs', tC(Math.round(c.T / 10) * 10), c.T > 600) + row('Cockpit shows', tC(Math.round(c.sen / 5) * 5), c.sen > R.B.TO) + row('Wheel rim', tC(Math.round(c.W)), c.W > 150) + row('Tyre', fmt(c.psi) + ' psi', c.melt);
  if (m === 'skid') return row('Aircraft', kt(c.v)) + row('Wheel', kt(c.w), c.s > 0.5 && c.v > 5) + row('Slip', pc(c.s), c.s > 0.3 && c.v > 5) + (manual() ? row('Friction', pc(c.mu / R.SF[S.surf].mu) + ' of best') : row('Brake pressure', fmt(Math.round(c.p / 50) * 50) + ' psi') + row('Distance', fmt(c.x) + ' m'));
  if (m === 'nose') return row('Wheels', Math.abs(sm.st) < 0.5 ? 'straight' : Math.round(Math.abs(sm.st)) + '° ' + (sm.st > 0 ? 'left' : 'right')) + (S.ns === 'cam' ? row('Strut', S.air ? 'extended' : 'compressed') + row('Cams', S.air ? 'engaged' : 'apart') : S.ns === 'shim' ? row('Damper', S.damp ? 'works' : 'failed', !S.damp) : S.ns === 'trail' ? row('Trail', '11 cm') : row('Steering', S.tow ? 'cut off' : 'hydraulic') + row('Limit', S.tow ? '95°' : '75°'));
  if (m === 'fleet') { const f = R.fleet[S.ac]; return row('Max. take-off mass', tonne(f.m)) + row('Main wheels', f.wheels) + row('Load per wheel', tonne(f.per)) + row('Tyre pressure', f.psi + ' psi') + row('Contact area', cm2(f.area), 0, 1); }
  const o = c; return row('Third wheel', S.lay === 'tail' ? 'tail' : 'nose') + row('Main wheels', S.lay === 'tail' ? 'ahead of the CG' : 'behind the CG') + row('Turned', Math.round(Math.abs(o.psi || 0) / DEG) + '°', Math.abs(o.psi || 0) > 0.5);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// allgemeine Kurvenkarte: xs, ys = [Wert, Text], L = [{ f(x), c, w, dash }], now = [x, y, c]
function plot(cvs, small, o) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), fs = small ? 20 : 14, Lf = small ? o.lw || 58 : (o.lw || 58) * 0.9, Rr = 14, top = small ? 14 : 18, bot = H - (small ? 34 : 34), X = v => Lf + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - Lf - Rr), Y = v => bot - (v - o.y[0]) / (o.y[1] - o.y[0]) * (bot - top); g.font = `500 ${fs}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
  for (const [v, t] of o.ys) { g.beginPath(); g.moveTo(Lf, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, Lf - 6, Y(v) + fs * 0.35); } g.textAlign = 'center'; for (const [v, t] of o.xs) { const w = g.measureText(t).width / 2; g.fillText(t, clamp(X(v), Lf + w * 0.4, W - w - 4), bot + (small ? 26 : 21)); }
  if (o.band) { g.fillStyle = 'rgba(22,163,74,.14)'; g.fillRect(X(o.band[0]), top, X(o.band[1]) - X(o.band[0]), bot - top); } for (const [v, c, t] of o.lim || []) { g.strokeStyle = c; g.lineWidth = 1.8; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(Lf, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.textAlign = 'right'; g.fillText(t, W - Rr - 4, Y(v) - 6); }
  g.save(); g.beginPath(); g.rect(Lf, top - 6, W - Lf - Rr, bot - top + 8); g.clip(); for (const l of o.L) { g.strokeStyle = l.c; g.lineWidth = l.w || 3; g.setLineDash(l.dash || []); g.lineJoin = 'round'; g.beginPath(); const n = l.n || 240; for (let i = 0; i <= n; i++) { const x = lerp(o.x[0], l.to === undefined ? o.x[1] : l.to, i / n), y = Y(l.f(x)); i ? g.lineTo(X(x), y) : g.moveTo(X(x), y); } g.stroke(); } g.setLineDash([]); g.restore();
  if (o.vline !== undefined) { g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(o.vline), top); g.lineTo(X(o.vline), bot); g.stroke(); } for (const [x, y, c] of o.now || []) dot(g, X(x), Y(clamp(y, o.y[0], o.y[1])), c, small ? 9 : 7);
}
const legF = t => R.dropAt(S.fpm, S.charge, t).s / R.L.stroke, CO = { a: '#1d6fe0', b: '#e8590c', c: '#16a34a', r: '#d6362c', m: '#d6246e' };
const drawTravel = (c, s) => plot(c, s, { x: [0, 4], y: [0, 1.06], xs: [0, 1, 2, 3, 4].map(v => [v, v + ' s']), ys: [[0, '0 %'], [0.5, '50 %'], [1, '100 %']], lw: 66, L: (S.charge === 'ok' || s ? [] : [{ f: t => R.dropAt(S.fpm, 'ok', t).s / R.L.stroke, c: '#7f8ea3', w: 2, dash: [7, 5] }]).concat([{ f: legF, c: S.charge === 'ok' ? CO.a : CO.r }]), now: [[S.t, legF(S.t), S.charge === 'ok' ? CO.a : CO.r]] });
const heatF = n => t => R.heatAt(S.stop, heatO(), t)[n];
const drawHeat = (c, s) => plot(c, s, { x: [0, 45], y: [0, S.stop === 'rto' ? 1400 : S.stop === 'max' ? 1000 : 600], xs: [0, 15, 30, 45].map(v => [v, v + ' min']), ys: (S.stop === 'rto' ? [0, 400, 800, 1200] : S.stop === 'max' ? [0, 300, 600, 900] : [0, 200, 400, 600]).map(v => [v, v + '°']), lw: 66, lim: s ? [] : [[300, '#8a6d1d', 'no take-off above 300 °C']], L: [{ f: heatF('T'), c: CO.r, n: 450 }, { f: heatF('sen'), c: CO.a, w: 2, dash: [7, 5] }, { f: heatF('W'), c: CO.b }], now: [[S.t, cur.T || 0, CO.r], [S.t, cur.W || 0, CO.b]] });
const skF = n => t => R.stopAt(S.surf, asOn(), ea(), t)[n] / R.KT, skT = () => R.stop(S.surf, asOn(), ea()).T;
const drawSkid = (c, s) => plot(c, s, { x: [0, Math.max(6, Math.min(30, skT()))], y: [0, 140], xs: (skT() > 22 ? [0, 10, 20, 30] : [0, 5, 10, 15, 20]).filter(v => v <= skT() + 1).map(v => [v, v + ' s']), ys: [0, 50, 100].map(v => [v, v + ' kt']), lw: 74, L: [{ f: skF('v'), c: CO.a }, { f: skF('w'), c: CO.m, w: 2.4, n: 700 }], now: manual() ? [] : [[S.t, (cur.v || 0) / R.KT, CO.a], [S.t, (cur.w || 0) / R.KT, CO.m]] });
const drawMu = (c, s) => plot(c, s, { x: [0, 1], y: [0, 0.7], xs: [[0, 'rolling'], [0.5, '50 % slip'], [1, 'locked']], ys: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6']], lw: 46, L: ['dry', 'wet', 'ice'].map(k => ({ f: x => R.mu(k, x, 50), c: { dry: '#e8590c', wet: '#1d6fe0', ice: '#19b3c4' }[k], w: k === S.surf ? 4 : 2, dash: k === S.surf ? null : [7, 5] })), now: [[clamp(cur.s || 0, 0, 1), R.mu(S.surf, clamp(cur.s || 0, 0, 1), 50), { dry: '#e8590c', wet: '#1d6fe0', ice: '#19b3c4' }[S.surf]]] });
const drawShim = (c, s) => plot(c, s, { x: [0, 6], y: [-20, 20], xs: [0, 2, 4, 6].map(v => [v, v + ' s']), ys: [[-15, '15° R'], [0, '0°'], [15, '15° L']], lw: 70, L: [{ f: t => R.shimmy(t, S.damp), c: S.damp ? CO.c : CO.r, n: 600 }], now: [[S.t, R.shimmy(S.t, S.damp), S.damp ? CO.c : CO.r]] });
const drawLoop = (c, s) => plot(c, s, { x: [0, 6], y: [0, 180], xs: [0, 2, 4, 6].map(v => [v, v + ' s']), ys: [0, 90, 180].map(v => [v, v + '°']), lw: 62, L: ['nose', 'tail'].filter(k => !s || k === S.lay).map(k => ({ f: t => Math.abs(R.loopAt(k, t).psi) / DEG, c: k === 'tail' ? CO.r : CO.c, w: k === S.lay ? 4 : 2, dash: k === S.lay ? null : [7, 5] })), now: [[S.t, Math.abs(R.loopAt(S.lay, S.t).psi) / DEG, S.lay === 'tail' ? CO.r : CO.c]] });
/* Räder von oben mit ihrer Aufstandsfläche, alle im gleichen Massstab */
const PATCH = { c172: [[0, 1.275]], a321: [[0, 3.33], [0, 4.26]], b787: [[-0.73, 4.25], [-0.73, 5.55], [0.73, 4.25], [0.73, 5.55]], b777: [[-1.47, 4.7], [-1.47, 6.1], [0, 4.7], [0, 6.1], [1.47, 4.7], [1.47, 6.1]] }, TYW = { c172: [0.44, 0.16], a321: [1.27, 0.455], b787: [1.37, 0.533], b777: [1.32, 0.533] };
function drawPatch(cvs) { const { g, W, H, ink, muted, grid } = chartBase(cvs), k = 44, cx = W / 2, cy = H / 2 - 12, f = R.fleet[S.ac]; g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, 10); g.lineTo(cx, H - 40); g.stroke(); for (const s of [-1, 1]) for (const [x, z] of PATCH[S.ac]) { const X = cx + s * z * k, Y = cy + x * k, [L, w] = TYW[S.ac]; g.fillStyle = grid; g.beginPath(); g.rect(X - w / 2 * k, Y - L / 2 * k, w * k, L * k); g.fill(); const pw = w * 0.8, pl = f.area / (0.8 * pw); g.fillStyle = '#1d6fe0'; g.beginPath(); g.ellipse(X, Y, pw / 2 * k, pl / 2 * k, 0, 0, TAU); g.fill(); } g.fillStyle = muted; g.font = `500 14px ${FONT}`; g.textAlign = 'center'; g.fillText(`${f.n}: ${f.wheels} main wheels, ${tonne(f.per)} each`, cx, H - 12); }
function drawFoot(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), k = 330, L = [[220, '#7f8ea3', true], [S.psi, S.psi < 209 ? CO.r : S.psi > 235 ? CO.b : CO.a, false]]; const cx = W / 2, cy = H / 2 - (small ? 8 : 6); g.strokeStyle = grid; g.strokeRect(cx - 0.32 * k * 1.27, cy - 0.2275 * k, 0.64 * k * 1.27, 0.455 * k);
  for (const [p, c, ref] of L) { const t = R.tyre(R.TY.load, p), a = t.pat.len / 2 * k, b = t.pat.w / 2 * k; g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, TAU); if (ref) { g.setLineDash([6, 5]); g.strokeStyle = c; g.lineWidth = 2; g.stroke(); g.setLineDash([]); } else { const gr = g.createLinearGradient(0, cy - b, 0, cy + b), hot = S.psi < 209 ? [0.95, 0.35] : S.psi > 235 ? [0.3, 0.95] : [0.7, 0.7], q = v => c + Math.round(v * 255).toString(16).padStart(2, '0'); gr.addColorStop(0, q(hot[0])); gr.addColorStop(0.5, q(hot[1])); gr.addColorStop(1, q(hot[0])); g.fillStyle = gr; g.fill(); } }
  g.fillStyle = muted; g.font = `500 ${small ? 19 : 14}px ${FONT}`; g.textAlign = 'center'; g.fillText(S.psi < 209 ? 'shoulders carry the load' : S.psi > 235 ? 'the centre carries the load' : 'even contact', cx, H - 10);
}
function drawMat(cvs) { const { g, W, H, ink, muted, grid } = chartBase(cvs), A = [['Heat held per kg', 1, 0.42], ['Mass of the brake', 0.6, 1], ['Landings per overhaul', 1, 0.5]]; g.font = `600 14px ${FONT}`; g.textAlign = 'left'; A.forEach(([n, c, s], i) => { const y = 14 + i * 68; g.fillStyle = ink; g.fillText(n, 10, y + 6); for (const [v, k, j] of [[c, '#3f4a57', 0], [s, '#b9862f', 1]]) { g.fillStyle = k; g.fillRect(10, y + 14 + j * 19, v * (W - 130), 15); g.fillStyle = muted; g.fillText(j ? 'steel' : 'carbon', 16 + v * (W - 130), y + 27 + j * 19); } }); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode;
  if (m === 'leg') { const d = R.drop(S.fpm, S.charge); setHtml($('#lgOut'), S.view === 'link' || !S.link ? (S.link ? good('Connected.') + ' The wheels point straight ahead. The strut can still move up and down.' : bad('Disconnected.') + ' Nothing stops the sliding tube from turning in the cylinder.') : `The leg carries up to <b>${f1(d.n)} times</b> its share of the weight and uses <b>${travel(d.smax)}</b> of its travel. ` + (S.charge === 'gas' ? bad('Too little nitrogen:') + ' the strut sits low and has almost no travel left.' : S.charge === 'oil' ? bad('Too little oil:') + ' nothing damps the movement, the aircraft bounces.' : d.n > 1.6 ? 'A hard landing. Report it.' : good('A normal landing.'))); }
  if (m === 'lock') setHtml($('#lgOut'), lockU(S.t) < 0.5 ? good('Locked.') + ' The lock links stand past the straight line. A push on the leg only presses them harder against their stop.' : 'Unlocked. The stay folds and the leg swings inwards.');
  if (m === 'fleet') { const f = R.fleet[S.ac]; setHtml($('#lgOut'), `${f.n}: about <b>${tonne(f.per)}</b> on each main wheel. The contact area is load divided by tyre pressure: about <b>${cm2(f.area)}</b>.`); }
  if (m === 'loop') setHtml($('#lgOut'), S.lay === 'tail' ? 'The centre of gravity is <b>behind</b> the main wheels. ' + bad('A swerve grows by itself.') : 'The centre of gravity is <b>ahead</b> of the main wheels. ' + good('A swerve dies out by itself.'));
  if (m === 'wheel') setHtml($('#whOut'), S.psi < 209 ? bad('Under-inflated.') + ' The sidewalls flex too much and heat up. The shoulders wear.' : S.psi > 235 ? bad('Over-inflated.') + ' Less contact, more wear in the centre, more stress on tyre and wheel.' : good('Correct pressure.') + ' About 220 psi for the A321neo, checked cold and with the load on the wheel.');
  if (m === 'brake') setHtml($('#brOut'), S.wear > 0.985 ? bad('Worn out.') + ' The pin is flush with its guide: change the brake.' : S.ped > 0 ? 'The pistons press the stack together. The four rotors rub on both sides: <b>eight</b> friction pairs.' : 'No pressure. A small gap lets the rotors turn freely.');
  if (m === 'heat') { const h = cur.sum; if (h) setHtml($('#brOut'), `Each brake takes <b>${fmt(h.E / 1e6)} MJ</b>. ` + (h.melt !== null ? (S.t >= h.melt ? bad('The fuse plugs have melted.') + ' The tyre goes flat instead of bursting.' : `The rim is still heating up. ${bad('Stay away.')}`) : h.Tm > 600 ? bad('Very hot.') + ' No take-off until the brakes have cooled down.' : S.t < (h.cool || 0) ? 'Hotter than 300 °C: not ready for take-off yet.' : good('Cool enough for the next take-off.'))); }
  if (m === 'skid') { const q = R.stop(S.surf, asOn(), ea()), b = R.stop(S.surf, 1, 0); setHtml($('#brOut'), manual() ? (cur.s < 0.02 ? 'The wheel rolls freely. No braking force.' : cur.s > 0.9 ? bad('Locked.') + ' Less friction, no steering, and the tyre rubs on one spot.' : Math.abs(cur.s - R.SF[S.surf].s0) < 0.05 ? good('Best friction.') + ' The wheel turns a little slower than the aircraft moves.' : cur.s < R.SF[S.surf].s0 ? 'The friction is still rising with the slip.' : 'Past the peak. The friction falls and the wheel is about to lock.') : `Stops from 132 kt with brakes only in <b>${m10(q.x)}</b>` + (S.as ? '.' : `, with anti-skid <b>${m10(b.x)}</b>.`) + (cur.burst ? ' ' + bad('The tyre has worn through and burst.') : '')); }
  if (m === 'nose') setHtml($('#noOut'), { steer: S.tow ? 'The bypass pin takes the pressure off the steering. The tow bar turns the wheels, up to <b>95°</b>.' : 'The tiller turns the wheels up to <b>75°</b>, the pedals up to <b>6°</b>.', trail: 'The wheels touch the ground <b>behind</b> the steering axis. Like on a shopping trolley, they follow by themselves.', shim: S.damp ? good('The damper calms the wheels.') : bad('Shimmy.') + ' The wheels swing faster and wider and shake the whole nose.', cam: S.air ? good('Centred.') + ' The cams have turned the wheels straight.' : 'On the ground the strut is compressed. The cams are apart and the wheels can be steered.' }[S.ns]);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode, q = cur, t = S.t;
  if (m === 'leg' && S.view !== 'link' && S.link) { const d = q.sum; c = q.zw > 0 && t < d.tTouch ? ['blue', 'Before touchdown', 'Strut fully extended'] : q.s >= R.L.stroke * 0.985 ? ['red', 'Strut', 'Bottomed out'] : q.zw > 0.004 ? ['amber', 'Bounce', 'Wheels off the ground'] : q.v > 0.05 ? ['amber', 'Compression', 'Oil flows fast'] : q.v < -0.02 ? ['blue', 'Rebound', 'Oil flows back slowly'] : t > 2.5 ? ['green', 'Strut', 'At rest'] : ['green', 'Strut', 'Settling']; }
  else if (m === 'leg') c = S.link ? null : ['red', 'Torque links open', 'Wheels turn by themselves']; else if (m === 'lock') c = lockU(t) < 0.35 ? ['green', 'Downlock', 'Locked'] : t < 2.2 ? ['amber', 'Downlock', 'Released'] : lockPhi(t) < 85.5 ? ['amber', 'Side stay', 'Folding'] : ['blue', 'Leg', 'Up'];
  else if (m === 'wheel') c = S.psi < 209 ? ['red', 'Tyre pressure', 'Too low'] : S.psi > 235 ? ['amber', 'Tyre pressure', 'Too high'] : null; else if (m === 'brake') c = S.wear > 0.985 ? ['red', 'Wear pin flush', 'Change the brake'] : null;
  else if (m === 'heat') c = q.melt ? (q.psi > 6 ? ['red', 'Fuse plug melted', 'Tyre deflates'] : ['red', 'Fuse plug melted', 'Tyre is flat']) : t < R.STOPS[S.stop].dur ? ['amber', 'Braking', 'Speed turns into heat'] : S.stop === 'drag' && t > 1 && t < 6 ? ['amber', 'Taxi', 'Brakes are rubbing'] : q.T > 300 ? ['amber', 'Heat', 'Creeps into the rim'] : ['green', 'Brakes', 'Below 300 °C'];
  else if (m === 'skid') c = q.burst ? ['red', 'Locked wheel', 'Tyre burst'] : manual() ? null : q.v < 1 ? ['green', 'Aircraft', 'Stopped'] : q.s > 0.85 && t < 0.6 ? ['blue', 'Touchdown', 'Wheel spins up'] : q.s > 0.85 ? ['red', 'Wheel locked', 'Tyre skids'] : S.as && q.rel ? ['blue', 'Anti-skid', 'Releases'] : q.p > 100 ? ['green', 'Braking', 'Wheel turns'] : null;
  else if (m === 'nose') c = S.ns === 'shim' && t > 1 ? (S.damp ? (t < 2.6 ? ['amber', 'Bump', 'Damper calms the wheels'] : ['green', 'Wheels', 'Steady']) : ['red', 'Shimmy', t > 2.6 ? 'Violent vibration' : 'Building up']) : null; else if (m === 'loop') { const a = Math.abs(q.psi || 0) / DEG; c = t < 0.8 ? ['blue', 'Rolling', 'Straight ahead'] : S.lay === 'tail' ? (a > 60 ? ['red', 'Ground loop', 'Tail overtakes'] : ['amber', 'Swerve', 'Grows']) : ['green', 'Swerve', t > 2.4 ? 'Gone' : 'Dies out']; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) setMode(m, 0, w); }, replay = () => { setTime(0); snap(); S.play = true; };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); if (+v === 0) snap(); S.play = +v === 0; }
  else if (k === 'mode') { const [m, w] = v.split(':'); setMode(m, 0, w); S.play = m === 'leg' || m === 'lock' || m === 'loop' || m === 'skid' && S.slip === null || m === 'heat'; if (m === 'leg' && w !== 'link') S.link = true; }
  else if (k === 'fpm') { to('leg', 'strut'); if (S.view === 'link') go('strut'); S.fpm = +v; replay(); } else if (k === 'chg') { to('leg', 'strut'); if (S.view === 'link') go('strut'); S.charge = v; replay(); } else if (k === 'link') { to('leg', 'link'); S.link = v === '1'; go('link'); }
  else if (k === 'ac') { S.ac = v; if (S.mode !== 'fleet') setMode('fleet'); else { showAc(v); go(S.view); } } else if (k === 'lay') { to('loop'); S.lay = v; replay(); }
  else if (k === 'psi') { to('wheel', 'foot'); S.psi = +v; } else if (k === 'ply') { to('wheel', 'tyre'); S.ply = v; } else if (k === 'creep') { to('wheel', 'side'); S.creep = v === '1'; go('side'); }
  else if (k === 'ped') { to('brake'); S.ped = +v; } else if (k === 'sys') { to('brake'); S.sys = v; if (!S.ped) S.ped = 100; } else if (k === 'wear') { to('brake'); S.wear = +v; } else if (k === 'mat') { to('brake'); S.mat = v; }
  else if (k === 'stop') { to('heat'); S.stop = v; replay(); } else if (k === 'fan') { to('heat'); S.fan = v === '1'; } else if (k === 'worn') { to('heat'); S.worn = v === '1'; replay(); } else if (k === 'min') { to('heat'); S.play = false; setTime(+v); }
  else if (k === 'surf') { to('skid'); S.surf = v; if (S.slip === null) replay(); } else if (k === 'as') { to('skid'); S.as = v === '1'; S.slip = null; replay(); } else if (k === 'early') { to('skid'); const [e, a] = v.split(':'); S.early = e === '1'; S.as = a === '1'; S.slip = null; replay(); } else if (k === 'slip') { to('skid'); S.slip = v === 'off' ? null : +v; if (v === 'off') replay(); else { S.t = 0; S.play = true; } }
  else if (k === 'ns') { S.ns = v; S.tow = false; S.air = false; if (v === 'cam') S.st = 40; else S.st = 0; if (v === 'shim') S.damp = true; if (S.mode !== 'nose') setMode('nose', 0, { steer: 'rack', trail: 'side', shim: 'all', cam: 'cam' }[v]); else go({ steer: 'rack', trail: 'side', shim: 'all', cam: 'cam' }[v]); replay(); } else if (k === 'st') { to('nose'); S.st = +v; } else if (k === 'tow') { to('nose'); S.tow = v === '1'; S.st = S.tow ? 90 : 0; } else if (k === 'damp') { to('nose'); S.damp = v === '1'; replay(); } else if (k === 'air') { to('nose'); S.air = v === '1'; if (!S.air) S.st = 40; if (S.view === 'cam') go('cam'); }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), M0 = m => S.mode === m, b = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 'mode': { const [m, w] = v.split(':'); return M0(m) && (!w || S.view === w); } case 'fpm': return M0('leg') && S.fpm === +v; case 'chg': return M0('leg') && S.charge === v; case 'link': return M0('leg') && S.link === b; case 'ac': return M0('fleet') && S.ac === v; case 'lay': return M0('loop') && S.lay === v; case 'psi': return M0('wheel') && S.psi === +v; case 'ply': return M0('wheel') && S.ply === v; case 'creep': return S.creep === b;
    case 'ped': return M0('brake') && S.ped === +v; case 'sys': return M0('brake') && S.sys === v; case 'wear': return M0('brake') && S.wear === +v; case 'mat': return S.mat === v; case 'stop': return M0('heat') && S.stop === v; case 'fan': return S.fan === b; case 'worn': return S.worn === b; case 'min': return !S.play && Math.abs(S.t - +v) < 0.05;
    case 'surf': return M0('skid') && S.surf === v; case 'as': return M0('skid') && S.slip === null && S.as === b; case 'early': return M0('skid') && v === (S.early ? '1' : '0') + ':' + (S.as ? '1' : '0'); case 'slip': return M0('skid') && (v === 'off' ? S.slip === null : S.slip === +v); case 'ns': return M0('nose') && S.ns === v; case 'st': return M0('nose') && S.st === +v; case 'tow': return S.tow === b; case 'damp': return S.damp === b; case 'air': return S.air === b;
  }
  return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#fp', v => { S.fpm = v; }); $('#fpSl').addEventListener('change', () => { setTime(0); snap(); S.play = true; syncUi(); }); slide('#ps', v => { S.psi = v; }); slide('#pe', v => { S.ped = v; }); slide('#we', v => { S.wear = v / 100; }); slide('#sl', v => { S.slip = v / 100; S.play = true; }); slide('#st', v => { S.st = v; if (S.ns !== 'steer') { S.ns = 'steer'; } S.air = false; });
const swi = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
swi('#lblBtn', v => { S.labels = v; }); swi('#pelBtn', v => { S.peel = v; }); swi('#fanBtn', v => { S.fan = v; }); swi('#wrnBtn', v => { S.worn = v; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && runT() && S.t >= runT() - 0.05) { setTime(0); snap(); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); snap(); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); snap(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * runT() / 40); snap(); syncUi(); e.preventDefault(); }
});
const fmtT = t => S.mode === 'heat' ? Math.floor(t + 0.001) + ' min' : f1(t) + ' s';
function syncUi() {
  $$('[data-act]').forEach(b => { const c = b.dataset.act; b.setAttribute('aria-pressed', c === 'mode:leg:strut' ? S.mode === 'leg' && S.view !== 'link' : c === 'mode:leg:link' ? S.mode === 'leg' && S.view === 'link' : /^mode:/.test(c) ? S.mode === c.split(':')[1] : isActive(c)); }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const m = S.mode, show = (id, v) => { $(id).hidden = !v; }; show('#dropBox', m === 'leg' && S.view !== 'link'); show('#linkBox', m === 'leg' && S.view === 'link'); show('#fleetBox', m === 'fleet'); show('#loopBox', m === 'loop'); show('#unitBox', m === 'brake'); show('#heatBox', m === 'heat'); show('#skidBox', m === 'skid'); show('#steerBox', S.ns === 'steer'); show('#shimBox', S.ns === 'shim'); show('#camBox', S.ns === 'cam'); show('#skCvBox', !manual());
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); }; sl('#fp', S.fpm, fmt(S.fpm) + ' ft/min'); sl('#ps', S.psi, S.psi + ' psi'); sl('#pe', S.ped, fmt(S.ped * 30) + ' psi'); sl('#we', Math.round(S.wear * 100), S.wear > 0.985 ? 'worn out' : S.wear ? pc(S.wear) : 'new'); sl('#sl', Math.round((S.slip === null ? 0 : S.slip) * 100), S.slip === null ? 'off' : pc(S.slip)); $('#stSl').max = 75; $('#stSl').min = -75; sl('#st', clamp(S.st, -75, 75), Math.round(Math.abs(S.st)) + '°' + (S.st > 0 ? ' left' : S.st < 0 ? ' right' : ''));
  $('#lblBtn').checked = S.labels; $('#pelBtn').checked = S.peel; $('#fanBtn').checked = S.fan; $('#wrnBtn').checked = S.worn;
  const T0 = runT(), hide = !T0 || m === 'leg' && (S.view === 'link' || !S.link); $('#timebar').hidden = hide; stage.classList.toggle('ar-has-time', !hide); tSl.max = T0 || 1; tSl.step = 0.01; tSl.value = S.t; setOut('#tOut', fmtT(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); hudCv.hidden = ['lock', 'brake', 'fleet'].includes(m) || hide && m === 'leg' || m === 'nose' && S.ns !== 'shim';
  setOut('#hudT', { leg: S.view === 'link' ? 'Torque links' : 'Main gear leg', lock: 'Downlock', wheel: 'Main wheel, A321neo', brake: 'Brake unit', heat: R.STOPS[S.stop].n, skid: R.SF[S.surf].n + ' runway', nose: 'Nose gear', fleet: R.fleet[S.ac].n, loop: 'Three wheels' }[m]);
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Main tyre', '1270 x 455 R22'], ['Tyre pressure', 'about 220 psi'], ['Rotors per brake', '4'], ['Pistons per brake', '2 × 7'], ['Highest brake energy', 'about 70 MJ'], ['Fuse plugs melt at', 'about 177 °C'], ['Take-off limit, brakes', '300 °C'], ['Nose wheel, tiller', '±75°'], ['Nose wheel, pedals', '±6°'], ['Towing limit', '±95°']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let wall = 0, shT = 0, aW = 0, aB = 0, roll = 0;
const wheelLook = (m) => { const tm = m === 'wheel', b = S.ply === 'bias', pl = tm && S.peel && (S.view === 'cut' || S.view === 'tyre'); W1.full.visible = !b && !pl; W1.bias.visible = b && !pl; W1.peel.visible = !b && pl; W1.peelB.visible = b && pl; W1.U.uBias.value = b ? 1 : 0; W1.text.visible = m !== 'brake' && !pl; W1.tyre.visible = m !== 'brake'; W1.brake.lines.visible = m !== 'wheel' && !(m === 'brake' && S.view === 'pin'); W1.sens.visible = m === 'skid' || m === 'heat' || m === 'brake'; W1.hubcap.visible = m !== 'brake'; };
function place(dt) {
  const m = S.mode, hy = m === 'leg' && S.view === 'head' ? headY() : null; wall += dt; shT += dt; const jump = snapNext || !dt; snapNext = false; const near = (k, v, tau) => { sm[k] = jump ? v : sm[k] + (v - sm[k]) * (1 - Math.exp(-dt / tau)); };
  if (m === 'leg') {
    const lk = S.view === 'link' || !S.link, q = cur = lk ? Object.assign(R.dropAt(360, 'ok', 4), {}) : R.dropAt(S.fpm, S.charge, S.t); if (!S.link && lk) near('tw', 34 * Math.sin(wall * 1.3) + 12, 0.35); else near('tw', 0, 0.25); roll = lk ? roll : jump ? 0 : roll; if (!lk && q.zw < 0) roll -= dt * 5 * (S.play ? 1 : 0) * Math.exp(-S.t * 0.8);
    setLeg({ zb: q.zb, zw: q.zw, s: q.s, v: S.play && !lk ? q.v : lk ? 0 : q.v, p: q.p, low: S.charge === 'gas', link: S.link || !lk, twist: lk ? sm.tw : 0, roll }, dt, wall); if (hy !== null) { LG.updateMatrixWorld(true); const dy = headY() - hy; for (const q of [camera.position, controls.target, ...(tw ? [tw.p0, tw.p1, tw.t0, tw.t1] : [])]) q.y += dy; }   // Kamera bleibt am Ventil
  } else if (m === 'lock') { cur = {}; setLeg({ zb: 0, zw: 0, s: 0, v: 0, p: R.L.p0, phi: lockPhi(S.t), u: lockU(S.t), link: true }, dt, wall); }
  else if (m === 'wheel' || m === 'brake' || m === 'heat' || m === 'skid') {
    wheelLook(m); const cr = m === 'wheel' && S.view === 'side'; W1.creepT.visible = W1.creepR.visible = cr; near('tw', S.creep && cr ? -13 : 0, 0.5); W1.creepT.rotation.z = -0.95 + sm.tw * DEG; W1.tyre.rotation.z = sm.tw * DEG;
    let def = 0.93, y = 0;
    if (m === 'wheel') { cur = tyreNow(); FP.g.visible = S.view === 'foot'; if (FP.g.visible) drawPrint(); near('def', cur.d * 10, 0.25); def = sm.def; W1.spin.rotation.z = 0; setBrake(W1, { p: 0, wear: 0, ex: 0 }); heatCols(W1, null); W1.plugs.forEach(p => { p.core.visible = true; }); }
    else if (m === 'brake') { cur = {}; near('p', S.ped / 100, 0.18); near('wear', S.wear, 0.35); near('ex', S.ex, 0.45); near('w', S.ped > 0 && S.view !== 'ex' ? 0 : 2.6 * (1 - sm.ex), S.ped > 0 ? 0.25 + 60 / S.ped * 0.6 : 0.8); aB -= dt * sm.w; W1.spin.rotation.z = aB; setBrake(W1, { p: sm.p, wear: sm.wear, ex: sm.ex, sys: S.sys }); heatCols(W1, null); const st = S.mat === 'steel'; W1.brake.mr.color.copy(lin(st ? '#a8a29a' : '#4b443f')); W1.brake.ms.color.copy(lin(st ? '#98a2ae' : '#39434f')); W1.brake.mr.metalness = W1.brake.ms.metalness = st ? 0.8 : 0.05; W1.brake.mr.roughness = W1.brake.ms.roughness = st ? 0.35 : 0.75; }
    else if (m === 'heat') { cur = R.heatAt(S.stop, heatO(), S.t); W1.spin.rotation.z = 0; const fl = cur.melt ? 1 - Math.exp(-(S.t - cur.sum.melt) / 0.6) : 0; def = lerp(0.93, 2.62, fl); setBrake(W1, { p: S.t < R.STOPS[S.stop].dur ? 1 : 0, wear: S.worn ? 1 : 0, ex: 0, sys: 'g' }); heatCols(W1, cur); W1.plugs.forEach(p => { p.core.visible = !cur.melt; }); HT.jet.on = cur.melt && cur.psi > 4; HT.jet.v = clamp(cur.psi / 120, 0.15, 1); HT.air.on = S.fan && S.t > 6 && S.t < R.HEAT_T; HT.zone.visible = S.view === 'zone'; }
    else {
      if (manual()) { near('slip', S.slip, 0.25); const v = 100 * R.KT; cur = { v, w: v * (1 - sm.slip), s: sm.slip, p: 0, mu: R.mu(S.surf, sm.slip, 50), x: 0, burst: false, rel: 'off', man: true }; } else { cur = R.stopAt(S.surf, asOn(), ea(), S.t); const n = R.stopAt(S.surf, asOn(), ea(), S.t + 0.03); cur.rel = !S.as ? 'off' : n.p < cur.p - 1 || cur.p < 60 && cur.s > 0.4; }
      const go1 = S.play ? dt : 0, k = 0.075; roll += go1 * cur.v * k * 10; aW -= go1 * cur.w * k * 10 / 6.0; W1.spin.rotation.z = aW; SK.tex.offset.x = (roll / 32) % 1; near('def', cur.burst ? 2.6 : 0.93, 0.15); def = sm.def; setBrake(W1, { p: cur.p > 60 || cur.man && sm.slip > 0.02 ? 1 : 0, wear: 0, ex: 0, sys: 'g' }); heatCols(W1, null); W1.plugs.forEach(p => { p.core.visible = true; });
      const slip = cur.v > 3 ? cur.s : 0, smoke = S.surf === 'ice' ? 0 : smooth(slip, 0.45, 0.9) * clamp(cur.v / 25, 0, 1) * (S.surf === 'wet' ? 0.55 : 1); SK.mark.material.opacity += ((S.surf === 'dry' ? 0.9 : 0.35) * smooth(slip, 0.4, 0.9) - SK.mark.material.opacity) * (jump ? 1 : 1 - Math.exp(-dt / 0.2)); SK.mat.color.copy(lin(S.surf === 'dry' ? '#ffffff' : S.surf === 'wet' ? '#7f8b99' : '#dcefff')); SK.mat.roughness = S.surf === 'dry' ? 0.95 : S.surf === 'wet' ? 0.22 : 0.3; SK.mat.metalness = S.surf === 'wet' ? 0.25 : 0; SK.mat.emissive.copy(lin(S.surf === 'ice' ? '#8fb2cf' : '#000000')); SK.mat.emissiveIntensity = 0.35;
      SK.puff.forEach(p => { p.u = (p.u + go1 * 0.9) % 1; const e = p.u; p.s.position.set(-0.8 - e * (6 + 5 * p.y), 0.5 + e * (1.2 + 3.2 * p.y) , p.z * (3 + 7 * e) + 0.8 * e); p.s.scale.setScalar(1.6 + e * 5.5); p.s.material.opacity = smoke * 0.85 * Math.min(1, e * 6) * (1 - e); p.s.material.rotation += dt * (p.r - 0.5); p.s.visible = p.s.material.opacity > 0.01; });
      const want = cur.man ? 0.5 : cur.rel === true ? 0 : cur.p > 60 ? 1 : cur.rel === 'off' ? 1 : 0.5; near('spool', want, 0.07); const sx = lerp(-1.0, 1.0, sm.spool); SK.spool.position.x = sx; SK.spr.scale.y = 0.9 - sx * 0.2; const ps = clamp(cur.p / 3000, 0, 1), mix = lin('#3f7fd6').lerp(lin('#e39a1c'), smooth(ps, 0.02, 0.2)).lerp(lin('#e5484d'), smooth(ps, 0.4, 1)); SK.mB.color.copy(mix); SK.mP.color.copy(mix);
      const L0 = sx - 1.42, L1 = sx - 0.58, L2 = sx + 0.58, L3 = sx + 1.42, set = (q, a, b) => { q.visible = b > a; q.position.x = (a + b) / 2; q.scale.x = Math.max(0.001, b - a); }; set(SK.pS, -3.9, L0); set(SK.pB, L1, L2); set(SK.pR, L3, 3.9); SK.pS.material = SK.mS; SK.f1.on = !cur.man && sm.spool > 0.7 && cur.p < 2950; SK.f2.on = !cur.man && sm.spool < 0.3 && cur.p > 30; drawScr(cur); y = 0;
    }
    const oy = WG.position.y; WG.position.y = m === 'brake' ? 0 : WR.R - def; if (m === 'heat' && S.view === 'fuse' && lastY === m) for (const q of [camera.position, controls.target, ...(tw ? [tw.p0, tw.p1, tw.t0, tw.t1] : [])]) q.y += WG.position.y - oy;   // die Kamera sinkt mit dem Rad
    lastY = m; W1.beads.visible = WCUT.on && m !== 'brake'; W1.g.updateMatrixWorld(true); W1.g.getWorldPosition(W1.U.uC.value); W1.U.uDef.value = m === 'brake' ? 0 : def; HT.g.position.y = WG.position.y; HT.zone.position.y = 0.05 - WG.position.y; WCUT.planes[1].constant = WG.position.y;
  } else if (m === 'nose') {
    cur = {}; const shim = S.ns === 'shim'; near('gap', camGap(S.air), 0.9); near('lift', S.air ? 2.6 : 0, 0.7); const lim = Math.min(R.camMax(sm.gap), 95); if (S.air) sm.st = clamp(sm.st, -lim, lim); else near('st', S.st, 0.45); if (jump && S.air) sm.st = 0; if (S.play && !S.air) roll -= dt * (shim ? 6 : S.ns === 'trail' ? 1.2 : 0); setNose({ st: shim ? R.shimmy(S.t, S.damp) : sm.st, gap: sm.gap, lift: sm.lift, trail: S.ns === 'trail' && S.view === 'side', damp: shim && S.damp, tow: S.tow, roll: -roll });
  } else if (m === 'fleet') cur = {}; else cur = setLoop(S.lay, S.t);
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, runT() && !S.play && m !== 'heat' ? 0 : dt);
  if (shT > 0.12 && m !== 'fleet') { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden, m = S.mode; outs();
  if (vis('leg')) { if (m === 'leg') drawTravel($('#trCv')); if (m === 'fleet') drawPatch($('#paCv')); if (m === 'loop') drawLoop($('#loCv')); } if (vis('wheel') && m === 'wheel') drawFoot($('#foCv')); if (vis('brake')) { if (m === 'heat') drawHeat($('#heCv')); if (m === 'brake') drawMat($('#maCv')); if (m === 'skid') { drawMu($('#muCv')); if (!manual()) drawSkid($('#skCv')); } } if (vis('nose') && m === 'nose' && S.ns === 'shim') drawShim($('#shCv'));
}
function frame(now, dt) {
  if (S.play && runT()) { S.t += dt * speed(); if (S.t >= runT()) { S.t = runT(); S.play = false; syncUi(); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); shift(dt); place(dt);
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const k = { leg: drawTravel, wheel: drawFoot, heat: drawHeat, skid: manual() ? drawMu : drawSkid, nose: drawShim, loop: drawLoop }[S.mode]; if (k && !hudCv.hidden) k(hudCv, true); setOut('#tOut', fmtT(S.t)); if (document.activeElement !== tSl) tSl.value = S.t;
  }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
S.ns = 'steer'; S.peel = true; buildLessons(); buildInfo(); applyTheme(); setMode('leg', 0, 'all');
Rahmen.init({ onTab: n => { const m = S.mode; if (n === 'leg' && !['leg', 'lock', 'fleet', 'loop'].includes(m)) { S.play = true; S.link = true; setMode('leg', 0, 'strut'); } else if (n === 'wheel' && m !== 'wheel') { S.play = false; setMode('wheel'); } else if (n === 'brake' && !['brake', 'heat', 'skid'].includes(m)) { S.play = false; setMode('brake'); } else if (n === 'nose' && m !== 'nose') { S.play = true; S.ns = 'steer'; S.tow = S.air = false; S.st = 30; setMode('nose', 0, 'rack'); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.GEAR3D = { SK, WCUT, S, R, sm, FT, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, LE, W1, NN, VIEWS, get cur() { return cur; }, openLesson: (k, s) => LES.open(k, s || 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
