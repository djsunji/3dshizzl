// Übungsfragen (QBANK in 05-rechnen.js) und «Your turn»: die richtige Reihenfolge in Kabine und Cockpit finden.
const QT = [['all', 'Mixed'], ['bat', 'Battery'], ['act', 'Cabin'], ['deck', 'Cockpit'], ['rule', 'Rules']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('lithium-quiz', { n: 0, ok: 0 }), answered: false, on: false };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('lithium-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema so, dass das Bild keine Antwort verrät
const QSC = { bat: ['bat', 0, 'dev'], act: ['cab', 0, 'all'], deck: ['deck', 0, 'crew'], rule: ['rule', 0, 'bags'] };
function newQuestion() {
  trainOff(); const q = LB.question(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), z = QSC[q.type]; Object.assign(S, DEF, { does: [], st: {}, item: 'dev', w: 15, cnt: 1 }); S.quiz = q; QZ.answered = false; QZ.on = true; document.body.classList.add('quiz-on'); setMode(z[0], z[1], z[2], false);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('lithium-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }

/* ---------- Your turn ---------- */
const TR = { on: false, sc: 'cab', done: [], miss: 0, tries: 0 };
const shuf = (L, seed) => { const r = rng(seed), a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const stepName = (sc, q) => (q.k === 'src' ? { n: PL().src, s: PL().srcS } : q);
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${h}</b> ${t}`; e.scrollIntoView({ block: 'nearest' }); }
function trainBtns(sc) { const L = shuf([...LB.listOf(sc), ...LB.TRAPS[sc]], sc === 'cab' ? 5 : 8), box = $(sc === 'cab' ? '#cabBtns' : '#deckBtns'); box.innerHTML = L.map(q => `<button type="button" data-k="${q.k}"></button>`).join(''); box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => doTask(sc, b.dataset.k))); }
function trainUi() {
  for (const sc of ['cab', 'deck']) { const L = [...LB.listOf(sc), ...LB.TRAPS[sc]]; $$((sc === 'cab' ? '#cabBtns' : '#deckBtns') + ' [data-k]').forEach(b => { const q = L.find(x => x.k === b.dataset.k), nm = stepName(sc, q), act_ = S.mode === sc, st = S.st[q.k], d = act_ && st !== undefined && (S.auto ? S.t >= st : true), i = act_ && !S.auto ? TR.done.indexOf(q.k) : -1, h = nm.n + `<small>${i >= 0 ? 'step ' + (i + 1) : nm.s}</small>`; b.classList.toggle('used', d); b.disabled = act_ && !S.auto && d; if (b._h !== h) { b._h = h; b.innerHTML = h; } }); }
}
function trainOff() { TR.on = false; TR.done = []; TR.miss = 0; for (const id of ['#cabRes', '#deckRes']) $(id).hidden = true; }
function newTrain(sc, auto) { quizOff(); trainOff(); TR.sc = sc; S.no = ''; S.late = 0; S.rate = 1; S.st = {}; S.auto = auto; TR.on = !auto; setMode(sc, 18, S.mode === sc ? S.view : null, true); }
function doTask(sc, k) {
  const id = sc === 'cab' ? '#cabRes' : '#deckRes'; if (S.mode !== sc || S.auto || !TR.on) newTrain(sc, false); if (S.st[k] !== undefined) return;
  const tr = LB.TRAPS[sc].find(q => q.k === k); if (tr) { TR.miss++; verdict(id, false, 'Dangerous.', tr.w); return; }
  const w = LB.early(sc, TR.done, k); if (w) { TR.miss++; verdict(id, false, 'Not yet.', w); return; }
  S.st = Object.assign({}, S.st, { [k]: LB.startFor(sc, S.st, k, Math.max(S.t, LB.T0)) }); TR.done.push(k); $(id).hidden = true; recompute(); S.t = Math.max(S.t, Math.min(S.st[k] - 0.4, S.t + 6)); S.play = true;
  if (TR.done.length === LB.listOf(sc).length) { const n = R.B.lost, m = TR.miss; verdict(id, true, 'Fire under control.', `${n} of ${R.B.n} cell${R.B.n > 1 ? 's' : ''} burned. Water after ${mmss(R.clk(S.st.water) - R.t1)} min of fire.${m ? ` ${m} wrong or early step${m > 1 ? 's' : ''}.` : ' No wrong step.'}`); }
  changed(); syncUi();
}
trainBtns('cab'); trainBtns('deck');
for (const sc of ['cab', 'deck']) { $('#' + sc + 'New').addEventListener('click', () => newTrain(sc, false)); $('#' + sc + 'Auto').addEventListener('click', () => newTrain(sc, true)); }
