// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (sc === 'live') newLive(); else { recompute(); S.t = startT(); } const tm = sc !== 'live' && sc !== 'rest';
  $('#timebar').hidden = !tm; $('#drill').hidden = sc !== 'live'; stage.classList.toggle('ar-has-time', tm); stage.classList.toggle('live', sc === 'live'); stage.classList.toggle('wheel', sc !== 'land'); buildViews(); placeAll(0); go(view, true); changed();
}

/* ---------- Kameras ---------- */
const VW = { belly: ['From below', 'Below'], legs: ['Main gear', 'Main'], nose: ['Nose gear', 'Nose'], front: ['From the front', 'Front'], side: ['From the side', 'Side'], close: ['At the contact', 'Contact'], chase: ['Behind', 'Behind'], pilot: ['Pilot’s view', 'Pilot'], tower: ['From the tower', 'Tower'], glass: ['Binoculars', 'Zoom'], restL: ['Left side', 'Left'], restR: ['Right side', 'Right'], door: ['At the slide', 'Slide'] };
const VLIST = { gear: ['belly', 'legs', 'nose'], pass: ['tower', 'glass'], land: ['front', 'close', 'side', 'chase', 'pilot'], rest: ['restL', 'restR', 'front', 'door'], live: ['front', 'chase', 'side', 'pilot'] };
function buildViews() {
  const seg = $('#camSeg'), L = VLIST[S.scene], k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const TOWER = V(1640, 41.5, RW.twZ - 245), CUSTOM = v => /^(pilot|tower|glass)$/.test(v);
const camSide = () => AG.side(S.gear) || -1;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.35 / asp), P = (t, o) => ({ t, p: t.clone().add(o.multiplyScalar(f)) }), c = craft.position.clone(), s = camSide(), sc = S.scene;
  if (sc === 'gear') { if (id === 'nose') return P(c.add(V(16.6, 1.1, 0)), V(4.6, -2.0, -8.4)); if (id === 'legs') return P(c.add(V(0.6, 1.2, 0)), V(9.5, -3.6, -12.5)); return P(c.add(V(6.5, 1.4, 0)), V(9, -12.5, -23)); }
  c.y = Math.max(0, c.y);
  if (id === 'restL' || id === 'restR') { const q = id === 'restL' ? -1 : 1; return P(c.add(V(3, 3.2, 0)), V(14, 10, q * 57)); }
  if (id === 'door') { const q = S.evac === 'fire' ? -fireSide() : -1; return P(c.add(V(15.6, 2, 3.4 * q)), V(12, 3.4, 14 * q)); }
  if (id === 'close') { const n = AG.isNose(S.gear); if (n) return P(c.add(V(12.5, 1.4, 0)), V(13, 1.6, 17 * s)); if (AG.both(S.gear)) return P(c.add(V(2, 1.6, 0)), V(16, 2.6, 23 * s)); return P(c.add(V(4.5, 1.6, 4.6 * s)), V(13.5, 1.9, 12 * s)); }
  if (id === 'chase') return P(c.add(V(6, 3, 0)), V(-47, 13, 15 * s)); if (id === 'side') return P(c.add(V(2, 4, 0)), V(3, 7, 58 * s));
  return P(c.add(V(2, 3, 0)), AG.isNose(S.gear) ? V(44, 8, 36 * s) : V(49, 6.5, 12 * s));
}
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view); S.view = id;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : id === 'glass' ? 6.5 : id === 'tower' ? 34 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  const gr = S.scene === 'gear'; controls.minDistance = 6; controls.maxDistance = gr ? 120 : 900; controls.minPolarAngle = gr ? 0.35 : 0; controls.maxPolarAngle = Math.PI * (gr ? 0.93 : 0.49); controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; ownCam(); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; placeAll(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
// Blick aus dem linken Sitz oder von der Turmkanzel
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function ownCam() {
  if (S.view === 'pilot') { camera.position.copy(acPt(19.6, DIM.noseY + 1.05, -0.5)); Q1.setFromAxisAngle(EX, -(phone() ? 7 : 5.5) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); return; }
  camera.position.copy(TOWER); camera.position.z += 8; controls.target.copy(acPt(5, 2.4, 0)); camera.up.set(0, 1, 0); camera.lookAt(controls.target);
}

/* ---------- Bedienung ---------- */
$$('.pick [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#fuSl').addEventListener('input', e => { act('fuel:' + e.target.value); });
$('#offBtn').addEventListener('click', liveOff); $('#newBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); });
const hold = $('#holdSl'); function setHold(v) { hold.value = v; LV.hv = v / 100; } hold.addEventListener('input', () => { LV.hv = hold.value / 100; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.scene === 'live') { if (LV.done) act('new:1'); else S.play = !S.play; syncUi(); return; } if (S.scene === 'rest') return; if (!S.play && S.t >= RUN.T - 0.05) setTime(startT()); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 4, 4: 2, 2: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (S.scene === 'live' && !LV.done) { if (k === 'arrowdown' || k === 'arrowup') { setHold(clamp(+hold.value + (k === 'arrowup' ? 4 : -4), 0, 100)); e.preventDefault(); return; } if (k === 'e') { liveOff(); return; } } if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (k === ' ') { togglePlay(); e.preventDefault(); } });
const drillUi = () => { if (S.scene !== 'live') { $('#holdBox').hidden = true; return; } $('#offBtn').hidden = LV.done; $('#offBtn').disabled = !!LV.off; setOut('#offBtn', LV.off ? 'Engines are off' : 'Engines off'); $('#holdBox').hidden = LV.done; $('#newBtn').hidden = !LV.done; setOut('#holdLbl', S.gear === 'nose' ? 'Nose up' : 'Wing up'); };
function syncUi() {
  $$('.ar-side .pick [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g)))); $('#lblBtn').checked = S.labels;
  if (document.activeElement !== $('#fuSl')) $('#fuSl').value = S.fuel; setOut('#fuOut', S.fuel + ' t'); if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); drillUi(); setOut('#hudT', S.scene === 'gear' || S.scene === 'pass' ? 'System display' : AG.GEAR[S.gear].n); changed();
}
function buildInfo() {
  const sp = [['Down and locked', 'one green triangle per leg is enough, two systems check it'], ['Gravity extension', 'crank three turns; doors stay open, no nose wheel steering'], ['Low pass', 'shows whether a leg is down, never whether it is locked'], ['Fuel', 'burn it off, but keep reserves for a second approach'], ['Touch down', 'on all legs that are down'], ['Ground spoilers', 'do not arm: they would drop the wing or the nose'], ['Autobrake', 'do not use'], ['Reverse thrust', 'do not use with an engine near the runway'], ['Engines', 'off before the nacelle or the nose touches, not much earlier'], ['Main gear up', 'hold the wing up with aileron, lower it before the aileron runs out'], ['Nose gear up', 'hold the nose off, brake gently, lower it before the elevator runs out'], ['Crosswind', 'better from the side of the good leg'], ['Foam on the runway', 'no longer recommended'], ['Evacuation', 'only when needed: fire, smoke, fuel leak. Check slide angles']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
// Das Motiv rückt nach links, solange die Wertekarte rechts oben im Bild liegt
let shX = 0; const hudW = () => { const h = $('#hud'); return S.view !== 'pilot' && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : 0.4) : 0; };
function shift(dt) { const to = hudW(), w = stage.clientWidth, h = stage.clientHeight; if (Math.abs(to - shX) < 0.5) return; shX = dt ? shX + (to - shX) * Math.min(1, dt * 5) : to; if (shX < 1) camera.clearViewOffset(); else camera.setViewOffset(w, h, shX, phone() ? -shX * 0.75 : 0, w, h); dirty = true; }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); shX = 0; shift(0); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
function fitView() { resize(); const a = camera.aspect; if (RUN && Math.abs(a - lastAsp) > 0.05 && !tw && !CUSTOM(S.view)) go(S.view, true); lastAsp = a; }
window.addEventListener('resize', fitView);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('gear')) gearPanel(); if (vis('land')) landPanel(); if (vis('rest')) restPanel(); if (vis('live')) livePanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0);
function step(now, dt) {
  const run = S.play ? dt : 0, sc = S.scene; shift(dt);
  if (S.play) { if (sc === 'live') { if (!LV.done) stepLive(dt); } else if (sc !== 'rest') { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } } }
  _b.copy(craft.position); if (dirty || S.play) placeAll(run);
  for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 0.8); f.a += run * f.w * 9; f.set(f.a); }
  stepVols(now / 1000); acLights(now / 1000); if (S.play || tw) dirty = true; const delta = _d.copy(craft.position).sub(_b); 
  if (CUSTOM(S.view)) ownCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (camera.position.y < 0.7) camera.position.y = 0.7; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (sc !== 'live') { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
let halt = false;
function tick(now) { requestAnimationFrame(tick); if (halt) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); loadSet({}); setScene('land', 'front');
const TABS = { gear: ['gear', 'belly', {}], land: ['land', 'front', {}], rest: ['rest', 'restL', { gear: 'left', evac: 'both' }], live: ['live', 'front', {}] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && S.scene !== d[0] && !(n === 'gear' && S.scene === 'pass')) { const keep = d[0] === 'rest' || d[0] === 'land' ? S.gear : null, was = S.scene; loadSet(d[2]); if (keep && (was === 'land' || was === 'rest')) S.gear = keep; setScene(d[0], d[1]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.AGL = { S, LW, AG, LG, LV, go, act, openLesson, setScene, setTime, syncUi, setHold, liveOff, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, cur: () => cur, hold: v => { halt = v; }, isActive };
