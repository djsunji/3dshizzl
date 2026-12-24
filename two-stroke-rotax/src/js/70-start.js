// Start: Teil wählen, Bedienung im Bild, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Abläufe, Fehlersuche, Bildschleife.
let uiDirty = true, lastPanel = 0;
const HZ = [], H9 = [], SQ = { k: '', t: 0, txt: '', done: '' }, HIT = { on: false, clutch: true };      // Verlauf von Spiel und Temperaturen, laufender Fall im Teil Kolbenspiel, Propellerschlag
const oat = () => S.cold === 'acc' ? -14 : S.cold === 'cold' ? 5 : 15, two = o => R.two(Object.assign({ rpm: S.rpm, load: 1 }, o));
function settle9() { E = R.fresh9(S.fault === 'cold' ? { oilT: 18, cht: 40, rpm: R.rpm9(S.thr) } : null); if (S.fault !== 'cold') for (let i = 0; i < 260; i++) R.step9(E, { thr: S.thr, key: S.key, fault: S.fault, oat: 15, fast: 12 }, 0.3); else { E.oilT = 18; E.cht = 40; } H9.length = 0; S.t9 = 0; H9.push({ z: 0, oil: E.oilT, cht: E.cht }); }
function settleZ() { Z = R.freshS({ J: S.cold === 'warm' ? 72 : S.cold === 'acc' ? 38 : 5, load: S.cold === 'warm' ? S.thr2 : 0, warm: S.cold !== 'cold' }); Z.cl = R.clear(Z.Tp, Z.Tc); HZ.length = 0; HZ.push({ z: 0, cl: Z.cl, Tp: Z.Tp, Tc: Z.Tc, J: Z.J }); }
/* Fälle: Schritte [Zeit bis, Gas, Gemisch, Öl, Zeitraffer, Text]; Zeit 'warm' heisst: bis das Kühlwasser 65 °C hat */
const RUNS = {
  cold: ['cold', [[3, 0.08, 'good', true, 1, 'Cold engine just started'], [40, 1, 'good', true, 1, 'Full power at once']]], warm: ['cold', [['warm', 0.12, 'good', true, 14, 'Warm-up'], [50, 1, 'good', true, 3, 'Now full power']]],
  lean: ['warm', [[4, 1, 'good', true, 1, 'Full power, good mixture'], [40, 1, 'lean', true, 1, 'The mixture turns lean']]], full: ['warm', [[4, 0.7, 'good', true, 1, 'Cruise'], [150, 0, 'good', false, 16, 'Throttle closed, almost no oil'], [200, 1, 'good', false, 1, 'Full power at once']]],
  soft: ['warm', [[4, 0.7, 'good', true, 1, 'Cruise'], [150, 0.25, 'good', true, 16, 'Descent with some power'], [170, 0.5, 'good', true, 2, 'Throttle opened gently'], [240, 1, 'good', true, 4, 'Full power']]], oil: ['warm', [[4, 1, 'good', true, 1, 'Full power, oil in the fuel'], [40, 1, 'good', false, 1, 'Fuel without oil']]], acc: ['acc', [[4, 0.12, 'lean', true, 1, 'Ready for take-off at −14 °C'], [40, 1, 'lean', true, 1, 'Take-off power']]],
};
function startRun(k) { const r = RUNS[k]; Object.assign(S, { cold: r[0], thr2: r[1][0][1], mix: r[1][0][2], oil: r[1][0][3], play: true }); settleZ(); Object.assign(SQ, { k, t: 0, i: 0, txt: r[1][0][5] }); }
/* Alles auf Anfang. o: wie «set» einer Lektion */
function reset(o) {
  o = Object.assign({}, o); const q = Object.assign({ mode: S.mode, th: 330, slow: 1, rpm: 6500, mix: 'good', thr2: 0.7, oil: true, cold: 'warm', thr: 0.75, key: 'BOTH', fault: '', show: true, burp: -1, hand: false, grpm: 5000, spring: true, clutch: true, hit: -1, play: true }, o); if (o.at !== undefined) q.th = o.at;
  for (const k of ['at', 'view', 'case', 'run']) delete q[k]; Object.assign(S, q); FA.on = false; SQ.k = ''; S.slipA = 0; HIT.on = false; settle9(); settleZ(); if (S.burp >= 0) { E.rpm = 0; E.P = 0; S.key = 'OFF'; }
}
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const GRP = { two: [TWO, TWOS], cmp: [TWO, TWOS, CYC, CYCS], e5: [E5G], seiz: [SEI], n9: [N9G], gb: [GBG] };
function setMode(m, view) {
  S.mode = m; for (const g of [TWO, TWOS, CYC, CYCS, E5G, SEI, N9G, GBG]) g.visible = GRP[m].includes(g); CYC.position.set(-31, CYY, 0);
  const f = { two: [6, -7.5, -1, 62, 20], cmp: [-6, -7.5, -1, 80, 20], e5: [0, -11.2, 0, 30, 24], seiz: [0, -10.95, -1, 24, 13], n9: [-3, -9.75, 0, 34, 24], gb: [2, -9.25, -1, 26, 15] }[m];
  FLOOR.put(...f); keyL.target.position.set(m === 'two' ? 4 : m === 'cmp' ? -14 : 0, m === 'two' || m === 'cmp' ? 7 : 0, 0); const k = keyL.target.position; keyL.position.set(k.x - 7, k.y + 14, 16); keyL.target.updateMatrixWorld(); controls.maxDistance = 130; controls.minDistance = 2; buildViews(); go(view || 'all'); changed();
}
const to = (m, v) => { if (S.mode !== m) { S.play = true; setMode(m, v); } else if (v && S.view !== v) go(v); };

