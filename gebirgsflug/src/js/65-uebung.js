// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild zeigt den passenden Flug.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['air', 'Thin air'], ['wind', 'Wind'], ['pass', 'Pass'], ['turn', 'Turning']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('gebirgsflug-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('gebirgsflug-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema
const QSCENE = {
  air: [{ mode: 'ambri', dT: 20, rate: 4 }, ['to', 0], 'chase'], wind: [{ mode: 'pass', wd: 180, ws: 25, alt: 9000, air: true }, ['valley', 0], 'over'],
  pass: [{ mode: 'pass', gate: true }, ['valley', 0], 'over'], turn: [{ mode: 'dead', alt: 6500, dT: 20, ring: true, turn: 'mid' }, ['trap', 20], 'top'],
};
function newQuestion() {
  if (!QZ.saved) { QZ.saved = {}; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); nightSet(); startAt(...sc[1]);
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
  changed(); syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null;
  if (QZ.saved) { Object.assign(S, QZ.saved); QZ.saved = null; nightSet(); }
  S.play = true; changed();
}
