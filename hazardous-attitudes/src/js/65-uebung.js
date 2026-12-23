// Übungen: Fragen (QBANK in 05-rechnen.js), Haltung raten, Handlungen nach dem Schreck, Selbsttest.
const QT = [['all', 'Mixed'], ['att', 'Attitudes'], ['ant', 'Antidotes'], ['sta', 'Startle'], ['act', 'Act']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('hazatt-quiz', { n: 0, ok: 0 }), answered: false, on: false };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('hazatt-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: ruhiger Reiseflug, damit das Bild keine Antwort verrät
const QSC = { att: 'crew', ant: 'crew', sta: 'body', act: 'behind' };
function newQuestion() {
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q); Object.assign(S, DEF, { mode: 'me' }); S.quiz = q; QZ.answered = false; QZ.on = true; document.body.classList.add('quiz-on'); S.mode = 'quiz'; startAt('go', 0);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(QSC[q.type], true); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('hazatt-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }
function verdict(id, ok, h, t) { const e = $(id); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${h}</b> ${t}`; e.scrollIntoView({ block: 'nearest' }); }

/* ---------- Haltung raten: zuerst die Haltung, dann das Gegenmittel ---------- */
const WH = { R: rng((Date.now() & 0xfffff) + 3), cs: null, half: false, done: false, miss: false, score: stGet('hazatt-who', { n: 0, ok: 0 }) };
function newWho(c) { quizOff(); WH.cs = c || randomThought(WH.R, WH.cs && WH.cs.tx); WH.half = WH.done = WH.miss = false; Object.assign(S, DEF, { mode: 'who' }); startAt('go', 0); go('crew', true); $('#whRes').hidden = true; whBtns(); syncUi(); $('#whBox').scrollIntoView({ block: 'nearest' }); }
function whBtns() { const h = WH.half; $('#whQ').innerHTML = `<b>“${WH.cs.tx}”</b>${h ? 'Which antidote fits?' : 'Which attitude is speaking?'}`; $('#whA').innerHTML = AKEYS.map(k => `<button type="button" data-k="${k}" class="wide">${h ? ATT[k].ant : ATT[k].n}</button>`).join(''); $$('#whA [data-k]').forEach(b => b.addEventListener('click', () => whPick(b.dataset.k))); }
function whPick(k) {
  if (WH.done) return; const q = ATT[WH.cs.k]; if (k !== WH.cs.k) { WH.miss = true; const b = $(`#whA [data-k="${k}"]`); b.disabled = true; verdict('#whRes', false, 'Not this one.', WH.half ? `That sentence answers ${ATT[k].n.toLowerCase()}.` : `${ATT[k].n} ${ATT[k].does}.`); return; }
  if (!WH.half) { WH.half = true; whBtns(); verdict('#whRes', true, q.n + '.', `This attitude ${q.does}. Now the antidote.`); syncUi(); return; }
  WH.done = true; WH.score.n++; if (!WH.miss) WH.score.ok++; stSet('hazatt-who', WH.score); $$('#whA button').forEach(b => { b.disabled = true; b.classList.toggle('used', b.dataset.k === k); }); verdict('#whRes', true, 'Right.', `“${q.ant}”`); syncUi();
}
function whUi() { const on = S.mode === 'who'; $('#whBox').hidden = !on; $('#whNew').textContent = on ? 'Next thought' : 'Start'; setOut('#whScore', WH.score.n ? `${WH.score.ok} of ${WH.score.n} without a mistake` : ''); }
$('#whNew').addEventListener('click', () => newWho());

/* ---------- Handlungen nach dem Schreck ---------- */
const TKL = TASKS.map(t => [t.k, t.n, t.s]).concat([['off', 'Engine off, now!', 'the quick solution']]).sort((a, b) => (a[1] < b[1] ? -1 : 1));
$('#tkBtns').innerHTML = TKL.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}<small>${s}</small></button>`).join('');
$$('#tkBtns [data-k]').forEach(b => b.addEventListener('click', () => doTask(b.dataset.k)));
$('#tkNew').addEventListener('click', () => newHandle(false)); $('#tkAuto').addEventListener('click', () => newHandle(true));
function newHandle(auto) { quizOff(); Object.assign(S, DEF, { mode: 'cool', auto }); H.start = {}; H.order = []; H.miss = 0; $('#tkRes').hidden = true; startAt('go', 0); go('behind', true); syncUi(); }
function doTask(k) {
  if (S.mode !== 'cool' || S.auto) { newHandle(false); S.t = BANG + 1.5; acUpdate(); } if (S.t < BANG) { S.t = BANG + 0.6; } if (H.start[k] !== undefined) return; const w = early(H.order, k);
  if (w) { H.miss++; verdict('#tkRes', false, 'Not yet.', w); return; }
  // eine Handlung beginnt erst, wenn die nötigen davor sichtbar fertig sind
  const s = Math.max(S.t + 0.2, ...TK[k].need.map(q => H.start[q] + TK[q].d * 0.6)); H.start[k] = s; H.order.push(k); $('#tkRes').hidden = true; S.play = true;
  if (H.order.length === TASKS.length) verdict('#tkRes', true, 'Done.', `Flight path secured after ${Math.max(0.1, H.start.fly - BANG).toFixed(1)} s${H.miss ? `, ${H.miss} step${H.miss > 1 ? 's' : ''} tried too early` : ', no step too early'}.`); syncUi();
}
function tkUi() { const d = S.mode === 'cool' ? (S.auto ? TASKS.filter(q => S.t >= hSt(q.k) + 0.4).map(q => q.k) : H.order) : []; $$('#tkBtns [data-k]').forEach(b => { const i = d.indexOf(b.dataset.k); b.classList.toggle('used', i >= 0); const [, n, s] = TKL.find(q => q[0] === b.dataset.k), h = n + `<small>${i >= 0 ? 'done' : s}</small>`; if (b._h !== h) { b._h = h; b.innerHTML = h; } }); }

/* ---------- Selbsttest ---------- */
const ME = { ans: [], ord: [] }, meR = rng((Date.now() & 0xffff) + 21);
function meStart() { quizOff(); ME.ans = []; Object.assign(S, DEF, { mode: 'me' }); startAt('go', 0); go('cols', true); meUi(); syncUi(); }
function meUi() {
  const i = ME.ans.length, n = profile(ME.ans), box = $('#meBox'); if (i < SELF.length) {
    const q = SELF[i], o = AKEYS.slice(); for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(meR() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; }
    box.innerHTML = `<p class="meN">Situation ${i + 1} of ${SELF.length}</p><p class="qq">${q.q}</p>` + o.map(k => `<button type="button" data-k="${k}">${q.a[k]}</button>`).join('') + '<button type="button" data-k="" class="none">None of these</button>'; box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { ME.ans.push(b.dataset.k || null); meUi(); }));
  } else {
    const t = topOf(n), tot = AKEYS.reduce((a, k) => a + n[k], 0); box.innerHTML = `<p class="qq">${tot === 0 ? 'No hazardous thought. Really none?' : t.length > 2 ? 'Quite evenly spread.' : 'Your most frequent thought: ' + t.map(k => ATT[k].n).join(' and ')}</p><table class="res">${AKEYS.map(k => `<tr><td>${ATT[k].n}</td><td>${n[k]} of 10</td></tr>`).join('')}</table>` + (tot === 0 ? '<p class="ar-intro" style="margin-top:10px">The feeling of never having such thoughts is close to invulnerability. Try it again on a bad day.</p>' : `<div class="gres ok">${t.slice(0, 2).map(k => `<b>${ATT[k].n}</b> “${ATT[k].ant}”`).join('<br>')}</div>`) + '<button type="button" class="btn prim wide" id="meNew">Start again</button>'; $('#meNew').addEventListener('click', meStart);
  }
  changed();
}
