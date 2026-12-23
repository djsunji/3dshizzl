// Start: Teil wählen, rechnen (Batterie, Tank …), Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, BT = R.battery(), RN = R.runaway(), TK = R.tank(), CH = R.chain('bat', 'to'), FC1 = R.stack(400, 1, 0, true), BU = R.burner('jet', 0.5, 60), simT = 0;
const TR = { temp: [], run: [], tank: [] };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { ac: makeAc, mot: makeMot, bat: makeBat, mass: makeMass, arch: makeArch, fc: makeCell, stk: makeStk, dash: makeDash, tank: makeTank, burn: makeBurn };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
// Boden: Mitte x, Höhe, Breite, Tiefe
const FLOORS = { ac: [5.5, 0, 34, 30], mot: [-3, -6.6, 30, 14], bat: [2, -1.3, 36, 20], mass: [0, -0.35, 34, 22], arch: [0, -5.8, 30, 12], fc: [0, -5.4, 20, 10], stk: [0, -6.8, 32, 12], dash: [0, -1.32, 40, 34], tank: [1.5, -5.3, 32, 14], burn: [1.5, -5.2, 28, 12] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; if (u.dress) u.dress(m); const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; slim(); buildViews(); place(0); snap = performance.now() + 600; go(view || 'all'); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  ac: [['all', 'Whole aircraft', 'All'], ['sys', 'Electric system', 'System'], ['front', 'Nose', 'Nose'], ['rear', 'Rear battery', 'Rear'], ['disp', 'Cockpit display', 'Display']],
  mot: [['all', 'Motor and controller', 'All'], ['mot', 'Motor', 'Motor'], ['ctl', 'Controller', 'Control']],
  bat: [['all', 'Whole pack', 'All'], ['cells', 'Cells', 'Cells'], ['bms', 'Management', 'BMS'], ['run', 'Module', 'Module']],
  mass: [['all', 'Both', 'All'], ['wt', 'Weight', 'Weight'], ['vo', 'Space', 'Space'], ['range', 'Range', 'Range'], ['air', 'Battery aircraft', 'Aircraft']],
  arch: [['all', 'Whole chain', 'All'], ['src', 'Energy sources', 'Sources'], ['drv', 'Motor and propeller', 'Drive']],
  fc: [['all', 'Whole cell', 'Cell'], ['mem', 'Membrane', 'Membrane'], ['cir', 'Circuit', 'Circuit']],
  stk: [['all', 'Whole system', 'All'], ['stack', 'Stack', 'Stack'], ['rad', 'Radiator', 'Radiator'], ['comp', 'Compressor', 'Air']],
  dash: [['all', 'Whole aircraft', 'All'], ['nac', 'Electric nacelle', 'Nacelle'], ['tank', 'Hydrogen tanks', 'Tanks'], ['top', 'From above', 'Top']],
  tank: [['all', 'Whole tank', 'All'], ['wall', 'Wall', 'Wall'], ['vent', 'Relief valve', 'Valve'], ['he', 'Heat exchanger', 'Heater'], ['leak', 'Leak', 'Leak']],
  burn: [['all', 'Whole combustor', 'All'], ['noz', 'Nozzle', 'Nozzle'], ['exh', 'Exhaust', 'Exhaust']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
let fitW = 10, fitH = 8;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), hv = hud ? $('#hud').offsetHeight : 0, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  // Neben der Wertekarte oder darunter: dort, wo der Gegenstand grösser ins Bild passt
  const size = (w, h) => Math.min(w / fitW, h / fitH), below = Math.ceil((hv + 60) / 20) * 20, under = hud && !ph && size(W - 16, H - below - b) > size(W - 284, H - 52 - b), r = hud && !ph && !under ? 268 : 0, t = ph ? Math.max(44, hud ? hv + 40 : 0) : under ? below : 52;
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
    ac: { all: () => P(6.0, 1.9, 0, -0.75, 0.42, 1, 15.5, 7.6), sys: () => P(3.0, 2.0, 0, -0.16, 0.12, 1, 8.4, 5.0), front: () => P(0.95, 1.95, 0, -0.35, 0.2, 1, 3.4, 2.6), rear: () => P(5.4, 1.7, 0, 0.35, 0.25, 1, 4.2, 3.2), disp: () => P(-1.6, 3.9, 0.6, -0.1, 0.05, 1, 8.0, 6.6) },
    mot: { all: () => P(-3.6, -0.5, 0, -0.32, 0.24, 1, 25, 12.5), mot: () => P(3.0, 0, 0, -0.75, 0.25, 1, 12.5, 10.4), ctl: () => P(-8.4, -0.4, 0, 0.1, 0.12, 1, 12.5, 9.8) },
    bat: { all: () => P(2.2, 0, 0, 0.16, 1.15, 1, 30, 17), cells: () => P(-2.6, 0.5, 3, -0.25, 0.75, 1, 7.5, 5), bms: () => P(15.4, 0.2, 0, 0.35, 0.75, 1, 11, 9.5), run: () => P(3.0, 2.2, 3, 0.15, 0.55, 1, 11, 9.6) },
    mass: { all: () => P(0, 1.2, -1, 0, 0.5, 1, 27, 13), wt: () => P(0, 1.4, 2.6, -0.12, 0.3, 1, 26, 6), vo: () => P(0, 1.8, -4.4, 0.1, 0.62, 1, 26, 7), range: () => P(0.4, 0.5, 0, -0.12, 0.62, 1, 27, 14), air: () => P(-9.0, 0.6, 4.2, -0.4, 0.35, 1, 7, 4) },
    arch: { all: () => P(-0.2, 0, 0, 0.06, 0.1, 1, 25.4, 11.6), src: () => P(-5.6, 0.1, 0, 0.1, 0.12, 1, 12.6, 9.8), drv: () => P(5.6, -0.6, 0, -0.12, 0.12, 1, 12.6, 9.0) },
    fc: { all: () => P(0, 1.3, 0, 0.12, 0.08, 1, 11, 13.2), mem: () => P(0, 0, 0, 0.1, 0.08, 1, 8.4, 6.0), cir: () => P(0, 5.0, 0, 0.1, 0.1, 1, 11, 5.4) },
    stk: { all: () => P(0, 0, 0, 0.07, 0.1, 1, 25.6, 13.4), stack: () => P(0.6, 0.2, 0, 0.3, 0.2, 1, 9.5, 7), rad: () => P(6.6, 2.4, 0, 0.12, 0.12, 1, 11.4, 8), comp: () => P(-4.4, -2.0, 0, 0.1, 0.12, 1, 14.8, 9.2) },
    dash: { all: () => P(0, 0.6, 0, -0.75, 0.42, -1, 21, 10), nac: () => P(-0.6, 0.6, -2.6, -0.45, 0.28, -1, 7.4, 4.2), tank: () => P(2.9, 0.1, 0, 0.15, 0.4, -1, 7.6, 4.2), top: () => P(0, 0, 0, -0.02, 1, -0.02, 21, 18.5) },
    tank: { all: () => P(2.4, 1.1, 0, 0.1, 0.14, 1, 21.6, 14), wall: () => P(-4.6, -1.8, 0, -0.1, 0.12, 1, 6.6, 5.6), vent: () => P(-0.4, 6.0, 0, 0.1, 0.1, 1, 9.4, 8.4), he: () => P(8.4, 0.6, 0, 0.12, 0.12, 1, 8.4, 8.0), leak: () => P(9.8, 5.0, 0, 0.1, 0.08, 1, 8.6, 8.4) },
    burn: { all: () => P(2.4, 0, 0, -0.06, 0.1, 1, 22, 10.2), noz: () => P(-2.9, 0, 0, -0.12, 0.1, 1, 9.6, 8.2), exh: () => P(8.4, 0, 0, -0.1, 0.1, 1, 11.4, 8.8) },
  })[S.mode][id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all'; moved = false; S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, KC = { hv: '#ff7a12', st: '#6b7784', co: '#1585cf', gr: '#0f8f56', re: '#d6362c', vi: '#8a5bd0', ye: '#d9a010', h2: '#1f9fd6', pk: '#d6246e' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
L0('ac', ['all', 'sys', 'front', 'disp'], 'Front battery', '', KC.gr, [1.72, 2.52, 0], 1); L0('ac', ['all', 'sys', 'rear'], 'Rear battery', '', KC.gr, [5.04, 2.42, 0], 1); L0('ac', ['all', 'sys', 'front', 'disp'], 'Motor', '', KC.co, [0.5, 2.32, 0], 1); L0('ac', ['sys', 'front'], 'Power controller', 'DC to AC', KC.gr, [0.94, 1.95, 0.26], 1); L0('ac', ['sys', 'front'], 'Junction box', '', KC.vi, [1.17, 1.46, 0.3], 2); L0('ac', ['sys', 'rear'], 'Radiator with fans', 'cools the batteries', KC.co, [5.9, 2.15, 0], 3); L0('ac', ['sys'], 'High-voltage cable', '', KC.hv, [3.2, 1.08, 0.24], 2); L0('ac', ['disp'], 'Cockpit display', '', KC.st, [-2.9, 7.2, 0.6], 2);
L0('mot', ['all', 'mot'], 'Magnets', 'turn with the shaft', KC.re, [6.1, 4.5, 0], 1); L0('mot', ['all', 'mot'], 'Coils', 'stand still', KC.ye, [3.6, 4.75, 0], 1); L0('mot', ['mot'], 'Magnets', '', KC.re, [1.1, 4.5, 0], 3); L0('mot', ['mot', 'all'], 'Field', 'of the coils', KC.st, () => B.mot.tip(true), 2); L0('mot', ['mot', 'all'], 'Rotor', 'follows', KC.ye, () => B.mot.tip(false), 3); L0('mot', ['all'], 'Controller', '', KC.gr, [-8.4, 4.5, 0], 1); L0('mot', ['all', 'ctl'], 'From the batteries', 'direct current', KC.hv, [-14.6, 3.3, 0], 1); L0('mot', ['all', 'ctl'], 'To the motor', 'three phases', KC.co, [-3.6, -4.8, 0.5], 1); L0('mot', ['ctl'], 'Switches', 'plus side', KC.st, [-8.0, 2.75, 0.6], 1); L0('mot', ['ctl'], 'Switches', 'minus side', KC.st, [-8.0, -1.3, 0.6], 2);
L0('bat', ['all', 'cells', 'run'], 'Module', '144 cells', KC.st, [-3.0, 1.3, -3], 1, () => S.run !== 'run'); L0('bat', ['all', 'run'], 'Module', 'one cell fails', KC.re, [3.0, 1.3, 5.4], 1, () => S.run === 'run'); L0('bat', ['all', 'bms', 'run'], 'Battery management', '', KC.gr, [15.4, 0.9, 5.2], 1); L0('bat', ['all', 'bms'], 'Contactors', '', KC.ye, [15.6, 1.4, 0.1], 1); L0('bat', ['all', 'cells', 'bms'], 'Cooling', 'water and glycol', KC.co, [-6, 0.9, 5.95], 1); L0('bat', ['cells'], 'Busbar', 'joins 12 cells', KC.ye, [-3, 0.9, 1.0], 2);
{ const top = (k, w) => () => { const U = B.mass, q = (w ? U.wt : U.vo)[k], s = q.scale.x; return V(q.position.x, s * 1.08 + (w ? 0.1 : 0.1), q.position.z); }, end = k => () => { const b = B.mass.bars[k]; return V(b.a.position.x - 1.2, 0.95, b.z); }, N = { jet: 'Jet A-1', liq: 'Liquid hydrogen', gas: 'Hydrogen gas', bat: 'Battery' }; for (const k of ORD) { L0('mass', ['all', 'wt'], N[k], '', EC[k], top(k, true), 1, () => S.mv === 'mass'); L0('mass', ['vo'], N[k], '', EC[k], top(k, false), 1, () => S.mv === 'mass'); L0('mass', ['all', 'range', 'air', 'wt', 'vo'], N[k], '', EC[k], end(k), 1, () => S.mv === 'range'); } }
{ const h = k => () => S.kind !== undefined && B.arch.SHOW[S.kind].includes(k), q = [['gt', 'Gas turbine', KC.ye, 1.35], ['gen', 'Generator', KC.vi, 1.4], ['bat', 'Battery', KC.gr, 1.1], ['inv', 'Controller', KC.gr, 1.0], ['mot', 'Motor', KC.co, 1.4], ['fc', 'Fuel cell', KC.h2, 1.25], ['tank', 'Fuel', KC.ye, 1.1], ['h2', 'Hydrogen', KC.h2, 1.2], ['prop', 'Propeller', KC.st, 3.7]], PP = { gt: [-5.0, 3.0], gen: [-0.4, 3.0], bat: [-5.0, -2.9], inv: [0.2, -2.9], mot: [4.4, 0], fc: [-5.0, 3.0], tank: [-9.6, 3.0], h2: [-9.6, 3.0], prop: [8.9, 0] }; for (const [k, t, c, y] of q) L0('arch', k === 'prop' || k === 'mot' ? ['all', 'drv'] : k === 'inv' ? ['all', 'src', 'drv'] : ['all', 'src'], t, '', c, [PP[k][0], PP[k][1] + y, 0], 1, h(k)); L0('arch', ['all', 'drv'], 'Gearbox', '', KC.st, [1.6, 3.6, 0], 2, () => S.kind === 'par'); }
L0('fc', ['all', 'mem'], 'Membrane', 'lets protons through', KC.ye, [0, 2.9, 0.1], 1); L0('fc', ['all', 'mem'], 'Hydrogen side', 'anode', KC.h2, [-3.4, 2.9, 0.4], 1); L0('fc', ['all', 'mem'], 'Air side', 'cathode', KC.re, [3.4, 2.9, 0.4], 1); L0('fc', ['all', 'cir'], 'Motor', '', KC.co, [0, 7.2, 0], 1); L0('fc', ['cir', 'all'], 'Electrons', '', KC.ye, [-4.35, 5.6, 0], 2); L0('fc', ['all'], 'Water', '', KC.co, [3.45, -4.3, 0.4], 2); L0('fc', ['mem'], 'Catalyst', 'platinum', KC.st, [-1.6, -2.2, 0.1], 2);
L0('stk', ['all', 'stack', 'comp', 'rad'], 'Stack', '400 cells', KC.st, [0.6, 2.8, 0.4], 1); L0('stk', ['all', 'rad'], 'Radiator', '', KC.re, [9.4, 5.1, 0], 1); L0('stk', ['all', 'comp'], 'Compressor', '', KC.co, [-8.4, -1.5, 0.4], 1); L0('stk', ['all', 'comp', 'stack'], 'Water', 'leaves with the air', KC.co, [-2.3, -5.3, 0.8], 1); L0('stk', ['all'], 'Hydrogen', '', KC.h2, [-9.4, 4.5, 0], 1); L0('stk', ['all'], 'Motor', '', KC.co, [9.4, -1.6, 0.6], 1); L0('stk', ['all'], 'Battery', 'for quick changes', KC.gr, [2.6, -3.75, 0.4], 2); L0('stk', ['comp', 'all'], 'Air', '', KC.co, [-11.6, -2.6, 0.9], 2); L0('stk', ['rad'], 'Coolant', '80 °C', KC.re, [5.9, 3.9, 0.3], 2);
{ const d = (x, y, z) => () => { const q = B.dash.D; return V(-10.2 + 0.62 * x, 0.62 * (typeof y === 'function' ? y(q) : y), 0.62 * (typeof z === 'function' ? z(q) : z)); }; L0('dash', ['all', 'tank', 'top'], 'Hydrogen tanks', '', KC.h2, d(21.0, 1.3, 0), 1); L0('dash', ['all', 'nac', 'top'], 'Fuel cells', '', KC.h2, d(14.6, q => q.YP + 0.75, q => -q.ZN), 1); L0('dash', ['all', 'nac', 'top'], 'Electric motor', '', KC.co, d(10.6, q => q.YP + 0.35, q => -q.ZN), 1); L0('dash', ['all', 'top'], 'Gas turbine', '', KC.ye, d(13.4, q => q.YP + 0.75, q => q.ZN), 1); L0('dash', ['nac'], 'Radiator', '', KC.re, d(12.9, q => q.YP - 0.75, q => -q.ZN - 0.4), 2); }
L0('tank', ['all', 'wall'], 'Vacuum', 'with reflective foil', KC.ye, [-4.4, -3.3, 0.1], 1); L0('tank', ['all', 'wall'], 'Liquid hydrogen', '−253 °C', KC.h2, [-0.4, -1.2, 0.2], 1, () => S.view === 'all'); L0('tank', ['wall'], 'Liquid hydrogen', '−253 °C', KC.h2, [-3.2, -0.6, 0.2], 1); L0('tank', ['all', 'vent'], 'Relief valve', '', KC.re, [-2.6, 5.7, 0.3], 1); L0('tank', ['all', 'vent'], 'Pressure', '', KC.st, [2.4, 6.5, 0.2], 1); L0('tank', ['all', 'he'], 'Heat exchanger', 'liquid becomes gas', KC.hv, [8.6, 2.9, 0.3], 1); L0('tank', ['he'], 'Pump', '', KC.co, [9.3, -1.7, 0.6], 2); L0('tank', ['all', 'leak'], 'Leak', '', KC.re, [11.4, 3.3, 0.2], 1, () => S.tk === 'leak' || S.tk === 'fire'); L0('tank', ['all', 'wall'], 'Ice and liquid air', '', KC.co, [0.6, -4.4, 0.2], 2, () => S.tk === 'vac');
L0('burn', ['all', 'noz'], 'Fuel nozzle', '', KC.st, [-3.4, 1.55, 0.2], 1); L0('burn', ['all', 'noz', 'exh'], 'Flame', '', KC.re, [0.6, 1.9, 0.2], 1, () => BU.lit); L0('burn', ['all', 'exh'], 'Exhaust', '', KC.st, [9.0, 3.3, 0.2], 1); L0('burn', ['all', 'noz'], 'Air from the compressor', '', KC.co, [-6.6, 3.1, 0.2], 2);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const hm = m => m === Infinity || m > 5999 ? 'none used' : Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0') + ' h', kg = m => sig2(m) + ' kg', lit = l => fmt(l) + ' l', x10 = n => fmt(Math.round(n / 10) * 10) + ' kW';
function hudHtml() {
  const m = S.mode, b = BT, fa = (n) => n !== 1 ? row('Time', '× ' + n, false, true) : '';
  if (m === 'ac') return row('Power', f1(b.p) + ' kW', !!b.why) + row('Current per battery', fmt(b.i) + ' A', b.i > 118) + row('Voltage', fmt(b.v) + ' V') + row('Charge (SOC)', p0(b.soc * 100), b.soc < 0.3) + row('Time left', hm(R.minutes(b, b.p)), b.soc < 0.15) + row('Motor', degC(b.tMot), b.tMot > 100, S.ch !== 'temp') + row('Controller', degC(b.tCtl), b.tCtl > 65, true) + fa(S.fast);
  if (m === 'mot') { const n = R.rpmOf(b.p); return row('Power', f1(b.p) + ' kW') + row('Speed', b.p > 0.2 ? fmt(Math.round(n / 10) * 10) + ' rpm' : 'stopped') + row('Frequency', b.p > 0.2 ? fmt(R.hertz(n)) + ' Hz' : '0 Hz') + row('Torque', fmt(R.torque(b.p)) + ' Nm') + row('Picture', S.slow ? 'slow motion' : 'faster', false, true); }
  if (m === 'bat') { if (S.run === 'run') return row('Cells gone', fmt(RN.count || 0) + ' of 144', RN.count > 1) + row('Hottest cell', degC(RN.max || 25), RN.max > 150) + row('Contactors', RN.count ? 'open' : 'closed'); const on = b.on[0]; return row('Charge (SOC)', p0(b.soc * 100), b.soc < 0.15) + row('Voltage at rest', fmt(R.ocv(b.soc)) + ' V') + row('Under load', fmt(b.v) + ' V', on && b.v < 285) + row('Current', fmt(b.i) + ' A', b.i > 118) + row('Cells', degC(b.t), b.t > 45 || b.t < 0) + row('Own heat', f1((b.heat || 0) / 1000) + ' kW', false, true) + fa(S.fast); }
  if (m === 'mass') return S.mv === 'range' ? row('Share of the mass', p0(S.f)) + ORD.map(k => row({ jet: 'Jet A-1', liq: 'Liquid hydrogen', gas: 'Hydrogen gas', bat: 'Battery' }[k], fmt(Math.round(R.range(k, S.f / 100, 15) / 10) * 10) + ' km', k === 'bat')).join('') : row('Energy in each', fmt(S.E) + ' kWh') + ORD.map(k => { const s = R.store(k, S.E); return row({ jet: 'Jet A-1', liq: 'Liquid hydrogen', gas: 'Hydrogen gas', bat: 'Battery' }[k], S.view === 'vo' ? lit(s.litre) : kg(s.mass)); }).join('');
  if (m === 'arch') { const c = CH, s = B.arch.SHOW[S.kind]; return row('At the propeller', x10(c.need)) + (s.includes('gt') ? row('Gas turbine', x10(c.gt)) : '') + (s.includes('fc') ? row('Fuel cell', x10(c.fc)) : '') + (s.includes('bat') ? row(c.bat < -5 ? 'Battery charges' : 'Battery gives', x10(Math.abs(c.bat))) : '') + (s.includes('gt') ? row('Kerosene', fmt(c.fuel) + ' kg/h') : '') + (s.includes('fc') ? row('Hydrogen', fmt(c.h2) + ' kg/h') : ''); }
  if (m === 'fc') { const c = FC1; return row('Current', sig2(S.i) + ' A/cm²') + row('Cell voltage', c.v.toFixed(2) + ' V', c.v < 0.4) + row('Efficiency', p0(c.eta * 100), c.eta < 0.35) + row('Power', sig2(c.v * S.i) + ' W/cm²'); }
  if (m === 'stk') { const c = FC1; return row('Stack', fmt(c.V) + ' V, ' + fmt(c.I) + ' A', c.v < 0.4) + row('Electric power', kW(c.el)) + row('Compressor', kW(-c.comp)) + row('Left over', kW(Math.max(0, c.net)), c.net < 40) + row('Heat', kW(c.heat)) + row('Outside air', S.view === 'comp' ? sig2(c.pa) + ' bar' : degC(tAir())) + row('Hydrogen', f1(c.h2) + ' kg/h', false, true); }
  if (m === 'dash') { const c = { to: [1700, 800], cr: [250, 800] }[S.dp]; return row('Left, gas turbine', x10(c[0])) + row('Right, electric', x10(c[1])) + row('Hydrogen', fmt(c[1] / 0.45 / R.EN.liq.kg) + ' kg/h') + row('From hydrogen', p0(c[1] / (c[0] + c[1]) * 100)); }
  if (m === 'tank') { const k = TK, f = S.tk === 'leak' || S.tk === 'fire'; return row('Hydrogen', fmt(k.m) + ' kg', k.m < 5) + row('Pressure', f1(k.p) + ' bar', k.p > 4.5) + (f ? row('Burns in air from', '4 to 75 %') + row('Flame', S.tk === 'fire' ? '2,000 °C' : 'none', S.tk === 'fire') : row('Heat leaking in', k.q >= 1000 ? f1(k.q / 1000) + ' kW' : fmt(k.q || 0) + ' W', k.q > 1000) + row('Vented', k.vent > 0 ? sig2(k.vent) + ' kg/h' : 'nothing', k.vent > 5) + row('Time', k.h < 3 ? fmt(k.h * 60) + ' min' : fmt(k.h) + ' h')); }
  const c = BU, e = R.exhaust(S.fu !== 'jet'); if (S.view === 'exh') return row('CO₂ per MWh', fmt(e.co2) + ' kg', e.co2 > 0) + row('Water per MWh', fmt(e.h2o) + ' kg') + row('NOx', c.lit ? noxW(c.nox) : 'none', c.nox > 60) + row('Flame', c.lit ? fmt(Math.round((c.T - 273) / 10) * 10) + ' °C' : 'out', !c.lit);
  return row('Mixture', S.phi.toFixed(2)) + row('Flame', c.lit ? fmt(Math.round((c.T - 273) / 10) * 10) + ' °C' : 'out', !c.lit) + row('Flame speed', c.lit ? fmt(c.sf) + ' m/s' : 'none', c.back) + row('Air speed', fmt(S.u) + ' m/s') + row('NOx', c.lit ? noxW(c.nox) : 'none', c.nox > 60, true);
}
const noxW = n => n < 3 ? 'very low' : n < 15 ? 'low' : n < 60 ? 'medium' : 'high', tAir = () => S.fl ? FC1.ta : S.tamb;
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht 0…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit, lab) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 76 : 62, Rr = 16, top = small ? 14 : 26, bot = H - (small ? 34 : 44); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), 0, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 15}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(lab ? lab[i] : fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 15); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + 26, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
const limit = (q, v, c) => { const g = q.g; g.setLineDash([5, 5]); g.lineWidth = 1.8; g.strokeStyle = c || '#d6362c'; g.beginPath(); g.moveTo(q.X(0), q.Y(v)); g.lineTo(q.X(1), q.Y(v)); g.stroke(); g.setLineDash([]); }, note = (q, small, u, v, t, c) => { if (small) return; q.g.fillStyle = c || q.muted; q.g.textAlign = 'left'; q.g.fillText(t, q.X(u), q.Y(v) - 7); };
function trail(q, A, X, Y, c, w) { if (A.length > 1) line(q.g, A.length - 1, u => X(A[Math.round(u * (A.length - 1))]), u => Y(A[Math.round(u * (A.length - 1))]), c, w); }
// Batterie: Ruhespannung und Spannung unter Last über dem Ladestand (100 % links)
function drawVolt(cvs, small) { const q = axes(cvs, small, 240, 410, [260, 300, 340, 380], [[0, '100 %'], [0.5, '50 %'], [1, '0 %']], 'Voltage, V'), at = u => R.draw(Object.assign({}, BT, { soc: 1 - u, on: [true, true] }), Math.max(0.1, BT.want || 0)).v; line(q.g, 80, q.X, u => q.Y(R.ocv(1 - u)), '#8b98a8', 3); line(q.g, 80, q.X, u => q.Y(at(u)), '#27a865', 4); limit(q, 260); note(q, small, 0.03, 262, 'lower limit', '#d6362c'); note(q, small, 0.45, 384, 'at rest', '#6b7784'); note(q, small, 0.03, 330, 'under load', '#27a865'); if (BT.on[0]) dot(q.g, q.X(1 - BT.soc), q.Y(at(1 - BT.soc)), '#27a865', small ? 10 : 8); }
// Flugzeit mit dem jetzigen Ladestand über der Leistung
function drawEnd(cvs, small) { const q = axes(cvs, small, 0, 120, [0, 30, 60, 90, 120], [[0, '15'], [20 / 42.6, '35'], [1, small ? '58 kW' : '57.6 kW']], 'Minutes until empty'), P = u => lerp(15, 57.6, u), x = clamp((BT.p - 15) / 42.6, 0, 1); line(q.g, 60, q.X, u => q.Y(Math.min(122, R.minutes(BT, P(u)))), '#27a865', 4); note(q, small, 0.4, 100, 'half the power: twice the time', '#27a865'); if (BT.p >= 14.8) dot(q.g, q.X(x), q.Y(Math.min(120, R.minutes(BT, BT.p))), '#27a865', small ? 10 : 8); }
function drawTemp(cvs, small) { const W = 240, q = axes(cvs, small, 20, 125, [40, 70, 110], [[0, '4 min ago'], [1, 'now']], '°C'), X = p => q.X(clamp(1 - (TR.tt - p[0]) / W, 0, 1)); limit(q, 110, '#e5484d'); limit(q, 70, '#8a5bd0'); trail(q, TR.temp, X, p => q.Y(p[1]), '#e5484d', 4); trail(q, TR.temp, X, p => q.Y(p[2]), '#8a5bd0', 4); note(q, small, 0.02, 112, 'motor limit', '#e5484d'); note(q, small, 0.02, 72, 'controller limit', '#8a5bd0'); dot(q.g, q.X(1), q.Y(BT.tMot), '#e5484d', small ? 9 : 7); dot(q.g, q.X(1), q.Y(BT.tCtl), '#8a5bd0', small ? 9 : 7); }
// Drei Phasen über einer elektrischen Umdrehung bis jetzt
function drawPh(cvs, small) { const q = axes(cvs, small, -1, 1, [-1, 0, 1], [[0.28, 'one turn of the field'], [1, 'now']], 'Current', ['−', '0', '+']), U = B.mot, a = U.ph ? Math.max(0.02, BT.p > 0.2 ? 0.25 + 0.75 * Math.sqrt(BT.p / 57.6) : 0) : 0; for (let k = 0; k < 3; k++) { line(q.g, 90, q.X, u => q.Y(0.94 * a * R.phase(U.el - (1 - u) * TAU, k)), PHC[k], 4); dot(q.g, q.X(1), q.Y(0.94 * a * R.phase(U.el, k)), PHC[k], small ? 9 : 7); } }
function drawRun(cvs, small) { const q = axes(cvs, small, 0, 150, [0, 50, 100, 144], [[0, '0'], [0.5, '10 s'], [1, '20 s']], 'Cells gone'); trail(q, TR.run, p => q.X(clamp(p[0] / 20, 0, 1)), p => q.Y(p[1]), '#d6362c', 4); dot(q.g, q.X(clamp(RN.t / 20, 0, 1)), q.Y(RN.count || 0), '#d6362c', small ? 10 : 8); }
function drawRange(cvs, small) { const q = axes(cvs, small, 0, 13000, [0, 4000, 8000, 12000], [[0, '0'], [0.5, '25 %'], [1, '50 %']], 'Range, km'); for (const k of ORD) line(q.g, 60, q.X, u => q.Y(R.range(k, u * 0.5, 15)), EC[k], 4); for (const k of ORD) dot(q.g, q.X(S.f / 50), q.Y(R.range(k, S.f / 100, 15)), EC[k], small ? 9 : 7); note(q, small, 0.72, 500, 'battery', EC.bat); note(q, small, 0.72, 1900, 'hydrogen gas', EC.gas); }
function drawCell(cvs, small) { const q = axes(cvs, small, 0, 1.3, [0, 0.4, 0.8, 1.2], [[0, '0'], [1 / 2.2, '1'], [1, small ? '2.2 A/cm²' : '2.2']], 'Cell voltage, V', ['0', '0.4', '0.8', '1.2']), v = i => R.cell(i, 1.5); limit(q, R.LHV, '#8b98a8'); q.g.globalAlpha = 0.16; q.g.fillStyle = '#ff5a2a'; q.g.beginPath(); q.g.moveTo(q.X(0), q.Y(R.LHV)); for (let i = 0; i <= 60; i++) q.g.lineTo(q.X(i / 60), q.Y(v(i / 60 * 2.2))); q.g.lineTo(q.X(1), q.Y(R.LHV)); q.g.fill(); q.g.globalAlpha = 1; line(q.g, 110, q.X, u => q.Y(v(u * 2.2)), '#1f9fd6', 4); note(q, small, 0.45, 0.95, 'lost as heat', '#e0521a'); note(q, small, 0.2, 0.3, 'electric power', '#1f9fd6'); dot(q.g, q.X(S.i / 2.2), q.Y(v(S.i)), '#1f9fd6', small ? 10 : 8); }
function drawAlt(cvs, small) { const q = axes(cvs, small, 0, 100, [0, 25, 50, 75, 100], [[0, 'sea level'], [250 / 400, '250'], [1, 'FL 400']], 'kW'), f = (u, c) => { const s = R.stack(400, S.i, u * 400, c); return Math.max(0, s.net); }; line(q.g, 80, q.X, u => q.Y(R.stack(400, S.i, u * 400, true).el), '#8b98a8', 3); line(q.g, 80, q.X, u => q.Y(f(u, true)), '#1f9fd6', 4); line(q.g, 120, q.X, u => q.Y(f(u, false)), '#d6362c', 3, [7, 5]); note(q, small, 0.36, R.stack(400, S.i, 0, true).el + 2, 'stack', '#6b7784'); note(q, small, 0.03, 38, 'left over with compressor', '#1f9fd6'); note(q, small, 0.03, 12, '- - without compressor', '#d6362c'); dot(q.g, q.X(S.fl / 400), q.Y(Math.max(0, FC1.net)), S.comp ? '#1f9fd6' : '#d6362c', small ? 10 : 8); }
function drawTank(cvs, small) { const vac = S.tk === 'vac', W = vac ? 1 : S.tk === 'eng' ? 2 : 48, q = axes(cvs, small, 0, 6, [0, 2, 4, 6], [[0, '0'], [1, vac ? '60 min' : W + ' h']], 'Pressure, bar'); limit(q, 5); note(q, small, 0.03, 5.05, 'relief valve opens', '#d6362c'); trail(q, TR.tank, p => q.X(clamp(p[0] / W, 0, 1)), p => q.Y(p[1]), '#1f9fd6', 4); dot(q.g, q.X(clamp(TK.h / W, 0, 1)), q.Y(TK.p), '#1f9fd6', small ? 10 : 8); }
const FUC = { jet: '#e0a11e', old: '#1f9fd6', mic: '#0f8f56' };
function drawNox(cvs, small) { const q = axes(cvs, small, 0, 100, [0, 50, 100], [[0, 'lean 0.2'], [0.375, '0.5'], [1, 'rich 1']], 'NOx', ['0', '', 'much']), P = u => 0.2 + 0.8 * u; for (const k in FUC) line(q.g, 90, q.X, u => { return q.Y(Math.min(102, R.burner(k, P(u), S.u).nox)); }, FUC[k], k === S.fu ? 5 : 2.5); if (!small) { note(q, small, 0.03, 88, 'kerosene', FUC.jet); note(q, small, 0.03, 76, 'hydrogen, one flame', FUC.old); note(q, small, 0.03, 64, 'hydrogen, small flames', FUC.mic); } if (BU.lit) dot(q.g, q.X((S.phi - 0.2) / 0.8), q.Y(Math.min(100, BU.nox)), FUC[S.fu], small ? 10 : 8); }
function drawFlash(cvs, small) { const q = axes(cvs, small, 0, 110, [0, 25, 50, 75, 100], [[0, 'lean 0.2'], [0.375, '0.5'], [1, 'rich 1']], 'm/s'), P = u => 0.2 + 0.8 * u; for (const k in FUC) line(q.g, 90, q.X, u => { const b = R.burner(k, P(u), S.u); return q.Y(b.lit ? b.sf : 0); }, FUC[k], k === S.fu ? 5 : 2.5); line(q.g, 1, q.X, () => q.Y(S.u), '#8b98a8', 3, [7, 5]); note(q, small, 0.03, S.u, '- - air speed', '#6b7784'); note(q, small, 0.62, 12, 'kerosene', FUC.jet); note(q, small, 0.5, 74, 'hydrogen, one flame', FUC.old); note(q, small, 0.62, 21, 'small flames', FUC.mic); if (BU.lit) dot(q.g, q.X((S.phi - 0.2) / 0.8), q.Y(BU.sf), BU.back ? '#d6362c' : FUC[S.fu], small ? 10 : 8); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode, b = BT; let h = '';
  if (m === 'ac') h = b.soc <= 0 ? bad('Batteries empty.') + ' Choose a charge below.' : b.why === 'hot' ? bad('Too hot.') + ' The system has reduced the power by itself.' : b.why === 'one' ? 'One battery gives at most <b>40 kW</b>.' : b.why === 'volt' ? bad('Voltage at its limit.') + ' The batteries cannot give more power now.' : b.soc < 0.15 ? bad('Below 15 %.') + ' No go-around any more.' : b.soc < 0.3 ? bad('Below 30 %.') + ' You should already be on the ground.' : !b.on[1] ? 'Flying on one battery. ' + bad('Land as soon as you can.') : b.p > 49.4 ? '<b>Take-off power</b>, for 90 seconds at most.' : b.soc < 0.5 ? 'Enough to fly on, but not enough for a <b>take-off</b> (50 %).' : good('All normal.') + (b.p > 1 ? ` At this power the charge lasts <b>${hm(R.minutes(b, b.p))}</b>.` : ' The motor stands still and uses nothing.');
  else if (m === 'mot') h = b.p > 0.2 ? `Field and rotor turn together: <b>${fmt(Math.round(R.rpmOf(b.p) / 10) * 10)} rpm</b>. The current changes direction ${fmt(R.hertz(R.rpmOf(b.p)))} times back and forth each second.` : 'No current, no field. The motor stands still.';
  else if (m === 'bat') h = S.run === 'run' ? RN.count > 100 ? bad('The whole module has burnt.') : S.gap && RN.count ? good('It stays with one cell.') + ' The barriers keep the heat away from the neighbours.' : RN.count ? bad('Thermal runaway.') + ' One cell sets off the next.' : 'One cell is heating itself up …' : !b.on[0] ? '<b>Contactors open.</b> The cables outside are dead. The cells still hold their voltage.' : b.t < 0 ? bad('Too cold.') + ' No start, no charging.' : b.t > 58 ? bad('Red warning.') + ' Above 58 °C.' : b.t > 45 ? bad('Too hot') + ' for take-off or charging (45 °C).' : b.soc < 0.3 ? 'Low charge: low voltage and <b>high current</b>.' : good('In the normal range.');
  else if (m === 'mass') h = S.mv === 'range' ? `With ${p0(S.f)} of the mass as energy store, kerosene takes you <b>${fmt(R.range('jet', S.f / 100, 15) / R.range('bat', S.f / 100, 15))} times</b> as far as today's battery.` : `For ${fmt(S.E)} kWh the battery weighs <b>${fmt(R.store('bat', S.E).mass / R.store('jet', S.E).mass)} times</b> as much as kerosene. Liquid hydrogen needs <b>${f1(R.store('liq', S.E).litre / R.store('jet', S.E).litre)} times</b> its space.`;
  else if (m === 'arch') h = { bat: 'Only the battery works. Few losses, but it is heavy.', ser: CH.bat < -5 ? 'The turbine has power to spare and <b>charges the battery</b>.' : 'Turbine and battery <b>together</b> feed the motor.', par: CH.mot < -5 ? 'The turbine drives the propeller and also turns the motor, which <b>charges the battery</b>.' : CH.need > 0 ? 'Turbine and motor <b>both</b> push on one shaft.' : 'Turbine and motor idle.', tur: 'All power goes through the generator. There is <b>no battery</b>.', fc: CH.bat < -5 ? 'The fuel cell has power to spare and <b>charges the battery</b>.' : 'Fuel cell and battery <b>together</b> feed the motor.' }[S.kind];
  else if (m === 'fc') h = FC1.v < 0.3 ? bad('The voltage collapses.') + ' The gases no longer reach the catalyst fast enough.' : `Out of the energy of the hydrogen, <b>${p0(FC1.eta * 100)}</b> become electricity and ${p0(100 - FC1.eta * 100)} heat.`;
  else if (m === 'stk') h = FC1.v < 0.4 ? bad('Too little oxygen.') + ' The cells cannot deliver this current.' : S.fl > 0 ? `The compressor takes <b>${p0(FC1.comp / FC1.el * 100)}</b> of the electric power.` : `${kW(FC1.heat)} of heat must leave through the radiator. Its size here: <b>${p0(R.radiator(FC1.heat, 80, S.tamb) / R.radiator(R.stack(400, 1, 0, true).heat, 80, 15) * 100)}</b> of normal.`;
  else if (m === 'dash') h = S.dp === 'to' ? 'Both sides push. The gas turbine gives about <b>two thirds</b> of the power.' : 'The gas turbine is throttled back. <b>Most of the power</b> comes from hydrogen.';
  else if (m === 'tank') h = TK.m <= 0 ? bad('Empty.') + ' All the hydrogen has escaped.' : { ok: TK.vent > 0 ? '<b>The relief valve is open.</b> From now on hydrogen is lost all the time.' : 'The pressure rises slowly. Nothing escapes yet.', eng: good('Normal operation.') + ' The engine uses more than evaporates by itself.', vac: TK.vent > 0 ? bad('Venting strongly.') + ' The aircraft must be cleared around the mast.' : bad('Vacuum lost.') + ' The pressure is climbing fast.', leak: bad('Gas escapes') + ' and rises. One spark is enough.', fire: S.ir ? 'The thermal camera shows the hot flame at once.' : bad('It is burning.') + ' You can hardly see it.' }[S.tk];
  else h = !BU.lit ? bad('The flame is out.') + ' This mixture is too lean for ' + (S.fu === 'jet' ? 'kerosene.' : 'hydrogen.') : BU.back ? bad('Flashback.') + ' The flame sits in the nozzle.' : S.fu === 'jet' ? 'Drops evaporate, then burn with a long yellow flame.' : S.fu === 'old' ? 'Short pale flame. ' + (BU.sf > S.u * 0.75 ? 'It is close to a flashback.' : 'The air is faster than the flame.') : good('Stable.') + ' Many small flames, less NOx.';
  setHtml($('#' + OUTB[m]), h);
}
const OUTB = { ac: 'eOut', mot: 'eOut', bat: 'eOut', mass: 'nOut', arch: 'nOut', fc: 'cOut', stk: 'cOut', dash: 'cOut', tank: 'hOut', burn: 'hOut' };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode, b = BT;
  if (m === 'ac') c = b.soc <= 0 ? ['red', 'Battery', 'Batteries empty'] : b.why === 'hot' ? ['red', 'Too hot', 'Too hot: less power'] : b.why === 'one' ? ['amber', 'One battery', 'One battery: 40 kW'] : b.why === 'volt' ? ['red', 'Battery', 'Voltage limit'] : b.soc < 0.15 ? ['red', 'Charge', 'No go-around any more'] : b.soc < 0.295 ? ['amber', 'Charge', 'Charge below 30 %'] : !b.on[1] ? ['amber', 'Battery', 'One battery lost'] : null;
  else if (m === 'bat') c = S.run === 'run' ? RN.count ? [S.gap ? 'amber' : 'red', 'Thermal runaway', S.gap ? 'Fire stays in one cell' : 'Thermal runaway'] : ['amber', 'One cell', 'One cell heats up'] : !b.on[0] ? ['blue', 'Contactors', 'Contactors open'] : b.t > 58 ? ['red', 'Battery', 'Battery overheat'] : b.t > 45 ? ['amber', 'Battery', 'Too hot for take-off'] : b.t < 0 ? ['blue', 'Battery', 'Too cold to start'] : null;
  else if (m === 'arch') c = CH.bat < -5 ? ['green', 'Battery', 'Battery charging'] : null;
  else if (m === 'fc' || m === 'stk') c = FC1.v < 0.4 ? ['red', 'Fuel cell', 'Voltage collapses'] : null;
  else if (m === 'tank') c = TK.m <= 0 ? ['red', 'Tank', 'Tank empty'] : S.tk === 'fire' ? ['red', 'Fire', S.ir ? 'Fire, thermal camera' : 'Fire, naked eye'] : S.tk === 'leak' ? ['red', 'Leak', 'Hydrogen escapes'] : TK.vent > 0 ? [S.tk === 'vac' ? 'red' : 'amber', 'Relief valve', 'Relief valve open'] : S.tk === 'vac' ? ['red', 'Insulation', 'Vacuum lost'] : null;
  else if (m === 'burn') c = !BU.lit ? ['red', 'Combustor', 'Flame-out'] : BU.back ? ['red', 'Nozzle', 'Flashback'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const newBattery = o => { BT = R.battery(Object.assign({ soc: 0.9, tMot: 60, tCtl: 45 }, o)); if (o && o.t !== undefined) BT.oat = o.t; TR.temp.length = 0; TR.tt = 0; use(0.001); };
const newRun = () => { RN = R.runaway({ gap: S.gap, on: S.run === 'run' }); TR.run.length = 0; }, newTank = () => { TK = R.tank({ st: S.tk === 'vac' || S.tk === 'eng' ? S.tk : 'ok', p: 1.4 }); R.stepTank(TK, 0); TR.tank.length = 0; };
const use = dt => { BT.want = S.P; const bms = S.mode === 'bat' && S.run === 'run' && RN.count > 0; R.useBattery(BT, bms ? 0 : S.P, dt); };
function reset() { Object.assign(S, { P: 25, skin: 'glass', fast: 4, slow: true, run: '', gap: false, mv: 'mass', E: 120, f: 25, kind: 'bat', ph: 'to', i: 1, comp: true, tamb: 15, fl: 0, dp: 'to', tk: 'ok', ir: false, fu: 'jet', phi: 0.5, u: 60, ch: 'end' }); }
const NUM = { P: 1, E: 1, f: 1, i: 1, tamb: 1, fl: 1, phi: 1, u: 1 }, OWN = { P: 'ac mot bat', skin: 'ac dash', slow: 'mot', pk: 'ac bat', soc: 'ac bat', bt: 'bat', run: 'bat', E: 'mass', f: 'mass', kind: 'arch', ph: 'arch', i: 'fc stk', tamb: 'stk', comp: 'stk', fl: 'stk', dp: 'dash', tk: 'tank', ir: 'tank', fu: 'burn', phi: 'burn', u: 'burn', mv: 'mass' };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); slim(); syncUi(); changed(); return; }
  S.play = true; const own = OWN[k]; if (own && !own.split(' ').includes(S.mode)) act('mode:' + own.split(' ')[0]);
  if (k === 'mode') { if (S.mode !== v) { reset(); if (v === 'bat') { S.P = 35; S.fast = 20; } if (v === 'stk') S.i = 1; newBattery(); newTank(); newRun(); setMode(v); } }
  else if (k === 'E') { S.E = +v; if (S.mv !== 'mass') { S.mv = 'mass'; go('all'); } } else if (k === 'f') { S.f = +v; if (S.mv !== 'range') { S.mv = 'range'; go('range'); } }
  else if (k === 'mv') { S.mv = v; go(v === 'range' ? 'range' : 'all'); }
  else if (NUM[k]) { S[k] = +v; if (k === 'tamb') S.fl = 0; if (k === 'P' && BT.soc <= 0) newBattery(); }
  else if (k === 'slow' || k === 'ir' || k === 'comp') S[k] = v === '1';
  else if (k === 'pk') { BT.on = S.mode === 'bat' ? [v !== '0', v !== '0'] : [true, v === '2']; } else if (k === 'soc') { BT.soc = v / 100; } else if (k === 'bt') { BT.t = BT.oat = +v; }
  else if (k === 'run') { S.gap = v === 'gap'; S.run = v ? 'run' : ''; newRun(); } else if (k === 'tk') { S.tk = v; if (v !== 'fire') S.ir = false; newTank(); if (v === 'leak' || v === 'fire') { if (S.view !== 'leak' && S.view !== 'all') go('leak'); } }
  else if (['skin', 'kind', 'ph', 'dp', 'fu', 'ch'].includes(k)) S[k] = v;
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (NUM[k]) return Math.abs(S[k] - v) < 0.012; if (k === 'slow' || k === 'ir' || k === 'comp') return S[k] === (v === '1');
  switch (k) { case 'view': return S.view === v; case 'pk': return S.mode === 'bat' ? BT.on[0] === (v !== '0') : (BT.on[1] ? '2' : '1') === v; case 'soc': return Math.abs(BT.soc * 100 - v) < 0.6; case 'bt': return Math.abs(BT.t - v) < 1.2; case 'run': return v === '' ? !S.run : !!S.run && S.gap === (v === 'gap'); case 'mode': case 'skin': case 'kind': case 'ph': case 'dp': case 'fu': case 'tk': case 'mv': case 'ch': return S[k] === v; }
  return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Regler im Bild: je nach Teil eine andere Grösse */
