// Start: Teil wählen, Zeit, Kameras (fest oder einem Flugzeug folgend), Bedienung, Info, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil und Zeit ---------- */
let uiDirty = true, lastPanel = 0, evBuilt = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  recompute(); buildViews(); setTime(t || 0); place(); go(view || 'over');
  evBuilt = null; changed();
}
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { const keep = S.t; recompute(); setTime(Math.min(keep, RUN.T)); evBuilt = null; syncUi(); }, 160); }

/* ---------- Kameras ---------- */
const VIEWS = {
  wake: [['over', 'Overview', 'All'], ['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['back', 'Low, behind', 'Low'], ['cut', 'Cross-section', 'Cut']],
  sep: [['over', 'Overview', 'All'], ['chase', 'Behind the follower', 'Behind'], ['side', 'From the side', 'Side'], ['cockpit', 'From the nose', 'Nose'], ['back', 'Runway', 'Runway']],
  shear: [['over', 'Overview', 'All'], ['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['cockpit', 'From the nose', 'Nose']],
};
const FOLLOW = { chase: 1, side: 1, cockpit: 1 };
function buildViews() {
  const L = VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const camSlot = () => S.mode === 'sep' ? SB : SA;
const EYE = { e195: [23.3, 4.6], heavy: [34.8, 7.7], c172: [0.9, 1.35], jet: [18, 4] };
function camPose(id) {
  const f = Math.max(phone() ? 1.35 : 1, 1.15 / Math.max(0.5, camera.aspect)), sl = camSlot(), c = sl.craft.position.clone(), s = Math.max(AC[sl.type || 'e195'].len, 22);
  const far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'cockpit') return { cockpit: true };
  if (id === 'chase') return far(c.clone().add(V(0, s * 0.12, 0)), c.clone().add(V(-1.9 * s, 0.55 * s, -0.5 * s)));
  const R = RUN;
  if (id === 'side') {
    if (S.mode === 'sep') { const a = SA.craft.position, m = a.clone().add(c).multiplyScalar(0.5), d = Math.max(800, a.distanceTo(c)); return far(m, m.clone().add(V(0, d * 0.12, -d * 1.25))); }
    if (S.mode === 'shear') {   // A321 und Fallböe zusammen: Mitte zwischen Flugzeug und Wolkenfuss, Abstand nach dem Weg dazwischen
      const u = MBG.userData || {}, xm = u.xc !== undefined ? u.xc : c.x + 2000, dx = Math.abs(xm - c.x), m = V(c.x * 0.6 + xm * 0.4, (c.y + CB) * 0.42, 0), d = Math.max(1700, dx * 1.25 + 1000);
      return far(m, m.clone().add(V(0, 0.08 * d, -d)));
    }
    if (R.sit === 'alt') return far(c.clone().add(V(-4500, -90, 0)), c.clone().add(V(-4500, 60, -7500)));
    return far(c.clone().add(V(-700, -10, 0)), c.clone().add(V(-700, 60, -2300)));
  }
  if (id === 'cut') {
    // Querschnitt jetzt (auch wenn die Pfeile aus sind); sonst dort, wo er entstehen wird
    const W = R.W, x = cutX(), b = AC[R.gen].b, f = WK.stripNear(W, x, S.t), i = Math.round(f), v = f >= 0 && W.S[i] && W.S[i].run ? WK.stripAt(W, i, S.t - W.S[i].tg) : null;
    const y = v ? (v.yL + v.yR) / 2 : R.sit === 'alt' ? 3000 * FT - 40 : 12, zc = v ? (v.zL + v.zR) / 2 : 0, xx = v ? v.x : x;
    return far(V(xx, y, zc), V(xx - 3.2 * b, y + 0.12 * b, zc - 0.25 * b)); }
  if (S.mode === 'wake') {
    if (id === 'back') { if (R.sit === 'app') return far(V(RW.thr + 500, 12, 0), V(RW.thr - 380, 24, -45)); if (R.sit === 'to') { const x = cutX(); return far(V(x + 500, 30, 0), V(x - 450, 40, -50)); } return far(V(-8200, 820, 0), V(-9800, 960, -160)); }
    if (R.sit === 'app') return far(V(RW.thr - 900, 20, 0), V(RW.thr - 4200, 650, -1900));
    if (R.sit === 'to') return far(V(1900, 60, 0), V(700, 650, -3200));
    return far(V(-9000, 860, 0), V(-12600, 1450, -3600)); // näher: die 777 mit Wirbeln sichtbar, nicht nur als Punkt
  }
  if (S.mode === 'sep') {
    if (id === 'back') return far(V(RW.thr + 350, 15, 0), V(RW.thr - 650, 70, -170));
    if (R.p.kind === 'arr') return far(V(RW.thr - 3800, 150, 0), V(RW.thr - 10500, 1500, -6200));
    return far(V(1900, 80, 0), V(700, 700, -3300));
  }
  const xc = R.R.B ? R.R.B.xc : (R.R.kind === 'app' ? -1450 : 2800);
  if (R.R.kind === 'app') return far(V(xc + 500, 320, 0), V(xc - 3600, 1000, -4600));
  return far(V(xc - 300, 320, 0), V(xc - 4300, 900, -4400));
}
let tw = null;
function go(id, instant) {
  if (!VIEWS[S.mode].some(v => v[0] === id)) id = 'over';
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (c.cockpit) { tw = null; dirty = true; return; }
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, follow: !!FOLLOW[id] };
}
function cockpitCam() {
  const sl = camSlot(); sl.craft.updateMatrixWorld(true);
  const e = EYE[(sl.models[sl.type] || {}).kind] || EYE.e195;
  const p = sl.body.localToWorld(V(e[0], e[1], 0)), t = sl.body.localToWorld(V(e[0] + 400, e[1] - 12, 0)), up = V(0, 1, 0).applyQuaternion(sl.craft.quaternion);
  camera.position.copy(p); controls.target.copy(t); camera.up.copy(up); camera.lookAt(t);
}

/* ---------- Bedienung ---------- */
const sw = (ids, k, fn) => ids.forEach(id => { const e = $(id); if (e) e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); wakeT = -1; changed(); syncUi(); }); });
sw(['#lblBtn', '#lblBtn2'], 'labels'); sw(['#smkBtn', '#smkBtn2'], 'smoke'); sw(['#corBtn'], 'cores'); sw(['#cutBtn'], 'cut');
const tp = t => `<button type="button" data-t="${t}">${AC[t].short}<small>ICAO ${AC[t].icao} · RECAT ${AC[t].recat}</small></button>`;
$('#leadSeg').innerHTML = WK.TYPES.map(tp).join(''); $('#follSeg').innerHTML = WK.TYPES.map(tp).join('');
$$('#genSeg [data-g]').forEach(b => b.addEventListener('click', () => act('gen:' + b.dataset.g)));
$$('#sitSeg [data-s]').forEach(b => b.addEventListener('click', () => act('sit:' + b.dataset.s)));
$$('#airSeg [data-a]').forEach(b => b.addEventListener('click', () => { S.wk.air = b.dataset.a; recomputeSoon(); syncUi(); }));
$$('#schSeg [data-s]').forEach(b => b.addEventListener('click', () => act('scheme:' + b.dataset.s)));
$$('#kindSeg [data-k]').forEach(b => b.addEventListener('click', () => act('kind:' + b.dataset.k)));
$$('#leadSeg [data-t]').forEach(b => b.addEventListener('click', () => act('lead:' + b.dataset.t)));
$$('#follSeg [data-t]').forEach(b => b.addEventListener('click', () => act('foll:' + b.dataset.t)));
$$('#sairSeg [data-a]').forEach(b => b.addEventListener('click', () => { S.sp.air = b.dataset.a; recomputeSoon(); syncUi(); }));
$('#minBtn').addEventListener('click', () => act('min:1'));
$('#techSeg').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) act('tech:' + b.dataset.t); });
$$('#wsKSeg [data-k]').forEach(b => b.addEventListener('click', () => act('wsk:' + b.dataset.k)));
$$('#strSeg [data-s]').forEach(b => b.addEventListener('click', () => act('str:' + b.dataset.s)));
$$('#crewSeg [data-c]').forEach(b => b.addEventListener('click', () => act('crew:' + b.dataset.c)));
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); recomputeSoon(); syncUi(); });
slider('#xwSl', v => { S.wk.xw = v; }); slider('#hwSl', v => { S.wk.hw = v; }); slider('#sxwSl', v => { S.sp.xw = v; }); slider('#sepSl', v => { S.sp.sep = v; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && RUN && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
$('#spdBtn').addEventListener('click', () => { S.speed = S.speed >= 4 ? 1 : S.speed * 2; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const xwTxt = v => v ? v + ' kt from the left' : 'none';
function syncUi() {
  for (const id of ['#lblBtn', '#lblBtn2']) $(id).checked = S.labels; for (const id of ['#smkBtn', '#smkBtn2']) $(id).checked = S.smoke;
  $('#corBtn').checked = S.cores; $('#cutBtn').checked = S.cut;
  const pr = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v)));
  const w = S.wk, p = S.sp, ws = S.ws;
  pr('#genSeg [data-g]', 'g', w.gen); pr('#sitSeg [data-s]', 's', w.sit); pr('#airSeg [data-a]', 'a', w.air);
  $('#xwSl').value = w.xw; setOut('#xwOut', xwTxt(w.xw)); $('#hwSl').value = w.hw; setOut('#hwOut', w.hw === 0 ? 'none' : w.hw > 0 ? w.hw + ' kt headwind' : -w.hw + ' kt tailwind');
  pr('#schSeg [data-s]', 's', p.scheme); pr('#kindSeg [data-k]', 'k', p.kind); pr('#leadSeg [data-t]', 't', p.lead); pr('#follSeg [data-t]', 't', p.foll); pr('#sairSeg [data-a]', 'a', p.air);
  const arr = p.kind === 'arr', sl = $('#sepSl'), m = sepMin(p);
  if (sl._k !== p.kind) { sl._k = p.kind; sl.min = arr ? 2 : 30; sl.max = arr ? 10 : 240; sl.step = arr ? 0.5 : 10; }
  sl.value = p.sep; setOut('#sepOut', (arr ? p.sep + ' NM' : p.sep + ' s') + ' · minimum ' + m.v + (arr ? ' NM' : ' s'));
  if ($('#techSeg')._k !== p.kind) { $('#techSeg')._k = p.kind; $('#techSeg').className = 'pick ' + (arr ? 'three' : ''); $('#techSeg').innerHTML = TECH[p.kind].map(([k, a, b]) => `<button type="button" data-t="${k}">${a}<small>${b}</small></button>`).join(''); }
  pr('#techSeg [data-t]', 't', p.tech);
  $('#sxwSl').value = p.xw; setOut('#sxwOut', xwTxt(p.xw));
  pr('#wsKSeg [data-k]', 'k', ws.kind); pr('#strSeg [data-s]', 's', ws.str); pr('#crewSeg [data-c]', 'c', ws.crew);
  $$('#crewSeg [data-c]').forEach(b => { if (b.dataset.c === 'avoid') b.querySelector('small').textContent = ws.kind === 'app' ? 'Predictive warning' : 'Waits on the ground'; });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = RUN ? RUN.T : 1; tSl.value = S.t; setOut('#tOut', Math.floor(S.t + 1e-6) + ' s'); setOut('#spdBtn', S.speed + '×');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const row = (n, m, i, r) => `<tr><td><b>${n}</b></td><td>${m}</td><td>${i}</td><td>${r}</td></tr>`;
  setHtml('#catTab', '<tr><th>Aircraft</th><th>MTOM</th><th>ICAO</th><th>RECAT-EU</th></tr>' + row('A380<small>table only</small>', '575 t', 'J Super', 'A') + row('Wide-body twin<small>this model\'s heavy</small>', '300 t', 'H Heavy', 'B') + row('A321neo', '93.5 t', 'M Medium', 'D') + row('Cessna 172', '1.2 t', 'L Light', 'F'));
  const sp = [['Light', 'MTOM ≤ 7,000 kg'], ['Heavy', 'MTOM ≥ 136,000 kg'], ['Arrival H → M', '5 NM (H → L 6, M → L 5)'], ['Arrival H → H', '4 NM'], ['Behind a Super', 'H 5, M 7, L 8 NM'], ['Departure H → M or L', '2 min'], ['Intermediate take-off', '3 min'], ['Vortices sink', '300–500 ft/min'],
    ['Level off', '500–900 ft below'], ['Near the ground', 'outwards 2–3 kt'], ['Microburst', '< 4 km, 5–15 min'], ['Downdraft', 'up to 6,000 ft/min'], ['Escape', 'TOGA, pitch 15°, no config change'], ['Reactive warning', 'about 50–1,500 ft']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  smokeU.uPx.value = PX.k; smokeU.uPR.value = renderer.getPixelRatio();
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 150 : 400)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (S.mode === 'wake' && vis('wake')) { wakeTables(); drawWake(); const e = $('#wkEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
  if (S.mode === 'sep' && vis('sep')) { sepTables(); drawSep(); const e = $('#spEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
  if (S.mode === 'shear' && vis('shear')) { shearTables(); drawShear(); const e = $('#wsEv'); if (evBuilt !== RUN) { evBuilt = RUN; evList(e, RUN.E); } markEv(e); }
}
let last = performance.now(), lastUi = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && RUN) { S.t = Math.min(RUN.T, S.t + dt * S.speed); if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  const sl = camSlot(), before = sl.craft.position.clone();
  place(); spinSlots(dt); if (SA.on || SB.on) dirty = true;
  if (MBG.visible) { animFlow(now / 1000); dirty = true; }
  const delta = sl.craft.position.clone().sub(before);
  if (S.view === 'cockpit') cockpitCam();
  else {
    if (camera.up.y !== 1) { camera.up.set(0, 1, 0); }
    if (tw) {
      const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); }
      camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
      if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
    } else {
      if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); }
      if (controls.update()) dirty = true;
    }
  }
  controls.enabled = S.view !== 'cockpit';
  const dist = camera.position.distanceTo(controls.target), nr = S.view === 'cockpit' ? 0.25 : clamp(dist * 0.02, 0.3, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false;
    drawHud();
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    dirty = true;
  }
  if (dirty) { if (cloud.visible && MBG.visible && !CLV) CLW.sort(camera); renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { wake: 'wake', sep: 'sep', shear: 'shear' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0, n === 'sep' ? 'chase' : n === 'shear' ? 'side' : 'over'); S.play = true; } syncUi(); }, onLayout: resize });
resize(); setMode('wake', 0, 'over'); syncUi(); go('over', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.WBS = { S, WK, go, act, openLesson, setMode, setTime, syncUi, recompute, camera, controls, SA, SB, get RUN() { return RUN; }, get cur() { return cur; }, get cutInfo() { return cutInfo; }, cutArr, CUT, A321: () => A321 };
