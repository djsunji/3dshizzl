// Übung: Rechenfragen mit Zufallszahlen und feste Fragen (makeQuestion in 05-rechnen.js). Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['rules', 'Rules'], ['factor', 'Factors'], ['surface', 'Surface'], ['slope', 'Slope'], ['landing', 'Landing']], QZ = { type: 'all', rnd: P.rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('klasse-b-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('klasse-b-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene, ohne den Balken, der die Lösung zeigen würde
const QSC = { to: ['to', {}, 'chase'], grass: ['to', { surf: 'grass' }, 'low'], wetgrass: ['to', { surf: 'grasswet' }, 'low'], up: ['to', { slope: 2 }, 'slope'], grassup: ['to', { surf: 'grass', slope: 2, len: 1000 }, 'chase'], ld: ['ld', {}, 'side'], ldwet: ['ld', { surf: 'pavedwet' }, 'chase'], ldgrass: ['ld', { surf: 'grass' }, 'low'] }, QTY = { rules: 'to', wind: 'to', factor: 'to', surface: 'grass', slope: 'up', landing: 'ld' };
function newQuestion() {
  if (!QZ.saved) QZ.saved = { c: S.c, mode: S.mode, go: S.go, climb: S.climb, ghost: S.ghost, bar: S.bar };
  const q = P.makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSC[q.sc || QTY[q.type]]; S.quiz = q; QZ.answered = false; S.mode = sc[0]; S.c = { ...P.defaults(), ...sc[1] }; S.go = 'go'; S.climb = 'vx'; S.ghost = null; S.bar = false; recompute(); buildViews(); placeCraft(); go(sc[2]); S.play = true;
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>'; box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
}
function quizOff() { S.quiz = null; if (QZ.saved) { Object.assign(S, QZ.saved); QZ.saved = null; } }
