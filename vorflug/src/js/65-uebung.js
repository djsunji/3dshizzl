// Übung: Fragen aus 06-regeln.js (Zufall und feste), gemischt oder nach Thema. Das Bild zeigt die passende Lage. Punkte im localStorage.
const QT = [['all', 'Mixed'], ['row', 'Who yields'], ['rules', 'Rules'], ['lights', 'Lights'], ['int', 'Intercept']];
const QZ = { type: 'all', rnd: RA.rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('vorflug-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('vorflug-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  if (!QZ.saved) { QZ.saved = { view: S.view }; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = RA.question(QZ.rnd, QZ.type, S.quiz && S.quiz.q), sc = Object.assign({}, q.scene), v = sc.view || (sc.mode === 'light' ? 'eye' : 'over'); delete sc.view; delete sc.over;
  S.quiz = q; QZ.answered = false; if (sc.night !== undefined) sc.night = !!sc.night; if (sc.mode === 'enc') sc.act = q.type === 'row' || q.type === 'lights' ? 'none' : 'rule'; S.play = true;
  setRun(Object.assign({}, DEF, sc, { rate: sc.mode === 'land' ? 4 : 2, arcs: false }), v);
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
  S.arcs = true; if (S.mode === 'enc' && S.act === 'none') setRun({ act: 'rule' }, 'over'); syncUi();   // nach der Antwort das richtige Ausweichen zeigen
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; let v = null; if (QZ.saved) { v = QZ.saved.view; delete QZ.saved.view; Object.assign(S, QZ.saved); QZ.saved = null; } S.play = true; setRun({}, v || VIEW0[S.mode]); }
