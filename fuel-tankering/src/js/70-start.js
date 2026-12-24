// Bedienung: Betriebsart, Regler in den Reitern, Zeit, Kameras, Lektionen, Übungen und die Bildschleife.
const MODE_OF = { flight: 'fly', limits: 'lim', price: 'bal', co2: 'co2', quiz: 'quiz' };
S.x = 1; S.view = 'both';                                                    // Anteil des Treibstoffs für den Rückweg, der mitkommt
const RATE = { taxi: 6, climb: 4.5, cruise: 8, descent: 4.5, turn: 7 }, timed = () => S.mode === 'fly' || S.mode === 'turn';
const tMin = () => S.mode === 'turn' ? R.segOf(F, 'turn').t0 : 0, tMax = () => S.mode === 'turn' ? R.segOf(F, 'turn').t1 - 0.001 : F.end;

/* ---------- Rechnen und Szene stellen ---------- */
function rebuild() {
  const id = F && R.at(F, S.t), n = R.plan(Object.assign({}, S.p, { x: 0 })).need; P = R.plan(Object.assign({}, S.p, { x: S.x * n })); F = R.fly(P);
  if (id && id.t > 0) { const s = R.segOf(F, id.s.id, id.s.back); S.t = s.t0 + id.u * (s.t1 - s.t0); }                  // gleiche Stelle im Flug behalten
  S.t = clamp(S.t, tMin(), tMax()); const cap = P.block > 12200 ? 16000 : P.block > 8800 ? 12500 : 9000; if (cap !== MTK.cap) { MTK.cap = cap; layKey = ''; drawScale(); }
  placePrices(); if (S.mode === 'bal') paintBal(); if (S.mode === 'year') paintYear(); syncTime(); changed();
}
let placeNow = '';
function setPlace() {
  const p = place(); $('#timebar').hidden = !timed(); LIMG.visible = S.mode === 'lim'; BALG.visible = S.mode === 'bal'; YRG.visible = S.mode === 'year'; if (p === placeNow) return false; placeNow = p;
  MAPG.visible = MTANK.visible = p === 'eu'; LAB.visible = p === 'lab'; APR.visible = p === 'ap'; scene.fog = p === 'ap' ? apronFog : null; renderer.toneMappingExposure = { eu: 1.05, lab: 0.86, ap: 0.74 }[p];
  if (p === 'eu') placeLight(V(MCX - 1.5, 0, MCZ), 13); else if (p === 'lab') placeLight(V(LABX, 2, 0), 9); else placeLight(V(-8, 0, -8), 62); keyL.shadow.normalBias = p === 'ap' ? 0.05 : 0.03; return true;
}
function setMode(m, view) {
  if (m === 'quiz') { if (S.case < 0) openCase(0); return; }
  S.case = -1; const was = S.mode; S.mode = m; const jump = setPlace(); if (m === 'turn') S.t = tMin(); else if (was === 'turn') S.t = 0; if (m === 'frost') { S.frost = 1; fr = 0; } if (m === 'bal') balKey = ''; if (m === 'year') yKey = -1; if (timed() && S.t >= tMax() - 0.05) S.t = tMin();
  S.play = true; rebuild(); buildViews(); go(view || VIEWS[m][0][0], jump); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  fly: [['both', 'Tank and map', 'All'], ['tank', 'Tank', 'Tank'], ['route', 'Route', 'Route'], ['dest', 'Destination', 'Dest.'], ['chase', 'Behind', 'Jet']], turn: [['all', 'Apron', 'All'], ['truck', 'Fuel truck', 'Truck'], ['tanks', 'Wing tanks', 'Tanks']], frost: [['wing', 'Wing', 'Wing'], ['all', 'Aircraft', 'Jet'], ['tanks', 'Wing tanks', 'Tanks']],
  co2: [['all', 'Both cubes', 'All'], ['small', 'Orange cube', 'Orange']], day: [['all', 'With the aircraft', 'All'], ['far', 'From farther away', 'Far']], lim: [['all', 'All limits', 'All'], ['low', 'Closer', 'Close']], bal: [['all', 'Balance', 'All'], ['save', 'Saved', 'Saved'], ['pay', 'Paid', 'Paid']], year: [['all', 'Year', 'All'], ['tank', 'Tank', 'Tank'], ['cal', 'Calendar', 'Days']],
};
let segKey = '';
function buildViews() { if (segKey === S.mode) return; segKey = S.mode; const g = $('#camSeg'); g.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), C = (t, o, need) => ({ t, p: t.clone().add(o.multiplyScalar(Math.max(1, (need || 1.45) / as))) }), ph = phone(), m = S.mode;
  if (m === 'fly') {
    if (id === 'tank') return C(V(TX + 0.9, 2.5, TZ), V(1.8, 2.2, 12.4), 1.1);
    if (id === 'chase') { const q = V(0, 0, -1).applyQuaternion(MJET.quaternion); return C(MJET.position.clone(), V(q.x * 3.4 + 0.5, 1.5, q.z * 3.4)); }
    const a = R.AD[S.p.to], x = mx(a[1]), z = mz(a[0]);
    if (id === 'route') { const h = R.AD.LSZH, X = mx(h[1]), Z = mz(h[0]), d = Math.max(3.4, Math.hypot(X - x, Z - z)); return C(V((x + X) / 2 + 0.2, 0.5, (z + Z) / 2 + 0.3), V(0.1 * d, 1.25 * d, 1.45 * d), 1.35); }
    if (id === 'dest') return C(V(x + 0.15, 0.6, z), V(-1.3, 2.4, 4.6));
    return C(V(-10.4, ph ? 2.6 : 1.3, 1.7), V(1.0, 11.2, 21.2), 1.62);
  }
  if (m === 'lim') return id === 'low' ? C(L3(-1.5, 2.0, 0), V(0.9, 1.6, 9.6), 1.25) : C(L3(0.3, ph ? 3.4 : 2.5, 0), V(1.2, 3.2, 15), 1.35);
  if (m === 'bal') return id === 'all' ? C(L3(0.5, ph ? 3.7 : 3.1, 0), V(0.6, 2.4, 14.8), 1.45) : C(L3(id === 'save' ? -ARM : ARM, 2.3, 0), V(id === 'save' ? -0.8 : 0.8, 2.6, 7.2), 1.1);
  if (m === 'year') return id === 'tank' ? C(L3(-3.4, 3.2, 0), V(0.8, 1.8, 11.4), 1.0) : id === 'cal' ? C(L3(2.3, 2.9, 0), V(-0.4, 0.8, 10.2), 1.2) : C(L3(0.2, ph ? 4.3 : 3.3, 0), V(0.4, 2.2, 16.2), 1.5);
  if (m === 'co2') return id === 'small' ? C(V(-36, 4.5, -26), V(-26, 9, 15), 1.3) : C(V(-10, 6, -18), V(-66, 26, 34), 1.7);
  if (m === 'day') return id === 'far' ? C(V(-170, 42, -30), V(120, 90, 330), 1.4) : C(V(-95, 34, -16), V(232, 45, 134), 1.5);
  if (id === 'truck') return C(V(CPL.x + 5, 2.2, CPL.z + 2), V(-6, 5, 17), 1.3); if (id === 'tanks') return C(V(-2, 3.6, 0), V(-17, 21, 25), 1.45);
  if (id === 'wing') return C(V(-2.5, 3.8, 9), V(-13, 8.5, 9.5), 1.3); return C(V(0, 3.6, 2), V(-24, 15, 35), 1.45);
}
let tw = null; const FOL = V(0, 0, 0);
function go(id, instant) {
  S.view = id; const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); FOL.copy(MJET.position); const ap = place() === 'ap'; controls.minDistance = ap ? 5 : 0.8; controls.maxDistance = ap ? 900 : 60;
  { const b = $('#camSeg [aria-pressed="true"]'), w = $('#camSeg'); if (b && w.scrollWidth > w.clientWidth) w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; }
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
function follow() { if (S.mode !== 'fly' || S.view !== 'chase') return; const p = MJET.position, d = p.clone().sub(FOL), back = R.at(F, S.t).back; if (d.lengthSq() > 4 || follow.back !== back) { follow.back = back; go('chase', true); return; } if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => v.add(d)); else { camera.position.add(d); controls.target.add(d); } FOL.copy(p); }

