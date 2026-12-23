// Start: Zeit, Ansagen, Beschriftungen, Kameras, Werte oben rechts, Menüs, Grösse, Bildschleife.

/* ---------- Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function advance(dt) {
  if (S.game) {
    let q = dt * S.rate; const lo = G.loss; while (q > 0 && !G.done) { const h = Math.min(1, q); gStep(G, h); q -= h; } S.t = G.t;
    if (G.loss > lo && G.msg) say('red', 'Too close', `${f1(G.msg[2])} NM behind ${G.msg[1].cs}, needs ${G.msg[3]}`, 5000); return;
  }
  const P = getPlan(), a = S.t; S.t += dt * S.rate; if (S.t >= P.END - 5) { S.t = timeOf(S.from); if (S.t > P.END - 200) S.t = 0; S.foc = 0; return; } events(P, a, S.t);
}
function events(P, a, b) {
  if (S.quiz) return; const x = t => a < t && b >= t;
  if (S.ev === 'close') { if (x(CLOSE[0])) say('red', 'Runway 14', 'Closed for 10 minutes', 6000); if (x(CLOSE[1])) say('green', 'Runway 14', 'Open again', 5000); }
  if (S.ev === 'ga') { const g = P.Q.find(q => q.ga); if (g && x(g.sta)) say('amber', g.cs, 'Going around', 5000); if (g && x(g.re.sta)) say('green', g.cs, 'Landed, second try', 4000); }
  if (S.ev === 'emg') { const g = P.Q.find(q => q.prio); if (g && x(g.t0 + 5)) say('red', g.cs, 'Engine failure, first in line', 6000); if (g && x(g.sta)) say('green', g.cs, 'Landed', 4000); }
}

/* ---------- Beschriftungen im Bild ---------- */
const acLab = [];
for (let i = 0; i < 30; i++) {
  const o = label('', '', '#0b2350', () => { const p = FL[i], L = LEN[p.ty] / 1000; return V(p.w.x, p.w.y + p.sc * L * 0.16, p.w.z); }, () => { const p = FL[i]; if (!p || !p.w) return false; if (S.view === 'chase') return p.id !== S.foc && camera.position.distanceTo(p.w) < 60; return S.view !== 'final' || p.ph >= 3 || p.id === S.foc; }, 3);
  o.d.classList.add('ac'); o.d.style.pointerEvents = 'auto'; o.d.style.cursor = 'pointer'; o.d.addEventListener('click', () => { if (FL[i]) setFoc(FL[i].id); }); acLab.push(o);
}
function drawAcLab() { FL.forEach((p, i) => { const o = acLab[i]; if (!o) return; const foc = p.id === S.foc, no = seqNo(p.sta), w = S.wake || S.view === 'final' && S.mix !== 'm'; o.pr = foc ? 0 : p.ph >= 2 ? 2 : 4; setLabel(o, foc ? `${no} · ${p.cs}` : w ? `${no} · ${CATN[TYPES[p.ty].cat]}` : String(no), ''); const k = p.st + foc; if (o.k !== k) { o.k = k; o.d.style.setProperty('--c', SC[p.st]); o.d.classList.toggle('foc', foc); } if (p.a.prio) o.d.classList.add('prio'); else o.d.classList.remove('prio'); }); }
for (const s of SK) { const f = STREAM[s].f; const o = label(STREAM[s].fix, '', SC[s], () => V(f.x, Y(HOLD0 + (STK[s].length && S.view === 'hold' ? 1000 * STK[s].length : 0)) + 0.4, f.z), () => S.view !== 'final' && S.view !== 'chase', 2); o.d.classList.replace('tag', 'st'); }
const plain = (t, q, y, show, pr) => label(t, '', '#8c9cab', () => V(q.x, y(), q.z), show, pr).d.classList.replace('tag', 'st');
plain('Runway 14', xz(-1.2, 0), () => Y(THR_FT) + 0.2, () => ['over', 'top', 'final'].includes(S.view), 3);
for (const d of [4, 10]) plain(d + ' NM', xz(d, -1.1), () => Y(gsFt(d)), () => S.view === 'final', 5);
label('Merge point', '', '#8c9cab', () => { const p = xz(MP, 0); return V(p.x, Y(gsFt(MP)), p.z); }, () => S.meth === 'pm' && ['over', 'top'].includes(S.view), 2).d.classList.replace('tag', 'st');
for (let i = 0; i < 6; i++) { const o = label('', '', '#8c9cab', () => { const s = holdS(), c = racetrack(s, HOLD0 + 1000 * i)[36]; return c; }, () => S.view === 'hold' && !S.game && i < Math.max(1, STK[holdS()].length), 2); o.d.classList.replace('tag', 'st'); setLabel(o, 'FL' + (100 + 10 * i), ''); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['final', 'Final approach', 'Final'], ['hold', 'Holding stack', 'Stack'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top'], ['scope', 'Controller', 'ATC'], ['aman', 'Arrival manager', 'AMAN']], FULL2D = v => v === 'scope' || v === 'aman';
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$('#camSeg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; go(b.dataset.v); syncUi(); });
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
// verschiebt Kamera und Ziel um k Pixel nach rechts und m Pixel nach oben: das Motiv rückt nach links unten, frei von den Werten
function shift(c, k, m) { const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize(), s = rt.clone().multiplyScalar((phone() ? 0 : k) * D * PX.k).addScaledVector(rt.clone().cross(fw), (m || 0) * (phone() ? 0.5 : 1) * D * PX.k); return { t: c.t.clone().add(s), p: c.p.clone().add(s) }; }
// Welcher Stapel? Der des gewählten Flugzeugs, wenn es dort kreist, sonst der höchste
function holdS() { const p = focP(); if (p && p.ph === 1) return p.st; return SK.slice().sort((a, b) => STK[b].length - STK[a].length)[0]; }
function camPose(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.3 / Math.max(0.55, camera.aspect)), at = (t, d, r) => ({ t, p: t.clone().add(V(...d).normalize().multiplyScalar(r)) });
  if (id === 'chase') { const p = focP(); if (p) { const c = V(p.x, Y(p.ft), p.z), d = dirT(p.hdg), r = dirT(p.hdg + 90), b = 7; return { t: c.clone().addScaledVector(d, b * 0.8).add(V(0, -b * 0.2, 0)), p: c.clone().addScaledVector(d, -b).addScaledVector(r, -b * 0.4).add(V(0, b * 0.42, 0)) }; } }
  if (id === 'top') return at(V(phone() ? 4 : 8, 0, -99), [0, 1, 0.001], 138 * f);
  if (id === 'final') { const q = xz(5, 0), n = dirT(RTRK + 90); return shift(at(V(q.x, Y(2600), q.z), [n.x, 0.42, n.z], 33 * f), 0, phone() ? 120 : 20); }
  if (id === 'hold') { const s = holdS(), c = holdMid(s), n = Math.max(2, STK[s].length), a = STREAM[s].crs, d = dirT(a + (s === 'S' ? -62 : 118)); return at(V(c.x, Y(HOLD0 + 500 * (n - 1)), c.z), [d.x, 0.3, d.z], (15 + n * 1.2) * f); }
  return shift(at(V(phone() ? 6 : 3, 0, -98), [0.1, 0.8, 0.62], 134 * f), 0, 34);
}
let tw = null, lastA = null;
const anchor = () => { const p = focP(); return p ? V(p.x, Y(p.ft), p.z) : controls.target.clone(); };
function go(id, instant) {
  if (!VIEWS.some(v => v[0] === id) || (S.game && id === 'hold')) id = 'over'; const was = S.view; S.view = id; const scr = FULL2D(id); stage.classList.toggle('on-scope', scr); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  if (scr) { SCH.open(id); if (LES) LES.refresh(); return; } if (SCH.on) SCH.close(); if (id === 'hold') { hK = ''; drawHold(); } const c = camPose(id); lastA = anchor(); hs = id === 'hold' ? holdS() : '';
  if (instant || FULL2D(was) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), p1: c.p, t1: c.t };
  dirty = true; if (LES) LES.refresh();
}
let hs = '', cfId = 0;
function followCam() {
  if (S.view === 'hold' && !S.game && hs && !STK[hs].length && SK.some(s => STK[s].length)) { go('hold'); return; }
  if (S.view !== 'chase') return; if (cfId !== S.foc) { cfId = S.foc; go('chase'); return; } const an = anchor(); if (tw) { const c = camPose('chase'); tw.p1 = c.p; tw.t1 = c.t; lastA = an; return; }
  const p = focP(), d = an.clone().sub(lastA || an); lastA = an; if (d.length() > 14) { go('chase'); return; } camera.position.add(d); controls.target.add(d);
  if (p && lastH !== null) { const h = w180(p.hdg - lastH) * DEG; if (Math.abs(h) < 0.6) { for (const v of [camera.position, controls.target]) { v.sub(an).applyAxisAngle(V(0, 1, 0), -h).add(an); } } } lastH = p ? p.hdg : null;
}
let lastH = null;

/* ---------- Werte oben rechts: das gewählte Flugzeug ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const p = focP(); if (!p) return ''; const L = [row('Level', flT(p.ft)), ...(phone() ? [] : [row('Ground speed', Math.round(p.kt / 5) * 5 + ' kt'), row('Phase', PHT[p.ph])]), row('Lands in', mmss(p.sta - S.t))]; if (!S.game) { const r = remLose(p); L.push(row('Still to lose', r > 20 ? mmss(r) : 'nothing', r > 600 ? 'bad' : 'ok')); }
  const g = GP.find(q => q.b.id === p.id); if (g) L.push(row('Behind ' + g.a.cs, f1(g.nm) + ' NM', g.nm < g.req - 0.1 && !g.tb ? 'bad' : 'ok'), row('Needed', g.tb ? 'by time' : g.req + ' NM')); return L.join('');
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Menü «Queue» ---------- */
const pick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f(b.dataset.k); syncUi(); });
const setQ = (k, v) => { S[k] = v; if (PKEY.includes(k)) { if (k === 'ev' && v) S.from = v === 'close' ? CLOSE[0] - 120 : v + '-120'; else if (typeof S.from === 'string' && !/^\d/.test(S.from)) S.from = Math.round(S.t); replan(); if (k === 'ev' && v) S.play = true; } };
for (const [id, k] of [['#mixPick', 'mix'], ['#profSeg', 'prof'], ['#ordSeg', 'order'], ['#metSeg', 'meth'], ['#evPick', 'ev']]) pick(id, v => setQ(k, v));
pick('#sepSeg', v => setQ('sep', +v));
for (const [id, k] of [['#tbsBtn', 'tbs'], ['#spdBtn', 'spd'], ['#gapBtn', 'gapL'], ['#wakeBtn', 'wake'], ['#fogBtn', 'fog']]) $(id).addEventListener('change', e => { setQ(k, e.target.checked); syncUi(); });
$('#demSl').addEventListener('input', e => { setQ('dem', +e.target.value); syncUi(); }); $('#windSl').addEventListener('input', e => { setQ('wind', +e.target.value); syncUi(); });
$('#tSl').addEventListener('input', e => { S.from = S.t = +e.target.value; fleetStep(); refocus(true); syncUi(); });
pick('#gMeth', k => { GM.meth = k; gameOn(true); go(S.view); }); pick('#gMix', k => { GM.mix = k; gameOn(true); go(S.view); }); $('#gHelp').addEventListener('change', e => { GM.help = e.target.checked; gameUi(); });
function stats() { const st = getPlan().st; return [['Can land per hour', capNow()], ['Average delay', f1(st.avg / 60) + ' min'], ['Longest delay', minT(st.max)], ['Lost by speed', minT(st.spd)], ['Lost by a longer way', minT(st.str)], ['Lost in the hold', minT(st.hold)]].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''); }

