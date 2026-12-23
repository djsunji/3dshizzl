// Eigene Führung: Reiter «Vector» (Kurse und Höhen zum ILS) und «Talkdown» (PAR sprechen), dazu die Übungsfragen aus QBANK.
let vecN = 0, vecW = 0, tkLvl = 'easy'; const GR = rng((Date.now() & 0xffff) + 3);
const gameOver = () => !!FL && FL.live && FL.end < 1e8 && S.t >= FL.end - 0.3;
function newVecGame(keep) { if (!keep) vecN++; startLive(newVec(vecN + 2, vecW), 'gv'); S.wk = vecW; S.rate = 4; say('info', '', 'Bring it to the ILS of runway 27', 6000); S.play = true; gameUi(true); }
function newTalkGame() { startLive(newTalk(GR, tkLvl), 'gt'); S.wk = FL.o.wk; S.rate = 1; say('info', '', 'Start talking', 5000); S.play = true; gameUi(true); }
function vecCmd(k, v) {
  if (S.scn !== 'gv' || gameOver()) return; const s = FL.s, c = s.c, a = s.a; document.body.classList.add('gm-on'); if (k === 'h') { if (a.ph !== 'vec') return; c.h = w360(Math.round((c.h + v) / 5) * 5); s.atc(`Turn ${v > 0 ? 'right' : 'left'} heading ${p3(c.h)}`); }
  if (k === 'ft') { if (a.ph !== 'vec') return; const d = v < a.ft - 50; c.ft = v; s.atc(`${d ? 'Descend' : Math.abs(v - a.ft) <= 50 ? 'Maintain' : 'Climb'}${Math.abs(v - a.ft) <= 50 ? '' : ' to'} ${fmt(v)} feet`); } if (k === 'kt') { c.kt = v; s.atc(`Speed ${v} knots`); }
  if (k === 'ils') { c.app = !c.app; s.atc(c.app ? 'Cleared ILS runway 27, report established' : 'Cancel approach clearance, continue heading'); } S.play = true; gameUi(true);
}
$$('#vecH [data-h]').forEach(b => b.addEventListener('click', () => vecCmd('h', +b.dataset.h))); $$('#vecA [data-f]').forEach(b => b.addEventListener('click', () => vecCmd('ft', +b.dataset.f))); $$('#vecS [data-k]').forEach(b => b.addEventListener('click', () => vecCmd('kt', +b.dataset.k)));
$('#vecI').addEventListener('click', () => vecCmd('ils')); $('#vecNew').addEventListener('click', () => { newVecGame(); go(S.view); syncUi(); }); $('#vecRe').addEventListener('click', () => { newVecGame(true); go(S.view); syncUi(); });
$$('#vecW [data-w]').forEach(b => b.addEventListener('click', () => { vecW = +b.dataset.w; newVecGame(true); go(S.view); syncUi(); }));
function tkCmd(k, v) { if (S.scn !== 'gt' || gameOver()) return; document.body.classList.add('gm-on'); talk(FL.s, k, v); S.play = true; gameUi(true); }
$$('#tkH [data-h]').forEach(b => b.addEventListener('click', () => tkCmd('h', +b.dataset.h))); $$('#tkV [data-e]').forEach(b => b.addEventListener('click', () => tkCmd('v', b.dataset.e))); $('#tkOk').addEventListener('click', () => tkCmd('ok'));
$('#tkNew').addEventListener('click', () => { newTalkGame(); go(S.view); syncUi(); }); $$('#tkL [data-l]').forEach(b => b.addEventListener('click', () => { tkLvl = b.dataset.l; newTalkGame(); go(S.view); syncUi(); }));
$$('[data-voice]').forEach(e => e.addEventListener('change', () => { S.voice = e.checked; if (S.voice) speak('Voice on'); else hush(); }));
const row3 = L => L.map(([a, b, ok]) => `<tr><td>${a}</td><td class="${ok ? 'y' : 'n'}">${b}</td></tr>`).join('');
function gameUi() {
  if (!FL || !FL.live) return; const s = FL.s, a = S.ac || s.a, pr = (q, f) => $$(q).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  if (S.scn === 'gv') {
    const free = s.a.ph === 'vec' && !gameOver(), m = mvaAt(a.x, a.z), low = a.ft < m.ft - 20 && free; $$('#vecH button,#vecA button').forEach(b => { b.disabled = !free; }); $('#vecI').disabled = !free; $('#vecI').setAttribute('aria-pressed', !!s.c.app); setOut('#vecI', s.c.app ? 'Cleared ILS 27 ✓' : 'Clear for ILS 27');
    pr('#vecA [data-f]', d => +d.f === s.c.ft); pr('#vecS [data-k]', d => +d.k === s.c.kt); pr('#vecW [data-w]', d => +d.w === vecW);
    setOut('#vecT', tr('Assigned heading', p3(s.c.h) + '°') + tr('Track over the ground', p3(a.trk) + '°') + tr('Altitude', ftH(a.ft) + (free ? ', minimum ' + fmt(m.ft) : ''), low ? 'n' : '') + tr('To the centre line', mTx(a.r) + (a.r > 0 ? ' north' : ' south')));
    const R = $('#vecR'), end = s.P.gp !== undefined || s.P.ga !== undefined || FL.out; R.hidden = !end; if (end) { const q = scoreVec(s); R.className = 'gres ' + (q.ok ? 'ok' : 'bad'); setOut('#vecR', `<b>${FL.out ? 'The aircraft has left your airspace.' : q.ok ? 'Well vectored.' : s.P.ga !== undefined ? 'That ended in a go-around.' : 'It worked, but not well.'}</b><table class="res">${row3(q.L)}</table>`); }
  } else {
    const free = !gameOver() && s.P.dh === undefined && s.P.ga === undefined; $$('#tkH button,#tkV button,#tkOk').forEach(b => { b.disabled = !free; }); $$('#tkV button').forEach(b => { b.disabled = !free || s.a.ph !== 'par'; }); pr('#tkL [data-l]', d => d.l === tkLvl); const sl = free ? s.t - s.lastTalk : 0; $('#silB').style.width = clamp(sl / 5, 0, 1) * 100 + '%'; $('#silB').classList.toggle('bad', sl > 5); setOut('#silT', free ? (sl > 5 ? 'Say something!' : 'Silence ' + sl.toFixed(0) + ' s') : 'Approach finished');
    setOut('#tkT', tr('Heading given', p3(s.c.h) + '°') + tr('From touchdown', Math.max(0, a.nm).toFixed(1) + ' NM') + tr('Rate of descent', fmt(Math.abs(Math.round(a.vs / 10) * 10)) + ' ft/min'));
    const R = $('#tkR'), end = s.P.dh !== undefined; R.hidden = !end; if (end) { const q = scoreTalk(s); R.className = 'gres ' + (q.ok ? 'ok' : 'bad'); setOut('#tkR', `<b>${s.P.ga !== undefined ? 'Too far off, the crew goes around.' : q.ok ? 'Precise talkdown.' : 'The crew sees the runway and corrects by eye.'}</b><table class="res">${row3(q.L)}</table>`); }
  }
}
/* ---------- Übungsfragen ---------- */
const QT = [['all', 'Mixed'], ['vec', 'Vectors'], ['fin', 'To final'], ['sra', 'SRA'], ['par', 'PAR'], ['talk', 'Talkdown'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('radar-vectors-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n], i) => `<button type="button" data-k="${k}"${i === 6 ? ' class="wide"' : ''}>${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('radar-vectors-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = { vec: [{ scn: 'drift', path: false }, ['go', 0], 'over'], fin: [{ scn: 'vec', plan: false }, ['base', 0], 'over'], sra: [{ scn: 'sra' }, ['gp', 0], 'side'], par: [{ scn: 'par' }, ['gp', 0], 'over'], talk: [{ scn: 'par' }, ['gp', 20], 'chase'], num: [{ scn: 'par' }, ['gp', 10], 'side'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  if (!QZ.saved) QZ.saved = save(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 2 }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]); $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); QZ.saved = null; }
