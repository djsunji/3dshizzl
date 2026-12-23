// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (sc === 'run') { if (S.pr && PR.R) { RUN = PR.R; buildMarks(RUN); } else recompute(); S.t = startT(); } else { S.pr = false; flyReset(); }
  $('#timebar').hidden = !running(); $('#hand').hidden = false; $('#hand').classList.toggle('demo', sc !== 'fly'); stage.classList.toggle('ar-has-time', running()); stage.classList.toggle('flying', sc === 'fly'); buildViews(); placeAll(0); go(VKEEP(view || S.view), true); changed();
}

/* ---------- Kameras ---------- */
const VW = { side: ['From the side', 'Side'], chase: ['Behind', 'Behind'], tail: ['At the tail', 'Tail'], pilot: ['Pilot’s view', 'Pilot'], seq: ['Sequence', 'Sequence'] };
const viewList = () => S.scene === 'fly' ? S.fly === 'roll' ? ['pilot', 'chase'] : ['pilot', 'side', 'chase'] : axisRoll() ? ['chase', 'pilot', 'seq'] : S.pr ? ['side', 'chase', 'tail'] : ['side', 'chase', 'tail', 'pilot', 'seq'];
function buildViews() {
  const seg = $('#camSeg'), L = viewList(), k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const FIX = /^seq$/, CUSTOM = v => v === 'pilot';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.15 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = craft.position.clone(), k = is22() ? 0.5 : 1; c.y = Math.max(c.y, 0) + CY();
  if (id === 'seq') { const w = SEQ.wide * 1.04; return P(V(SEQ.mid, SEQ.y + 5, 0), V(0, SEQ.y > 100 ? -8 : 10, w / (2 * Math.tan(25 * DEG) * asp)), 1); }
  if (id === 'chase') return P(c.add(V(8 * k, 2 * k, 0)), axisRoll() ? V(-84 * k, 9 * k, 0) : V(-78 * k, 14 * k, -34 * k)); if (id === 'tail') return is22() ? P(acPt(-5.6, 1.7, 0).add(V(0, 0.7, -1.8)), V(-9, 2.6, -11.5), Math.max(1, 1.1 / asp)) : P(acPt(-19, 3.9, 0).add(V(0, 2.1, -2.4)), V(-15.5, 1.6, -8.5), Math.max(1, 1.1 / asp)); { const wide = stage.clientWidth > 860, L = 78 * k, hf = Math.tan(19 * DEG) * asp * 2; return P(c.add(V(11 * k, wide ? 0 : 1 * k, 0)), V(4 * k, 5 * k, -Math.max(L / hf / (wide ? 0.72 : 0.97), 88 * k)), 1); }
}
// Bezugspunkt der mitfliegenden Kamera: am Heck geht sie mit dem Heck auf und ab
function camRef(o) { if (S.view !== 'tail') return o.copy(craft.position); craft.updateMatrixWorld(true); return o.copy(acPt(is22() ? -5.6 : -19, CY(), 0)); }
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view) || FIX.test(id) !== FIX.test(S.view); S.view = id; if (id === 'seq') seqBuild(RUN);
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' || id === 'seq' ? 50 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  controls.minDistance = 6; controls.maxDistance = id === 'seq' ? 1600 : 700; controls.maxPolarAngle = Math.PI * (cur && cur.h > 100 ? 0.75 : 0.497); controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; pilotCam(); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900, follow: !FIX.test(id) };
}
// Blick aus dem Cockpit: dreht mit dem Flugzeug, etwas nach unten geneigt
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function pilotCam() { const f = is22(); camera.position.copy(f ? acPt(5.6, 2.8, 0) : acPt(19.6, DIM.noseY + 1.05, -0.5)); Q1.setFromAxisAngle(EX, -(phone() ? 5.5 : 4) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); }

