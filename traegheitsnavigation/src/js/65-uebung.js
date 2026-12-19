// Übung: Zahlenaufgaben (Erddrehung, Breite, Driftrate, Schuler, Neigung) und Wissensfragen. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['rate', 'Earth rate'], ['lat', 'Latitude'], ['drift', 'Drift rate'], ['schuler', 'Schuler'], ['tilt', 'Tilt'], ['concept', 'Knowledge']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('traegheitsnavigation-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('traegheitsnavigation-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type);
  S.quiz = q; QZ.answered = false;
  // passendes Bild zur Aufgabe
  if (q.type === 'rate' || q.type === 'lat') {
    const best = Object.keys(PLACES).reduce((b, k) => Math.abs(PLACES[k].lat - q.sc.lat) < Math.abs(PLACES[b].lat - q.sc.lat) ? k : b, 'zrh');
    Object.assign(S, { apt: best, ir: ['nav', 'nav', 'nav'], at: 560, er: true, erAlways: true, moved: 0 }); S.pos = apt().lat; setPlace('gate', 'earth');
  } else if (q.type === 'drift' || q.type === 'schuler') { Object.assign(S, { err: q.type === 'schuler' ? 'bias' : 'all', ft: 0, vert: q.type === 'schuler', gnss: false, outage: false, mix: true, show: [q.type !== 'schuler', q.type !== 'schuler', q.type !== 'schuler'], exag: q.type === 'schuler' ? 100 : 40 }); setPlace('globe', q.type === 'schuler' ? 'side' : 'route'); }
  else if (q.type === 'tilt') { Object.assign(S, { ir: ['nav', 'nav', 'nav'], at: 15, arate: 10, moved: 0 }); setPlace('gate', 'plat'); }
  else { Object.assign(S, { mot: 'yaw', rate: 20, dither: true }); setPlace('unit', 'all'); }
  S.play = true;
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  S.play = true; changed();
}
function quizOff() { if (!S.quiz) return; S.quiz = null; changed(); }
