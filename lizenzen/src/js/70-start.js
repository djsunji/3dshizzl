// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; if (m === 'duty') setPlan(); S.play = !!play && TMAX() > 0;
  applyMode(); runAll(S.t, 0); buildViews(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); changed(); syncUi();
}
/* ---------- Kameras ---------- */
const VIEWS = {
  career: [['all', 'Whole career', 'All'], ['stop', 'This station', 'Station'], ['side', 'From the side', 'Side'], ['along', 'Along the line', 'Along'], ['top', 'From above', 'Above']],
  cards: [['all', 'All cards', 'All'], ['side', 'From the side', 'Side'], ['crew', 'Beside the pilot', 'Pilot']],
  lanes: [['all', 'All rows', 'All'], ['close', 'Closer', 'Closer'], ['along', 'Along the months', 'Along'], ['top', 'From above', 'Above']],
  hours: [['all', 'All tubes', 'All'], ['side', 'From the side', 'Side']],
  duty: [['all', 'Whole day', 'Day'], ['fly', 'With the aircraft', 'Aircraft'], ['top', 'From above', 'Above'], ['low', 'Close to the limit', 'Limit']],
  roster: [['all', 'All days', 'All'], ['side', 'Along the days', 'Along'], ['tubes', 'The tubes', 'Tubes'], ['top', 'From above', 'Above']],
};
const views = () => VIEWS[S.mode];
function buildViews() { const seg = $('#camSeg'), L = views(), k = S.mode; if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
// Bildausschnitt je Station: [x, y, z des Blickziels, Abstand]
const FRAME = [[-103.5, 1.7, 38, 17], [-93.5, 1.8, 38, 18], [-73.8, 1.9, 37, 21], [-54, 3.0, 34, 34], [-36, 2.5, 38, 24], [-5.5, 4.2, 31, 44], [61, 6.2, 28, 72], [103, 2.4, 38, 26], [119, 2.4, 39, 25], [137, 1.8, 37.5, 19]];
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.35 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) });
  if (S.mode === 'career') {
    if (id === 'all') return far(V(6, 0, 28), V(-128, 58, 172), Math.max(1, 1.5 / asp)); if (id === 'top') return { t: V(14, 0, 22), p: V(14, 215 * Math.max(1, 1.75 / asp), 23) };
    const a = LX.at(S.t), A = FRAME[a.i], B = FRAME[a.i + 1], q = A.map((v, i) => lerp(v, B[i], a.f)), t = V(q[0], q[1], q[2]), d = q[3]; if (id === 'along') return far(V(a.x + 14, 1.5, LZ - 3), V(a.x - 17, 8, LZ + 9)); if (id === 'side') return far(t, V(t.x + d * 0.78, t.y + d * 0.2, t.z + d * 0.55)); return far(t, V(t.x - d * 0.2, t.y + d * 0.23, t.z + d * 0.92)); }
  if (S.mode === 'cards') { if (id === 'side') return far(V(KX + 1, 1.8, KZ - 2), V(KX + 19, 5.5, KZ + 14)); if (id === 'crew') return far(V(KX + 5.5, 1.7, KZ), V(KX + 14.5, 2.6, KZ + 11)); return far(V(KX - 0.2, 3.9, KZ), V(KX - 1.5, 10.6, KZ + 24)); }
  if (S.mode === 'lanes') { if (id === 'close') { const x = clamp(NOW.position.x, -6, 4.5); return far(V(x, 0, 0), V(x - 1.5, 15, 13)); } if (id === 'along') return far(V(2, 0, 0), V(-24, 8.5, 9), Math.max(1, f * 0.9)); if (id === 'top') return { t: V(0, 0, 0), p: V(0, 60 / Math.min(asp, 2), 0.6) }; return far(V(0.3, 0, -0.9), V(-0.3, 31, 15), Math.max(1, 1.78 / asp)); }
  if (S.mode === 'hours') { if (id === 'side') return far(V(0, 2.7, 0), V(17, 7, 15)); return far(V(0.9, 3.5, 0), V(-0.3, 9.5, 25.5)); }
  if (S.mode === 'duty') { if (id === 'top') return { t: V(0, 0, 0), p: V(0, 38 * Math.max(1, 1.15 / asp), 0.6) }; if (id === 'low') { const p = polar(S.d.rep + PL.max, RARC, 0.8), o = polar(S.d.rep + PL.max, 1, 0); return far(p, p.clone().add(o.clone().multiplyScalar(9)).add(V(0, 6.5, 3))); } if (id === 'fly') { const p = MINI.position.clone(), o = V(p.x, 0, p.z).normalize(); return far(p.clone().add(V(0, 0.4, 0)), p.clone().add(o.multiplyScalar(8.5)).add(V(0, 5, 2.5))); } return far(V(1.7, 0, 0.6), V(0.7, 31, 25), Math.max(1, 1.42 / asp)); }
  if (id === 'side') { const x = S.yr ? 0 : RX(rosDay(S.t)); return far(V(clamp(x - 3, -10, 10), 1.5, 1.5), V(clamp(x - 3, -10, 10) - 17, 8, 15)); } if (id === 'tubes') return far(V(1.4, 6, -3), V(0.4, 12.5, 19)); if (id === 'top') return { t: V(0, 0, 0.8), p: V(0, 58 / Math.min(asp, 1.8), 1.4) }; return far(V(0.6, 4.6, 0), V(-1.5, 19, 32), Math.max(1, 1.72 / asp));
}
let tw = null, lastMode = ''; const FOLLOW = () => S.mode === 'career' && ['stop', 'side', 'along'].includes(S.view) || S.mode === 'duty' && S.view === 'fly' || S.mode === 'lanes' && S.view === 'close' || S.mode === 'roster' && S.view === 'side' && !S.yr;
let fP = null;
function go(id, instant) {
  S.view = id; lightMode(); shadowT = 0;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = 36; camera.updateProjectionMatrix(); controls.maxDistance = isApr() ? 480 : 90; controls.minDistance = 1.5; controls.maxPolarAngle = Math.PI * 0.492; fP = c;
  if (instant || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p.clone(), t1: c.t.clone(), s: performance.now(), d: 1100 };
  lastMode = S.mode; if (LES) LES.refresh(); changed();
}
/* ---------- Beschriftungen ---------- */
const md = m => S.mode === m;
LX.STOPS.forEach((s, i) => label(s.t, 'age ' + s.age, SGC[s.id], () => V(SIGN[i].position.x, SIGN[i].userData.h + 0.3, SIGN[i].position.z), () => md('career') && (S.view === 'all' || S.view === 'top') && i !== LX.at(S.t).near, i % 2 ? 4 : 3));
const AGE = label('Age 16', '', '#e0a400', () => V(PIN.position.x, 4.6, LZ), () => md('career'), 1);
KEYS.forEach(k => label(LX.CARD[k][0], phone() ? '' : LX.CARD[k][1], KC[k], () => { const c = CARDG[k], a = -c.p.rotation.x; return V(c.g.position.x, Math.cos(a) * KH + 0.12, c.g.position.z - Math.sin(a) * KH); }, () => md('cards') && !phone(), 2));
const LNL = [0, 1, 2, 3, 4, 5].map(i => label('Row', '', C.grey, () => { const r = LAN.rows && LAN.rows[i]; return V(lx(r ? r.seg[0][1] : 0) - 1, 0.7, LAN.rz ? LAN.rz(i) : 0); }, () => md('lanes') && !!(LAN.rows && LAN.rows[i]) && S.lane === 'med', 2)); const NOWL = label('Today', '', '#e0a400', () => V(NOW.position.x, 1.75, -BD / 2 + 0.6), () => md('lanes'), 1);
LX.NEED.forEach(([k, n, l], i) => label(n, 'needs ' + fmt(l), C.blue, () => V(HT[i].g.position.x, TH + 0.2, 0), () => md('hours') && !phone(), 2));
const dl = (n, s, c, m, show, pr, r, y) => label(n, s, c, () => polar(m(), r || RARC, y || 0.6), () => md('duty') && show(), pr);
const L_REP = dl('Report', '', C.blue, () => S.d.rep, () => true, 2, 11.2), L_MAX = dl('Limit', '', C.red, () => S.d.rep + PL.max, () => true, 1, 0, 2.8), L_DISC = dl('Discretion ends', '', C.amber, () => S.d.rep + PL.max + PL.disc, () => PL.fdp > PL.max, 3, 0, 2.8), L_END = dl('End of FDP', '', C.dark, () => PL.end, () => dutyM(S.t) >= PL.end - 2, 3, 8.4), L_OFF = dl('End of duty', '', C.grey, () => PL.off, () => dutyM(S.t) >= PL.off, 4, 6.2), L_REST = dl('Rest', '', C.teal, () => (PL.off + Math.min(PL.next, Math.max(PL.off, dutyM(S.t)))) / 2, () => dutyM(S.t) > PL.off + 60, 2, 6.5, 0.5), L_SBY = dl('Standby', '', '#b98a10', () => (S.d.sby + Math.min(S.d.rep, dutyM(S.t))) / 2, () => !!S.d.sby, 2, 11);
FRM.forEach((q, i) => label(q.n + ' days', '', ['#f2a516', '#0f8f86', '#1d6fe0'][i], () => V(q.g.position.x - q.g.scale.x / 2 + 0.6 + i * 0.4, q.h + 0.1, RZ), () => md('roster') && !S.yr, 2));
label('Calendar year', 'stands still', '#f2a516', () => V(FRM[0].g.position.x, 4.7, RZ), () => md('roster') && !!S.yr, 2); label('12 months', 'rolls along', '#0f8f86', () => V(FRM[1].g.position.x, 5.4, RZ), () => md('roster') && !!S.yr, 1);
function dynLabels() {
  if (md('career')) { const a = LX.at(S.t); setLabel(AGE, 'Age ' + Math.floor(a.age + 1e-6), LX.STOPS[a.near].t); }
  if (md('lanes') && LAN.rows) { LAN.rows.forEach((r, i) => setLabel(LNL[i], r.n, 'valid ' + r.seg[0][1] + ' months', r.c)); const m = Math.round(laneM(S.t)); setLabel(NOWL, m ? 'Month ' + m : 'Today', ''); }
  if (md('duty')) { setLabel(L_REP, 'Report', clk(S.d.rep)); setLabel(L_MAX, 'Limit', clk(S.d.rep + PL.max) + ', FDP ' + hm(PL.max)); setLabel(L_DISC, 'Discretion ends', clk(S.d.rep + PL.max + PL.disc)); setLabel(L_END, 'End of FDP', clk(PL.end) + ', FDP ' + hm(PL.fdp)); setLabel(L_OFF, 'End of duty', clk(PL.off)); setLabel(L_REST, 'Rest', hm(PL.rest) + ' until ' + clk(PL.next)); setLabel(L_SBY, 'Standby', hm(S.d.rep - S.d.sby)); }
}
/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const laneAt = (r, m) => { for (const [a, b, t] of r.seg) if (m < b && m >= a) return t === 'gap' ? null : b - m; return null; };
function hudHtml() {
  const p = phone();
  if (md('career')) { const a = LX.at(S.t), s = LX.STOPS[LX.stopNow(S.t)]; return row('Age', Math.floor(a.age + 1e-6)) + row('Hours', fmt(a.h)) + row('Licence', s.lic, 'ok') + (p ? '' : row('Medical', s.med)); }
  if (md('cards')) { const b = LX.check(pilot(), S.flt); return p ? '' : KEYS.map(k => row(LX.CARD[k][0], k in b ? 'not ok' : 'ok', k in b ? 'bad' : 'ok')).join(''); }
  if (md('lanes')) { const m = laneM(S.t); return (LAN.rows || []).filter(r => !p || S.lane !== 'year' || laneAt(r, m) === null || r.k === 'med' || r.k === 'opc').map(r => { const q = laneAt(r, m); return row(r.n, q === null ? 'not valid' : q > 24 ? Math.floor(q) + ' months' : q.toFixed(q < 3 ? 1 : 0) + ' months', q === null ? 'bad' : 'ok'); }).join(''); }
  if (md('hours')) { const b = LX.build(hrM(S.t)); return LX.NEED.slice(0, p ? 2 : 6).map(([k, n, l]) => row(n, fmt(Math.floor(b[k] + 1e-6)) + ' / ' + fmt(l), b[k] >= l ? 'ok' : '')).join(''); }
  if (md('duty')) { const m = dutyM(S.t), f = clamp(m - S.d.rep, 0, PL.fdp); return row('Time', clk(m)) + row('FDP', hm(f), f > PL.max ? 'bad' : 'ok') + row('Maximum', hm(PL.max)) + (p ? '' : row('Sectors', S.d.sec) + row('Rest after it', hm(PL.rest))); }
  const d = rosDay(S.t); if (S.yr) { const s = LX.ysum(LX.YEAR[S.yr][2], d); return row('Calendar year', s.cal + ' / 900', s.cal > 900 ? 'bad' : 'ok') + row('12 months', fmt(s.roll) + ' / 1,000', s.roll > 1000 ? 'bad' : 'ok'); }
  const s = LX.sums(roster(), d); return [['Duty, 7 days', 'd7'], ['Duty, 14 days', 'd14'], ['Duty, 28 days', 'd28'], ['Flight, 28 days', 'b28']].filter(([, k]) => !p || k === 'd7' || k === 'd14' || s[k] > LX.LIM[k]).map(([n, k]) => row(n, s[k] + ' / ' + LX.LIM[k], s[k] > LX.LIM[k] ? 'bad' : 'ok')).join('');
}
function callNow() {
  const hide = S.tab === 'practice' && !QZ.pick; if (hide) return ['', ''];
  if (md('career')) return [LX.STOPS[LX.stopNow(S.t)].may, LX.at(S.t).age >= 65 ? 'red' : LX.at(S.t).age >= 60 ? 'amber' : 'blue'];
  if (md('cards')) { const b = Object.keys(LX.check(pilot(), S.flt)).length; return [b ? 'This pilot stays on the ground' : 'This pilot may fly', b ? 'red' : 'green']; }
  if (md('lanes')) { const m = laneM(S.t), n = (LAN.rows || []).filter(r => laneAt(r, m) === null); return S.lane === 'year' ? n.length ? [n[0].n + ' expired: no airline flying', 'red'] : ['Everything valid', 'green'] : n.length === (LAN.rows || []).length ? ['All expired', 'red'] : n.length ? ['Expired: ' + n.map(r => r.n).join(', '), 'amber'] : ['All valid', 'green']; }
  if (md('hours')) { const m = hrM(S.t), b = LX.build(m), n = LX.NEED.filter(([k, , l]) => b[k] >= l).length; return [n === 6 ? 'ATPL possible after ' + Math.ceil(LX.doneAt('tot')) + ' months' : 'Month ' + Math.floor(m) + ': ' + n + ' of 6 full', n === 6 ? 'green' : 'blue']; }
  if (md('duty')) { const m = dutyM(S.t); if (m < S.d.rep) return ['On standby', 'amber']; if (PL.planned > PL.max || PL.d.crew > 2 && PL.d.sec > 3) return ['This plan is not allowed', 'red']; if (m >= PL.next - 1) return ['Rested: the next duty may start', 'green']; if (m >= PL.off) return ['Rest', 'green']; if (m >= PL.end) return [PL.v === 'no' ? 'Beyond every limit' : PL.v === 'disc' ? 'Finished with discretion' : 'FDP finished within the limit', LX.VERD[PL.v][1]]; const f = m - S.d.rep; return f > PL.max + PL.disc ? ['Beyond every limit', 'red'] : f > PL.max ? ['Commander’s discretion', 'amber'] : ['Within the limit', 'blue']; }
  const d = rosDay(S.t); if (S.yr) { const s = LX.ysum(LX.YEAR[S.yr][2], d); return s.cal > 900 ? ['Calendar year above 900 hours', 'red'] : s.roll > 1000 ? ['12 months above 1,000 hours', 'red'] : [(d < 12 ? 'Year 1' : 'Year 2') + ': within the limits', 'green']; }
  const s = LX.sums(roster(), d), o = Object.keys(s).filter(k => s[k] > LX.LIM[k])[0]; return o ? ['Day ' + (d + 1) + ': ' + { d7: '7 days above 60 hours', d14: '14 days above 110 hours', d28: '28 days above 190 hours', b28: 'flight time above 100 hours' }[o], 'red'] : ['Day ' + (d + 1) + ': within the limits', 'green'];
}
function updCall() { const [t, c] = callNow(), h = t ? `<b>${t}</b>` : ''; if (callEl._h !== h + c) { callEl._h = h + c; callEl.innerHTML = h; callEl.className = h ? 'on ' + c : ''; } }
/* ---------- Reiter ---------- */
const btn = (v, a, b) => `<button type="button" data-v="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`;
$('#stopSeg').innerHTML = LX.STOPS.map((s, i) => btn(i, s.t, 'age ' + s.age + ', ' + fmt(s.h) + ' h')).join('');
$('#pilSeg').innerHTML = Object.keys(LX.PIL).map(k => btn(k, LX.PIL[k][0], LX.PIL[k][1])).join(''); $('#fltSeg').innerHTML = Object.keys(LX.FLT).map(k => btn(k, LX.FLT[k][0], LX.FLT[k][1])).join('');
$('#dutySeg').innerHTML = Object.keys(LX.DUTY).map(k => btn(k, LX.DUTY[k][0], LX.DUTY[k][1])).join(''); $('#rosSeg').innerHTML = Object.keys(LX.ROST).map(k => btn(k, LX.ROST[k][0], LX.ROST[k][1])).join(''); $('#yrSeg').innerHTML = Object.keys(LX.YEAR).map(k => btn(k, LX.YEAR[k][0], LX.YEAR[k][1])).join('');
const why = L => '<ul class="why">' + L.map(([t, c]) => `<li style="--c:${c}">${t}</li>`).join('') + '</ul>';
const cardBox = () => { const b = LX.check(pilot(), S.flt), k = Object.keys(b); return note(k.length ? 'Not allowed' : 'Allowed', k.length ? LX.FLT[S.flt][0] + ': ' + (k.length === 1 ? 'one card falls.' : k.length + ' cards fall.') : LX.FLT[S.flt][0] + ': everything fits.', k.length ? C.red : C.green) + why(k.length ? k.map(q => [b[q], C.red]) : [['Licence, rating, medical, recent flying, age and fitness are in order', C.green]]); };
const planBox = P => { const c = { ok: C.green, disc: C.amber, no: C.red }[P.v], late = P.fdp > P.planned; return `<div class="big">${box3(hm(P.fdp), late ? 'FDP with the delay' : 'FDP', P.fdp > P.max)}${box3(hm(P.max), 'maximum')}${box3(hm(P.rest), 'rest after it')}</div>` + note(LX.VERD[P.v][0], P.v === 'ok' ? hm(P.max - P.fdp) + ' left up to the limit.' : P.v === 'disc' ? hm(P.over) + ' beyond the limit. Possible only because the delay was not foreseen' + (P.over > 60 ? '. The authority gets a copy of the report.' : '.') : P.planned > P.max ? 'The plan itself is ' + hm(P.planned - P.max) + ' too long. Discretion does not help here.' : P.over > P.disc ? hm(P.over) + ' beyond the limit, more than discretion allows.' : 'This combination is not allowed.', c) + why(P.why.map(([t, m], i) => [t + ': <b>' + (i && m > 0 ? '+' : '') + (m ? hm(m) : 'no effect') + '</b>', m < 0 ? C.red : i ? C.teal : C.blue])); };
const DS = { rep: ['#dRep', v => clk(v)], sec: ['#dSec', v => v], blk: ['#dBlk', v => hm(v)], ta: ['#dTa', v => hm(v)], delay: ['#dDel', v => v ? '+' + hm(v) : 'none'] };
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 220 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('career')) { const s = LX.STOPS[LX.stopNow(S.t)]; setHtml('#carNote', md('career') ? note(/^Age/.test(s.t) ? s.t : s.t + ', age ' + s.age, s.may + '. Medical: ' + s.med + '.', SGC[s.id]) : ''); }
  if (on('valid')) { setHtml('#cardBox', md('cards') ? cardBox() : ''); setOut('#ageOut', S.age + ' years'); const sp = S.sp; setHtml('#medBig', box3(LX.c1(S.age, sp) + ' mo', 'class 1') + box3(LX.c2(S.age) + ' mo', 'class 2') + box3(LX.lapl(S.age) + ' mo', 'LAPL')); if (document.activeElement !== $('#ageSl')) $('#ageSl').value = S.age; }
  if (on('duty')) { for (const k in DS) { const e = $(DS[k][0]); if (document.activeElement !== e) e.value = S.d[k]; setOut(DS[k][0] + 'O', String(DS[k][1](S.d[k]))); } $('#dTaRow').hidden = S.d.sec < 2; $('#facBox').hidden = S.d.crew < 3; setHtml('#dutyBox', planBox(LX.plan(S.d))); setHtml('#rosNote', md('roster') ? (() => { const [t, c] = callNow(); return note(t, S.yr ? '900 hours in the calendar year and 1,000 in 12 consecutive months.' : 'Limits: 60, 110 and 190 hours of duty, 100 hours of flight time.', C[c] || C.blue); })() : ''); }
  if (on('practice')) setHtml('#quiz', quizHtml());
}
/* ---------- Übung ---------- */
const QZ = { i: 0, pick: '', right: 0, done: 0 };
function quizHtml() {
  const c = LX.CASES[QZ.i], r = LX.answer(c), a = QZ.pick, O = c.p ? [['ok', 'May fly'], ['no', 'Must not fly']] : [['ok', 'Within the limit'], ['disc', 'With discretion'], ['no', 'Not allowed']], nm = k => O.find(o => o[0] === k)[1], d = c.d && Object.assign({}, LX.D0, c.d);
  const facts = c.p ? why([[LX.PIL[c.p][0] + ', ' + LX.PIL[c.p][1], C.blue], [LX.FLT[c.f][0] + ': ' + LX.FLT[c.f][1], C.blue]]) : `<div class="big">${box3(clk(d.rep), 'report')}${box3(d.sec, d.sec > 1 ? 'sectors' : 'sector')}${box3(hm(LX.plan(d).fdp), 'FDP')}</div>`;
  return `<div class="card qz"><b>Situation ${QZ.i + 1} of ${LX.CASES.length}</b><p class="cs">${c.t}</p></div>${facts}<div class="pick ${c.p ? '' : 'three'}">${O.map(([k, n]) => `<button type="button" data-qz="${k}" ${a ? 'disabled' : ''} class="${a && k === r ? 'ok' : a === k ? 'no' : ''}">${n}</button>`).join('')}</div>` + (a ? note(a === r ? 'Right' : 'Not quite', a === r ? nm(r) + ' is correct.' : 'The answer is: ' + nm(r) + '.', a === r ? C.green : C.red) + (c.p ? cardBox() : planBox(LX.plan(d))) + `<button type="button" class="btn wide" data-qz="next">${QZ.i === LX.CASES.length - 1 ? 'Start again' : 'Next situation'}</button>` : '') + `<p class="scrcap">${QZ.right} of ${QZ.done} right</p>`;
}
// Vor der Antwort stehen alle Karten, und die Uhr steht beim Melden: das Bild verrät nichts
function openCase() { const c = LX.CASES[QZ.i]; Object.assign(S, DEFS()); if (c.p) { S.pil = c.p; S.flt = c.f; setMode('cards', 0, 'all', false); } else { S.d = Object.assign({}, LX.D0, c.d); setMode('duty', 0, 'all', false); } }
document.addEventListener('click', e => { const b = e.target.closest('[data-qz]'); if (!b) return; const v = b.dataset.qz; if (v === 'next') { QZ.i = (QZ.i + 1) % LX.CASES.length; if (!QZ.i) QZ.right = QZ.done = 0; QZ.pick = ''; openCase(); } else if (!QZ.pick) { QZ.pick = v; QZ.done++; const c = LX.CASES[QZ.i]; if (LX.answer(c) === v) QZ.right++; S.t = 0; S.play = TMAX() > 0; syncUi(); } changed(); });
/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
for (const [a, k] of [['#stopSeg', 'stop'], ['#pilSeg', 'pil'], ['#fltSeg', 'flt'], ['#laneSeg', 'lane'], ['#spSeg', 'sp'], ['#skipSeg', 'skip'], ['#dutySeg', 'duty'], ['#rosSeg', 'ros'], ['#yrSeg', 'yr']]) segs(a, v => act(k + ':' + v));
segs('#crewSeg', v => act('d:crew=' + v)); segs('#facSeg2', v => act('d:fac=' + v)); segs('#awaySeg', v => act('d:away=' + v)); segs('#extSeg', v => act('d:ext=' + v));
$('#runBtn').addEventListener('click', () => { if (!md('career')) setMode('career', 0, 'stop', true); else act('run:0'); }); $('#hrsBtn').addEventListener('click', () => act('hours:1'));
$('#ageSl').addEventListener('input', e => act('age:' + e.target.value)); for (const k in DS) $(DS[k][0]).addEventListener('input', e => { act('d:' + k + '=' + e.target.value); lastPanel = 0; });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))), ln = md('lanes'), du = md('duty'), ro = md('roster');
  pr('#stopSeg', md('career') ? LX.stopNow(S.t) : '-'); pr('#pilSeg', md('cards') ? S.pil : '-'); pr('#fltSeg', md('cards') ? S.flt : '-'); pr('#laneSeg', ln ? S.lane : '-'); pr('#spSeg', S.sp); pr('#skipSeg', ln && S.lane === 'year' ? S.skip || '0' : '-'); pr('#dutySeg', du ? Object.keys(LX.DUTY).find(isDuty) || '-' : '-'); pr('#crewSeg', S.d.crew); pr('#facSeg2', S.d.fac); pr('#awaySeg', S.d.away); pr('#extSeg', S.d.ext); pr('#rosSeg', ro && !S.yr ? S.ros : '-'); pr('#yrSeg', ro ? S.yr : '-');
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; const m = TMAX(); tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = m ? '' : 'hidden'; stage.classList.toggle('notime', !m);
  setOut('#hudT', { career: 'The pilot today', cards: LX.FLT[S.flt][0], lanes: S.lane === 'year' ? 'Still valid for' : 'Valid for', hours: 'Hours for the ATPL', duty: 'Flight duty', roster: S.yr ? 'Flight time' : 'Last days' }[S.mode]); changed();
}
const tTxt = () => md('career') ? 'age ' + Math.floor(LX.at(S.t).age + 1e-6) : md('duty') ? clk(dutyM(S.t)) : md('lanes') ? 'mo ' + Math.round(laneM(S.t)) : md('hours') ? 'mo ' + Math.floor(hrM(S.t)) : md('roster') ? (S.yr ? 'mo ' : 'day ') + (rosDay(S.t) + 1) : S.t.toFixed(0) + ' s';
$('#specs').innerHTML = [['16 / 17 / 18 / 21', 'first solo, PPL, CPL and MPL, ATPL'], ['1,500 h', 'for the ATPL(A), 500 of them multi-pilot'], ['12 or 6 months', 'class 1 medical'], ['3 in 90 days', 'take-offs, approaches and landings'], ['13 h', 'longest basic FDP'], ['+2 h', 'commander’s discretion, +3 h augmented'], ['12 h / 10 h', 'minimum rest at home / away'], ['60 / 110 / 190 h', 'duty in 7, 14 and 28 days'], ['100 / 900 / 1,000 h', 'flight time in 28 days, calendar year, 12 months']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  const m = TMAX(); if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt);
  // Mitgehende Ansichten: die Verschiebung der Wunschkamera auf die Kamera übertragen, eigenes Drehen bleibt erhalten
  if (FOLLOW()) { const c = camPose(S.view); if (fP) { const dp = c.p.clone().sub(fP.p), dt2 = c.t.clone().sub(fP.t); if (dp.lengthSq() + dt2.lengthSq() > 1e-10) { if (tw) { tw.p1.add(dp); tw.t1.add(dt2); } else { camera.position.add(dp); controls.target.add(dt2); } } } fP = c; } if (md('career')) sunNow();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (isApr() && camera.position.y < 0.4) camera.position.y = 0.4;
  const near = clamp(camera.position.distanceTo(controls.target) * 0.02, 0.08, 2); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 500); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (md('career')) { const k = String(LX.stopNow(S.t)); $$('#stopSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === k))); } }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }
/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('career', 0, 'all', false);
const TABM = { career: ['career'], valid: ['cards', 'lanes'], duty: ['duty', 'roster'] };
Rahmen.init({ onTab: n => { const same = S.tab === n, was = S.tab; S.tab = n; if (n === 'lessons' && was === 'practice' && curLes >= 0) setupLesson(curLes); const m = TABM[n]; if (n === 'practice') { if (!same) openCase(); } else if (m && !m.includes(S.mode) && !same && !(n === 'career' && md('hours'))) { Object.assign(S, DEFS()); setMode(m[0], 0, null, m[0] !== 'cards'); } changed(); }, onLayout: resize });
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.LICAPP_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: LICAPP.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.LICAPP = { S, LX, QZ, go, act, openLesson, camera, controls, setMode, LESSONS, lessonItems, renderer, scene, VIEWS, views, LB, SPOT, FLEET, isActive, callNow, get PL() { return PL; }, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, 0); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; controls.update(); } shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
