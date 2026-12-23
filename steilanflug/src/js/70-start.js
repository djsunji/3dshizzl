// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
// Szene wechseln: app gerechneter Anflug, calc Ort und Gleitwege, fly selber landen
function setScene(sc, view) {
  S.scene = sc; tw = null; if (sc === 'app') { recompute(); S.t = startT(); } if (sc === 'fly') flyReset();
  $('#timebar').hidden = sc !== 'app'; $('#hand').hidden = sc !== 'fly'; stage.classList.toggle('ar-has-time', sc === 'app'); stage.classList.toggle('flying', sc === 'fly'); S.view = view; BRIGHT.s.value = 1; buildViews(); placeAll(); go(view, true); changed();
}

/* ---------- Kameras ---------- */
const VW = { calc: ['Glide path', 'Path'], city: ['Canary Wharf', 'City'], end: ['Along the path', 'Along'], map: ['Map', 'Map'], field: ['Airport', 'Airport'], tdz: ['Double lights', 'Lights'], eye: ['PAPI', 'PAPI'], apron: ['Apron', 'Apron'], chase: ['Behind', 'Behind'], pilot: ['Pilot’s view', 'Pilot'], side: ['From the side', 'Side'], wing: ['Wing', 'Wing'], gear: ['At the wheels', 'Wheels'], tail: ['At the tail', 'Tail'], over: ['Overview', 'All'] };
const viewList = () => ({ calc: ['calc', 'city', 'end', 'map', 'field', 'tdz', 'eye', 'apron'], fly: ['pilot', 'chase', 'side'], app: ['chase', 'pilot', 'side', 'wing', 'gear', 'tail', 'tdz', 'over'] })[S.scene];
function buildViews() {
  const seg = $('#camSeg'), L = viewList(), k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const FIX = /^(calc|city|end|map|field|tdz|apron|over)$/, CUSTOM = v => v === 'pilot' || v === 'eye';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.15 : 1, 1.35 / asp), k = sgR(), W = (x, y, z) => V(wX(x), y, k * z), O = (x, y, z) => V(k * x, y, k * z), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = craft.position.clone();
  if (id === 'map') return P(V(-2300, 0, 0), V(0, 7600, 600)); if (id === 'field') return P(V(640, 0, 20), V(-900, 620, 1150)); if (id === 'apron') return phone() ? P(V(172, 4, 116), V(-36, 13, -48)) : P(V(168, 0, 112), V(-52, 27, -98));
  if (id === 'city') return S.rwy === '09' ? P(V(-3950, 330, 60), V(1000, 440, 1750)) : P(W(-2600, 170, 0), O(900, 300, 1500)); if (id === 'end') return P(W(-3300, 250, 0), O(-1900, 420, 420));
  if (id === 'calc') return P(W(-1200, 200, 0), O(-200, 170, 1650)); if (id === 'tdz') return S.scene === 'app' ? P(W(338, 3, 2), O(92, 6, 38)) : P(W(210, 0, 0), O(-250, 105, 175)); if (id === 'over') return P(W(560, 90, 0), O(-560, 560, 1350));
  if (id === 'chase') return P(c.add(O(14, 3, 0)), O(-70, 14, 12)); if (id === 'wing') return P(c.add(O(-1.5, 2.6, 6.5)), O(-9, 11.5, 5)); if (id === 'tail') return P(c.add(O(-9, 3, 0)), O(-9, 0.6, 24)); if (id === 'gear') return P(c.add(O(0.5, 1.8, 0)), O(-13, 1.0, 20)); return P(c.add(O(0, 4, 0)), O(6, 6, 74));
}
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view) || FIX.test(id) !== FIX.test(S.view) || id === 'map' || S.view === 'map'; S.view = id; BRIGHT.s.value = 1;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : id === 'eye' ? (phone() ? 9 : 8) : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  const lim = id === 'map' ? [900, 16000] : FIX.test(id) ? [40, 9000] : [6, 1500]; controls.minDistance = lim[0]; controls.maxDistance = lim[1]; controls.maxPolarAngle = Math.PI * 0.497; controls.enabled = !CUSTOM(id); placeAll(); if (CUSTOM(id)) { tw = null; ownCam(); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900, follow: !FIX.test(id) };
}
// Blick aus dem linken Sitz, und der Blick auf das PAPI unter einem gewählten Winkel
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function ownCam() {
  if (S.view === 'eye') { BRIGHT.s.value = phone() ? 1.5 : 3; const d = 1000, a = S.eye * DEG, x = PAPX - d; camera.position.set(wX(x), 0.6 + d * Math.tan(a), 0); controls.target.set(wX(PAPX + 60), 0, 0); camera.up.set(0, 1, 0); camera.lookAt(controls.target); return; }
  camera.position.copy(acPt(EYE.x, EYE.y, EYE.z)); Q1.setFromAxisAngle(EX, -(phone() ? 6.5 : 5) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(sgR() * 100, -4, 0));
}

