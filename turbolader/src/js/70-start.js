// Start: Teil wählen, Zeit, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, cur = null;
const sm = { n: 0, mp: 29, up: 29, gate: 1, pw: 1, t2: 15, t3: 15, load: 1, on: 1 };   // gezeigte Werte: laufen den gerechneten nach (Turboloch)
let snapNext = true; const snap = () => { snapNext = true; };
const alt = () => S.t * 1000;
const seneca = () => R.turbo(alt(), { sys: S.sys, lever: S.lever, rpm: S.rpm, fail: S.fail || null, cooler: S.cooler });
const aeNow = () => R.ae({ lever: S.pow, ft: S.aft, power: S.elec, gateFail: S.gateFail });
const runT = () => ({ turbo: 25, super: 25, cool: R.COOL_T, cyl: 720, die: 0 })[S.mode];
const speed = () => S.mode === 'cyl' ? (S.t > 325 && S.t < 420 ? 34 : 110) : 1;
// Verkokung bis zur Minute t: Zeit über der Grenze, an der das Öl zu Kohle wird
function coked(kind, t) { let k = 0; for (let x = 0; x < t; x += 0.1) k += Math.max(0, R.cool(kind, x).bear - R.COKE) * 0.1; return clamp(k / 160, 0, 1); }

function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
function setTime(t) { S.t = clamp(t, 0, runT() || 25); changed(); }
const FL0 = { turbo: [-1.5, () => FLOORY, 0, 16, 12], cool: [-1.5, () => FLOORY, 0, 16, 12], super: [0, () => -5.2, -1, 9, 11], cyl: [0, () => CFLOOR, -0.7, 13, 6], die: [-1.2, () => AFLOOR, 0, 15, 8] };
function setMode(m, t, view) {
  S.mode = m; const tm = m === 'turbo' || m === 'cool'; PET.visible = tm; SUP.visible = m === 'super'; CYC.visible = m === 'cyl'; DIE.visible = m === 'die';
  const f = FL0[m]; FLOOR.put(f[0], f[1](), f[2], f[3], f[4]); const c = { turbo: [-2.5, 0], cool: [-2.5, 0], super: [0, 0], cyl: [0, 0], die: [-1, 0] }[m]; keyL.target.position.set(c[0], 0, c[1]); keyL.position.set(c[0] - 8, 13, 8); keyL.target.updateMatrixWorld();
  if (m === 'cool') { S.sys = 'auto'; S.cooler = true; S.fail = ''; }
  buildViews(); setTime(t || 0); snap(); go(view || defView()); changed();
}
const defView = () => ({ turbo: 'all', cool: 'bear', super: 'all', cyl: 'all', die: 'all' })[S.mode];

