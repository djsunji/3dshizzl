// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, cur = {}, simT = 0;
const GS = { v: 0.48, open: false, p: 2900 }, CS = R.newCir(), TR = { gear: [], cir: [] };          // laufende Rechnungen und Druckverlauf
const AS = { v: 0, p: 0, gas: 1000, pump: false, qin: 0, qout: 0, use: 0, sur: -1 };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { pas: makePascal, seal: makeSeal, jack: p => { const g = group(p); return { g, k: { da: makeJack(g, 'da'), eq: makeJack(g, 'eq'), sa: makeJack(g, 'sa') } }; }, servo: makeServo, pump: p => { const g = group(p); return { g, p: makePump(g), pl: makePlate(g) }; }, gear: makeGearPump, res: makeReservoir, acc: makeStores, val: makeValves, cir: makeCircuit };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); B[m].st0 = (STANDS[m] || []).map(s => stand(B[m].g, s[0], FLOORS[m][1], s[1], s[2])); if (m === 'cir') board(B[m].g, -10.6, -6.4, 13.0, 4.6, -1.75); if (m === 'val') { B[m].bd = board(B[m].g, -12, -10, 12, 9.8, -1.3); VX.forEach(k => { const q = VPOS[k]; (B[m].st = B[m].st || {})[k] = stand(B[m].g, q[0], q[1] - ({ fil: 3.2, sel: 3.2 }[k] || 2.2), q[1] - 0.6, -0.42); }); } scene.updateMatrixWorld(true); } return B[m]; };
const STANDS = { seal: [[-2.4, -2.5], [2.4, -2.5]], jack: [[-3.42, -1.2, 0], [3.42, -1.2, 0]], servo: [[-6.55, -1.05]], pump: [[-2.55, -1.95], [2.9, -1.7]], gear: [[-0.9, -2.4], [6.4, -2.35]], res: [[1.45, -0.1, -0.9], [-1.45, -0.1, -0.9], [-3.8, -3.15]], acc: [[-4.8, -1.33, -0.1], [4.3, -1.33, -0.1]] };
const FLOORS = { pas: [0, -2.5, 13, 8], seal: [0, -4.2, 16, 9], jack: [1, -2.7, 18, 8], servo: [0, -2.4, 19, 8], pump: [0, -3, 15, 9], gear: [3.5, -3.7, 19, 8], res: [-1.2, -4.0, 13, 8], acc: [0, -2.2, 18, 8], val: [0, -10, 30, 12], cir: [1.2, -6.4, 27, 11] };
function setMode(m, view) {
  S.mode = m; part(m); for (const k in B) B[k].g.visible = k === m; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 3, 0); keyL.position.set(f[0] - 5, f[1] + 15, 11); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  buildViews(); place(0); go(view || 'all'); changed();
}

