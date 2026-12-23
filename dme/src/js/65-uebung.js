// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt eine passende Szene, die keine Antwort verrät.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['prin', 'Principle'], ['chan', 'Channel'], ['own', 'Own reply'], ['slant', 'Slant range'], ['load', 'Reach, load'], ['acc', 'Accuracy'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('dme-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n], i) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('dme-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = {
  prin: [{ nm: 11, ft: 9000, slow: 30000 }, ['go', 0], 'over'], chan: [{ nm: 11, ft: 9000 }, ['go', 0], 'over'], own: [{ nm: 13, ft: 9000 }, ['go', 0], 'side'],
  slant: [{ scn: 'over', ft: 24000 }, ['go', 15], 'chase'], load: [{ reg: true, n: 60 }, ['go', 0], 'reg'], acc: [{ scn: 'dd', ft: 12000 }, ['go', 170], 'top'], num: [{ nm: 12, ft: 9000 }, ['go', 0], 'over'],
};
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 2 }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); const s = QZ.saved; QZ.saved = null; if (s) { Object.assign(S, s); startAt(...s.from); S.play = true; } }
