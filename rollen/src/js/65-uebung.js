// Übung: Schilder, Lichtsignale, Einwinker und Regeln. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['sign', 'Signs'], ['light', 'Lights'], ['marsh', 'Marshaller'], ['rule', 'Rules']];
const QZ = { type: 'all', rnd: X.rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('rollen-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('rollen-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSET = { hold: { mode: 'taxi', at: ['H1', 3.2], view: 'line', hold: 'H1', clr: ['HXW'] }, chase: { mode: 'taxi', at: ['I1', 60], view: 'chase', clr: [] }, cockpit: { mode: 'taxi', at: ['HXW', 260], view: 'cockpit', v: 12, clr: [] }, above: { mode: 'taxi', at: ['H1', 3.2], view: 'above', clr: ['HXW'] } };
function newQuestion() {
  const q = X.makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type);
  applySet(q.type === 'light' ? { mode: 'gun', sig: q.light, air: q.air, view: 'cockpit' } : q.type === 'marsh' ? { mode: 'stand', marsh: q.marsh, view: 'man' } : q.type === 'rule' ? QSET[q.view] : QSET.cockpit);
  S.quiz = q; QZ.answered = false;
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + (q.sign ? '<div class="qsign"></div>' : '') + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  if (q.sign) box.querySelector('.qsign').appendChild(drawSign(q.sign));
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered || !S.quiz) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  changed(); syncUi();
}
function quizOff() { if (!S.quiz) return; S.quiz = null; changed(); }