/* ---------- Kameras ---------- */
const VNAME = { chk: ['Check valve', 'Check'], rel: ['Relief valve', 'Relief'], sel: ['Selector valve', 'Selector'], shu: ['Shuttle valve', 'Shuttle'], pri: ['Priority valve', 'Priority'], fus: ['Hydraulic fuse', 'Fuse'], fil: ['Filter', 'Filter'], red: ['Pressure reducing valve', 'Reducing'], res: ['One-way restrictor', 'Restrictor'] };
const VIEWS = {
  pas: [['all', 'Both pistons', 'Both'], ['oil', 'The fluid', 'Fluid']],
  seal: [['all', 'Piston and seal', 'Piston'], ['ring', 'The ring', 'Ring']],
  jack: [['all', 'Whole jack', 'Jack'], ['pis', 'Piston and seals', 'Piston']],
  servo: [['all', 'Stick to aileron', 'All'], ['valve', 'Servo valve', 'Valve']],
  pump: [['all', 'Whole pump', 'Pump'], ['swash', 'Swash plate', 'Pistons'], ['comp', 'Compensator', 'Control'], ['plate', 'Valve plate', 'Plate'], ['shaft', 'Drive shaft', 'Shaft']],
  gear: [['all', 'Pump and cut-out valve', 'All'], ['gears', 'Gears', 'Gears'], ['cut', 'Cut-out valve', 'Valve']],
  res: [['all', 'Whole reservoir', 'All'], ['stand', 'Standpipe', 'Pipe'], ['inlet', 'Pump inlet', 'Inlet']],
  acc: [['all', 'Three types', 'All'], ['piston', 'Piston', 'Piston'], ['bladder', 'Bladder', 'Bladder'], ['dia', 'Diaphragm', 'Diaph.']],
  val: [['all', 'All nine', 'All'], ['one', 'This valve', 'Valve']],
  cir: [['all', 'Whole circuit', 'All'], ['left', 'Supply', 'Supply'], ['mid', 'Filter to relief', 'Middle'], ['right', 'Selector and jack', 'Jack']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
// Etwas von der Seite: so sieht man die Tiefe der Gehäuse
const tilt = (id, x, y, z) => S.mode === 'cir' || (S.mode === 'val' && id === 'all') ? [x - 0.1, y + 0.02, z] : id === 'plate' || S.mode === 'pump' ? [x, y, z] : [x - (S.mode === 'servo' ? 0.24 : 0.42), y + 0.06, z];
let fitW = 10, fitH = 8;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), hv = hud ? $('#hud').offsetHeight : 0, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  // Neben der Wertekarte oder darunter: dort, wo der Gegenstand grösser ins Bild passt
  const size = (w, h) => Math.min(w / fitW, h / fitH), below = Math.ceil((hv + 60) / 20) * 20, under = hud && !ph && size(W - 16, H - below - b) > size(W - 284, H - 52 - b), r = hud && !ph && !under ? 268 : 0, t = ph ? Math.max(44, hud ? hv + 8 : 0) : under ? below : 52;
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2, k: r + '_' + t };
}
const off = { x: null, y: 0, w: 0, h: 0 };
let fitK = '';
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (fitK && fitK !== F.k && !moved) { fitK = F.k; go(S.view); } fitK = F.k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
let moved = false; controls.addEventListener('start', () => { moved = true; tw = null; });
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(...tilt(id, dx, dy, dz)).normalize(), k) }; }, m = S.mode;
  if (m === 'val') { if (id === 'all') return P(0, 0, 0, 0, 0.03, 1, 26, 18.5); const p = VPOS[S.v], o = { sel: [0.2, -0.15, 6.6, 5.4], fil: [0, 0.3, 6.4, 6.2], pri: [0, -0.2, 6.2, 3.8], rel: [0, 0.2, 6.2, 4.2], red: [0, 0.1, 6.2, 4.8], shu: [0, 0.4, 6.4, 3.8] }[S.v] || [0, 0.05, 6.6, 3.4]; return P(p[0] + o[0], p[1] + o[1] - (S.v === 'fil' || S.v === 'sel' ? 0.2 : 0.45), 0, 0.16, 0.2, 1, o[2], o[3] + 0.8); }
  return ({
    pas: { all: () => P(-0.1, 0.55, 0, 0.12, 0.2, 1, 9.4, 7.2), oil: () => P(-0.3, -1.1, 0, 0.1, 0.18, 1, 7.6, 3.4) },
    seal: { all: () => P(0.3, -0.7, 0, 0.12, 0.2, 1, 9.6, 7.8), ring: () => P(0, 1.86, 0, 0.08, 0.14, 1, 3.4, 1.9) },
    jack: { all: () => S.jk === 'eq' ? P(0, -0.2, 0, 0.12, 0.22, 1, 20.5, 6.2) : P(2.0, -0.2, 0, 0.12, 0.22, 1, 15.2, 6.2), pis: () => P(0, 0.4, 0, 0.14, 0.2, 1, 7.6, 3.6) },
    servo: { all: () => P(1.7, 1.1, 0, 0.08, 0.14, 1, 20.4, 8.8), valve: () => P(0, 1.0, 0, 0.08, 0.14, 1, 7.2, 5.0) },
    pump: { all: () => P(0.2, 0.75, 0, -0.1, 0.5, 1, 10.6, 7.2), swash: () => P(0.35, 0.3, 0, -0.12, 0.55, 1, 5.6, 4.6), comp: () => P(0.55, 2.7, 0, 0.02, 0.22, 1, 7.4, 3.6), plate: () => P(0, 0, 0, 0.1, 0.12, 1, 5.2, 4.4), shaft: () => P(-3.2, 0.1, 0, -0.25, 0.4, 1, 3.8, 2.8) },
    gear: { all: () => P(3.6, -0.4, 0, 0.05, 0.12, 1, 15.4, 7.6), gears: () => P(-0.2, 0, 0, 0.06, 0.12, 1, 5.6, 5.2), cut: () => P(4.7, -0.7, 0, 0.06, 0.14, 1, 7.4, 4.0) },
    res: { all: () => P(-1.4, 0.5, 0, 0.12, 0.16, 1, 10.2, 10.2), stand: () => P(-0.2, 0.6, 0, 0.12, 0.18, 1, 4.6, 4.2), inlet: () => P(-3.4, -2.1, 0, 0.1, 0.18, 1, 5.4, 3.0) },
    acc: { all: () => P(-0.3, 1.5, 0, 0.06, 0.14, 1, 14.8, 8.2), piston: () => P(-3.6, 2.2, 0, 0.12, 0.16, 1, 3.6, 7.2), bladder: () => P(0, 2.2, 0, 0.12, 0.16, 1, 3.6, 7.2), dia: () => P(3.6, 1.8, 0, 0.12, 0.16, 1, 3.8, 6.6) },
    cir: { all: () => P(0.85, -0.95, 0, 0.03, 0.1, 1, 24, 10.6), left: () => P(-6.2, -1.3, 0, 0.06, 0.2, 1, 8.6, 9.4), mid: () => P(2.4, -2.2, 0, 0.05, 0.14, 1, 8.8, 5.6), right: () => P(8.0, -0.6, 0, 0.05, 0.14, 1, 7.6, 7.4) },
  })[m][id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all'; moved = false;
  S.view = id; if (S.mode === 'pump') { B.pump.p.g.visible = id !== 'plate'; B.pump.pl.g.visible = id === 'plate'; B.pump.st0.forEach(s => { s.visible = id !== 'plate'; }); } if (S.mode === 'val') { VX.forEach(k => { B.val.k[k].g.visible = id === 'all' || k === S.v; B.val.st[k].visible = id !== 'all' && k === S.v; }); B.val.bd.visible = id === 'all'; const q = VPOS[S.v]; if (id === 'all') FLOOR.put(0, -10, 0, 30, 12); else FLOOR.put(q[0], q[1] - ({ fil: 3.2, sel: 3.2 }[S.v] || 2.2), 0, 9, 7); } const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, KC = { hi: '#e23a2c', lo: '#2b7de0', n2: '#0f8f56', st: '#6b7784', ye: '#b98518' };
const L0 = (m, v, txt, sm, c, get, pr) => label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, at(m, ...v), pr);
L0('pas', [], 'Small piston', '1 in²', KC.st, () => V(-2.7, B.pas.y1 + 0.35, 0.4), 1); L0('pas', [], 'Large piston', '9 in²', KC.st, () => V(1.5, B.pas.y2 + 0.35, 0.8), 1); L0('pas', [], 'Same pressure', 'everywhere in the fluid', KC.hi, [-0.7, -1.75, 0.2], 2);
L0('seal', [], 'O-ring', 'seals between piston and wall', '#1b1e23', [-0.1, 1.3, 0.1], 1); L0('seal', [], 'Back-up ring', 'keeps the O-ring in its groove', '#b9b09a', [0.33, 2.16, 0.1], 2); L0('seal', [], 'Cylinder wall', '', KC.ye, [-1.0, 2.4, 0.1], 3); L0('seal', [], 'Pressure side', '', KC.hi, () => S.view === 'ring' ? V(-1.45, 1.45, 0.1) : V(-2.5, 0.2, 0.1), 2); L0('seal', ['all'], 'Piston', '', KC.st, [0.75, 0.7, 0.5], 3);
const jx = () => B.jack.k[S.jk].x * 2.3; L0('jack', [], 'Piston', 'with two seals', KC.st, () => V(jx(), 1.0, 0.2), 1); label('Piston rod', '', KC.st, () => V(jx() + 4.6, 0.35, 0.2), at('jack', 'all'), 2); label('Port A', '', KC.hi, W3(-2.95, 2.5, 0), at('jack'), 2); label('Port B', '', KC.lo, W3(2.95, 2.5, 0), () => S.mode === 'jack' && S.jk !== 'sa', 2); label('Return spring', '', KC.ye, () => V((jx() + 3.2) / 2 + 0.2, 0.6, 0.6), () => S.mode === 'jack' && S.jk === 'sa', 1); label('Vent', 'open to the air', KC.st, W3(2.95, 1.7, 0), () => S.mode === 'jack' && S.jk === 'sa', 3);
const sv = (x, y) => () => V(B.servo.s + x, y, 0.2); L0('servo', [], 'Servo valve', 'spool moved by the stick', KC.st, sv(0.75, 1.85), 1); L0('servo', [], 'Fixed piston rod', 'held by the wing', KC.st, [-4.2, 0.3, 0.2], 2); L0('servo', [], 'Moving body', 'carries the valve with it', KC.ye, sv(1.5, -0.75), 2); L0('servo', ['all'], 'Aileron', '', '#8796ab', () => { const t = B.servo.def * DEG; return V(6.6 + 2.6 * Math.cos(t), 2.75 + 2.6 * Math.sin(t), 0); }, 1); L0('servo', ['all'], 'Stick', '', KC.st, [-5.2, 5.5, 0], 1); L0('servo', ['valve'], 'Pressure', '', KC.hi, sv(0, 3.2), 3); L0('servo', ['valve'], 'Return', '', KC.lo, sv(1.5, 3.2), 3);
L0('pump', ['all', 'swash', 'comp'], 'Swash plate', 'its angle sets the flow', '#5f7fa8', () => V(-1.1, 1.35, 0.5), 1); L0('pump', ['all', 'swash'], 'Pistons', 'nine, in a turning block', KC.st, [0.2, 0.3, 1.1], 1); L0('pump', ['all', 'comp'], 'Compensator', 'spool and spring', KC.ye, () => V(B.pump.p.xs, 3.35, 0.3), 1); L0('pump', ['all', 'comp', 'swash'], 'Control piston', 'pushes the plate upright', KC.st, () => V(0.95, 2.15, 0.3), 2);
L0('pump', ['all', 'swash'], 'Inlet', 'from the reservoir', KC.lo, () => V(S.view === 'swash' ? 3.35 : 4.6, S.view === 'swash' ? 0.0 : 0.3, PR), 2); L0('pump', ['all'], 'Outlet', 'to the system', KC.hi, [4.9, 0.3, -PR], 2); L0('pump', ['all', 'comp'], 'Case drain', 'back to the reservoir', KC.lo, [1.15, 4.35, 0], 2); L0('pump', ['all', 'shaft'], 'Shear neck', 'breaks if the pump jams', KC.hi, [-3.2, 0.25, 0.1], 1); L0('pump', ['shaft', 'all'], 'Drive shaft', 'from the engine gearbox', KC.st, [-4.2, 0.35, 0.1], 3); L0('pump', ['comp', 'all'], 'Spring', '', KC.ye, [-0.55, 3.3, 0.3], 4); L0('pump', ['comp', 'all'], 'Solenoid', 'switches the pressure off', '#c0703a', [-2.1, 3.65, 0.1], 3); label('Blocking valve', 'closed', '#c8282c', W3(4.35, 0.5, -PR), () => S.mode === 'pump' && S.view === 'all' && !S.on, 1);
L0('pump', ['plate'], 'Suction side', 'pistons move out', KC.lo, [-1.0, 1.0, 0.2], 1); L0('pump', ['plate'], 'Pressure side', 'pistons are pushed in', KC.hi, [1.0, 1.0, 0.2], 1);
L0('gear', ['all', 'gears'], 'Suction side', 'teeth separate', KC.lo, [-1.9, 0.42, 0.2], 1); L0('gear', ['all', 'gears'], 'Pressure side', 'teeth mesh', KC.hi, [2.0, 0.3, 0.2], 1); L0('gear', ['all', 'gears'], 'Fluid between the teeth', '', KC.st, [0, 2.1, 0.2], 3); L0('gear', ['all', 'cut'], 'Check valve', '', KC.st, [5.2, 0.4, 0.2], 1); L0('gear', ['all', 'cut'], 'Cut-out valve', 'opens at 3,000 psi', KC.ye, () => V(3.4, -1.15, 0.2), 1); L0('gear', ['all', 'cut'], 'Return', 'to the reservoir', KC.lo, [3.4, -3.2, 0.1], 2); L0('gear', ['all'], 'Accumulator', '', KC.n2, [9.0, 3.1, 0.2], 1);
L0('res', ['all', 'stand', 'inlet'], 'Standpipe', 'to the engine pump', KC.st, [-0.75, 1.2, 0.2], 1); L0('res', ['all', 'stand'], 'Bottom outlet', 'to the emergency pump', KC.lo, [0.65, -0.35, 0.2], 1); L0('res', ['all'], 'Air pressure', 'from the bleed air', '#1586c9', [-0.5, 4.7, 0.1], 1); L0('res', ['all', 'inlet'], 'Pump inlet', '', KC.st, [-3.8, -1.55, 0.2], 1); L0('res', ['all'], 'Sight glass', '', KC.st, [2.45, 2.4, 0], 3); L0('res', ['all'], 'Return', '', KC.lo, [2.9, 2.95, 0], 3); L0('res', ['all', 'stand'], 'Reserve', 'only for the emergency pump', KC.hi, [0.9, 0.55, 0.2], 2);
const ac = (i, x, y) => () => V([-3.6, 0, 3.6][i] + x, y, 0.2); L0('acc', ['all', 'piston'], 'Nitrogen', '', KC.n2, () => V(-3.6, (B.acc.acc[0].y + 3.9) / 2, 0.2), 1); L0('acc', ['all', 'piston'], 'Hydraulic fluid', '', KC.hi, () => V(-3.6, Math.max(0.35, B.acc.acc[0].y * 0.45), 0.2), 1); L0('acc', ['piston'], 'Floating piston', '', KC.st, () => V(-3.6, B.acc.acc[0].y + 0.2, 0.2), 2); L0('acc', ['bladder'], 'Rubber bladder', '', '#2a2d33', () => V(-0.5, Math.max(0.6, B.acc.acc[1].y + 0.6), 0.2), 1); L0('acc', ['dia'], 'Diaphragm', '', '#2a2d33', () => V(3.6, B.acc.acc[2].y, 0.2), 1); L0('acc', ['all', 'piston'], 'Check valve', 'holds the pressure', KC.st, [-5.7, -0.5, 0.2], 2); L0('acc', ['all'], 'To the brakes', '', KC.st, [6.3, -0.7, 0.1], 2); L0('acc', ['piston', 'bladder', 'dia'], 'Charging valve', '', KC.ye, () => V([-3.6, 0, 3.6][['piston', 'bladder', 'dia'].indexOf(S.view)], S.view === 'dia' ? 3.1 : 4.2, 0.1), 3);
VX.forEach(k => label(VNAME[k][0], '', '#0b57d0', W3(VPOS[k][0], VPOS[k][1] + { sel: 2.2, fil: 2.9, rel: 2.1, red: 2.4, pri: 1.5, shu: 1.4 }[k] || VPOS[k][1] + 1.3, 0), at('val', 'all'), 1).d.setAttribute('data-ar-keep', ''));
for (const [k, x, y] of [['sel', 0, 2.2], ['fil', 0, 2.9], ['rel', 0, 2.1], ['red', 0, 2.4], ['pri', 0, 1.5], ['shu', 0, 2.4]]) { const o = LB.find(o => o.txt === VNAME[k][0]); if (o) { const p = V(VPOS[k][0] + x, VPOS[k][1] + y, 0); o.get = () => p; } }
const vl = (k, txt, sm, c, x, y, pr) => { const s = k === 'sel' ? 0.86 : 1, dy = k === 'sel' ? -0.75 : k === 'fil' ? 0.4 : 0, p = V(); label(txt, sm, c, () => { const q = typeof x === 'function' ? x() : [x, y]; return p.set(VPOS[k][0] + q[0] * s, VPOS[k][1] + dy + q[1] * s, 0.3); }, () => S.mode === 'val' && S.view === 'one' && S.v === k, pr); }, vk = k => B.val.k[k];
vl('chk', 'Ball', '', KC.st, () => [vk('chk').b.position.x, 0.38], 0, 1); vl('chk', 'Spring', '', KC.ye, 0.75, 0.35, 2); vl('chk', 'Arrow', 'direction of free flow', '#0b2350', 0, 1.2, 1);
vl('rel', 'Poppet', '', KC.st, 0, 0.15, 1); vl('rel', 'Spring', 'its force sets the pressure', KC.ye, 0.1, 1.0, 1); vl('rel', 'Adjusting screw', '', KC.st, 0, 2.3, 3); vl('rel', 'Pressure line', '', KC.hi, -2.1, -0.65, 2); vl('rel', 'Return', '', KC.lo, 2.1, 0.55, 2);
vl('sel', 'Spool', '', KC.st, () => [vk('sel').z.x, 0.3], 0, 1); vl('sel', 'Pressure', '', KC.hi, 0, -1.6, 1); vl('sel', 'Return', '', KC.lo, 2, -1.6, 1); vl('sel', 'Jack', '', KC.st, () => [vk('sel').z.j || 0, 2.95], 0, 2);
vl('shu', 'Shuttle', '', KC.st, () => [vk('shu').b.position.x, 0.42], 0, 1); vl('shu', 'Normal system', '', KC.hi, -2.3, 0.35, 1); vl('shu', 'Emergency system', '', KC.hi, 2.3, 0.35, 1); vl('shu', 'To the gear', '', KC.st, 0, 2.2, 2);
vl('pri', 'Essential users', 'flight controls', KC.hi, 2.2, 1.15, 1); vl('pri', 'Heavy users', 'gear, flaps', KC.lo, 2.2, -0.15, 1); vl('pri', 'Poppet', '', KC.st, 0, -0.15, 1); vl('pri', 'Spring', '', KC.ye, 0.1, -1.1, 3);
vl('fus', 'Piston', 'moves with the volume that passed', KC.st, () => [-1.05 + 1.93 * vk('fus').z.x, 0.55], 0, 1); vl('fus', 'To the brake', '', KC.hi, 2.4, 0.4, 1); vl('fus', 'Seat', '', KC.ye, 1.4, -0.35, 2);
vl('fil', 'Filter element', '', '#a88f52', -0.5, -1.0, 1); vl('fil', 'Bypass valve', '', KC.st, -0.4, 1.75, 1); vl('fil', 'Red button', 'pops out when clogged', '#e02a22', 1.75, 2.2, 1); vl('fil', 'Outlet', '', KC.st, 2.2, 1.1, 3);
vl('red', 'Spool', '', KC.st, 0, 0.75, 1); vl('red', 'Spring', '', KC.ye, 0.1, 1.45, 2); vl('red', 'High pressure', '', KC.hi, -2.2, 0.65, 1); vl('red', 'Reduced pressure', '', '#7f63d8', 2.2, -0.15, 1);
vl('res', 'Poppet with a small hole', '', KC.st, -0.1, 0.4, 1); vl('res', 'Spring', '', KC.ye, 0.8, 0.4, 3);
const cr = (v, t, x, y, c, pr) => L0('cir', ['all', v], t, '', c || KC.st, [x, y, 0.3], pr || 1); cr('left', 'Reservoir', -7.9, 3.6); cr('left', 'Pump', -4.9, -1.6); cr('mid', 'Filter', -0.35, -2.0); cr('mid', 'Check valve', 1.95, -2.75, null, 2); cr('mid', 'Accumulator', 3.4, 1.85, KC.n2); cr('mid', 'Relief valve', 5.0, -1.8); cr('right', 'Selector valve', 9.6, 0.15); cr('right', 'Jack', 8.4, 1.55); cr('left', 'Return line', 1.5, 3.4, KC.lo, 3); cr('left', 'Case drain', -4.0, 0.0, KC.lo, 4); cr('mid', 'Pressure line', 0.95, -3.75, KC.hi, 3);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const lpm = q => fmt(q) + ' l/min', lbf = f => fmt(Math.round(f / 10) * 10) + ' lbf';
function valRows() {
  const k = S.v, s = S.vs[k]; if (S.view === 'all') return row('Valves', '9');
  return { chk: () => row('Left', s === 'rev' ? '0 psi' : '3,000 psi') + row('Right', s === 'fwd' ? '2,950 psi' : '3,000 psi') + row('Valve', s === 'fwd' ? 'open' : 'closed'), rel: () => row('System', psi(s), s >= R.VA.rel) + row('Opens at', psi(R.VA.rel)) + row('Valve', cur.o > 0.05 ? 'open' : 'closed', cur.o > 0.05), sel: () => row('Selector', s > 0 ? 'retract' : s < 0 ? 'extend' : 'neutral') + row('Jack', s ? 'moves' : 'locked'), shu: () => row('Normal', s === 'norm' ? '3,000 psi' : '0 psi', s !== 'norm') + row('Emergency', s === 'norm' ? '0 psi' : '3,000 psi') + row('Outlet', '3,000 psi'),
    pri: () => row('System', psi(s), s < R.VA.pri) + row('Essential', psi(s)) + row('Heavy users', R.priority(s) > 0.5 ? 'supplied' : 'cut off', R.priority(s) <= 0.5), fus: () => row('Line', s === 'burst' ? 'burst' : 'sound', s === 'burst') + row('Volume passed', pc(clamp(vk('fus').z.x, 0, 1))) + row('Fuse', vk('fus').shut ? 'closed' : 'open'), fil: () => { const f = R.filter(s); return row('Clogged', s + ' %', s >= R.VA.pop) + row('Pressure drop', Math.round(f.dp) + ' psi') + row('Bypass', f.byp ? 'open' : 'closed', f.byp > 0); }, red: () => row('Inlet', psi(s)) + row('Outlet', psi(R.reduce(s))), res: () => row('Flow', s === 'free' ? 'free' : 'restricted') }[k]();
}
const stTxt = { idle: 'plate almost upright', reg: 'regulating', max: 'full angle', off: 'switched off', dead: 'not driven' };
function hudHtml() {
  const m = S.mode, c = cur;
  if (m === 'pas') { const r = R.pascal(S.f, S.px); return row('Pressure', fmt(r.p) + ' psi') + row('Small: force', fmt(r.f1) + ' lbf') + row('Large: force', fmt(r.f2) + ' lbf') + row('Small: way', f1(r.d1) + ' in') + row('Large: way', f1(r.d2) + ' in'); }
  if (m === 'seal') return row('Pressure', psi(S.sp)) + row('Fluid', S.fluid === 'sky' ? 'phosphate ester' : 'mineral') + row('Ring', S.ring === 'ep' ? 'butyl, EPDM' : 'nitrile') + row('Match', B.seal.bad ? 'wrong' : 'right', B.seal.bad);
  if (m === 'jack') { const k = R.jack(S.jk, S.jd || 1, 3000, 20); return S.jd === 0 ? row('Jack', 'held') + row('Flow', '0 l/min') : row(S.jd > 0 ? 'Extending' : 'Retracting', S.jk === 'sa' && S.jd < 0 ? 'by spring' : '3,000 psi') + (k.area ? row('Piston area', f1(k.area) + ' in²') : '') + row('Force', lbf(k.f)) + (S.jk === 'sa' && S.jd < 0 ? '' : row('Speed at 20 l/min', f1(k.v) + ' in/s')); }
  if (m === 'servo') { const e = B.servo.e; return row('Stick', S.u ? Math.abs(Math.round(S.u * 100)) + ' % ' + (S.u > 0 ? 'right' : 'left') : 'neutral') + row('Aileron', Math.abs(Math.round(B.servo.def)) < 1 ? '0°' : Math.abs(Math.round(B.servo.def)) + '° ' + (B.servo.def > 0 ? 'up' : 'down')) + row('Servo valve', S.pl ? 'at the stop' : Math.abs(e) > 0.03 ? 'open' : 'closed') + row('Pressure', S.pl ? '0 psi' : '3,000 psi', S.pl); }
  if (m === 'pump') return row('Outlet', psi(c.sys), c.sys < 1500) + row('Flow', lpm(c.q)) + row('Swash plate', f1(c.tilt) + '°') + row('Speed', fmt(c.rpm) + ' rpm') + row('State', stTxt[c.state], c.state === 'dead');
  if (m === 'gear') return row('System', psi(GS.p), GS.p > 3250) + row('Pump works against', psi(GS.pumpP || 0)) + row('Cut-out valve', GS.open ? 'open' : 'closed') + row('Pump', GS.open ? 'idling' : 'charging');
  if (m === 'res') return row('Altitude', S.ft ? ft(S.ft) : 'sea level') + row('Outside', f1(c.amb) + ' psi') + row('On the fluid', f1(c.pin) + ' psi', c.pin < R.RS.cav) + row('Level', pc(S.qty), S.qty < R.RS.stand) + row('Engine pump', c.dry ? 'sucks air' : c.bubbles ? 'cavitates' : 'normal', c.dry || c.bubbles);
  if (m === 'acc') return row('Fluid', psi(AS.p), AS.p < 100) + row('Nitrogen', psi(AS.gas)) + row('Fluid stored', pc(AS.v)) + row('Brakings left', String(Math.floor(AS.v / R.AC.use + 0.05)));
  if (m === 'val') return valRows();
  return row('System', psi(CS.p), CS.p < 1500 || CS.p > 3250) + row('Nitrogen', psi(CS.gas)) + row('Reservoir', pc(CS.qty), CS.qty < 0.5) + row('Pump', !CS.run ? 'no flow' : CS.a > 0.9 ? 'full flow' : CS.a < 0.04 ? 'zero flow' : pc(CS.a) + ' flow', !CS.run) + row('Relief valve', CS.rel > 0 ? 'open' : 'closed', CS.rel > 0);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: Druck senkrecht, waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, max, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 66 : 62, Rr = 16, top = small ? 14 : 18, bot = H - (small ? 34 : 44); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp(v / max, 0, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 15}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (let v = 0; v <= max; v += small && max > 4000 ? 2000 : 1000) { g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); } g.textAlign = 'left'; if (!small) g.fillText('psi', L + 5, top + 6); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + 26, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
