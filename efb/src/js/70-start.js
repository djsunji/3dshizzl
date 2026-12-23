// Start: Zeit, Kameras, Bedienung, Info, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, RUN.T); changed(); }
// Einen Fehlerfall laden: wirklicher Tag, Eingabe, Rechnung und FMS, wie ihn die Besatzung an den Start bringt
function loadCase(id, o) {
  const b = EF.build(id, null); S.id = id; S.mode = 'run'; S.q = b.q; S.e = b.e; S.stale = id === 'wet'; S.copy = false; S.dead = false; S.mount = true; S.o = Object.assign({ fail: 'none', toga: 'none' }, o); PAD.res = b.A; PAD.sent = true; PAD.edit = null; S.fms = b.f ? Object.assign({}, b.f, { flex: b.A.flex }) : null; recompute();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['tail', 'Tail', 'Tail'], ['chase', 'Behind', 'Behind'], ['end', 'Runway end', 'End'], ['cockpit', 'Cockpit', 'Cockpit'], ['efb', 'Tablet', 'Tablet'], ['inside', 'Taken apart', 'Parts']];
const FOLLOW = { side: 1, chase: 1, tail: 1, cockpit: 1, efb: 1, inside: 1 };
function buildViews() {
  const seg = $('#camSeg'); seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
function camPose(id) {
  const ph = phone(), asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(ph ? 1.2 : 1, 1.3 / asp), s = cur.a, c = V(s.x, s.h, 0), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) }), W = v => craft.localToWorld(v.clone());
  if (inCk()) craft.updateMatrixWorld(true);
  if (id === 'cockpit' && S.ck === 'pads') { const k = Math.max(0, 1.3 / asp - 1); return { p: W(CP(4.15 + k * 0.9, 1.14, 0)), t: W(CP(2.9, 0.50, 0)) }; }
  if (id === 'cockpit' && S.ck === 'padR') { placePads(); const D = DEV.pads[1].g, d = 0.36 * Math.max(1, 1.2 / asp); return { t: D.localToWorld(V(0, 0, 0)), p: D.localToWorld(V(0, 0, d)) }; }
  if (id === 'cockpit' && S.ck === 'flap' && AK && AK.COCKPIT.flap) { const q = AK.COCKPIT.flap.getWorldPosition(V()); return { t: q, p: q.clone().add(V(-0.36, 0.40, -0.10).multiplyScalar(Math.max(1, 1.1 / asp))) }; }
  if (id === 'cockpit' && S.ck && AK) { const m = AK.du[S.ck], q = face(Array.isArray(m) ? m[0] : m), d = (S.ck === 'mcdu' ? 0.27 : 0.36) * Math.max(1, 1.05 / asp); return { t: q.c, p: q.c.clone().addScaledVector(q.n, d) }; }
  if (id === 'cockpit') { const a = asp < 1 ? 0.25 : 0; return { p: W(CP(3.62 + a, 1.02, 0.34)), t: W(CP(2.9, 0.42, 0.52)) }; }
  if (id === 'efb' || id === 'inside') { placePads(); const D = DEV.pads[0].g, L = (x, y, z) => D.localToWorld(V(x, y, z)); if (id === 'inside') { const k = Math.max(1, 1.25 / asp); return { t: L(0, -0.01, 0.05), p: L(0.60 * k, 0.19 * k, 0.04 + 0.29 * k) }; } const h = 0.196, w = 0.25, d = Math.max(h / 2 / Math.tan(camera.fov / 2 * DEG), w / 2 / Math.tan(camera.fov / 2 * DEG) / asp) * (ph ? 1.32 : 1.42); return { t: L(0, ph ? -0.004 : -0.006, 0), p: L(0, ph ? -0.004 : -0.006, d) }; }
  if (id === 'end') return { t: c.clone().add(V(0, 5, 0)), p: V(RW.L + 380, 12, -70) };
  if (id === 'side') return far(c.clone().add(V(7, 6, 6)), c.clone().add(V(20, 21, 98)));
  if (id === 'tail') return far(c.clone().add(V(-6, 4, 3)), c.clone().add(V(-27, 6.5, 53)));
  if (id === 'chase') return far(c.clone().add(V(7, 2.5, 1)), c.clone().add(V(-52, 19, 23)));
  return far(V(RW.L - 640, 0, 20), V(RW.L + 520, 440, -560));       // Übersicht vom Pistenende her: Abheben und Rest liegen vorn
}
let tw = null;
// Beim Blick auf ein Tablet steht das Bild auch dann gerade, wenn das Flugzeug die Nase hebt
function padUp() { const i = S.view === 'efb' ? 0 : S.view === 'cockpit' && S.ck === 'padR' ? 1 : -1; if (i < 0 || !DEV.pads[i]) camera.up.set(0, 1, 0); else camera.up.set(0, 1, 0).transformDirection(DEV.pads[i].g.matrixWorld); }
function go(id, instant, keep) {
  const was = S.view, wasCk = inCk(); if (id !== 'cockpit' || !keep) S.ck = null; S.view = id; $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 60; });
  const ck = inCk(), fv = id === 'cockpit' && S.ck === 'padR' ? 40 : id === 'cockpit' && S.ck === 'pads' ? 74 : id === 'cockpit' ? 62 : ck ? 40 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); } if (id === 'inside') { S.exTo = 1; if (was !== 'inside') S.ex = 0; } else { S.exTo = 0; S.ex = 0; }
  cockpitOpen(ck); document.body.classList.toggle('in-ck', ck); document.body.classList.toggle('in-pad', ck && id !== 'cockpit'); controls.enabled = id !== 'end' && id !== 'efb'; controls.minDistance = ck ? 0.05 : 12; controls.maxDistance = ck ? 1.6 : 40000; controls.enablePan = !ck; dirty = true;
  placeCraft(); if (ck) { placeCockpit(); placePads(); } else placePads(); const c = camPose(id); padUp();
  if (instant || ck !== wasCk || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (controls.enabled) controls.update(); tw = null; placeCraft(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: ck ? 700 : 1200, follow: !!FOLLOW[id] };
}

