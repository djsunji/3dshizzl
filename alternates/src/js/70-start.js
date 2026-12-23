// Bedienung: Betriebsart (Minima, Vorhersage, Karte, Übung), Zeit, Kameras, Reiter, Lektionen und die Bildschleife.
const MODE_OF = { minima: 'app', taf: 'taf', map: 'map', quiz: 'quiz' };
const phone = () => matchMedia('(max-width:820px)').matches;
const isMap = () => S.mode === 'map' || S.mode === 'quiz';
// Zeitachse je Betriebsart: Anflug in Sekunden, Vorhersage und Karte in Minuten UTC
const APT = 26, range = () => isMap() ? [MT.a, MT.b] : S.mode === 'taf' ? [420, 1020] : [0, APT];
const rate = () => S.mode === 'app' ? 1 : S.mode === 'taf' ? (Math.abs(S.t - S.eta) < 20 ? 5 : 16) : 7;
const clock = t => S.mode === 'app' ? '0:' + String(Math.floor(t)).padStart(2, '0') : hhmm(t);

/* ---------- Szene stellen ---------- */
function rebuild() {
  S.scene = isMap() ? 'map' : 'app'; MAPG.visible = S.scene === 'map'; APP.visible = S.scene === 'app';
  if (S.scene === 'map') { scene.fog = null; scene.background = null; paint(); placeLight(V(MCX, 0, MCZ), 13); } else placeLight(V(OX + 4, 0, 0), 46);
  const [a, b] = range(); S.t = clamp(S.t, a, b); syncTime(); changed();
}
const jarShow = (k, on) => { JARS[k].g.visible = on; PIN[k].g.visible = false; };
function pinShow(k, c) { PIN[k].g.visible = true; PIN[k].col(c); PIN[k].l.d.style.setProperty('--c', c); }
const wTxt = (c, v) => `${c >= NONE ? 'no ceiling' : fmt(c) + ' ft'} · ${v >= 10000 ? '10 km' : fmt(v) + ' m'}`;
function lab(k, small, c) { setLabel(PIN[k].l, AD[k][2] + (small ? `<small>${small}</small>` : ''), c); }
function paint() {
  const sh = S.mode === 'quiz' ? 'alts' : S.show, hide = S.mode === 'quiz' && !S.done, G = '#8b98a8';
  PLACES.forEach(k => { jarShow(k, false); PIN[k].l.pr = 5; }); for (const k in RINGS) RINGS[k].visible = sh === 'toalt' && k === S.eng; ERAG.visible = ERAG.userData.rod.visible = sh === 'era';
  MAIN.g.visible = sh !== 'toalt'; MAIN.a(sh === 'alts' || sh === 'sat' ? 1 : 0.45); ALTS.forEach(k => { ALTP[k].g.visible = (sh === 'alts' || sh === 'sat') && S.alts.includes(k); ALTP[k].a(1, S.div && S.alts[0] === k ? 1 : 0); }); TOK.forEach(k => { TOPT[k].g.visible = sh === 'toalt' && toOk(k, S.eng); }); JET.visible = sh !== 'toalt';
  const jar = (k, w, n, c, small) => { jarShow(k, true); JARS[k].set(w, n, c); lab(k, small, c); };
  if (sh === 'toalt') {
    jar('LSZH', { ceil: 100, vis: 300 }, 0, G, 'fog · 300 m'); PIN.LSZH.l.pr = 1;
    TOK.forEach(k => { const w = TOFOG[k], ok = toOk(k, S.eng), far = nm(AD.LSZH, AD[k]) > TOA[S.eng][1]; jar(k, { ceil: w[1], vis: w[0] }, 0, ok ? '#16a34a' : far ? G : '#e11d2e', `${fmt(nm(AD.LSZH, AD[k]))} NM · ${w[0] >= 10000 ? '10 km' : fmt(w[0]) + ' m'}`); PIN[k].l.pr = 3; }); return;
  }
  pinShow('LSZH', '#2f7de1'); lab('LSZH', '', '#2f7de1'); PIN.LSZH.l.pr = 2;
  if (sh === 'era') { pinShow('LEMD', '#2f7de1'); lab('LEMD', '', '#2f7de1'); ERAK.forEach(k => { const s = eraState(k); if (s.w) jar(k, s.w, s.n.c, s.c, s.t); else { pinShow(k, s.c); lab(k, s.t, s.c); } PIN[k].l.pr = s.in ? 2 : 4; }); return; }
  const o = mapOpt(), m = check('LEMD', 'dest', o); jar('LEMD', m.a || null, 0, m.nil ? G : SGN(m.ok), sh === 'sat' ? 'ILS' : m.nil ? 'no forecast' : wTxt(m.a.ceil, m.a.vis)); PIN.LEMD.l.pr = 1;
  ALTS.forEach(k => { const c = check(k, 'altn', o), sel = S.alts.includes(k); if (S.drop && k === 'LEBB') { jar(k, Object.assign({}, c.a, { ceil: 1000 }), c.n.c, '#f5a60b', wTxt(1000, c.a.vis)); PIN[k].l.pr = 2; return; } jar(k, c.a, c.n.c, hide ? (sel ? '#f97316' : G) : SGN(c.ok), sh === 'sat' && k === 'LEVD' ? 'satellite only' : wTxt(c.a.ceil, c.a.vis)); PIN[k].l.pr = sel ? 2 : 3; });
}
function eraState(k) {
  const inn = eraIn(k), ap = AP_AP[k] ? apprOf(k, true) : APPR.ils, n = need(ap, 'era', 'basic');
  if (!inn) return { in: false, c: '#8b98a8', t: 'outside', n };
  const w = AP_AP[k] ? check(k, 'era', { notam: true }).a : { ceil: 2500, vis: 8000 }, ok = meets(w, n); return { in: true, ok, c: ok ? '#16a34a' : '#e11d2e', t: wTxt(w.ceil, w.vis), w, n };
}

