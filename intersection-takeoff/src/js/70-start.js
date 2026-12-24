// Start: Zeit, Kameras, Bedienung, Info, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, RUN.T); changed(); }
let recT = 0;
function recomputeSoon() { clearTimeout(recT); recT = setTimeout(() => { recompute(); if (S.view !== 'sign') replay(); syncUi(); }, 90); }
function setMode(m) { if (S.mode === m) return; leave(); if (m === 'offer') { newCase(); go('sign'); return; } S.mode = m; atNow = null; if (S.mode === 'line') S.q.pos = 'B'; offUi(); recompute(); replay(); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All', 'run offer'], ['side', 'From the side', 'Side', 'run offer'], ['chase', 'Behind', 'Behind', 'run offer'], ['end', 'Runway end', 'End', 'run offer'], ['sign', 'Holding point', 'Sign', 'run offer'], ['top', 'From above', 'Above', 'line'], ['near', 'Low, from behind', 'Behind', 'line'], ['nose', 'Nose wheels', 'Nose', 'line'], ['wside', 'Lift-off point', 'Side', 'wake'], ['wover', 'From above', 'Above', 'wake'], ['wchase', 'Behind the A321', 'Behind', 'wake'], ['cockpit', 'Cockpit', 'Cockpit', 'run line offer wake']];
const HOME = { run: 'over', line: 'top', wake: 'wside', offer: 'sign' }, fits = (v, m) => !(v === 'cockpit' && m === 'line' && S.lu.ac === 'a350') && VIEWS.find(z => z[0] === v)[3].split(' ').includes(m), FOLLOW = { side: 1, chase: 1, cockpit: 1, near: 1, wchase: 1 };
function buildViews() {
  const seg = $('#camSeg'); seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const ckEye = () => PWc(3.52, 4.60, -0.10);
// Bugräder: feste Kamera am Pistenrand schwenkt mit, LSN = Ort der Bugräder nach dem Aufrollen
const noseAt = () => { const s = cur.a, a = (s.a0 || 0) * DEG, w = IS.AC[S.mode === 'line' ? S.lu.ac : 'a321'].WB; return V(s.x + w * Math.cos(a), 2, (s.z || 0) + w * Math.sin(a)); };
const LSN = () => RUN.U ? RUN.U.N : 30;
function camPose(id) {
  const ph = phone(), asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(ph ? 1.15 : 1, 1.35 / asp), s = cur.a, c = V(s.x, s.h, s.z || 0), base = RT.RWY[S.q.pos] || 0, big = S.lu.ac === 'a350' && S.mode === 'line' ? 1.5 : 1, far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (id === 'cockpit' && S.ck && AK) { craft.updateMatrixWorld(true); const m = AK.du[S.ck], q = face(Array.isArray(m) ? m[0] : m), d = (S.ck === 'mcdu' ? 0.185 : 0.36) * Math.max(1, 1.05 / asp); return { t: q.c, p: q.c.clone().addScaledVector(q.n, d) }; }
  if (id === 'cockpit') { craft.updateMatrixWorld(true); const a = asp < 1 ? 0.35 : 0; return { p: craft.localToWorld(ckEye().add(V(-a, 0.05, 0))), t: craft.localToWorld(PWc(2.62, 4.33, 0.05)) }; }
  if (id === 'end') return { t: c.clone().add(V(0, 5, 0)), p: V(RW.L + 330, 11, -64) };
  if (id === 'side') return far(c.clone().add(V(7, 6, 6)), c.clone().add(V(20, 21, 98)));
  if (id === 'chase' || id === 'wchase') return far(c.clone().add(V(id === 'wchase' ? 40 : 7, 3.5, 1)), c.clone().add(V(-62, 20, 27)));
  if (id === 'sign') { const x = IS.cx(S.q.pos), g = Math.max(1, 1.2 / asp); return { t: V(x + 18.2, S.mode === 'offer' ? (ph ? -2.6 : 0.4) : 2.3, -RW.H - 60), p: V(x + 20.5, 2.6 + g, -RW.H - 73 - 12 * g) }; }
  if (id === 'top') return far(V(base + 22 * big, 0, 1), V(base - 18 * big, 118 * big, 74 * big));
  if (id === 'near') return far(c.clone().add(V(9 * big, 2, 0)), c.clone().add(V(-36 * big, 17 * big, 30 * big)));
  if (id === 'nose') return { t: noseAt(), p: V(base + LSN() + 17 * big, 5.5 * big, 25) };
  if (id === 'wside') return far(V(IS.HV.x + 330, 34, 0), V(IS.HV.x + 20, 105, 430));
  if (id === 'wover') return far(V(IS.HV.x + 250, 0, 0), V(IS.HV.x - 560, 520, 620));
  // Übersicht: vom Anfang her (Ort des Starts vorn und gross), bei Ausfall oder Abbruch vom Ende her (dort entscheidet es sich)
  const F = RUN.a, e = S.ev !== 'none' || F && F.off; return e ? far(V(RW.L - 760, 0, 30), V(RW.L + 330, 390, 590)) : far(V(860, 0, 40), V(-330, 450, 700));
}
let tw = null;
function go(id, instant, keep, ck0) {
  if (!fits(id, S.mode)) { id = HOME[S.mode]; ck0 = null; keep = false; } const was = S.view; S.ck = id === 'cockpit' && keep ? ck0 || S.ck : null; S.view = id; $$('#camSeg [data-v]').forEach(b => { b.hidden = !fits(b.dataset.v, S.mode); }); $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 60; });
  const ck = id === 'cockpit', fv = ck ? 62 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  cockpitOpen(ck); document.body.classList.toggle('in-ck', ck); controls.enabled = id !== 'end'; controls.minDistance = ck ? 0.05 : id === 'nose' ? 1.5 : 8; controls.maxDistance = ck ? 1.6 : 40000; controls.enablePan = !ck; dirty = true;
  placeCraft(); if (ck) placeCockpit(); const c = camPose(id);
  if (instant || ck || was === 'cockpit' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (controls.enabled) controls.update(); tw = null; placeCraft(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200, follow: !!FOLLOW[id] };
}

/* ---------- Bedienung ---------- */
const segs = { '#posSeg': 'pos', '#numSeg': 'num', '#evSeg': 'ev', '#sfcSeg': 'sfc', '#cmpSeg': 'cmp', '#manSeg': 'man', '#acSeg': 'ac', '#lmSeg': 'lm', '#wposSeg': 'wpos', '#sepSeg': 'sep' };
const val = k => String({ num: S.num, ev: S.ev, cmp: S.cmp, ac: S.lu.ac, lm: S.lu.man, wpos: S.w.pos, sep: S.w.sep }[k] === undefined ? S.q[k] : { num: S.num, ev: S.ev, cmp: S.cmp, ac: S.lu.ac, lm: S.lu.man, wpos: S.w.pos, sep: S.w.sep }[k]);
for (const id in segs) $$(id + ' [data-v]').forEach(b => b.addEventListener('click', () => act(segs[id] + ':' + b.dataset.v)));
$('#alBtn').addEventListener('change', e => act('al:' + (e.target.checked ? 1 : 0))); $('#togaBtn').addEventListener('change', e => { S.toga = e.target.checked ? 'late' : null; recompute(); replay(); syncUi(); }); $('#lcBtn').addEventListener('change', e => act('lc:' + (e.target.checked ? 1 : 0)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const slider = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); recomputeSoon(); });
slider('#mSl', v => { S.q.m = v * 1000; }); slider('#windSl', v => { S.q.wind = v; }); slider('#oatSl', v => { S.q.oat = v; }); slider('#stSl', v => { S.lu.st = v; }); slider('#xSl', v => { S.lu.X = v; });
$('#stdBtn').addEventListener('click', () => { act('std:1'); go('over'); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const parked = () => S.mode === 'offer' && !TR.done;
function togglePlay() { if (parked()) return; if (S.view === 'sign') { go('over'); S.play = false; } if (!S.play && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (parked()) return; if (S.view === 'sign') go('over'); setTime(0); S.play = true; syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.25, 0.25: 0.5, 0.5: 1 }[S.rate] || 1; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; if (S.view === 'sign' && !parked()) go('over'); setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const rateTxt = () => ({ 1: '×1', 0.5: '×½', 0.25: '×¼' })[S.rate] || '×1';
function syncUi() {
  const q = S.q; for (const id in segs) $$(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === val(segs[id])))); document.body.classList.toggle('no-time', S.view === 'sign');
  const sl = (id, v, t, z) => { const e = $(id); if (document.activeElement !== e || +e.value !== v) e.value = v; setOut(t, z); };
  sl('#mSl', q.m / 1000, '#mO', tons(q.m) + ' t'); sl('#windSl', q.wind, '#windO', windTxt(q.wind)); sl('#oatSl', q.oat, '#oatO', q.oat + ' °C'); $('#stSl').max = S.lu.ac === 'a350' ? 72 : 75; $('#stSl').disabled = $('#xSl').disabled = S.lu.man === 'line'; sl('#stSl', S.lu.st, '#stO', S.lu.man === 'line' ? 'as the line needs' : Math.round(S.lu.st) + '°'); sl('#xSl', S.lu.X, '#xO', S.lu.X.toFixed(1) + ' m');
  $('#alBtn').checked = S.al; $('#togaBtn').checked = !!S.toga; $('#lcBtn').checked = S.lu.cmp; $('#lblBtn').checked = S.labels;
  tSl.max = RUN.T; tSl.step = 0.02; tSl.value = S.t; setOut('#tOut', mmss(S.t)); setOut('#rateBtn', rateTxt()); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); changed();
}
function buildInfo() {
  const sp = [['Intersection take-off', 'a take-off from a taxiway entry other than the runway beginning; the pilot asks for it or accepts an offer'], ['Declared distances', 'published for each intersection in the AIP (AD 2.13)'], ['CAT.POL.A.205', 'accelerate-stop distance ≤ ASDA, take-off distance ≤ TODA (clearway at most half the TORA), take-off run ≤ TORA, one V<sub>1</sub> for stop and go'], ['Line-up allowance', 'loss of runway length due to alignment, usually for a 90° entry and a 180° turnaround'], ['TORA, TODA', 'corrected to the main wheels'], ['ASDA', 'corrected to the nose wheels'], ['A321, 45 m runway', '90° entry: 12.6 m and 29.5 m'], ['Where it starts', 'differs between countries: at the edge or on the centre line of the taxiway. Read the AIP'], ['Sign', 'yellow, remaining TORA in metres with an arrow'], ['Wake turbulence', 'behind HEAVY 2 min, from an intermediate part of the runway 3 min; behind SUPER 3 and 4 min'], ['Commander', 'decides, and may always decline']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''); buildLuTable();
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
function drawPanels(now) { if (now - lastPanel < 400) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('run')) runPanel(); if (vis('line')) linePanel(); }
let last = performance.now(), lastUi = 0; const _p0 = new T.Matrix4(), _p1 = new T.Matrix4(), _b = V();
// Beim Warten hinter dem schweren Flugzeug läuft die Zeit schneller
const pace = () => S.mode === 'wake' && S.t > HVT + 9 && S.t < S.w.sep - 4 ? 12 : S.mode === 'wake' && S.t < HVT + 9 ? 1.6 : 1;
function step(now, dt) {
  if (S.play && S.view === 'sign') S.play = false;
  if (S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate * pace()); if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  const ck = S.view === 'cockpit', A = actor(), k0 = A.scale.x; _b.copy(A.position); A.updateMatrixWorld(); _p0.copy(A.matrixWorld);
  if (dirty || S.play) placeCraft(); spinFans(dt); acLights(now / 1000); if (ck) placeCockpit(); wakeM.uniforms.uT.value = now / 1000 % 1000; if (WG.visible) dirty = true; stepVols(now / 1000 % 1000); if (VOLS.some(v => v.b.visible)) dirty = true;
  const delta = A.position.clone().sub(_b);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); } else if (S.view === 'end') tw.t1.add(delta); else if (S.view === 'nose') tw.t1.copy(noseAt());
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target);
  } else if (S.view === 'end') { controls.target.copy(craft.position).add(V(0, 5, 0)); camera.lookAt(controls.target); }
  else if (S.view === 'nose') { controls.target.copy(noseAt()); camera.lookAt(controls.target); }
  else if (ck) { A.updateMatrixWorld(true); _p1.copy(_p0).invert().premultiply(A.matrixWorld); if (k0 === A.scale.x) { camera.position.applyMatrix4(_p1); controls.target.applyMatrix4(_p1); } if (controls.update()) dirty = true; }
  else { if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; }
  if (S.view === 'end' && !tw) { const d = camera.position.distanceTo(controls.target), f = clamp(2 * Math.atan(50 / d) / DEG, 6, 44); if (Math.abs(f - camera.fov) > 0.02) { camera.fov = f; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(f / 2 * DEG) / stage.clientHeight; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; } }
  const dist = camera.position.distanceTo(controls.target), nr = ck || S.view === 'end' ? 2 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.3, 60); if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; }
  if (dirty) { render(); updLabels(); dirty = false; } updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Cockpit in zwei Durchgängen: erst die Landschaft, dann das Flugzeug mit eigener naher Schnittebene
