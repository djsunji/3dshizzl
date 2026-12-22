// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; S.pfail = 0; S.play = !!play && TMAX() > 0; calK = ''; if (m !== 'cal') ACF.scale.setScalar(1);
  applyMode(); runAll(S.t, 0); buildViews(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  ramp: [['all', 'Aircraft', 'Aircraft'], ['spot', 'The defect', 'Defect'], ['spot2', 'Second defect', 'Second'], ['front', 'From the front', 'Front'], ['top', 'From above', 'Above']],
  docs: [['all', 'All papers', 'All'], ['face', 'Read them', 'Read'], ['team', 'The team', 'Team'], ['side', 'From the side', 'Side']],
  cal: [['all', 'All days', 'All'], ['start', 'Day zero', 'Day 0'], ['along', 'Along the days', 'Along'], ['end', 'The last day', 'End'], ['top', 'From above', 'Above']],
  push: [['all', 'From the side', 'Side'], ['chase', 'Behind', 'Behind'], ['deck', 'Flight deck', 'Deck'], ['top', 'From above', 'Above']],
};
const views = () => VIEWS[S.mode].filter(v => v[0] !== 'spot2' || S.def2).filter(v => v[0] !== 'team' || S.set === 'team').filter(v => S.mode !== 'docs' || S.set !== 'team' || v[0] === 'team' || v[0] === 'side');
function buildViews() { const seg = $('#camSeg'), L = views(), k = L.map(v => v[0]).join() + S.mode; if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) }), x = ACF.position.x;
  if (S.mode === 'ramp') {
    if (id === 'spot' || id === 'spot2') { const v = DV[id === 'spot2' ? S.def2 : S.def]; const c = far(v.p.clone().add(v.o || V(0, 0, 0)), v.p.clone().add(v.c), Math.max(1, Math.min(f, 1.5))), D = c.t.clone().sub(c.p), d = D.length(), R = D.clone().normalize().cross(V(0, 1, 0)).normalize(), U2 = R.clone().cross(D).normalize();
      // Blickziel etwas nach rechts oben, damit die Stelle neben der Anzeige frei steht
      const q = R.multiplyScalar(d * (phone() ? 0.03 : 0.05) * Math.min(1.6, asp)).add(U2.multiplyScalar(d * (phone() ? 0.035 : 0.045))); c.t.add(q); c.p.add(q); return c; }
    if (id === 'front') return far(V(12, 3.6, 0), V(48, 7.5, -15)); if (id === 'top') return far(V(-1, 0, 0), V(-1, 70, -16)); return far(V(0.5, 3.0, 0), V(49, 16, -30), Math.min(f, phone() ? 1.6 : 1.3)); }
  if (S.mode === 'docs') {
    if (S.set === 'team') return id === 'side' ? far(V(27.5, 1.5, 0), V(43, 5.5, -13)) : far(V(27, 1.9, 0), V(47, 4.6, 1.5)); if (S.set === 'board') return id === 'face' ? far(V(27.5, 1.6, 0), V(41, 2.6, 0)) : id === 'side' ? far(V(27, 1.5, 0), V(41, 7, -17)) : far(V(25, 2.4, 0), V(50, 7, -7));
    if (id === 'face') return S.cas === 'ptf' ? far(V(29.6, 2.1, 5.6), V(41, 3.2, 8.6)) : far(V(32, 2.3, 0), V(50.5, 6.4, -3.4)); if (id === 'side') return far(V(29.5, 2, 0), V(31, 5.5, -25)); return far(V(29.5, 1.5, S.cas === 'ptf' ? 1.2 : -0.4), V(45, 11, -17)); }
  if (S.mode === 'cal') { if (id === 'start') return far(V(LX0 + Math.min(4, 2.6 * cw()), 0.2, 0), V(LX0 + Math.min(4, 2.6 * cw()) - 1.5, 10.5, 12.5)); if (id === 'end') return far(V(Math.min(15, calX(calN() + 0.6)), 0.4, 0), V(Math.min(15, calX(calN() + 0.6)) - 5, 6, 10)); if (id === 'along') return far(V(6, 0, 0), V(-24, 7.5, 5.5), Math.max(1, f * 0.85)); if (id === 'top') return { t: V(0, 0, 0), p: V(0, 34 * f, 0.6) }; return far(V(-0.9, 0, 0.9), V(-19.5, 17, 22.5)); }
  if (id === 'chase') return far(V(x + 2, 4, 0), V(x - 52, 15, -17)); if (id === 'deck') return { t: V(x + 120, 2.6, -0.5), p: V(x + 18.3, FLY + 1.36, -0.5), fov: 60 }; if (id === 'top') return far(V(x, 0, 0), V(x - 1, 86, -14)); return far(V(x + 4, 2.6, 0), V(x + 60, 17, -31), Math.min(f, phone() ? 1.6 : 1.3));
}
let tw = null, lastMode = ''; const inner = () => S.mode === 'push' && S.view === 'deck', FOLLOW = { all: 1, chase: 1, top: 1 };
function go(id, instant) {
  S.view = id; applyMode(); lightMode();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.enabled = !inner(); controls.maxDistance = S.mode === 'cal' ? 110 : 220; controls.minDistance = 1; controls.maxPolarAngle = spotNow() ? Math.PI * 0.62 : Math.PI * 0.492;
  if (instant || inner() || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); if (inner()) camera.lookAt(c.t); else controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const inRamp = () => S.mode === 'ramp', chainOn = () => S.mode === 'docs' && S.set === 'chain';
for (const k in AW.DEF) { const e = AW.DEF[k], v = DV[k]; DV[k].lb = label(e.n, e.s, C.red, () => v.p.clone().add(V(0, v.r * (spotNow() ? pairR() && k === S.def2 ? -1.9 : 1.05 : 2.4), 0)), () => inRamp() && (S.def === k && (S.view !== 'spot2' || pairR()) || S.def2 === k && (S.view !== 'spot' || pairR())), 1); }
label('Pack 2', 'supplies the cabin alone', C.green, () => V(4.6, 2.75, 0.7), () => inRamp() && S.def === 'pack' && S.view === 'spot', 2);
label('Ground power', '', C.amber, () => V(23.5, 2.2, 5.2), () => inRamp() && S.def === 'apu' && S.fix && S.view !== 'spot', 2); label('Air start unit', '', C.blue, () => V(8.5, 2.3, -11.5), () => inRamp() && S.def === 'apu' && S.fix && S.view !== 'spot', 2);
for (const k in DOMI) label(AW.PAP[k][0], phone() ? '' : AW.PAP[k][1], PC[k], () => { const g = DOMI[k], a = g.rotation.z; return V(g.position.x - Math.sin(a) * AW.DOM.h, Math.cos(a) * AW.DOM.h + 0.15 + 0.4 * Math.sin(a), g.position.z); }, () => chainOn() && S.view !== 'face', { coa: 1, arc: 2, crs: 2, tc: 3, reg: 3 }[k]);
label('Permit to fly', 'under defined conditions', '#0b7fb5', () => V(PTF.position.x, PTF.position.y + 4.4, PTF.position.z), () => chainOn() && PTF.visible && PTF.position.y > -1 && S.view !== 'face', 1);
{ const BN = ['Certificate of airworthiness', 'Certificate of registration', 'Radio licence', 'Noise certificate', 'AOC', 'Insurance', 'Technical log']; BOARD.children.forEach((g, i) => label(BN[i], phone() ? '' : { 0: 'original', 1: 'original', 2: 'original', 4: 'certified true copy' }[i] || '', i < 3 ? '#d8a93a' : C.grey, () => V(g.position.x, 3.1, g.position.z), () => S.mode === 'docs' && S.set === 'board' && S.view !== 'face', i < 3 ? 1 : 3)); }
TEAM.forEach(([, x, z, , , n, s, c]) => label(n, phone() ? '' : s, c, () => V(x, 1.95 + (phone() && z % 7.2 ? 0.9 : 0), z), () => S.mode === 'docs' && S.set === 'team', 1));
const TOD = label('Today', '', C.dark, () => V(ACF.position.x, 1.75, 0), () => S.mode === 'cal', 1), LAST = label('Last day', '', C.red, () => V(calX(calN() + 0.5), 0.2, LW / 2 + 0.3), () => S.mode === 'cal', 2);
label('Day of discovery', 'does not count', C.grey, () => V(calX(0.5), -0.1, LW / 2 + 0.25), () => S.mode === 'cal' && S.cat !== 'A', 3); label('Extension', 'once, same length at most', C.amber, () => V(calX(AW.RI[S.cat] * 1.5 + 1), 0.1, -LW / 2), () => S.mode === 'cal' && !!S.ext && S.cat !== 'A', 2);
label('Tug', 'moves the aircraft', C.amber, () => V(TUG.position.x, 2.3, TUG.position.z), () => S.mode === 'push' && S.t < AW.PU.own && S.view !== 'deck', 2); label('Flight has started', 'moving under own power', C.blue, () => V(-24.6, 0.4, -14), () => S.mode === 'push' && S.t > AW.PU.own - 4 && S.view !== 'deck', 1);
function dynLabels() {
  if (S.mode === 'ramp') for (const k of defs()) { const e = AW.DEF[k], fx = S.fix && e.fix; setLabel(DV[k].lb, e.n, fx ? e.k === 'cdl' ? 'inspected, penalty applied' : k === 'apu' ? 'ground units connected' : 'secured and placarded' : e.s, fx ? C.amber : C.red); }
  if (S.mode === 'cal') { const N = calN(), d = Math.min(N, Math.floor(dayAt(S.t))); setLabel(TOD, S.cat === 'A' ? d ? 'Flight ' + d : 'Before the first flight' : 'Today: day ' + d, S.cat === 'A' ? '' : AW.date(d)); setLabel(LAST, S.cat === 'A' ? 'Last flight' : 'Last day: ' + AW.date(N), S.cat === 'A' ? 'number 8, or 72 hours' : 'repair by the end of the day'); }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const INV = { A: 'A, as stated', B: 'B, 3 days', C: 'C, 10 days', D: 'D, 120 days', '-': 'none' };
const cur = () => S.view === 'spot2' && S.def2 ? S.def2 : S.def;
function hudHtml() {
  if (S.mode === 'ramp') { const e = AW.DEF[cur()], mel = e.k === 'mel' || e.k === 'cdl'; return mel ? row(e.k === 'cdl' ? 'Entry' : 'MEL', e.ref.replace('CDL ', '')) + (e.k === 'mel' ? row('Interval', INV[e.ri], 'ok') : '') + row('Installed / required', e.inst + ' / ' + e.req, 'ok') + (phone() ? '' : row('Procedures', [e.m && '(M)', e.o && '(O)'].filter(Boolean).join(' ') || 'none')) : row('MEL', 'no entry', 'bad') + row('Safety', e.k === 'none' ? 'related' : 'not related', e.k === 'none' ? 'bad' : 'ok'); }
  if (chainOn()) { const F = S.t > 0.9 ? AW.falls(S.cas) : [], a = AW.tilt(S.cas, S.t); return ['tc', 'reg', 'coa', 'arc', 'crs'].map(k => row({ tc: 'Type certificate', reg: 'Registration', coa: 'CofA', arc: 'ARC', crs: 'Release' }[k], F.includes(k) && a[k] > 0.05 ? 'fails' : 'valid', F.includes(k) && a[k] > 0.05 ? 'bad' : 'ok')).join('') + (S.cas === 'ptf' && S.t > 5 ? row('Permit to fly', 'valid', 'ok') : ''); }
  if (S.mode === 'cal') { const N = calN(), d = Math.min(N, Math.floor(dayAt(S.t))); return row('Category', S.cat, 'ok') + (S.cat === 'A' ? row('Flights done', d + ' of 8') : row('Day', d + ' of ' + N) + row('Last day', AW.date(N), 'ok')) + (phone() ? '' : row('Extension', S.cat === 'A' ? 'not possible' : S.ext ? 'used' : 'possible once')); }
  if (S.mode === 'push') { const own = S.t >= AW.PU.own; return row('Moved by', S.t < AW.PU.t0 ? 'standing' : S.t < AW.PU.t1 ? 'the tug' : own ? 'own power' : 'standing', own ? 'ok' : '') + row('MEL', own ? 'reference only' : 'applies', own ? '' : 'ok') + (phone() ? '' : row('New defect', own ? 'abnormal procedure' : 'look in the MEL')); }
  return '';
}
const VC = { go: 'green', lim: 'amber', no: 'red' }, CC = { go: C.green, lim: C.amber, no: C.red };
function updCall() {
  let h = '', c = '';
  if (S.mode === 'ramp' && !(S.tab === 'practice' && !QZ.pick)) { const j = verdict(); h = `<b>${AW.VERD[j.v][0]}</b>`; c = VC[j.v]; }
  else if (chainOn()) { const k = sigK; h = `<b>${k === 'go' ? 'Ready to fly' : k === 'lim' ? 'One ferry flight' : 'Grounded'}</b>`; c = VC[k]; }
  else if (S.mode === 'cal') { const e = S.t >= TMAX() - 0.05 && !S.play; h = `<b>${e ? 'Interval over: repair or stay' : 'Flying with the defect'}</b>`; c = e ? 'red' : 'green'; }
  else if (S.mode === 'push') { const own = S.t >= AW.PU.own, f = S.pfail && S.t >= S.pfail && S.t < (S.pfail < AW.PU.own ? Math.min(AW.PU.own, S.pfail + 9) : S.pfail + 9); h = f ? `<b>${S.pfail < AW.PU.own ? 'Defect now: check the MEL' : 'Defect now: abnormal procedure'}</b>` : `<b>${own ? 'The flight has started' : 'The MEL applies'}</b>`; c = f ? 'red' : own ? 'blue' : 'green'; }
  if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + c : ''; }
}

/* ---------- Reiter ---------- */
const entry = k => { const e = AW.DEF[k]; if (e.k === 'none' || e.k === 'nsr') return `<div class="mel"><div class="mh">${e.n}<span>${e.ref}</span></div><p>${e.rem}</p></div>`; return `<div class="mel"><div class="mh">${e.n}<span>${e.k === 'cdl' ? '' : 'MEL '}${e.ref}</span></div><div class="mg"><div><b>${e.ri}</b><small>interval</small></div><div><b>${e.inst}</b><small>installed</small></div><div><b>${e.req}</b><small>required</small></div><div><b>${[e.m && 'M', e.o && 'O'].filter(Boolean).join(' ') || '-'}</b><small>procedures</small></div></div><p>${e.rem}</p></div>`; };
const why = j => '<ul class="why">' + [...j.no.map(t => [t, C.red]), ...j.lim.map(t => [t, C.amber]), ...(j.v === 'no' ? [] : j.ok.map(t => [t, C.green]))].map(([t, c]) => `<li style="--c:${c}">${t}</li>`).join('') + '</ul>';
const verBox = j => note(AW.VERD[j.v][0], j.v === 'go' ? 'The commander may accept the aircraft.' : j.v === 'lim' ? 'The flight is possible, but the plan has to change.' : 'Repair first, or change the flight so that every condition is met.', CC[j.v]) + why(j);
$('#defSeg').innerHTML = Object.keys(AW.DEF).map(k => `<button type="button" data-v="${k}">${AW.DEF[k].n}<small>${AW.DEF[k].s}</small></button>`).join('');
$('#def2Seg').innerHTML = `<button type="button" data-v="">None</button>` + ['fdr', 'brake', 'apu', 'nav', 'radar'].map(k => `<button type="button" data-v="${k}">${AW.DEF[k].n}</button>`).join('');
$('#flSeg').innerHTML = Object.keys(AW.COND).map(k => `<button type="button" data-v="${k}">${AW.COND[k]}</button>`).join('');
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('dispatch')) { setHtml('#melBox', entry(S.def)); const e = AW.DEF[S.def]; $('#fixBtn').hidden = !e.fix; setOut('#fixBtn', S.fix ? 'Show it as reported' : 'Secure it and attach placards'); setHtml('#verBox', (S.fix ? note('Done', e.fix + '.', C.blue) : '') + verBox(verdict())); }
  if (on('papers')) setHtml('#casNote', S.set === 'chain' ? note(AW.CAS[S.cas][0], AW.CAS[S.cas][2], S.cas === 'ok' ? C.green : S.cas === 'ptf' ? C.amber : C.red) : note(S.set === 'board' ? 'Golden foot: the original must be on board' : 'Five roles around one aircraft', S.set === 'board' ? 'The AOC is carried as a certified true copy.' : 'The operator is responsible for continuing airworthiness and works through its CAMO.', C.blue));
  if (on('calendar')) { const N = calN(); setHtml('#calBig', S.cat === 'A' ? box3('8', 'further flights at most') + box3('72 h', 'whichever comes first') + box3('none', 'extension') : box3(N, 'calendar days') + box3(AW.date(1).slice(4), 'day 1') + box3(AW.date(N).slice(4), 'last day')); setHtml('#calNote', S.cat === 'A' ? note('Category A', 'The remarks of the entry give the limit. The example is the cockpit voice recorder.', C.blue) : S.ext ? note('Extended once', 'Not longer than the original interval, only for reasons beyond the control of the operator, and the authority is informed within 1 month.', C.amber) : note('The day of discovery does not count', 'Weekends and days without a flight do count.', C.green)); $$('#extSeg button')[1].disabled = S.cat === 'A'; }
  if (on('practice')) setHtml('#quiz', quizHtml());
}
/* ---------- Übung ---------- */
const QZ = { i: 0, pick: '', right: 0, done: 0 };
function quizHtml() {
  const c = AW.CASES[QZ.i], j = AW.judge(c.d, c.f), a = QZ.pick, f = Object.keys(c.f).map(k => AW.COND[k]);
  return `<div class="card qz"><b>Situation ${QZ.i + 1} of ${AW.CASES.length}</b><p class="cs">${c.t}${f.length ? ' <b>' + f.join(', ') + '.</b>' : ''}</p></div>${c.d.map(entry).join('')}<div class="pick three">${['go', 'lim', 'no'].map(k => `<button type="button" data-qz="${k}" ${a ? 'disabled' : ''} class="${a && k === j.v ? 'ok' : a === k ? 'no' : ''}">${AW.VERD[k][0]}</button>`).join('')}</div>` + (a ? note(a === j.v ? 'Right' : 'Not quite', a === j.v ? AW.VERD[j.v][0] + ' is correct.' : 'The answer is: ' + AW.VERD[j.v][0] + '.', a === j.v ? C.green : C.red) + why(j) + `<button type="button" class="btn wide" data-qz="next">${QZ.i === AW.CASES.length - 1 ? 'Start again' : 'Next situation'}</button>` : '') + `<p class="scrcap">${QZ.right} of ${QZ.done} right</p>`;
}
function openCase() { const c = AW.CASES[QZ.i]; S.def = c.d[0]; S.def2 = c.d[1] || ''; S.fix = 0; S.fl = Object.assign(FL0(), c.f); setMode('ramp', 0, 'spot', false); }
document.addEventListener('click', e => { const b = e.target.closest('[data-qz]'); if (!b) return; const v = b.dataset.qz; if (v === 'next') { QZ.i = (QZ.i + 1) % AW.CASES.length; if (!QZ.i) QZ.right = QZ.done = 0; QZ.pick = ''; openCase(); } else if (!QZ.pick) { QZ.pick = v; QZ.done++; const c = AW.CASES[QZ.i]; if (AW.judge(c.d, c.f).v === v) QZ.right++; } changed(); });

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
segs('#defSeg', v => act('def:' + v)); segs('#def2Seg', v => act('def2:' + v)); segs('#flSeg', v => act('fl:' + v)); segs('#casSeg', v => act('cas:' + v)); segs('#setSeg', v => act('set:' + v)); segs('#catSeg', v => act('cat:' + v)); segs('#extSeg', v => act('ext:' + v));
$('#fixBtn').addEventListener('click', () => act('fix:' + (S.fix ? 0 : 1)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { if (S.mode === 'ramp') S.fl.night = e.target.checked ? 1 : 0; else S.night = e.target.checked; syncUi(); lightMode(); calK = ''; shadowT = 0; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.pfail = 0; S.play = true; go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; const x = ACF.position.x; S.t = +tSl.value; shadowT = 0; runAll(S.t, 0); if (S.mode === 'push') { const d = ACF.position.x - x; camera.position.x += d; controls.target.x += d; } syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = Array.isArray(v) ? v.includes(b.dataset.v) : b.dataset.v === String(v); b.setAttribute('aria-pressed', String(on)); });
  const rp = S.mode === 'ramp', ch = chainOn(); pr('#defSeg', rp ? S.def : '-'); pr('#def2Seg', rp ? S.def2 : '-'); pr('#flSeg', Object.keys(S.fl).filter(k => S.fl[k])); pr('#casSeg', ch ? S.cas : '-'); pr('#setSeg', S.mode === 'docs' ? S.set : '-'); pr('#catSeg', S.mode === 'cal' ? S.cat : '-'); pr('#extSeg', S.ext);
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = !!nightNow(); const m = TMAX(); tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = m ? '' : 'hidden'; stage.classList.toggle('notime', !m);
  setOut('#hudT', S.mode === 'ramp' ? AW.DEF[cur()].n : S.mode === 'docs' ? 'Papers' : S.mode === 'cal' ? 'Rectification interval' : 'Start of the flight'); changed();
}
const tTxt = () => S.mode === 'cal' ? (S.cat === 'A' ? 'flight ' : 'day ') + Math.min(calN(), Math.floor(dayAt(S.t))) : mmss(S.t);
$('#specs').innerHTML = [['1 year', 'ARC, extended at most twice'], ['unlimited', 'certificate of airworthiness, with conditions'], ['12 months', 'permit to fly at most'], ['3 / 10 / 120 days', 'categories B, C and D'], ['1 extension', 'not longer than the interval'], ['1 month', 'to inform the authority of an extension'], ['Annex 8', 'ICAO: airworthiness of aircraft']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); calK = ''; shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  const m = TMAX(), x0 = ACF.position.x; if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt);
  if (S.mode === 'push') { const d = ACF.position.x - x0; if (d && FOLLOW[S.view]) { if (tw) { tw.p1.x += d; tw.t1.x += d; tw.p0.x += d; tw.t0.x += d; } else { camera.position.x += d; controls.target.x += d; } } sunAt(ACF.position, 28); shadeP.position.x = ACF.position.x - LAND.position.x; }
  else shadeP.position.x = -LAND.position.x;
  if (inner()) { const c = camPose('deck'); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); }
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (isApr() && camera.position.y < 0.35) camera.position.y = 0.35;
  const near = S.mode === 'cal' ? 0.2 : clamp(camera.position.distanceTo(controls.target) * 0.02, 0.08, 1); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 500); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('docs', 0, 'all', false);
const TABM = { dispatch: 'ramp', papers: 'docs', calendar: 'cal', practice: 'ramp' };
Rahmen.init({ onTab: n => { const same = S.tab === n, was = S.tab; S.tab = n; if (n === 'lessons' && was === 'practice' && curLes >= 0) setupLesson(curLes); const m = TABM[n]; if (n === 'practice') { openCase(); } else if (m && S.mode !== m && !same) { Object.assign(S, DEFS()); setMode(m, 0, m === 'ramp' ? 'spot' : null, m === 'cal'); } changed(); }, onLayout: resize });
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.MELAPP_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: MELAPP.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.MELAPP = { S, AW, E, QZ, go, act, openLesson, camera, controls, setMode, LESSONS, lessonItems, renderer, scene, VIEWS, views, LB, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, 0); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
