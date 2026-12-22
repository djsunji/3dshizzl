// Start: Zeit, Kameras, Bedienung, Info, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, evBuilt = null;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, RUN.T); changed(); }
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { recompute(); syncUi(); }, 60); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['chase', 'Behind', 'Behind'], ['end', 'Runway end', 'End'], ['mast', 'Mast', 'Mast'], ['limits', 'Limits', 'Limits'], ['cockpit', 'Cockpit', 'Cockpit'], ['engine', 'Engine', 'Engine']];
const FOLLOW = { side: 1, chase: 1, cockpit: 1 };
function buildViews() {
  const seg = $('#camSeg'); seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const ckEye = () => PWc(3.52, 4.60, -0.10);
function camPose(id) {
  const ph = phone(), asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(ph ? 1.2 : 1, 1.3 / asp), s = cur.a, c = V(s.x, s.h, zOf(s.x)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'cockpit' && S.ck && AK) { craft.updateMatrixWorld(true); const two = S.ck === 'mcdu', q = face(S.ck === 'mcdu' ? AK.du.mcdu.slice().sort((a, b) => face(a).c.z - face(b).c.z)[0] : AK.du[S.ck]), d = (two ? 0.30 : 0.36) * Math.max(1, 1.05 / asp); return { t: q.c, p: q.c.clone().addScaledVector(q.n, d) }; }
  if (id === 'cockpit') { craft.updateMatrixWorld(true); const a = asp < 1 ? 0.35 : 0; return { p: craft.localToWorld(ckEye().add(V(-a, 0.05, 0))), t: craft.localToWorld(PWc(2.62, 4.33, 0.05)) }; }
  
  const hud = hudWas = hudOn(); if (id === 'engine') return far(V(1.85, ph || !hud ? 0.1 : 0.55, 0), V(1.0, hud ? 2.0 : 1.55, 4.75)); if (id === 'limits') return far(V(BAR.x0 + 104, ph ? 62 : hud ? 92 : 58, BAR.z), V(BAR.x0 + 92, hud ? 128 : 94, BAR.z + 322));
  if (id === 'mast') return (() => { const h = S.c.ob * FT, w = Math.max(230, h * 2.3); return far(V(HILL.x + w * 0.12, 46 + (h - 46) * 0.5 + w * 0.13, HILL.z), V(HILL.x - w * 0.55, h + w * 0.22, HILL.z + w * 1.05)); })();
  if (id === 'end') return { t: c.clone().add(V(0, 5, 0)), p: V(RT.RWY.len + 330, 9, -64) };
  if (id === 'side') return far(c.clone().add(V(9, 7, 10)), c.clone().add(V(24, 20, 124)));
  if (id === 'chase') return far(c.clone().add(V(14, 3, 0)), c.clone().add(V(-88, 20, 30)));
  const x0 = RT.startX(S.c), q = 1 - x0 / 2600; return far(V(x0 + 1350 * q, 0, 100 * q + 20), V(x0 - 560 * q + 60, 560 * q, -900 * q));
}
const hudOn = () => { const e = $('#hud'), r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0'; };
let tw = null, hudWas = null;
function go(id, instant, keep) {
  const was = S.view; if (id !== 'cockpit' || !keep) S.ck = null; S.view = id; $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 60; });
  const ck = id === 'cockpit', en = id === 'engine', fv = ck ? 62 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  if (en) buildEngine(); ENGG.visible = en; for (const o of scene.children) if (o !== ENGG && !o.isLight && !o.isCamera && o !== sunL.target) { if (en) { if (o._v === undefined) o._v = o.visible; o.visible = false; } else if (o._v !== undefined) { o.visible = o._v; delete o._v; } }
  cockpitOpen(ck); document.body.classList.toggle('in-ck', ck); controls.enabled = id !== 'end'; controls.minDistance = ck ? 0.05 : en ? 1.2 : 12; controls.maxDistance = ck ? 1.6 : en ? 14 : 40000; controls.enablePan = !ck; dirty = true;
  if (LEAP && en) applyTheme(); placeCraft(); if (ck) placeCockpit(); const c = camPose(id);
  if (instant || ck || en || was === 'cockpit' || was === 'engine' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (controls.enabled) controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200, follow: !!FOLLOW[id] };
}

