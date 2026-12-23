// Übung: Fragen aus QBANK (06-fragen.js), gemischt oder nach Thema. Das Bild zeigt den passenden Flug.
// Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['sep', 'Spacing'], ['spd', 'Speed'], ['ord', 'Order'], ['hold', 'Holding'], ['calc', 'Calculate']];
const saveS = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; return { o, t: S.t, from: S.from, view: S.view }; };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('arrival-sequencing-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('arrival-sequencing-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// passende Szene je Thema
const QSCENE = {
  sep: [{ mix: 'mix', dem: 34, gapL: false, wake: true, fk: 'final' }, 1500, 'final'], spd: [{ dem: 44, gapL: false, fk: 'final' }, 1500, 'over'], ord: [{ dem: 44, mix: 'mix' }, 1800, 'over'], hold: [{ dem: 44, sep: 4, fk: 'stack' }, 'stack', 'hold'], calc: [{ dem: 44, gapL: false }, 1700, 'final'],
};
function newQuestion() {
  gameOff(); if (!QZ.saved) QZ.saved = saveS();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); startAt(sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  callT = 0; document.body.classList.add('quiz-on'); go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  syncUi();
}
function quizOff() {
  if (!S.quiz && !QZ.saved) return;
  S.quiz = null;
  document.body.classList.remove('quiz-on'); if (QZ.saved) { const q = QZ.saved; QZ.saved = null; Object.assign(S, q.o); S.t = q.t; S.from = q.from; S.view = q.view; fleetStep(); S.foc = 0; refocus(true); }
  S.play = true; callT = 0;
}

/* ---------- «Sequence»: selbst eindrehen ---------- */
let gK = '';
const GM = { saved: null, meth: 'vec', mix: 'm', help: true, seed: 1 + Math.floor(Math.random() * 900), best: null, shown: false };
try { const r = JSON.parse(localStorage.getItem('arrival-sequencing-game') || 'null'); if (r) GM.best = r; } catch (e) {}
function gameOn(fresh) { if (S.quiz || QZ.saved) quizOff(); if (!GM.saved) GM.saved = saveS(); if (fresh || !G) { if (fresh) GM.seed++; G = newGame(GM.meth, GM.mix, GM.seed); GM.shown = false; $('#gRes').hidden = true; } Object.assign(S, DEF, { meth: GM.meth, mix: GM.mix, rate: S.game ? S.rate : 8, wake: GM.mix === 'mix', fk: 'dw' }); S.game = true; S.t = G.t; S.play = !G.done; fleetStep(); S.foc = 0; refocus(true); gK = ''; }
function gameOff() { if (!GM.saved) return; const q = GM.saved; GM.saved = null; S.game = false; Object.assign(S, q.o); S.t = q.t; S.from = q.from; S.view = q.view; S.play = true; fleetStep(); S.foc = 0; refocus(true); }
function gameUi() {
  if (!S.game) return; const el = $('#gList'), L = G.L.filter(a => !a.over).sort((a, b) => a.turned - b.turned || (a.turned ? a.tLand - b.tLand : a.t0 - b.t0)), key = L.map(a => a.id + (a.turned ? 't' : '') + a.k).join() + G.meth;
  if (key !== gK) { gK = key; el.innerHTML = L.map(a => `<div class="gc${a.turned ? ' in' : ''}" data-id="${a.id}" style="--c:${SC[a.st]}"><button type="button" class="gn" data-f="${a.id}"><b>${a.cs}</b><small>${TYPES[a.ty].n}, ${CATN[TYPES[a.ty].cat]}</small></button><p class="gt"></p>${a.turned ? '' : `<button type="button" class="btn prim gb" data-turn="${a.id}">${G.meth === 'pm' ? 'Direct' : 'Turn base'}</button>`}<button type="button" class="btn gs" data-cap="${a.id}" title="Speed limit">${a.cap ? a.cap + ' kt' : 'No limit'}</button></div>`).join('') || '<p class="ar-intro">All aircraft have landed.</p>'; }
  for (const a of L) {
    const d = el.querySelector(`[data-id="${a.id}"]`); if (!d) continue; const p = gPos(a, G.t), t = d.querySelector('.gt'), b = d.querySelector('.gb'); let h = '', c = '', en = false;
    if (!p) h = `Arrives in ${mmss(a.t0 - G.t)}`; else if (a.turned) { const g = GP.find(q => q.b.id === a.id); h = g ? `${f1(g.nm)} NM behind ${g.a.cs}, needs ${g.req}` : p.ph === 4 ? `On final, ${f1(p.g)} NM to go` : `Turning in, ${f1(p.g)} NM to go`; c = g && g.nm < g.req - 0.1 ? 'bad' : ''; } else { const q = ifTurn(G, a, G.t); en = !!q; if (!q) h = eTxt(p, a); else if (!GM.help) h = 'Ready to turn'; else { const f = fit(G, a, q.land, G.t); if (f.fol && f.fdt < -2) { h = `Now: too close ahead of ${f.fol.cs}`; c = 'bad'; } else if (!f.lead) { h = 'Now: nobody ahead'; c = 'ok'; } else { h = `Now: ${f1(f.nm)} NM behind ${f.lead.cs}, needs ${f.req}`; c = f.dt < -2 ? 'bad' : f.dt < 25 ? 'ok' : 'late'; } } }
    if (t._h !== h + c) { t._h = h + c; t.textContent = h; t.className = 'gt ' + c; } if (b) b.disabled = !en; d.classList.toggle('foc', a.id === S.foc);
  }
  const s = gScore(G); setOut('#gScore', `<div><b>${s.n} / ${GN}</b>landed</div><div><b class="${s.loss ? 'bad' : ''}">${s.loss}</b>too close</div><div><b>${s.n > 1 ? Math.round(s.waste) + ' s' : '–'}</b>lost per gap</div>`);
  if (G.done && !GM.shown) { GM.shown = true; const ok = !s.loss, e = $('#gRes'), good = ok && s.waste < 20; e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${good ? 'Excellent line.' : ok ? 'Safe, but with holes.' : 'Too close.'}</b> ${s.loss ? `${s.loss} ${s.loss === 1 ? 'aircraft was' : 'aircraft were'} closer than allowed. In reality this means a go-around.` : `Every gap was legal. On average ${Math.round(s.waste)} s per gap were left over.`} Your rate: ${Math.round(s.rate)} landings per hour.`; if (ok && (GM.best === null || s.waste < GM.best)) { GM.best = s.waste; try { localStorage.setItem('arrival-sequencing-game', JSON.stringify(s.waste)); } catch (x) {} } setOut('#gBest', GM.best === null ? '' : `Best safe run: ${Math.round(GM.best)} s lost per gap`); S.play = false; syncUi(); }
}
const eTxt = (p, a) => G.meth === 'pm' ? 'On its way to the arc' : 'On its way to the downwind';
$('#gList').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !G) return; const f = id => G.L.find(a => a.id === +id); if (b.dataset.turn) { const a = f(b.dataset.turn); if (gTurn(G, a)) { S.foc = a.id; say('blue', 'You to ' + a.cs, G.meth === 'pm' ? 'Direct to the merge point' : 'Turn base', 3000); } } else if (b.dataset.cap) gCap(G, f(b.dataset.cap)); else if (b.dataset.f) setFoc(+b.dataset.f); gK = ''; fleetStep(); gameUi(); });
$('#gNew').addEventListener('click', () => { gameOn(true); go(['scope', 'top'].includes(S.view) ? S.view : 'over'); syncUi(); });
