// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Systemseiten, Verläufe, Ereignisse), Bedienung, Bildschleife.

/* ---------- Läufe (gerechnet beim ersten Aufruf) ---------- */
const RUNS = {};
function runKey() { return S.mode + ':' + (S.mode === 'gear' && S.gear === 'land' ? 'land:' + S.ab + ':' + S.as + ':' + S.rwy : S[S.mode]); }
function curRun() {
  const k = runKey(); if (RUNS[k]) return RUNS[k];
  const m = S.mode;
  return (RUNS[k] = m === 'hyd' ? R.hydRun(S.hyd) : m === 'gear' ? (S.gear === 'land' ? R.landRun(S.ab, S.as, S.rwy) : R.gearRun(S.gear)) : m === 'elec' ? R.elecRun(S.elec) : m === 'fuel' ? R.fuelRun(S.fuel) : R.fireRun(S.fire));
}
const runT = () => curRun().T;
// Wie schnell die Zeit läuft (Sekunden im Modell je Sekunde)
function speed() { const r = curRun(); if (S.mode === 'fire' && S.fire === 'cargo') return S.t < 40 ? 2 : S.t < 330 ? 20 : 90; if (S.mode === 'fuel') return 60; return r.sp || 1; }
let uiDirty = true, lastPanel = 0, cur = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  showSystems(S.mode);
  buildViews(); setTime(t || 0); placeAll(0); go(view || DEF_VIEW[S.mode][S[S.mode]] || VIEWS[S.mode][0][0]);
  evBuilt = null; changed(); syncUi();
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function state() { const r = curRun(); return { k: S.mode, r, s: R.at(r.run, S.t) }; }

