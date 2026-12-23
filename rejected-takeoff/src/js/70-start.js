// Start: Zeit, Kameras, Bedienung, Info, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const heatM = () => S.mode === 'heat', tNow = () => heatM() ? S.hm : S.t, tMax = () => heatM() ? RJ.HT_T : RUN.T;
function setTime(t) { if (heatM()) S.hm = clamp(t, 0, RJ.HT_T); else S.t = clamp(t, 0, RUN.T); changed(); }
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { recompute(); replay(); syncUi(); }, 90); }
function setMode(m) { if (S.mode === m) return; const was = S.mode; S.mode = m; TR.on = false; if (was === 'decide') { TR.R = null; S.c = RJ.defaults(); S.o = RJ.opt(); } if (m === 'decide') { newCase(); go('cockpit'); return; } decUi(); recompute(); if (m === 'heat') { S.hm = 0; S.play = true; } else S.t = 0; }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['chase', 'Behind', 'Behind'], ['wing', 'Wing and wheels', 'Wing'], ['end', 'Runway end', 'End'], ['wheel', 'Wheel and brake', 'Wheel'], ['energy', 'Energy', 'Energy'], ['cockpit', 'Cockpit', 'Cockpit']];
const FOLLOW = { side: 1, chase: 1, wing: 1, cockpit: 1, wheel: 1, energy: 1 };
function buildViews() {
  const seg = $('#camSeg'); seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const ckEye = () => PWc(3.52, 4.60, -0.10);
function camPose(id) {
  const ph = phone(), asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(ph ? 1.2 : 1, 1.3 / asp), s = cur.a, c = V(s.x, s.h, 0), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'cockpit' && S.ck && AK) { craft.updateMatrixWorld(true); const q = face(AK.du[S.ck]), d = 0.36 * Math.max(1, 1.05 / asp); return { t: q.c, p: q.c.clone().addScaledVector(q.n, d) }; }
  if (id === 'cockpit') { craft.updateMatrixWorld(true); const a = asp < 1 ? 0.35 : 0; return { p: craft.localToWorld(ckEye().add(V(-a, 0.05, 0))), t: craft.localToWorld(PWc(2.62, 4.33, 0.05)) }; }
  if (id === 'end') return { t: c.clone().add(V(0, 5, 0)), p: V(RW.L + 330, 11, -64) };
  if (id === 'side') return far(c.clone().add(V(7, 6, 6)), c.clone().add(V(20, 21, 98)));
  if (id === 'chase') return far(c.clone().add(V(7, 2.5, 1)), c.clone().add(V(-52, 19, 23)));
  if (id === 'wing') return far(c.clone().add(V(3, 3, 7)), c.clone().add(V(-19, 10, 15)));
  if (id === 'energy') return far(c.clone().add(V(9, 9, -16)), c.clone().add(V(17, 34, 74)));
  if (id === 'wheel') return far(V(s.x + WX.dx + 0.05, 0.62, WX.dz), V(s.x + WX.dx + 1.35, 1.35, WX.dz + 1.75));
  // Übersicht vom Pistenende her: der Halt und die RESA liegen vorn und gross, der Anlauf hinten
  const q = RW.L - RUN.a.x0 > 2000 ? 1.35 : 1; return far(V(RW.L - 420 * q, 0, 20), V(RW.L + 390 * q, 330 * q, -430 * q));
}
let tw = null;
function go(id, instant, keep) {
  const was = S.view; if (id !== 'cockpit' || !keep) S.ck = null; S.view = id; $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 60; });
  const ck = id === 'cockpit', wh = id === 'wheel', fv = ck ? 62 : wh ? 34 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  cockpitOpen(ck); document.body.classList.toggle('in-ck', ck); controls.enabled = id !== 'end'; controls.minDistance = ck ? 0.05 : wh ? 0.7 : 12; controls.maxDistance = ck ? 1.6 : wh ? 30 : 40000; controls.enablePan = !ck; dirty = true;
  if (wh) WX.def = heatM() && cur.h && cur.h.melt ? 2.62 : 0.93; placeCraft(); if (ck) placeCockpit(); const c = camPose(id);
  if (instant || ck || wh || was === 'cockpit' || was === 'wheel' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (controls.enabled) controls.update(); tw = null; placeCraft(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200, follow: !!FOLLOW[id] };
}

