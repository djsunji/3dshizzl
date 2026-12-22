// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
// Szene wechseln: wind Windkomponenten, land gerechnete Landung, fly selber landen, geo Abstände
function setScene(sc, view) {
  const old = S.scene; S.scene = sc; tw = null; WOFF.x = WOFF.z = 0; if (sc === 'land') { recompute(); S.t = startT(); } if (sc === 'fly') flyReset();
  $('#timebar').hidden = sc !== 'land'; $('#hand').hidden = sc !== 'fly'; stage.classList.toggle('ar-has-time', sc === 'land'); stage.classList.toggle('flying', sc === 'fly'); buildViews(); placeAll(0); go(view, true); changed(); void old;
}

/* ---------- Kameras ---------- */
const VW = { plan: ['From above', 'Above'], sock: ['Windsock', 'Windsock'], chase: ['Behind', 'Behind'], front: ['From the front', 'Front'], top: ['From above', 'Above'], side: ['From the side', 'Side'], tail: ['At the tail', 'Tail'], gear: ['At the wheels', 'Wheels'], pilot: ['Pilot’s view', 'Pilot'], over: ['Overview', 'All'], back: ['From behind', 'Behind'], gside: ['From the side', 'Side'], gtail: ['At the tail', 'Tail'] };
const viewList = () => ({ wind: ['plan', 'sock'], geo: ['back', 'gside', 'gtail'], fly: ['pilot', 'chase', 'side'], land: ['chase', 'front', 'top', 'side', 'gear', 'tail', 'pilot', 'over'] })[S.scene];
function buildViews() {
  const seg = $('#camSeg'), L = viewList(), k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const FIX = /^(plan|sock|over|back|gside|gtail)$/, CUSTOM = v => v === 'pilot';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.15 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = craft.position.clone();
  if (id === 'plan') return P(V(392, 0, 0), V(-90, 292, 0)); if (id === 'sock') return P(V(151, 6.2, -92), V(-17, 1.2, -14));
  if (id === 'back') return P(V(PARK.x, 4, 0), V(-46, 3, 0)); if (id === 'gside') return P(V(PARK.x - 1, 4.5, 0), V(0, 2, -66)); if (id === 'gtail') return P(V(PARK.x - 9, 2.2, 0), V(-10, 0.6, -15));
  if (id === 'over') return P(V(210, 30, 0), V(-560, 640, -1640)); c.y = Math.max(c.y, 0);
  if (id === 'chase') return P(c.clone().add(V(14, 3, 0)), V(-80, 13, 0)); if (id === 'front') return P(c.clone().add(V(0, 4.6, 0)), V(268, 8, 0)); if (id === 'top') return P(c.clone().add(V(21, 0, 0)), V(-16, 158, 0));
  if (id === 'tail') return P(c.clone().add(V(-9, 2.6, 0)), V(-9, 0.3, -21)); if (id === 'gear') return P(c.clone().add(V(1, 1.9, 0)), V(-15, 0.5, -21)); return P(c.clone().add(V(0, 5, 0)), V(4, 4, -78));
}
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view) || FIX.test(id) !== FIX.test(S.view) || id === 'top' || S.view === 'top' || id === 'front' || S.view === 'front'; S.view = id;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : id === 'front' ? 12 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  const lim = id === 'over' ? [100, 9000] : id === 'front' ? [60, 1200] : id === 'plan' ? [60, 1500] : [6, 700]; controls.minDistance = lim[0]; controls.maxDistance = lim[1]; controls.maxPolarAngle = Math.PI * 0.497; controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; pilotCam(); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900, follow: !FIX.test(id) };
}
// Blick aus dem linken Sitz: dreht mit dem Flugzeug, etwas nach unten geneigt
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function pilotCam() { camera.position.copy(acPt(19.6, DIM.noseY + 1.05, -0.5)); Q1.setFromAxisAngle(EX, -(phone() ? 6.5 : 5) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); }

