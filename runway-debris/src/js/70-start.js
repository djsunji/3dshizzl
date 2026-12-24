// Start: Zeit, Kameras, Bedienung, Info, hell und dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, RUN.T); changed(); }
function setMode(m) { if (S.mode === m) return; if (m === 'case') { newCase(); return; } S.mode = m; S.rate = 1; caseUi(); recompute(); replay(); }
/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All', 'run'], ['side', 'From the side', 'Side', 'run'], ['chase', 'Behind', 'Behind', 'run'], ['wheel', 'Wheel 2', 'Wheel', 'run'], ['tank', 'Tank 5', 'Tank', 'run'], ['map', 'Runway afterwards', 'After', 'run'], ['lab', 'From the side', 'Side', 'tyre'], ['low', 'Low, from the front', 'Front', 'tyre'], ['obj', 'The object', 'Object', 'tyre'], ['efront', 'In front', 'Front', 'eng'], ['eside', 'From the side', 'Side', 'eng'], ['fover', 'Whole runway', 'All', 'find'], ['ftrk', 'Close up', 'Close', 'find'], ['fcar', 'Driver', 'Driver', 'find'], ['fsens', 'Sensor', 'Sensor', 'find'], ['row', 'Row of objects', 'Row', 'clear'], ['rside', 'Vehicle', 'Vehicle', 'clear'], ['rtop', 'From above', 'Above', 'clear'], ['eye', '', '', 'case'], ['twr', '', '', 'case'], ['fnd', '', '', 'case'], ['gar', '', '', 'case'], ['apr', '', '', 'case']];
const HOME = { run: 'over', tyre: 'lab', eng: 'efront', find: 'fover', clear: 'row', case: 'eye' }, FOLLOW = { side: 1, chase: 1, wheel: 1, tank: 1, lab: 1, low: 1, ftrk: 1, fcar: 1, eye: 1 };
const fits = (v, m) => VIEWS.find(z => z[0] === v)[3] === m && !(v === 'fsens' && /^(car|mob)$/.test(S.f.m)) && !(/^(fcar|ftrk)$/.test(v) && !/^(car|mob)$/.test(S.f.m));
function buildViews() { const seg = $('#camSeg'); seg.innerHTML = VIEWS.filter(v => v[1]).map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); })); }
function camPose(id) {
  const ph = phone(), asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(ph ? 1.12 : 1, 1.3 / asp), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) }), c = V(craft.position.x, craft.position.y, craft.position.z), w = LW.g.position, k = CAR.g.position, z = -Math.abs(JD.z);
  switch (id) {
    case 'over': return far(V(1700, 0, -40), V(-300, 700, 650)); case 'side': return far(c.add(V(-6, 6, 0)), c.clone().add(V(20, 11, -110)));
    case 'chase': return far(c.add(V(-20, 6, -2)), c.clone().add(V(-88, 19, -60))); case 'wheel': return far(c.add(V(1.5, 1.35, WZ)), c.clone().add(V(3.7, 0.4, 3.5)));
    case 'tank': return far(c.add(V(1.9, 2.9, -4)), c.clone().add(V(4.8, -1.95, -8.4))); case 'map': return far(V(2300, 0, 60), V(2050, 850, 1560));
    case 'lab': return far(w.clone().add(V(1.2, 1.1, 0)), w.clone().add(V(2.9, 0.75, 7.9))); case 'low': return far(w.clone().add(V(0.4, 0.55, 0)), w.clone().add(V(5.3, 0.2, 3.6))); case 'obj': return far(V(LX, 0.05, 0), V(LX + 0.26, 0.40, 0.70));
    case 'efront': return far(V(EX + 1.6, 1.3, z), V(EX + 11, 3.6, z - 8.2)); case 'eside': return far(V(EX + 1.6, 1.4, z), V(EX + 2.8, 2.2, z - 13));
    case 'fover': return far(V(1500, 0, -10), V(-1300, 1000, 850)); case 'ftrk': return far(k.clone().add(V(9, 1, 0)), k.clone().add(V(-15, 8, 13))); case 'fcar': return { p: k.clone().add(V(0.9, 1.85, 0)), t: k.clone().add(V(26, -0.4, 0)) };
    case 'fsens': return S.f.m === 'radar' ? far(V(FOD.RAD[1] - 1, 3.9, 60), V(FOD.RAD[1] - 9, 5.6, 75)) : far(V(FOD.CAM[2] + 0.6, 5.2, 148), V(FOD.CAM[2] - 8, 9.5, 166));
    case 'row': return far(V(CX + 1.42, 0, -0.10), V(CX + 1.22, 2.05, 3.15)); case 'rside': return S.c.tool === 'swp' ? far(V(CX + 4.2, 0.9, 0), V(CX + 11.6, 4.2, 9.8)) : S.c.tool === 'mt' ? far(V(CX + 5.2, 0.4, 0), V(CX + 11.9, 4.2, 9.6)) : far(V(CX + 4.2, 0.5, 0), V(CX + 10.4, 3.7, 8.4)); case 'rtop': return far(V(CX + 1.35, 0, 0.1), V(CX + 1.32, 4.3, 0.6));
    case 'eye': return { p: cur.eye.clone(), t: cur.eye.clone().add(TR.K && TR.K.scene === 'final' ? V(60, -3.6, 0) : V(60, -1.2, 0)) }; case 'twr': return far(V(1050, 2, -2), V(890, 42, 130)); case 'fnd': return far(V(CX - 0.9, -0.1, -0.2), V(CX + 1.7, 2.2, 5.0)); case 'gar': return far(V(CX + 2, 1.0, 3), V(CX - 27, 5.4, 25)); default: return TR.K.id === 'walk' ? far(V(601, 3.4, TWZ + 8), V(612, 3.4, TWZ + 25)) : far(V(613, 1.4, TWZ + 5), V(630, 4, TWZ + 17));
  }
}
let tw = null;
function go(id, instant) {
  if (!fits(id, S.mode)) id = S.mode === 'case' ? SCN[TR.K.scene] : HOME[S.mode]; S.view = id; $$('#camSeg [data-v]').forEach(b => { b.hidden = !fits(b.dataset.v, S.mode); const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 60; });
  const fv = /^(eye|fcar)$/.test(id) ? 50 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); } controls.minDistance = /^(obj|fnd)$/.test(id) ? 0.4 : /^(over|map|fover)$/.test(id) ? 60 : 1.5; controls.maxDistance = 40000; dirty = true; placeAll(); const c = camPose(id);
  const jump = camera.position.distanceTo(c.p) > 60 && !/^(over|map|fover)$/.test(id); if (instant || jump || /^(eye|fcar)$/.test(id) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; placeAll(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, follow: !!FOLLOW[id] };
}
/* ---------- Bedienung ---------- */
const segs = { '#dmSeg': 'dm', '#oSeg': 'o', '#ktSeg': 'kt', '#tySeg': 'ty', '#eoSeg': 'eo', '#pSeg': 'p', '#swSeg': 'sw', '#mSeg': 'm', '#passSeg': 'pass', '#toolSeg': 'tool' };
const val = k => String({ dm: S.mode === 'eng' ? 'eng' : 'tyre', o: S.y.o, kt: S.y.kt, ty: S.y.ty, eo: S.e.o, p: S.e.p, sw: S.mode === 'clear' ? 'clear' : 'find', m: S.f.m, pass: S.f.pass, tool: S.c.tool }[k]);
for (const id of ['#oSeg', '#eoSeg']) $(id).innerHTML = FOD.KINDS.map(k => `<button type="button" data-v="${k}">${nm(k)}<small>${FOD.OBJ[k].mat}</small></button>`).join('');
for (const id in segs) $$(id + ' [data-v]').forEach(b => b.addEventListener('click', () => act(segs[id] + ':' + b.dataset.v)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#dSl').addEventListener('input', e => { S.e.d = +e.target.value; recompute(); replay(); syncUi(); }); $('#kmSl').addEventListener('input', e => { S.f.kmh = +e.target.value; recompute(); replay(); syncUi(); }); $('#seedBtn').addEventListener('click', () => act('seed:next'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.view === 'map') go('over'); if (!S.play && S.t >= RUN.T - 0.02) { replay(); } else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (S.view === 'map') go('over'); replay(); syncUi(); }); $('#rateBtn').addEventListener('click', () => { S.rate = { 1: 0.25, 0.25: 0.5, 0.5: 1 }[S.rate] || 1; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; if (S.view === 'map') go('over'); setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  for (const id in segs) $$(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === val(segs[id])))); document.body.classList.toggle('no-time', S.mode === 'case' || S.view === 'map');
  const sl = (id, v, o, z) => { const e = $(id); if (document.activeElement !== e || +e.value !== v) e.value = v; setOut(o, z); }; sl('#dSl', S.e.d, '#dO', S.e.d.toFixed(1) + ' m'); sl('#kmSl', S.f.kmh, '#kmO', S.f.kmh + ' km/h' + (S.f.m === 'mob' && S.f.kmh > 50 ? ', radar 50' : '')); $('#lblBtn').checked = S.labels;
  tSl.max = RUN.T; tSl.step = S.mode === 'tyre' ? 0.002 : 0.02; tSl.value = S.t; setOut('#rateBtn', { 1: '×1', 0.5: '×½', 0.25: '×¼' }[S.rate] || '×1'); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); changed();
}
$('#specs').innerHTML = [['Debris (FOD)', 'any object on the movement area that does not belong there and can harm aircraft'], ['Runway inspections', 'twice a day at larger aerodromes (code number 3 or 4), once at small ones, and after every report'], ['ADR.OPS.B.016', 'the aerodrome operator runs a FOD programme: training, prevention, detection and removal, analysis'], ['Found an aircraft part', 'tell the aircraft operators'], ['Fixed radar', '2 to 3 per runway, at least 50 m from the centre line, up to 1 km'], ['Cameras', '5 to 8 per runway, at least 150 m from the centre line, up to 300 m'], ['Car with radar', 'up to 50 km/h, sees 183 m ahead'], ['Must be detected', 'metal cylinder 3.1 cm high and 3.8 cm wide (FAA)'], ['Magnets miss', 'titanium, aluminium, some stainless steel, plastic, rubber, stone'], ['What is found', 'over 60 % metal, 18 % rubber, nearly half is dark (study in France)'], ['Paris, 25 July 2000', 'strip 435 × 30 × 1.4 mm, tyre piece 4.5 kg, 175 kt, leak about 60 kg/s']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true; }
let lastAsp = 0, ready = false; window.addEventListener('resize', () => { resize(); const a = camera.aspect; if (ready && Math.abs(a - lastAsp) > 0.05 && !tw) go(S.view, true); lastAsp = a; });
const reTheme = () => { applyTheme(); if (S.mode === 'find') recompute(); changed(); }; new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);
/* ---------- Bildschleife ---------- */
// Zeitlupe von allein, wo es in Hundertstelsekunden geschieht; Zeitraffer bei der Suche
function pace() {
  const u = S.t - (S.mode === 'run' ? FOD.HIT : LTH); if (S.mode === 'run' && /^(wheel|tank)$/.test(S.view)) return u < -0.8 || u > 3 ? 1 : u < -0.02 ? 0.3 : u < 0.075 ? 0.011 : u < 0.3 ? 0.07 : 0.4;
  if (S.mode === 'tyre') return u < -0.12 ? 0.5 : u < -0.01 ? 0.05 : u < 0.09 ? RUN.y.sev === 'burst' ? 0.012 : 0.05 : u < 0.4 ? 0.12 : 0.4; if (S.mode === 'find') return S.view === 'fcar' ? 6 : S.view === 'ftrk' ? 10 : 30; return 1;
}
const actor = () => S.mode === 'run' ? craft.position : S.mode === 'tyre' ? LW.g.position : S.mode === 'case' ? cur.eye || V() : S.mode === 'clear' && S.c.tool === 'swp' ? SWP.g.position : CAR.g.position;
let fanA = 0, fanW = 0.2; const _b = V();
function step(now, dt) {
  if (S.play && S.view !== 'map') { S.t = Math.min(RUN.T, S.t + dt * S.rate * pace()); if (S.t >= RUN.T) { S.play = false; syncUi(); } dirty = true; }
  _b.copy(actor()); if (dirty || S.play) placeAll(); const delta = actor().clone().sub(_b), wl = now / 1000 % 1000; stepVols(wl); if (VOLS.some(v => v.b.visible) || S.mode === 'eng') dirty = true; if (S.mode === 'find') { RSEE.material.uniforms.uT.value = wl; SENS.radar.forEach(s => { s.f.material.uniforms.uT.value = wl; }); }
  dotM.uniforms.uT.value = wl; if (DOT.visible) dirty = true; if (S.mode === 'eng' && A321) { fanW = lerp(fanW, FANS.target || 0.3, clamp(dt * 1.5, 0, 1)); fanA += fanW * TAU * dt; A321.pose({ fan: fanA }); VORT.m.uniforms.uT.value = wl; } if (CAR.g.visible) { CAR.BE.forEach((b, i) => { b.material.color.set((wl * 1.6 + i * 0.5) % 1 < 0.4 ? '#ffc21a' : '#5a3500').convertSRGBToLinear(); }); CAR.X.dish.rotation.y = 0.5 * Math.sin(wl * 4); dirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); tw.p0.add(delta); tw.t0.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; }
  if (camera.position.y < 0.12) camera.position.y = 0.12; const dist = camera.position.distanceTo(controls.target), nr = clamp(Math.min(dist * 0.03, camera.position.y * 0.35), 0.05, 60); if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', S.mode === 'tyre' ? S.t.toFixed(2) + ' s' : S.mode === 'run' && pace() < 0.5 ? S.t.toFixed(2) + ' s' : mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; }
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; } updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > 400) { lastPanel = now; panels(); }
}
let last = performance.now(), lastUi = 0, hold = !!window.FOD3D_HOLD; function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }
/* ---------- Start ---------- */
buildLessons(); applyTheme(); buildViews(); recompute(); placeAll();
const TABM = { accident: ['run'], damage: ['tyre', 'eng'], sweep: ['find', 'clear'], decide: ['case'] };
Rahmen.init({ onTab: n => { if (!ready) return; const was = S.mode; if (TABM[n]) { if (!TABM[n].includes(S.mode)) { setMode(TABM[n][0]); if (S.mode !== 'case') go(HOME[S.mode]); } } else if (n === 'lessons' && curLes >= 0 && S.mode !== (lessonItems[curLes].set.mode || 'run')) setupLesson(curLes); syncUi(); }, onLayout: resize });
resize(); ready = true; go('over', true); syncUi(); lastAsp = camera.aspect; $('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.FOD3D = { S, FOD, RUN, TR, cur, go, act, openLesson, setTime, syncUi, recompute, camera, controls, lessonItems, renderer, scene, craft, step, newCase, answer, hold: v => { hold = v; }, endTween: () => { if (tw) tw.s = -1e9; } };
