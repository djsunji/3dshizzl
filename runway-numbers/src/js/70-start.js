// Start: Kameras, Bedienung, Bildschleife.
const VIEWS = { field: [['over', 'From above', 'Above'], ['side', 'Airport', 'Airport'], ['thr', 'Threshold', 'Runway'], ['sign', 'Sign', 'Sign']], globe: [['pole', 'Pole', 'Pole'], ['europe', 'Europe', 'Europe'], ['world', 'Globe', 'Globe'], ['core', 'Inside', 'Inside']] };
const modeOf = v => VIEWS.field.some(x => x[0] === v) ? 'field' : 'globe';
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
function camPose(id) {
  const f = Math.max(1, (phone() ? 1.05 : 1.12) / clamp(camera.aspect, 0.4, 1.3)), r = RW(), P = (e, s, w, y) => { const q = rpt(r, e, s + r.dt, w); return V(q[0], y, q[1]); }, c = V(r.c[0], 0, r.c[1]);
  if (id === 'over') return { t: c, p: c.clone().add(V(0, 12400 * f, 1900 * f)), n: 900, x: 26000 };
  if (id === 'side') { const h = f * (S.par ? phone() ? 1.45 : 1.15 : 1); return { t: c.clone().add(V(0, 0, -150)), p: c.clone().add(V(-3300 * h, 2300 * h, 4700 * h)), n: 300, x: 20000 }; }
  if (id === 'thr') return { t: P(0, 78, 0, 1), p: P(0, 78 - 86 * f, -22 * f, 27 * f), n: 12, x: 1500 };
  if (id === 'sign') { return { t: P(0, 78, -42, 1.9), p: P(0, 74 - 7 * f, -47 - 10.5 * f, 2.5), n: 4, x: 400 }; }
  if (id === 'core') { const a = 45 * DEG, q = V(Math.cos(a) * Math.cos(CUTA) - Math.sin(a) * Math.sin(CUTA), 0.78, Math.cos(a) * Math.sin(CUTA) + Math.sin(a) * Math.cos(CUTA)).normalize(); return { t: V(0, 0, 0), p: q.multiplyScalar(25 * f), n: 8, x: 60 }; }
  const g = { pole: [[79, -110], 21.5, 0.55], europe: [[49, 6], 10.6, 0.96], world: [[34, -45], 27, 0] }[id], d = V(...vOf(g[0])); return { t: d.clone().multiplyScalar(RE * g[2]), p: d.multiplyScalar(id === 'europe' ? 6.37 + (g[1] - 6.37) * f : g[1] * f), n: 7, x: 60 };
}
function go(id, instant) {
  const m = modeOf(id), sw = m !== S.mode; S.mode = m; S.view = id; const c = camPose(id); controls.minDistance = c.n; controls.maxDistance = c.x; controls.maxPolarAngle = m === 'field' ? 86 * DEG : Math.PI;
  if (sw || instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: id === 'thr' || id === 'sign' ? 2200 : 1500 }; uiDirty = true; buildViews();
}
function buildViews() {
  const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}
