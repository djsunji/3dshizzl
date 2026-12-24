// Übungsfragen (QBANK in 05-rechnen.js), «Your turn» in der Kabine, der Funkspruch in der richtigen Reihenfolge und die Wahl des Platzes.
const QT = [['all', 'Mixed'], ['pat', 'Patient'], ['cab', 'Cabin'], ['deck', 'Cockpit'], ['map', 'Divert']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('medical-diversion-quiz', { n: 0, ok: 0 }), answered: false, on: false };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('medical-diversion-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema so, dass das Bild keine Antwort verrät
const QSC = { pat: ['pat', 0, 'body'], cab: ['cab', 0, 'all'], deck: ['deck', 0, 'crew'], map: ['map', 0, 'all'] };
function newQuestion() {
  trainOff(); const q = MD.question(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), z = QSC[q.type]; Object.assign(S, DEF, { st: {}, cs: z[0] === 'cab' ? 'arrest' : 'faint' }); S.quiz = q; QZ.answered = false; QZ.on = true; document.body.classList.add('quiz-on'); setMode(z[0], z[1], z[2], false);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('medical-diversion-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }

/* ---------- Kabine: Your turn ---------- */
const TR = { on: false, done: [], miss: 0 }, PT_ = { done: [], miss: 0 }, MT = { on: false, n: 0, ok: 0, tried: false };
const shuf = (L, seed) => { const r = rng(seed), a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${h}</b> ${t}`; e.scrollIntoView({ block: 'nearest' }); }
{ const box = $('#cabBtns'); box.innerHTML = shuf([...MD.STEPS, ...MD.TRAPS], 5).map(q => `<button type="button" data-k="${q.k}"></button>`).join(''); box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => doTask(b.dataset.k))); }
function trainUi() {
  const L = [...MD.STEPS, ...MD.TRAPS], ar = S.mode === 'cab' && S.cs === 'arrest'; $('#cabTrain').hidden = S.mode === 'cab' && S.cs !== 'arrest';
  $$('#cabBtns [data-k]').forEach(b => { const q = L.find(x => x.k === b.dataset.k), st = S.st[q.k], d = ar && st !== undefined && (S.auto ? S.t >= st : true), i = ar && !S.auto ? TR.done.indexOf(q.k) : -1, h = q.n + `<small>${i >= 0 ? 'step ' + (i + 1) : q.s}</small>`; b.classList.toggle('used', d); b.disabled = ar && !S.auto && d; if (b._h !== h) { b._h = h; b.innerHTML = h; } });
}
function trainOff() { TR.on = false; TR.done = []; TR.miss = 0; MT.on = false; for (const id of ['#cabRes', '#mapRes', '#mapTask']) $(id).hidden = true; }
function newTrain(auto) { quizOff(); trainOff(); S.cs = 'arrest'; S.skip = ''; S.late = 0; S.rate = 1; S.st = {}; S.auto = auto; TR.on = !auto; setMode('cab', 4, S.mode === 'cab' && S.view !== 'stand' ? S.view : 'help', true); }
const minOf = t => R.clk(t) / 60, chance = () => (R.shock > 1e8 ? 0 : MD.survive(minOf(Math.min(R.cpr, R.shock)), minOf(R.shock), minOf(R.shock)));
function doTask(k) {
  const id = '#cabRes'; if (S.mode !== 'cab' || S.cs !== 'arrest' || S.auto || !TR.on) newTrain(false); if (S.st[k] !== undefined) return;
  const tr = MD.TRAPS.find(q => q.k === k); if (tr) { TR.miss++; verdict(id, false, 'Dangerous.', tr.w); return; }
  const w = MD.early(TR.done, k); if (w) { TR.miss++; verdict(id, false, 'Not yet.', w); return; }
  S.st = Object.assign({}, S.st, { [k]: MD.startFor(S.st, k, Math.max(S.t, MD.T0)) }); TR.done.push(k); $(id).hidden = true; recompute(); S.t = Math.max(S.t, Math.min(S.st[k] - 0.4, S.t + 6)); S.play = true; if (k === 'land') go('stand');
  if (R.all) { const m = TR.miss; verdict(id, true, 'Passenger handed over.', `First compression after ${mmss(R.clk(R.cpr))} min, shock after ${mmss(R.clk(R.shock))} min.${m ? ` ${m} wrong or early step${m > 1 ? 's' : ''}.` : ' No wrong step.'}`); }
  changed(); syncUi();
}
$('#cabNew').addEventListener('click', () => newTrain(false)); $('#cabAuto').addEventListener('click', () => newTrain(true));

/* ---------- Cockpit: PAN PAN in der richtigen Reihenfolge ---------- */
const PANL = shuf([...MD.PAN.map((q, i) => ({ t: q[0], s: q[1], i })), ...MD.PANX.map(q => ({ t: q[0], s: q[1], i: -1, w: q[2] }))], 11);
{ const box = $('#panBtns'); box.innerHTML = PANL.map((q, j) => `<button type="button" class="wide" data-j="${j}"></button>`).join(''); box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => doPan(+b.dataset.j))); }
function panUi() { $$('#panBtns [data-j]').forEach(b => { const q = PANL[+b.dataset.j], n = PT_.done.indexOf(q.i), h = q.t + `<small>${n >= 0 && q.i >= 0 ? n + 1 + '. ' + q.s : '&nbsp;'}</small>`; b.classList.toggle('used', n >= 0 && q.i >= 0); b.disabled = n >= 0 && q.i >= 0; if (b._h !== h) { b._h = h; b.innerHTML = h; } }); }
function newPan() { PT_.done = []; PT_.miss = 0; $('#panRes').hidden = true; panUi(); }
function doPan(j) {
  const q = PANL[j], n = PT_.done.length, id = '#panRes'; if (q.i < 0) { PT_.miss++; verdict(id, false, 'Wrong signal.', q.w); return; }
  if (q.i !== n) { PT_.miss++; verdict(id, false, 'Not yet.', `Next comes: <b>${MD.PAN[n][1].toLowerCase()}</b>.`); return; }
  PT_.done.push(q.i); $(id).hidden = true; if (S.mode === 'deck') { S.t = 53 + n * 1.6; S.play = true; } if (PT_.done.length === MD.PAN.length) verdict(id, true, 'Complete.', PT_.miss ? `${PT_.miss} wrong or early choice${PT_.miss > 1 ? 's' : ''}.` : 'Every part at the right place.'); panUi(); changed(); syncUi();
}
$('#panNew').addEventListener('click', newPan); panUi();

/* ---------- Karte: wohin? ---------- */
const CSN = { heart: 'chest pain, suspected heart attack', stroke: 'suspected stroke', arrest: 'cardiac arrest, pulse is back', faint: 'fainted, has fully recovered', infect: 'fever and rash, stable', dead: 'resuscitation ended without success' };
function newCase() {
  quizOff(); trainOff(); const r = QZ.rnd, L = ['heart', 'stroke', 'arrest', 'heart', 'stroke', 'arrest', 'faint', 'infect', 'dead'], D_ = Object.keys(MD.DAY); let cs; do cs = L[Math.floor(r() * L.length)]; while (cs === S.cs);
  Object.assign(S, { cs, m: 20 + Math.floor(r() * 20) * 5, day: D_[Math.floor(r() * D_.length)], sel: '', bars: false }); MT.on = true; MT.tried = false; const q = MD.at(S.m), e = $('#mapTask'); setMode('map', 0, 'near', true);
  e.hidden = false; e.innerHTML = `<b>Minute ${S.m}, FL ${Math.round(q.fl / 10) * 10}.</b> Passenger: ${CSN[cs]}. ${MD.DAY[S.day].n}: ${MD.DAY[S.day].s.charAt(0).toLowerCase() + MD.DAY[S.day].s.slice(1)}. Tap an aerodrome.`; $('#mapRes').hidden = true;
}
function mapVerdict() {
  if (S.tab !== 'map' || !S.sel) return; const j = MD.judge(S.sel, S.m, S.cs, S.day); if (MT.on && !MT.tried) { MT.n++; if (j.ok) MT.ok++; MT.tried = true; } S.bars = true; verdict('#mapRes', j.ok, j.h, j.t); syncUi();
}
$('#mapNew').addEventListener('click', newCase);
