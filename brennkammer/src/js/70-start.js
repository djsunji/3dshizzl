// Start: Teil wählen, Kammer rechnen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { cut: makeCut, wall: makeWall, noz: makeNoz, ring: makeRingC, typ: makeTyp, eng: makeEng };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { cut: [0, -5.4, 30, 18], wall: [0, -4.6, 22, 16], noz: [0, -4.2, 22, 14], ring: [0, -8.6, 26, 16], typ: [0, -6.6, 20, 12], eng: [11, -5.2, 30, 16] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); if (m === 'ring') keyL.position.set(14, 12, 6); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || VIEWS[m][0][0]; buildViews(); slider(); place(0); snap = performance.now() + 600; go(S.view); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  cut: [['all', 'Whole chamber', 'All'], ['dif', 'Diffuser', 'Diffuser'], ['flame', 'Flame zone', 'Flame'], ['swirl', 'Swirl vanes', 'Swirl'], ['rear', 'Rear holes', 'Rear'], ['holes', 'From outside', 'Outside']],
  wall: [['all', 'Whole wall', 'Wall'], ['slot', 'Close up', 'Close'], ['edge', 'Cut edge', 'Edge'], ['spot', 'Middle part', 'Middle']],
  noz: [['all', 'Nozzle and spray', 'Spray'], ['tip', 'Tip', 'Tip'], ['valve', 'Inside', 'Inside']],
  ring: [['all', 'Whole ring', 'Ring'], ['bad', 'One nozzle', 'Nozzle'], ['low', 'Igniters', 'Igniters']],
  typ: [['all', 'Whole section', 'All'], ['top', 'Upper half', 'Upper'], ['front', 'From the front', 'Front'], ['crack', 'First tube', 'Tube']],
  eng: [['mid', 'Combustion chamber', 'Chamber'], ['all', 'Whole core', 'Core']],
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
// Ziel, Richtung zur Kamera, Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  return ({
    cut: { all: () => P(0.4, 0.2, -0.6, -0.1, 0.1, 1, 18.6, 10.4), dif: () => P(-5.2, 0.1, -0.4, -0.16, 0.12, 1, 7.4, 7.6), flame: () => P(-0.4, 0.05, -0.4, 0.06, 0.05, 1, 7.6, 5.7), swirl: () => P(-2.4, 0, -0.5, 0.62, 0.14, 1, 5.0, 4.2), rear: () => P(5.0, 0, -0.4, 0.1, 0.08, 1, 8.8, 6.4), holes: () => P(0.8, 1.2, -2.5, 0.12, 0.62, 1, 14, 8.6) },
    wall: { all: () => P(0, 0.2, -1.8, -0.12, 0.42, 1, 13.4, 7.6), slot: () => P(-1.0, 0.1, -0.6, -0.1, 0.34, 1, 6.2, 4.0), edge: () => P(0, 0.3, 0, 0.02, 0.05, 1, 12.6, 6.4), spot: () => P(1.0, 0, -0.8, 0.1, 0.5, 1, 6.6, 4.4) },
    noz: { all: () => P(-0.4, -0.3, 0, 0.05, 0.1, 1, 13.4, 9.4), tip: () => P(-0.4, 0, 0, 0.25, 0.12, 1, 5.4, 4.2), valve: () => P(-3.2, 0, 0, -0.1, 0.12, 1, 6.6, 3.6) },
    ring: { all: () => P(0, 0, 0, 1, 0.1, 0.34, 17, 17), bad: () => P(0.5, 2.2, -5.0, 1, 0.1, 0.12, 8, 7), low: () => P(0, -4.6, 0, 1, 0.12, 0.05, 17, 9) },
    typ: { all: () => P(-0.3, 0, 0, -0.3, 0.16, 1, 13.4, 10.8), top: () => P(0, 3.0, 0, -0.12, 0.14, 1, 11.6, 5.0), front: () => P(-0.5, 0, -0.8, -1, 0.12, 0.42, 11.6, 11.0), crack: () => P(-0.5, 3.4, 0, 0.12, 0.2, 1, 9.0, 5.2) },
    eng: { mid: () => P(11.6, 1.1, 0, 0.02, 0.1, 1, 6.6, 4.0), all: () => P(10.4, 0, 0, -0.1, 0.14, 1, 20, 8.2) },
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

/* ---------- Zustand der Kammer ---------- */
let ST = R.state({});
const CASES = { to: { pw: 100, alt: 0 }, cru: { pw: 80, alt: 35000 }, idl: { pw: 7, alt: 35000 }, slam: { pw: 100, alt: 0, fu: 30 }, dec: { pw: 100, alt: 0, fu: 50 }, rain: { pw: 7, alt: 10000, wet: 1 }, gnd: { pw: 7, alt: 0 } };
const solve = () => R.state({ pw: S.pw, alt: S.alt, fu: S.fu / 100, wet: S.wet, dome: S.dome });
const loopOn = () => S.mode === 'cut' && S.ch === 'loop', dead = () => S.mode === 'cut' && (ST.out || S.dead), wallS = () => Object.assign({}, S, { Tg: ST.TP - 273, Tc: ST.T3 - 273 }), WMN = { none: 'none', film: 'slots', eff: 'fine holes' };

