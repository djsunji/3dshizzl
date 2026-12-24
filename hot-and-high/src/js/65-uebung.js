// Übungsfragen aus QBANK (05-rechnen.js). Punkte bleiben im Browser (localStorage).
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const save = () => { const o = { view: S.view }; for (const k of Object.keys(DEF)) o[k] = S[k]; return o; };
function restore(h) { if (!h.saved) return; Object.assign(S, h.saved); h.saved = null; FL_KEY = ''; flight(); startAt(...S.from); }
const QT = [['all', 'Mixed'], ['air', 'Thin air'], ['run', 'Runway'], ['climb', 'Climb'], ['load', 'Payload'], ['cabin', 'Cabin'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('hah-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}"${k === 'all' ? ' class="wide"' : ''}>${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('hah-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt, verrät aber keine Antwort
const QSCENE = { air: [{}, ['lift', -3], 'chase'], run: [{ cs: 'go' }, ['go', 6], 'rwy'], climb: [{ cs: 'eo' }, ['lift', 14], 'chase'], load: [{}, ['go', 2], 'chase'], cabin: [{ cs: 'land', w: 64 }, ['td', -12], 'pilot'], num: [{}, ['lift', 20], 'side'] };
function newQuestion() {
  if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 1, path: false }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('hah-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }
