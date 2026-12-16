// Start: Teil wählen, Zeit, Kameras (fest oder dem Flugzeug folgend), Bedienung, Info, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil und Zeit ---------- */
let uiDirty = true, lastPanel = 0;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  EXH.to = S.mode === 'climb' ? 5 : 1;
  recompute(); buildViews(); setTime(t || 0); placeCraft(); go(view || 'over');
  evBuilt = null; changed();
}
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { const keep = S.t; recompute(); setTime(Math.min(keep, RUN.T)); evBuilt = null; syncUi(); }, 140); }

/* ---------- Kameras ---------- */
const VIEWS = {
  to: [['over', 'Overview', 'All'], ['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['cockpit', 'From the nose', 'Nose'], ['end', 'Runway end', 'End']],
  climb: [['over', 'Overview', 'All'], ['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['mast', 'At the mast', 'Mast'], ['dom', 'From above', 'Above']],
  ldg: [['over', 'Overview', 'All'], ['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['thr', 'At the threshold', 'Threshold'], ['cockpit', 'From the nose', 'Nose']],
};
const FOLLOW = { chase: 1, side: 1, cockpit: 1 };
function buildViews() {
  const L = VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = phone() ? 1.35 : 1, c = craft.position, e = EXH.to;
  const far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'chase') return far(c.clone().add(V(0, 6, 0)), c.clone().add(V(-62, 17, -14)));
  if (id === 'side') return S.mode === 'climb' ? far(c.clone().add(V(600, 0, 0)), c.clone().add(V(300, 90, -1900))) : far(c.clone().add(V(10, 4, 0)), c.clone().add(V(-40, 34, -125)));
  if (id === 'cockpit') return { t: V(0, 0, 0), p: V(0, 0, 0), cockpit: true };
  if (S.mode === 'to') {
    if (id === 'end') return far(V(RW.L - 350, 0, 0), V(RW.L + 560, 85, -260));
    return far(V(1250, 0, 0), V(-260, 420, -900));
  }
  if (S.mode === 'climb') {
    if (id === 'mast') return far(V(RW.obs.x, (OBS_TOP + 20) * e, RW.obs.z), V(RW.obs.x - 900, (OBS_TOP + 220) * e, RW.obs.z - 1500));
    if (id === 'dom') return far(V(6500, 0, 0), V(-200, 9500, -900));
    return far(V(8000, 150 * e, 0), V(-1200, 1900, -6800));
  }
  if (id === 'thr') return far(V(RW.thr - 90, 0, 0), V(RW.thr + 150, 70, -150)); // von oben: Pfeile, Querbalken und Schwellenlichter erkennbar
  return far(V(RW.thr + 600, 0, 0), V(RW.thr - 900, 380, -820));
}
let tw = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (c.cockpit) { tw = null; dirty = true; return; }
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, follow: !!FOLLOW[id] };
}
const lastCraft = new T.Vector3(); let haveLast = false;
function cockpitCam() {
  craft.updateMatrixWorld(true);
  const p = body.localToWorld(V(21.6, 3.3, 0)), t = body.localToWorld(V(400, 1.2, 0));
  camera.position.copy(p); controls.target.copy(t); camera.lookAt(t);
}

/* ---------- Bedienung ---------- */
const sw = (ids, k, fn) => ids.forEach(id => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); });
sw(['#lblBtn', '#lblBtn2'], 'labels'); sw(['#declBtn', '#declBtn2'], 'decl', () => buildOverlays());
sw(['#netBtn'], 'net', () => buildOverlays()); sw(['#domBtn'], 'dom', () => buildOverlays());
$$('#scSeg [data-s]').forEach(b => b.addEventListener('click', () => act('sc:' + b.dataset.s)));
$$('#v1Seg [data-v]').forEach(b => b.addEventListener('click', () => { S.v1 = b.dataset.v; setMode('to', 0, S.mode === 'to' ? S.view : 'over'); S.play = true; syncUi(); }));
$$('#clSeg [data-c]').forEach(b => b.addEventListener('click', () => act('cl:' + b.dataset.c)));
$$('#ldSeg [data-l]').forEach(b => b.addEventListener('click', () => act('ld:' + b.dataset.l)));
$$('#flapSeg [data-f]').forEach(b => b.addEventListener('click', () => { S.c.flap = +b.dataset.f; recomputeSoon(); syncUi(); }));
$$('#wetSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.c.wet = b.dataset.w === '1'; recomputeSoon(); syncUi(); }));
$$('#lwetSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.lwet = b.dataset.w === '1'; recomputeSoon(); syncUi(); }));
$$('#accSeg [data-a]').forEach(b => b.addEventListener('click', () => { S.c.accFt = +b.dataset.a; recomputeSoon(); syncUi(); }));
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); recomputeSoon(); syncUi(); });
slider('#mSl', v => { S.c.m = v; }); slider('#oatSl', v => { S.c.oat = v; }); slider('#elSl', v => { S.c.elev = v; }); slider('#wSl', v => { S.c.wind = v; }); slider('#slSl', v => { S.c.slope = v; });
slider('#lmSl', v => { S.lm = v; }); slider('#lwSl', v => { S.lwind = v; });
$('#resetBtn').addEventListener('click', () => { stdDay(); setMode(S.mode, 0, S.view); S.play = true; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && RUN && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const wtxt = w => w === 0 ? 'calm' : w > 0 ? `${w} kt headwind (${w / 2} kt counted)` : `${-w} kt tailwind (${-w * 1.5} kt counted)`;
function syncUi() {
  for (const id of ['#lblBtn', '#lblBtn2']) $(id).checked = S.labels; for (const id of ['#declBtn', '#declBtn2']) $(id).checked = S.decl;
  $('#netBtn').checked = S.net; $('#domBtn').checked = S.dom;
  const pr = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v)));
  pr('#scSeg [data-s]', 's', S.sc); pr('#v1Seg [data-v]', 'v', S.v1); pr('#clSeg [data-c]', 'c', S.cl); pr('#ldSeg [data-l]', 'l', S.ld);
  pr('#flapSeg [data-f]', 'f', S.c.flap); pr('#wetSeg [data-w]', 'w', S.c.wet ? 1 : 0); pr('#lwetSeg [data-w]', 'w', S.lwet ? 1 : 0); pr('#accSeg [data-a]', 'a', S.c.accFt);
  $('#mSl').value = S.c.m; setOut('#mOut', fmt(S.c.m) + ' kg' + (S.c.m >= P.AC.mtom ? ' (MTOM)' : ''));
  $('#oatSl').value = S.c.oat; setOut('#oatOut', S.c.oat + ' °C (ISA ' + (Math.round(P.atm(S.c.elev, S.c.oat).isaDev) >= 0 ? '+' : '') + Math.round(P.atm(S.c.elev, S.c.oat).isaDev) + ')');
  $('#elSl').value = S.c.elev; setOut('#elOut', fmt(S.c.elev) + ' ft');
  $('#wSl').value = S.c.wind; setOut('#wOut', wtxt(S.c.wind));
  $('#slSl').value = S.c.slope; setOut('#slOut', S.c.slope === 0 ? 'level' : Math.abs(S.c.slope).toFixed(1) + ' % ' + (S.c.slope > 0 ? 'uphill' : 'downhill'));
  $('#lmSl').value = S.lm; setOut('#lmOut', fmt(S.lm) + ' kg' + (S.lm >= P.AC.mlm ? ' (MLM)' : ''));
  $('#lwSl').value = S.lwind; setOut('#lwOut', wtxt(S.lwind));
  setOut('#clIntro', S.cl === 'oei' ? 'The engine fails at V1 and the crew continues. From 35 ft the take-off flight path has four segments, up to 1,500 ft.' : 'A normal take-off with both engines: the same four phases, but with a much steeper climb.');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = RUN ? RUN.T : 1; tSl.value = S.t; setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'to' ? SC_T[S.sc] : S.mode === 'climb' ? (S.cl === 'oei' ? 'Climb, one engine' : 'Climb, all engines') : (S.ld === 'demo' ? 'Landing, demonstrated' : 'Landing, everyday'));
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  setHtml('#declTab', '<tr><th>Runway 27</th><th>m</th></tr>' + [['TORA', 'Take-off run available', DL.tora], ['TODA', 'TORA + clearway 300 m', DL.toda], ['ASDA', 'TORA + stopway 200 m', DL.asda], ['LDA', 'From the displaced threshold', DL.lda]]
    .map(([a, b, v]) => `<tr><td><b>${a}</b><small>${b}</small></td><td><b>${fmt(v)}</b></td></tr>`).join(''));
  const sp = [['All engines', 'TOD × 1.15'], ['Screen height', '35 ft (wet, one engine: 15 ft)'], ['Accelerate-stop', '+ 2 s at V1'], ['Reverse thrust', 'credited only wet or contaminated'], ['Clearway', '≤ ½ TORA, 1.25 % plane'],
    ['V1', 'VMCG ≤ V1 ≤ VR, ≤ VMBE'], ['V2', '≥ 1.13 VSR, ≥ 1.10 VMCA'], ['2nd segment, twin', '≥ 2.4 % gross'], ['Final segment, twin', '≥ 1.2 % gross'], ['Net path, twin', 'gross − 0.8 %, 35 ft clear'],
    ['Landing, jet', 'demonstrated ÷ 0.6'], ['Wet landing', '× 1.15'], ['VREF', '≥ 1.23 VSR0'], ['Wind', '50 % headwind, 150 % tailwind']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let evBuilt = null;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 120 : 400)) return; lastPanel = now;
  if (S.mode === 'to' && !$('[data-panel=to]').hidden) { drawRwy(); drawBf(); toTables(); const e = $('#toEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
  if (S.mode === 'climb' && !$('[data-panel=climb]').hidden) { drawClimb(); climbTables(); const e = $('#clEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, climbEvents()); } markEv(e); }
  if (S.mode === 'ldg' && !$('[data-panel=ldg]').hidden) { drawLdg(); ldgTables(); const e = $('#ldEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
}
let last = performance.now(), lastUi = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  const spd = S.mode === 'climb' ? 6 : 1;
  if (S.play && RUN) { S.t = Math.min(RUN.T, S.t + dt * spd); if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  // Höhen strecken (nur im Steigflug)
  if (Math.abs(EXH.v - EXH.to) > 0.001) { EXH.v = lerp(EXH.v, EXH.to, clamp(dt * 4, 0, 1)); if (Math.abs(EXH.v - EXH.to) < 0.01) EXH.v = EXH.to; world.scale.y = EXH.v; dirty = true; }
  const before = craft.position.clone();
  placeCraft(); spinFans(dt); acLights(now / 1000); if (FANS.length) dirty = true;
  // Kameras, die dem Flugzeug folgen, gehen mit
  const delta = craft.position.clone().sub(before);
  if (S.view === 'cockpit') cockpitCam();
  else if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); }
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else {
    if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); }
    if (controls.update()) dirty = true;
  }
  controls.enabled = S.view !== 'cockpit';
  // Nahebene nach dem Abstand
  const dist = camera.position.distanceTo(controls.target), nr = clamp(dist * 0.02, 0.3, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false;
    drawHud();
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    dirty = true;
  }
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { to: 'to', climb: 'climb', ldg: 'ldg' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0, n === 'climb' ? 'over' : n === 'ldg' ? 'side' : 'chase'); S.play = true; } syncUi(); }, onLayout: resize });
resize(); setMode('to', 0, 'over'); EXH.v = EXH.to; world.scale.y = EXH.v; syncUi(); go('over', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.STR = { S, U, LLS, go, act, openLesson, setMode, setTime, syncUi, recompute, camera, controls, P, get RUN() { return RUN; }, get TO() { return TO; }, get cur() { return cur; }, A321: () => A321 };