/* ---------- Kameras ---------- */
const VIEWS = {
  hyd: [['all', 'Whole aircraft', 'All'], ['bay', 'Hydraulic bay', 'Bay'], ['eng', 'Engine-driven pump', 'EDP'], ['gear', 'Gear and brakes', 'Gear'], ['rat', 'RAT', 'RAT']],
  gear: [['side', 'Gear from outside', 'Outside'], ['main', 'Main gear', 'Main'], ['nose', 'Nose gear', 'Nose'], ['wheel', 'Wheels and brakes', 'Wheels']],
  elec: [['all', 'Whole aircraft', 'All'], ['ebay', 'Electronics bay', 'E-bay'], ['idg', 'IDG on engine 1', 'IDG'], ['apu', 'APU', 'APU'], ['rat', 'RAT', 'RAT']],
  fuel: [['top', 'From above', 'Top'], ['wing', 'Left wing tank', 'Wing'], ['xfeed', 'Crossfeed valve', 'Xfeed'], ['leak', 'Left pylon', 'Pylon']],
  fire: [['eng', 'Engine 1', 'Engine'], ['bottles', 'Fire bottles', 'Bottles'], ['apu', 'APU', 'APU'], ['cargo', 'Aft cargo hold', 'Cargo'], ['all', 'Whole aircraft', 'All']],
};
const DEF_VIEW = {
  hyd: { start: 'bay', eng2: 'bay', leak: 'all', dual: 'rat' }, gear: { up: 'side', down: 'main', free: 'nose', land: 'wheel' },
  elec: { ground: 'ebay', engines: 'idg', idg: 'idg', emer: 'rat' }, fuel: { normal: 'top', xfeed: 'top', leak: 'leak' }, fire: { eng: 'eng', apu: 'apu', cargo: 'cargo' },
};
function buildViews() {
  const L = VIEWS[S.mode], key = S.mode;
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = phone() ? 1.3 : 1, far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) }), m = S.mode;
  // Ziel ist die ausgefahrene RAT, auch wenn sie beim Kamerawechsel noch eingefahren ist
  const rat = E.rat ? E.rat.piv.getWorldPosition(new T.Vector3()).add(V(0.1, -0.75, 0)) : P(11.8, 1.6, 1.3);
  if (m === 'hyd') {
    if (id === 'bay') return far(P(22.7, 2.2, 0), P(26.4, 0.9, -3.4));
    if (id === 'eng') return far(P(15.6, 1.0, ZE), P(13.0, 0.1, ZE + 3.4));
    if (id === 'gear') return far(P(20, 1.3, 2.6), P(25.2, 0.1, 7.4));
    if (id === 'rat') return far(rat.clone().add(V(0, 0.2, 0)), rat.clone().add(V(2.6, -0.5, 3.6)));
    return far(P(20, 2.4, 0), P(4, 13, -31));
  }
  if (m === 'gear') {
    if (id === 'main') return far(P(20, 1.3, -2.6), P(25.0, 0.2, -7.6));
    if (id === 'nose') return far(P(3.9, 1.8, 0), P(1.6, 1.0, -4.8));
    if (id === 'wheel') return far(P(20.26, 0.85, -3.37), P(17.6, 1.1, -7.0));
    return far(P(14, 1.7, 0), P(-4, 1.1, -13));
  }
  if (m === 'elec') {
    if (id === 'ebay') return far(P(5.6, 2.5, 0), P(8.4, 4.4, -4.4));
    if (id === 'idg') return far(P(16.1, 1.0, -ZE), P(13.6, 0.4, -ZE - 3.6));
    if (id === 'apu') return far(P(38.8, 4.3, 0), P(34.6, 5.6, -4.8));
    if (id === 'rat') return far(rat.clone().add(V(0, 0.2, 0)), rat.clone().add(V(2.6, -0.5, 3.6)));
    return far(P(14, 2.6, 0), P(2, 13, -29));
  }
  if (m === 'fuel') {
    if (id === 'wing') return far(P(19.5, 2.5, -7), P(12.5, 7.5, -14.5));
    if (id === 'xfeed') { const x = XV.g.position; return far(x.clone(), x.clone().add(V(4.2, 3.4, -2.6))); }
    if (id === 'leak') return far(LEAK.p.clone().add(V(-2.5, -0.4, 0)), LEAK.p.clone().add(V(3.5, 0.8, -7)));
    return far(P(19, 2.4, 0), P(31, 21, -0.5));
  }
  if (id === 'bottles') return far(P(35.7, 3.6, 0), P(32.2, 4.9, -3.6));
  if (id === 'apu') return far(P(38.6, 4.3, 0), P(34.8, 5.3, -4.8));
  if (id === 'cargo') return far(P(29.5, 2.6, 0), P(23.8, 4.4, -6.6));
  if (id === 'all') return far(P(20, 3, 0), P(6, 14, -34));
  const c = FIRE_AT.eng.c; return far(c.clone().add(V(0.3, 0, 0)), c.clone().add(V(3.2, 1.5, -4.6)));
}
let tw = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen im Bild ---------- */
const inMode = (...m) => () => m.includes(S.mode);
const vw = (...v) => () => v.includes(S.view);
const and = (a, b) => () => a() && b();
const ratPos = () => (E.ratProp ? E.ratProp.getWorldPosition(new T.Vector3()) : P(11.8, 1.6, 1.3));
label('Hydraulic bay', 'reservoirs · accumulators', '#22b573', () => P(22.7, 2.75, 0), inMode('hyd'), 2);
label('Electric pumps', 'ACMP 1 · 3A · 3B · 2', '#2f7bf6', () => P(23.62, 1.9, 0), and(inMode('hyd'), vw('bay')), 1);
label('Reservoir sight glasses', 'quantity 1 · 3 · 2', '#22b573', () => P(22.6, 2.9, 0), and(inMode('hyd'), vw('bay')), 2);
label('PTU', 'motor in 1, pump in 2', '#f2a516', () => P(21.75, 2.0, 0), and(inMode('hyd'), vw('bay', 'all')), 3);
label('EDP 1', 'engine-driven pump', '#22b573', () => P(15.6, 0.85, -ZE), inMode('hyd'), 3);
label('EDP 2', 'engine-driven pump', '#2f7bf6', () => P(15.6, 0.85, ZE), inMode('hyd'), 3);
label('Elevator and rudder actuators', 'systems 1 · 2 · 3', '#ff5d8f', () => P(38.2, 5.2, 0), and(inMode('hyd'), vw('all')), 6);
label('Main gear', 'system 2', '#2f7bf6', () => P(20, 1.25, 3.3), and(inMode('hyd'), vw('gear', 'all')), 5);
const LEAK_LB = label('Leak', 'system 1 pipe', '#e0364b', () => E.wm(E.W[-1], 8, 0.66), () => S.mode === 'hyd' && S.hyd === 'leak' && S.t > 8, 1);
label('RAT', 'ram air turbine', '#b67cff', ratPos, () => (S.mode === 'hyd' && S.hyd === 'dual' || S.mode === 'elec' && S.elec === 'emer') && S.t > 5 || S.view === 'rat', 2);
label('Nose gear', 'retracts forwards', '#2f7bf6', () => P(4.4, 1.35, 0), inMode('gear'), 2);
label('Main gear', 'retracts inwards', '#2f7bf6', () => P(20, 1.25, -3.3), and(inMode('gear'), vw('side', 'main')), 2);
label('Uplock', '', '#16a34a', () => LOCKS.upL.position, () => S.mode === 'gear' && S.gear !== 'land' && S.view === 'main', 3);
label('Uplock', '', '#16a34a', () => LOCKS.upN.position, () => S.mode === 'gear' && S.gear !== 'land' && S.view === 'nose', 3);
label('Nose-gear doors', '', '#8fa3b5', () => P(3.0, 2.0, -0.45), and(inMode('gear'), vw('nose')), 4);
label('Brakes', 'carbon, temperature', '#e8590c', () => P(20.26, 1.05, -3.0), () => S.mode === 'gear' && S.gear === 'land', 1);
label('Tyre', '180 psi', '#5a6b80', () => P(20.26, 0.4, -3.85), () => S.mode === 'gear' && S.gear === 'land' && S.view === 'wheel', 3);
label('IDG 1', 'CSD + generator', '#b67cff', () => P(16.15, 0.8, -ZE), inMode('elec'), 1);
label('IDG 2', 'CSD + generator', '#b67cff', () => P(16.15, 0.8, ZE), inMode('elec'), 2);
label('APU generator', '', '#ef476f', () => P(38.7, 4.75, 0), inMode('elec'), 3);
label('Electronics bay', 'buses, TRUs, inverter', '#b67cff', () => P(5.8, 3.0, 0), and(inMode('elec'), vw('all', 'idg', 'apu', 'rat')), 2);
RACKS.forEach((r, i) => label(RACK_N[i], '', '#b67cff', () => r.c.clone().add(V(0, 0.42, -0.1)), and(inMode('elec'), vw('ebay')), 2));
label('Batteries', '2 × 24 V', '#ffb020', () => P(5.26, 2.3, 0.44), and(inMode('elec'), vw('ebay')), 1);
label('Ground power', 'GPU, 115 V 400 Hz', '#e2b714', () => GPU.position.clone().add(V(0, 0.7, 0)), () => S.mode === 'elec' && GPU.visible, 2);
label('Left wing tank', '', '#d39b00', () => E.wm(E.W[-1], 8, 0.42), inMode('fuel'), 2);
label('Right wing tank', '', '#d39b00', () => E.wm(E.W[1], 8, 0.42), and(inMode('fuel'), vw('top')), 2);
label('Collector tank', 'boost pumps', '#d39b00', () => E.wm(E.W[-1], 2.4, 0.55).add(V(0, 0.1, 0)), and(inMode('fuel'), vw('top', 'wing', 'xfeed')), 3);
label('Crossfeed valve', '', '#c9a227', () => XV.g.position.clone().add(V(0, 0.15, 0)), inMode('fuel'), 1);
label('Fuel leak', 'upstream of the flowmeter', '#e0364b', () => LEAK.p, () => S.mode === 'fuel' && cur && cur.s && cur.s.leak, 1);
label('Loop A', '', '#c0712f', () => (LOOPS.A ? LOOPS.A.getWorldPosition(new T.Vector3()).add(V(0, 0.6, 0)) : P(XL + 2.9, YE + 0.6, -ZE)), and(inMode('fire'), vw('eng')), 2);
label('Loop B', '', '#c0712f', () => (LOOPS.B ? LOOPS.B.getWorldPosition(new T.Vector3()).add(V(0, -0.65, 0)) : P(XL + 3.5, YE - 0.6, -ZE)), and(inMode('fire'), vw('eng')), 2);
label('Bottle A', '', '#d9482b', () => (BOT.A ? BOT.A.o.getWorldPosition(new T.Vector3()) : P(35.75, 3.6, -0.32)), and(inMode('fire'), vw('bottles', 'all')), 1);
label('Bottle B', '', '#d9482b', () => (BOT.B ? BOT.B.o.getWorldPosition(new T.Vector3()) : P(35.75, 3.6, 0.32)), and(inMode('fire'), vw('bottles', 'all')), 1);
label('APU bottle', '', '#d9482b', () => (BOT.APU ? BOT.APU.o.getWorldPosition(new T.Vector3()) : P(37.2, 4.2, 0.42)), and(inMode('fire'), vw('apu', 'bottles')), 2);
const FIRE_LB = label('Fire', '', '#ff3b30', () => (S.fire === 'apu' ? FIRE_AT.apu.c : FIRE_AT.eng.c).clone().add(V(0, 0.75, 0)), () => S.mode === 'fire' && S.fire !== 'cargo' && cur && cur.s && cur.s.fire > 0.15, 1);
label('Aft cargo hold', 'class C', '#a47148', () => P(29.5, 3.0, 0), () => S.mode === 'fire' && S.fire === 'cargo', 2);
label('Cargo bottles', 'high rate · low rate', '#d9482b', () => P(12.45, 2.15, 0), () => S.mode === 'fire' && S.fire === 'cargo' && S.view === 'all', 3);

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const SRC_N = { g1: 'IDG 1', g2: 'IDG 2', apu: 'APU', gpu: 'GPU', rat: 'RAT', ac1: 'AC BUS 1', ac2: 'AC BUS 2', bat: 'battery', inv: 'inverter', essTru: 'ESS TRU', tru1: 'TRU 1', tru2: 'TRU 2', acEss: 'AC ESS' };
const psi = p => fmt(Math.round(p / 10) * 10) + ' psi';
function lightsTxt(L) { const g = L.filter(x => x === 'green').length, r = L.filter(x => x === 'red').length; return g === 3 ? '3 green' : r ? r + ' red' + (g ? ', ' + g + ' green' : '') : 'none (up)'; }
function hudHtml(st) {
  const s = st.s;
  if (st.k === 'hyd') return [0, 1, 2].map(i => row('System ' + (i + 1), psi(s.P[i]) + ' · ' + Math.round(s.Q[i] * 100) + ' %', s.P[i] < R.HYD.use || s.Q[i] < R.HYD.low)).join('') + row('PTU', s.ptu ? 'running' : 'off', 0, 1) + row('RAT', s.ratOn ? 'online' : s.rat > 0.05 ? 'deploying' : 'stowed', 0, 1);
  if (st.k === 'gear') {
    if (S.gear === 'land') return row('Ground speed', Math.round(s.V) + ' kt') + row('Wheel speed', Math.round(s.W) + ' kt', s.locked || s.aqua) + row('Slip', Math.round(s.s * 100) + ' %', s.s > 0.25, 1) + row('Brake pressure', psi(s.p), 0, 1) + row('Deceleration', f1(s.a) + ' m/s²') + row('Distance', fmt(s.x) + ' m') + row('Brakes', Math.round(s.Tb / 5) * 5 + ' °C', s.Tb > 300, 1);
    return row('Lever', s.lever) + row('Lights', lightsTxt(s.L), s.L.includes('red')) + row('Doors', s.door > 0.95 ? 'open' : s.door > 0.05 ? 'moving' : 'closed', 0, 1) + row('Hyd system 2', psi(s.p2), s.p2 < 1800);
  }
  if (st.k === 'elec') { const b = s.b; return row('AC BUS 1', b.ac1 ? 'from ' + SRC_N[b.ac1] : 'OFF', !b.ac1) + row('AC BUS 2', b.ac2 ? 'from ' + SRC_N[b.ac2] : 'OFF', !b.ac2) + row('AC ESS', b.acEss ? 'from ' + SRC_N[b.acEss] : 'OFF', !b.acEss) + row('DC ESS', b.dcEss ? 'from ' + SRC_N[b.dcEss] : 'OFF', !b.dcEss, 1) + row('Battery', s.src.bat ? f1(s.batV) + ' V' : 'off', s.batA < -1, 1) + row('Galleys', b.galley, b.galley !== 'on', 1); }
  if (st.k === 'fuel') return row('Left wing', fmt(Math.round(s.L / 10) * 10) + ' kg') + row('Right wing', fmt(Math.round(s.R / 10) * 10) + ' kg') + row('Imbalance', fmt(Math.round(Math.abs(s.imb) / 10) * 10) + ' kg', Math.abs(s.imb) >= R.FUEL.imb) + row('Fuel used', fmt(Math.round((s.fu1 + s.fu2) / 10) * 10) + ' kg', 0, 1) + row('FOB + used', fmt(Math.round((s.fob + s.fu1 + s.fu2) / 10) * 10) + ' kg', s.disc > 150) + row('Crossfeed', s.xf ? 'open' : 'closed', 0, 1);
  if (st.k === 'fire') {
    if (S.fire === 'cargo') return row('Aft hold', s.warn ? 'SMOKE' : 'normal', s.warn) + row('Agent', f1(s.conc) + ' %', s.hi && s.conc < 3) + row('Ventilation', s.vent ? 'on' : 'off', 0, 1) + row('Bottles', s.lo ? 'high + low rate' : s.hi ? 'high rate' : 'armed', 0, 1);
    const e = S.fire === 'eng';
    return row('Loops A · B', (s.detA ? 'FIRE' : 'normal') + ' · ' + (s.detB ? 'FIRE' : 'normal'), s.detA || s.detB) + row(e ? 'Engine 1' : 'APU', s.shut ? 'shut down' : 'running', 0, 1) + (e ? row('Fire handle', s.handle > 0.5 ? 'pulled' : 'in') : '') + row(e ? 'Bottles A · B' : 'Bottle', e ? (s.botA ? 'used' : 'full') + ' · ' + (s.botB ? 'used' : 'full') : (s.botA ? 'used' : 'full')) + row('Warning', s.warn ? (e ? 'ENG 1 FIRE' : 'APU FIRE') : 'off', s.warn);
  }
  return '';
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall(st) {
  let c = null; const s = st.s;
  if (st.k === 'hyd') {
    if (s.P[0] < R.HYD.use && s.P[1] < R.HYD.use && s.P[2] < R.HYD.use && S.hyd !== 'start') c = { k: 'red', s: 'Warning', b: 'HYD 1 · 2 · 3 LO PRESS' };
    else if (S.hyd !== 'start' && s.P.some(p => p < R.HYD.use)) c = { k: 'amber', s: 'Caution', b: s.P.map((p, i) => p < R.HYD.use ? 'HYD ' + (i + 1) : '').filter(Boolean).join(' · ') + ' LO PRESS' };
    else if (s.lowQ) c = { k: 'amber', s: 'Caution', b: 'HYD 1 LO QTY' };
    else if (s.ptu) c = { k: 'green', s: 'PTU', b: 'System 1 powers system 2' };
  } else if (st.k === 'gear') {
    if (S.gear === 'land') c = s.burst ? { k: 'red', s: 'Tyre', b: 'Burst: wheel locked' } : s.aqua ? { k: 'amber', s: 'Aquaplaning', b: 'Wheels cannot spin up' } : s.rel ? { k: 'amber', s: 'Anti-skid', b: 'Releasing the brake' } : s.V < 0.5 ? { k: 'green', s: 'Stopped', b: fmt(s.x) + ' m' } : null;
    else c = s.L.every(x => x === 'green') ? { k: 'green', s: 'Gear', b: '3 green: down and locked' } : s.L.includes('red') ? { k: 'red', s: 'Gear', b: 'In transit' } : { k: 'blue', s: 'Gear', b: 'Up and locked' };
  } else if (st.k === 'elec') {
    const b = s.b;
    if (S.elec === 'emer' && !b.ac1 && !b.ac2 && S.t > 4) c = { k: 'red', s: 'Warning', b: b.acEss ? 'Emergency: RAT powers the essential bus' : 'AC lost: batteries only' };
    else if (S.elec === 'idg' && S.t >= 8 && S.t < 10) c = { k: 'amber', s: 'Caution', b: 'IDG 1 OIL' };
    else if (b.galley === 'shed' && S.t > 1) c = { k: 'amber', s: 'One generator', b: 'Galleys shed' };
    else if (s.apuStart) c = { k: 'blue', s: 'APU', b: 'Starting · ' + Math.round(s.apuN * 100) + ' %' };
  } else if (st.k === 'fuel') {
    if (s.leak || s.disc > 150) c = { k: 'red', s: 'Fuel check', b: 'Leak? Do not crossfeed' };
    else if (s.xf) c = { k: 'amber', s: 'Crossfeed', b: 'Right wing feeds engine 1' };
    else if (Math.abs(s.imb) >= R.FUEL.imb) c = { k: 'amber', s: 'Caution', b: 'FUEL IMBALANCE' };
  } else if (st.k === 'fire') {
    if (s.warn) c = { k: 'red', s: 'Warning', b: S.fire === 'eng' ? 'ENG 1 FIRE' : S.fire === 'apu' ? 'APU FIRE' : 'AFT CARGO SMOKE' };
    else if (S.fire === 'cargo' && s.land) c = { k: 'green', s: 'Landed', b: 'Fire services at the hold' };
    else if (S.fire !== 'cargo' && S.t > 12) c = { k: 'green', s: 'Fire', b: 'Out' };
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function evList(el, Ev) {
  el.innerHTML = Ev.map(([t, b, s]) => `<button type="button" class="ev" data-t="${t}"><span>${mmss(t)}</span><b>${b}</b><small>${s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow');
$('#skSl').addEventListener('input', e => { S.skin = +e.target.value / 100; setSkin(Math.max(0.02, S.skin)); changed(); syncUi(); });
$$('#hySeg [data-k]').forEach(b => b.addEventListener('click', () => act('hyd:' + b.dataset.k)));
$$('#geSeg [data-k]').forEach(b => b.addEventListener('click', () => act('gear:' + b.dataset.k)));
$$('#elSeg [data-k]').forEach(b => b.addEventListener('click', () => act('elec:' + b.dataset.k)));
$$('#fuSeg [data-k]').forEach(b => b.addEventListener('click', () => act('fuel:' + b.dataset.k)));
$$('#fiSeg [data-k]').forEach(b => b.addEventListener('click', () => act('fire:' + b.dataset.k)));
$$('#abSeg [data-v]').forEach(b => b.addEventListener('click', () => act('ab:' + b.dataset.v)));
$$('#rwSeg [data-v]').forEach(b => b.addEventListener('click', () => act('rwy:' + b.dataset.v)));
$('#asBtn').addEventListener('change', e => act('as:' + (e.target.checked ? 'on' : 'off')));
$('#n2Sl').addEventListener('input', e => { S.n2 = +e.target.value / 100; changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); return; }
  // Pfeile: Zeit vor und zurück (ein Zwanzigstel des Ablaufs), Ziffern: Kameras
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * runT() / 20); syncUi(); e.preventDefault(); return; }
  const n = +e.key; if (n >= 1 && n <= VIEWS[S.mode].length) go(VIEWS[S.mode][n - 1][0]);
});
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const press = (sel, on) => $$(sel).forEach(b => b.setAttribute('aria-pressed', on(b) ? 'true' : 'false'));
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#skSl').value = Math.round(S.skin * 100); setOut('#skOut', Math.round(S.skin * 100) + ' %');
  press('#hySeg [data-k]', b => S.mode === 'hyd' && b.dataset.k === S.hyd);
  press('#geSeg [data-k]', b => S.mode === 'gear' && b.dataset.k === S.gear);
  press('#elSeg [data-k]', b => S.mode === 'elec' && b.dataset.k === S.elec);
  press('#fuSeg [data-k]', b => S.mode === 'fuel' && b.dataset.k === S.fuel);
  press('#fiSeg [data-k]', b => S.mode === 'fire' && b.dataset.k === S.fire);
  press('#abSeg [data-v]', b => b.dataset.v === S.ab); press('#rwSeg [data-v]', b => b.dataset.v === S.rwy);
  $$('#abSeg [data-v]').forEach(b => { b.disabled = S.as !== 'on' && b.dataset.v !== 'max'; });
  $('#asBtn').checked = S.as === 'on';
  const land = S.gear === 'land'; $('#landBox').hidden = !land; $('#landChartBox').hidden = !land;
  $('#fiChartBox').hidden = S.fire !== 'cargo';
  $('#n2Sl').value = Math.round(S.n2 * 100); setOut('#n2Out', Math.round(S.n2 * 100) + ' %');
  const c = R.csd(S.n2), h = `<div><b>${Math.round(c.with)} Hz</b><small>with CSD (IDG)${c.ok ? '' : ': below its speed range'}</small></div><div class="${Math.abs(c.without - 400) > 20 ? 'bad' : ''}"><b>${Math.round(c.without)} Hz</b><small>generator straight on the engine</small></div>`;
  const cb = $('#csdBox'); if (cb._h !== h) { cb._h = h; cb.innerHTML = h; }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', curRun().n);
  if (LES) LES.refresh();
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Hydraulic pressure', '3000 psi, three systems'], ['Hydraulic fluid', 'phosphate ester'], ['AC', '115 V · 400 Hz'], ['DC', '28 V from TRUs'],
    ['Batteries', '2 × 24 V'], ['Generators', '2 IDG · APU · RAT'], ['Aquaplaning', '9 √p · 7.7 √p (kt)'], ['Tyre pressure (model)', '180 psi'],
    ['Jet A-1', '−47 °C · 0.8 kg/l'], ['Fuel per wing (model)', '6,800 kg'], ['Engine fire', '2 loops · 2 bottles'], ['Cargo hold', 'class C, ≥ 60 min']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse, hell und dunkel ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); SKY.h = -1; changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); SKY.h = -1; changed(); });

/* ---------- Bildschleife: Modell nach dem Zustand stellen ---------- */
let simT = 0, rollX = 0;
const KT = R.KT;
function placeAll(dt) {
  simT += dt;
  const st = state(); cur = st; const s = st.s, m = S.mode;
  flowOff();
  // Grundstellung
  let gearN = 1, gearM = 1, door = 0, ground = null, wet = 0, alt = 35000, n1 = 0.88, n2 = 0.88, wM = 0, wN = 0, surf = [0, 0, 0, 0], ratA = 0, apuOpen = 0, gpu = false;
  let fire = null;
  placeLocks(false, false);
  for (const k of ['h1', 'h2', 'h3', 'el', 'fuelL', 'fi']) live(k, 1);
  placeHydBay(dt, null); placeFuelParts(null); placeLeak(dt, false); placeLoops(false, false); placeBottles(false, false, false); placeSmoke(dt, 0);
  placeBrakes(60, 0); placeSpray(dt, 0, 0, 0); placeRacks(null, simT);
  if (m === 'hyd') {
    const onG = S.hyd === 'start'; ground = onG ? 'apron' : null; alt = S.hyd === 'eng2' ? 1500 : 35000;
    gearN = gearM = S.hyd === 'eng2' ? s.gear : onG ? 0 : 1; door = S.hyd === 'eng2' ? Math.sin(Math.PI * s.gear) : 0;
    n1 = s.n1; n2 = s.n2;
    if (S.hyd === 'leak') placeLeak(dt, S.t > 8 && s.Q[0] > 0.01, E.wm(E.W[-1], 8, 0.66), '#b48cff');
    for (let i = 0; i < 3; i++) { live('h' + (i + 1), s.P[i] / 3000); flowSet('h' + (i + 1), s.P[i] > 300 ? s.P[i] / 3000 : 0, 0.5 + 0.9 * (s.P[i] / 3000)); }
    placeHydBay(dt, s);
    ratA = s.rat || 0; apuOpen = onG ? 1 : 0;
    if (S.hyd === 'start' && S.t > 38 && S.t < 44) { const u = (S.t - 38) * 1.6; surf = [Math.sin(u), Math.sin(u * 0.8 + 1), Math.sin(u * 0.7 + 2), 0]; }
    if (S.hyd === 'dual' && S.t > 14) surf = [0.3 * Math.sin(simT * 0.9), 0.2 * Math.sin(simT * 0.7), 0, 0];
  } else if (m === 'gear') {
    if (S.gear === 'land') {
      ground = 'rwy'; wet = S.rwy === 'dry' ? 0 : S.rwy === 'wet' ? 0.5 : 1; gearN = gearM = 0; alt = 0; n1 = n2 = 0.3;
      rollX = s.x; wM = s.W * KT; wN = s.V * KT; surf = [0, 0, 0, R.sm(S.t, 0.6, 1.2)];
      placeBrakes(s.Tb, s.p / 3000);
      // Rauch: Räder drehen beim Aufsetzen erst hoch, oder ein Rad blockiert (nicht auf Wasser)
      const smoke = s.V > 5 && !s.aqua && (s.burst || s.locked || s.V - s.W > 20) ? (s.burst ? 1 : 0.7) : 0;
      placeSpray(dt, s.V, wet, smoke);
    } else {
      alt = 2500; gearN = s.n; gearM = s.m; door = s.door; wM = (s.spin || 0) * 75 * KT; wN = wM;
      live('h2', s.p2 / 3000); flowSet('h2', s.p2 > 300 && ((S.gear === 'up' && S.t > 1 && S.t < 9.5) || (S.gear === 'down' && S.t > 1 && S.t < 10)) ? 1 : 0, 1.3);
      placeLocks(s.upl, true);
    }
  } else if (m === 'elec') {
    const b = s.b, onG = S.elec === 'ground' || S.elec === 'engines';
    ground = onG ? 'apron' : null; gearN = gearM = onG ? 0 : 1; n1 = s.n1; n2 = s.n2;
    const any = !!(b.ac1 || b.ac2 || b.acEss || b.dcEss);
    live('el', any ? 1 : 0);
    flowSet('idgL', s.src.g1 ? 1 : 0, 1); flowSet('idgR', s.src.g2 ? 1 : 0, 1);
    const fromApu = b.ac1 === 'apu' || b.ac2 === 'apu';
    flowSet('bus', b.ac1 || b.ac2 ? 1 : 0, 1, fromApu); flowSet('ess', b.dcEss ? 1 : 0, 0.8);
    ratA = s.ratD || 0; apuOpen = s.apuN > 0.02 || S.elec === 'engines' ? 1 : 0;
    gpu = S.elec === 'ground'; GPU.cable.visible = !!s.src.gpu;
    placeRacks(b, simT);
  } else if (m === 'fuel') {
    n1 = s.eng1 ? 0.88 : 0.12; n2 = s.eng2 ? 0.88 : 0.12;
    placeTank(-1, s.L / R.FUEL.cap); placeTank(1, s.R / R.FUEL.cap);
    flowSet('feedL', s.fromL > 0 ? 1 : 0, 0.5 + s.fromL / 1500); flowSet('feedR', s.fromR > 0 ? 1 : 0, 0.5 + s.fromR / 1500); flowSet('xfeed', s.xf ? 1 : 0, 1);
    placeFuelParts(s); placeLeak(dt, s.leak);
  } else if (m === 'fire') {
    if (S.fire === 'apu') { ground = 'apron'; gearN = gearM = 0; n1 = n2 = 0; apuOpen = s.shut ? 0 : 1; fire = ['apu', s.fire, s.agent]; flowSet('agentApu', s.agent > 0.05 ? 1 : 0, 1.6); placeBottles(false, false, s.botA); }
    else if (S.fire === 'eng') { n1 = s.shut ? 0.15 : s.idle ? 0.6 : 0.88; fire = ['eng', s.fire, s.agent]; flowSet('agentL', s.agent > 0.05 ? 1 : 0, 2); placeLoops(s.detA, s.detB); placeBottles(s.botA, s.botB, false); }
    else { placeSmoke(dt, s.smoke); flowSet('agentCargo', s.hi && s.conc > 0.5 && (S.t < 120 || s.lo) ? clamp(s.conc / 6, 0.3, 1) : 0, S.t < 120 ? 2 : 0.6); }
  }
  // Anwenden
  placeGear(gearN, gearM, door);
  for (const k in TANKS) TANKS[k].mesh.material.clippingPlanes = m === 'fuel' ? [TANKS[k].plane] : null;
  placeGround(ground, rollX, wet);
  placeSky(alt, true, !!ground);
  placeFans(dt, n1, n2);
  placeWheels(dt, wM, wN);
  placeSurf(surf[0], surf[1], surf[2], surf[3]);
  if (E.rat) { E.rat.piv.rotation.x = (1 - smooth(ratA, 0, 1)) * 150 * DEG; if (ratA > 0.95) E.ratProp.rotation.x += dt * 22; }
  if (E.apuDoor) E.apuDoor.piv.quaternion.setFromAxisAngle(E.apuDoor.axis, apuOpen * 35 * DEG);
  GPU.visible = gpu;
  if (fire) placeFire(dt, fire[0], fire[1], fire[2], simT); else placeFire(dt, 'eng', 0, 0, simT);
  placeFlow(dt);
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden, st = cur, r = st.r, s = st.s;
  const ev = (el) => { const k = runKey(); if (el._k !== k) { el._k = k; evList(el, r.ev); } markEv(el); };
  if (S.mode === 'hyd' && vis('hyd')) { drawHydSyn($('#hySyn'), s); drawHydChart($('#hyCv'), r, S.t); const u = hydUsersHtml(s), t = $('#hyUsers'); if (t._h !== u) { t._h = u; t.innerHTML = u; } ev($('#hyEv')); }
  if (S.mode === 'gear' && vis('gear')) { drawGearSyn($('#geSyn'), s, S.gear === 'land'); if (S.gear === 'land') drawLandChart($('#geCv'), r, S.t); ev($('#geEv')); }
  if (S.mode === 'elec' && vis('elec')) { drawElecSyn($('#elSyn'), s); ev($('#elEv')); }
  if (S.mode === 'fuel' && vis('fuel')) { drawFuelSyn($('#fuSyn'), s); drawFuelChart($('#fuCv'), r, S.t); ev($('#fuEv')); }
  if (S.mode === 'fire' && vis('fire')) { drawFireSyn($('#fiSyn'), s); if (S.fire === 'cargo') drawFireChart($('#fiCv'), r, S.t); ev($('#fiEv')); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt * speed()); if (S.t >= runT()) { S.play = false; syncUi(); } }
  dirty = true;
  placeAll(dt);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    const sp = speed(); setOut('#hudCap', sp !== 1 ? 'Time ×' + sp : S.mode === 'gear' && S.gear === 'land' ? 'Real time; anti-skid cycles slowed down' : 'Real time');
    setOut('#tOut', mmss(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
  }
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { hyd: 'hyd', gear: 'gear', elec: 'elec', fuel: 'fuel', fire: 'fire' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0); S.play = true; } syncUi(); }, onLayout: resize });
setMode('hyd', 48, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.SYS = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, R, E, state, TUBES, CH, FLOW, TANKS, WHEELS, LOOPS, BOT };