/* ---------- Kameras ---------- */
const VIEWS = {
  app: [['side', 'Side', 'Side'], ['top', 'Visibility', 'Vis.'], ['low', 'Low', 'Low'], ['jet', 'Runway', 'Rwy'], ['pilot', 'Pilot', 'Pilot']],
  map: [['spain', 'Alternates', 'Alt.'], ['route', 'Route', 'Route'], ['madrid', 'Madrid', 'MAD'], ['zurich', 'Zurich', 'ZRH'], ['chase', 'Behind', 'Jet']],
};
let segKey = '';
function buildViews() { if (segKey === S.scene) return; segKey = S.scene; const g = $('#camSeg'); g.innerHTML = VIEWS[S.scene].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), P0 = (t, o, need) => { const f = Math.max(1, (need || 1.45) / as); return { t, p: t.clone().add(o.multiplyScalar(f)) }; }, A = (x, y, z) => V(OX + x, y, z), at = k => V(mx(AD[k][1]), 0, mz(AD[k][0]));
  if (S.scene === 'app') {
    const hi = S.role === 'noalt' && S.mode === 'app';
    if (id === 'pilot') { const ap = NOW.ap, x = XTD - YF(ap.dh) / GS; return { t: A(x + 1, YF(ap.dh) / VX - 0.055, 0), p: A(x, YF(ap.dh) / VX, 0) }; }
    if (id === 'top') return P0(A(NOW.n.v > 2500 ? 17 : 10.5, 0, 0.6), NOW.n.v > 2500 ? V(-5, 25, 33) : V(-5, 17, 24));
    if (id === 'low') return P0(A(-6, 3.4, 0), V(10, 1.2, 27));
    if (id === 'jet') return P0(A(5, 1.2, 0), V(9, 4.6, 13));
    return P0(A(-8, hi ? 7 : 3.6, 0), hi ? V(-3, 7, 48) : V(-3, 6.2, 36));
  }
  if (id === 'route') return P0(V(as < 1.3 ? -5.5 : -4.9, 0, 0.9), V(0.3, 10.2, 10.6), 1.6);
  if (id === 'madrid') return P0(at('LEMD').add(V(0.4, 0.6, -0.5)), V(-1.4, 3.6, 4.7));
  if (id === 'zurich') return P0(V(mx(8.3), 0.2, mz(47.2)), V(-0.2, 5.6, 4.3));
  if (id === 'circle') return S.eng === 'two' ? P0(V(mx(5.6), 0, mz(46.0)), V(-0.4, 11.2, 8.6)) : P0(V(-3.6, 0, 1.0), V(-0.4, 14.5, 11.4));
  if (id === 'era') return P0(V(mx(-1.4), 0.1, mz(42.9)), V(0.3, 6.2, 6.4));
  if (id === 'chase') { const q = V(0, 0, -1).applyQuaternion(JET.quaternion); return P0(JET.position.clone(), V(q.x * 3.2 + 0.4, 1.4, q.z * 3.2)); }
  return P0(V(mx(-1.3), 0.2, mz(41.6)), V(-0.2, 6.8, 6.4));
}
let tw = null; const FOL = V(0, 0, 0);
function go(id, instant) {
  const wasP = S.view === 'pilot', far0 = camera.position.clone(); S.view = id; if (S.scene === 'app') stageApp(); const c = camPose(id), pil = id === 'pilot';
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); FOL.copy(JET.position); controls.minDistance = pil ? 0.9 : 0.8; controls.maxDistance = pil ? 1.1 : S.scene === 'app' ? 130 : 48; controls.enablePan = !pil; camera.fov = pil ? 46 : 36; controls.maxPolarAngle = pil ? Math.PI * 0.62 : Math.PI * 0.49;
  { const b = $('#camSeg [aria-pressed="true"]'), w = $('#camSeg'); if (b && w.scrollWidth > w.clientWidth) w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; }
  if (instant || pil || wasP || matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(far0.x - c.p.x) > 150) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
