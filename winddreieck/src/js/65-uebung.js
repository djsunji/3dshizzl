// Übung: zufällige Aufgabe zum Winddreieck. Das Bild zeigt Flugzeug und Wind; Dreieck, Werte und CRP-5 erst nach der Antwort.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['hdg', 'Heading, GS'], ['drift', 'Drift'], ['comp', 'Components'], ['clock', 'Clock code'], ['sixty', '1-in-60'], ['wind', 'Find wind'], ['eta', 'GS, ETA']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 11), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('winddreieck-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('winddreieck-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  if (!QZ.saved) QZ.saved = { tri: S.tri, crp: S.crp, fan: S.fan, dr: S.dr, air: S.air };
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type), c = q.sc;
  S.quiz = q; QZ.answered = false;
  Object.assign(S, { tas: c.tas || 110, wd: c.wd, ws: c.ws, fwd: c.wd, fws: c.ws, mode: 'hdg', hdg: Math.round(c.hdg), trk: Math.round(c.trk), tri: 'six', crp: false, fan: false, dr: false, air: false, sixty: false, stopAt: 0, play: false, crpMode: 'hdg', crpStep: 4 });
  placeAc([20, 0], S.hdg);
  document.body.classList.add('quiz-on');
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go('over'); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  // Auflösung im Bild: Dreieck und Werte zeigen; bei Kursaufgaben fliegt das Flugzeug mit dem richtigen Steuerkurs
  if (q.type === 'hdg' || q.type === 'clock' || q.type === 'eta') S.mode = 'trk';
  S.play = true; document.body.classList.remove('quiz-on'); changed(); syncUi(); go(S.view);
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null; document.body.classList.remove('quiz-on');
  if (QZ.saved) { Object.assign(S, QZ.saved); QZ.saved = null; }
  S.play = true; changed();
}