/* ---------- Bedienung ---------- */
const segs = { '#decSeg': 'dec', '#brkSeg': 'brk', '#revSeg': 'rev', '#sfcSeg': 'sfc', '#posSeg': 'pos', '#endSeg': 'end', '#cmpSeg': 'cmp', '#evSeg': 'ev', '#t0Seg': 'T0', '#pos2Seg': 'pos' };
const CK = /^(m|oat|wind|pos|sfc)$/, OK = /^(ev|vE|react|dec|brk|spl|rev|skid|end|T0|worn|dryV1)$/, STR = /^(pos|sfc|ev|dec|brk|end)$/, BOO = /^(spl|skid|worn|dryV1)$/;
const val = k => String(CK.test(k) ? S.c[k] : OK.test(k) ? S.o[k] : S[k]);
for (const id in segs) $$(id + ' [data-v]').forEach(b => b.addEventListener('click', () => act(segs[id] + ':' + b.dataset.v)));
for (const [id, k] of [['#splBtn', 'spl'], ['#skidBtn', 'skid'], ['#dryBtn', 'dryV1'], ['#wornBtn', 'worn'], ['#worn2Btn', 'worn'], ['#fanBtn', 'fan']]) $(id).addEventListener('change', e => act(`${k}:${e.target.checked ? 1 : 0}`));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); recomputeSoon(); });
slider('#vESl', v => { S.o.vE = v; }); slider('#rtSl', v => { S.o.react = v; }); for (const [id, k, q] of [['#mSl', 'm', 1000], ['#windSl', 'wind', 1], ['#oatSl', 'oat', 1], ['#m2Sl', 'm', 1000], ['#wind2Sl', 'wind', 1]]) slider(id, v => { S.c[k] = v * q; });
$('#stdBtn').addEventListener('click', () => act('std:1')); $('#toHeat').addEventListener('click', () => act('tab:brakes'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'decide' && !TR.done) return; if (!S.play && tNow() >= tMax() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (S.mode === 'decide' && !TR.done) return; setTime(0); S.play = true; syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.25, 0.25: 0.5, 0.5: 1 }[S.rate] || 1; if (heatM()) S.rate = 1; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tTxt = () => heatM() ? Math.floor(S.hm) + ' min' : mmss(S.t), rateTxt = () => ({ 1: '×1', 0.5: '×½', 0.25: '×¼' })[S.rate] || '×1';
function syncUi() {
  const c = S.c, o = S.o; for (const id in segs) $$(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === val(segs[id])))); const go1 = o.dec === 'go'; $('#stopBox').hidden = go1;
  const sl = (id, v, t, z) => { const e = $(id); if (document.activeElement !== e || +e.value !== v) e.value = v; setOut(t, z); }, vE = o.vE === null ? RUN.a.vE : o.vE, jam = RJ.EV[o.ev].jam;
  $('#vESl').disabled = !!jam || o.ev === 'none'; sl('#vESl', Math.round(jam ? RUN.a.vE : Math.min(vE, 160)), '#vEO', o.ev === 'none' ? 'none' : `${Math.round(jam ? RUN.a.vE : vE)} kt${jam ? ', when rotating' : ''}`); sl('#rtSl', o.react, '#rtO', o.react.toFixed(1) + ' s'); for (const [a, b] of [['#mSl', '#mO'], ['#m2Sl', '#m2O']]) sl(a, c.m / 1000, b, tons(c.m) + ' t'); const wt = c.wind ? Math.abs(c.wind) + ' kt ' + (c.wind > 0 ? 'headwind' : 'tailwind') : 'calm'; sl('#windSl', c.wind, '#windO', wt); sl('#wind2Sl', c.wind, '#wind2O', wt); sl('#oatSl', c.oat, '#oatO', c.oat + ' °C');
  $('#splBtn').checked = o.spl; $('#skidBtn').checked = o.skid; $('#dryBtn').checked = o.dryV1; $('#dryRow').hidden = c.sfc === 'dry'; $('#wornBtn').checked = $('#worn2Btn').checked = o.worn; $('#fanBtn').checked = S.fan; $('#lblBtn').checked = S.labels; $('#sndBtn').checked = S.sound; setOut('#cmpNo', S.o.dec === 'go' ? 'Stop' : 'Continue');
  tSl.max = tMax(); tSl.step = heatM() ? 0.1 : 0.02; tSl.value = tNow(); setOut('#tOut', tTxt()); setOut('#rateBtn', rateTxt()); $('#rateBtn').hidden = heatM(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); changed();
}
function buildInfo() {
  const sp = [['V<sub>1</sub>', 'the highest speed at which the first action to stop may begin'], ['Below 100 kt', 'low speed: reject for any fault'], ['100 kt to V<sub>1</sub>', 'high speed: only for fire or severe damage, sudden loss of thrust, a sure sign that it will not fly, or a red warning'], ['Tyre burst', 'within 20 kt below V<sub>1</sub>: continue'], ['Above V<sub>1</sub>', 'continue, unless the aircraft cannot fly'], ['Accelerate-stop distance', 'CS 25.109: includes 2 s at V<sub>1</sub>. Dry runway without reverse thrust, wet runway with reverse'], ['Brakes in the calculation', 'worn to the limit (CS 25.109)'], ['After the maximum energy stop', 'no sustained fire and no help needed for 5 minutes'], ['Autobrake MAX', 'armed for take-off, needs about 72 kt and the ground spoilers'], ['Warnings held back', 'T.O INHIBIT from 80 kt to 1,500 ft; engine fire and engine failure still come through'], ['Fuse plugs', 'melt at 177 °C and let the pressure out'], ['Next take-off', 'brake temperature below 300 °C (150 °C with fans running)'], ['RESA', 'behind the 60 m strip: at least 90 m, recommended 240 m (code 3 and 4)']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
window.addEventListener('resize', () => { resize(); const a = camera.aspect; if (RUN.a && Math.abs(a - lastAsp) > 0.05 && !tw) go(S.view, true, true); lastAsp = a; });
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 400) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('stop')) stopPanel(); if (vis('brakes')) heatPanel(); }
let last = performance.now(), lastUi = 0; const _p0 = new T.Matrix4(), _p1 = new T.Matrix4(), _b = V();
function step(now, dt) {
  if (S.play) { if (heatM()) S.hm = Math.min(RJ.HT_T, S.hm + dt * 1.5); else S.t = Math.min(RUN.T, S.t + dt * S.rate); if (tNow() >= tMax()) { S.play = false; syncUi(); } dirty = true; stepCase(); }
  const ck = S.view === 'cockpit', k0 = craft.scale.x; _b.copy(craft.position); craft.updateMatrixWorld(); _p0.copy(craft.matrixWorld);
  if (dirty || S.play) placeCraft(); spinFans(dt); acLights(now / 1000); if (ck) placeCockpit(); stepVols(now / 1000 % 1000); if (VOLS.some(v => v.b.visible)) dirty = true;
  const delta = craft.position.clone().sub(_b); if (S.view === 'energy') delta.y = 0;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); } else if (S.view === 'end') tw.t1.add(delta);
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else if (S.view === 'end') { controls.target.copy(craft.position).add(V(0, 5, 0)); camera.lookAt(controls.target); }
  else if (ck) { craft.updateMatrixWorld(true); _p1.copy(_p0).invert().premultiply(craft.matrixWorld); if (k0 === craft.scale.x) { camera.position.applyMatrix4(_p1); controls.target.applyMatrix4(_p1); } if (controls.update()) dirty = true; }
  else { if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; }
  if (S.view === 'end' && !tw) { const d = camera.position.distanceTo(controls.target), f = clamp(2 * Math.atan(50 / d) / DEG, 6, 44); if (Math.abs(f - camera.fov) > 0.02) { camera.fov = f; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(f / 2 * DEG) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; } }
  const dist = camera.position.distanceTo(controls.target), nr = ck || S.view === 'end' ? 2 : S.view === 'wheel' ? 0.12 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.3, 60); if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (S.mode === 'decide' && !TR.done) setOut('#decV', `${Math.round(cur.a.v)} kt  ·  V1 ${Math.round(P0.v1)}`); setOut('#tOut', tTxt()); if (document.activeElement !== tSl) tSl.value = tNow(); }
  if (dirty) { render(); updLabels(); dirty = false; } updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Cockpit in zwei Durchgängen: erst die Landschaft, dann das Flugzeug mit eigener naher Schnittebene