/* ---------- Bedienung ---------- */
const segs = { '#failSeg': 'fail', '#togaSeg': 'toga', '#cmpSeg': 'cmp', '#errSeg': 'id', '#err2Seg': 'id', '#pageSeg': 'page' };
const val = k => k === 'fail' || k === 'toga' ? S.o[k] : k === 'cmp' ? (S.cmp ? '1' : '0') : k === 'page' ? PAD.page : S[k];
for (const id of ['#errSeg', '#err2Seg']) $(id).innerHTML = Object.entries(EF.ERR).map(([k, e]) => `<button type="button" data-v="${k}">${e.n}<small>${e.s}</small></button>`).join('');
for (const id in segs) $$(id + ' [data-v]').forEach(b => b.addEventListener('click', () => { if (id === '#errSeg') { act('id:' + b.dataset.v); return; } if (id === '#err2Seg') { loadCase(b.dataset.v); setTime(0); S.play = false; syncUi(); return; } act(segs[id] + ':' + b.dataset.v); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#copyBtn').addEventListener('change', e => act('copy:' + (e.target.checked ? 1 : 0))); $('#mountBtn').addEventListener('change', e => { act('mount:' + (e.target.checked ? 1 : 0)); }); $('#deadBtn').addEventListener('change', e => { act('dead:' + (e.target.checked ? 1 : 0)); });
$('#flyBtn').addEventListener('click', () => { if (!S.fms) return; go(RUN.a.tail ? 'tail' : 'over'); replay(); syncUi(); }); $('#clrBtn').addEventListener('click', () => { S.e = Object.assign({}, S.q); S.id = 'own'; PAD.res = null; PAD.sent = false; PAD.edit = null; PAD.page = 'perf'; S.fms = null; S.stale = false; recompute(); go('efb'); setTime(0); S.play = false; syncUi(); });
$('#dayBtn').addEventListener('click', () => { let x; do { x = EF.randomCase(Math.random, ''); } while (!x || x.kind !== 'none'); S.q = x.q; S.e = { pos: 'A', sfc: 'dry', wind: 0, oat: 15, qnh: 1013, m: 75000, zfm: x.q.zfm, flap: 2 }; S.id = 'own'; S.stale = S.copy = false; PAD.res = null; PAD.sent = false; PAD.edit = null; PAD.page = 'perf'; S.fms = null; S.o = { fail: 'none', toga: 'none' }; recompute(); go('efb'); setTime(0); S.play = false; syncUi(); });
{ const pc = $('#padCv'); pc.addEventListener('click', e => { const r = pc.getBoundingClientRect(); padTap(PAD, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }); }
$('#partList').innerHTML = PARTS.map(([k, n]) => `<div class="prt"><b>${n}</b><small>${PTXT[k]}</small></div>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (RUN.a.park || S.mode === 'catch' && !CT.done) return; if (!S.play && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (RUN.a.park || S.mode === 'catch' && !CT.done) return; setTime(0); S.play = true; syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.25, 0.25: 0.5, 0.5: 1 }[S.rate] || 1; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const rateTxt = () => ({ 1: '×1', 0.5: '×½', 0.25: '×¼' })[S.rate] || '×1';
function syncUi() {
  for (const id in segs) $$(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(val(segs[id]))))); $('#copyBtn').checked = S.copy; $('#mountBtn').checked = S.mount; $('#deadBtn').checked = S.dead; $('#lblBtn').checked = S.labels; $('#flyBtn').disabled = !S.fms;
  document.body.classList.toggle('no-run', RUN.a.park || S.mode === 'catch' && !CT.done); tSl.max = RUN.T; tSl.step = 0.02; tSl.value = S.t; setOut('#tOut', mmss(S.t)); setOut('#rateBtn', rateTxt()); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); changed();
}
function buildInfo() {
  const sp = [['EFB', 'electronic information system for the crew: host platform (device) plus applications'], ['Portable EFB', 'not part of the certified aircraft. It is a controlled personal electronic device'], ['Installed EFB', 'an aircraft part, covered by the airworthiness approval'], ['Mounting device', 'an aircraft certified part, also for a portable EFB'], ['Type A', 'a malfunction or misuse has no safety effect'], ['Type B', 'minor failure condition or less. Does not replace a system or function that the rules require'], ['SPA.EFB.100', 'type B applications in commercial air transport need an operational approval'], ['Before approval', 'risk assessment, human-machine interface assessment, EFB administration, procedures and training'], ['Performance, mass and balance', 'each pilot calculates independently, formal cross-check, gross error check'], ['In critical phases', 'a portable EFB without viewable stowage is stowed'], ['Battery', 'at least one EFB on aircraft power, or another proven way to last the flight'], ['Own ship on the chart', 'never the primary means of navigation, on the ground or in the air']];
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
const pc2 = $('#padCv').getContext('2d');
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('calc')) { calcPanel(); if (PAD.dirty) drawPad(PAD); pc2.drawImage(PAD.c, 0, 0); } if (vis('checks')) checksPanel(); }
let last = performance.now(), lastUi = 0; const _p0 = new T.Matrix4(), _p1 = new T.Matrix4(), _b = V();
function step(now, dt) {
  if (S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  if (S.ex !== S.exTo) { S.ex = Math.abs(S.exTo - S.ex) < 0.01 ? S.exTo : S.ex + (S.exTo - S.ex) * Math.min(1, dt * 4); dirty = true; }
  const ck = inCk(), k0 = craft.scale.x; _b.copy(craft.position); craft.updateMatrixWorld(); _p0.copy(craft.matrixWorld);
  if (dirty || S.play) placeCraft(); spinFans(dt); acLights(now / 1000); if (ck) { placeCockpit(); placePads(); } stepVols(now / 1000 % 1000); if (RAIN.o.visible) { RAIN.u.uT.value = now / 1000 % 600; RAIN.u.uC.value.copy(camera.position); dirty = true; } if (VOLS.some(v => v.b.visible)) dirty = true;
  const delta = craft.position.clone().sub(_b); 
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); } else if (S.view === 'end') tw.t1.add(delta);
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else if (S.view === 'end') { controls.target.copy(craft.position).add(V(0, 5, 0)); camera.lookAt(controls.target); }
  else if (ck) { craft.updateMatrixWorld(true); _p1.copy(_p0).invert().premultiply(craft.matrixWorld); padUp(); if (k0 === craft.scale.x) { camera.position.applyMatrix4(_p1); controls.target.applyMatrix4(_p1); } if (controls.update()) dirty = true; }
  else { if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; }
  if (S.view === 'end' && !tw) { const d = camera.position.distanceTo(controls.target), f = clamp(2 * Math.atan(64 / d) / DEG, 6, 44); if (Math.abs(f - camera.fov) > 0.02) { camera.fov = f; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(f / 2 * DEG) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; } }
  const dist = camera.position.distanceTo(controls.target), nr = ck || S.view === 'end' ? 2 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.3, 60); if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; }
  if (dirty) { render(); updLabels(); dirty = false; } updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Cockpit in zwei Durchgängen: erst die Landschaft, dann das Flugzeug mit eigener naher Schnittebene
function render() {
  if (!inCk()) { camera.layers.enable(0); camera.layers.enable(1); renderer.render(scene, camera); return; }
  camera.layers.set(0); renderer.render(scene, camera); renderer.autoClear = false; renderer.clearDepth(); camera.layers.set(1); const n = camera.near, f = camera.far; camera.near = 0.02; camera.far = 60; camera.updateProjectionMatrix(); const bg = scene.background; scene.background = null; renderer.shadowMap.autoUpdate = false; renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true; scene.background = bg; camera.near = n; camera.far = f; camera.updateProjectionMatrix(); renderer.autoClear = true;
}
let hold = !!window.EFB3D_HOLD;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); buildViews(); loadCase('digit'); S.t = 0; placeCraft(); PADS.forEach(drawPad);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { PADS.forEach(p => { p.dirty = true; }); ckKey = ''; changed(); });
let tabNow = 'lessons';
Rahmen.init({ onTab: n => {
  if (!RUN.a) return; const was = tabNow; tabNow = n; if (n === was) return; if (was === 'catch' && n !== 'catch') { S.mode = 'run'; if (n === 'lessons') { if (curLes >= 0) setupLesson(curLes); else loadCase('digit'); } else loadCase(S.id === 'case' || S.id === 'none' ? 'digit' : S.id); }
  if (n === 'calc') { if (inCk() && S.view !== 'efb') go('efb'); else if (!inCk()) go('efb'); S.play = false; PAD.page = 'perf'; } else if (n === 'checks') { if (S.view !== 'cockpit') go('cockpit'); setTime(0); S.play = false; } else if (n === 'tablet') { S.exTo = 1; go('inside'); S.play = false; } else if (n === 'catch') { S.mode = 'catch'; if (!CT.c || CT.done) newCase(); else { const x = CT.c; Object.assign(S, { id: 'case', q: x.q, e: x.e, fms: x.f }); PAD.res = EF.calc(S.e); recompute(); go('efb'); } }
  catchPanel(); syncUi(); }, onLayout: resize });
resize(); go('over', true); replay(); syncUi(); lastAsp = camera.aspect;
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.EFB3D = { S, EF, RT, RUN, CT, PAD, PADS, cur, go, act, openLesson, setTime, syncUi, recompute, loadCase, camera, controls, lessonItems, renderer, scene, craft, step, newCase, answer, padDo, padTap, DEV, hold: v => { hold = v; }, endTween: () => { if (tw) tw.s = -1e9; } };