/* ---------- Zeit ---------- */
const tSl = $('#tSl');
function syncTime() { tSl.min = tMin(); tSl.max = tMax(); tSl.step = 0.05; tSl.value = S.t; }
function setTime(v) { S.t = clamp(v, tMin(), tMax()); changed(); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= tMax() - 0.05) setTime(tMin()); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(tMin()); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); }); $('#spdBtn').addEventListener('click', () => { S.k = S.k >= 4 ? 1 : S.k * 2; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && timed() && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const timeOf = a => { if (!a) return 0; const s = R.segOf(F, a[0], a[2]); return s ? Math.min(s.t0 + a[1], s.t1 - 0.05) : 0; };
// Nach einer Änderung dort weiterfliegen, wo man sie sieht
function again() { if (!timed()) return; if (S.t >= tMax() - 0.5) S.t = S.les >= 0 && lessonItems[S.les].set.mode === S.mode ? clamp(timeOf(lessonItems[S.les].set.at), tMin(), tMax()) : tMin(); S.play = true; }

/* ---------- Regler: derselbe Wert kann in mehreren Reitern stehen (<div class="ctl" data-k="…">) ---------- */
const SL = {
  zfm: ['Zero fuel mass (aircraft with payload)', 64000, 75600, 100, v => fmt(v) + ' kg'], rtom: ['Allowed take-off mass', 78000, 93500, 500, v => fmt(v) + ' kg'], pA: ['Price in Zurich', 400, 1400, 10, v => v + ' €/t'], pB: ['Price at the destination', 400, 1400, 10, v => v + ' €/t'], pc: ['CO₂ allowance', 0, 300, 5, v => v + ' €/t'],
  x: ['Fuel for the way back that comes along', 0, 100, 1, () => P.x < 1 ? 'none' : kg10(P.x) + ' kg'], share: ['Flights with tankered fuel', 0, 100, 1, v => R.year(P, v).n + ' of 365'],
};
const val = k => k === 'x' ? S.x * 100 : k === 'share' ? S.share : S.p[k];
function setP(o) { for (const k in o) { if (k === 'x') S.x = o.x; else if (k === 'share') S.share = o.share; else S.p[k] = o[k]; } const to = 'to' in o; if (to && S.mode === 'fly') S.t = 0; rebuild(); if (to && S.mode === 'fly' && S.view !== 'tank' && S.view !== 'both') go(S.view); again(); syncUi(); }
$$('.ctl').forEach(d => {
  const k = d.dataset.k;
  if (k === 'to') { d.innerHTML = '<h3 class="ar-h3">Destination</h3><div class="seg3" role="group" aria-label="Destination">' + R.DEST.map(a => `<button type="button" data-v="${a}">${R.AD[a][2]}</button>`).join('') + '</div>'; d.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { leaveCase(); setP({ to: b.dataset.v }); })); return; }
  const c = SL[k]; d.innerHTML = `<div class="slide"><span>${c[0]}</span><output></output></div><input type="range" min="${c[1]}" max="${c[2]}" step="${c[3]}" aria-label="${c[0]}">`; d.querySelector('input').addEventListener('input', e => { leaveCase(); setP({ [k]: k === 'x' ? e.target.value / 100 : +e.target.value }); });
});
function leaveCase() { if (S.case >= 0) { S.case = -1; S.pick = -1; } }
$('#iceBtn').addEventListener('change', e => setP({ ice: e.target.checked ? 1500 : 0 }));
$$('#apSeg button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.v))); $$('#coSeg button').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.v); }));

/* ---------- Übungen ---------- */
const showIn = q => { const e = $(q); if (!e || !e.offsetParent) return; const st = stage.getBoundingClientRect(); e.style.scrollMarginTop = (st.width > innerWidth * 0.8 ? st.bottom : 0) + 10 + 'px'; e.style.scrollMarginBottom = '130px'; e.scrollIntoView({ block: 'nearest' }); };
let score = [0, 0];
function openCase(i) { S.p = Object.assign({}, R.S0, R.CASES[i].s); delete S.p.x; S.x = 0; S.mode = 'fly'; S.case = i; S.pick = -1; S.t = 0; const j = setPlace(); rebuild(); S.play = false; buildViews(); go('both', j); syncUi(); }
function pickCase(j) { const c = R.CASES[S.case]; S.pick = j; S.x = c.c === 2 ? 0 : 1; rebuild(); S.t = 0; S.play = true; syncUi(); showIn('#caseWhy'); }
function fillQuiz() {
  $('#caseList').innerHTML = R.CASES.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${S.case === i}">${c.n}</button>`).join(''); $$('#caseList button').forEach(b => b.addEventListener('click', () => openCase(+b.dataset.i)));
  const c = R.CASES[S.case]; $('#caseBox').hidden = !c;
  if (c) { const f = R.plan(c.s), rows = [['Zurich', c.s.pA + ' €/t'], [R.AD[c.s.to][2], c.s.pB + ' €/t'], ['Break-even price', fmt(f.be) + ' €/t'], ['Fuel for the way back', kg10(f.need) + ' kg'], ['Room by landing mass', kg10(f.lim.mlm) + ' kg']];
    $('#caseBox').innerHTML = `<p class="q">${c.q}</p><dl class="facts">` + rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('') + '</dl>' + R.OPT.map((t, j) => `<button type="button" data-j="${j}" ${S.pick >= 0 ? 'disabled' : ''} class="${S.pick >= 0 ? j === c.c ? 'ok' : j === S.pick ? 'bad' : '' : ''}">${t}</button>`).join('') + (S.pick >= 0 ? `<p class="why" id="caseWhy"><b>${S.pick === c.c ? 'Right.' : 'Not quite.'}</b> ${R.caseWhy(S.case)}</p>` + (S.case + 1 < R.CASES.length ? '<div class="row"><button type="button" class="btn prim" id="caseNext">Next case</button></div>' : '') : '');
    $$('#caseBox [data-j]').forEach(b => b.addEventListener('click', () => pickCase(+b.dataset.j))); const n = $('#caseNext'); if (n) n.addEventListener('click', () => openCase(S.case + 1)); }
  const t = R.task(S.task, S.seed);
  $('#taskBox').innerHTML = `<p class="q"><small>${t.k}</small>${t.q}</p>` + t.a.map((x, j) => `<button type="button" data-j="${j}" ${S.tp >= 0 ? 'disabled' : ''} class="${S.tp >= 0 ? j === t.c ? 'ok' : j === S.tp ? 'bad' : '' : ''}">${x}</button>`).join('') + (S.tp >= 0 ? `<p class="why" id="taskWhy"><b>${S.tp === t.c ? 'Right.' : 'Not quite.'}</b> ${t.why}</p>` : '') + `<div class="row"><button type="button" class="btn${S.tp >= 0 ? ' prim' : ''}" id="taskNext">${S.tp >= 0 ? 'Next task' : 'Another task'}</button><span class="score">${score[1] ? score[0] + ' of ' + score[1] + ' right' : ''}</span></div>`;
  $$('#taskBox [data-j]').forEach(b => b.addEventListener('click', () => { S.tp = +b.dataset.j; score[1]++; if (S.tp === t.c) score[0]++; syncUi(); showIn('#taskWhy'); })); $('#taskNext').addEventListener('click', () => { S.tp = -1; S.task = (S.task + 1) % R.TASKS.length; if (!S.task) S.seed++; syncUi(); });
}

/* ---------- Bedienung abgleichen ---------- */
let LES = null, panelsDirty = true, quizKey = '';
const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
function syncUi() {
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spdBtn').textContent = S.k + '×';
  $$('.ctl').forEach(d => { const k = d.dataset.k; if (k === 'to') { d.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.p.to)); return; } const i = d.querySelector('input'), v = val(k); if (document.activeElement !== i || +i.value !== v) i.value = v; d.querySelector('output').textContent = SL[k][4](v); });
  $('#iceBtn').checked = S.p.ice > 0; $$('#apSeg button,#coSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.mode)); $('#yearCtl').hidden = S.mode !== 'year'; $('#flowCtl').hidden = S.mode === 'day'; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#flFacts').innerHTML = row('Flight time', hmin(P.L.min)) + row('Needed for the way back', kg10(P.need) + ' kg') + row('Fuel at departure', kg10(P.block) + ' kg') + row('Burned to carry fuel', kg10(P.burn) + ' kg') + row('Refuelled at the destination', kg10(P.buy) + ' kg') + row('Landing mass', kg10(P.lm) + ' kg');
  $('#limFacts').innerHTML = LIMS.map(q => row(q[1], kg10(P.lim[q[0]]) + ' kg' + (P.by === q[0] ? ' ◄' : ''))).join(''); $('#limWhy').innerHTML = P.max < 1 ? 'There is <b>no room</b> for tankering.' : P.by === 'need' ? 'All fuel for the way back fits: <b>full tankering</b> is possible.' : `Only <b>${kg10(P.max)} kg</b> fit, set by ${LIMNAME[P.by]}.`;
  $('#prFacts').innerHTML = row('Price difference', eur(P.save)) + row('Fuel burned to carry it', '−' + eur(P.cf)) + row('CO₂ allowances', '−' + eur(P.cc)) + (P.ci ? row('De-icing', '−' + eur(P.ci)) : '') + row('Result per flight', eur(P.net)) + row('Break-even price', fmt(P.be) + ' €/t');
  $('#coFacts').innerHTML = S.mode === 'year' ? (y => row('Required fuel', fmt(y.need) + ' t') + row('Refuelled there', fmt(y.up) + ' t') + row('Share', y.pct.toFixed(1) + ' %') + row('Fine at least', y.ok ? 'none' : fmt(Math.round(y.fine / 1000) * 1000) + ' €'))(R.year(P, S.share)) : S.mode === 'day' ? row('Extra fuel per year', fmt(R.ECAC.fuel) + ' t') + row('Extra CO₂ per year', fmt(R.ECAC.co2) + ' t') + row('Saved by airlines', '265 million €') : row('Whole flight', fmt(P.co2trip) + ' kg CO₂') + row('Only for carrying fuel', fmt(P.co2) + ' kg CO₂') + row('Saving per flight', eur(P.net));
  if (S.tab === 'quiz') { const k = [S.case, S.pick, S.task, S.seed, S.tp].join(); if (k !== quizKey) { quizKey = k; fillQuiz(); } } else quizKey = ''; if (LES) LES.refresh(); updHud(); changed();
}
let chartAt = 0;
function drawPanels(now) { if (!panelsDirty || now - chartAt < 60) return; panelsDirty = false; chartAt = now; $$('canvas[data-ch]').forEach(c => { if (c.offsetParent) CHART[c.dataset.ch](c); }); }
function changed() { dirty = true; panelsDirty = true; }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - camera.aspect) > 0.1 && S.view) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); syncUi(); });
cv.addEventListener('pointerdown', () => { tw = null; });

