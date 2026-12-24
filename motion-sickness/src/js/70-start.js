// Start: Szene wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Grafik, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, shadowT = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const tEnd = () => inF() ? Math.max(LSN.t, 0.1) : inG() ? 0.1 : T_MAX, rateNow = () => (inF() ? 1.5 : 2) * S.rate;
function setMode(m, t, view, play) {
  S.mode = m; if (m === 'fly') { LSN = MS.lesson(S.list); BANK = 0; HDG = 0; } S.t = clamp(t || 0, 0, tEnd()); lightMode(); buildViews(); S.play = !!play && m !== 'crowd'; const L = VIEWS[m].map(v => v[0]); go(L.includes(view) ? view : L[0], true); runAll(0); shadowT = 0; changed(); syncUi(); if (LES) LES.refresh();
}
function seek(t, play) { S.t = clamp(t, 0, tEnd()); S.play = play && S.t < tEnd() - 0.05; shadowT = 0; changed(); syncUi(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  head: [['head', 'Head', 'Head'], ['all', 'Whole person', 'Person'], ['body', 'Head and stomach', 'Stomach']],
  cab: [['side', 'From the side', 'Side'], ['plan', 'Seat map', 'Map'], ['rear', 'Last rows', 'Rear'], ['wing', 'Near the wing', 'Wing'], ['front', 'Front', 'Front']],
  sim: [['deck', 'Crew and screen', 'Crew'], ['fwd', 'From behind', 'Behind']],
  fly: [['crew', 'Crew', 'Crew'], ['out', 'From outside', 'Outside'], ['eyes', 'Eyes of the student', 'Eyes']],
  crowd: [['front', 'From the front', 'Front'], ['top', 'From above', 'Above']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const m = S.mode, asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.3 / asp), up = phone() ? (m === 'head' ? 0.035 : 0.075) : 0, far = (t, p, k) => { const d = p.clone().sub(t).multiplyScalar(f * (k || 1)), y = V(0, m !== 'cab' && id !== 'out' ? up * d.length() : 0, 0); return { t: t.clone().add(y), p: t.clone().add(d).add(y) }; }, W = (X, y, z) => P(X, FLY + y, z);
  if (m === 'head') return id === 'all' ? far(V(-0.12, 0.98, 0), V(-1.0, 1.55, -3.05)) : id === 'body' ? far(V(-0.16, 1.38, 0), V(0.1, 1.5, -2.0), phone() ? 0.9 : 1) : far(V(phone() ? -0.2 : -0.17, 1.47, 0), V(-0.3, 1.58, -2.0), phone() ? 0.94 : 1);
  if (m === 'sim') return id === 'fwd' ? { t: W(1, 1.0, 0), p: W(3.75, 1.42, -0.0), fov: 74 } : far(W(2.25, 0.98, 0), W(2.5, 1.5, -3.3));
  if (m === 'fly') return id === 'out' ? far(V(-0.6, 0, 0), V(6.2, 1.9, -9.6)) : id === 'eyes' ? { eyes: true, t: V(0, 0, 0), p: V(1, 0, 0), fov: 70 } : far(V(0.32, 0.12, 0), V(1.0, 0.46, -2.75));
  if (m === 'crowd') { const w = S.set === 'sim' ? 10.4 : S.set === 'ear' ? 10.2 : 11.2, d = w / (2 * Math.tan(18 * DEG) * Math.min(asp, 1.9)) * 1.0 + 0.9; return id === 'top' ? { t: V(-0.3, 0.3, 0), p: V(1.2, d * 1.0 + 1.5, 0) } : { t: V(-0.4, 1.15, 0), p: V(d * 0.9, d * 0.42 + 0.95, 0) }; }
  if (id === 'plan') { const d = 40 / (2 * Math.tan(18 * DEG) * asp); return { t: W(20.5, 0, 0), p: W(20.5, Math.max(d, 11), -0.02) }; } if (id === 'side') { const d = 45 / (2 * Math.tan(18 * DEG) * asp); return { t: W(20.5, 1.6, 0), p: W(13.5, 8.5, -Math.max(d, 31)) }; }
  const X = { rear: 31.6, wing: 20.6, front: 8.2 }[id] || 20; return far(W(X, 0.95, 0.1), W(X - 1.5, 2.35, -9.1));
}
let tw = null, lastFov = 0; const EYE1 = { a: V(0, 0, 0), b: V(0, 0, 0) };
function eyeCam() { const h = CREW2[0].userData.hd; h.updateWorldMatrix(true, false); EYE1.a.set(0.1, 0.165, 0); h.localToWorld(EYE1.a); EYE1.b.set(3, -0.95, 0); h.localToWorld(EYE1.b); camera.position.copy(EYE1.a); camera.up.set(0, 1, 0).applyQuaternion(CESS.quaternion); camera.lookAt(EYE1.b); camera.up.set(0, 1, 0); }
// Ein Simulator hat keine Nase: Haut vor der Scheibe weg. setCut stellt die Ebenen beim nächsten Wechsel neu
function noNose() { const c = [...CUT, new T.Plane(V(-1, 0, 0), P(1.62, 0, 0).x)]; for (const m of [...FUSM, ...E.decalMats].filter(Boolean)) { m.clippingPlanes = c; m.needsUpdate = true; } }
function go(id, instant) {
  S.view = id; if (inCb()) { setPlan(id === 'plan'); if (id !== 'plan') { if (cutNow === 'deck') cutNow = null; setCut('cab'); } FIN.forEach(c => { c.g.visible = id === 'side'; }); } else if (inS()) { setPlan(false); cutNow = null; setCut('deck'); noNose(); FIN.forEach(c => { c.g.visible = false; }); } if (inF()) { setXray(id === 'crew' ? 1 : 0); CREW2[0].userData.state({ own: id === 'eyes' }); CREW2[0].userData.hs.visible = id !== 'eyes'; }
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id), fv = c.fov ? clamp(c.fov * (camera.aspect < 1 ? 1.2 : 1), 40, 78) : 36, far = !controls.target.lengthSq() || controls.target.distanceTo(c.t) > 9; camera.fov = fv; camera.near = inH() ? 0.02 : 0.05; camera.updateProjectionMatrix(); controls.enabled = !c.eyes; controls.maxDistance = inCb() && farView(id) ? 130 : inH() ? 8 : 26; controls.maxPolarAngle = inH() || inG() ? Math.PI * 0.52 : Math.PI * 0.85;
  if (instant || c.fov || lastFov !== fv || far || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); if (!c.eyes) controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
  lastFov = fv; shadowT = 0; changed();
}

