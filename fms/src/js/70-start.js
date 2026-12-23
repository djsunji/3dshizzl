// Start: Ansagen, Kameras, Werte, Reiter «Program», Bedienung, Grösse, Bildschleife.
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4600); dirty = true; }
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<b>${k.s}</b><small>${k.b}</small>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Kameras ---------- */
const VIEWS = [['map', 'Route', 'Route'], ['top', 'From above', 'Above'], ['dep', 'Zurich', 'Zurich'], ['arr', 'Barcelona', 'Barcelona'], ['chase', 'Follow', 'Follow'], ['world', 'Earth', 'Earth'], ['seat', 'Cockpit', 'Cockpit'], ['mcdu', 'MCDU', 'MCDU']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$('#camSeg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { S.cam = ''; go(b.dataset.v); syncUi(); } });
const fitCam = new T.PerspectiveCamera(), planPts = () => { const L = []; for (const q of [RT.act, RT.tmp]) if (q) q.p.L.filter(isW).forEach(e => { if (onMap(e)) L.push(W3(e, e.k ? e.el || 0 : e.h || 0)); }); if (showOfp() || L.length < 3) REFP.p.L.forEach(e => L.push(W3(e, e.h || 0))); return L; };
const distKm = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), W0 = id => { const q = map(APT[id]); return V(q.x, gy(q.x, q.z), q.z); };
function mustSee(id) {
  if (id === 'top' && S.cam) { const e = NODES.find(n => n.e.id === S.cam); if (e) return [V(e.p.x - 32, e.p.y, e.p.z - 32), V(e.p.x + 32, e.p.y, e.p.z + 32)]; }
  if (id === 'dep' || id === 'arr') { const c = W0(id === 'dep' ? 'LSZH' : 'LEBL'), R = id === 'dep' ? 62 : fl ? 150 : 120, L = planPts().filter(q => distKm(q, c) < R); if (fl && distKm(AC.position, c) < 260) L.push(AC.position.clone()); return L.length > 1 ? L : [c.clone().add(V(-25, 0, -20)), c.clone().add(V(25, 0, 20))]; }
  const L = planPts(); if (S.f.altn && APT[S.f.altn]) L.push(W0(S.f.altn)); return L;
}
const DIRV = { map: V(0.816 * 0.76, 0.65, 0.577 * 0.76), top: V(0, 1, 0.001), dep: V(0.12, 0.62, 0.78), arr: V(0.62, 0.62, 0.48) };
// Ausschnitt so wählen, dass alle Punkte in der freien Fläche neben den Anzeigen liegen
function fit(id) {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1, ph = phone(), P_ = mustSee(id), sb = $('#camSeg'), ins = $('#inst'), io = !ins.hidden && ins.offsetParent, hd = $('#hud'), ho = hd.offsetParent && !document.body.classList.contains('ar-fk-nov'); let le = ph ? 26 : 56, ri = w - (ph ? 26 : 56), top = ph ? 34 : 60, bot = h - (sb.offsetHeight || 40) - (ph ? 22 : 40) - (fl ? 46 : 0);
  if (id === 'top') { if (!ph) ri = w - Math.min(300, w * 0.3); } else if (io || ho) top = Math.max(top, (ph ? 20 : 34) + Math.max(io ? ins.offsetTop + ins.offsetHeight : 0, ho && !ph ? hd.offsetTop + hd.offsetHeight : 0)); if (bot - top < h * 0.34) top = bot - h * 0.34;
  const dir = DIRV[id].clone().normalize(), t = V(0, 0, 0); P_.forEach(q => t.add(q)); t.multiplyScalar(1 / P_.length); let D = 300; fitCam.fov = 40; fitCam.aspect = w / h; fitCam.near = 0.1; fitCam.far = 9000; fitCam.updateProjectionMatrix(); const px = 2 * Math.tan(20 * DEG) / h;
  for (let k = 0; k < 9; k++) {
    fitCam.position.copy(t).addScaledVector(dir, D); fitCam.up.set(0, 1, 0); fitCam.lookAt(t); fitCam.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, bad = false;
    for (const q of P_) { const v = q.clone().project(fitCam); if (v.z > 1) { bad = true; continue; } const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (bad) { D *= 2; continue; }
    const s = clamp(Math.max((x1 - x0) / (ri - le), (y1 - y0) / (bot - top)), 0.3, 3); const e = fitCam.matrixWorld.elements, z = D * px, dx = ((x0 + x1) / 2 - (le + ri) / 2) * z, dy = ((y0 + y1) / 2 - (top + bot) / 2) * z; D = clamp(D * s, 45, 3200); const r = V(e[0], e[1], e[2]).multiplyScalar(dx).addScaledVector(V(e[4], e[5], e[6]), -dy), n = dir.y; if (Math.abs(n) > 0.1) r.addScaledVector(dir, -r.y / n); t.add(r);
  }
  return { t, p: t.clone().addScaledVector(dir, D) };
}
function camPose(id) {
  const as = camera.aspect;
  if (id === 'chase') { if (!fl) return fit('map'); const h = hdV === null ? fl.hdg : hdV, f = V(Math.sin(h * DEG), 0, -Math.cos(h * DEG)), r = V(-f.z, 0, f.x), D = 0.15 * Math.max(1, 1.15 / as), low = S.f.air.h < 4000 ? 0.032 : 0.05; return { t: AC.position.clone().addScaledVector(f, 0.03), p: AC.position.clone().addScaledVector(f, -D).addScaledVector(r, D * 0.42).add(V(0, low, 0)) }; }
  if (id === 'world') { const m = V(0, 0, 0), L = GNODES.map(n => n.p.clone().normalize()); L.forEach(q => m.add(q)); if (m.length() < 0.2) m.copy(L[0]); m.normalize(); if (Math.abs(m.y) > 0.8) m.setY(0.8 * Math.sign(m.y)).normalize(); let a = 0; L.forEach(q => { a = Math.max(a, m.angleTo(q)); }); return { t: V(0, 0, 0), p: m.multiplyScalar((phone() ? 1.12 : 1) * Math.max(1, 1.1 / as) * clamp(110 + a * 190, 125, 285)) }; }
  if (id === 'seat') return { p: PW(3.62, 4.62, -0.36), t: PW(2.2, 4.19, -0.16) };
  if (id === 'mcdu') { const n = AN.mcdu.n, d = 0.43 * Math.max(1, 0.78 / as), up = V(n.y, -n.x, 0).normalize(), c = AN.mcdu.p.clone().addScaledVector(up, -0.058); return { t: c, p: c.clone().addScaledVector(n, d) }; }
  return fit(id);
}
const noInst = () => inAc() || S.view === 'world' && !!S.quiz || !!S.quiz || phone() && document.body.classList.contains('mc-on') && S.ins !== 'prof';
let tw = null, lastA = null, lastH = 0;
function go(id, instant) {
  if (!VIEWS.some(v => v[0] === id)) id = 'map'; const was = S.view; S.view = id; const ck = inAc(), kind = v => CK_V.includes(v) ? 'c' : v === 'world' ? 'w' : 'm'; stage.classList.toggle('on-dsp', id === 'mcdu'); stage.classList.toggle('on-ck', ck); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  $('#inst').hidden = noInst(); setOut('.src', id === 'world' ? 'Earth: NASA Blue Marble' : ''); if (ck) { ckKey = ''; scrT = -1e9; }
  if (id === 'chase' && !fl && S.f.act) { if (!startFly(0.02)) id = 'map'; syncUi(); } placeAc(); if (fl) drawRoute();
  camera.fov = id === 'seat' ? 62 : 40; camera.near = ck ? 0.02 : id === 'chase' ? 0.02 : id === 'world' ? 0.5 : 0.8; camera.far = ck ? 60 : id === 'chase' ? 3500 : 6000; controls.minDistance = ck ? 0.1 : id === 'chase' ? 0.05 : id === 'world' ? RG + 6 : 8; controls.maxDistance = ck ? id === 'seat' ? 1.7 : 1 : id === 'chase' ? 40 : id === 'world' ? 400 : 1700; controls.maxPolarAngle = ck || id === 'world' ? Math.PI : 1.53; controls.enablePan = id !== 'world' && id !== 'seat' && id !== 'chase'; camera.updateProjectionMatrix(); setPx(); camera.up.set(0, 1, 0);
  skyU.uHigh.value = id === 'chase' && S.f.air ? clamp(S.f.air.h / 34000, 0.1, 0.7) : 0.4; const c = camPose(id); lastA = AC.position.clone(); lastH = hdV || 0;
  if (instant || kind(was) !== kind(id) || was === 'chase' || id === 'chase' || calm.matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), p1: c.p, t1: c.t };
  dirty = true;
}
function followCam() {
  if (S.view !== 'chase' || !fl) return; const d = AC.position.clone().sub(lastA); camera.position.add(d); controls.target.add(d); lastA.copy(AC.position); if (hdV !== null) { const h = w180(hdV - lastH) * -DEG; lastH = hdV; if (Math.abs(h) > 1e-6) for (const q of [camera.position, controls.target]) q.sub(AC.position).applyAxisAngle(V(0, 1, 0), h).add(AC.position); } const g = gy(camera.position.x, camera.position.z) + 0.012; if (camera.position.y < g) camera.position.y = g; skyU.uHigh.value = clamp(S.f.air.h / 34000, 0.1, 0.7);
}
function layoutMc() { const n = noInst(); if ($('#inst').hidden !== n) { $('#inst').hidden = n; } resize(); }

/* ---------- Werte oben rechts ---------- */
const hudRow = (n, a, b, bad) => `<tr><td>${n}</td>${b === undefined ? '' : `<td>${b}</td>`}<td class="${bad ? 'bad' : 'ok'}"${b === undefined ? ' colspan="2"' : ''}>${a}</td></tr>`;
function hudNow() {
  const f = S.f, r = f.act ? RT.act ? RT.act.r : pred(f, f.act) : null, ok = r && r.ok; let h, t;
  if (fl && f.air) { const n = f.act.L[1], lv = fl.lost; t = 'RDY321'; h = hudRow('Altitude', f.air.h < 7000 ? fmt(Math.round(f.air.h / 100) * 100) + ' ft' : 'FL' + p2(f.air.h / 100, 3)) + hudRow('Ground speed', Math.round(fl.gs) + ' kt') + hudRow('Guidance', lv ? 'HDG, no route' : 'NAV', undefined, lv) + hudRow('Next', n && isW(n) ? n.id + (lv ? '' : ', ' + Math.round(nmOf(f.air, n)) + ' NM') : 'none', undefined, lv) + hudRow('Fuel on board', t1(f.air.fob) + ' t') + (ok && !lv ? hudRow('At destination', t1(r.efob) + ' t', undefined, r.efob < r.min) : ''); }
  else { t = 'Check against the plan'; const tw_ = f.zfw && f.block ? f.zfw + f.block - f.taxi : 0, c = (n, v, u, p, tol) => hudRow(n, v === null ? '–' : (u === 'NM' || u === 'min' ? Math.round(v) : t1(v)) + ' ' + u, (u === 'NM' || u === 'min' ? Math.round(p) : t1(p)) + ' ' + u, v !== null && Math.abs(v - p) > tol); h = '<tr><th></th><th>Plan</th><th>FMS</th></tr>' + c('Distance', r && r.W.length > 3 ? r.D : null, 'NM', OFP.D, 3) + c('Take-off weight', tw_ || null, 't', OFP.tow, 0.05) + c('Trip fuel', ok ? r.trip : null, 't', OFP.trip, 0.11) + c('Flight time', ok ? r.time : null, 'min', OFP.time, 2) + c('Fuel at dest.', ok ? r.efob : null, 't', OFP.efob, 0.11); }
  if (phone()) h = h.split('</tr>').filter((x, i) => fl ? /Altitude|Next|At dest|class="bad/.test(x) : i === 0 || /Distance|class="bad/.test(x)).join('</tr>');   // auf dem Handy nur das Wichtigste
  setOut('#hudT', t); const e = $('#hudTab'); if (e._h !== h) { e._h = h; e.innerHTML = h; }
}
/* ---------- Reiter «Program» ---------- */
let pgK = '';
function fillProg() {
  const C = compare(S.f), st = TASK.map(t => taskOk(S.f, t[0], C)), nx = fl ? -1 : st.findIndex(x => !x), all = nx < 0, k = st.join() + all + !!fl; if (k === pgK) return; pgK = k;
  $('#pgNow').innerHTML = fl ? '<b>In flight</b><span>The aircraft follows your plan.</span>' : all ? '<b>Ready</b><span>Everything matches the flight plan.</span>' : `<b>Next: ${TASK[nx][1]}</b><span>Page ${TASK[nx][2]}</span>${TASK[nx][3] ? `<button type="button" class="btn" data-show="${TASK[nx][0]}">Show me</button>` : ''}`;
  $('#pgList').innerHTML = TASK.map((t, i) => `<li class="${st[i] ? 'ok' : i === nx ? 'now' : ''}"><i>${st[i] ? '✓' : i + 1}</i><span>${t[1]}</span><small>${t[2]}</small></li>`).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-show],[data-f],[data-p]'); if (!b) return;
  if (b.dataset.show) { const f = S.f; if (f.tmp) runS(f, '{~}'); typeS('{DEL}{CLR}' + taskS(b.dataset.show)); } else if (b.dataset.f) { const k = b.dataset.f; if (k === 'hint') { S.find.hint = true; drawRoute(); showFind(); go('map'); } else if (k === 'fix') act('fix'); else if (k === 'next') newFind(); else ansFind(k); }
  else { const k = b.dataset.p; if (k === 'fly') act('fly:0'); else if (k === 'stop') { stopFly(); changed(); go('map'); } else if (k === 'new') { progNew(); go('map'); } else if (k === 'full') { progNew(); typeS(FULL); } }
  syncUi();
});
function progNew() { settleType(); stopFly(); S.home = null; S.f = newF(); S.lm = null; offWas = false; pgK = ''; S.ofp = true; S.ins = 'nd'; changed(); }

