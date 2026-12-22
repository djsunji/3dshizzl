// Bedienung: Betriebsart (Flugplan, NOTAM, Slot, Flugablauf), Zeit, Kameras, Reiter, Lektionen und die Bildschleife.
const RANGE = { form: [595, 740], notam: [560, 745], slot: [585, 725], day: [DAY.t0, DAY.end] };
const rg = () => S.r || RANGE[S.mode];                                    // S.r: engerer Bereich einer Lektion
const MODE_OF = { form: 'form', notam: 'notam', slot: 'slot', flight: 'day' };
// Tempo in Minuten je Sekunde: am Flugtag schnell, wo nichts geschieht, langsam beim Zurückstossen, Rollen und Start
function rate(t) {
  if (S.mode !== 'day') return S.mode === 'slot' ? 2.2 : 5;
  if (t < DAY.rea - 50) return 9; if (t < DAY.rea - 3) return 2.4; if (t < DAY.push - 1.5) return 1.2; if (t < DAY.taxi) return 0.24; if (t < DAY.to - 1.3) return 0.42; if (t < DAY.to + 0.75) return 0.085; return 5;
}
const wantScene = () => S.mode === 'form' ? ITEMS[S.item][2] : S.mode === 'day' ? (S.t < FLYAT ? 'apron' : 'map') : 'map';

/* ---------- Betriebsart und Bühne ---------- */
function applyScene(force) {
  const sc = wantScene(); if (S.scene === sc && !force) return false;
  S.scene = sc; MAPG.visible = sc === 'map'; APR.visible = sc === 'apron'; scene.fog = sc === 'apron' ? apronFog : null;
  if (sc === 'map') { placeLight(V(-7, 0, 1.5), 15); controls.minDistance = 0.8; controls.maxDistance = 48; } else { placeLight(V(VX - 4, 0, 18), 64); controls.minDistance = 5; controls.maxDistance = 900; }
  buildViews(); return true;
}
function setMode(m, view) {
  const ch = S.mode !== m; S.mode = m; if (ch) { S.r = null; const R = RANGE[m]; S.t = clamp(S.t, R[0], R[1]); if (m === 'notam' || m === 'form') S.reg = true; }
  const sc = applyScene(ch); $('#timebar').hidden = m === 'form' && S.scene === 'apron'; showParts();
  if (view || ch || sc) go(view || viewList()[0][0]); syncTime(); changed();
}
function showParts() {
  const m = S.mode, map = S.scene === 'map';
  ROUTES.filed.visible = map && (m === 'form' || m === 'day' || m === 'notam' || (m === 'slot' && S.way === 'wait'));
  ROUTES.direct.visible = map && m === 'notam'; ROUTES.south.visible = map && m === 'slot' && S.way === 'south'; ROUTES.low.visible = map && m === 'slot' && S.way === 'low';
  WPM.visible = m === 'form' || m === 'notam'; GATES.visible = m === 'form' && S.item === '18' || m === 'day'; NOTG.visible = m === 'notam'; SECG.visible = m === 'slot';
}
const VIEWS = {
  form: { map: [['route', 'Whole route', 'Route'], ['side', 'From the side', 'Side'], ['step', 'Step climb', 'Step'], ['chase', 'Behind', 'Behind']], apron: [['craft', 'Whole aircraft', 'All'], ['nose', 'Front', 'Front'], ['top', 'From above', 'Top']] },
  notam: { map: [['route', 'Whole route', 'Route'], ['area', 'Restricted area', 'Area'], ['side', 'From the side', 'Side'], ['lisbon', 'Lisbon', 'Lisbon']] },
  slot: { map: [['sector', 'The sector', 'Sector'], ['route', 'Whole route', 'Route'], ['side', 'From the side', 'Side']] },
  day: { apron: [['follow', 'Follow', 'Follow'], ['stand', 'The stand', 'Stand'], ['doors', 'At the door', 'Door'], ['rwy', 'From above', 'Above']], map: [['route', 'Whole route', 'Route'], ['side', 'From the side', 'Side'], ['chase', 'Behind', 'Behind']] },
};
const viewList = () => VIEWS[S.mode][S.scene] || VIEWS[S.mode].map;
function buildViews() {
  const k = S.mode + S.scene, seg = $('#camSeg'); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = viewList().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}

