// Übung: Fragen mit neuen Zahlen. Vor der Antwort ist der Rechner leer, danach zeigt er die Schritte. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ...TG], QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, q: null };
try { const r = JSON.parse(localStorage.getItem('flight-computer-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); });
function saveScore() { try { localStorage.setItem('flight-computer-quiz', JSON.stringify(QZ.score)); } catch (e) {} const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  const q = QZ.q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type); QZ.answered = false; Object.assign(S, { mode: 'quiz', ms: null, task: q.id, v: q.v, hide: true, st: 0, play: false, flying: false, u: 0 }); solve(); S.view = 'face';
  STEP = isWind() ? { th: 0, s: q.id === 'xw' ? 0 : q.v.tas, sd: q.id === 'xw' ? 'G' : q.v.tas > 250 ? 'H' : 'L', m: [] } : { th: 0, m: [] }; $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); goals(); go('face'); syncUi(); saveScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b><br>${q.why}`; S.hide = false; solve(); S.play = true; setStep(0); if (phone()) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
