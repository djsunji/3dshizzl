// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, TA = R.newTank(), HE = R.newHeat(), FS = R.newFl(), RC = R.newRec(), DR = R.newDr(), SV = R.newSv(), IC = R.ice(0), NT = R.trip(200, 0), hrsNow = 0, svq = [];
R.flushStep(FS, 0.02, S);
function resetAll(w) { TA = R.newTank(w); HE = R.newHeat(); FS = R.newFl(); R.flushStep(FS, 0.02, S); RC = R.newRec(); DR = R.newDr(); SV = R.newSv(); svq = []; hrsNow = 0; TR.tank.length = TR.tap.length = 0; }
const TR = { tank: [], tap: [] };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { net: makeNet, tank: makeTank, tap: makeBasin, wc: makeToilet, rec: makeRecirc, drain: makeDrain, serv: makeService, ice: makeIce };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { net: [0, 0, 64, 50], tank: [0, -4.9, 22, 10], tap: [0, -5.0, 20, 10], wc: [-0.5, -5.0, 21, 10], rec: [0, -5.0, 18, 10], drain: [0, -6.2, 21, 10], serv: [0, -4.85, 21, 10], ice: [0, -8, 50, 40] };
function setMode(m, view) {
  S.mode = m; part(m); for (const k in B) B[k].g.visible = k === m; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  setSky(); buildViews(); place(0); snap = performance.now() + 600; go(view || 'all'); changed();
}
/* Im Flug Himmel statt Werkstatt */
function setSky() { const air = S.mode === 'ice' || S.mode === 'net' && !S.gnd; stage.classList.toggle('sky', air); for (const o of [FLOOR.m, FLOOR.s, BENCH]) o.visible = !air; }

