// Start: Zeit, Kameras (fest, dem Flugzeug folgend oder am Steigberg), Bedienung, Grösse, Bildschleife.
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); doneT = -9; changed(); }
let uiDirty = true, lastPanel = 0; function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
/* ---------- Kameras ---------- */
const FOLLOW = { chase: 1, near: 1, tri: 1, flaps: 1 }; controls.maxDistance = 30000;
// Start von der Seite: die Kamera steht bei der Leitung und fährt nur mit, wenn das vordere Flugzeug das Bild verlässt
const sideOff = V(0, 0, 0), sideTo = () => { const o = V(0, 0, 0); if (S.view !== 'side' || S.mode !== 'dep' || !S.c.ob) return o; let x = 0; LANES.forEach(L => { if (L.on) x = Math.max(x, L.p.x); }); const a = Math.min(420, S.c.obx - 300), b = S.c.obx + 150; if (x < a) o.x = x - a; else if (x > b) o.set(x - b, (x - b) * 0.1, 0); return o; };
function buildViews() { const j = isJet(), L = S.mode === 'fly' ? ['chase', 'cockpit', 'near', 'wires'] : ['side', 'chase', 'near', ...(j ? [] : ['cockpit']), ...(S.c.ob && S.mode === 'dep' ? ['wires'] : []), ...(j || S.mode === 'dep' ? [] : ['hill'])], N = { side: 'Side', chase: 'Behind', near: 'Beside', cockpit: 'Cockpit', wires: 'Wires', hill: 'Hill' }, seg = $('#camSeg'), k = L.join(); if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(v => `<button type="button" data-v="${v}">${N[v]}</button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
function camPose(id) {
  const as = camera.aspect || 1, f = Math.max(1, 1.25 / as), n = S.lanes.length, a = LANES[0].p, k = isJet() ? 5.3 : 1, far = (t, p, q) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(q || f)) }), c = a.clone(); if (n > 1) { c.copy(LANES[0].p).add(LANES[1].p).multiplyScalar(0.5); if (Math.abs(LANES[0].p.x - LANES[1].p.x) > 60 * k || id === 'near') c.copy(a); }
  if (id === 'near') { const two = n > 1 && LANES[0].p.distanceTo(LANES[1].p) < 60 * k; return far(c.clone().add(V((S.arrows === 'force' ? -0.8 : 1) * k, 0.8 * k, two ? 12 * k : 0)), c.clone().add(V((S.arrows === 'force' ? -4 : 6) * k, 3.2 * k, -(two ? 40 : 34) * k)), S.arrows === 'force' && as < 1.12 ? 1.45 : f); }
  if (id === 'flaps') return far(a.clone().add(V(-1.2, 0.8, -2)), a.clone().add(V(-9.5, 3.2, -8.5)));
  if (id === 'tri') return far(a.clone().add(V(20 * k, 0, 13 * k)), a.clone().add(V(4 * k, 14 * k, -62 * k)));
  if (id === 'chase') return far(c.clone().add(V(22 * k, 2.6 * k, 0)), c.clone().add(n > 1 ? V(-46 * k, 11 * k, -13 * k) : V(-24 * k, 6.5 * k, -5 * k)));
  if (id === 'cockpit') return { cockpit: true, t: V(0, 0, 0), p: V(0, 0, 0) };
  if (id === 'wires') { const o = S.c.obx, h = S.c.obh; return far(V(o - 60, h * 0.72, 0), V(o + 45, h * 0.95, -215)); }
  if (id === 'hill') return far(V(396, 438, 6), V(262, 560, 262), Math.max(1, 1.35 / as));
  if (id === 'back') return far(V(410, 430, -60), V(545, 540, -330), Math.max(1, 1.35 / as));
  if (id === 'slice') return far(V(398, 446, 58), V(384, 470, 290), Math.max(1, 1.35 / as));
  const B = bounds(), e = EX(), dp = S.mode === 'dep' && S.c.ob, x0 = dp ? 300 : S.mode === 'dep' ? 120 : 0, w = dp ? S.c.obx + 300 - x0 : B.x, h = Math.max(dp ? 0 : B.h, S.mode === 'dep' ? S.c.obh * 1.6 : 0) * e, tn = Math.tan(19 * DEG); if (id === 'gate') { const x = X0() + (S.gate || w), y = Y0() + P.atX(RUN.lanes[0], S.gate || w * 0.6).h * e * 0.92; return far(V(x - 60, y, 0), V(x + 190, y + 60, -520)); }
  const D = Math.max(w * 0.5 / (tn * as), h * 0.62 / tn) * (S.mode === 'dep' ? 1.02 : 1.12) + (isJet() ? 400 : 60), t = V(X0() + x0 + w * 0.5, Y0() + h * 0.56, 0); return { t, p: V(t.x - w * 0.08, t.y + D * 0.09, -D) };      // Seite: das ganze Rennen im Bild
}
let tw_ = null, haveView = false;
function go(id, instant) {
  if (isJet() && /cockpit|hill|slice/.test(id)) id = 'side'; const was = S.view === 'hill', key = id; S.hv = id; S.view = /^(hill|slice|back)$/.test(id) ? 'hill' : id === 'gate' ? 'side' : id; if (S.view === 'hill') { buildHill(); if (key !== 'hill') S.play = false; } HILL.visible = S.view === 'hill'; haveView = true; const sw = was !== (S.view === 'hill'); showRace(); LANES.forEach(L => { L.k = 1; }); const c = camPose(id); changed(); if (c.cockpit) { tw_ = null; return; } sideOff.copy(sideTo()); c.p.add(sideOff); c.t.add(sideOff);
  const jump = camera.position.distanceTo(c.p) > 4500 || sw; if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw_ = null; return; }
  tw_ = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, u: 0, d: 1.1, follow: !!FOLLOW[id] };
}
function showRace() { const h = S.view === 'hill'; LANES.forEach((L, i) => { const on = L.on && !h, ck = S.view === 'cockpit'; if (L.m) L.m.g.visible = on; const p = on && !(ck && i === 0); L.all.visible = p && !S.arrows && (S.mode !== 'fly' || i > 0); L.done.visible = p && !(S.arrows === 'force' && FOLLOW[S.view]); L.tick.visible = L.curt.visible = p && !(S.mode === 'fly' && i === 0) && (S.view === 'side' || S.view === 'chase' || S.view === 'wires'); }); GRID.visible = S.grid && S.mode === 'air' && S.view === 'side'; edgeL.visible = S.mode === 'air' && !h; gateM.visible = S.mode === 'air' && !!S.gate && !h; planeM.visible = S.mode === 'air' && !!S.plane && !h; }
function cockpitCam() { craft.updateMatrixWorld(true); const p = C2.root.localToWorld(EYE.clone()), t = C2.root.localToWorld(EYE.clone().add(V(10, -2.6, 0.55))); camera.position.copy(p); controls.target.copy(t); camera.lookAt(t); }
/* ---------- Bedienung ---------- */
let recT = 0; const recomputeSoon = () => { clearTimeout(recT); recT = setTimeout(() => { if (S.mode === 'fly') return; recompute(true); if (S.view === 'hill') buildHill(); placeCraft(); buildViews(); if (S.view === 'side' || S.view === 'wires') go(S.view); syncUi(); }, 90); };
const SLD = [['m', 'Mass', v => KG(v)], ['pa', 'Pressure altitude', v => fmt(v) + ' ft'], ['oat', 'Temperature', v => `${Math.round(v)} °C`], ['wind', 'Wind', v => v ? `${Math.abs(v)} kt ${v > 0 ? 'headwind' : 'tailwind'}` : 'calm']];
for (const [k] of SLD) $(`#s_${k}`).addEventListener('input', e => { const v = +e.target.value; if (k === 'pa') { const d = S.c.oat - P.isaT(S.c.pa); S.c.oat = Math.round(P.isaT(v) + d); } S.c[k] = v; if (S.view === 'hill' && k !== 'm') { buildHill(); } recomputeSoon(); syncUi(); });
for (const k of ['obx', 'obh']) $(`#s_${k}`).addEventListener('input', e => { S.c[k] = k === 'obh' ? +e.target.value * FT : +e.target.value; recomputeSoon(); syncUi(); });
for (const i of [0, 1]) $(`#s_v${i}`).addEventListener('input', e => { S.lanes[i].v = +e.target.value; S.lanes[i].n = kt(+e.target.value); recomputeSoon(); syncUi(); });
const jetC = on => { const a = on ? 'a321' : 'c172'; if (S.c.ac === a) return; S.c = { ...P.defaults(), ...(on ? { ac: 'a321', m: 75000, pa: 10000, oat: -5 } : {}) }; };
function setYou(v) { const L = S.lanes[0]; L.v = v; L.n = 'You'; L.col = C.you; if (S.lanes.length > 1) { S.lanes = [L]; } const t = S.t, d = LANES[0].p.clone(); recompute(true); S.t = t; placeCraft(); if (tw_ && FOLLOW[S.view]) go(S.view, 1); else if (FOLLOW[S.view]) { const e = LANES[0].p.clone().sub(d); camera.position.add(e); controls.target.add(e); } else if (S.view === 'side') go('side'); surfK = ''; S.play = S.view !== 'hill'; syncUi(); }
function raceSetup(o) { stopFly(); S.gate = S.plane = null; S.arrows = ''; S.loop = false; S.mode = 'air'; S.ex = isJet() ? 2 : 3; S.T = isJet() ? 70 : 90; S.rate = isJet() ? 5 : 8; S.lanes = [{ ...LX }, { ...LY }]; Object.assign(S, o || {}); }
$$('#acSeg [data-k]').forEach(b => b.addEventListener('click', () => { jetC(b.dataset.k === 'a321'); raceSetup(); recompute(); buildViews(); placeCraft(); go('side', 1); S.play = true; syncUi(); }));
$$('#acSeg2 [data-k]').forEach(b => b.addEventListener('click', () => { jetC(b.dataset.k === 'a321'); curveSetup(); }));
$$('#stSeg [data-k]').forEach(b => b.addEventListener('click', () => { const d = b.dataset.k === 'dep'; if (d) jetC(false); S.mode = d ? 'dep' : 'air'; S.c.ob = d; S.T = d ? 65 : isJet() ? 70 : 90; S.rate = d ? 3 : isJet() ? 5 : 8; S.gate = S.plane = null; recompute(); buildViews(); placeCraft(); go('side', 1); S.play = true; syncUi(); }));
$$('#mkSeg [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; S.gate = k === 'gate' ? (isJet() ? 5000 : 2000) : null; S.plane = k === 'plane' ? (isJet() ? 2000 : 1000) * FT : null; recompute(); placeCraft(); go('side'); S.play = true; syncUi(); }));
$$('#flSeg [data-k]').forEach(b => b.addEventListener('click', () => { S.c.flap = +b.dataset.k; surfK = ''; recompute(); placeCraft(); go(S.view); S.play = true; syncUi(); }));
$$('[data-vs]').forEach(b => b.addEventListener('click', () => { const [i, v] = b.dataset.vs.split(':'), L = S.lanes[i]; L.v = v; L.n = v === 'vx' ? 'Vx' : 'Vy'; recompute(); placeCraft(); go(S.view); S.play = true; syncUi(); }));
$('#resetBtn').addEventListener('click', () => { const j = isJet(); S.c = P.defaults(); jetC(j); raceSetup(); recompute(); buildViews(); placeCraft(); go('side', 1); S.play = true; syncUi(); });
$$('#chSeg [data-k]').forEach(b => b.addEventListener('click', () => { CH.kind = b.dataset.k; if (S.view !== 'hill') S.arrows = CH.kind === 'power' ? 'tri' : 'force'; if (CH.kind === 'alt' && !isJet()) go('hill'); else if (S.view === 'hill' && CH.kind !== 'alt') { S.arrows = CH.kind === 'power' ? 'tri' : 'force'; go('near', 1); S.play = true; } else go(S.arrows === 'tri' ? 'tri' : 'near'); syncUi(); }));
function curveSetup() { const v = isJet() ? 250 : 68; raceSetup({ ex: 1, T: 150, rate: 1, loop: true, arrows: CH.kind === 'power' ? 'tri' : 'force', lanes: [{ n: 'You', v, col: C.you }] }); S.c.ob = false; recompute(); buildViews(); placeCraft(); go(CH.kind === 'alt' && !isJet() ? 'hill' : S.arrows === 'tri' ? 'tri' : 'near', 1); S.play = true; syncUi(); }
for (const [id, k] of [['#lblBtn', 'labels'], ['#gridBtn', 'grid']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; showRace(); changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function restart() { setTime(0); placeCraft(); if (FOLLOW[S.view]) go(S.view, 1); }
function togglePlay() { if (S.mode === 'fly') { if (FLY.on) S.play = !S.play; else startFly(); syncUi(); return; } if (!S.play && RUN && S.t >= RUN.T - 0.05) restart(); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (S.mode === 'fly') { startFly(); return; } restart(); S.play = true; syncUi(); }); const RATES = [1, 2, 4, 8]; $('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate); S.rate = RATES[i < 0 ? 0 : i]; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; const b = LANES[0].p.clone(); setTime(+tSl.value); placeCraft(); if (FOLLOW[S.view]) { const d = LANES[0].p.clone().sub(b); camera.position.add(d); controls.target.add(d); if (tw_) tw_ = null; } syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  for (const [k, , f] of SLD) { const e = $(`#s_${k}`); if (k === 'm') { e.min = P.AC[S.c.ac].lo; e.max = Math.round(P.AC[S.c.ac].M); e.step = isJet() ? 500 : 5; } if (k === 'pa') { e.max = isJet() ? 36000 : 14000; } if (document.activeElement !== e) e.value = S.c[k]; setOut(`#o_${k}`, f(S.c[k])); } if (document.activeElement !== $('#s_oat')) $('#s_oat').value = S.c.oat;
  $('#s_obx').value = S.c.obx; $('#s_obh').value = S.c.obh / FT; setOut('#o_obx', fm(S.c.obx)); setOut('#o_obh', ft(S.c.obh));
  const pr = (q, k, v) => $$(q).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))); pr('#acSeg [data-k]', 'k', S.c.ac); pr('#acSeg2 [data-k]', 'k', S.c.ac); pr('#stSeg [data-k]', 'k', S.mode); pr('#flSeg [data-k]', 'k', S.c.flap); pr('#mkSeg [data-k]', 'k', S.gate ? 'gate' : S.plane ? 'plane' : ''); pr('#chSeg [data-k]', 'k', CH.kind); pr('#lvSeg [data-k]', 'k', lv); pr('#camSeg [data-v]', 'v', S.view === 'tri' || S.view === 'flaps' ? 'near' : S.view);
  if (RUN) for (const i of [0, 1]) { const L = S.lanes[i]; if (!L) continue; const e = $(`#s_v${i}`), A = P.AC[S.c.ac], c = laneCond(i), v = P.target(c, L.v, P.speeds(c), -1e9, 0); e.min = Math.ceil(P.env(c).vs + 1); e.max = A.v1; if (document.activeElement !== e) e.value = v; setOut(`#o_v${i}`, kt(v)); setOut(`#n_v${i}`, L.n); $$(`[data-vs^="${i}:"]`).forEach(b => b.setAttribute('aria-pressed', L.v === b.dataset.vs.slice(2))); }
  $$('[data-only]').forEach(e => { const o = e.dataset.only; e.hidden = o === 'dep' ? S.mode !== 'dep' : o === 'air' ? S.mode !== 'air' : o === 'c172' ? isJet() : false; }); $('#lblBtn').checked = S.labels; $('#gridBtn').checked = S.grid; const f = S.mode === 'fly'; $('#pad').hidden = !f || !FLY.on; $('#timebar').hidden = S.view === 'hill'; $('#timebar').classList.toggle('fly', f);
  tSl.max = RUN ? Math.min(RUN.T, 999) : 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', S.rate + '×'); if (LES && LES.refresh) LES.refresh(); uiDirty = true; lastPanel = 0;
}
/* ---------- Grösse und Bild ---------- */
let lastAs = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (haveView && Math.abs(camera.aspect - lastAs) > 0.12 && S.view !== 'cockpit') go(S.hv || S.view, 1); lastAs = camera.aspect; changed(); }
window.addEventListener('resize', resize); new MutationObserver(() => { applyTheme(); weather(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); weather(); changed(); });
let clock = 0;
function advance(dt) {                                   // ein Zeitschritt: Ablauf, Kamera, Wind, Gras
  clock += dt; const before = LANES[0].p.clone(); if (S.mode === 'fly') stepFly(dt); else if (S.play && RUN) { S.t += dt * S.rate; if (S.t >= RUN.T) { if (S.loop) { S.t = 0; doneT = -9; } else { S.t = RUN.T; S.play = false; doneT = -9; syncUi(); } } } placeCraft(); moveParts(dt); const delta = LANES[0].p.clone().sub(before); { const o = sideTo(), d = o.clone().sub(sideOff); if (S.view === 'side' && d.lengthSq() > 1e-6) { camera.position.add(d); controls.target.add(d); if (tw_) { for (const k of ['p0', 't0', 'p1', 't1']) tw_[k].add(d); } } sideOff.copy(o); }
  if (S.view === 'cockpit') { scaleAll(); cockpitCam(); }
  else if (tw_) { tw_.u = Math.min(1, tw_.u + dt / tw_.d); const u = tw_.u, e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw_.follow) { tw_.p1.add(delta); tw_.t1.add(delta); } camera.position.lerpVectors(tw_.p0, tw_.p1, e); controls.target.lerpVectors(tw_.t0, tw_.t1, e); if (u >= 1) tw_ = null; camera.lookAt(controls.target); }
  else { if (FOLLOW[S.view]) { camera.position.add(delta); controls.target.add(delta); } controls.update(); }
  controls.enabled = S.view !== 'cockpit'; if (S.view !== 'cockpit') { const y = hAt(camera.position.x, camera.position.z) + 0.8; if (camera.position.y < y) camera.position.y = y; }
  const ck = S.view === 'cockpit', fv = ck ? 58 : 38, nr = ck ? 0.12 : clamp(camera.position.distanceTo(controls.target) * 0.03, 0.25, 40); if (camera.fov !== fv || Math.abs(camera.near - nr) / nr > 0.2) { camera.fov = fv; camera.near = nr; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(fv / 2 * DEG) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
  scaleAll(); drawForces(); SOCK.set(clock); GRASS.step(clock); stepWind(dt); if (ck) DIALS.draw();
}
let last = performance.now(), lastUi = 0;
function draw() { renderer.render(scene, camera); updLabels(); updCall(); drawHud(); setOut('#tOut', Math.floor(S.t + 1e-6) + ' s'); if (document.activeElement !== tSl) tSl.value = S.t; if (S.mode === 'fly' && document.activeElement !== $('#thSl')) $('#thSl').value = FLY.th; setOut('#o_th', Math.round(FLY.th) + '°'); }
function render() { draw(); drawPanels(); }
function tick(now) {
  if (window.CLIMB_STOP) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); renderer.render(scene, camera); updLabels();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; updCall(); drawHud(); setOut('#tOut', Math.floor(S.t + 1e-6) + ' s'); if (document.activeElement !== tSl) tSl.value = S.t; if (S.mode === 'fly') { if (document.activeElement !== $('#thSl') || FLY.hold) $('#thSl').value = FLY.th; setOut('#o_th', Math.round(FLY.th) + '°'); } }
  if (lastPanel === 0) { lastPanel = now; drawPanels(); }
}
/* ---------- Los ---------- */
applyTheme(); buildLessons(); let tabNow = 'lessons';
function onTab(n) {
  if (n === tabNow) { syncUi(); return; } const was = tabNow; tabNow = n; if (was === 'practice') quizOff(); if (was === 'fly') stopFly();
  if (n === 'lessons') { if (LES && LES.current >= 0) setupLesson(LES.current); else { S.c = P.defaults(); raceSetup(); recompute(); buildViews(); go('side', 1); S.play = true; } }
  else if (n === 'race') { if (!isJet() && P.speeds(S.c).py.roc < 150) S.c = P.defaults(); if (S.lanes.length !== 2 || S.lanes.some(l => l.c && Object.keys(l.c).length) || S.lanes[0].v === 'vxy') { const m = S.mode; raceSetup(); if (m === 'dep') { S.mode = 'dep'; S.c.ob = true; S.T = 65; S.rate = 3; } } else { S.arrows = ''; if (S.mode === 'air') { S.ex = isJet() ? 2 : 3; S.T = isJet() ? 70 : 90; S.rate = isJet() ? 5 : 8; S.loop = false; } } recompute(); buildViews(); placeCraft(); go('side', 1); S.play = true; }
  else if (n === 'curves') curveSetup(); else if (n === 'fly') { prepFly(); go('chase', 1); verdictFly(); } else if (n === 'practice') newQuestion(); syncUi();
}
Rahmen.init({ onTab, onLayout: resize });
resize(); recompute(); buildViews(); placeCraft(); go('side', 1); syncUi(); $('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
