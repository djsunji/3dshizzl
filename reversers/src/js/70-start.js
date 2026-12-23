// Start: Szene wählen, Zeit, Kameras, Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (running()) { recompute(); S.t = startT(); } if (sc === 'try') tryReset(); if (sc === 'air') airWarm();
  $('#timebar').hidden = !running(); $('#hand').hidden = sc !== 'try'; stage.classList.toggle('ar-has-time', running()); buildViews(); placeAll(0, true); go(view, true); changed();
}
// Luftstrom beim ersten Öffnen kurz vorrechnen, damit gleich Wirbel da sind
let warm = 0; function airWarm() { setSpoiler(S.ang); angShow = S.ang; airSet(S.ang); if (!warm) { warm = 1; const t = performance.now(); for (let i = 0; i < 240 && performance.now() - t < 1500; i++) airStep(4); } }

/* ---------- Kameras ---------- */
const VW = { side: ['From the side', 'Side'], chase: ['Behind', 'Behind'], top: ['From above', 'Above'], wing: ['At the wing', 'Wing'], eng: ['At the engine', 'Engine'], gear: ['At the wheels', 'Wheels'], pilot: ['Pilot’s view', 'Pilot'], sys: ['At the wing', 'Wing'], front: ['From the front', 'Front'], air: ['Airflow', 'Airflow'], air2: ['From above', 'Above'], cut: ['Cut open', 'Cut'], casc: ['Closer', 'Closer'], whole: ['From outside', 'Outside'], tgt: ['From behind', 'Behind'], tgt2: ['From the side', 'Side'] };
const VLIST = { roll: ['side', 'chase', 'top', 'wing', 'eng', 'gear', 'pilot'], try: ['side', 'chase', 'top', 'wing', 'pilot'], sys: ['sys', 'front', 'gear'], air: ['air', 'air2'], eng: ['cut', 'casc', 'whole'], tgt: ['tgt', 'tgt2'] }, viewList = () => VLIST[S.scene];
function buildViews() {
  const seg = $('#camSeg'), L = viewList(), k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const FIX = /^(sys|front|air|air2|cut|casc|whole|tgt|tgt2)$/, CUSTOM = v => v === 'pilot';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = V(craft.position.x, 0, 0), X = PARK.x;
  if (id === 'air') return P(V(0.75, 2.6, -0.6), V(0.6, 1.0, 10.2)); if (id === 'air2') return P(V(0.7, 2.4, -1.2), V(-3.4, 5.6, 8.6));
  if (id === 'cut') return P(V(0.75, EY, 0), V(-0.9, 0.9, 7.6)); if (id === 'casc') return P(V(1.35, EY + 0.7, 0), V(-1.2, 0.8, 3.6)); if (id === 'whole') return P(V(0.1, EY, 0), V(-4.6, 1.7, 7.0));
  if (id === 'tgt') return P(V(-2.6, 2.1, 4.8), V(-7.6, 2.3, 7.6)); if (id === 'tgt2') return P(V(-1.0, 2.2, 4.8), V(0.4, 1.2, 11.5));
  if (id === 'sys') return P(V(X - 0.5, 3.2, -6.5), V(17, 10, -16)); if (id === 'front') return P(V(X, 4, 0), V(46, 6, -16)); if (S.scene === 'sys') return P(V(X, 1.8, 0), V(19, 1.2, -15));
  if (id === 'chase') return P(c.add(V(4, 3.5, 0)), V(-52, 13, -20)); if (id === 'top') return P(c.add(V(6, 0, 0)), V(-46, 105, -50)); if (id === 'wing') return P(c.add(V(-0.5, 3, -7)), V(15, 9.5, -15)); if (id === 'eng') return P(c.add(V(5.2, 2.0, -5.75)), V(7.5, 1.4, -11)); if (id === 'gear') return P(c.add(V(0.4, 1.9, 0)), V(13, 0.6, -20)); return P(c.add(V(-2, 8.5, 0)), V(9, 9, -78));
}
let tw = null;
function go(id, instant) {
  const jump = instant || CUSTOM(id) || CUSTOM(S.view) || FIX.test(id) !== FIX.test(S.view); S.view = id;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  controls.minDistance = labOn() ? 1.2 : 6; controls.maxDistance = labOn() ? 60 : 700; controls.maxPolarAngle = Math.PI * 0.497; controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; pilotCam(); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900, follow: !FIX.test(id) };
}
// Blick aus dem linken Sitz: dreht mit dem Flugzeug, etwas nach unten geneigt
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function pilotCam() { camera.position.copy(acPt(19.6, DIM.noseY + 1.05, -0.5)); Q1.setFromAxisAngle(EX, -(phone() ? 6.5 : 5) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); }

