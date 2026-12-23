// Übungsfragen (QBANK in 05-rechnen.js), der Trainer «Catch it» und die Handlungen im Cockpit.
const QT = [['all', 'Mixed'], ['rec', 'Recognise'], ['act', 'Act'], ['prev', 'Prevent'], ['num', 'Numbers']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('incap-quiz', { n: 0, ok: 0 }), answered: false, on: false };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('incap-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: ein normaler Flug, damit das Bild keine Antwort verrät
const QSC = { rec: 'behind', act: 'crew', prev: 'behind', num: 'chase' };
function newQuestion() {
  catchOff(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q); S.quiz = q; QZ.answered = false; QZ.on = true; Object.assign(S, DEF, { ph: 'crz', kind: 'none', react: 'late' }); document.body.classList.add('quiz-on'); startAt('go', 0);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(QSC[q.type]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('incap-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${h}</b> ${t}`; e.scrollIntoView({ block: 'nearest' }); }

/* ---------- Trainer: selber übernehmen ---------- */
const CA = { R: rng((Date.now() & 0xfffff) + 11), last: '', cs: null, over: true, score: stGet('incap-catch', { n: 0, ok: 0 }) };
function catchFly(tk) { const c = CA.cs; setFlight(fly({ ph: 'app', kind: c.k === 'slow' || c.k === 'none' ? 'none' : c.k, slow: c.k === 'slow', at: c.at, react: 'sop', manual: true, takeAt: tk }), 'catch' + FL_N); }
function newCatch(c) { quizOff(); CA.cs = c || randomCase(CA.R, CA.last); CA.last = CA.cs.k; CA.over = false; Object.assign(S, DEF, { mode: 'catch', sick: 'cap', rate: 1 }); catchFly(null); $('#caRes').hidden = true; startAt('go', 0); S.t = S.evT = 9; acUpdate(); placeAc(-1); go('pilot'); syncUi(); $('#caGo').scrollIntoView({ block: 'nearest' }); }
function caTake() {
  if (S.mode !== 'catch' || CA.over) return; const t = S.t, F0 = FL; catchFly(t + 0.05); CA.over = true; S.seen = true; const e = F0.P.evt, du = F0.P.due, sick = F0.o.kind !== 'none' && e !== undefined && t >= e; let ok, h, x;
  const c1 = F0.C.find(c => e !== undefined && c.t + RT.ans > e && c.t <= t), nm = { freeze: 'The captain had stopped responding without any visible sign.', collapse: 'The captain had collapsed onto the controls.', seizure: 'The captain had a seizure.' }[F0.o.kind];
  if (!sick) { ok = false; h = 'Not needed.'; x = F0.o.slow ? 'The captain was only slow and would have answered the second call.' : 'The captain was fit and answered every call.'; } else if (!c1) { ok = false; h = 'A guess.'; x = nm + ' But there was no unanswered call yet. First ask, then act.'; }
  else if (du === undefined || t <= du + 4) { ok = true; h = 'Well caught.'; x = `${nm} You took control ${(t - e).toFixed(1)} s after the event and ${(t - c1.t).toFixed(1)} s after the first unanswered call.`; } else { ok = false; h = 'Right, but late.'; x = `${nm} Control was due ${Math.round(t - du)} s earlier.`; }
  caCount(ok); verdict('#caRes', ok, h, x); caUi(); syncUi();
}
function caEnd() { if (CA.over) return; CA.over = true; S.seen = true; const s = FL.o.kind !== 'none'; caCount(!s); if (s) verdict('#caRes', false, 'Nobody took over.', 'The captain failed at ' + fmt(Math.round(FL.P.evAgl / 10) * 10) + ' ft and gave no answer to your calls.'); else verdict('#caRes', true, 'Good landing.', 'The captain was fit. ' + (FL.o.slow ? 'The first answers came late, but the second call always worked.' : 'Every call was answered.')); caUi(); syncUi(); }
function caCount(ok) { CA.score.n++; if (ok) CA.score.ok++; stSet('incap-catch', CA.score); }
function caUi() { $('#caBox').hidden = S.mode !== 'catch'; $('#caGo').disabled = CA.over; $('#caNew').textContent = S.mode === 'catch' ? 'Next approach' : 'Start an approach'; setOut('#caScore', CA.score.n ? `${CA.score.ok} of ${CA.score.n} right` : 'Key C works as well.'); }
function catchOff() { if (S.mode !== 'catch') return; S.mode = 'flight'; FL_KEY = ''; CA.over = true; caUi(); }
$('#caNew').addEventListener('click', () => newCatch()); $('#caGo').addEventListener('click', caTake);
document.addEventListener('keydown', e => { if (S.mode === 'catch' && e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) caTake(); });

/* ---------- Handlungen ---------- */
$('#tkBtns').innerHTML = TASKS.slice().sort((a, b) => a.n < b.n ? -1 : 1).map(t => `<button type="button" data-k="${t.k}">${t.n}<small>${t.s}</small></button>`).join('');
$$('#tkBtns [data-k]').forEach(b => b.addEventListener('click', () => doTask(b.dataset.k)));
$('#tkNew').addEventListener('click', () => newHandle(false)); $('#tkAuto').addEventListener('click', () => newHandle(true));
function newHandle(auto) { quizOff(); catchOff(); Object.assign(S, DEF, { mode: 'handle', auto, sick: 'cap', kind: 'collapse' }); H.start = {}; H.order = []; H.miss = 0; $('#tkRes').hidden = true; startAt('go', auto ? 0 : 1); go('crew'); syncUi(); }
function doTask(k) {
  if (S.mode !== 'handle' || S.auto) { newHandle(false); S.t = 4; acUpdate(); } if (H.start[k] !== undefined) return; const w = early(H.order, k);
  if (w) { H.miss = (H.miss || 0) + 1; verdict('#tkRes', false, 'Not yet.', w); return; }
  // eine Handlung beginnt erst, wenn die nötigen davor sichtbar fertig sind
  const s = Math.max(S.t + 0.3, ...TK[k].need.map(q => H.start[q] + TK[q].d * (q === 'cab' || q === 'sec' ? 0.85 : 0.35))); H.start[k] = s; H.order.push(k); $('#tkRes').hidden = true; S.play = true;
  if (H.order.length === TASKS.length) verdict('#tkRes', true, 'Done.', `Everything in a working order${H.miss ? `, with ${H.miss} step${H.miss > 1 ? 's' : ''} tried too early` : ''}. Control after ${(H.start.ctl).toFixed(0)} s.`); syncUi();
}
function tkUi() { const d = S.mode === 'handle' ? (S.auto ? hDone(S.t) : H.order) : []; $$('#tkBtns [data-k]').forEach(b => { const i = d.indexOf(b.dataset.k); b.classList.toggle('used', i >= 0); const sm = TK[b.dataset.k], h = sm.n + `<small>${i >= 0 ? 'done' : sm.s}</small>`; if (b._h !== h) { b._h = h; b.innerHTML = h; } }); }
