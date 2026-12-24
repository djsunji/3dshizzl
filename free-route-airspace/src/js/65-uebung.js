// Übung: Fragen aus 06-fragen.js, gemischt oder nach Thema. Das Bild zeigt den passenden Ort. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['def', 'Basics'], ['pts', 'Points'], ['rule', 'Rules'], ['opt', 'Best route'], ['atc', 'Control']];
let qseed = (Date.now() & 0xffffff) + 7;
const qrnd = () => { qseed = (qseed + 0x6D2B79F5) | 0; let t = Math.imul(qseed ^ (qseed >>> 15), 1 | qseed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const QZ = { type: 'all', score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('free-route-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('free-route-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  let q = null; const last = S.quiz && S.quiz.q; for (let i = 0; i < 12; i++) { q = FRAGEN.makeQ(qrnd, QZ.type === 'all' ? null : QZ.type); if (q.q !== last) break; }
  const s = q.show; Object.assign(S, DEF); for (const k of Object.keys(s)) if (k in DEF) S[k] = s[k]; if (S.mode === 'plan') { setTask(S.task); setMid('sol'); } S.quiz = q; QZ.answered = false;
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  refresh(); buildViews(); go(s.view); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  changed();
}
function quizOff() { S.quiz = null; }
