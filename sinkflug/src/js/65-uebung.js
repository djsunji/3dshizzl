// Übung: Fragen aus QBANK und gerechnete Fragen (05-rechnen.js). Das Bild zeigt den passenden Flug mit den Zahlen der Aufgabe.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['calc', 'Calculate'], ['tod', 'TOD'], ['rod', 'Rate'], ['wind', 'Wind'], ['idle', 'Idle descent'], ['path', 'Path']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('sinkflug-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('sinkflug-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema: [Zustand, Ansicht, NM bis zur Schwelle]
const QSCENE = { tod: [{}, 'side', 125], rod: [{ mode: 'geo', gs: 300, ang: 3 }, 'side', 110], wind: [{ tw: 40 }, 'side', 115], idle: [{}, 'chase', 100], path: [{ tod: 100, high: 'sb' }, 'side', 105] };
function newQuestion() {
  if (!QZ.saved) { QZ.saved = {}; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type]; S.quiz = q; QZ.answered = false; Object.assign(S, DEF);
  let view = 'side', from; if (sc) { Object.assign(S, sc[0]); view = sc[1]; from = sc[2]; } else { const c = { ...q.sc }; view = c.view || 'side'; from = c.from; delete c.view; delete c.from; Object.assign(S, c); }
  flight(); startAt(from || FL.pr.tod + 8);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(view); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  if (q.sc && q.sc.mode !== 'idle') S.tri = true; FL_KEY = ''; flight(); changed(); syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return; S.quiz = null;
  if (QZ.saved) { Object.assign(S, QZ.saved); QZ.saved = null; } S.play = true; changed();
}