/* ---------- Beschriftungen ---------- */
const inQ = () => !!S.quiz, hL = f => () => inH() && !inQ() && (!f || f()), HDW = v => () => HD.localToWorld(v.clone());
label('Eyes', 'what you see', C.eye, laneAt('eye'), hL(), 1); label('Inner ear', 'what you feel', C.ear, laneAt('ear'), hL(), 1); label('Expected', 'by the brain', C.exp, laneAt('exp'), hL(), 1); label('Mismatch', 'makes you sick', C.bad, laneAt('dif'), hL(), 1);
label('Comparison', 'in the brain stem', C.grey, HDW(CMP.clone().add(V(0, 0.03, 0))), hL(() => S.view !== 'all'), 3); label('Stomach', '', C.exp, () => GUT.s.localToWorld(V(0, 0.07, 0)), hL(() => S.view !== 'head'), 2);
label('Window', 'the horizon moves', C.eye, () => PANE.localToWorld(V(0, 0.27, 0)), hL(() => PANE.visible && S.sit !== 'sim'), 4); label('Screen', 'only the picture moves', C.eye, () => PANE.localToWorld(V(0, 0.27, 0)), hL(() => S.sit === 'sim'), 4); label('Book', 'moves with you', C.eye, () => BOOK.localToWorld(V(0, 0.13, 0)), hL(() => BOOK.visible), 4);
label('Share who vomit', 'per row, after this time', C.bad, () => ACF.localToWorld(P(33.5, BY + 3.4, 0)), () => inCb() && !inQ() && S.view === 'side', 2); label('Centre of gravity', 'least motion', '#111', () => CGM.localToWorld(V(0, -1.0, 0)), () => inCb() && !inQ() && farView(S.view), 1); label('Level line', 'stands still in the air', C.grey, () => P(3, FLY - 1.8, -7), () => inCb() && !inQ() && S.view === 'side', 3); label('Nose', '', C.grey, () => ACF.localToWorld(P(1.5, FLY, 0)), () => inCb() && S.view === 'plan', 5);
const L_CP = label('Captain', '', C.eye, () => PIL[0].localToWorld(V(0, 1.05, 0)), () => inS() && S.view === 'deck' && !inQ(), 1), L_FO = label('Co-pilot', '', C.grey, () => PIL[1].localToWorld(V(0, 1.05, 0)), () => inS() && S.view === 'deck' && !inQ(), 2);
const L_ST = label('Student', '', C.eye, () => CREW2[0].localToWorld(V(0, 1.12, 0)), () => inF() && S.view === 'crew', 1); label('Instructor', '', C.ok, () => CREW2[1].localToWorld(V(0, 1.12, 0)), () => inF() && S.view === 'crew', 3); label('Fresh air', 'from the vent', '#3aa0ff', () => C2R.localToWorld(V(-0.6, 0.5, -0.36)), () => inF() && AIRP.visible && S.view === 'crew', 2);
for (const k in CSET) CSET[k].lab.forEach(([n, s, p]) => label(n, s, n === 'Healthy' || n === 'Day 1' || n === 'Instructors' ? C.bad : C.ok, () => p, () => inG() && S.set === k && !inQ(), 1));
const simStage = i => MS.stage(MS.msi(S.f, S.a * MS.conflict('sim', 0) * (i ? 0.45 : 1), S.t));
function dynLabels() { if (inF() && NOWF) setLabel(L_ST, 'Student', inQ() ? '' : MS.STAGE[NOWF.st].n.toLowerCase(), MS.STAGE[NOWF.st].c); if (inS()) { const a = MS.STAGE[simStage(0)], b = MS.STAGE[simStage(1)]; setLabel(L_CP, 'Captain', '6,000 hours: ' + a.n.toLowerCase(), a.c); setLabel(L_FO, 'Co-pilot', '300 hours: ' + b.n.toLowerCase(), b.c); } }