/* ---------- Bedienung ---------- */
$$('.pick [data-g], .ar-seg [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
sl('#dirSl', v => { S.dir = v; }); sl('#ktSl', v => { S.kt = v; }); sl('#piSl', v => { S.pitch = v; }); sl('#baSl', v => { S.bank = v; });
sl('#cwSl', v => { S.cross = v; setOut('#cwOut', cwTxt(v)); }); $('#cwSl').addEventListener('change', e => act('cross:' + e.target.value)); sl('#fwSl', v => { S.cross = v; }); $('#fwSl').addEventListener('change', e => act('cross:' + e.target.value));
$('#pedSl').addEventListener('input', e => { FLY.ped = +e.target.value / 100; }); $('#idleBtn').addEventListener('click', () => { if (!FLY.toga) FLY.idle = true; syncUi(); }); $('#togaBtn').addEventListener('click', () => { if (!FLY.s || FLY.s.rev < 0.05) { FLY.toga = true; FLY.idle = false; } syncUi(); }); $('#againBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); }); $('#pedMid').addEventListener('click', () => { FLY.ped = 0; $('#pedSl').value = 0; });
const cwTxt = v => v ? `${Math.abs(v)} kt from the ${v > 0 ? 'left' : 'right'}` : 'calm';
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.scene === 'land' && !S.play && S.t >= RUN.T - 0.05) setTime(startT()); if (S.scene === 'fly' && FLY.res) { act('new:1'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 4, 4: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
const PK = {}; document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (k === ' ') { togglePlay(); e.preventDefault(); } if (S.scene === 'fly') { if (k === 'a' || k === 'd') PK[k] = true; if (k === 'i') $('#idleBtn').click(); } }); document.addEventListener('keyup', e => { PK[e.key.toLowerCase()] = false; });
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g))));
  $('#lblBtn').checked = S.labels; for (const [i, k] of [['#dirSl', 'dir'], ['#ktSl', 'kt'], ['#piSl', 'pitch'], ['#baSl', 'bank'], ['#cwSl', 'cross'], ['#fwSl', 'cross']]) if (document.activeElement !== $(i) || +$(i).value !== S[k]) $(i).value = S[k];
  setOut('#dirOut', String(S.dir).padStart(3, '0') + '°'); setOut('#ktOut', S.kt + ' kt'); setOut('#piOut', S.pitch.toFixed(1) + '°'); setOut('#baOut', S.bank.toFixed(1) + '°'); setOut('#cwOut', cwTxt(S.cross)); setOut('#fwOut', cwTxt(S.cross));
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#pedBox').hidden = S.lvl < 2; $('#stick').classList.toggle('pitch', S.lvl < 3); $('#idleBtn').classList.toggle('on', FLY.idle); $('#togaBtn').classList.toggle('on', FLY.toga); $('#hand').classList.toggle('done', !!FLY.res);
  setOut('#hudT', { wind: 'Wind at runway 27', geo: 'Airbus A321neo on the ground' }[S.scene] || 'Airbus A321neo'); changed();
}
function buildInfo() {
  const sp = [['Crosswind', 'wind × sin of the angle; clock code: 15° ¼, 30° ½, 45° ¾, 60° and more all'], ['Demonstrated', 'A320neo family 38 kt with gusts; CS-25 asks for at least 20 kt on a dry runway'], ['Approach speed', 'V<sub>LS</sub> + ⅓ headwind, at least 5, at most 15 kt'], ['Stable at', '1,000 ft in IMC, 500 ft in VMC, otherwise go around'], ['Approach', 'crabbed, wings level'], ['De-crab', 'in the flare: downwind rudder, stick into the wind'], ['Strong wind', 'at touchdown about 5° of crab and 5° of bank at most'], ['Flare', 'about 30 ft; «Retard» at 20 ft; idle at touchdown at the latest'],
    ['A321 tail strike', `${LW.pitchLimit(0).toFixed(1)}° of pitch with compressed gear, about ${LW.pitchLimit(1).toFixed(0)}° extended; A320 11.7° compressed`], ['Callouts', '«Pitch» above 7.5°, «Bank» above 7°, «Sink rate» above 1,000 ft/min'], ['Light bounce', 'hold the pitch, idle, land'], ['High bounce', 'hold the pitch, TOGA, go around'], ['Roll-out', 'rudder for the direction, stick into the wind, nose down without delay'], ['Sliding', 'release the brakes, reverse idle, regain the centreline, brake again'], ['No more go-around', 'once the reversers are selected']];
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
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('wind')) windPanel(); if (vis('land')) landPanel(); if (vis('fly')) flyPanel(); if (vis('geo')) geoPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0);
function step(now, dt) {
  const run = S.play ? dt : 0; shift(dt);
  if (S.scene === 'land' && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  if (S.scene === 'fly') { const kd = (PK.d ? 1 : 0) - (PK.a ? 1 : 0); if (kd && S.lvl > 1) { FLY.ped = clamp(FLY.ped + kd * dt * 1.1, -1, 1); $('#pedSl').value = FLY.ped * 100; } stickStep(dt); if (S.lvl < 3) ST.x = 0; if (S.play) flyStep(dt); stickUi(); }
  _b.copy(craft.position); if (dirty || S.play) placeAll(run);
  for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 1.2); f.a += run * f.w * 9; f.set(f.a); }
  acLights(now / 1000); if (S.play || tw) dirty = true; const delta = _d.copy(craft.position).sub(_b);
  if (CUSTOM(S.view)) pilotCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (!FIX.test(S.view) && delta.lengthSq() > 0) { if (/^(tail|gear)$/.test(S.view)) delta.y = nearY(craft.position.y) - nearY(_b.y); camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (camera.position.y < 0.7) camera.position.y = 0.7; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (S.scene === 'land') { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Nahe Kameras gehen dicht über der Piste nur halb mit: so sieht man das Flugzeug steigen und sinken
function nearY(h) { return h < 3 ? h * 0.4 : h - 1.8; }
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); setScene('land', 'front');
const TABS = { wind: ['wind', 'plan', {}], land: ['land', 'chase', { from: 'flare' }], fly: ['fly', 'pilot', { cross: 15 }], geo: ['geo', 'gside', { pitch: 9.7 }] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && S.scene !== d[0]) { loadSet(d[2]); setScene(d[0], d[1]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.XW = { S, LW, FLY, ST, FANS, go, act, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, cur: () => cur, hold: v => { hold = v; } };
