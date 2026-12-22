// Übung: Aufgaben mit zufälligen Zahlen (makeQuestion in 05-rechnen.js), Bild zur Aufgabe auf der Karte. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['grid', 'True to grid'], ['true', 'Grid to true'], ['south', 'The south'], ['griv', 'Grivation'], ['datum', 'Other datum'], ['line', 'Straight line'], ['gyro', 'Gyro drift']];
let qs = (Date.now() & 0xffff) + 7; const qrnd = () => (qs = (qs * 16807) % 2147483647) / 2147483647;
const QZ = { type: 'all', q: null, done: false, score: { n: 0, ok: 0 } };
try { const r = JSON.parse(localStorage.getItem('polar-grid-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); });
function saveScore() { try { localStorage.setItem('polar-grid-quiz', JSON.stringify(QZ.score)); } catch (e) {} const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() { QZ.q = makeQuestion(qrnd, QZ.type === 'all' ? null : QZ.type); QZ.done = false; showQuestion(); }
// Bild: Ort und wahrer Kurs; Gitter-Nord und Werte erst nach der Antwort
function quizPic() {
  const q = QZ.q, g = q.type === 'gyro', gt = q.type === 'true' || q.type === 'griv'; Object.assign(S, { mode: 'probe', quiz: QZ.done ? null : 'open', chart: 1, map: 'none', vec: false, ring: gt ? 'g' : 't', norths: QZ.done ? 'tg' : gt ? 'g' : 't', grid: QZ.done || gt || q.type === 'datum', lat: clamp(q.ll[0], -89.9, 89.9), lon: q.ll[1], tt: q.tt, lon0: q.lon0, line: q.end ? q.ll + ';' + q.end : '' }); if (g) { S.grid = false; S.norths = 't'; }
}
function showQuestion() {
  const q = QZ.q; quizPic(); go2('pole'); $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); saveScore();
}
function answer(j) {
  if (QZ.done) return; QZ.done = true; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; quizPic(); syncUi();
}
