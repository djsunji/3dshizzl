// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt eine passende Szene. Dazu «Fly»: ein Anflug von Hand
// nach den rohen Zeigern, mit Wertung. Punkte bleiben im Browser (localStorage).
const QT = [['all', 'Mixed'], ['sig', 'Signal'], ['gp', 'Glide path'], ['cov', 'Coverage'], ['crit', 'Critical area'], ['rx', 'Receiver'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
try { const r = JSON.parse(localStorage.getItem('ils-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
$('#qType').innerHTML = QT.map(([k, n], i) => `<button type="button" data-k="${k}"${i === 6 ? ' class="wide"' : ''}>${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('ils-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
// Szene je Thema: sie passt zum Thema, verrät aber keine Antwort (keine Farbflächen, keine Schutzbereiche)
const QSCENE = {
  sig: [{ scn: 'ils', fld: 'none', nm: 5 }, ['go', 0], 'over'], gp: [{ scn: 'level', fld: 'none' }, ['go', 60], 'side'], cov: [{ scn: 'ils', fld: 'none' }, ['go', 0], 'top'],
  crit: [{ scn: 'ils', nm: 4, ob: 'b747', at: 'loc', s: 0.35, fld: 'none' }, ['go', 0], 'obv'], rx: [{ scn: 'ils', nm: 5, fld: 'none' }, ['go', 0], 'chase'], num: [{ scn: 'ils', nm: 6, fld: 'none' }, ['go', 0], 'side'],
};
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  userOff(); if (!QZ.saved) QZ.saved = save();
  const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type] || QSCENE.sig;
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { path: false, rate: 2 }, sc[0]); document.body.classList.add('quiz-on'); startAt(...sc[1]);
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

/* ---------- Fly: Anflug von Hand ---------- */
// Tasten oder Knöpfe geben Querlage und Sinkrate; ohne Eingabe geht die Querlage auf null, die Sinkrate bleibt. Wertung: mittlere
// Ablage in Punkten zwischen 4 NM und 200 ft. Mit «747-8 beside the localizer» kommt eine Störung dazu.
const US = { on: false, over: false, saved: null, jet: false, tr: [], bx: 0, py: 0, best: null };
try { const v = JSON.parse(localStorage.getItem('ils-fly') || 'null'); if (v > 0) US.best = v; } catch (e) {}
function userStart(o) {
  o = o || {}; const R = o.rnd || Math.random; quizOff(); if (!US.saved) US.saved = save(); const sd = R() < 0.5 ? -1 : 1;
  Object.assign(S, DEF, { scn: 'user', fld: 'none', rate: 1, at: 'loc', ob: US.jet ? 'b747' : 'none', s: 0.65, path: false });
  Object.assign(US, { on: true, over: false, t: 0, x: THR27.x + 5.5 * NMK, z: -sd * (0.25 + R() * 0.2), ft: 2990, trk: 270 + sd * 6, bank: 0, vs: 0, kt: 140, wind: (R() - 0.5) * 9, tr: [], bx: 0, py: 0, sl: 0, sg: 0, n: 0, k: 0, lim: null });
  if (US.z > 0) US.trk = 276; else US.trk = 264; $('#flyRes').hidden = true; acUpdate(); placeAc(-1); go('pilot'); S.play = true; syncUi(); flyShow();
}
function userAc() { const v = US.kt * KT, gam = Math.atan2(US.vs / 196.85, v) / DEG; return { x: US.x, z: US.z, ft: US.ft, trk: US.trk, bank: US.bank, pitch: gam + 5, kt: US.kt, vs: US.vs, ph: 'user', nm: (US.x - THR27.x) / NMK, E: Object.assign(env(), { ob: S.ob !== 'none' ? Object.assign({ id: S.ob }, obPos(S.at, S.s)) : null }) }; }
function userStep(dt) {
  if (!US.on || US.over) return; US.t += dt; const v = US.kt * KT;
  US.bank += clamp(US.bx * 18 - US.bank, -14 * dt, 14 * dt); US.vs = clamp(US.vs + US.py * 330 * dt, -1800, 1200); US.trk = w360(US.trk + G0 * Math.tan(US.bank * DEG) / v / DEG * dt);
  const d = dirT(US.trk); US.x += d.x * v / 1000 * dt; US.z += (d.z * v + US.wind * KT) / 1000 * dt; US.ft = Math.max(THR_FT, US.ft + US.vs / 60 * dt); if (US.t - (US.tt || 0) > 0.5 || US.t < US.tt) { US.tt = US.t; US.tr.push([US.x, US.z, US.ft]); }
  const a = userAc(), q = rx(a.E, a), agl = US.ft - THR_FT; if (a.nm < 4) { US.n += dt; US.sl += Math.abs(q.loc.dots) * dt; US.sg += Math.abs(q.gs.dots) * dt; }
  let r = null; const L = US.n ? US.sl / US.n : 9, Gm = US.n ? US.sg / US.n : 9;
  if (a.nm < 4 && agl > 200 && (Math.abs(q.loc.dots) > 1.9 || Math.abs(q.gs.dots) > 1.9 || q.loc.flag || q.gs.flag)) { US.k += dt; if (US.k > 3) r = [false, 'Go around.', 'You were at full scale for more than 3 seconds. Make small corrections and wait for the needle to react.']; } else US.k = 0;
  if (!r && agl <= 200) { const m = (L + Gm) / 2, ok = Math.abs(q.loc.dots) < 1 && Math.abs(q.gs.dots) < 1 && a.nm < 1.2; r = [ok, ok ? 'Decision height, runway ahead.' : 'Decision height, but not stable.', `On average ${L.toFixed(2)} dots off the localizer and ${Gm.toFixed(2)} dots off the glide path since 4 NM.` + (ok ? '' : ' More than one dot off at 200 ft means go around.')]; if (ok && (US.best === null || m < US.best)) { US.best = m; try { localStorage.setItem('ils-fly', JSON.stringify(m)); } catch (e) {} } }
  if (!r && a.nm < 0.2) r = [false, 'Too high at the threshold.', 'At 200 ft above the runway you should be about half a mile before the threshold.'];
  if (r) { US.over = true; US.bx = US.py = 0; const e = $('#flyRes'); e.hidden = false; e.className = 'gres ' + (r[0] ? 'ok' : 'bad'); e.innerHTML = `<b>${r[1]}</b> ${r[2]}`; S.play = false; syncUi(); }
  flyShow();
}
function flyShow() { const a = US.on ? userAc() : null; setOut('#flyVal', a ? `<div><b>${Math.max(0, a.nm).toFixed(1)} NM</b>to threshold</div><div><b>${r3(US.trk)}°</b>track</div><div><b>${fmt(US.vs / 50) * 50}</b>ft/min</div>` : ''); setOut('#flyBest', US.best === null ? 'No finished approach yet.' : `Best approach: ${US.best.toFixed(2)} dots off on average.`); }
function userOff() { if (!US.on && !US.saved) return; US.on = false; US.over = false; US.tr = []; $('#flyRes').hidden = true; restore(US); }
const PAD = { up: ['py', 1], down: ['py', -1], left: ['bx', -1], right: ['bx', 1] }, held = {};
function pad(k, on) { if (!PAD[k]) return; held[k] = on; US.bx = (held.right ? 1 : 0) - (held.left ? 1 : 0); US.py = (held.up ? 1 : 0) - (held.down ? 1 : 0); const b = $(`#pad [data-p="${k}"]`); if (b) b.classList.toggle('on', on); }
$$('#pad [data-p]').forEach(b => { const k = b.dataset.p; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} pad(k, true); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(n, () => pad(k, false)); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pad(k, true); } }); b.addEventListener('keyup', () => pad(k, false)); b.addEventListener('contextmenu', e => e.preventDefault()); });
const KEYS = { ArrowUp: 'down', ArrowDown: 'up', ArrowLeft: 'left', ArrowRight: 'right' };    // wie am Steuer: drücken = sinken
document.addEventListener('keydown', e => { if (US.on && KEYS[e.key]) { e.preventDefault(); e.stopPropagation(); pad(KEYS[e.key], true); } }, true);
document.addEventListener('keyup', e => { if (KEYS[e.key]) pad(KEYS[e.key], false); }, true);
window.addEventListener('blur', () => Object.keys(PAD).forEach(k => pad(k, false)));
$('#flyGo').addEventListener('click', () => userStart());
$('#flyJet').addEventListener('change', e => { US.jet = e.target.checked; if (US.on) userStart(); });
