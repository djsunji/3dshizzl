// Start: Teil wählen, Zeit, Kameras (fest oder dem Flugzeug folgend), Bedienung, Info, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil und Zeit ---------- */
let uiDirty = true, lastPanel = 0, evBuilt = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  recompute(); buildViews(); setTime(t || 0); placeCraft(0);
  const V0 = VIEWS[viewKey()].map(v => v[0]); go(V0.includes(view) ? view : 'over');
  evBuilt = null; changed();
}
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { recompute(); setTime(0); S.play = S.mode !== 'still'; evBuilt = null; syncUi(); }, 160); }

/* ---------- Kameras ---------- */
const VIEWS = {
  rwy: [['over', 'Overview', 'All'], ['low', 'Close to the surface', 'Surface'], ['thirds', 'The three thirds', 'Thirds'], ['rubber', 'Touch-down zone', 'TDZ']],
  run: [['over', 'Overview', 'All'], ['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['wheels', 'At the wheels', 'Wheels'], ['nose', 'From the cockpit', 'Cockpit']],
};
const viewKey = () => S.mode === 'wx' || S.mode === 'still' ? 'rwy' : 'run';
const FOLLOW = { chase: 1, side: 1, wheels: 1, nose: 1 };
function buildViews() {
  const k = viewKey(), L = VIEWS[k], seg = $('#camSeg'); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.3 : 1, 1.25 / asp), c = craft.position;
  const far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  const yaw = craft.rotation.y;
  const rel = (x, y, z) => c.clone().add(V(x * Math.cos(yaw) + z * Math.sin(yaw), y, -x * Math.sin(yaw) + z * Math.cos(yaw)));
  if (id === 'nose') return { cockpit: true, t: V(), p: V() };
  if (viewKey() === 'rwy') {
    if (id === 'low') return far(V(560, 0, 4), V(470, 4.2, -16));
    if (id === 'thirds') return far(V(1400, 0, -40), V(1400, 560, 980));
    if (id === 'rubber') return far(V(640, 0, 0), V(330, 6, -14));
    return far(V(1250, 0, 0), V(-650, 300, -900));
  }
  if (id === 'chase') return far(rel(6, 5, 0), rel(-62, 17, -16));
  if (id === 'side') return far(rel(6, 3, 0), rel(-30, 22, -110));
  if (id === 'wheels') return { t: rel(4, 1.2, -2), p: rel(-16, 2.2, -14) };
  return far(V(1300, 0, 0), V(-600, 330, -1050));
}
let tw = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id)));
  if (c.cockpit) { tw = null; dirty = true; return; }
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, follow: !!FOLLOW[id] };
}
function cockpitCam() {
  craft.updateMatrixWorld(true);
  const p = body.localToWorld(V(21.6, 3.3, 0)), t = body.localToWorld(V(400, 1.2, 0));
  camera.position.copy(p); controls.target.copy(t); camera.lookAt(t);
}

/* ---------- Bedienung ---------- */
const PRE_OPTS = Object.entries(PRE).map(([k, p]) => `<option value="${k}">${p.n} · RWYCC ${P.runway(p.th, p.oat).worst}</option>`).join('');
$('#preSel').innerHTML = PRE_OPTS + '<option value="own" disabled>Your own runway (Runway tab)</option>'; $('#preSel2').innerHTML = $('#preSel').innerHTML;
for (const id of ['#preSel', '#preSel2']) $(id).addEventListener('change', e => act('pre:' + e.target.value));
$$('#abSeg [data-v]').forEach(b => b.addEventListener('click', () => act('ab:' + b.dataset.v)));
$$('#revSeg [data-v]').forEach(b => b.addEventListener('click', () => act('rev:' + b.dataset.v)));
$$('#tocSeg [data-v]').forEach(b => b.addEventListener('click', () => act('toc:' + b.dataset.v)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#fixBtn').addEventListener('change', e => act('fix:' + (e.target.checked ? 1 : 0)));
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); recomputeSoon(); syncUi(); });
slider('#mSl', v => { S.m = v; }); slider('#wSl', v => { S.wind = v; }); slider('#xwSl', v => { S.xw = v; }); slider('#psiSl', v => { S.psi = v; }); slider('#tomSl', v => { S.tom = v; });
slider('#oatSl', v => { S.oat = v; toStill(); });
// Editor der Drittel
const OPT_K = Object.entries(P.CONT).map(([k, c]) => `<option value="${k}">${c.n}</option>`).join('');
$('#thEds').innerHTML = [0, 1, 2].map(i => `<div class="thEd" data-i="${i}"><b>${['First third · touch-down zone', 'Middle third', 'Last third · far end'][i]}</b><select aria-label="Surface">${OPT_K}</select>
<div class="slrow drow"><span>Depth</span><output class="dOut"></output></div><input type="range" class="dSl" min="1" max="30" step="1" aria-label="Depth">
<div class="ar-seg" role="group" aria-label="Coverage">${[25, 50, 75, 100].map(c => `<button type="button" data-cov="${c}">${c} %</button>`).join('')}</div></div>`).join('');
function toStill() { if (S.mode === 'wx') { S.mode = 'still'; } }
$$('.thEd').forEach(e => { const i = +e.dataset.i;
  e.querySelector('select').addEventListener('change', ev => { const k = ev.target.value; S.th[i] = { k, d: P.CONT[k].dp ? (S.th[i].d || 6) : 0, cov: S.th[i].cov || 100 }; S.pre = ''; toStill(); recomputeSoon(); syncUi(); });
  e.querySelector('.dSl').addEventListener('input', ev => { S.th[i].d = +ev.target.value; S.pre = ''; toStill(); recomputeSoon(); syncUi(); });
  e.querySelectorAll('[data-cov]').forEach(b => b.addEventListener('click', () => { S.th[i].cov = +b.dataset.cov; S.pre = ''; toStill(); recomputeSoon(); syncUi(); })); });