/* ---------- Kameras ---------- */
const VIEWS = {
  net: [['all', 'Aircraft', 'All'], ['fwd', 'Front', 'Front'], ['aft', 'Tanks', 'Tanks'], ['mast', 'Mast', 'Mast'], ['bay', 'Electronics', 'Bay']],
  tank: [['all', 'Whole system', 'All'], ['air', 'Air supply', 'Air'], ['vent', 'Vent and overflow', 'Vent']],
  tap: [['all', 'Basin and heater', 'All'], ['basin', 'Basin', 'Basin'], ['heat', 'Water heater', 'Heater']],
  wc: [['all', 'Whole system', 'All'], ['bowl', 'Bowl', 'Bowl'], ['tank', 'Tank and separator', 'Tank'], ['vac', 'Vacuum', 'Vacuum']],
  rec: [['all', 'Whole toilet', 'All'], ['pump', 'Pump and filter', 'Pump']],
  drain: [['all', 'Whole drain', 'All'], ['valve', 'Drain valve', 'Valve'], ['mast', 'Drain mast', 'Mast'], ['line', 'Heated pipe', 'Pipe']],
  serv: [['all', 'Tank and panel', 'All'], ['panel', 'Service panel', 'Panel']],
  ice: [['all', 'Whole aircraft', 'All'], ['panel', 'Leak', 'Leak'], ['eng', 'Engine', 'Engine']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
// Etwas von der Seite: so sieht man die Tiefe der Gehäuse
const TILT = { net: 0, ice: 0 }, tilt = (id, x, y, z) => [x - (TILT[S.mode] === undefined ? 0.2 : TILT[S.mode]), y + 0.04, z];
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
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(...tilt(id, dx, dy, dz)).normalize(), k) }; };
  return ({
    net: { all: () => P(-1, 4.0, 0, 0.2, 0.2, 1, 45, 13), fwd: () => P(15.2, 3.6, 0, 0.5, 0.3, 1, 9.6, 6.2), aft: () => P(-14.6, 3.2, 0, -0.35, 0.22, 1, 9.0, 5.6), mast: () => P(9.2, 1.9, 0, -0.25, -0.12, 1, 8.4, 4.4), bay: () => P(15.9, 3.2, 0, 0.25, 0.22, 1, 5.4, 4.2) },
    tank: { all: () => P(0, 0.1, 0, 0.12, 0.1, 1, 18.6, 10.2), air: () => P(-4.6, 2.3, 0, 0.12, 0.12, 1, 9.6, 6.2), vent: () => P(4.4, 0.4, 0, 0.12, 0.12, 1, 9.4, 10.2) },
    tap: { all: () => P(-0.2, 0, 0, 0.14, 0.12, 1, 17.0, 10.2), basin: () => P(-4.4, 1.6, 0, 0.14, 0.22, 1, 8.0, 7.4), heat: () => P(4.4, -0.7, 0, 0.12, 0.1, 1, 8.4, 7.6) },
    wc: { all: () => P(-0.3, 0, 0, 0.12, 0.1, 1, 18.6, 10.2), bowl: () => P(-5.4, 0.6, 0, 0.14, 0.24, 1, 7.4, 7.8), tank: () => P(3.0, -1.0, 0, 0.12, 0.12, 1, 8.8, 6.4), vac: () => P(5.2, 1.6, 0, 0.12, 0.1, 1, 9.8, 7.4) },
    rec: { all: () => P(0, 0, 0, 0.16, 0.14, 1, 15.6, 10.2), pump: () => P(2.4, -1.4, 0, 0.14, 0.12, 1, 7.4, 6.4) },
    drain: { all: () => P(-0.2, 0, 0, 0.12, 0.08, 1, 18.0, 11.6), valve: () => P(-3.9, 1.0, 0, 0.12, 0.12, 1, 7.4, 6.0), mast: () => P(-2.6, -3.0, 0, 0.14, 0.02, 1, 8.8, 5.0), line: () => P(3.9, 2.2, 0, 0.16, 0.14, 1, 8.4, 5.0) },
    serv: { all: () => P(0, 0, 0, 0.12, 0.06, 1, 17.6, 10.6), panel: () => P(-0.2, -1.5, 0, 0.12, 0.0, 1, 10.6, 6.2) },
    ice: { all: () => P(0, 0.9, 0, 0.12, 0.1, 1, 38, 13), panel: () => P(10.6, -0.9, 0.6, 0.1, -0.12, 1, 5.6, 3.6), eng: () => P(-7.9, 0.6, 1.6, 0.5, 0.02, 1, 10.4, 5.6) },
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
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, KC = { b: '#2f8fe6', g: '#3f9c8f', w: '#a37a2c', st: '#6b7784', r: '#e23a2c', y: '#b98518', bl: '#2453d8' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); }, NP = k => () => B.net.pt[k], fl = k => () => S.fl === 'all' || S.fl === k;
L0('net', ['all', 'aft'], 'Fresh water tank', '200 l', KC.b, NP('tf'), 1, fl('fresh')); L0('net', ['all', 'aft'], 'Waste tank', '170 l', KC.w, NP('tw'), 1, fl('waste')); L0('net', ['all', 'mast', 'fwd'], 'Forward drain mast', 'heated', KC.g, NP('mF'), 1, fl('grey')); L0('net', ['all', 'aft'], 'Aft drain mast', 'heated', KC.g, NP('mA'), 1, fl('grey')); L0('net', ['all', 'fwd'], 'Forward lavatory', '', KC.st, NP('lavF'), 2); L0('net', ['fwd', 'bay'], 'Forward galley', '', KC.y, NP('galF'), 1); L0('net', ['aft'], 'Aft lavatories', '', KC.st, NP('lavA'), 2); L0('net', ['aft'], 'Aft galley', '', KC.y, NP('galA'), 3); L0('net', ['aft'], 'Vacuum generator', '', KC.st, NP('vg'), 2, fl('waste')); L0('net', ['bay', 'fwd'], 'Electronics bay', '', KC.r, NP('av'), 1); L0('net', ['all', 'aft'], 'Water panel', '', KC.b, NP('p1'), 3, () => S.gnd); L0('net', ['all', 'aft'], 'Toilet panel', '', KC.w, NP('p2'), 3, () => S.gnd);
L0('tank', [], 'Bleed air', 'through a regulator', KC.r, [-7.4, 4.75, 0], 1); L0('tank', [], 'Compressor', 'electric', KC.st, [-7.7, 3.2, 0], 1); L0('tank', [], 'Ground connection', '', KC.st, [-8.0, 1.05, 0.1], 1); L0('tank', [], 'Check valve', 'no water into the air line', KC.y, [-4.4, 3.95, 0.1], 1); L0('tank', ['all', 'vent'], 'Air cushion', 'pushes on the water', KC.st, () => V(-0.9, -0.55 + 1.55, 0.1), 1, () => TA.w < 175); L0('tank', ['all', 'vent'], 'Water', '', KC.b, [0.4, -1.75, 0.1], 1, () => TA.w > 40); L0('tank', ['all', 'vent'], 'To taps and toilets', '', KC.b, [8.0, 1.25, 0], 1); L0('tank', ['all', 'vent'], 'Vent and overflow valve', '', KC.y, [4.9, 3.05, 0.1], 1); L0('tank', ['all'], 'Fill and drain valve', '', KC.y, [-4.6, -3.2, 0.1], 1); L0('tank', ['vent'], 'Relief valve', '', KC.y, [3.9, 1.5, 0.1], 2);
L0('tap', ['all', 'heat'], 'Water heater', '', KC.r, [4.0, 1.5, 0.1], 1); L0('tap', ['all', 'heat'], 'Heating element', '', KC.r, [3.3, -0.2, 0.1], 1); L0('tap', ['all', 'heat'], 'Thermostat', 'on at 43, off at 47 °C', KC.y, [6.7, -1.0, 0.4], 1); L0('tap', ['all', 'heat'], 'Overheat switch', 'cuts out at 88 °C', KC.r, [6.7, 0.6, 0.4], 1); L0('tap', ['all', 'heat'], 'Shut-off valve', 'by hand', KC.r, [6.3, -3.55, 0.3], 1); L0('tap', ['all', 'basin'], 'To the drain mast', '', KC.g, [-4.3, -2.6, 0.3], 1); L0('tap', ['all', 'basin'], 'Tap', '', KC.st, [-7.0, 4.15, -0.4], 2);
L0('wc', ['all', 'bowl'], 'Rinse ring', 'fresh water', KC.b, [-4.2, 2.1, -0.4], 1); L0('wc', ['all', 'bowl'], 'Flush valve', '', KC.r, [-4.9, -0.75, 0.2], 1); L0('wc', ['all', 'bowl'], 'Shut-off valve', 'one per toilet', KC.y, [-3.6, -2.95, 0.3], 1); L0('wc', ['all', 'tank', 'vac'], 'Waste tank', '', KC.w, [1.2, -2.7, 0.1], 1); L0('wc', ['all', 'tank', 'vac'], 'Separator', 'holds the liquid back', KC.st, [3.5, 0.9, 0.1], 1); L0('wc', ['all', 'tank'], 'Level sensor', '', KC.y, [5.2, -0.45, 0.2], 1); L0('wc', ['all', 'vac'], 'Vacuum generator', 'below 16,000 ft', KC.st, [6.9, 3.2, 0.2], 1); L0('wc', ['all', 'vac'], 'Bypass check valve', '', KC.r, [5.6, 2.35, 0.1], 1); L0('wc', ['all', 'vac', 'tank'], 'To the outside', '', KC.b, [8.3, 1.4, 0.1], 1);
L0('rec', [], 'Rotating filter', '', KC.st, [2.0, -2.0, 0.3], 1); L0('rec', [], 'Flush pump', 'electric motor', KC.st, [2.6, 1.7, 0], 1); L0('rec', ['all'], 'Blue flushing liquid', '', KC.bl, () => V(-3.4, -3.65 + 3.4 * RC.wl - 0.5, 0.2), 1); L0('rec', ['all'], 'Drain valve and cap', '', KC.y, [-4.6, -3.95, 0.2], 1); L0('rec', ['all'], 'Rinse ring', '', KC.bl, [-0.9, 3.2, -0.4], 2);
L0('drain', ['all', 'valve'], 'Drain valve', '', KC.r, [-5.65, 0.95, 0.2], 1); L0('drain', ['all', 'valve'], 'Float', 'lifts with the water', KC.y, [-2.95, 1.25, 0.2], 1); L0('drain', ['all', 'mast'], 'Drain mast', '', KC.st, [-4.9, -2.1, 0.3], 1); L0('drain', ['mast'], 'Heating element', '', KC.r, [-3.4, -2.9, 0.2], 1); L0('drain', ['all', 'mast'], 'Water spray', '', KC.g, [-0.9, -3.9, 0], 1, () => S.fly && DR.q > 0.1); L0('drain', ['all', 'mast'], 'Ice', '', KC.b, [-2.5, -3.7, 0.3], 1, () => DR.ice > 0.12); L0('drain', ['all', 'valve'], 'Overflow', '', KC.r, [-1.9, 3.6, 0.2], 1, () => DR.b >= 1); L0('drain', ['all', 'line'], 'Heated pipe', 'enlarged', KC.b, [1.0, 2.9, 0.1], 1); L0('drain', ['all', 'line'], 'Insulation', '', KC.y, [5.6, 3.65, 0.1], 1); L0('drain', ['line'], 'Heater wire', '', KC.r, [3.7, 1.1, 0.2], 1);
L0('serv', ['all'], 'Waste tank', '', KC.w, [-2.8, 3.9, 0.1], 1); L0('serv', [], 'Drain valve', 'first barrier', KC.r, [-3.1, 0.6, 0.2], 1); L0('serv', [], 'Cap', 'second barrier', KC.y, () => V(-2.2 + (SV.cap ? -0.75 : 2.9), -1.75, 0.2), 1); L0('serv', ['all', 'panel'], 'Rinse connection', '', KC.b, [2.2, -1.2, 0.2], 1); L0('serv', ['all'], 'Hose to the truck', '', KC.st, [3.4, -3.7, 0.3], 1, () => SV.hose); L0('serv', [], 'Blue ice', '', KC.bl, () => V(-0.9 + 1.2 * SV.ice, -2.0, 0.6), 1, () => SV.ice > 0.12);
L0('ice', ['all', 'panel'], 'Blue ice', '', KC.bl, () => B.ice.cur.clone().add(V(0, 0.35, 0)), 1, () => IC.k > 0.08 && !IC.hit); L0('ice', ['all', 'panel'], 'Toilet panel', '', KC.w, [12.0, -0.85, 1.05], 1); L0('ice', ['all', 'eng'], 'Engine', '', KC.r, [-9.4, 1.6, 2.4], 1);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const SRC = { bleed: 'bleed air', comp: 'compressor', ground: 'ground cart', none: 'none' }, STG = () => FS.fail ? { full: 'blocked', inop: 'closed', novac: 'no suction' }[FS.fail] : FS.run ? FS.t === 0 ? 'waits for suction' : FS.t < R.VT.v0 ? 'rinse' : FS.t < R.VT.v1 ? 'valve open' : 'valve closes' : 'ready';
function hudHtml() {
  const m = S.mode;
  if (m === 'net') return row(S.gnd ? 'On the ground' : 'Flight time', S.gnd ? 'at the gate' : f1(hrsNow) + ' h') + row('Passengers', fmt(S.pax)) + row('Fresh water', L_(NT.left), NT.left < 1) + row('Waste tank', L_(Math.min(170, NT.waste)), NT.waste >= 170) + row('Out of the masts', L_(NT.grey));
  if (m === 'tank') return row('Water', L_(TA.w), TA.w < 1) + row('Tank pressure', psi(TA.p), TA.p < 10 && !TA.svc) + row('Air from', SRC[S.src], S.src === 'none') + row('Flow to the taps', TA.out > 0.2 ? pc(TA.out / 5) : '0 %', S.use && TA.out < 1) + row('Valves', { fill: 'filling', drain: 'draining', '': 'closed' }[TA.svc]);
  if (m === 'tap') return row('Water in heater', degC(HE.T), HE.T > 60) + row('Thermostat', HE.on ? S.stuck ? 'stuck on' : 'on' : 'off', S.stuck) + row('Element', HE.heat ? 'heats' : 'off') + row('Overheat switch', HE.trip ? 'tripped' : 'normal', HE.trip) + row('Shut-off valve', S.shut ? 'closed' : 'open', S.shut);
  if (m === 'wc') return row('Altitude', S.alt ? ft(S.alt) : 'ground') + row('Natural suction', psi(Math.max(0, FS.nat))) + row('Vacuum generator', S.genFail ? 'failed' : FS.genOn ? 'runs' : 'off', S.genFail) + row('Suction in tank', psi(Math.max(0, FS.dp)), FS.dp < R.VT.need && FS.run) + row('Flush', STG(), !!FS.fail);
  if (m === 'rec') return row('Pump', RC.pump > 0.1 ? 'runs' : 'off') + row('Bowl flap', RC.flap > 0.2 ? 'open' : 'closed') + row('Tank level', pc(RC.wl)) + row('Flush time', RC.run ? f1(RC.t) + ' s' : '10 s');
  if (m === 'drain') return row('Outside', S.fly ? '−50 °C' : '8 °C') + row('Mast heating', S.htr ? S.fly ? 'full' : 'reduced' : 'off', !S.htr) + row('Outlet', degC(DR.T), DR.T < 0) + row('Drain valve', DR.v > 0.3 ? 'open' : 'closed') + row('Ice at outlet', pc(DR.ice), DR.ice > 0.2) + row('Basin', DR.b >= 1 ? 'overflows' : pc(DR.b), DR.b >= 1);
  if (m === 'serv') return row('Waste tank', SV.wl > 0.01 ? pc(SV.wl) : 'empty') + row('Drain valve', S.lk === 'inner' || S.lk === 'both' ? 'leaks' : SV.ball > 0.5 ? 'open' : 'closed', S.lk === 'inner' || S.lk === 'both') + row('Cap', S.lk === 'cap' || S.lk === 'both' ? 'leaks' : SV.cap ? 'on' : 'off', S.lk === 'cap' || S.lk === 'both') + row('Hose', SV.hose ? 'connected' : 'off') + row('Ice outside', pc(SV.ice), SV.ice > 0.1);
  return row('Altitude', ft(IC.alt)) + row('Air outside', degC(IC.T)) + row('Ice', IC.off ? 'broken off' : f1(IC.kg) + ' kg', IC.kg > 0.5) + row('Right engine N1', fmt(IC.n1) + ' %', IC.hit);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht 0…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit, lab) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 62 : 62, Rr = 16, top = small ? 14 : 26, bot = H - (small ? 34 : 44); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), 0, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 15}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(lab ? lab[i] : fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 15); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + 26, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