function follow() { if (S.view !== 'chase' || S.scene !== 'map') return; const p = JET.position, d = p.clone().sub(FOL); if (d.lengthSq() > 4) { go('chase', true); return; } if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => v.add(d)); else { camera.position.add(d); controls.target.add(d); } FOL.copy(p); }

/* ---------- Zeit ---------- */
const tSl = $('#tSl');
function syncTime() { const [a, b] = range(); tSl.min = a; tSl.max = b; tSl.step = S.mode === 'app' ? 0.05 : 0.5; tSl.value = S.t; }
function setTime(v) { const [a, b] = range(); S.t = clamp(v, a, b); changed(); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= range()[1] - 0.05) setTime(range()[0]); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(range()[0]); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
$('#spdBtn').addEventListener('click', () => { S.k = S.k >= 4 ? 1 : S.k * 2; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Betriebsart und Wahl ---------- */
function setMode(m) {
  const was = S.scene; S.mode = m; S.fly = S.drop = S.few = false; S.scene = isMap() ? 'map' : 'app'; if (m === 'quiz') { openCase(S.case || 0); return; }
  if (m === 'map' && S.show === 'sat') S.show = 'alts'; if (m === 'taf') S.t = S.eta - 150; else S.t = range()[0]; if (m === 'map') S.t = T_OFF;
  rebuild(); S.play = true; buildViews(); go(VIEWS[S.scene].some(v => v[0] === S.view) && was === S.scene ? S.view : m === 'app' ? 'side' : m === 'taf' ? 'low' : 'spain', was !== S.scene); syncUi();
}
const inMode = (m, f) => { S.fly = S.drop = S.few = false; if (S.mode !== m) setMode(m); f(); rebuild(); syncUi(); };
const seg = (id, f) => $$(id + ' button').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
seg('#apSeg', v => inMode('app', () => { S.ap = v; })); seg('#roSeg', v => inMode('app', () => { S.role = v; go('side'); })); seg('#scSeg', v => inMode('app', () => { S.scheme = v; }));
$('#ceSl').addEventListener('input', e => inMode('app', () => { S.ceil = +e.target.value; })); $('#viSl').addEventListener('input', e => inMode('app', () => { S.vis = +e.target.value; }));
$('#tfSeg').innerHTML = Object.keys(TAFS).map(k => `<button type="button" data-v="${k}">${TAFS[k][0]}</button>`).join(''); seg('#tfSeg', v => inMode('taf', () => { S.taf = v; S.t = S.eta - 120; S.play = true; }));
$('#etSl').addEventListener('input', e => inMode('taf', () => { S.eta = +e.target.value; }));
const VIEW_OF = { alts: 'spain', sat: 'spain', toalt: 'circle', era: 'era' };
seg('#shSeg', v => inMode('map', () => { S.show = v; go(VIEW_OF[v]); })); seg('#dySeg', v => inMode('map', () => { S.day = v; })); seg('#sc2Seg', v => inMode('map', () => { S.scheme = v; })); seg('#enSeg', v => inMode('map', () => { S.eng = v; go('circle'); }));
$('#noBtn').addEventListener('change', e => inMode('map', () => { S.notam = e.target.checked; })); $('#dvBtn').addEventListener('change', e => inMode('map', () => setDiv(e.target.checked)));
function setDiv(v) { S.div = v; S.t = clamp(S.t, ETA - 45, ETA - 25); S.play = true; }
function toggleAlt(k) { const i = S.alts.indexOf(k); if (i >= 0) S.alts = S.alts.filter(x => x !== k); else S.alts = S.alts.concat(k).slice(-2); if (!S.alts.length) S.div = false; }

/* ---------- Reiter füllen ---------- */
const judge = (id, ok, t, s) => { const e = $(id); e.style.setProperty('--c', ok === null ? '#2f7de1' : SGN(ok)); setHtml(id, `<b>${t}</b>${s}`); };
function fillMinima() {
  const n = curNeed(), ap = curAp(), w = S, ok = meets(w, n), zc = n.dc ? `${fmt(ap.dh)} + ${n.dc} = ` : '', zv = n.dv ? `${fmt(ap.v)} + ${fmt(n.dv)} = ` : '';
  judge('#mJudge', ok, ok ? 'Good enough' : 'Not good enough', (n.c ? `Ceiling needed: ${zc}<strong>${fmt(n.c)} ft</strong>. ` : 'No ceiling needed for Type B, only RVR. ') + `Visibility needed: ${zv}<strong>${fmt(n.v)} m</strong>.` + (S.role === 'noalt' ? ' Also two separate runways and not more than 6 h.' : S.role === 'iso' && S.scheme !== 'basic' ? ' Isolated: always the basic margin.' : ''));
  setHtml('#mTable', minTable(/altn|era/.test(S.role)) + '<p class="scrcap">Margins for destination alternate and fuel ERA.</p>');
}
function fillTaf() {
  const q = tafNow(); judge('#tJudge', q.ok, q.ok ? `Usable for ETA ${hhmm(S.eta)}` : `Not usable for ETA ${hhmm(S.eta)}`, `From ${hhmm(S.eta - 60)} to ${hhmm(S.eta + 60)}: ${why1(q.a, q.n, q.wind)}.`);
  const h = tafBox(q.T, q.a), j = `<p class="scrcap"><b>${q.ok ? 'Usable.' : 'Not usable.'}</b> ETA ${hhmm(S.eta)}: ${why1(q.a, q.n, q.wind)}.</p>`; $$('.tafLive').forEach(e => { const v = h + (e.closest('#lessons') ? j : ''); if (e._v !== v) { e._v = v; e.innerHTML = v; } });
}
const li = (c, t, s, r) => `<i style="--c:${c}"></i><span><b>${t}</b><small>${s}</small></span><em>${r}</em>`;
function altRow(k, o, blind) { const c = check(k, 'altn', o), sel = S.alts.includes(k); return `<button type="button" data-k="${k}" aria-pressed="${sel}" ${S.mode === 'quiz' && S.done ? 'disabled' : ''}>` + li(blind ? '#8b98a8' : SGN(c.ok), AD[k][2], `${c.ap.n}: needed ${fmt(c.n.c)} ft, ${fmt(c.n.v)} m<br>Forecast ${cTxt(c.a.ceil)}, ${vTxt(c.a.vis)}${c.a.xw > 15 ? `, ${Math.round(c.a.xw)} kt across (limit ${XLIM})` : ''}`, `${fmt(Math.round(altKg(k) / 10) * 10)} kg<br>${sel ? 'chosen' : ''}`) + '</button>'; }
function fillMap() {
  const sh = S.show === 'sat' ? 'alts' : S.show; $('#pAlts').hidden = sh !== 'alts'; $('#pTo').hidden = sh !== 'toalt'; $('#pEra').hidden = sh !== 'era'; const o = mapOpt();
  const d = dispatch(o), msg = d.ok ? 'The plan is allowed' : d.bad.length ? AD[d.bad[0].k][2] + ' is not usable' : `Choose ${d.need - S.alts.length} more`; judge('#aJudge', d.ok, msg, `Madrid needs ${NUM[d.need]}: ${d.why.charAt(0).toLowerCase() + d.why.slice(1)}.`);
  setHtml('#altL', ALTS.slice().sort((a, b) => altKg(a) - altKg(b)).map(k => altRow(k, o)).join('')); $$('#altL button').forEach(b => { b.onclick = () => inMode('map', () => { S.show = 'alts'; toggleAlt(b.dataset.k); }); });
  setHtml('#toL', TOK.map(k => { const x = nm(AD.LSZH, AD[k]), far = x > TOA[S.eng][1], low = TOFOG[k][0] < 550; return '<div>' + li(far || low ? '#e11d2e' : '#16a34a', AD[k][2], `Visibility ${vTxt(TOFOG[k][0])}, needed 550 m`, `${fmt(x)} NM<br>${low ? 'fog' : far ? 'too far' : 'usable'}`) + '</div>'; }).join(''));
  setHtml('#erL', ERAK.map(k => { const s = eraState(k); return '<div>' + li(s.c, AD[k][2], s.in ? `Needed ${fmt(s.n.c)} ft, ${fmt(s.n.v)} m · forecast ${s.t}` : 'Outside the circle', s.in ? s.ok ? 'usable' : 'too low' : '') + '</div>'; }).join(''));
}
/* ---------- Übungen ---------- */
function openCase(i) { const c = CASES[i]; Object.assign(S, { mode: 'quiz', case: i, done: false, day: c.day, notam: c.notam, scheme: c.scheme, alts: [], show: 'alts', div: false, t: T_OFF, play: true }); const was = S.view; rebuild(); buildViews(); go('spain', !VIEWS.map.some(v => v[0] === was)); syncUi(); }
const showIn = q => { const e = $(q); if (!e || !e.offsetParent) return; const st = $('#stage').getBoundingClientRect(); e.style.scrollMarginTop = (st.width > innerWidth * 0.8 ? st.bottom : 0) + 10 + 'px'; e.style.scrollMarginBottom = '130px'; e.scrollIntoView({ block: 'nearest' }); };
let score = [0, 0];
function caseWhy(c) {
  const d = dispatch(mapOpt()), best = S.alts.slice().sort().join() === c.best.slice().sort().join(), bt = c.best.map(k => AD[k][2]).join(' and ');
  return [d.ok && best, `${d.ok ? best ? 'Allowed, and the cheapest choice.' : `Allowed, but ${bt} would need less fuel or fewer alternates.` : d.bad.length ? d.bad.map(x => `${AD[x.k][2]}: ${why1(x.a, x.n, x.wind)}.`).join(' ') : `Madrid needs ${NUM[d.need]}.`}${d.ok ? '' : ` Best: ${bt}.`}`, d.ok];
}
function fillQuiz() {
  setHtml('#caseList', CASES.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${S.case === i}">${c.n}</button>`).join('')); $$('#caseList button').forEach(b => { b.onclick = () => openCase(+b.dataset.i); });
  const c = CASES[S.case], o = mapOpt(), m = check('LEMD', 'dest', o), w = S.done ? caseWhy(c) : null;
  setHtml('#caseBox', `<p class="q">${c.hint}</p><pre class="msg">${tafOf('LEMD', S.day) ? tafOf('LEMD', S.day).txt : 'LEMD: no TAF available'}</pre><p class="scrcap">ETA Madrid ${hhmm(ETA)}, two runways with ILS. Margins: ${SCHEME[S.scheme]}.</p><div class="altl">${ALTS.map(k => altRow(k, o, !S.done)).join('')}</div>` + (w ? `<p class="why" id="caseWhy"><b>${w[0] ? 'Right.' : w[2] ? 'Allowed.' : 'Not allowed.'}</b> ${w[1]}</p>` : '') + `<div class="row">${S.done ? `<button type="button" class="btn prim" id="caseNext">${S.case + 1 < CASES.length ? 'Next situation' : 'First situation'}</button><button type="button" class="btn" id="caseAgain">Try again</button>` : '<button type="button" class="btn prim" id="caseGo">Check my plan</button>'}</div>`); void m;
  $$('#caseBox [data-k]').forEach(b => { b.onclick = () => { toggleAlt(b.dataset.k); paint(); syncUi(); }; }); const on = (q, f) => { const e = $(q); if (e) e.onclick = f; }; on('#caseGo', () => { S.done = true; paint(); syncUi(); showIn('#caseWhy'); }); on('#caseNext', () => openCase((S.case + 1) % CASES.length)); on('#caseAgain', () => openCase(S.case));
  const t = task(S.task, S.seed);
  setHtml('#taskBox', `<p class="q"><small>${t.k}</small>${t.q}</p>` + t.a.map((x, j) => `<button type="button" data-j="${j}" ${S.tp >= 0 ? 'disabled' : ''} class="${S.tp >= 0 ? j === t.c ? 'ok' : j === S.tp ? 'bad' : '' : ''}">${x}</button>`).join('') + (S.tp >= 0 ? `<p class="why" id="taskWhy"><b>${S.tp === t.c ? 'Right.' : 'Not quite.'}</b> ${t.why}</p>` : '') + `<div class="row"><button type="button" class="btn${S.tp >= 0 ? ' prim' : ''}" id="taskNext">${S.tp >= 0 ? 'Next task' : 'Another task'}</button><span class="score">${score[1] ? score[0] + ' of ' + score[1] + ' right' : ''}</span></div>`);
  $$('#taskBox [data-j]').forEach(b => { b.onclick = () => { S.tp = +b.dataset.j; score[1]++; if (S.tp === t.c) score[0]++; syncUi(); showIn('#taskWhy'); }; }); $('#taskNext').onclick = () => { S.tp = -1; S.task = (S.task + 1) % TASKS.length; if (!S.task) S.seed++; syncUi(); };
}
/* ---------- Bedienung abgleichen ---------- */
let LES = null, panelsDirty = true;
const press = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', f(b)));
function syncUi() {
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spdBtn').textContent = S.k + '×';
  for (const [id, k] of [['#apSeg', 'ap'], ['#roSeg', 'role'], ['#scSeg', 'scheme'], ['#sc2Seg', 'scheme'], ['#tfSeg', 'taf'], ['#dySeg', 'day'], ['#enSeg', 'eng']]) press(id + ' button', b => b.dataset.v === S[k]); press('#shSeg button', b => b.dataset.v === (S.show === 'sat' ? 'alts' : S.show));
  $('#ceSl').value = Math.min(3000, S.ceil); setOut('#ceOut', cTxt(S.ceil)); $('#viSl').value = S.vis; setOut('#viOut', vTxt(S.vis)); $('#etSl').value = S.eta; setOut('#etOut', hhmm(S.eta) + ' UTC'); $('#noBtn').checked = S.notam; $('#dvBtn').checked = !!S.div; $('#dvBtn').disabled = !S.alts.length;
  press('#camSeg [data-v]', b => b.dataset.v === S.view); fillMinima(); fillTaf(); fillMap(); if (S.tab === 'quiz') fillQuiz(); if (LES) LES.refresh(); changed();
}
let chartAt = 0;
function drawPanels(now) { if (!panelsDirty && !(S.play && now - chartAt > 250)) return; panelsDirty = false; chartAt = now; $$('canvas[data-ch]').forEach(c => { if (c.offsetParent) CHART[c.dataset.ch](c); }); }
function changed() { dirty = true; panelsDirty = true; }
let dirty = true;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - camera.aspect) > 0.1 && S.view) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); syncUi(); });
// Glas auf der Karte antippen: Ausweichflugplatz wählen
{ const ray = new T.Raycaster(), m = new T.Vector2(); let d0 = null; cv.addEventListener('pointerdown', e => { d0 = [e.clientX, e.clientY]; tw = null; });
  cv.addEventListener('pointerup', e => { if (!d0 || !(S.tab === 'map' || S.tab === 'quiz') || S.scene !== 'map' || S.show !== 'alts' || S.done || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = cv.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m, camera); const h = ALTS.map(k => [k, ray.intersectObjects([JARS[k].g.children[0], JARS[k].base], false)[0]]).filter(x => x[1]).sort((a, b) => a[1].distance - b[1].distance)[0]; if (h) { toggleAlt(h[0]); rebuild(); syncUi(); } }); }

