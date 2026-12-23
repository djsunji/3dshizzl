// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  flight: [['tanks', 'Tanks', 'Tanks'], ['engine', 'Pylon', 'Pylon'], ['wing', 'Wing', 'Wing'], ['top', 'Above', 'Above'], ['behind', 'Behind', 'Behind'], ['winL', 'Window L', 'Win L'], ['winR', 'Window R', 'Win R']],
  balance: [['behind', 'From behind', 'Behind'], ['tanks', 'Tanks', 'Tanks']],
  atlantic: [['map', 'Whole route', 'Route'], ['chase', 'The leak', 'Leak'], ['lajes', 'Lajes', 'Lajes']],
};
const isWin = v => v === 'winL' || v === 'winR', glass = v => v === 'tanks' || v === 'top' || v === 'engine' || v === 'wing' || S.mode === 'balance';
let tw = null; controls.addEventListener('start', () => { tw = null; });
function camPose(id) {
  const as = camera.aspect, f = Math.max(phone() ? 1.12 : 1, 1.4 / Math.max(0.5, as)), sd = S.mode === 'flight' && F.side && !S.pr ? 1 : -1;
  if (S.mode === 'atlantic') { if (id === 'chase') return { t: mp(41.6, -25.2, 1.2), p: mp(41.6 - 14 * f, -20.5, 10 * f) }; if (id === 'lajes') return { t: mp(39.7, -24.6, 0.5), p: mp(39.7 - 6.6 * f, -23.2, 4.6 * f) }; return { t: mp(41.6, -27.5, 0.6), p: mp(41.6 - 22 * f, -27.5, 28 * f) }; }
  if (S.mode === 'balance') return id === 'tanks' ? { t: V(-1, 0, 0), p: V(-23 * f, 27 * f, 0.01) } : { t: V(-2, 0.4, 0), p: V(-42 * f, 9 * f, 0) };
  if (id === 'engine') { const e = P(XE + 2.6, YE + 0.3, sd * ZE); return { t: e, p: e.clone().add(V(-7.5 * f, 3.4 * f, sd * 8.6 * f)) }; }
  if (id === 'wing') { const e = P(20.8, 2.9, sd * 8.2); return { t: e, p: e.clone().add(V(-14 * f, 7.5 * f, sd * 9 * f)) }; }
  if (id === 'top') return { t: V(-0.5, 0, 0), p: V(-7 * f, 38 * f, 0.01) };
  if (id === 'behind') return { t: V(-9, -1.5, sd * 2), p: V(-52 * f, 10 * f, sd * 15) };
  if (isWin(id)) { const s = id === 'winL' ? -1 : 1; return { t: P(22.3, 1.7, s * 7.2), p: P(28.2, 4.2, s * 2.3), fov: as < 1 ? 62 : 50, fix: 1 }; }
  return { t: V(0.6, -0.4, 0), p: V(-20 * f, 21 * f, sd * 13 * f) };
}
function go(id, instant) {
  const L = VIEWS[S.mode]; if (!L.some(v => v[0] === id)) id = L[0][0]; const old = S.view; S.view = id; buildViews(); const c = camPose(id), at = S.mode === 'atlantic', far = at + '' + isWin(id), jump = go.k !== far; go.k = far;
  controls.minDistance = at ? 3 : isWin(id) ? 0.1 : 6; controls.maxDistance = at ? 60 : 220; controls.maxPolarAngle = at ? Math.PI * 0.48 : Math.PI * 0.92; controls.enabled = !isWin(id); go.f = c.fov || 38; $('#win').hidden = !isWin(id); $('#win').dataset.s = id;
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = go.f; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; uiDirty = true;
}
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && seg.scrollWidth > seg.clientWidth) seg.scrollLeft = b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2; }); }
function setMode(m, view) { S.mode = m; go(view || VIEWS[m][0][0]); syncUi(); }

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), wp = p => lp.copy(p).applyMatrix4(ACG.matrixWorld), inF = () => S.mode === 'flight', see = () => inF() && !isWin(S.view), inB = () => S.mode === 'balance', inA = () => S.mode === 'atlantic';
const TP = [0, 1].map(i => E.wm(E.W[i ? 1 : -1], 9.2, 0.35).sub(REF).add(V(0, 0.5, 0))), EP = [0, 1].map(i => P(XE - 1.0, YE + 1.25, (i ? 1 : -1) * ZE));
const spray = () => inF() && (!S.pr || S.pr === 2 || isWin(S.view));
const lbT = [0, 1].map(i => label(i ? 'Right tank' : 'Left tank', '', '#ffa21a', () => wp(TP[i]), () => see() && S.view !== 'behind' && (S.view !== 'engine' || i === F.side) && (S.view !== 'wing' || i === F.side), 2));
const lbC = label('Centre tank', '', '#ffa21a', () => wp(P(18.2, 3.1, 0)), () => see() && glass(S.view) && F.C > 1 && S.view !== 'engine' && S.view !== 'wing', 3);
const lbX = label('Crossfeed', '', '#36d0ff', () => wp(XV0).add(V(0, 0.5, 0)), () => see() && glass(S.view) && S.view !== 'engine' && S.view !== 'wing', 3);
const lbL = label('Leak', '', '#ff3b4e', () => wp(leakPt(F)), () => inF() && spray() && S.pr !== 1 && FL.CASES[F.case].leak && (!isWin(S.view) || (S.view === 'winR') === !!F.side) && (F.leak > 1 || F.t > 0), 1);
const lbE = [0, 1].map(i => label('Engine ' + (i + 1), '', '#8796ab', () => wp(EP[i]), () => see() && S.view !== 'wing' && (!F.eng[i] || F.case === 'burn'), 2));
const lbW = [0, 1].map(i => label('Fuel weight, ' + SIDE[i], '', '#ff9f1a', () => lp.setFromMatrixPosition(wA[i].matrixWorld).add(V(0, 0.6, 0)), () => inB() && wA[i].visible, 1));
const lbR = label('Aileron force', '', '#36d0ff', () => { const a = aA[(S.L > S.R) ? 0 : 1]; return lp.setFromMatrixPosition(a.matrixWorld).add(V(0, 0.4 + 0.5, 0)); }, () => inB() && aA[0].visible, 2);
const lb236 = label('Flight 236', '', '#0b2350', () => lp.copy(PIN.position).add(V(0, 1.3 * PIN.scale.x, 0)), () => inA(), 1), lbLaj = label('Lajes', '', '#16a34a', () => lp.copy(LAJ), () => inA(), 2), lbMis = label('Fuel missing', '', '#ef3348', () => { const m = FL.at(Math.max(38, S.tA - 12)); return lp.copy(mp(m.la, m.lo, 0.02 + (m.fob + m.plan) / 2 * FH)); }, () => inA() && A.lost > 3, 3);
label('Lisbon', 'planned destination', '#1d6fe0', () => lp.copy(mp(LIS[0], LIS[1])), () => inA(), 4);

