// Bedienung: Bühne wechseln (Karte oder Vorfeld), Zeit, Kameras, Anzeige oben rechts, Reiter, Lektionen und die Bildschleife.
S.mode = 'net'; S.codes = false; S.k = 1;
const SPEED = { map: 6, apron: 0.75 };    // Minuten pro Sekunde bei 1×

/* ---------- Bühne ---------- */
function setScene(sc, mode) {
  const ch = S.scene !== sc || (mode && S.mode !== mode);
  S.scene = sc; if (mode) S.mode = mode;
  MAPG.visible = sc === 'map'; APR.visible = sc === 'apron'; scene.fog = sc === 'apron' ? apronFog : null;
  NETG.visible = sc === 'map' && S.mode === 'net'; FRG.visible = sc === 'map' && S.mode === 'rights'; SUN.uOn.value = S.mode === 'net' ? 1 : 0;
  if (sc === 'map') { placeLight(V(MCX, 0, MCZ), 26); controls.minDistance = 1.5; controls.maxDistance = 95; }
  else { placeLight(V(VX - 4, 0, 18), 64); controls.minDistance = 4; controls.maxDistance = 220; }
  $('#timebar').style.display = sc === 'map' && S.mode === 'rights' ? 'none' : '';
  buildViews(); if (ch) go(VIEWS[viewKey()][0][0], false);
  syncTime(); changed();
}
const viewKey = () => S.scene === 'apron' ? 'apron' : S.mode === 'rights' ? 'rights' : 'net';
const VIEWS = {
  net: [['all', 'Europe', 'Europe'], ['hub', 'Close up', 'Close'], ['low', 'Low view', 'Low']],
  apron: [['apron', 'The stand', 'Stand'], ['doors', 'At the doors', 'Doors'], ['fuel', 'Fuel truck', 'Fuel'], ['above', 'From above', 'Top']],
  rights: [['rights', 'The states', 'States'], ['low', 'Low view', 'Low']],
};
function buildViews() {
  const k = viewKey(), seg = $('#camSeg'); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); }));
}

