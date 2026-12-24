// Start: Zeit, Ansagen, Kameras, Werte, Menüs, Grösse, Bildschleife.
let msg = null, lastSt = '';
function advance(dt) { if (S.game) { gameStep(dt); return; } const P = plan(); S.t += dt * S.rate / 60; if (S.t >= P.t1 + 2) startAt(S.from); }
/* ---------- Ansage oben links: der Zustand; bei Avianca 52 unten der letzte Funkspruch ---------- */
const callEl = $('#call');
function drawCall() {
  const s = S.quiz && !QZ.answered ? null : X.done && !S.game ? S.w === 'N' ? ['red', '21:34', 'Fuel exhausted'] : (() => { const r = X.R.find(q => q.k === plan().to), ok = r.left >= FRF - 1e-6; return [ok ? 'green' : 'red', 'Landed in ' + r.n, amt(r.left) + (ok ? ' left' : ', below reserve')]; })() : S.w === 'N' ? [ST[X.st][0], 'Today’s words', X.st === 'normal' ? 'Two airports in reach' : X.st === 'commit' ? 'Only JFK in reach' : 'Today: ' + ST[X.st][1]] : S.game && !busy() && !GAME.g.done ? ['blue', 'Your decision', 'What do you say?'] : S.game ? null : [ST[X.st][0], ST[X.st][2], ST[X.st][1]];
  const k = s ? s.join() : ''; if (callEl._k !== k) { callEl._k = k; callEl.className = s ? 'on ' + s[0] : ''; callEl.innerHTML = s ? `<small>${s[1]}</small><b>${s[2]}</b>` : ''; }
  const e = S.w === 'N' && !S.quiz ? evNow() : -1; $('#cinfo').hidden = e < 0; if (e !== evN) { evN = e; if (e >= 0) setOut('#cinfo', `<b>${clock2(EV[e][0])} ${EV[e][1]}</b><p>${EV[e][2]}</p>${EV[e][3] ? `<p class="how">${EV[e][3]}</p>` : ''}`); $$('#evs .ev').forEach((b, i) => b.classList.toggle('now', i === e)); }
}
/* ---------- Schilder: Flugzeug, Fix, Reichweite ---------- */
const lAc = label('', '', '#0b2350', () => V(ACP.x, ACP.y + acS * 0.3, ACP.z), () => S.view !== 'chase', 1); lAc.d.classList.add('ac', 'own');
label('NORIX', '', '#8c9cab', () => V(FIX.x, Y(HFT), FIX.z), () => S.w === 'A' && ['over', 'top'].includes(S.view), 4).d.classList.add('dn');
label('Reach with final reserve', '', COL.ok, () => { const a = S.w === 'N' ? -2.0 : 2.5; return V(RG.x + Math.cos(a) * RG.r, 3, RG.z + Math.sin(a) * RG.r); }, () => RG.on && RG.r > 25 && ['over', 'top'].includes(S.view), 3);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['top', 'From above', 'Top'], ['hold', 'Hold', 'Hold'], ['local', 'Airport', 'Airport'], ['chase', 'Behind', 'Behind']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$('#camSeg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; go(b.dataset.v); syncUi(); });
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
function camPose(id) {
  const n = S.w === 'N', f = Math.max(1, 1.35 / Math.max(0.5, camera.aspect)) * (phone() ? 0.92 : 1), at = (t, d, r) => ({ t, p: t.clone().add(V(...d).normalize().multiplyScalar(r * f)) });
  if (id === 'chase') { const c = V(X.x, Math.max(Y(X.ft), hY(X.x, X.z) + 0.05), X.z), d = dirT(X.hdg), r = dirT(X.hdg + 90), b = 7; return { t: c.clone().addScaledVector(d, b * 0.8).add(V(0, -b * 0.2, 0)), p: c.clone().addScaledVector(d, -b).addScaledVector(r, -b * 0.4).add(V(0, b * 0.42, 0)) }; }
  if (n) {
    if (id === 'top') return at(V(phone() ? 10 : 90, 0, 110), [0, 1, 0.001], 1040); if (id === 'hold') { const h = FN.filter(q => q.k === 'hold'), q = h.find(k => S.t < k.e + 2) || h[2]; return at(V(q.f.x + 4, 3, q.f.z + 6), [0.35, 0.7, 0.75], 92); }
    if (id === 'local') return at(V(24, 0, -4), [0.12, 0.85, 0.62], 96); return at(phone() ? V(55, 0, 95) : V(125, 0, 70), [0.02, 0.86, 0.55], phone() ? 1040 : 1130);
  }
  const mid = V(FIX.x + 6, 7, FIX.z + 5); if (id === 'top') return at(V(phone() ? -10 : 14, 0, -12), [0, 1, 0.001], 385); if (id === 'hold') return at(mid.add(V(-8, 0, -6)), [0.5, 0.55, 0.85], 66); if (id === 'local') return at(V(PA.ZRH.x - (S.ga && !phone() ? 26 : 14), 1, PA.ZRH.z - (S.ga && !phone() ? 18 : 13)), [0.62, 0.55, 0.62], 72);
  return at(V(phone() ? 0 : 24, 0, -15), [0.06, 0.84, 0.6], 368);
}
let tw = null, lastA = null, lastH = null; const anchor = () => V(X.x, Math.max(Y(X.ft), hY(X.x, X.z) + 0.05), X.z);
function go(id, instant) {
  if (!VIEWS.some(v => v[0] === id)) id = 'over'; S.view = id; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  const sw = wK !== S.w; setWorld(); step(); const c = camPose(id); lastA = anchor(); lastH = X.hdg; hK2 = holdKey();
  if (instant || sw || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), p1: c.p, t1: c.t }; dirty = true; if (LES) LES.refresh();
}
let hK2 = ''; const holdKey = () => S.w === 'N' ? String(FN.filter(q => q.k === 'hold' && S.t >= q.e + 2).length) : '';
function followCam() {
  if (S.view === 'hold' && holdKey() !== hK2) { go('hold'); return; } if (S.view !== 'chase') return; const an = anchor(); if (tw) { const c = camPose('chase'); tw.p1 = c.p; tw.t1 = c.t; lastA = an; lastH = X.hdg; return; }
  const d = an.clone().sub(lastA || an); lastA = an; if (d.length() > 30) { go('chase', true); return; } camera.position.add(d); controls.target.add(d); if (lastH !== null) { const h = _w(X.hdg - lastH) * DEG; if (Math.abs(h) < 1.2) for (const v of [camera.position, controls.target]) v.sub(an).applyAxisAngle(V(0, 1, 0), -h).add(an); } lastH = X.hdg;
}
/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() { const L = [row('Fuel on board', amt(X.fob)), row('Lasts for', Math.round(X.fob) + ' min')]; X.R.forEach(r => L.push(row(phone() ? r.n : 'Left in ' + r.n, r.shut ? 'closed' : r.left <= 0 ? 'nothing' : amt(r.left), r.ok ? 'ok' : 'bad'))); if (!phone()) L.push(row('Final reserve', amt(FRF)), row('Level', flT(X.ft))); return L.join(''); }
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
/* ---------- Menü «Fuel» ---------- */
const pick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f(b.dataset.k); syncUi(); });
const setQ = (k, v) => { S[k] = v; if (k === 'shut') S.shutAt = -99; startAt(k === 'ga' || k === 'ext' ? S.hold : -4); };
$('#fobSl').addEventListener('input', e => { setQ('fob', +e.target.value); syncUi(); }); $('#holdSl').addEventListener('input', e => { setQ('hold', +e.target.value); syncUi(); }); $('#extSl').addEventListener('input', e => { setQ('ext', +e.target.value); syncUi(); });
$('#toSeg').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { S.ga = false; setQ('to', b.dataset.k); syncUi(); } });
for (const [id, k] of [['#shB', 'BSL'], ['#shM', 'MXP']]) $(id).addEventListener('change', e => { const L = S.shut ? S.shut.split(',') : []; setQ('shut', (e.target.checked ? [...L, k] : L.filter(q => q !== k)).join()); if (e.target.checked && S.to === k) S.to = 'ZRH'; syncUi(); });
$('#gaB').addEventListener('change', e => { if (e.target.checked) S.to = 'ZRH'; S.after = 'ZRH'; setQ('ga', e.target.checked); syncUi(); });
function result() { const P = getPlanA(S), a = when(P, 'min'), b = when(P, 'may'), l = P.fobAt(P.land), at = t => t === null ? 'never' : t <= P.t0 + 0.06 ? 'from the start' : Math.round(t) < 0 ? 'before the hold' : 'after ' + Math.round(t) + ' min'; return row('Landing in ' + PA[P.to].n, l > 0 ? amt(l) : 'no fuel left', l >= FRF ? 'ok' : 'bad') + row('MINIMUM FUEL', b !== null && a === b ? 'skipped' : at(a)) + row('MAYDAY FUEL', at(b), b === null ? 'ok' : 'bad'); }
$('#tSl').addEventListener('input', e => { S.play = false; startAt(+e.target.value); syncUi(); });
/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [10, 30, 60, 120, 300, 600];
function togglePlay() { S.play = !S.play; syncUi(); } $('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES.find(r => r > S.rate) || 10; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $('#fobSl').value = S.fob; setOut('#fobOut', `${fmt(S.fob * KG)} kg, ${S.fob} min`); $('#holdSl').value = S.hold; setOut('#holdOut', S.hold + ' min'); $('#extSl').value = S.ext; setOut('#extOut', S.ext ? '+ ' + S.ext + ' min' : 'none'); $$('#toSeg [data-k]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.k === S.to); b.disabled = S.shut.split(',').includes(b.dataset.k); });
  $('#shB').checked = S.shut.includes('BSL'); $('#shM').checked = S.shut.includes('MXP'); $('#gaB').checked = S.ga; if (S.w === 'A') setOut('#stTab', result()); $('#rateBtn').hidden = S.game; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  $('.src').textContent = S.w === 'A' ? 'Contains modified Copernicus Sentinel data 2025/2026' : 'Contains modified Copernicus Sentinel data 2024/2025'; if (LES) LES.refresh(); ptK = psK = rk = ''; dirty = true; slowUi();
}
function buildInfo() { $('#specs').innerHTML = [['Final reserve, turbine', '30 min'], ['Final reserve, piston (CAT)', '45 min'], ['Fuel checks at least every', '60 min'], ['MINIMUM FUEL', 'no priority'], ['MAYDAY FUEL', 'emergency'], ['Burn in this model', '40 kg per min'], ['Avianca 52, holding', '77 min']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }
/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; } window.addEventListener('resize', resize);
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  step(); followCam(); if (tw) { const u = clamp((now - tw.s) / 1300, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const gy = hY(camera.position.x, camera.position.z) + 0.6; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); } const nr = clamp((camera.position.y - gy + 1) * 0.1, 0.25, 30); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
  placeAc(dt); reach(); drawReach(); drawPath(); drawCols(dt); weather(now); setLabel(lAc, S.w === 'N' ? 'Avianca 52' : 'You', amt(X.fob)); if (S.w === 'A') terrLod(); drawCall(); renderer.render(scene, camera); updLabels();
}
function slowUi() { if (!X) return; $('#hud').classList.toggle('empty', S.game || tabN === 'avianca'); $('#inst').hidden = tabN === 'fuel' || tabN === 'avianca' || (phone() || S.w === 'N') && ['over', 'top'].includes(S.view) || !!document.querySelector('.rl-on [data-c=fuel]'); setOut('#hudTab', hudHtml()); setOut('#hudT', S.w === 'N' ? 'Avianca 52, Boeing 707' : 'A321neo to Zurich'); if (S.game) gameUi(); if (LES && LES.current >= 0) lesAfter(); else curves(); const s = $('#tSl'); if (document.activeElement !== s) s.value = S.t; setOut('#tOut', clock(S.t)); setOut('#clk', S.game ? Math.floor(GAME.t) + ' min' : clock(S.t)); }
function tick(now) { if (!window.MINF_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, dt); if (now - lastUi > 200) { lastUi = now; slowUi(); } }
/* ---------- Los ---------- */
let tabN = 'lessons'; controls.minDistance = 2; controls.maxDistance = 1300; controls.addEventListener('start', () => { tw = null; }); skyU.uHigh.value = 0.45; buildLessons(); buildInfo(); applyTheme(); step();
Rahmen.init({ onTab: n => { const from = tabN; tabN = n; if (n === from) return; if (from === 'practice') quizOff(); if (from === 'decide') gameOff(); if (n === 'lessons' && LES && LES.current >= 0) setupLesson(LES.current); else if (n === 'practice') newQuestion(); else if (n === 'decide') { gameOn(false); go('over'); } else if (n === 'fuel') { Object.assign(S, DEF, { hold: 20 }); startAt(-4); go('over'); } else if (n === 'avianca') { Object.assign(S, DEF, { w: 'N', rate: 300 }); startAt(38); go('over'); } else { S.w = 'A'; startAt(0); go('over'); } syncUi(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF); startAt(0); go('over', true); } resize(); setWorld(); syncUi(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000); requestAnimationFrame(t => { last = t; tick(t); });