/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!fl) return; if (!S.play && fl.d >= fl.r.D - 0.01 && !fl.lost) seek(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = [1, 10, 60, 180].find(r => r > S.rate) || 1; syncUi(); });
$('#tSl').addEventListener('input', e => { if (!fl) return; seek(+e.target.value / 1000 * fl.r.D); placeAc(); if (S.view === 'chase') go('chase'); trT = 0; drawPast(1e9); hudNow(); drawInst(); });
$('#insSeg').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) act('ins:' + b.dataset.k); });
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); })); $('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; try { localStorage.removeItem('fms-quiz'); } catch (e) {} showScore(); }); $('#qBox').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b) answer(+b.dataset.j); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
let dn0 = null; const nxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
cv.addEventListener('pointerdown', e => { dn0 = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (dn0 && Math.hypot(e.clientX - dn0[0], e.clientY - dn0[1]) < 7) tap(...nxy(e)); });
function tap(x, y) { if (!inAc()) return; const k = mcHit(x, y); if (k === null) return; if (S.view === 'seat') { go('mcdu'); syncUi(); return; } if (k) userKey(k); }
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons && inAc()) { const k = mcHit(...nxy(e)); cv.style.cursor = k || k !== null && S.view === 'seat' ? 'pointer' : ''; } else if (!inAc() && cv.style.cursor) cv.style.cursor = ''; });
function syncUi() {
  $('#timebar').hidden = !fl; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $$('#insSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.ins)); $('#inst').hidden = noInst(); $('#hud').hidden = !!S.quiz || !!S.find && !S.find.done && !fl; $('#pgStop').hidden = !fl; $('#pgFly').hidden = !!fl;
  legend(); if (LES) LES.refresh(); fillM(); drawInst(); dirty = true;
}
function legend() {
  const it = []; if (!inAc()) { if (S.f.act) it.push([COL.act, 'Active plan']); if (S.f.tmp) it.push([COL.tmp, 'Temporary']); if (showOfp() && !fl) it.push([S.view === 'world' ? '#fff' : '#fff', 'Filed route']); if (fl) it.push([COL.past, 'Flown']); if (GAPS.length) it.push([COL.disc, 'Hole']); } $('#legend').hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([q, n]) => `<span><i style="--c:${q}"></i>${n}</span>`).join(''));
}
$('#ofp1').innerHTML = $('#ofp2').innerHTML = OFPH();
$('#specs').innerHTML = [['AIRAC cycle', '28 days'], ['Cost index', 'time cost / fuel cost'], ['ZFW', 'weight without fuel'], ['EFOB', 'fuel on board, predicted'], ['MIN DEST FOB', 'alternate + final reserve'], ['Speeds', 'V1 ≤ VR ≤ V2']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let rsK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === rsK) return; const f = rsK; rsK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); $('#inst').hidden = noInst(); if (f) go(S.view, true); drawInst(); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; const cam2 = new T.PerspectiveCamera(), QY = new T.Quaternion();
function advance(dt) { tickType(dt); if (fl && S.play) { const n = Math.max(1, Math.ceil(dt * S.rate / 4)); for (let i = 0; i < n && fl && S.play; i++) stepFly(dt * S.rate / n); } }
function render(now) {
  updCall(now); placeAc(); if (fl) drawPast(now);
  if (tw) { const u = clamp((now - tw.s) / 1100, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); if (S.view === 'seat' || S.view === 'mcdu') camera.up.set(0, 1, 0); controls.update(); }
  if (inAc()) {
    drawCk(now); drawMcs(); camera.updateMatrixWorld(); const h = fl ? hdV === null ? fl.hdg : hdV : 276; cam2.fov = camera.fov; cam2.aspect = camera.aspect; cam2.near = 0.004; cam2.far = 2500; cam2.updateProjectionMatrix(); if (S.f.air) cam2.position.copy(AC.position).add(V(0, 0.004, 0)); else { const q = map(RWY.LSZH['28']); cam2.position.set(q.x, yh(1430), q.z); } cam2.quaternion.copy(QY.setFromAxisAngle(V(0, 1, 0), (90 - h) * DEG)).multiply(camera.quaternion);
    const L = [TB.ofp, TB.act, TB.tmp, TB.gap, TB.drop, TB.past, wpG, AC], v = L.map(o => o.visible); L.forEach(o => { o.visible = false; }); renderer.autoClear = false; renderer.clear(); renderer.render(scene, cam2); L.forEach((o, i) => { o.visible = v[i]; }); renderer.clearDepth(); renderer.render(ckS, camera); renderer.autoClear = true; updLabels(); return;
  }
  if (S.view !== 'world' && S.view !== 'chase') { const g = gy(camera.position.x, camera.position.z) + 1; if (camera.position.y < g) camera.position.y = g; } placeMarks(); renderer.render(S.view === 'world' ? glS : scene, camera); updLabels();
}
function uiTick(now) { if (now - lastUi < 220) return; lastUi = now; if (fl) { hudNow(); drawInst(); const s = $('#tSl'); if (document.activeElement !== s || S.play) s.value = fl.d / fl.r.D * 1000; setOut('#tOut', hhmm(S.f.air.t).replace(/(..)$/, ':$1')); fillM(); } else if (S.mode === 'program') fillProg(); }
function tick(now) {
  if (!window.FMS_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); uiTick(now);
  if (dirty || tw || fl && S.play || controls.enableDamping) { dirty = false; render(now); }
}
/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
let tabN = '';
function tabTo(n) {
  const from = tabN; if (n === from) return; tabN = n; S.mode = n; if (n !== 'find') findOff(); if (n !== 'quiz') quizOff();
  if (from === '') return; if (n === 'lessons') { if (LES.current >= 0) setupLesson(LES.current); else demo(); } else if (n === 'program') { if (!S.prog) { S.prog = 1; } progNew(); go('map'); } else if (n === 'find') newFind(); else if (n === 'quiz') newQuestion(); fillM(); layoutMc(); syncUi(); dirty = true;
}
function demo() { CFG = {}; skel({ t: ALLT, r: '{F-PLN}' }); S.rate = 60; startFly(0.3); drawRoute(); go('map', true); changed(); callT = 0; syncUi(); }
applyTheme(); resize(); buildLessons(); if (LES.current < 0) demo(); else drawRoute();
Rahmen.init({ onTab: tabTo, onLayout: resize });
resize(); if (LES.current < 0) go('map', true); syncUi(); setTimeout(() => $('#hint').classList.add('gone'), 6000);
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
$('#load').classList.add('done'); requestAnimationFrame(t => { last = t; tick(t); });
