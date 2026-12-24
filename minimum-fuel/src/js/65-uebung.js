// Übung: Fragen aus QBANK, der Trainer «Decide» und die Liste der Funksprüche von Avianca 52. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ...Object.entries(TOPIC)], saveS = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; return { o, t: S.t, from: S.from, view: S.view }; };
const loadS = q => { Object.assign(S, q.o); S.t = q.t; S.from = q.from; S.view = q.view; S.play = true; step(); };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('minimum-fuel-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('minimum-fuel-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSC = { res: [{ fob: 65, hold: 20 }, 2, 'over'], min: [{ fob: 65, hold: 20 }, 8, 'over'], may: [{ fob: 60, hold: 25 }, 12, 'over'], calc: [{ fob: 62, hold: 20 }, 4, 'hold'], ava: [{ w: 'N', rate: 300 }, 80, 'over'] };
function newQuestion() {
  gameOff(); if (!QZ.saved) QZ.saved = saveS(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSC[q.type]; S.quiz = q; QZ.answered = false; Object.assign(S, DEF, sc[0]); startAt(sc[1]);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); document.body.classList.add('quiz-on'); go(sc[2]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; syncUi();
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); if (QZ.saved) { const q = QZ.saved; QZ.saved = null; loadS(q); } }

/* ---------- Decide ---------- */
const GM = { saved: null, seed: 1 + Math.floor(Math.random() * 900), last: null };
const CHO = [['hold', 'Keep waiting', 'Nothing to say'], ['min', 'MINIMUM FUEL', 'And keep waiting'], ['BSL', 'Go to Basel', 'Divert now'], ['MXP', 'Go to Milan', 'Divert now'], ['may', 'MAYDAY FUEL', 'Emergency']];
function gameOn(fresh) { if (S.quiz || QZ.saved) quizOff(); if (!GM.saved) GM.saved = saveS(); if (fresh || !GAME) { if (fresh) GM.seed++; const g = newGame(GM.seed); GAME = { g, t: 0, fob: g.fob }; GM.last = null; } Object.assign(S, DEF); S.game = true; S.play = true; msg = null; step(); gameUi(); }
function gameOff() { if (!GM.saved) return; const q = GM.saved; GM.saved = null; S.game = false; loadS(q); ptK = ''; }
const busy = () => GAME && GAME.t < GAME.g.t - 0.01;
function gameStep(dt) { const g = GAME.g; if (busy()) { const h = Math.min(g.t - GAME.t, dt * 3.2); GAME.t += h; GAME.fob -= h; if (!busy()) { GAME.t = g.t; GAME.fob = g.fob; gameUi(); } } else GAME.idle = (GAME.idle || 0) + dt; }
function gameUi() {
  if (!GAME) return; const g = GAME.g, b = busy(), n = Math.round(GAME.t), done = g.done && !b;
  setOut('#gMsg', b ? `<small>${n} min in the hold</small><b>You keep waiting …</b>` : done ? `<small>End, ${g.t} min in the hold</small><b>${endTxt(g)}</b>` : `<small>${g.t ? g.t + ' min in the hold' : 'Start'}</small><b>${g.msg}</b>`);
  setOut('#gTab', X && S.game ? `<tr><td>Fuel on board</td><td>${amt(GAME.fob)}</td></tr><tr><td>Expected delay</td><td>${b ? '…' : done ? '–' : g.D + ' min'}</td></tr><tr><td>Burn per minute</td><td>${KG} kg</td></tr>${['ZRH', 'BSL', 'MXP'].map(k => `<tr><td>To ${NAMES[k]}</td><td>${g.shut.includes(k) ? 'closed' : amt(T0[k])}</td></tr>`).join('')}<tr><td>Final reserve</td><td>1,200 kg</td></tr>` : '');
  $('#gBtns').hidden = !!done; $$('#gBtns [data-k]').forEach(q => { q.disabled = b || !!g.done || g.shut.includes(q.dataset.k) || q.dataset.k === 'min' && g.said === 'min'; });
  const l = GM.last; setOut('#gWhy', l ? `<div class="verd${l.ok ? '' : ' bad'}"><b>${l.ok ? 'Good decision.' : 'Not the best choice.'}</b> ${l.txt}</div>` : ''); setOut('#gScore', g.n ? `${g.right} of ${g.n} decisions right` : ''); $('#gNew').textContent = done ? 'Next flight' : 'New flight';
}
function endTxt(g) { const d = g.done, f = amt(d.fuel), ok = d.fuel >= FRF - 1e-6; return d.how === 'div' ? `You land in ${NAMES[d.to]} with ${f}${ok ? ', reserve untouched.' : '. That is below the final reserve!'}` : d.how === 'may' ? `ATC clears the way. You land in Zurich with ${f}.${ok ? ' That was still above the reserve.' : ''}` : `You land in Zurich with ${f}${ok ? ', reserve untouched.' : '. Below the final reserve, and nobody knew!'}`; }
$('#gBtns').innerHTML = CHO.map(([k, a, b]) => `<button type="button" data-k="${k}"${k === 'may' ? ' class="wide"' : ''}>${a}<small>${b}</small></button>`).join('');
$('#gBtns').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled || !S.game) return; GM.last = choose(GAME.g, b.dataset.k); S.play = true; if (GAME.g.t <= GAME.t + 0.01) { GAME.t = GAME.g.t; GAME.fob = GAME.g.fob; } gameUi(); syncUi(); });
$('#gNew').addEventListener('click', () => { gameOn(true); go(S.view); syncUi(); });

