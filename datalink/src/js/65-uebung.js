// Übung: Fragen aus QBANK (06-fragen.js), gemischt oder nach Thema. Das Bild zeigt den passenden Flug.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['acars', 'ACARS'], ['link', 'Links'], ['conn', 'Connection'], ['msg', 'Messages'], ['time', 'Time'], ['rule', 'Rules'], ['calc', 'Calculate']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('datalink-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('datalink-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema
const QSCENE = {
  acars: [{ nm: 0, fl: 0, kt: 0, on: false }, 'near', 'aoc:eng'], link: [{ lon: -30, cov: 'vhf' }, 'route', 'ask:lvl'], conn: [{ lon: -14.2 }, 'route', 'xfer:'], msg: [{ lon: -21 }, 'near', 'ask:wx'], time: [{ lon: -36 }, 'route', 'ask:lvl'], rule: [{ lon: -21, cov: 'rule' }, 'route', ''], calc: [{ lon: -10 }, 'near', 'ask:lvl'],
};
function newQuestion() {
  if (!QZ.saved) QZ.saved = { CFG, cov: S.cov, ins: S.ins, rate: S.rate, view: S.view };
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; CFG = Object.assign({}, DEF, sc[0]); S.cov = CFG.cov; S.ins = ''; S.rate = 4; S.play = true; restart();
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[1]); if (sc[2]) runL(sc[2]); syncUi(); showScore();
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
  if (QZ.saved) { const o = QZ.saved; QZ.saved = null; CFG = o.CFG; S.cov = o.cov; S.ins = o.ins; S.rate = o.rate; restart(); }
  S.play = true; callT = 0;
}
