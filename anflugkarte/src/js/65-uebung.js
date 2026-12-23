// Übung: Fragen aus 06-fragen.js, gemischt oder nach Thema, dazu Aufgaben zum Antippen auf der Karte. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['find', 'Find it'], ['head', 'Strip'], ['plan', 'Plan'], ['prof', 'Profile'], ['min', 'Minima'], ['miss', 'Missed']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('anflugkarte-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('anflugkarte-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  if (!QZ.saved) QZ.saved = { chart: S.chart };
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.id); Object.assign(S, DEF, { show: [] }); S.quiz = q; QZ.answered = false; S.capOn = false; S.show = ['path', 'fix']; startAt('sorux');
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); KARTE.mark = null;
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + (q.find ? '<p class="qhint">Zoom with two fingers or the wheel, drag to move, tap to answer.</p>' : q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('')) + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  KARTE.mode(q.find ? 'big' : 'card'); KARTE.aim(true); KARTE.pick = q.find ? findAnswer : null; go('over'); refit(); syncUi(); showScore();
}
function done(ok, txt) { QZ.answered = true; QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore(); const w = $('#qBox .qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${txt}`; if (matchMedia('(max-width:820px)').matches) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
function findAnswer(it) {
  if (QZ.answered || !S.quiz.find) return; const g = ITEM[S.quiz.find], ok = it === g || (S.quiz.find === 'da' && it.k === 'dah') || (S.quiz.find === 'faf' && it.k === 'gpint') || (S.quiz.find === 'elev' && it.k === 'elev');
  KARTE.mark = { it, good: ok ? it : g, ok, k: it.k }; done(ok, (ok ? '' : `You tapped «${it.n}». `) + (ok ? it.x : g.x)); changed();
}
function answer(j) {
  if (QZ.answered) return; const q = S.quiz, ok = j === q.c, box = $('#qBox');
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  done(ok, q.why); S.item = q.item; S.show = ITEM[q.item].show.slice(); S.foc = q.item; KARTE.aim(); go('foc'); changed(); syncUi();
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; KARTE.mark = null; KARTE.pick = null; if (QZ.saved) { KARTE.mode(QZ.saved.chart === 'big' ? 'card' : QZ.saved.chart); QZ.saved = null; } S.play = true; changed(); }
