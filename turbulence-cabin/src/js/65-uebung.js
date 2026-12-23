// Übungsfragen (QBANK in 05-rechnen.js) und «Your turn»: die Besatzung bis zur Böe führen.
const QT = [['all', 'Mixed'], ['ride', 'The gust'], ['num', 'Numbers'], ['crew', 'Cabin crew'], ['fd', 'Pilots']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('turbulence-cabin-quiz', { n: 0, ok: 0 }), answered: false, on: false };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('turbulence-cabin-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// ruhige Szene je Thema, damit das Bild keine Antwort verrät
const QSC = { ride: 'seat', num: 'out', crew: 'aisle', fd: 'deck' };
function newQuestion() {
  const q = TC.question(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q); reset(); S.prof = 'calm'; S.belts = BSET.tight.slice(); S.share = 100; S.quiz = q; QZ.answered = false; QZ.on = true; document.body.classList.add('quiz-on'); setMode('ride', 0, QSC[q.type], false);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('turbulence-cabin-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }

/* ---------- Your turn: die Uhr läuft nur, während eine Aufgabe läuft ---------- */
const TORD = ['serve', 'stow', 'near', 'pa', 'check', 'lock', 'jump', 'hot', 'gal'];
$('#taskSeg').innerHTML = TORD.map(k => `<button type="button" data-k="${k}">${TC.TASK[k].n}<small>${TC.TASK[k].s} · ${TC.TASK[k].d} s</small></button>`).join('') + '<button type="button" data-k="wait" class="wide">Wait for the gust<small>Do nothing more</small></button>';
$$('#taskSeg [data-k]').forEach(b => b.addEventListener('click', () => doTask(b.dataset.k)));
function newCrew(w) { quizOff(); reset(); S.warn = w; setMode('crew', 0, inC() ? S.view : w === 'imm' ? 'near' : 'rear', true); }
function doTask(k) {
  if (!inC() || S.auto) newCrew(S.warn); if (R.tb !== null) return; if (k === 'wait') S.wait = true; else { if (S.list.includes(k)) return; S.list = [...S.list, k]; }
  const from = R.next; recompute(); S.t = Math.max(S.t, from - 0.05); S.play = true; changed(); syncUi();
}
function crewUi() {
  if (!inC()) return; const over = R.tb !== null, busy = S.t < R.next - 0.1 && !over;
  $$('#taskSeg [data-k]').forEach(b => { const k = b.dataset.k, u = S.list.indexOf(k), st = k === 'stow' && S.list.includes('lock') ? false : false; b.classList.toggle('used', u >= 0); b.disabled = !S.auto && (over || busy || u >= 0 || st); });
  const res = $('#crewRes'), show = over && S.t >= R.tb + 3; res.hidden = !show; if (show) { const J = TC.judge(R), h = `<b>${J.good ? 'Well done.' : J.you ? 'You are safe, but not everything was done.' : 'That went wrong.'}</b><ul>${J.list.map(([c, t]) => `<li class="${c}">${t}</li>`).join('')}</ul>`; if (res._h !== h) { res._h = h; res.innerHTML = h; } res.className = 'gres ' + (J.good ? 'ok' : 'bad'); }
  const left = Math.max(0, R.W - R.clk(Math.min(S.t, R.tb === null ? 1e9 : R.tb))); setHtml('#crewClk', `<b>${mmss(left)}</b><small>until the gust</small>`); $('#crewClk').classList.toggle('bad', left < 10);
}
$('#crewNew').addEventListener('click', () => newCrew(S.warn)); $('#crewAuto').addEventListener('click', () => act('plan:' + S.warn));
$$('#warnSeg [data-v]').forEach(b => b.addEventListener('click', () => newCrew(b.dataset.v)));
