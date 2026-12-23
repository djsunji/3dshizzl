// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, simT = 0;
const SP = R.newSpot(), GA = R.newGas(), BT = R.newBot(), HA = { m: 1, p: 125, sq: false, pin: true }, SM = { d: 0 }; let SY = R.newSys(1), LR0 = null, LG = null, CG = { t: 0 }, LA = R.lav(0), scr = [];
const TR = { spot: [], gas: [], sys: [] }; let CV = [R.cargo({ b2: true, vent: false })], cvK = 'true_false';
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { eng: makeEngine, spot: makeSpot, loop: makeLoop, gas: makeGasLoop, logic: makeLogic, smoke: makeSmoke, lav: makeLav, bot: makeBottle, hand: makeHand, sys: makeSystem, cargo: makeCargo };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { eng: [4, -5.2, 20, 12], spot: [0, -4.6, 20, 9], loop: [0, -4.4, 20, 9], gas: [-1, -4.3, 20, 9], logic: [0, -4.8, 21, 9], smoke: [0, -5.1, 22, 9], lav: [0, -5.2, 15, 10], bot: [1.4, -5.4, 18, 9], hand: [0.5, -5.2, 11, 8], sys: [0, -5.2, 24, 10], cargo: [0, -4.8, 22, 11] };
function setMode(m, view) {
  S.mode = m; part(m); for (const k in B) B[k].g.visible = k === m; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  buildViews(); place(0); snap = performance.now() + 600; go(view || 'all'); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  eng: [['all', 'Whole engine', 'Engine'], ['fan', 'Fan compartment', 'Fan'], ['core', 'Core compartment', 'Core'], ['bottles', 'Bottles', 'Bottles']],
  spot: [['all', 'Both detectors', 'Both'], ['bi', 'Thermal switch', 'Switch'], ['tc', 'Thermocouple', 'Couple']],
  loop: [['all', 'Loop and control unit', 'All'], ['core', 'Inside the tube', 'Core']],
  gas: [['all', 'Whole detector', 'All'], ['tube', 'Sensor tube', 'Tube'], ['head', 'Responder', 'Head']],
  logic: [['all', 'Both loops', 'All'], ['gate', 'Logic and warning', 'Logic']],
  smoke: [['all', 'Both detectors', 'Both'], ['photo', 'Light', 'Light'], ['ion', 'Ionisation', 'Ions']],
  lav: [['all', 'Whole lavatory', 'All'], ['bin', 'Waste bin', 'Bin'], ['tip', 'Fusible tips', 'Tips'], ['det', 'Smoke detector', 'Detector']],
  bot: [['all', 'Whole bottle', 'Bottle'], ['head', 'Discharge head', 'Head'], ['relief', 'Relief and discs', 'Discs']],
  hand: [['all', 'Whole extinguisher', 'All'], ['valve', 'Valve', 'Valve']],
  sys: [['all', 'Whole system', 'All'], ['bottles', 'Bottles and valves', 'Bottles'], ['nac', 'Burning engine', 'Engine']],
  cargo: [['all', 'Hold and bottles', 'All'], ['bottles', 'Bottles and regulator', 'Bottles'], ['fire', 'Burning container', 'Fire']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
// Etwas von der Seite: so sieht man die Tiefe der Gehäuse
const tilt = (id, x, y, z) => [x - ({ eng: 0, sys: 0.05, cargo: 0.12, logic: 0.12, lav: 0.2 }[S.mode] === undefined ? 0.26 : { eng: 0, sys: 0.05, cargo: 0.12, logic: 0.12, lav: 0.2 }[S.mode]), y + 0.04, z];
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
    eng: { all: () => P(3.7, 0.4, 0, -0.45, 0.32, 1, 14.4, 9.6), fan: () => P(1.4, -0.3, 1.5, -0.35, 0.12, 1, 6.6, 7.6), core: () => P(6.0, 0.2, 1, 0.1, 0.22, 1, 6.8, 5.0), bottles: () => P(5.2, 3.5, 0, -0.1, 0.35, 1, 7.4, 4.2) },
    spot: { all: () => P(0.1, 0.1, 0, 0.12, 0.12, 1, 17.6, 9.4), bi: () => P(-4.3, 0.8, 0, 0.12, 0.14, 1, 8.4, 7.4), tc: () => P(3.7, 0.9, 0, 0.12, 0.14, 1, 7.4, 7.6) },
    loop: { all: () => P(0, 0.7, 0, 0.16, 0.14, 1, 17.4, 10.6), core: () => P(0.4, -0.3, 0, 0.2, 0.2, 1, 7.0, 4.2) },
    gas: { all: () => P(-0.4, 0.8, 0, 0.14, 0.12, 1, 18.2, 10.8), tube: () => P(-4.4, 0.7, 0, 0.16, 0.18, 1, 6.6, 4.6), head: () => P(4.4, 0.9, 0, 0.12, 0.14, 1, 9.4, 10.0) },
    logic: { all: () => P(0.1, 0, 0, 0.12, 0.1, 1, 18.6, 9.8), gate: () => P(4.4, -0.4, 0, 0.12, 0.1, 1, 9.0, 7.0) },
    smoke: { all: () => P(0, 0.2, 0, 0.2, 0.12, 1, 18.6, 10.2), photo: () => P(-4.7, 0.5, 0, 0.2, 0.14, 1, 8.8, 8.4), ion: () => P(4.9, 0.7, 0, 0.2, 0.14, 1, 8.8, 7.6) },
    lav: { all: () => P(0.2, 1.1, -1, 0.0, 0.12, 1, 11.4, 13.4), bin: () => P(1.3, -1.2, -1, 0.1, 0.2, 1, 7.6, 7.6), tip: () => P(1.7, 0.7, -0.3, 0.1, 0.1, 1, 6.2, 4.6), det: () => P(2.4, 6.3, -1.2, 0.1, -0.12, 1, 5.4, 3.6) },
    bot: { all: () => P(0.9, 0.1, 0, 0.14, 0.12, 1, 15.6, 11.6), head: () => P(0.5, -2.3, 0, 0.16, 0.2, 1, 6.2, 4.4), relief: () => P(4.4, 1.6, 0, 0.14, 0.14, 1, 7.4, 5.8) },
    hand: { all: () => P(0.5, -0.6, 0, 0.16, 0.12, 1, 9.0, 11.2), valve: () => P(0.1, 2.5, 0, 0.16, 0.16, 1, 4.4, 3.4) },
    sys: { all: () => P(0, 0.3, 0, 0.05, 0.08, 1, 20.6, 11.0), bottles: () => P(0, 1.7, 0, 0.05, 0.12, 1, 9.0, 7.0), nac: () => P(SY.eng === 2 ? 6.6 : -6.6, -0.3, 0, 0.05, 0.08, 1, 7.4, 7.2) },
    cargo: { all: () => P(0, 0.7, -1, 0.1, 0.14, 1, 18.0, 11.4), bottles: () => P(0, 3.2, 0, 0.12, 0.1, 1, 13.6, 6.0), fire: () => P(-4.4, -1.7, -1, 0.3, 0.12, 1, 7.6, 6.4) },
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
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, KC = { hi: '#e23a2c', lo: '#2b7de0', n2: '#0f8f56', st: '#6b7784', ye: '#b98518', pk: '#c2185b' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
const E3 = (s, r, h) => { const p = P3(s, r, h).multiplyScalar(3); return [p.x, p.y, p.z]; };
L0('eng', [], 'Loop A', '', '#ffb21a', E3(0.12, 1.12, 8.2), 1); L0('eng', [], 'Loop B', '', '#29b6f6', E3(2.58, 0.7, 7.6), 1); L0('eng', [], 'Fire bottles', 'in the pylon', KC.st, [6.1, 4.8, 0], 1); L0('eng', ['all', 'fan'], 'Fan compartment', 'gearbox, pumps, oil', KC.ye, E3(0.55, 1.2, 9.6), 2, () => S.zone === 'zones'); L0('eng', ['all', 'core'], 'Core compartment', 'hot casing', KC.hi, E3(2.0, 0.75, 9.6), 2, () => S.zone === 'zones'); L0('eng', ['all', 'bottles'], 'Discharge lines', '', '#c27a48', [3.4, 3.3, 0.3], 2);
L0('spot', ['all', 'bi'], 'Two metals', 'one expands more', KC.ye, [-4.9, 0.05, 0.1], 1); L0('spot', ['all', 'bi'], 'Contact', '', '#c27a48', [-3.28, 0.85, 0.1], 1); L0('spot', ['all', 'tc'], 'Hot junction', 'bare wire in the air', KC.hi, [3.2, -1.7, 0.2], 1); L0('spot', ['all', 'tc'], 'Reference junction', 'packed in insulation', KC.st, [3.2, 1.3, 0.2], 1); L0('spot', ['tc'], 'Two different metals', '', KC.ye, [3.2, -0.45, 0.2], 2);
L0('loop', [], 'Inconel tube', 'outer conductor', KC.st, [-3.2, 1.12, 0.1], 1); L0('loop', [], 'Centre wire', '', KC.st, [-1.9, 0.15, 0.2], 1, () => S.lf !== 'cut'); L0('loop', [], 'Core', 'insulates when cold', KC.ye, [2.0, -0.35, 0.1], 1); L0('loop', ['all'], 'Rubber clamp', 'stops vibration', '#23262b', [4.4, 1.35, 0.1], 3); L0('loop', ['all'], 'Control unit', '', KC.st, [0, 5.5, -0.5], 2); L0('loop', [], 'Broken wire', '', KC.hi, [-3.0, 0.35, 0.2], 1, () => S.lf === 'cut'); L0('loop', [], 'Short circuit', 'tube touches the wire', KC.hi, [2.7, 1.1, 0.2], 1, () => S.lf === 'short');
L0('gas', [], 'Helium', 'green dots', KC.n2, [-7.0, 1.85, 0.1], 1); L0('gas', [], 'Titanium core', 'loaded with hydrogen', KC.st, [-2.6, 1.55, 0.2], 1); L0('gas', [], 'Hydrogen', 'pink dots', KC.pk, [-4.4, 1.95, 0.2], 1, () => GA.h2 > 0.1); L0('gas', ['all', 'head'], 'Alarm switch', 'closes at high pressure', KC.hi, () => V(4.7, 2.15, 0.1), 1); L0('gas', ['all', 'head'], 'Integrity switch', 'held closed by the helium', KC.n2, () => V(4.7, -0.85, 0.1), 1); L0('gas', ['head'], 'Diaphragm', '', KC.ye, [3.7, 0.65, 0.2], 2); L0('gas', ['all', 'tube'], 'Leak', '', KC.hi, [-5.8, 2.2, 0.2], 1, () => S.gs === 'leak');
L0('logic', [], 'AND gate', 'needs both loops', KC.st, [1.8, 1.3, 0.3], 1); L0('logic', [], 'Fire pushbutton', '', KC.hi, [6.6, 2.3, 0.3], 1); L0('logic', [], 'Fire bell', '', KC.ye, [6.6, -1.75, 0.3], 2); L0('logic', ['all'], 'Control unit', '', KC.st, [-2.7, 3.0, 0.3], 3);
L0('smoke', ['all', 'photo'], 'Light source', '', KC.ye, [-7.9, 0.9, 0.2], 1); L0('smoke', ['all', 'photo'], 'Light trap', 'swallows the beam', KC.st, [-1.7, 1.0, 0.2], 1); L0('smoke', ['all', 'photo'], 'Photocell', 'normally in the dark', KC.lo, [-4.7, -1.9, 0.2], 1); L0('smoke', ['all', 'ion'], 'Radioactive source', 'ionises the air', KC.n2, [4.7, -0.8, 0.1], 1); L0('smoke', ['all', 'ion'], 'Plates', 'under voltage', KC.hi, [6.6, 1.35, 0.1], 1); L0('smoke', ['ion'], 'Ions', 'carry a small current', '#ff6a5a', [3.0, 0.25, 0.2], 2);
L0('lav', ['all', 'det'], 'Smoke detector', '', KC.hi, [2.9, 6.5, -0.8], 1); L0('lav', ['all', 'bin'], 'Waste bin', '', KC.st, [-1.4, 0.75, -0.1], 1); L0('lav', ['all', 'bin', 'tip'], 'Extinguisher', '', KC.lo, [4.1, 1.95, -0.1], 1); L0('lav', ['all', 'bin', 'tip'], 'Fusible tip', 'melts at about 79 °C', KC.ye, [1.55, 0.35, -0.1], 1); L0('lav', ['tip', 'bin'], 'Temperature strip', 'dots turn black', KC.st, [0.6, 0.85, -2.3], 2); L0('lav', ['all'], 'Waste flap', '', KC.st, [0.6, 3.1, -0.9], 3);
L0('bot', ['all'], 'Nitrogen', 'pushes the agent out', KC.n2, [0.1, 2.8, 0.1], 1); L0('bot', ['all'], 'Halon 1301', 'liquid', KC.lo, [0.1, 0.4, 0.1], 1); L0('bot', ['all', 'head'], 'Squib', 'explosive cartridge', KC.hi, () => V(-1.6, B.bot.yb - 0.75, 0.1), 1); L0('bot', ['all', 'head'], 'Frangible disc', '', KC.ye, () => V(0.1, B.bot.yb - 0.72, 0.2), 1); L0('bot', ['head'], 'Strainer', 'catches the fragments', KC.st, () => V(1.1, B.bot.yo + 0.45, 0.1), 2); L0('bot', ['all', 'relief'], 'Fusible plug', 'melts when too hot', '#d8542a', () => V(2.6, B.bot.yr + 0.55, 0.1), 1); L0('bot', ['all', 'relief'], 'Red disc', 'thermal discharge', KC.hi, () => V(6.6, B.bot.yr + 0.5, 0.2), 1); L0('bot', ['all', 'relief'], 'Yellow disc', 'fired by the crew', KC.ye, () => V(6.6, B.bot.yy + 0.4, 0.2), 1); L0('bot', ['all'], 'Pressure gauge', '', KC.st, [-3.6, 5.7, 0.1], 2); L0('bot', ['all'], 'To the engine', '', KC.st, () => V(4.6, B.bot.yo + 0.6, 0.1), 3);
L0('hand', ['all'], 'Halon 1211', 'liquid', KC.lo, () => V(-0.7, B.hand.ly - 0.6, 0.1), 1); L0('hand', ['all'], 'Nitrogen', '', KC.n2, () => V(-0.7, B.hand.ly + 0.6, 0.1), 2); L0('hand', ['all'], 'Dip tube', '', KC.st, [0.2, -1.8, 0.2], 1); L0('hand', [], 'Safety pin', '', KC.hi, [-0.95, 3.3, 0.6], 1, () => S.pin); L0('hand', [], 'Lever', '', KC.st, [-1.9, 3.75, 0.1], 2); L0('hand', [], 'Valve', '', KC.ye, [0.1, 2.3, 0.4], 1); L0('hand', ['all'], 'Gauge', '', KC.n2, [-0.6, 2.7, 1.1], 3);
L0('sys', [], 'Two heads', 'one for each engine', KC.ye, [-1.75, 1.65, 0.3], 1); L0('sys', [], 'Check valves', 'guard the empty bottle', '#b98518', () => V(...B.sys.cv[3].position.toArray()).add(V(0.3, 0.25, 0.2)), 1); L0('sys', ['all', 'nac'], 'Loops', '', KC.st, () => V((SY.eng === 2 ? 1 : -1) * 6.9 - 1.5, 0.6, 0), 2); L0('sys', ['all', 'nac'], 'Nozzles', '', '#c27a48', () => V((SY.eng === 2 ? 1 : -1) * 6.9 + 1.3, 1.2, 0), 2); L0('sys', ['all'], 'Fire panel', '', KC.st, [0, -1.95, 0.2], 3);
L0('cargo', ['all', 'bottles'], 'Flow regulator', 'a tiny hole', KC.ye, () => V(B.cargo.xR, B.cargo.yR + 0.6, 0.1), 1); L0('cargo', ['all', 'fire'], 'Smoke detectors', '', KC.hi, [-4.4, 0.2, -0.9], 1); L0('cargo', ['all'], 'Nozzles', '', '#c27a48', [6.2, 0.4, -0.4], 2); L0('cargo', ['all', 'fire'], 'Smouldering container', '', KC.hi, [-5.2, -2.2, -0.2], 1); L0('cargo', ['bottles'], 'Fast bottle', 'about one minute', KC.lo, [-4.6, 3.4, 0.2], 1); L0('cargo', ['bottles'], 'Slow bottle', 'lasts for hours', KC.lo, [4.2, 3.3, 0.2], 1);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const LN = { ok: 'normal', fire: 'hot', fault: 'fault' }, con = c => f1(c) + ' %', hm = m => m < 60 ? Math.round(m) + ' min' : Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0') + ' min';
function hudHtml() {
  const m = S.mode;
  if (m === 'eng') return row('Fire zones', '2') + row('Loops', '2 (A and B)') + row('Bottles', '2') + row('Warning', S.zone === 'fire' ? 'FIRE' : 'none', S.zone === 'fire');
  if (m === 'spot') return row('Air at the detector', degC(SP.air), SP.air > 400) + row('Switch', degC(SP.bi)) + row('Contacts', SP.closed ? 'closed' : 'open', SP.closed) + row('Junction difference', fmt(SP.hot - SP.ref) + ' °C') + row('Current', f1(SP.ma) + ' mA', SP.relay);
  if (m === 'loop') return row('Heated part', degC(S.lt), S.lt > 200) + row('Heated length', pc(S.ll)) + row('Resistance', ohm(LR0.r), LR0.r <= 100) + row('Capacitance', '× ' + f1(LR0.cap), LR0.cap > 3) + row('Warning', LR0.fire ? 'FIRE' : LR0.fault ? 'FAULT' : 'none', LR0.fire || LR0.fault) + row('Fire test', LR0.open ? 'fails' : 'passes', LR0.open);
  if (m === 'gas') return row('Whole tube', degC(GA.all)) + row('At one spot', degC(GA.spot), GA.spot > 420) + row('Gas pressure', pc(GA.p), GA.fire || GA.fault) + row('Alarm switch', GA.fire ? 'closed' : 'open', GA.fire) + row('Integrity switch', GA.fault ? 'open' : 'closed', GA.fault);
  if (m === 'logic') return row('Loop A', LN[S.la], S.la !== 'ok') + row('Loop B', LN[S.lb], S.lb !== 'ok') + row('Logic', { degraded: 'one loop', single: 'one loop', inop: 'off' }[LG.why] || 'AND') + row('Fire warning', LG.fire ? 'YES' : 'no', LG.fire);
  if (m === 'smoke') { const r = R.smoke(S.sk, SM.d); return row('In the air', SM.d < 0.02 ? 'clean' : R.SM[S.sk].n.toLowerCase()) + row('Density', pc(SM.d)) + row('Light detector', pc(r.ph) + ' light', r.phA) + row('Ion detector', pc(r.io) + ' current', r.ioA); }
  if (m === 'lav') return row('Time', fmt(LA.t) + ' s') + row('Fusible tip', LA.open ? 'melted' : degC(LA.tip), LA.open) + row('Agent left', pc(LA.m)) + row('Smoke warning', LA.al ? 'ON' : 'off', LA.al);
  if (m === 'bot') return row('Temperature', degC(BT.T), BT.T > 70) + row('Pressure', psi(BT.p), BT.low) + row('Agent left', pc(BT.m), BT.m < 0.5) + row('Red disc', BT.red ? 'gone' : 'in place', BT.red) + row('Yellow disc', BT.yel ? 'gone' : 'in place', BT.yel) + (BT.how === 'squib' && BT.t < 3 ? row('Since firing', f1(BT.t) + ' s') : '');
  if (m === 'hand') return row('Safety pin', S.pin ? 'in place' : 'pulled', !S.pin) + row('Valve', S.sq && !S.pin ? 'open' : 'closed') + row('Pressure', psi(HA.p), HA.p < 60) + row('Agent left', pc(HA.m), HA.m < 0.1);
  if (m === 'sys') return row('Engine speed (N1)', pc(SY.n)) + row('Agent in cowling', con(SY.c), SY.c >= 6) + row('Highest so far', con(SY.best)) + row('Bottles', SY.m.map(x => x > 0.3 ? 'full' : 'empty').join(' · ')) + row('Fire', SY.out ? SY.fire > 0 ? 'dying' : 'out' : 'burning', !SY.out);
  return row('Time', S.ct ? hm(S.ct) : 'not fired') + row('Agent in the hold', con(CG.c), CG.c < 3) + row('Bottle 1', CG.m1 > 0.02 ? pc(CG.m1) : 'empty') + row('Bottle 2', S.cb2 ? CG.m2 > 0.02 ? pc(CG.m2) : 'empty' : 'not fired') + row('Protected for', hm(CV[0].end));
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
function drawSpot(cvs, small) { const A = TR.spot, q = axes(cvs, small, 0, 700, [0, 200, 400, 600], [[0, '0 s'], [0.5, '25 s'], [1, '50 s']], '°C'); limit(q, R.SP.on, '#b98518'); note(q, small, 0.6, R.SP.on, 'switch closes', '#b98518'); for (const [k, c] of [[1, '#e23a2c'], [2, '#2b7de0']]) if (A.length > 1) line(q.g, A.length - 1, u => q.X(A[Math.round(u * (A.length - 1))][0] / 50), u => q.Y(A[Math.round(u * (A.length - 1))][k]), c, 4); note(q, small, 0.02, 640, 'hot junction', '#e23a2c'); if (!small) { q.g.fillStyle = '#2b7de0'; q.g.fillText('reference junction', q.X(0.22), q.Y(640) - 7); } }
function drawLoop(cvs, small) { const q = axes(cvs, small, 0, 6, [0, 1, 2, 3, 4, 5, 6], small ? [[0, '0'], [1, '450 °C']] : [[0, '0'], [0.333, '150'], [0.667, '300'], [1, '450 °C']], 'Resistance', ['1 Ω', '10', '100', '1 k', '10 k', '100 k', '1 M']); limit(q, 2); note(q, small, 0.02, 2, 'fire below 100 Ω', '#d6362c'); const f = (ty, T, len) => Math.log10(Math.max(1, R.loop({ type: ty, T, len, fault: S.lf, chk: S.chk }).r)), l = (ty, len, c, w, d) => line(q.g, 240, q.X, u => q.Y(f(ty, u * 450, len)), c, w, d), c = S.ty === 'salt' ? '#d97706' : '#7c3aed'; if (!small) { l(S.ty, 1, c, 1.6, [6, 5]); l(S.ty, 0.05, c, 1.6, [2, 5]); } l(S.ty, S.ll, c, 4); dot(q.g, q.X(S.lt / 450), q.Y(f(S.ty, S.lt, S.ll)), c, small ? 10 : 8); }
function drawGas(cvs, small) { const A = TR.gas, N = 200, q = axes(cvs, small, 0, 2.5, [0, 0.5, 1, 1.5, 2, 2.5], [[0, '20 s ago'], [1, 'now']], 'Pressure, 1 = at 20 °C', ['0', '0.5', '1', '1.5', '2', '2.5']); limit(q, R.GA.alarm); limit(q, R.GA.integ, '#b98518'); note(q, small, 0.02, R.GA.alarm, 'fire above', '#d6362c'); note(q, small, 0.02, R.GA.integ, 'fault below', '#b98518'); const n = A.length; if (n > 1) line(q.g, n - 1, u => q.X(1 - (1 - u) * (n - 1) / N), u => q.Y(A[Math.round(u * (n - 1))]), '#0f8f56', 4); dot(q.g, q.X(1), q.Y(GA.p), '#0f8f56', small ? 9 : 7); }
function drawBot(cvs, small) { const a = -40, b = 100, q = axes(cvs, small, 0, 1500, [0, 300, 600, 900, 1200, 1500], small ? [[0, '−40'], [1, '100 °C']] : [[0, '−40'], [0.286, '0'], [0.571, '40'], [1, '100 °C']], 'psi'); limit(q, R.BO.min, '#b98518'); note(q, small, 0.55, R.BO.min, 'low pressure warning', '#b98518'); line(q.g, 100, q.X, u => q.Y(R.pBot(lerp(a, b, u))), '#0f8f56', 4); note(q, small, 0.28, 760, 'full bottle', '#0f8f56'); dot(q.g, q.X(clamp((BT.T - a) / (b - a), 0, 1)), q.Y(BT.p), BT.low ? '#d6362c' : '#0f8f56', small ? 10 : 8); }
function drawSys(cvs, small) { const A = TR.sys, W = 45, t0 = Math.max(0, SY.t - W), q = axes(cvs, small, 0, 15, [0, 3, 6, 9, 12, 15], [[0, fmt(t0) + ' s'], [1, fmt(t0 + W) + ' s']], '% agent in the cowling'); limit(q, 6); note(q, small, 0.02, 6, 'needed: 6 % for half a second', '#d6362c'); const L = A.filter(p => p[0] >= t0); if (L.length > 1) line(q.g, L.length - 1, u => q.X((L[Math.round(u * (L.length - 1))][0] - t0) / W), u => q.Y(L[Math.round(u * (L.length - 1))][1]), '#2b7de0', 4); dot(q.g, q.X((SY.t - t0) / W), q.Y(SY.c), '#2b7de0', small ? 9 : 7); }
function drawCargo(cvs, small) { const E = R.CA.end, q = axes(cvs, small, 0, 8, [0, 2, 4, 6, 8], small ? [[0, '0'], [1, '4 h']] : [[0, '0'], [0.25, '1 h'], [0.5, '2 h'], [0.75, '3 h'], [1, '4 h']], '% agent in the hold'); limit(q, 3); note(q, small, 0.7, 3, 'needed: 3 %', '#d6362c'); const A = CV[0].C; line(q.g, 480, q.X, u => q.Y(R.at(A, u * E)), '#2b7de0', 4); dot(q.g, q.X(S.ct / E), q.Y(CG.c), CG.c < 3 ? '#d6362c' : '#2b7de0', small ? 10 : 8); }
function drawLav(cvs, small) { const E = R.LV.end, q = axes(cvs, small, 0, 120, [0, 30, 60, 90, 120], [[0, '0 s'], [0.5, '20 s'], [1, '40 s']], '°C at the fusible tip'); limit(q, R.LV.melt); note(q, small, 0.62, R.LV.melt, 'tip melts', '#d6362c'); line(q.g, 200, q.X, u => q.Y(R.lav(u * E).tip), '#d97706', 4); dot(q.g, q.X(LA.t / E), q.Y(LA.tip), '#d97706', small ? 10 : 8); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '', s = '', b = '', y = '';
  if (m === 'spot') h = SP.closed && SP.relay ? bad('Both detectors warn.') + ' The thermocouple was first: it does not have to wait until the case is hot.' : SP.closed ? 'The switch has reached <b>230 °C</b> and warns. ' + (S.sc === 'slow' ? 'The thermocouple stays silent: both junctions warmed up together.' : 'The junctions of the thermocouple have almost the same temperature again.') : SP.relay ? bad('The thermocouple warns.') + ' One junction is much hotter than the other.' : S.sc === 'cold' ? 'Normal temperature. The contacts are open and both junctions are equally warm.' : 'Getting warmer. No warning yet.';
  else if (m === 'loop') h = LR0.fire ? bad(S.lf === 'short' && S.lt < 180 ? 'False fire warning.' : 'Fire warning.') + (S.lf === 'short' && S.lt < 180 ? ' The unit only looks at the resistance and mistakes the short circuit for a fire.' : ` The resistance has fallen to ${ohm(LR0.r)}.`) : LR0.fault ? '<b>Fault, no fire.</b> The resistance is gone, but the capacitance has not risen. So it must be a short circuit.' : S.lf === 'cut' ? good('Still working.') + ' The loop is fed from both ends. Only the test finds the break.' : `The core still insulates. With this length it would warn at about <b>${degC(R.trip(S.ty, S.ll))}</b>.`;
  else if (m === 'gas') h = GA.fault ? bad('Fault.') + ' The helium has gone. The integrity switch has opened.' : GA.fire ? bad('Fire warning.') + (S.gs === 'spot' ? ' The hydrogen from one short hot piece has raised the pressure.' : ' The whole tube is hot, and the helium has expanded.') : S.gs === 'cold' ? good('No false fault.') + ' At −50 °C the pressure is low, but still enough for the integrity switch.' : good('Normal.') + ' The helium holds the integrity switch closed. The alarm switch is open.';
  else if (m === 'logic') h = { none: good('No fire.') + ' Both loops work.', one: 'One loop is hot, the other is not. ' + good('No warning.'), both: bad('Fire.') + ' Both loops agree.', degraded: 'One loop has failed. The system goes on with the other one.', single: bad('Fire.') + ' The failed loop is ignored, the good one is enough.', inop: 'Both loops failed one after the other: ' + bad('no detection.'), burnt: bad('Fire.') + ' Both loops were lost within 5 seconds. A flame has probably burnt through them.' }[LG.why];
  if (m === 'smoke') { const r = R.smoke(S.sk, SM.d); s = SM.d < 0.03 ? good('Clean air.') + ' The photocell sees nothing, the ion current flows.' : r.phA && r.ioA ? (S.sk === 'dust' || S.sk === 'dew' ? bad('False alarm on both.') : bad('Both warn.')) : r.phA ? 'Only the <b>light detector</b> warns. Large particles scatter much light.' : r.ioA ? 'Only the <b>ionisation detector</b> warns. Many tiny particles catch the ions.' : 'Not enough for a warning yet.'; }
  else if (m === 'lav') s = LA.t < R.LV.on ? 'A cigarette end falls into the bin.' : LA.open ? LA.fire > 0.05 ? good('The tip has melted.') + ' The agent floods the bin without anyone doing anything.' : good('The fire is out.') + ' The black dots show later that it was hot here.' : LA.al ? bad('Smoke warning.') + ' The tip gets hotter.' : 'The paper burns. The smoke rises to the detector.';
  if (m === 'bot') b = BT.how === 'squib' ? BT.m > 0.02 ? '<b>Slow motion.</b> The cartridge has broken the disc. The nitrogen drives the agent out.' : 'Empty after about one second. The <b>yellow disc</b> is gone, the DISCH light is on.' : BT.how === 'relief' ? bad('Overheated.') + ' The plug has melted, the agent went overboard. The <b>red disc</b> is gone.' : BT.how === 'leak' ? bad('Leak.') + ' The pressure is lost, but both discs are in place. Only gauge and light show it.' : `Full. At ${degC(BT.T)} the gauge must show about <b>${psi(R.pBot(BT.T))}</b>.`;
  else if (m === 'hand') b = S.pin ? 'The pin blocks the lever.' : HA.m < 0.01 ? 'Empty after about ten seconds.' : S.sq ? 'The valve is open. The pressure pushes the liquid up the tube.' : good('Ready.') + ' Squeeze the lever, aim at the base of the fire.';
  if (m === 'sys') y = SY.out ? good('The fire is out.') + ` The agent reached ${con(SY.best)}.` : !SY.hand ? bad('Engine ' + SY.eng + ' burns.') + ' The squibs have no power until the fire pushbutton is pressed.' : SY.sh.every(q => q < 0) ? `Fuel is cut and the engine runs down: N1 ${pc(SY.n)}. ` + (SY.n < 0.25 ? good('Good moment for agent 1.') : 'Too much air still blows through the cowling.') : SY.c > 0.5 ? 'The agent spreads in the cowling.' : bad('Still burning.') + ` Only ${con(SY.best)} was reached, or not for long enough. ` + (SY.sh.some(q => q < 0) ? 'Use the other bottle.' : 'Both bottles are empty.');
  else if (m === 'cargo') y = S.ct <= 0 ? bad('Cargo smoke.') + ' No agent yet.' : CG.c >= 3 ? good(con(CG.c) + ' in the hold.') + ` The fire is held down. Protection for <b>${hm(CV[0].end)}</b>.` : S.ct < 3 ? 'Bottle 1 empties within about a minute.' : bad('Below 3 %.') + ' The fire can flare up again.';
  else if (m === 'eng') y = { zones: 'Two compartments where fuel or oil can meet hot parts.', loops: 'Two loops run side by side through both compartments.', fire: bad('Fire below the gearbox.') + ' Both loops get hot.', agent: 'The agent goes into the space <b>around</b> the engine, not into the engine.' }[S.zone];
  for (const [id, t] of [['h', h], ['s', s], ['b', b], ['y', y]]) { const e = $('#' + id + 'Out'); if (t) setHtml(e, t); e.hidden = !t; }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'spot') c = SP.closed || SP.relay ? ['red', 'Fire warning', SP.closed && SP.relay ? 'Both' : SP.relay ? 'Thermocouple' : 'Thermal switch'] : null; else if (m === 'loop') c = LR0.fire ? S.lf === 'short' && S.lt < 180 ? ['amber', 'Short circuit', 'False warning'] : ['red', 'Fire warning', ohm(LR0.r)] : LR0.fault ? ['amber', 'Loop fault', 'No fire'] : null;
  else if (m === 'gas') c = GA.fire ? ['red', 'Fire warning', S.gs === 'spot' ? 'Local flame' : 'Whole tube hot'] : GA.fault ? ['amber', 'Loop fault', 'Gas lost'] : null; else if (m === 'logic') c = LG.fire ? ['red', 'Fire warning', LG.why === 'both' ? 'Both loops' : LG.why === 'burnt' ? 'Both lost in 5 s' : 'Good loop only'] : LG.why === 'one' ? ['green', 'One loop hot', 'No warning'] : LG.why === 'inop' ? ['amber', 'Both loops', 'Out of order'] : null;
  else if (m === 'smoke') { const r = R.smoke(S.sk, SM.d), f = S.sk === 'dust' || S.sk === 'dew'; c = r.phA || r.ioA ? [f ? 'amber' : 'red', f ? 'False alarm' : 'Smoke warning', r.phA && r.ioA ? 'Both' : r.phA ? 'Light' : 'Ionisation'] : null; } else if (m === 'lav') c = LA.open ? ['green', 'Extinguisher', LA.fire > 0.05 ? 'Discharging' : 'Fire out'] : LA.al ? ['red', 'Smoke', 'Lavatory'] : null;
  else if (m === 'bot') c = BT.how === 'squib' ? BT.m > 0.02 ? ['blue', 'Slow motion', f1(BT.t) + ' s'] : ['amber', 'Bottle empty', 'Yellow disc gone'] : BT.how === 'relief' ? ['red', 'Too hot', 'Red disc gone'] : BT.how === 'leak' && BT.low ? ['amber', 'Low pressure', 'Discs in place'] : null; else if (m === 'sys') c = SY.out ? ['green', 'Engine ' + SY.eng, 'Fire out'] : SY.hand && SY.sh.every(q => q < 0) ? ['amber', 'Engine runs down', pc(SY.n)] : ['red', 'Engine ' + SY.eng, 'Fire']; else if (m === 'cargo') c = S.ct <= 0 ? ['red', 'Cargo smoke', 'Not fired'] : CG.c >= 3 ? ['green', hm(S.ct), con(CG.c)] : S.ct > 3 ? ['red', hm(S.ct), 'Below 3 %'] : ['amber', 'Bottle 1', con(CG.c)]; else if (m === 'eng') c = S.zone === 'fire' ? ['red', 'Engine', 'Fire'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const newRun = m => { if (m === 'spot') { Object.assign(SP, R.newSpot()); TR.spot.length = 0; } else if (m === 'gas') { Object.assign(GA, R.newGas()); TR.gas.length = 0; } else if (m === 'bot') Object.assign(BT, R.newBot()); else if (m === 'sys') { SY = R.newSys(SY.eng); TR.sys.length = 0; scr = []; } else if (m === 'hand') { HA.m = 1; S.pin = true; S.sq = false; } };
const SCR = { right: [[2, 'pb'], [12, 'ag1']], early: [[2, 'pb'], [3, 'ag1']], early2: [[2, 'pb'], [2.6, 'ag1'], [32.6, 'ag2']] };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) setMode(m, w); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) setMode(v); } else if (k === 'zone') { to('eng'); S.zone = v; if (B.eng) B.eng.ta = 0; }
  else if (k === 'sc') { to('spot'); S.sc = v; newRun('spot'); }
  else if (k === 'ty') { to('loop'); S.ty = v; } else if (k === 'lt') { to('loop'); S.lt = +v; } else if (k === 'll') { to('loop'); S.ll = +v; } else if (k === 'lf') { to('loop'); S.lf = v; } else if (k === 'chk') { to('loop'); S.chk = v; } else if (k === 'lo') { const [ty, t, l] = v.split('/'); to('loop'); S.ty = ty; S.lt = +t; S.ll = +l; }
  else if (k === 'gs') { to('gas'); if (S.gs === 'leak' && v !== 'leak') GA.he = 1; S.gs = v; } else if (k === 'lg') { const [a, b, q] = v.split('/'); to('logic'); S.la = a; S.lb = b; S.lq = q === 'q'; }
  else if (k === 'sk') { to('smoke'); S.sk = v; if (S.sd < 0.2) S.sd = 0.75; SM.d = Math.min(SM.d, 0.1); } else if (k === 'sd') { to('smoke'); S.sd = +v; } else if (k === 'sm') { const [a, d] = v.split('/'); to('smoke'); S.sk = a; S.sd = +d; }
  else if (k === 'lav') { to('lav'); if (v === 'go') { S.lvt = 0; S.lgo = true; } else { S.lvt = +v; S.lgo = false; } }
  else if (k === 'bot') { to('bot'); if (v === 'new') { newRun('bot'); S.bT = 21; } else if (v === 'fire') { newRun('bot'); S.bT = 21; BT.how = 'squib'; BT.t = 0; } else if (v === 'hot') { newRun('bot'); S.bT = 120; } else if (v === 'leak') { newRun('bot'); S.bT = 21; BT.how = 'leak'; BT.t = 0; } } else if (k === 'bt') { to('bot'); if (BT.how) newRun('bot'); S.bT = +v; }
  else if (k === 'hand') { to('hand'); if (v === 'pin') S.pin = false; else if (v === 'sq') { S.pin = false; if (HA.m < 0.05) HA.m = 1; S.sq = true; } else if (v === 'off') S.sq = false; else newRun('hand'); }
  else if (k === 'sys') { to('sys'); if (v === 'e1' || v === 'e2') { SY.eng = v === 'e1' ? 1 : 2; newRun('sys'); if (S.view === 'nac') go('nac'); } else if (SCR[v]) { newRun('sys'); scr = SCR[v].slice(); } else { scr = []; R.sysAct(SY, v); } }
  else if (k === 'cg') { to('cargo'); if (v === 'go') { S.ct = 0.01; S.cgo = true; } else { S.ct = +v; S.cgo = false; } } else if (k === 'b2') { to('cargo'); S.cb2 = v === '1'; } else if (k === 'vent') { to('cargo'); S.vent = v === '1'; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), on = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'zone': return S.zone === v; case 'sc': return S.sc === v; case 'ty': return S.ty === v; case 'lt': return S.lt === +v; case 'll': return S.ll === +v; case 'lf': return S.lf === v; case 'chk': return S.chk === v; case 'lo': return [S.ty, S.lt, S.ll].join('/') === v; case 'gs': return S.gs === v; case 'lg': return [S.la, S.lb].join('/') + (S.lq ? '/q' : '') === v; case 'sk': return S.sk === v && S.sd > 0.2; case 'sd': return S.sd === +v; case 'sm': return S.sk + '/' + S.sd === v;
    case 'lav': return v === 'go' ? S.lgo : !S.lgo && S.lvt === +v; case 'bot': return { new: !BT.how && S.bT === 21, fire: BT.how === 'squib', hot: S.bT === 120, leak: BT.how === 'leak' }[v]; case 'bt': return !BT.how && S.bT === +v; case 'hand': return { pin: !S.pin, sq: S.sq, off: !S.sq && !S.pin, new: S.pin }[v]; case 'sys': return v === 'e1' ? SY.eng === 1 : v === 'e2' ? SY.eng === 2 : v === 'pb' ? SY.hand : v === 'ag1' ? SY.sh[0] >= 0 : v === 'ag2' ? SY.sh[1] >= 0 : false; case 'cg': return v === 'go' ? S.cgo : !S.cgo && S.ct === +v; case 'b2': return S.cb2 === on; case 'vent': return S.vent === on;
  }
  return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
const slide = (id, fn) => $('#' + id + 'Sl').addEventListener('input', e => { fn(+e.target.value); S.play = true; changed(); syncUi(); });
slide('lt', v => { S.lt = v; }); slide('ll', v => { S.ll = v / 100; }); slide('sd', v => { S.sd = v / 100; }); slide('lv', v => { S.lvt = v; S.lgo = false; }); slide('bt', v => { act('bt:' + v); }); slide('ct', v => { S.ct = v; S.cgo = false; });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('b2', v => { S.cb2 = v; }); sw('ve', v => { S.vent = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { eng: 'Engine fire protection', spot: 'Spot detectors', loop: 'Electric loop', gas: 'Gas loop', logic: 'Dual loop', smoke: 'Smoke detectors', lav: 'Lavatory', bot: 'Fire bottle', hand: 'Hand extinguisher', sys: 'Two bottles, two engines', cargo: 'Cargo hold' }, CHART = { spot: [drawSpot, '#hCv'], loop: [drawLoop, '#hCv'], gas: [drawGas, '#hCv'], lav: [drawLav, '#sCv'], bot: [drawBot, '#bCv'], sys: [drawSys, '#yCv'], cargo: [drawCargo, '#yCv'] }, CHN = { spot: 'Temperature of the two junctions', loop: 'Resistance and temperature', gas: 'Gas pressure', lav: 'Temperature at the tip', bot: 'Pressure and temperature', sys: 'Agent in the cowling', cargo: 'Agent in the hold' };
function syncUi() {
  const m = S.mode; for (const k of ['spot', 'loop', 'gas', 'logic', 'smoke', 'lav', 'bot', 'hand', 'eng', 'sys', 'cargo']) $('#' + k + 'Box').hidden = m !== k; for (const t of ['h', 's', 'b', 'y']) { const on = CHART[m] && CHART[m][1] === '#' + t + 'Cv'; $('#' + t + 'Cv').hidden = !on; $('#' + t + 'H').hidden = !on; if (on) $('#' + t + 'H').textContent = CHN[m]; }
  $$('[data-act]').forEach(b => { b.setAttribute('aria-pressed', !!isActive(b.dataset.act)); if (/^sys:ag/.test(b.dataset.act) && b.closest('#sysBox')) b.disabled = !SY.hand; }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const sl = (id, v, o) => { const e = $('#' + id + 'Sl'); if (+e.value !== v) e.value = v; setOut('#' + id + 'Out', o); }; sl('lt', S.lt, degC(S.lt)); sl('ll', Math.round(S.ll * 100), pc(S.ll)); sl('sd', Math.round(S.sd * 100), pc(S.sd)); sl('bt', Math.min(100, S.bT), degC(S.bT)); $('#lenRow').hidden = $('#llSl').hidden = false;
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['b2', S.cb2], ['ve', S.vent]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); hudCv.hidden = !CHART[m]; if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Bottle pressure at 21 °C', '600 psi'], ['Discharge time, engine', 'about 1 s'], ['Agent needed around an engine', '6 % for ½ s'], ['Cargo hold, first shot', '5 %'], ['Cargo hold, to the end', '3 %'], ['Cargo fire must be found', 'within 1 min'], ['Both loops lost within', '5 s = fire'], ['Between two engine shots', '30 s']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, trT = 0, uiK = '';
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; simT += dt; trT += dt; const tick2 = trT > 0.1; if (tick2) trT = 0;
  if (m === 'eng') u.upd(S.zone, dt);
  else if (m === 'spot') { if (SP.t < 50 && S.sc !== 'cold') { R.spotStep(SP, dt * (S.sc === 'slow' ? 3 : 1), S.sc); if (tick2) TR.spot.push([SP.t, SP.hot, SP.ref]); } u.upd(SP, dt, S.sc); }
  else if (m === 'loop') { const o = { type: S.ty, T: S.lt, len: S.ll, fault: S.lf, chk: S.chk }; LR0 = R.loop(o); u.upd(o, LR0, dt); }
  else if (m === 'gas') { R.gasStep(GA, dt || 1e-6, S.gs); if (tick2) { TR.gas.push(GA.p); if (TR.gas.length > 201) TR.gas.shift(); } u.upd(GA, S.gs, dt); }
  else if (m === 'logic') { LG = R.logic(S.la, S.lb, S.lq); u.upd({ a: S.la, b: S.lb }, LG, dt); }
  else if (m === 'smoke') { SM.d += clamp(S.sd - SM.d, -0.5 * dt, 0.5 * dt); u.upd(S.sk, SM.d, R.smoke(S.sk, SM.d), dt); }
  else if (m === 'lav') { if (S.lgo) { S.lvt = Math.min(R.LV.end, S.lvt + dt); if (S.lvt >= R.LV.end) { S.lgo = false; syncUi(); } } LA = R.lav(S.lvt); u.upd(LA, dt); if (document.activeElement !== $('#lvSl')) $('#lvSl').value = S.lvt; setOut('#lvOut', fmt(S.lvt) + ' s'); }
  else if (m === 'bot') { BT.Tw = S.bT; const f = BT.how === 'squib' && BT.t < 1.6 ? 0.14 : BT.how === 'relief' && BT.t < 4 ? 0.6 : 1; R.botStep(BT, dt * f || 1e-9, S.bT); u.upd(BT, dt); }
  else if (m === 'hand') { if (S.sq && !S.pin) HA.m = Math.max(0, HA.m - dt / 10); if (HA.m <= 0) S.sq = S.sq && HA.m > 0; HA.p = 125 * (0.25 + 0.75 * HA.m) * (HA.m > 0 ? 1 : 0); HA.sq = S.sq; HA.pin = S.pin; u.upd(HA, dt); }
  else if (m === 'sys') { if (!(SY.out && SY.fire <= 0 && SY.c < 0.05)) { let d = dt; while (scr.length && scr[0][0] <= SY.t + d) { const e = scr.shift(), h = Math.max(0, e[0] - SY.t); R.sysStep(SY, h); d -= h; R.sysAct(SY, e[1]); } R.sysStep(SY, d); if (tick2) TR.sys.push([SY.t, SY.c]); if (TR.sys.length > 900) TR.sys.shift(); } u.upd(SY, dt); }
  else { const k = S.cb2 + '_' + S.vent; if (k !== cvK) { cvK = k; CV = [R.cargo({ b2: S.cb2, vent: S.vent })]; } if (S.cgo) { S.ct = Math.min(R.CA.end, S.ct + dt * (S.ct < 3 ? 0.5 : 8)); if (S.ct >= R.CA.end) { S.cgo = false; syncUi(); } } const c = CV[0]; CG = { t: S.ct, b2: S.cb2, c: R.at(c.C, S.ct), m1: R.at(c.M1, S.ct), m2: R.at(c.M2, S.ct) }; u.upd(CG, dt); if (document.activeElement !== $('#ctSl')) $('#ctSl').value = S.ct; setOut('#ctOut', S.ct ? hm(S.ct) : 'not fired'); }
  const uk = m + SY.hand + SY.sh.map(q => q >= 0) + S.sq + BT.how; if (uk !== uiK) { uiK = uk; if (dt) syncUi(); }
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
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
buildLessons(); buildInfo(); applyTheme(); setMode('bot', 'all');
const TABS = { heat: ['spot', 'loop', 'gas', 'logic'], smk: ['smoke', 'lav'], bot: ['bot', 'hand'], sys: ['eng', 'sys', 'cargo'] }, FIRST = { heat: 'loop', smk: 'smoke', bot: 'bot', sys: 'sys' };
Rahmen.init({ onTab: n => { if (TABS[n] && !TABS[n].includes(S.mode)) { S.play = true; setMode(FIRST[n]); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.FIRE3D = { S, R, B, SP, GA, BT, HA, get SY() { return SY; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
