// Übung: «Where are you?» (Blick aus dem Cockpit, Ort auf der Karte antippen) und Fragen aus QB (05-rechnen.js). Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['chart', 'Chart'], ['time', 'Time'], ['off', 'Off the line'], ['plan', 'Decisions']];
const QZ = { kind: 'where', type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, where: { n: 0, sum: 0, best: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('sichtnavigation-quiz') || 'null'); if (r && r.score) { QZ.score = r.score; QZ.where = r.where; } } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$$('#pracSeg [data-k]').forEach(b => b.addEventListener('click', () => { QZ.kind = b.dataset.k; practice(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('sichtnavigation-quiz', JSON.stringify({ score: QZ.score, where: QZ.where })); } catch (e) {} }
function showScore() { const s = QZ.score, w = QZ.where; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); setOut('#wScore', w.n ? `${w.n} places · on average ${nm(w.sum / w.n)} off` : 'No places yet'); }
const QSCENE = { chart: [{ chart: 1, seg: [0, 60], play: false }, ['s', 0], 'top'], time: [{ rate: 5 }, ['s', 24], 'chase'], off: [{ wind: 'real', fan: true, seg: [0, 40], pos: true }, ['s', 14], 'top'], plan: [{ mode: 'gyro', rate: 10 }, ['s', 10], 'chase'] };
function keep() { if (!QZ.saved) { QZ.saved = {}; for (const k of Object.keys(DEF)) QZ.saved[k] = S[k]; QZ.saved.view = S.view; QZ.saved.from = S.from; } }
function practice() { $$('#pracSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.kind)); $('#whereBox').hidden = QZ.kind !== 'where'; $('#quizBox').hidden = QZ.kind === 'where'; if (QZ.kind === 'where') newPlace(); else newQuestion(); }
function newQuestion() {
  keep(); manOff(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); startAt(sc[1]); $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[2]); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; changed();
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; if (QZ.saved) { const s = QZ.saved; QZ.saved = null; manOff(); Object.assign(S, s); } S.play = true; changed(); }
