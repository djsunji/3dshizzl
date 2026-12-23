// Übungsfragen aus QBANK (05-rechnen.js) und der Trainer «Monitor»: ein zufälliger CAT-III-Anflug mit oder ohne Ausfall. Die Automatik
// fliegt, der Mensch schaut zu und muss im richtigen Moment durchstarten, übernehmen oder nichts tun.
const QT = [['all', 'Mixed'], ['sys', 'System'], ['mode', 'Modes'], ['fail', 'Failures'], ['min', 'Minima'], ['out', 'Outside']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('autoland-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('autoland-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt, verrät aber keine Antwort (Anzeigen, Tore und Farben sind aus)
const QSCENE = { sys: [{}, ['h1000', -20], 'side'], mode: [{}, ['h400', -20], 'chase'], fail: [{}, ['h400', -20], 'side'], min: [{}, ['h1000', 0], 'chase'], out: [{}, ['h400', 0], 'over'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; o.night = S.night; return o; };
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; setNight(s.night); Object.assign(S, s); startAt(...s.from); S.play = true; changed(); }
function newQuestion() {
  trainOff(); if (!QZ.saved) QZ.saved = save(); setNight(false);
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[2]); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; stSet('autoland-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Trainer «Monitor» ---------- */
const TR = { on: false, saved: null, R: rng((Date.now() & 0xfffff) + 11), cs: null, over: false, last: '', score: stGet('autoland-train', { n: 0, ok: 0 }) };
function trainOn() { quizOff(); if (!TR.saved) TR.saved = save(); setNight(false); TR.on = true; newCase(); }
function trainOff() { if (!TR.on && !TR.saved) return; TR.on = false; S.mode = 'show'; FL_KEY = ''; $('#trRes').hidden = true; restore(TR); }
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${h}</b> ${t}`; e.scrollIntoView({ block: 'nearest' }); }
function newCase(c) {
  c = c || randomCase(TR.R, TR.last); TR.cs = c; TR.last = c.id; TR.over = false; $('#trRes').hidden = true; Object.assign(S, DEF, { mode: 'drill', rate: 1, beam: false, marks: false, rvr: c.o.rvr, hw: c.o.hw, cw: c.o.cw });
  setFlight(fly(c.o), null, 'case'); const L = FL.S, i = L.findIndex(r => r.ft - THR_FT < 620); S.t = i > 0 ? L[i].t : 0; S.evT = S.t; S.hold = 0; callT = 0; acUpdate(); placeAc(-1); go('pilot'); S.play = true;
  const cp = CAPS[ARCH[c.o.arch].cap]; setOut('#trInfo', `<b>RVR ${c.o.rvr} m, ${cp.n}</b>${[c.o.cw ? Math.abs(c.o.cw) + ' kt crosswind' : 'No crosswind', c.o.hw + ' kt headwind'].join(', ')}. Minima on board: DUAL no DH, 75 m. SINGLE DH 50 ft, 175 m. CAT 2 DH 100 ft, 300 m.`); trUi(); syncUi();
}
const FTXT = { none: 'Nothing failed.', ap1: 'Autopilot 1 failed', aps: 'Both autopilots were lost', ra: 'Radio altimeter 1 read 25 ft too high', loc: 'The localizer stopped', gs: 'The glide path stopped', bend: 'The localizer was bent by a departing aircraft', ath: 'The autothrust failed', flare: 'FLARE did not appear', roll: 'ROLL OUT did not appear' };
const what = () => { const F = FL, f = F.o.f; return f === 'none' ? FTXT.none : F.P.fault === undefined ? 'No failure so far.' : FTXT[f] + (f === 'flare' || f === 'roll' ? '.' : ` at ${fmt(Math.round(F.fFt / 5) * 5)} ft.`); };
function trPress(kind) {
  if (S.mode !== 'drill' || TR.over) return; const t = S.t, F = FL, d = F.P.due, inRoll = S.ac.ph === 'roll', seen = F.P.fault !== undefined && t >= F.P.fault; TR.over = true; let ok, h, x; const hidden = seen || F.o.f === 'none' ? what() : 'Nothing had failed at that moment.';
  if (d !== undefined && t >= d - 1.2 && t <= d + 3.5) { const right = F.dueK === 'take' ? kind === 'take' : kind === 'ga'; ok = right; h = right ? 'Right.' : F.dueK === 'take' ? 'Take over by hand instead.' : 'A go-around was better.'; x = `${what()} Reason to act: ${F.why}. You reacted after ${Math.max(0, t - d).toFixed(1)} s.` + (right ? '' : F.dueK === 'take' ? ' After touchdown the pilot disconnects and steers.' : ' With this visibility nobody can land by hand.'); }
  else if (d !== undefined && t > d + 3.5) { ok = false; h = 'Too late.'; x = `${what()} ${F.why[0].toUpperCase() + F.why.slice(1)}. You reacted after ${(t - d).toFixed(1)} s.`; }
  else { ok = false; h = 'Safe, but not needed.'; x = `${hidden} ${seen && F.o.f === 'ap1' ? (F.fFt < AH ? 'Below the alert height one failure is ignored.' : `RVR ${F.o.rvr} m is enough for CAT 3 SINGLE.`) : seen && F.o.f === 'gs' ? 'Below 100 ft the glide path is no longer needed.' : seen && F.o.f === 'ath' ? `RVR ${F.o.rvr} m is enough for CAT 2.` : 'The landing could continue.'}`; }
  setFlight(fly(Object.assign({}, F.o, { manT: t })), null, 'case2'); count(ok); verdict('#trRes', ok, h, x); say('blue', 'Pilot flying', inRoll ? 'My control, autopilot off' : 'Go around, flaps', 4000); go(inRoll ? 'over' : 'chase'); trUi(); syncUi();
}
function landed() {
  if (TR.over) return; TR.over = true; const F = FL, r = result(F), ok = F.P.due === undefined; count(ok); const tx = `Touchdown ${fmt(r.td)} m behind the threshold with ${fmt(r.fpm)} ft/min.`;
  if (ok) verdict('#trRes', true, 'Right, the landing could continue.', `${what()} ${F.o.f === 'ap1' ? (F.fFt < AH ? 'Below the alert height one failure is ignored.' : `RVR ${F.o.rvr} m is enough for CAT 3 SINGLE.`) : F.o.f === 'ath' ? `RVR ${F.o.rvr} m is enough for CAT 2.` : ''} ${tx}`);
  else verdict('#trRes', false, 'You had to act.', `${what()} ${F.why[0].toUpperCase() + F.why.slice(1)}. ${r.crash ? 'The aircraft hit the ground.' : r.off ? 'The aircraft left the runway.' : r.hard ? 'Hard landing with ' + fmt(r.fpm) + ' ft/min.' : 'This time it ended well, but nobody could rely on it.'}`);
  go('over'); trUi(); syncUi();
}
function count(ok) { TR.score.n++; if (ok) TR.score.ok++; stSet('autoland-train', TR.score); }
function trUi() { $('#trGo').disabled = $('#trTake').disabled = TR.over; setOut('#trScore', TR.score.n ? `${TR.score.ok} of ${TR.score.n} right` : 'No approach judged yet'); $('#trNew').textContent = TR.over ? 'Next approach' : 'New approach'; }
$('#trGo').addEventListener('click', () => trPress('ga')); $('#trTake').addEventListener('click', () => trPress('take')); $('#trNew').addEventListener('click', () => newCase());
document.addEventListener('keydown', e => { if (!TR.on || /TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'g') trPress('ga'); else if (k === 't') trPress('take'); });