function render() {
  if (S.view !== 'cockpit') { camera.layers.enable(0); camera.layers.enable(1); renderer.render(scene, camera); return; }
  camera.layers.set(0); renderer.render(scene, camera); renderer.autoClear = false; renderer.clearDepth(); camera.layers.set(1); const n = camera.near, f = camera.far; camera.near = 0.04; camera.far = 60; camera.updateProjectionMatrix(); const bg = scene.background; scene.background = null; const hi = hemiL.intensity; hemiL.intensity = hi * 0.62; renderer.shadowMap.autoUpdate = false; renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true; hemiL.intensity = hi; scene.background = bg; camera.near = n; camera.far = f; camera.updateProjectionMatrix(); renderer.autoClear = true;
}
let hold = !!window.ISEC3D_HOLD;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); buildViews(); recompute(); S.t = 0; placeCraft();
const TABM = { run: 'run', line: 'line', wake: 'wake', decide: 'offer' };
Rahmen.init({ onTab: n => { if (!RUN.a) return; const was = S.mode; if (TABM[n]) { setMode(TABM[n]); if (was !== S.mode) go(HOME[S.mode]); } else if (n === 'lessons' && curLes >= 0 && S.mode !== (lessonItems[curLes].set.mode || 'run')) setupLesson(curLes); syncUi(); }, onLayout: resize });
resize(); go('over', true); syncUi(); lastAsp = camera.aspect;
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.ISEC3D = { S, IS, RT, RUN, TR, cur, go, act, openLesson, setTime, syncUi, recompute, camera, controls, lessonItems, renderer, scene, craft, HVY, step, newCase, answer, camPose, hold: v => { hold = v; }, endTween: () => { if (tw) tw.s = -1e9; } };
