// Übungsfragen und der Trainer «Analyst»: Ein Fall erscheint als Kurve, zu entscheiden ist: falsche Daten, nur Statistik oder nachgehen.
const QT = [['all', 'Mixed'], ['idea', 'Idea and rule'], ['ev', 'Events'], ['stat', 'Statistics'], ['ppl', 'People'], ['num', 'Numbers']];
const QBANK = {
  idea: [['What is the main aim of flight data monitoring?', ['Find risks in routine flights before an accident', 'Punish deviations from procedures', 'Replace the flight data recorder', 'Save fuel'], 'FDM is proactive: it uses data of normal flights.'],
    ['Above which maximum take-off mass must an operator run FDM for its aeroplanes?', ['27,000 kg', '5,700 kg', '10,000 kg', '136,000 kg'], 'ORO.AOC.130: more than 27,000 kg MCTOM.'],
    ['Where does the FDM programme belong in the organisation?', ['In the management system of the operator', 'In the ATC unit', 'In the accident investigation authority', 'At the aircraft manufacturer'], 'It is part of the safety side of the management system.'],
    ['Which recorder is made for easy access to the data after each flight?', ['QAR', 'CVR', 'ELT', 'TAWS'], 'QAR means quick access recorder.'],
    ['Which statement about the QAR is correct?', ['It is not crash-protected', 'It must survive 1,100 °C', 'It records only voices', 'It is painted orange by law'], 'Crash protection is the job of the FDR and CVR.']],
  ev: [['Exceedance detection searches for …', ['values beyond set limits', 'missing passengers', 'the average of all flights', 'names of crews'], 'The software compares each flight with the limits.'],
    ['Which part belongs to a good event definition?', ['A condition such as height or flap position', 'The seniority of the captain', 'The number of passengers', 'The colour of the aircraft'], 'Value, limit, condition and duration.'],
    ['The recorded speed jumps by 45 kt for half a second. All other values stay the same. What is it?', ['Probably a data fault', 'Certainly windshear', 'A go-around', 'A hard landing'], 'An airliner cannot change its speed that fast.'],
    ['Limits are set far too tight. What happens?', ['Many events without meaning', 'No events', 'The aircraft flies more slowly', 'The data become more exact'], 'The important ones get lost in the mass.'],
    ['A level 3 event is found. What comes first?', ['Validate that it is real', 'Inform the press', 'Suspend the crew', 'Delete the data'], 'False data must be ruled out before any conclusion.'],
    ['Why is a rate of descent of 1,500 ft/min an event at 400 ft but not at 8,000 ft?', ['Because the event has a height condition', 'Because the QAR is off at 8,000 ft', 'Because the air is thinner', 'Because speed is not recorded there'], 'High up it is a normal descent.']],
  stat: [['What does all-flights measurement use?', ['Values from every flight', 'Only level 3 events', 'Only flights with a crew report', 'Only training flights'], 'It describes normal practice.'],
    ['The average stays the same but the distribution becomes wider. What does it mean?', ['More flights near the limits', 'Fewer flights near the limits', 'No change in risk', 'The recorder has failed'], 'A wider spread fills the tails.'],
    ['Why are rates used instead of numbers?', ['Because the number of flights differs', 'Because numbers are secret', 'Because rates are always smaller', 'Because of the time zone'], 'Only rates are comparable.'],
    ['The touchdown points move down the runway month by month without a serious event. What do you do?', ['Look for the cause', 'Wait for an excursion', 'Raise the limit', 'Stop measuring'], 'A trend is an early warning.'],
    ['How does an operator know that its action worked?', ['By continued monitoring with the same data', 'By asking one captain', 'By ending the programme', 'By the date of the action'], 'Compare the months before and after.']],
  ppl: [['What does "de-identified" mean?', ['Names are removed from the data', 'The flight is deleted', 'The aircraft has no registration', 'The data are encrypted by ATC'], 'The analyst works without names.'],
    ['Why is the programme non-punitive?', ['Fear of punishment would end openness', 'Because events never matter', 'Because crews are always right', 'Because the authority forbids training'], 'Safety needs honest information.'],
    ['When may the protection of the crew be lifted?', ['In the cases written in the procedure, such as gross negligence', 'Whenever a manager is curious', 'After every level 1 event', 'Never, under any conditions'], 'The conditions are agreed and written down.'],
    ['FDM shows a serious incident, but no report was filed. What is right?', ['The crew is asked to file the report', 'Nothing, the data are enough', 'The data are deleted', 'Only the passengers are informed'], 'FDM does not replace occurrence reporting.'],
    ['Who signs the procedure on crew protection?', ['Management and crew representatives', 'Only the software maker', 'ATC and the airport', 'The passengers'], 'Both sides must trust it.']],
};
function makeQuestion(r, type, old) {
  const types = ['idea', 'ev', 'stat', 'ppl', 'num'], t = type || types[Math.floor(r() * types.length)]; let q, a, why;
  if (t === 'num') {
    const k = Math.floor(r() * 3); if (k === 0) { const n = 200 * (2 + Math.floor(r() * 8)), p = 2 + Math.floor(r() * 7), e = n * p / 1000 * 5; q = `${fmt(n)} landings, ${fmt(e)} of them long. What is the rate per 100 landings?`; a = [p / 2, p / 2 * 2, p / 2 + 1.5, p / 4].map(pc1); why = `${fmt(e)} ÷ ${fmt(n)} × 100 = ${pc1(p / 2)}.`; }
    else if (k === 1) { const x = 2 + Math.floor(r() * 4), y = x + 2, nx = 4000, ny = 1000; q = `Base X: ${x * 4} events in 4,000 flights. Base Y: ${y} events in 1,000 flights. Which rate is higher?`; a = [`Base Y, ${y} per 1,000`, `Base X, ${x * 4} per 1,000`, 'Both the same', `Base X, ${y} per 1,000`]; why = `X has ${x} per 1,000 flights, Y has ${y}.`; }
    else { const v = 134 + Math.floor(r() * 12), d = [15, 20, 25][Math.floor(r() * 3)], s = v + d + 3 + Math.floor(r() * 6); q = `VAPP is ${v} kt, the event limit is VAPP + ${d} kt. The recording shows ${s} kt at 700 ft. How far beyond the limit is it?`; a = [`${s - v - d} kt`, `${s - v} kt`, `${d} kt`, 'It is below the limit']; why = `Limit ${v + d} kt, recorded ${s} kt.`; }
  } else { const B = QBANK[t]; let i = Math.floor(r() * B.length); if (B[i][0] === old) i = (i + 1) % B.length;[q, a, why] = B[i]; }
  a = [...new Set(a)]; const good = a[0]; while (a.length < 4) a.push(pc1(+a[0] + a.length * 2 + 0.5)); const o = a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return { type: t, q, a: o, c: o.indexOf(good), why };
}
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QZ = { type: 'all', rnd: rng((Date.now() & 0xffff) + 7), score: stGet('fdm-quiz', { n: 0, ok: 0 }), answered: false, saved: null };
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion());
$('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; stSet('fdm-quiz', QZ.score); showScore(); });
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
const QSCENE = { idea: 'ac', ev: 'chase', stat: 'over', ppl: 'office', num: 'top' };
const save = () => { const o = {}; for (const k of Object.keys(DEF)) o[k] = S[k]; o.view = S.view; o.night = S.night; return o; };
function restore(o) { const s = o.saved; o.saved = null; if (!s) return; setNight(s.night); Object.assign(S, s); if (S.sc === 'flight') startAt(...s.from); S.play = true; changed(); }
function newQuestion() {
  if (!QZ.saved) QZ.saved = save(); setNight(false); const q = makeQuestion(QZ.rnd, QZ.type === 'all' ? null : QZ.type, S.quiz && S.quiz.q); S.quiz = q; QZ.answered = false; const v = QSCENE[q.type]; Object.assign(S, DEF, { ev: 'none', sel: 'good' }); S.pick = -1; document.body.classList.add('quiz-on'); setView(v); if (S.sc === 'flight') startAt('h1000', -20);
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === QZ.type));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); go(v); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = S.quiz, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; stSet('fdm-quiz', QZ.score); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; w.scrollIntoView({ block: 'nearest' });
}
function quizOff() { if (!S.quiz && !QZ.saved) return; S.quiz = null; document.body.classList.remove('quiz-on'); restore(QZ); }

