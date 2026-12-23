// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild zeigt ein passendes Trudeln.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['start', 'Start'], ['wing', 'Wings'], ['phase', 'Phases'], ['rec', 'Recovery'], ['cg', 'Loading'], ['height', 'Height']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('spin-recovery-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('spin-recovery-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema und für einzelne Fragen: [Muster im Fragetext, Szene]
const QSCENE = {
  start: { cmp: 'yaw', view: 'side' }, wing: { turns: 99, wing: 'force', view: 'ride', t0: 14, stop: 23, rate: 0.5 }, phase: { turns: 99, view: 'follow', t0: 2.4, stop: 24 }, rec: { turns: 3, view: 'follow', t0: 10.5, rate: 0.5 }, cg: { cmp: 'cg', view: 'side', t0: 2.4 }, height: { cmp: 'turns', view: 'side' },
};
const QOWN = [
  [/turn onto final/, { cmp: 'low', low: true, view: 'side' }], [/autorotation|damps a roll/, { cmp: 'auto', view: 'side', t0: 1.8, rate: 0.5 }], [/Which instrument/, { turns: 99, view: 'pilot', t0: 13, stop: 24, rate: 0.5 }], [/flat spin/, { cg: 45, ail: 1, turns: 4, view: 'ride', t0: 11 }],
  [/spin to the right/, { dir: 1, turns: 3, view: 'follow', t0: 10.5, rate: 0.5 }], [/with the rudder\?/, { cmp: 'after', view: 'side', t0: 11 }], [/steeply down/, { cmp: 'dive', view: 'side', t0: 11.5 }], [/ailerons kept/, { cmp: 'ail', view: 'side', t0: 10.5 }], [/throttle closed/, { cmp: 'power', view: 'side', t0: 2.4 }],
  [/weight in its wings/, { cmp: 'mass', view: 'side', t0: 10.5 }], [/nose and tail/, { turns: 99, mass: true, view: 'beam', t0: 12, stop: 24, rate: 0.5 }], [/angle of attack is about/, { turns: 99, vec: true, view: 'beam', t0: 14, stop: 24, rate: 0.25 }], [/cheapest to stop|What must you prevent/, { cmp: 'early', view: 'side' }],
];
const sceneOf = q => { const o = QOWN.find(x => x[0].test(q.q)); return o ? o[1] : QSCENE[q.type]; };
function newQuestion() {
  if (!QZ.saved) { QZ.saved = { view: S.view }; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = sceneOf(q), neu = !S.quiz || QZ.sc !== sc;
  if (neu) setup(sc); QZ.sc = sc; S.quiz = q; QZ.answered = false;
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null;
  if (QZ.saved) { const o = QZ.saved; QZ.saved = null; setup(o); }
}
