// Start: Teil wählen, Zeit, Kameras (fest, dem Flugzeug folgend oder vom Dorf aus), Bedienung, Info, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil und Zeit ---------- */
let uiDirty = true, lastPanel = 0, evBuilt = null;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, RUNS.T); changed(); }
function setMode(m, t, view, mic) {
  S.mode = m; S.mic = mic || (NA.VIL[S.mic].m === m ? S.mic : m === 'dep' ? 'birch' : 'hoch');
  if (m === 'arr' && S.prof === 'both' || m === 'dep' && S.proc === 'both') { if (S.map !== 'a' && S.map !== 'b') S.map = 'diff'; }
  if (m !== 'dep') S.cert = false;
  recompute(); setTime(t || 0); buildViews(); placeCraft(); go(view || 'over');
}
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { recompute(); syncUi(); }, 200); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['chase', 'Behind the aircraft', 'Behind'], ['vill', 'From the village', 'Village'], ['top', 'From above', 'Top']];
const FOLLOW = { chase: 1 };
function buildViews() {
  const seg = $('#camSeg'); if (seg._k) return; seg._k = 1;
  seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.25 : 1, 1.35 / asp), c = V(craft.position.x, craft.position.y, craft.position.z), dep = S.mode === 'dep';
  const far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'chase') { const y = craft.rotation.y, r = (a, h, b) => { const s = cur[mainK()]; return V(s.x, s.h, s.z).add(V(a * Math.cos(y) + b * Math.sin(y), h, -a * Math.sin(y) + b * Math.cos(y))); }; return far(r(10, 2, 0), r(-78, 20, 42)); }
  if (id === 'cert') return far(V(2300, 0, 200), V(1700, 5400, 9800));
  if (id === 'side') return dep ? far(V(14600, 5200, 0), V(13900, 11700, 29500)) : far(V(-22500, 6000, 0), V(-22000, 17000, 47000));
  if (id === 'top') return dep ? far(V(12800, 0, 900), V(12750, 29000, 1700)) : far(V(-23000, 0, 0), V(-23050, 50000, 900));
  return dep ? far(V(11800, 0, -300), V(-3200, 9000, 17800)) : far(V(-21500, 0, 0), V(7000, 14000, 26000));
}
let tw = null;
function go(id, instant) {
  S.view = id; HX.to = id === 'chase' || id === 'vill' ? 1 : id === 'side' ? 5 : 2.5; updScale();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id)));
  const fv = id === 'vill' ? 64 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  controls.enabled = id !== 'vill'; dirty = true;
  if (id === 'vill') { tw = null; HX.v = 1; return; }
  if (id === 'chase') { HX.v = 1; placeCraft(); }   // Höhen sofort wahr, sonst springt das Flugzeug aus dem Bild
  const c = camPose(id);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { HX.v = HX.to; camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200, follow: !!FOLLOW[id] };
}
function villCam() {
  // Standort am Dorfrand, Blick über die Dächer: das Flugzeug bleibt oben im Bild, der Horizont möglichst lange auch
  // Nach dem Überflug gleitet der Standort auf die andere Seite, sonst schaut man nur noch auf leere Felder.
  const m = MIC[S.mic], [c0, cz] = camAt(m.v), cx = c0 + (2 * m.v.x - 2 * c0) * smooth(craft.position.x - m.v.x, 100, 1700); camera.position.set(cx, hAtGround(cx, cz) + 11, cz);
  const p = craft.position, dx = p.x - cx, dz = p.z - cz, l = Math.max(1, Math.hypot(dx, dz)), el = Math.atan2(p.y - camera.position.y, l), ev = Math.max(el - 22 * DEG, 5 * DEG);
  controls.target.set(cx + dx / l * 200, camera.position.y + Math.tan(ev) * 200, cz + dz / l * 200); camera.lookAt(controls.target);
}

/* ---------- Bedienung ---------- */
const segs = { '#procSeg': 'proc', '#thrSeg': 'thr', '#routeSeg': 'route', '#profSeg': 'prof', '#cfgSeg': 'cfg' };
for (const id in segs) $$(id + ' [data-v]').forEach(b => b.addEventListener('click', () => act(segs[id] + ':' + b.dataset.v)));
$$('.mapSeg [data-v]').forEach(b => b.addEventListener('click', () => act('map:' + b.dataset.v)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#mapBtn').addEventListener('change', e => { S.map = e.target.checked ? (isBoth() ? 'diff' : mainK()) : 'off'; changed(); syncUi(); });
$('#sndBtn').addEventListener('change', e => { soundOn(e.target.checked); syncUi(); });
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); recomputeSoon(); });
slider('#cutSl', v => { S.cut = v; S.proc = 'own'; }); slider('#accSl', v => { S.acc = v; S.proc = 'own'; }); slider('#mSl', v => { S.m = v; });
for (const id of ['#depMics', '#arrMics']) { const h = $(id), m = id === '#depMics' ? 'dep' : 'arr'; h.innerHTML = VK(m).map(k => `<button type="button" data-v="${k}">${NA.VIL[k].n}<small>${NA.VIL[k].s}</small></button>`).join(''); h.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('mic:' + b.dataset.v))); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= RUNS.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 5, 5: 10, 10: 1 }[S.rate]; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  for (const id in segs) $$(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === S[segs[id]])));
  $$('.mapSeg').forEach(s => { s.closest('.box').hidden = !isBoth(); s.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === S.map))); });
  $('#ownBox').hidden = S.proc !== 'own';
  $$('#depMics button, #arrMics button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === S.mic)));
  $('#cutSl').value = S.cut; setOut('#cutOut', fmt(S.cut) + ' ft'); $('#accSl').value = S.acc; setOut('#accOut', fmt(S.acc) + ' ft'); $('#mSl').value = S.m; setOut('#mOut', fmt(S.m / 1000 * 10) / 10 + ' t');
  $('#lblBtn').checked = S.labels; $('#mapBtn').checked = S.map !== 'off'; $('#sndBtn').checked = S.sound;
  tSl.max = RUNS.T; tSl.value = S.t; setOut('#tOut', mmss(S.t)); setOut('#rateBtn', '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'dep' ? 'Departure' : 'Arrival'); updScale(); changed();
}
function buildInfo() {
  const sp = [['Two procedures', 'NADP 1 close in, NADP 2 further out; at most two per type'], ['Initial climb', 'at least V2 + 10 kt'], ['Thrust reduction', 'not below 800 ft (240 m)'], ['NADP 1', 'V2 + 10 to 20 kt, take-off flaps to 3,000 ft'], ['NADP 2', 'accelerate to VZF from 800 ft; thrust back with the first retraction or at VZF'], ['End', '3,000 ft (900 m)'],
    ['Turns', 'not below 500 ft, bank 15°, not with a thrust reduction'], ['No NADP', 'engine failure, windshear, obstacle clearance at risk'], ['Runway choice', 'noise does not decide with crosswind > 15 kt, tailwind > 5 kt, runway not clear and dry, ceiling < 500 ft, visibility < 1,900 m, windshear, thunderstorm'],
    ['Final configuration', 'free from outer marker or 5 NM, whichever is earlier'], ['Reverse thrust', 'must not be prohibited'], ['CDO', 'idle or near idle, no level segment if possible'], ['Annex 16', 'Vol. I noise, Vol. II engine emissions'], ['Certification points', 'flyover 6.5 km, lateral 450 m, approach 2,000 m']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
let lastAsp = 0;
window.addEventListener('resize', () => { resize(); const a = camera.aspect; if (RUNS.a || RUNS.b) if (Math.abs(a - lastAsp) > 0.05 && /over|side|top|cert/.test(S.view) && !tw) go(S.view); lastAsp = a; });
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  for (const [n, f] of [['dep', depPanel], ['arr', arrPanel]]) if (vis(n) && S.mode === n) { f(); const e = $('#' + n + 'Ev'), j = RUNS[mainK()]; if (evBuilt !== j) { evBuilt = j; evList(e, j.R.E); } markEv(e); }
}
let last = performance.now(), lastUi = 0;
const _b = V();
function step(now, dt) {
  if (S.play) { S.t = Math.min(RUNS.T, S.t + dt * S.rate); if (S.t >= RUNS.T) { S.play = false; syncUi(); } dirty = true; }
  if (Math.abs(HX.v - HX.to) > 0.004) { HX.v += (HX.to - HX.v) * Math.min(1, dt * 4); dirty = true; } else HX.v = HX.to;
  _b.copy(craft.position);
  if (dirty || S.play || S.view === 'vill') placeCraft(); spinFans(dt); acLights(now / 1000); stepSound();
  if (S.view === 'chase' || S.view === 'vill') dirty = true;
  const delta = craft.position.clone().sub(_b);
  if (S.view === 'vill') villCam();
  else if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); }
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else { if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; }
  const dist = camera.position.distanceTo(controls.target), nr = S.view === 'vill' ? 1 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.2, 60);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; }
  const nb = camera.position.y < 5200, vs = S.view === 'vill'; for (const I of NEARBY) { I.visible = nb; I.castShadow = vs; }
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if ((n === 'dep' || n === 'arr') && S.mode !== n) { S.cert = false; setMode(n, 0, 'over'); S.play = true; } if (RUNS.a || RUNS.b) syncUi(); }, onLayout: resize });
resize(); setMode('dep', 0, 'over'); syncUi(); go('over', true); lastAsp = camera.aspect;
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.NOISE = { S, U, HX, NA, RUNS, cur, MIC, go, act, openLesson, setMode, setTime, syncUi, recompute, camera, controls, lessonItems, renderer, step, hold: v => { hold = v; } };
