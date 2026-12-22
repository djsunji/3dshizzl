// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übungen, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, storyE = -1;
function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; S.play = !!play && TMAX() > 0; storyE = -1;
  applyMode(); runAll(S.t, null); buildViews(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  org: [['all', 'Whole airline', 'All'], ['offices', 'The offices', 'Offices'], ['top', 'Top floor', 'Top'], ['right', 'Safety and compliance', 'Safety'], ['aoc', 'The AOC', 'AOC'], ['auth', 'The authority', 'Authority']],
  cmd: [['spot', 'The situation', 'Situation'], ['door', 'From the door', 'Door'], ['all', 'Whole aircraft', 'Aircraft']],
  rep: [['story', 'Follow the story', 'Story'], ['event', 'At the engine', 'Engine'], ['house', 'The building', 'Building'], ['all', 'Everything', 'All']],
  gate: [['all', 'All gates', 'All'], ['start', 'First gate', 'First'], ['end', 'Last gate', 'Last'], ['along', 'Along the lane', 'Along']],
  om: [['all', 'All four parts', 'All'], ['read', 'Read', 'Read']],
  cap: [['all', 'Whole flight', 'All'], ['side', 'From the side', 'Side'], ['near', 'With the aircraft', 'Near']],
  risk: [['all', 'The matrix', 'Matrix'], ['top', 'From above', 'Above']],
  sms: [['all', 'All pillars', 'All'], ['side', 'From the side', 'Side']],
};
const views = () => VIEWS[S.mode].filter(v => (v[0] !== 'read' || S.book) && (v[0] !== 'door' || S.sit === 'drunk' || S.sit === 'deport'));
function buildViews() { const seg = $('#camSeg'), L = views(), k = L.map(v => v[0]).join() + S.mode; if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
const EVC = () => [V(INX + 3.6, 1.0, INZ + 0.4), V(INX + 13, 5.2, INZ - 15)];
const STORY = { Almost: EVC, Again: EVC, Damage: EVC, Check: EVC, 'Nothing changes': EVC, Report: () => [V(10.2, 1.9, -9.6), V(15.5, 3.6, -20)], Silence: () => [V(9.8, 1.5, -9.6), V(14.5, 3.4, -19.5)], Feedback: () => [V(13, 2.6, -7), V(24, 6.5, -28)],
  'Safety office': () => [V(39.2, FY(1) + 1.5, 14.5), V(37.5, FY(1) + 3.2, 0.5)], Authority: () => [V(56.5, 5.0, 13), V(52.5, 9, -23)], Analysis: () => [V(37.3, 2.3, 15.5), V(38.6, 2.6, 3.2)], Action: () => [V(48.4, FY(1) + 1.7, 14.5), V(46.8, FY(1) + 2.8, 2.5)], 'New stop line': EVC, 'Loop closed': () => [V(31, 3, 3), V(26, 13, -36)] };
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) }), m = S.mode, ph = phone();
  if (m === 'org') { if (id === 'offices') return far(V(46.8, FY(1) + 1.4, 14), V(45.6, FY(1) + 4, -18.5)); if (id === 'top') return far(V(48.5, FY(2) + 1.8, 14.5), V(45.5, FY(2) + 4.6, -10)); if (id === 'right') return far(V(39.5, FY(1) + 2.9, 14), V(36, FY(1) + 5, -7.5)); if (id === 'aoc') return far(V(56, FY(2) + 1.9, 13.5), V(53.5, FY(2) + 3.6, 0)); if (id === 'auth') return far(V(66.2, 2.0, 13.5), V(62, 4.6, -3.5)); return far(V(50.2, 8.8, 11), V(45, 11.5, -35), Math.min(f, ph ? 2 : 1.4)); }
  if (m === 'cmd') { if (id === 'all') return far(V(4, 2.8, -2), V(44, 13, -33), Math.min(f, 1.5)); if (id === 'door') return far(V(15.7, 1.6, -11), V(16.9, 6.0, -1.0), 1);
    const q = { drunk: [V(15.6, 2.7, -6.2), V(23.5, 4.6, -16.5)], parcel: [V(9.2, 1.1, -10.4), V(11.5, 3.6, -20)], deport: [V(15.6, 1.5, -11.8), V(22.5, 3.4, -21)], rec: [V(-15.4, 1.2, -5.2), V(-12.4, 2.9, -12.4)], defect: [V(-0.6, 0.9, -5), V(3.6, 2.6, -13.2)], rush: [V(17.6, 1.6, -11.8), V(21.2, 3.0, -20)] }[S.sit]; return far(q[0], q[1], Math.min(f, 1.5)); }
  if (m === 'rep') { if (id === 'story') { const c = STORY[OP.REP[S.rep].ev[OP.evAt(S.rep, S.t)][1]](); return far(c[0], c[1], Math.min(f, 1.6)); } if (id === 'event') { const c = EVC(); return far(c[0], c[1], Math.min(f, 1.5)); } if (id === 'house') return far(V(47, 4, 12), V(43, 10, -27), Math.min(f, 1.5)); return far(V(34, 3.4, 4), V(27, 17, -44), Math.min(f, 1.6)); }
  if (m === 'gate') { if (id === 'start') return far(V(-9.0, 2.0, -1), V(-7.5, 6.2, 15)); if (id === 'end') return far(V(9.6, 2.0, -1), V(8.0, 6.2, 15)); if (id === 'along') return far(V(1, 1.3, -0.6), V(-24, 8.5, 11), Math.max(1, f * 0.85)); return far(V(0, 1.9, -0.4), V(-2.5, 15, 34), Math.min(f, 2.3)); }
  if (m === 'om') { if (id === 'read' && S.book) { const x = BK[S.book].g.position.x; return far(V(x + (ph ? 0 : -0.35), 1.85, 4.2), V(x + 0.5, 2.5, 14.2), Math.max(1, f * 0.9)); } return far(V(0, 2.1, 0.5), V(1.5, 4.6, 21.5)); }
  if (m === 'cap') { if (id === 'side') return far(V(0, 1.6, 1.4), V(0, 5, 35), Math.min(f, 1.7)); if (id === 'near') { const q = ACF.position; return far(V(q.x, q.y + 0.4, 0.6), V(q.x - 5.5, q.y + 4.6, 12)); } return far(V(0, 1.6, 1.4), V(-2.5, 16.5, 33.5), Math.min(f, 1.75)); }
  if (m === 'risk') { if (id === 'top') return { t: V(-1.6, -0.6, 0.9), p: V(-1.6, 25 * f, 2.6) }; return far(V(-1.7, -0.2, 0.9), V(-0.4, 15.5, 17.5)); }
  if (id === 'side') return far(V(0, 1.9, 0), V(-19, 8, 12.5)); return far(V(0, 2.3, 0.3), V(-3.4, 4.4, 24));
}
let tw = null, lastMode = '';
function go(id, instant) {
  S.view = id; applyMode(); lightMode(); if (S.mode === 'org' || S.mode === 'cmd') runAll(S.t, 0);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = 36; camera.updateProjectionMatrix(); controls.maxDistance = isAir() ? 200 : 110; controls.minDistance = 1; controls.maxPolarAngle = Math.PI * 0.492;
  if (instant || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: S.mode === 'rep' ? 1600 : 1100 };
  lastMode = S.mode; buildViews(); if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const isM = m => () => S.mode === m, org = f => () => S.mode === 'org' && (!f || f());
label('Accountable manager', 'money and responsibility', PCOL.am, () => V(49.6, FY(2) + 2.05, 13.3), org(() => S.view !== 'aoc' && S.view !== 'auth' && S.org !== 'am'), 1);
const RL = { fo: ['Flight operations', 'nominated person'], ct: ['Crew training', 'nominated person'], go: ['Ground operations', 'nominated person'], ca: ['Airworthiness', 'nominated person'], sm: ['Safety manager', 'direct line to the top'], cm: ['Compliance', 'independent checks'] };
for (const k in RL) RL[k].lb = label(RL[k][0], RL[k][1], k === 'sm' || k === 'cm' ? C.mag : C.blue, () => V(rx(k) - 0.1, FY(1) + 2.02 + (phone() && 'ctcacm'.includes(k) ? 0.9 : 0), 13.4), () => (S.mode === 'org' && ['all', 'offices', 'right'].includes(S.view)) || S.mode === 'rep' && k === 'sm', { sm: 2, cm: 2 }[k] || 3);
label('AOC', 'air operator certificate', C.blue, () => V(57.4, FY(2) + 4.2, 13.4), org(() => S.view !== 'auth' && !(OP.ORG[S.org].lev === 1 && S.t > 1.6)), 2);
label('Authority', 'issues and checks', C.grey, () => V(rx('auth'), FY(0) + 3.9, 12), () => S.mode === 'org' && ['all', 'auth', 'aoc'].includes(S.view) || S.mode === 'rep', 2);
label('Operations control', '', C.grey, () => V(rx('occ'), FY(0) + 2.0, 14), org(() => S.view === 'all'), 4); label('Safety review board', 'chaired by the accountable manager', C.mag, () => V(rx('srb'), FY(2) + 1.6, 14.6), org(() => S.view === 'top'), 3);
label('Commander', '', C.mag, () => { const s = S.sit, p = { drunk: [15.5, ST.y1, ST.z1 + 0.5], parcel: [7, 0, -11.5], deport: [15.4, 0, -10.9], rec: [-13.9, 0, -5.9], defect: [1.2, 0, -6.4], rush: [16.6, 0, -11.7] }[s]; return V(p[0], p[1] + 2.0, p[2]); }, isM('cmd'), 1);
const SITL = label('', '', C.amber, () => SP[S.sit].clone().add(V(0, { drunk: 1.35, parcel: 0.95, deport: 1.1, rec: 0.35, defect: 0.75, rush: 1.65 }[S.sit], S.sit === 'deport' ? -0.2 : 0)), isM('cmd'), 2);
label('Commander', '', C.mag, () => PIN.position.clone().add(V(0, 1.7, 0)), isM('cap'), 1); label('Nearest suitable aerodrome', '', C.red, () => V(6.6, 0.1, 1.4), () => S.mode === 'cap' && !!S.emg && S.t > OP.CAP.emg, 2);
label('A321neo', '', C.dark, () => ACF.position.clone().add(V(0, 1.6, 0)), isM('gate'), 2);
const AGL = label('Ramp agent', '', C.blue, () => V(9.4, 2.0, -10.4), isM('rep'), 2); label('Worn stop line', '', C.amber, () => V(INX + 5.6, 0.2, INZ - 3.2), () => S.mode === 'rep' && (S.rep === 'no' || S.t < 38.8), 2); label('New stop line', '', C.green, () => V(INX + 5.6, 0.2, INZ - 3.2), () => S.mode === 'rep' && S.rep === 'yes' && S.t > 39.8, 1);
const GAPL = label('', '', C.red, () => V(INX + 0.4, 2.6, INZ), () => S.mode === 'rep' && (S.t > 4 && S.t < 9 || S.rep === 'no' && S.t > 27 || S.rep === 'yes' && S.t > 51.5 && S.t < 58), 1);
const RNOW = label('Risk now', '', C.dark, () => PAWN.position.clone().add(V(0, 1.85, 0)), isM('risk'), 1); label('Before', '', C.grey, () => GHOST.position.clone().add(V(0, 1.85, 0)), () => S.mode === 'risk' && GHOST.visible, 2);
function dynLabels() {
  if (S.mode === 'cmd') setLabel(SITL, OP.SIT[S.sit].n, OP.SIT[S.sit].s); if (S.mode === 'risk') { const r = OP.risk(S.haz, S.ms); setLabel(RNOW, 'Risk now: ' + r.c, OP.ZONE[r.z][0].toLowerCase(), VC2[r.z]); }
  if (S.mode === 'rep') { const g = S.rep === 'no' && S.t > 20 ? OP.gap2('no', S.t) : S.t > 40 ? OP.gap2('yes', S.t) : S.t < 8 ? OP.gap1(S.t) : 0.5; setLabel(GAPL, g < 0.05 ? 'Contact' : g.toFixed(1) + ' m', g < 0.05 ? '' : 'to the engine', g > 3 ? C.green : C.red); }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const VC = { go: 'green', lim: 'amber', no: 'red' }, VC2 = { go: C.green, lim: C.amber, no: C.red };
function hudHtml() {
  const m = S.mode;
  if (m === 'org') { const o = OP.ORG[S.org], post = k => o.dup && o.dup[0] === k || S.org === 'small' && (k === 'sm' || k === 'cm') ? [S.org === 'small' ? 'combined' : 'not independent', S.org === 'small' ? 'ok' : 'bad'] : o.off.includes(k) ? ['empty', 'bad'] : ['filled', 'ok']; return ['am', ...OP.NOM, 'sm', 'cm'].map(k => row({ am: 'Accountable', ca: 'Airworthiness', cm: 'Compliance' }[k] || OP.POST[k], ...post(k), post(k)[0] === 'filled' && k !== 'am')).join(''); }
  if (m === 'gate') { const r = OP.gates(S.flt, S.own); return OP.GATES.map((g, i) => row((i + 1) + ' ' + g, r.g[i] ? 'open' : 'closed', r.g[i] ? 'ok' : 'bad')).join(''); }
  if (m === 'cap') { const t = S.t, d = S.emg ? { pb: true, ab: t < OP.CAP.stop } : OP.duty(t); return row('Everyone on board', d.pb ? 'responsible' : 'no', d.pb ? 'ok' : '') + row('The aircraft', d.ab ? 'responsible' : 'no', d.ab ? 'ok' : ''); }
  if (m === 'rep') { const d = Math.floor(OP.dayAt(S.rep, S.t)), F = (n, a, b) => { const q = S.t > b ? 'done' : S.t >= a ? 'running' : 'waiting'; return row(n, q, q === 'done' ? 'ok' : '', q !== 'running'); }; return row('Day', d, 'ok') + (S.rep === 'yes' ? F('Person: 72 hours', 0, 11) + F('Operator: 72 hours', 11, 23.5) + F('First results: 30 days', 23.5, 34) + F('Final: 3 months', 34, 58) : row('Reports', '0', 'bad') + row('Stop line', 'worn', 'bad')); }
  if (m === 'risk') { const r = OP.risk(S.haz, S.ms); return row('Probability', r.p + ' ' + OP.PROB[r.p].toLowerCase()) + row('Severity', OP.SL[r.s] + ' ' + OP.SEV[OP.SL[r.s]].toLowerCase()) + row('Risk', r.c, r.z === 'no' ? 'bad' : 'ok'); }
  return '';
}
const HUDT = { org: 'Posts', gate: 'Gates', cap: 'The commander is', rep: 'Since the event', risk: 'Risk index' };
function updCall() {
  let h = '', c = ''; const m = S.mode;
  if (m === 'org') { const l = OP.ORG[S.org].lev; h = OP.LEV[l][0]; c = VC[OP.LEV[l][1]]; }
  if (m === 'gate') { const s = OP.gates(S.flt, S.own).stop, x = OP.gateX(S.flt, S.own, S.t), end = s >= 0 ? x > OP.GX[s] - 3.2 : x > 13; h = !end ? OP.FLT[S.flt].n : s < 0 ? 'The flight may go' : 'Stopped at gate ' + (s + 1); c = !end ? 'blue' : s < 0 ? 'green' : 'red'; }
  if (m === 'cap') { const e = S.emg && S.t > OP.CAP.emg; h = e ? S.t < OP.CAP.emg + 4.5 ? 'Emergency: may leave the rules' : 'Safe on the ground: now report' : OP.phase(S.t); c = e ? S.t < OP.CAP.emg + 4.5 ? 'red' : 'green' : 'blue'; }
  if (m === 'cmd') { h = OP.SIT[S.sit].n; c = 'amber'; }
  if (m === 'rep') { const e = OP.REP[S.rep].ev[OP.evAt(S.rep, S.t)]; h = e[1] + (phone() ? '' : `: <i style="font-style:normal;font-weight:600;color:#fff">${e[2]}</i>`); c = e[1] === 'Damage' ? 'red' : ['Check', 'Loop closed', 'Feedback', 'New stop line'].includes(e[1]) ? 'green' : ['Almost', 'Again', 'Silence', 'Nothing changes'].includes(e[1]) ? 'amber' : 'blue'; }
  if (m === 'risk') { const z = OP.risk(S.haz, S.ms).z; h = OP.ZONE[z][0] + (phone() ? '' : `: <i style="font-style:normal;font-weight:600;color:#fff">${OP.ZONE[z][1].toLowerCase()}</i>`); c = VC[z]; }
  if (m === 'sms') { h = S.pil ? S.t > 1.6 ? 'The roof tips' : 'One pillar goes' : 'All four pillars stand'; c = S.pil ? 'red' : 'green'; }
  if (h && !h.startsWith('<')) h = `<b>${h}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + c : ''; }
}

/* ---------- Reiter ---------- */
const btn = (v, n, s) => `<button type="button" data-v="${v}">${n}${s ? `<small>${s}</small>` : ''}</button>`, list = (id, o) => { $(id).innerHTML = Object.keys(o).map(k => btn(k, o[k].n, o[k].s)).join(''); };
list('#orgSeg', OP.ORG); list('#fltSeg', OP.FLT); list('#sitSeg', OP.SIT); list('#hazSeg', OP.HAZ); list('#pilSeg', OP.PIL); $('#bookSeg').innerHTML = Object.keys(OP.BOOK).map(k => btn(k, 'Part ' + k, OP.BOOK[k].n)).join(''); $('#ownSeg').innerHTML = OP.ALLAPP.map(k => btn(k, OP.APP[k][0], OP.APP[k][1])).join('');
$('#pilSeg').innerHTML = Object.keys(OP.PIL).map(k => btn(k, 'Without ' + OP.PIL[k].n.toLowerCase().replace('safety ', ''), OP.PIL[k].s)).join('') + `<button type="button" class="wide" data-v="">All four pillars</button>`;
const QZ = { i: 0, pick: '', right: 0, done: 0, sit: {} };
function omHtml() { const q = OP.OMQ[QZ.i], a = QZ.pick; return `<div class="card qz"><b>Question ${QZ.i + 1} of ${OP.OMQ.length}</b><p class="cs">${q.q}</p></div><div class="pick">${'ABCD'.split('').map(k => `<button type="button" data-qz="${k}" ${a ? 'disabled' : ''} class="${a && k === q.p ? 'ok' : a === k ? 'no' : ''}">Part ${k}<small>${OP.BOOK[k].n}</small></button>`).join('')}</div>` + (a ? note(a === q.p ? 'Right' : 'It is part ' + q.p, q.w, a === q.p ? C.green : C.red) + `<button type="button" class="btn wide" data-qz="next">${QZ.i === OP.OMQ.length - 1 ? 'Start again' : 'Next question'}</button>` : '') + `<p class="scrcap">${QZ.right} of ${QZ.done} right</p>`; }
function sitHtml() { const q = OP.SIT[S.sit], a = QZ.sit[S.sit]; return `<div class="card qz"><b>${q.n}: what do you do?</b></div><div class="evs">${q.a.map((x, i) => `<div class="pick" style="grid-template-columns:1fr;margin:0"><button type="button" data-sq="${i}" ${a !== undefined ? 'disabled' : ''} class="${a !== undefined && i === q.c ? 'ok' : a === i ? 'no' : ''}">${x}</button></div>`).join('')}</div>` + (a !== undefined ? note(a === q.c ? 'Right' : 'Not quite', q.w, a === q.c ? C.green : C.red) : ''); }
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('airline')) { const o = OP.ORG[S.org], f = OP.FLT[S.flt], r = OP.gates(S.flt, S.own); setHtml('#orgNote', note(OP.LEV[o.lev][0], o.txt, VC2[OP.LEV[o.lev][1]])); setHtml('#fltNote', note(r.stop < 0 ? 'The flight may go' : 'Stopped at gate ' + (r.stop + 1) + ': ' + OP.GATES[r.stop].toLowerCase(), (r.miss.length ? 'Missing: ' + r.miss.map(a => OP.APP[a][0]).join(', ') + '. ' : '') + f.why, r.stop < 0 ? C.green : C.red)); }
  if (on('manual')) setHtml('#omQuiz', omHtml());
  if (on('commander')) setHtml('#sitBox', S.mode === 'cmd' ? sitHtml() : '');
  if (on('safety')) {
    const e = OP.evAt(S.rep, S.t); setHtml('#repEv', OP.REP[S.rep].ev.map(([t, n, x], i) => `<button type="button" class="ev ${S.mode === 'rep' && i === e ? 'now' : ''}" data-ev="${t}"><span>day ${Math.floor(OP.dayAt(S.rep, t + 0.01))}</span><b>${n}</b><small>${x}</small></button>`).join(''));
    const r = OP.risk(S.haz, S.ms); setHtml('#msSeg', OP.HAZ[S.haz].m.map((m, i) => `<button type="button" data-ms="${i}" aria-pressed="${S.ms.includes(i)}">${m[0]}<small>${m[3]}</small></button>`).join('')); setHtml('#riskNote', note(r.c + ': ' + OP.ZONE[r.z][0].toLowerCase(), OP.ZONE[r.z][1] + '. Probability ' + OP.PROB[r.p].toLowerCase() + ', severity ' + OP.SEV[OP.SL[r.s]].toLowerCase() + '.', VC2[r.z]));
    setHtml('#pilNote', S.mode === 'sms' && S.pil ? note(OP.PIL[S.pil].n + ' is missing', { pol: 'Nobody has said what safety is worth and who answers for it. The rest has no direction.', rsk: 'Hazards are not found, or only after the accident.', ass: 'Measures are decided, but nobody knows whether they work.', pro: 'The experts know the risks, the people at work do not.' }[S.pil], C.red) : '');
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qz],[data-sq],[data-ev],[data-ms]'); if (!b) return; const d = b.dataset;
  if (d.qz === 'next') { QZ.i = (QZ.i + 1) % OP.OMQ.length; if (!QZ.i) QZ.right = QZ.done = 0; QZ.pick = ''; act('book:'); } else if (d.qz && !QZ.pick) { const q = OP.OMQ[QZ.i]; QZ.pick = d.qz; QZ.done++; if (q.p === d.qz) QZ.right++; act('ch:' + q.p + q.c); }
  else if (d.sq) QZ.sit[S.sit] = +d.sq; else if (d.ev !== undefined) { if (S.mode !== 'rep') act('rep:' + S.rep); act('t:' + d.ev); } else if (d.ms) act('ms:' + d.ms); changed();
});

/* ---------- Bedienung ---------- */
const segs = (sel, k) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => act(k + ':' + b.dataset.v)));
segs('#orgSeg', 'org'); segs('#fltSeg', 'flt'); segs('#ownSeg', 'own'); segs('#bookSeg', 'book'); segs('#sitSeg', 'sit'); segs('#capSeg', 'emg'); segs('#repSeg', 'rep'); segs('#hazSeg', 'haz'); segs('#pilSeg', 'pil');
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; syncUi(); lightMode(); shadowT = 0; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; storyE = -1; go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; runAll(S.t, null); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = Array.isArray(v) ? v.includes(b.dataset.v) : b.dataset.v === String(v); b.setAttribute('aria-pressed', String(on)); }), at = (m, v) => S.mode === m ? v : '-';
  pr('#orgSeg', at('org', S.org)); pr('#fltSeg', at('gate', S.flt)); pr('#ownSeg', S.own); pr('#bookSeg', at('om', S.book || '-')); pr('#sitSeg', at('cmd', S.sit)); pr('#capSeg', at('cap', S.emg)); pr('#repSeg', at('rep', S.rep)); pr('#hazSeg', at('risk', S.haz)); pr('#pilSeg', at('sms', S.pil));
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = !!S.night; const m = TMAX(), bar = m > 6; tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = bar ? '' : 'hidden'; stage.classList.toggle('notime', !bar);
  setOut('#hudT', HUDT[S.mode] || ''); changed();
}
const tTxt = () => S.mode === 'rep' ? 'day ' + Math.floor(OP.dayAt(S.rep, S.t)) : mmss(S.t);
$('#specs').innerHTML = [['90 / 60 days', 'application for the AOC / operations manual'], ['4 posts', 'nominated persons of an AOC holder'], ['24 months', 'normal oversight cycle, up to 36 or 48'], ['3 months', 'to correct a level 2 finding, at first'], ['72 hours', 'to report an occurrence'], ['30 days / 3 months', 'preliminary and final results'], ['27 000 kg', 'flight data monitoring above this mass'], ['20 people', 'more than that: normally a complex operator']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  const m = TMAX(), x0 = ACF.position.x, y0 = ACF.position.y; if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt);
  if (S.mode === 'rep' && S.view === 'story') { const e = OP.evAt(S.rep, S.t); if (e !== storyE) { const first = storyE < 0; storyE = e; if (!first) go('story'); } }
  if (S.mode === 'cap' && S.view === 'near') { const d = V(ACF.position.x - x0, ACF.position.y - y0, 0); if (d.lengthSq()) { camera.position.add(d); controls.target.add(d); if (tw) for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(d); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (isAir() && camera.position.y < 0.35) camera.position.y = 0.35;
  const near = isAir() ? clamp(camera.position.distanceTo(controls.target) * 0.02, 0.08, 1) : 0.2; if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
const MOVES = { cmd: 1, om: 1, risk: 1 };
function draw(now) { if (now > shadowT) { shadowT = now + (S.play || MOVES[S.mode] ? 90 : 500); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('org', 0, 'all', false);
const TABM = { airline: ['org', 'gate'], manual: ['om'], commander: ['cmd', 'cap'], safety: ['rep', 'risk', 'sms'] };
Rahmen.init({ onTab: n => { const same = S.tab === n; S.tab = n; const M = TABM[n]; if (M && !same && !M.includes(S.mode)) { Object.assign(S, DEFS()); setMode(M[0], 0, null, M[0] === 'rep'); } else if (n === 'lessons' && !same && curLes >= 0 && lessonItems[curLes].set.mode !== S.mode) setupLesson(curLes); changed(); syncUi(); }, onLayout: resize });
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.OPAPP_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: OPAPP.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.OPAPP = { S, OP, E, QZ, go, act, openLesson, camera, controls, setMode, LESSONS, lessonItems, renderer, scene, VIEWS, views, LB, camPose, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, null); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
