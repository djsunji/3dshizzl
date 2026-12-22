// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild zeigt eine passende Kurve.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['forces', 'Forces'], ['radius', 'Radius'], ['ball', 'Slip, skid'], ['steep', 'Steep'], ['limit', 'Limits']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('kurvenflug-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('kurvenflug-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema
const QSCENE = {
  forces: { bank: 45, forces: 'out', view: 'chase' }, radius: { cmp: 'speed', view: 'over', rate: 2 }, ball: { bank: 30, ball: 0, vec: true, view: 'above' }, steep: { bank: 45, pw: 'full', view: 'chase' }, limit: { type: 'f18', ias: 350, bank: 70, view: 'chase' },
};
// eigene Szene für einzelne Fragen: [Muster im Fragetext, Szene]
const QOWN = [
  [/A321neo and an/, { cmp: 'mass', view: 'over', rate: 6 }], [/in a steady wind|on the ground in wind/, { cmp: 'wind', wd: 270, ws: 25, wmode: 'bank', view: 'over', rate: 6 }], [/rate one/i, { cmp: 'rate', view: 'over', rate: 6 }],
  [/left turn the ball/, { bank: 30, dir: -1, ball: 1, vec: true, view: 'above' }], [/right turn the ball/, { bank: 30, ball: -1, vec: true, view: 'above' }], [/skidding turn|skidding right/, { bank: 30, ball: 1, vec: true, view: 'above' }],
  [/climbing turn/, { bank: 30, ias: 75, climb: 5, view: 'side' }], [/descending turn/, { bank: 30, ias: 75, climb: -5, view: 'side' }], [/spiral dive/, { cmp: 'spiral', fix: 'roll', view: 'chase' }],
  [/airliner holds/, { type: 'a321', ias: 250, bank: 25, ft: 6000, view: 'over', rate: 4 }], [/new track/, { cmp: 'lead', dh: 90, view: 'over', rate: 5 }],
];
const sceneOf = q => { const o = q.type !== 'ball' || !/coordinator/.test(q.q) ? QOWN.find(x => x[0].test(q.q)) : null; return o ? o[1] : QSCENE[q.type]; };
function newQuestion() {
  if (!QZ.saved) { QZ.saved = { view: S.view }; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = sceneOf(q), neu = !S.quiz || QZ.sc !== sc;
  if (neu) setup(sc); QZ.sc = sc; S.quiz = q; QZ.answered = false;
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
  syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null;
  if (QZ.saved) { const o = QZ.saved; QZ.saved = null; setup(o); }
}
