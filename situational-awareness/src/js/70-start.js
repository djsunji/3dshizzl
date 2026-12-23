// Start: Zeit, Ansagen, Ansichten, Bedienung, Bildschleife.
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function events() {
  if (S.mode === 'case') { let l = null; for (const q of CASES[S.c].clues) if (q[0] > S.evT && q[0] <= S.t && !(S.tc !== null && q[0] > S.tc)) l = q; if (l) say(l[4], l[1], l[2]); if (S.tc !== null && S.tc > S.evT && S.tc <= S.t) say('green', 'Cross-check', CKW[S.c][0] + ' checked'); const e = F.end; if (S.t >= e - 0.05 && S.evT < e - 0.05) say(F.out.ok && F.out.rec ? 'green' : 'red', 'Result', F.out.tx, 6000); }
  S.evT = S.t;
}
function seek(t, mark) { if (mark) S.from = t; acUpdate(); S.t = clamp(t, 0, endT()); S.evT = S.t - 0.01; S.hold = 0; callT = 0; lineKey = ''; acUpdate(); }
function advance(dt) {
  if (S.mode === 'blocks') return; const e = endT(); if (S.t >= e - 0.01) { if (S.mode === 'freeze') return; S.hold = (S.hold || 0) + dt; if (S.mode === 'quiz') seek(0); else if (S.hold > 3.5 && (tab0 === 'lessons' || S.mode === 'crew' && S.cm !== 'hand')) seek(S.from); return; }
  S.hold = 0; S.t = Math.min(e, S.t + dt * S.rate); acUpdate(); events();
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && S.mode === 'case' && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }

/* ---------- Ansichten ---------- */
const PNN = { both: 'Both', mind: 'Mind', real: 'Real', gap: 'In one' };
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('') + '<button type="button" id="pnBtn" title="Side by side, one of the two, or both in one picture"></button>';
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
$('#pnBtn').addEventListener('click', () => { const L = ['both', 'mind', 'real', 'gap']; S.pane = L[(L.indexOf(S.pane) + 1) % 4]; if (S.pane !== 'both' && S.view === 'cockpit') go('side'); syncUi(); });
function go(id, instant) { S.view = id; CO.az = CO.el = 0; CO.k = 1; if (instant) cur.set = false; if (id === 'cockpit') S.pane = 'both'; scrT = ewT = -1e9; }
{ const pts = new Map(); let pd = 0; cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', e => { const o = pts.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; pts.set(e.pointerId, n); if (pts.size === 1) { CO.az += (n[0] - o[0]) * 0.32; CO.el = clamp(CO.el + (n[1] - o[1]) * 0.25, -70, 80); } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) CO.k = clamp(CO.k * pd / d, 0.3, 4); pd = d; } });
  const end = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('wheel', e => { e.preventDefault(); CO.k = clamp(CO.k * Math.exp(e.deltaY * 0.001), 0.3, 4); }, { passive: false }); }

/* ---------- Zeitleiste und Abgleich ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play || S.t < endT() - 0.05) S.play = !S.play; if (S.t >= endT() - 0.05) { if (S.mode === 'freeze') return; seek(0); S.play = true; } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = [0.5, 1, 2, 4, 8], i = R.findIndex(r => r > S.rate + 0.01); S.rate = R[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.evT = S.t; acUpdate(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  if (S.mode !== 'case') S.pane = 'both'; acUpdate(); mood(wid()); const pr = (s, f) => $$(s + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset.v))), cs = S.mode === 'case'; pr('#camSeg', v => v === S.view); pr('#csBtns', v => cs && v === S.c); pr('#lvSeg', v => +v === S.lv); pr('#pnSeg', v => v === S.pane); pr('#cmSeg', v => v === S.cm);
  $('#camSeg').hidden = !cs; $('#pnBtn').textContent = PNN[S.pane]; $('#playBtn').innerHTML = S.play ? PAUSE_I : PLAY_I; $('#playBtn').setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#timebar').hidden = S.mode === 'blocks' || S.mode === 'quiz' || S.mode === 'freeze'; $('#tSl').max = endT(); $('#tSl').value = S.t; $('#inst').hidden = S.mode !== 'freeze'; stage.dataset.mode = S.mode;
  caseUi(); crewUi(true); freezeUi(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); }
}
$('#specs').innerHTML = [['Perceive', 'level 1'], ['Understand', 'level 2'], ['Project', 'level 3'], ['Errors at level 1', '72 of 100'], ['Eastern 401, last minutes', 'nobody watching'], ['Air Canada 759, lowest', 'about 60 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  frameN++; layout(); heads(); updCall(now); groundU.uT.value = now / 1000 % 1000; stepCam(dt); drawScreens(now, dt < 0); traffic(); setOut('#rateBtn', $('#rateBtn')._v); if (S.mode === 'case') drawLines(); else for (const k in LN) LN[k].visible = false; PROFM.visible = false; poseAc(S.r); if (S.tr) setLabel(TRFL, (S.tr.ft > S.r.ft ? '+' : '−') + String(Math.round(Math.abs(S.tr.ft - S.r.ft) / 100)).padStart(2, '0') + (S.tr.vs > 0 ? ' ↑' : S.tr.vs < 0 ? ' ↓' : '')); if (S.mode === 'case') setLabel(GAPL, gapOf(S.c, S.r, S.m));
  renderer.setScissorTest(true); const tb = stage.clientWidth < 560 ? 46 : 0; for (const p of PANES) { p.foot = p.y + p.h > stage.clientHeight - 2 ? Math.max(56, tb) : 0; clip(p); if (p.k === 'cab') drawCab(p, now, dt); else if (p.k === 'blocks') drawBlocks(p); else drawWorld(p); } renderer.setScissorTest(false); flushTags();
}
function tick(now) {
  if (!window.SITA_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) { advance(dt); spinFans(dt, S.r); } render(now, dt);
  if (now - lastUi > 150) { lastUi = now; $('#tSl').value = S.t; setOut('#tOut', S.mode === 'case' ? clockOf(S.c, S.t) : Math.round(S.t) + ' s'); if (LES && LES.current >= 0) lesAfter(); caseUi(); crewUi(); freezeUi(); }
}
applyTheme(); acUpdate(); buildLessons(); let tab0 = 'lessons';
function openHome() { Object.assign(S, DEF, { rate: 8, view: 'side', says: [] }); seek(120, true); go('side', true); syncUi(); }
Rahmen.init({ onTab: n => { if (n !== 'practice') quizOff(); if (n === tab0) return; tab0 = n; if (n === 'practice') newQuestion(); else if (n === 'cases') openCase('bulb'); else if (n === 'crew') openCrew('hand'); else if (n === 'freeze') openFreeze(); else if (LES.current >= 0) setupLesson(LES.current); else openHome(); }, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') openHome(); else if (LES.current >= 0) setupLesson(LES.current);
syncUi(); resize(); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); $('#load').classList.add('done'); });