/* ---------- Anzeigen im Bild ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call'), pc = v => (v > 0 && v < 1 ? '<1' : Math.round(v)) + ' %';
const mnt = m => m >= 60 ? Math.floor(m / 60) + ' h ' + String(Math.floor(m % 60)).padStart(2, '0') : Math.floor(m) + ' min';
function hudHtml() {
  if (inH()) { const c = MS.conflict(S.sit, S.ad ? 1 : 0); return row('Mismatch', pc(c * 100), c > 0.6 ? 'bad' : 'ok') + row('Time', mnt(S.t)) + row('Would vomit', pc(NOWH ? NOWH.L : 0), NOWH && NOWH.L > 15 ? 'bad' : 'ok'); }
  if (inS()) return row('Motion of the picture', 'yes') + row('Motion of the body', 'none', 'bad') + row('Time', mnt(S.t));
  if (inCb()) return CAB ? row('Time', mnt(S.t)) + CAB.z.map(z => row(z.n, pc(z.p), z.p > 20 ? 'bad' : 'ok')).join('') + row('All who vomit', CAB.k + ' of ' + CAB.t) : '';
  if (inG()) return CSET[S.set].g.map(g => row(g[0], g[3] ? g[3] + ' vomited' : g[4] ? g[4] + ' of ' + g[2] : 'none sick', g[3] + g[4] > g[2] / 2 ? 'bad' : 'ok')).join('');
  const q = NOWF && NOWF.q; return row('Bumps', q ? (q.a < 0.03 ? 'none' : q.a < 0.08 ? 'light' : q.a < 0.11 ? 'moderate' : 'strong') : 'none') + row('Student', NOWF ? MS.STAGE[NOWF.st].n : '', NOWF && NOWF.st > 1 ? 'bad' : 'ok') + row('Lesson time', Math.round(S.t) + ' min');
}
const STK_C = ['green', 'amber', 'amber', 'red', 'red'];
function callNow() {
  if (inQ() || inG()) return null; if (inH() && NOWH) return ['Average person', MS.STAGE[NOWH.st].n, STK_C[NOWH.st]]; if (inS()) return ['Simulator', 'Eyes: motion. Ear: rest.', 'blue']; if (inCb() && CAB) { const p = CAB.k / CAB.t; return ['Cabin', CAB.k ? CAB.k + ' passengers vomit' : CAB.u ? CAB.u + ' feel unwell' : 'All well', p > 0.15 ? 'red' : CAB.u ? 'amber' : 'green']; }
  if (inF()) { const q = legNow(); if (!S.auto && S.t >= LSN.t - 0.05) return LSN.done ? ['Result', LSN.sick ? 'The student vomited' : 'Back on the ground', LSN.sick ? 'red' : 'green'] : ['Your turn', 'How do you fly the next part?', 'amber']; return q ? [q.k === 'go' ? 'Lesson' : 'Instructor', q.k === 'go' ? MS.LEG[q.leg].n : MS.DO[q.k].n, q.k === 'go' ? 'blue' : 'green'] : null; } return null;
}
function updCall() { const e = callNow(), h = e ? `<small>${e[0]}</small><b>${e[1]}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + e[2] : ''; } }

/* ---------- Reiter ---------- */
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
const CH = { x0: 58, x1: 624, y0: 262, y1: 18, f0: MS.FLO, f1: MS.FHI }, chX = f => CH.x0 + Math.log(f / CH.f0) / Math.log(CH.f1 / CH.f0) * (CH.x1 - CH.x0), chF = x => CH.f0 * Math.pow(CH.f1 / CH.f0, clamp((x - CH.x0) / (CH.x1 - CH.x0), 0, 1)), chY = v => CH.y0 - v / 80 * (CH.y0 - CH.y1);
function chart() {
  const c = $('#fCv'), g = c.getContext('2d'); g.clearRect(0, 0, 640, 310); g.font = '600 18px ' + FONT; for (let v = 0; v <= 80; v += 20) { g.strokeStyle = cssv('--ar-border'); g.lineWidth = v ? 1.2 : 2.2; g.beginPath(); g.moveTo(CH.x0, chY(v)); g.lineTo(CH.x1, chY(v)); g.stroke(); g.fillStyle = cssv('--ar-muted'); g.textAlign = 'right'; g.fillText(v + (v === 80 ? ' %' : ''), CH.x0 - 8, chY(v) + 6); }
  g.textAlign = 'center'; for (const f of [0.1, 0.2, 0.3, 0.5, 0.7]) { g.fillText(f + (f === 0.7 ? ' Hz' : ''), Math.min(chX(f), 604), 292); g.beginPath(); g.moveTo(chX(f), CH.y0); g.lineTo(chX(f), CH.y0 + 6); g.stroke(); }
  for (const [X, col] of [[36, C.bad], [MS.XCG, C.eye]]) { g.strokeStyle = col; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= 200; i++) { const f = chF(CH.x0 + i / 200 * (CH.x1 - CH.x0)), y = chY(MS.seatMsi(f, S.a, S.t, X, MS.conflict(S.gaze === 'mix' ? 'read' : S.gaze, 0))); g[i ? 'lineTo' : 'moveTo'](chX(f), y); } g.stroke(); }
  g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(chX(S.f), CH.y0); g.lineTo(chX(S.f), CH.y1); g.stroke();
}
const bar = (n, v, s, c) => `<div class="hb"><div><b>${n}</b><span>${s}</span></div><i style="--w:${v.toFixed(1)}%;--c:${c}"></i></div>`;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('conf') && inH()) { const st = MS.STAGE[NOWH ? NOWH.st : 0]; setHtml('#stg', `<b>${st.n}</b><span>${st.s}</span>`); $('#stg').style.setProperty('--c', st.c); setHtml('#cmpBars', Object.keys(MS.SIT).filter(k => k !== 'nod').map(k => { const v = MS.msi(S.f, S.a * MS.conflict(k, S.ad ? 1 : 0), 60); return bar(MS.SIT[k].n, v / 60 * 100, pc(v), k === S.sit ? C.bad : C.grey); }).join('')); }
  if (vis('cab') && inCb()) { chart(); if (CAB) setHtml('#zoneBars', CAB.z.map(z => bar(z.n, z.p, z.k + ' of ' + z.t, z.p > 20 ? C.bad : C.ok)).join('')); }
  if (vis('fly')) flyUi();
}