/* ---------- Analyst ---------- */
const AN = { on: false, saved: null, R: rng((Date.now() & 0xfffff) + 11), cs: null, over: false, last: '', score: stGet('fdm-an', { n: 0, ok: 0 }) };
// Fälle: Art (false, stat, call), Messgrösse, Flug, Datenfehler, Start
const pickOf = (r, w) => { const L = []; for (let i = 0; i < NFL; i++) if (w(i)) L.push(i); return L[Math.floor(r() * L.length)]; };
const PKEY = [['spd', 'spd'], ['vs', 'vs'], ['path', 'path'], ['loc', 'loc']];
function randomCase(r, last) {
  let c; do {
    const u = r(), cln = i => quiet(i) && FD.pk[i][EI.spd] < 6;
    if (u < 0.17) c = { a: 'false', id: 'spike', par: 'spd', gl: 'spike', dur: 0, sel: pickOf(r, cln), why: 'Two peaks of half a second. No airliner gains and loses 40 kt that fast.' };
    else if (u < 0.34) c = { a: 'false', id: 'freeze', par: 'spd', gl: 'freeze', dur: 3, sel: pickOf(r, cln), why: 'The value stays exactly the same down to 850 ft and then jumps. It was frozen.' };
    else if (u < 0.48) c = { a: 'false', id: 'bend', par: 'loc', gl: 'bend', dur: 0, sel: pickOf(r, cln), why: 'The needle swings from side to side within 6 s, but the aircraft flies straight on. The localizer beam was disturbed.' };
    else { const st = u < 0.72, P = PKEY[Math.floor(r() * PKEY.length)], i = pickOf(r, k => { const l = lev1(k, P[0]); return st ? l === 1 : l === 3; }); if (i === undefined) continue; c = st ? { a: 'stat', id: 'l1' + P[0], par: P[1], gl: '', dur: 3, sel: i, why: 'A real but small deviation, level 1. It counts in the statistics, one alone needs no talk.' } : { a: 'call', id: 'l3' + P[0], par: P[1], gl: '', dur: 3, sel: i, why: 'Real and serious, level 3. It is examined, and the gatekeeper asks the crew in confidence.' }; }
  } while (!c || c.id === last); return c;
}
const ANN = { false: 'False data', stat: 'Statistics only', call: 'Follow up' };
function trainOn() { quizOff(); if (!AN.saved) AN.saved = save(); setNight(false); AN.on = true; newCase(); }
function trainOff() { if (!AN.on && !AN.saved) return; AN.on = false; $('#anRes').hidden = true; restore(AN); }
function newCase(c) {
  c = c || randomCase(AN.R, AN.last); AN.cs = c; AN.last = c.id; AN.over = false; $('#anRes').hidden = true; Object.assign(S, DEF, { sel: c.sel, par: c.par, gl: c.gl, dur: c.dur, rate: 2 }); S.pick = -1; setView('graph'); startAt('h1000', c.gl === 'freeze' ? -30 : -14); go('graph');
  setOut('#anInfo', `<b>Flight ${flNo(c.sel)}, ${MON[MOF[c.sel]]}</b>The software reports: ${EVT[EI[PAR[c.par].ev]].n}, ${['no level', 'level 1', 'level 2', 'level 3'][peakNow().l]}.`); syncUi();
}
function judge(a) {
  if (!AN.on || AN.over) return; const c = AN.cs, ok = a === c.a; AN.over = true; AN.score.n++; if (ok) AN.score.ok++; stSet('fdm-an', AN.score); const e = $('#anRes'); e.hidden = false; e.className = 'gres ' + (ok ? 'ok' : 'bad'); e.innerHTML = `<b>${ok ? 'Right: ' : 'Better: '}${ANN[c.a].toLowerCase()}.</b> ${c.why}`; e.scrollIntoView({ block: 'nearest' }); syncUi();
}
$('#anBtns').innerHTML = [['false', 'False data', 'remove and repair'], ['stat', 'Statistics only', 'real but small'], ['call', 'Follow up', 'real and serious']].map(([k, n, s], i) => `<button type="button" data-a="${k}"${i === 2 ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
$$('#anBtns [data-a]').forEach(b => b.addEventListener('click', () => judge(b.dataset.a))); $('#anNew').addEventListener('click', () => newCase()); $('#anRep').addEventListener('click', () => { startAt(...S.from); S.play = true; go('graph'); syncUi(); });
