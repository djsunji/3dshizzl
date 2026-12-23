// Start: Teil wählen, Triebwerk rechnen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, E = R.engine(R.L.i1), LG = R.eec(S.f, 68, 'a'), CT = { ref: R.L.i1, who: 'lever', pos: 0 }, ga = null, gaT = null, crk = false, simT = 0;
const TR = { t: [], e: [] };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { way: engFor('way'), air: engFor('air'), gov: makeGov, hmu: makeHmu, eec: makeEec, lev: makeLever };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { way: [3.5, -5.2, 24, 12], air: [5.5, -5.2, 22, 12], gov: [1.8, -7.6, 18, 9], hmu: [0.3, -5.3, 24, 9], eec: [0, -5.8, 23, 9], lev: [0.3, -5.2, 18, 9] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; if (u.dress) u.dress(m); const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; slim(); buildViews(); place(0); snap = performance.now() + 600; go(view || 'all'); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  way: [['all', 'Lever to flame', 'All'], ['box', 'Computers and fuel unit', 'Units'], ['fire', 'Nozzles and flame', 'Flame']],
  air: [['all', 'Whole engine', 'Engine'], ['core', 'Core', 'Core'], ['vsv', 'Stator vanes', 'Vanes'], ['bleed', 'Bleed valve', 'Bleed']],
  gov: [['all', 'Whole governor', 'All'], ['wts', 'Flyweights', 'Weights'], ['valve', 'Metering valve', 'Valve'], ['stop', 'Moving stop', 'Stop']],
  hmu: [['all', 'Unit', 'All'], ['pump', 'Pump', 'Pump'], ['mv', 'Metering', 'Valve'], ['tm', 'Motor', 'Motor'], ['byp', 'Bypass', 'Bypass'], ['sov', 'Shut-off', 'Shut']],
  eec: [['all', 'Both channels', 'All'], ['pwr', 'Sensors and power', 'Inputs'], ['out', 'Output', 'Output']],
  lev: [['all', 'Levers and display', 'All'], ['quad', 'Thrust levers', 'Levers'], ['disp', 'Engine display', 'Display']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
// Etwas von der Seite: so sieht man die Tiefe der Gehäuse
const TILT = { way: 0, air: 0, gov: 0.24, hmu: 0.16, eec: 0.12, lev: 0.1 }, tilt = (id, x, y, z) => [x - TILT[S.mode], y + 0.04, z];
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
    way: { all: () => P(3.0, 0.1, 0, -0.14, 0.18, 1, 23.0, 9.4), box: () => P(1.9, -0.3, 1.5, -0.25, 0.08, 1, 8.2, 8.4), fire: () => P(4.2, -0.2, 0, 0, 0.2, 1, 6.6, 5.0) },
    air: { all: () => P(4.9, 0.1, 0, -0.2, 0.2, 1, 16.4, 8.6), core: () => P(5.9, 0, 0, -0.05, 0.2, 1, 9.4, 4.6), vsv: () => P(3.7, 0.3, 0, -0.1, 0.2, 1, 3.8, 2.9), bleed: () => P(5.6, 0.5, 0, 0.05, 0.25, 1, 5.2, 4.0) },
    gov: { all: () => P(2.0, 0.7, 0, 0.14, 0.08, 1, 14.0, 17.2), wts: () => P(0, 3.6, 0, 0.14, 0.12, 1, 6.6, 6.2), valve: () => P(1.0, -1.8, 0, 0.14, 0.12, 1, 8.6, 5.8), stop: () => P(3.6, -3.4, 0, 0.12, 0.1, 1, 10.6, 7.4) },
    hmu: { all: () => P(0.2, 0.9, 0, 0.1, 0.1, 1, 21.4, 12.6), pump: () => P(-6.6, -0.3, 0, 0.14, 0.12, 1, 6.6, 6.0), mv: () => P(0, 1.2, 0, 0.12, 0.12, 1, 6.6, 10.2), tm: () => P(0, 5.5, 0, 0.12, 0.12, 1, 5.6, 3.6), byp: () => P(-1.4, -1.1, 0, 0.12, 0.12, 1, 7.4, 6.4), sov: () => P(4.9, 1.9, 0, 0.12, 0.12, 1, 6.8, 7.4) },
    eec: { all: () => P(0.2, 0.1, 0, 0.08, 0.06, 1, 20.4, 12.4), pwr: () => P(-3.3, 0.4, 0, 0.08, 0.08, 1, 13.6, 13.6), out: () => P(5.0, 0, 0, 0.06, 0.08, 1, 10.4, 8.8) },
    lev: { all: () => P(0.3, 0, 0, 0.08, 0.1, 1, 16.6, 10.4), quad: () => P(-3.2, -0.6, 0, 0.08, 0.1, 1, 9.4, 9.8), disp: () => P(4.7, 1.6, 0, 0.1, 0.02, 1, 7.4, 6.2) },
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
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, KC = { hi: '#e0521a', me: '#d98a10', lo: '#b7a13a', st: '#6b7784', ye: '#b98518', re: '#d6362c', gr: '#0f8f56', pk: '#d6246e', vi: '#8a55c8', a: '#1585cf', b: '#d98e00', air: '#3f8fd6' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
const E3 = (s, r, h) => { const p = P3(s, r, h).multiplyScalar(3); return [p.x, p.y, p.z]; };
L0('way', ['all'], 'Thrust lever', '', KC.st, [-5.6, 2.2, 1.2], 1); L0('way', ['all', 'box'], 'Engine computers', 'channel A and B', KC.a, E3(0.45, 1.24, 1.6), 1); L0('way', ['all', 'box'], 'Fuel metering unit', 'on the gearbox', KC.hi, E3(0.9, 1.22, 8.3), 1); L0('way', ['all', 'box'], 'Sensors', 'speed, temperature, pressure', KC.pk, E3(2.1, 0.68, 11.4), 3); L0('way', ['all', 'fire'], 'Fuel nozzles', '', KC.me, [6.0, 0.95, 0.1], 2); L0('way', ['all', 'fire'], 'Combustor', '', KC.re, [6.6, 0.85, 0], 3);
L0('air', ['all', 'core', 'vsv', 'bleed'], 'High-pressure compressor', '', KC.air, [4.8, 0.85, 0], 1); L0('air', ['all', 'core', 'bleed'], 'Combustor', '', KC.re, [6.3, 0.9, 0], 1); L0('air', ['all', 'core'], 'Fuel nozzles', '', KC.me, [5.85, 0.95, 0.1], 2); L0('air', ['all', 'core', 'vsv'], 'Stator vanes', 'can be turned', KC.ye, [3.4, 0.95, 0], 1); L0('air', ['all', 'core', 'bleed'], 'Bleed valve', '', KC.air, () => ENGU.tv.getWorldPosition(LBV).add(V(0, 0.2, 0)), 3); L0('air', [], 'Flames', 'from both ends', KC.re, [0.2, 1.7, 0.5], 1, () => E.pul > 0.2); L0('air', ['all'], 'Fan', '', KC.st, [0.4, 2.6, 0], 3);
L0('gov', ['all', 'wts'], 'Flyweights', 'turn with N2', KC.re, [1.5, 2.75, 0.4], 1); L0('gov', ['all', 'wts'], 'Speeder spring', 'pressed by the lever', KC.ye, [0.3, 4.9, 0.2], 1); L0('gov', ['all', 'valve', 'stop'], 'Metering valve', '', KC.me, () => V(-0.5, -1.7 + (B.gov.y || 0) * 0.3, 0.2), 1); L0('gov', ['all', 'stop', 'valve'], 'Moving stop', 'limits the acceleration', KC.re, () => V(0.1, B.gov.tipY - 0.6, 0.3), 1); L0('gov', ['all', 'stop'], 'Pressure capsule', 'feels Ps3', KC.air, [5.85, -2.8, 0.1], 1); L0('gov', ['all', 'wts'], 'Lever', '', KC.st, () => ENGP('gov', u => u.lv, 0, 2.3, 0), 2); L0('gov', ['valve', 'stop'], 'Minimum flow stop', '', KC.a, [-0.85, -4.0, 0.2], 2); L0('gov', ['all', 'valve'], 'To the nozzles', '', KC.me, [5.2, 0.85, 0.1], 3); L0('gov', ['all', 'valve'], 'From the pump', '', KC.hi, [-3.9, -0.6, 0.1], 3);
L0('hmu', ['all', 'pump'], 'Gear pump', 'driven by the gearbox', KC.hi, [-7.0, 2.1, 0.1], 1); L0('hmu', ['all', 'mv', 'byp'], 'Metering valve', '', KC.me, [0.3, 0.75, 0.3], 1); L0('hmu', ['all', 'byp', 'mv'], 'Bypass valve', 'returns the surplus', KC.lo, [-3.1, -1.6, 0.3], 1); L0('hmu', ['byp', 'mv'], 'Sense line', '', KC.me, [0.6, -3.65, 0.1], 1); L0('hmu', ['all', 'sov'], 'Shut-off valve', '', KC.st, [4.3, 0.9, 0.4], 1); L0('hmu', ['all', 'sov'], 'Solenoid', 'worked by the master lever', '#b4553c', [5.4, 3.5, 0.4], 1); L0('hmu', ['all', 'tm', 'mv'], 'Torque motor', '', KC.st, [0, 6.7, 0], 1); L0('hmu', ['tm'], 'Coil A', '', KC.a, [-1.35, 5.75, 0.5], 1); L0('hmu', ['tm'], 'Coil B', '', KC.b, [1.35, 5.75, 0.5], 1); L0('hmu', ['all', 'mv', 'byp'], 'Position sensor', 'one coil per channel', KC.a, [0.35, -2.3, 0.3], 3); L0('hmu', ['mv', 'tm'], 'Control pressure', '', KC.vi, [0.4, 3.1, 0.1], 2); L0('hmu', ['all', 'sov'], 'To the nozzles', '', KC.me, [7.3, 1.45, 0.1], 3); L0('hmu', ['all', 'pump'], 'From the tank', '', KC.lo, [-9.0, 0.5, 0.1], 3);
L0('eec', ['all', 'out'], 'Channel A', '', KC.a, [1.0, 1.0, 0], 1); L0('eec', ['all', 'out'], 'Channel B', '', KC.b, [1.0, -3.7, 0], 1); L0('eec', ['all'], 'Channel link', 'both share their data', KC.st, [0.75, 0.05, 0.2], 1); L0('eec', ['all', 'pwr'], 'N1 sensors', 'one for each channel', KC.pk, [-7.2, 0.55, 0], 1); L0('eec', ['all', 'pwr'], 'Alternator', 'two windings', KC.gr, [-7.9, -2.75, 0.2], 1); L0('eec', ['all', 'pwr'], '28 V from the aircraft', '', KC.st, [2.0, 5.75, 0], 1); L0('eec', ['all'], 'Air data', '', KC.st, [-1.6, 5.75, 0], 1); L0('eec', ['all', 'out'], 'Calibration data', 'of this engine', KC.vi, [6.4, -4.05, 0.2], 1); L0('eec', ['all', 'out'], 'Torque motor', '', KC.st, [6.3, 1.75, 0.2], 1); L0('eec', ['pwr'], 'Temperature', '', KC.st, [-8.3, 0.0, 0], 2); L0('eec', ['pwr'], 'Pressure', '', KC.st, [-8.3, -1.25, 0], 2); L0('eec', ['out'], 'Metering valve', '', KC.me, [8.9, -0.4, 0.3], 2);
L0('lev', ['all', 'quad'], 'Thrust levers', '', KC.st, () => ENGP('lev', u => u.lv[0], 0, 5.5, 0), 1); L0('lev', ['all', 'quad'], 'Detents', '', KC.ye, [-4.9, 0.0, -0.7], 1); L0('lev', ['all', 'quad'], 'Angle sensors', 'one for each channel', KC.a, [-4.4, -2.45, 0.3], 1); L0('lev', ['all', 'quad'], 'Servo motor', 'moves the levers', KC.st, [-0.6, -2.4, 0.2], 1, () => S.at === 'boe'); L0('lev', ['all', 'disp'], 'Engine display', '', KC.st, [4.7, 4.4, 0], 1);
const LBV = new T.Vector3(); function ENGP(m, f, x, y, z) { return f(B[m]).localToWorld(LBV.set(x, y, z)); }

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const LIM = { gov: 'none', acc: 'acceleration', dec: 'deceleration' }, n2Bad = () => E.n2 > R.L.red2;
function hudHtml() {
  const m = S.mode, n1 = (t, b) => row(t || 'N1', p1(E.n1), b), egt = row('EGT', degC(Math.round(E.egt / 5) * 5), E.egt > R.L.egt);
  if (m === 'way') return row('Lever asks for', p1(CT.ref)) + n1('N1 now') + row('N2', p1(E.n2)) + row('Fuel flow', kgh(E.wf)) + egt;
  if (m === 'air') return n1() + row('N2', p1(E.n2)) + row('Fuel flow', kgh(E.wf)) + egt + (S.ch === 'vsv' ? row('Vanes', E.vsv < 2 ? 'open' : E.vsv > 43 ? 'closed' : fmt(E.vsv) + '° closed') + row('Bleed valve', E.bl > 0.95 ? 'open' : E.bl < 0.05 ? 'closed' : pc(E.bl) + ' open') : row('Flame', E.lit ? 'burning' : 'OUT', !E.lit) + row('Surges', fmt(E.count || 0), E.count > 0));
  if (m === 'gov') return row('Lever', pc(S.tla / 45)) + n1() + row('N2', p1(E.n2)) + row('Fuel flow', kgh(E.wf)) + egt + row('Ps3', fmt(E.ps) + ' bar') + row('Limit reached', LIM[E.lim], E.lim !== 'gov');
  if (m === 'hmu') return row('Pump delivers', kgh(E.pump || 0)) + row('To the nozzles', kgh(E.wf), E.wf < 30) + row('Flows back', kgh(E.byp)) + row('Valve opening', pc(clamp(E.fmv * R.FMAX / 5600, 0, 1)), S.h === 'stuck' || S.h.startsWith('open')) + row('Pressure drop', E.n2 < 5 ? 'none' : Math.abs(E.dp - 1) < 0.02 ? 'normal' : '× ' + f1(E.dp), Math.abs(E.dp - 1) > 0.05) + n1() + row('N2', p1(E.n2), n2Bad());
  if (m === 'eec') return row('In control', LG.act ? 'channel ' + LG.act.toUpperCase() : 'nobody', !LG.act) + row('Standby', LG.spare ? 'ready' : 'none', !LG.spare) + row('Power from', { alt: 'alternator', ac: 'aircraft', none: 'nowhere' }[LG.src], LG.src === 'none') + row('Mode', { prim: 'normal', alt: 'alternate', model: 'calculated N1', safe: 'fail-safe', frozen: 'frozen' }[LG.mode], LG.mode !== 'prim') + row('Lever asks for', S.run ? p1(CT.ref) : 'off') + n1('N1 now') + row('N2', p1(E.n2));
  const d = S.oat; if (S.ch === 'flat') return row('Outside', degC(d)) + row('N1', p1(E.n1)) + row('Thrust', pc(R.flat(d) / 100), d > 30) + row('EGT', degC(Math.round(E.egt / 5) * 5), d >= 30);
  return row('Lever', detName(CT.pos)) + row('Upper limit', p1(CT.lev)) + row('Command', p1(CT.ref)) + n1('N1 now') + row('Idle', p1(idleN1())) + (gaT !== null || ga !== null ? row('Time to 95 % thrust', f1(gaT === null ? ga : gaT) + ' s', gaT !== null && gaT > 5) : '');
}
const pc = u => fmt(u * 100) + ' %', idleN1 = () => S.ap ? R.L.ap : R.L.i1, detName = a => a <= -5 ? 'reverse' : a < 0.5 ? 'idle' : Math.abs(a - 25) < 0.6 ? 'CL' : Math.abs(a - 35) < 0.6 ? 'FLX MCT' : a > 44.4 ? 'TOGA' : fmt(a) + '°';
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht 0…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit, lab) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 62 : 62, Rr = 16, top = small ? 14 : 26, bot = H - (small ? 34 : 44); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), 0, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 15}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(lab ? lab[i] : fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 15); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + 26, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
const limit = (q, v, c) => { const g = q.g; g.setLineDash([5, 5]); g.lineWidth = 1.8; g.strokeStyle = c || '#d6362c'; g.beginPath(); g.moveTo(q.X(0), q.Y(v)); g.lineTo(q.X(1), q.Y(v)); g.stroke(); g.setLineDash([]); }, note = (q, small, u, v, t, c) => { if (small) return; q.g.fillStyle = c || q.muted; q.g.textAlign = 'left'; q.g.fillText(t, q.X(u), q.Y(v) - 7); };
function trail(q, A, X, Y, c, w) { if (A.length > 1) line(q.g, A.length - 1, u => X(A[Math.round(u * (A.length - 1))]), u => Y(A[Math.round(u * (A.length - 1))]), c, w); }
// Treibstoff gegen N2: Pumpgrenze, Beschleunigungsgrenze, Gleichgewicht, Verzögerungsgrenze, Flammabriss
function drawEnv(cvs, small) {
  const a = 62, b = 108, q = axes(cvs, small, 0, 7000, [0, 2000, 4000, 6000], small ? [[0, '62'], [1, '108 % N2']] : [[0.174, '70'], [0.391, '80'], [0.609, '90'], [0.826, '100'], [1, '% N2']], 'Fuel flow, kg/h'), N = u => lerp(a, b, u), X = n => q.X(clamp((n - a) / (b - a), 0, 1)), ws = u => R.wss(N(u)) * (S.mode === 'gov' && S.load ? 1.15 : 1), l = (k, c, w, d) => line(q.g, 120, q.X, u => q.Y(k(u)), c, w, d);
  const surge = u => { const n = N(u); return ws(u) * R.surgeQ(n, S.vsv === 'open' ? 0 : undefined, S.bleed === 'shut' ? 0 : undefined); }; l(surge, '#d6362c', 3); l(u => ws(u) * R.accQ(N(u)), '#d97706', 2.4, [7, 5]); l(ws, q.muted, 2.6); l(u => ws(u) * R.decQ, '#2b7de0', 2.4, [7, 5]); l(u => ws(u) * R.leanQ, '#d6362c', 2, [2, 4]);
  if (!small) { const n = (u, f, t, c, dx) => { q.g.fillStyle = c; q.g.textAlign = dx < 0 ? 'right' : 'left'; q.g.fillText(t, q.X(u) + dx, q.Y(f(u)) + 4); }; n(0.70, surge, 'surge', '#d6362c', -10); n(0.80, u => ws(u) * R.leanQ, 'flame-out', '#d6362c', 10); q.g.fillStyle = '#d97706'; q.g.textAlign = 'left'; q.g.fillText('- - acceleration limit', q.X(0.02), q.top + 14); q.g.fillStyle = '#2b7de0'; q.g.fillText('- - deceleration limit', q.X(0.02), q.top + 34); }
  trail(q, TR.e, p => X(p[0]), p => q.Y(p[1]), '#7c3aed', 3.4); dot(q.g, X(E.n2), q.Y(E.wf), '#7c3aed', small ? 10 : 8);
}
// Verlauf der letzten 20 Sekunden: Soll und Ist
function drawTime(cvs, small) { const W = 20, q = axes(cvs, small, 0, 100, [0, 25, 50, 75, 100], [[0, '20 s ago'], [1, 'now']], 'N1 in %'), X = p => q.X(clamp(1 - (simT - p[0]) / W, 0, 1)), A = TR.t; trail(q, A, X, p => q.Y(p[2]), '#8b98a8', 3); trail(q, A, X, p => q.Y(p[1]), '#16a34a', 4); dot(q.g, q.X(1), q.Y(E.n1), '#16a34a', small ? 9 : 7); if (!small) { q.g.textAlign = 'left'; q.g.fillStyle = '#8b98a8'; q.g.fillText('asked for', q.X(0.02), q.top + 14); q.g.fillStyle = '#16a34a'; q.g.fillText('real N1', q.X(0.18), q.top + 14); } }
function drawFlow(cvs, small) { const q = axes(cvs, small, 0, 6000, [0, 2000, 4000, 6000], [[0, '0'], [0.5, '50 %'], [1, '100 % open']], 'Fuel flow, kg/h'), u = clamp(E.fmv * R.FMAX / 5600, 0, 1); line(q.g, 1, q.X, v => q.Y(v * 5600), '#d98a10', 4); if (S.h === 'bp') line(q.g, 1, q.X, v => q.Y(v * 5600 * Math.sqrt(E.dp)), '#d6362c', 3, [7, 5]); note(q, small, 0.03, 5400, 'constant pressure drop: a straight line', '#d98a10'); if (S.h === 'bp') note(q, small, 0.03, 4700, 'now', '#d6362c'); dot(q.g, q.X(u), q.Y(E.wf), S.h === 'bp' ? '#d6362c' : '#d98a10', small ? 10 : 8); }
function drawVsv(cvs, small) { const a = 60, b = 108, q = axes(cvs, small, 0, 100, [0, 25, 50, 75, 100], small ? [[0, '60'], [1, '108 % N2']] : [[0, '60'], [0.208, '70'], [0.417, '80'], [0.625, '90'], [0.833, '100'], [1, '% N2']], '% open'), N = u => lerp(a, b, u), x = q.X(clamp((E.n2 - a) / (b - a), 0, 1)); line(q.g, 120, q.X, u => q.Y(100 - R.vsvNeed(N(u)) / 0.45), '#c99700', 4); line(q.g, 120, q.X, u => q.Y(100 * R.bleedNeed(N(u))), '#3f8fd6', 4); note(q, small, 0.76, 88, 'vanes', '#c99700'); note(q, small, 0.05, 88, 'bleed valve', '#3f8fd6'); dot(q.g, x, q.Y(100 - E.vsv / 0.45), '#c99700', small ? 10 : 8); dot(q.g, x, q.Y(100 * E.bl), '#3f8fd6', small ? 10 : 8); }
function drawTla(cvs, small) { const q = axes(cvs, small, 0, 100, [0, 25, 50, 75, 100], [[0, 'IDLE'], [25 / 45, 'CL'], [35 / 45, small ? '' : 'MCT'], [1, 'TOGA']], 'N1 in %'); for (const d of [25, 35]) { q.g.strokeStyle = q.grid; q.g.beginPath(); q.g.moveTo(q.X(d / 45), q.top); q.g.lineTo(q.X(d / 45), q.bot); q.g.stroke(); } line(q.g, 90, q.X, u => q.Y(R.n1Lever(u * 45, S.oat, idleN1())), '#2b7de0', 4); note(q, small, 0.03, 86, 'N1 that belongs to the lever', '#2b7de0'); const x = q.X(clamp(CT.pos / 45, 0, 1)); dot(q.g, x, q.Y(CT.lev), '#2b7de0', small ? 9 : 7); dot(q.g, x, q.Y(E.n1), '#16a34a', small ? 9 : 7); if (!small) { q.g.fillStyle = '#16a34a'; q.g.textAlign = 'right'; q.g.fillText('green: real N1', q.X(0.98), q.Y(6)); } }
function drawFlat(cvs, small) { const a = -10, b = 50, q = axes(cvs, small, 70, 105, [70, 80, 90, 100], small ? [[0, '−10'], [1, '50 °C']] : [[0, '−10'], [0.167, '0'], [0.333, '10'], [0.5, '20'], [0.667, '30'], [1, '50 °C']], '%'), x = q.X((S.oat - a) / (b - a)), t = u => lerp(a, b, u); line(q.g, 120, q.X, u => q.Y(R.flat(t(u))), '#7c3aed', 4); line(q.g, 120, q.X, u => q.Y(R.rate('toga', t(u))), '#16a34a', 4); q.g.setLineDash([4, 5]); q.g.strokeStyle = '#d6362c'; q.g.lineWidth = 2; q.g.beginPath(); q.g.moveTo(q.X(2 / 3), q.top); q.g.lineTo(q.X(2 / 3), q.bot); q.g.stroke(); q.g.setLineDash([]); note(q, small, 0.03, 95.5, 'thrust', '#7c3aed'); note(q, small, 0.03, 78.5, 'N1', '#16a34a'); note(q, small, 0.685, 72, 'EGT limit', '#d6362c'); dot(q.g, x, q.Y(R.flat(S.oat)), '#7c3aed', small ? 9 : 7); dot(q.g, x, q.Y(R.rate('toga', S.oat)), '#16a34a', small ? 9 : 7); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'way') h = Math.abs(CT.ref - E.n1) > 2 ? `The lever asks for <b>${p1(CT.ref)}</b> N1. The computer brings the engine there step by step.` : good('On target.') + ' The computer keeps N1 exactly where the lever wants it.';
  else if (m === 'air') h = !E.lit ? bad('Flame-out.') + ' The mixture was too lean. The engine runs down.' : E.pul > 0.05 || (E.count && S.air === 'rich') ? bad('Surge.') + ' The air in the core flows backwards for a moment.' : S.vsv === 'open' ? bad('Vanes jammed open.') + (E.n2 < 90 ? ' Too much air at the front stages. They stall as soon as fuel is added.' : ' At this speed they belong open.') : S.bleed === 'shut' ? bad('Bleed valve jammed shut.') + (E.count ? ' The compressor surges and the engine does not accelerate.' : ' Push the lever forward.') : { acc: 'The fuel follows the <b>acceleration limit</b>, just below the surge line.', dec: 'The fuel follows the <b>deceleration limit</b>, just above flame-out.', gov: good('In balance.') + ' Fuel and speed fit together.' }[E.lim];
  else if (m === 'gov') h = E.lim === 'acc' ? bad('Acceleration limit.') + ' The spring wants more fuel, but the red stop holds the valve.' : E.lim === 'dec' ? '<b>Minimum flow.</b> The valve rests on the blue ring so that the flame does not go out.' : S.load && S.tla > 5 ? 'The weights balance the spring at a <b>lower</b> speed. N1 is a little less than the lever asks for.' : good('In balance.') + ' Weights and spring push equally hard.';
  else if (m === 'hmu') h = { ok: 'The computer moves the metering valve. The bypass valve returns <b>' + kgh(E.byp) + '</b>.', bp: bad('Bypass valve jammed.') + ' The pressure drop changes with the pump speed. The same opening gives a different flow, and the computer has to correct all the time.', sov: bad('Shut off.') + ' No fuel, whatever the computer says.', stuck: bad('The metering valve does not move.') + ' The lever is at ' + detName(S.tla) + `, N1 stays at ${p1(E.n1)}.`, open: E.ovs ? bad('Overspeed.') + ' The independent protection returns fuel through the bypass valve and holds N2 near 111 %.' : bad('The metering valve runs open.') + ' N2 is rising.', openx: n2Bad() ? bad('Far beyond the limit of 116.5 %.') + ' A disc could burst.' : bad('The metering valve runs open.') + ' Nobody stops it.' }[S.h];
  else if (m === 'eec') h = !S.run ? (E.n2 > 1 ? 'The starter turns the engine. From about 10 % N2 the alternator takes over.' : 'The engine stands still. ' + (LG.src === 'ac' ? 'The computers live on 28 V from the aircraft.' : bad('No power at all.'))) : LG.mode === 'safe' ? bad(LG.src === 'none' ? 'No power.' : 'Both channels failed.') + ' The valve goes to minimum fuel. The thrust is lost.' : LG.mode === 'frozen' ? bad('Frozen.') + ' Both channels run, but without the data of this engine they cannot control it.' : LG.mode === 'model' ? 'Both N1 signals are lost. The computer <b>calculates</b> N1 from the other sensors.' : LG.mode === 'alt' ? '<b>Alternate mode.</b> Without air data the thrust is less exact, and here a little higher.' : LG[LG.act.toUpperCase()].data === 'cross' ? `Channel ${LG.act.toUpperCase()} uses the N1 signal of the other channel. ` + good('Nothing changes for you.') : S.f.link && LG[LG.act === 'a' ? 'B' : 'A'].data === 'none' ? `<b>Channel ${LG.act.toUpperCase()} has taken over.</b> The other one has no N1 signal and cannot get it through the cut link. ` + good('Same thrust.') : !LG.spare ? good('Same thrust.') + ' But there is no spare channel any more.' : LG.src === 'ac' ? 'The alternator has failed. The aircraft supplies the computers. ' + good('Nothing changes for you.') : S.f.ac ? 'The aircraft supply is gone, but the engine makes its own power. ' + good('Nothing changes for you.') : S.f.sb || S.f.sa ? `Channel ${LG.act.toUpperCase()} has its own signal, the other one borrows it. ` + good('Nothing changes for you.') : good('All sound.') + ` Channel ${LG.act.toUpperCase()} controls, the other one is ready.`;
  else h = S.ch === 'flat' ? S.oat > 30 ? bad('EGT is the limit.') + ` At ${degC(S.oat)} only ${pc(R.flat(S.oat) / 100)} of the thrust is left.` : S.oat === 30 ? '<b>Corner point.</b> Full thrust and highest EGT at the same time.' : good('Full thrust.') + ' There is still a margin in EGT.' : CT.who === 'floor' ? bad('Alpha floor.') + ' TOGA thrust, although the levers are in ' + detName(CT.pos) + '.' : CT.who === 'athr' ? S.at === 'boe' ? 'Autothrottle: the motor moves the levers, the engine follows them.' : 'Autothrust: the levers stand still. The engine follows the computer, never above the lever.' : CT.who === 'limit' ? 'Autothrust wants more, but the lever is the limit.' : gaT !== null ? `95 % of the thrust after <b>${f1(gaT)} s</b>. ` + (gaT > 5 ? bad('Slow.') : good('Quick enough.')) : S.tla < 0 ? 'Reverse thrust. The blocker doors turn the fan air forwards.' : 'You set the thrust with the levers.';
  setHtml($('#' + OUTB[m]), h);
}
const OUTB = { way: 'eOut', air: 'eOut', gov: 'fOut', hmu: 'fOut', eec: 'cOut', lev: 'tOutT' };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'air') c = !E.lit ? ['red', 'Engine', 'Flame-out'] : E.sur > 0 || (E.count && simT - (S.surT || -9) < 1.5) ? ['red', 'Compressor', 'Surge'] : E.lim === 'acc' && S.air !== 'rich' ? ['amber', 'Fuel', 'Acceleration limit'] : E.lim === 'dec' ? ['blue', 'Fuel', 'Deceleration limit'] : null;
  else if (m === 'gov') c = E.lim === 'acc' ? ['amber', 'Governor', 'Red stop holds'] : E.lim === 'dec' ? ['blue', 'Blue ring', 'Minimum flow'] : null;
  else if (m === 'hmu') c = { ok: null, stuck: ['red', 'Fuel', 'Valve stuck'], bp: ['amber', 'Fuel', 'Bypass valve jammed'], sov: ['red', 'Engine', 'Master OFF'], open: E.ovs ? ['amber', 'Overspeed', 'Overspeed protection'] : ['red', 'Fuel', 'Valve runs open'], openx: n2Bad() ? ['red', 'Overspeed', 'N2 ' + p1(E.n2)] : ['red', 'Fuel', 'Valve runs open'] }[S.h];
  else if (m === 'eec') c = !S.run ? E.n2 > 1 ? ['blue', 'Start', p1(E.n2) + ' N2'] : ['blue', 'Engine', 'Engine stopped'] : { safe: ['red', 'No control', 'Minimum fuel'], frozen: ['red', 'Thrust', 'Thrust frozen'], model: ['amber', 'N1', 'N1 calculated'], alt: ['amber', 'Alternate', 'No air data'], prim: LG.spare ? null : ['amber', 'Computers', 'Only one channel'] }[LG.mode];
  else if (m === 'lev') c = CT.who === 'floor' ? ['red', 'Autothrust', 'Alpha floor'] : ga !== null ? ['blue', 'Go-around', f1(ga) + ' s'] : gaT !== null ? [gaT > 5 ? 'amber' : 'green', 'Go-around', '95 % after ' + f1(gaT) + ' s'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const refOf = () => R.n1Lever(S.tla, S.oat, idleN1()), clearTr = () => { TR.t.length = TR.e.length = 0; ga = gaT = null; };
function newEngine(n1) { E = R.engine(n1 === undefined ? refOf() : n1); crk = false; S.run = true; S.surT = -9; clearTr(); }
function setFaults(v) { S.ff = v; const l = v ? v.split('+') : []; for (const k of ['a', 'b', 'sa', 'sb', 'link', 'alt', 'ac', 'air', 'cal']) S.f[k] = l.includes(k); if (S.f.cal) S.frz = E.wf; }
function reset() { S.air = 'ok'; S.vsv = 'auto'; S.bleed = 'auto'; S.load = S.hot = false; S.h = 'ok'; S.tq = 'a'; S.first = 'a'; S.at = ''; S.floor = false; S.ap = false; S.oat = 15; S.want = 55; S.tla = 0; S.t0 = 0; setFaults(''); }
const relight = () => { if (!E.lit && S.run) newEngine(R.L.i1); };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) act('mode:' + m); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; slim(); go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { const t = Math.max(0, S.tla); reset(); S.tla = t; S.ch = v === 'lev' ? 'tla' : v === 'air' ? 'env' : S.ch; newEngine(); setMode(v); } }
  else if (k === 'tla') { if (S.at === 'boe' || S.floor) { S.at = ''; S.floor = false; } if (S.mode === 'air' && S.air !== 'ok') { S.air = 'ok'; relight(); } if (S.h !== 'sov') relight(); S.tla = +v; ga = gaT = null; if (S.ch === 'flat' && +v < 45) S.ch = 'tla'; }
  else if (k === 'air') { to('air'); S.ch = 'env'; S.vsv = S.bleed = 'auto'; S.air = v === 'okd' ? 'ok' : v; if (v === 'lean' || v === 'okd') { S.tla = 35; newEngine(); if (v === 'okd') S.tla = 0; } else { S.tla = 0; newEngine(); if (v === 'ok') S.tla = 45; } S.okd = v === 'okd'; S.t0 = 0; }
  else if (k === 'vsv') { to('air'); S.air = 'ok'; relight(); S.vsv = v; S.ch = 'vsv'; E.count = 0; if (v === 'open') { S.tla = 0; newEngine(); S.tla = 45; } } else if (k === 'bl') { to('air'); S.air = 'ok'; relight(); S.bleed = v; S.ch = 'vsv'; E.count = 0; if (v === 'shut') { S.tla = 0; newEngine(); S.tla = 45; } }
  else if (k === 'load') { to('gov'); S.load = v === '1'; } else if (k === 'hot') { to('gov'); S.hot = v === '1'; }
  else if (k === 'h') { to('hmu'); const was = S.h; S.h = v; if (v === 'stuck') { S.tla = 0; newEngine(74); S.frz = E.wf; } else if (v === 'open' || v === 'openx') { S.tla = 25; newEngine(); } else if (v === 'ok') { relight(); if (was.startsWith('open')) newEngine(); } } else if (k === 'tq') { to('hmu'); S.tq = v; }
  else if (k === 'ff') { to('eec'); const safe = LG.mode === 'safe'; setFaults(v); if (!v && safe && E.n2 < R.L.i2) newEngine(R.L.i1); } else if (k === 'first') { to('eec'); S.first = v; } else if (k === 'run') { to('eec'); if (v === 'off') { S.run = false; crk = false; S.tla = 0; E = R.rest(); clearTr(); } else if (!S.run) { crk = true; if (E.n2 < 1) E = R.rest(); } }
  else if (k === 'idle') { to('lev'); S.ap = v === 'ap'; S.tla = 0; S.at = ''; S.floor = false; S.ch = 'time'; ga = gaT = null; } else if (k === 'ga') { to('lev'); S.at = ''; S.floor = false; S.ap = v === 'ap'; S.tla = 0; newEngine(); S.tla = 45; S.ch = 'time'; ga = 0; }
  else if (k === 'at') { to('lev'); if (S.ch === 'flat') S.ch = 'tla'; ga = gaT = null; if (v === 'floor') { S.floor = true; S.at = 'air'; } else { S.floor = false; S.at = v; } if (v) S.tla = 25; } else if (k === 'want') { to('lev'); S.want = +v; if (!S.at) S.at = 'air'; S.floor = false; S.tla = 25; ga = gaT = null; } else if (k === 'oat') { to('lev'); S.oat = +v; } else if (k === 'ch') { if (v === 'env' || v === 'vsv') to('air'); else to('lev'); S.ch = v; if (v === 'flat') { S.tla = 45; S.at = ''; S.floor = false; } }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), on = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'tla': return Math.abs(S.tla - v) < 0.5 && S.at !== 'boe'; case 'air': return v === 'okd' ? S.air === 'ok' && !!S.okd && S.tla === 0 : S.air === v && !(v === 'ok' && S.okd); case 'vsv': return S.vsv === v; case 'bl': return S.bleed === v; case 'load': return S.load === on; case 'hot': return S.hot === on; case 'h': return S.h === v; case 'tq': return S.tq === v; case 'ff': return S.ff === v; case 'first': return S.first === v; case 'run': return v === 'off' ? !S.run && !crk : S.run || crk;
    case 'idle': return S.ap === (v === 'ap'); case 'ga': return (ga !== null || gaT !== null) && S.ap === (v === 'ap'); case 'at': return v === 'floor' ? S.floor : !S.floor && S.at === v; case 'want': return !!S.at && !S.floor && S.want === +v; case 'oat': return S.oat === +v; case 'ch': return S.ch === v;
  }
  return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