/* ---------- Bedienung ---------- */
const segs = { '#scSeg': 'sc', '#flapSeg': 'flap', '#flapSeg2': 'flap', '#posSeg': 'pos', '#sfcSeg': 'sfc', '#derSeg': 'der', '#aiSeg': 'ai', '#packSeg': 'packs', '#cmpSeg': 'cmp', '#goalSeg': 'goal' };
const NUM = /^(flap|der|ai|oat|m|ob|wind|ratio|qnh)$/, INC = /^(flap|pos|sfc|der|ai|packs|oat|m|ob|wind|ratio|qnh)$/;
const val = k => k === 'packs' ? (S.c.packs ? 'on' : 'off') : String(INC.test(k) ? S.c[k] : S[k]);
for (const id in segs) $$(id + ' [data-v]').forEach(b => b.addEventListener('click', () => act(segs[id] + ':' + b.dataset.v)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#barBtn').addEventListener('change', e => { S.bars = e.target.checked; changed(); });
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); recomputeSoon(); });
slider('#tFlex', v => { S.T = v <= S.c.oat ? 'toga' : v; });
for (const [id, k, q] of [['#mSl', 'm', 1000], ['#oatSl', 'oat', 1], ['#obSl', 'ob', 1], ['#windSl', 'wind', 1], ['#ratSl', 'ratio', 0.01], ['#m2Sl', 'm', 1000]]) slider(id, v => { S.c[k] = q === 1000 ? v * 1000 : v; if (S.T !== 'toga') S.T = null; });
$('#maxBtn').addEventListener('click', () => act('T:max')); $('#togaBtn').addEventListener('click', () => act('T:toga')); $('#bestBtn').addEventListener('click', () => act('best:' + S.goal)); $('#stdBtn').addEventListener('click', () => act('std:1'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 2, 2: 4, 4: 1 }[S.rate]; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const c = S.c; for (const id in segs) $$(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === val(segs[id]))));
  const sl = (id, v, o, t) => { const e = $(id); if (document.activeElement !== e || +e.value !== v) e.value = v; setOut(o, t); };
  const fl = $('#tFlex'); fl.min = Math.round(c.oat); const T = S.T === 'toga' ? c.oat : S.T === null ? (P0.f.use ? P0.f.T : c.oat) : S.T; sl('#tFlex', Math.round(T), '#tFlexO', T > Math.max(c.oat, RT.tref(c)) ? Math.round(T) + ' °C' : 'full thrust');
  sl('#mSl', c.m / 1000, '#mO', tons(c.m) + ' t'); sl('#m2Sl', c.m / 1000, '#m2O', tons(c.m) + ' t'); sl('#oatSl', c.oat, '#oatO', c.oat + ' °C'); sl('#obSl', c.ob, '#obO', fmt(c.ob) + ' ft'); sl('#windSl', c.wind, '#windO', c.wind ? Math.abs(c.wind) + ' kt ' + (c.wind > 0 ? 'headwind' : 'tailwind') : 'calm'); sl('#ratSl', c.ratio, '#ratO', c.ratio.toFixed(2) + (c.ratio < 1.135 ? ' (lowest)' : ''));
  $('#lblBtn').checked = S.labels; $('#barBtn').checked = S.bars; tSl.max = RUN.T; tSl.value = S.t; setOut('#tOut', mmss(S.t)); setOut('#rateBtn', '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); changed();
}
function buildInfo() {
  const sp = [['Assumed temperature', 'not a certified limit: full thrust may be selected at any time'], ['T<sub>REF</sub>', 'flat rating corner point; flex starts above it and above the OAT'], ['Largest reduction', 'EASA AMC 25-13: 40 %. FAA AC 25-13: 25 %. The AFM and the operator may set less'], ['No assumed temperature', 'contaminated runway (standing water, slush, snow, ice), anti-skid inoperative; operators add windshear and others'], ['Wet runway', 'allowed if the longer stop on a wet surface is in the calculation'], ['Speeds', 'not below the minimum control speeds for full thrust (or for the derate in use)'], ['Derate', 'own rating with its own limits and V<sub>MC</sub>; may be used on contaminated runways'], ['Check', 'full-thrust take-offs at regular intervals show the engine still makes its rated thrust'], ['2nd segment, two engines', 'gross 2.4 %'], ['Net path, two engines', 'gross minus 0.8 %, clears obstacles by 35 ft'], ['V<sub>2</sub>', 'at least 1.13 V<sub>SR</sub> and 1.10 V<sub>MCA</sub>'], ['Screen height', '35 ft, wet runway 15 ft with one engine']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
window.addEventListener('resize', () => { resize(); const a = camera.aspect; if (RUN.a && Math.abs(a - lastAsp) > 0.05 && !tw) go(S.view, true); lastAsp = a; });
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) {
  if (now - lastPanel < 500) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('flex')) { flexPanel(); if (evBuilt !== RUN.a) { evBuilt = RUN.a; evList($('#fxEv'), RUN.a.ev); } markEv($('#fxEv')); } if (vis('opt')) optPanel();
}
let last = performance.now(), lastUi = 0; const _p0 = new T.Matrix4(), _p1 = new T.Matrix4(), _b = V();
function step(now, dt) {
  if (S.play && !/limits/.test(S.view)) { if (S.view !== 'engine') S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  const ck = S.view === 'cockpit', en = S.view === 'engine', k0 = craft.scale.x; _b.copy(craft.position); craft.updateMatrixWorld(); _p0.copy(craft.matrixWorld);
  if (en) placeEngine(dt); else { if (dirty || S.play) placeCraft(); spinFans(dt); acLights(now / 1000); if (ck) placeCockpit(); if (BG.visible && stepBars(dt)) dirty = true; }
  const delta = craft.position.clone().sub(_b);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); } else if (S.view === 'end') tw.t1.add(delta);
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else if (S.view === 'end') { controls.target.copy(craft.position).add(V(0, 5, 0)); const b = craft.position.x > RT.RWY.len + 200; if (b) controls.target.y += 0; camera.lookAt(controls.target); }
  else if (ck) { craft.updateMatrixWorld(true); _p1.copy(_p0).invert().premultiply(craft.matrixWorld); if (k0 === craft.scale.x) { camera.position.applyMatrix4(_p1); controls.target.applyMatrix4(_p1); } if (controls.update()) dirty = true; }
  else { if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; }
  if (S.view === 'end' && !tw) { const d = camera.position.distanceTo(controls.target), f = clamp(2 * Math.atan(64 / d) / DEG, 6, 38); if (Math.abs(f - camera.fov) > 0.02) { camera.fov = f; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(f / 2 * DEG) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; } }
  const dist = camera.position.distanceTo(controls.target), nr = ck ? 2 : en ? 0.05 : S.view === 'end' ? 2 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.3, 60); if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; if (/limits|engine/.test(S.view) && !tw && hudOn() !== hudWas) go(S.view, S.view === 'engine'); }
  for (const I of NEARBY) if (!en) I.visible = true;
  if (dirty) { render(); updLabels(); dirty = false; } updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Cockpit in zwei Durchgängen: erst die Landschaft, dann das Flugzeug mit eigener naher Schnittebene