function drawPump(cvs, small) {
  const F = 200, q = axes(cvs, small, 3500, small ? [[0, '0'], [0.5, '100'], [1, '200 l/min']] : [[0, '0'], [0.25, '50'], [0.5, '100'], [0.75, '150'], [1, '200 l/min']]), o = { rpm: S.rpm, on: S.on, shear: S.shear }, f = u => R.pump(Object.assign({ need: u * F }, o)); line(q.g, 200, q.X, u => q.Y(f(u).sys), '#e23a2c', 4); if (!S.shear && S.on) { const x = q.X(cur.max / F); q.g.strokeStyle = q.muted; q.g.setLineDash([5, 5]); q.g.lineWidth = 1.6; q.g.beginPath(); q.g.moveTo(x, q.top); q.g.lineTo(x, q.bot); q.g.stroke(); q.g.setLineDash([]); if (!small) { q.g.fillStyle = q.muted; q.g.textAlign = 'right'; q.g.fillText('full swash angle', x - 8, q.bot - 12); } } dot(q.g, q.X(clamp(S.need / F, 0, 1)), q.Y(cur.sys), '#e23a2c', small ? 10 : 8);
}
function drawTrace(cvs, small) {
  const A = TR[S.mode === 'gear' ? 'gear' : 'cir'], N = 200, q = axes(cvs, small, 4000, [[0, '20 s ago'], [1, 'now']]), g = q.g, lim = S.mode === 'gear' ? [R.GP.in, R.GP.out] : [R.VA.rel]; g.setLineDash([4, 5]); g.lineWidth = 1.6; for (const v of lim) { g.strokeStyle = '#d6362c'; g.beginPath(); g.moveTo(q.X(0), q.Y(v)); g.lineTo(q.X(1), q.Y(v)); g.stroke(); } g.setLineDash([]); if (A.length > 1) { const n = A.length; line(g, n - 1, u => q.X(1 - (1 - u) * (n - 1) / N), u => q.Y(A[Math.round(u * (n - 1))]), '#e23a2c', 4); } dot(g, q.X(1), q.Y(A[A.length - 1] || 0), '#e23a2c', small ? 9 : 7);
}
function drawAcc(cvs, small) {
  if (AS.sur >= 0) { const q = axes(cvs, small, 5000, [[0, '0 s'], [0.5, '1 s'], [1, '2 s']]), t = clamp(AS.sur / 2, 0, 1); for (const [d, c] of [[false, '#d6362c'], [true, '#0f8f56']]) { if (small && d !== S.damp) continue; line(q.g, 300, q.X, u => q.Y(R.surge(u * 2, d)), c, d === S.damp ? 4 : 1.8, d === S.damp ? null : [5, 5]); } dot(q.g, q.X(t), q.Y(R.surge(t * 2, S.damp)), S.damp ? '#0f8f56' : '#d6362c', 8); return; }
  const M = 0.8, q = axes(cvs, small, 3500, small ? [[0, 'empty'], [1, 'fluid stored']] : [[0, 'no fluid'], [0.5, '40 %'], [1, 'fluid stored, 80 %']]), vm = R.accV(3000, S.pre); line(q.g, 100, u => q.X(u * vm / M), u => q.Y(R.gasP(u * vm, S.pre)), '#0f8f56', 4); line(q.g, 100, u => q.X(u * vm / M), u => q.Y(R.oilP(u * vm, S.pre)), '#e23a2c', 2.4, [7, 5]); dot(q.g, q.X(AS.v / M), q.Y(AS.p), '#e23a2c', small ? 10 : 8); dot(q.g, q.X(AS.v / M), q.Y(AS.gas), '#0f8f56', small ? 7 : 6);
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const VTXT = {
  chk: s => ({ fwd: 'The fluid lifts the ball off its seat and passes.', rev: 'The pressure behind the ball presses it on its seat. ' + good('No flow back.'), hold: 'No flow. The spring holds the ball on its seat.' })[s],
  rel: s => cur.o > 0.05 ? bad('Relief valve open.') + ' Fluid runs back to the reservoir and gets hot.' : 'The spring is stronger than the pressure. The valve is closed.',
  sel: s => s === 0 ? 'Both ports are blocked. The fluid is trapped and the jack stays where it is: a <b>hydraulic lock</b>.' : 'One side gets pressure, the other side flows back to the reservoir.',
  shu: s => s === 'norm' ? 'Normal pressure holds the shuttle against the emergency port.' : 'The emergency pressure has pushed the shuttle over. ' + good('The empty normal line is shut off.'),
  pri: s => R.priority(s) > 0.5 ? 'Enough pressure for all users.' : bad('Heavy users cut off.') + ' The remaining pressure goes to the flight controls.',
  fus: s => s === 'burst' ? vk('fus').shut ? good('The fuse is closed.') + ' The rest of the fluid stays in the system.' : bad('The line has burst.') + ' More fluid passes than a brake ever needs.' : s === 'reset' ? 'The spring pushes the piston back.' : 'Braking moves only a small volume to and fro. The piston never reaches its seat.',
  fil: s => { const f = R.filter(s); return f.byp ? bad('Bypass open.') + ' Unfiltered fluid flows on: dirty fluid is better than none.' : f.pop ? bad('The red button is out.') + ' The element must be changed.' : 'All the fluid passes through the paper, from the outside to the inside.'; },
  red: s => s > 1000 ? 'The outlet pressure pushes the spool up against the spring until just enough fluid passes: about <b>1,000 psi</b>.' : 'Below 1,000 psi the spring keeps the valve wide open. Nothing to reduce.',
  res: s => s === 'free' ? 'The flow lifts the poppet. Free passage.' : 'The poppet sits. Only the small hole is left: the jack moves slowly.',
};
function outs() {
  const m = S.mode; let su = '', ac = '';
  if (m === 'pump') { const c = cur; su = c.state === 'dead' ? bad('The shear neck is broken.') + ' The gearbox turns on unharmed. The pump gives nothing.' : c.state === 'off' ? 'The solenoid holds the plate upright. The pump turns with little pressure, and the blocking valve cuts it off from the system.' : c.state === 'max' ? bad('More is taken than the pump can give.') + ` Full angle, ${lpm(c.q)}, and the pressure falls.` : S.need === 0 ? good('Full pressure, no flow.') + ' A little fluid still runs through the case drain and cools the pump.' : `The plate stands at <b>${f1(c.tilt)}°</b>, just enough for ${lpm(c.q)}. Power into the fluid: <b>${f1(R.kW(c.p, c.q))} kW</b>.`; }
  else if (m === 'gear') su = S.gstuck && GS.rel ? bad('The cut-out valve does not open.') + ' Only the relief valve saves the pipes. The fluid gets hot.' : GS.open ? good('Cut out.') + ' The pump turns freely, its fluid runs back to the reservoir. Check valve and accumulator hold the pressure.' : 'Cut in. The pump charges the system.';
  else if (m === 'res') su = cur.dry ? bad('The level is below the standpipe.') + ' The engine pump sucks air. The reserve is still there for the emergency pump.' : cur.bubbles ? bad('Cavitation:') + ' too little pressure at the inlet. Bubbles form and the pump output breaks down.' : good('The pump gets solid fluid.');
  else if (m === 'acc') su = AS.sur >= 0 ? (S.damp ? good('The nitrogen gives way') + ' and swallows the surge.' : bad('Pressure peak of about 4,400 psi.') + ' Fluid does not give way. The pipes hammer.') : AS.v <= 0 ? 'No fluid pressure. The gauge on the gas side shows the <b>nitrogen charge</b>.' : AS.pump ? 'The pump squeezes the nitrogen until both sides have the same pressure.' : `The check valve keeps the pressure in. Enough for about <b>${Math.floor(AS.v / R.AC.use + 0.05)}</b> more brakings.`;
  if (m === 'pas') ac = `The large piston has nine times the area, so it pushes with <b>${fmt(S.f * 9)} lbf</b>. But it moves only a ninth of the way.`; else if (m === 'seal') ac = B.seal.bad ? bad('Wrong combination.') + ' The rubber swells, softens and leaks.' : good('Right combination.') + ' The higher the pressure, the harder the ring is pressed against the wall.';
  else if (m === 'jack') ac = S.jd === 0 ? 'The fluid is trapped. It cannot be compressed, so the jack is locked.' : S.jk === 'da' ? S.jd > 0 ? 'Pressure on the <b>full</b> piston face: great force, slow.' : 'The rod takes away part of the area: <b>less force, but faster</b>.' : S.jk === 'eq' ? 'Same area on both sides: same force and speed in both directions.' : S.jd > 0 ? 'Pressure works in one direction only.' : 'The spring pushes the piston back and the fluid out.';
  else if (m === 'servo') ac = S.pl ? bad('No pressure.') + ' The rod runs to its stop in the valve. From there the pilot moves the aileron by hand, against all the air loads.' : Math.abs(B.servo.e) > 0.03 ? 'The valve is open. The body moves until it has caught up with the spool.' : good('Valve closed.') + ' The aileron stays exactly where the stick put it.';
  if (su) setHtml($('#suOut'), su); $('#suOut').hidden = !su; if (ac) setHtml($('#acOut'), ac); $('#acOut').hidden = !ac; if (m === 'val') setHtml($('#vaOut'), VTXT[S.v](S.vs[S.v]));
  const c = CS, dry = c.qty <= R.RS.stand; setHtml($('#ciOut'), S.fault === 'leak' ? dry ? bad('The level is below the standpipe.') + ' No supply, the pressure is gone.' : bad('The level falls,') + ' while the pressure is still normal. That is the first sign of a leak.' : S.fault === 'comp' ? (c.rel > 0 ? bad('Relief valve open.') + ' The pump always gives full flow. The excess runs back and heats the fluid.' : 'The pump gives full flow all the time.') : !c.run ? c.p > 100 ? 'Only the accumulator is left. ' + (c.v > 0.4 ? 'Enough for about one movement.' : 'It is almost empty.') : bad('No pressure.') + ' The accumulator is empty.' : c.qj > 0 ? 'The jack moves. The pump swings to more flow to hold the pressure.' : good('3,000 psi, nothing moves.') + ' The pump gives almost no flow.');
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'pump' && S.view !== 'plate') c = { dead: ['red', 'Shaft broken', 'No pressure'], off: ['amber', 'Pump switched off', 'Turns without load'], max: ['red', 'Demand too high', 'Pressure falls'], idle: ['green', 'No demand', 'Zero flow, 3,000 psi'] }[cur.state]; else if (m === 'gear') c = GS.rel ? ['red', 'Valve stuck', 'Relief valve open'] : GS.open ? ['green', 'Cut-out', 'Pump idles'] : ['amber', 'Cut-in', 'Pump charges'];
  else if (m === 'res') c = cur.dry ? ['red', 'Low level', 'Engine pump sucks air'] : cur.bubbles ? ['red', 'Cavitation', 'Bubbles at the inlet'] : null; else if (m === 'acc') c = AS.sur >= 0 ? S.damp ? ['green', 'Surge', 'Absorbed'] : ['red', 'Surge', 'Pipes hammer'] : null; else if (m === 'seal') c = B.seal.bad ? ['red', 'Wrong fluid', 'Ring swells'] : null; else if (m === 'servo') c = S.pl ? ['red', 'Pressure lost', 'Moved by hand'] : null;
  else if (m === 'val' && S.view === 'one') { const k = S.v, s = S.vs[k]; c = k === 'rel' && cur.o > 0.05 ? ['red', 'Too much pressure', 'Valve open'] : k === 'pri' && R.priority(s) < 0.5 ? ['amber', 'Low pressure', 'Heavy users cut off'] : k === 'fus' && s === 'burst' ? vk('fus').shut ? ['green', 'Fuse', 'Closed'] : ['red', 'Line burst', 'Fluid is lost'] : k === 'fil' && s >= R.VA.pop ? ['red', s >= R.VA.byp ? 'Bypass open' : 'Filter clogged', 'Red button out'] : null; }
  else if (m === 'cir') c = CS.rel > 0 ? ['red', 'Too much pressure', 'Relief valve open'] : S.fault === 'leak' ? ['red', 'Leak', CS.p < 200 ? 'Pressure lost' : 'Level falls'] : !CS.run ? ['amber', 'No pump', CS.p > 100 ? 'Accumulator only' : 'No pressure'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const VST = { chk: [['fwd', 'Flow forwards', 'With the arrow'], ['rev', 'Pressure from behind', 'Against the arrow'], ['hold', 'No flow', 'Spring closes']], sel: [[-1, 'Extend', 'Spool left'], [0, 'Neutral', 'Ports blocked'], [1, 'Retract', 'Spool right']], shu: [['norm', 'Normal system', 'From the left'], ['emer', 'Emergency system', 'From the right']], fus: [['brake', 'Normal braking', 'Small volumes'], ['burst', 'Burst line', 'Large volume'], ['reset', 'Repaired', 'Fuse resets']], res: [['free', 'Flow to the right', 'Free'], ['slow', 'Flow to the left', 'Restricted']] }, VSL = { rel: ['System pressure', 0, 3800, 50], pri: ['System pressure', 0, 3000, 50], fil: ['Dirt in the element', 0, 100, 5], red: ['Inlet pressure', 0, 3000, 50] };
const PRE = { rel: [2500, 3000, 3600], pri: [3000, 1500], fil: [10, 75, 95], red: [3000, 1500, 600] };
const parseV = (k, v) => /^-?\d+$/.test(v) ? +v : v;
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) setMode(m, w); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) setMode(v); }
  else if (k === 'f') { to('pas'); S.f = +v; } else if (k === 'px') { to('pas'); S.pgo = false; S.pto = +v; }
  else if (k === 'fluid') { to('seal'); S.fluid = v; } else if (k === 'ring') { to('seal'); S.ring = v; } else if (k === 'mix') { to('seal'); [S.fluid, S.ring] = v.split('/'); } else if (k === 'sp') { to('seal'); S.sp = +v; }
  else if (k === 'jk') { to('jack'); S.jk = v; B.jack.k[v].x = -1; S.jd = 1; go(S.view); } else if (k === 'jd') { to('jack'); S.jd = +v; }
  else if (k === 'u') { to('servo'); S.u = +v; } else if (k === 'pl') { to('servo'); S.pl = v === '1'; }
  else if (k === 'need') { to('pump'); S.need = +v; S.on = true; S.shear = false; } else if (k === 'rpm') { to('pump'); S.rpm = +v; } else if (k === 'on') { to('pump'); S.on = v === '1'; S.shear = false; } else if (k === 'shear') { to('pump'); S.shear = v === '1'; S.on = true; }
  else if (k === 'gn') { to('gear'); S.gneed = v === '1'; } else if (k === 'gs') { to('gear'); S.gstuck = v === '1'; }
  else if (k === 'ft') { to('res'); S.ft = +v; } else if (k === 'air') { to('res'); S.air = v === '1'; } else if (k === 'qty') { to('res'); S.qty = +v; } else if (k === 'ra') { const [a, f] = v.split('/'); to('res'); S.air = a === '1'; S.ft = +f; }
  else if (k === 'acc') { to('acc'); if (v === 'surge') { AS.v = R.accV(3000, S.pre); AS.sur = 0; AS.pump = false; } else { AS.sur = -1; if (v === 'fill') AS.pump = true; else if (v === 'use') { AS.pump = false; AS.use += R.AC.use; } else { AS.pump = false; AS.v = 0; AS.use = 0; } } } else if (k === 'pre') { to('acc'); S.pre = +v; AS.v = Math.min(AS.v, R.accV(3000, S.pre)); if (AS.pump) AS.v = 0; } else if (k === 'damp') { to('acc'); S.damp = v === '1'; AS.v = R.accV(3000, S.pre); AS.sur = 0; AS.pump = false; }
  else if (k === 'valve') { S.v = v; if (S.mode !== 'val') setMode('val', 'one'); else go('one'); } else if (k === 'val') { const [w, s] = v.split('/'); if (S.v !== w || S.mode !== 'val' || S.view !== 'one') { S.v = w; if (S.mode !== 'val') setMode('val', 'one'); else go('one'); } S.vs[w] = parseV(w, s); if (w === 'fus' && s === 'burst') vk('fus').z.x = 0; if (w === 'sel' && +s) { const z = vk('sel').z; if (Math.abs(z.j || 0) > 0.6 && Math.sign(z.j) === -Math.sign(+s)) z.j = 0.6 * Math.sign(+s); } }
  else if (k === 'sel') { to('cir'); S.sel = +v; } else if (k === 'pump') { to('cir'); S.pump = v === '1'; } else if (k === 'fault') { to('cir'); S.fault = v; if (!v) { CS.qty = 1; S.pump = true; } } else if (k === 'reset') { to('cir'); Object.assign(CS, R.newCir()); S.fault = ''; S.sel = 0; S.pump = true; TR.cir.length = 0; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), on = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'f': return S.f === +v; case 'px': return !S.pgo && S.pto === +v; case 'fluid': return S.fluid === v; case 'ring': return S.ring === v; case 'mix': return S.fluid + '/' + S.ring === v; case 'sp': return S.sp === +v; case 'jk': return S.jk === v; case 'jd': return S.jd === +v; case 'u': return S.u === +v; case 'pl': return S.pl === on;
    case 'need': return S.need === +v && S.on && !S.shear; case 'rpm': return S.rpm === +v; case 'on': return S.on === on && !S.shear; case 'shear': return S.shear === on; case 'gn': return S.gneed === on; case 'gs': return S.gstuck === on; case 'ft': return S.ft === +v; case 'air': return S.air === on; case 'qty': return S.qty === +v; case 'ra': return (S.air ? 1 : 0) + '/' + S.ft === v;
    case 'acc': return v === 'fill' ? AS.pump : v === 'surge' ? AS.sur >= 0 : v === 'empty' ? AS.v <= 0 && !AS.pump : false; case 'pre': return S.pre === +v; case 'damp': return S.damp === on && AS.sur >= 0; case 'valve': return S.mode === 'val' && S.view === 'one' && S.v === v; case 'val': { const [w, s] = v.split('/'); return S.v === w && String(S.vs[w]) === s; } case 'sel': return S.sel === +v; case 'pump': return S.pump === on; case 'fault': return S.fault === v;
  }
  return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } });
$('#vaPick').innerHTML = VX.map(k => `<button type="button" data-act="valve:${k}">${VNAME[k][0].replace('Pressure reducing', 'Reducing').replace('One-way r', 'R')}</button>`).join(''); bindActs(document);
const slide = (id, fn) => $('#' + id + 'Sl').addEventListener('input', e => { fn(+e.target.value); S.play = true; changed(); syncUi(); });
slide('ne', v => { S.need = v; }); slide('rp', v => { S.rpm = v; }); slide('al', v => { S.ft = v; }); slide('qt', v => { S.qty = v / 100; }); slide('pr', v => act('pre:' + v)); slide('vs', v => { S.vs[S.v] = v; }); slide('fo', v => { S.f = v; }); slide('px', v => { S.pgo = false; S.pto = v / 100; }); slide('sp', v => { S.sp = v; }); slide('st', v => { S.u = v / 100; });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('on', v => { S.on = v; S.shear = false; }); sw('sh', v => { S.shear = v; if (v) S.on = true; }); sw('gn', v => { S.gneed = v; }); sw('gs', v => { S.gstuck = v; }); sw('ar', v => { S.air = v; }); sw('dm', v => { act('damp:' + (v ? 1 : 0)); }); sw('pl', v => { S.pl = v; }); sw('pu', v => { S.pump = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { pas: 'Pascal’s law', seal: 'Seal', jack: 'Hydraulic jack', servo: 'Servo control', pump: 'Piston pump', gear: 'Gear pump', res: 'Reservoir', acc: 'Accumulator', cir: 'Hydraulic circuit' }, CHART = { pump: [drawPump, '#puCv'], gear: [drawTrace, '#geCv'], cir: [drawTrace, '#ciCv'], acc: [drawAcc, '#acCv'] };
let vaKey = '';
function syncUi() {
  const m = S.mode; for (const [id, k] of [['pump', 'pump'], ['gear', 'gear'], ['res', 'res'], ['acc', 'acc'], ['pas', 'pas'], ['seal', 'seal'], ['jack', 'jack'], ['servo', 'servo']]) $('#' + id + 'Box').hidden = m !== k; $('#vaBox').hidden = m !== 'val' || S.view !== 'one';
  if (m === 'val') { const k = S.v; if (vaKey !== k) { vaKey = k; $('#vaH').textContent = VNAME[k][0]; $('#vaStates').innerHTML = (VST[k] || PRE[k].map(p => [p, k === 'fil' ? p + ' % clogged' : fmt(p) + ' psi', ''])).map(([v, a, s], i, L) => `<button type="button"${L.length % 2 && i === L.length - 1 ? ' class="wide"' : ''} data-act="val:${k}/${v}">${a}${s ? '<small>' + s + '</small>' : ''}</button>`).join(''); bindActs($('#vaStates')); const q = VSL[k]; $('#vaSlBox').hidden = !q; if (q) { const e = $('#vsSl'); e.min = q[1]; e.max = q[2]; e.step = q[3]; e.setAttribute('aria-label', q[0]); $('#vaSlBox .slrow span').textContent = q[0]; } } if (VSL[k]) { $('#vsSl').value = S.vs[k]; $('#vaSlBox output').textContent = k === 'fil' ? S.vs[k] + ' %' : fmt(S.vs[k]) + ' psi'; } }
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const sl = (id, v, o) => { const e = $('#' + id + 'Sl'); if (+e.value !== v) e.value = v; setOut('#' + id + 'Out', o); }; sl('ne', S.need, lpm(S.need)); sl('rp', S.rpm, fmt(S.rpm) + ' rpm'); sl('al', S.ft, S.ft ? ft(S.ft) : 'sea level'); sl('qt', Math.round(S.qty * 100), pc(S.qty)); sl('pr', S.pre, fmt(S.pre) + ' psi'); sl('fo', S.f, fmt(S.f) + ' lbf'); sl('sp', S.sp, fmt(S.sp) + ' psi'); sl('st', Math.round(S.u * 100), S.u ? Math.abs(Math.round(S.u * 100)) + ' % ' + (S.u > 0 ? 'right' : 'left') : 'neutral');
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['on', S.on], ['sh', S.shear], ['gn', S.gneed], ['gs', S.gstuck], ['ar', S.air], ['dm', S.damp], ['pl', S.pl], ['pu', S.pump]]) $('#' + id + 'Btn').checked = v; $('#acH').textContent = AS.sur >= 0 ? 'Pressure after a valve slams shut' : 'Pressure and stored fluid';
  setOut('#hudT', m === 'val' ? S.view === 'one' ? VNAME[S.v][0] : 'Valves' : TITLE[m]); hudCv.hidden = !CHART[m]; if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Usual system pressure', '3,000 psi'], ['A350, A380', '5,000 psi'], ['Pump cut-off', '2,850 to 3,000 psi'], ['Pistons in the pump', '7 or 9'], ['Largest swash angle', '15° to 20°'], ['Nitrogen charge', 'about 1,000 psi'], ['Air on the reservoir', '15 to 50 psi'], ['Force of 3,000 psi on 1 in²', '3,000 lbf']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0, trT = 0;
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; simT += dt;
  if (m === 'pas') { const tgt = S.pgo ? 0.5 - 0.5 * Math.cos(simT * 0.9) : S.pto || 0; S.px = dt ? S.px + clamp(tgt - S.px, -0.9 * dt, 0.9 * dt) : tgt; u.upd(S.px, S.f, dt); if (document.activeElement !== $('#pxSl')) $('#pxSl').value = S.px * 100; setOut('#pxOut', f1(S.px * 9) + ' in'); }
  else if (m === 'seal') u.upd({ fluid: S.fluid, ring: S.ring, p: S.sp }, dt);
  else if (m === 'jack') { for (const k in u.k) u.k[k].g.visible = k === S.jk; u.k[S.jk].upd(S.jd, 3000, dt); }
  else if (m === 'servo') u.upd(-S.u, S.pl, dt);
  else if (m === 'pump') { cur = R.pump({ need: S.need, rpm: S.rpm, on: S.on, shear: S.shear }); u.p.upd(cur, dt, { shear: S.shear }); u.pl.upd(u.p.th, cur); }
  else if (m === 'gear') { R.gearStep(GS, dt, { need: S.gneed, stuck: S.gstuck }); u.upd(GS, dt, { need: S.gneed }); }
  else if (m === 'res') { cur = R.reservoir({ ft: S.ft, air: S.air, qty: S.qty }); u.upd({ qty: S.qty, r: cur, run: true, em: cur.dry, air: S.air }, dt); }
  else if (m === 'acc') {
    const a = AS, v0 = a.v; if (a.sur >= 0) { a.sur += dt * 0.35; if (a.sur > 2.6) a.sur = -1, syncUi(); } const vm = R.accV(3000, S.pre); a.qin = a.qout = 0; if (a.pump && a.v < vm) { a.v = Math.min(vm, a.v + 0.22 * dt); a.qin = 1; a.use = 0; } if (!a.pump && a.use > 0) { const d = Math.min(a.use, 0.09 * dt, a.v); a.v -= d; a.use = a.v <= 0 ? 0 : a.use - d; a.qout = d > 0 ? 1 : 0; } if (a.use < 1e-6) a.use = 0;
    const base = R.oilP(a.v, S.pre), sp = a.sur >= 0 ? R.surge(a.sur, S.damp) : 0; a.gas = a.sur >= 0 && S.damp ? sp : R.gasP(a.v, S.pre); a.p = a.sur >= 0 ? sp : base; const vis = a.sur >= 0 && S.damp ? clamp(1 - S.pre / Math.max(S.pre, 3000 + (sp - 3000) * 2.5), 0, 0.95) : a.v; u.upd({ v: vis, pre: S.pre, p: a.p, gas: a.gas, pump: a.pump, qin: a.qin, qout: a.qout }, dt);
  } else if (m === 'val') { const r = u.k.rel; u.upd(S.vs, dt); cur = { o: r.open }; }
  else { R.cirStep(CS, dt, { pump: S.pump, sel: S.sel, fault: S.fault }); u.upd(CS, dt, { sel: S.sel, fault: S.fault, pump: S.pump }); }
  if (dt) { trT += dt; if (trT > 0.1) { trT = 0; for (const [k, s] of [['gear', GS], ['cir', CS]]) if (m === k) { TR[k].push(s.p); if (TR[k].length > 201) TR[k].shift(); } } }
  NODES.forEach(n => n.upd(dt || 1)); for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, dt);
  if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = CHART[S.mode]; if (c && !$(c[1]).closest('.ar-panel').hidden) c[0]($(c[1])); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const c = CHART[S.mode]; if (c) c[0](hudCv, true); }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('cir', 'all');
const TABS = { sup: ['res', 'gear', 'pump', 'acc'], val: ['val'], act: ['pas', 'seal', 'jack', 'servo'], cir: ['cir'] }, FIRST = { sup: 'pump', val: 'val', act: 'jack', cir: 'cir' };
Rahmen.init({ onTab: n => { if (TABS[n] && !TABS[n].includes(S.mode)) { S.play = true; setMode(FIRST[n]); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.HYD3D = { S, R, B, AS, CS, GS, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