const limit = (q, v, c) => { const g = q.g; g.setLineDash([5, 5]); g.lineWidth = 1.8; g.strokeStyle = c || '#d6362c'; g.beginPath(); g.moveTo(q.X(0), q.Y(v)); g.lineTo(q.X(1), q.Y(v)); g.stroke(); g.setLineDash([]); }, note = (q, small, u, v, t, c) => { if (small) return; q.g.fillStyle = c || q.muted; q.g.textAlign = 'left'; q.g.fillText(t, q.X(u), q.Y(v) - 7); };
function hist(cvs, small, A, max, ys, unit, col) { const N = 200, q = axes(cvs, small, 0, max, ys, [[0, '20 s ago'], [1, 'now']], unit), n = A.length; if (n > 1) line(q.g, n - 1, u => q.X(1 - (1 - u) * (n - 1) / N), u => q.Y(A[Math.round(u * (n - 1))]), col, 4); if (n) dot(q.g, q.X(1), q.Y(A[n - 1]), col, small ? 9 : 7); return q; }
function drawTank(cvs, small) { const q = hist(cvs, small, TR.tank, 40, [0, 10, 20, 30, 40], 'psi', '#2b7de0'); limit(q, 25, '#0f8f56'); note(q, small, 0.02, 25, 'normal pressure', '#0f8f56'); }
function drawTap(cvs, small) { const q = hist(cvs, small, TR.tap, 100, [0, 25, 50, 75, 100], '°C', '#e23a2c'); limit(q, 88); note(q, small, 0.02, 88, 'overheat switch', '#d6362c'); limit(q, 45, '#0f8f56'); note(q, small, 0.02, 45, 'thermostat', '#0f8f56'); }
function drawWc(cvs, small) { const q = axes(cvs, small, 0, 16, [0, 4, 8, 12, 16], small ? [[0, '0'], [1, '40,000 ft']] : [[0, '0'], [0.25, '10,000'], [0.5, '20,000'], [0.75, '30,000'], [1, '40,000 ft']], 'psi'), f = u => u * 40000; q.g.fillStyle = 'rgba(66,226,131,.13)'; q.g.fillRect(q.X(0.4), q.top, q.X(1) - q.X(0.4), q.bot - q.top); line(q.g, 60, q.X, u => q.Y(R.pAlt(R.cabAlt(f(u)))), '#d97706', 4); line(q.g, 60, q.X, u => q.Y(R.pAlt(f(u))), '#2b7de0', 4); note(q, small, 0.62, 12.4, 'cabin', '#d97706'); note(q, small, 0.7, 2.0, 'outside', '#2b7de0'); note(q, small, 0.42, 0.3, 'no blower needed', '#0f8f56'); const u = S.alt / 40000; q.g.strokeStyle = q.ink; q.g.lineWidth = 2; q.g.beginPath(); q.g.moveTo(q.X(u), q.Y(R.pAlt(R.cabAlt(S.alt)))); q.g.lineTo(q.X(u), q.Y(R.pAlt(S.alt))); q.g.stroke(); dot(q.g, q.X(u), q.Y(R.pAlt(R.cabAlt(S.alt))), '#d97706', small ? 9 : 7); dot(q.g, q.X(u), q.Y(R.pAlt(S.alt)), '#2b7de0', small ? 9 : 7); }
function drawNet(cvs, small) { const E = 8, q = axes(cvs, small, 0, 200, [0, 50, 100, 150, 200], small ? [[0, '0'], [1, '8 h']] : [[0, '0'], [0.25, '2'], [0.5, '4'], [0.75, '6'], [1, '8 h']], 'litres'), f = (k, c) => line(q.g, 120, q.X, u => q.Y(Math.min(200, R.trip(S.pax, u * E)[k])), c, 4); limit(q, 170, '#a37a2c'); f('left', '#2b7de0'); f('waste', '#a37a2c'); note(q, small, 0.03, 186, 'fresh water', '#2b7de0'); note(q, small, 0.03, 22, 'waste tank', '#a37a2c'); note(q, small, 0.6, 170, 'waste tank full', '#a37a2c'); dot(q.g, q.X(hrsNow / E), q.Y(NT.left), '#2b7de0', small ? 9 : 7); dot(q.g, q.X(hrsNow / E), q.Y(Math.min(200, NT.waste)), '#a37a2c', small ? 9 : 7); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let n = '', f = '', t = '', d = '';
  if (m === 'net') n = S.leak ? bad('Water in the electronics bay.') + ' It drips from the forward galley onto the boxes below.' : S.gnd ? 'At the gate: the water cart fills the fresh water tank, the toilet truck empties the waste tank. <b>Never</b> side by side at the same time.' : `${fmt(S.pax)} passengers use ${fmt(S.pax * 0.2)} litres per hour. ` + (NT.left < 1 ? bad('The fresh water has run out.') : `The water lasts for <b>${f1(NT.dry)} h</b>.`) + (NT.waste >= 170 ? ' ' + bad('The waste tank is full.') : '');
  if (m === 'tank') f = TA.over > 0 ? good('Full.') + ' Water comes out of the overflow.' : TA.svc === 'fill' ? TA.p > 2 ? 'First the air escapes.' : 'The water rises and pushes the air out through the vent.' : TA.svc === 'drain' ? TA.w > 0 ? 'The water runs out by gravity.' : good('Empty.') + ' Nothing can freeze now.' : S.use && TA.w < 1 ? bad('The tank is empty.') : S.src === 'none' ? TA.p < 3 ? bad('No pressure.') + ` There are still ${L_(TA.w)} in the tank, but nothing comes out.` : 'No new air follows. ' + (S.use ? 'The cushion grows and the pressure falls.' : 'Open the taps and watch the pressure.') : S.src === 'comp' ? 'The compressor starts at 23 psi and stops at 26.5 psi.' : good('Normal.') + ' The regulator holds about 25 psi.';
  if (m === 'tap') f = HE.trip ? bad('Overheat switch tripped.') + ' The element has no power until it is reset by hand.' : S.shut ? 'This lavatory has no water. All the others still do.' : S.stuck ? bad('The element does not switch off.') : HE.flow > 0.5 ? HE.T < 30 ? 'The small heater cannot keep up. The water gets cooler.' : 'Warm water flows. Cold water follows from below.' : 'The heater keeps the water at about 45 °C.';
  if (m === 'wc') t = FS.fail === 'full' ? bad('Blocked.') + ' The tank is full. No toilet can flush.' : FS.fail === 'inop' ? bad('Closed.') + ' The crew has isolated this toilet.' : FS.fail === 'novac' ? bad('No flush.') + ' Without the blower there is no suction at this altitude.' : FS.run && FS.t === 0 ? 'The blower runs up. The valve waits for enough suction.' : S.alt >= R.VT.alt ? `The outside air gives <b>${psi(FS.nat)}</b> of suction. ` + good('No blower needed.') : `Only <b>${psi(Math.max(0, FS.nat))}</b> of natural suction. ` + (S.genFail ? bad('The blower has failed.') : 'The blower has to help.');
  if (m === 'rec') t = RC.run ? 'The pump sprays filtered blue liquid into the bowl.' : 'The liquid from the tank is used again for each flush.';
  if (m === 'drain') d = DR.ice > 0.1 && S.htr ? 'The heating works again. The ice melts and the water drains.' : DR.b >= 1 ? bad('The basin overflows.') + ' The outlet is blocked with ice.' : S.view === 'line' ? S.htr || !S.fly ? good('The water flows.') + ' Wire and insulation keep it warm.' : bad('Ice in the pipe.') : DR.ice > 0.7 ? bad('The outlet is almost blocked.') + ' The water backs up.' : !S.htr && S.fly ? 'Without heating, ice builds up at the outlet.' : DR.v > 0.3 ? good('The valve is open.') + (S.fly ? ' Cabin pressure pushes the water out.' : ' On the ground, gravity does it.') : good('The valve is closed.') + ' No cabin air is lost.';
  if (m === 'serv') d = S.lk !== 'ok' ? { inner: 'The valve leaks, but ' + good('the cap still holds.') + ' On the next servicing, liquid will come out when the cap is removed.', cap: 'The cap leaks, but ' + good('the valve holds.'), both: bad('Both barriers leak.') + ' Liquid freezes on the skin.' }[S.lk] : SV.spill > 0.02 ? bad('Valve open without a hose.') + ' Everything runs onto the apron.' : SV.rinse ? 'Fresh water sprays the tank clean.' : SV.q > 0.05 ? 'The tank empties into the truck.' : SV.charge ? 'Blue liquid runs in.' : SV.blue >= 1 ? good('Ready for the next flight.') : SV.hose ? SV.wl < 0.01 ? 'Empty. Now rinse.' : 'The hose is on. Now open the valve.' : SV.wl < 0.01 ? 'Empty and closed. Now the pre-charge.' : 'Full after a flight. Start with the hose.';
  if (m === 'ice') d = IC.hit ? bad('Engine failure.') + ' The ice was sucked in and broke the fan blades.' : IC.off ? bad('The ice has broken off.') : S.ict < R.IC.t1 ? 'Cruise. The leak drips, the lump grows.' : 'Descent. The air gets warmer, the ice loosens.';
  for (const [id, x] of [['n', n], ['f', f], ['t', t], ['d', d]]) { const e = $('#' + id + 'Out'); if (x) setHtml(e, x); e.hidden = !x; }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'net') c = S.leak ? ['red', 'Water leak', 'Electronics at risk'] : NT.left < 1 ? ['amber', 'Fresh water', 'Empty'] : NT.waste >= 170 ? ['amber', 'Waste tank', 'Full'] : null;
  else if (m === 'tank') c = TA.over > 0 ? ['blue', 'Overflow', 'Tank full'] : TA.svc === 'fill' ? ['blue', 'Filling', L_(TA.w)] : TA.svc === 'drain' ? ['blue', 'Draining', TA.w > 0 ? L_(TA.w) : 'Empty'] : TA.p < 10 ? ['red', 'Low pressure', psi(TA.p)] : null;
  else if (m === 'tap') c = HE.trip ? ['red', 'Too hot', 'Power cut off'] : S.stuck ? ['amber', 'Thermostat stuck', degC(HE.T)] : null;
  else if (m === 'wc') c = FS.fail ? ['amber', { full: 'Tank full', inop: 'Toilet closed', novac: 'No suction' }[FS.fail], 'No flush'] : FS.run ? FS.t === 0 ? ['blue', 'Blower runs up', psi(FS.dp)] : ['green', 'Flush, half speed', f1(FS.t) + ' s'] : null; else if (m === 'rec') c = RC.run ? ['blue', 'Flush', f1(RC.t) + ' s'] : null;
  else if (m === 'drain') c = DR.b >= 1 ? ['red', 'Basin', 'Overflows'] : DR.ice > 0.1 && S.htr ? ['amber', 'Heating on', 'Ice melts'] : DR.ice > 0.7 ? ['red', 'Drain mast', 'Blocked by ice'] : DR.ice > 0.1 ? ['amber', 'Drain mast', 'Ice grows'] : null; else if (m === 'serv') c = SV.ice > 0.1 ? ['red', 'Leak in flight', 'Blue ice'] : SV.spill > 0.02 ? ['red', 'Wrong order', 'Spill'] : null;
  else if (m === 'ice') c = IC.hit ? ['red', 'Right engine', 'Damaged by ice'] : IC.off ? ['red', 'Slow motion', 'Ice breaks off'] : S.ict < R.IC.t1 ? ['blue', 'Cruise', ft(IC.alt)] : ['amber', 'Descent', ft(IC.alt)];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
