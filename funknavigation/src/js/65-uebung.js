// Übung: zufällige Lage, man liest das Instrument und wählt die Antwort. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['radial', 'Radial'], ['qdm', 'QDM'], ['ndbqdm', 'ADF'], ['tofrom', 'TO / FROM'], ['side', 'Course side'], ['slant', 'Slant range'], ['turn', 'Intercept']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('funknavigation-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('funknavigation-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  if (!QZ.saved) QZ.saved = { rose: S.rose, rays: S.rays, inst: S.inst.slice() };
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type);
  S.quiz = q; QZ.answered = false;
  Object.assign(S, { tf: false, cone: false, slant: false, night: false, ws: 0, rose: false, rays: false, play: false, obs: q.obs, inst: q.inst.slice() });
  S.ac.ft = q.p.ft; placeAc({ x: q.p.x, z: q.p.z }, q.p.hdg); S.hdg = q.p.hdg; setMode('hdg');
  document.body.classList.add('quiz-on');
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  applyTheme(); go('chase'); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  // Auflösung im Bild: Linien, Rose und Werte zeigen
  S.rays = true; S.rose = true; document.body.classList.remove('quiz-on'); changed(); syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null; document.body.classList.remove('quiz-on');
  if (QZ.saved) { S.rose = QZ.saved.rose; S.rays = QZ.saved.rays; S.inst = QZ.saved.inst; QZ.saved = null; }
  S.play = true; changed();
}
