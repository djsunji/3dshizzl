// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040.03.02 (menschlicher Fehler), 040.03.03 (Entscheiden), 040.03.04 (Zusammenarbeit im Cockpit),
// 040.03.05 (gefährliche Einstellungen), 040.03.06 (Erregung, Stress, Über- und Unterlastung) und 040.03.07 (Automation);
// TEM nach ICAO Doc 9683 und Doc 9803 (LOSA), Schweizer-Käse-Modell nach James Reason (1990).
const LESSONS = [
  { g: 'Human error' },
  { t: 'Everybody makes errors', s: 'Slips, lapses, mistakes and violations',
    set: { mode: 'cheese', t: 8, view: 'all', plugs: [0, 0, 0, 0, 0] },
    b: `<p>Human reliability is high, but never 100 %. Experienced pilots make errors on most flights; what matters is that they are <b>noticed and corrected</b>.</p>
<ul><li><b>Slip</b>: the right plan, the wrong action. Dialling 2,000 instead of 3,000 ft. An <b>action slip</b> or <b>environmental capture</b> happens when a well-trained motor programme runs at the wrong moment.</li><li><b>Lapse (omission)</b>: something is forgotten, for example a checklist item after an interruption.</li><li><b>Mistake (fault)</b>: the plan itself is wrong, from a wrong mental model or wrong knowledge.</li><li><b>Violation</b>: a rule is broken on purpose, for example a short cut in a procedure.</li></ul>`,
    acts: [['view:all', 'The whole picture'], ['view:aircraft', 'From the aircraft']],
    x: 'Slip = right intention, wrong execution. Lapse = omission (memory). Mistake = wrong plan or decision. Violation = deliberate deviation from a rule.',
    q: { q: 'A pilot intends to select flaps 2 but moves the gear lever instead. What type of error is this?', a: ['A slip', 'A mistake', 'A violation', 'A lapse'], c: 0, why: 'The intention was right, the action was wrong: an action slip.' } },
  { t: 'The Swiss cheese model', s: 'Active failures and latent conditions',
    set: { mode: 'cheese', t: 30, view: 'all', plugs: [0, 0, 0, 0, 0] },
    b: `<p>James Reason drew an organisation's defences as slices of cheese. Every slice stops most hazards, but every slice has <b>holes</b>.</p>
<ul><li><b>Latent conditions</b> (the first slices): decisions made far from the cockpit, long before the flight. Schedules, training, equipment, culture. They lie dormant for years.</li><li><b>Active failures</b> (crew actions): errors and violations at the sharp end, with an immediate effect.</li><li>The holes move: they open and close with every flight. An accident happens only when the holes of <b>all</b> slices line up for a moment.</li></ul><p>Play the time and watch where the red hazard is stopped.</p>`,
    acts: [['t:0', 'Play from the start'], ['view:hazard', 'Look along the hazard'], ['view:side', 'From the side']],
    x: 'Active failures: by front-line operators, immediate effect (unsafe acts). Latent conditions: created by management and design decisions, may lie dormant for a long time.',
    q: { q: 'In the Swiss cheese model, a badly designed roster that leads to fatigue is an example of…', a: ['a latent condition', 'an active failure', 'a violation by the crew', 'an action slip'], c: 0, why: 'It was created by a decision far from the cockpit and lies dormant until it combines with other holes.' } },
  { t: 'The error chain', s: 'Break one link and nothing happens',
    set: { mode: 'cheese', t: 40, view: 'all', plugs: [0, 0, 0, 0, 0], play: 0 },
    b: `<p>An accident is rarely one big error. It is an <b>error chain</b>: several small errors and conditions that build on each other.</p>
<ul><li>An <b>isolated error</b> stays without consequence when it is caught.</li><li>In a chain, each link makes the next more likely: tired crew → rushed briefing → speed not checked → no go-around.</li><li>Here all the holes line up: the hazard reaches the aircraft. Now <b>plug one hole</b>, any one, and the chain is broken.</li></ul>`,
    acts: [['plug:3', 'Plug: PM monitors and calls out'], ['plug:0', 'Plug: realistic rosters'], ['unplug', 'Open all holes again']],
    x: 'Error chain: a sequence of events and errors that leads to an accident. Breaking any link of the chain prevents the outcome.',
    q: { q: 'What is the main idea of the “error chain”?', a: ['Accidents usually result from several linked errors; breaking one link can prevent them', 'One single error always causes an accident', 'Errors only happen in the cockpit', 'Errors can be eliminated by training'], c: 0, why: 'Several conditions and errors combine. Each defence that works interrupts the chain.' } },
  { t: 'Defences that close holes', s: 'SOPs, checklists, cross-checks, error tolerance',
    set: { mode: 'cheese', t: 40, view: 'aircraft', plugs: [0, 0, 0, 1, 1], play: 0 },
    b: `<p>Errors cannot be eliminated, so the system is built to <b>tolerate</b> them: an error must be detectable and its effect reversible.</p>
<ul><li><b>SOPs and checklists</b>: everybody knows who does what and when, so a deviation stands out.</li><li><b>Cross-check and call-outs</b>: one pilot flies (PF), the other monitors (PM) and speaks up.</li><li><b>Stabilised approach gate</b>: if not stable at 1,000 ft (IMC), go around.</li><li><b>Design</b>: human-centred interfaces, warnings, protections. <b>Planning and anticipation</b> leave time to catch errors.</li></ul>`,
    acts: [['plug:2', 'Plug: rested crew, full briefing'], ['plug:1', 'Plug: go-around training'], ['unplug', 'Open all holes']],
    x: 'Error tolerance: the ability of a system to keep working safely despite an error. Strategies: error prevention, error detection (cross-check), error correction / containment.',
    q: { q: 'What does “error tolerance” of a system mean?', a: ['The system keeps working safely even when an error is made', 'Errors are allowed if they are reported', 'The pilot is not punished for errors', 'The system prevents all errors'], c: 0, why: 'An error-tolerant system makes errors visible and their effects reversible, so they do not lead to an accident.' } },
  { g: 'Threat and error management' },
  { t: 'Threats', s: 'What the crew cannot control',
    set: { mode: 'tem', tStep: 0, th: null, er: null, uas: null, view: 'ck' },
    b: `<p><b>TEM</b> (ICAO) looks at every flight with three questions: what made it harder (<b>threats</b>), what did the crew do wrong (<b>errors</b>), and did the aircraft end up where it should not be (<b>undesired aircraft states</b>)?</p>
<ul><li><b>Threats</b> come from outside the crew's influence but must be managed: weather, ATC (late runway change), terrain, traffic, a busy airport, an MEL item, another crew member's fatigue.</li><li>Expected threats are <b>anticipated</b> in the briefing; unexpected ones need the crew's attention at once.</li><li>Here: a thunderstorm over the field and a late change to runway 09.</li></ul>`,
    acts: [['th:brief', 'Brief again'], ['th:rush', 'Rush it'], ['view:nd', 'Navigation display']],
    x: 'Threat (TEM): an event or error outside the influence of the flight crew that increases operational complexity and must be managed. Examples: weather, ATC, terrain, aircraft malfunctions.',
    q: { q: 'In TEM, a late runway change by ATC is…', a: ['a threat', 'a crew error', 'an undesired aircraft state', 'a violation'], c: 0, why: 'It comes from outside the crew and adds complexity: a threat that must be managed.' } },
  { t: 'Errors and how they are trapped', s: 'Cross-check what the other pilot set',
    set: { mode: 'tem', tStep: 1, th: 'brief', er: null, uas: null, view: 'fcu' },
    b: `<p>ATC clears the aircraft to 3,000 ft. The PM reads back correctly but dials <b>2,000</b>: a slip.</p>
<ul><li><b>Crew errors</b> in TEM: aircraft handling, procedural (e.g. wrong FCU entry, missed checklist item) and communication errors.</li><li>An error that is noticed and corrected is <b>trapped</b>; one that leads to an undesired aircraft state is <b>mismanaged</b>.</li><li>The countermeasure: the PF <b>cross-checks</b> every FCU change against the clearance. Point, read, confirm.</li></ul>`,
    acts: [['er:trap', 'Cross-check'], ['er:miss', 'No check'], ['view:fcu', 'FCU']],
    x: 'Error (TEM): an action or inaction by the crew that leads to a deviation from crew or organisational intentions. Errors trapped early remain inconsequential.',
    q: { q: 'The PM sets an altitude in the FCU. What is the best defence against a wrong entry?', a: ['The PF cross-checks the setting against the clearance', 'The PM sets it more slowly', 'ATC monitors all altitudes', 'The autopilot rejects wrong altitudes'], c: 0, why: 'A cross-check by the other pilot traps slips before they become undesired aircraft states.' } },
  { t: 'Undesired aircraft states', s: 'Not stable at 1,000 ft: go around',
    set: { mode: 'tem', tStep: 2, th: 'rush', er: 'trap', uas: null, view: 'panel' },
    b: `<p>The rushed approach was not managed: at 1,000 ft the aircraft is 25 kt fast with a high sink rate. This is an <b>undesired aircraft state</b>: a position, speed, attitude or configuration the crew did not intend.</p>
<ul><li>A UAS is the last chance before an incident. The crew must now <b>switch from fixing the error to managing the state</b>.</li><li>The stable approach criteria give a clear gate: not stable at 1,000 ft (IMC) or 500 ft (VMC) → <b>go around</b>.</li><li>Continuing anyway is often <b>plan continuation bias</b>: the stronger the wish to land, the weaker the warning.</li></ul>`,
    acts: [['uas:ga', 'Go around'], ['uas:cont', 'Continue'], ['view:panel', 'Instruments']],
    x: 'Undesired aircraft state: crew-induced deviation of position, speed, attitude or configuration that reduces safety margins. Managing the state has priority over finding the error.',
    q: { q: 'At 1,000 ft in IMC the approach is not stabilised. What should the crew do?', a: ['Go around', 'Continue and stabilise by 500 ft', 'Reduce thrust to idle', 'Ask ATC for a longer runway'], c: 0, why: 'Stabilised approach gate: if not stable at 1,000 ft in IMC (500 ft in VMC), a go-around is required.' } },
  { t: 'The outcome', s: 'Threats, errors, states: the whole chain',
    set: { mode: 'tem', tStep: 3, th: 'rush', er: 'miss', uas: 'cont', view: 'ck' },
    b: `<p>Try the four steps with different choices in the tab TEM and watch the diagram.</p>
<ul><li>Most flights have threats <b>and</b> errors, and still end safely because they are managed.</li><li>Managed threat, trapped error: <b>inconsequential</b>. Mismanaged error: an <b>undesired state</b>. Mismanaged state: an <b>incident or accident</b>.</li><li>Countermeasures work at every step: briefings and planning, monitoring and cross-checks, call-outs and the go-around. A <b>debrief</b> afterwards turns the flight into learning.</li></ul>`,
    acts: [['tab:tem', 'Try other choices'], ['tem:all-good', 'Everything managed']],
    x: 'TEM chain: threat → (mismanaged) → error → (mismanaged) → undesired aircraft state → (mismanaged) → incident/accident. Countermeasures at each stage.',
    q: { q: 'According to TEM, what has priority once an undesired aircraft state exists?', a: ['Managing the state (recovering the aircraft)', 'Finding out who made the error', 'Reporting to ATC', 'Completing the checklist that was missed'], c: 0, why: 'First recover the aircraft to a safe state; the analysis comes later.' } },
  { g: 'Working as a crew' },
  { t: 'The authority gradient', s: 'Autocratic, synergistic, laissez-faire',
    set: { mode: 'crew', crew: 'grad', grad: 0.9, view: 'ck' },
    b: `<p>The <b>trans-cockpit authority gradient</b> is the difference in authority the two pilots feel between them. The bar above their heads shows it.</p>
<ul><li><b>Too steep</b> (autocratic captain): the first officer does not dare to speak up. Errors of the captain go uncorrected.</li><li><b>Too flat</b> (laissez-faire): nobody leads, decisions are delayed or never made.</li><li><b>Synergistic</b>: the captain leads, invites input and listens; the FO speaks up (good <b>followership</b>).</li></ul><p>Status (rank, age, experience) is not the same as role (PF, PM). A mix of high status and low role is dangerous.</p>`,
    acts: [['grad:0.9', 'Steep'], ['grad:0.5', 'Balanced'], ['grad:0.1', 'Flat']],
    x: 'Authority gradient: steep → autocratic leadership, the FO does not speak up; flat → laissez-faire; best is synergistic leadership (leading and listening).',
    q: { q: 'What is the main risk of a very steep authority gradient in the cockpit?', a: ['The first officer does not challenge the captain’s errors', 'Nobody makes a decision', 'The workload is shared too evenly', 'The captain cannot use the autopilot'], c: 0, why: 'With a steep gradient the junior pilot hesitates to speak up, so the captain’s errors stay unchallenged.' } },
  { t: 'Speaking up', s: 'Probe, alert, challenge, emergency',
    set: { mode: 'crew', crew: 'pace', pace: 0, view: 'faces' },
    b: `<p>The approach is fast. The FO has to make the captain change the plan. <b>PACE</b> is a ladder of four steps, each more direct:</p>
<ul><li><b>Probe</b>: a question that makes the other think (<b>inquiry</b>).</li><li><b>Alert</b>: facts and the risk, clearly stated (<b>advocacy</b>).</li><li><b>Challenge</b>: a demand for action, with the name.</li><li><b>Emergency</b>: take action, take over if needed.</li></ul><p>Good communication is <b>explicit</b> in high workload, <b>closed-loop</b> (read back, confirm) and checks that the message arrived (<b>feedback</b>).</p>`,
    acts: [['pace:0', 'Probe'], ['pace:1', 'Alert'], ['pace:2', 'Challenge'], ['pace:3', 'Emergency']],
    x: 'Inquiry = asking questions to understand; advocacy = stating one’s own position clearly; feedback closes the loop. In high workload use short, explicit, standard phrases.',
    q: { q: 'The FO says: “Speed plus 20, sink rate 1,500. We are not stable.” Which communication skill is this?', a: ['Advocacy', 'Inquiry', 'Metacommunication', 'Negotiation'], c: 0, why: 'The FO states facts and a position clearly: advocacy. A question to make the other think would be inquiry.' } },
  { t: 'Deciding together', s: 'FOR-DEC and the traps of bias',
    set: { mode: 'crew', crew: 'fordec', fd: 0, view: 'ck' },
    b: `<p>A good decision follows a structure even under pressure. <b>FOR-DEC</b> is used in many European airlines:</p>
<ul><li><b>F</b>acts · <b>O</b>ptions · <b>R</b>isks and benefits · <b>D</b>ecision · <b>E</b>xecution · <b>C</b>heck.</li><li><b>Biases</b> distort it: <b>confirmation bias</b> (seeing what fits the plan), <b>plan continuation</b>, <b>risky shift</b> (a group takes more risk than each member alone), <b>groupthink</b> (harmony is more important than doubt).</li><li>Time pressure and commitment make risk assessment worse. Buy time where you can.</li></ul>`,
    acts: [['fd:0', 'Facts'], ['fd:2', 'Risks'], ['fd:3', 'Decision'], ['fd:5', 'Check']],
    x: 'Decision model: aim → information → risk assessment → options → evaluation → decision → implementation → consequences/check (FOR-DEC). Risky shift: groups tend to accept higher risk.',
    q: { q: 'A crew together accepts a higher risk than each pilot would alone. What is this called?', a: ['Risky shift', 'Synergy', 'Complacency', 'Cohesion'], c: 0, why: 'Risky shift: group decisions can drift towards more risk than individual ones.' } },
  { t: 'Hazardous attitudes', s: 'Five attitudes and their antidotes',
    set: { mode: 'crew', crew: 'grad', grad: 0.95, view: 'faces' },
    b: `<p>Attitudes shape behaviour. The EASA syllabus names these <b>hazardous attitudes</b>, each with an antidote to say to yourself:</p>
<ul><li><b>Anti-authority</b> “Don't tell me”: <i>Follow the rules, they are usually right.</i></li><li><b>Impulsivity</b> “Do something, quickly”: <i>Not so fast. Think first.</i></li><li><b>Invulnerability</b> “It won't happen to me”: <i>It could happen to me.</i></li><li><b>Macho</b> “I can do it”: <i>Taking chances is foolish.</i></li><li><b>Resignation</b> “What's the use?”: <i>I'm not helpless, I can make a difference.</i></li><li><b>Complacency</b>: <i>Stay alert, check again.</i></li></ul>`,
    acts: [['grad:0.95', 'Macho captain'], ['grad:0.5', 'Ideal crew member']],
    x: 'Hazardous attitudes: anti-authority, impulsivity, invulnerability, macho, resignation (and complacency). Know the antidote for each.',
    q: { q: '“It won’t happen to me” describes which hazardous attitude?', a: ['Invulnerability', 'Macho', 'Anti-authority', 'Resignation'], c: 0, why: 'Invulnerability: believing accidents happen only to others. Antidote: it could happen to me.' } },
  { g: 'Workload and automation' },
  { t: 'Arousal and performance', s: 'Yerkes–Dodson: not too little, not too much',
    set: { mode: 'load', load: 'ar', ar: 0.45, task: 'complex', view: 'ck' },
    b: `<p><b>Arousal</b> is how awake and activated the body and brain are. Performance follows an <b>inverted U</b> (Yerkes–Dodson law).</p>
<ul><li><b>Too low</b> (underload, long cruise, night): hypovigilance, slow reactions, missed calls.</li><li><b>Optimum</b>: wide attention, good decisions.</li><li><b>Too high</b> (overload, stress): attention narrows (<b>tunnel vision</b>, channelised attention), hearing is the first thing lost, then the <b>break point</b>.</li><li>The optimum is <b>lower for complex tasks</b> than for simple ones.</li></ul><p>The cone shows the captain's field of attention.</p>`,
    acts: [['ar:0.12', 'Bored'], ['ar:0.45', 'Optimal'], ['ar:0.92', 'Overloaded'], ['task:simple', 'Simple task']],
    x: 'Yerkes–Dodson: performance rises with arousal up to an optimum, then falls. Complex tasks: lower optimum arousal. High arousal narrows attention.',
    q: { q: 'For a complex task, compared with a simple one, the optimum level of arousal is…', a: ['lower', 'higher', 'the same', 'zero'], c: 0, why: 'Complex tasks are disturbed earlier by stress: their optimum lies at lower arousal.' } },
  { t: 'Stress and how to manage it', s: 'Alarm, resistance, exhaustion',
    set: { mode: 'load', load: 'ar', ar: 0.85, task: 'complex', view: 'faces' },
    b: `<p><b>Stress</b> is the reaction when <b>perceived demands</b> exceed <b>perceived ability</b>. The body answers with the fight-or-flight response of the autonomic nervous system.</p>
<ul><li>Stress <b>adds up</b> and carries over: trouble at home or a late hotel shuttle is still there on final.</li><li><b>Chronic stress</b> follows Selye's general adaptation syndrome: <b>alarm</b>, <b>resistance</b>, <b>exhaustion</b>.</li><li><b>Short-term</b> coping: recognise it, slow down, breathe, share the work, use checklists. <b>Long-term</b>: fitness, sleep, relaxation, solving the cause.</li><li>Experience helps: a task mastered once causes less stress the next time.</li></ul>`,
    acts: [['ar:0.85', 'Under stress'], ['ar:0.45', 'Calm again']],
    x: 'Stress = perceived demand > perceived ability. General adaptation syndrome (Selye): alarm → resistance → exhaustion. Stress is cumulative.',
    q: { q: 'What are the three stages of Selye’s general adaptation syndrome?', a: ['Alarm, resistance, exhaustion', 'Fight, flight, freeze', 'Arousal, stress, anxiety', 'Probe, alert, challenge'], c: 0, why: 'Selye described chronic stress as alarm, resistance and finally exhaustion.' } },
  { t: 'Automation: blessing and trap', s: 'Mode awareness, complacency, drop a level',
    set: { mode: 'load', load: 'auto', auto: 3, view: 'ck' },
    b: `<p>Automation flies more precisely than a human and frees attention, but it brings its own errors (the <b>ironies of automation</b>):</p>
<ul><li><b>Complacency</b> and passive monitoring: the crew trusts the system and stops checking.</li><li><b>Mode confusion</b>: “What's it doing now?” Always read the <b>FMA</b> after each change and call it out.</li><li>Programming the FMS in a busy phase causes <b>head-down time</b> and slips.</li><li>Manual skills fade if never used.</li><li>If the automation does something unexpected: <b>drop a level</b>, from managed (NAV/DES) to selected (HDG/V/S), or fly by hand.</li></ul><p>Airbus: protections can correct pilot inputs. Boeing: the pilot stays the final authority.</p>`,
    acts: [['auto:3', 'Managed'], ['auto:2', 'Selected'], ['auto:1', 'Flight director'], ['auto:0', 'By hand']],
    x: 'Automation complacency = over-reliance and reduced monitoring. Counter it with FMA call-outs. When confused, revert to a lower level of automation (managed → selected → manual).',
    q: { q: 'The FMS-managed descent does something the crew does not understand. What is the recommended action?', a: ['Revert to a lower level of automation, e.g. selected modes', 'Reprogram the FMS until it works', 'Disconnect the autothrust only', 'Wait and watch what happens'], c: 0, why: 'Dropping to a lower level of automation restores understanding and control quickly; programming takes time and head-down attention.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'crm-tem', open: setupLesson, act, isActive });
}
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of ['tStep', 'th', 'er', 'uas', 'crew', 'grad', 'pace', 'fd', 'load', 'ar', 'task', 'auto']) if (s[n] !== undefined) S[n] = s[n];
  if (s.plugs) S.plugs = s.plugs.slice();
  setMode(s.mode, s.t || 0, s.view);
  S.play = s.play !== 0; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// welche Knöpfe gerade gelten (Haken in «Try it»)
function isActive(g) {
  const [k, v] = g.split(':');
  if (k === 'view') return S.view === v;
  if (k === 'plug') return !!S.plugs[+v];
  if (k === 'th' || k === 'er' || k === 'uas') return S[k] === v;
  if (k === 'grad') return Math.abs(S.grad - +v) < 0.01;
  if (k === 'pace') return S.mode === 'crew' && S.crew === 'pace' && S.pace === +v;
  if (k === 'fd') return S.mode === 'crew' && S.crew === 'fordec' && S.fd === +v;
  if (k === 'ar') return S.mode === 'load' && S.load === 'ar' && Math.abs(S.ar - +v) < 0.01;
  if (k === 'task') return S.task === v;
  if (k === 'auto') return S.mode === 'load' && S.load === 'auto' && S.auto === +v;
  return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { if (S.mode !== 'cheese') setMode('cheese', 0, 'all'); setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'plug') { S.plugs[+v] = S.plugs[+v] ? 0 : 1; if (S.mode !== 'cheese') setMode('cheese', CHEESE.T, 'all'); changed(); syncUi(); return; }
  if (k === 'unplug') { S.plugs = [0, 0, 0, 0, 0]; changed(); syncUi(); return; }
  if (k === 'th' || k === 'er' || k === 'uas') { S[k] = v; S.tStep = { th: 0, er: 1, uas: 2 }[k]; if (k === 'uas' && !temUnstable()) S.th = 'rush'; if (S.mode !== 'tem') setMode('tem', 0, 'ck'); changed(); syncUi(); return; }
  if (k === 'tem') { if (v === 'all-good') { S.th = 'brief'; S.er = 'trap'; S.uas = null; } S.tStep = 3; if (S.mode !== 'tem') setMode('tem', 0, 'ck'); changed(); syncUi(); return; }
  if (k === 'step') { S.tStep = +v; if (S.mode !== 'tem') setMode('tem', 0, 'ck'); changed(); syncUi(); return; }
  if (k === 'grad') { S.grad = +v; S.crew = 'grad'; }
  else if (k === 'crew') S.crew = v;
  else if (k === 'pace') { S.pace = +v; S.crew = 'pace'; }
  else if (k === 'fd') { S.fd = +v; S.crew = 'fordec'; }
  else if (k === 'ar') { S.ar = +v; S.load = 'ar'; }
  else if (k === 'task') { S.task = v; S.load = 'ar'; }
  else if (k === 'load') S.load = v;
  else if (k === 'auto') { S.auto = +v; S.load = 'auto'; }
  const m = ['grad', 'crew', 'pace', 'fd'].includes(k) ? 'crew' : 'load';
  if (S.mode !== m) setMode(m, 0, 'ck');
  changed(); syncUi();
}