/* ---------- Bedienung ---------- */
$('#sitSeg').innerHTML = Object.keys(MS.SIT).map(k => `<button type="button" data-v="${k}">${MS.SIT[k].n}<small>${MS.SIT[k].s}</small></button>`).join('');
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => { f(b.dataset.v); syncUi(); }));
segs('#sitSeg', v => act('sit:' + v)); segs('#adSeg', v => act('ad:' + v)); segs('#gazeSeg', v => act('gaze:' + v)); segs('#studySeg', v => act('study:' + v));
$('#fSl').addEventListener('input', e => { S.f = +e.target.value; changed(); syncUi(); }); $('#aSl').addEventListener('input', e => { S.a = +e.target.value; changed(); syncUi(); }); $('#mSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; changed(); syncUi(); });
{ const c = $('#fCv'), f = e => { const r = c.getBoundingClientRect(); S.f = Math.round(chF((e.clientX - r.left) / r.width * 640) * 100) / 100; changed(); syncUi(); }; let d = false; c.addEventListener('pointerdown', e => { d = true; f(e); }); c.addEventListener('pointermove', e => { if (d) f(e); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(n, () => { d = false; }); }
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (inG()) return; if (!S.play && S.t >= tEnd() - 0.05) { if (inF() && !S.auto && !LSN.done) return; S.t = 0; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => seek(0, true)); $('#rateBtn').addEventListener('click', () => { const L = [1, 2, 0.5]; S.rate = L[(L.indexOf(S.rate) + 1) % 3]; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  pr('#sitSeg', inH() ? S.sit : ''); pr('#adSeg', S.ad ? 1 : 0); pr('#gazeSeg', S.gaze); pr('#studySeg', inG() ? S.set : '');
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }; sv('#fSl', S.f, S.f.toFixed(2) + ' Hz, one swing in ' + (1 / S.f).toFixed(1) + ' s'); sv('#aSl', S.a, S.a.toFixed(2) + ' g, ±' + (MS.amp(S.f, S.a) < 1 ? Math.round(MS.amp(S.f, S.a) * 100) + ' cm' : MS.amp(S.f, S.a).toFixed(1) + ' m')); sv('#mSl', S.t, mnt(S.t));
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; tSl.max = tEnd(); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', S.rate === 0.5 ? '×½' : '×' + S.rate);
  $('#timebar').style.visibility = inG() || inQ() ? 'hidden' : ''; setOut('#hudT', inH() ? MS.SIT[S.sit].n + (S.ad ? ', adapted' : '') : inCb() ? S.f.toFixed(2) + ' Hz, ' + S.a.toFixed(2) + ' g' : inS() ? 'Simulator without motion' : inG() ? CSET[S.set].t : 'Training flight'); flyUi(); changed();
}
$('#specs').innerHTML = [['0.2 Hz', 'the worst frequency, one swing in 5 s'], ['7 to 12 years', 'the most sensitive age'], ['0 of 10', 'sick without a balance organ'], ['79 → 11 %', 'vomiting, day 1 and day 5'], ['71 %', 'of 92 students airsick at least once'], ['60 / 12 %', 'simulator sickness, instructors and students'], ['1 to 4 h', 'until a tablet works']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  S.wall += dt; if (S.play) { S.t = Math.min(tEnd(), S.t + dt * rateNow()); if (S.t >= tEnd()) { S.play = false; syncUi(); } uiDirty = true; } runAll(dt);
  if (inF() && S.view === 'eyes') { eyeCam(); return; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
}
// In der Ansicht «Crew» fliegt die Kamera mit: nur fürs Zeichnen in den Rahmen des Flugzeugs setzen, danach zurück
const RIDE = { on: false, p: V(0, 0, 0), q: new T.Quaternion() };
function ride(on) { if (on) { RIDE.on = inF() && S.view === 'crew'; if (!RIDE.on) return; RIDE.p.copy(camera.position); RIDE.q.copy(camera.quaternion); camera.position.applyQuaternion(CESS.quaternion).add(CESS.position); camera.quaternion.premultiply(CESS.quaternion); } else if (RIDE.on) { camera.position.copy(RIDE.p); camera.quaternion.copy(RIDE.q); } camera.updateMatrixWorld(true); }
function draw(now) { if (now > shadowT) { shadowT = now + 90; renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#tOut', inF() ? Math.round(S.t) + ' min' : mnt(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; const m = $('#mSl'); if (document.activeElement !== m || S.play) { m.value = S.t; setOut('#mSlOut', mnt(S.t)); } updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); ride(true); draw(now); ui(now); ride(false); }

/* ---------- Start ---------- */
S.night = isDark(); lightMode(); buildLessons(); setMode('head', 10, 'head', true);
const TABM = { conf: 'head', cab: 'cab', fly: 'fly' };
let tabWas = 'lessons';
Rahmen.init({ onTab: n => { const from = tabWas; S.tab = tabWas = n; if (n === 'lessons' && from !== n && curLes >= 0) setupLesson(curLes); if (n === 'practice') { if (!QZ.on) newQuestion(); } else { const q = QZ.on; quizOff(); const m = TABM[n]; if (m && (S.mode !== m || q)) { if (m === 'fly') newFly(); else { reset(); setMode(m, 30, null, true); } } else if (q) { reset(); setMode('head', 10, 'head', true); } } changed(); syncUi(); }, onLayout: resize });
resize(); go('head', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
window.MSICK = { S, MS, E, C2, get LSN() { return LSN; }, get CAB() { return CAB; }, go, act, LES, camera, controls, setMode, seek, doLeg, newFly, newQuestion, answer, LESSONS, renderer, scene, PIL, CREW2, MAN, frame(t, dt) { stopLoop = true; if (t !== undefined) S.t = t; if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } S.play = false; step(dt || 0.4, performance.now()); shadowT = 0; ride(true); draw(performance.now()); uiDirty = true; lastPanel = 0; ui(performance.now()); ride(false); return renderer.info.render.triangles; }, loop(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
