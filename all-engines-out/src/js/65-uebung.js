// Selber fliegen: ohne Triebwerke von einer Ausgangslage bis zum Aufsetzen, Querlage, Fahrt, Vorflügel und Fahrwerk von Hand.
// Dazu die Übungsfragen aus QBANK (05-rechnen.js). Punkte bleiben im Browser (localStorage).
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const save = () => { const o = { view: S.view }; for (const k of Object.keys(DEF)) o[k] = S[k]; return o; };
function restore(h) { if (!h.saved) return; Object.assign(S, h.saved); h.saved = null; FL_KEY = ''; flight(); startAt(...S.from); }

/* ---------- Fragen ---------- */
const QT = [['all', 'Mixed'], ['sys', 'Systems'], ['glide', 'Glide'], ['energy', 'Energy'], ['relight', 'Relight'], ['sea', 'Low & water'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('aeo-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}"${k === 'all' ? ' class="wide"' : ''}>${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('aeo-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt, verrät aber keine Antwort (Anzeigen, Wege und Farben sind aus)
const QSCENE = { sys: [{}, ['fo', 30], 'chase'], glide: [{}, ['fl200', 20], 'side'], energy: [{}, ['key', -20], 'over'], relight: [{}, ['fo', 60], 'chase'], sea: [{ nm: 100 }, ['h3', -20], 'chase'], num: [{}, ['fl200', 40], 'side'] };
function newQuestion() {
  flyOff(); if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('aeo-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Selber fliegen ---------- */
const FY = { k: 'near', ws: 0, saved: null, n: 0, acc: 0, best: stGet('aeo-fly', {}), res: null };
$('#fyStart').innerHTML = Object.entries(USTART).map(([k, u]) => `<button type="button" data-k="${k}">${u.n}<small>${u.s}</small></button>`).join('');
$$('#fyStart [data-k]').forEach(b => b.addEventListener('click', () => { FY.k = b.dataset.k; newFly(); }));
$('#fyNew').addEventListener('click', () => newFly());
$$('#fyWind [data-w]').forEach(b => b.addEventListener('click', () => { FY.ws = +b.dataset.w; newFly(); }));
function flyOn() { quizOff(); if (!FY.saved) FY.saved = save(); newFly(); }
function flyOff() { if (!U && !FY.saved) return; U = null; S.mode = 'show'; wayN = ''; $('#fyRes').hidden = true; restore(FY); }
function newFly() {
  Object.assign(S, DEF, { ring: true, cone: false, inst: 'pfd', ch: 'prof', rate: 2 }); S.mode = 'fly'; flight(); U = userStart(FY.k, Object.assign({}, BASE, { w: 70, ws: FY.ws * 2.4, wd: 320 })); U.n = ++FY.n; U.S.push(userRow(U)); U.line = false; FY.acc = 0; FY.res = null; callT = 0; $('#fyRes').hidden = true;
  S.play = true; acUpdate(); go(S.view === 'pilot' || S.view === 'chase' ? S.view : 'over'); syncUi();
}
function flyRun(dt) {
  if (!U || U.over) return; FY.acc += dt; let g = 0; const g0 = U.gT;
  while (FY.acc >= 0.1 && g++ < 200) { FY.acc -= 0.1; if (U.line && (U.ph === 'glide' || U.ph === 'flare')) U.bt = lineBank(U); userStep(U, 0.1); U.S.push(userRow(U)); if (U.over) break; } void g0;
  if (U.over || U.crash) landedFly();
}
function landedFly() {
  if (FY.res) return; if (U.crash) { U.over = true; } const r = FY.res = userScore(U); if (!r) return; const e = $('#fyRes'); e.hidden = false; e.className = 'gres ' + (r.k === 'bad' ? 'bad' : 'ok'); e.innerHTML = `<b>${r.t}</b><table class="res">${r.L.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`;
  if (r.k === 'ok') { FY.best[FY.k] = (FY.best[FY.k] || 0) + 1; stSet('aeo-fly', FY.best); } say(r.k === 'bad' ? 'red' : 'green', 'Result', r.t, 9000); e.scrollIntoView({ block: 'nearest' }); syncUi();
}
const flyCan = () => U && !U.over && U.ph === 'glide';
function flyCmd(c) {
  if (!flyCan()) return; if (c === 'line') { U.line = !U.line; if (!U.line) U.bt = 0; } else if (c[0] === 'b' && c !== 'best') { U.line = false; U.bt = +c.slice(1); } else if (c === 'left' || c === 'right') { U.line = false; U.bt = clamp(Math.round(U.bt / 15) * 15 + (c === 'left' ? -15 : 15), -30, 30); }
  else if (c === 'slat') U.cT = U.cT ? 2 : 1; else if (c === 'gear') { if (!U.gT) { U.gT = 1; say('blue', 'Gear', 'Falls by gravity, no way back', 5000); } } else if (c === 'fast') U.tgt = 280; else if (c === 'best') U.tgt = null;
  S.play = true; syncUi();
}
$$('#fyCtl [data-c]').forEach(b => b.addEventListener('click', () => flyCmd(b.dataset.c)));
document.addEventListener('keydown', e => { if (S.mode !== 'fly' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const c = { ArrowLeft: 'left', ArrowRight: 'right', s: 'slat', g: 'gear', l: 'line' }[e.key]; if (c) { flyCmd(c); e.preventDefault(); } });
function flyUi() {
  $$('#fyStart [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === FY.k)); $$('#fyWind [data-w]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === FY.ws)); if (!U) return; const can = flyCan();
  $$('#fyCtl [data-c]').forEach(b => { const c = b.dataset.c, on = c === 'line' ? U.line : c[0] === 'b' && c !== 'best' ? !U.line && U.bt === +c.slice(1) : c === 'best' ? !U.tgt : c === 'fast' ? !!U.tgt : c === 'slat' ? U.cT > 0 : c === 'gear' ? !!U.gT : false; b.setAttribute('aria-pressed', on); b.disabled = !can || (c === 'gear' && !!U.gT) || (c === 'slat' && U.cT > 1); });
  setOut('#fySlat', U.cT ? 'Slats ' + U.cT + (U.cT > 1 ? ', slow down' : '') : 'Slats in'); setOut('#fyGear', U.gT ? (U.gear > 0.98 ? 'Gear down' : 'Gear falling') : 'Gear up'); const n = FY.best[FY.k]; setOut('#fyBest', n ? `You landed from here ${n} ${n === 1 ? 'time' : 'times'}.` : 'Not landed from here yet.');
}
