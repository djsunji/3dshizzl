// Start: Teil wählen, Kameras, Beschriftungen, Werte, Bedienung, Bildschleife.
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
const phone = () => matchMedia('(max-width:820px)').matches;
const defView = () => ({ machine: 'cut', axes: 'legs', trick: 'side', tune: phone() ? 'cab' : 'side', thresh: 'cab', picture: 'rays', delay: 'pilot', level: 'cut' })[S.mode];
const VIEWS = {
  machine: [['cut', 'Cut open', 'Open'], ['closed', 'Closed', 'Closed'], ['desk', 'Instructor', 'Desk'], ['bridge', 'Bridge', 'Bridge'], ['pilot', 'From the seat', 'Seat']],
  axes: [['legs', 'Legs', 'Legs'], ['cut', 'Whole machine', 'All']], trick: [['side', 'Aircraft and simulator', 'Both'], ['cab', 'Cabin', 'Cabin'], ['pilot', 'From the seat', 'Seat']],
  tune: [['side', 'Aircraft and simulator', 'Both'], ['cab', 'Cabin', 'Cabin']], thresh: [['cab', 'Cabin', 'Cabin'], ['pilot', 'From the seat', 'Seat']], picture: [['rays', 'The light', 'Light'], ['pilot', 'From the seat', 'Seat']], level: [['cut', 'Whole machine', 'All'], ['pilot', 'From the seat', 'Seat']],
};
function setMode(m, view, t) {
  S.mode = m; S.t = t || 0; S.run = true; THR.t = 0; AX.t = 0; M0.t = 0; if (m === 'machine') M0.q = (S.up ? R.NEUTRAL : R.DOWN).slice(); if (m !== 'picture') S.seat = 0;
  $('#timebar').hidden = !clocked(); $('#tSl').max = clocked() ? Tend() : 1; document.body.classList.toggle('expcard', hasCard()); document.body.classList.toggle('tune', S.mode === 'tune'); buildViews(); xReset(); go(view || defView()); changed();
}
/* ---------- Kameras ---------- */
function buildViews() {
  const seg = $('#camSeg'), L = VIEWS[S.mode]; seg.hidden = !L; if (!L || seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Ausschnitt [x0, x1, y0, y1, z0, z1] und Blickrichtung (von der Maschine zur Kamera)
const BOX = {
  cut: [[-3.4, 4.6, 0, 7.4, -2.6, 2.6], [0.32, 0.26, -1]], closed: [[-3.4, 4.6, 0, 7.6, -3.7, 3.7], [0.7, 0.24, -1]], legs: [[-3.2, 4.2, 0, 5.4, -2.9, 2.9], [0.45, 0.1, -1]],
  side: [[-3.4, 4.6, 0, 10.9, -2.7, 1.4], [0.16, 0.17, -1]], cab: [[-1.4, 4.1, 3.2, 6.7, -0.7, 0.7], [0.12, 0.1, -1]], rays: [[-0.9, 4.2, 3.7, 6.9, -0.7, 0.7], [0.16, 0.2, -1]], desk: [[-2.1, 0.7, 3.4, 5.1, -0.5, 1.1], [-1.25, 0.5, -0.8]], bridge: [[-7, 3.2, 0.3, 7, -1.5, 1.5], [-0.42, 0.24, -1]],
};
function fit(id) {
  const [b, d0] = BOX[id], d = V(...d0).normalize(), w = stage.clientWidth, h = Math.max(80, stage.clientHeight - cardH), asp = Math.max(0.4, w / h), ty = Math.tan(17 * DEG), tx = ty * asp, ph = phone(), hud = !$('#hud').classList.contains('empty');
  const X0 = -tx * 0.95, X1 = tx * (1 - (hud ? (ph ? (id === 'side' ? 0.5 : 0.1) : Math.min(0.75, 2 * 240 / w)) : 0.05)), Y0 = -ty * (1 - 2 * (ph ? 38 : 56) / h), Y1 = ty * (1 - 2 * (ph ? (clocked() ? (id === 'side' ? 62 : 40) : 14) : 20) / h);
  const r = V(0, 1, 0).cross(d).normalize(), u = d.clone().cross(r), P = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)])), t = V((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2); let D = 12;
  for (let n = 0; n < 40; n++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; P.forEach(p => { const q = p.clone().sub(t), z = Math.max(0.5, D - q.dot(d)), x = q.dot(r) / z, y = q.dot(u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); const k = Math.max((x1 - x0) / (X1 - X0), (y1 - y0) / (Y1 - Y0)); D *= 0.4 + 0.6 * k; t.addScaledVector(r, ((x0 + x1) / 2 - (X0 + X1) / 2) * D).addScaledVector(u, ((y0 + y1) / 2 - (Y0 + Y1) / 2) * D); }
  return { t, p: t.clone().addScaledVector(d, D), fov: 34 };
}
let cardH = 0; const LOOKP = { y: 0, p: 0 }, _e = V(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), QF = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0));
function go(id) {
  const L = VIEWS[S.mode]; if (!(L || [['pilot']]).some(x => x[0] === id)) id = defView(); S.view = id; syncHud(); frame(); const pil = id === 'pilot';
  camera.up.set(0, 1, 0); camera.near = pil ? 0.05 : 0.2; camera.far = 120; controls.enabled = !pil; LOOKP.y = LOOKP.p = 0; controls.minAzimuthAngle = -Infinity;
  if (pil) { camera.fov = camera.aspect < 1 ? 78 : camera.aspect < 1.25 ? 70 : 60; } else { const c = fit(id), D = c.p.distanceTo(c.t); camera.fov = c.fov; controls.enablePan = true; controls.minDistance = D * 0.25; controls.maxDistance = Math.min(D * 1.5, 40); controls.maxPolarAngle = 1.62; controls.minPolarAngle = 0.15; controls.target.copy(c.t); camera.position.copy(c.p); }
  camera.updateProjectionMatrix(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#hint').textContent = pil ? 'Drag to look around.' : 'Drag to rotate, scroll or pinch to zoom, right-click to pan.'; place(); if (!pil) controls.update(); dirty = true;
}
// aus dem Sitz: die Kamera sitzt am Auge und fährt mit der Kabine mit; ziehen dreht den Blick
function pilotCam() { _e.set(...R.EYES[S.seat]); PLAT.localToWorld(_e); camera.position.copy(_e); _q.setFromRotationMatrix(PLAT.matrixWorld); _q2.setFromEuler(new T.Euler(LOOKP.p - 0.1, LOOKP.y, 0, 'YXZ')); camera.quaternion.copy(_q).multiply(QF).multiply(_q2); camera.updateMatrixWorld(true); }
let lk = null; cv.addEventListener('pointerdown', e => { if (S.view === 'pilot') lk = [e.clientX, e.clientY, LOOKP.y, LOOKP.p]; }); addEventListener('pointermove', e => { if (!lk) return; const k = camera.fov * DEG / stage.clientHeight; LOOKP.y = clamp(lk[2] + (e.clientX - lk[0]) * k, -1.5, 1.5); LOOKP.p = clamp(lk[3] + (e.clientY - lk[1]) * k, -0.8, 0.7); dirty = true; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { lk = null; });
function frame() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / Math.max(80, h - cardH); camera.setViewOffset(w, Math.max(80, h - cardH), 0, 0, w, h); camera.updateProjectionMatrix(); dirty = true; }
const fitCard = () => { const h = cardEl.hidden ? 0 : cardEl.offsetHeight + 16; if (Math.abs(h - cardH) < 3) return; cardH = h; stage.style.setProperty('--card', h + 'px'); go(S.view); };
new ResizeObserver(fitCard).observe(cardEl);

/* ---------- Beschriftungen ---------- */
const PL = (x, y, z) => () => PLAT.localToWorld(V(x, y, z)), wide = () => S.view === 'cut' && (S.mode === 'machine' || S.mode === 'level') || S.view === 'rays';
label('Mirror', '', '#22a7c9', PL(3.9, 2.95, 0.6), wide, 1); label('Screen', '', '#e0a100', PL(2.2, 3.3, 0), wide, 2); label('Projectors', '', '#64748b', PL(-0.55, 3.5, 0), wide, 3);
label('Instructor', '', '#e58f1c', PL(-1.7, 1.85, 0.18), () => S.mode === 'machine' && (S.view === 'cut' || S.view === 'desk'), 2); label('Pilots', '', '#2f8cff', PL(0.6, 1.95, -0.56), () => S.mode === 'machine' && S.view === 'cut', 4);
label('Legs', '', '#19a36a', () => SIM.localToWorld(V(R.BASE[3][0], 1.5, R.BASE[3][2]).lerp(V(0, 1.5, 0), 0.05)), () => S.mode === 'machine' && (S.view === 'cut' || S.view === 'closed' || S.view === 'bridge'), 3);
label('Bridge', '', '#d59a00', () => BRIDGE.localToWorld(V(1.2, 0.5, 0)), () => S.view === 'bridge', 1);
const keepL = (...a) => { const o = label(...a); o.d.setAttribute('data-ar-keep', ''); return o; };
keepL('Aircraft', '', BLU, () => MINI.localToWorld(V(-1.2, 2.0, 0)), () => S.view === 'side' && clocked(), 1); keepL('Simulator', '', PNK, PL(-2.3, 3.6, 0), () => S.view === 'side' && clocked(), 1);

/* ---------- Werte und Ansagen ---------- */
const hasHud = () => !!TITLE[S.mode];
function syncHud() { $('#hud').classList.toggle('empty', !hasHud()); document.body.classList.toggle('nohud', !hasHud()); const t = TITLE[S.mode] ? TITLE[S.mode]() : ''; if ($('#hudT').textContent !== t) $('#hudT').textContent = t; }
const callEl = $('#call'); let callK = '';
function drawCall() {
  let a = null; if (clocked()) { for (const p of FL().phases) if (S.t >= p[0]) a = p; a = [a[1], S.mode === 'trick' && !S.mot ? 'The simulator stands still.' : a[2]]; if (S.mode === 'trick' && S.pic !== S.mot && S.t > 3) a = S.mot ? ['No picture', 'It feels like leaning back.'] : ['No motion', 'The eyes say “moving”, the body says “still”.']; } else if (S.mode === 'thresh') a = Math.abs(THR.r) > R.NOTICE ? ['Too fast', 'The pilot notices the turning.'] : THR.r ? ['Turning slowly', 'The pilot feels only the push.'] : null;
  const k = a ? a.join('|') : ''; if (k === callK) return; callK = k; $('#hint').style.visibility = a ? 'hidden' : ''; if (a) callEl.innerHTML = `<span><b>${a[0]}</b>${a[1] ? `<em>${a[1]}</em>` : ''}</span>`; callEl.className = (a ? 'on ' : '') + (a && (a[0] === 'Too fast' || a[0] === 'No motion') ? 'red' : a && (a[0] === 'Stop!' || a[0] === 'No picture') ? 'amber' : 'blue');
}
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$$('[data-own]').forEach(i => i.addEventListener('input', () => { S.own[+i.dataset.own] = i.value / 100; if (S.mode !== 'axes') setMode('axes'); S.axis = 'own'; changed(); syncUi(); }));
$('#ownZero').addEventListener('click', () => { S.own.fill(0); if (S.mode !== 'axes') setMode('axes'); S.axis = 'own'; changed(); syncUi(); });
$('#rateSl').addEventListener('input', e => act('rate:' + e.target.value)); [['#picBtn', 'pic'], ['#motBtn', 'mot']].forEach(([i, k]) => $(i).addEventListener('change', e => { S[k] = e.target.checked; if (S.mode !== 'trick') setMode('trick'); place(); changed(); syncUi(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function syncBar() { const b = $('#playBtn'); if (b._r !== S.run) { b._r = S.run; b.innerHTML = S.run ? PAUSE : PLAY; b.setAttribute('aria-label', S.run ? 'Pause' : 'Play'); } if (document.activeElement !== $('#tSl') || S.run) $('#tSl').value = S.t; setOut('#tOut', S.t.toFixed(0) + ' s'); setOut('#rateBtn', S.slow === 1 ? '×1' : '×⅓'); }
$('#playBtn').addEventListener('click', () => { if (S.t >= Tend() - 0.01) S.t = 0; S.run = !S.run; changed(); syncBar(); }); $('#rateBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.35 : 1; syncUi(); }); $('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.run = false; changed(); });
document.addEventListener('keydown', e => { if (e.code === 'Space' && clocked() && !/^(INPUT|BUTTON|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); $('#playBtn').click(); } });
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('[data-own]').forEach(i => { i.value = S.own[+i.dataset.own] * 100; }); $('#rateSl').value = S.rate; setOut('#rateOut', S.rate + ' °/s'); $('#picBtn').checked = S.pic; $('#motBtn').checked = S.mot; $('#lblBtn').checked = S.labels;
  syncHud(); syncBar(); xDraw(); uiDirty = true; if (LES) { LES.refresh(); liveRes(); }
}
$('#specs').innerHTML = [['Length change of a leg', '1.52 m'], ['Travel forward', '1.3 m'], ['Fastest hidden tilt', '3 °/s'], ['Push from 15° of tilt', '0.26 g'], ['Picture, Level D', '180° × 40°'], ['Longest delay, C and D', '150 ms']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
let lw = 0, lh = 0; function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); frame(); if (w !== lw || h !== lh) { lw = w; lh = h; go(S.view); } changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; const TINT = CREW.map(g => g.userData.mat.u.uC.value.clone()), PINK = new T.Color('#ff3d8b');
function draw(now) {
  const n = S.mode === 'thresh' && Math.abs(THR.r) > R.NOTICE ? 1 : 0; CREW.forEach((g, i) => g.userData.mat.u.uC.value.copy(TINT[i]).lerp(PINK, n * 0.8));
  if (S.view === 'pilot') pilotCam(); else controls.update();
  if (now - lastUi > 90 || uiDirty) { lastUi = now; uiDirty = false; const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } drawHud(); drawCall(); if (clocked()) syncBar(); }
  renderer.render(scene, camera); updLabels();
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); draw(now); }
/* ---------- Start ---------- */
drawEWD({ msg: [['SEAT BELTS', DGRN], ['NO SMOKING', DGRN]] }); drawSD(0); cockpitRest({ ap: 0 });
keyL.position.set(-5, 12, -8); rimL.position.set(8, 9, 6); buildLessons(); applyTheme();
const TABM = { machine: ['machine', 'axes', 'level'], motion: ['trick', 'thresh'], picture: ['picture'], practice: ['delay', 'tune'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) setMode(TABM[n][0]); syncUi(); }, onLayout: resize });
setMode('machine', 'cut'); resize(); syncUi();
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.FFS = { S, X, R, RES, DEL, THR, AX, act, go, openLesson: k => LES.open(k, 0), lessons: lessonItems, setMode, syncUi, xInput, camera, controls, scene, renderer, PLAT, MINI, CREW, LB, LEGU, WU, setPad: v => { padS = v; }, ownRide, hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h); } }, draw() { uiDirty = true; draw(performance.now()); } };
