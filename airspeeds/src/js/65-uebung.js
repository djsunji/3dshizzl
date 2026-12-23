// Übung: Fragen aus QBANK und gerechnete Fragen (05-rechnen.js). Das Bild zeigt den passenden Flug; die Zahlen erscheinen erst nach der Antwort.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['calc', 'Calculate'], ['chain', 'IAS to TAS'], ['mach', 'Mach'], ['climb', 'Climb, descent'], ['limit', 'Limits']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('airspeeds-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('airspeeds-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = { chain: { ft: 35000 }, mach: { ft: 35000, snd: 1, show: 'tas' }, climb: { prof: 'plan', dir: 1, from: 0, ft: 0 }, limit: { ft: 37000, lim: 1, show: 'cas tas' } };
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q); S.quiz = q; QZ.answered = false; Object.assign(S, DEF, q.sc || QSCENE[q.type] || {}); if (q.sc && q.sc.tube) S.show = 'eas tas';
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  recalc(); go('side'); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; changed(); syncUi();
}
const hideNums = () => !!S.quiz && !QZ.answered;     // vor der Antwort keine Zahlen im Bild
function quizOff() { if (!S.quiz) return; S.quiz = null; changed(); }