/* ---------- Bedienung ---------- */
$$('.pick [data-g], .ar-seg [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#cgSl').addEventListener('input', e => act('ang:' + e.target.value)); $('#gsSl').addEventListener('input', e => act('gs:' + e.target.value));
$('#hwSl').addEventListener('input', e => { setOut('#hwOut', hwTxt(+e.target.value)); }); $('#hwSl').addEventListener('change', e => act('wind:' + e.target.value));
$('#idleBtn').addEventListener('click', () => { if (!FLY.toga) FLY.idle = true; syncUi(); }); $('#togaBtn').addEventListener('click', () => { if (!FLY.s || FLY.s.rev < 0.05) { FLY.toga = true; FLY.idle = false; } syncUi(); }); $('#againBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); });
const hwTxt = v => v ? `${Math.abs(v)} kt ${v > 0 ? 'headwind' : 'tailwind'}` : 'calm';
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.scene === 'app' && !S.play && S.t >= RUN.T - 0.05) setTime(startT()); if (S.scene === 'fly' && FLY.res) { act('new:1'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 4, 4: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { const k = e.key.toLowerCase(), tn = e.target.tagName; if ((/INPUT|TEXTAREA|SELECT/.test(tn) && e.target.type !== 'range') || (tn === 'BUTTON' && k === ' ')) return; if (e.ctrlKey || e.metaKey || e.altKey) return; if (k === ' ') { togglePlay(); e.preventDefault(); } if (S.scene === 'fly' && k === 'i') $('#idleBtn').click(); if (S.scene === 'fly' && k === 't') $('#togaBtn').click(); });
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g))));
  $('#lblBtn').checked = S.labels; for (const [i, k] of [['#cgSl', 'cg'], ['#gsSl', 'cgs'], ['#hwSl', 'head']]) if (document.activeElement !== $(i) || +$(i).value !== S[k]) $(i).value = S[k];
  setOut('#cgOut', S.cg + '°'); setOut('#gsOut', S.cgs + ' kt'); setOut('#hwOut', hwTxt(S.head));
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#idleBtn').classList.toggle('on', FLY.idle); $('#togaBtn').classList.toggle('on', FLY.toga); $('#hand').classList.toggle('done', !!FLY.res);
  setOut('#hudT', S.view === 'eye' ? 'PAPI at London City' : S.scene === 'calc' && /^(field|map|apron)$/.test(S.view) ? 'London City (EGLC)' : 'E195-E2, runway ' + S.rwy); changed();
}
function buildInfo() {
  const sp = [['Runway 09/27', '1,508 × 30 m, landing distance available 1,319 m'], ['Glide path and PAPI', '5.5°; before the runway was extended in 1992 it was 7.5°'], ['Double white lights', '360 m behind the threshold: end of the touchdown zone'], ['EMAS', 'at both ends since 2023'], ['Steep approach', 'glide slope 4.5° or more; screen height below 60 ft, at least 35 ft (CAT.POL.A.245)'], ['Certification', 'CS-25 Appendix Q: 2° steeper and 5 kt slower shown in tests, touchdown at 6 ft/s or less, tailwind 5 kt unless more is shown'], ['Landing gear', '10 ft/s (600 ft/min) at the design landing weight'], ['Approved types', 'E190, E190-E2, E195-E2, A220-100, ATR 42/72, Dash 8-400; also Saab 2000, Do 328, E170'], ['Not approved', 'A320neo, A220-300'], ['Approach climb', 'one engine out: 2.1 % twin, 2.4 % three, 2.7 % four engines'], ['Landing distance', 'jet 60 %, turboprop 70 % of the LDA; wet × 1.15'], ['4.49° approach', 'proposed for the A320neo, sent to the CAA on 30 July 2026, no decision known in December 2026']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
// Das Motiv rückt nach links, solange die Wertekarte rechts oben im Bild liegt
let shX = 0; const hudW = () => { const h = $('#hud'); return !CUSTOM(S.view) && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : 0.4) : 0; };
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
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('app')) appPanel(); if (vis('fly')) flyPanel(); if (vis('calc')) calcPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(), _d = V();
function step(now, dt) {
  shift(dt);
  if (S.scene === 'app' && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  if (S.scene === 'fly') { stickStep(dt); ST.x = 0; if (S.play) flyStep(dt); stickUi(); }
  _b.copy(craft.position); if (dirty || S.play) placeAll(); acLights(now / 1000); if (S.play || tw) dirty = true; const delta = _d.copy(craft.position).sub(_b);
  if (CUSTOM(S.view)) ownCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (!FIX.test(S.view) && delta.lengthSq() > 0) { if (/^(tail|gear)$/.test(S.view)) delta.y = nearY(craft.position.y) - nearY(_b.y); camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (camera.position.y < 0.7) camera.position.y = 0.7; }
  const dist = camera.position.distanceTo(controls.target), nr = S.view === 'pilot' ? 0.8 : S.view === 'eye' ? 20 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (S.scene === 'app') { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; if (S.play) terrU.uNT.value += dt;
  papiColours(); if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Nahe Kameras gehen dicht über der Piste nur halb mit: so sieht man das Flugzeug steigen und sinken
function nearY(h) { return h < 3 ? h * 0.4 : h - 1.8; }
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); S.from = 'start'; S.h0 = 700; setScene('app', 'chase');
const TABS = { app: ['app', 'chase', {}], fly: ['fly', 'pilot', {}], calc: ['calc', 'calc', {}] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && S.scene !== d[0]) { const r = S.rwy; loadSet(d[2]); S.rwy = r; setScene(d[0], d[1]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 9000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.STA = { S, SA, FLY, ST, go, act, isActive, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, E195, step, run: () => RUN, cur: () => cur, left: () => texLeft, hold: v => { hold = v; } };