$('#tSl').addEventListener('input', e => { let v = +e.target.value; for (const d of [0, 25, 35, 45]) if (Math.abs(v - d) < 1.6) v = d; act('tla:' + v); });
$('#oatSl').addEventListener('input', e => act('oat:' + e.target.value));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('load', v => { S.load = v; }); sw('hot', v => { S.hot = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { way: 'From lever to flame', air: 'Air and fuel', gov: 'Hydromechanical governor', hmu: 'Fuel metering unit', eec: 'Engine computers', lev: 'Thrust levers' };
const CHN = { env: 'Fuel flow and speed', time: 'N1 over time', flow: 'Fuel flow and valve opening', vsv: 'Stator vanes and bleed valve', tla: 'N1 and lever', flat: 'Thrust and temperature' }, DRAW = { env: drawEnv, time: drawTime, flow: drawFlow, vsv: drawVsv, tla: drawTla, flat: drawFlat };
const chart = () => ({ way: 'time', gov: 'env', hmu: 'flow', eec: 'time' })[S.mode] || (S.mode === 'air' ? S.ch === 'vsv' ? 'vsv' : 'env' : ['tla', 'flat', 'time'].includes(S.ch) ? S.ch : 'tla'), CVB = { way: 'e', air: 'e', gov: 'f', hmu: 'f', eec: 'c', lev: 't' };
function syncUi() {
  const m = S.mode; for (const k of ['air', 'gov', 'hmu']) $('#' + k + 'Box').hidden = m !== k; $('#' + CVB[m] + 'H').textContent = CHN[chart()];
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  if (+$('#oatSl').value !== S.oat) $('#oatSl').value = S.oat; setOut('#oatOut', degC(S.oat)); const off = m === 'eec' && !S.run || m === 'air' && S.air !== 'ok'; $('#timebar').classList.toggle('dim', off);
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['load', S.load], ['hot', S.hot]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); slim(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
// Schmales Bild: die Kurve in der Wertekarte weglassen, wo sie nur begleitet. Der Gegenstand hat dann mehr Platz
function slim() { const m = S.mode, h = stage.clientWidth < 760 && (m === 'way' || m === 'eec' || m === 'hmu' && S.view !== 'byp'); if (hudCv.hidden !== h) { hudCv.hidden = h; } }
function buildInfo() {
  const sp = [['Independent channels', '2'], ['Alternator feeds from', 'about 10 % N2'], ['Loss of thrust control', '< 1 in 100,000 h'], ['15 % to 95 % thrust', 'within 5 s'], ['Climb after a balked landing', 'thrust after 8 s'], ['Limits of the LEAP-1A', 'N1 101 %, N2 116.5 %'], ['EGT limit at take-off', '1,060 °C'], ['TOGA', '5 min (10 min)']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; slim(); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, trT = 0, uiK = '';
/* Triebwerk einen Schritt weiter: wer regelt, hängt vom Teil ab */
function control(dt) {
  const m = S.mode, idle = idleN1(), c = { by: 'fadec', load: 0 }, a = R.athr({ tla: S.tla, oat: S.oat, idle, on: m === 'lev' && !!S.at, want: S.want, floor: S.floor }); CT.who = a.who; CT.ref = a.n1; CT.pos = S.at === 'boe' ? R.tlaOf(a.n1, S.oat) : S.tla; CT.lev = R.n1Lever(CT.pos, S.oat, idle); S.t0 += dt;
  LG = R.eec(S.f, E.n2, S.first); if (crk) { if (R.crank(E, dt)) { crk = false; const n = E; newEngine(R.L.i1); E.egt = n.egt; S.run = true; syncUi(); } return; } if (m === 'eec' && !S.run) return;
  if (m === 'gov') { c.by = 'gov'; c.set = S.tla / 45; c.load = S.load ? 0.15 : 0; c.hot = S.hot ? 0.1 : 0; }
  else if (m === 'air') { c.vsv = S.vsv === 'open' ? 0 : 'auto'; c.bleed = S.bleed === 'shut' ? 0 : 'auto'; if (S.air !== 'ok' && S.t0 > 0.8) { c.by = 'hand'; c.q = S.air === 'rich' ? 1.95 : 0.25; } }
  else if (m === 'hmu') { if (S.h === 'stuck') c.stuck = S.frz; if (S.h === 'bp') c.dpBad = true; if (S.h === 'sov') c.sov = false; if (S.h.startsWith('open')) { c.fail = 'open'; c.prot = S.h === 'open'; } }
  else if (m === 'eec') { if (LG.mode === 'safe') c.fail = 'min'; else if (LG.mode === 'frozen') c.stuck = S.frz; else if (LG.mode === 'alt') CT.ref += 1.6 * clamp(S.tla / 25, 0, 1); }
  else if (m === 'lev') c.hot = R.egtTo(S.oat) / R.egtAt(R.rate('toga', S.oat)) - 1;
  c.ref = CT.ref; const n = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < n; i++) { const k = E.count || 0; R.step(E, c, dt / n); if ((E.count || 0) > k) S.surT = simT; }
  if (ga !== null) { ga += dt; if (R.thr1(E.n1) >= 0.95 * R.thr1(CT.ref)) { gaT = ga; ga = null; } }
}
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; simT += dt; trT += dt; if (dt) control(dt); else { CT.ref = refOf(); CT.lev = CT.ref; CT.pos = S.tla; LG = R.eec(S.f, E.n2, S.first); }
  if (trT > 0.1) { trT = 0; TR.t.push([simT, E.n1, m === 'eec' && !S.run ? 0 : CT.ref]); if (TR.t.length > 210) TR.t.shift(); TR.e.push([E.n2, E.wf]); if (TR.e.length > 90) TR.e.shift(); }
  if (m === 'way' || m === 'air') u.upd(E, { tla: S.tla }, dt);
  else if (m === 'gov') u.upd(E, { set: S.tla / 45, load: S.load ? 0.15 : 0 }, dt);
  else if (m === 'hmu') u.upd(E, { a: S.tq === 'a', b: S.tq === 'b', bp: S.h === 'bp', sov: S.h !== 'sov' }, dt);
  else if (m === 'eec') u.upd(LG, S.f, E, dt);
  else { const flr = CT.who === 'floor', man = CT.who === 'lever'; u.upd(E, { pos: CT.pos, boe: S.at === 'boe', cmd: CT.ref, lim: R.rate('toga', S.oat), lev: CT.lev, rat: R.rating(CT.pos), top: S.tla < 0 ? 60 : R.rate({ CL: 'cl', MCT: 'mct', TOGA: 'toga' }[R.rating(CT.pos)] || 'cl', S.oat), oat: fmt(S.oat), fma: flr ? 'ALPHA FLOOR' : man ? 'Thrust levers' : CT.who === 'limit' ? 'Autothrust, at the limit' : 'Autothrust', fc: flr ? '#ffb21a' : man ? '#f2f6fb' : '#29e06a' }, dt); }
  if (document.activeElement !== $('#tSl') || S.at === 'boe') $('#tSl').value = CT.pos; setOut('#tOut', m === 'gov' ? pc(S.tla / 45) : detName(CT.pos));
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()](c); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()](hudCv, true); }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); S.ch = 'env'; newEngine(); buildLessons(); buildInfo(); applyTheme(); setMode('way', 'all');
const TABS = { eng: ['way', 'air'], fuel: ['gov', 'hmu'], fdc: ['eec'], thr: ['lev'] };
Rahmen.init({ onTab: n => { if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + (n === 'fuel' ? 'hmu' : TABS[n][0])); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.FADEC3D = { S, R, B, get E() { return E; }, get LG() { return LG; }, get CT() { return CT; }, get gaT() { return gaT; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
