// Übung: zufällige Frage zu Alarmstufen, Zeichen, Suche und Notsender. Bei Zeichen liegt das Zeichen im Bild.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['phase', 'Phases'], ['signal', 'Signals'], ['search', 'Search'], ['beacon', 'Beacon']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 11), score: { n: 0, ok: 0 }, answered: false, on: false };
try { const r = JSON.parse(localStorage.getItem('suche-rettung-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('suche-rettung-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type);
  S.quiz = q; QZ.answered = false; QZ.on = true; Object.assign(S, BASE, { quiz: q, tgt: null, showT: false });
  if (q.type === 'signal') { S.sig = q.sc.sig; S.size = 7; } else if (q.type === 'search') { S.pat = q.sc.pat; S.rate = 2; } else if (q.type === 'phase') { S.mode = 'alert'; S.t = 14; }
  SR.key = ''; document.body.classList.add('quiz-on');
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  applyState(); go({ signal: 'above', search: S.pat === 'contour' ? 'island' : 'plan', phase: 'over', beacon: 'sat' }[q.type], true); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }
