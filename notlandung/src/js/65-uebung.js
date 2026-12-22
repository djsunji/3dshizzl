// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild zeigt den passenden Flug.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['glide', 'Glide'], ['first', 'First actions'], ['field', 'Field'], ['plan', 'Pattern'], ['ground', 'Landing']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('notlandung-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('notlandung-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema
const QSCENE = {
  glide: [{ mode: 'glide', ws: 0, wd: 32, cmp: true, rate: 10 }, ['glide', 0], 'over'], first: [{ mode: 'pfl', rate: 2 }, ['fail', 0], 'chase'], field: [{ mode: 'pfl', fields: true, rate: 3 }, ['low', 0], 'over'],
  plan: [{ mode: 'pfl', keys: true, rate: 4 }, ['fail', 0], 'over'], ground: [{ mode: 'pfl', rate: 1 }, ['final', 6], 'field'],
};
function newQuestion() {
  if (!QZ.saved) { QZ.saved = {}; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; manOff(); Object.assign(S, DEF, sc[0]); startAt(...sc[1]);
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
  if (QZ.saved) { manOff(); Object.assign(S, QZ.saved); QZ.saved = null; }
  S.play = true; changed();
}