/* ---------- Kameras ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
const craftPos = () => V(VX + ACP.x, ACP.y + 4, ACP.z);
// Nach dem Abheben schaut die Kamera etwas steiler hinunter, damit Piste und Felder im Bild bleiben
const upCam = () => Math.min(20, ACP.y * 0.4);
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(1, 1.45 / as), P = (t, o) => ({ t, p: t.clone().add(o.multiplyScalar(f)) });
  if (S.scene === 'apron') {
    if (id === 'follow') { const c = craftPos(), a = ACP.yaw, k = S.t > DAY.to - 1.2 ? [-52, 15 + upCam(), -58] : [-48, 20, -40]; return P(c, V(k[0] * Math.cos(a) + k[2] * Math.sin(a), k[1], -k[0] * Math.sin(a) + k[2] * Math.cos(a))); }
    if (id === 'doors') return P(V(VX + DOOR.L1.x - 3, 3, -5), V(-13, 5, -22));
    if (id === 'rwy') return P(craftPos(), V(-70, 210, -150));
    if (id === 'nose') return P(V(VX + 10, 4.5, 0), V(23, 7.5, 24));
    if (id === 'top') return P(V(VX - 1, 3, 0), V(-0.5, 66, -20));
    if (id === 'craft') return P(V(VX - 1, 4, 0), V(30, 14, 46));
    return P(V(VX + 2, 3, 0), V(-38, 16, -48));
  }
  if (id === 'sector') return P(V(mx(0.6), 1.0, mz(44.7)), V(-3.4, 5.6, 8.2));
  if (id === 'area') return P(V(mx(-4.2), 0.9, mz(42.6)), V(3.2, 3.6, 5.2));
  if (id === 'lisbon') return P(V(mx(-9.0), 0.5, mz(39.2)), V(-2.2, 3.2, 4.4));
  if (id === 'step') return P(V(mx(0.9), 1.35, mz(44.55)), V(0.9, 1.0, 4.6));
  if (id === 'side' && S.mode === 'slot') { const q = P(V(mx(0.6), YFL(300), mz(44.6)), V(1.2, 0, 5.6)); q.p.y = YFL(284); return q; }   // Auge zwischen FL 280 und Sektorboden: der Weg darunter ist klar getrennt
  if (id === 'side') return P(V(-6.9, 0.6, 2.2), V(5.4, 3.6, 15.5));
  if (id === 'chase') { const q = V(0, 0, -1).applyQuaternion(JET.quaternion); return P(JET.position.clone(), V(q.x * 3.2 + 0.6, 1.5, q.z * 3.2)); }
  return P(V(-6.9, 0, 2.0), V(-0.5, 14.5, 12.5));
}
let tw = null, UPC = 0; const FOL = V(0, 0, 0);
function go(id, instant) {
  if (!viewList().some(v => v[0] === id)) id = viewList()[0][0];
  S.view = id; const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  { const b = $('#camSeg [aria-pressed="true"]'), w = $('#camSeg'); if (b && w.scrollWidth > w.clientWidth) w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; }   // Handy: aktive Ansicht in Sicht
  FOL.copy(folPos()); UPC = upCam();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(camera.position.x - c.p.x) > 1500) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
const folPos = () => (S.view === 'follow' || S.view === 'rwy') && S.scene === 'apron' ? craftPos() : S.view === 'chase' && S.scene === 'map' ? JET.position.clone() : V(0, 0, 0);
function follow() { const p = folPos(); if (p.x || p.z) { const d = p.clone().sub(FOL); if (tw) { tw.p1.add(d); tw.t1.add(d); tw.p0.add(d); tw.t0.add(d); } else { camera.position.add(d); controls.target.add(d); } } FOL.copy(p); const u = S.view === 'follow' && S.scene === 'apron' ? upCam() : 0; if (u && !tw) camera.position.y += u - UPC; UPC = u; }

/* ---------- Zeit ---------- */
const tSl = $('#tSl');
function setTime(v) { const R = rg(); S.t = clamp(v, R[0], R[1]); if (S.mode === 'day') { const sc = applyScene(); showParts(); poseNow(); if (sc) go(S.scene === 'map' ? 'route' : 'follow', true); else if (S.view === 'follow' || S.view === 'chase') go(S.view, true); } changed(); }
function syncTime() { const R = rg(); tSl.min = R[0]; tSl.max = R[1]; tSl.step = 0.05; tSl.value = S.t; }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= rg()[1] - 0.05) setTime(rg()[0]); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(rg()[0]); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
$('#spdBtn').addEventListener('click', () => { S.k = S.k >= 4 ? 1 : S.k * 2; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Flugplan ---------- */
function setItem(i) { S.item = String(i); S.quiz = -1; if (S.mode !== 'form') setMode('form'); const v = { 10: 'nose', 16: 'route', 18: 'route', 15: 'route', 8: 'route' }[S.item] || (ITEMS[S.item][2] === 'map' ? 'route' : 'craft'); applyScene(); $('#timebar').hidden = S.scene === 'apron'; showParts(); go(v); changed(); syncUi(); }
// Handy: das 3D-Bild klebt oben, darum zählt sein unterer Rand
const seen = (q, b) => { const e = $(q); if (!e || !e.offsetParent) return; const st = $('#stage').getBoundingClientRect(); e.style.scrollMarginTop = (st.width > innerWidth * 0.8 ? st.bottom : 0) + 10 + 'px'; e.scrollIntoView({ block: b }); };
function setQuiz(i) { S.quiz = i; S.quizSel = ''; if (S.mode !== 'form') setMode('form'); syncUi(); seen(i < 0 ? '#fpl' : '#fplCard', 'start'); }
const cell = (i, t, v, c) => `<button type="button" class="fc ${c || ''}" data-i="${i}" aria-pressed="${S.quiz < 0 && S.item === String(i)}"><small>${i} · ${t}</small><b>${v}</b></button>`;
function fillForm() {
  const q = S.quiz >= 0 ? PUZZLES[S.quiz] : null, p = q ? Object.fromEntries(plan(q.p).map(x => [x[0], x[1].slice(1)])) : PLAN, n = ['7', '8', '9', '10', '13', '15', '16', '18'];
  const lab = { 7: 'Identification', 8: 'Rules, type', 9: 'Type / wake', 10: 'Equipment', 13: 'Departure, time', 15: 'Speed, level, route', 16: 'Destination, EET, alternate', 18: 'Other information', 19: 'Supplementary (not transmitted)' };
  const w = { 15: 'wide', 16: 'wide', 18: 'wide', 19: 'wide supp' };
  if (q) $('#fpl').before($('#fplCard'), $('#quizBtns')); else $('#fpl').after($('#fplCard'), $('#quizBtns'));   // Rätsel: Frage und Antwort über dem Formular
  $('#fpl').innerHTML = '<p class="fh">FLIGHT PLAN<span>&lt;&lt;≡ (FPL</span></p>' + (q ? n : n.concat('19')).map(i => cell(i, lab[i], p[i], (w[i] || '') + (q && S.quizSel ? (i === q.item ? ' good' : i === S.quizSel ? ' bad' : '') : ''))).join('');
  $$('#fpl .fc').forEach(b => b.addEventListener('click', () => { if (S.quiz >= 0) { if (!S.quizSel) { S.quizSel = b.dataset.i; syncUi(); seen('#fplCard', 'start'); } } else { setItem(b.dataset.i); seen('#fplCard', 'nearest'); } }));
  if (q) {
    const ok = S.quizSel === q.item, seen = checkPlan(plan(q.p)).length > 0;
    $('#fplCard').innerHTML = S.quizSel ? `<h3>${ok ? 'Right' : 'Not quite'}: item ${q.item}</h3><p>${q.why}</p><p class="mut">${seen ? 'IFPS rejects this plan (REJ).' : 'IFPS would not notice: the form is correct, only the content is wrong. This one is up to you.'}</p>` : `<h3>Plan ${S.quiz + 1} of ${PUZZLES.length}: one item is wrong</h3><p>${q.hint || 'Same flight, same day.'} Tap the item with the mistake.</p>`;
    $('#quizBtns').innerHTML = (S.quizSel ? `<button type="button" class="btn prim" data-q="${S.quiz + 1 < PUZZLES.length ? S.quiz + 1 : 0}">${S.quiz + 1 < PUZZLES.length ? 'Next plan' : 'Start again'}</button>` : '') + '<button type="button" class="btn" data-q="-1">Back to our plan</button>';
  } else { const I = ITEMS[S.item]; $('#fplCard').innerHTML = `<h3>Item ${S.item}: ${I[0]}</h3><p class="mono">${PLAN[S.item]}</p><p>${I[1]}</p>`; $('#quizBtns').innerHTML = '<button type="button" class="btn prim" data-q="0">Find the mistake</button>'; }
  $$('#quizBtns button').forEach(b => b.addEventListener('click', () => setQuiz(+b.dataset.q)));
  $('#fplMsg').textContent = msgText(q ? plan(q.p) : plan());
}

/* ---------- NOTAM ---------- */
let nPart = '';
function setSel(id) { S.sel = id; nPart = ''; if (S.mode !== 'notam') setMode('notam'); const o = NOBJ.find(x => x.n.id === id); if (!judge(o.n, S.path, ETOT).ok && S.only) S.only = false; if (S.view !== 'route' && S.view !== 'side') focusNotam(o); changed(); syncUi(); }
function focusNotam(o) { const c = o.g.position, r = Math.max(o.n.r * NMU, 0.35), t = V(c.x, o.n.sc === 'W' ? (YFL(o.n.lo) + YFL(o.n.hi)) / 2 : 0.5, c.z), k = Math.min(9, 4 + r * 5) * Math.max(1, 1.45 / Math.max(0.5, camera.aspect)); S.view = ''; tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: t.clone().add(V(0.35, 0.5, 0.8).normalize().multiplyScalar(k)), t1: t, s: performance.now(), d: 1000 }; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', 'false')); }
function fillNotam() {
  const J = NOTAMS.map(n => judge(n, S.path, ETOT));
  $('#nList').innerHTML = NOTAMS.map((n, i) => S.only && !J[i].ok ? '' : `<button type="button" data-v="${n.id}" aria-pressed="${n.id === S.sel}"><i style="--c:${NCOL[J[i].by]}"></i><span><b>${n.s}</b><small>${n.id} · ${n.a} · ${J[i].ok ? 'matters' : 'not for us'}</small></span></button>`).join('');
  $$('#nList button').forEach(b => b.addEventListener('click', () => { S.view = S.view === 'route' ? 'area' : S.view; setSel(b.dataset.v); }));
  const i = NOTAMS.findIndex(n => n.id === S.sel), n = NOTAMS[i], P = notamParts(n);
  $('#nText').innerHTML = P.map((p, k) => p === '|' ? '<br>' : typeof p === 'string' ? p : `<button type="button" data-k="${k}" aria-pressed="${String(k) === nPart}">${p[0]}</button>`).join('');
  $$('#nText button').forEach(b => b.addEventListener('click', () => { nPart = b.dataset.k; syncUi(); }));
  $('#nWhy').innerHTML = nPart ? P[+nPart][1] : 'Tap a part of the NOTAM to read what it means.';
  $('#nJudge').innerHTML = `<i style="--c:${NCOL[J[i].by]}"></i><span>${J[i].why}</span>`;
}
/* ---------- Slot ---------- */
function realloc() { ALLOC = allocate(S.cap, S.drop, S.reg); }
function setSlot(o) { Object.assign(S, o); realloc(); if (S.mode !== 'slot') setMode('slot'); showParts(); changed(); syncUi(); }
function fillSlot() {
  const s = slotOf(S.cap, S.drop), O = optionsOf(S.cap, S.drop), on = S.reg && S.way === 'wait';
  const f = on ? [['Planned take-off (ETOT)', HH(ETOT)], ['Calculated take-off (CTOT)', HH(s.ctot)], ['Window', HH(s.from) + ' to ' + HH(s.to)], ['ATFM delay', s.delay + ' min'], ['Start-up about (TSAT)', HH(s.tsat)]] : [['Planned take-off (ETOT)', HH(ETOT)], ['Slot needed', 'No'], ['Take-off tolerance', '±15 min']];
  $('#slotFacts').innerHTML = f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#wayTab').innerHTML = '<tr><th></th><th>Later</th><th>Distance</th><th>Fuel</th></tr>' + [['wait', 'Wait'], ['south', 'South around'], ['low', 'Below, FL 280']].map(([k, n]) => `<tr class="${S.way === k ? 'on' : ''}"><td>${n}</td><td>${k === 'wait' && !S.reg ? 0 : O[k].min} min</td><td>+${O[k].nm} NM</td><td>+${O[k].kg} kg</td></tr>`).join('');
}
/* ---------- Tag ---------- */
$('#evList').innerHTML = EVENTS.map(e => `<button type="button" data-t="${e.t}"><time>${HH(e.t)}</time><span><b><em>${e.m}</em>${e.n}</b><small>${e.d}</small></span></button>`).join('');
$$('#evList button').forEach(b => b.addEventListener('click', () => { if (S.mode !== 'day') setMode('day'); setTime(+b.dataset.t - (b.dataset.t == DAY.to ? 0.75 : 0)); S.play = true; syncUi(); }));

$$('#pathSeg button').forEach(b => b.addEventListener('click', () => { S.path = b.dataset.v; syncUi(); }));
$('#onlyBtn').addEventListener('change', e => { S.only = e.target.checked; const j = judge(NOTAMS.find(n => n.id === S.sel), S.path, ETOT); if (S.only && !j.ok) S.sel = 'E0555/27'; syncUi(); });
$('#capSl').addEventListener('input', e => setSlot({ cap: +e.target.value })); $('#dropSl').addEventListener('input', e => setSlot({ drop: +e.target.value }));
$('#regBtn').addEventListener('change', e => setSlot({ reg: e.target.checked })); $$('#waySeg button').forEach(b => b.addEventListener('click', () => { setSlot({ way: b.dataset.v }); if (b.dataset.v === 'south') go('route'); else if (b.dataset.v === 'low') go('side'); }));
// Zylinder antippen
{ const ray = new T.Raycaster(), m = new T.Vector2(); let d0 = null; cv.addEventListener('pointerdown', e => { d0 = [e.clientX, e.clientY]; tw = null; });
  cv.addEventListener('pointerup', e => { if (!d0 || S.mode !== 'notam' || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = cv.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m, camera); const h = ray.intersectObjects(NOBJ.filter(o => o.g.visible && o.n.sc !== 'E').map(o => o.g), true)[0]; if (h) { S.sel = h.object.userData.id; nPart = ''; syncUi(); } }); }

$('#specs').innerHTML = [['Earliest filing', '120 h before EOBT'], ['Latest, flow measures likely', '3 h before EOBT'], ['Latest, other flights', '60 min before departure'], ['Filed in the air', '10 min before entry'], ['Controlled flight late', '30 min → amend'], ['Uncontrolled flight late', '1 h → amend'], ['Network Manager, IFR', 'over 15 min → DLA'], ['Slot window', 'CTOT −5 / +10 min'], ['No regulation', '±15 min'], ['Start-up', 'TSAT ±5 min'], ['AIRAC cycle', '28 days'], ['NOTAM', 'up to 3 months'], ['SNOWTAM', 'up to 8 h'], ['Not closed: INCERFA', 'about 30 min after ETA']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Bedienung abgleichen ---------- */
let LES = null, panelsDirty = true;
const press = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', f(b)));
function syncUi() {
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spdBtn').textContent = S.k + '×';
  press('#pathSeg button', b => b.dataset.v === S.path); press('#waySeg button', b => b.dataset.v === S.way); press('#camSeg [data-v]', b => b.dataset.v === S.view);
  $('#onlyBtn').checked = S.only; $('#regBtn').checked = S.reg; $('#capSl').value = S.cap; $('#capOut').textContent = S.cap + ' an hour'; $('#dropSl').value = S.drop; $('#dropOut').textContent = S.drop;
  fillForm(); fillNotam(); fillSlot(); if (LES) LES.refresh(); changed();
}
function drawPanels() { if (!panelsDirty) return; panelsDirty = false; if (!$('[data-panel=slot]').hidden) drawSlots($('#slotCv')); }
function changed() { dirty = true; panelsDirty = true; }

function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - camera.aspect) > 0.15 && S.view) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); syncUi(); });

