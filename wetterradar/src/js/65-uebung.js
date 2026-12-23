// Reiter «Avoid»: ein zufälliges Gewitterfeld ohne Sicht, nur mit dem Radar umfliegen. Reiter «Practice»: Fragen aus QB (05-rechnen.js).
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
Object.assign(AV, { rnd: rng((Date.now() & 0xffff) + 3), best: stGet('wxr-avoid', { n: 0, ok: 0 }) });
const avoidOff = () => { if (S.mode2 !== 'avoid') return; S.mode2 = 'show'; S.hideWx = false; document.body.classList.remove('av-on'); Object.assign(S, DEF); fresh(); };
function newField(cells_) {
  quizOff(); setNight(false); Object.assign(S, DEF, { mode2: 'avoid', tilt: -1.5, rng: 160, rate: 10, play: true, hideWx: true }); document.body.classList.add('av-on'); AV.cells = cells_ || randomField(AV.rnd); AV.a = { x: 0, z: Z0, hdg: 0, bank: 0, s: 0 }; AV.tgt = 0; AV.done = false; AV.min = 1e9; AV.anv = false; TRAIL.length = 0; TRAIL.push([0, Z0, 99]); $('#avRes').hidden = true; fresh(); go('nd'); syncUi();
}
function avStep(dt) {
  if (AV.done) return; let t = dt * S.rate; while (t > 0) { const h = Math.min(0.5, t); t -= h; steer(AV.a, AV.tgt, h); const a = AV.a; let d = 1e9; for (const c of AV.cells) { d = Math.min(d, distNm(c, a.x, a.z)); if (underAnvil(c, a.x, a.z)) AV.anv = true; } AV.min = Math.min(AV.min, d); const l = TRAIL[TRAIL.length - 1]; if (Math.hypot(a.x - l[0], a.z - l[1]) > 2) TRAIL.push([a.x, a.z, d]); if (a.z < Z1 || Math.abs(a.x) > 170 || a.s > 720 || a.z > Z0 + 40) { avEnd(); return; } }
}
function avEnd() {
  AV.done = true; S.play = false; S.hideWx = false; S.xray = true; S.ring = true; const a = AV.a, out = a.z < Z1, off = Math.abs(a.x) / NMK, ex = Math.max(0, (a.s - (Z0 - Z1)) / NMK), ok = out && AV.min >= 20 && off < 40; AV.best.n++; if (ok) AV.best.ok++; stSet('wxr-avoid', AV.best);
  const L = [[out, out ? 'Reached the exit line' : 'Did not reach the exit line'], [AV.min >= 20, `Closest to an echo: ${AV.min.toFixed(0)} NM`], [!AV.anv, AV.anv ? 'Flew under an anvil' : 'Stayed clear of the anvils'], [off < 40, `${Math.round(off)} NM off the planned track at the end`]], r = $('#avRes'); r.hidden = false; r.className = 'gres ' + (ok ? 'ok' : 'bad');
  r.innerHTML = `<b>${ok ? 'Well done.' : AV.min < 10 ? 'Too close.' : 'Not enough distance.'}</b> ${fmt(ex)} NM longer than straight.<ul class="tkl">` + L.map(x => `<li class="${x[0] ? 'y' : 'n'}">${x[1]}</li>`).join('') + '</ul>'; pathK = ''; go('top'); syncUi(); if (phone()) r.scrollIntoView({ block: 'nearest' });
}
const turn = d => { if (S.mode2 !== 'avoid' || AV.done) return; AV.tgt = d === 'exit' ? w360(Math.atan2(-AV.a.x, AV.a.z - Z1) / DEG) : w360(AV.tgt + d); if (d !== 'exit') AV.tgt = w360(Math.round(AV.tgt / 5) * 5); avUi(); };
$$('#avTurn [data-d]').forEach(b => b.addEventListener('click', () => turn(b.dataset.d === 'exit' ? 'exit' : +b.dataset.d)));
$('#avNew').addEventListener('click', () => newField()); $('#avAgain').addEventListener('click', () => newField(AV.cells));
$$('#avRate [data-r]').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.r; syncUi(); }));
document.addEventListener('keydown', e => { if (S.mode2 !== 'avoid' || e.target.type === 'range') return; if (e.key === 'ArrowLeft') { turn(-10); e.preventDefault(); } else if (e.key === 'ArrowRight') { turn(10); e.preventDefault(); } });
function avUi() { if (S.mode2 !== 'avoid') return; const a = AV.a; setOut('#avInfo', '<span>' + (AV.done ? 'The storms are now visible. Dashed circles: 20 NM from the echo.' : `Heading <b>${String(Math.round(a.hdg) % 360 || 360).padStart(3, '0')}°</b>, selected <b>${String(Math.round(AV.tgt) % 360 || 360).padStart(3, '0')}°</b><br>${fmt(Math.max(0, (a.z - Z1) / NMK))} NM to the exit line, ${Math.round(Math.abs(a.x) / NMK)} NM ${a.x < -1 ? 'west' : a.x > 1 ? 'east' : 'off'} ${Math.abs(a.x) > 1 ? 'of' : ''} track`) + '</span>'); setOut('#avScore', AV.best.n ? `${AV.best.ok} of ${AV.best.n} fields passed with 20 NM.` : 'No field flown yet.'); $$('#avTurn button').forEach(b => { b.disabled = AV.done; }); $$('#avRate [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.rate)); }

/* ---------- Fragen ---------- */
const QT = [['all', 'Mixed'], ['beam', 'Beam'], ['tilt', 'Tilt'], ['shadow', 'Gain, shadow'], ['use', 'Use']], QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('wxr-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); })); $('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('wxr-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSC = { beam: [{ scn: 'one', s: 20, tilt: -2 }, 'over'], tilt: [{ scn: 'one', s: 20, tilt: -2 }, 'side'], shadow: [{ scn: 'field', s: 20, tilt: -2 }, 'over'], use: [{ scn: 'field', s: 10, tilt: -2 }, 'over'] };
function newQuestion() {
  avoidOff(); if (!QZ.saved) { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; QZ.saved = o; } const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q), sc = QSC[q.type]; QZ.answered = false; Object.assign(S, DEF, sc[0]); S.quiz = q; document.body.classList.add('quiz-on'); fresh();
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type)); const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>'; box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(sc[1]); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c; QZ.score.n++; if (ok) QZ.score.ok++; stSet('wxr-quiz', QZ.score); $$('#qBox [data-j]').forEach(b => { b.disabled = true; const i = +b.dataset.j; if (i === q.c) b.classList.add('ok'); else if (i === j) b.classList.add('bad'); });
  const w = $('#qBox .qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; showScore(); if (phone()) w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz) return; S.quiz = null; document.body.classList.remove('quiz-on'); const o = QZ.saved; QZ.saved = null; if (o) { Object.assign(S, o); fresh(); } }
