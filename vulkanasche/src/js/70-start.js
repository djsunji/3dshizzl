// Bedienung: Szene wechseln (Karte, Flug, Schäden), Zeit, Kameras, Anzeige oben rechts, Reiter, Lektionen und die Bildschleife.
const SPEED = { map: 1.5, turn: 3.5, climb: 7 };                 // Stunden bzw. Sekunden je Sekunde bei 1×
const maxT = () => S.scene === 'fly' ? VA.RUNS[S.run].T : VA.TEND, curT = () => S.scene === 'fly' ? S.ft : S.t;

/* ---------- Szene ---------- */
function setScene(sc, view, instant) {
  const from = viewKey(); S.scene = sc; MAPG.visible = sc === 'map'; FLYG.visible = sc === 'fly'; DMGG.visible = sc === 'dmg';
  if (sc !== 'fly') leaveFly(); if (sc === 'map') placeLight(V(MCX, 0, MCZ), 26); else if (sc === 'dmg') placeLight(V(1, 0, 0), 4); else placeLight(V(0, 0, 0), 40);
  keyL.castShadow = sc === 'map';
  controls.maxPolarAngle = sc === 'map' ? Math.PI * 0.485 : Math.PI * 0.97;
  $('#timebar').style.display = sc === 'dmg' ? 'none' : ''; buildViews();
  const L = VIEWS[viewKey()]; if (view || from !== viewKey() || !L.some(v => v[0] === S.view)) go(view || L[0][0], instant || from !== viewKey()); syncTime(); changed();
}
const viewKey = () => S.scene === 'dmg' ? S.part : S.scene;
const VIEWS = {
  map: [['all', 'Europe', 'Europe'], ['vol', 'Volcano', 'Volcano'], ['low', 'Side view', 'Side'], ['route', 'Zurich – Oslo', 'Route']],
  fly: [['side', 'Aircraft', 'Aircraft'], ['eng', 'Engine 1', 'Engine'], ['nose', 'Nose', 'Nose'], ['back', 'Look back', 'Back'], ['turn', 'The turn', 'Turn']],
  engine: [['cut', 'Whole engine', 'Engine'], ['turb', 'Turbine', 'Turbine']], pitot: [['pit', 'Probe and indicator', 'Probe'], ['tube', 'Close up', 'Close']], glass: [['front', 'Straight ahead', 'Ahead'], ['sidewin', 'Side window', 'Side']],
};
function buildViews() { const k = viewKey(), seg = $('#camSeg'); if (seg._k === k) return; seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }

/* ---------- Kameras ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), P = (t, o) => ({ t, p: t.clone().add(o.multiplyScalar(f)) });
  if (S.scene === 'map') {
    if (id === 'vol') return P(mp(VA.VOL.lat - 0.6, VA.VOL.lon + 2.5, 28000), V(3.2, 2.6, 7.6));
    if (id === 'low') return P(V(mx(-2), 0.6, mz(57)), V(-2, 6.5, 25));
    if (id === 'route') return P(V(mx(10), 0.8, mz(53.7)), V(-1.5, 18.5, 14.5));
    return P(V(mx(2.5), 0, mz(56.2)), V(0, 32, 21));
  }
  if (S.scene === 'fly') {
    if (id === 'eng') return P(V(1.6, -1.5, -5.6), V(10.5, 0.9, -10.5)); if (id === 'nose') return P(V(16.5, 0.2, -0.8), V(7.2, 1.8, -8.6));
    if (id === 'back') return P(V(0, 1, 0), V(46, 11, 17));
    if (id === 'turn') return P(V(S.run === 'turn' ? 5000 : 6000, 1500, S.run === 'turn' ? -9000 : -6000), V(-32000, 27000, 46000));
    return P(V(0, 0, 0), V(27, 9, -35));
  }
  if (S.part === 'engine') return id === 'turb' ? P(V(2.1, 0.13, 0.13), V(-0.36, 0.34, 0.46)) : P(V(1.45, 0.05, 0.1), V(-2.6, 1.9, 3.5));
  if (S.part === 'pitot') return id === 'tube' ? P(V(0.85, 0, 0), V(0.25, 0.25, 1.35)) : P(V(0.35, -0.42, 0), V(0.35, 0.3, 4.1));
  return id === 'sidewin' ? { t: V(0.2, 0.0, -0.165), p: V(-0.05, 0.02, 0.0) } : { t: V(0.3, -0.012, 0.012), p: V(phone() ? -0.35 : -0.12, 0.03, 0.02) };
}
let tw = null;
function go(id, instant) {
  const wide = v => S.scene === 'fly' && v === 'turn', jump = wide(id) !== wide(S.view) || S.part === 'glass' && S.scene === 'dmg'; S.view = id; const c = camPose(id);
  const lim = S.scene === 'map' ? [1.2, 80] : wide(id) ? [8000, 170000] : S.scene === 'fly' ? [5, 260] : S.part === 'glass' ? [0.05, 0.9] : [0.16, 14]; controls.minDistance = lim[0]; controls.maxDistance = lim[1]; controls.enablePan = !(S.scene === 'dmg' && S.part === 'glass');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { tw = null; camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; changed(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; changed();
}
cv.addEventListener('pointerdown', () => { tw = null; });

/* ---------- Zeit ---------- */
const tSl = $('#tSl');
function setTime(v) { v = clamp(v, 0, maxT()); if (S.scene === 'fly') S.ft = v; else S.t = v; changed(); }
function syncTime() { tSl.max = maxT(); tSl.step = S.scene === 'fly' ? 0.5 : 0.1; tSl.value = curT(); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.scene !== 'dmg' && curT() >= maxT() - 0.05) setTime(0); S.play = !S.play; S.slow = false; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; S.slow = false; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
$('#spdBtn').addEventListener('click', () => { S.k = S.k >= 4 ? 1 : S.k * 2; S.slow = false; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Bedienung: jede Einstellung hat einen Namen, Knöpfe und Lektionen rufen dieselbe Funktion ---------- */
const resetEng = g => { DE = VA.E0(); DE.n1 = S.thr; DE.g = g || 0; DE.t4 = S.lit ? VA.t4(S.thr) : 300; if (!S.lit) { DE.lit = false; DE.n1 = 0; DE.egt = 420; } };
const SET = {
  show: v => { S.show = v; if (S.scene !== 'map') setScene('map'); }, fl: v => { S.fl = +v; }, lim: v => { S.lim = +v; }, own: v => { S.own = v === true || v === '1'; if (S.scene !== 'map') setScene('map'); if (S.own) go('route'); },
  run: v => { S.run = v; S.ft = 0; S.play = true; S.slow = false; setScene('fly'); if (S.view === 'turn') go('turn'); }, night: v => { S.night = +v === 1; if (S.scene !== 'fly') setScene('fly'); },
  part: v => { S.part = v; setScene('dmg'); }, thr: v => { S.thr = +v; if (!S.lit) { S.lit = true; relight(); } SET.need('engine'); }, ash: v => { S.ash = +v === 1; SET.need('engine'); }, pit: v => { S.pit = v; PF.t = Math.min(PF.t % 44, 6); SET.need('pitot'); }, wear: v => { S.wear = +v; SET.need('glass'); },
  lit: v => { S.lit = +v === 1; if (S.lit) relight(); else S.failed = false; SET.need('engine'); }, reset: () => { S.lit = true; S.failed = false; resetEng(0); SET.need('engine'); }, g: v => { S.lit = false; S.failed = false; resetEng(+v); SET.need('engine'); },
  need: p => { if (S.scene !== 'dmg' || S.part !== p) { S.part = p; setScene('dmg'); } S.play = true; },
};
// Anlassen gelingt nur, wenn genug Glas abgeplatzt ist
function relight() { S.failed = DE.g > 0.55; if (S.failed) { S.lit = false; DE.lit = false; return; } DE.lit = true; DE.out = false; DE.g = Math.min(DE.g, 0.4); if (DE.n1 < 0.02) DE.n1 = 0.02; }
document.addEventListener('click', e => { const b = e.target.closest('[data-set]'); if (!b) return; const [k, v] = b.dataset.set.split(':'); SET[k](v); changed(); syncUi(); });
$('#flSl').addEventListener('input', e => { S.fl = +e.target.value; if (S.show !== 'qva') S.show = 'qva'; changed(); syncUi(); });
$('#ownBtn').addEventListener('change', e => { SET.own(e.target.checked); if (!S.own) go('all'); changed(); syncUi(); });
$('#trBtn').addEventListener('change', e => { S.traffic = e.target.checked; changed(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#thrSl').addEventListener('input', e => { SET.thr(e.target.value); changed(); syncUi(); }); $('#wearSl').addEventListener('input', e => { SET.wear(e.target.value); changed(); syncUi(); });

/* ---------- Anzeige oben rechts und Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`;
function updHud() {
  let t = '', h = '', cap = '';
  if (S.scene === 'map') {
    t = 'Day ' + (1 + Math.floor((6 + S.t) / 24)) + ' · ' + String((6 + Math.floor(S.t)) % 24).padStart(2, '0') + ':' + String(Math.floor(S.t % 1 * 60 / 10) * 10).padStart(2, '0') + ' UTC';
    h = row('Plume', S.t < 0.1 ? '—' : 'up to FL' + VA.plumeFL(S.t)) + row('Alert colour', S.t < 0.1 ? '—' : VA.colour(S.t), VA.colour(S.t) === 'RED' ? 'bad' : 'amb');
    if (S.show === 'qva') h += row('Level shown', 'FL' + String(S.fl).padStart(3, '0'));
    if (S.own && OWN) h += row('Ash on direct route', f1(OWN.c0) + ' mg/m³', OWN.c0 >= S.lim ? 'bad' : 'ok') + row('Way around', OWN.ok ? OWN.off ? '+' + Math.round(OWN.L - OWN.L0) + ' NM' : 'not needed' : 'none', OWN.ok ? 'ok' : 'bad');
    else h += row('Routes open', TRST.go + ' of ' + TRST.n, TRST.go < 80 ? 'bad' : 'ok');
    cap = 'Operator limit ' + S.lim + ' mg/m³';
  } else if (S.scene === 'fly' && FLY) {
    const s = FLY, n = e => Math.round((0.22 + 0.78 * e.n1) * (e.lit || e.n1 > 0.05 ? 100 : 35)); t = VA.RUNS[S.run].n + ' · FL' + Math.round(s.ft / 100);
    h = row('Airspeed shown', Math.round(s.ind) + ' kt', s.ias - s.ind > 12 ? 'bad' : 'ok') + row('Airspeed real', Math.round(s.ias) + ' kt') + row('N1, engines 1 / 2', n(s.e[0]) + ' / ' + n(s.e[1]) + ' %', s.e[0].lit && s.e[1].lit ? '' : 'bad') + row('EGT, engine 1', Math.round(s.e[0].egt / 5) * 5 + ' °C', s.e[0].egt > 850 ? 'bad' : '') + row('Glass on the vanes', Math.round(s.e[0].g * 100) + ' %', s.e[0].g > 0.4 ? 'bad' : '');
  } else if (S.part === 'engine') {
    t = !S.lit ? S.failed ? 'Relight failed' : 'Flamed out' : DE.n1 < 0.1 ? 'Idle' : DE.n1 > 0.88 ? 'Climb power' : 'Cruise thrust'; const m = DE.lit && DE.t4 > VA.MELT;
    h = row('Before the turbine', S.lit ? fmt(Math.round(DE.t4 / 10) * 10) + ' °C' : 'cooling', m ? 'bad' : 'ok') + row('Ash', !S.ash ? 'none' : m ? 'melts' : 'stays solid', m && S.ash ? 'bad' : 'ok') + row('Glass on the vanes', Math.round(DE.g * 100) + ' %', DE.g > 0.4 ? 'bad' : '') + row('Surge margin', Math.max(0, Math.round(DE.sm)) + ' %', DE.sm < 8 ? 'bad' : '') + row('EGT', Math.round(DE.egt / 5) * 5 + ' °C', DE.egt > 850 ? 'bad' : ''); cap = 'Time runs faster than in reality';
  } else if (S.part === 'pitot') { const w = PF.t % 44; t = w >= 6 && w < 20 ? 'Climbing' : w >= 26 && w < 40 ? 'Descending' : 'Level flight'; h = row('Altitude', fmt(Math.round(PF.ft / 100) * 100) + ' ft') + row('Airspeed shown', Math.round(PF.show || 0) + ' kt', Math.abs(PF.show - 270) > 12 ? 'bad' : 'ok') + row('Airspeed real', '270 kt'); }
  else { t = 'Final approach, night'; h = row('To the threshold', WIN ? (WIN.dist > 0 ? fmt(Math.round(WIN.dist / 50) * 50) + ' m' : 'passed') : '') + row('Glass worn', Math.round(S.wear * 100) + ' %', S.wear > 0.5 ? 'bad' : ''); }
  setOut('#hudT', t); setOut('#hudCap', cap); const tb = $('#hudTab'); if (tb._h !== h) { tb._h = h; tb.innerHTML = h; }
  let c = null; if (S.scene === 'fly') { for (const e of VA.run(S.run).ev) if (e.t <= S.ft && S.ft < e.t + (S.run === 'climb' ? 75 : 45)) c = e; }
  else if (S.scene === 'dmg' && S.part === 'engine') c = S.failed ? { n: 'Relight failed', s: 'Too much glass: wait', c: 'amber' } : !S.lit && DE.out ? { n: 'Flame-out', s: 'No surge margin left', c: 'red' } : S.lit && S.ash && DE.sm < 6 ? { n: 'Engine surges', s: 'The vanes are clogged', c: 'red' } : null;
  const el = $('#call'), ch = c ? c.n + c.s : ''; if (el._h !== ch) { el._h = ch; el.className = c ? 'on ' + c.c : ''; if (c) el.innerHTML = `<span><b>${c.n}</b><small>${c.s}</small></span>`; }
}
function setOut(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.textContent = v; } }

/* ---------- Menü abgleichen ---------- */
const issue = () => Math.min(42, Math.floor(S.t / 6) * 6); let msgKey = -1;
function syncUi() {
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spdBtn').textContent = S.k + '×';
  $$('[data-set]').forEach(b => { b.setAttribute('aria-pressed', isActive(b.dataset.set)); });
  $('#flSl').value = S.fl; $('#flOut').textContent = 'FL' + String(S.fl).padStart(3, '0'); $('#ownBtn').checked = !!S.own; $('#trBtn').checked = S.traffic; $('#lblBtn').checked = S.labels;
  $('#thrSl').value = S.thr; $('#thrOut').textContent = S.thr < 0.05 ? 'Idle' : S.thr > 0.95 ? 'Climb' : Math.round(S.thr * 100) + ' % of the way to climb'; $('#wearSl').value = S.wear; $('#wearOut').textContent = Math.round(S.wear * 100) + ' %';
  $$('[data-part]').forEach(e => { e.hidden = e.dataset.part !== S.part; });
  $('#evList').innerHTML = VA.run(S.run).ev.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.n}</b><small>${e.s}</small></button>`).join(''); $$('#evList [data-t]').forEach(b => b.addEventListener('click', () => { if (S.scene !== 'fly') setScene('fly'); S.slow = false; setTime(+b.dataset.t); syncUi(); }));
  if (LES) LES.refresh(); changed();
}
function fillMsg() { const t = issue(); if (msgKey === t) return; msgKey = t; $('#vaaBox').textContent = VA.vaa(t).map(([a, b]) => a + (b ? ': ' + b : '')).join('\n'); $('#sigBox').textContent = VA.sigmet(t); $('#ashBox').textContent = VA.ashtam(t); setOut('#msgT', 'Issued ' + VA.dtg(t)); }
let panelsDirty = true, lastPanel = 0;
function drawPanels(now) {
  if (now - lastPanel < 200 || (!panelsDirty && !S.play)) return; panelsDirty = false; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('warn')) { fillMsg(); const k = issue() + '|' + isDark(); if ($('#vagCv')._k !== k) { $('#vagCv')._k = k; drawVag($('#vagCv'), issue()); } }
  if (vis('enc')) { drawRun($('#runCv'), S.run, S.ft); let cur = null; $$('#evList [data-t]').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.ft) cur = b; }); if (cur) cur.classList.add('now'); }
  if (vis('dmg') && S.part === 'engine') drawMelt($('#meltCv'));
}
function changed() { dirty = true; panelsDirty = true; }
$('#specs').innerHTML = [['Ash melts at', 'about 1,100 °C'], ['Engine core at cruise thrust', 'about 1,400 °C'], ['Ash grains', 'under 2 mm'], ['VAACs worldwide', '9'], ['VAA / VAG forecasts', '+6, +12, +18 h'], ['New VAA at least every', '6 h'], ['SIGMET for volcanic ash', 'up to 6 h'], ['ASHTAM', 'up to 24 h'], ['Red alert', 'ash above FL250'], ['QVA steps', '0.2 · 2 · 5 · 10 mg/m³']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse, Thema ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.12 && !tw) go(S.view, true); dirty = true; }
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); $('#vagCv')._k = ''; changed(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, first = true;
function frame(now, dt) {
  if (S.play && S.scene !== 'dmg') { const v = S.scene === 'map' ? SPEED.map : S.slow ? 0.35 : SPEED[S.run], n = curT() + dt * v * S.k; if (n >= maxT()) { setTime(maxT()); S.play = false; syncUi(); } else if (S.scene === 'fly') S.ft = n; else S.t = n; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target); camera.near = S.scene === 'dmg' ? clamp(cd * 0.02, 0.01, 0.1) : S.scene === 'map' ? clamp(cd * 0.02, 0.02, 1) : clamp(cd * 0.02, 0.1, 400); camera.far = S.scene === 'fly' ? 250000 : 400; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (S.scene === 'map') placeMap(now / 1000); else if (S.scene === 'fly') placeFly(now, dt); else { placeDmg(now, dt); if (S.part === 'glass') renderGlass(); }
  if (now - lastUi > 120) { lastUi = now; if (document.activeElement !== tSl || S.play) tSl.value = curT(); setOut('#tOut', S.scene === 'fly' ? Math.round(S.ft) + ' s' : '+' + Math.floor(S.t) + ' h'); updHud(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); if (first) { first = false; $('#load').classList.add('done'); }
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Lektionen ---------- */
let LES = null; const lessonItems = LESSONS.filter(l => !l.g);
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set; S.k = 1; S.own = !!s.own; S.slow = !!s.slow; S.lesT = 0;
  if (s.scene === 'map') { S.show = s.show; S.t = s.t; S.lesT = s.t; if (s.fl) S.fl = s.fl; S.lim = s.lim || 2; }
  if (s.scene === 'fly') { S.run = s.run; S.ft = s.ft; S.lesT = s.ft; S.night = s.night; }
  if (s.scene === 'dmg') { S.part = s.part; if (s.thr !== undefined) S.thr = s.thr; if (s.ash !== undefined) S.ash = s.ash; if (s.pit) { S.pit = s.pit; PF.t = 0; } if (s.wear !== undefined) S.wear = s.wear; S.failed = false; if (s.reset) { S.lit = s.lit !== false; resetEng(s.g); } }
  S.play = s.play !== false && !(s.scene === 'map' && s.t !== 4); setScene(s.scene, s.view); syncTime(); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { S.slow = false; const start = +v === 0; setTime(start ? S.lesT || 0 : +v); S.play = start || S.scene === 'fly'; syncUi(); syncTime(); return; }
  if (SET[k]) { SET[k](v); changed(); syncUi(); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), m = S.scene === 'map', d = p => S.scene === 'dmg' && S.part === p;
  return k === 'view' ? S.view === v : k === 'show' ? m && S.show === v : k === 'fl' ? S.fl === +v : k === 'lim' ? S.lim === +v : k === 'run' ? S.scene === 'fly' && S.run === v : k === 'night' ? S.night === (+v === 1) : k === 'part' ? d(v) : k === 'thr' ? d('engine') && S.lit && Math.abs(S.thr - v) < 0.02 : k === 'ash' ? S.ash === (+v === 1) : k === 'pit' ? S.pit === v : k === 'wear' ? Math.abs(S.wear - v) < 0.02 : k === 'lit' ? S.lit === (+v === 1) : false;
}

/* ---------- Los ---------- */
const TAB_GO = { cloud: () => setScene('map'), warn: () => { if (S.show !== 'vag' || S.scene !== 'map') { S.show = 'vag'; S.own = false; S.play = false; setScene('map'); } }, enc: () => { if (S.scene !== 'fly') S.play = true; setScene('fly'); }, dmg: () => setScene('dmg') };
applyTheme(); LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vulkanasche', open: setupLesson, act, isActive });
S.view = 'all'; setScene('map', 'all', true); resize(); go('all', true);
Rahmen.init({ onTab: n => { S.tab = n; if (TAB_GO[n]) TAB_GO[n](); syncUi(); }, onLayout: resize }); syncTime(); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
if (/[?&]debug\b/.test(location.search)) window.ASH = { S, VA, LESSONS, setScene, go, act, camera, controls, scene, renderer, hold: v => { hold = v; }, frame: (ms, dt) => { last += ms; if (tw) tw.s = -1e9; lastUi = 0; lastPanel = 0; frame(last, dt || 0.016); }, eng: () => DE, fly: () => FLY, err: () => renderer.info };