/* ---------- Kameras ---------- */
const VIEWS = {
  two: [['all', 'With exhaust', 'All'], ['cyl', 'Cylinder', 'Cylinder'], ['valve', 'Rotary valve', 'Valve'], ['pipe', 'Tuned exhaust', 'Exhaust']],
  cmp: [['all', 'Side by side', 'Both']],
  e5: [['all', 'Whole engine', 'Engine'], ['side', 'Carburettor side', 'Carbs'], ['back', 'Exhaust side', 'Exhaust']],
  seiz: [['all', 'Piston', 'Piston'], ['gap', 'The gap', 'Gap']],
  n9: [['all', 'Engine', 'Engine'], ['water', 'Water', 'Water'], ['oil', 'Oil', 'Oil'], ['carb', 'Intake', 'Intake'], ['tank', 'Oil tank', 'Tank'], ['panel', 'Gauges', 'Gauges']],
  gb: [['all', 'Gearbox', 'All'], ['dogs', 'Dogs and springs', 'Dogs'], ['clutch', 'Clutch', 'Clutch']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte, Bedienung und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), wide = !ph && W > 760, r = wide && hud ? 262 : 0, t = ph ? 112 : wide ? 50 : hud ? 196 : 46, b = ph ? S.mode === 'n9' ? 88 : 46 : wide ? 128 : 190;
  return { W, H, w: Math.max(120, W - r - 20), h: Math.max(90, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const seat = () => { const c = $('#camSeg'), t = $('#timebar'), ph = phone(); $('#levers').style.bottom = ph ? '' : c.offsetHeight + 28 + 'px'; t.style.bottom = c.offsetWidth + t.offsetWidth + (ph ? 20 : 44) > stage.clientWidth ? c.offsetHeight + (ph ? 14 : 28) + 'px' : ''; };   // zu schmal für eine Zeile: Zeitleiste eine Reihe höher
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  if (off.x === null || off.h !== F.H || off.w !== F.W) seat(); Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, m = S.mode;
  if (m === 'two') return { all: () => P(7, 6.6, 0, 0, 0.1, 1, 52, 24), cyl: () => P(-0.6, 7.0, 0, 0.02, 0.08, 1, 14, 24.5), valve: () => P(-7.4, 1.2, 0, 0.1, 0.12, 1, 18, 13), pipe: () => P(14.5, 9.2, 0, 0, 0.08, 1, 36, 9) }[id]();
  if (m === 'cmp') return P(-15.6, 6.4, 0, 0, 0.1, 1, 50, 28);
  if (m === 'e5') return { all: () => P(0.5, -1.5, 0, 0.62, 0.32, 1, 23, 20.5), side: () => P(0, -0.8, 1, 0.08, 0.16, 1, 19, 20), back: () => P(-1, -0.6, -1, -0.25, 0.3, -1, 24, 20) }[id]();
  if (m === 'seiz') return { all: () => P(0, -1.8, 0, 0.05, 0.1, 1, 14, 14.5), gap: () => P(3.7, -1.6, 0, 0.02, 0.05, 1, 5.4, 6.6) }[id]();
  if (m === 'n9') return { all: () => P(-1.4, 0.2, 0, 0.62, 0.42, 1, 25, 21), water: () => P(1.0, -2.4, 0, 0.8, 0.36, 1, 20, 18), oil: () => P(-3.6, -2.0, 0, 0.02, 0.42, 1, 21, 14), carb: () => P(-1.6, 1.2, 0, -0.5, 0.75, 1, 19, 12), tank: () => P(-10.2, -0.4, -1.4, 0.2, 0.14, 1, 10, 11), panel: () => P(-13.4, 1.2, 5.8, -0.58, 0.04, 0.81, 11.6, 7.6) }[id]();
  return { all: () => P(1.6, -1.2, 0, -0.22, 0.14, 1, 17, 18), dogs: () => P(2.2, GB.y2, 0.6, -0.12, 0.16, 1, 7.4, 5.4), clutch: () => P(-0.6, GB.y2 + 0.6, 1, -0.5, 0.14, 1, 8, 8) }[id]();
}
let tw = null, lastMode = '', posed = '', own = false;
const sizeKey = () => { const F = free(); return [F.w, F.h].map(v => Math.round(v / 8)).join(); };
controls.addEventListener('start', () => { own = true; tw = null; });               // ab jetzt gehört die Kamera der Person, bis sie eine Ansicht wählt
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all';
  S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); posed = sizeKey(); own = false; renderer.shadowMap.needsUpdate = true; seat();
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => S.mode === m && (!v.length || v.includes(S.view)), sc3 = k => (x, y, z) => { const p = V(x, y, z).multiplyScalar(k); return () => p; }, W3 = sc3(1), T3 = sc3(K2), E3 = sc3(2.6), N3 = sc3(2.4), tw2 = (...v) => at('two', ...v), CO = { fresh: '#1d6fe0', ex: '#e8590c', met: '#6b7784' };
label('Piston', '', CO.met, () => V(0, TW.P.position.y * K2 - 1.6, 1), tw2('all', 'cyl'), 2); label('Crankcase', 'closed, holds fresh gas', CO.fresh, T3(-0.55, -0.55, 0.2), tw2('all', 'cyl', 'valve'), 1); label('Transfer port', '', CO.fresh, T3(-1.2, 1.9, 0.1), tw2('all', 'cyl'), 1); label('Exhaust port', '', CO.ex, T3(1.0, 2.62, 0.1), tw2('all', 'cyl', 'pipe'), 1); label('Water jacket', '', '#2f86d8', T3(-1.02, 3.35, 0), tw2('cyl'), 3); label('Spark plugs', 'two per cylinder', CO.met, T3(0.3, 4.75, 0), tw2('all', 'cyl'), 3);
label('Rotary valve', 'turns with the crankshaft', '#0b9c88', T3(-1.74, 0.55, 0.2), tw2('all', 'valve', 'cyl'), 1); label('Carburettor', '', CO.met, T3(-2.7, 0.75, 0), tw2('all', 'valve'), 2); label('Expansion chamber', '', CO.ex, T3(5.3, 3.5, 0), tw2('all', 'pipe'), 1); label('Fresh gas in the exhaust', '', CO.fresh, T3(2.0, 2.3, 0.1), () => S.mode === 'two' && ['pipe', 'all', 'cyl'].includes(S.view) && TW.now && TW.now.n.lost > 0.09, 1);
label('Rotax 582', 'two-stroke', '#d6246e', T3(0, 4.95, 0), at('cmp'), 1); label('Four-stroke', '', '#d6246e', () => V(-31, -6.6, 5), at('cmp'), 1); label('Ports', 'the piston opens them', CO.fresh, T3(-1.15, 2.4, 0.1), at('cmp'), 2); label('Valves', '', CO.met, () => V(-31, CYY + 4.6, 0), at('cmp'), 2); label('Oil sump', 'oil stays here', '#b8860b', () => V(-31, CYY + (CY.yo - 0.05) * 5.2, 0.3), at('cmp'), 3);
const e5 = (...v) => at('e5', ...v); label('Water-cooled cylinders', '', CO.met, E3(0.4, 1.0, 0.7), e5('all', 'side'), 1); label('Two carburettors', '', '#4d6078', E3(-0.4, 0.1, 1.9), e5('all', 'side'), 1); label('Radiator', '', '#2f86d8', E3(-0.6, -2.7, 1.8), e5('all', 'side'), 1); label('Gearbox', '', CO.met, E3(1.9, 0.9, 0.5), e5(), 2); label('Expansion chamber', '', CO.ex, E3(-2.6, 0.9, -2.2), e5('all', 'back'), 2); label('Oil tank', 'for oil injection', '#b8860b', E3(2.9, 3.2, -2.1), e5(), 2); label('Four spark plugs', '', CO.met, E3(0, 2.7, 0), e5(), 3); label('Ignition boxes', 'two circuits', CO.met, E3(-1.75, 1.0, -0.9), e5('back'), 2);
const sz = (...v) => at('seiz', ...v); label('Piston', 'aluminium', '#e8590c', () => V(-1.2, SEI.children.length ? SZ.P.position.y - 0.4 : 0, 0.3), sz('all'), 1); label('Cylinder', '', '#2f7de0', W3(-4.4, 3.4, 0.2), sz('all'), 1); label('Cooling water', '', '#2f86d8', W3(5.3, -3, 0.2), sz(), 2); const GPL = label('Gap', '', '#e58900', () => V(4.0, SZ.P.position.y - 3.4, 0.2), () => S.mode === 'seiz' && !Z.dead, 0.5); label('Seized', 'metal on metal', '#d6362c', () => V(3.9, SZ.P.position.y - 3.0, 0.2), () => S.mode === 'seiz' && Z.dead, 0.5); label('Piston rings', '', CO.met, () => V(-3.8, SZ.P.position.y - 1.2, 0.2), sz('all', 'gap'), 3);
const n9 = (...v) => at('n9', ...v); label('Water-cooled head', '', '#2f86d8', N3(0.95, 0.4, 2.3), n9('all', 'water'), 1); label('Air-cooled cylinder', 'with fins', '#49a0e0', N3(-0.55, 0.55, 1.2), n9('all', 'water'), 1); label('Expansion tank', '', '#2f86d8', N3(0.75, 2.3, 0), n9('all', 'water'), 2); label('Radiator', '', '#2f86d8', N3(2.0, -2.5, 0.7), n9('all', 'water'), 2); label('Water pump', '', '#2f86d8', N3(-2.3, -0.7, 0.4), n9('water'), 2); label('Oil tank', '', '#b8860b', N3(-4.7, 1.75, -0.6), n9('all', 'oil'), 1); label('Oil cooler', '', '#b8860b', N3(-3.3, -2.6, 0.3), n9('oil'), 2); label('Oil pump and filter', '', '#b8860b', N3(1.25, -0.5, 1.4), n9('oil'), 1); label('Return line', 'gas pushes the oil back', '#e58900', N3(-1.9, -1.2, -0.9), n9('oil'), 1); label('Crankcase', '', CO.met, N3(0, 0.75, 0.5), n9('oil'), 3);
label('Carburettor 1', '', '#4d6078', N3(-1.75, 1.6, 1.55), n9('carb'), 1); label('Carburettor 2', '', '#4d6078', N3(-1.75, 1.6, -1.55), n9('carb'), 1); label('Balance tube', 'connects both sides', CO.met, N3(-1.38, 1.68, 0), n9('carb'), 2); label('Ignition boxes', 'A and B', CO.met, N3(-1.15, 1.35, 0.36), n9('all'), 2); label('Gearbox', '', CO.met, N3(2.0, 1.2, 0.6), n9('all'), 2); label('MAX', '', '#16a34a', () => V(-4.7 * 2.4 + 0.6, (0.1 + N9.by(R.OILT.max)) * 2.4, -0.6 * 2.4 + 0.4), n9('tank'), 1); label('MIN', '', '#d6362c', () => V(-4.7 * 2.4 + 0.6, (0.1 + N9.by(R.OILT.min)) * 2.4 - 0.1, -0.6 * 2.4 + 0.4), n9('tank'), 1); label('Gurgling', 'only gas comes back now', '#e58900', N3(-4.7, 1.8, -0.6), () => S.mode === 'n9' && S.view === 'tank' && S.burp >= 0 && R.gurgle(0.6, S.burp), 0.5);
const gb = (...v) => at('gb', ...v); label('Small gear', '21 teeth, on the crankshaft', '#e0914a', () => V(0.7, GB.y1 + 1.0, 1.4), gb('all'), 1); label('Large gear', '51 teeth', '#e0914a', () => V(0, GB.y2 + 3.2, 1.6), gb('all', 'clutch'), 1); label('Dogs', 'ramps slide up', '#6f9fd8', () => V(1.15, GB.y2 + 1.3, 1), gb('all', 'dogs'), 1); label('Disc springs', '', '#5f8fd0', () => V(2.7, GB.y2 + 1.25, 1), gb('all', 'dogs'), 1); label('Overload clutch', 'plates under spring load', '#b9763a', () => V(-0.8, GB.y2 + 2.2, 1.7), gb('all', 'clutch'), 1); label('Propeller', '', '#6f9fd8', () => V(6.8, GB.y2 + 0.9, 1), gb('all'), 2); label('Crankshaft', '', '#e0914a', () => V(-3.4, GB.y1 + 0.6, 0.6), gb('all'), 2);
function updTags() { if (S.mode === 'seiz') setLabel(GPL, 'Gap ' + f3(Z.cl) + ' mm'); }
const f3 = n => Math.max(0, n).toFixed(3);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const PHN = { power: 'burnt gas pushes', blowdown: 'burnt gas leaves', transfer: 'fresh gas flows in', push: 'pulse pushes fresh gas back', compress: 'compression', fire: 'burning' };
const th2 = () => R.mod(S.th, 360), fam = th => R.phase2(th)[0], below = th => R.inOpen(th) > 0 ? 'sucks in fresh gas' : R.trOpen(th) > 0 ? 'pushes gas up' : 'is squeezed', rev2 = () => ({ two: 1 + (S.th >= 360 ? 1 : 0), four: S.th >= 360 ? 1 : 0 });
const EGD = () => Math.max(...E.egt) - Math.min(...E.egt), stop9 = () => E.rpm < 200;
function hudHtml() {
  const m = S.mode;
  if (m === 'two') { const c = two(), n = R.at2(c, th2()); return row('Power', fmt(R.kw2(S.rpm)) + ' kW') + row('Pressure above', (n.p < 10 ? f1(n.p) : fmt(n.p)) + ' bar') + row('Pressure below', f2(n.pc) + ' bar') + row('Fresh gas kept', pc(c.trap), c.trap < 0.8) + row('Exhaust port', R.exOpen(th2()) > 0 ? 'open' : 'closed', 0, 1); }
  if (m === 'cmp') return row('Two turns', Math.round(S.th) + '°') + row('Two-stroke', 'every turn') + row('Four-stroke', 'every 2nd') + row('Power strokes', rev2().two + ' to ' + rev2().four);
  if (m === 'e5') return row('Power', '48 kW') + row('Highest speed', '6,800 rpm') + row('Cylinders', '2') + row('Displacement', '581 cc') + row('Ignition', 'dual, electronic', 0, 1);
  if (m === 'seiz') return row('Gap', f3(Z.cl) + ' mm', Z.cl < 0.004) + row('Piston', fmt(Z.Tp) + ' °C') + row('Cylinder', fmt(Z.Tc) + ' °C') + row('Water', fmt(Z.J) + ' °C') + row('EGT', r10(Z.egt) + ' °C', Z.egt > R.EGTMAX);
  if (m === 'n9') { if (S.burp >= 0) return row('Oil in the tank', f1(2.7 - R.burp(0.6, S.burp)) + ' L') + row('In the crankcase', f1(R.burp(0.6, S.burp)) + ' L') + row('Ignition', 'OFF') + row('Hand turns', fmt(S.burp / R.N9.ratio + 0.2)); const s = R.state9(E); return row('Engine', r10(E.rpm) + ' rpm', E.rpm > R.N9.cont + 20) + row('Propeller', r10(R.prop(E.rpm)) + ' rpm') + row('Oil pressure', f1(E.P) + ' bar', s.includes('oilp')) + row('Oil', fmt(E.oilT) + ' °C', s.includes('oilcold') || s.includes('oilhot')) + row('Cylinder heads', fmt(E.cht) + ' °C', s.includes('cht')) + row('EGT spread', r10(EGD()) + ' °C', s.includes('split'), 1); }
  return HIT.on ? row('Propeller', 'stopped', 1) + row('Crankshaft', fmt(S.grpm * R.strike(S.hit, HIT.clutch).crank) + ' rpm') + row('Highest torque', '× ' + f1(HIT.clutch ? 3.4 : 14), !HIT.clutch) : row('Engine', fmt(S.grpm) + ' rpm') + row('Propeller', fmt(S.grpm / R.N9.ratio) + ' rpm') + row('Ratio', '51 : 21 = 2.43') + row('Torque peak', '× ' + f1(peak(S.grpm, S.spring)), !S.spring || peak(S.grpm, S.spring) > 2.5);
}
const peak = (rpm, sp) => { let v = 0; for (let a = 0; a < 180; a += 4) v = Math.max(v, R.torque(a, rpm, sp).prop); return v; };
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
const axes = (cvs, small, o) => {                                                  // Gitter und Beschriftung: o { x: [von, bis, [Marken], Name, fmt], y: [von, bis, [Marken], fmt] }
  const b = chartBase(cvs), { g, W, H } = b, L = o.L || (small ? 56 : 58), Rr = 14, top = 12, bot = H - (small ? 30 : 40), X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - Rr), Y = v => bot - (clamp(v, o.y[0], o.y[1]) - o.y[0]) / (o.y[1] - o.y[0]) * (bot - top); g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted; g.textAlign = 'right'; for (const v of o.y[2]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(o.y[3] ? o.y[3](v) : v, L - 6, Y(v) + 5); } g.textAlign = 'center'; for (const v of o.x[2]) g.fillText(o.x[4] ? o.x[4](v) : v, clamp(X(v), L + 6, W - 26), bot + 20); if (!small && o.x[3]) g.fillText(o.x[3], (L + W) / 2, H - 4); return Object.assign(b, { L, Rr, top, bot, X, Y });
};
// Steuerzeiten als Balken, darunter Druck über und unter dem Kolben
function drawPorts(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), c = two(), L = small ? 14 : 58, Rr = 12, X = a => L + a / 360 * (W - L - Rr), bh = small ? 17 : 20, bot = H - (small ? 26 : 32); g.font = `500 ${small ? 16 : 14}px ${FONT}`; const bar = (i, a, b, col) => { g.fillStyle = col; g.globalAlpha = 0.85; g.fillRect(X(a), 8 + i * (bh + 5), X(b) - X(a), bh); g.globalAlpha = 1; };
  g.strokeStyle = grid; g.lineWidth = 1; for (const a of [0, 90, 180, 270, 360]) { g.beginPath(); g.moveTo(X(a), 6); g.lineTo(X(a), bot); g.stroke(); g.fillStyle = muted; g.textAlign = 'center'; g.fillText(a + '°', clamp(X(a), 20, W - 22), H - 7); } bar(0, R.TS.EO, R.TS.EC, '#e8590c'); bar(1, R.TS.TO, R.TS.TC, '#1d6fe0'); bar(2, R.TS.IO, 360, '#0b9c88'); bar(2, 0, R.TS.IC - 360, '#0b9c88');
  const y0 = 8 + 3 * (bh + 5) + 8, rows = small ? 1 : 2, h = (bot - y0) / rows, sub = (i, lo, hi, f, col, tk, un) => { const Y = v => y0 + h * (i + 1) - 6 - (clamp(v, lo, hi) - lo) / (hi - lo) * (h - 14); if (!small) { g.textAlign = 'right'; g.fillStyle = muted; for (const [v, t] of tk) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 6, Y(v) + 5); } g.textAlign = 'left'; } line(g, 360, u => X(u * 360), u => Y(f(Math.round(u * 720))), col, 3.2); };
  if (!small) sub(0, -0.1, 1.75, i => Math.log10(Math.max(0.5, c.p[i])), '#d6362c', [[0, '1 bar'], [1, '10'], [1.6, '40']]); sub(rows - 1, 0.8, 1.45, i => c.pc[i], '#1d6fe0', [[0.9, '0.9 bar'], [1, '1.0'], [1.3, '1.3']]); g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(th2()), 4); g.lineTo(X(th2()), bot); g.stroke();
}
let PWR = null;
function drawPower(cvs, small) { const A = axes(cvs, small, { x: [2500, 7500, [3000, 4000, 5000, 6000, 7000], 'Engine rpm', fmt], y: [0, 52, [0, 10, 20, 30, 40, 50], v => v + (small ? '' : ' kW')] }), { g } = A; if (!PWR) PWR = Array.from({ length: 51 }, (_, i) => R.kw2(2500 + i * 100)); g.fillStyle = 'rgba(214,54,44,.13)'; g.fillRect(A.X(6800), A.top, A.X(7500) - A.X(6800), A.bot - A.top); line(g, 1, () => A.X(6800), u => A.top + u * (A.bot - A.top), '#d6362c', 2, [6, 5]); line(g, 50, u => A.X(2500 + u * 5000), u => A.Y(PWR[Math.round(u * 50)]), '#7c3aed', 3.6); dot(g, A.X(clamp(S.rpm, 2500, 7500)), A.Y(R.kw2(clamp(S.rpm, 2500, 7500))), '#7c3aed', 8); }
const nice = (m, n) => { const s = [1, 2, 5, 10, 20, 30, 60, 120].find(v => m / v <= n) || 300, o = []; for (let v = 0; v <= m + 1e-6; v += s) o.push(v); return o; };
function hist(D, min) { const e = Math.max(min, D.length ? D[D.length - 1].z : 0); return [0, e, nice(e, 6), 'Seconds of engine time']; }
function drawGapT(cvs, small) { const x = hist(HZ, 20), A = axes(cvs, small, { x, y: [0, 0.08, small ? [0, 0.04, 0.08] : [0, 0.02, 0.04, 0.06, 0.08], v => v ? v.toFixed(2) : '0'] }), { g } = A; g.fillStyle = 'rgba(214,54,44,.2)'; g.fillRect(A.L, A.Y(0.004), A.X(x[1]) - A.L, A.bot - A.Y(0.004)); const n = HZ.length - 1; if (n > 0) line(g, n, u => A.X(HZ[Math.round(u * n)].z), u => A.Y(HZ[Math.round(u * n)].cl), '#e58900', 3.6); const h = HZ[n]; if (h) dot(g, A.X(h.z), A.Y(h.cl), Z.dead ? '#d6362c' : '#e58900', 7); }
function drawTemps(cvs) { const x = hist(HZ, 20), A = axes(cvs, false, { x, y: [-20, 140, [0, 40, 80, 120], v => v + ' °C'] }), n = HZ.length - 1; if (n > 0) for (const [k, c, d] of [['J', '#7f8ea3', [6, 5]], ['Tc', '#2f7de0'], ['Tp', '#e8590c']]) line(A.g, n, u => A.X(HZ[Math.round(u * n)].z), u => A.Y(HZ[Math.round(u * n)][k]), c, 3.2, d); }
function draw9(cvs, small) { const e = Math.max(60, H9.length ? H9[H9.length - 1].z : 0), A = axes(cvs, small, { x: [0, e, nice(e / 60, 6).map(v => v * 60), 'Minutes', v => fmt(v / 60)], y: [0, 200, [0, 50, 100, 150], v => v + '°'] }), { g } = A, n = H9.length - 1; g.fillStyle = 'rgba(63,174,73,.22)'; g.fillRect(A.L, A.Y(110), A.X(e) - A.L, A.Y(90) - A.Y(110)); if (n > 0) for (const [k, c] of [['cht', '#d6362c'], ['oil', '#e58900']]) line(g, n, u => A.X(H9[Math.round(u * n)].z), u => A.Y(H9[Math.round(u * n)][k]), c, 3.4); if (n >= 0) { dot(g, A.X(H9[n].z), A.Y(H9[n].cht), '#d6362c', 6); dot(g, A.X(H9[n].z), A.Y(H9[n].oil), '#e58900', 6); } }
function drawTorque(cvs, small) { const A = axes(cvs, small, { x: [0, 360, [0, 90, 180, 270, 360], 'Crank angle', v => v + '°'], y: [-1, 3, [-1, 0, 1, 2, 3], v => (small ? '' : '× ') + fmt(v)] }), { g } = A; line(g, 180, u => A.X(u * 360), u => A.Y(R.torque(u * 360, S.grpm, S.spring).crank), '#e58900', 3); line(g, 180, u => A.X(u * 360), u => A.Y(R.torque(u * 360, S.grpm, S.spring).prop), '#1d6fe0', 3.6); const a = R.mod(S.ga, 360); g.strokeStyle = A.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(a), A.top); g.lineTo(A.X(a), A.bot); g.stroke(); }
function drawHit(cvs, small) { const A = axes(cvs, small, { x: [-0.1, 0.5, [0, 0.1, 0.2, 0.3, 0.4, 0.5], 'Seconds after the strike'], y: [0, 1.1, [0, 0.5, 1], pc] }), cl = HIT.on ? HIT.clutch : S.clutch; for (const [k, c] of [['crank', '#e58900'], ['prop', '#1d6fe0']]) line(A.g, 120, u => A.X(-0.1 + u * 0.6), u => A.Y(R.strike(-0.1 + u * 0.6, cl)[k]), c, 3.4, k === 'prop' && !cl ? [8, 6] : null); if (HIT.on) line(A.g, 1, () => A.X(Math.min(0.5, S.hit)), u => A.top + u * (A.bot - A.top), A.ink, 2); }
function drawTip(cvs) { const A = axes(cvs, false, { x: [600, 5800, [1000, 2000, 3000, 4000, 5000], 'Engine rpm', fmt], y: [0, 1.6, [0, 0.5, 1, 1.5], v => 'M ' + v] }), D = 1.75, M = (r, k) => R.tip(r / k, D).M; line(A.g, 1, u => A.X(600 + 5200 * u), () => A.Y(1), A.muted, 1.5, [5, 5]); line(A.g, 1, u => A.X(600 + 5200 * u), u => A.Y(M(600 + 5200 * u, 1)), '#d6362c', 3.4); line(A.g, 1, u => A.X(600 + 5200 * u), u => A.Y(M(600 + 5200 * u, R.N9.ratio)), '#1d6fe0', 3.4); dot(A.g, A.X(S.grpm), A.Y(M(S.grpm, R.N9.ratio)), '#1d6fe0', 7); dot(A.g, A.X(S.grpm), A.Y(M(S.grpm, 1)), '#d6362c', 7); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const ST9 = { oilcold: 'Oil below 50 °C: no full power yet', oilhot: 'Oil too hot', oilp: 'Oil pressure too low', cht: 'Cylinder heads too hot', egt: 'EGT too high', split: 'EGT differs from side to side', five: 'Take-off power: 5 minutes at most' }, WORST = ['oilp', 'cht', 'oilhot', 'egt', 'oilcold', 'split', 'five'];
const worst = () => { const s = R.state9(E); return WORST.find(k => s.includes(k)); };
function outs() {
  const m = S.mode;
  if (m === 'two') { const c = two(), k = R.kw2(S.rpm); setHtml($('#twOut'), `<b>${fmt(S.rpm)} rpm:</b> ${fmt(k)} kW at full throttle. ` + (S.rpm > 6800 ? bad('Above the limit of 6,800 rpm.') : S.rpm >= 6100 ? good('The pulse comes back in time') + ` and pushes fresh gas into the cylinder.` : S.rpm > 5200 ? 'The pulse comes back a little early.' : bad('The pulse comes back too early,') + ' while fresh gas is still flowing in.')); }
  if (m === 'cmp') setHtml($('#twOut'), 'In the same two turns the two-stroke fires <b>twice</b>, the four-stroke <b>once</b>.'); if (m === 'e5') setHtml($('#twOut'), '<b>Rotax 582 UL:</b> two cylinders, 48 kW at 6,500 rpm, water cooling, oil in the fuel, two spark plugs per cylinder. Rotax stopped making it in 2021.');
  if (m === 'seiz') setHtml($('#szOut'), Z.dead ? bad('Seized') + ` after ${fmt(Z.t)} s. ` + WHYZ[SQ.k || (!S.oil ? 'oil' : S.mix === 'lean' ? 'lean' : 'cold')] : (Z.cl < 0.004 ? bad('The gap is gone.') : Z.cl < 0.02 ? '<b>Small gap.</b>' : good('Enough room.')) + ` Piston ${fmt(Z.Tp)} °C, cylinder ${fmt(Z.Tc)} °C. ` + (SQ.k === 'warm' && SQ.i && Z.t > 170 ? 'Both are warm, so the piston stays free.' : ''));
  if (m === 'n9') { const w = worst(); setHtml($('#n9Out'), S.burp >= 0 ? S.hand ? 'Each turn pushes gas past the pistons. It drives the oil back into the tank.' : R.gurgle(0.6, S.burp) ? good('Now read the dipstick:') + ' 2.7 L, just below MAX.' : bad('Do not read it yet.') + ' Part of the oil is still in the crankcase, so the tank shows only 2.1 L.' : FA.on && !FA.done ? 'Read the gauges. Try the ignition switches too.' : stop9() ? 'The engine is <b>stopped</b>.' : w ? (w === 'five' ? '<b>' + ST9[w] + '.</b>' : bad(ST9[w] + '.')) + (S.show && NOTE9[S.fault] ? ' ' + NOTE9[S.fault] : '') : S.fault === 'ign' && S.show ? bad('Ignition B is dead.') + ' ' + NOTE9.ign : good('All in the normal range.') + ` The propeller turns at ${r10(R.prop(E.rpm))} rpm.`); }
  if (m === 'gb') setHtml($('#gbOut'), HIT.on ? HIT.clutch ? good('The plates slip.') + ' The propeller stops at once, the crankshaft runs down by itself.' : bad('Hard shock:') + ' the crankshaft stops together with the propeller. It can twist or break.' : (S.spring ? S.grpm < 1300 ? bad('Too slow:') + ' the springs swing with the engine and the gears rattle.' : good('Smooth:') + ' the springs take up the pulses of the engine.' : bad('Rigid:') + ' every power stroke goes straight into gears and propeller.') + ` Propeller <b>${fmt(S.grpm / R.N9.ratio)} rpm</b>.`);
}
const WHYZ = { cold: 'The piston got hot quickly, the cylinder was still cold.', lean: 'A lean mixture burns hotter. The piston grew too much.', oil: 'Without the oil in the fuel there is no film between the metals.', acc: 'Lean mixture and a cylinder that was cooled too much, both at once.', warm: '', soft: '', full: 'After the long descent hardly any oil was left on the walls. Then the piston got hot at once.' }, NOTE9 = { cold: 'Warm up at 2,000 to 2,500 rpm.', oil: 'Land as soon as possible.', water: 'The heads have no cooling water. Reduce power and land.', carb: 'One carburettor opens more than the other. The engine shakes.', ign: 'On B the engine dies. On A nothing changes.' };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'two' || m === 'cmp') { const q = th2(), f = fam(q), w = R.pipe(q, S.rpm); c = m === 'cmp' ? ['blue', 'Compare', q < 95 ? S.th < 360 ? 'Only the two-stroke gives power' : 'Both give power' : 'Four-stroke: ' + R.stroke(S.th)] : S.view === 'valve' ? R.inOpen(q) > 0 ? ['green', 'Valve open', 'Fresh gas flows in'] : ['grey', 'Valve closed', q < 180 ? 'Gas is squeezed in the crankcase' : 'The way back is shut'] : S.view === 'pipe' && w.suck >= 0 ? ['blue', 'Suction wave', 'Helps the burnt gas out'] : S.view === 'pipe' && w.push >= 0 ? ['red', 'Pressure wave', S.rpm < 5600 ? 'Comes back too early' : 'Pushes fresh gas back'] : { power: ['amber', 'Down', 'Power stroke'], blowdown: ['amber', 'Exhaust opens', 'Burnt gas leaves'], transfer: ['blue', 'Transfer', 'Fresh gas flows in'], push: ['blue', 'Transfer closed', 'The exhaust is still open'], compress: ['grey', 'Up', 'Compression above, suction below'], fire: ['red', 'Spark', '18° before the top'] }[f]; }
  if (m === 'seiz') c = Z.dead ? ['red', 'Seizure', 'The engine has stopped'] : Z.cl < 0.004 ? ['red', 'No gap', 'The piston scrapes'] : SQ.k ? [Z.cl < 0.02 ? 'amber' : 'green', SQ.warp > 1 ? 'Time × ' + SQ.warp : 'Engine runs', SQ.txt] : [Z.cl < 0.02 ? 'amber' : 'green', 'Engine runs', 'The piston moves freely'];
  if (m === 'n9') { const w = worst(), hid = FA.on && !FA.done; c = S.burp >= 0 ? S.hand ? R.gurgle(0.6, S.burp) ? ['green', 'Gurgling', 'The oil is back in the tank'] : ['blue', 'By hand', 'Oil flows back to the tank'] : R.gurgle(0.6, S.burp) ? ['green', 'Oil check', 'Read the dipstick now'] : ['amber', 'Oil check', 'Turn the propeller first'] : stop9() ? ['grey', 'Engine', 'Stopped'] : hid ? ['blue', 'New case', 'What is wrong?'] : w ? [w === 'five' || w === 'oilcold' ? 'amber' : 'red', 'Warning', ST9[w]] : S.key !== 'BOTH' ? ['amber', 'Ignition', 'Only ' + S.key + ': ' + r10(E.rpm) + ' rpm'] : S.fault === 'ign' && S.show ? ['red', 'Warning', 'Ignition B is dead'] : ['green', 'Normal', r10(E.rpm) + ' rpm']; }
  if (m === 'gb') c = HIT.on ? HIT.clutch ? ['green', 'Strike', 'The clutch slips'] : ['red', 'Strike', 'The crankshaft takes the shock'] : S.spring ? S.grpm < 1300 ? ['red', 'Too slow', 'The gears rattle'] : ['green', 'Springs work', 'Smooth torque at the propeller'] : ['amber', 'Rigid', 'Hard pulses'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Fehlersuche am 912 ---------- */
const FA = { on: false, done: false, k: '', n: 0, ok: 0, last: null };
const FANS = [['', 'All in order', 'Normal cruise'], ['cold', 'Oil still cold', 'Warm-up too short'], ['oil', 'Too little oil', 'Pump sucks air'], ['water', 'Coolant lost', 'Heads run dry'], ['carb', 'Carburettors uneven', 'One gives more'], ['ign', 'Ignition B dead', 'Only one spark left']];
const FWHY = { '': 'All needles were in the green, and both ignition circuits worked.', cold: 'The oil was far below 50 °C. The other gauges were not alarming.', oil: 'The oil pressure was low and unsteady.', water: 'The cylinder heads were above 135 °C, but the oil pressure was good.', carb: 'The exhaust temperatures of the two sides were far apart, and the engine shook.', ign: 'On B the engine died. The gauges alone did not show it.' };
function newCase(k) {
  const L = Object.keys(FWHY).filter(x => x !== FA.last); S.fault = k !== undefined && FWHY[k] !== undefined ? k : L[Math.floor(Math.random() * L.length)]; Object.assign(S, { show: false, thr: 0.75, key: 'BOTH', burp: -1, hand: false }); Object.assign(FA, { on: true, done: false, k: S.fault, last: S.fault }); settle9(); to('n9', 'panel');
  $('#faBox').hidden = false; $('#faRes').hidden = true; $('#faAns').innerHTML = FANS.map(([a, t, s]) => `<button type="button" data-a="${a}">${t}<small>${s}</small></button>`).join(''); $$('#faAns button').forEach(b => b.addEventListener('click', () => answer(b.dataset.a))); changed(); syncUi();
}
function answer(a) {
  if (!FA.on || FA.done) return; FA.done = true; FA.n++; S.show = true; const f = FA.k, ok = a === f; if (ok) FA.ok++; $$('#faAns button').forEach(b => { b.disabled = true; b.classList.toggle('right', b.dataset.a === f); b.classList.toggle('wrong', b.dataset.a === a && !ok); });
  const r = $('#faRes'); r.hidden = false; setHtml(r, (ok ? good('Right.') : bad('No:') + ` it was <b>${FANS.find(q => q[0] === f)[1].toLowerCase()}</b>.`) + ' ' + FWHY[FA.k]); $('#faScore').textContent = `${FA.ok} of ${FA.n} right`; changed(); syncUi();
}
$('#faBtn').addEventListener('click', () => newCase());

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function stopRun() { SQ.k = ''; }
function setKey(k) { S.key = k; if (k !== 'OFF') { S.burp = -1; S.hand = false; } }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { const m = Object.keys(VIEWS).find(q => VIEWS[q].some(w => w[0] === v && v !== 'all')); if (VIEWS[S.mode].some(w => w[0] === v)) go(v); else if (m) to(m, v); syncUi(); return; }
  if (k === 'mode') to(v); else if (k === 'play') S.play = n === 1; else if (k === 'slow') { S.slow = n; S.play = true; }
  else if (k === 'at') { if (S.mode !== 'cmp') to('two'); S.play = false; S.th = n; } else if (k === 'rpm') { to('two'); S.rpm = n; S.play = true; }
  else if (k === 'run') { to('seiz'); startRun(v); } else if (k === 'mix') { to('seiz'); stopRun(); S.mix = v; S.oil = true; if (Z.dead) { S.cold = 'warm'; settleZ(); } } else if (k === 'oil') { to('seiz'); stopRun(); S.oil = n === 1 || !S.oil; if (!S.oil) S.mix = 'good'; if (Z.dead) { S.cold = 'warm'; settleZ(); } }
  else if (k === 'key') { to('n9'); setKey(v); } else if (k === 'thr') { to('n9'); S.thr = n; if (S.key === 'OFF') setKey('BOTH'); } else if (k === 'fault') { to('n9', S.view === 'panel' || S.mode !== 'n9' ? 'panel' : S.view === 'tank' ? 'all' : S.view); FA.on = false; Object.assign(S, { show: true, fault: v, thr: v === 'cold' ? 0.08 : 0.75, key: 'BOTH', burp: -1, hand: false }); settle9(); }
  else if (k === 'dip' || k === 'burp') { to('n9', 'tank'); FA.on = false; Object.assign(S, { fault: '', key: 'OFF', burp: 0, hand: k === 'burp' }); E.rpm = 0; E.P = 0; if (S.view !== 'tank') go('tank'); } else if (k === 'case') newCase();
  else if (k === 'spring') { to('gb'); HIT.on = false; S.hit = -1; S.slipA = 0; S.spring = n === 1; } else if (k === 'grpm') { to('gb'); HIT.on = false; S.hit = -1; S.slipA = 0; S.spring = true; S.grpm = n; } else if (k === 'hit') { to('gb', n ? 'clutch' : 'all'); S.grpm = 4000; S.clutch = n === 1; S.hit = 0; S.slipA = 0; Object.assign(HIT, { on: true, clutch: n === 1 }); }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011, m = S.mode;
  switch (k) {
    case 'view': return S.view === v; case 'mode': return m === v; case 'play': return S.play === (v === '1'); case 'slow': return S.play && S.slow === +v; case 'at': return (m === 'two' || m === 'cmp') && !S.play && eq(S.th, +v); case 'rpm': return m === 'two' && S.rpm === +v; case 'run': return m === 'seiz' && SQ.k === v; case 'mix': return S.mix === v && S.oil; case 'oil': return v === '0' ? !S.oil : S.oil;
    case 'key': return m === 'n9' && S.key === v; case 'thr': return m === 'n9' && S.key !== 'OFF' && eq(S.thr, +v); case 'fault': return m === 'n9' && S.show && S.burp < 0 && S.fault === v; case 'dip': return m === 'n9' && S.burp === 0 && !S.hand; case 'burp': return m === 'n9' && S.burp > 0; case 'spring': return m === 'gb' && !HIT.on && S.spring === (v === '1'); case 'grpm': return m === 'gb' && !HIT.on && S.grpm === +v; case 'hit': return m === 'gb' && HIT.on && HIT.clutch === (v === '1');
  }
  return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = {
  rp: [() => S.rpm, v => { S.rpm = v; }, v => fmt(v) + ' rpm'], t2: [() => Math.round(S.thr2 * 100), v => { S.thr2 = v / 100; stopRun(); if (Z.dead) { S.cold = 'warm'; settleZ(); } }, v => v < 4 ? 'idle' : v > 98 ? 'full' : v + ' %'],
  th: [() => Math.round(S.thr * 100), v => { S.thr = v / 100; }, v => v < 4 ? 'idle' : v > 98 ? 'full' : v + ' %'], gr: [() => S.grpm, v => { S.grpm = v; HIT.on = false; S.hit = -1; S.slipA = 0; }, v => fmt(v) + ' rpm'],
};
for (const k in SL) $('#' + k + 'Sl').addEventListener('input', e => { SL[k][1](+e.target.value); changed(); syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', TB = { two: ['th', 0, 360, 'Crank angle'], cmp: ['th', 0, 720, 'Crank angle'] };
const togglePlay = () => { if (!TB[S.mode]) return; S.play = !S.play; syncUi(); }; $('#playBtn').addEventListener('click', togglePlay);
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S[TB[S.mode][0]] = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || !TB[S.mode]) return; const b = TB[S.mode];
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.play = false; S[b[0]] = b[1] + R.mod(S[b[0]] - b[1] + (e.key === 'ArrowRight' ? 2 : -2), b[2] - b[1]); syncUi(); e.preventDefault(); }
});
const tNow = () => { const b = TB[S.mode]; return b ? S[b[0]] : 0; }, tTxt = () => Math.round(tNow()) + '°';
function syncUi() {
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); for (const k in SL) { const v = SL[k][0](), e = $('#' + k + 'Sl'); if (+e.value !== v) e.value = v; setOut('#' + k + 'Out', SL[k][2](v)); }
  $$('#levers [data-m]').forEach(e => { e.hidden = e.dataset.m !== S.mode; }); $('#levers').hidden = !$('#levers [data-m=' + S.mode + ']'); $('#lblBtn').checked = S.labels; $('#twBox').hidden = S.mode !== 'two'; if (!FA.on) $('#faBox').hidden = true;
  const b = TB[S.mode]; $('#timebar').hidden = !b; if (b) { tSl.min = b[1]; tSl.max = b[2]; tSl.value = tNow(); tSl.setAttribute('aria-label', b[3]); } const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { two: 'Two-stroke', cmp: 'Two and four strokes', e5: 'Rotax 582 UL', seiz: 'Piston and cylinder', n9: 'Rotax 912 ULS', gb: 'Gearbox' }[S.mode]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0; off.x = off.x === null ? null : off.x; seat();
}
function buildInfo() {
  const sp = [['Rotax 582 UL', '48 kW'], ['at', '6,500 rpm'], ['Oil in the fuel', '1 : 50'], ['Piston clearance, cold', '0.06 to 0.08 mm'], ['Rotax 912 ULS, 5 minutes', '73.5 kW'], ['at', '5,800 rpm'], ['Without time limit', '5,500 rpm'], ['Gearbox', '51 : 21 = 2.43'], ['Oil before take-off', 'at least 50 °C'], ['Oil pressure above 3,500 rpm', '2 to 5 bar'], ['Ignition check', '4,000 rpm'], ['Largest drop', '300 rpm']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0; S.ga = 0; S.slipA = 0; S.t9 = 0;
function runSeiz(dt) {
  let warp = 1, neu = false; if (SQ.k) { const P = RUNS[SQ.k][1]; SQ.t += dt; let p = P[SQ.i]; if (SQ.i < P.length - 1 && (p[0] === 'warm' ? Z.J >= 65 : Z.t >= p[0])) { SQ.i++; p = P[SQ.i]; neu = true; } S.thr2 = p[1]; S.mix = p[2]; S.oil = p[3]; SQ.txt = p[5]; SQ.warp = warp = p[4]; if (neu) syncUi(); } if (!S.play) return;
  if (!Z.dead || Z.run > 0.01) { R.stepS(Z, { load: S.thr2, lean: S.mix === 'lean' ? 1 : 0, oil: S.oil, oat: oat(), big: S.cold === 'acc' }, dt * warp); const h = HZ[HZ.length - 1]; if (!Z.dead && (!h || Z.t - h.z > 0.2 * warp)) { HZ.push({ z: Z.t, cl: Z.cl, Tp: Z.Tp, Tc: Z.Tc, J: Z.J }); if (HZ.length > 1500) HZ.splice(0, HZ.length, ...HZ.filter((_, i) => i % 2 === 0)); } }
  if (S.cold === 'cold' && Z.J > 70) S.cold = 'warm';
}
function run9(dt) {
  const fast = FA.on && !FA.done && S.fault === 'cold' ? 0.3 : 12; if (S.burp < 0) { R.step9(E, { thr: S.thr, key: S.key, fault: S.fault, oat: 15, fast }, dt); if (S.key === 'OFF' && E.rpm < 60) { E.rpm = 0; S.burp = 0; S.hand = false; syncUi(); } S.t9 += dt * fast; const h = H9[H9.length - 1]; if (!h || S.t9 - h.z > 4) { H9.push({ z: S.t9, oil: E.oilT, cht: E.cht }); if (H9.length > 1200) H9.shift(); } } else { E.rpm = 0; E.P = 0; if (S.hand) { S.burp += dt * 0.65; if (S.burp > 7.2) { S.hand = false; syncUi(); } } }
}
function place(dt) {
  const m = S.mode; UT.value += dt; shT += dt; let still = false;
  if (m === 'two' || m === 'cmp') { still = !S.play; const N = TB[m][2]; if (S.play) S.th = (S.th + dt * (m === 'two' ? 62 : 95) * S.slow) % N; S.th = R.mod(S.th, N); const q = th2(); setTwo(q, two(), S.rpm, UT.value); if (m === 'cmp') { camera.updateMatrixWorld(); CYC.updateMatrixWorld(); setCyl(S.th, R.cycle(), 'both', 1, UT.value); } }
  if (m === 'e5') E5.spin.rotation.x -= dt * 4;
  if (m === 'seiz') { runSeiz(dt); setSeiz(Z, S.thr2, { dt: S.play ? dt : 0, t: UT.value }, S.oil, S.mix === 'lean' ? 1 : 0); }
  if (m === 'n9') { run9(dt); setN9(E, S.view, dt, S.burp, S.burp >= 0 ? R.burp(0.6, S.burp) : 0, S.hand); }
  if (m === 'gb') { let k = 1; if (HIT.on) { S.hit = Math.min(1, S.hit + dt * 0.12); const s = R.strike(S.hit, HIT.clutch); k = s.crank; const d = dt * 300 * k; S.ga += d; S.slipA += (s.crank - s.prop) / Math.max(0.001, s.crank) * d * 21 / 51 / 360; } else { S.ga += dt * (40 + 110 * S.grpm / 5800); } setGB({ a: S.ga, rpm: S.grpm, spring: S.spring, hit: HIT.on ? S.hit : -1, clutch: HIT.clutch, slip: S.slipA }); }
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, still ? 0 : dt); updTags(); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 220) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden, m = S.mode; outs(); if (vis('two') && m === 'two') { drawPorts($('#ptCv')); drawPower($('#pwCv')); } if (vis('seiz') && m === 'seiz') { drawGapT($('#gpCv')); drawTemps($('#tmCv')); } if (vis('n9') && m === 'n9') draw9($('#n9Cv')); if (vis('gb') && m === 'gb') { drawTorque($('#tqCv')); drawHit($('#htCv')); drawTip($('#tpCv')); } }
const hudChart = () => ({ two: S.view === 'pipe' ? drawPower : drawPorts, seiz: drawGapT, n9: draw9, gb: HIT.on ? drawHit : drawTorque })[S.mode];
function frame(now, dt) {
  if (!own && sizeKey() !== posed) go(S.view, !tw);                                  // Wertekarte auf oder zu, Fenster geändert: neu einpassen
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); place(dt); if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const hc = hudChart(); hudCv.hidden = !hc || S.mode === 'n9' && S.burp >= 0; if (!hudCv.hidden) hc(hudCv, true); setOut('#tOut', tTxt()); if (document.activeElement !== tSl) tSl.value = tNow(); }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); reset({ mode: 'two' }); setMode('two', 'all');
Rahmen.init({ onTab: n => { if (n === 'two' && !['two', 'cmp', 'e5'].includes(S.mode)) to('two'); else if (n === 'seiz' || n === 'n9' || n === 'gb') to(n); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) rechnet und zeichnet ein Bild
window.ROTAX3D = { S, R, SQ, FA, HIT, TW, CY, E5, SZ, N9, GB, get E() { return E; }, get Z() { return Z; }, act, go, reset, setMode, syncUi, newCase, answer, camera, controls, LESSONS, VIEWS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, run: (dt, n) => { for (let i = 0; i < n; i++) place(dt); }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
