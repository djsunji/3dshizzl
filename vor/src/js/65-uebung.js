// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt eine passende Szene ohne Lösung. Dazu «Be the
// receiver»: zwei Töne sehen, den Bezug schieben, bis er auf dem anderen liegt, und so das Radial messen. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['sig', 'Signals'], ['need', 'Needle'], ['dop', 'Doppler'], ['err', 'Errors'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
const load = (k, f) => { try { const r = JSON.parse(localStorage.getItem(k) || 'null'); if (r) f(r); } catch (e) {} }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
load('vor-quiz', r => { if (r.n >= 0) QZ.score = r; });
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; store('vor-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = { sig: [{ scn: 'orbit', fld: 'none', rad: false }, 'over'], need: [{ scn: 'orbit', fld: 'none', rad: false, obrg: 200 }, 'chase'], dop: [{ scn: 'probe', type: 'dvor', fld: 'none' }, 'stn'], err: [{ scn: 'orbit', fld: 'none', rad: false, obrg: 130 }, 'side'], num: [{ scn: 'radial', t0: 60, fld: 'none', rad: false }, 'over'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  measOff(); if (!QZ.saved) QZ.saved = save(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 4 }, sc[0]); document.body.classList.add('quiz-on'); restart();
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[1]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; store('vor-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; Object.assign(S, s); restart(); changed(); }
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Be the receiver ---------- */
const MS = { saved: null, sh: 0, st: { n: 0, sum: 0, best: null } }; load('vor-meas', r => { if (r.n >= 0) MS.st = r; });
function measStart(o) {
  quizOff(); if (!MS.saved) MS.saved = save(); const R = (o && o.rnd) || Math.random, th = o && o.th !== undefined ? o.th : Math.floor(R() * 360); MS.sh = 0;
  Object.assign(S, DEF, { scn: 'probe', type: MS.type || 'cvor', pbrg: th, pnm: 4 + Math.round(R() * 4), pft: 7000, phdg: Math.floor(R() * 360), fld: 'none' }); S.meas = { th, done: false }; document.body.classList.add('quiz-on'); restart(); go('top'); syncUi(); measShow();
}
function measShow() {
  if (!S.meas) return; const m = S.meas, d = MS.type === 'dvor'; $('#msSl').value = MS.sh; $('#msSl').disabled = m.done; $('#msGo').disabled = m.done; setOut('#msOut', r3(MS.sh) + '°'); setOut('#msHow', d ? 'Doppler: reference is AM, variable is FM. The variable tone comes <b>earlier</b> by the radial, so the blue tone moves to the left.' : 'Conventional: reference is FM, variable is AM. The variable tone comes <b>later</b> by the radial, so the blue tone moves to the right.'); $$('#msType [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === (MS.type || 'cvor')));
  setOut('#msStat', MS.st.n ? `${MS.st.n} measured · average error ${(MS.st.sum / MS.st.n).toFixed(1)}° · best ${MS.st.best}°` : 'No measurement yet'); drawMeas();
}
const msC = $('#msC'), msG = msC.getContext('2d'); msC.width = 660; msC.height = 300; msG.scale(2, 2);
function drawMeas() {
  const g = msG, X = 12, W = 306, m = S.meas, sg = S.type === 'dvor' ? 1 : -1; g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 150); g.strokeStyle = '#263342'; g.lineWidth = 1; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(X + i / 12 * W, 26); g.lineTo(X + i / 12 * W, 140); g.stroke(); }
  F2(g, 11, 700); g.textAlign = 'left'; g.fillStyle = '#6ea8ff'; g.fillText('Reference, shifted by you', X, 16); g.textAlign = 'right'; g.fillStyle = CVAR; g.fillText('Variable', X + W, 16);
  wave(g, X, W, 83, 46, u => Math.cos(u * TAU + sg * m.th * DEG), CVAR, 3); g.setLineDash([3, 4]); wave(g, X, W, 83, 46, u => Math.cos(u * TAU), 'rgba(110,168,255,.45)', 1.4); g.setLineDash([]); wave(g, X, W, 83, 46, u => Math.cos(u * TAU + sg * MS.sh * DEG), '#5b9bff', 2.4);
}
function measDone() {
  const m = S.meas; if (!m || m.done) return; m.done = true; const e = Math.round(Math.abs(w180(MS.sh - m.th))), s = MS.st; s.n++; s.sum += e; s.best = s.best === null ? e : Math.min(s.best, e); store('vor-meas', s); S.obs = MS.sh; S.crs = true;
  const r = $('#msRes'); r.hidden = false; r.className = 'gres ' + (e <= 5 ? 'ok' : 'bad'); r.innerHTML = `<b>${e <= 2 ? 'Spot on.' : e <= 5 ? 'Good enough for a VOR.' : 'Too far off.'}</b> The A321neo is on radial ${r3(m.th)}, you measured ${r3(MS.sh)}: ${e}° error, at ${S.pnm} NM about ${(e * S.pnm / 60).toFixed(1)} NM. The purple line is your bearing.`; document.body.classList.remove('quiz-on'); go('top'); syncUi(); measShow(); r.scrollIntoView({ block: 'nearest' });
}
function measOff() { if (!S.meas && !MS.saved) return; S.meas = null; $('#msRes').hidden = true; document.body.classList.remove('quiz-on'); restore(MS); }
$('#msSl').addEventListener('input', e => { MS.sh = +e.target.value; measShow(); });
$$('#msStep [data-s]').forEach(b => b.addEventListener('click', () => { if (S.meas && !S.meas.done) { MS.sh = w360(MS.sh + +b.dataset.s); measShow(); } }));
$('#msGo').addEventListener('click', measDone); $('#msNew').addEventListener('click', () => { $('#msRes').hidden = true; measStart(); });
$$('#msType [data-m]').forEach(b => b.addEventListener('click', () => { MS.type = b.dataset.m; $('#msRes').hidden = true; measStart(); }));