/* Entsorgung: fehlende Schritte davor kommen von selbst dazu */
const SVS = { hose() { SV.hose = true; SV.cap = false; }, open() { SV.open = true; }, rinse() { SV.rinse = true; }, close() { SV.rinse = false; SV.open = false; }, off() { SV.hose = false; SV.cap = true; }, charge() { SV.charge = true; } };
function serv(v) {
  if (S.lk !== 'ok') { S.lk = 'ok'; } if (v === 'reset') { SV = R.newSv(); svq = []; return; } if (v === 'spill') { SV = R.newSv(); SV.cap = false; SV.open = true; svq = []; return; } if (SV.spill > 0) SV = R.newSv(); svq = [];
  if (v === 'hose') { if (SV.blue >= 1) SV = R.newSv(); SVS.hose(); } if (v === 'open' || v === 'rinse') { if (!SV.hose) { SVS.hose(); svq.push([0.9, 'open']); } else SVS.open(); if (v === 'rinse') svq.push([SV.wl > 0.05 ? SV.wl / 0.14 * 1.05 + 0.6 : 0.4, 'rinse'], [5, 'norinse']); else SV.rinse = false; }
  if (v === 'close') { SVS.close(); svq.push([1.1, 'off']); } if (v === 'charge') { SVS.close(); if (SV.hose) svq.push([1.1, 'off'], [0.8, 'charge0']); else SVS.off(), svq.push([0.3, 'charge0']); }
}
SVS.norinse = () => { SV.rinse = false; }; SVS.charge0 = () => { SV.wl = 0; SV.charge = true; };
const ACT = {
  fl: v => { to('net'); S.fl = v; S.gnd = false; S.leak = false; setSky(); }, gnd: v => { to('net'); S.gnd = v === '1'; S.leak = false; setSky(); }, hrs: v => { to('net'); S.hrs = +v; S.gnd = S.leak = false; setSky(); }, pax: v => { to('net'); S.pax = +v; }, leak: v => { to('net'); S.leak = v === '1'; S.gnd = false; setSky(); if (S.leak && S.view !== 'bay') go('bay'); },
  use: v => { to('tank'); TA.svc = ''; S.use = v === '1'; if (S.use && TA.w < 5) TA = R.newTank(); }, src: v => { to('tank'); TA.svc = ''; S.src = v; }, svc: v => { to('tank'); S.use = false; TA.svc = v; TA.over = 0; }, tk: v => { to('tank'); S.use = false; TA = R.newTank(+v); },
  wash: v => { to('tap'); S.wash = v === '1'; }, stuck: v => { to('tap'); S.stuck = v === '1'; if (S.stuck) S.wash = false; }, shut: v => { to('tap'); S.shut = v === '1'; }, heat: () => { to('tap'); S.stuck = false; HE = R.newHeat(); },
  alt: v => { to('wc'); S.alt = +v; FS.fail = ''; }, gen: v => { to('wc'); S.genFail = v === '0'; FS.fail = ''; if (S.genFail && S.alt >= R.VT.alt) S.alt = 0; }, full: v => { to('wc'); S.full = v === '1'; S.inop = false; FS.fail = ''; }, inop: v => { to('wc'); S.inop = v === '1'; S.full = false; FS.fail = ''; }, wc: () => { to('wc'); R.press(FS, S); },
  rec: () => { to('rec'); if (!RC.run) { RC.run = true; RC.t = 0; } }, htr: v => { to('drain'); S.htr = v === '1'; }, wtr: v => { to('drain'); S.wtr = v === '1'; }, fly: v => { to('drain'); S.fly = v === '1'; },
  sv: v => { to('serv'); serv(v); }, lk: v => { to('serv'); SV = R.newSv(); svq = []; S.lk = v; }, ice: v => { to('ice'); if (v === 'go') { S.ict = 0; S.igo = true; } else if (v === 'brk') { S.ict = R.IC.brk - 1.5; S.igo = true; } else { S.ict = +v; S.igo = false; } },
};
const to = (m, w) => { if (S.mode !== m) setMode(m, w); };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  S.play = true; if (k === 'mode') { if (S.mode !== v) setMode(v); } else ACT[k](v); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), on = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'fl': return S.fl === v && !S.gnd && !S.leak; case 'src': return S.src === v; case 'lk': return S.lk === v; case 'hrs': case 'alt': case 'pax': return S[k] === +v; case 'gnd': case 'leak': case 'use': case 'wash': case 'stuck': case 'shut': case 'full': case 'inop': case 'htr': case 'wtr': case 'fly': return S[k] === on;
    case 'gen': return S.genFail === !on; case 'svc': return TA.svc === v; case 'wc': return FS.run; case 'rec': return RC.run; case 'ice': return v === 'go' ? S.igo : !S.igo && S.ict === +v; case 'sv': return { hose: SV.hose && !SV.open, open: SV.open && !SV.rinse && SV.hose, rinse: SV.rinse, close: SV.cap && SV.wl < 0.12 && !SV.charge && SV.blue < 1, charge: SV.blue >= 1, spill: SV.spill > 0 }[v];
  }
  return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