/* ---------- Beschriftungen ---------- */
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), LV = V(), W3 = p => () => LV.set(...p);
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(get) : get, cond ? () => a() && cond() : a, pr); };
const rich = () => S.dome === 'rich', lean = () => S.dome === 'lean';
L0('cut', ['all', 'dif'], 'Diffuser', 'slows the air', KC.st, [-5.9, 0.95, 0], 2); L0('cut', ['all', 'dif', 'swirl', 'flame'], 'Fuel nozzle', '', KC.fuel, () => LV.set(...(S.view === 'swirl' || S.view === 'flame' ? [-3.7, 0.4, 0.1] : [-4.45, S.view === 'dif' ? 2.6 : 4.3, 0.2])), 2); L0('cut', ['all', 'swirl', 'flame'], 'Swirl vanes', 'spin the air', KC.sw, [-3.05, 1.0, 0], 1, rich); L0('cut', ['all', 'flame', 'holes'], 'First holes', '20 % of the air', KC.pr, () => LV.set(...(S.view === 'flame' ? [0.55, phone() ? -2.1 : 2.15, 0] : [0.55, 2.75, 0])), 1, rich);
L0('cut', ['all', 'rear', 'holes'], 'Rear holes', '20 % of the air', KC.di, () => LV.set(S.view === 'all' && phone() ? 4.4 : 3.2, 2.75, 0), 1, rich); L0('cut', ['all', 'rear', 'holes'], 'Cooling slots', '40 % of the air', KC.co, () => LV.set(...(S.view === 'rear' ? [4.55, -2.0, 0] : [1.8, -2.2, 0])), 2); L0('cut', ['all', 'rear', 'holes'], 'Turbine vanes', 'the gas arrives here', KC.st, [8.3, 1.75, 0], 2); L0('cut', ['all', 'flame'], 'Flame zone', '', KC.hot, [-0.9, -1.5, 0.1], 2); L0('cut', ['all', 'rear'], 'Mixing zone', '', KC.di, [5.0, 0.3, 0.1], 3);
L0('cut', ['flame', 'swirl'], 'Backflow', 'hot gas returns', KC.bad, [-0.7, 0.35, 0.1], 1, () => rich()); L0('cut', ['flame', 'swirl', 'all'], 'Fuel spray', '', KC.fuel, [-1.8, -0.35, 0.1], 2, () => S.spl); L0('cut', ['all', 'holes', 'dif'], 'Casing', '', KC.st, [-2.4, 4.3, 0], 4); L0('cut', ['all', 'holes'], 'Igniter', 'for the start only', KC.st, () => LV.copy(pos3(-0.35, 5.5, PIT / 2)), 3); L0('cut', ['flame', 'swirl', 'all'], 'Pilot flame', 'rich, small', KC.hot, [-1.2, 0.35, 0.1], 1, lean); L0('cut', ['flame', 'swirl', 'all'], 'Main mixer', 'lean, much air', KC.sw, [-2.9, 1.75, 0], 1, lean);
const wlF = () => S.wm === 'film'; L0('wall', [], 'Hot gas', '', KC.hot, () => LV.set(S.view === 'slot' ? -2.6 : -4.6, S.view === 'slot' ? 1.25 : 2.6, 0), 1); L0('wall', [], 'Cooling air', 'from the compressor', KC.cold, () => LV.set(S.view === 'slot' ? 0.6 : S.view === 'spot' ? 3.0 : 4.4, -1.6, 0), 2); L0('wall', [], 'Metal wall', '', KC.st, () => LV.set(S.view === 'slot' ? -3.4 : S.view === 'spot' ? -0.6 : -3.3, -0.2, 0), 2); L0('wall', [], 'Cooling slot', '', KC.cold, () => LV.set(...(S.view === 'slot' ? [-1.3, -0.35, 0] : [-5.1, -0.3, 0])), 1, wlF); L0('wall', [], 'Air film', 'protects the metal', KC.cold, () => LV.set(...(S.view === 'slot' ? [0.7, 0.2, 0] : [-3.2, 0.25, 0])), 2, () => S.wm !== 'none'); L0('wall', [], 'Fine holes', '', KC.cold, [-0.4, 0.15, -0.9], 1, () => S.wm === 'eff'); L0('wall', [], 'Ceramic layer', '', '#cdbf97', [1.4, 0.15, 0], 1, () => S.coat); L0('wall', [], 'Blocked slot', 'no air', KC.bad, [-1.6, -0.6, 0], 1, () => S.block && wlF()); const hotL = L0('wall', [], 'Hot spot', '', KC.bad, [1.5, 0.35, 0], 1, () => WMX.max > R.LIMIT);
L0('noz', [], 'Fuel nozzle', '', KC.st, [-3.4, 1.4, 0], 2); L0('noz', ['all'], 'Spray cone', '', KC.fuel, () => LV.set(3.4, Math.min(3.4, 0.4 + 3 * Math.tan(R.noz(S.nt, S.q).ang * DEG) * 0.75), 0), 1); L0('noz', [], 'Small hole', 'always open', KC.fuel, [-0.15, 0.12, 0], 1, () => S.nt === 'dup'); L0('noz', [], 'Large ring', 'high flow only', KC.warn, [-0.9, -1.3, 0], 1, () => S.nt === 'dup'); L0('noz', [], 'Pressure valve', '', KC.st, () => LV.set(-4.4 + (B.noz ? B.noz.pv.position.x : 0), 0.85, 0), 1, () => S.nt === 'dup'); L0('noz', [], 'Fuel film', '', KC.fuel, [-0.9, 1.1, 0], 1, () => S.nt === 'air'); L0('noz', [], 'Fast air', '', KC.cold, [-2.6, 2.4, 0], 2, () => S.nt === 'air'); L0('noz', [], 'Coke', '', KC.bad, [0.1, -0.8, 0], 1, () => S.coke);
L0('ring', [], 'Igniter', 'on this side', KC.st, () => LV.copy(pos3(-0.35, 5.6, 6.5 * PIT)).multiplyScalar(0.4).add(V(0, RA * 0.4, 0)), 1); L0('ring', [], 'Igniter', '', KC.st, () => LV.copy(pos3(-0.35, 5.6, 13.5 * PIT)).multiplyScalar(0.4).add(V(0, RA * 0.4, 0)), 2); L0('ring', ['all'], 'Dome with nozzles', '20 in a ring', KC.st, () => B.ring ? B.ring.w(phone() ? 17 : 0, 2.4) : LV, 2); L0('ring', [], 'Bad nozzle', '', KC.bad, () => B.ring ? B.ring.w(BADC, 2.4) : LV, 1, () => S.bad); L0('ring', [], 'Hot streak', '', KC.bad, () => B.ring ? B.ring.w(BADC + 1.4, -1.8) : LV, 2, () => S.bad && S.map);
const ty = (...k) => () => k.includes(S.ty); L0('typ', ['all', 'top'], 'Single can', 'own casing', KC.st, () => LV.set(phone() ? -1.5 : 1.6, phone() ? -4.9 : 4.4, 0), 1, ty('can')); L0('typ', ['all', 'top', 'crack'], 'Flame tube', '', KC.hot, () => LV.set(...(S.ty === 'rev' ? [0.4, 4.0, 0] : [1.2, 4.05, 0])), 1, ty('tub', 'rev')); L0('typ', ['all', 'top', 'crack', 'front'], 'Common casing', 'for all tubes', KC.st, () => LV.set(S.view === 'crack' ? 2.8 : -3.2, S.view === 'crack' ? 2.1 : 4.65, 0), 2, ty('tub')); L0('typ', ['all', 'front', 'top'], 'Cross-fire tube', '', KC.warn, () => { const th = S.ty === 'tub' ? PI_T * 1.5 : Math.PI / 4 * 1.5; return LV.set(-1.2, 3.15 * Math.cos(th), -3.15 * Math.sin(th)); }, 1, ty('can', 'tub')); const PI_T = TAU / 9; L0('typ', ['all', 'top', 'front'], 'Annular liner', 'one ring', KC.hot, () => LV.set(phone() ? 1.6 : 0.4, phone() ? -3.6 : 4.1, 0), 1, ty('ann')); L0('typ', ['all', 'top', 'front'], 'Fuel nozzle', '', KC.fuel, () => LV.set(...(S.ty === 'rev' ? [2.9, 3.4, 0] : [-3.4, 3.2, 0])), 2, ty('ann', 'rev')); L0('typ', ['all', 'top'], 'Turbine', 'inside the ring', KC.st, [0, 1.6, 0], 1, ty('rev')); L0('typ', ['all'], 'Shaft', '', KC.cold, [3.9, 0.5, 0.2], 4, ty('can', 'tub', 'ann')); L0('typ', ['crack', 'all', 'top'], 'Crack', 'flame hits the casing', KC.bad, () => LV.set(...B.typ.crO), 1, () => S.ty === 'tub' && S.crack);
const E3 = (s, r) => [s * KE, r * KE, 0]; L0('eng', [], 'Compressor', '', KC.cold, E3(1.55, 0.24), 1); L0('eng', [], 'Combustion chamber', '', KC.hot, E3(1.95, 0.345), 1); L0('eng', [], 'Turbine', '', KC.warn, () => LV.set(...(S.view === 'mid' ? E3(2.19, phone() ? 0.2 : 0.29) : E3(2.7, 0.5))), 1);

