// Werkstatt (selber messen und auswuchten) und Übung: «Which fault?» (Fehler am Bild erkennen), Regeln, Rechnen mit Zufallswerten.
const pick = a => a[(Math.random() * a.length) | 0], shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* ---------- Werkzeuge: Steuerstange, Trimmklappe, Gewichte am gewählten Blatt ---------- */
function werkzeug(el, job) {
  el.innerHTML = `<div class="slrow"><span>Blade</span></div><div class="ar-seg selB" role="group" aria-label="Blade">${[0, 1, 2, 3, 4].map(i => `<button type="button" data-i="${i}"><i style="background:${BC[i]}"></i>${i + 1}</button>`).join('')}</div>` +
    [['pl', 'Pitch link', 'sixths of a turn, + is longer'], ['tab', 'Trim tab', 'degrees, + is up'], ['w', 'Tip weight', 'grams'], ['ch', 'Chord weight', 'grams, across the blades']].map(([k, n, s]) => `<div class="stp" data-k="${k}"><span><b>${n}</b><small>${s}</small></span><button type="button" data-d="-1" aria-label="${n} less">−</button><output></output><button type="button" data-d="1" aria-label="${n} more">+</button></div>`).join('');
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { S.sel = +b.dataset.i; if (S.view === 'blade') go('blade', true); syncUi(); return; } stellRad(b.closest('.stp').dataset.k, +b.dataset.d, job); });
}
const STEP = k => k === 'w' ? BXX().ws : k === 'ch' ? 20 : 1, GRENZ = { pl: 12, tab: 8, ch: 200 };
function stellRad(k, d, job) {
  const st = S.st, i = S.sel, s = STEP(k) * d, w0 = werte(); if (S.clock) { PTS.push({ h: S.head, v: S.clock === 'vert', z: S.clock === 'vert' ? w0.Q : w0.L }); if (PTS.length > 8) PTS.shift(); }
  if (k === 'ch') S.st = Object.assign({}, st, { ch: clamp(st.ch + s, -GRENZ.ch, GRENZ.ch) }); else S.st = Object.assign({}, st, { [k]: st[k].map((x, j) => j !== i ? x : k === 'w' ? clamp(x + s, 0, BXX().ws * 60) : clamp(x + s, -GRENZ[k], GRENZ[k])) });
  if (job && JOB.on) { JOB.st = S.st; S.still = true; JOB.now = null; JOB.reads = JOB.reads.map(r => r && Object.assign({}, r, { alt: true })); JOB.chg++; if (S.view !== (k === 'pl' || k === 'ch' ? 'head' : 'blade')) go(k === 'pl' || k === 'ch' ? 'head' : 'blade', true); } syncUi();
}
const wzSync = el => { const H = HX(), st = S.st; el.querySelectorAll('.selB button').forEach((b, i) => { b.hidden = i >= H.N; b.setAttribute('aria-pressed', i === S.sel); }); el.querySelectorAll('.stp').forEach(r => { const k = r.dataset.k, v = k === 'ch' ? st.ch : st[k][S.sel], o = r.querySelector('output'), t = k === 'w' ? fmt(v) + ' g' : k === 'ch' ? pm(v) + ' g' : k === 'tab' ? pm(v) + '°' : pm(v); r.hidden = k === 'ch' && S.head !== 'r44'; if (o.textContent !== t) o.textContent = t; }); };
/* ---------- Auftrag ---------- */
const FAHRTEN = [0, 60, 100], JOB = { on: false, st: null, reads: [null, null, null], now: null, runs: 0, chg: 0, done: false, tip: '' };
const LIM = (H, v) => (v ? 9.5 : 6.4) * H.R / 5.03;
function jobNeu(head) { if (head) S.head = head; const H = HX(), art = pick(['both', 'both', 'mass', 'track']); setzen({ head: S.head, fault: 'clean', view: 'heli', still: true, rate: 10, sens: true, clock: false }); PTS.length = 0; Object.assign(JOB, { on: true, st: auftrag(H, S.head, Math.random, art), reads: [null, null, null], now: null, runs: 0, chg: 0, done: false, tip: '' }); JOB.plan = jobPlan(H, JOB.st); S.st = JOB.st; S.still = true; S.sel = 0; go('heli', true); syncUi(); }
function jobRun(i) {
  S.still = false; S.at = 'fly'; S.kt = FAHRTEN[i]; WK = ''; const w = werte(), H = HX(); JOB.now = i; JOB.runs++; JOB.tip = ''; JOB.reads[i] = { L: w.L, Q: w.Q, h: w.h, lat: w.lat, vert: w.vert, sp: w.sp, ok: w.lat <= 0.2 && w.vert <= 0.2 && w.sp <= LIM(H, FAHRTEN[i]) }; go(['head', 'blade'].includes(S.view) ? 'edge' : S.view, true);
  if (JOB.reads.every(r => r && r.ok && !r.alt)) { JOB.done = true; say('green', 'Rotor smooth', `Released after ${JOB.runs} runs`, 6000); } else say(JOB.reads[i].ok ? 'green' : 'amber', (FAHRTEN[i] ? FAHRTEN[i] + ' kt' : 'Hover') + (JOB.reads[i].ok ? ': within limits' : ': still too rough'), '', 3200); syncUi();
}
// Rat: ein Schritt nach dem anderen auf den Plan zu, der am Anfang des Auftrags gerechnet wird (Steuerstange und Trimmklappe zuerst, dann Gewichte)
function jobPlan(H, st) { let s = Object.assign({}, st, rat(H, st)); for (let i = 0; i < 2; i++) { const q = rat(H, s); s = Object.assign({}, s, { w: q.w, ch: q.ch }); } return s; }
function jobTipp() {
  const H = HX(), st = S.st, P = JOB.plan, L = [];
  if (!inOrdnung(H, st)) {
    P.tab.forEach((x, i) => { const d = x - st.tab[i]; if (d) L.push([Math.abs(d) * 3, i, `Trim tab of blade ${i + 1}: bend it ${Math.abs(d)}° ${d > 0 ? 'up' : 'down'}.`]); }); P.pl.forEach((x, i) => { const d = x - st.pl[i]; if (d) L.push([Math.abs(d), i, `Pitch link of blade ${i + 1}: ${Math.abs(d)} sixth${Math.abs(d) > 1 ? 's' : ''} of a turn ${d > 0 ? 'longer' : 'shorter'}.`]); }); L.sort((a, b) => b[0] - a[0]);
    if (!L.length) { P.w.forEach((x, i) => { if (x !== st.w[i]) L.push([1, i, `Tip weight of blade ${i + 1}: set it to ${fmt(x)} g.`]); }); if (P.ch !== st.ch) L.push([1, S.sel, `Chord weight: set it to ${pm(P.ch)} g.`]); }
  }
  if (L.length) { S.sel = L[0][1]; JOB.tip = L[0][2]; } else JOB.tip = 'Nothing left to change. Measure all three runs.'; syncUi();
}
function jobSync() {
  const H = HX(); $('#jobGo').hidden = JOB.on; $('#jobBox').hidden = !JOB.on; if (!JOB.on) return; const cell = (r, k, lim) => !r ? '<td>–</td>' : `<td class="${r.alt ? 'alt' : r[k] <= lim ? 'good' : 'bad'}">${k === 'sp' ? f1(r[k]) : f2(r[k])}</td>`;
  setOut('#jobTbl', '<tr><th></th><th>Hover</th><th>60 kt</th><th>100 kt</th></tr>' + [['Sideways, ips', 'lat'], ['Up and down, ips', 'vert'], ['Track, mm', 'sp']].map(([n, k]) => `<tr><td>${n}</td>${JOB.reads.map((r, i) => cell(r, k, k === 'sp' ? LIM(H, FAHRTEN[i]) : 0.2)).join('')}</tr>`).join(''));
  setOut('#jobLim', JOB.done ? `<b>Done.</b> The ${H.n} is smooth: ${JOB.runs} runs, ${JOB.chg} adjustments.` : `Limits: 0.2 ips, track ${f1(LIM(H, 0))} mm in the hover and ${f1(LIM(H, 60))} mm in flight. Grey values are old: you have changed something since.`); $('#jobLim').className = 'scrcap' + (JOB.done ? ' fertig' : ''); setOut('#jobTip', JOB.tip); $('#jobTip').hidden = !JOB.tip;
  $$('#jobRuns button').forEach((b, i) => b.setAttribute('aria-pressed', JOB.now === i && !S.still)); wzSync($('#jobTools'));
}
/* ---------- Übung ---------- */
const QTYPES = [['fault', 'Which fault?'], ['rules', 'Rules'], ['calc', 'Calculate']], QZ = { type: 'fault', q: null, last: '', s: { n: 0, r: 0 } };
try { const s = JSON.parse(localStorage.getItem('rotor-balance-quiz') || 'null'); if (s && s.n >= 0) QZ.s = s; } catch (e) {}
const FQ = {
  mass: ['One blade is too heavy', 'Add weight to the opposite side', 'The cabin sways from side to side once per turn. That is mass, not track.', [0]],
  track: ['One blade is out of track', 'Adjust a pitch link', 'The cabin bounces once per turn, already in the hover. One blade lifts more than the others.', [0]],
  climb: ['One blade climbs with airspeed', 'Bend a trim tab', 'The bounce comes with airspeed. In the hover the track is good.', [100]],
  tail: ['The tail rotor is out of balance', 'Balance the tail rotor', 'Far too fast for the main rotor. Only parts that turn quickly shake like this.', [0, 60]],
  clean: ['Nothing, this is the normal N/rev', 'Nothing has to be corrected', 'All blades fly the same path and no 1/rev is left. Only the small blade rhythm remains.', [100]],
};
const RULES = [
  ['Out of track means that the blade tips:', ['Do not follow the same path', 'Do not have the same mass', 'Are not equally long', 'Turn at different speeds'], 'Track is about the path of the tips, balance is about mass.', { head: 'h125', fault: 'track', view: 'tips' }],
  ['Which correction is meant for the track in the hover?', ['Change of the pitch link length', 'Tip weight', 'New lead-lag dampers', 'Lower rotor speed'], 'The pitch link changes the angle of the whole blade at every speed.', { head: 'r44', fault: 'track', view: 'head' }],
  ['Which correction is meant for a blade that climbs with airspeed?', ['Bending the trim tab', 'Adding tip weight', 'Shortening all pitch links', 'Changing the absorber'], 'The effect of the tab grows with airspeed, like the fault.', { head: 'h125', fault: 'climb', view: 'blade', kt: 100, sel: 1 }],
  ['Which vibration can never be removed by track and balance?', ['The N/rev vibration', 'The lateral 1/rev', 'The vertical 1/rev', 'A bounce that grows with airspeed'], 'It comes from equal blades that do the same one after the other. Absorbers can only reduce it.', { head: 'uh60', fault: 'clean', view: 'heli', kt: 100, only: 'n' }],
  ['A three-bladed rotor feels rough at 3/rev, more than usual. What should be checked first?', ['Absorber, mounts and worn parts', 'The tip weights', 'The pitch link of one blade', 'The autorotation rotor speed'], 'N/rev is always there. If it gets stronger, something no longer absorbs it as it should.', { head: 'h125', fault: 'clean', view: 'head', kt: 100 }],
  ['Where is a vibration of the main rotor mainly felt?', ['In the whole cabin and in the cyclic', 'Only in the pedals', 'Only in the headset', 'Only in the doors'], 'It is slow and strong. Fast vibration of the tail rotor is felt in the pedals.', { head: 'r44', fault: 'both', view: 'cabin' }],
  ['Why must the rotor be tracked again after a pitch link is replaced?', ['Its length sets the angle of the blade', 'It carries the centrifugal force', 'It is the heaviest part of the head', 'It drives the tail rotor'], 'A slightly different length means a different blade angle and a different path.', { head: 'r44', fault: 'track', view: 'head' }],
  ['The trim tab of a blade is bent up. What does the blade do?', ['It flies higher', 'It flies lower', 'It leads', 'Nothing changes in forward flight'], 'Tab up pushes the trailing edge down and the nose up: more angle, more lift.', { head: 'h125', fault: 'clean', view: 'blade', kt: 100 }],
  ['What does the clock angle of a balance set show?', ['The direction of the imbalance', 'The time of the measurement', 'The strength of the vibration', 'The blade angle'], 'The strength is given in ips. Only both together lead to the right weight.', { head: 'h125', fault: 'mass', view: 'top', clock: 'lat' }],
  ['Which check comes after all changes to the pitch links?', ['Rotor speed in autorotation', 'Fuel flow in cruise', 'Compass swing', 'Tail rotor track'], 'The links also set the lowest blade angle, and that sets the rotor speed in autorotation.', { head: 'r44', fault: 'clean', view: 'head' }],
  ['Severe vibration starts suddenly in flight. What is the right reaction?', ['Land as soon as it is safe', 'Fly on and report it after the flight', 'Increase airspeed', 'Make quick cyclic movements to find the cause'], 'A sudden change can mean damage or ice shed from one blade.', { head: 'h145', fault: 'ice', view: 'heli', kt: 60 }],
  ['Why do four blades usually shake the cabin less than two?', ['The kicks are smaller and come more often', 'Four blades have no dissymmetry of lift', 'Four blades cannot be out of track', 'The rotor turns faster'], 'Each blade carries less, and the hub cancels more of the blade forces.', { head: 'uh60', fault: 'clean', view: 'heli', kt: 100, only: 'n' }],
];
const CALC = [
  () => { const r = pick([300, 360, 390, 408, 420, 480]), f = x => (Math.round(x * 10) / 10) + ' Hz'; return { set: { head: 'r44', fault: 'mass', view: 'heli' }, q: `The main rotor turns at ${r} rpm. What is the frequency of its 1/rev vibration?`, a: [f(r / 60), f(r / 30), f(r / 6), f(r / 60 + 3)], why: `${r} ÷ 60 = ${f(r / 60)}.` }; },
  () => { const [k, n] = pick([['r44', 2], ['h125', 3], ['uh60', 4], ['h145', 5]]), r = pick([260, 300, 380, 400, 420]), f = x => fmt(x) + ' cpm'; return { set: { head: k, fault: 'clean', view: 'heli', kt: 100, only: 'n' }, q: `A rotor with ${n} blades turns at ${r} rpm. At which frequency is its normal N/rev vibration?`, a: [f(r * n), f(r), f(r * (n + 1)), f(r * n / 2 + 45)], why: `${n} kicks per turn: ${n} × ${r} = ${f(r * n)}.` }; },
  () => { const h = pick([0.5, 1]), mm = pick([6, 12, 18]), n = mm / 6 * 0.5, f = x => x + (x === 1 ? ' turn' : ' turns'); return { set: { head: 'r44', fault: 'track', view: 'head' }, q: `Half a turn of the pitch link moves the blade tip by about 6 mm. One blade flies ${mm} mm too high. How far must its link be shortened?`, a: [f(n), f(n + 1), f(n * 4), f(n / 4)], why: `${mm} ÷ 6 = ${mm / 6} half turns, so ${f(n)}.` }; },
  () => { const s = pick([13, 15, 20, 40]), v = pick([0.3, 0.4, 0.6]), g = Math.round(s * v * 10) / 10, f = x => (Math.round(x * 10) / 10) + ' g'; return { set: { head: 'r44', fault: 'mass', view: 'top', clock: 'lat' }, q: `On a rotor ${s} g at the blade tip change the lateral vibration by 1 ips. The set shows ${v} ips. How much weight is needed on the opposite side?`, a: [f(g), f(s / v), f(g / 2), f(s + g)], why: `${s} g per ips × ${v} ips = ${f(g)}.` }; },
  () => { const v = pick([0.1, 0.2, 0.4, 0.6, 1]), f = x => (Math.round(x * 100) / 100) + ' mm/s'; return { set: { head: 'h125', fault: 'mass', view: 'heli', sens: true }, q: `A balance set shows ${v} ips. How much is that in millimetres per second? (1 inch = 25.4 mm)`, a: [f(v * 25.4), f(v * 2.54), f(v * 254), f(v * 12.7)], why: `${v} × 25.4 = ${f(v * 25.4)}.` }; },
  () => { const g = pick([10, 20, 30, 40]), f = (a, b, c) => `Blade 2: ${b} g, blade 3: ${c} g` + (a ? `, blade 1: ${a} g` : ''); return { set: { head: 'h125', fault: 'heavy1', view: 'top', clock: 'lat' }, q: `Three blades. Blade 1 is ${g} g too heavy at the tip. Which weights bring the rotor into balance?`, a: [f(0, g, g), f(0, g, 0), f(0, g / 2, g / 2), f(g, 0, 0)], why: `All three blades must be equally heavy, so ${g} g on each of the other two.` }; },
];
function fehlerFrage() { let k, h; do { k = pick(Object.keys(FQ)); h = pick(KEYS_B); } while (k + h === QZ.lastK); QZ.lastK = k + h; const F = FQ[k], kt = pick(F[3]), fix = Math.random() < 0.35, i = fix ? 1 : 0, w = shuffle(Object.keys(FQ).filter(x => x !== k)).slice(0, 3).map(x => FQ[x][i]); return { q: fix ? 'What has to be done to this rotor?' : kt ? `The helicopter flies at ${kt} kt. In the hover it was ${k === 'climb' || k === 'clean' ? 'smooth' : 'just as rough'}. What is wrong?` : 'The helicopter hovers. What is wrong?', a: [F[i], ...w], why: F[2], set: { head: h, fault: k, kt, view: 'heli' } }; }
function newQuestion() {
  document.body.classList.add('quiz-on'); S.quiz = QZ.type; let q; do { if (QZ.type === 'fault') q = fehlerFrage(); else if (QZ.type === 'rules') { const [t, a, why, set] = pick(RULES); q = { q: t, a, why, set }; } else q = pick(CALC)(); } while (QZ.type !== 'fault' && q.q === QZ.last); QZ.last = q.q; QZ.q = q;
  q.right = q.a[0]; q.opts = shuffle(q.a); q.done = null; S.les = false; setzen(q.set); S.quiz = QZ.type; go(S.view, true); syncUi(); showQ();
}
function showQ() {
  const q = QZ.q; $('#qBox').innerHTML = `<p class="qq">${q.q}</p>` + q.opts.map((o, i) => `<button type="button" data-i="${i}" ${q.done !== null ? 'disabled' : ''} class="${q.done === null ? '' : o === q.right ? 'ok' : i === q.done ? 'bad' : ''}"><span class="oc">${'ABCD'[i]}</span><span>${o}</span></button>`).join('') + (q.done !== null ? `<div class="qwhy ${q.opts[q.done] === q.right ? 'ok' : 'bad'}"><b>${q.opts[q.done] === q.right ? 'Correct.' : 'Not quite.'}</b> ${q.why}</div>` : '');
  $$('#qBox [data-i]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.i))); $('#qScore').textContent = QZ.s.n ? `${QZ.s.r} of ${QZ.s.n} correct` : 'No answers yet'; $$('#qType [data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === QZ.type));
}
function answer(i) { const q = QZ.q; if (q.done !== null) return; q.done = i; QZ.s.n++; if (q.opts[i] === q.right) QZ.s.r++; try { localStorage.setItem('rotor-balance-quiz', JSON.stringify(QZ.s)); } catch (e) {} document.body.classList.remove('quiz-on'); syncUi(); showQ(); }
function quizOff() { S.quiz = null; document.body.classList.remove('quiz-on'); }
function buildPractice() {
  $('#qType').innerHTML = QTYPES.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); $$('#qType [data-q]').forEach(b => b.addEventListener('click', () => { QZ.type = b.dataset.q; newQuestion(); }));
  $('#qNext').addEventListener('click', newQuestion); $('#qReset').addEventListener('click', () => { QZ.s = { n: 0, r: 0 }; try { localStorage.removeItem('rotor-balance-quiz'); } catch (e) {} showQ(); });
}