const SL = { ac: ['Power', 'P', 0, 57.6, 0.2, () => fmt(S.P) + ' kW'], mot: ['Power', 'P', 0, 57.6, 0.2, () => fmt(S.P) + ' kW'], bat: ['Power', 'P', 0, 57.6, 0.2, () => fmt(S.P) + ' kW'], mE: ['Energy', 'E', 20, 400, 10, () => fmt(S.E) + ' kWh'], mR: ['Share of the mass', 'f', 5, 50, 1, () => p0(S.f)], fc: ['Current', 'i', 0.05, 2.15, 0.05, () => sig2(S.i)], stk: ['Flight level', 'fl', 0, 400, 10, () => S.fl ? 'FL ' + S.fl : 'ground'], burn: ['Mixture', 'phi', 0.2, 1, 0.01, () => S.phi.toFixed(2)] }, slK = () => S.mode === 'mass' ? S.mv === 'range' ? 'mR' : 'mE' : S.mode;
function slider() { const k = slK(), q = SL[k], e = $('#tSl'); $('#timebar').hidden = !q; if (!q) return; if (e._k !== k) { e._k = k; e.min = q[2]; e.max = q[3]; e.step = q[4]; $('#tNm').textContent = q[0]; e.setAttribute('aria-label', q[0]); } if (document.activeElement !== e || Math.abs(e.value - S[q[1]]) > q[4] * 1.01) e.value = S[q[1]]; setOut('#tOut', q[5]()); }
$('#tSl').addEventListener('input', e => { const q = SL[slK()]; if (q) act(q[1] + ':' + e.target.value); });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { ac: 'Velis Electro', mot: 'Motor and controller', bat: 'Battery pack', mass: 'Same energy', arch: 'Hybrid drive', fc: 'One fuel cell', stk: 'Fuel cell system', dash: 'Dash 8 with fuel cells', tank: 'Hydrogen tank', burn: 'Combustor' };
const DRAW = { end: drawEnd, temp: drawTemp, ph: drawPh, volt: drawVolt, run: drawRun, range: drawRange, cell: drawCell, alt: drawAlt, tank: drawTank, nox: drawNox, flash: drawFlash }, CHN = { end: 'Endurance', temp: 'Temperatures', ph: 'The three phases', volt: 'Voltage and charge', run: 'Spreading', range: 'Range', cell: 'Voltage and current', alt: 'Power and altitude', tank: 'Tank pressure', nox: 'Nitrogen oxides', flash: 'Flame speed and air speed' };
const chart = () => ({ ac: S.ch === 'temp' ? 'temp' : 'end', mot: 'ph', bat: S.run ? 'run' : 'volt', mass: S.mv === 'range' ? 'range' : null, fc: 'cell', stk: 'alt', tank: S.tk === 'leak' || S.tk === 'fire' ? null : 'tank', burn: S.view === 'noz' ? 'flash' : 'nox' })[S.mode] || null, CVB = { ac: 'e', mot: 'e', bat: 'e', mass: 'n', arch: 'n', fc: 'c', stk: 'c', dash: 'c', tank: 'h', burn: 'h' };
const TABS = { ele: ['ac', 'mot', 'bat'], nrg: ['mass', 'arch'], cel: ['fc', 'stk', 'dash'], hyd: ['tank', 'burn'] };
function syncUi() {
  const m = S.mode, c = chart(), p = CVB[m]; for (const k in TITLE) { const e = $('#' + k + 'Box'); if (e) e.hidden = m !== k; } $('#' + p + 'H').textContent = c ? CHN[c] : ''; $('#' + p + 'H').hidden = $('#' + p + 'Cv').hidden = !c;
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', m === 'mass' && S.mv === 'range' ? 'Range' : TITLE[m]); slider(); slim(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
// Kurve in der Wertekarte: nur wo sie zur Ansicht gehört und Platz hat
function slim() { const m = S.mode, c = chart(), h = !c || (m === 'ac' && S.ch !== 'temp' && S.view !== 'disp') || (m === 'stk' && S.view !== 'comp') || (stage.clientWidth < 760 && (m === 'ac' && S.ch !== 'temp')); if (hudCv.hidden !== h) hudCv.hidden = h; $('#hud').classList.toggle('ch', !h && ['volt', 'cell', 'alt', 'nox', 'flash', 'run', 'tank', 'temp'].includes(c)); }
function buildInfo() {
  const sp = [['Velis Electro, take-off power', '57.6 kW, 90 s'], ['Two batteries', '345 V, 11 kWh each'], ['Mass of the batteries', '140 of 600 kg'], ['Jet A-1', '43 MJ/kg'], ['Hydrogen', '120 MJ/kg'], ['Battery pack', 'about 0.6 MJ/kg'], ['Liquid hydrogen', '−253 °C, 71 kg/m³'], ['Hydrogen burns in air', 'from 4 to 75 %']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; slim(); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, trT = 0, uiK = '';
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; simT += dt; trT += dt;
  if (m === 'ac' || m === 'mot' || m === 'bat') {
    const n = m === 'mot' ? 0 : S.fast, k = Math.max(1, Math.ceil(dt * n / 0.5)); for (let i = 0; i < k; i++) use(Math.max(1e-6, dt * n / k)); TR.tt = (TR.tt || 0) + dt * n; if (m === 'bat' && S.run) { const q = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < q; i++) R.stepRun(RN, dt / q); }
    if (trT > 0.12 || !TR.temp.length) { TR.temp.push([TR.tt, BT.tMot, BT.tCtl]); if (TR.temp.length > 420) TR.temp.shift(); if (S.run && RN.t < 21) TR.run.push([RN.t, RN.count || 0]); }
  }
  if (m === 'ac') { u.D.visible = S.view === 'disp'; u.upd(BT, { glass: S.skin === 'glass' }, dt); } else if (m === 'mot') u.upd(BT, { slow: S.slow, arrows: true }, dt); else if (m === 'bat') u.upd(BT, RN, { run: S.run === 'run', gap: S.gap }, dt);
  else if (m === 'mass') u.upd({ mv: S.mv, E: S.E, f: S.f }, dt); else if (m === 'arch') { CH = R.chain(S.kind, S.ph); u.upd({ kind: S.kind }, CH, dt); }
  else if (m === 'fc') { FC1 = R.stack(1, S.i, 0, true); u.upd(FC1, { i: S.i }, dt); } else if (m === 'stk') { FC1 = R.stack(400, S.i, S.fl, S.comp); u.upd(FC1, { i: S.i, comp: S.comp, tamb: tAir() }, dt); }
  else if (m === 'dash') { if (u.gl !== S.skin) { u.gl = S.skin; u.set(S.skin === 'glass'); } u.upd({ dp: S.dp }, dt); }
  // Zeitraffer im Tank: 2 Stunden je Sekunde, bei verlorenem Vakuum 2 Minuten, mit laufendem Triebwerk eine halbe
  else if (m === 'tank') { const h = { ok: 2, vac: 1 / 30, eng: 1 / 120 }[S.tk] || 0; if (dt && h) R.stepTank(TK, dt * h); if (trT > 0.12) { const l = TR.tank[TR.tank.length - 1]; if (!l || TK.h - l[0] > h * 0.1) TR.tank.push([TK.h, TK.p]); if (TR.tank.length > 600) TR.tank.shift(); } u.upd(TK, { st: S.tk, ir: S.ir }, dt); }
  else { BU = R.burner(S.fu, S.phi, S.u); u.upd(BU, { fu: S.fu, phi: S.phi, u: S.u }, dt); }
  if (trT > 0.12) trT = 0; const k = [BT.soc < 0.3, BT.on[0], isActive('soc:100'), isActive('soc:50'), isActive('soc:30')].join(); if (k !== uiK) { uiK = k; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); }
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'), k = chart(); if (k && !c.closest('.ar-panel').hidden) DRAW[k](c); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const k = chart(); if (k && !hudCv.hidden) DRAW[k](hudCv, true); }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); newBattery(); newTank(); buildLessons(); buildInfo(); applyTheme(); setMode('ac', 'all');
Rahmen.init({ onTab: n => { if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.EHP3D = { S, R, B, get BT() { return BT; }, get TK() { return TK; }, get RN() { return RN; }, get BU() { return BU; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
