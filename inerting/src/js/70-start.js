// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, BX = R.newBox(), CH = null, AS = null, FQ = null, TWQ = R.twa(0, false), NQ = null;
const FLT = {}, flightOf = o => { const k = o.sys + (o.heat ? 1 : 0); return FLT[k] || (FLT[k] = R.flight({ sys: o.sys, heat: o.heat })); }, ASM = {}, asmOf = (p, t, m) => { const k = Math.round(p) + '_' + Math.round(t) + m; return ASM[k] || (ASM[k] = R.asm(p, t, m)); };
const newChain = () => ({ T: 70, v1: 1, v2: 1, a: asmOf(40, 70, S.fm), trip: false });
function resetAll() { BX = R.newBox(); CH = newChain(); if (B.wire) B.wire.reset(); dispPr = S.pr; dispTp = S.tp; }
let dispPr = 40, dispTp = 70;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { box: makeBox, wire: makeWire, tank: makeTank, chain: makeChain, asm: makeAsm, net: makeNet, twa: makeTwa };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { box: [0, -4.62, 21, 10], wire: [0, -4.65, 21, 10], tank: [0, -4.8, 21, 10], chain: [0, -4.8, 21, 10], asm: [0, -4.8, 21, 10], net: [0, 0, 64, 50], twa: [0, -4.86, 60, 40] };
function setMode(m, view) {
  S.mode = m; part(m); for (const k in B) B[k].g.visible = k === m; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); const big = m === 'net' || m === 'twa' ? 1.6 : 1; keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6 * big, f[1] + 16 * big, 13 * big); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  place(0); setSky(); buildViews(); snap = performance.now() + 600; go(view || 'all'); changed();
}
/* Im Flug Himmel statt Werkstatt */
let skyK = null;
function setSky() { const air = S.mode === 'net' ? S.ph !== 'gate' : S.mode === 'twa' ? TWQ.h > 50 : false; if (air === skyK) return; skyK = air; stage.classList.toggle('sky', air); for (const o of [FLOOR.m, FLOOR.s, BENCH]) o.visible = !air; }