/* ---------- Ansage ---------- */
let uiDirty = true, lastPanel = 0; const callEl = $('#call');
function updCall() {
  let c = null; if (inField()) { const r = RW(), o = Math.abs(offOf(paintedNum(r), magOf(r, S.year))); if (S.paint > 0 && S.paint < 1) c = ['amber', 'Painting', S.paint < 0.5 ? 'The old number is ground off' : 'The new number is painted']; else c = o > 5 ? ['red', 'Runway ' + pairT(paintedNum(r)), f1(o) + '° off: no longer fits'] : ['green', 'Runway ' + pairT(paintedNum(r)), 'The number fits']; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
/* ---------- Menü ---------- */
const pick = (id, L, k) => $$(id).forEach(el => { el.innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); });
pick('#rwSeg', RWS.map(r => [r.id, pairT(r.old), fmt(r.len) + ' m']), 'rw'); pick('#numSeg', [['old', 'Today', '10, 14, 16'], ['new', 'Approved', '09, 13, 15']], 'num'); pick('#siteSeg', Object.keys(SITES).map(k => [k, SITES[k].n, SITES[k].b]), 'site');
$('#paintBtn').addEventListener('click', () => act('paint:run')); $('#ringBtn').addEventListener('change', e => { S.ring = e.target.checked; syncUi(); }); $('#northBtn').addEventListener('change', e => { S.norths = e.target.checked; syncUi(); }); $('#isoBtn').addEventListener('change', e => { S.map = e.target.checked ? 'var' : 'none'; syncUi(); }); $('#trkBtn').addEventListener('change', e => { S.track = e.target.checked; syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl'); tSl.min = Y0; tSl.max = Y1; tSl.step = 0.1;
function togglePlay() { if (!S.play && S.year >= Y1 - 0.05) S.year = Y0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.year = Y0; S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.year = +tSl.value; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
let crew = false;
function syncUi() {
  PAINT.value = S.paint > 0 && S.paint < 1 ? S.paint : S.num === 'new' ? 1 : 0; buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p)));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#ringBtn').checked = S.ring; $('#northBtn').checked = S.norths; $('#isoBtn').checked = S.map === 'var'; $('#trkBtn').checked = S.track; $('#timebar').hidden = S.view === 'core'; setOut('#siteTxt', siteHtml()); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
/* ---------- Grösse und Bildschleife ---------- */
let shX = 0, shY = 0; const near = (u, to, dt, s) => { const d = to - u; return Math.abs(d) < 1e-3 ? to : u + Math.sign(d) * Math.min(Math.abs(d), dt * s); };
function shift(dt) { const w = stage.clientWidth, h = stage.clientHeight, on = !document.body.classList.contains('ar-fk-nov'), ph = phone(); shX = near(shX, on ? ph ? 0.13 : w > 760 ? 0.09 : 0.13 : 0, dt, 0.5); shY = near(shY, on && !ph && w <= 760 ? 0.08 : 0, dt, 0.4); camera.setViewOffset(w, h, shX * w, -shY * h, w, h); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; shift(1); camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.15) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0, hold = false;
function frame(now, dt) {
  if (S.play && S.view !== 'core') { S.year += dt * Math.max(0.5, (Y1 - Y0) / 26); if (S.year >= Y1) { S.year = Y1; S.play = false; syncUi(); } }
  if (crew) { S.paint = Math.min(1, S.paint + dt / 14); PAINT.value = S.paint; if (S.paint >= 1) { crew = false; S.paint = 0; S.num = 'new'; syncUi(); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e); if (S.mode === 'globe' && camera.position.length() < RE + 1.5) camera.position.setLength(RE + 1.5); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { tw = null; controls.update(); } } else controls.update();
  shift(dt); const cd = camera.position.distanceTo(controls.target), F = inField(); camera.near = F ? clamp(cd * 0.02, 0.3, 60) : 0.05; camera.far = F ? 90000 : 3000; camera.updateProjectionMatrix();
  if (F) { updRing(dt); placeThr(); } else { updEarth(now); updIso(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; updText(); setOut('#hudT', hudTitle()); setOut('#hudTab', hudHtml()); $('#dial').hidden = !F; if (F) drawDial(); setOut('#tOut', String(Math.round(S.year))); if (document.activeElement !== tSl) tSl.value = S.year; } updCall();
  renderer.render(F ? field3 : scene, camera); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  if (now - lastPanel > 250) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('runway')) { drawOff(); setOut('#rwTbl', tblHtml()); } if (vis('world')) drawSite(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !window.RWNUM_STOP && !document.hidden) frame(now, dt); }
/* ---------- Los ---------- */
function onTab(n) { if (n === 'practice') { QZ.q ? showQuestion() : newQuestion(); if (S.mode !== 'field') go('over'); } else if (n === 'runway' && S.mode !== 'field') go('over'); else if (n === 'world' && S.mode !== 'globe') go('europe'); syncUi(); }
// S.mo: Beschriftungen der Erde prüfen, ob die Erdkugel davor steht
Object.defineProperty(S, 'mo', { get: () => S.mode === 'field' || S.view === 'core' ? 1 : 0 });
buildLessons(); Rahmen.init({ onTab, onLayout: resize }); syncUi(); resize(); go('over', true);
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.RWNUM = { S, scene, field3, act, go, syncUi, camera, controls, LESSONS, renderer, QZ, answer, openLesson: (k, s) => LES.open(k, s || 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e5; lastUi = lastPanel = 0; frame(n, dt || 0); } };
