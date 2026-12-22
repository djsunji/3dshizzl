// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; «Who is it?» zeigt den Flug an einer Stelle und fragt nach der
// zuständigen Stelle. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['where', 'Who is it?'], ['svc', 'Services'], ['unit', 'Units'], ['air', 'Airspace'], ['tra', 'Transfer'], ['fis', 'FIS'], ['alr', 'Alerting']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('flugsicherung-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('flugsicherung-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Lage je Thema (verrät die Antwort nicht)
const QSCENE = {
  svc: { view: 'near', foc: 'both', both: true, L: '', vf: 24, from: tU('zacc') + 10, rate: 5, beam: false }, unit: { view: 'over', L: 'all', from: 600, rate: 20, beam: false }, air: { view: 'near', foc: 'ztma', L: 'all', from: TLIFT + 60, rate: 10, beam: false },
  tra: { view: 'over', L: 'zcta mcta', fir: true, from: 1000, rate: 20, beam: false }, fis: { who: 'vfr', view: 'chase', L: '', vf: 30, both: true, own: false, rate: 2 }, alr: { who: 'vfr', view: 'near', foc: 'alr', L: '', vf: 34, both: true, own: false, rate: 3, beam: false },
};
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q, fly({})); S.quiz = q; QZ.answered = false; stage.classList.add('quiz-on');
  if (q.type === 'where') apply({ view: q.t < TLIFT ? 'field' : 'over', fcam: 'own', L: '', from: q.t, rate: 1, beam: false, play: false }); else apply(QSCENE[q.type]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  if (q.type === 'where') { S.beam = true; S.L = 'auto'; S.play = true; stage.classList.remove('quiz-on'); } syncUi();
}
function quizOff() { if (!S.quiz) return; S.quiz = null; stage.classList.remove('quiz-on'); S.play = true; }