/* ---------- Kameras ---------- */
const VIEWS = {
  box: [['all', 'Whole chamber', 'All'], ['gas', 'Gas and spark plug', 'Gas'], ['disc', 'Bursting disc', 'Disc']],
  wire: [['all', 'Whole circuit', 'All'], ['chafe', 'Wire bundle', 'Wires'], ['probe', 'Fuel probe', 'Probe']],
  tank: [['all', 'Whole tank', 'All'], ['bays', 'Three bays', 'Bays'], ['noz', 'Nitrogen inlet', 'Inlet'], ['vent', 'Vent', 'Vent']],
  chain: [['all', 'Whole system', 'All'], ['prep', 'Clean and cool', 'Cool'], ['sep', 'Module', 'ASM'], ['out', 'Tank', 'Tank']],
  asm: [['all', 'Fibre and module', 'All'], ['fib', 'One fibre', 'Fibre'], ['mod', 'Module', 'Module']],
  net: [['all', 'Aircraft', 'All'], ['belly', 'Inerting system', 'System'], ['wing', 'Wing tank', 'Wing'], ['tip', 'Wing tip', 'Tip']],
  twa: [['all', 'Aircraft', 'All'], ['tank', 'Centre tank', 'Tank'], ['below', 'Packs below', 'Packs']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
// Etwas von der Seite: so sieht man die Tiefe der Gehäuse
const TILT = { net: 0, twa: 0 }, tilt = (id, x, y, z) => [x - (TILT[S.mode] === undefined ? 0.2 : TILT[S.mode]), y + 0.04, z];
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
    box: { all: () => P(0, 0.05, 0, 0.12, 0.08, 1, 17.6, 9.8), gas: () => P(-0.6, 0.6, 0, 0.12, 0.1, 1, 9.0, 6.4), disc: () => P(4.6, 0.4, 0, -0.1, 0.1, 1, 9.6, 6.4) },
    wire: { all: () => P(0, 0, 0, 0.12, 0.08, 1, 18.8, 9.8), chafe: () => P(-4.5, 1.6, 0, 0.1, 0.08, 1, 5.6, 3.6), probe: () => P(4.0, 0.6, 0, 0.1, 0.08, 1, 8.4, 6.6) },
    tank: { all: () => P(0, 0.05, 0, 0.12, 0.08, 1, 19.0, 10.0), bays: () => P(0, 1.4, 0, 0.12, 0.12, 1, 16.2, 6.8), noz: () => P(-5.6, 0.7, 0, 0.16, 0.1, 1, 8.0, 6.0), vent: () => P(6.0, 1.6, 0, 0.05, 0.1, 1, 8.0, 6.0) },
    chain: { all: () => P(0, 0.05, 0, 0.12, 0.08, 1, 19.0, 10.0), prep: () => P(-2.2, 2.4, 0, 0.12, 0.1, 1, 14.0, 5.4), sep: () => P(1.6, -1.8, 0, 0.12, 0.1, 1, 11.4, 5.4), out: () => P(-5.4, -1.7, 0, 0.12, 0.08, 1, 8.6, 5.4) },
    asm: { all: () => P(0, 0.05, 0, 0.12, 0.08, 1, 18.8, 9.8), fib: () => P(-1.0, 2.3, 0, 0.12, 0.08, 1, 11.6, 4.6), mod: () => P(0, -2.2, 0, 0.16, 0.14, 1, 13.6, 4.8) },
    net: { all: () => P(-1, 3.8, 0, 0.45, 0.62, 1, 44, 21), belly: () => P(2.9, 2.5, 0, 0.42, 0.42, 1, 8.4, 4.4), wing: () => P(-0.6, 3.0, 9.0, 0.35, 0.75, 1, 13, 7), tip: () => P(-2.6, 3.6, 13.4, 0.6, 0.6, 1, 8.4, 5) },
    twa: { all: () => P(-2, 0.6, 0, 0.42, 0.3, 1, 80, 26), tank: () => P(B.twa.c.x, B.twa.c.y - 0.1, 0, 0.42, 0.42, 1, 11.6, 5.8), below: () => P(B.twa.c.x, B.twa.c.y - 0.9, 0, 0.35, -0.1, 1, 11.0, 5.4) },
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
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, KC = { b: '#2f6fe0', g: '#2f9e5b', st: '#6b7784', r: '#e23a2c', y: '#b98518', o: '#e8721c' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
L0('box', [], 'Spark plug', '', KC.b, [-1.6, 3.55, -0.3], 1); const lbGas = L0('box', [], 'Fuel vapour and air', '', KC.y, [0.9, 1.0, 0.1], 1, () => !(BX.t >= 0 && BX.k === 'burns' && BX.t < 4)); L0('box', ['all', 'gas'], 'Liquid fuel', 'Jet A', KC.y, [1.4, -1.6, 0.1], 1); L0('box', [], 'Bursting disc', 'opens at 25 psi', KC.o, [5.0, 1.1, 0], 1, () => !BX.open); L0('box', ['all'], 'Heater', '', KC.r, [-1.0, -2.75, 0], 2); L0('box', ['all'], 'Oxygen gauge', '', KC.b, [-4.75, -2.25, -2.5], 2);
L0('wire', ['all', 'chafe'], '115 V wire', 'power for other systems', KC.r, [-7.6, 2.75, -0.4], 1); L0('wire', ['all', 'chafe'], 'Fuel gauge wire', 'normally very low voltage', KC.b, [-6.9, 1.15, -0.3], 1); L0('wire', ['all', 'chafe'], 'Worn insulation', '', KC.o, [-4.7, 2.0, 0], 1); L0('wire', ['all', 'probe'], 'Fuel probe', 'measures the level', KC.st, [4.9, 2.6, 0.2], 1); L0('wire', ['all', 'probe'], 'Deposits', 'on the terminal', KC.st, [3.2, 1.05, 0.1], 1); L0('wire', ['all'], 'Front spar', 'tank wall', KC.st, [-0.7, -1.4, 0.1], 2); L0('wire', ['all', 'chafe'], 'Voltage limiter', '', KC.g, [-1.75, 0.95, 0.2], 1, () => S.prot); L0('wire', ['all'], 'Fuel gauge', 'in the cockpit', KC.st, [-8.0, -0.6, -1.8], 3);
L0('tank', [], 'Nitrogen inlet', '', KC.b, [-6.4, 2.35, -0.2], 1, () => S.sys !== 'shut' && S.sys !== 'purge'); L0('tank', [], 'Vent', 'to the wing tip', KC.st, [7.7, 3.85, -0.3], 1); L0('tank', ['all'], 'Fuel', '', KC.y, () => V(4.4, FQ ? -1.35 + 3.9 * FQ.L : -1, 0.1), 2); const lbPack = L0('tank', ['all'], 'Air conditioning pack', 'hot', KC.r, [-2.2, -2.6, -0.3], 1, () => S.sys !== 'shut' && S.sys !== 'purge'); L0('tank', ['all', 'bays'], 'Holes in the beams', '', KC.st, [2.47, -0.1, 0.1], 2); L0('tank', ['all'], 'Fan', '', KC.y, [-6.9, -2.8, -0.2], 1, () => S.sys === 'purge'); L0('tank', ['bays', 'noz'], 'Fuel probe', '', KC.st, [-4.4, 0.6, -1.4], 3);
L0('chain', ['all', 'prep'], 'Bleed air', 'from the engines', KC.o, [-8.6, 2.9, 0], 1); L0('chain', ['all', 'prep'], 'Isolation valve', '', KC.y, [-7.2, 1.85, 0.3], 2); L0('chain', ['all', 'prep'], 'Ozone converter', '', KC.st, [-4.5, 3.6, 0], 1); L0('chain', ['all', 'prep'], 'Heat exchanger', '', KC.st, [-0.4, 1.0, 0.1], 1); L0('chain', ['all', 'prep'], 'Ram air', 'cold', KC.b, [1.1, 4.3, 0.1], 1); L0('chain', ['all', 'prep'], 'Temperature sensor', '', KC.r, [3.5, 2.05, 0], 2); L0('chain', ['all', 'sep'], 'Filter', '', KC.st, [5.6, -0.85, 0], 1); L0('chain', ['all', 'sep'], 'Air separation module', '', KC.b, [1.6, -0.55, 0], 1); L0('chain', ['all', 'sep'], 'Oxygen overboard', '', KC.r, [2.0, -3.7, 0.1], 1); L0('chain', ['all', 'sep', 'out'], 'Flow valve', 'low, mid, high', KC.y, [-4.75, -2.55, 0.3], 1); L0('chain', ['all', 'out'], 'Check valve', 'keeps fuel out', KC.r, [-6.4, -0.95, 0.2], 1); L0('chain', ['all', 'out'], 'Fuel tank', '', KC.y, [-8.5, -0.4, 0], 1);
L0('asm', ['all', 'fib'], 'One fibre, enlarged', '', KC.y, [-6.0, 3.75, 0], 1); L0('asm', ['all', 'fib'], 'Oxygen leaves', 'through the wall', KC.r, [-2.2, 4.3, 0.1], 1); L0('asm', ['all', 'fib'], 'Nitrogen stays', '', KC.b, [3.6, 2.45, 0.1], 1); L0('asm', ['all', 'mod'], 'Fibre bundle', 'many thousands', KC.y, [2.2, -1.55, 0.1], 1); L0('asm', ['all', 'mod'], 'Air in', '', KC.o, [-7.6, -1.6, 0.1], 1); L0('asm', ['all', 'mod'], 'To the tank', 'nitrogen-enriched', KC.b, [7.6, -1.6, 0.1], 1); L0('asm', ['all', 'mod'], 'Overboard', 'oxygen-enriched', KC.r, [1.4, -4.1, 0.1], 1);
L0('net', [], 'Centre tank', '', KC.b, () => V(1.6, 3.2, 0), 1); L0('net', ['all', 'belly'], 'Inerting system', '', KC.y, () => V(4.5, 2.2, 0.8), 1, () => S.sp === 'all' || S.view === 'belly'); L0('net', ['all', 'belly'], 'Bleed air', '', KC.o, () => V(3.2, 2.9, 5.6), 2, () => S.sp === 'all'); L0('net', ['all', 'tip'], 'Surge tank', 'vent opening', KC.st, () => B.net.tip, 1); L0('net', ['all', 'wing'], 'Wing tank', 'aluminium, not inerted', KC.y, () => V(0.2, 3.3, 7.5), 1); L0('net', ['belly'], 'Oxygen overboard', '', KC.r, () => V(3.7, 1.25, 1.1), 1, () => S.sp === 'all' && !!(NQ && NQ.m));
L0('twa', [], 'Centre wing tank', '', KC.y, () => B.twa.c.clone().add(V(0, 0.95, 0)), 1); L0('twa', ['tank', 'below'], 'Air conditioning packs', '', KC.r, () => B.twa.pk[1].clone().add(V(0, -0.3, 0.7)), 1); L0('twa', [], 'Fuel gauge wire', '', KC.b, () => V(26, -0.75, 1.5), 2, () => S.view === 'all'); L0('twa', ['all'], 'Short circuit', 'exact place unknown', KC.r, () => B.twa.scp, 1, () => TWQ.sho); L0('twa', ['tank', 'below'], 'Spark', '', KC.b, () => B.twa.spp, 1, () => TWQ.spk);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const MIX = { inert: 'inert', lean: 'too lean', rich: 'too rich', burns: 'flammable' }, PHN = { gate: 'at the gate', taxi: 'taxi out', climb: 'climb', cruise: 'cruise', descent: 'descent', approach: 'approach', 'taxi in': 'taxi in', open: 'in the hangar' }, FLN = { '': 'off', low: 'low', mid: 'mid', high: 'high' };
function hudHtml() {
  const m = S.mode;
  if (m === 'box') { const k = R.mix(S.tf, S.hf, S.ox); return row('Fuel', degC(BX.T)) + row('Altitude', S.hf ? ft(S.hf) : 'sea level') + row('Can burn from', degC(R.lfl(S.hf)) + ' to ' + degC(R.ufl(S.hf)), false, true) + row('Oxygen', p1(S.ox), S.ox > R.o2Lim(S.hf)) + row('Limit', p1(R.o2Lim(S.hf))) + row('Mixture', MIX[k], k === 'burns'); }
  if (m === 'wire') return row('Gauge wire', S.sho ? '115 V' : 'very low', S.sho) + row('At the probe', S.sho && !S.prot ? '115 V' : 'very low', S.sho && !S.prot) + row('Limiter', S.prot ? 'fitted' : 'none') + row('Fuel vapour', '48 °C') + row('Oxygen', p1(S.wox), S.wox > 12);
  if (m === 'tank' && FQ) return row(FQ.ph === 'open' ? 'Time' : 'Phase', FQ.ph === 'open' ? fmt(S.tm) + ' min' : PHN[FQ.ph]) + (FQ.ph === 'open' ? '' : row('Altitude', ft(FQ.h)) + row('Tank', degC(FQ.T), FQ.T > R.lfl(FQ.h))) + row('Nitrogen flow', FLN[FQ.m]) + (FQ.ph === 'open' ? row('Oxygen, lowest bay', p1(Math.min(...FQ.y)), Math.min(...FQ.y) < 19.5) : row('Oxygen, worst bay', p1(Math.max(...FQ.y)), Math.max(...FQ.y) > FQ.lim)) + (FQ.ph === 'open' ? row('Needed to enter', '19.5 %') : row('Limit', p1(FQ.lim)) + row('Mixture', MIX[FQ.k], FQ.k === 'burns'));
  if (m === 'chain') return row('Bleed air', '180 °C') + row('After cooling', degC(CH.T), CH.T > 95) + row('Isolation valves', CH.v2 > 0.5 ? 'open' : 'closed', CH.trip) + row('Flow', CH.v2 > 0.5 ? FLN[S.fm] : 'none') + row('Oxygen to the tank', CH.v2 > 0.5 ? p1(CH.a.y) : 'no flow', CH.trip);
  if (m === 'asm') return row('Pressure in', psi(S.pr), S.pr < 20) + row('Temperature', degC(S.tp), S.tp < 40) + row('Flow valve', FLN[S.fm]) + row('Oxygen in', '20.9 %') + row('Oxygen out', p1(AS.y), AS.y > 12) + row('Amount', fmt(AS.q * 1000) + ' l/min');
  if (m === 'net' && NQ) return row('Phase', PHN[S.ph === 'gate' ? 'gate' : S.ph]) + row('Altitude', ft(NQ.h)) + row('Nitrogen flow', FLN[NQ.m]) + row('Air at the vent', NQ.vent < -0.012 ? 'comes in' : NQ.vent > 0.012 ? 'goes out' : 'almost none', NQ.vent < -0.012) + row('Oxygen, worst bay', p1(Math.max(...NQ.y))) + row('Limit', p1(NQ.lim));
  return row(TWQ.h < 50 ? 'At the gate' : 'Altitude', TWQ.h < 50 ? fmt(TWQ.min) + ' min' : ft(TWQ.h)) + row('Centre tank', degC(TWQ.T), TWQ.T > R.lfl(TWQ.h)) + row('Burns above', degC(R.lfl(TWQ.h))) + row('Oxygen', p1(TWQ.o2), TWQ.o2 > 12) + row('Mixture', MIX[TWQ.k], TWQ.k === 'burns');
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
const BLUE = '#2b6fe0', RED = '#e23a2c', AMB = '#d98a12';
/* Zündbereich: waagrecht Treibstofftemperatur, senkrecht Höhe */
function drawBox(cvs, small) {
  const q = axes(cvs, small, 0, 40, [0, 10, 20, 30, 40], small ? [[0, '0'], [0.5, '50'], [1, '100 °C']] : [[0, '0'], [0.25, '25'], [0.5, '50'], [0.75, '75'], [1, '100 °C fuel']], '1,000 ft'), g = q.g, burns = S.ox > R.o2Lim(S.hf); g.fillStyle = burns ? 'rgba(226,58,44,.24)' : 'rgba(43,111,224,.16)'; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(q.X(clamp(R.lfl(i * 2000) / 100, 0, 1)), q.Y(i * 2)); for (let i = 20; i >= 0; i--) g.lineTo(q.X(clamp(R.ufl(i * 2000) / 100, 0, 1)), q.Y(i * 2)); g.closePath(); g.fill();
  line(g, 20, u => q.X(R.lfl(u * 40000) / 100), u => q.Y(u * 40), burns ? RED : BLUE, 3.5); line(g, 20, u => q.X(R.ufl(u * 40000) / 100), u => q.Y(u * 40), burns ? RED : BLUE, 3.5); note(q, small, 0.03, 2, 'too lean', q.muted); note(q, small, 0.52, 9, burns ? 'burns' : 'inert', burns ? RED : BLUE); note(q, small, 0.8, 24, 'too rich', q.muted); dot(g, q.X(clamp(BX.T === null ? S.tf : BX.T, 0, 100) / 100), q.Y((BX.h === null ? S.hf : BX.h) / 1000), burns ? RED : BLUE, small ? 10 : 8);
}
/* Sauerstoff in den drei Kammern über den Flug, Grenze gestrichelt, rot hinterlegt: brennbar */
function drawTank(cvs, small) {
  const F = flightOf(S), open = F.end === 60, q = axes(cvs, small, 0, 22, [0, 6, 12, 18], open ? [[0, '0'], [0.5, '30'], [1, '60 min']] : small ? [[0, '0'], [1, '150 min']] : [[0, 'gate'], [R.FT.off / 150, 'take-off'], [(R.FT.top + R.FT.tod) / 300, 'cruise'], [R.FT.land / 150, 'landing']], '% oxygen'), g = q.g, n = F.A.length - 1; let a = -1; g.fillStyle = 'rgba(226,58,44,.2)'; for (let i = 0; i <= n; i++) { const b = F.A[i].k === 'burns'; if (b && a < 0) a = i; if (a >= 0 && (!b || i === n)) { g.fillRect(q.X(a / n), q.top, q.X(i / n) - q.X(a / n), q.bot - q.top); if (!small) { g.fillStyle = RED; g.textAlign = 'left'; g.fillText('flammable', q.X(a / n) + 6, q.bot - 10); g.fillStyle = 'rgba(226,58,44,.2)'; } a = -1; } }
  if (!open) { g.globalAlpha = 0.35; line(g, 120, q.X, u => q.Y(R.alt(u * 150) / R.FT.crz * 20), q.muted, 2); g.globalAlpha = 1; } line(g, 60, q.X, u => q.Y(open ? 19.5 : R.o2Lim(R.alt(u * 150))), open ? '#0f8f56' : RED, 2.4, [7, 6]); ['#1c4fb8', '#5a97f5', AMB].forEach((c, k) => line(g, n, q.X, u => q.Y(F.A[Math.round(u * n)].y[k]), c, small ? 4 : 3)); if (!small) { note(q, small, open ? 0.02 : 0.02, open ? 19.6 : 12.1, open ? 'needed to enter' : 'limit', open ? '#0f8f56' : RED); const o = [['bay 1', '#1c4fb8'], ['bay 2', '#5a97f5'], ['bay 3', AMB]]; o.forEach(([t, c], i) => { g.fillStyle = c; g.textAlign = 'left'; g.fillText(t, q.X(0.72) + i * 54, q.top - 8); }); }
  const x = q.X(clamp(S.tm / F.end, 0, 1)); g.strokeStyle = q.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x, q.top); g.lineTo(x, q.bot); g.stroke(); if (FQ) { const v = open ? Math.min(...FQ.y) : Math.max(...FQ.y); dot(g, x, q.Y(v), (open ? v < 19.5 : v > FQ.lim) ? RED : BLUE, small ? 9 : 7); }
}
/* Luftzerleger: Reinheit über dem Durchfluss */
function drawAsm(cvs, small) { const q = axes(cvs, small, 0, 22, [0, 6, 12, 18], small ? [[0, 'little'], [1, 'much']] : [[0, 'little'], [0.5, 'amount of gas'], [1, 'much']], '% oxygen'), m = u => 0.03 + u * 0.4; limit(q, 12); note(q, small, 0.02, 12, 'limit up to 10,000 ft', RED); line(q.g, 24, q.X, u => q.Y(asmOf(S.pr, S.tp, m(u)).y), BLUE, 4); for (const k in R.FM) { const u = (R.FM[k] - 0.03) / 0.4, y = asmOf(S.pr, S.tp, k).y, on = S.fm === k; dot(q.g, q.X(u), q.Y(y), on ? y > 12 ? RED : BLUE : '#9aa8b8', on ? small ? 11 : 9 : small ? 7 : 5); if (!small) { q.g.fillStyle = q.muted; q.g.textAlign = 'center'; q.g.fillText(k, q.X(u), q.Y(y) + 24); } } }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
const setOut2 = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let f = '', t = '', y = '', a = '';
  if (m === 'box') { const k = BX.t >= 0 ? BX.k : ''; f = k === 'burns' ? BX.t < 0.2 ? 'Spark.' : bad('Explosion.') + ` The pressure ${BX.open ? 'burst the disc' : 'reaches ' + psi(BX.pk)}.` : k === 'inert' ? good('Only a spark.') + ' There is too little oxygen for a flame.' : k === 'lean' ? good('Only a spark.') + ' There is too little vapour, the mixture is too lean.' : k === 'rich' ? good('Only a spark.') + ' There is too much vapour for the oxygen, the mixture is too rich.' : 'The mixture is <b>' + MIX[R.mix(S.tf, S.hf, S.ox)] + '</b>. Press the button for a spark.'; }
  if (m === 'wire') f = !S.sho ? good('All in order.') + ' Only a tiny voltage reaches the probe.' : S.prot ? good('Stopped at the limiter.') + ' No spark in the tank.' : S.wox <= 12 ? 'There is a spark in the tank, but ' + good('the mixture is inert.') : bad('115 V in the tank.') + ' A spark jumps at the deposits.';
  if (m === 'tank' && FQ) { const w = Math.max(...FQ.y); t = FQ.ph === 'open' ? w < 10 && S.sys === 'shut' ? bad('Deadly.') + ` Only ${p1(FQ.av)} oxygen, and you do not notice it.` : Math.min(...FQ.y) < 19.5 ? bad('Do not enter yet.') + ' The fan pushes fresh air through the bays.' : good('Enough oxygen in every bay.') + ' Keep the fan and the meter running.' : FQ.k === 'burns' ? bad('Flammable.') + ' Warm vapour and enough oxygen. Only a spark is missing.' : w > FQ.lim ? `${bad('Not inert:')} one bay has ${p1(w)}. ` + (FQ.k === 'lean' ? 'At the moment the fuel is too cold to burn.' : '') : good('Inert.') + ` The worst bay has ${p1(w)}, the limit is ${p1(FQ.lim)}.`; if (FQ.vent < -0.012 && FQ.ph !== 'open') t += ' Outside air flows in through the vent.'; }
  if (m === 'chain') y = CH.trip ? bad('Shut off.') + ' The air was too hot. No more nitrogen until the cooling works.' : CH.T > 80 ? bad('Too hot.') + ' The controller will close the valves.' : good('Normal.') + ` The tank gets air with ${p1(CH.a.y)} oxygen.`;
  if (m === 'asm') y = AS.y <= 5 ? good('Very pure.') + ' But only a little gas.' : AS.y <= 12 ? good('Good enough.') + ' Below the limit of 12 %.' : bad('Too much oxygen.') + (S.tp < 40 ? ' The fibres are too cold.' : ''); if (m === 'asm' && S.pr < 20) y += ' At this pressure only a small amount comes out.';
  if (m === 'net' && NQ) a = S.ph === 'gate' ? 'The system is off. The nitrogen from the last flight stays in the tank.' : NQ.m === 'high' ? 'High flow. ' + good('The nitrogen keeps the outside air out.') : 'Low flow of very pure nitrogen. ' + (NQ.vent > 0.012 ? 'Gas leaves through the wing tips.' : '');
  if (m === 'twa') a = TWQ.safe ? good('Nothing happens.') + ' The spark finds too little oxygen.' : TWQ.hit ? bad('The vapour explodes.') + ' The pressure was high enough to break the tank apart.' : TWQ.sho ? 'Short circuit outside the tank. The voltage runs along the gauge wire.' : TWQ.h > 50 ? 'Climb. The limit falls faster than the tank cools.' : 'At the gate. The packs heat the tank from below.';
  for (const [id, x] of [['f', f], ['t', t], ['y', y], ['a', a]]) { const e = $('#' + id + 'Out'); if (x) setHtml(e, x); e.hidden = !x; }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'box') { if (BX.t >= 0 && BX.t < 6) c = BX.k === 'burns' ? ['red', 'Slow motion', BX.t < 0.2 ? 'Spark' : 'Explosion'] : ['green', 'Spark', { inert: 'No flame: inert', lean: 'No flame: too lean', rich: 'No flame: too rich' }[BX.k]]; }
  else if (m === 'wire') c = !S.sho ? null : S.prot ? ['green', 'Short circuit', 'Stopped outside'] : B.wire.k === 'burns' ? ['red', 'In the tank', 'Explosion'] : B.wire.k === 'inert' ? ['green', 'Spark in the tank', 'No flame: inert'] : ['amber', 'Short circuit', '115 V on the gauge wire'];
  else if (m === 'tank' && FQ) c = FQ.ph === 'open' ? [Math.min(...FQ.y) < 19.5 ? 'red' : 'green', 'Oxygen, lowest bay', p1(Math.min(...FQ.y))] : FQ.k === 'burns' ? ['red', PHN[FQ.ph], 'Flammable'] : Math.max(...FQ.y) > FQ.lim ? ['amber', PHN[FQ.ph], 'Not inert'] : ['green', PHN[FQ.ph], 'Inert'];
  else if (m === 'chain') c = CH.trip ? ['red', 'Overheat', 'Valves closed'] : CH.T > 80 ? ['amber', 'Air temperature', degC(CH.T)] : null;
  else if (m === 'twa') c = TWQ.safe ? ['green', 'Spark', 'No flame: inert'] : TWQ.hit ? ['red', ft(TWQ.h), 'Tank explosion'] : TWQ.sho ? ['amber', ft(TWQ.h), 'Short circuit'] : TWQ.h > 50 ? ['blue', 'Climb', ft(TWQ.h)] : ['amber', 'At the gate, packs on', fmt(TWQ.min) + ' min'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const PHT = { gate: 15, climb: 50, cruise: 90, descent: 112 }, clear = () => { BX = Object.assign(R.newBox(), { T: BX.T, h: BX.h, o2: BX.o2 }); };
const ACT = {
  fire: () => { to('box'); clear(); R.fire(BX, S); if (S.view === 'disc' && BX.k !== 'burns') go('all'); }, tf: v => { to('box'); clear(); S.tf = +v; }, hf: v => { to('box'); clear(); S.hf = +v; }, ox: v => { to('box'); clear(); S.ox = +v; }, mx: v => { to('box'); clear(); Object.assign(S, { std: { tf: 50, hf: 0, ox: 20.9 }, hi: { tf: 30, hf: 40000, ox: 14 }, lo: { tf: 55, hf: 5000, ox: 14 } }[v]); },
  sho: v => { to('wire'); S.sho = v === '1'; B.wire.reset(); }, prot: v => { to('wire'); S.prot = v === '1'; S.wox = 20.9; S.sho = true; B.wire.reset(); }, wox: v => { to('wire'); S.wox = +v; S.prot = false; S.sho = true; B.wire.reset(); },
  sys: v => { to('tank'); const o = S.sys === 'shut' || S.sys === 'purge', n = v === 'shut' || v === 'purge'; if (o !== n) S.tm = n ? 5 : 0; if (n) S.tm = Math.min(S.tm, 5); S.sys = v; if (n) S.run = true; else if (S.tm >= 149) S.tm = 0; }, heat: v => { to('tank'); if (S.sys === 'shut' || S.sys === 'purge') { S.sys = 'off'; S.tm = 0; } S.heat = v === '1'; if (S.tm > 100) S.tm = 0; }, fail: v => { ACT.sys('off'); ACT.heat(v === 'hot' ? '1' : '0'); }, tm: v => { to('tank'); S.tm = +v; S.run = false; if (S.sys === 'shut' || S.sys === 'purge') S.run = true; }, go: v => { to('tank'); S.run = v === '1'; if (S.run && S.tm >= flightOf(S).end - 1) S.tm = 0; },
  cool: v => { to('chain'); S.cool = v === '1'; if (S.cool) CH.trip = false; }, fm: v => { if (S.mode !== 'chain') to('asm'); S.fm = v; }, pr: v => { to('asm'); S.pr = +v; }, tp: v => { to('asm'); S.tp = +v; },
  ph: v => { to('net'); S.ph = v; S.sp = 'all'; }, sp: v => { to('net'); S.sp = v; },
  twa: v => { to('twa'); if (v === 'go') { S.ts = 0; S.tgo = true; } else { S.ts = +v; S.tgo = false; } }, tin: v => { to('twa'); S.tin = v === '1'; S.ts = R.TW.top - 1; S.tgo = true; },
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
    case 'view': case 'mode': case 'sys': case 'fm': case 'sp': return S[k] === v; case 'ph': return S.ph === v; case 'tf': case 'hf': case 'ox': case 'pr': case 'tp': return S[k] === +v; case 'sho': case 'heat': case 'cool': case 'tin': return S[k] === on; case 'prot': return S.prot === on && (on || S.wox > 12); case 'wox': return S.wox === +v && !S.prot;
    case 'tm': return (!S.run || S.sys === 'shut' || S.sys === 'purge') && Math.abs(S.tm - v) < 0.6; case 'go': return S.run === on && S.sys !== 'shut' && S.sys !== 'purge'; case 'fail': return S.sys === 'off' && S.heat === (v === 'hot'); case 'fire': return BX.t >= 0 && BX.t < 1; case 'twa': return v === 'go' ? S.tgo : !S.tgo && S.ts === +v; case 'mx': { const m = { std: [50, 0, 20.9], hi: [30, 40000, 14], lo: [55, 5000, 14] }[v]; return S.tf === m[0] && S.hf === m[1] && S.ox === m[2]; }
  }
  return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
const slide = (id, fn) => $('#' + id + 'Sl').addEventListener('input', e => { fn(+e.target.value); S.play = true; changed(); syncUi(); });
slide('tf', v => { clear(); S.tf = v; }); slide('hf', v => { clear(); S.hf = v; }); slide('ox', v => { clear(); S.ox = v; }); slide('tm', v => { S.tm = v; S.run = false; }); slide('pr', v => { S.pr = v; }); slide('tp', v => { S.tp = v; }); slide('ts', v => { S.ts = v; S.tgo = false; });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('see', v => seeThrough(v));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { box: 'Test chamber', wire: 'Fuel gauge wiring', tank: 'Centre tank', chain: 'Inerting system', asm: 'Separation module', net: 'A321neo', twa: 'TWA 800' }, CHART = { box: [drawBox, '#fCv'], tank: [drawTank, '#tCv'], asm: [drawAsm, '#yCv'] }, CHN = { box: 'When does it burn?', tank: 'Oxygen during the flight', asm: 'Much or pure' };
function syncUi() {
  const m = S.mode; for (const k of ['box', 'wire', 'tank', 'chain', 'asm', 'net', 'twa']) $('#' + k + 'Box').hidden = m !== k; for (const t of ['f', 't', 'y']) { const on = CHART[m] && CHART[m][1] === '#' + t + 'Cv'; $('#' + t + 'Cv').hidden = !on; $('#' + t + 'H').hidden = !on; if (on) $('#' + t + 'H').textContent = m === 'tank' && (S.sys === 'shut' || S.sys === 'purge') ? 'Oxygen in the open tank' : CHN[m]; }
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  sl('tf', S.tf, degC(S.tf)); sl('hf', S.hf, S.hf ? ft(S.hf) : 'sea level'); sl('ox', S.ox, p1(S.ox)); sl('pr', S.pr, psi(S.pr)); sl('tp', S.tp, degC(S.tp)); const E = flightOf(S).end; if (+$('#tmSl').max !== E) $('#tmSl').max = E;
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', TITLE[m]); hudCv.hidden = !CHART[m]; setOut2(lbPack.d.querySelector('small'), S.heat ? 'hot' : 'switched off'); setHtml(lbGas.d, S.ox <= R.o2Lim(S.hf) ? 'Vapour and nitrogen' : 'Fuel vapour and air'); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
const sl = (id, v, o) => { const e = $('#' + id + 'Sl'); if (+e.value !== v) e.value = v; setOut('#' + id + 'Out', o); };
function buildInfo() {
  const sp = [['Oxygen in air', '20.9 %'], ['Limit up to 10,000 ft', '12 %'], ['Limit at 40,000 ft', '14.5 %'], ['Jet A burns at sea level', '43 to 84 °C'], ['Flammable time allowed', '3 %, fleet average'], ['Oxygen needed to enter a tank', '19.5 %']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, uiK = '';
function place(dt) {
  const m = S.mode, u = part(m); shT += dt;
  if (m === 'box') { R.boxStep(BX, dt, S); u.upd(BX, dt); } else if (m === 'wire') u.upd(S, dt);
  else if (m === 'tank') { const F = flightOf(S); if (S.run) { const open = F.end === 60; S.tm = Math.min(F.end, S.tm + dt * (open ? 2.5 : 3)); if (S.tm >= F.end) S.run = false; } S.tm = Math.min(S.tm, F.end); FQ = F.at(S.tm); FQ.t = S.tm; u.upd(FQ, S, dt); if (document.activeElement !== $('#tmSl')) $('#tmSl').value = S.tm; setOut('#tmOut', FQ.ph === 'open' ? fmt(S.tm) + ' min' : PHN[FQ.ph] + ', ' + fmt(S.tm) + ' min'); }
  else if (m === 'chain') { if (!CH) CH = newChain(); const tg = CH.trip ? 60 : S.cool ? 70 : 150; CH.T += (tg - CH.T) * (1 - Math.exp(-dt / (CH.trip ? 6 : 2.6))); if (CH.T > 95) CH.trip = true; const v = CH.trip ? 0 : 1; CH.v1 += clamp(v - CH.v1, -dt * 1.6, dt * 1.6); CH.v2 += clamp(v - CH.v2, -dt * 1.6, dt * 1.6); CH.a = asmOf(40, 70, S.fm); u.upd(CH, S, dt); }
  else if (m === 'asm') { const k = dt ? 1 - Math.exp(-dt / 0.4) : 1; dispPr += (S.pr - dispPr) * k; dispTp += (S.tp - dispTp) * k; AS = asmOf(S.pr, S.tp, S.fm); u.upd(AS, { pr: dispPr, tp: dispTp }, dt); }
  else if (m === 'net') { NQ = R.flight ? flightOf({ sys: 'norm', heat: true }).at(PHT[S.ph]) : null; NQ.gnd = S.ph === 'gate'; u.upd(S, NQ, dt); }
  else { if (S.tgo) { S.ts = Math.min(R.TW.end, S.ts + dt); if (S.ts >= R.TW.end) S.tgo = false; } TWQ = R.twa(S.ts, S.tin); u.upd(TWQ, S, dt); setSky(); if (document.activeElement !== $('#tsSl')) $('#tsSl').value = S.ts; setOut('#tsOut', TWQ.h < 50 ? 'gate, ' + fmt(TWQ.min) + ' min' : ft(TWQ.h)); }
  if (m === 'net') setSky(); const uk = m + S.run + S.tgo + (CH && CH.trip) + (BX.t >= 0 && BX.t < 1) + BX.open; if (uk !== uiK) { uiK = uk; if (dt) syncUi(); }
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = m !== 'net' && m !== 'twa'; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = CHART[S.mode]; if (c && !$(c[1]).closest('.ar-panel').hidden) c[0]($(c[1])); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const c = CHART[S.mode]; if (c) c[0](hudCv, true); }
  camera.updateMatrixWorld(); stepAllVols(UT.value); stepBurns(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); CH = newChain(); setMode('box', 'all');
const TABS = { fire: ['box', 'wire'], tank: ['tank'], sys: ['chain', 'asm'], air: ['net', 'twa'] }, FIRST = { fire: 'box', tank: 'tank', sys: 'chain', air: 'net' };
Rahmen.init({ onTab: n => { if (TABS[n] && !TABS[n].includes(S.mode)) { S.play = true; setMode(FIRST[n]); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.INERT3D = { S, R, B, get st() { return { BX, CH, AS, FQ, TWQ, NQ }; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