function render() {
  if (S.view !== 'cockpit') { camera.layers.enable(0); camera.layers.enable(1); renderer.render(scene, camera); return; }
  camera.layers.set(0); renderer.render(scene, camera); renderer.autoClear = false; renderer.clearDepth(); camera.layers.set(1); const n = camera.near, f = camera.far; camera.near = 0.04; camera.far = 60; camera.updateProjectionMatrix(); const bg = scene.background; scene.background = null; renderer.shadowMap.autoUpdate = false; renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true; scene.background = bg; camera.near = n; camera.far = f; camera.updateProjectionMatrix(); renderer.autoClear = true;
}
let hold = !!window.FLEX3D_HOLD;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); buildViews(); recompute(); S.t = 0; placeCraft();
Rahmen.init({ onTab: n => { if (n !== 'practice') quizOff(); if (n === 'practice') newQuestion(); if (/^(flex|opt)$/.test(n) && S.sc === 'wrong') { S.sc = 'norm'; S.tg = null; recompute(); } if (n === 'opt' && S.view !== 'limits') go('limits'); if (RUN.a) syncUi(); }, onLayout: resize });
resize(); go('over', true); syncUi(); lastAsp = camera.aspect;
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.FLEX3D = { S, RT, RUN, cur, go, act, openLesson, setTime, syncUi, recompute, camera, controls, lessonItems, renderer, scene, craft, step, planOf, lim: () => LM0, plan: () => PL, hold: v => { hold = v; }, endTween: () => { if (tw) tw.s = -1e9; } };