/* ---------- Bildschleife ---------- */
function poseNow(now, dt) {
  const q = R.at(F, S.t), m = S.mode;
  if (m === 'fly') { aim(MJET, posF, S.t, F.end); setLayers(q.after ? [['rsv', P.rsv], ['back', P.x], ['buy', P.buy]] : [['rsv', P.rsv], ['back', P.x], ['burn', P.burn], ['trip', P.trip + R.AC.taxi]], P.x > 1 && P.buy > 1 ? { buy: 'Bought in ' + city() } : { buy: 'Bought in ' + city() }); setLevel(q.fob); MTANK.visible = S.view === 'both' || S.view === 'tank'; paintRoutes(); labelGap(); }
  else if (m === 'lim') poseLim(dt); else if (m === 'bal') poseBal(dt, now); else if (m === 'year') poseYear(dt); else poseAp(now, dt, q);
}
let last = performance.now(), lastUi = 0, first = true;
function frame(now, dt) {
  if (S.play && timed()) { let t = S.t + dt * (S.mode === 'turn' ? 3.5 : RATE[R.at(F, S.t).s.id]) * S.k; if (t >= tMax()) { t = tMax(); S.play = false; S.t = t; syncUi(); } S.t = t; }
  tU.uT.value = now / 1000 % 1000; poseNow(now, dt); follow();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target), ap = place() === 'ap'; camera.near = ap ? clamp(cd * 0.03, 0.5, 6) : clamp(cd * 0.02, 0.02, 0.5); camera.far = ap ? 16000 : 200; camera.updateProjectionMatrix(); if (ap) MASTG.forEach(g => { g.visible = Math.hypot(g.position.x - camera.position.x, g.position.z - camera.position.z) > 45; });
  if (now - lastUi > 120 || dt > 0.09) { lastUi = now; if (document.activeElement !== tSl || S.play) tSl.value = S.t; setOut('#tOut', clock(S.t - tMin())); updHud(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); if (first) { first = false; $('#load').classList.add('done'); }
}
function tick(now) { if (window.TANKER_STOP) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Lektionen ---------- */
const lessonItems = LESSONS.filter(l => !l.g);
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set, was = place(); S.case = -1; S.les = k; S.p = Object.assign({}, R.S0); delete S.p.x; ['to', 'zfm', 'rtom', 'pA', 'pB', 'pc', 'ice'].forEach(q => { if (q in s) S.p[q] = s[q]; });
  S.x = 'x' in s ? s.x : 1; S.share = s.share || 10; S.k = 1; S.t = 0; S.mode = s.mode; setPlace(); if (s.mode === 'frost') { S.frost = 1; fr = 0; } balKey = ''; yKey = -1; rebuild(); S.t = clamp(timeOf(s.at), tMin(), tMax()); S.play = true; poseNow(0, s.mode === 'frost' ? 0 : null); buildViews(); go(s.view, was !== place()); syncTime(); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') Rahmen.show(v, true); else if (k === 'view') { go(v); syncUi(); } else if (k === 're') { const s = lessonItems[S.les]; setTime(s ? timeOf(s.set.at) : 0); S.play = true; syncTime(); syncUi(); } else if (k === 'frost') { S.mode = 'frost'; S.frost = +v; if (S.frost) fr = Math.min(fr, 0.3); setPlace(); buildViews(); if (S.view !== 'wing' && S.view !== 'all') go('wing', true); syncUi(); }
  else if (k === 'bal') { S.p.ice = 1500; setMode('bal'); } else if (k === 'mode') { if (S.mode !== v) setMode(v); } else if (k === 'be') setP({ pB: Math.round(P.be) }); else setP({ [k]: k === 'to' ? v : +v });
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); return k === 'view' ? S.view === v : k === 'frost' ? S.mode === 'frost' && S.frost === +v : k === 'bal' ? S.mode === 'bal' : k === 'be' ? S.p.pB === Math.round(P.be) : k === 'mode' ? S.mode === v : k === 'x' ? Math.abs(S.x - v) < 1e-6 : k === 'share' ? S.share === +v : k in S.p ? String(S.p[k]) === v : false; }
$('#specs').innerHTML = [['Extra burn, rule of thumb', '3 % per hour'], ['CO₂ per kg of fuel', '3.16 kg'], ['1 t of CO₂ as gas', fmt(R.M3) + ' m³'], ['Refuelling rule', '90 % per airport and year'], ['SAF quota in the EU', '2 %, from 2030 6 %'], ['Maximum landing mass here', fmt(R.AC.mlm) + ' kg'], ['Extra CO₂ in Europe', '0.9 million t per year']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Los ---------- */
applyTheme(); setPlace(); rebuild(); buildViews(); poseNow(0, null); resize(); go('both', true);
LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'fuel-tankering', open: setupLesson, act, isActive, after: () => changed() });
Rahmen.init({ onTab: n => { S.tab = n; if (n !== 'lessons') S.les = -1; const m = MODE_OF[n], ok = { flight: ['fly', 'turn'], co2: ['co2', 'day', 'year'], quiz: [] }[n] || [m]; if (m && (n === 'quiz' ? S.case < 0 : S.case >= 0 || !ok.includes(S.mode))) setMode(m); syncUi(); }, onLayout: resize });
syncTime(); syncUi(); setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
// Für automatische Prüfungen: TANKER_STOP = true hält die Schleife an, TANKER.settle() stellt alles sofort hin
window.TANKER = { S, R, frame, go, act, setTime, setMode, setP, openCase, pickCase, camera, controls, renderer, scene, LB, items: lessonItems, open: (k, s) => LES.open(k, s || 0), settle() { const n = performance.now(); if (tw) tw.s = n - 5000; fr = S.frost; poseNow(n, null); frame(n, 0); frame(n + 130, 0); }, get P() { return P; }, get F() { return F; } };
