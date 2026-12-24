// Selber fliegen: Der Computer folgt der SID, irgendwo fällt ein Triebwerk aus, und die Besatzung wählt den Weg, die Querlage und den Moment
// zum Beschleunigen. Dazu die Übungsfragen aus QBANK (05-rechnen.js). Punkte bleiben im Browser (localStorage).
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const save = () => { const o = { view: S.view }; for (const k of Object.keys(DEF)) o[k] = S[k]; return o; };
function restore(h) { if (!h.saved) return; Object.assign(S, h.saved); h.saved = null; FL_KEY = ''; flight(); startAt(...S.from); }

/* ---------- Fragen ---------- */
const QT = [['all', 'Mixed'], ['rule', 'Rules'], ['route', 'Routes'], ['turn', 'Turns'], ['climb', 'Climb'], ['plan', 'Planning'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('eod-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}"${k === 'all' ? ' class="wide"' : ''}>${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('eod-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt, verrät aber keine Antwort (Anzeigen, Wege und Farben sind aus)
const QSCENE = { rule: [{}, ['h35', 4], 'chase'], route: [{ lines: false }, ['dev', 20], 'side'], turn: [{}, ['turn', 6], 'chase'], climb: [{}, ['fail', 15], 'chase'], plan: [{ lines: false }, ['go', 6], 'rwy'], num: [{}, ['dev', 40], 'chase'] };
function newQuestion() {
  flyOff(); if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 1 }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('eod-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Selber fliegen ---------- */
const FY = { w: 78, saved: null, n: 0, acc: 0, rnd: rng((Date.now() & 0xffff) + 91), score: stGet('eod-fly', { n: 0, ok: 0 }), res: null, last: -1 };
$('#fyNew').addEventListener('click', () => newFly());
$$('#fyW [data-w]').forEach(b => b.addEventListener('click', () => { FY.w = +b.dataset.w; newFly(); }));
function flyOn() { quizOff(); if (!FY.saved) FY.saved = save(); newFly(); }
function flyOff() { if (!U && !FY.saved) return; U = null; S.mode = 'show'; wayN = ''; $('#fyRes').hidden = true; restore(FY); }
// Ausfall abwechselnd vor und nach dem Abzweigpunkt, nie zweimal am selben Ort
const FFAIL = [0, 2.3, 3.2, 4.2, 5.8, 7, 8.5, 10];
function newFly(fail) {
  let i = FY.last; while (i === FY.last) i = Math.floor(FY.rnd() * FFAIL.length); FY.last = i;
  Object.assign(S, DEF, { w: FY.w, inst: 'nd', ch: '', rate: 2, dev: true, fail: 99, rt: 'sid' }); S.mode = 'fly'; flight(); U = userStart(oOf(), fail === undefined ? FFAIL[i] : fail); U.n = ++FY.n; FY.acc = 0; FY.res = null; FY.told = false; callT = 0; $('#fyRes').hidden = true;
  S.play = true; acUpdate(); go(S.view === 'pilot' || S.view === 'over' ? S.view : 'chase'); syncUi();
}
function flyRun(dt) {
  if (!U || U.over) return; FY.acc += dt; let g = 0;
  while (FY.acc >= DT && g++ < 200) { FY.acc -= DT; userStep(U, DT); if (U.over) break; }
  if (U.ev.tf !== undefined && !FY.told) { FY.told = true; say('red', 'Engine 1', 'Engine 1 fails. Which route?', 9000); syncUi(); }
  if (U.over) endFly();
}
function endFly() {
  if (FY.res) return; const r = FY.res = userScore(U), e = $('#fyRes'); e.hidden = false; e.className = 'gres ' + r.k; e.innerHTML = `<b>${r.t}</b><table class="res">${r.L.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`;
  FY.score.n++; if (r.k === 'ok') FY.score.ok++; stSet('eod-fly', FY.score); say(r.k === 'bad' ? 'red' : 'green', 'Result', r.t, 9000); e.scrollIntoView({ block: 'nearest' }); syncUi();
}
const flyCan = () => U && !U.over && U.s.ph === 'air';
function flyCmd(c) {
  if (!flyCan()) return; const b = U.c.bank === null ? 0 : U.c.bank;
  if (c === 'eo' || c === 'sid') { userRoute(U, c); say('blue', 'Flight computer', c === 'eo' ? 'Engine-out route selected' : 'SID selected', 4000); } else if (c[0] === 'b') U.c.bank = +c.slice(1); else if (c === 'left' || c === 'right') U.c.bank = clamp(b + (c === 'left' ? -15 : 15), -25, 25); else if (c === 'clean') U.c.clean = !U.c.clean;
  S.play = true; syncUi();
}
$$('#fyCtl [data-c]').forEach(b => b.addEventListener('click', () => flyCmd(b.dataset.c)));
document.addEventListener('keydown', e => { if (S.mode !== 'fly' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const c = { ArrowLeft: 'left', ArrowRight: 'right', e: 'eo', s: 'sid', c: 'clean' }[e.key]; if (c) { flyCmd(c); e.preventDefault(); } });
function flyUi() {
  $$('#fyW [data-w]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === FY.w)); if (!U) return; const can = flyCan();
  $$('#fyCtl [data-c]').forEach(b => { const c = b.dataset.c, on = c === 'clean' ? U.c.clean : c === 'eo' || c === 'sid' ? U.c.rt === c && U.c.bank === null : U.c.bank === +c.slice(1); b.setAttribute('aria-pressed', on); b.disabled = !can; });
  setOut('#fyClean', U.c.clean ? (U.s.conf < 0.02 ? 'Clean' : 'Accelerating, tap to stop') : 'Accelerate and clean up'); const n = FY.score; setOut('#fyBest', n.n ? `${n.ok} of ${n.n} take-offs ended safely on the right route.` : 'No take-off flown yet.');
}
