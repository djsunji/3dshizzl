// Start: Zeit, Kameras (fest oder dem Flugzeug folgend), Bedienung, Info, Grösse, Bildschleife.
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
let uiDirty = true, lastPanel = 0; function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
/* ---------- Kameras ---------- */
const VIEWS = {
  to: [['over', 'All', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['low', 'Wheels', 'Wheels'], ['cockpit', 'Cockpit', 'Cockpit'], ['bars', 'Bar', 'Bar'], ['tail', 'Trees', 'Trees']],
  ld: [['over', 'All', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['low', 'Wheels', 'Wheels'], ['cockpit', 'Cockpit', 'Cockpit'], ['bars', 'Bar', 'Bar']],
};
const FOLLOW = { chase: 1, side: 1, low: 1, near: 1 };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
function camPose(id) {
  const as = camera.aspect || 1, f = Math.max(1, 1.25 / as), c = craft.position, L = S.c.len, g = !!GH, far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) }), at = (x, y, z) => V(x, el(x) + y, z);
  if (id === 'near') return far(c.clone().add(V(0.3, 1, 0)), c.clone().add(V(10, 3.4, -11)));
  if (id === 'chase') return far(c.clone().add(V(9, 1.6, g ? -5.5 : 0)), c.clone().add(g ? V(-28, 8, -7) : V(-21, 5.6, -5)));
  if (id === 'side') return far(c.clone().add(V(2, 2, 0)), c.clone().add(V(5, 3.6, -30)));
  if (id === 'low') return far(c.clone().add(V(0.3, 0.8, 0)), c.clone().add(V(4.6, 1.05, -6.2)));
  if (id === 'cockpit') return { cockpit: true, t: V(0, 0, 0), p: V(0, 0, 0) };
  if (id === 'bars') { const m = Math.max(RUN ? RUN.R.need : L, L); return far(at(m * 0.55, 0, 0), at(m * 0.3, m * 0.42, m * 0.88), Math.max(1, 1.22 / as)); }
  if (id === 'end') return far(at(L + 30, 0, 4), at(L - 190, 95, -150));
  if (id === 'tail') { const x = P.treeX(S.c); return far(at(x - 26, 12, 0), at(x - 72, 17, -92)); };
  if (id === 'half') return far(at(L / 2 + 8, 2, 4), at(L / 2 - 36, 8.5, -27));
  if (id === 'slope') { const up = S.c.slope >= 0, d = up ? 1 : -1, x = up ? 0 : L; return far(at(x + d * 52, 9, -6), at(x - d * 105, 21, 62)); };
  return S.mode === 'ld' ? far(at(L * 0.3, 0, 0), at(-L * 0.42, 95, -L * 0.3)) : far(at(L * 0.34, 0, 0), at(-L * 0.24, 80, -L * 0.24));
}
let tw_ = null, haveView = false;
function go(id, instant) {
  const wide = S.view === 'bars' !== (id === 'bars'); S.view = id; haveView = true; if (wide) buildBar(); buildWedge(); const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (c.cockpit) { tw_ = null; dirty = true; return; }
  const jump = camera.position.distanceTo(c.p) > 1500; if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw_ = null; dirty = true; return; }
  tw_ = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, u: 0, d: 1.1, follow: !!FOLLOW[id] };
}
function cockpitCam() { craft.updateMatrixWorld(true); const p = C2.root.localToWorld(EYE.clone()), t = C2.root.localToWorld(EYE.clone().add(V(10, -2.6, 0.55))); camera.position.copy(p); controls.target.copy(t); camera.lookAt(t); }
/* ---------- Bedienung: ein Block «Bedingungen», der in den offenen Reiter wandert ---------- */
let recT = 0; const recomputeSoon = () => { clearTimeout(recT); recT = setTimeout(() => { S.ghost = null; const st = S.view === 'bars'; recompute(true); placeCraft(); if (['bars', 'over', 'tail', 'end', 'half', 'slope'].includes(S.view)) go(S.view); syncUi(); }, 110); };
const SLD = [['m', 'Mass', v => KG(v) + (v >= 1157 ? ' (maximum)' : '')], ['pa', 'Aerodrome elevation', v => fmt(v) + ' ft'], ['oat', 'Temperature', v => v + ' °C'], ['wind', 'Wind', v => v ? `${Math.abs(v)} kt ${v > 0 ? 'headwind' : 'tailwind'}` : 'calm'], ['slope', 'Runway slope', v => v ? `${Math.abs(v).toFixed(1)} % ${v > 0 ? 'uphill' : 'downhill'}` : 'level'], ['len', 'Runway length', v => fm(v)], ['stop', 'Stopway', v => v ? fm(v) : 'none'], ['clear', 'Clearway', v => v ? fm(v) : 'none'], ['fast', 'Speed at 50 ft', v => v ? `${v} kt too fast` : 'correct'], ['high', 'Height at the threshold', v => fmt(50 + v) + ' ft']];
for (const [k] of SLD) $(`#s_${k}`).addEventListener('input', e => { S.c[k] = +e.target.value; recomputeSoon(); syncUi(); });
$$('#surfSeg [data-s]').forEach(b => b.addEventListener('click', () => { S.c.surf = b.dataset.s; if (S.c.surf !== 'grasswet') S.c.short = false; recomputeSoon(); syncUi(); }));
$('#shortBtn').addEventListener('change', e => { S.c.short = e.target.checked; recomputeSoon(); });
$$('#goSeg [data-g]').forEach(b => b.addEventListener('click', () => { S.go = b.dataset.g; S.ghost = null; recompute(); placeCraft(); go(S.view); S.play = true; syncUi(); }));
$$('#climbSeg [data-g]').forEach(b => b.addEventListener('click', () => { S.climb = b.dataset.g; S.ghost = null; recompute(); placeCraft(); go(S.view); S.play = true; syncUi(); }));
$$('.resetBtn').forEach(b => b.addEventListener('click', () => { S.c = P.defaults(); S.go = 'go'; S.climb = 'vx'; S.ghost = null; recompute(); placeCraft(); go(S.view); S.play = true; syncUi(); }));
$$('.maxBtn').forEach(b => b.addEventListener('click', () => { const m = Math.floor(P.maxMass(S.c, S.mode)); S.c.m = m ? Math.min(1157, m) : 907; recompute(true); placeCraft(); syncUi(); }));
for (const [id, k] of [['#lblBtn', 'labels'], ['#barBtn', 'bar']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && RUN && S.t >= RUN.T - 0.05) { setTime(0); placeCraft(); if (FOLLOW[S.view]) go(S.view, 1); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); placeCraft(); if (FOLLOW[S.view]) go(S.view, 1); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  for (const [k, , f] of SLD) { const e = $(`#s_${k}`); if (document.activeElement !== e) e.value = S.c[k]; setOut(`#o_${k}`, f(S.c[k])); }
  const pr = (q, k, v) => $$(q).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))); pr('#surfSeg [data-s]', 's', S.c.surf); pr('#goSeg [data-g]', 'g', S.go); pr('#climbSeg [data-g]', 'g', S.climb); pr('#camSeg [data-v]', 'v', S.view);
  $('#shortBtn').checked = S.c.short; $('#shortRow').hidden = !(S.mode === 'ld' && S.c.surf === 'grasswet'); $$('#cond [data-only]').forEach(e => { e.hidden = e.dataset.only !== S.mode; }); $('#lblBtn').checked = S.labels; $('#barBtn').checked = S.bar;
  tSl.max = RUN ? RUN.T : 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', S.mode === 'ld' ? 'Landing' : 'Take-off'); uiDirty = true; lastPanel = 0;
}
$('#ruleTab').innerHTML = '<tr><th>Class B</th><th>Take-off</th><th>Landing</th></tr>' + [['Screen height', '50 ft', '50 ft'], ['Runway only', '× 1.25 ≤ TORA', '÷ 0.7 ≤ LDA'], ['With stopway or clearway', '≤ TORA<br>× 1.15 ≤ TODA<br>× 1.3 ≤ ASDA', '–'], ['Dry grass', '× 1.2', '× 1.15'], ['Wet grass', '× 1.3', '× 1.15 × 1.15'], ['Wet paved', '× 1.0', '× 1.15'], ['Slope, per 1 %', 'uphill + 5 %', 'downhill + 5 %'], ['Headwind', '50 %', '50 %'], ['Tailwind', '150 %', '150 %']].map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td><b>${r[2]}</b></td></tr>`).join('');
$('#twinTab').innerHTML = '<tr><th>Climb, twin</th><th>At least</th></tr>' + [['Take-off, all engines', '4 %'], ['One engine out, 400 ft', 'positive'], ['One engine out, 1,500 ft', '0.75 %'], ['Go-around, all engines', '2.5 %'], ['Go-around, one engine out, 1,500 ft', '0.75 %']].map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join('');
/* ---------- Grösse und Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); changed(); }
window.addEventListener('resize', resize); new MutationObserver(() => { applyTheme(); weather(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); weather(); changed(); });
let clock = 0;
function advance(dt) {                                   // ein Zeitschritt: Ablauf, Kamera, Wind, Gras
  clock += dt; if (S.play && RUN) { S.t = Math.min(RUN.T, S.t + dt); if (S.t >= RUN.T) { S.play = false; syncUi(); } } const before = craft.position.clone(); placeCraft(); if (cur) moveParts(dt, cur); const delta = craft.position.clone().sub(before);
  if (S.view === 'cockpit') cockpitCam();
  else if (tw_) { tw_.u = Math.min(1, tw_.u + dt / tw_.d); const u = tw_.u, e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw_.follow) { tw_.p1.add(delta); tw_.t1.add(delta); } camera.position.lerpVectors(tw_.p0, tw_.p1, e); controls.target.lerpVectors(tw_.t0, tw_.t1, e); if (u >= 1) tw_ = null; camera.lookAt(controls.target); }
  else { if (FOLLOW[S.view]) { camera.position.add(delta); controls.target.add(delta); } controls.update(); }
  controls.enabled = S.view !== 'cockpit'; if (S.view !== 'cockpit') { const y = hAt(camera.position.x, camera.position.z) + 0.5; if (camera.position.y < y) camera.position.y = y; }
  const fv = S.view === 'cockpit' ? 58 : 38, nr = S.view === 'cockpit' ? 0.12 : clamp(camera.position.distanceTo(controls.target) * 0.03, 0.25, 12); if (camera.fov !== fv || Math.abs(camera.near - nr) / nr > 0.2) { camera.fov = fv; camera.near = nr; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(fv / 2 * DEG) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
  BAR.visible = S.bar && S.view !== 'slope'; reqL.visible = endL.visible = S.bar; GHOST.visible = !!GH && S.view !== 'cockpit'; pathAll.visible = pathDone.visible = S.view !== 'cockpit' && S.view !== 'low'; SOCK.set(clock); GRASS.step(clock); stepWind(dt); stepSpray(cur); if (S.view === 'cockpit') DIALS.draw();
}
let last = performance.now(), lastUi = 0;
function render() { renderer.render(scene, camera); updLabels(); }
function tick(now) {
  if (window.CLSB_STOP) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); render(); updCall();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); setOut('#tOut', Math.floor(S.t + 1e-6) + ' s'); if (document.activeElement !== tSl) tSl.value = S.t; }
  if (now - lastPanel > 1e9 || lastPanel === 0) { lastPanel = now; drawPanels(); }
}
/* ---------- Los ---------- */
applyTheme(); buildLessons();
function moveCond(n) { const h = n === 'ld' ? $('#ldCond') : $('#toCond'); if ($('#cond').parentElement !== h) h.appendChild($('#cond')); }
Rahmen.init({ onTab: n => { if (n !== 'practice' && S.quiz) { quizOff(); recompute(); buildViews(); go(S.view === 'low' ? 'chase' : S.view); } if ((n === 'to' || n === 'ld')) { moveCond(n); if (S.mode !== n) { S.mode = n; S.go = 'go'; S.ghost = null; recompute(); buildViews(); placeCraft(); go('over'); S.play = true; } } if (n === 'practice' && !S.quiz) newQuestion(); syncUi(); }, onLayout: resize });
resize(); recompute(); buildViews(); placeCraft(); go('over', 1); syncUi(); $('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
