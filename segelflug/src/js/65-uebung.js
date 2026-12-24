// Übung: Fragen aus QBANK (05-rechnen.js), gemischt oder nach Thema. Das Bild zeigt einen passenden Flug. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['polar', 'Polar'], ['air', 'Wind and mass'], ['therm', 'Thermals'], ['stf', 'Speed to fly'], ['home', 'Final glide']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('segelflug-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('segelflug-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema; ohne Tangente und Werte, damit das Bild die Antwort nicht verrät
const QSCENE = { polar: [{ mode: 'pol', tan: false }, 'over'], air: [{ mode: 'pol', hw: 0, tan: false }, 'over'], therm: [{ mode: 'th', rate: 4 }, 'over'], stf: [{ mode: 'race', rate: 40 }, 'over'], home: [{ mode: 'home', km: 25, rate: 40 }, 'over'] };
function newQuestion() {
  if (!QZ.saved) { QZ.saved = { view: S.view }; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; }
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type]; S.quiz = q; QZ.answered = false; setup(sc[0], sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; changed(); syncUi();
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; const o = QZ.saved; QZ.saved = null; if (o) { const { view, ...r } = o; if (r.mode === 'man') r.mode = 'race'; setup(r, view); } }
