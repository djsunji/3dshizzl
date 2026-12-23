// Übung: Fragen aus QBANK (05-rechnen.js), Rechenaufgaben mit neuen Zahlen und Lichtsignale als Szene am Flugplatz.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['sig', 'Light signals'], ['calc', 'Times, levels'], ['first', 'First steps'], ['vis', 'VMC'], ['lvl', 'Level'], ['rte', 'Route'], ['arr', 'Arrival'], ['atc', 'ATC']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('funkausfall-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('funkausfall-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Lage je Thema (verrät die Antwort nicht); nach der Antwort zeigt der Flug, was gilt
const QSCENE = {
  first: { view: 'near', from: 130, to: 235, rate: 3, link: 'none' }, vis: { sc: 'vfr', view: 'near', from: 380, rate: 10, imc: false }, lvl: { view: 'near', from: 300, rate: 10 }, calc: { view: 'near', from: 300, rate: 10 },
  rte: { view: 'top', from: 60, to: 1290, rate: 25 }, arr: { view: 'near', foc: 'arr', from: 'tFix-150', to: 'tD', rate: 12 }, atc: { view: 'over', from: 600, rate: 20 },
};
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.key); S.quiz = q; QZ.answered = false; stage.classList.add('quiz-on');
  if (q.type === 'sig') apply({ scn: q.scn, view: 'pilot', night: QZ.rnd() < 0.3 }); else apply(QSCENE[q.type]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; syncUi();
}
function quizOff() { if (!S.quiz) return; S.quiz = null; stage.classList.remove('quiz-on'); S.play = true; }