/* ---------- Bedienung ---------- */
$$('.pick [data-g], .ar-seg [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#frcBtn').addEventListener('change', e => { S.forces = e.target.checked; changed(); });
$('#manBtn').addEventListener('change', e => { act('man:' + (e.target.checked ? 1 : 0)); if (LES) LES.refresh(); }); for (const k of ['gl', 'gr']) $(`#${k}Btn`).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)));
$('#angSl').addEventListener('input', e => { S.ang = +e.target.value; S.play = true; syncUi(); }); for (const id of ['#aktSl', '#ektSl']) $(id).addEventListener('input', e => { S.kt = +e.target.value; S.play = true; syncUi(); });
$$('[data-lev]').forEach(b => b.addEventListener('click', () => setLev(b.dataset.lev))); $('#againBtn').addEventListener('click', () => { act('new:1'); if (LES) LES.refresh(); });
$('#pedSl').addEventListener('input', e => { TRY.ped = +e.target.value; setOut('#pedOut', Math.round(TRY.ped * 100) + ' %'); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (running() && !S.play && S.t >= RUN.T - 0.05) setTime(startT()); if (S.scene === 'try' && TRY.res) { act('new:1'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.5, 0.5: 0.25, 0.25: 2, 2: 1 }[S.rate] || 1; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  const tg = e.target.tagName, k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|SELECT/.test(tg) || (tg === 'INPUT' && e.target.type !== 'range') || (k === ' ' && tg === 'BUTTON')) return; if (k === ' ') { togglePlay(); e.preventDefault(); }
  if (S.scene === 'try') { const l = { i: 'idle', r: 'revi', m: 'revm', t: 'toga' }[k]; if (l) setLev(l); if (k === 'b') { TRY.ped = TRY.ped > 0.5 ? 0 : 1; $('#pedSl').value = TRY.ped; setOut('#pedOut', Math.round(TRY.ped * 100) + ' %'); } }
});
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g)))); $('#lblBtn').checked = S.labels; $('#frcBtn').checked = S.forces; $('#manBtn').checked = !S.cas && S.man === '1'; $('#glBtn').checked = !!S.gl; $('#grBtn').checked = !!S.gr;
  for (const [id, v] of [['#angSl', S.ang], ['#aktSl', S.kt], ['#ektSl', S.kt]]) if (document.activeElement !== $(id)) $(id).value = v;
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#hand').classList.toggle('done', !!TRY.res); $$('[data-lev]').forEach(b => { b.classList.toggle('on', b.dataset.lev === TRY.lev); b.setAttribute('aria-pressed', String(b.dataset.lev === TRY.lev)); }); setOut('#pedOut', Math.round(TRY.ped * 100) + ' %');
  setOut('#hudT', S.scene === 'air' ? 'Wing in the airflow' : S.scene === 'eng' ? 'Cascade reverser' : S.scene === 'tgt' ? 'Target reverser' : S.scene === 'sys' ? 'Spoiler logic' : S.scene === 'try' ? 'Your landing' : S.cas ? CASES[S.cas].n : BR.SURF[S.surf].n + ' runway'); changed();
}
function buildInfo() {
  const sp = [['Ground spoilers', 'full (50°) with both main gears down and levers at idle, or with reverse selected; about 10° with one main gear only (A320 family)'], ['Autobrake LO / MED', '1.7 and 3 m/s², start about 4 and 2 s after the spoilers'], ['Autobrake MAX', 'rejected take-off only (A320 family)'], ['DECEL light', '80 % of the selected deceleration, from all sources'], ['Reverser indication', 'REV amber in transit, green when fully open'], ['Select reverse', 'right after the main wheels touch'], ['Reduce to idle reverse', 'about 70 kt, stow at taxi speed; in an emergency keep it until the aircraft stops'], ['After reverse', 'full-stop landing, no go-around'], ['Callouts', '«Spoilers», «Reverse green», «Decel», «Seventy knots», or «No …»'], ['Dry landing distance', 'certified without reverse; jets may plan with 60 % of the LDA'], ['Wet landing distance', '115 % of the required dry distance'], ['Both levers', 'to idle in the flare, also with one reverser deactivated']];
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
function fitView() { resize(); const a = camera.aspect; if ((RUN || labOn()) && Math.abs(a - lastAsp) > 0.05 && !tw && !CUSTOM(S.view)) go(S.view, true); lastAsp = a; }
window.addEventListener('resize', fitView);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('roll')) rollPanel(); if (vis('sys')) sysPanel(); if (vis('eng')) engPanel(); if (vis('try')) tryPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _d = V(0, 0, 0);
function step(now, dt) {
  const run = S.play ? dt : 0, live = S.play && !(S.scene === 'try' && TRY.res); shift(dt);
  if (running() && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  if (S.scene === 'try' && S.play) tryStep(dt); if (S.scene === 'air' && S.play) airStep(Math.round(budget));
  _b.copy(craft.position); if (dirty || live) placeAll(run);
  if (!labOn()) { for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 1.2); f.a += run * f.w * 9; f.set(f.a); } acLights(now / 1000); }
  if (S.play || tw) dirty = true; const delta = _d.copy(craft.position).sub(_b); delta.y = 0;
  if (CUSTOM(S.view)) pilotCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (!FIX.test(S.view) && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; const lo = labOn() ? 0.25 : 0.7; if (camera.position.y < lo) camera.position.y = lo; }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : labOn() ? 0.1 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (running()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(labOn() ? lab : scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); setScene('roll', 'side');
const TABS = { roll: ['roll', 'side', {}], sys: ['sys', 'sys', {}, 'air'], eng: ['eng', 'cut', { kt: 120 }, 'tgt'], try: ['try', 'chase', {}] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && S.scene !== d[0] && S.scene !== d[3]) { loadSet(d[2]); setScene(d[0], d[1]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.REV3D = { S, BR, A321, TRY, CASES, AIR, go, act, openLesson, setScene, setTime, setLev, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, lab, craft, step, airStep, run: () => RUN, cur: () => cur, hold: v => { hold = v; } };
