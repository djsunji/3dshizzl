// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (sc === 'dec') newDrill(); else { recompute(); S.t = startT(); }
  $('#timebar').hidden = sc === 'dec'; $('#drill').hidden = sc !== 'dec'; stage.classList.toggle('ar-has-time', sc !== 'dec'); buildViews(); placeAll(0); go(view, true); changed();
}

/* ---------- Kameras ---------- */
const VW = { map: ['Whole runway', 'Runway'], side: ['From the side', 'Side'], rwyend: ['At the runway end', 'End'], chase: ['Behind', 'Behind'], pilot: ['Pilot’s view', 'Pilot'], top: ['From above', 'Above'], lanes: ['Three runways', 'Runways'] };
const VLIST = { over: ['map', 'side', 'chase', 'pilot', 'rwyend'], veer: ['chase', 'top', 'side', 'pilot'], end: ['rwyend', 'side', 'chase'], cases: ['lanes'], dec: ['pilot', 'side', 'chase', 'map'] };
function buildViews() {
  const seg = $('#camSeg'), L = VLIST[S.scene], k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const FIX = /^(map|rwyend|lanes)$/, CUSTOM = v => v === 'pilot';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.15 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = craft.position.clone(), wide = w => w / (2 * Math.tan(19 * DEG) * asp);
  if (id === 'map') { const d = wide(2750); return P(V(1260, 0, -d * 0.085), V(0, d * 0.62, d * 0.78), 1); }
  if (id === 'lanes') { const d = wide(3700); return P(V(1390, 0, phone() ? -520 : 60), V(0, d * 0.86, d * 0.51), 1); }
  if (id === 'rwyend') { const x = RX.fenceX(endK), k = Math.max(1, 1.25 / asp); return P(V(RW.L + 70, 0, -24), V(x - RW.L + 25, 34 * k, 78 * k), 1); } c.y = Math.max(c.y, 0);
  if (id === 'top') return P(c.add(V(22, 0, -c.z)), V(-28, 150, 0.01)); if (id === 'chase') return P(c.add(V(10, 3, 0)), S.scene === 'veer' ? V(-82, 24, 6) : V(-66, 17, 26));
  return P(c.add(V(8, 5, 0)), S.scene === 'veer' ? V(18, 15, -92) : V(14, 17, 92));
}
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view) || FIX.test(id) || FIX.test(S.view); S.view = id;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : id === 'rwyend' ? 30 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  controls.minDistance = 8; controls.maxDistance = /^(map|lanes)$/.test(id) ? 12000 : 900; controls.maxPolarAngle = Math.PI * 0.49; controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; pilotCam(); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; placeAll(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
// Blick aus dem linken Sitz: dreht mit dem Flugzeug, etwas nach unten geneigt
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function pilotCam() { camera.position.copy(acPt(19.6, DIM.noseY + 1.05, -0.5)); Q1.setFromAxisAngle(EX, -(phone() ? 7 : 5.5) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); }

/* ---------- Bedienung ---------- */
$$('.pick [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#hintBtn').addEventListener('change', () => { act('hint:1'); if (LES) LES.refresh(); });
$('#ekSl').addEventListener('input', e => { act('ekt:' + e.target.value); });
$('#gaBtn').addEventListener('click', () => press('ga')); $('#stopBtn').addEventListener('click', () => press('stop')); $('#newBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.scene === 'dec') { if (DR.done) act('new:1'); else S.play = !S.play; syncUi(); return; } if (!S.play && S.t >= RUN.T - 0.05) setTime(startT()); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 4, 4: 2, 2: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (k === ' ') { togglePlay(); e.preventDefault(); } if (S.scene === 'dec') { if (k === 'g') press('ga'); if (k === 'b') press('stop'); } });
const drillUi = () => { if (S.scene !== 'dec') return; $('#gaBtn').hidden = DR.done || DR.ga !== null; $('#stopBtn').hidden = DR.done || DR.ga !== null; $('#gaBtn').disabled = DR.stop !== null; $('#stopBtn').disabled = DR.stop !== null || !!(cur && cur.air); $('#newBtn').hidden = !DR.done; };
function syncUi() {
  $$('.ar-side .pick [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g)))); $('#lblBtn').checked = S.labels; $('#hintBtn').checked = !!S.hint;
  if (document.activeElement !== $('#ekSl')) $('#ekSl').value = S.ekt; setOut('#ekOut', S.ekt + ' kt'); if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); drillUi(); setOut('#hudT', S.scene === 'cases' ? 'Real accident' : 'Airbus A321neo'); changed();
}
function buildInfo() {
  const sp = [['Runway excursion', 'veer-off or overrun off the runway surface, at take-off or landing'], ['Tailwind', 'first 10 kt: about 21 % more landing distance'], ['Too fast', '10 % more speed: about 20 % more distance'], ['Too high', '10 ft at the threshold: about 60 m'], ['Long flare', 'about 70 m every second'], ['Reserve in flight', 'at least 15 % on the calculated landing distance'], ['Reserve at dispatch', 'factor 1.67 on a dry, 1.92 on a wet runway (jets)'], ['Touchdown zone', 'first third of the runway, 900 m at most'], ['No more go-around', 'once reverse thrust is selected'], ['Runway strip', '60 m past the end, 140 m to each side (instrument runway, code 3 and 4)'], ['RESA', 'from the end of the strip: at least 90 m, recommended 240 m, twice as wide as the runway or more'], ['EMAS', 'crushable bed, usually designed for 70 kt'], ['Sliding sideways', 'reverse idle, brakes released, back to the centreline, then both again'], ['Overrun unavoidable', 'keep maximum reverse and brakes, hold the direction']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
// Das Motiv rückt nach links, solange die Wertekarte rechts oben im Bild liegt
let shX = 0; const hudW = () => { const h = $('#hud'); return !/^(pilot|top)$/.test(S.view) && !FIX.test(S.view) && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : 0.4) : 0; };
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
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('over')) overPanel(); if (vis('veer')) veerPanel(); if (vis('end')) endPanel(); if (vis('dec')) decPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0);
function step(now, dt) {
  const run = S.play ? dt : 0; shift(dt);
  if (S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.scene === 'dec') { drillUi(); if (S.t >= RUN.T) drillOver(); } else if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  _b.copy(craft.position); if (dirty || S.play) placeAll(run);
  for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 1.2); f.a += run * f.w * 9; f.set(f.a); }
  stepVols(now / 1000); acLights(now / 1000); if (S.play || tw) dirty = true; const delta = _d.copy(craft.position).sub(_b); if (S.view === 'top') delta.z = 0;
  if (CUSTOM(S.view)) pilotCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (!FIX.test(S.view) && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (camera.position.y < 0.7) camera.position.y = 0.7; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (S.scene !== 'dec') { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); loadSet({ fl: RX.FK.join('+') }); setScene('over', 'side');
const TABS = { over: ['over', 'map', { fl: RX.FK.join('+') }], veer: ['veer', 'chase', { vfl: 'wind+slip+rev' }], end: ['end', 'rwyend', {}], dec: ['dec', 'pilot', {}] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && S.scene !== d[0] && !(n === 'end' && S.scene === 'cases')) { loadSet(d[2]); setScene(d[0], d[1]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.REX = { S, LW, RX, DR, CH: () => CH, go, act, press, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, cur: () => cur, hold: v => { hold = v; }, isActive };
