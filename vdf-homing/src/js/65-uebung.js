// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt eine passende Szene ohne Lösung. Dazu «Fly home»:
// das Flugzeug nur mit QDM zur Station bringen. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['code', 'Q codes'], ['how', 'How it works'], ['err', 'Errors'], ['home', 'Homing'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
const load = (k, f) => { try { const r = JSON.parse(localStorage.getItem(k) || 'null'); if (r) f(r); } catch (e) {} }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
load('vdf-quiz', r => { if (r.n >= 0) QZ.score = r; });
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; store('vdf-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = { code: [{ scn: 'probe', pbrg: 57 }, 'over'], how: [{ scn: 'probe' }, 'stn'], err: [{ scn: 'probe', pbrg: 130 }, 'side'], home: [{ scn: 'home', hb: 60, wk: 20 }, 'chase'], num: [{ scn: 'probe', pbrg: 110, waves: false }, 'over'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  gameOff(); if (!QZ.saved) QZ.saved = save(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 4 }, sc[0]); document.body.classList.add('quiz-on'); restart();
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[1]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; store('vdf-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; Object.assign(S, s); restart(); go(S.view); changed(); }
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Fly home: nur mit QDM zur Station ---------- */
// Der Wind und die Entfernung sind unbekannt, das Flugzeug ist auf der Karte nicht zu sehen. Jede Peilung zeichnet nur die Standlinie.
const GM = { saved: null, lvl: 'easy', st: { n: 0, ok: 0, best: null } }; load('vdf-game', r => { if (r.n >= 0) GM.st = r; });
const GDIST = 1.1, GMAX = 25 * 60;                           // geschafft: näher als 1.1 km; Treibstoff für 25 min
function gameStart(o) {
  quizOff(); hush(); if (!GM.saved) GM.saved = save(); const R = (o && o.rnd) || Math.random, hb = o && o.hb !== undefined ? o.hb : 20 + Math.floor(R() * 90), hn = 7 + R() * 5, hd = 10 * Math.floor(R() * 36), wk = GM.lvl === 'easy' ? 5 + Math.round(R() * 5) : 20 + Math.round(R() * 15), wd = w360(hb + VAR + (R() < 0.5 ? 1 : -1) * (60 + R() * 60));
  Object.assign(S, DEF, { scn: 'game', wd, wk, low: true, ceil: 1800, aux: 'hist', rate: 12, hold: false }); const a = new Craft({ ...onRadial(hb, hn, 6000), h: w360(hd + VAR), wd, wk });
  S.gm = { a, P: [], R: [], EV: [], tx: 0, hc: hd, hb, hn, wd, wk, want: null, past: null, end: 480, len: 0, min: 1e9 }; S.game = { done: false }; $('#gmRes').hidden = true; document.body.classList.add('quiz-on'); restart(); go('top'); syncUi(); gameShow();
}
function gameStep(dt) {
  const G = S.gm, a = G.a; if (!S.game || S.game.done) return; let n = Math.max(1, Math.round(dt / DT)); G.acc = (G.acc || 0) + dt; n = Math.floor(G.acc / DT); G.acc -= n * DT;
  for (; n > 0; n--) { a.hc = w360(G.hc + VAR); G.P.push([a.x, a.z, a.ft, a.h, a.bank, a.trk, a.gs]); a.step(DT); S.t += DT; G.tx = Math.max(0, G.tx - DT); G.end = Math.max(480, S.t * 1.15); G.len += a.gs * KT * DT / 1000 / NMK; const d = hDist(a); G.min = Math.min(G.min, d); if (d < GDIST) { gameDone(true); return; } if (S.t > GMAX || d > 34) { gameDone(false); return; } }
}
function gameAsk() {
  const G = S.gm; if (!S.game || S.game.done || G.tx > 4) return; G.tx = 8; acUpdate(); const los = losOk(G.a), b = Math.abs(G.a.bank) > 12 ? 4 * Math.sin(S.t) : 0, q = Math.round(w360(G.a.quj + b)); G.R.push({ t: S.t, x: G.a.x, z: G.a.z, ft: G.a.ft, h: G.a.h, q, no: !los, cls: b ? 'C' : 'A' }); G.want = null; say(los ? 'blue' : 'red', 'Waldau', los ? 'QDM ' + r3(q - VAR) + ', class ' + (b ? 'C' : 'A') : 'No signal', 3500); receive(); gameShow();
}
const lastQ = () => { const r = S.gm.R.filter(r => !r.no).pop(); return r ? r.q : null; };
function gameTurn(d) { const G = S.gm; if (!S.game || S.game.done) return; G.hc = d === 'q' ? lastQ() === null ? G.hc : w360(lastQ() - VAR) : w360(G.hc + d); gameShow(); }
function gameShow() {
  $$('#gmLvl [data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === GM.lvl)); const s = GM.st; setOut('#gmStat', s.n ? `${s.ok} of ${s.n} flights home` + (s.best ? ` · best detour ${s.best} %` : '') : 'No flight yet'); if (!S.game) return; const G = S.gm, dn = S.game.done; for (const b of $$('#gmStep button,#gmAsk,#gmQ')) b.disabled = dn; $('#gmQ').disabled = dn || lastQ() === null;
  setOut('#gmHd', r3(G.hc)); const L = G.R.slice(-5).reverse(), first = G.R.length > 1; setOut('#gmTbl', G.R.length ? L.map((r, i) => { const p = L[i + 1], c = p ? w180(r.q - p.q) : 0; return `<tr><td>${Math.floor(r.t / 60)}:${String(Math.floor(r.t % 60)).padStart(2, '0')}</td><td>${r.no ? 'No signal' : 'QDM ' + r3(r.q - VAR)}</td><td>${r.no ? '' : p && !p.no ? (c === 0 ? 'steady' : (c > 0 ? '+' : '−') + Math.abs(c) + '°') : first ? '' : 'first'}</td></tr>`; }).join('') : '<tr><td>No bearing yet. Ask for one.</td></tr>');
}
function gameDone(ok) {
  const G = S.gm, s = GM.st, det = Math.max(0, Math.round((G.len / (G.hn - GDIST / NMK) - 1) * 100)); S.game.done = true; S.game.ok = ok; s.n++; if (ok) { s.ok++; s.best = s.best === null ? det : Math.min(s.best, det); } store('vdf-game', s); S.rep = false; S.play = false;
  const r = $('#gmRes'), wf = r3(Math.round(G.wd / 10) * 10); r.hidden = false; r.className = 'gres ' + (ok ? 'ok' : 'bad'); r.innerHTML = ok ? `<b>"No bearing". You are home.</b> ${Math.floor(S.t / 60)} min ${Math.round(S.t % 60)} s, ${G.R.length} ${G.R.length === 1 ? 'bearing' : 'bearings'}, path ${G.len.toFixed(1)} NM, the direct way was ${(G.hn - GDIST / NMK).toFixed(1)} NM. The wind was ${wf}°/${G.wk} kt. ` + (det <= 5 ? 'An almost straight line.' : det <= 20 ? 'Watch the change of the QDM earlier, then the curve gets flatter.' : 'Turn to the first QDM at once and correct each change.') : `<b>${S.t > GMAX ? 'Out of time.' : 'Out of the area.'}</b> The closest you came was ${(G.min / NMK).toFixed(1)} NM. The wind was ${wf}°/${G.wk} kt. Steer the QDM, and when it changes, go beyond it.`; document.body.classList.remove('quiz-on'); trK = ''; go('top'); syncUi(); gameShow(); r.scrollIntoView({ block: 'nearest' });
}
function gameOff() { if (!S.game && !GM.saved) return; S.game = null; $('#gmRes').hidden = true; document.body.classList.remove('quiz-on'); restore(GM); }
$$('#gmStep [data-d]').forEach(b => b.addEventListener('click', () => gameTurn(+b.dataset.d))); $('#gmQ').addEventListener('click', () => gameTurn('q')); $('#gmAsk').addEventListener('click', gameAsk); $('#gmNew').addEventListener('click', () => gameStart());
$$('#gmLvl [data-l]').forEach(b => b.addEventListener('click', () => { GM.lvl = b.dataset.l; gameStart(); }));
