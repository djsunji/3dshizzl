// Übung: Aufgaben mit zufälligen Zahlen (makeQuestion in 08-fragen.js), dazu ein Bild in 3D. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['zd', 'Altitude and distance'], ['gha', 'GHA and SHA'], ['gp', 'Ground position'], ['icp', 'Position line'], ['watch', 'Watch error'], ['pole', 'Polaris'], ['turn', 'Turning Earth'], ['cut', 'Choice of stars'], ['exam', 'Then and now']];
let qs = (Date.now() & 0xffff) + 7; const qrnd = () => (qs = (qs * 16807) % 2147483647) / 2147483647, setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const QZ = { type: 'all', q: null, done: false, score: { n: 0, ok: 0 } };
try { const r = JSON.parse(localStorage.getItem('star-navigation-quiz') || 'null'); if (r && r.n >= 0 && r.ok >= 0) QZ.score = { n: +r.n, ok: +r.ok }; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); });
function saveScore() { try { localStorage.setItem('star-navigation-quiz', JSON.stringify(QZ.score)); } catch (e) {} const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() { QZ.q = makeQuestion(qrnd, QZ.type === 'all' ? null : QZ.type); QZ.done = false; showQuestion(); }
// Bild zur Aufgabe. Schilder mit Zahlen erscheinen erst nach der Antwort
function quizPic() {
  const q = QZ.q.set; Object.assign(S, BASE, { cam: null, az: null, trailDir: null, until: null, quiz: QZ.done ? 'done' : 'open', truth: QZ.done }); setPlace('sea');
  if (q.sheet) { Object.assign(S, { mode: 'fix', view: 'sheet', watch: QZ.done && q.watch ? q.watch : 0, n: QZ.q.k === 'icp' ? 1 : 3, step: QZ.q.k === 'cut' && !QZ.done ? 3 : 9 }); return; } if (q.deck) { Object.assign(S, { mode: 'sext', view: 'deck', sel: 'Capella' }); return; }
  S.view = 'globe'; S.show = q.show; if (q.sel) S.sel = q.sel; if (q.gha !== undefined) S.t += n360(q.gha - ghaOf(starOf(S.sel)[0], S.t)) / 15.041; if (q.show === 'pole') { S.sel = 'Polaris'; S.ll = [q.lat, -30]; S.cam = 'side'; } if (q.show === 'addr') { S.sel = 'Capella'; S.cam = ADC; }
  if (q.h) { const g = gpOf(starOf(S.sel), S.t); S.ll = dest(g, 60, (90 - q.h) * 60); }
}
function showQuestion() {
  const q = QZ.q; quizPic(); updCur(); go(S.view, true); syncUi(); $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); saveScore();
}
function answer(j) {
  if (QZ.done) return; QZ.done = true; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; quizPic(); updCur(); go(S.view); syncUi();
}
