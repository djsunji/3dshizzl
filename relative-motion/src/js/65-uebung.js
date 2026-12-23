// Übung: Fragen aus 06-fragen.js. Vor der Antwort warten die Flugzeuge am Start. Bei «Judge it» schaust du aus dem Fenster, das Bild hält vor der
// Begegnung an. Nach der Antwort fliegt der ganze Fall. Punkte bleiben im Browser (localStorage).
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, q: null };
try { const r = JSON.parse(localStorage.getItem('relative-motion-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('relative-motion-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  const q = QZ.q = makeQuestion(QZ.rnd, QZ.type, QZ.q), F = fly(q.k, q.v); QZ.answered = false;
  load(q.k, q.v, { mode: 'practice', view: q.judge ? 'eye' : q.view, blind: true, frz: !q.judge, stop: q.judge ? Math.min(F.T, F.cpa.t) * 0.66 : 0 });
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  load(q.k, q.v, { mode: 'practice', view: q.judge ? 'over' : q.view }); const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
}