$('#stList').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) act('st:' + b.dataset.st); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && RUN && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  pr('#abSeg [data-v]', S.ab); pr('#revSeg [data-v]', S.rev); pr('#tocSeg [data-v]', S.toc);
  const pv = S.pre && PRE[S.pre] && JSON.stringify(PRE[S.pre].th) === JSON.stringify(S.th) ? S.pre : 'own';
  for (const id of ['#preSel', '#preSel2']) $(id).value = pv;
  $('#mSl').value = S.m; setOut('#mOut', fmt(S.m) + ' kg' + (S.m >= P.AC.mlm ? ' (MLM)' : ''));
  $('#wSl').value = S.wind; setOut('#wOut', S.wind === 0 ? 'calm' : S.wind > 0 ? S.wind + ' kt headwind' : -S.wind + ' kt tailwind');
  $('#xwSl').value = S.xw; setOut('#xwOut', S.xw === 0 ? 'none' : Math.abs(S.xw) + ' kt from the ' + (S.xw > 0 ? 'left' : 'right'));
  $('#psiSl').value = S.psi; setOut('#psiOut', S.psi + ' psi (' + (S.psi / 14.504).toFixed(1) + ' bar)');
  $('#tomSl').value = S.tom; setOut('#tomOut', fmt(S.tom) + ' kg');
  $('#fixBtn').checked = S.fix; $('#lblBtn').checked = S.labels;
  tSl.max = RUN ? RUN.T : 1; tSl.value = S.t; setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
  $('#timebar').style.visibility = S.mode === 'still' ? 'hidden' : '';
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'wx' ? 'A winter day' : S.mode === 'still' ? 'Runway' : S.mode === 'ldg' ? 'Landing' : 'Take-off');
  thirdLabels();
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Wet', 'water up to 3 mm (damp included)'], ['Contaminated', 'more than 25 % covered'], ['RWYCC', '6 dry … 0 less than poor, per third'], ['Report order', 'from the lower runway number'],
    ['Coverage', '25, 50, 75, 100 %; under 10 % not reported'], ['Compacted snow', 'code 4 at −15 °C or colder, else 3'], ['Water or slush > 3 mm', 'code 2'], ['Ice', 'code 1; wet ice code 0'],
    ['Dynamic aquaplaning', 'V = 9 × √p (psi), 34 × √p (bar)'], ['Tyre not turning', 'V ≈ 7.7 × √p'], ['Autobrake LO / MED', 'about 1.7 / 3 m/s²'], ['Reverse', 'idle at about 70 kt'],
    ['Landing at arrival', 'distance for the reported code × 1.15'], ['Dispatch dry / wet', '÷ 0.6 / × 1.15'], ['Dispatch contaminated', 'larger of wet and 1.15 × contaminated'], ['Take-off', 'max 12.7 mm water or slush, no flex thrust']];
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
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 150 : 400)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('rwy')) rwyPanel();
  if (vis('ldg') && S.mode === 'ldg') { ldgPanel(); const e = $('#ldEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
  if (vis('to') && S.mode === 'to') { toPanel(); const e = $('#toEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
}
let last = performance.now(), lastUi = 0, lastStage = -1;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  let dtp = 0;
  if (S.play && RUN && S.mode !== 'still') { const t0 = S.t; S.t = Math.min(RUN.T, S.t + dt); dtp = S.t - t0; if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  const before = craft.position.clone();
  placeCraft(dtp); spinFans(dt); acLights(now / 1000); stepParticles(dtp); stepPrecip(dt); setSock();
  if (FANS.length && !parked()) dirty = true;
  if (S.mode === 'wx' && S.stage !== lastStage) { lastStage = S.stage; thirdLabels(); lastPanel = 0; }
  const delta = craft.position.clone().sub(before);
  if (S.view === 'nose' && !parked()) cockpitCam();
  else if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); }
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else {
    if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); }
    if (controls.update()) dirty = true;
  }
  controls.enabled = S.view !== 'nose';
  const dist = camera.position.distanceTo(controls.target), nr = clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t; dirty = true;
  }
  VOLU.uSun.value.copy(SUN);
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildMatrix(); buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { rwy: 'still', ldg: 'ldg', to: 'to' };
Rahmen.init({ onTab: n => { const m = TAB_MODE[n]; if (m && !(m === 'still' && (S.mode === 'wx' || S.mode === 'still')) && S.mode !== m) { setMode(m, 0, m === 'ldg' ? 'side' : m === 'to' ? 'chase' : 'over'); S.play = m !== 'still'; } syncUi(); }, onLayout: resize });
resize(); setMode('wx', 0, 'over'); syncUi(); go('over', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.PZ = { S, U, CU, go, act, openLesson, setMode, setTime, syncUi, recompute, camera, controls, P, PRE, STAGES, get RUN() { return RUN; }, get cur() { return cur; }, A321: () => A321, STRAT };
