// Übung: Aufgaben mit zufälligen Zahlen (makeQuestion in 05-rechnen.js), dazu die Lage auf dem Globus. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['lmt', 'LMT and UTC'], ['lmt2', 'LMT to LMT'], ['zone', 'Zone at sea'], ['sunset', 'Sunrise, sunset'], ['date', 'Time and date'], ['arrive', 'Arrival time'], ['twilight', 'Twilight']];
let qs = (Date.now() & 0xffff) + 7; const qrnd = () => (qs = (qs * 16807) % 2147483647) / 2147483647;
const QZ = { type: 'all', q: null, done: false, score: { n: 0, ok: 0 } };
try { const r = JSON.parse(localStorage.getItem('zeit-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); });
function saveScore() { try { localStorage.setItem('zeit-quiz', JSON.stringify(QZ.score)); } catch (e) {} const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() { QZ.q = makeQuestion(qrnd, QZ.type === 'all' ? null : QZ.type); QZ.done = false; showQuestion(); }
// Bild zur Aufgabe: Ort und Karte; Ring und Zeiten erst nach der Antwort
function quizPic() {
  const q = QZ.q.set, tw = q.map === 'twi'; Object.assign(S, { mode: tw ? 'sun' : 'time', quiz: QZ.done ? 'done' : 'open', play: false, ev: '', until: null, map: QZ.done || tw ? q.map || 'day' : 'day', ring: QZ.done && !tw, idl: q.map === 'dates', circ: false }); S.t = ((q.day || 79) - 1) * 24 + (q.utc === undefined ? 12 : QZ.done || tw ? q.utc : 12);
  if (q.lon !== undefined) { S.place = ''; S.lat = q.lat === undefined ? 0 : q.lat; S.lon = q.lon; } else setPlace('ZRH');
}
function showQuestion() {
  const q = QZ.q; quizPic(); updCur(); go(S.mode === 'sun' ? 'edge' : q.set.lon !== undefined ? 'globe' : 'pole', true); syncUi(); $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); saveScore();
}
function answer(j) {
  if (QZ.done) return; QZ.done = true; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; quizPic(); updCur(); if (S.mode === 'time') go('pole'); syncUi();
}