/* ---------- Anzeigen ---------- */
let WMX = R.wallMax({ mode: 'film' });
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const afr = () => ST.far > 1e-4 ? fmt(ST.afr) + ' : 1' : 'no fuel', PAT = () => R.pattern(ST, S.bad ? BADC : -1, 0.35);
function hudHtml() {
  const m = S.mode, d = dead();
  if (m === 'cut') { if (S.ch === 'loop') return row('Air to fuel', afr(), d) + row('Weak limit', fmt(R.AF(ST.lim.lo)) + ' : 1') + row('Chamber pressure', fmt(ST.P3) + ' bar') + row('Flame', d ? 'OUT' : ST.ph - ST.lim.lo < 0.08 ? 'unsteady' : 'steady', d || ST.ph - ST.lim.lo < 0.08); if (S.ch === 'gas') return row('Thrust', pct(S.pw)) + row('Fuel burned', d ? '0 %' : f1(100 * ST.eta) + ' %') + row('CO', f1(ST.co) + ' g/kg') + row('NOx', f1(ST.nox) + ' g/kg'); if (S.ch === 'speed') return row('Before the diffuser', '150 m/s') + row('After the diffuser', '25 m/s') + row('Pressure', fmt(ST.P3) + ' bar') + row('Air temperature', cel(ST.T3)); return row('Thrust', pct(S.pw)) + row('Air to fuel', afr()) + row('Air from compressor', cel(ST.T3)) + row('Hottest zone', d ? cel(ST.T3) : cel(Math.max(ST.TP, ST.TS))) + row('At the turbine', cel(d ? ST.T3 : ST.T4)); }
  if (m === 'wall') return row('Gas', cel(ST.TP)) + row('Hottest metal', grad(WMX.max), WMX.max > R.LIMIT) + row('Mean metal', grad(WMX.mean), WMX.mean > R.LIMIT) + row('Cooling air', pct(R.AIR[S.wm]) + ' of all');
  if (m === 'noz') { const n = R.noz(S.nt, S.q); return row('Fuel flow', pct(S.q)) + row('Fuel pressure', (n.dp < 10 ? f1(n.dp) : fmt(n.dp)) + ' bar', false) + row('Drop size', (n.d / 1000).toFixed(2) + ' mm', !n.ok) + row('Spray', S.coke ? 'streaks' : n.ok ? 'fine mist' : 'big drops', !n.ok || S.coke); }
  if (m === 'ring') { const p = PAT(), n = B.ring ? B.ring.n : 20; return row('Nozzles burning', n + ' of 20', n < 20) + (n === 20 ? row('Mean', grad(p.mean)) + row('Hottest place', grad(p.max), S.bad) : row('Mean', '–') + row('Hottest place', '–')); }
  if (m === 'typ') { const t = TYD[S.ty]; return row('Flame tubes', t[1]) + row('Pressure loss', t[2]) + row('Outlet', t[3]) + row('Wall to cool', t[4]); }
  return row('Thrust', pct(S.pw)) + row('Pressure before', f1(ST.P3) + ' bar') + row('Pressure after', f1(ST.P3 * 0.95) + ' bar') + row('Air before', cel(ST.T3)) + row('Gas after', cel(ST.T4));
}
const TYD = { can: ['Can', '8 separate', 'about 7 %', 'uneven', 'much'], tub: ['Can-annular', '9 in one casing', 'about 6 %', 'fairly even', 'medium'], ann: ['Annular', '1 ring', 'about 5 %', 'even', 'little'], rev: ['Reverse flow', '1 folded ring', 'higher', 'even', 'much'] };
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
const txt = (q, s, x, y, c, al, small) => { q.g.font = `600 ${small ? 21 : 18}px ${FONT}`; q.g.textAlign = al || 'left'; q.g.fillStyle = c || q.muted; q.g.fillText(s, x, y); };
// Achsen: senkrecht min…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = ys.length ? 62 : 14, Rr = 16, top = small ? 14 : 34, bot = H - 34; q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), -0.02, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 3 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small && unit) g.fillText(unit, 6, 20); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + g.measureText(t).width / 2, W - g.measureText(t).width / 2 - 4), bot + 26); return q;
}
const XA = -8.2, XB = 8, xu = u => lerp(XA, XB, u), ux = x => (x - XA) / (XB - XA), ZX = [[0.1, 'diffuser'], [0.45, 'flame'], [0.75, 'mixing'], [0.97, 'turbine']];
function drawTemp(cvs, small) { const q = axes(cvs, small, 0, 2200, [0, 500, 1000, 1500, 2000], ZX, 'Gas temperature on the way, °C'), t = u => dead() ? ST.T3 - 273 : R.along(ST, xu(u)).T - 273; q.g.fillStyle = 'rgba(220,51,64,.10)'; q.g.fillRect(q.X(0), q.Y(2200), q.X(1) - q.X(0), q.Y(1300) - q.Y(2200)); line(q.g, 100, q.X, u => q.Y(t(u)), KC.hot, 6); q.g.setLineDash([7, 6]); q.g.strokeStyle = KC.bad; q.g.lineWidth = 2; q.g.beginPath(); q.g.moveTo(q.X(0), q.Y(1300)); q.g.lineTo(q.X(1), q.Y(1300)); q.g.stroke(); q.g.setLineDash([]); txt(q, small ? 'wall melts' : 'the metal of the wall melts', q.X(0.01), q.Y(1300) - 8, KC.bad, 'left', small); }
function drawSpeed(cvs, small) { const q = axes(cvs, small, 0, 160, [0, 50, 100, 150], ZX, 'Speed of the air in m/s, and pressure in %'); line(q.g, 100, q.X, u => q.Y(R.along(ST, xu(u)).v), KC.ok, 6); line(q.g, 100, q.X, u => q.Y(R.along(ST, xu(u)).p), KC.di, 5, [12, 7]); txt(q, 'speed', q.X(0.2), q.Y(150) + 6, KC.ok, 'left', small); txt(q, 'pressure, %', q.X(0.42), q.Y(100) - 10, KC.di, 'left', small); }
function drawShare(cvs, small) { const q = chartBase(cvs), sh = ST.sh, L = [['Swirl vanes', sh.sw, KC.sw], ['First holes', sh.pr, KC.pr], ['Rear holes', sh.di, KC.di], ['Wall cooling', sh.co, KC.co]], h = q.H / 4; L.forEach(([n, v, c], i) => { const y = i * h + h * 0.2, w = (q.W - 250) * v / 0.75; q.g.fillStyle = q.grid; q.g.fillRect(170, y, q.W - 250, h * 0.6); q.g.fillStyle = c; q.g.fillRect(170, y, Math.max(2, w), h * 0.6); txt(q, n, 6, y + h * 0.42, q.ink, 'left', small); txt(q, pct(v * 100), q.W - 6, y + h * 0.42, q.ink, 'right', small); }); }
function drawMix(cvs, small) { const L = [['nozzle', ST.phiS], ['flame', ST.phiP], ['mixing', ST.phiD], ['turbine', ST.phi]], q = axes(cvs, small, 0, 140, [0, 50, 100], [], 'kg of air for each kg of fuel'), w = (q.X(1) - q.X(0)) / 4; L.forEach(([n, p], i) => { const v = 1 / (p * R.FST), x = q.X(0) + i * w + w * 0.18, y = q.Y(Math.min(v, 138)); q.g.fillStyle = i === 1 ? KC.hot : KC.cold; q.g.fillRect(x, y, w * 0.64, q.bot - y); txt(q, fmt(v), x + w * 0.32, y - 7, q.ink, 'center', small); txt(q, n, x + w * 0.32, q.bot + 26, q.muted, 'center', small); }); q.g.strokeStyle = KC.ok; q.g.lineWidth = 3; q.g.setLineDash([8, 6]); q.g.beginPath(); q.g.moveTo(q.X(0), q.Y(15)); q.g.lineTo(q.X(1), q.Y(15)); q.g.stroke(); q.g.setLineDash([]); }
/* Schleife: waagrecht Belastung (viel Luft bei wenig Druck), senkrecht Treibstoff */
function drawLoop(cvs, small) {
  const q = axes(cvs, small, 0, 3.2, [], [[0.2, 'high pressure'], [0.82, 'thin air']], 'Where a flame can burn'), g = q.g, w = S.wet, E = 1, X = l => q.X(l / 1.12), P = []; for (let i = 0; i <= 40; i++) { const l = i / 40 * E; P.push([X(l), q.Y(R.limits(l, w).hi)]); } for (let i = 40; i >= 0; i--) { const l = i / 40 * E; P.push([X(l), q.Y(Math.min(R.limits(l, w).lo, R.limits(l, w).hi))]); }
  g.fillStyle = 'rgba(255,138,58,.22)'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.strokeStyle = KC.hot; g.lineWidth = 5; g.stroke(); txt(q, 'too much fuel', q.X(0.98), q.top + 18, q.muted, 'right', small); txt(q, 'too little fuel', q.X(0.98), q.bot - 10, q.muted, 'right', small); txt(q, 'flame burns', q.X(0.2), q.Y(1.75), KC.hot, 'left', small); dot(g, X(Math.min(ST.L, 1.1)), q.Y(Math.min(ST.ph, 3.15)), dead() ? KC.bad : KC.ok, small ? 12 : 10);
}
function drawGas(cvs, small) { const q = axes(cvs, small, 0, 45, [0, 10, 20, 30, 40], small ? [[0.05, 'idle'], [1, 'take-off']] : [[0.05, 'idle'], [0.5, '50 % thrust'], [1, 'take-off']], 'Grams for each kg of fuel'), s = u => R.state({ pw: 7 + 93 * u, dome: S.dome }), o = u => R.state({ pw: 7 + 93 * u, dome: 'rich' }); if (S.dome === 'lean') line(q.g, 50, q.X, u => q.Y(o(u).nox), KC.di, 2.5, [8, 6]); line(q.g, 50, q.X, u => q.Y(s(u).nox), KC.di, 6); line(q.g, 50, q.X, u => q.Y(s(u).co), KC.st, 6); txt(q, 'CO', q.X(0.12), q.top + 22, KC.st, 'left', small); txt(q, S.dome === 'lean' ? 'NOx, lean' : 'NOx', q.X(0.97), q.Y(s(1).nox) + (S.dome === 'lean' ? 30 : -12), KC.di, 'right', small); const u = clamp((S.pw - 7) / 93, 0, 1); dot(q.g, q.X(u), q.Y(s(u).nox), KC.di, small ? 10 : 8); dot(q.g, q.X(u), q.Y(s(u).co), KC.st, small ? 10 : 8); }
function drawWall(cvs, small) { const o = { mode: S.wm, coat: S.coat, block: S.block, Tg: ST.TP - 273, Tc: ST.T3 - 273 }, q = axes(cvs, small, 400, 1700, [500, 1000, 1500], [[0.03, 'front'], [1, 'rear']], 'Metal temperature along the wall, °C'), h = (T, c, t) => { q.g.setLineDash([7, 6]); q.g.strokeStyle = c; q.g.lineWidth = 2; q.g.beginPath(); q.g.moveTo(q.X(0), q.Y(T)); q.g.lineTo(q.X(1), q.Y(T)); q.g.stroke(); q.g.setLineDash([]); txt(q, t, q.X(0.99), q.Y(T) - 7, c, 'right', small); }; h(R.MELT, KC.bad, 'melts'); h(R.LIMIT, KC.warn, 'long life'); line(q.g, 120, q.X, u => q.Y(R.wall(u * R.WL, o).Tw), WMX.max > R.LIMIT ? KC.bad : KC.ok, 6); }
function drawNoz(cvs, small) { const q = axes(cvs, small, 0, 300, [0, 100, 200, 300], small ? [[0.05, '0'], [1, 'flow 100 %']] : [[0.03, '0'], [0.5, 'fuel flow 50 %'], [1, '100 %']], 'Size of the drops in thousandths of a mm'); for (const [t, c] of [['sim', KC.bad], ['dup', KC.cold], ['air', KC.ok]]) line(q.g, 60, u => q.X(0.05 + 0.95 * u), u => q.Y(Math.min(305, R.noz(t, 5 + 95 * u).d)), c, t === S.nt ? 7 : 2.5, t === S.nt ? null : [9, 6]); txt(q, { sim: 'one hole', dup: 'duplex', air: 'airblast' }[S.nt], q.X(0.97), q.top + 24, { sim: KC.bad, dup: KC.cold, air: KC.ok }[S.nt], 'right', small); dot(q.g, q.X(S.q / 100), q.Y(Math.min(300, R.noz(S.nt, S.q).d)), KC.fuel, small ? 11 : 9); }
function drawRing(cvs, small) { const q = axes(cvs, small, 600, 1800, [600, 1000, 1400, 1800], [[0.03, small ? '1' : 'nozzle 1'], [1, small ? '20' : 'nozzle 20']], 'Gas temperature around the ring, °C'), b = S.bad ? BADC : -1, lit = B.ring ? B.ring.n === 20 : true; if (!lit) { txt(q, 'the ring does not burn yet', q.X(0.5), (q.top + q.bot) / 2, q.muted, 'center', small); return; } line(q.g, 160, q.X, u => q.Y(R.exitT(ST, u * 19, 0.56, b, 0.35)), S.bad ? KC.bad : KC.hot, 5); const m = PAT().mean; line(q.g, 1, q.X, () => q.Y(m), q.muted, 2.5, [8, 6]); txt(q, 'mean', q.X(0.99), q.Y(m) + 24, q.muted, 'right', small); }
function drawTyp(cvs, small) { const q = chartBase(cvs), L = [['Can', 7, 'can'], ['Can-annular', 6, 'tub'], ['Annular', 5, 'ann']], h = (q.H - 34) / 3; txt(q, 'Pressure loss', 6, 22, q.muted, 'left', small); L.forEach(([n, v, k], i) => { const y = 34 + i * h + h * 0.18; q.g.fillStyle = S.ty === k ? KC.hot : q.grid; q.g.fillRect(170, y, (q.W - 260) * v / 7.5, h * 0.62); txt(q, n, 6, y + h * 0.42, q.ink, 'left', small); txt(q, v + ' %', q.W - 6, y + h * 0.42, q.ink, 'right', small); }); }
function drawCore(cvs, small) { const q = axes(cvs, small, 0, 100, [], small ? [[0.25, 'compressor'], [0.88, 'turbine']] : [[0.27, 'compressor'], [0.6, 'chamber'], [0.85, 'turbine']], 'Pressure and temperature through the core'), s = u => lerp(0.4, 3.05, u), a = (1.84 - 0.4) / 2.65, b = (2.08 - 0.4) / 2.65; q.g.fillStyle = 'rgba(255,138,58,.2)'; q.g.fillRect(q.X(a), q.top, q.X(b) - q.X(a), q.bot - q.top); line(q.g, 120, q.X, u => q.Y(coreAt(s(u), ST)[1] / 34 * 100), KC.di, 6); line(q.g, 120, q.X, u => q.Y(coreAt(s(u), ST)[0] / 2100 * 100), KC.hot, 6); txt(q, 'pressure', q.X(0.02), q.top + 22, KC.di, 'left', small); txt(q, 'temperature', q.X(0.02), q.top + (small ? 48 : 46), KC.hot, 'left', small); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'cut') h = dead() ? bad('Flame out.') + (ST.out === 'rich' ? ' Too much fuel for the air in the flame zone.' : ST.out ? ' Too little fuel for this much air.' : ' The mixture fits again. It needs a spark.') : ST.ph - ST.lim.lo < 0.08 ? '<b>Close to the weak limit.</b> The flame flickers.' : good('Steady flame.') + ` ${cel(Math.max(ST.TP, ST.TS))} in the hottest zone, ${cel(ST.T4)} at the turbine.`;
  else if (m === 'wall') h = WMX.max > R.MELT ? bad('Burn-through.') + ` The metal reaches ${grad(WMX.max)}.` : WMX.max > R.LIMIT ? '<b>Too hot for a long life:</b> ' + grad(WMX.max) + '.' : good('The wall holds.') + ` Hottest place ${grad(WMX.max)}.`;
  else if (m === 'noz') { const n = R.noz(S.nt, S.q); h = S.coke ? bad('Streaks.') + ' Coke at the tip disturbs the spray.' : n.ok ? good('Fine mist.') + ' The fuel turns into vapour at once.' : bad('Big drops.') + ' They burn late and make smoke.'; }
  else if (m === 'ring') { const n = B.ring.n; h = n === 0 ? '<b>Dark.</b> Fuel and air are there, the spark is missing.' : n < 20 ? `<b>The flame spreads:</b> ${n} of 20.` : S.bad ? bad('Hot streak') + ` behind nozzle ${BADC + 1}.` : good('Even ring.') + ' All nozzles burn alike.'; }
  else if (m === 'typ') h = { can: '<b>Can:</b> 8 cans, each with its own casing.', tub: '<b>Can-annular:</b> 9 flame tubes in one casing, like the JT8D.', ann: '<b>Annular:</b> one ring with many nozzles, the standard today.', rev: '<b>Reverse flow:</b> the chamber is wrapped around the turbine.' }[S.ty] + (S.crack && S.ty === 'tub' ? ' ' + bad('One tube is cracked.') : '');
  else h = `The gas leaves the chamber at <b>${cel(ST.T4)}</b>. The pressure has fallen by about 5 %.`;
  setHtml($('#' + OUT[m]), h);
}
const OUT = { cut: 'cOut', wall: 'wOut', noz: 'nOut', ring: 'nOut', typ: 'tOutB', eng: 'tOutB' }, CVB = { cut: 'c', wall: 'w', noz: 'n', ring: 'n', typ: 't', eng: 't' };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode; if (m === 'cut') c = dead() ? ['red', 'Flame', 'Flame out'] : ST.ph - ST.lim.lo < 0.08 ? ['amber', 'Flame', 'Close to the weak limit'] : null; else if (m === 'wall') c = WMX.max > R.MELT ? ['red', 'Wall', B.wall.dm > 0.4 ? 'Burned through' : 'Too hot'] : WMX.max > R.LIMIT ? ['amber', 'Wall', 'Too hot for a long life'] : null; else if (m === 'ring' && B.ring.n < 20) c = B.ring.n || B.ring.spk > 0 ? ['amber', 'Ring', B.ring.n + ' of 20 burning'] : ['blue', 'Ring', 'Not lit']; else if (m === 'typ' && S.crack && S.ty === 'tub') c = ['red', 'Flame tube', 'Cracked'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function reset() { Object.assign(S, { pw: 100, alt: 0, fu: 100, wet: 0, dome: 'rich', col: 'air', spl: true, cs: '', dead: false, wm: 'film', coat: false, block: false, nt: 'sim', q: 100, coke: false, ign: 2, bad: false, map: false, ty: 'ann', crack: false, ch: 'temp' }); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (...m) => { if (!m.includes(S.mode)) act('mode:' + m[0]); }, loop = () => { to('cut'); S.ch = 'loop'; };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); setMode(v); if (v === 'ring') B.ring.full(); if (v === 'eng') S.ch = 'core'; } }
  else if (k === 'pw') { to('cut', 'eng', 'wall', 'ring'); S.pw = +v; S.alt = S.wet = 0; S.fu = 100; S.dead = false; S.cs = ''; } else if (k === 'fu') { loop(); S.fu = +v; if (S.cs === 'slam' || S.cs === 'dec') S.cs = 'to'; }
  else if (k === 'case') { loop(); S.wet = 0; S.fu = 100; Object.assign(S, CASES[v]); S.cs = v; S.dead = false; }
  else if (k === 'dome') { to('cut'); S.dome = v; } else if (k === 'col') { to('cut'); S.col = v; } else if (k === 'spl') { to('cut'); S.spl = v === '1'; }
  else if (k === 'wm') { to('wall'); S.wm = v; if (v !== 'film') S.block = false; } else if (k === 'coat') { to('wall'); S.coat = v === '1'; } else if (k === 'block') { to('wall'); S.block = v === '1'; if (S.block) S.wm = 'film'; }
  else if (k === 'nt') { to('noz'); S.nt = v; } else if (k === 'q') { to('noz'); S.q = +v; } else if (k === 'coke') { to('noz'); S.coke = v === '1'; }
  else if (k === 'light') { if (S.mode === 'cut') { B.cut.spk = 1.2; if (solve().out) { S.fu = 100; S.wet = 0; if (S.cs === 'slam' || S.cs === 'rain') S.cs = ''; } S.dead = false; } else { to('ring'); S.map = false; S.ign = +v; if (+v) B.ring.start(); else B.ring.r.lit.fill(0); if (!+v) B.ring.spk = 0; } }
  else if (k === 'bad') { to('ring'); S.bad = v === '1'; } else if (k === 'map') { to('ring'); S.map = v === '1'; if (S.map && B.ring.n < 20) B.ring.full(); }
  else if (k === 'ty') { to('typ'); S.ty = v; if (v !== 'tub') S.crack = false; } else if (k === 'crack') { to('typ'); S.ty = 'tub'; S.crack = v === '1'; }
  else if (k === 'ch') { to('cut'); if (S.ch === 'loop' && v !== 'loop') { S.fu = 100; S.alt = S.wet = 0; S.dead = false; S.cs = ''; } S.ch = v; }
  ST = solve(); if (S.mode === 'cut' && ST.out) S.dead = true; slider(); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'view': return S.view === v; case 'mode': return S.mode === v; case 'case': return S.cs === v; case 'pw': case 'fu': case 'q': return S[k] === +v; case 'spl': case 'coat': case 'block': case 'coke': case 'bad': case 'map': case 'crack': return S[k] === (v === '1'); case 'light': return S.mode === 'ring' && S.ign === +v && (+v ? B.ring.spk > 0 || B.ring.n > 0 : B.ring.n === 0); case 'dome': case 'col': case 'wm': case 'nt': case 'ty': case 'ch': return S[k] === v; } return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil: Schub, Treibstoff, Durchfluss */
