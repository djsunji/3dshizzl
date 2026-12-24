// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild zeigt einen passenden Ablauf.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['sys', 'System'], ['height', 'Height'], ['speed', 'Speed'], ['canopy', 'Canopy'], ['after', 'After'], ['dec', 'Decision']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('airframe-parachute-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('airframe-parachute-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema und für einzelne Fragen: [Muster im Fragetext, Szene]
const QSCENE = {
  sys: { view: 'close', glass: true, pull: 99 }, height: { cmp: 'low', view: 'side' }, speed: { cmp: 'speed', view: 'side' }, canopy: { agl: 1200, view: 'follow', t0: 16 }, after: { agl: 560, wind: 28, view: 'close', after: 16, t0: 17 }, dec: { cmp: 'wait', view: 'side' },
};
const QOWN = [
  [/pulls the parachute out|slider/, { view: 'follow', t0: 1.3, stop0: 16, rate: 0.5 }], [/rear harness|line cutters/, { view: 'close', t0: 9.2, stop0: 18, rate: 0.5 }], [/pull the activation handle|Body position|items follow/, { view: 'cabin', agl: 850 }], [/spin/, { cmp: 'loss', view: 'side' }], [/level flight/, { agl: 1000, view: 'side' }], [/drift|steer/, { cmp: 'wind', view: 'side' }], [/plateau/, { cmp: 'air', view: 'side' }], [/heavier/, { cmp: 'mass', view: 'side' }],
  [/not used and the wreck|triang|exit of the rocket/, { kind: 'glide', ias: 92, agl: 70, pull: 99, view: 'close', t0: 9, after: 40 }], [/300 ft in a G5/, { cmp: 'low', view: 'side' }], [/5,000 ft|which situation|briefing/i, { kind: 'climb', ias: 91, agl: 1000, pull: 3, view: 'side' }],
];
const sceneOf = q => { const o = QOWN.find(x => x[0].test(q.q)); return o ? o[1] : QSCENE[q.type]; };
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
