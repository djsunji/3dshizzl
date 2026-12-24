// Übungsfragen (QBANK in 05-rechnen.js) und «Flight»: die Flugstunde Abschnitt für Abschnitt führen.
const QT = [['all', 'Mixed'], ['why', 'Causes'], ['how', 'Motion'], ['do', 'What to do'], ['ad', 'Adaptation']];
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('motion-sickness-quiz', { n: 0, ok: 0 }), answered: false, on: false };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('motion-sickness-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// ruhige Szene je Thema, damit das Bild keine Antwort verrät
const QSC = { why: ['head', 'all'], how: ['cab', 'side'], do: ['fly', 'crew'], ad: ['sim', 'deck'] };
function newQuestion() {
  const q = MS.question(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSC[q.type]; reset(); S.sit = 'closed'; S.quiz = q; QZ.answered = false; QZ.on = true; document.body.classList.add('quiz-on'); setMode(sc[0], 0, sc[1], false);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('motion-sickness-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!QZ.on) return; QZ.on = false; S.quiz = null; document.body.classList.remove('quiz-on'); }

/* ---------- Flugstunde führen: die Uhr läuft nur, während ein Abschnitt geflogen wird ---------- */
$('#doSeg').innerHTML = MS.KEYS.map(k => `<button type="button" data-k="${k}">${MS.DO[k].n}<small>${MS.DO[k].s}</small></button>`).join('');
$$('#doSeg [data-k]').forEach(b => b.addEventListener('click', () => doLeg(b.dataset.k)));
function newFly() { quizOff(); reset(); setMode('fly', 0, inF() ? S.view : 'crew', true); }
function doLeg(k) { if (!inF() || S.auto || QZ.on) newFly(); if (LSN.done || S.t < LSN.t - 0.05) return; S.list = [...S.list, k]; const t = LSN.t; LSN = MS.lesson(S.list); S.t = t; S.play = true; changed(); syncUi(); }
function flyUi() {
  if (!inF()) return; const busy = S.t < LSN.t - 0.05, i = S.list.length, q = legNow(), leg = busy && q ? q.leg : Math.min(i, 5), over = LSN.done && !busy;
  setHtml('#legList', MS.LEG.map((g, j) => { const o = LSN.out[j], st = o && (S.t >= o.t1 - 0.05) ? MS.levStage(o.L1) : -1; return `<div class="leg${j === leg && !over ? ' now' : ''}"><i style="--c:${st >= 0 ? MS.STAGE[st].c : 'var(--ar-border)'}"></i><b>${j + 1}. ${g.n}</b><small>${o && S.t >= o.t0 - 0.05 ? MS.DO[o.k].n : ''}</small></div>`; }).join(''));
  $$('#doSeg [data-k]').forEach(b => { b.disabled = !S.auto && (busy || over); b.setAttribute('aria-pressed', String(!!q && busy && q.k === b.dataset.k)); });
  setOut('#legNow', over ? 'The lesson is over' : busy ? 'Flying: ' + (q ? MS.LEG[q.leg].n : '') : 'Next: ' + MS.LEG[Math.min(i, 5)].n);
  const res = $('#flyRes'); res.hidden = !over; if (over) { const J = MS.judge(LSN), h = `<b>${J.good ? 'Well done.' : LSN.sick ? 'That went wrong.' : 'Not quite.'}</b><ul>${J.list.map(([c, t]) => `<li class="${c}">${t}</li>`).join('')}</ul>`; if (res._h !== h) { res._h = h; res.innerHTML = h; } res.className = 'gres ' + (J.good ? 'ok' : 'bad'); }
}
$('#flyNew').addEventListener('click', newFly); $('#flyAuto').addEventListener('click', () => act('plan:good'));