/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.game && G.done) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = (S.game ? [1, 4, 8, 16] : [1, 4, 10, 20]).find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#mixPick', S.mix); pr('#profSeg', S.prof); pr('#sepSeg', S.sep); pr('#ordSeg', S.order); pr('#metSeg', S.meth); pr('#evPick', S.ev); pr('#gMeth', GM.meth); pr('#gMix', GM.mix); $('#gHelp').checked = GM.help;
  $('#demSl').value = S.dem; setOut('#demOut', S.dem + ' per hour'); $('#windSl').value = S.wind; setOut('#windOut', S.wind + ' kt'); $('#tbsBtn').checked = S.tbs; $('#spdBtn').checked = S.spd; $('#gapBtn').checked = S.gapL; $('#wakeBtn').checked = S.wake; $('#fogBtn').checked = S.fog; $('#ordSeg').querySelectorAll('button').forEach(b => { b.disabled = !!S.ev && b.dataset.k === 'opt'; });
  $('#tSl').max = Math.floor(getPlan().END - 60); setOut('#stTab', stats()); const hb = $('#camSeg [data-v=hold]'); hb.hidden = S.game;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); legend(); if (LES) LES.refresh(); rK = oK = hK = ''; dirty = true;
}
function legend() {
  const it = S.view === 'final' ? [] : [[SC.E, 'From the east'], [SC.S, 'From the south'], [SC.W, 'From the west']]; if (S.wake) it.push(['#ff9d2e', 'Wake, Heavy'], ['#ff4fa0', 'Wake, Super']); if (S.gapL && S.view === 'final') it.push([COL.ok, 'Spacing as needed'], [COL.warn, 'More than needed'], [COL.bad, 'Too close']);
  const h = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); setOut('#legend', h); $('#legend').hidden = !it.length;
}
function buildInfo() { $('#specs').innerHTML = [['Radar minimum on final', '3 NM, or 2.5 NM'], ['Heavy – Medium', '5 NM'], ['Medium – Light', '5 NM'], ['Heavy – Heavy', '4 NM'], ['Speed control ends', '4 NM'], ['Speed change on approach', '± 20 kt'], ['Expected approach time', 'from 10 min delay'], ['Revised', 'at 5 min change'], ['Levels in the hold', '1,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  fleetStep(); const f0 = S.foc; refocus(); if (f0 !== S.foc && LES) LES.refresh(); SCH.draw(now); updCall(now); drawHold(); if (SCH.on) return;
  if (tw) { const u = clamp((now - tw.s) / 1300, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } } else { followCam(); if (!tw) controls.update(); }
  const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + 0.6; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); } const nr = clamp((camera.position.y - gy + 1) * 0.12, 0.25, 12); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  placeFleet(dt); drawRoutes(); drawOwn(); drawMarks(); drawAcLab(); terrLod(); FOG.step(); renderer.render(scene, camera); updLabels();
}
function slowUi() { const hh = hudHtml(), p = focP(); setOut('#hudTab', hh); $('#hud').classList.toggle('empty', !p); setOut('#hudT', p ? `${p.cs}, ${TYPES[p.ty].n}` : ''); if (S.game) gameUi(); if (LES && LES.current >= 0) lesAfter(); curves(); const s = $('#tSl'); if (document.activeElement !== s) s.value = S.t; setOut('#tOut', mmss(S.t)); }
function tick(now) {
  if (!window.ARR_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, dt); if (now - lastUi > 200) { lastUi = now; slowUi(); }
}

/* ---------- Los ---------- */
controls.minDistance = 2; controls.maxDistance = 420; controls.addEventListener('start', () => { tw = null; });
skyU.uHigh.value = 0.45; buildLessons(); buildInfo(); applyTheme();
let tabN = 'lessons';
Rahmen.init({ onTab: n => { const from = tabN; tabN = n; if (n === from) return; if (from === 'practice') quizOff(); if (from === 'sequence') gameOff(); if (n === 'lessons' && LES && LES.current >= 0) setupLesson(LES.current); else if (n === 'practice') newQuestion(); else if (n === 'sequence') { gameOn(false); go('over'); } else go(S.view); syncUi(); slowUi(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { dem: 40 }); startAt(1500); go('over', true); }
resize(); syncUi(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