const slide = (id, fn) => $('#' + id + 'Sl').addEventListener('input', e => { fn(+e.target.value); S.play = true; changed(); syncUi(); });
slide('pax', v => { S.pax = v; }); slide('hrs', v => { ACT.hrs(v); hrsNow = v; }); slide('alt', v => { S.alt = v; FS.fail = ''; }); slide('ice', v => { S.ict = v; S.igo = false; });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('see', v => seeThrough(v));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { net: 'A321neo', tank: 'Fresh water tank', tap: 'Basin and heater', wc: 'Vacuum toilet', rec: 'Recirculating toilet', drain: 'Grey water drain', serv: 'Toilet servicing', ice: 'Blue ice' }, CHART = { net: [drawNet, '#nCv'], tank: [drawTank, '#fCv'], tap: [drawTap, '#fCv'], wc: [drawWc, '#tCv'] }, CHN = { net: 'Tanks during the flight', tank: 'Pressure in the tank', tap: 'Water in the heater', wc: 'Cabin and outside pressure' };
function syncUi() {
  const m = S.mode; for (const k of ['net', 'tank', 'tap', 'wc', 'rec', 'drain', 'serv', 'ice']) $('#' + k + 'Box').hidden = m !== k; for (const t of ['n', 'f', 't']) { const on = CHART[m] && CHART[m][1] === '#' + t + 'Cv'; $('#' + t + 'Cv').hidden = !on; $('#' + t + 'H').hidden = !on; if (on) $('#' + t + 'H').textContent = CHN[m]; }
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const sl = (id, v, o) => { const e = $('#' + id + 'Sl'); if (+e.value !== v) e.value = v; setOut('#' + id + 'Out', o); }; sl('pax', S.pax, fmt(S.pax)); sl('hrs', S.hrs, f1(S.hrs) + ' h'); sl('alt', S.alt, S.alt ? ft(S.alt) : 'ground');
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); hudCv.hidden = !CHART[m]; if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Fresh water, A321', '200 l'], ['Waste tank, A321', '170 l'], ['Per passenger and hour', 'about 0.2 l'], ['One vacuum flush', 'about 0.2 l'], ['Pressure in the water tank', 'about 25 psi'], ['Blower needed below', '16,000 ft'], ['Between cabin and FL350', 'almost 8 psi']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, trT = 0, uiK = '';
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; trT += dt; const rec = trT > 0.1; if (rec) trT = 0; const log = (k, v) => { if (rec) { TR[k].push(v); if (TR[k].length > 201) TR[k].shift(); } };
  if (m === 'net') { hrsNow = Math.abs(S.hrs - hrsNow) < 0.01 ? S.hrs : hrsNow + (S.hrs - hrsNow) * (1 - Math.exp(-dt / 0.5)); NT = R.trip(S.pax, S.gnd ? 0 : hrsNow); u.upd(S, NT, dt); }
  else if (m === 'tank') { R.tankStep(TA, dt, S); log('tank', TA.p); u.upd(TA, dt); } else if (m === 'tap') { R.heatStep(HE, dt, S); log('tap', HE.T); u.upd(HE, dt); }
  else if (m === 'wc') { R.flushStep(FS, dt * (FS.run && FS.t > 0 ? 0.5 : 1), S); u.upd(FS, S, dt); } else if (m === 'rec') { R.recStep(RC, dt); u.upd(RC, dt); } else if (m === 'drain') { R.drainStep(DR, dt, S); u.upd(DR, S, dt); }
  else if (m === 'serv') { if (svq.length) { svq[0][0] -= dt; if (svq[0][0] <= 0) SVS[svq.shift()[1]](); } R.svStep(SV, dt, S); u.upd(SV, S, dt); }
  else { if (S.igo) { const v = S.ict < R.IC.brk - 0.5 ? 5 : S.ict < R.IC.hit + 3 ? 1.5 : 3; S.ict = Math.min(R.IC.end, S.ict + dt * v); if (S.ict >= R.IC.end) S.igo = false; } IC = R.ice(S.ict); u.upd(IC, dt); if (document.activeElement !== $('#iceSl')) $('#iceSl').value = S.ict; setOut('#iceOut', ft(IC.alt)); }
  const uk = m + TA.svc + FS.run + FS.fail + RC.run + S.igo + [SV.hose, SV.open, SV.rinse, SV.cap, SV.charge, SV.blue, SV.spill > 0]; if (uk !== uiK) { uiK = uk; if (dt) syncUi(); }
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = m !== 'net' && m !== 'ice'; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = CHART[S.mode]; if (c && !$(c[1]).closest('.ar-panel').hidden) c[0]($(c[1])); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const c = CHART[S.mode]; if (c) c[0](hudCv, true); }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('wc', 'all');
const TABS = { net: ['net'], fresh: ['tank', 'tap'], wc: ['wc', 'rec'], drain: ['drain', 'serv', 'ice'] }, FIRST = { net: 'net', fresh: 'tank', wc: 'wc', drain: 'drain' };
Rahmen.init({ onTab: n => { if (TABS[n] && !TABS[n].includes(S.mode)) { S.play = true; setMode(FIRST[n]); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.WATER3D = { S, R, B, get st() { return { TA, HE, FS, RC, DR, SV, IC, NT }; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
