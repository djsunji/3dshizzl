// Übung: Fragen aus 06-fragen.js, gemischt oder nach Thema. Manche zeigen ein Stationszeichen über der Frage. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['iso', 'Isobars'], ['wind', 'Wind'], ['plot', 'Station'], ['front', 'Fronts'], ['fc', 'Forecast']];
let qseed = (Date.now() & 0xffffff) + 7;
const qrnd = () => { qseed = (qseed + 0x6D2B79F5) | 0; let t = Math.imul(qseed ^ (qseed >>> 15), 1 | qseed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const QZ = { type: 'all', score: { n: 0, ok: 0 }, answered: false };
try { const r = JSON.parse(localStorage.getItem('bodenkarte-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('bodenkarte-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function qShow(s) { Object.assign(S, DEF, { lift: S.lift, rel: S.rel }, s); S.o = S.mode === 'plot' ? s.o || exObs(S.ex) : null; placeMark(); buildViews(); go(s.view || (S.mode === 'plot' ? 'scene' : 'chart')); syncUi(); }
function qFig() { const c = $('#qFig'), f = S.quiz && S.quiz.fig; if (!c || !f) return; const g = c.getContext('2d'), I = inkC(), r = f.only ? 22 : 17; g.fillStyle = I.pan; g.fillRect(0, 0, c.width, c.height); drawPlot(g, c.width / 2, c.height / 2, r, f.o, { ink: I.ink, halo: '', bg: I.pan, lvl: 1, only: f.only, len: f.only ? 5.6 : 6 }); }
function newQuestion() {
  let q = null; const last = S.quiz && S.quiz.q; for (let i = 0; i < 12; i++) { q = FRAGEN.makeQ(qrnd, QZ.type === 'all' ? null : QZ.type); if (q.q !== last) break; }
  S.quiz = q; QZ.answered = false; TK2.cur = null; $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + (q.fig ? '<canvas id="qFig" width="480" height="290" aria-label="Station plot for the question"></canvas>' : '') + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  // Was die Antwort verrät, erst nach der Antwort zeigen
  const s = Object.assign({}, q.show); if (s.mode === 'plot') s.part = ''; qShow(s); qFig(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  if (q.after) { if (q.after.mode === 'plot') qShow(q.after); else Object.assign(S, q.after); } else if (q.show.part) S.part = q.show.part; refresh(); syncUi();
}
function quizOff() { S.quiz = null; }
