// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt den passenden Betrieb. Dazu die Lotsen-Übung «Monitor»:
// die A350 weicht irgendwann ab (oder schwankt nur), der Benutzer gibt den Break-out. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['mode', 'Modes'], ['dist', 'Distances'], ['ntz', 'NOZ, NTZ'], ['brk', 'Break-out'], ['diag', 'Diagonal'], ['dpt', 'Departures']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('parallelpisten-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('parallelpisten-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt zum Thema, verrät aber keine Zahl (Abstandslinien aus)
const QSCENE = {
  mode: [{ mode: 'mix', mixed: true, sp: 1525 }, ['gs', 30], 'over'], dist: [{ mode: 'ind', ntz: false, noz: false, sp: 1200 }, ['gs', 40], 'top'], ntz: [{ mode: 'ind' }, ['gs', 40], 'pair'],
  brk: [{ mode: 'ind', dev: 20 }, ['dev', -8], 'pair'], diag: [{ mode: 'dep', sp: 1200 }, ['loc', 20], 'pair'], dpt: [{ mode: 'to', sp: 900 }, ['roll', 10], 'over'],
};
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.from = S.from; return o; };
function newQuestion() {
  gameOff(); if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { sepL: false, radar: false }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[2]); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  S.sepL = true; changed(); syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null; document.body.classList.remove('quiz-on');
  if (QZ.saved) { const f = QZ.saved.from; Object.assign(S, QZ.saved); QZ.saved = null; startAt(...f); }
  S.play = true; changed();
}

/* ---------- Monitor: Break-out selbst geben ---------- */
const GM = { on: false, over: false, saved: null, score: { n: 0, ok: 0, best: null }, click: null, late: 3 };
try { const r = JSON.parse(localStorage.getItem('parallelpisten-monitor') || 'null'); if (r && r.n >= 0) GM.score = r; } catch (e) {}
function gmShow() { const s = GM.score; setOut('#gmScore', `<div><b>${s.n}</b>runs</div><div><b>${s.ok}</b>good decisions</div><div><b>${s.best === null ? '–' : s.best.toFixed(1) + ' s'}</b>best reaction</div>`); $('#gmBrk').disabled = !GM.on || GM.over || GM.click !== null; }
function gameStart(kind, nm) {
  quizOff(); if (!GM.saved) GM.saved = save();
  const R = Math.random; if (kind === undefined) kind = R() < 0.3 ? 0 : [10, 20, 30][(R() * 3) | 0]; if (nm === undefined) nm = 3.4 + R() * 5;
  Object.assign(S, DEF, { mode: 'ind', dev: kind, wob: kind === 0, devNm: nm, brk: false, brkT: null, rate: 1 }); GM.on = true; GM.over = false; GM.click = null; $('#gmRes').hidden = true;
  startAt(kind ? 'dev' : 'wob', -(5 + R() * 13)); go('pair'); syncUi(); gmShow();
}
function gameBreak() {
  if (!GM.on || GM.over || GM.click !== null) return; const P = FL.P, dv = P.dev !== undefined && S.t >= P.dev;
  GM.click = S.t; if (!dv || P.ntz === undefined || S.t < P.ntz) { GM.early = true; } else GM.early = false;
  const n = P.ntz; S.brkT = S.t + GM.late; flight(); GM.ntz = n; say('red', 'You to the A321neo', 'Break-out alert, turn left immediately heading 225, climb to 5,400 ft', 6000); acUpdate(); gmShow();
}
function gameStep() {
  if (!GM.on || GM.over) return; const P = FL.P, B = acById('B'), A = acById('A'); let r = null;
  if (GM.click !== null) {
    if (S.t < GM.click + GM.late + 14) return; const re = GM.ntz === undefined ? null : GM.click - GM.ntz;
    if (S.wob) r = [false, 'No reason to break out.', 'The A350 stayed inside its NOZ and came back to the localizer. A warning to the A350 was enough.'];
    else if (GM.early) r = [re !== null && re > -2.5, re !== null && re > -2.5 ? 'Just before the NTZ.' : 'Too early.', `The A350 had not reached the NTZ yet. ${re === null ? '' : 'You were ' + (-re).toFixed(1) + ' s ahead of it.'} Closest distance: ${cpaTxt()}.`];
    else { const ok = re <= 8; r = [ok, ok ? 'Good decision.' : 'Too late.', `You reacted ${re.toFixed(1)} s after the A350 entered the NTZ. Closest distance: ${cpaTxt()}.`]; if (ok && (GM.score.best === null || re < GM.score.best)) GM.score.best = re; }
  } else if (S.wob) { if (S.t > P.wob + 26) r = [true, 'Right, no break-out.', 'The A350 only drifted inside its NOZ and came back. A warning to the A350 is enough.']; }
  else if (B.z > A.z + 0.3 || B.ft < THR_FT + 100) r = [false, 'No break-out given.', `The A350 crossed the approach of the A321neo. Closest distance: ${cpaTxt()}.`];
  if (!r) return; GM.over = true; GM.score.n++; if (r[0]) GM.score.ok++; try { localStorage.setItem('parallelpisten-monitor', JSON.stringify(GM.score)); } catch (e) {}
  const e = $('#gmRes'); e.hidden = false; e.className = 'gres ' + (r[0] ? 'ok' : 'bad'); e.innerHTML = `<b>${r[1]}</b> ${r[2]}`; S.play = false; gmShow(); syncUi();
}
function gameOff() { if (!GM.on && !GM.saved) return; GM.on = false; GM.over = false; $('#gmRes').hidden = true; if (GM.saved) { const f = GM.saved.from; Object.assign(S, GM.saved); GM.saved = null; startAt(...f); } S.play = true; gmShow(); changed(); }
$('#gmGo').addEventListener('click', () => gameStart()); $('#gmBrk').addEventListener('click', gameBreak);