/* ---------- Bedienung ---------- */
$$('.pick [data-g], .ar-seg [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const SL = [['K', 'kSl', 'kOut', v => '×' + v.toFixed(1), 1], ['Td', 'dSl', 'dOut', v => v ? v.toFixed(2) + ' s' : 'none', 0], ['G', 'gSl', 'gOut', v => '×' + v.toFixed(1), 1], ['R', 'rSl', 'rOut', v => v >= 2 ? 'fast enough' : (2 / v).toFixed(1) + ' s from stop to stop', LW.FAST], ['gust', 'uSl', 'uOut', v => v ? ['none', 'very light', 'light', 'light', 'moderate', 'moderate', 'strong', 'strong', 'very strong'][Math.round(v)] : 'none', 5]];
let slT = 0; for (const [k, id, out, f] of SL) $('#' + id).addEventListener('input', e => { let v = +e.target.value; if (k === 'R' && v >= 2) v = LW.FAST; setOut('#' + out, f(v)); clearTimeout(slT); slT = setTimeout(() => { act(k + ':' + v); if (LES) LES.refresh(); }, 140); });
$('#labMap').addEventListener('pointerdown', e => { const c = e.currentTarget, m = c._M, b = c.getBoundingClientRect(); if (!m) return; const d = clamp((e.clientX - b.left - m[0]) / (m[1] - m[0]), 0, 1) * MAP.d, K = clamp((m[2] - (e.clientY - b.top)) / (m[2] - m[3]), 0.06, 1) * MAP.K; S.pr = false; S.react = 'fight'; const roll = RUN && RUN.A === 'ph'; S.cs = roll ? 'roll' : 'ok'; S.o = { Td: Math.round(d * 50) / 50, K: Math.round(K * 10) / 10 }; if (S.scene !== 'run') setScene('run', 'side'); else replay(); S.play = true; syncUi(); });
$('#labChart').addEventListener('pointerdown', e => { const m = e.currentTarget._X; if (!m || !RUN) return; const b = e.currentTarget.getBoundingClientRect(); setTime(clamp((e.clientX - b.left - m[0]) / (m[1] - m[0]), 0, 1) * m[2]); S.play = false; syncUi(); });
$('#againBtn').addEventListener('click', () => { setScene('fly', S.view); S.play = true; syncUi(); if (LES) LES.refresh(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (running() && !S.play && S.t >= RUN.T - 0.05) setTime(startT()); if (S.scene === 'fly' && FLY.res) { act('new:2'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g)))); $('#lblBtn').checked = S.labels;
  const c = S.pr ? {} : baseCfg(); for (const [k, id, out, f, d] of SL) { const v = c[k] === undefined ? d : c[k], e = $('#' + id); if (document.activeElement !== e || !slT) e.value = Math.min(v, +e.max); setOut('#' + out, f(v)); }
  const low = RUN && RUN.task !== 'pitch'; $$('#reactBox [data-g="react:ga"]').forEach(b => { b.hidden = !low; }); $('#reactBox').hidden = is22();
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); const st = $('#stick'); st.classList.toggle('pitch', !axisRoll()); st.classList.toggle('roll', axisRoll()); $('#hand').classList.toggle('done', S.scene === 'fly' && !!FLY.res);
  setOut('#hudT', S.pr ? 'Unknown case' : S.scene === 'fly' ? PLANE[S.ap].n : is22() ? 'F-22A for the YF-22' : 'Airbus A321neo'); changed();
}
function buildInfo() {
  const sp = [['Definition', 'sustained or uncontrollable oscillations that result from the pilot’s efforts to control the aircraft'], ['Other names', 'pilot-involved oscillation, aircraft-pilot coupling (APC)'], ['Phase', 'aircraft about 180° behind the stick'], ['Frequency', 'about 0.3 to 0.8 Hz, one swing in one to three seconds'], ['Category I', 'linear: too much gain, delay or sensitivity'], ['Category II', 'rate or position limiting of the control surfaces'], ['Category III', 'sudden change of the aircraft or of the pilot’s behaviour'], ['Three elements', 'aircraft, pilot, trigger'], ['At height', 'release the controls or freeze them near neutral, then small, slow inputs'], ['Near the ground', 'go around'], ['Pilot monitoring', 'call it out, call for a go-around, take over if needed']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
// Die Wertekarte liegt rechts oben im Bild: im schmalen Bild rückt das Motiv darunter, sonst nach links
let shX = 0, shY = 0;
function shTo() { const h = $('#hud'), w = stage.clientWidth, H = stage.clientHeight; if (!h.offsetWidth || !h.offsetHeight) return [0, 0]; const b = h.offsetTop + h.offsetHeight, v = S.view, wide = w > 860; if (v === 'pilot') return phone() ? [S.scene === 'fly' ? -w * 0.1 : h.offsetWidth * 0.2, -H * 0.16] : [h.offsetWidth * 0.5, 0]; if (v === 'seq') return [0, wide ? 0 : phone() ? -H * 0.2 : -Math.max(0, b + 95 - H / 2)]; if (v === 'side' && !wide) return [0, -Math.max(0, b + (phone() ? 30 : 62) - H / 2)]; return phone() ? [h.offsetWidth * 0.3, -h.offsetWidth * 0.22] : [h.offsetWidth * (wide ? 0.5 : 0.4), 0]; }
function shift(dt) { const [tx, ty] = shTo(), w = stage.clientWidth, h = stage.clientHeight; if (Math.abs(tx - shX) + Math.abs(ty - shY) < 0.5) return; const k = dt ? Math.min(1, dt * 5) : 1; shX += (tx - shX) * k; shY += (ty - shY) * k; if (Math.abs(shX) + Math.abs(shY) < 1) camera.clearViewOffset(); else camera.setViewOffset(w, h, shX, shY, w, h); dirty = true; }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); shX = shY = 0; shift(0); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
function fitView() { resize(); const a = camera.aspect; if (RUN && Math.abs(a - lastAsp) > 0.05 && !tw && !CUSTOM(S.view)) go(S.view, true); lastAsp = a; }
window.addEventListener('resize', fitView);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('lab') && S.scene === 'run') labPanel(); if (vis('fly') && S.scene === 'fly') flyPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0);
function step(now, dt) {
  const run = S.play ? dt : 0; shift(dt);
  if (running() && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  if (S.scene === 'fly') { stickStep(dt); if (S.play) flyStep(dt); } camRef(_b); if (dirty || S.play) placeAll(run); if (running()) { ST.x = axisRoll() ? cur.sx : 0; ST.y = axisRoll() ? 0 : cur.sy; } stickUi();
  for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 1.2); f.a += run * f.w * 9; f.set(f.a); }
  acLights(now / 1000); if (S.play || tw) dirty = true; const delta = camRef(_d).sub(_b);
  if (CUSTOM(S.view)) pilotCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (!FIX.test(S.view) && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (camera.position.y < 0.9) camera.position.y = 0.9; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 60 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (running()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); setScene('run', 'side');
Rahmen.init({ onTab: n => {
  if (n === 'lab' && (S.scene !== 'run' || S.pr)) { const c = S.cs; loadSet({ cs: S.pr ? 'tight' : c }); setScene('run', S.pr ? 'side' : 'side'); S.play = true; }
  if (n === 'fly' && S.scene !== 'fly') { const l = S; loadSet({ fly: l.fly, ap: l.ap }); setScene('fly', 'pilot'); S.play = true; }
  if (n === 'practice') { if (S.scene === 'fly') { loadSet({ cs: 'ok' }); setScene('run', 'side'); } prDraw(); } syncUi(); }, onLayout: fitView });
prDraw(); syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.PIO = { S, LW, FLY, ST, SEQ, PR, F22: () => F22, go, act, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, cur: () => cur, hold: v => { hold = v; } };
