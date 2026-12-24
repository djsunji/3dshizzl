// Start: Kameras (passen sich an den freien Teil des Bilds an), Schilder, Werte, Bedienung, Grösse, Bildschleife.
/* ---------- Schilder ---------- */
const mk = i => (S.mode !== 'hand' && !S.ms || S.ms) && STEP && STEP.m ? STEP.m.filter(m => (m.c === 'read') === !!i)[0] : null;
const mr = (i, out) => { const c = mk(i), W = c && c.w && WIN[c.w]; return W ? (out ? W.r1 + (c.w === 'as' || c.w === 'alt' ? 0.55 : 0.95) : W.r0 - 0.25) : out ? 7.2 : 5.1; };
const flat2 = i => S.view === 'strip';
const LM = [0, 1].flatMap(i => [1, 0].map(out => label('tag ' + (i ? 'rd' : 'st'), () => flat2() ? stPt((mk(i) || { a: 0 }).a, out ? STH * 1.35 : -STH * 1.35) : markPt(MARKS[i], mr(i, out)), () => (flat2() ? NOW.strip > 0.95 && S.task !== 'mult' : MARKS[i].on && NOW.strip < 0.02 && NOW.flip < 0.02), i ? 0 : 1, () => flat2() ? stPt((mk(i) || { a: 0 }).a, 0) : markPt(MARKS[i], out ? 5 : 7))));
const LW = [0, 1, 2].map(i => { const o = label('tag', () => { const q = WL[i]; return BACK.localToWorld(V(q[1], q[2], ZA + 0.2)); }, () => !!WL[i] && !!WL[i][0] && NOW.flip > 0.98 && NOW.park < 0.02, 2, () => { const q = WL[i]; return BACK.localToWorld(V(q[1] - (q[4] || 1), q[2], ZA + 0.2)); }); return o; });
const LS_ = [0, 1, 2].map(i => label('tag', () => { const b = BARL[i]; return STRIP.localToWorld(V(stX(b[1]), b[2], 0.3)); }, () => !!BARL[i] && NOW.strip > 0.95, 3 + i, () => { const b = BARL[i]; return STRIP.localToWorld(V(stX(b[1]), b[2] + (i === 2 ? 1 : -1), 0.3)); }));
const LF = [label('pl', () => C172.position.clone().add(V(1.5, 0.2, 0)), () => S.view === 'fly' && !!C172 && C172.visible, 1, () => C172.position), label('pl', () => JUG.position.clone().add(V(0, JH + 0.4, 0)), () => S.view === 'fly' && JUG.visible, 2)];
const LP = [['Turning disc', () => FLIP.localToWorld(V(5.2, 2.6, DISC.position.z + ZD)), 0], ['Fixed plate', () => FLIP.localToWorld(V(7.4, -5.6, ZA)), 0], ['Ring', () => BACK.localToWorld(V(4.8, 2.4, ROSE.position.z + ZA)), 1], ['Slide', () => BACK.localToWorld(V(3.5, -10.2, 0.06)), 1], ['Red index', () => BACK.localToWorld(V(0, 6.2, PB.position.z + 0.2)), 1]].map(([t, g, f]) => { const o = label('tag', g, () => S.ms && (S.shown === 'open' || S.shown === 'openw' || S.shown === 'wind' && f) && Math.abs(NOW.flip - f) < 0.02 && !!f === !!GOAL.flip, 4); setLabel(o, t); return o; });
function labelTexts() {
  [0, 1].forEach(i => { const c = mk(i); let o = c && c.o || '', n = c && c.i || ''; if (i && S.view === 'fly' && S.flying && task().fly) { const f = task().fly(S.v), v = f.fuel !== undefined ? f.fuel : f.d; o = F(v * S.u) + ' ' + f.uo; n = F(f.t * S.u) + ' min'; } setLabel(LM[i * 2], o); setLabel(LM[i * 2 + 1], n); });
  LW.forEach((o, i) => { const q = WL[i]; setLabel(o, q ? q[0] : ''); if (q) o.d.style.setProperty('--c', COL[q[3]]); }); LS_.forEach((o, i) => { const b = BARL[i]; setLabel(o, b ? b[0] : ''); if (b) o.d.style.setProperty('--c', [COL.set, COL.tas, COL.read][b[3]]); });
  if (S.view === 'fly' && canFly()) { const f = task().fly(S.v); setLabel(LF[0], `Cessna 172 · ${F(f.d * S.u)} NM`); if (f.fuel !== undefined) setLabel(LF[1], `${F(f.fuel * S.u)} l used`); }
}
/* ---------- Kameras ---------- */
const VIEWS = [['face', 'Whole side', 'Side'], ['read', 'Close up', 'Close'], ['strip', 'Rolled out', 'Ruler'], ['fly', 'Fly it', 'Fly'], ['tri', 'Triangle', 'Triangle']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); $$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
function safe() { const h = stage.clientHeight || 600, ph = phone(); return { l: -0.93, r: 0.93, t: 1 - 2 * Math.min(0.24, (ph ? 58 : 62) / h), b: -1 + 2 * Math.min(0.24, (ph ? 50 : 66) / h) }; }
function fit(pts, dir) {   // Punkte in den freien Teil legen: Blickrichtung fest, Abstand und Ziel in Schritten suchen
  const d = V(...dir).normalize(), rt = V(0, 1, 0).cross(d); if (rt.length() < 1e-3) rt.set(1, 0, 0); rt.normalize(); const up = d.clone().cross(rt), tv = Math.tan(camera.fov * D2R / 2), th = tv * camera.aspect, Q = safe(), c = V(0, 0, 0), q = V(0, 0, 0); for (const p of pts) c.addScaledVector(p, 1 / pts.length); let D = 40;
  for (let n = 0; n < 40; n++) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { q.copy(p).sub(c); const z = Math.max(D * 0.05, D - q.dot(d)), x = q.dot(rt) / z / th, y = q.dot(up) / z / tv; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k = Math.max((x1 - x0) / (Q.r - Q.l), (y1 - y0) / (Q.t - Q.b)); D *= clamp(k, 0.6, 1.7); c.addScaledVector(rt, ((x0 + x1) / 2 - (Q.l + Q.r) / 2) * D * th * 0.8).addScaledVector(up, ((y0 + y1) / 2 - (Q.b + Q.t) / 2) * D * tv * 0.8); }
  return { t: c, p: c.clone().addScaledVector(d, D) };
}
const boxP = (x0, x1, z0, z1, y) => [V(x0, y, z0), V(x1, y, z0), V(x0, y, z1), V(x1, y, z1)];
function camPose(id) {
  if (id === 'strip') { const w = STL / 2 + 0.4; return fit(boxP(SGO.x - w, SGO.x + w, SGO.z - 4.4, SGO.z + 3.8, SGO.y), [0, 1, 0.42]); }
  if (id === 'fly') { const f = canFly() ? task().fly(S.v) : { d: 124 }, e = legAt(Math.min(f.d, 145), 1.8), s = legAt(0, 1.8); return fit([...boxP(-8.4, 8.4, -8.4, 8.4, 0.8), e.clone().add(V(-2.4, 1.2, -1)), s.clone().add(V(-1.5, 0, 2)), ...(f.fuel !== undefined ? [JUG.position.clone().add(V(2, JH + 1.5, 0))] : [])], [0.02, 1, 0.62]); }
  if (id === 'tri') { const d = curDot(), y = GOAL.s; return fit([V(-6.3, 0.8, -7.4), V(6.3, 0.8, -7.4), V(-6.3, 0.8, -y + 0.7), V(6.3, 0.8, -y + 0.7)], [0, 1, 0.3]); }
  if (id === 'read') {
    if (GOAL.flip) { const d = curDot(), a = d ? d.ang - GOAL.ring : 180, k = d ? d.d * cmKt() : 2, x = k * sind(a), y = k * cosd(a); return fit(boxP(Math.min(x, 0) - 1.9, Math.max(x, 0) + 1.9, -Math.max(y, 0) - 1.4, -Math.min(y, 0) + 1.4, 0.8), [0, 1, 0.12]); }
    const W = focW(), r = W ? [Math.max(0.6, W.r0 - 1), W.r1 + 1.15] : [4.5, 8.2], h = W ? 2 : 2.5; return fit(boxP(-h, h, -r[1], -r[0], 0.85), [0, 1, 0.16]);
  }
  const ex = GOAL.ex, w = GOAL.flip; return fit([...boxP(-8.2, 8.2, -8.2, w && ex ? 13 : 8.2, 0.8), ...(ex ? boxP(-6, 6, -6, 6, 5.5) : [])], ex ? [0.5, 0.75, 0.9] : [0, 1, 0.2]);
}
let tw = null;
function go(id, instant) {
  if (!VIEWOK(id)) id = 'face'; const old = S.view; S.view = id; if (id === 'fly' && old !== 'fly' && canFly()) { S.st = STEPS.length - 1; STEP = STEPS[S.st]; S.u = 0; S.flying = S.play = true; } else if (id !== 'fly') { S.flying = false; S.u = 0; }
  if (id === 'tri' && !(STEP.sh || {}).d) { S.st = STEPS.reduce((m, s, i) => (s.sh || {}).d ? i : m, S.st); STEP = STEPS[S.st]; }
  goals(); $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); b.hidden = !VIEWOK(b.dataset.v); }); const c = camPose(id); if (instant || CALM()) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1100, p1: c.p, t1: c.t }; dirty = true;
}
/* ---------- Werte und Bedienung ---------- */
const row = (n, a, c) => `<tr><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.ms || !STEPS.length) return ''; const t = task(), v = S.v; let h = ''; for (const i of t.ins) h += row(i.n, i.opt ? MK[v[i.k]].n : (i.u === '°' && !/Drift/.test(i.n) ? r3(v[i.k]) : /Drift/.test(i.n) ? lr(v[i.k]) : i.k === 'c' ? sgn(v[i.k]) : F(v[i.k], 5)) + (i.u && i.u !== '°' ? ' ' + i.u : ''));
  if (!S.hide && S.st === STEPS.length - 1) h += `<tr class="sum"><td>${t.name.replace(' from', '')}</td><td>${ans(S.task, v)}</td></tr>`; return h;
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', AGAIN_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1.8L7 6l5 4.2V7a5.5 5.5 0 1 1-5.5 5.5h-2A7.5 7.5 0 1 0 12 5z"/></svg>';
const atEnd = () => S.st >= STEPS.length - 1 && !(S.flying && S.u < 1);
function togglePlay() { if (S.hide || S.mode === 'hand') return; if (S.play && !atEnd()) S.play = false; else if (atEnd()) { if (S.view === 'fly') { S.u = 0; S.flying = S.play = true; } else restart(); } else { S.play = true; S.wait = HOLD; } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#stPrev').addEventListener('click', () => setStep(S.st - 1, true)); $('#stNext').addEventListener('click', () => setStep(S.st + 1, true));
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)) return; if (e.key === ' ') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const n = STEPS.length, on = !S.hide && S.mode !== 'hand' && n > 1, c = $('#call'); $('#timebar').hidden = !on; setOut('#tOut', `${S.st + 1} / ${n}`); $('#stPrev').disabled = S.st === 0; $('#stNext').disabled = S.st >= n - 1; const pb = $('#playBtn'), ic = atEnd() ? AGAIN_I : S.play ? PAUSE_I : PLAY_I; if (pb._i !== ic) { pb._i = ic; pb.innerHTML = ic; } pb.setAttribute('aria-label', atEnd() ? 'Play again' : S.play ? 'Pause' : 'Play'); pb.title = pb.getAttribute('aria-label') + ' (space)';
  const t = !S.hide && S.mode !== 'hand' && STEP ? STEP.t : ''; c.className = t ? 'on' : ''; setOut('#call', t ? (n > 1 ? `<i>${S.st + 1}</i>` : '') + `<b>${t}</b>` : ''); $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); b.hidden = !VIEWOK(b.dataset.v); });
  setOut('#hudT', S.ms ? '' : task().n); const h = hudHtml(); setOut('#hudTab', h); $('#hud').classList.toggle('empty', !h || S.mode === 'quiz' && S.hide || S.mode === 'hand'); calcUi(); handUi(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } dirty = true;
}
/* ---------- Grösse und Bildschleife ---------- */
let asp0 = 0; function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(asp0 - camera.aspect) > 0.03) { const v = S.view, f = S.flying, u = S.u; go(v, !asp0 || true); S.flying = f; S.u = u; } asp0 = camera.aspect; dirty = true; } window.addEventListener('resize', resize);
let lastT = performance.now();
function render(now) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u * u * u * (u * (u * 6 - 15) + 10); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; dirty = true; } else if (controls.update()) dirty = true;
  if (!dirty) return; dirty = false; poseDevice(); scene.updateMatrixWorld(); drawStrip(); drawFlight(now); const D = camera.position.distanceTo(controls.target); if (Math.abs(camera.near - D * 0.05) > camera.near * 0.2) { camera.near = D * 0.05; camera.updateProjectionMatrix(); } renderer.render(scene, camera); labelTexts(); updLabels();
}
function loop(now) { if (!window.FLCO_STOP) requestAnimationFrame(loop); const dt = clamp((now - lastT) / 1000, 0, 0.1); lastT = now; approach(dt, CALM()); advance(dt); if (S.view === 'fly' && !CALM()) dirty = true; render(now); }
controls.addEventListener('start', () => { tw = null; });
/* ---------- Los ---------- */
let tab0 = 'lessons'; function buildInfo() { $('#specs').innerHTML = [['60', 'the hour: knots, l/h, kg/h'], ['Inner ring', 'time, CAS, Mach, amounts'], ['Outer ring', 'distance, fuel, TAS'], ['Red marks', 'units'], ['Centre dot', 'TAS'], ['Cross', 'groundspeed and drift']].map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join(''); }
applyTheme(); solve(); goals(); buildLessons(); buildInfo();
Rahmen.init({ onTab: n => { if (n === tab0) return; tab0 = n; if (n === 'practice') newQuestion(); else if (n === 'hand') newHand(); else if (n === 'calc') { S.hide = false; openTask(LES && LES.current >= 0 && !S.ms && S.mode === 'les' ? S.task : CK.id); } else if (LES.current >= 0) setupLesson(LES.current); else home(); }, onLayout: resize });
function home() { S.mode = 'les'; load('time', {}, 'fly'); } if (LES.current < 0) home(); approach(0, 1); syncUi(); resize(); go(S.view, true);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; }); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { lastT = t; loop(t); });
