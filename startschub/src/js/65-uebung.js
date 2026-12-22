// Übungsfragen: fester Fragenvorrat und gerechnete Fragen (welche Grenze zuerst, beste Klappen, Wirkung einer Änderung).
// Nach der Antwort zeigen die Säulen oder die passende Ansicht, warum es so ist. Der Punktestand bleibt im Browser.
const QT = [['all', 'Mixed'], ['calc', 'Read the limits'], ['rule', 'Rules'], ['opt', 'Optimise']];
const lim1 = (c, T) => RT.limits(c, T).first;
const QBANK = [
  ['rule', 'By how much may the assumed temperature method reduce the take-off thrust under FAA AC 25-13?', ['25 %', '10 %', '50 %', '75 %'], 'AC 25-13: the thrust must be at least 75 % of the full rated thrust. EASA AMC 25-13 goes down to 60 %.'],
  ['rule', 'Which speeds limit V1, VR and V2 in a flex take-off?', ['V<sub>MCG</sub> and V<sub>MCA</sub> for full thrust', 'V<sub>MCG</sub> and V<sub>MCA</sub> for the flex thrust', 'No minimum control speed applies', 'Only V<sub>MBE</sub>'], 'Full thrust may be selected at any time, so the control speeds must cover it.'],
  ['rule', 'Which method may be used on a runway covered with snow?', ['A derated rating', 'An assumed temperature', 'Both', 'Neither'], 'A derate has its own certified data, also for contaminated runways. The assumed temperature method is not permitted there.'],
  ['rule', 'The anti-skid system is inoperative. A flex take-off is …', ['not permitted', 'permitted with 10 % reduction', 'permitted on a dry runway', 'permitted if V1 is lowered'], 'AMC and AC 25-13 forbid the assumed temperature method with the anti-skid inoperative.'],
  ['rule', 'Reported windshear after take-off. You take off with …', ['full thrust', 'the highest assumed temperature', 'a derate and flex together', 'flex, but with more flap'], 'Operators require the maximum thrust when windshear is reported or expected.'],
  ['rule', 'The flex temperature must be higher than …', ['both the OAT and T<sub>REF</sub>', 'only the OAT', 'only the ISA temperature', 'T<sub>MAX</sub>'], 'Below T<sub>REF</sub> the engine is flat rated, below the OAT the thrust is limited by the real temperature.'],
  ['rule', 'Why must full-thrust take-offs be made from time to time?', ['To check that the engine still gives its full rated thrust', 'To clean the compressor', 'To train the pilots', 'To warm the oil'], 'If only reduced thrust is used, a loss of performance could stay hidden.'],
  ['rule', 'After a derated take-off with engine failure below the flap retraction speed, going to full thrust …', ['may lead to loss of directional control', 'is always the first action', 'has no effect on yaw', 'lowers V<sub>MCA</sub>'], 'The speeds are based on the lower control speeds of the derate. More thrust on one side needs more rudder than there may be.'],
  ['rule', 'What is the minimum gross gradient of a twin in the second segment?', ['2.4 %', '2.7 %', '3.0 %', '1.2 %'], '2.4 % with two engines, 2.7 % with three and 3.0 % with four.'],
  ['rule', 'By how much must the net flight path clear an obstacle in straight flight?', ['35 ft', '15 ft', '50 ft', '100 ft'], 'It is 35 ft vertically. With a bank of more than 15° it is 50 ft.'],
  ['rule', 'The actual take-off distance with an assumed temperature is …', ['shorter than calculated', 'exactly as calculated', 'longer than calculated', 'independent of the OAT'], 'The real air is colder and denser, so the true airspeed at VR is lower than in the calculation.'],
  ['opt', 'The runway limited mass is lower than the climb limited mass. Which change helps?', ['More flap', 'Less flap', 'Higher V2', 'Wing anti-ice on'], 'More flap shortens the run. There is climb performance to spare.', { c: { pos: 'C', flap: 1 }, a: { flap: 3 } }],
  ['opt', 'An obstacle limits the take-off mass and the runway is very long. Which flap setting is best?', ['The smallest take-off setting', 'The largest take-off setting', 'It does not matter', 'Full flap'], 'Less flap gives a better gradient, and the long runway takes the longer run.', { c: { ob: 500, flap: 1 } }],
  ['opt', 'Which change raises the climb limited mass?', ['Packs off', 'Longer runway', 'Headwind', 'Lower V2'], 'Without bleed air more thrust is left. Runway and wind do not change the gradient through the air.', { c: { oat: 40, packs: false } }],
  ['opt', 'What does the improved climb procedure cost?', ['Runway length', 'Climb gradient', 'Obstacle clearance', 'Nothing'], 'The aircraft must accelerate to higher speeds on the ground.', { c: { flap: 1, ratio: 1.28 } }],
  ['opt', 'A 20 kt headwind instead of calm. Which limit does not change?', ['Climb', 'Runway', 'Obstacle', 'Tyres'], 'The climb limit is a gradient through the air mass.', { c: { wind: 20 } }],
  ['opt', 'V1 is raised within the permitted range. What gets shorter?', ['Take-off distance with an engine failure', 'Accelerate-stop distance', 'All-engine take-off distance', 'Nothing'], 'With a later failure the aircraft accelerates longer on two engines, but it must stop from a higher speed.'],
  ['opt', 'The take-off is flat-rated at OAT 10 °C, T<sub>REF</sub> 27 °C. The OAT rises to 20 °C. The climb limited mass …', ['hardly changes', 'falls by 10 %', 'falls by 25 %', 'rises by 10 %'], 'Below T<sub>REF</sub> the thrust is constant.', { c: { oat: 20 } }],
];
const QZ = { type: 'all', score: { n: 0, ok: 0 }, answered: false, saved: null, bag: [], q: null };
try { const r = JSON.parse(localStorage.getItem('startschub-quiz') || 'null'); if (r && r.n >= 0) QZ.score = r; } catch (e) {}
const pick = L => L[Math.floor(Math.random() * L.length)], shuf = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const condTxt = c => [`${tons(c.m)} t`, `OAT ${c.oat} °C`, `flaps ${RT.FLAP[c.flap].n}`, `${fmt(RT.decl(c).tora)} m runway`, `mast ${c.ob} ft`, c.wind ? `${Math.abs(c.wind)} kt ${c.wind > 0 ? 'headwind' : 'tailwind'}` : 'calm'].join(', ');
const LN = { field: 'Runway', climb: 'Climb', obst: 'Obstacle', tyre: 'Tyres' };
// Gerechnete Frage: nur Fälle mit deutlichem Abstand (mindestens 1,5 t) zwischen erster und zweiter Grenze
function calcQ() {
  for (let k = 0; k < 40; k++) {
    const c = Object.assign(RT.defaults(), { m: 72000, oat: pick([5, 15, 30, 40]), flap: pick([1, 2, 3]), pos: pick(['A', 'A', 'B', 'C']), ob: pick([200, 200, 500, 600]), wind: pick([0, 0, 15, -10]) }), L = RT.limits(c, c.oat), s = Object.entries(L.by).filter(e => e[0] !== 'struct' && e[0] !== 'brake').sort((a, b) => a[1] - b[1]);
    if (!LN[s[0][0]] || s[1][1] - s[0][1] < 1500) continue; const cz = pick([0, 1]);
    if (cz) { const f = [1, 2, 3].map(fl => RT.rtom(Object.assign({}, c, { flap: fl }), c.oat)), b = f.indexOf(Math.max(...f)), so = f.slice().sort((x, y) => y - x); if (so[0] - so[1] < 1500 || so[0] >= RT.AC.mtom - 10) continue; const lo = lim1(Object.assign({}, c, { flap: b + 1 }), c.oat); return ['calc', `Full thrust, ${condTxt(Object.assign({}, c, { flap: c.flap })).replace(/flaps [^,]*, /, '')}. Which flap setting allows the highest take-off mass?`, [`Flaps ${RT.FLAP[b + 1].n}`, ...[1, 2, 3].filter(x => x !== b + 1).map(x => `Flaps ${RT.FLAP[x].n}`)], `RTOM: ${[1, 2, 3].map(x => `flaps ${RT.FLAP[x].n} ${tons(f[x - 1])} t`).join(', ')}.`, { c: Object.assign({}, c, { flap: b + 1 }) }]; }
    return ['calc', `Full thrust, ${condTxt(c)}. The runway is 45 m wide and dry. Which limit gives the lowest mass?`, [LN[s[0][0]], ...Object.keys(LN).filter(x => x !== s[0][0]).map(x => LN[x])], `${LN[s[0][0]]}: ${tons(s[0][1])} t. The next one is ${(RT.LIM.find(l => l.k === s[1][0])).n.toLowerCase()} with ${s[1][1] > 100000 ? 'over 100' : tons(s[1][1])} t.`, { c }];
  }
  return QBANK[0];
}
$('#qType').innerHTML = QT.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#qType [data-k]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.k; newQuestion(); }));
$('#qNext').addEventListener('click', () => newQuestion()); $('#qReset').addEventListener('click', () => { QZ.score = { n: 0, ok: 0 }; saveScore(); showScore(); });
function saveScore() { try { localStorage.setItem('startschub-quiz', JSON.stringify(QZ.score)); } catch (e) {} }
function showScore() { const s = QZ.score; setOut('#qScore', s.n ? `${s.ok} of ${s.n} right · ${Math.round(s.ok / s.n * 100)} %` : 'No answers yet'); }
function newQuestion() {
  if (!QZ.saved) QZ.saved = { c: Object.assign({}, S.c), T: S.T, sc: S.sc, tg: S.tg, cmp: S.cmp, view: S.view };
  const ty = QZ.type === 'all' ? pick(['calc', 'rule', 'opt']) : QZ.type; let q;
  if (ty === 'calc') q = calcQ(); else { let L = QBANK.filter(x => x[0] === ty && !QZ.bag.includes(x[1])); if (!L.length) { QZ.bag = QZ.bag.filter(t => !QBANK.some(x => x[0] === ty && x[1] === t)); L = QBANK.filter(x => x[0] === ty && (!QZ.q || x[1] !== QZ.q.q)); } q = pick(L); QZ.bag.push(q[1]); }
  const a = shuf(q[2]); QZ.q = { q: q[1], a, c: a.indexOf(q[2][0]), why: q[3], show: q[4] }; QZ.answered = false; S.quiz = true; document.body.classList.add('quiz-on');
  S.c = Object.assign(RT.defaults(), q[4] ? q[4].c : {}); S.T = 'toga'; S.sc = 'norm'; S.tg = null; recompute(); setTime(0); S.play = true; go('over');
  $$('#qType [data-k]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === QZ.type)));
  const box = $('#qBox'); box.innerHTML = `<p class="qq">${QZ.q.q}</p>` + a.map((t, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${t}</span></button>`).join('') + '<div class="qwhy" hidden></div>';
  box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); syncUi(); showScore();
}
function answer(j) {
  if (QZ.answered) return; QZ.answered = true; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.score.n++; if (ok) QZ.score.ok++; saveScore(); showScore();
  box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; S.quiz = false; document.body.classList.remove('quiz-on');
  if (q.show) { if (q.show.a) { Object.assign(S.c, q.show.a); recompute(); } go('limits'); } syncUi();
}
function quizOff() { if (!QZ.saved) return; const s = QZ.saved; QZ.saved = null; S.quiz = false; document.body.classList.remove('quiz-on'); S.c = s.c; S.T = s.T; S.sc = s.sc; S.tg = s.tg; S.cmp = s.cmp; recompute(); go(s.view); syncUi(); }