/* ---------- Werte, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a, hid = () => S.pr === 1;
const mis = () => Math.abs(F.miss) < 15 ? 0 : F.miss, destD = () => Math.max(0, TRIPD() - F.x), TRIPD = () => FL.TRIP.dest;
function hudHtml() {
  if (inA()) return row(kurz('Fuel on board', 'On board'), f1(A.fob) + ' t', A.fob < 5 ? 'bad' : 'ok') + row(kurz('Without a leak', 'Plan'), f1(A.plan) + ' t', '', 1) + row(kurz('Fuel missing', 'Missing'), f1(A.lost) + ' t', A.lost > 0.5 ? 'bad' : 'ok') + row(kurz('Distance to Lajes', 'Lajes'), fmt(A.d) + ' NM');
  if (inB()) return row(kurz('Difference', 'Diff.'), kg(Math.abs(S.L - S.R)), Math.abs(S.L - S.R) >= 1500 ? 'bad' : 'ok') + row('Speed', S.kt + ' kt') + row(kurz('Roll control needed', 'Roll'), S.hands ? fmt(Math.min(100, Math.abs(RB ? RB.use : 0) * 100)) + ' %' : 'hands off', RB && Math.abs(RB.use) > 0.5 ? 'bad' : 'ok') + row('Bank', fmt(Math.abs(bank)) + '°', Math.abs(bank) > 5 ? 'bad' : 'ok', 1);
  if (S.rc && !S.pr) { const d = F.leak > 1 ? F.side : -1, r = q => { const x = FL.reach(F, q, d); return [x.left < 0 ? kg(-x.left) + ' short' : kg(x.left) + ' left', x.left < FL.AC.frf ? 'bad' : 'good']; }, a = r(F.rem), b = r(FL.altD(F)); return row(kurz('Counting', 'Count'), d < 0 ? 'both tanks' : SIDE[1 - d] + ' tank only') + (F.div ? '' : row(kurz('Destination', 'Dest.'), ...a)) + row(kurz('Nearest airport', 'Nearest'), ...b); } if (hid() && !S.seen.fc) return row(kurz('Fuel check', 'Check'), 'not done'); return row('At departure', kg(F.dep), '', 1) + row(kurz('On board + used', 'Sum'), kg(F.sum), '', 1) + row(kurz('Missing', 'Missing'), kg(mis()), Math.abs(mis()) > 150 ? 'bad' : 'ok') + (phone() ? row('Flow L · R', fmt(F.ff[0]) + ' · ' + fmt(F.ff[1]), Math.abs(F.ff[0] - F.ff[1]) > 700 && F.eng[0] && F.eng[1] ? 'bad' : 'ok') : '');
}
const callEl = $('#call'); function updCall() {
  let c = null; if (inF()) {
    if (F.done === 'ditch') c = ['red', 'Out of fuel', 'Out of fuel: ditching']; else if (F.done) c = [F.real < FL.AC.frf ? 'red' : 'green', 'Landed', 'Landed with ' + kg(F.real)]; else if (!F.eng[0] && !F.eng[1]) c = ['red', 'Both engines out', 'No engines, gliding from ' + fmt(F.alt / 100) + '00 ft'];
    else if (F.fo) c = ['red', 'Engine out', 'Engine out: no fuel in its line']; else if (Math.min(...F.ind) < FL.AC.low) c = ['amber', 'Wing tank', 'Wing tank low level']; else if (Math.abs(F.imb) >= FL.AC.adv) c = ['amber', 'Advisory', 'Fuel imbalance ' + kg(Math.abs(F.imb))]; else if (!hid() && Math.abs(F.miss) > 300) c = ['red', 'Fuel check', kg(F.miss) + ' of fuel missing']; else if (!hid() && F.xf) c = ['blue', 'Crossfeed', 'Crossfeed open']; }
  if (inA()) { let e = null; for (const q of AP.ev) if (q[0] <= S.tA + 0.01) e = q; c = e ? [e[0] >= 165 ? 'green' : e[0] >= 133 ? 'red' : e[0] >= 93 ? 'amber' : 'blue', FL.utc(e[0]), e[1]] : ['blue', FL.utc(S.tA), 'Cruise, FL 390']; }
  if (inB() && RB) { const u = Math.abs(RB.use); c = !S.hands ? (Math.abs(bank) > 1 ? ['red', 'Hands off', 'Rolling to the heavy side'] : null) : u > 1 ? ['red', 'Controls', 'Full aileron is not enough'] : u > 0.3 ? ['amber', 'Controls', 'Little roll control left for gusts'] : null; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
function drawCards() {
  const c = $('#hudCv'); c.hidden = inB(); if (inF()) drawEcam(c, F, phone()); else if (inA()) { if (c.height !== 330) { c.width = 480; c.height = 330; } chartAt(c, true); }
  const vis = n => { const e = $(`[data-panel=${n}]`); return !e.hidden && e.offsetWidth; }; if (vis('flight')) chartQ($('#qCv')); if (vis('practice') && S.pr) chartQ($('#prCv')); if (vis('balance')) chartRoll($('#rlCv')); if (vis('atlantic')) chartAt($('#atCv'));
}

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }, tb = L => L.map(r => `<tr><td>${r[0]}</td><td${r[2] ? ' class="warnrow"' : ''}>${r[1]}</td></tr>`).join('');
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); };
pick('#caseSeg', [['line', 'Leak at the pylon', 'before the flowmeter'], ['hp', 'Leak in the engine', 'after the flowmeter'], ['tank', 'Leak in the wing tank', 'no valve can stop it'], ['gauge', 'Gauge reads low', 'no fuel lost'], ['burn', 'Engine burns more', 'slow imbalance'], ['xopen', 'Crossfeed left open', 'fast imbalance'], ['eo', 'One engine off', 'one tank used'], ['ok', 'Nothing', 'normal flight']], 'case'); pick('#sideSeg', [['0', 'Left side'], ['1', 'Right side']], 'side'); pick('#handSeg', [['1', 'Hold wings level'], ['0', 'Let go']], 'hands');
const CREW = [['xf', 'Crossfeed', () => F.xf ? 'open' : 'closed', () => F.xf], ['pL', 'Left pumps', () => F.pump[0] ? 'on' : 'off', () => F.pump[0]], ['pR', 'Right pumps', () => F.pump[1] ? 'on' : 'off', () => F.pump[1]], ['eL', 'Engine 1', () => F.eng[0] ? 'running' : 'shut down', () => F.eng[0]], ['eR', 'Engine 2', () => F.eng[1] ? 'running' : 'shut down', () => F.eng[1]], ['div', 'Divert', () => F.div ? 'to the alternate' : 'to the nearest airport', () => F.div]];
$$('[data-crew]').forEach(e => { e.innerHTML = CREW.map(c => `<button type="button" data-c="${c[0]}"${c[0] === 'div' ? ' ' : ''}>${c[1]}<small></small></button>`).join(''); });
$$('[data-c]').forEach(b => b.addEventListener('click', () => { const c = CREW.find(q => q[0] === b.dataset.c); act(c[0] + ':' + (c[3]() ? 0 : 1)); }));
$('#evs').innerHTML = AP.ev.map(e => `<button type="button" class="ev" data-e="${e[0]}"><span>${FL.utc(e[0])}</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join(''); $$('[data-e]').forEach(b => b.addEventListener('click', () => { S.tA = +b.dataset.e; S.play = false; S.stop = 0; syncUi(); }));
$('#evSeg').innerHTML = [['fc', 'Fuel check', 'on board + used'], ['tr', 'Compare the tanks', 'last 30 minutes'], ['winL', 'Left window', 'send someone to look'], ['winR', 'Right window', 'send someone to look']].map(q => `<button type="button" data-ev="${q[0]}">${q[1]}<small>${q[2]}</small></button>`).join('');
$$('[data-ev]').forEach(b => b.addEventListener('click', () => { if (!S.pr) return; const v = b.dataset.ev; S.seen[v] = 1; if (isWin(v)) go(S.view === v ? 'tanks' : v); syncUi(); }));
$('#dgSeg').innerHTML = [['eng', 'Leak at engine or pylon'], ['tank', 'Leak in the wing tank'], ['gauge', 'Gauge error'], ['none', 'Imbalance, no leak']].map(q => `<button type="button" data-dg="${q[0]}">${q[1]}</button>`).join(''); $$('[data-dg]').forEach(b => b.addEventListener('click', () => { if (S.pr === 1) { S.dg = b.dataset.dg; syncUi(); } }));
const PRC = ['line', 'hp', 'tank', 'gauge', 'burn', 'xopen']; let prLast = '';
function practice(c, side) { let k = c; while (!k || k === prLast && !c) k = PRC[Math.floor(Math.random() * PRC.length)]; prLast = k; const sd = side === undefined ? Math.random() < 0.5 ? 0 : 1 : side, lo = k === 'burn' ? 4200 : 4600; newFlight({ case: k, side: sd, rate: 2000 + Math.round(Math.random() * 8) * 100, L: sd ? 4600 : lo, R: sd ? lo : 4600, C: 0 }, [], 0); Object.assign(S, { les: null, rc: 0, pr: 1, dg: '', seen: {}, fast: 0, play: true, stop: 0 }); setMode('flight', 'tanks'); }
$('#newBtn').addEventListener('click', () => practice()); $('#endBtn').addEventListener('click', () => { if (F.done) return; S.fast = 1; S.play = true; if (isWin(S.view)) go('tanks'); syncUi(); });
$$('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p)));
[['#lSl', 'L'], ['#rSl', 'R'], ['#kSl', 'kt']].forEach(([id, k]) => $(id).addEventListener('input', e => { S[k] = +e.target.value; syncUi(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play) { if (inA() && S.tA >= AP.end) S.tA = AP.t0; if (inF() && F.done && !S.pr) seek(0); S.stop = 0; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (inA()) S.tA = AP.t0; else if (hid()) return; else seek(0); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.stop = 0; if (inA()) S.tA = +tSl.value; else if (hid()) { tSl.value = F.t; } else seek(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tOut = () => inA() ? FL.utc(S.tA) : fmt(F.t) + ' min';
function live() {   // Texte, die sich mit der Zeit ändern
  $$('[data-c]').forEach(b => { const c = CREW.find(q => q[0] === b.dataset.c); setOut(b.querySelector('small'), c[2]()); b.setAttribute('aria-pressed', c[0] === 'div' ? !!F.div : c[0] === 'xf' ? !!F.xf : !c[3]()); b.disabled = !!F.done || c[0] === 'div' && !!F.div; });
  const m = mis(), q = rate30(F), big = Math.abs(m) > 150; setOut('#fcT', tb([['Fuel on board', kg(F.fob)], ['+ fuel used', kg(F.used)], ['= sum', kg(F.sum)], ['Fuel at departure', kg(F.dep)], ['Missing', kg(m), big], ['Fuel flow, left · right', fmt(Math.round(F.ff[0] / 10) * 10) + ' · ' + fmt(Math.round(F.ff[1] / 10) * 10) + ' kg/h', Math.abs(F.ff[0] - F.ff[1]) > 700 && F.eng[0] && F.eng[1]]]));
  const v = $('#fcV'), ffb = Math.abs(F.ff[0] - F.ff[1]) > 700 && F.eng[0] && F.eng[1], im = Math.abs(F.imb); v.className = 'verdict ' + (big || ffb ? 'bad' : im > 300 ? '' : 'good'); setOut(v, big ? (q.miss > 120 ? '<b>Fuel is missing and the gap is growing.</b> Suspect a leak. Crossfeed closed.' : '<b>Fuel is missing, but the gap is steady.</b> ' + (F.lost > 50 ? 'The leak has stopped.' : 'A gauge error is likely.')) : ffb ? '<b>The sum fits, but one fuel flow is far too high.</b> Suspect a leak after the flowmeter.' : im > 300 ? '<b>The sum fits.</b> No fuel is lost. It is an imbalance: find the cause, then balance.' : '<b>The sum fits.</b> Everything is normal.');
  const lk = FL.CASES[F.case].leak && F.leak > 1 ? F.side : -1, dead = lk, rd = F.div ? null : FL.reach(F, F.rem, dead), ra = FL.reach(F, FL.altD(F), dead), lf = r => r.left < 0 ? kg(-r.left) + ' short' : kg(r.left); setOut('#rcT', tb([[`Counting ${dead < 0 ? 'both tanks' : 'the ' + SIDE[1 - dead] + ' tank only'}`, 'left at landing'], ...(rd ? [['Destination, ' + fmt(F.rem) + ' NM', lf(rd), rd.left < FL.AC.frf]] : []), ['Nearest airport, ' + fmt(FL.altD(F)) + ' NM', lf(ra), ra.left < FL.AC.frf], ['Final reserve', kg(FL.AC.frf)]]));
  if (S.pr) { setOut('#prT', tb([['Fuel check', S.seen.fc ? kg(m) + ' missing' : 'not done', S.seen.fc && big], ['Fuel flow, left · right', S.seen.fc ? fmt(F.ff[0]) + ' · ' + fmt(F.ff[1]) : 'on the display', S.seen.fc && ffb], [`Last ${fmt(q.dt)} minutes, left · right`, S.seen.tr ? '−' + kg(Math.max(0, q.L)) + ' · −' + kg(Math.max(0, q.R)) : 'not compared']])); if (F.done && S.pr === 1) { S.pr = 2; S.fast = 0; const j = FL.judge(F, S.dg), e = $('#prV'); e.className = 'verdict ' + (j.ok ? 'good' : 'bad'); e._h = 0; setOut(e, `<b>${j.ok ? 'Well done.' : j.n === 1 ? 'One point to improve.' : j.n + ' points to improve.'}</b> ${FL.CASES[F.case].n}, ${F.case === 'xopen' ? 'feeding from the ' + SIDE[F.side] : SIDE[F.side] + ' side'}.<ul class="chk">${j.list.map(x => `<li class="${x[0] ? '' : 'no'}">${x[1]}</li>`).join('')}</ul>`); syncUi(); if (phone()) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
}
function syncUi() {
  buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lSl').value = S.L; $('#rSl').value = S.R; $('#kSl').value = S.kt; $('#lblBtn').checked = S.labels; setOut('#lOut', kg(S.L)); setOut('#rOut', kg(S.R)); setOut('#kOut', S.kt + ' kt');
  const R = FL.roll(S.L, S.R, S.kt), u = Math.abs(R.use) * 100, v = $('#blV'); v.className = 'verdict ' + (u > 50 ? 'bad' : u > 20 ? '' : 'good'); setOut(v, u > 100 ? '<b>Not controllable at this speed.</b> Fly faster or balance the tanks.' : `<b>${fmt(u)} % of the roll control</b> ${u < 1 ? 'needed. The wings are balanced.' : `holds the ${S.L > S.R ? 'left' : 'right'} wing up. ${u > 50 ? 'Too little is left for gusts.' : u > 20 ? 'Noticeable, above all in crosswind.' : 'Easy to control.'}`}`);
  setOut('#blT', tb([['Difference', kg(Math.abs(S.L - S.R))], ['Rolling moment of the fuel', fmt(Math.abs(R.M) / 1000) + ' kNm'], ['Centre of gravity shifts sideways', fmt(Math.abs(R.cg) * 100) + ' cm']])); $$('[data-e]').forEach(b => b.classList.toggle('now', +b.dataset.e === [...AP.ev].reverse().find(e => e[0] <= S.tA + 0.01)?.[0]));
  $$('[data-ev]').forEach(b => b.setAttribute('aria-pressed', isWin(b.dataset.ev) ? S.view === b.dataset.ev : !!S.seen[b.dataset.ev])); $$('[data-dg]').forEach(b => { b.setAttribute('aria-pressed', S.dg === b.dataset.dg); b.disabled = S.pr === 2; }); $('#prBox').hidden = !S.pr; $('#prV').hidden = S.pr !== 2; $('#endBtn').hidden = S.pr !== 1; setOut('#newBtn', S.pr ? 'New flight' : 'Start a flight');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.display = inB() ? 'none' : ''; tSl.min = inA() ? AP.t0 : 0; tSl.max = inA() ? AP.end : TMAX; tSl.disabled = hid(); $('#restartBtn').hidden = hid(); setOut('#hudT', inA() ? 'Air Transat 236' : inB() ? 'Roll control' : 'Fuel, A321neo'); document.body.classList.toggle('pr', hid()); live(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['6,150 kg', 'in each wing tank of the A321neo'], ['1,500 kg', 'difference: imbalance advisory'], ['750 kg', 'low level warning per wing'], ['30 minutes', 'longest gap between two fuel checks'], ['500 lb in 30 min', 'means leak in the 737 checklist'], ['13 t per hour', 'peak loss of flight 236'], ['65 NM', 'glided without engines'], ['306', 'people on board, all survived']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; theme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function theme() { CLEAR.set(getComputedStyle(stage).backgroundColor); }
// Bildmitte neben die Wertekarte rücken, damit sie das Flugzeug nicht verdeckt
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = !isWin(S.view) && getComputedStyle(hd).display !== 'none' && hd.offsetWidth > 0, to = on ? (hd.offsetWidth + 16) / 2 * (phone() ? 0.75 : 1) : 0; shK += (to - shK) * (window.LEAK_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; if (shK > 0.3) camera.setViewOffset(w, h, shK, 0, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0, lastLive = 0;
function frame(now, dt) {
  if (S.play && inF() && !F.done) { const t1 = F.t + dt * (S.fast ? 12 : 1); let e = LOG.find(q => q[0] > F.t + 1e-6); while (e && e[0] <= t1) { FL.step(F, e[0] - F.t); if (!F.done) applyA(F, e); const t = e[0]; e = LOG.find(q => q[0] > t + 1e-6); uiDirty = true; } FL.step(F, t1 - F.t); if (F.done) { S.play = false; syncUi(); } }
  if (S.play && inA()) { S.tA += dt * 3.4; const end = S.stop || AP.end; if (S.tA >= end) { S.tA = end; S.play = false; S.stop = 0; syncUi(); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else if (controls.enabled) controls.update(); else camera.lookAt(controls.target);
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target); camera.near = inA() ? 0.2 : isWin(S.view) ? 0.15 : clamp(cd * 0.03, 0.3, 4); camera.far = inA() ? 200 : 1500; shiftView(); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; if (m.uniforms.uT) m.uniforms.uT.value = now / 1000; });
  if (inA()) { placeAt(); draw(atS, false); } else {
    const g = glass(S.view), mv = S.play && inF() && !F.done || inB() ? 1 : inF() && F.done ? 0 : 0.25; setSkin(g ? S.view === 'engine' || S.view === 'wing' ? 0.2 : 0.28 : 1); LINES.visible = g && inF(); BAL.visible = inB(); placeBg(dt * mv, inB());
    if (inB()) { const u = placeBalance(dt); setPose(S.kt < 165 ? 1 : 0, S.kt < 150 ? 4 : S.kt < 190 ? 2 : 0, S.hands ? u : 0); fillTanks(S.L, S.R, 0); spin(dt, [1, 1]); PLUME.visible = false; }
    else { bank = 0; ACG.rotation.x = 0; ACG.updateMatrixWorld(true); setPose(0, 0, 0); fillTanks(F.q[0], F.q[1], F.C); drawLines(F); placeParts(F); spin(dt, F.eng); placePlume(F, dt, spray()); }
    draw(scene, true);
  }
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', tOut()); if (document.activeElement !== tSl || S.play) tSl.value = inA() ? S.tA : F.t; [0, 1].forEach(i => { setLabel(lbT[i], i ? 'Right tank' : 'Left tank', kg(F.ind[i])); setLabel(lbE[i], 'Engine ' + (i + 1), !F.eng[i] ? 'shut down' : fmt(F.ff[i]) + ' kg/h'); setLabel(lbW[i], 'Fuel weight, ' + SIDE[i], kg(i ? S.R : S.L)); if (F.eng[i]) setLabel(lbE[i], 'Engine ' + (i + 1), 'burns ' + fmt(F.ff[i]) + ' kg/h'); }); setLabel(lbC, 'Centre tank', kg(F.C)); setLabel(lbX, 'Crossfeed', F.xf ? 'open' : 'closed'); setLabel(lbL, 'Leak', F.leak > 1 ? kg(F.leak) + ' per hour' : 'stopped'); setLabel(lb236, 'Flight 236', f1(A.fob) + ' t on board'); setLabel(lbMis, 'Fuel missing', f1(A.lost) + ' t'); setLabel(lbLaj, 'Lajes', fmt(A.d) + ' NM away'); }
  updCall(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > 220) { lastPanel = now; drawCards(); live(); if (inA()) $$('[data-e]').forEach(b => b.classList.toggle('now', +b.dataset.e === [...AP.ev].reverse().find(e => e[0] <= S.tA + 0.01)?.[0])); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.LEAK_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
setDay(1); theme(); buildLessons(); Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (S.pr) { if (!inF()) setMode('flight'); } else practice(); } else if (n === 'flight') { if (S.pr) { Object.assign(S, { les: null, rc: 0, pr: 0, dg: '', seen: {}, fast: 0, play: true }); newFlight({ case: 'line', side: 0, rate: 2600, L: 4600, R: 4600, C: 0 }, [], 0); setMode('flight'); } else if (!inF()) { S.play = true; setMode('flight'); } } else if (VIEWS[n] && S.mode !== n) { S.play = true; setMode(n); } syncUi(); }, onLayout: resize });
newFlight({ case: 'line', side: 0, rate: 2600, L: 4600, R: 4600, C: 0 }, [], 6); resize(); go('tanks', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