/* ---------- Bildschleife ---------- */
function poseNow() {
  if (S.scene === 'apron') { placeApron(S.t); return; }
  if (S.mode === 'day') placeOn('filed', S.t - DAY.to);
  else if (S.mode === 'slot') { const k = S.way === 'south' ? 'south' : 'filed'; placeOn(k, S.t - (ETOT + (S.way === 'wait' ? ALLOC.delay : 0)), S.way === 'low' ? 280 : 0); }
  else placeOn(S.mode === 'notam' ? S.path : 'filed', S.t - ETOT);
}
let last = performance.now(), lastUi = 0, first = true, evOn = -1;
function frame(now, dt) {
  if (S.play && !(S.mode === 'form' && S.scene === 'apron')) {
    const R = rg(); let t = S.t + dt * rate(S.t) * S.k;
    if (t >= R[1]) { if (S.mode === 'day') { t = R[1]; S.play = false; syncUi(); } else t = R[0]; } S.t = t;
    if (S.mode === 'day' && applyScene()) { showParts(); poseNow(); go('chase', true); setTimeout(() => { if (S.mode === 'day' && S.scene === 'map' && S.view === 'chase') go('route'); }, 3500); }
  }
  poseNow(); follow(); if (S.scene === 'apron') acLights(S.t, now);
  if (S.mode === 'notam') updNotams(now); if (S.mode === 'slot') { placeTraffic(S.t); sectorColour(S.t); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (S.scene === 'apron') { if (camera.position.y < 1.2) camera.position.y = 1.2; const c = V(VX + ACP.x, 0, ACP.z); MASTG.forEach(m => { m.visible = Math.hypot(m.position.x - camera.position.x, m.position.z - camera.position.z) > 50; }); keyL.target.position.copy(c); keyL.position.copy(c).add(V(0.35, 1, 0.55).normalize().multiplyScalar(140)); }
  const cd = camera.position.distanceTo(controls.target); camera.near = S.scene === 'apron' ? clamp(cd * 0.02, 0.3, 4) : clamp(cd * 0.02, 0.02, 0.6); camera.far = S.scene === 'apron' ? 30000 : 200; sky.position.copy(camera.position).setY(0); camera.updateProjectionMatrix();
  if (now - lastUi > 120 || dt > 0.09) {
    lastUi = now; if (document.activeElement !== tSl || S.play) tSl.value = S.t; setOut('#tOut', HH(S.t)); updHud();
    const e = S.mode === 'day' ? EVENTS.indexOf(curEvent(S.t)) : -1; if (e !== evOn) { evOn = e; $$('#evList button').forEach((b, i) => { b.classList.toggle('on', i === e); b.classList.toggle('past', i < e); }); }
  }
  drawPanels(); renderer.render(scene, camera); updLabels(); if (first) { first = false; $('#load').classList.add('done'); }
}
function tick(now) { if (window.FPS_STOP) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Lektionen ---------- */
const lessonItems = LESSONS.filter(l => !l.g);
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {};
  S.quiz = -1; nPart = ''; if (s.item) S.item = s.item; if (s.sel) S.sel = s.sel; if (s.path) S.path = s.path; S.only = !!s.only;
  if (s.mode === 'slot') { S.cap = s.cap; S.drop = s.drop; S.reg = s.reg; S.way = s.way; realloc(); }
  S.mode = s.mode; S.r = s.r || null; const R = rg(); S.t = clamp(s.t != null ? s.t : R[0], R[0], R[1]); S.lesT = S.t; S.play = true;
  applyScene(true); $('#timebar').hidden = s.mode === 'form' && S.scene === 'apron'; showParts(); poseNow(); go(s.view); syncTime(); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v === 0 ? S.lesT : +v); S.play = true; syncUi(); return; }
  if (k === 'item') { setItem(v); return; }
  if (k === 'quiz') { setQuiz(+v); Rahmen.show('form', true); return; }
  if (k === 'sel') { setSel(v); if (S.view === 'route') focusNotam(NOBJ.find(x => x.n.id === v)); syncUi(); return; }
  if (k === 'path') { S.path = v; S.sel = 'E0555/27'; syncUi(); return; }
  if (k === 'only') { S.only = v === 'on'; if (S.only) S.sel = 'E0555/27'; go('route'); syncUi(); return; }
  if (k === 'cap' || k === 'drop') { setSlot({ [k]: +v }); return; }
  if (k === 'reg') { setSlot({ reg: v === 'on' }); return; }
  if (k === 'way') { setSlot({ way: v }); go(v === 'low' ? 'side' : v === 'wait' ? 'sector' : 'route'); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  return k === 'view' ? S.view === v : k === 'item' ? S.item === v && S.mode === 'form' : k === 'sel' ? S.sel === v : k === 'path' ? S.path === v : k === 'only' ? S.only === (v === 'on') : k === 'cap' ? S.cap === +v : k === 'drop' ? S.drop === +v : k === 'reg' ? S.reg === (v === 'on') : k === 'way' ? S.way === v : false;
}

/* ---------- Los ---------- */
applyTheme(); poseNow(); resize(); applyScene(true); showParts(); go('route', true);
LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'flugplan', open: setupLesson, act, isActive });
Rahmen.init({ onTab: n => { S.tab = n; if (MODE_OF[n]) { if (S.mode !== MODE_OF[n]) setMode(MODE_OF[n]); else if (S.r) { S.r = null; syncTime(); } } syncUi(); }, onLayout: resize });
syncTime(); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
// Für automatische Prüfungen: FPS_STOP = true hält die Schleife an, FPLAN.frame(now, dt) zeichnet ein Bild
window.FPLAN = { S, frame, go, act, setTime, setMode, setItem, setSel, setSlot, setQuiz, camera, controls, renderer, scene, open: k => LES.open(k, 0), n: lessonItems.length, E, TRF: () => TRF, NOBJ };
