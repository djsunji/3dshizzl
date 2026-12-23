// Übungsfragen aus QBANK (05-rechnen.js), gemischt oder nach Thema; das Bild zeigt eine passende Szene ohne Lösung. Dazu «Find it»:
// den Rahmen von Hand drehen, das Minimum hören oder sehen und mit der Hilfsantenne die richtige Seite wählen. Punkte bleiben im Browser.
const QT = [['all', 'Mixed'], ['ant', 'Antenna'], ['reach', 'Range, night'], ['path', 'Path errors'], ['craft', 'Aircraft'], ['num', 'Numbers']];
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: { n: 0, ok: 0 }, answered: false, saved: null };
const load = (k, f) => { try { const r = JSON.parse(localStorage.getItem(k) || 'null'); if (r) f(r); } catch (e) {} }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
load('ndb-quiz', r => { if (r.n >= 0) QZ.score = r; });
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; store('ndb-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = { ant: [{ scn: 'probe', lt: 35 }, 'loop'], reach: [{ scn: 'reg', cov: false }, 'over'], path: [{ scn: 'reg', cov: false, rbrg: 345, rnm: 80 }, 'over'], craft: [{ scn: 'orbit', waves: false }, 'chase'], num: [{ scn: 'orbit', obrg: 200 }, 'over'] };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; return o; };
function newQuestion() {
  findOff(); if (!QZ.saved) QZ.saved = save(); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSCENE[q.type];
  S.quiz = q; QZ.answered = false; Object.assign(S, DEF, { rate: 4 }, sc[0]); document.body.classList.add('quiz-on'); restart();
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox');
  box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[1]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; store('ndb-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; Object.assign(S, s); restart(); changed(); }
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }


/* ---------- Find it: selbst der ADF-Empfänger sein ---------- */
// ang: Richtung, in die der Zeiger des Rahmens zeigt (relativ zur Nase). Das Rahmensignal ist null, wenn der Zeiger auf oder genau gegen die Station zeigt.
const FD = { saved: null, ang: 0, night: false, snd: false, st: { n: 0, sum: 0, side: 0 } }; load('ndb-find', r => { if (r.n >= 0) FD.st = r; });
function findStart(o) {
  quizOff(); if (!FD.saved) FD.saved = save(); const R = (o && o.rnd) || Math.random, b = o && o.b !== undefined ? o.b : Math.floor(R() * 360), h = o && o.h !== undefined ? o.h : 10 * Math.floor(R() * 36); FD.ang = 0;
  // Nacht: Flugzeug in der Region, wo Raumwellen ankommen; Tag: bei Waldau
  Object.assign(S, DEF, FD.night ? { scn: 'reg', rbrg: 40 + Math.floor(R() * 100), rnm: 58, P: 1600, rhdg: h, tod: 'night', sky: false, cov: false } : { scn: 'probe', pbrg: b, pnm: 3 + Math.round(R() * 3), pft: 6000, phdg: h, waves: false }); S.find = { sense: false, used: false, done: false }; $('#fdRes').hidden = true; document.body.classList.add('quiz-on'); restart(); go('top'); syncUi(); findShow();
}
const findSig = () => { const f = S.find, a = FD.ang; if (!f) return 0; const l = loopTrace(RX, a + 90); return f.sense ? clamp((1 - Math.cos((a - RX.rb) * DEG)) / 2 + RX.blur * 0.3, 0, 1) : l; };
const fdC = $('#fdC'), fdG = fdC.getContext('2d'); fdC.width = 660; fdC.height = 400; fdG.scale(2, 2);
function drawFind() {
  const f = S.find; if (!f || !RX) return; const g = fdG, v = f.done ? 0 : findSig(), cx = 100, cy = 100, R = 78; g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 200); toneSet(FD.snd && !f.done ? v : 0);
  g.save(); g.translate(cx, cy); g.strokeStyle = g.fillStyle = '#e8eef6'; g.textAlign = 'center'; for (let a = 0; a < 360; a += 10) { const s = Math.sin(a * DEG), c = -Math.cos(a * DEG), l = a % 30 ? 4 : 8; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * R, c * R); g.lineTo(s * (R - l), c * (R - l)); g.stroke(); if (a % 90 === 0) { F2(g, 10, 700); g.fillText(a, s * (R + 11), c * (R + 11) + 3.5); } }
  g.fillStyle = 'rgba(232,238,246,.28)'; g.beginPath(); g.moveTo(0, -34); g.lineTo(5, -8); g.lineTo(32, 8); g.lineTo(32, 13); g.lineTo(5, 8); g.lineTo(4, 24); g.lineTo(12, 30); g.lineTo(-12, 30); g.lineTo(-4, 24); g.lineTo(-5, 8); g.lineTo(-32, 13); g.lineTo(-32, 8); g.lineTo(-5, -8); g.fill();
  g.rotate(FD.ang * DEG); g.strokeStyle = g.fillStyle = CNDL; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -56); g.stroke(); g.beginPath(); g.moveTo(0, -68); g.lineTo(-7, -54); g.lineTo(7, -54); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(-15, 0); g.lineTo(15, 0); g.stroke(); g.restore();
  if (f.done) { g.save(); g.translate(cx, cy); g.rotate(RX.trb * DEG); g.strokeStyle = '#42e283'; g.lineWidth = 2.4; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -72); g.stroke(); g.restore(); }
  g.textAlign = 'left'; F2(g, 11, 700); g.fillStyle = '#a9b8ca'; g.fillText(f.sense ? 'Loop + sense' : 'Loop signal', 212, 26); const H = 140; g.fillStyle = '#1b2736'; g.fillRect(214, 36, 34, H); g.fillStyle = v < 0.08 ? '#42e283' : v < 0.35 ? '#ffc233' : '#5b9bff'; g.fillRect(214, 36 + H * (1 - v), 34, H * v); F2(g, 20, 800); g.fillStyle = '#fff'; g.fillText(Math.round(v * 100), 260, 112); F2(g, 11, 600); g.fillStyle = '#a9b8ca'; g.fillText('of 100', 260, 128);
}
function findShow() {
  const f = S.find; if (!f) return; $('#fdSl').value = FD.ang; for (const id of ['#fdSl', '#fdGo', '#fdSense']) $(id).disabled = f.done; setOut('#fdOut', r3(FD.ang) + '° from the nose'); $('#fdSense').setAttribute('aria-pressed', f.sense); setOut('#fdSense', f.sense ? 'Sense antenna on' : 'Switch on the sense antenna'); $('#fdSnd').checked = FD.snd; $$('#fdTod [data-n]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.n === '1') === FD.night));
  setOut('#fdStat', FD.st.n ? `${FD.st.n} ${FD.st.n === 1 ? 'bearing' : 'bearings'} · right side ${FD.st.side} of ${FD.st.n} · average error ${(FD.st.sum / Math.max(1, FD.st.side)).toFixed(1)}°` : 'No bearing yet'); drawFind();
}
function findDone() {
  const f = S.find; if (!f || f.done) return; f.done = true; const e = Math.abs(w180(FD.ang - RX.trb)), back = e > 135, off = Math.round(back ? 180 - e : e), s = FD.st; s.n++; if (!back) { s.side++; s.sum += e; } store('ndb-find', s); toneSet(0);
  const r = $('#fdRes'), ok = e <= (FD.night ? 20 : 5); r.hidden = false; r.className = 'gres ' + (ok ? 'ok' : 'bad'); r.innerHTML = `<b>${ok ? 'Found it.' : back ? 'Exactly the wrong way.' : 'Not on the null.'}</b> The station is ${r3(RX.trb)}° from the nose, you said ${r3(FD.ang)}°. ` + (back ? `You were on the other null, ${off}° beside it. The sense antenna tells the two apart.` : `Error ${off}°.` + (FD.night ? ' At night the null is blurred and moves, so nobody gets it exactly.' : off <= 5 ? ' That is within the ±5° of a real ADF.' : ' Look for the lowest signal, not the highest.')); document.body.classList.remove('quiz-on'); go('top'); syncUi(); findShow(); r.scrollIntoView({ block: 'nearest' });
}
function findOff() { toneOn(false); if (!S.find && !FD.saved) return; S.find = null; $('#fdRes').hidden = true; document.body.classList.remove('quiz-on'); restore(FD); }
$('#fdSl').addEventListener('input', e => { FD.ang = +e.target.value; findShow(); });
$$('#fdStep [data-s]').forEach(b => b.addEventListener('click', () => { if (S.find && !S.find.done) { FD.ang = w360(FD.ang + +b.dataset.s); findShow(); } }));
$('#fdSense').addEventListener('click', () => { if (S.find && !S.find.done) { S.find.sense = !S.find.sense; S.find.used = true; findShow(); } });
$('#fdSnd').addEventListener('change', e => { FD.snd = e.target.checked; toneOn(FD.snd); findShow(); });
$('#fdGo').addEventListener('click', findDone); $('#fdNew').addEventListener('click', () => { findStart(); if (FD.snd) toneOn(true); });
$$('#fdTod [data-n]').forEach(b => b.addEventListener('click', () => { FD.night = b.dataset.n === '1'; findStart(); if (FD.snd) toneOn(true); }));
