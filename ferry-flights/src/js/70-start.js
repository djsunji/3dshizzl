// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (sc === 'live') newLive(); else { recompute(); S.t = startT(); } const tm = sc !== 'live' && sc !== 'prep';
  $('#timebar').hidden = !tm; $('#drill').hidden = sc !== 'live'; stage.classList.toggle('ar-has-time', tm); stage.classList.toggle('live', sc === 'live'); stage.classList.toggle('wheel', sc === 'live'); buildViews(); placeAll(0); go(view, true); changed();
}

/* ---------- Kameras ---------- */
const VW = { chase: ['From behind', 'Behind'], top: ['From above', 'Above'], front: ['From the front', 'Front'], side: ['From the side', 'Side'], pilot: ['Pilot’s view', 'Pilot'], way: ['Both paths', 'Paths'], engF: ['Into the engine', 'Fan'], engS: ['Engine from the side', 'Side'], gearM: ['Main gear', 'Main'], gearN: ['Nose gear', 'Nose'], whole: ['Whole aircraft', 'All'], over: ['Whole route', 'Route'], alps: ['At the mountains', 'Alps'], chaseM: ['Follow the aircraft', 'Follow'], range: ['Europe', 'Europe'] };
const VLIST = { to: ['front', 'chase', 'top', 'side', 'pilot'], gd: ['side', 'chase', 'way'], prepE: ['engF', 'engS'], prepP: ['whole', 'gearM', 'gearN'], map: ['over', 'chaseM', 'alps'], mapR: ['range'], live: ['chase', 'top', 'front', 'pilot'] };
const vkey = sc => sc === 'prep' ? (S.what === 'pins' ? 'prepP' : 'prepE') : sc === 'map' && S.show === 'range' ? 'mapR' : sc;
function buildViews() {
  const seg = $('#camSeg'), L = VLIST[vkey(S.scene)], k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const CUSTOM = v => v === 'pilot';
// Kamera so weit weg, dass alle Punkte ins freie Bild passen (Richtung d zeigt vom Ziel zur Kamera)
function fit(pts_, d, fill) {
  const c = new T.PerspectiveCamera(camera.fov, Math.max(0.3, stage.clientWidth / Math.max(1, stage.clientHeight)), 0.1, 1e6), t = pts_.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(pts_.length); d.normalize(); let lo = 1, hi = 1e5; const q = V(0, 0, 0), k = fill || 0.8;
  const see = D => { c.position.copy(t).addScaledVector(d, D); c.lookAt(t); c.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts_) { q.copy(p).project(c); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); if (q.z > 1) return null; } return [x0, x1, y0, y1]; };
  for (let n = 0; n < 3; n++) { lo = 1; hi = 1e5; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, b = see(m); if (b && b[0] > -k * (phone() ? 1.1 : 0.96) && b[1] < k * (phone() ? 1.1 : 0.8) && b[2] > -k * 0.86 && b[3] < k * 0.86) hi = m; else lo = m; } const b = see(hi); if (!b) break; const h = Math.tan(c.fov / 2 * DEG) * hi, r = V(1, 0, 0).applyQuaternion(c.quaternion), u = V(0, 1, 0).applyQuaternion(c.quaternion); t.addScaledVector(r, (b[0] + b[1]) / 2 * h * c.aspect).addScaledVector(u, (b[2] + b[3]) / 2 * h); }
  return { t: t.clone(), p: t.clone().addScaledVector(d, hi) };
}
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.35 / asp), P = (t, o) => ({ t, p: t.clone().add(o.multiplyScalar(f)) }), sc = S.scene;
  if (sc === 'map') {
    const R = MAP.R, pt = d => mapPt(R, d, FY.lvl(R, MAP.tp.c.fl, d)); if (id === 'chaseM') { const p = MJET.position.clone(), a = FY.ptAt(R, cur.d).dir; return P(p.add(V(0, -0.2, 0)), V(-Math.cos(a) * 11 + Math.sin(a) * 10, 5.2, Math.sin(a) * 11 + Math.cos(a) * 10)); }
    if (id === 'range') { return fit([[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]].map(q => V(q[0] * MW * 0.37, 0, q[1] * MH * 0.41)), V(0, 1, 0.55), 1); }
    if (id === 'alps') { const z = S.out ? R.nm - (R.k === 'd' ? 70 : 170) : R.nm - 90, a = Math.max(MAP.xf ? MAP.xf + 60 : 0, R.nm * 0.6), L = []; for (let i = 0; i <= 8; i++) L.push(pt(lerp(a, z, i / 8))); return fit(L, V(-0.75, 0.55, 0.85), 0.62); }
    const L = []; for (let i = 0; i <= 24; i++) L.push(pt(R.nm * i / 24)); const O = MAP.O; if (S.show === 'story') L.push(V(APD.HAJ.p.x, 0, APD.HAJ.p.z)); else for (let i = 0; i <= 12; i++) L.push(mapPt(O, O.nm * i / 12, 0)); return fit(L, V(0.1, 1, 0.82), 0.86);
  }
  if (sc === 'prep') {
    if (S.what === 'pins') { if (id === 'gearM') return P(acPt(0.3, 1.45, -3.7), V(3.1, 0.12, -4.3)); if (id === 'gearN') return P(acPt(16.8, 1.25, -0.2), V(2.6, 0.35, -3.6)); return P(acPt(5, 2.6, 0), V(24, 9, -44)); }
    const e = J7[S.dead - 1] || { x: 1.5, y: 3.8, z: -21 }, p = jPt(e.x + 1.4, e.y, e.z); return id === 'engS' ? P(p.add(V(-2.6, 0, 0)), V(3, 1.6, -17)) : P(p, V(11.5, 1.2, -6.2));
  }
  const c = (sc === 'gd' ? craft : jumbo).position.clone(); if (sc === 'gd') { if (id === 'chase') return P(c.add(V(4, 3, 0)), V(-52, 13, 24)); if (id === 'way') { const g = Math.max(120, pathH(0, 8000) - pathH(1, 8000)); return P(MID.position.clone().add(V(g * 0.2, 0, 0)), V(g * 0.8, g * 0.25 + 12, g * 2.6)); } return P(c.add(V(2, 5, 0)), V(16, 5, 66)); }
  if (id === 'top') return P(c.add(V(12, 0, 0)), V(-0.1, 175, 0.01)); if (id === 'chase') return P(c.add(V(4, 6, 0)), V(-100, 32, 0.1)); if (id === 'side') return P(c.add(V(2, 6, 0)), V(26, 12, 108));
  return P(c.add(V(4, 5, 0)), V(94, 15, -36));
}
let tw = null;
function go(id, instant) {
  if (!VLIST[vkey(S.scene)].includes(id)) id = VLIST[vkey(S.scene)][0]; const jumpTo = instant || CUSTOM(id) || CUSTOM(S.view); S.view = id;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg_ = $('#camSeg'), a = sg_.querySelector(`[data-v=${id}]`); if (a) sg_.scrollLeft = a.offsetLeft - (sg_.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); } const mp = S.scene === 'map', pr = S.scene === 'prep';
  controls.minDistance = mp ? 4 : pr ? 2.5 : 8; controls.maxDistance = mp ? 420 : pr ? 200 : 14000; controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI * (mp ? 0.47 : 0.495); controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; ownCam(); return; }
  const c = camPose(id);
  if (jumpTo || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; placeAll(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
// Blick aus dem linken Sitz der 747
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function ownCam() { camera.position.copy(jPt(31.5, 10.0, -0.55)); Q1.setFromAxisAngle(EX, -(phone() ? 8 : 6) * DEG); camera.quaternion.copy(jumbo.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); }

/* ---------- Bedienung ---------- */
$$('.pick [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#m7Sl').addEventListener('input', e => act('m7:' + e.target.value)); $('#wSl').addEventListener('input', e => act('wind:' + e.target.value)); $('#m3Sl').addEventListener('input', e => act('m3:' + e.target.value));
$('#newBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); });
const hold = $('#holdSl'); function setHold(v) { hold.value = v; LV.hv = v / 100; setOut('#holdOut', Math.round(v) + ' %'); } hold.addEventListener('input', () => setHold(+hold.value));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.scene === 'live') { if (LV.done) act('new:1'); else S.play = !S.play; syncUi(); return; } if (S.scene === 'prep') return; if (!S.play && S.t >= RUN.T - 0.05) setTime(startT()); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 2, 2: 4, 4: 0.25, 0.25: 0.5, 0.5: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (S.scene === 'live' && !LV.done && (k === 'arrowdown' || k === 'arrowup')) { setHold(clamp(+hold.value + (k === 'arrowup' ? 3 : -3), 0, 100)); e.preventDefault(); return; } if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (k === ' ') { togglePlay(); e.preventDefault(); } });
const drillUi = () => { const lv = S.scene === 'live'; $('#holdBox').hidden = !lv || LV.done; $('#drill').hidden = !lv || !LV.done; if (lv) setOut('#holdLbl', 'Engine ' + (5 - LV.c.dead)); };
function syncUi() {
  $$('.ar-side .pick [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g)))); $('#lblBtn').checked = S.labels; const ae = document.activeElement, sl = (id, v) => { if (ae !== $(id)) $(id).value = v; }; sl('#m7Sl', S.m7); sl('#wSl', S.wind); sl('#m3Sl', S.m3);
  setOut('#m7Out', S.m7 + ' t'); setOut('#m3Out', S.m3 + ' t'); setOut('#wOut', S.wind ? Math.abs(S.wind) + ' kt from the ' + (S.wind > 0 ? 'dead' : 'good') + ' side' : 'calm'); if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  $$('[data-n]').forEach(e => { const k = e.dataset.n; setOut(e, k === 'd' || k === 'a' ? FY.RT[S.from][k].n : ''); }); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); drillUi(); setOut('#hudT', S.scene === 'map' ? (S.show === 'story' ? 'Airbus A310, 2000' : S.ac === 'b3' ? 'Boeing 747-8, three engines' : 'Airbus A321neo, gear ' + (S.ac === 'up' ? 'up' : 'down')) : jet3() ? 'Airbus A321neo' : 'Boeing 747-8'); changed();
}
function buildInfo() {
  const sp = [['Ferry flight', 'moves the aircraft, without passengers or freight'], ['Permit to fly', 'EU Part 21, Subpart P. First the flight conditions, then the permit'], ['One engine dead', '14 CFR 91.611: approved in the manual, minimum crew, dry runway, distance to 35 ft times 1.15'], ['Climb', '1.2 % with two engines dead on one side'], ['Thrust', 'balanced engines first, the lone engine with the speed'], ['VMCG', 'the rudder alone holds full thrust from here'], ['Crosswind', 'worst from the side of the dead engine'], ['Gear down', 'A320 family: 280 kt or Mach 0.67, about FL250, almost double fuel per mile'], ['Mass', 'lower, so that the climb on one engine remains'], ['Terrain', 'the height after an engine failure decides the route'], ['Foreign States', 'Chicago Convention, Article 40: permission of each State entered']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
let shX = 0; const hudW = () => { const h = $('#hud'); return S.view !== 'pilot' && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : 0.4) : 0; };
function shift(dt) { const to = S.scene === 'map' || S.view === 'way' ? 0 : hudW(), w = stage.clientWidth, h = stage.clientHeight; if (Math.abs(to - shX) < 0.5) return; shX = dt ? shX + (to - shX) * Math.min(1, dt * 5) : to; if (shX < 1) camera.clearViewOffset(); else camera.setViewOffset(w, h, shX, phone() ? -shX * 0.75 : 0, w, h); dirty = true; }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); shX = 0; shift(0); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
function fitView() { resize(); const a = camera.aspect; if (RUN && Math.abs(a - lastAsp) > 0.05 && !tw && !CUSTOM(S.view)) go(S.view, true); lastAsp = a; }
window.addEventListener('resize', fitView);
new MutationObserver(() => { applyTheme(); placeAll(0); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); placeAll(0); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('to')) toPanel(); if (vis('gd')) gdPanel(); if (vis('map')) mapPanel(); if (vis('live')) livePanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0), follow = () => S.scene === 'map' ? (S.view === 'chaseM' ? MJET : null) : S.view === 'way' ? MID : jet3() ? craft : jumbo;
function step(now, dt) {
  const run = S.play ? dt : 0, sc = S.scene, mp = sc === 'map', F0 = follow(); shift(dt); if (F0) _b.copy(F0.position);
  if (S.play) { if (sc === 'live') stepLive(dt); else if (sc !== 'prep') { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } } }
  FLOW.value = (FLOW.value + dt) % 1000; if (S.play) dirty = true; if (dirty || S.play) placeAll(run); _d.set(0, 0, 0); if (F0) _d.copy(F0.position).sub(_b);
  for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 0.8); f.a += run * f.w * 9; f.set(f.a); } spin7(run); if (!mp) acLights(now / 1000); if (S.play || tw) dirty = true; const delta = _d;
  if (CUSTOM(S.view)) ownCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; for (const v of [tw.p0, tw.p1, tw.t0, tw.t1]) v.add(delta); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (!mp && camera.position.y < 0.7) camera.position.y = 0.7; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : mp ? clamp(dist * 0.05, 0.1, 5) : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (sc !== 'live') { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(mp ? MS : scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
let halt = false;
function tick(now) { requestAnimationFrame(tick); if (halt) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); loadSet({}); setScene('to', 'front');
Rahmen.init({ onTab: n => { const d = DEF[n]; if (d && S.scene !== n) { loadSet(d[1]); setScene(n, d[0]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.FERRY = { S, FY, LV, go, act, openLesson, setScene, setTime, syncUi, setHold, camera, controls, lessonItems, LESSONS, renderer, scene, MS, step, run: () => RUN, cur: () => cur, map: () => MAP, hold: v => { halt = v; }, isActive, J7, VLIST, vkey };
