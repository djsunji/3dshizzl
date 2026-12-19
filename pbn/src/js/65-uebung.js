// Übung: Fragen zu PBN aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild fliegt den passenden Anflug weiter.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['spec', 'Navspecs'], ['err', 'Errors'], ['leg', 'Legs'], ['min', 'Minima'], ['ar', 'RNP AR']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('pbn-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('pbn-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema
const QSCENE = { spec: ['y', 'SOLMA', 0, 'over'], err: ['z', 'ENZIA', 1, 'chase'], leg: ['y', 'KIRBO', 1, 'over'], min: ['z', 'ENZIA', -1, 'side'], ar: ['y', 'WILDA', 0, 'pilot'] };
function newQuestion() {
  if (!QZ.saved) QZ.saved = { specs: S.specs, proc: S.proc, mode: S.mode, err: S.err, minima: S.minima, vpath: S.vpath, ghost: S.ghost };
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type), sc = QSCENE[q.type] || QSCENE.spec;
  S.quiz = q; QZ.answered = false;
  Object.assign(S, { specs: q.type === 'spec', proc: sc[0], err: q.type === 'err', fte: q.type === 'err' ? 0.12 : 0, nse: q.type === 'err' ? 0.05 : 0, pde: 0, minima: q.type === 'min' ? 'all' : q.type === 'ar', vpath: q.type === 'min', ghost: false, rfFlyBy: false, flyover: false, gnssLost: false, ga: false, isa: 0, ws: 0, play: true });
  curPath(); startAt(sc[1], sc[2]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[3]); changed(); syncUi(); showScore();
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
  if (QZ.saved) { Object.assign(S, QZ.saved); QZ.saved = null; }
  S.play = true; changed();
}
