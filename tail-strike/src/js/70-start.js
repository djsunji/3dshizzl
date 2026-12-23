// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (running()) { recompute(); S.t = startT(); } if (sc === 'fly') flyReset();
  $('#timebar').hidden = !running(); $('#hand').hidden = sc !== 'fly'; stage.classList.toggle('ar-has-time', running()); stage.classList.toggle('flying', sc === 'fly'); buildViews(); placeAll(0); go(view, true); changed();
}

/* ---------- Kameras ---------- */
const VW = { side: ['From the side', 'Side'], tail: ['At the tail', 'Tail'], gear: ['At the wheels', 'Wheels'], chase: ['Behind', 'Behind'], pilot: ['Pilot’s view', 'Pilot'], seq: ['Sequence', 'Sequence'], gside: ['From the side', 'Side'], gtail: ['At the tail', 'Tail'], inside: ['Inside the tail', 'Inside'], fleet: ['Compare', 'Compare'] };
const VLIST = { to: ['side', 'tail', 'chase', 'pilot', 'seq'], land: ['side', 'tail', 'gear', 'chase', 'pilot', 'seq'], fly: ['side', 'tail', 'chase', 'pilot'], geo: ['gside', 'gtail', 'inside', 'fleet'] }, viewList = () => VLIST[S.scene];
function buildViews() {
  const seg = $('#camSeg'), L = viewList(), k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const FIX = /^(seq|gside|gtail|inside|fleet)$/, CUSTOM = v => v === 'pilot';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.15 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = craft.position.clone(), X = PARK.x;
  if (id === 'gside') return P(V(X - 1, 8, 0), V(0, -1.5, -70)); if (id === 'gtail') return P(V(X - 8, 2.4, 0), V(-9, 0.4, -19)); if (id === 'inside') return P(V(X - 13, 3, 0), V(-7, 8.5, -17)); if (id === 'fleet') return P(V(X - 3, 7, 0), V(0, 9, -132 * Math.max(1, 1.5 / asp)), 1);
  if (id === 'seq') { const w = SEQ.wide * 1.06; return P(V(SEQ.mid, 6, 0), V(0, 16, w / (2 * Math.tan(25 * DEG) * asp)), 1); } c.y = Math.max(c.y, 0);
  if (id === 'chase') return P(c.add(V(8, 3, 0)), V(-62, 9, -16)); if (id === 'tail') return P(c.add(V(-9, 2.6, 0)), V(-9, 0.3, -21)); if (id === 'gear') return P(c.add(V(1, 1.9, 0)), V(-15, 0.5, -21)); return P(c.add(V(0, 8.5, 0)), V(4, 0.5, -74));
}
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view) || FIX.test(id) !== FIX.test(S.view) || id === 'seq' || id === 'fleet' || S.view === 'fleet'; S.view = id; if (id === 'seq') seqBuild(RUN); if (id === 'fleet') fleetBuild();
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  $('#hud').classList.toggle('off', id === 'fleet'); const fv = id === 'pilot' || id === 'seq' ? 50 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  controls.minDistance = 6; controls.maxDistance = id === 'seq' ? 2500 : 700; controls.maxPolarAngle = Math.PI * 0.497; controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; pilotCam(); return; }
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
$('#piSl').addEventListener('input', e => { S.pitch = +e.target.value; syncUi(); });
$('#idleBtn').addEventListener('click', () => { if (!FLY.toga) FLY.idle = true; syncUi(); }); $('#togaBtn').addEventListener('click', () => { if (FLY.s && FLY.s.rev < 0.05) { FLY.toga = true; FLY.idle = false; } syncUi(); }); $('#againBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (running() && !S.play && S.t >= RUN.T - 0.05) setTime(startT()); if (S.scene === 'fly' && FLY.res) { act('new:1'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (k === ' ') { togglePlay(); e.preventDefault(); } if (S.scene === 'fly' && S.mode === 'bounce') { if (k === 'i') $('#idleBtn').click(); if (k === 't') $('#togaBtn').click(); } });
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g)))); $('#lblBtn').checked = S.labels;
  { const a = LDC[S.ld].a; $('#afterBox').hidden = !a; if (a) $$('#afterBox [data-g]').forEach(b => { b.hidden = !a.includes(b.dataset.g.slice(6)); }); }
  if (document.activeElement !== $('#piSl')) $('#piSl').value = S.pitch; setOut('#piOut', S.pitch.toFixed(1) + '°');
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#stick').classList.add('pitch'); $('#idleBtn').hidden = $('#togaBtn').hidden = S.mode === 'rot'; $('#idleBtn').classList.toggle('on', FLY.idle); $('#togaBtn').classList.toggle('on', FLY.toga); $('#hand').classList.toggle('done', !!FLY.res);
  setOut('#hudT', S.scene === 'to' ? TOC[S.to].n : S.scene === 'land' ? LDC[S.ld].n : 'Airbus A321neo'); changed();
}
function buildInfo() {
  const sp = [['A321 pitch limit', `${PMAX.toFixed(1)}° with compressed, ${PEXT.toFixed(1)}° with extended shock absorbers`], ['A320 pitch limit', '11.7° compressed, 13.5° extended'], ['Rotation', 'at V<sub>R</sub>, one smooth pull, about 3° per second; lift-off after 4 to 5 s at about 10° (A320 family)'], ['Causes at take-off', 'wrong speed, too fast a rotation, trim or centre of gravity wrong, gusts and wind shear'], ['Causes at landing', 'speed too low, holding off, bounce, stick kept back after touchdown'], ['Callout', '«Pitch» above 7.5° at landing on the A321'], ['Light bounce', 'hold the pitch, thrust idle, land'], ['High bounce', 'hold the pitch, TOGA, go around'], ['Never', 'push the nose down or pull to soften the second touchdown'], ['Go-around near the ground', 'accept a second touch, rotate only at V<sub>APP</sub> or more, then flaps and gear'], ['No more go-around', 'once reverse thrust is selected'], ['After a tail strike in flight', 'land as soon as possible, stay low (FL100 or the minimum safe altitude), do not pressurise; follow the checklist'], ['On the ground', 'technical log, inspection before the next flight, tell ATC so that the runway is checked']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
// Das Motiv rückt nach links, solange die Wertekarte rechts oben im Bild liegt
let shX = 0; const hudW = () => { const h = $('#hud'); return !/^(pilot|seq|fleet)$/.test(S.view) && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : 0.4) : 0; };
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
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('to')) runPanel('to'); if (vis('land')) runPanel('land'); if (vis('fly')) flyPanel(); if (vis('geo')) geoPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0);
function step(now, dt) {
  const run = S.play ? dt : 0; shift(dt);
  if (running() && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  if (S.scene === 'fly') { stickStep(dt); ST.x = 0; if (S.play) flyStep(dt); stickUi(); }
  _b.copy(craft.position); if (dirty || S.play) placeAll(run);
  for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 1.2); f.a += run * f.w * 9; f.set(f.a); }
  acLights(now / 1000); if (S.play || tw) dirty = true; const delta = _d.copy(craft.position).sub(_b);
  if (CUSTOM(S.view)) pilotCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (!FIX.test(S.view) && delta.lengthSq() > 0) { if (/^(tail|gear)$/.test(S.view)) delta.y = nearY(craft.position.y) - nearY(_b.y); camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (camera.position.y < 0.7) camera.position.y = 0.7; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (running()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Nahe Kameras gehen dicht über der Piste nur halb mit: so sieht man das Flugzeug steigen und sinken
function nearY(h) { return h < 3 ? h * 0.4 : h - 1.8; }
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); setScene('land', 'side');
const TABS = { to: ['to', 'side', {}], land: ['land', 'side', { ld: 'light' }], fly: ['fly', 'side', {}], geo: ['geo', 'gside', { pitch: 9.7 }] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && S.scene !== d[0]) { loadSet(d[2]); setScene(d[0], d[1]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.TS = { S, LW, FLY, ST, FLEET, SEQ, INS, go, act, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, cur: () => cur, hold: v => { hold = v; } };