function render() {
  if (S.view !== 'cockpit') { camera.layers.enable(0); camera.layers.enable(1); renderer.render(scene, camera); return; }
  camera.layers.set(0); renderer.render(scene, camera); renderer.autoClear = false; renderer.clearDepth(); camera.layers.set(1); const n = camera.near, f = camera.far; camera.near = 0.04; camera.far = 60; camera.updateProjectionMatrix(); const bg = scene.background; scene.background = null; const hi = hemiL.intensity; hemiL.intensity = hi * 0.62; renderer.shadowMap.autoUpdate = false; renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true; hemiL.intensity = hi; scene.background = bg; camera.near = n; camera.far = f; camera.updateProjectionMatrix(); renderer.autoClear = true;
}
let hold = !!window.RTO3D_HOLD;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); buildViews(); recompute(); S.t = 0; placeCraft();
const defView = { stop: 'over', brakes: 'wheel' };
Rahmen.init({ onTab: n => { if (!RUN.a) return; const was = S.mode; if (n === 'stop') setMode('run'); else if (n === 'brakes') setMode('heat'); else if (n === 'decide') setMode('decide'); else if (n === 'lessons' && S.mode === 'decide') { setMode('run'); if (curLes >= 0) setupLesson(curLes); } if (defView[n] && (was !== S.mode || n === 'brakes' && S.view !== 'wheel')) { go(defView[n]); if (n === 'stop') replay(); } syncUi(); }, onLayout: resize });
resize(); go('over', true); syncUi(); lastAsp = camera.aspect;
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.RTO3D = { S, RJ, RT, RUN, TR, cur, go, act, openLesson, setTime, syncUi, recompute, camera, controls, lessonItems, renderer, scene, craft, step, newCase, startCase, press, WX, hold: v => { hold = v; S.hold = v; }, endTween: () => { if (tw) tw.s = -1e9; } };