/* ---------- Avianca 52: was gesagt wurde ---------- */
// [Zeit, wer, was, wie es ankam]. Zeiten und Zitate: NTSB AAR-91/04 und die Unfallseite der FAA
const EV = [
  [4, 'Hold', 'Near Norfolk, 19 minutes', ''], [42, 'Fuel log', '17,000 lb on board', 'The last written value with a time'], [43, 'Hold', 'At BOTON, 29 minutes', ''], [65, 'Calculated', 'Boston out of reach with final reserve', 'Nobody tells ATC'], [78, 'Hold', 'At CAMRN, 29 minutes', ''], [93.1, 'Calculated', 'Today: MINIMUM FUEL', 'Nobody tells ATC'],
  [104.72, 'ATC', 'Expect further clearance at 21:05', 'About 20 more minutes'], [105.1, 'Calculated', 'Today: MAYDAY FUEL', 'Nobody tells ATC'], [106.05, 'First officer', '«We’ll be able to hold about five minutes, that’s all we can do»', 'Passed on: can hold five minutes'], [106.4, 'First officer', 'The alternate «was Boston, but we can’t do it now»', 'Not heard by the next controller'], [107, 'ATC', 'Cleared to JFK', 'Treated like any other flight'],
  [114.67, 'ATC', 'A full circle for spacing', 'No sign of a hurry'], [116.27, 'ATC', 'Windshear reported on the approach', ''], [123.77, 'Crew', 'They talk about a go-around with 1,000 lb or less in a tank', 'Stays in the cockpit'], [129.48, 'Flight engineer', 'ATC «already know that we are in a bad condition»', 'ATC did not know'], [135.32, 'Crew', 'Established on the ILS 22L', ''],
  [142.95, 'First officer', '«This is the windshear»', 'Sinking below the glide path'], [143.47, 'Captain', 'Go around, about 200 ft', 'Runway not in sight'], [144.1, 'Captain', 'Asks to declare an emergency', 'The first officer says only that they are running out of fuel'], [149.18, 'First officer', 'Asks for a final approach', 'Gets a normal pattern'], [152.65, 'Flight engineer', 'Engine 4 stops, then engine 3', ''], [152.82, 'First officer', 'Two engines lost, asks for «priority please»', 'Cleared for the ILS again'], [154, 'Impact', 'Cove Neck, 73 of 158 people die', ''],
];
$('#evs').innerHTML = EV.map((e, i) => `<button type="button" class="ev" data-i="${i}"><span>${clock2(e[0])}</span><b>${e[1]}: ${e[2]}</b><small>${e[3]}</small></button>`).join('');
function clock2(t) { const m = Math.floor(19 * 60 + t + 1e-6); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
$('#evs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const q = EV[+b.dataset.i]; S.play = false; startAt(q[0] + 0.02); go(q[0] < 107 ? 'over' : 'local'); syncUi(); });
let evN = -1; const evNow = () => { let k = -1; EV.forEach((e, i) => { if (e[0] <= S.t) k = i; }); return k; };