/* ---------- Kameras ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
function focusOf() {
  if (S.model === 'lcc') return apV('BGY');
  if (S.model === 'lei') return apV('PMI');
  const h = (NET && NET.hubs[0]) || 'ZRH'; return apV(h);
}
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect));
  const P = (t, off) => ({ t, p: t.clone().add(off.multiplyScalar(f)) });
  if (S.scene === 'apron') {
    const c = V(VX, 0, 0);
    if (id === 'doors') return P(c.clone().add(V(DOOR.L1.x - 3, 2.2, -6)), V(-9, 5, -17));
    if (id === 'fuel') return P(c.clone().add(V(-3, 2, 8)), V(16, 6, 18));
    if (id === 'above') return P(c.clone().add(V(-2, 0, -3)), V(0.01, 82, 8));
    return P(c.clone().add(V(6, 3, -2)), V(-38, 15, -46));
  }
  if (S.mode === 'rights') {
    const F = FREEDOMS[S.fr - 1], ids = new Set(); F.legs.forEach(l => { ids.add(l[0]); ids.add(l[1]); });
    // Rahmen um Flughäfen und die beteiligten Staaten (Flecken), Abstand nach der Grösse
    const bb = new T.Box3(); ids.forEach(id => bb.expandByPoint(apV(id)));
    Object.keys(F.st).forEach(k => { const s0 = STATES[k], c = V(mx(s0[1]), 0, mz(s0[0])), r = s0[2] * 0.8; bb.expandByPoint(c.clone().addScalar(r)); bb.expandByPoint(c.clone().addScalar(-r)); });
    const ctr = bb.getCenter(V(0, 0, 0)), sz = bb.getSize(V(0, 0, 0)), kk = clamp(Math.max(sz.x, sz.z * 1.25) / 17, 0.7, 1.7);
    ctr.x += 0.06 * sz.x; ctr.y = 0;
    if (id === 'low') return P(ctr.clone(), V(-7, 5, 14).multiplyScalar(kk));
    return P(ctr.clone().add(V(0, 0, 0.08 * sz.z)), V(0, 21, 15).multiplyScalar(kk));
  }
  if (id === 'ci') { const a = apV('ZRH'), b = apV('LIS'), c = a.clone().add(b).multiplyScalar(0.5); c.x += 2.0; c.z -= 0.6; return P(c, V(0, 14.5, 11.5)); }
  if (id === 'hub') return P(focusOf(), V(1.6, 8.5, 10.5));
  if (id === 'low') return P(V(MCX + 3, 0, MCZ - 2), V(-10, 7, 24));
  // Europa füllt das Bild: Abstand nach der Breite der Bühne, ohne den Rand der Platte (auch auf dem Handy)
  const d = clamp(40 / Math.max(0.6, camera.aspect), 32, 52), e = V(0, 33, 25).normalize().multiplyScalar(d);
  return { t: V(mx(10), 0, mz(47.5)), p: V(mx(10), 0, mz(47.5)).add(e) };
}
let tw = null;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  // Sprung zwischen Karte und Vorfeld: ohne Flug dazwischen
  const far = camera.position.distanceTo(c.p) > 600;
  tw = { p0: far ? c.p.clone().add(c.p.clone().sub(c.t).multiplyScalar(0.6)) : camera.position.clone(), t0: far ? c.t.clone() : controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: far ? 900 : 1100 };
  changed();
}

/* ---------- Zeit ---------- */
const tSl = $('#tSl');
const maxT = () => S.scene === 'apron' ? TURN[S.turn].T + 2 : 1440;
const curT = () => S.scene === 'apron' ? S.ft : S.t;
function setTime(v) { if (S.scene === 'apron') S.ft = clamp(v, 0, maxT()); else S.t = ((v % 1440) + 1440) % 1440; changed(); }
function syncTime() { tSl.max = maxT(); tSl.step = S.scene === 'apron' ? 0.05 : 1; tSl.value = curT(); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.scene === 'apron' && S.ft >= maxT() - 0.05) S.ft = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(S.scene === 'apron' ? 0 : 5 * 60); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
$('#spdBtn').addEventListener('click', () => { S.k = S.k >= 4 ? 1 : S.k * 2; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Modelle, Märkte, Abfertigung, Freiheiten ---------- */
const TRIPS = { fsc: ['HAM-LIS', 'BUD-JFK', 'WAW-SIN', 'ZRH-ATH'], lcc: ['STN-GRO', 'CRL-KRK', 'BGY-STN'], lei: ['HAM-HER', 'MAN-TFS'], reg: ['LUG-LHR', 'INN-BCN', 'FDH-AMS'], frt: ['MAD-WAW', 'EMA-IST'], ally: ['WAW-VIE', 'LIS-FRA', 'MAN-JFK'] };
function setModel(m) { S.count = false; S.ci = false; if (S.model === m && NET && S.scene === 'map' && S.mode === 'net') return; if (S.model !== m || !NET) { S.model = m; if (S.pick && !TRIPS[m].includes(S.pick) && !pathOf(networkOf(m), ...S.pick.split('-'))) S.pick = ''; buildNet(m); } if (S.scene !== 'map' || S.mode !== 'net') setScene('map', 'net'); else if (S.view === 'hub') go('hub'); changed(); syncUi(); }
function setPick(p) { S.count = false; S.ci = false; S.pick = p; buildPick(); changed(); syncUi(); }
function setTurn(m) { S.count = false; S.ci = false; S.turn = m; S.ft = 0; S.play = true; if (S.scene !== 'apron') setScene('apron'); syncTime(); changed(); syncUi(); }
function setFreedom(n) { S.count = false; S.ci = false; S.fr = n; S.frT = 0; buildFreedom(n); if (S.scene !== 'map' || S.mode !== 'rights') setScene('map', 'rights'); else go(S.view === 'low' ? 'low' : 'rights'); changed(); syncUi(); }
function modelButtons(el) {
  el.innerHTML = MODEL_ORDER.map(m => `<button type="button" data-v="${m}"><i style="--c:${MODELS[m].c}"></i>${({ fsc: 'Network', lcc: 'Low cost', lei: 'Leisure', reg: 'Regional', frt: 'Cargo', ally: 'Alliance' })[m]}<small>${MODELS[m].s}</small></button>`).join('');
  el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setModel(b.dataset.v)));
}
modelButtons($('#modelSeg')); modelButtons($('#modelSeg2'));
$$('#turnSeg button').forEach(b => b.addEventListener('click', () => setTurn(b.dataset.v)));
$('#frSeg').innerHTML = FREEDOMS.map(F => `<button type="button" data-v="${F.n}"><b>${F.n}</b><small>${F.t}</small></button>`).join('');
$$('#frSeg button').forEach(b => b.addEventListener('click', () => setFreedom(+b.dataset.v)));
$('#nSl').addEventListener('input', e => { S.n = +e.target.value; S.count = S.scene === 'map' && S.mode === 'net'; syncUi(); });
$('#parkBtn').addEventListener('change', e => { S.parked = e.target.checked; changed(); });
$('#codeBtn').addEventListener('change', e => { S.codes = e.target.checked; changed(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });

/* ---------- Tabellen im Menü ---------- */
const CMP = [
  ['Network', { fsc: 'Hub and spoke, waves', lcc: 'Point to point from bases', lei: 'Many regional airports to the sun', reg: 'Feeder into a hub', frt: 'One night hub', ally: 'Several hubs linked' }],
  ['Airports', { fsc: 'Main airports, slots', lcc: 'Often secondary, cheap', lei: 'Regional and holiday airports', reg: 'Small cities, short runways', frt: 'Hub with night flying', ally: 'Partner hubs' }],
  ['Fleet', { fsc: 'Mixed, short and long haul', lcc: 'One type', lei: 'Narrow-body, some wide-body', reg: 'Turboprops, regional jets', frt: 'Freighters', ally: 'Each airline its own' }],
  ['Cabin', { fsc: 'Two or more classes', lcc: 'One class, high density', lei: 'High density, some extra legroom', reg: 'One class', frt: 'Cargo only', ally: 'Classes matched across partners' }],
  ['Turnaround', { fsc: '45–60 min narrow-body', lcc: '25–35 min', lei: '45–60 min', reg: '20–30 min', frt: 'Sorting at night', ally: 'As network carrier' }],
  ['Sales', { fsc: 'All channels incl. GDS', lcc: 'Own website and app', lei: 'Tour operators, packages', reg: 'Under the partner\'s code', frt: 'Contracts with shippers', ally: 'Codeshare, joint ventures' }],
  ['Revenue', { fsc: 'Business, connections, cargo', lcc: 'Low fares + ancillaries', lei: 'Seat blocks sold in advance', reg: 'Paid per flight by partner', frt: 'Express parcels', ally: 'Shared network' }],
];
function fillModels() {
  const m = S.model, st = statsOf(m), hub = st.hub;
  $('#cmpTab').innerHTML = `<tr><th></th><th>${MODELS[m].n}</th></tr>` + CMP.map(([n, v]) => `<tr><td>${n}</td><td>${v[m]}</td></tr>`).join('');
  $('#seatH').textContent = m === 'reg' ? 'Cabin: Dash 8-400' : m === 'frt' ? 'Main deck' : 'Cabin: A321neo';
  const facts = [['Aircraft (short haul)', st.n], ['In the air per aircraft', f1(st.blk) + ' h a day'], ['Flights per aircraft', f1(st.legs) + ' a day'], ['Average flight', hmin(st.leg)], ['Airports', st.aps], [hub && (MODELS[m].hub || m === 'ally') ? 'Hub' : 'Base shown top right', AP[hub] ? AP[hub][2] : '—']];
  $('#netFacts').innerHTML = facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#trips').innerHTML = TRIPS[m].map(p => `<button type="button" data-v="${p}" aria-pressed="${S.pick === p}">${p.replace('-', ' → ')}</button>`).join('') + `<button type="button" data-v="" aria-pressed="${!S.pick}">None</button>`;
  $$('#trips button').forEach(b => b.addEventListener('click', () => setPick(b.dataset.v)));
}
function fillTurn() {
  const m = S.turn, T0 = TURN[m], other = TURN[m === 'lcc' ? 'fsc' : 'lcc'], day = 17 * 60, blk = 105;
  const f = [['Turnaround', T0.T + ' min'], ['Seats', T0.seats], ['Passenger doors', T0.doors], ['Flights a day with 1 h 45 min sectors', rotations(T0.T, blk, day) + ' (with ' + other.T + ' min: ' + rotations(other.T, blk, day) + ')']];
  $('#turnFacts').innerHTML = f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}
function fillFreedom() {
  const F = FREEDOMS[S.fr - 1], ord = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'][F.n];
  $('#frCard').innerHTML = `<h2><span class="chipc" style="--c:#2f7de1">${F.n}</span>${ord} freedom: ${F.t}</h2><p>${F.s}. ${F.legs.map(l => l[0] + ' → ' + l[1]).join(', ')}.</p><p style="color:var(--ar-muted);font-size:13px">Source: ${F.ag}</p>`;
}
function buildInfo() {
  const sp = [['Markets among n cities', 'n(n − 1) ÷ 2'], ['Routes through a hub', 'n − 1'], ['Minimum connecting time (model)', MCT + ' min'], ['Waves at the hub (model)', bankTimes('ZRH').length + ' a day'],
    ['Low-cost turnaround', TURN.lcc.T + ' min'], ['Full-service turnaround', TURN.fsc.T + ' min'], ['Freedoms in the Transit Agreement', '1st and 2nd'], ['Freedoms in the Transport Agreement', '1st to 5th'],
    ['Cabotage', 'Chicago Art. 7'], ['Scheduled services', 'Chicago Art. 6'], ['Leasing', 'ORO.AOC.110'], ['Codeshare', 'ORO.AOC.115'], ['Fuelling, passengers on board', 'CAT.OP.MPA.195'], ['Cost index', 'time cost ÷ fuel cost']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Anzeige oben rechts ---------- */
let hudKind = '', hudCv = null;
function updHud() {
  const k = S.scene === 'apron' ? 'apron' : S.count && S.mode === 'net' ? 'count' : S.ci && S.mode === 'net' ? 'ci' : S.mode, hb = $('#hudBody');
  if (k !== hudKind) {
    hudKind = k;
    hb.innerHTML = k === 'net' ? '<canvas id="hudCv" width="456" height="150"></canvas>' : k === 'apron' || k === 'count' || k === 'ci' ? '<div class="big" id="hudBig"></div><div class="bar"><i id="hudBar"></i></div>' : '';
    hudCv = $('#hudCv');
  }
  const dot = $('#hudDot');
  if (k === 'net') {
    const st = STATS[S.model] || (STATS[S.model] = statsOf(S.model)), c = MODELS[S.model].c;
    dot.style.setProperty('--c', c); setOut('#hudT', MODELS[S.model].n);
    // Drehkreuz: Starts und Landungen je Stunde (Wellen); Punkt-zu-Punkt und Ferienflug: wie viele Flugzeuge in der Luft sind
    const hubby = !!MODELS[S.model].hub || S.model === 'ally';
    if (hudCv) drawHudBars(hudCv, hubby ? st.mov : st.air, S.t, S.model === 'ally' ? '#2f7de1' : c, hubby ? 0 : st.n);
    setOut('#hudCap', hubby ? `Take-offs and landings per hour at ${AP[st.hub] ? AP[st.hub][2] : st.hub}` : `Aircraft in the air, of ${st.n}`);
  } else if (k === 'ci') {
    // Lehrwerte A321neo Zürich – Lissabon (1720 km): CI 0 etwa Mach 0.76, CI 80 etwa Mach 0.80
    dot.style.setProperty('--c', '#f08a24'); setOut('#hudT', 'Cost index, Zurich – Lisbon');
    $('#hudBig').innerHTML = `2:20<small>CI 80</small> &nbsp;2:28<small>CI 0</small>`; const bar = $('#hudBar'); bar.style.width = clamp(((S.ciT || 0) % (9 * CI.k + 2.5)) / (9 * CI.k) * 100, 0, 100) + '%'; bar.style.setProperty('--c', '#16a34a');
    setOut('#hudCap', 'Orange, CI 80: 8 min faster, about 4 % more fuel. Green, CI 0: least fuel.');
  } else if (k === 'count') {
    const n = S.n; dot.style.setProperty('--c', '#f08a24'); setOut('#hudT', n + ' cities');
    $('#hudBig').innerHTML = `${n * (n - 1) / 2}<small>direct routes</small>`; const bar = $('#hudBar'); bar.style.width = clamp((n - 1) / (n * (n - 1) / 2) * 100, 2, 100) + '%'; bar.style.setProperty('--c', '#2f7de1');
    setOut('#hudCap', `Orange: every city with every city. Blue: ${n - 1} routes through the hub.`);
  } else if (k === 'apron') {
    const T0 = TURN[S.turn], c = S.turn === 'lcc' ? MODELS.lcc.c : MODELS.fsc.c;
    dot.style.setProperty('--c', c); setOut('#hudT', T0.n + ' turnaround');
    $('#hudBig').innerHTML = `${mmss(Math.min(S.ft, T0.T))}<small>of ${T0.T}:00</small>`; const bar = $('#hudBar'); bar.style.width = clamp(S.ft / T0.T * 100, 0, 100) + '%'; bar.style.setProperty('--c', c);
    const now = T0.tasks.filter(x => S.ft >= x[2] && S.ft < x[3]).map(x => x[1]);
    setOut('#hudCap', S.ft >= T0.T ? 'Off blocks' : now.slice(0, 2).join(' · '));
  } else {
    const F = FREEDOMS[S.fr - 1]; dot.style.setProperty('--c', ROLE.grant);
    setOut('#hudT', ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'][F.n] + ' freedom: ' + F.t); setOut('#hudCap', F.s);
  }
}
const STATS = {};
function setOut(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.textContent = v; } }

/* ---------- Bedienung abgleichen ---------- */
function syncUi() {
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#spdBtn').textContent = S.k + '×';
  $$('#modelSeg button, #modelSeg2 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.model));
  $$('#turnSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.turn));
  $$('#frSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === S.fr));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#parkBtn').checked = S.parked; $('#codeBtn').checked = S.codes; $('#lblBtn').checked = S.labels;
  $('#nSl').value = S.n; $('#nOut').textContent = S.n;
  const nm = netMath(S.n);
  $('#mathFacts').innerHTML = [['City pairs (markets)', nm.markets], ['Each with each, direct', nm.p2p + ' routes'], ['Through a hub', nm.hub + ' routes'], ['Of the markets via the hub', nm.viaHub + ' need one change']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  fillModels(); fillTurn(); fillFreedom();
  if (LES) LES.refresh();
  panelsDirty = true; dirty = true;
}
let panelsDirty = true, lastPanel = 0;
function drawPanels(now) {
  if (!panelsDirty && now - lastPanel < (S.play ? 250 : 1000)) return; panelsDirty = false; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('net')) drawNetMath($('#netCv'), S.n);
  if (vis('models')) drawSeats($('#seatCv'), S.model);
  if (vis('turn')) drawGantt($('#ganttCv'), S.turn, S.ft);
  if (vis('rights')) drawFreedom($('#frCv'), S.fr);
}
function changed() { dirty = true; panelsDirty = true; }

/* ---------- Grösse, Thema ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, first = true;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) {
    if (S.scene === 'apron') { S.ft = Math.min(maxT(), S.ft + dt * SPEED.apron * S.k); if (S.ft >= maxT()) { S.play = false; syncUi(); } }
    else if (S.mode === 'net') S.t = (S.t + dt * SPEED.map * S.k) % 1440;
  }
  if (S.scene === 'map' && S.mode === 'rights') S.frT += dt * S.k;
  FLOW.uTime.value = now / 1000;
  if (S.scene === 'map') { if (S.mode === 'net') placeFleet(S.t); else placeFreedom(S.frT); }
  // Strecken zählen: eigenes Bild, das Netz tritt zurück
  const cnt = S.count && S.scene === 'map' && S.mode === 'net', ci = S.ci && S.scene === 'map' && S.mode === 'net'; COUNTG.visible = cnt; CIG.visible = ci;
  if (cnt) buildCount(S.n);
  if (ci) { S.ciT = (S.ciT || 0) + dt * S.k; placeCI(S.ciT); }
  if (cnt || ci) { ACS.forEach(m => { m.visible = false; }); routeMat.uniforms.uOp.value = 0.08; } else if (routeMat.uniforms.uOp.value === 0.08) buildPick();
  else placeApron(S.turn, S.ft);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target);
    if (u >= 1) tw = null;
  } else controls.update();
  const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.01, 0.02, 1); camera.far = S.scene === 'apron' ? 3000 : 400; camera.updateProjectionMatrix();
  if (now - lastUi > 120) {
    lastUi = now;
    if (document.activeElement !== tSl) tSl.value = curT();
    setOut('#tOut', S.scene === 'apron' ? mmss(S.ft) : hhmm(S.t));
    updHud();
  }
  drawPanels(now);
  renderer.render(scene, camera); updLabels();
  if (first) { first = false; $('#load').classList.add('done'); }
}

/* ---------- Lektionen ---------- */
let LES = null;
const lessonItems = LESSONS.filter(l => !l.g);
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  S.lesT = s.t != null ? s.t : 6 * 60;
  if (s.n) S.n = s.n;
  S.count = !!s.count; S.ci = !!s.ci; S.ciT = 0;
  if (s.mode === 'rights') { S.fr = s.fr || 1; buildFreedom(S.fr); S.frT = 0; setScene('map', 'rights'); }
  else if (s.scene === 'apron') { S.turn = s.turn || 'lcc'; setScene('apron'); S.ft = s.ft || 0; }
  else { if (s.model && s.model !== S.model) { S.model = s.model; buildNet(s.model); } S.pick = s.pick || ''; buildPick(); setScene('map', 'net'); if (s.t != null) S.t = s.t; }
  if (s.view) go(s.view);
  S.play = true; syncTime(); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  // „Watch from the start“ schickt t:0: auf der Karte heisst das der Beginn der Lektion (nicht Mitternacht), bei den Freiheiten der erste Abschnitt
  if (k === 't' && +v === 0 && S.scene === 'map') { if (S.mode === 'rights') S.frT = 0; else setTime(S.lesT != null ? S.lesT : 6 * 60); S.play = true; syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'model') { setModel(v); return; }
  if (k === 'pick') { if (S.scene !== 'map' || S.mode !== 'net') setScene('map', 'net'); setPick(v); return; }
  if (k === 'turn') { setTurn(v); return; }
  if (k === 'fr') { setFreedom(+v); return; }
  if (k === 'ci') { S.ci = v === 'on'; S.ciT = 0; S.count = false; if (S.scene !== 'map' || S.mode !== 'net') setScene('map', 'net'); go(S.ci ? 'ci' : 'all'); syncUi(); return; }
  if (k === 'n') { S.n = +v; S.ci = false; S.count = true; if (S.scene !== 'map' || S.mode !== 'net') setScene('map', 'net'); syncUi(); return; }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'model') return S.model === v && S.scene === 'map' && S.mode === 'net';
  if (k === 'pick') return S.pick === v; if (k === 'turn') return S.turn === v && S.scene === 'apron';
  if (k === 'fr') return S.fr === +v && S.mode === 'rights'; if (k === 'n') return S.n === +v && S.count; if (k === 'ci') return !!S.ci === (v === 'on');
  return false;
}

/* ---------- Los ---------- */
const TAB_GO = { net: () => setScene('map', 'net'), models: () => setScene('map', 'net'), turn: () => setScene('apron'), rights: () => { if (!FR_LEGS.length) buildFreedom(S.fr); setScene('map', 'rights'); } };
applyTheme(); buildNet(S.model); buildFreedom(S.fr); buildInfo();
LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'geschaeftsmodelle', open: setupLesson, act, isActive });
Rahmen.init({ onTab: n => { S.tab = n; if (TAB_GO[n]) TAB_GO[n](); syncUi(); changed(); }, onLayout: resize });
setScene('map', 'net'); go('all', true); syncTime(); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
if (/[?&]debug\b/.test(location.search)) window.GM = { S, setScene, setModel, setTurn, setFreedom, setPick, go, act, camera, controls, NETF: () => NET, placeApron, E };
