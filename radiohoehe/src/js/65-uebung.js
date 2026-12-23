// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt eine passende Szene. Dazu «Flare»: von Hand abfangen
// nach den Ansagen, mit Wertung. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['sig', 'Signal'], ['use', 'Use'], ['ter', 'Terrain'], ['err', 'Errors'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('radiohoehe-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('radiohoehe-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt zum Thema, verrät aber keine Antwort
const QSCENE = { sig: [{ scn: 'probe', h: 500 }, ['go', 0], 'chase'], use: [{ scn: 'app' }, ['c500', 0], 'chase'], ter: [{ scn: 'lvl' }, ['go', 0], 'over'], err: [{ scn: 'app' }, ['c1000', 0], 'chase'], num: [{ scn: 'lvl' }, ['go', 8], 'chase'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  userOff(); if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 2 }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  go(sc[2]); changed(); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true;
  const q = S.quiz, ok = j === q.c, box = $('#qBox');
  QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; Object.assign(S, s); startAt(...s.from); S.play = true; changed(); }
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Stimme ---------- */
// Ansagen mit der Sprachausgabe des Browsers, nur auf Wunsch und nur in Echtzeit
const canSpeak = typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
function setVoice(on) { S.voice = on && canSpeak; if (canSpeak && !S.voice) speechSynthesis.cancel(); }
function speak(t) { if (!S.voice || !t || S.rate > 1 && isFlight()) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 1.35; speechSynthesis.speak(u); } catch (e) {} }

/* ---------- Flare: von Hand abfangen ---------- */
const US = { on: false, over: false, wait: false, saved: null, tr: [], n: 0, st: null, pulledAt: null, best: null };
try { const v = JSON.parse(localStorage.getItem('radiohoehe-flare') || 'null'); if (v > 0) US.best = v; } catch (e) {}
const U0 = 170;                                               // ft über der Piste beim Start
function userReady() { quizOff(); if (!US.saved) US.saved = save(); Object.assign(S, DEF, { scn: 'user', rate: 1, path: false }); Object.assign(US, { on: true, over: false, wait: true, tr: [], n: US.n + 1, pulledAt: null, last: U0, pitch: 2.4, st: { h: U0, vs: FLARE.vs0, pull: false, x: 0, fl: 0 } }); $('#flRes').hidden = true; acUpdate(); placeAc(-1); go('pilot'); S.play = true; syncUi(); flShow(); }
const userX = () => THR27.x + (U0 - TCH) * FTK / Math.tan(GPA * DEG) + US.st.x;
function userAc() { const s = US.st, x = userX(), p = { x, z: 0, ft: THR_FT + Math.max(0, s.h), trk: 270, bank: 0, pitch: US.pitch }, e = echo(p), r = reading(p); return { ...p, kt: 140, vs: s.vs, ph: US.over ? 'roll' : 'app', ra1: r, ra2: r, ra: r, e, d: x - THR27.x, nm: (x - THR27.x) / NMK }; }
function userStep(dt) {
  if (!US.on || US.over || US.wait) return; const s = US.st, n = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < n && s.h > 0; i++) flareStep(s, dt / n);
  US.pitch += clamp((s.pull ? 5.5 : 2.4) - US.pitch, -2.5 * dt, 2.5 * dt); const a = userAc(), r = a.ra1; US.tr.push([a.x, a.ft]);
  if (r !== null) { for (const c of CALLS) if (c < 200 && US.last > c && r <= c && s.h > 0) { say('blue', 'Callout', CWORD[c], 1400); speak(CWORD[c].toLowerCase()); } US.last = r; }
  if (s.h <= 0) { const vs = -s.vs, m = s.pull ? (US.pullX - s.x) * 1000 : 0, g = flareGrade(vs, m); US.over = true; const e = $('#flRes'); e.hidden = false; e.className = 'gres ' + (g[0] ? 'ok' : 'bad'); e.innerHTML = `<b>${g[1]}</b> Touchdown with ${fmt(vs / 10) * 10} ft/min. ${US.pulledAt === null ? 'You did not flare at all.' : `You pulled at ${fmt(US.pulledAt)} ft and flew ${fmt(m / 10) * 10} m to the touchdown.`} ${g[2]}`; if (g[0] && (US.best === null || vs < US.best)) { US.best = vs; try { localStorage.setItem('radiohoehe-flare', JSON.stringify(vs)); } catch (x) {} } syncUi(); }
  flShow();
}
function flarePull() { if (!US.on) return; if (US.over) { userReady(); return; } if (US.wait) { US.wait = false; syncUi(); flShow(); return; } if (US.st.pull) return; US.st.pull = true; US.pulledAt = US.st.h; US.pullX = US.st.x; syncUi(); flShow(); }
function flShow() { const b = $('#flBtn'), t = US.wait ? 'Start the approach' : US.over ? 'Try again' : US.st && US.st.pull ? 'Pulling …' : 'Flare'; setOut('#flBtn', t); b.disabled = !!(US.st && US.st.pull && !US.over); setOut('#flBest', US.best === null ? 'No good landing yet.' : `Softest good landing: ${Math.round(US.best / 10) * 10} ft/min.`); }
function userOff() { if (!US.on && !US.saved) return; US.on = false; US.over = false; US.tr = []; $('#flRes').hidden = true; restore(US); }
$('#flBtn').addEventListener('click', flarePull);
$('#flVoice').addEventListener('change', e => { setVoice(e.target.checked); syncUi(); });
if (!canSpeak) $('#flVoice').closest('label').hidden = true;