const sli = () => loopOn() ? ['fu', 'Fuel', 20, 330] : S.mode === 'noz' ? ['q', 'Fuel flow', 5, 100] : S.mode === 'typ' ? null : ['pw', 'Thrust', 7, 100];
function slider() { const s = sli(); $('#timebar').hidden = !s; if (!s) return; const [k, n, a, b] = s, e = $('#tSl'); if (e._k !== n) { e._k = n; e.min = a; e.max = b; e.setAttribute('aria-label', n); setOut('#tNm', n); } if (+e.value !== S[k]) e.value = S[k]; setOut('#tOut', pct(S[k])); }
$('#tSl').addEventListener('input', e => act(sli()[0] + ':' + e.target.value)); const MS = ['pw', 'fu', 'q']; for (const k of MS) $('#' + k + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('spl', v => act('spl:' + +v)); sw('coat', v => act('coat:' + +v)); sw('block', v => act('block:' + +v)); sw('coke', v => act('coke:' + +v)); sw('bad', v => act('bad:' + +v)); sw('crack', v => act('crack:' + +v));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { cut: 'Combustion chamber', wall: 'Wall of the chamber', noz: 'Fuel nozzle', ring: 'The whole ring', typ: 'Design', eng: 'LEAP-1A' };
const DRAW = { temp: [drawTemp, 'Temperature on the way'], speed: [drawSpeed, 'Speed and pressure'], share: [drawShare, 'Where the air goes'], mix: [drawMix, 'Air for each kg of fuel'], loop: [drawLoop, 'Limits of the flame'], gas: [drawGas, 'Exhaust gases'], wall: [drawWall, 'Metal temperature'], noz: [drawNoz, 'Size of the drops'], ring: [drawRing, 'Around the ring'], typ: [drawTyp, 'Pressure loss'], core: [drawCore, 'Through the core'] };
const chart = () => ({ wall: 'wall', noz: 'noz', ring: 'ring', typ: 'typ', eng: 'core' })[S.mode] || (['temp', 'speed', 'share', 'mix', 'loop', 'gas'].includes(S.ch) ? S.ch : 'temp');
function syncUi() {
  const m = S.mode; if (m !== 'eng') setHtml($('#' + CVB[m] + 'H'), DRAW[chart()][1]); else setHtml($('#tH'), DRAW.core[1]); $('#loopBox').hidden = !loopOn(); $('#pwBox').hidden = loopOn(); $('#nozBox').hidden = m === 'ring'; $('#ringBox').hidden = m !== 'ring'; $('#typBox').hidden = m === 'eng';
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const k of MS) { const e = $('#' + k + 'Sl'); if (+e.value !== S[k]) e.value = S[k]; setOut('#' + k + 'Out', pct(S[k])); } slider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['spl', S.spl], ['coat', S.coat], ['block', S.block], ['coke', S.coke], ['bad', S.bad], ['crack', S.crack]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', m === 'typ' ? TYD[S.ty][0] : TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const a = R.state({}), sp = [['Air speed before and after the diffuser', '150 and 25 m/s'], ['Air for burning', 'about 40 %'], ['Air to fuel, whole chamber', '45 : 1 to 130 : 1'], ['Air to fuel in the flame', 'about 15 : 1'], ['Hottest gas', '1,800 to 2,000 °C'], ['At the turbine, take-off', cel(a.T4)], ['Pressure loss', '3 to 8 %'], ['Igniters', '2']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, litWas = -1;
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; ST = solve(); if (m === 'cut') { if (ST.out) S.dead = true; u.dead = S.dead; u.upd(ST, dt); } else if (m === 'wall') { const w = wallS(); WMX = R.wallMax({ mode: S.wm, coat: S.coat, block: S.block, Tg: w.Tg, Tc: w.Tc }); u.upd(w, dt); } else if (m === 'ring') { u.upd(S, ST, dt); if (u.n !== litWas) { litWas = u.n; if (LES) LES.refresh(); } } else if (m === 'eng') u.upd(ST, dt); else u.upd(S, dt);
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.25) { shT = 0; if (m !== 'cut') renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()][0](c); $$('#lessons canvas[data-ch]').forEach(x => { if (x.dataset.ch === chart()) DRAW[chart()][0](x); }); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (S.play) UT.value += dt; shift(dt); camera.updateMatrixWorld(); if (S.play || uiDirty) place(S.play ? dt : 0.0001); else for (const k of ['cut', 'ring']) if (S.mode === k) B[k].fl.upd(UT.value);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()][0](hudCv, true); if (S.mode === 'wall') setLabel(hotL, 'Hot spot', grad(WMX.max)); }
  stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('cut', 'all');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { cha: ['cut'], wal: ['wall'], fue: ['noz', 'ring'], typ: ['typ', 'eng'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.BURN3D = { S, R, B, get ST() { return ST; }, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) { UT.value += dt; place(dt); } const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
