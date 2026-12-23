// Übung: gerechnete Fragen, Verständnisfragen und Umrechnungen (05-rechnen.js). Vor der Antwort warten die Flugzeuge am Start, danach
// fliegt das Bild die gewählte Zahl gegen die exakte. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ...GROUPS, ['conv', 'Units']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, q: null };
try { const r = JSON.parse(localStorage.getItem('mental-maths-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('mental-maths-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  const q = QZ.q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, QZ.q); QZ.answered = false; const id = q.rule || 'met';
  Object.assign(S, { mode: 'quiz', rule: id, v: q.v || defs(id), val: 'm', hide: true, conv: q.type === 'conv', auto: true, rate: 1 }); restart(); S.play = false; flight(); placeAll(1);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(RULE[id].view, false, true); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = QZ.q, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  if (q.type !== 'conv') { S.hide = false; S.val = q.nums ? q.nums[j] : 'm'; restart(); flight(); placeAll(1); go(RULE[S.rule].view, false, true); }
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}${q.nums ? `<br>${ok ? 'The pink aircraft flies it' : 'The pink aircraft flies your answer'}: ${FL.txt.replace(/^./, c => c.toLowerCase())}.` : ''}`; syncUi();
}