/* ---------- Kameras ---------- */
const VIEWS = {
  turbo: [['all', 'Whole engine', 'Engine'], ['tc', 'Turbocharger', 'Turbo'], ['gate', 'Wastegate', 'Gate'], ['ctrl', 'Controller', 'Control'], ['ic', 'Intercooler', 'Cooler'], ['air', 'Count the air', 'Air']],
  cool: [['bear', 'Shaft bearing', 'Bearing'], ['tc', 'Turbocharger', 'Turbo'], ['all', 'Whole engine', 'Engine']],
  super: [['all', 'Whole supercharger', 'All'], ['gears', 'Gears', 'Gears'], ['wheel', 'Compressor wheel', 'Wheel']],
  cyl: [['all', 'Both cylinders', 'Both'], ['gas', 'Petrol', 'Petrol'], ['dsl', 'Diesel', 'Diesel']],
  die: [['all', 'Whole engine', 'Engine'], ['eng', 'Pistons and valves', 'Pistons'], ['turbo', 'Turbocharger', 'Turbo'], ['gear', 'Gearbox', 'Gears'], ['inj', 'Injection', 'Fuel'], ['ecu', 'Engine computer', 'ECU']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud ? (ph ? 0 : 268) : 0, t = ph ? (hud && S.view === 'air' ? 150 : 46) : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen (dm)
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const m = S.mode;
  if (m === 'turbo' || m === 'cool') return {
    all: () => P(-2.2, 0, 0, -1, 0.32, 0.78, 12.8, 12.2), tc: () => P(TP.x + 0.4, TP.y, 0.05, -1, 0.14, 0.16, 5.0, 4.4), bear: () => P(TP.x, TP.y, 0, -1, 0.12, 0.1, 3.0, 2.3), gate: () => P(-5.0, -2.45, -4.0, -0.42, 0.42, -1, 4.6, 3.6), ctrl: () => P(-6.2, 1.75, -3.1, -0.72, 0.16, -0.66, 3.0, 3.1),
    ic: () => P(EX, 2.5, ZC, -1, 0.2, 0.42, 4.4, 5.4), air: () => phone() ? P(-8.2, 6.4, 0, -1, 0.06, 0.1, 8.0, 3.4) : P(-7.4, 3.0, 0, -1, 0.1, 0.12, 9.0, 11.0),
  }[id]();
  if (m === 'super') return { all: () => P(0, -0.9, 0, -1, 0.14, 0.42, 9.0, 9.6), gears: () => P(0, -1.6, -1.3, -0.8, 0.1, -0.62, 4.4, 6.6), wheel: () => P(0.4, 0.2, 1.3, -1, 0.12, 0.5, 4.8, 4.4) }[id]();
  if (m === 'cyl') return { all: () => P(-0.15, -1.5, 0, 0.02, 0.12, 1, 10.4, 12.0), gas: () => P(-3.0, -0.35, 0, 0.06, 0.16, 1, 3.7, 5.2), dsl: () => P(2.7, -0.25, 0, 0.06, 0.16, 1, 3.3, 4.8) }[id]();
  return { all: () => P(-1.35, 1.35, 0, -0.02, 0.1, 1, 13.6, 12.2), eng: () => P(0, 1.45, 0, 0.1, 0.12, 1, 5.2, 6.6), turbo: () => P(-4.7, 2.3, -0.4, -0.34, 0.3, 1, 5.0, 5.4), gear: () => P(3.2, 0.85, 0, 0.42, 0.16, 1, 4.6, 5.0), inj: () => P(-0.5, 3.35, 0.3, -0.16, 0.26, 1, 5.6, 4.4), ecu: () => P(-0.45, -1.75, 0.8, 0.04, 0.14, 1, 7.4, 4.2) }[id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView();
  S.view = id; GA.visible = id === 'air'; const fresh = lastMode !== S.mode && !(/turbo|cool/.test(lastMode) && /turbo|cool/.test(S.mode)); lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => (Array.isArray(m) ? m.includes(S.mode) : S.mode === m) && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; };
const tl = (x, y, z) => W3(TP.x + x * TS, TP.y + y * TS, TP.z + z * TS), TM = ['turbo', 'cool'], tb = f => () => S.sys !== 'na' && f();
label('Turbine wheel', 'driven by exhaust gas', FL.ex, tl(-0.2, 0.75, -1.35), tb(at(TM, 'all', 'tc', 'bear')), 1);
label('Compressor wheel', 'presses air to the engine', C.air, tl(-0.2, 0.75, 1.45), tb(at(TM, 'all', 'tc')), 1);
label('Shaft', '', '#6b7784', tl(0, 0.1, 0.02), tb(at('turbo', 'tc')), 2); label('Shaft bearing', '', '#a8743c', tl(0, 0.24, -0.5), at('cool', 'bear', 'tc'), 1);
label('Oil supply', '', C.oil, tl(0, 1.5, -0.03), tb(at(TM, 'tc', 'bear')), 3); label('Turbine housing', '', '#7a5b49', tl(0, 1.75, -1.3), at('cool', 'bear', 'tc'), 2);
label('Exhaust to the turbine', '', FL.ex, W3(EX, -2.6, -ZC), tb(at('turbo', 'tc', 'gate')), 4);
const OUTL = label('Outside air', '', C.air, () => S.view === 'air' ? GA.localToWorld(V(0, 1.05, -2.75)) : S.sys === 'na' ? V(-6.8, 5.6, 0) : V(TP.x, TP.y + 0.8, 3.4), at('turbo', 'all', 'air', 'ic'), 2);
const COL = label('After the compressor', '', FL.hot, () => S.view === 'air' ? GA.localToWorld(V(0, 1.05, 0)) : V(EX, 1.9, ZC), tb(at('turbo', 'air', 'ic')), 2);
const CYL0 = label('To the cylinders', '', '#1d6fe0', () => S.view === 'air' ? GA.localToWorld(V(0, 1.05, 2.75)) : V(EX + 0.4, 4.85, ZC - 0.1), at('turbo', 'all', 'air', 'ic'), 2);
label('Intercooler', 'outside air cools the charge', '#19b3c4', W3(EX, 3.9, ZC), () => S.mode === 'turbo' && S.sys !== 'na' && S.cooler && ['all', 'ic'].includes(S.view), 1);
label('Throttle', 'butterfly valve', '#a8743c', W3(-4.0, 5.1, 0), at('turbo', 'all', 'air', 'ic'), 3); label('Relief valve', '', '#c99a3c', W3(EX, 1.6, ZC + 0.75), tb(at('turbo', 'ic')), 1);
const GTL = label('Wastegate', '', '#a8743c', W3(WG.P.x, WG.P.y + 0.3, WG.P.z), () => S.mode === 'turbo' && S.sys === 'auto' && ['all', 'gate', 'ic', 'air', 'tc'].includes(S.view), 1); label('Fixed bypass', 'set once by a screw', '#a8743c', W3(WG.P.x, WG.P.y + 0.7, WG.P.z), () => S.mode === 'turbo' && S.sys === 'fix' && ['all', 'gate'].includes(S.view), 1);
const au = (...v) => () => S.mode === 'turbo' && S.sys === 'auto' && v.includes(S.view);
label('Actuator', 'oil closes, spring opens', '#c2402c', W3(WG.A.x - 0.3, WG.A.y + 0.55, WG.A.z), au('all', 'gate'), 2); const OILL = label('Oil pressure', '', C.oil, W3(WG.A.x + 0.95, WG.A.y + 0.2, WG.A.z), au('gate'), 3);
label('Controller', 'feels the pressure', '#c99a3c', W3(-6.3, 2.95, -3.1), au('all', 'ctrl'), 1); label('Bellows', 'sealed', '#c99a3c', W3(-6.5, 2.35, -3.3), au('ctrl'), 2); label('Oil valve', '', C.oil, W3(-6.45, 1.55, -3.3), au('ctrl'), 2); label('To the actuator', '', C.oil, W3(-6.3, 0.55, -3.1), au('ctrl'), 4);
label('Crankshaft gear', '', '#6b7784', W3(0, -4.6, -1.7), at('super', 'all', 'gears'), 1); label('Step-up gears', 'about 1 : 12', '#6b7784', W3(0, -1.0, -1.3), at('super', 'all', 'gears'), 2); label('Compressor wheel', '', C.air, W3(0, 0.85, 1.5), at('super', 'all', 'wheel'), 1); label('Throttle', '', '#a8743c', W3(0, 1.05, 4.2), at('super', 'all'), 2);
const cw = k => { const u = CY[k]; return () => V(u.g.position.x, (u.vy || 0) * 1.9 + 3.0, 0); };
label('Petrol engine', 'Seneca V, 7.5 : 1', '#d98a2b', () => V(-3.0, 3.1, 0), at('cyl', 'all'), 1).d.setAttribute('data-ar-keep', ''); label('Diesel engine', 'DA42, 18 : 1', '#1d6fe0', () => V(2.7, 3.1, 0), at('cyl', 'all'), 1).d.setAttribute('data-ar-keep', '');
const d3 = (...v) => at('die', ...v);
label('Common rail', 'more than 1,000 bar', '#b8950f', W3(0.5, 4.9, 0.42), d3('all', 'inj'), 1); label('High-pressure pump', '', '#b8950f', W3(-2.72, 2.6, 0.6), d3('inj', 'turbo'), 2); label('Injector', '', '#b8950f', W3(0.45, 3.6, 0.25), d3('eng', 'inj'), 2); label('Glow plug', '', '#e8590c', W3(-0.33, 3.0, 0.5), d3('inj', 'eng'), 2);
label('Turbocharger', '', FL.ex, W3(-4.75, 4.25, -0.35), d3('all', 'turbo'), 1); label('Intercooler', '', '#19b3c4', W3(-0.6, 6.2, -1.45), d3('all'), 2); label('Radiator', 'cools the coolant', '#2f86d8', W3(-4.55, -0.1, -1.1), d3('all', 'turbo'), 2);
label('Gearbox', '1.69 : 1', '#6b7784', W3(3.4, 3.2, 0), d3('all', 'gear'), 1); label('Torsional damper', 'springs between two flywheels', '#c2402c', W3(2.55, -0.75, 0.6), d3('gear', 'eng'), 1); label('Propeller flange', '', '#6b7784', W3(4.95, 2.6, 0.2), d3('gear'), 3);
label('Power lever', '', '#6b7784', () => V(2.6 - Math.sin(DE.lever.rotation.z) * 1.2, -3 + Math.cos(DE.lever.rotation.z) * 1.4, 1.2), d3('all', 'ecu'), 2); label('Engine control unit', 'ECU A and B', '#16a34a', W3(-0.4, -2.35, 1.1), d3('all', 'ecu'), 1); label('Wastegate capsule', 'air pressure closes', '#b8950f', W3(-4.55, 1.8, 0.42), d3('turbo', 'ecu'), 1);
label('Aircraft battery', '', '#2a56b8', W3(-3.6, AFLOOR + 0.95, 1.2), d3('ecu'), 2); label('Backup battery', 'at least 30 min', '#d8761f', W3(-2.45, AFLOOR - 0.42, 1.45), d3('ecu'), 2);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const gateTxt = g => g < 0.02 ? 'fully closed' : g > 0.97 ? 'fully open' : pc(g) + ' open';
function hudHtml() {
  const m = S.mode;
  if (m === 'turbo') { const r = cur; return row('Altitude', ft(alt())) + row('Manifold pressure', f1(sm.mp) + ' inHg', sm.mp > R.E.mp + 0.6) + row('Power', pc(S.sys === 'auto' && !S.fail ? Math.min(1, sm.pw) : sm.pw), sm.pw > 1.03) + (S.sys === 'na' ? row('Outside pressure', f1(r.a.p) + ' inHg') : (S.sys === 'fix' ? '' : row('Wastegate', gateTxt(sm.gate))) + row('Turbo speed', fmt(Math.round(sm.n / 1000) * 1000) + ' rpm') + (S.view === 'ic' || S.view === 'air' ? row('After compressor', tC(sm.t2), 0, 1) + row('To the cylinders', tC(sm.t3), 0, 1) : '')); }
  if (m === 'cool') { const c = cur; return row('Time', Math.floor(S.t) + ' min') + row('Engine', c.run ? 'idling' : 'off') + row('Oil flow', c.oil ? 'yes' : 'none', !c.oil) + row('Turbine housing', tC(Math.round(c.house / 10) * 10)) + row('Bearing', tC(Math.round(c.bear / 5) * 5), c.bear > R.COKE); }
  if (m === 'super') { const s = cur; return row('Altitude', ft(alt())) + row('Throttle', pc(s.throttle) + ' open') + row('Manifold pressure', f1(s.map) + ' inHg') + row('Power', pc(s.pw), s.pw < 0.7); }
  if (m === 'cyl') { const g = CY.gas.now, d = CY.dsl.now, s = R.stroke(S.t); return `<tr><th>${s[0].toUpperCase() + s.slice(1)}</th><th>Petrol</th><th>Diesel</th></tr>` + [['bar', x => x.p < 10 ? f1(x.p) : fmt(x.p)], ['°C', x => fmt(Math.round(x.t / 10) * 10)]].map(([n, f]) => `<tr><td>${n}</td><td class="ok">${f(g)}</td><td class="ok">${f(d)}</td></tr>`).join(''); }
  const r = cur; return row('Lever', pc(S.pow)) + row('Power', r.on ? pc(sm.load) : '0 %', !r.on || r.lim) + row('Propeller', fmt(Math.round(r.prop * sm.on / 10) * 10) + ' rpm') + row('Boost', r.map.toFixed(2) + ' bar', S.gateFail) + (S.view === 'inj' ? row('Rail pressure', fmt(Math.round(r.rail / 10) * 10) + ' bar') : S.view === 'gear' || S.view === 'eng' ? row('Crankshaft', fmt(Math.round(r.crank * sm.on / 10) * 10) + ' rpm') : row('Fuel flow', f1(r.ff) + ' l/h'));
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
const CC = { auto: '#e8590c', na: '#7f8ea3', super: '#7c3aed', dsl: '#1d6fe0', fix: '#c99a3c' };
// Leistung über der Höhe: vier Bauarten im Vergleich, Punkt = jetzt
function drawPower(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 62 : 58, Rr = 14, top = small ? 12 : 16, bot = H - (small ? 34 : 42), F = 25000, X = f => L + f / F * (W - L - Rr), Y = v => bot - (v - 0.2) / 0.95 * (bot - top), D = S.mode === 'die';
  g.font = `500 ${small ? 20 : 14}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of [0.25, 0.5, 0.75, 1]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(Math.round(v * 100) + ' %', L - 5, Y(v) + 5); }
  g.textAlign = 'center'; for (const f of [0, 5, 10, 15, 20, 25]) if (!small || f % 10 === 0) g.fillText(f ? f + ',000 ft' : 'sea level', clamp(X(f * 1000), L + (small ? 34 : 24), W - (small ? 52 : 40)), bot + (small ? 25 : 19));
  const mine = D ? 'dsl' : S.mode === 'super' ? 'super' : S.sys === 'na' ? 'na' : S.sys === 'fix' ? 'fix' : 'auto', cv0 = Object.assign({ fix: f => clamp(R.turbo(f, { sys: 'fix' }).pw, 0, 1.12) }, R.curve);
  for (const k of ['na', 'super', 'dsl', 'auto', 'fix']) { if (k === 'fix' && mine !== 'fix' || small && k !== mine && k !== 'na') continue; const end = k === 'dsl' ? R.A.ceil : F; line(g, 160, u => X(u * end), u => Y(clamp(cv0[k](u * end), 0.2, 1.15)), CC[k], k === mine ? 4 : 2.2, k === mine ? null : [7, 5]); }
  const a = D ? S.aft : alt(), v = D ? sm.load : S.mode === 'super' ? cur.pw : sm.pw; dot(g, X(a), Y(clamp(v, 0.2, 1.15)), CC[mine], small ? 9 : 8);
}
function drawMap(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 56, Rr = 14, top = 16, bot = H - 42, F = 25000, X = f => L + f / F * (W - L - Rr), Y = v => bot - (v - 5) / 40 * (bot - top);
  g.font = `500 14px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of [10, 20, 30, 40]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v, L - 6, Y(v) + 5); } g.textAlign = 'left'; g.fillText('inHg', L + 4, top + 6); g.textAlign = 'center'; for (const f of [0, 5, 10, 15, 20, 25]) g.fillText(f ? f + ',000 ft' : 'sea level', clamp(X(f * 1000), L + 24, W - 40), bot + 19);
  g.strokeStyle = '#d6362c'; g.lineWidth = 1.6; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(L, Y(R.E.mp)); g.lineTo(W - Rr, Y(R.E.mp)); g.stroke(); g.setLineDash([]);
  line(g, 100, u => X(u * F), u => Y(R.isa(u * F).p), '#7f8ea3', 2.2, [7, 5]); const o = { sys: S.sys, lever: S.lever, rpm: S.rpm, fail: S.fail || null, cooler: S.cooler }; line(g, 160, u => X(u * F), u => Y(clamp(R.turbo(u * F, o).mp, 5, 45)), CC[S.sys] || CC.auto, 4); dot(g, X(alt()), Y(clamp(sm.mp, 5, 45)), CC[S.sys] || CC.auto, 8);
}
function drawCool(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 46 : 60, Rr = 14, top = small ? 10 : 16, bot = H - (small ? 28 : 42), X = t => L + t / R.COOL_T * (W - L - Rr), Y = v => bot - (v - 50) / 300 * (bot - top);
  g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of [100, 200, 300]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v + '°', L - 6, Y(v) + 5); } g.textAlign = 'center'; for (const t of [0, 5, 10, 15, 20]) g.fillText(t + ' min', clamp(X(t), L + 14, W - 30), bot + 20);
  g.fillStyle = 'rgba(214,54,44,.13)'; g.fillRect(L, top, W - L - Rr, Y(R.COKE) - top); g.fillStyle = '#d6362c'; g.textAlign = 'right'; g.fillText(small ? 'oil burns' : 'oil burns to carbon', W - Rr - 6, top + 18);
  for (const [k, c] of [['idle', '#16a34a'], ['hot', '#d6362c']]) if (!small || k === S.cool) line(g, 200, u => X(u * R.COOL_T), u => Y(R.cool(k, u * R.COOL_T).bear), c, k === S.cool ? 4 : 2.2, k === S.cool ? null : [7, 5]); dot(g, X(S.t), Y(cur.bear || 100), S.cool === 'hot' ? '#d6362c' : '#16a34a', small ? 9 : 8);
}
// Zylinderdruck über dem Kurbelwinkel (Verdichten und Arbeiten)
function drawP(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 40 : 56, Rr = 12, top = small ? 10 : 16, bot = H - (small ? 28 : 42), a0 = small ? 180 : 0, a1 = small ? 540 : 720, X = q => L + (q - a0) / (a1 - a0) * (W - L - Rr), Y = v => bot - v / 145 * (bot - top), G = R.cycle('gas', S.load, S.knock), D = R.cycle('dsl', S.load);
  g.font = `500 ${small ? 17 : 14}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; for (const v of [0, 50, 100]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v, L - 6, Y(v) + 5); } g.textAlign = 'left'; g.fillText('bar', L + 4, top + 8);
  g.textAlign = 'center'; ['intake', 'compression', 'power', 'exhaust'].forEach((s, i) => { if (i * 180 < a0 || i * 180 >= a1) return; g.fillText(s, X(i * 180 + 90), bot + (small ? 21 : 19)); if (i * 180 > a0) { g.beginPath(); g.moveTo(X(i * 180), top); g.lineTo(X(i * 180), bot); g.stroke(); } });
  const n = a1 - a0; line(g, n, u => X(a0 + u * n), u => Y(D.p[Math.round(a0 + u * n)]), '#1d6fe0', 3.4); line(g, n, u => X(a0 + u * n), u => Y(G.p[Math.round(a0 + u * n)]), S.knock ? '#d6362c' : '#e08a1c', 3.4); const q = clamp(S.t, a0, a1 - 1); if (S.t >= a0 && S.t <= a1) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(q), top); g.lineTo(X(q), bot); g.stroke(); }
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  if (S.mode === 'turbo') { const r = seneca(), ca = S.sys === 'auto' && !S.fail ? R.critAlt({ lever: S.lever, rpm: S.rpm }) : 0; setHtml($('#tuOut'), S.sys === 'na' ? `The outside air presses with ${f1(r.a.p)} inHg. The engine gives <b>${pc(r.pw)}</b> of its sea-level power.` : r.relief ? bad('Overboost.') + ' The relief valve blows off. Reduce the throttle.' : r.over ? bad('Overboost:') + ` ${f1(r.mp)} inHg, limit ${R.E.mp}. Reduce the throttle.` : S.fail === 'open' ? bad('No boost.') + ' The gas flows past the turbine.' : S.fail === 'closed' ? 'Nothing regulates the turbine. Keep the pressure in limits with the throttle.' : S.sys === 'fix' ? 'Nothing regulates the pressure. Watch the gauge.' : alt() < ca - 100 ? good('The wastegate has reserve.') + (ca > 25000 ? ' With this setting the critical altitude lies above 25,000 ft.' : ` Critical altitude with this setting: <b>${ft(ca)}</b>.`) : `The wastegate is fully closed. Above <b>${ft(ca)}</b> the manifold pressure falls.`); }
  else if (S.mode === 'super') setHtml($('#tuOut'), alt() < R.SC.fth ? `Too much pressure at low level: the throttle is only ${pc(cur.throttle)} open. The gears still take their power.` : `Above the full throttle height of ${ft(R.SC.fth)} the power falls.`);
  else if (S.mode === 'cool') setHtml($('#tuOut'), S.cool === 'hot' ? (coked('hot', S.t) > 0.05 ? bad('The oil in the bearing burns to carbon.') : 'The heat of the turbine creeps into the bearing. No oil flows.') : cur.run ? good('Oil flows and carries the heat away.') : good('Shut down after five minutes.') + ' The bearing stays cool enough.');
  if (S.mode === 'cyl') { const G = R.cycle('gas', S.load, S.knock), D = R.cycle('dsl', S.load); setHtml($('#cyOut'), `At the end of compression: petrol <b>${fmt(Math.round(G.tcomp / 10) * 10)} °C</b>, diesel <b>${fmt(Math.round(D.tcomp / 10) * 10)} °C</b>.<br>Peak pressure: petrol <b>${Math.round(G.pk)} bar</b>, diesel <b>${Math.round(D.pk)} bar</b>.` + (S.knock ? '<br>' + bad('Detonation: the pressure jumps.') : '')); }
  if (S.mode === 'die') { const r = aeNow(); setHtml($('#diOut'), !r.on ? bad('Engine stopped.') + ' Without current no injector opens.' : S.elec === 'backup' ? bad('Land within 30 minutes.') + ' The backup battery feeds only the engine computers.' : S.gateFail ? bad('The wastegate is open.') + ` The computer cuts the fuel. ${pc(r.load)} power is left.` : r.lim ? `The turbo is at its limit. ${pc(r.load)} power at ${ft(S.aft)}.` : `${pc(r.load)} power: ${f1(r.ff)} litres of Jet A-1 an hour. ${f1(r.lam)} times as much air as the fuel needs.`); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'turbo') { const r = cur; if (r.relief && sm.mp > 39) c = ['red', 'Overboost', 'Relief valve open']; else if (sm.mp > R.E.mp + 0.6) c = ['red', 'Overboost', 'Reduce the throttle']; else if (S.fail === 'open') c = ['amber', 'Wastegate stuck open', 'No boost']; else if (S.fail === 'closed') c = ['amber', 'Wastegate stuck closed', 'Throttle controls the boost']; else if (S.sys === 'auto' && r.gate < 0.02) c = ['amber', r.mp < lerp(14, R.E.mp, S.lever) - 0.2 ? 'Above critical altitude' : 'Critical altitude', r.mp < lerp(14, R.E.mp, S.lever) - 0.2 ? 'Boost falls' : 'Wastegate fully closed']; else if (S.sys === 'auto' && Math.abs(r.n - sm.n) > 6000) c = ['blue', 'Turbo lag', r.n > sm.n ? 'Turbine speeds up' : 'Turbine slows down']; }
  else if (m === 'super') { if (alt() > R.SC.fth + 100) c = ['amber', 'Above full throttle height', 'Power falls']; }
  else if (m === 'cool') { if (cur.bear > R.COKE) c = ['red', 'Bearing too hot', 'Oil burns to carbon']; else if (cur.run) c = ['green', 'Idle', 'Oil cools the bearing']; else if (S.cool === 'hot') c = ['amber', 'Engine off', S.t < 6 ? 'Heat creeps into the bearing' : 'Carbon stays in the bearing']; else c = ['green', 'Engine off', 'Bearing stays cool']; }
  else if (m === 'cyl') { const q = S.t; if (S.view !== 'dsl' && S.knock && CY.gas.gu.uKn.value) c = ['red', 'Petrol', 'Detonation']; else if (S.view === 'gas' && q >= 336 && q < 350) c = ['blue', 'Petrol', 'Spark']; else if (S.view === 'dsl' && q >= 351 && q < 358 + 30 * S.load) c = ['amber', 'Diesel', 'Injection']; else { const s = R.stroke(q); c = [{ intake: 'blue', compression: 'blue', power: 'amber', exhaust: 'grey' }[s], 'Stroke ' + (Math.floor(q / 180) % 4 + 1), { intake: 'Intake', compression: 'Compression', power: 'Power', exhaust: 'Exhaust' }[s]]; } }
  else if (m === 'die') { const r = cur; if (!r.on) c = ['red', 'No current', 'Engine stopped']; else if (S.elec === 'backup') c = ['amber', 'Backup battery', 'Land within 30 minutes']; else if (S.gateFail) c = ['red', 'Wastegate open', 'Boost lost']; else if (r.lim) c = ['amber', 'Turbo at its limit', pc(r.load) + ' power left']; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) { const kn = S.knock; setMode(m, 0); S.knock = kn; } };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = +v === 0; }
  else if (k === 'alt') { S.play = false; setTime(+v); }
  else if (k === 'mode') { setMode(v, 0); S.play = true; }
  else if (k === 'tt') { S.sys = 'auto'; S.fail = ''; S.lever = 1; S.play = false; setMode('turbo', +v, 'all'); } else if (k === 'pet') { S.sys = 'auto'; S.fail = ''; S.lever = 1; S.play = false; setMode('turbo', 6, 'all'); }
  else if (k === 'sys') { to('turbo'); S.sys = v; S.fail = ''; if (v !== 'fix') S.lever = 1; if (v === 'na' && ['gate', 'ctrl', 'tc', 'ic'].includes(S.view) || v === 'fix' && S.view === 'ctrl') go('all'); }
  else if (k === 'cool') { to('turbo'); S.cooler = v === '1'; } else if (k === 'mp') { to('turbo'); S.lever = +v; }
  else if (k === 'rt') { const [r, a] = v.split(':'); to('turbo'); S.sys = 'auto'; S.fail = ''; S.lever = 1; S.rpm = +r; S.play = false; setTime(+a); } else if (k === 'ft') { const [l, a] = v.split(':'); to('turbo'); S.sys = 'fix'; S.fail = ''; S.lever = +l; S.play = false; setTime(+a); }
  else if (k === 'fail') { to('turbo'); S.sys = 'auto'; S.fail = v; S.lever = 1; }
  else if (k === 'cd') { S.cool = v; if (S.mode !== 'cool') setMode('cool', 0); setTime(0); snap(); S.play = true; }
  else if (k === 'knock') { to('cyl'); S.knock = v === '1'; if (S.knock) S.load = 1; setTime(322); S.play = true; } else if (k === 'ev') { to('cyl'); S.play = false; setTime(+v); } else if (k === 'kn') { to('cyl'); S.knock = true; S.load = 1; S.play = false; setTime(+v); } else if (k === 'play') { to('cyl'); S.play = true; } else if (k === 'load') { to('cyl'); S.load = +v; }
  else if (k === 'pow') { to('die'); S.pow = +v; if (+v > 0) S.glow = false; S.play = true; } else if (k === 'aft') { to('die'); S.aft = +v; } else if (k === 'ecu') { to('die'); S.ecu = v; if (S.elec === 'off') S.elec = 'ok'; } else if (k === 'elec') { to('die'); S.elec = v; S.play = true; } else if (k === 'glow') { to('die'); S.glow = v === '1'; } else if (k === 'gf') { to('die'); S.gateFail = v === '1'; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011;
  switch (k) {
    case 'view': return S.view === v; case 'alt': return eq(S.t, +v); case 'mode': return S.mode === v; case 'tt': return S.mode === 'turbo'; case 'pet': return S.mode === 'turbo'; case 'sys': return S.mode === 'turbo' && S.sys === v; case 'cool': return S.cooler === (v === '1'); case 'mp': return eq(S.lever, +v);
    case 'rt': { const [r, a] = v.split(':'); return S.rpm === +r && eq(S.t, +a); } case 'ft': { const [l, a] = v.split(':'); return S.sys === 'fix' && eq(S.lever, +l) && eq(S.t, +a); } case 'fail': return S.mode === 'turbo' && S.fail === v; case 'cd': return S.mode === 'cool' && S.cool === v;
    case 'knock': return S.play && S.knock === (v === '1'); case 'ev': return !S.play && eq(S.t, +v); case 'kn': return S.knock && !S.play && eq(S.t, +v); case 'play': return S.play; case 'load': return eq(S.load, +v); case 'pow': return S.mode === 'die' && eq(S.pow, +v); case 'aft': return S.aft === +v; case 'ecu': return S.ecu === v; case 'elec': return S.elec === v; case 'glow': return S.glow === (v === '1'); case 'gf': return S.gateFail === (v === '1');
  }
  return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#al', v => { S.play = false; setTime(v / 1000); }); slide('#lv', v => { S.lever = v / 100; }); slide('#rp', v => { S.rpm = v; }); slide('#ld', v => { S.load = v / 100; }); slide('#pw', v => { S.pow = v / 100; if (v) S.glow = false; }); slide('#af', v => { S.aft = v; });
const swi = (id, k, fn) => $(id).addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lblBtn', 'labels'); swi('#seeBtn', 'see', () => seeThrough(S.see)); swi('#icBtn', 'cooler'); swi('#knBtn', 'knock', () => { if (S.knock) S.load = 1; }); swi('#glBtn', 'glow'); swi('#gfBtn', 'gateFail');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.mode !== 'cyl' && runT() && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); snap(); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * (S.mode === 'cyl' ? 5 : 0.5)); syncUi(); e.preventDefault(); }
});
const fmtT = t => S.mode === 'cool' ? Math.floor(t + 0.001) + ' min' : S.mode === 'cyl' ? Math.round(t) + '°' : ft(t * 1000);
function syncUi() {
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', b.dataset.act === 'mode:super' ? S.mode === 'super' : isActive(b.dataset.act)));
  $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const tu = S.mode === 'turbo'; $('#tuBox').hidden = !tu; $('#maBox').hidden = !tu; $('#poBox').hidden = S.mode === 'cool'; $('#coBox').hidden = S.mode !== 'cool'; $('#faBox').hidden = !tu || S.sys !== 'auto'; $('#icRow').hidden = !tu || S.sys !== 'auto';
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); };
  if (S.mode === 'turbo' || S.mode === 'super') sl('#al', Math.round(alt()), ft(alt())); sl('#lv', Math.round(S.lever * 100), pc(S.lever)); sl('#rp', S.rpm, fmt(S.rpm) + ' rpm'); sl('#ld', Math.round(S.load * 100), pc(S.load)); sl('#pw', Math.round(S.pow * 100), S.pow ? pc(S.pow) : 'idle'); sl('#af', S.aft, ft(S.aft));
  for (const [id, k] of [['lbl', 'labels'], ['see', 'see'], ['ic', 'cooler'], ['kn', 'knock'], ['gl', 'glow'], ['gf', 'gateFail']]) $('#' + id + 'Btn').checked = S[k];
  const T0 = runT(); $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', !!T0); tSl.max = T0 || 1; tSl.step = S.mode === 'cyl' ? 1 : 0.05; tSl.value = S.t; setOut('#tOut', fmtT(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { turbo: S.sys === 'na' ? 'Without turbocharger' : 'Turbocharged engine', cool: 'After landing', super: 'Supercharger', cyl: 'One cylinder', die: 'AE300 diesel' }[S.mode]);
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Seneca V engine', 'TSIO-360-RB, 220 hp'], ['Sea-level power up to', '19,500 ft'], ['Compression, petrol', '7.5 : 1'], ['Idle before shutdown', 'about 5 min'], ['DA42 engine', 'AE300, 168 hp'], ['Compression, diesel', '18 : 1'], ['Highest boost, AE300', '2.66 bar'], ['Reduction gear', '1.69 : 1'], ['Fuel at 100 % / 60 %', '35 / 19 l/h'], ['Backup batteries', 'at least 30 min']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const hx = t => '#' + tempCol(t).convertLinearToSRGB().getHexString(), seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let wall = 0, spin = 0, crk = 0, shT = 0, turboV = 0;
function place(dt) {
  const m = S.mode; wall += dt; shT += dt; const jump = snapNext || !dt; snapNext = false; const near = (k, v, tau) => { sm[k] = jump ? v : sm[k] + (v - sm[k]) * (1 - Math.exp(-dt / tau)); };
  if (m === 'turbo') {
    const r = cur = seneca(), up = r.n > sm.n; near('n', r.n, S.play ? 0.5 : up ? 1.5 : 1.1); const lag = S.play ? 0.4 : S.sys === 'na' ? 0.3 : up ? 1.4 : 0.5;
    near('mp', r.mp, lag); near('up', r.up, lag); near('pw', r.pw, lag); near('t2', r.t2, 1.2); near('t3', r.t3, 1.2);
    const gT = S.sys === 'auto' && !S.fail ? clamp(r.gate - (r.mp - sm.mp) * 0.06, 0, 1) : r.gate; near('gate', gT, 0.45);
    setSys(S.sys, S.cooler && S.sys !== 'fix'); if (S.sys === 'fix') setFixed(); else setGate(sm.gate, r); COKE.children.forEach(c => { c.visible = false; }); MATS.inconel.emissiveIntensity = lerp(0.1, 0.75, clamp(sm.pw, 0, 1)); MATS.turb.emissiveIntensity = lerp(0.02, 0.16, clamp(sm.pw, 0, 1));
    const F = PE.flows, q = clamp(0.25 + 0.75 * sm.pw, 0.2, 1.2), ex = 1 - sm.gate, a = r.a, V1 = (f, v, d, st) => { f.v = v; f.dens = d; if (st) f.set(st); };
    const c0 = hx(a.T), c2 = hx(sm.t2), c3 = hx(sm.t3), rho = (p, t) => clamp(p / 38 * 298 / (t + 273), 0.15, 1);
    V1(F.inl, q, clamp(a.sig, 0.2, 1), [[0, c0]]); V1(F.up1, q, rho(sm.up, sm.t2), [[0, c2]]); V1(F.cool, q, 1, [[0, c2], [1, c3]]); V1(F.mid, q, rho(sm.up, sm.t2), [[0, c2]]); V1(F.up2, q, rho(sm.mp, sm.t3), [[0, c3]]); V1(F.run, q, rho(sm.mp, sm.t3), [[0, c3]]); F.up2.on = S.sys !== 'na'; V1(F.naI, q, clamp(a.sig * S.lever, 0.2, 1), [[0, c0]]);
    if (S.sys === 'na') { F.up2.on = true; F.up2.set([[0, c0]]); } V1(F.eL, q, clamp(sm.pw, 0.3, 1)); V1(F.eR, q, clamp(sm.pw, 0.3, 1)); V1(F.toT, q * (0.4 + 0.6 * ex), clamp(ex, 0, 1)); V1(F.byp, q * (0.3 + 0.7 * sm.gate), clamp(sm.gate, 0, 1)); V1(F.out, q, clamp(sm.pw, 0.3, 1)); V1(F.naO, q, clamp(sm.pw, 0.25, 1));
    F.rel.on = r.relief; const press = clamp((gT - sm.gate) * -6, -1, 1); F.oilA.v = 0.7; F.oilB.v = S.fail === 'open' ? 0 : 0.45 + 0.4 * Math.max(0, press); F.oilB.dens = 1; F.oilC.v = 0.15 + sm.gate; F.oilC.dens = clamp(0.1 + sm.gate, 0, 1); F.sen.v = 0.7; F.oilT.v = 0.9;
    TB.cF.v = (0.25 + 0.75 * sm.n / 1e5); TB.cF.set([[0, c0], [0.35, c0], [0.7, c2], [1, c2]]); TB.cF.dens = clamp(0.4 + 0.6 * sm.pw, 0, 1); TB.tF.v = 0.15 + ex; TB.tF.dens = clamp(0.15 + ex, 0, 1); TB.tF.set([[0, FL.ex], [0.6, FL.ex], [1, FL.exLow]]); TB.oilF.forEach(f => { f.v = 0.9; });
    turboV = sm.n / 1e5 * 15; PE.thr.rotation.z = lerp(12, 86, S.lever) * DEG; PE.spin.rotation.x += dt * S.rpm / 2600 * 7;
    if (GA.visible) { const na = S.sys === 'na'; setCube(0, a.sig, a.T, dt); CUBES[1].G.visible = !na; if (!na) setCube(1, sm.up / 29.92 * 288 / (sm.t2 + 273), sm.t2, dt); setCube(2, sm.mp / 29.92 * 288 / (sm.t3 + 273), sm.t3, dt); }
  } else if (m === 'cool') {
    const c = cur = R.cool(S.cool, S.t), k = coked(S.cool, S.t), F = PE.flows; setSys('auto', true); setGate(c.oil ? 0.8 : 1, null); sm.gate = 1; COKE.children.forEach(x => { x.visible = k > 0.01; x.material.transparent = true; x.material.opacity = k; }); MATS.turb.emissiveIntensity = smooth(c.house, 250, 700) * 0.9; MATS.inconel.emissiveIntensity = smooth(c.house, 250, 700) * 1.3;
    const v = c.run ? 0.3 : 0; for (const n in F) F[n].v = v; for (const n of ['oilA', 'oilB', 'oilC', 'oilT']) F[n].v = c.oil ? 0.8 : 0; F.rel.on = false; for (const n of ['inl', 'up1', 'mid', 'up2', 'run', 'cool']) { F[n].dens = 0.5; F[n].set([[0, hx(20)]]); } for (const n of ['eL', 'eR', 'toT', 'byp', 'out']) F[n].dens = 0.4;
    TB.cF.v = TB.tF.v = v; TB.cF.dens = TB.tF.dens = 0.4; TB.cF.set([[0, hx(20)]]); TB.tF.set([[0, FL.exLow]]); TB.oilF.forEach(f => { f.v = c.oil ? 0.9 : 0; }); const w = S.cool === 'hot' ? 7 * Math.exp(-S.t / 0.6) : c.run ? 2.2 + 4 * Math.exp(-S.t / 0.8) : 2.2 * Math.exp(-(S.t - R.IDLE) / 0.4); turboV = S.play || c.run ? w : 0; PE.spin.rotation.x += dt * (c.run ? 2.4 : 0);
  } else if (m === 'super') {
    const s = cur = R.supercharger(alt()), w = 1.05 * dt; crk += w; SU.crk.rotation.z = crk; SU.idl.rotation.z = -crk * 1.52 / 0.45 + 0.05; SU.u.spin.rotation.z = crk * 1.52 / 0.45 * 1.29 / 0.36; SU.thr.rotation.y = lerp(10, 86, smooth(s.throttle, 0.6, 1)) * DEG;
    const a = R.isa(alt()), t2 = a.T + 70; SU.fi.set([[0, hx(a.T)]]); SU.fo.set([[0, hx(t2)]]); SU.fi.dens = clamp(a.sig, 0.2, 1); SU.fo.dens = clamp(s.map / 38, 0.2, 1); if (SU.u.cF) { SU.u.cF.v = 0.8; }
  } else if (m === 'cyl') { cur = {}; camera.updateMatrixWorld(); setCyl(S.t, { load: S.load, knock: S.knock, glow: false }, wall); }
  else {
    const r = cur = aeNow(); near('load', r.load, 0.7); near('on', r.on ? 1 : 0, r.on ? 0.6 : 1.1); near('gate', r.gate, 0.5); near('t2', r.t2, 1); near('t3', r.t3, 1); const off = sm.on < 0.03, w = off ? 0 : sm.on * lerp(150, 400, sm.load); if (S.play || !r.on) S.th = (S.th + dt * w) % 28080;
    setDiesel(S.th, Object.assign({}, r, { gate: sm.gate, load: Math.max(0.05, sm.load) }), { lever: S.pow, glow: S.glow }); const f = DE.fl, q = sm.on * (0.3 + 0.7 * sm.load), a = R.isa(S.aft), c0 = hx(a.T), c2 = hx(sm.t2), c3 = hx(sm.t3), d = clamp(r.map / R.A.map, 0.25, 1), e = (1 - sm.gate);
    for (const n of ['inl', 'up', 'cool', 'dn', 'ir', 'col', 'out', 'li', 'hp', 'lp', 'wh', 'wc']) f[n].v = off ? 0 : q; f.inl.set([[0, c0]]); f.up.set([[0, c2]]); f.cool.set([[0, c2], [1, c3]]); f.dn.set([[0, c3]]); f.ir.set([[0, c3]]); for (const n of ['up', 'cool', 'dn', 'ir']) f[n].dens = d; f.byp.v = off ? 0 : q * (0.3 + 0.7 * sm.gate); f.byp.dens = sm.gate; f.li.dens = clamp(0.35 + sm.load, 0, 1);
    const pwr = S.elec !== 'off'; f.w_pow.v = pwr ? 0.8 : 0; f.w_pow.set([[0, S.elec === 'backup' ? '#ffa53c' : '#ff6a5c']]); for (const n of ['w_lever', 'w_rail']) f[n].v = pwr ? 0.9 : 0; f.w_gate.v = pwr && !S.gateFail ? 0.9 : 0; DE.ecu.forEach(u => drawEcu(u, pwr, u.n === S.ecu));
    const tu = DE.tu; tu.cF.v = off ? 0 : sm.on * (0.3 + 0.7 * sm.load); tu.tF.v = off ? 0 : sm.on * (0.2 + e); tu.cF.set([[0, c0], [0.35, c0], [0.7, c2], [1, c2]]); tu.tF.set([[0, FL.ex], [0.6, FL.ex], [1, FL.exLow]]); tu.tF.dens = clamp(0.2 + e, 0, 1); tu.oilF.forEach(o => { o.v = off ? 0 : 0.9; }); tu.spin.rotation.z += dt * sm.on * lerp(4, 15, S.gateFail ? 0.1 : sm.load); MATS.inconel.emissiveIntensity = 0.65 * sm.load * sm.on; MATS.turb.emissiveIntensity = 0.13 * sm.load * sm.on;
  }
  if (m === 'turbo' || m === 'cool') { spin += dt * turboV; TB.spin.rotation.z = spin; }
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, (m === 'cyl' || m === 'cool') && !S.play ? 0 : dt);
  if (shT > 0.12 && (m === 'die' || m === 'super' || m === 'cyl')) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs();
  if (vis('turbo')) { if (S.mode === 'cool') drawCool($('#coCv')); else if (S.mode !== 'cyl' && S.mode !== 'die') { drawPower($('#poCv')); if (S.mode === 'turbo') drawMap($('#maCv')); } } if (vis('cyl') && S.mode === 'cyl') drawP($('#prCv')); if (vis('die') && S.mode === 'die') drawPower($('#dpCv'));
}
function frame(now, dt) {
  if (S.play && runT()) { S.t += dt * speed(); if (S.t >= runT()) { if (S.mode === 'cyl') S.t %= 720; else { S.t = runT(); S.play = false; syncUi(); } } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); place(dt);
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const k = { turbo: drawPower, super: drawPower, cool: drawCool, cyl: drawP, die: drawPower }[S.mode]; k(hudCv, true); setOut('#tOut', fmtT(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; if (S.play && (S.mode === 'turbo' || S.mode === 'super')) { $('#alSl').value = alt(); setOut('#alOut', ft(alt())); }
  }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
S.see = true; buildLessons(); buildInfo(); applyTheme(); setMode('turbo', 0, 'all');
Rahmen.init({ onTab: n => { if (n === 'turbo' && !['turbo', 'cool', 'super'].includes(S.mode)) { S.play = false; setMode('turbo', 8); } else if (n === 'cyl' && S.mode !== 'cyl') { S.play = true; setMode('cyl', 0); } else if (n === 'die' && S.mode !== 'die') { S.play = true; setMode('die'); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.TURBO3D = { S, R, sm, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