/* ---------- Bildschleife ---------- */
// Himmel in der Anflugszene: beim Regler die Wahl, bei der Vorhersage das Wetter zur Zeit t. SM gleitet zum neuen Wert
const SM = { ceil: 700, vis: 2000 };
function skyNow() { if (S.mode === 'taf') { const w = sky(TAFS[S.taf].T, S.t); return { ceil: Math.min(w.ceil, 5000), vis: w.vis }; } return { ceil: Math.min(S.ceil, 5000), vis: S.vis }; }
function stageApp() { const n = S.mode === 'taf' ? need(APPR.ils, 'altn') : curNeed(), ap = S.mode === 'taf' ? APPR.ils : curAp(), w = skyNow(), done = Math.abs(SM.ceil - w.ceil) < 5 && Math.abs(SM.vis - w.vis) < 5; setScene(done ? w : { ceil: SM.ceil, vis: SM.vis }, n, ap, S.mode === 'app' ? S.role : ''); }
function poseNow(dt) {
  if (S.scene === 'map') { aim(JET, posJet, S.t); return; }
  const w = skyNow(), u = dt === undefined ? 1 : 1 - Math.exp(-dt * 5); SM.ceil = lerp(SM.ceil, w.ceil, u); SM.vis = lerp(SM.vis, w.vis, u); stageApp();
  if (S.mode === 'app') { const ap = curAp(), miss = S.ceil < ap.dh || S.vis < ap.v; setAJ(S.t * 1.75 * (S.t > 19.5 ? 1 : 1), miss ? ap.dh : 0); AJ.visible = AJ.visible && !(miss && S.t > 25.9); }
  else { const s = (S.t - S.eta) / 25 * 34 + 34, c = applied(TAFS[S.taf].T, S.eta), miss = c.ceil < 200 || c.vis < 550; setAJ(clamp(s, 0, 46), miss ? 200 : 0); AJ.visible = AJ.visible && s > 0 && s < 46; }
  trail.g.visible = S.mode === 'app' || AJ.visible;
}
let last = performance.now(), lastUi = 0, first = true;
function frame(now, dt) {
  if (S.play) { const [a, b] = range(); let t = S.t + dt * rate() * S.k; if (t >= b) { if (S.mode === 'app') t = a; else { t = b; S.play = false; S.t = t; syncUi(); } } S.t = t; }
  tU.uT.value = now / 1000 % 1000; poseNow(dt); follow();
  [E, E2].forEach(e => { if (e && e.fans) e.fans.forEach(f => f.set(now / 90)); });
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target); camera.near = S.view === 'pilot' ? 0.3 : clamp(cd * 0.02, 0.02, 0.6); camera.far = S.view === 'pilot' ? 900 : 260; camera.updateProjectionMatrix();
  if (now - lastUi > 120 || dt > 0.09) { lastUi = now; if (document.activeElement !== tSl || S.play) tSl.value = S.t; setOut('#tOut', clock(S.t)); updHud(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); if (first) { first = false; $('#load').classList.add('done'); }
}
function tick(now) { if (window.ALT_STOP) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Lektionen ---------- */
const lessonItems = LESSONS.filter(l => !l.g), SET0 = { ap: 'ils', role: 'altn', scheme: 'basic', ceil: 700, vis: 2000, taf: 'becd', eta: 680, day: 'cloud', alts: ['LEBB'], notam: true, show: 'alts', eng: 'two', div: false, fly: false, drop: false, few: false };
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set, was = S.scene; Object.assign(S, SET0, s, { alts: (s.alts || SET0.alts).slice(), k: 1, done: false, view: s.view });
  S.t = s.t !== undefined ? s.t : isMap() ? T_OFF : 0; S.lesT = S.t; S.les = S.lesK = k; S.play = true; rebuild(); poseNow(); buildViews(); go(s.view, was !== S.scene); syncTime(); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(v === '0' ? S.lesT : +v); S.play = v === '0' || +v < 660; syncTime(); syncUi(); return; }
  if (k === 'sky') { const [a, b, c] = v.split(','); S.ceil = +a; S.vis = +b; S.few = c === '1'; }
  if (/^(ap|role|scheme|day|eng)$/.test(k)) S[k] = v;
  if (k === 'eng') go('circle');
  if (k === 'taf') { S.taf = v; S.t = S.eta - 80; S.play = true; }
  if (k === 'eta') { S.eta = +v; S.t = S.eta - 80; S.play = true; }
  if (k === 'alts') S.alts = v.split(',');
  if (k === 'notam') S.notam = v === '1';
  if (k === 'drop') S.drop = v === '1';
  if (k === 'div') setDiv(v === '1');
  rebuild(); syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  return k === 'view' ? S.view === v : k === 'drop' ? !!S.drop === (v === '1') : k === 'sky' ? S.ceil + ',' + S.vis + (S.few ? ',1' : '') === v : k === 'alts' ? S.alts.join() === v : k === 'notam' ? S.notam === (v === '1') : k === 'div' ? !!S.div === (v === '1') : k === 'eta' ? S.eta === +v : /^(ap|role|scheme|day|eng|taf)$/.test(k) ? S[k] === v : false;
}
$('#specs').innerHTML = [['Type B', '+200 ft, +800 m'], ['Type A', '+400 ft, +1,500 m'], ['Circling', '+400 ft, +1,500 m'], ['Window', 'ETA ±1 h'], ['No alternate, flight time', 'up to 6 h'], ['No alternate, runways', '2 separate'], ['No alternate, weather', '2,000 ft and 5 km'], ['Isolated, turbine', 'more than 2 h of fuel'], ['Take-off alternate, 2 engines', '1 h, one engine out'], ['Take-off alternate, 4 engines', '2 h, all engines']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Los ---------- */
applyTheme(); rebuild(); buildViews(); poseNow(); resize(); go('side', true);
LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'alternates', open: setupLesson, act, isActive, after: () => { fillTaf(); changed(); } });
Rahmen.init({ onTab: n => { S.tab = n; if (n !== 'lessons') S.les = -1; else if (S.les < 0 && S.lesK >= 0) { setupLesson(S.lesK); return; } const m = MODE_OF[n]; if (m && S.mode !== m) setMode(m); else if (m === 'map') { S.fly = S.drop = false; if (S.show === 'sat') S.show = 'alts'; rebuild(); } syncUi(); }, onLayout: resize });
syncTime(); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
// Für automatische Prüfungen: ALT_STOP = true hält die Schleife an, ALTN.frame(now, dt) zeichnet ein Bild
window.ALTN = { S, frame, go, act, setTime, setMode, openCase, rebuild, syncUi, camera, controls, renderer, scene, LB, SM, poseNow, settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } poseNow(); }, open: k => LES.open(k, 0), n: lessonItems.length, items: lessonItems };
