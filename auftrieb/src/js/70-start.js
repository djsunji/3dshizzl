// Start: Versuch wählen, Kameras, Anzeigen, Bedienung, hell/dunkel, Grösse, Bildschleife.
const MODE_VIEWS = {
  tube: [['side', 'Whole tube', 'Tube'], ['throat', 'Throat', 'Throat'], ['front', 'Into the tube', 'Inlet']],
  wing: [['section', 'Section', 'Section'], ['nose', 'Leading edge', 'Nose'], ['tunnel', 'Wind tunnel', 'Tunnel']],
  cyl: [['section', 'Section', 'Section'], ['tunnel', 'Wind tunnel', 'Tunnel']],
  kut: [['section', 'Section', 'Section'], ['tail', 'Trailing edge', 'Edge'], ['tunnel', 'Wind tunnel', 'Tunnel']],
  tank: [['section', 'Water tank', 'Tank'], ['all', 'Overview', 'All']],
  flight: [['rear', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['wing', 'At the wing', 'Wing'], ['front', 'From ahead', 'Ahead']],
};
let uiDirty = true, lastPanel = 0, tw = null, tickN = 0;
const vkey = () => S.mode === 'vortex' ? { cyl: 'cyl', wing: 'kut', tank: 'tank' }[S.obj] : S.mode, views = () => MODE_VIEWS[vkey()], runT = () => isTank() ? AU.TANK.T : 0;
function setMode(m, view) { if (m) S.mode = m; const v = view || views()[0][0]; S.view = views().some(x => x[0] === v) ? v : views()[0][0]; refresh(); buildViews(); go(S.view); }
const KEYC = { tube: [['#ff9a1f', 'Air parcel'], ['#1e8fe8', 'Water']], puffs: [['#37c6ff', 'Over the wing'], ['#ffa63a', 'Under the wing']], arrows: [['#2f7bff', 'Pulls away'], ['#ff7a1a', 'Pushes on']], tank: [['#fff6cf', 'Moving water'], ['#6f93ba', 'Still water']], flow: [['#0b63d8', 'Over the wing'], ['#e8590c', 'Under the wing']] };
function refresh() {
  const fl = S.mode === 'flight', tb = S.mode === 'tube', tk = isTank(), sec = isWing() || isCyl();
  TBG.visible = tb; SEC.visible = TUN1.visible = sec; TKG.visible = tk; FLG.visible = fl; HALL.visible = sky.visible = !fl; scene.fog.near = fl ? 5000 : 70; scene.fog.far = fl ? 9000 : 260; controls.maxDistance = fl ? 90 : 130;
  // Die Cessna ist wie ihr eigenes Modell für sRGB und ACES gemalt, der Rest wie der Windkanal ohne Umrechnung
  renderer.outputEncoding = fl ? T.sRGBEncoding : T.LinearEncoding; renderer.toneMapping = fl ? T.ACESFilmicToneMapping : T.NoToneMapping; renderer.toneMappingExposure = 0.95;
  // Der Nebel rechnet je Bildpunkt viel: im Flug etwas gröber zeichnen, am Handy noch gröber
  const pr = Math.min(devicePixelRatio || 1, fl ? (matchMedia('(pointer: coarse)').matches ? 1.1 : 1.35) : 2); if (renderer.getPixelRatio() !== pr) renderer.setPixelRatio(pr);
  if (tb) tubeRebuild(); else if (sec) secRebuild(); else if (tk) tankPlace(); else flightRebuild();
  const K = tb ? KEYC.tube : tk ? KEYC.tank : fl ? (S.flow ? KEYC.flow : null) : [...(S.look === 'puffs' ? KEYC.puffs : []), ...(S.arrows ? KEYC.arrows : [])], h = (K || []).map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
  setOut('#lgK', h); $('#lgP').hidden = !(tb || (sec && S.press)); $('#legend').hidden = (!h && $('#lgP').hidden) || S.view === 'tunnel'; changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function buildViews() {
  const seg = $('#camSeg'), k = vkey(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = views().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.15 : 1, 1.42 / Math.max(0.5, camera.aspect)), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k ? lerp(1, f, k) : f)) });
  if (S.mode === 'tube') return id === 'throat' ? far(V(S.push ? -2.2 : S.pitot ? 3 : 0.4, 0.4, 0), V(S.push ? 0.4 : S.pitot ? 5.4 : 3.2, 3.6, 15)) : id === 'front' ? far(V(-6, 1.6, 0), V(-21, 5.0, 10.5), 0.5) : far(V(0.9, 0.2, 0), V(2.0, 3.2, 28.5));
  if (S.mode === 'flight') return id === 'side' ? far(V(4.5, -0.8, 0), V(3.5, 1.6, 25)) : id === 'wing' ? far(V(0.2, 0.1, 2.6), V(-4.2, 1.5, 11.5), 0.6) : id === 'front' ? far(V(0.5, -0.4, 0), V(-19, 3.4, 9.5), 0.8) : far(V(7, -1.6, 0), V(36, 4.4, 14), 0.8);
  if (isTank()) return id === 'all' ? far(V(0, -1.5, 0), V(-17, 9, 33)) : far(V(0, 0.2, 0), V(0.6, 1.4, 24.5));
  if (id === 'tunnel') return far(V(4, -2.5, 0), V(-20, 17, 62), 0.7);
  if (id === 'nose') return far(V(-1.4, 0.5, ZF), V(-1.8, 0.9, ZF + 8.2), 0.5);
  if (id === 'tail') return far(V(3.7, -0.35, ZF), V(3.8, 0.0, ZF + 4.2), 0.5);
  return far(V(0.9, 0.5, 0), V(0.2, 1.7, 15.6));
}
function go(id, instant) {
  S.view = id; const c = camPose(id); $('#legend').hidden = id === 'tunnel' || (!$('#lgK').innerHTML && $('#lgP').hidden);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  if (go.k !== S.mode) { go.k = S.mode; camera.position.copy(c.p).sub(c.t).multiplyScalar(1.25).add(c.t); controls.target.copy(c.t); }        // anderer Ort: nicht durch die Halle fliegen
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 }; changed();
}
controls.addEventListener('start', () => { tw = null; });

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'tube') { const a = TB.at(0.3), b = TB.at(1.2); return row('Speed at the inlet', a.v.toFixed(0) + ' m/s') + row('Speed in the throat', b.v.toFixed(0) + ' m/s') + row('Water, inlet', (a.h * 1000).toFixed(0) + ' mm') + row('Water, throat', (b.h * 1000).toFixed(0) + ' mm') + row('Dynamic pressure, throat', sp(b.q) + ' Pa', 0, 1) + row('Mass flow', TB.m.toFixed(1) + ' kg/s', 0, 1); }
  if (S.mode === 'wing') { const L = FL.cl * AU.qOf(S.V); return row('Angle of attack', f1(S.aoa) + '°') + row('C<sub>L</sub>', f2(FL.cl)) + row('Lift per metre', sp(L).replace('-', '−') + ' N') + row('Airspeed', S.V + ' m/s', 0, 1) + (S.res === 'cp' ? row('Centre of pressure', FL.xcp > -0.1 && FL.xcp < 1.05 ? pct(FL.xcp) + ' chord' : 'off the wing') : S.res === 'ac' ? row('Moment C<sub>M</sub>', f2(FL.cm)) : row('Fastest air', (Math.sqrt(1 - FL.cpMin)).toFixed(1) + ' × V')) + row('Lift from above', FL.cl > 0.1 && FL.clL > 0 ? pct(FL.clU / FL.clP) : FL.cl > 0.1 ? 'all of it' : '–', 0, 1); }
  if (isCyl()) return row('Surface speed', f1(S.spin) + ' × V') + row('Fastest air', (2 + S.spin).toFixed(1) + ' × V') + row('Lift', S.spin ? 'up' : 'none') + row('Stagnation points', S.spin < 0.05 ? 'front and back' : S.spin < 2 ? 'moved down' : 'below the cylinder');
  if (isTank()) { const g = KP.g / (Math.PI * Math.sin(AU.TANK.alpha * DEG)); return row('Towing speed', AU.tankV(S.t) > 0.02 ? pct(AU.tankV(S.t)) : 'stopped') + row('Circulation, wing', pct(Math.max(0, g))) + row('Wing and water together', '0 %'); }
  if (S.mode === 'vortex') return row('Angle of attack', f1(S.aoa) + '°') + row('Circulation', S.part === 'stream' ? '0 %' : pct(S.part === 'swirl' ? 1 : S.kc)) + (S.part === 'swirl' ? row('Free stream', 'none') : row('C<sub>L</sub>', f2(FL.cl)) + row('Trailing edge', S.part === 'all' && Math.abs(S.kc - 1) < 0.03 ? 'smooth' : 'air turns around it', !(S.part === 'all' && Math.abs(S.kc - 1) < 0.03)));
  return row('IAS', S.kt + ' kt') + row('TAS', LV.ktas.toFixed(0) + ' kt') + row('Angle of attack', LV.stalled ? 'stalled' : f1(LV.aoa) + '°', LV.stalled) + row('C<sub>L</sub>', f2(LV.cl), LV.stalled) + row('Air per second', (LV.mdot / 1000).toFixed(1) + ' t') + row('pushed down at', LV.w.toFixed(1) + ' m/s') + row('Lift = weight', sp(LV.W) + ' N', 0, 1);
}
const callEl = $('#call');
function updCall() {
  let c = null; if (S.mode === 'flight' && LV) { if (LV.stalled) c = { k: 'red', s: 'Too slow', b: 'The wing cannot carry this weight' }; else if (S.kt < LV.vs * 1.1) c = { k: 'amber', s: 'Close to the stall', b: 'Almost the largest possible lift coefficient' }; }
  if (isTank()) { const t = S.t; c = t < 0.4 ? { k: 'blue', s: 'Start', b: 'The wing starts to move' } : t < 2.5 ? { k: 'amber', s: 'Tow', b: 'The starting vortex stays behind' } : t < 4.4 ? { k: 'red', s: 'Stop', b: 'The circulation leaves the wing' } : { k: 'green', s: 'After', b: 'The two vortices sink together' }; }
  const key = c ? c.k + c.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const setS = (o, m, view) => { const v0 = vkey(); Object.assign(S, o); if (m) S.mode = m; if (vkey() !== v0) { if (isTank()) { S.t = 0; S.play = true; } setMode(S.mode, view); } else refresh(); syncUi(); };
const SWS = { parBtn: ['parcel', 'tube'], pushBtn: ['push', 'tube'], pitBtn: ['pitot', 'tube'], arBtn: ['arrows', 'wing'], prBtn: ['press', 'wing'], stBtn: ['stube', 'wing'], geBtn: ['geo', 'wing'], ar2Btn: ['arrows'], pr2Btn: ['press'], riBtn: ['rings', 'flight'], flBtn: ['flow', 'flight'], foBtn: ['forces', 'flight'], lblBtn: ['labels'] };
for (const id in SWS) $('#' + id).addEventListener('change', e => { const o = { [SWS[id][0]]: e.target.checked }; if (id === 'pushBtn' && e.target.checked) o.parcel = true; setS(o, SWS[id][1]); });
const SLS = { tk: ['k', 'tube'], tv: ['tv', 'tube'], wa: ['aoa', 'wing'], wv: ['V', 'wing'], sp: ['spin'], kc: ['kc'], va: ['aoa'], kt: ['kt', 'flight'], ft: ['ft', 'flight'], kg: ['kg', 'flight'] };
let pend = null;
for (const id in SLS) $('#' + id + 'Sl').addEventListener('input', e => { const [k, m] = SLS[id]; S[k] = +e.target.value; if (id === 'kc') S.part = 'all'; if (m && S.mode !== m) { setMode(m); syncUi(); return; } if (!pend) pend = requestAnimationFrame(() => { pend = null; refresh(); syncUi(); }); });
const pickB = (sel, d, k, m) => $$(sel).forEach(b => b.addEventListener('click', () => setS({ [k]: b.dataset[d] }, m)));
pickB('#foilA [data-f]', 'f', 'foil', 'wing'); pickB('.lookSeg [data-l]', 'l', 'look', 'wing'); pickB('#resSeg [data-r]', 'r', 'res', 'wing'); pickB('#objSeg [data-o]', 'o', 'obj', 'vortex'); pickB('#partSeg [data-p]', 'p', 'part', 'vortex');
$('#towBtn').addEventListener('click', () => act('t:0'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!runT()) return; if (!S.play && S.t >= runT() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; tankPlace(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  for (const id in SWS) $('#' + id).checked = !!S[SWS[id][0]];
  const out = { tk: pct(S.k) + ' of the inlet', tv: S.tv + ' m/s', wa: f1(S.aoa) + '°', va: f1(S.aoa) + '°', wv: S.V + ' m/s · ' + Math.round(S.V * 1.944) + ' kt', sp: f1(S.spin) + ' × V', kc: pct(S.kc), kt: S.kt + ' kt', ft: sp(S.ft) + ' ft', kg: sp(S.kg) + ' kg' };
  for (const id in SLS) { const e = $('#' + id + 'Sl'), v = S[SLS[id][0]]; if (document.activeElement !== e || +e.value !== v) e.value = v; setOut('#' + id + 'Out', out[id]); }
  const pr = (q, k, val) => $$(q).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === String(val)));
  pr('#foilA [data-f]', 'f', S.foil); pr('.lookSeg [data-l]', 'l', S.look); pr('#resSeg [data-r]', 'r', S.res); pr('#objSeg [data-o]', 'o', S.obj); pr('#partSeg [data-p]', 'p', S.part); pr('#camSeg [data-v]', 'v', S.view);
  $('#cylCtl').hidden = S.obj !== 'cyl'; $('#kutCtl').hidden = S.obj !== 'wing'; $('#tnkCtl').hidden = S.obj !== 'tank'; setOut('#vxH', S.obj === 'tank' ? 'Circulation around the wing' : 'Lift and circulation');
  $('#timebar').hidden = !runT(); tSl.max = runT() || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { tube: 'Venturi tube', wing: AU.FOILS[S.foil].n + ' · ' + AU.FOILS[S.foil].s, cyl: 'Turning cylinder', kut: 'Wing section', tank: 'Water tank', flight: 'Cessna 172' }[vkey()]);
  setOut('#hudCap', { tube: 'About 40 times slower than real.', wing: 'Chord 1 m, sea level. Slow motion.', cyl: 'Air without friction.', kut: '100 % is what real air chooses.', tank: 'Compared with a long tow.', flight: 'Six times slower than real.' }[vkey()]);
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Continuity', 'ρ · A · V = constant'], ['Bernoulli', 'p + ½ρV² = constant'], ['Lift formula', 'L = ½ρV² · S · C<sub>L</sub>'], ['Circulation', 'L per metre = ρ · V · Γ'], ['Zero-lift angle, Cessna section', 'about −2°'], ['Aerodynamic centre, subsonic', '25 % of the chord'], ['Speed × 2 at the same angle', 'lift × 4']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  if (Math.abs(a0 / camera.aspect - 1) > 0.12) go(S.view, !tw); changed();
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (isTank() && S.play ? 200 : 600)) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('tube') && S.mode === 'tube') drawBn(); if (vis('wing') && S.mode === 'wing') { drawCp(); drawCl(); } if (vis('vortex') && S.mode === 'vortex') drawVx(); if (vis('flight') && S.mode === 'flight') drawLv();
}
function step(dt, now) {
  if (runT() && S.play) { S.t = Math.min(runT(), S.t + dt); tankPlace(); if (S.t >= runT()) S.play = false; if (now - lastUi > 150 || !S.play) syncUi(); }
  lineMats.forEach(m => { if (m.uniforms.uT) m.uniforms.uT.value += dt * m.uniforms.uSp.value; });
  FANS.forEach(f => { f.rotation.x += dt * (f === TBG.userData.fan ? S.tv * 0.35 : S.V * 0.16); });
  if (S.mode === 'tube') tubePlace(dt); else if (S.mode === 'flight') flightPlace(dt); else if (!isTank()) secPlace(dt);
}
function draw(now) {
  TUN1.userData.top.visible = camera.position.y < 4.6;
  if (S.mode === 'flight') { if (camera.position.y < -DECK + 3.4) camera.position.y = -DECK + 3.4; fogCam(); }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#tOut', S.t.toFixed(1) + ' s'); if (document.activeElement !== tSl) tSl.value = S.t;
    if (S.mode === 'tube') { const n = ['Inlet', 'Contraction', 'Throat', 'Diffuser', 'Outlet']; lbCol.forEach((l, i) => { const a = TB.at(AU.TUBE.taps[i]); setLabel(l, n[i], `${a.v.toFixed(0)} m/s · −${sp(a.q)} Pa`); }); }
    if (S.mode === 'flight') { setLabel(lbW, 'Weight', sp(S.kg) + ' kg'); setLabel(lbDw, 'Downwash', LV.w.toFixed(1) + ' m/s'); }
  }
  drawPanels(now); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); tickN++;
}
function tick(now) {
  if (!HOLD.on) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  draw(now);
}
const HOLD = { on: false };

/* ---------- Los ---------- */
const TABS = ['tube', 'wing', 'vortex', 'flight'];
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (TABS.includes(n) && S.mode !== n) { if (n === 'vortex') { S.t = 0; S.play = true; } setMode(n); } syncUi(); changed(); }, onLayout: resize });
setMode('tube', 'side'); resize(); go('side', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
// Für automatische Prüfungen: HOLD.on = true hält die Schleife an, frame(dt, n) stellt von Hand weiter
window.LIFT = { S, AU, go, act, setMode, setS, HOLD, camera, controls, LB, renderer, get FL() { return FL; }, get LV() { return LV; }, frame(dt, n) { for (let i = 0; i < (n || 1); i++) step(dt, performance.now()); if (tw) go(S.view, true); lastUi = 0; lastPanel = 0; draw(performance.now()); }, open: (k, s) => LES.open(k, s || 0), items: lessonItems };
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
